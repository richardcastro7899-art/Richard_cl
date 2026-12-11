"""Prepara la publicación de amurek.com cuando no se puede usar `wrangler deploy` (ronda 21).

Por qué existe: desde la sesión en la nube, la API de Cloudflare llega con una credencial
que pone el proxy, y esa credencial reemplaza el permiso especial (JWT) que Cloudflare exige
para subir archivos. `wrangler deploy` falla ahí con «401 Unauthorized». Este script evita esa subida:

- los archivos que Cloudflare ya tiene guardados (fotos, videos, fuentes) quedan como archivos:
  la sesión de subida no pide subir nada y entrega el JWT final de inmediato;
- los que Cloudflare no tiene (los que cambiaron o son nuevos) van dentro de un Worker pequeño
  (`worker.js`) que los sirve con las mismas reglas del sitio (direcciones sin .html, cabeceras
  de `_headers`, ETag y la página 404).

Pasos (detalle en README.md, «Publicación»):
  node herramientas/manifiesto_cloudflare.mjs CARPETA_LIMPIA/public todos.json
  POST .../workers/scripts/amurek/assets-upload-session con todos.json  -> sesion-todos.json
  python3 -I herramientas/publicar_cloudflare.py CARPETA_LIMPIA SALIDA todos.json sesion-todos.json
  node herramientas/manifiesto_cloudflare.mjs SALIDA/iguales SALIDA/manifiesto.json
  POST .../assets-upload-session con manifiesto.json -> buckets vacíos y jwt
  poner el jwt en SALIDA/metadata.json, subir worker.js + metadata.json como versión y desplegarla.

Desde una computadora con `wrangler login`, lo normal sigue siendo `npx wrangler@4 deploy`
con la carpeta limpia; esa publicación reemplaza todo esto sin problema.
"""
import base64
import hashlib
import json
import os
import sys

TIPOS = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
}
TEXTO = ('.html', '.css', '.js', '.xml', '.txt', '.json', '.svg')


def main(carpeta, salida, todos, sesion):
    pub = os.path.join(carpeta, 'public')
    man = json.load(open(todos, encoding='utf-8'))['manifest']
    ses = json.load(open(sesion, encoding='utf-8'))
    if not ses.get('success'):
        sys.exit('La sesión de subida no salió bien: no se genera nada.')
    faltan = {h for b in ses['result']['buckets'] for h in b}
    incrustar = sorted(k[1:] for k, v in man.items() if v['hash'] in faltan)
    if len({man['/' + a]['hash'] for a in incrustar}) != len(faltan):
        sys.exit('Hay huellas que no corresponden a ningún archivo: no se genera nada.')
    if '404.html' in incrustar:
        sys.exit('404.html cambió: el Worker la necesita como archivo. Ajustar el script antes de seguir.')
    os.makedirs(salida, exist_ok=True)
    tabla = {}
    for a in incrustar:
        datos = open(os.path.join(pub, a), 'rb').read()
        ext = os.path.splitext(a)[1].lower()
        etag = '"' + hashlib.sha256(datos).hexdigest()[:32] + '"'
        tipo = TIPOS.get(ext, 'application/octet-stream')
        if ext in TEXTO:
            tabla['/' + a] = [tipo, etag, datos.decode('utf-8'), 0]
        else:
            tabla['/' + a] = [tipo, etag, base64.b64encode(datos).decode('ascii'), 1]
    headers_txt = open(os.path.join(pub, '_headers'), encoding='utf-8').read()
    cab = {}
    for linea in headers_txt.splitlines():
        if linea.startswith((' ', '\t')) and ':' in linea:
            k, v = linea.strip().split(':', 1)
            cab[k.strip().lower()] = v.strip()
    worker = WORKER.replace('__TABLA__', json.dumps(tabla, ensure_ascii=False)).replace('__CAB__', json.dumps(cab))
    open(os.path.join(salida, 'worker.js'), 'w', encoding='utf-8').write(worker)
    meta = {
        'main_module': 'worker.js',
        'compatibility_date': '2026-11-01',
        'bindings': [{'type': 'assets', 'name': 'ASSETS'}],
        'assets': {'jwt': 'PONER_JWT_DE_LA_SESION', 'config': {
            'html_handling': 'auto-trailing-slash',
            'not_found_handling': 'none',
            '_headers': headers_txt,
        }},
    }
    json.dump(meta, open(os.path.join(salida, 'metadata.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(os.path.join(salida, 'incrustados.txt'), 'w', encoding='utf-8').write('\n'.join(incrustar) + '\n')
    # los archivos que se quedan como archivos, para el manifiesto final y para probar en local
    for k in man:
        a = k[1:]
        if a in incrustar:
            continue
        dst = os.path.join(salida, 'iguales', a)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, 'wb').write(open(os.path.join(pub, a), 'rb').read())
    open(os.path.join(salida, 'iguales', '_headers'), 'w', encoding='utf-8').write(headers_txt)
    prueba = {
        'name': 'amurek-prueba', 'main': 'worker.js', 'compatibility_date': '2026-11-01',
        'assets': {'directory': './iguales', 'binding': 'ASSETS', 'html_handling': 'auto-trailing-slash',
                   'not_found_handling': 'none'},
    }
    json.dump(prueba, open(os.path.join(salida, 'wrangler.prueba.jsonc'), 'w', encoding='utf-8'), indent=1)
    tam = os.path.getsize(os.path.join(salida, 'worker.js'))
    print(f'{len(man)} archivos; {len(man) - len(incrustar)} ya están en Cloudflare; '
          f'{len(incrustar)} van en el Worker ({tam // 1024} KB)')


WORKER = r'''// Worker de amurek.com (ronda 21, herramientas/publicar_cloudflare.py).
// Sirve los archivos que cambiaron; lo demás sigue en los archivos estáticos de Cloudflare.
const F = __TABLA__;
const CAB = __CAB__;
const bin = {};
function cuerpo(k) {
  const f = F[k];
  if (!f[3]) return f[2];
  if (!bin[k]) { const s = atob(f[2]); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); bin[k] = u; }
  return bin[k];
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (req.method === 'GET' || req.method === 'HEAD') {
      let dest = null;
      if (p.endsWith('.html') && F[p]) dest = p === '/index.html' ? '/' : p.slice(0, -5);
      else if (p === '/index' && F['/index.html']) dest = '/';
      else if (p.length > 1 && p.endsWith('/') && F[p.slice(0, -1) + '.html']) dest = p.slice(0, -1);
      if (dest) return new Response(null, { status: 307, headers: { location: dest + url.search, ...CAB } });
      const k = p === '/' ? '/index.html' : (F[p] && !p.endsWith('.html') ? p : (F[p + '.html'] ? p + '.html' : null));
      if (k) {
        const [tipo, etag] = F[k];
        const h = { 'content-type': tipo, etag, 'cache-control': 'public, max-age=0, must-revalidate', ...CAB };
        const inm = req.headers.get('if-none-match');
        if (inm && inm.split(',').map(s => s.trim().replace(/^W\//, '')).includes(etag)) return new Response(null, { status: 304, headers: h });
        return new Response(req.method === 'HEAD' ? null : cuerpo(k), { status: 200, headers: h });
      }
    }
    const r = await env.ASSETS.fetch(req);
    // lo que no existe: la página 404 del sitio, con estado 404 (not_found_handling queda en «none»:
    // con «404-page», Cloudflare responde la 404 a las visitas directas sin pasar por este Worker)
    if (r.status === 404 && (req.method === 'GET' || req.method === 'HEAD')) {
      const nf = await env.ASSETS.fetch(new Request(new URL('/404', req.url)));
      if (nf.ok) return new Response(req.method === 'HEAD' ? null : nf.body, { status: 404, headers: nf.headers });
    }
    return r;
  },
};
'''

if __name__ == '__main__':
    main(*sys.argv[1:5])
