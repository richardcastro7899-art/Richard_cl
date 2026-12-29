#!/usr/bin/env python3
"""Sube la web y la intranet de Sacha a una cuenta de Cloudflare (Workers, KV y un Durable Object; caben en el plan gratuito).

  python3 nube/publicar.py                 sube los cambios
  python3 nube/publicar.py --local <dir>   no sube nada: deja en <dir> lo que se subiría, para probarlo

Variables de entorno:
  CLOUDFLARE_API_TOKEN   permiso de la cuenta: editar Workers y KV
  ENTRADA                dirección de la intranet, por ejemplo «una-palabra-2030». No la anotes en el repositorio, que es público
  CODIGO                 palabra para crear la primera cuenta, la de la administradora
  RECUPERA               opcional, si la administradora olvidó su contraseña
  Las tres últimas se guardan como secretos en Cloudflare; al actualizar la web no hace falta repetirlas.
Opciones: --nombre proyecto-sacha · --url https://dominio · --publica (los buscadores pueden mostrar la web; sin esto queda como prueba)

Las fotos y los videos se guardan en KV por su contenido: solo se sube lo que cambió. Lo que edita el equipo (usuarios,
mensajes, fotos subidas y cambios de la web) vive en el Durable Object, y este programa no lo toca."""
import concurrent.futures as cf, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request, uuid
A = sys.argv; op = lambda n, d='': A[A.index(n) + 1] if n in A else d
AQUI = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(AQUI)
NOMBRE = op('--nombre', 'proyecto-sacha'); LOCAL = op('--local'); TROZO = 2 * 1024 * 1024; FECHA = '2026-12-01'
API = 'https://api.cloudflare.com/client/v4'
TIPOS = {'html': 'text/html; charset=utf-8', 'css': 'text/css; charset=utf-8', 'js': 'text/javascript; charset=utf-8', 'svg': 'image/svg+xml', 'webp': 'image/webp', 'jpg': 'image/jpeg', 'png': 'image/png', 'ico': 'image/x-icon', 'mp4': 'video/mp4', 'webm': 'video/webm', 'woff2': 'font/woff2', 'pdf': 'application/pdf', 'json': 'application/json'}

def pide(met, ruta, cuerpo=None, tipo='application/json', falla=True):
    h = {'Content-Type': tipo} if cuerpo is not None else {}
    if os.environ.get('CLOUDFLARE_API_TOKEN'): h['Authorization'] = 'Bearer ' + os.environ['CLOUDFLARE_API_TOKEN']
    if cuerpo is not None and not isinstance(cuerpo, bytes): cuerpo = json.dumps(cuerpo).encode()
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + ruta, data=cuerpo, method=met, headers=h), timeout=120) as r: return json.loads(r.read() or b'{}')
        except urllib.error.HTTPError as x:
            t = x.read().decode(errors='replace')
            if x.code in (429, 500, 502, 503, 504) and i < 4: time.sleep(3 * (i + 1)); continue
            if falla: sys.exit(f'Cloudflare respondió {x.code} en {met} {ruta.split("?")[0]}: {t[:600]}')
            return {'success': False, 'codigo': x.code}
        except (urllib.error.URLError, TimeoutError, ConnectionError) as x:
            if i == 4: sys.exit(f'Sin conexión con Cloudflare: {x}')
            time.sleep(3 * (i + 1))

entrada = os.environ.get('ENTRADA', '').strip().lower()
if entrada and not re.fullmatch(r'[a-z0-9][a-z0-9-]{5,39}', entrada): sys.exit('ENTRADA: de 6 a 40 letras, números o guiones, sin espacios ni tildes.')
if not LOCAL:
    c = pide('GET', '/accounts')['result']; cuenta = os.environ.get('CLOUDFLARE_ACCOUNT_ID') or (c[0]['id'] if len(c) == 1 else sys.exit('Hay varias cuentas: indica CLOUDFLARE_ACCOUNT_ID.'))
    W = f'/accounts/{cuenta}/workers/scripts/{NOMBRE}'; antes = pide('GET', W + '/settings', falla=False)
    hay = {b['name'] for b in antes['result'].get('bindings', [])} if antes.get('success') else set()
    for n in ('ENTRADA', 'CODIGO'):
        if n not in hay and not os.environ.get(n): sys.exit(f'Falta {n} para la primera vez.')
    sub = pide('GET', f'/accounts/{cuenta}/workers/subdomain')['result']['subdomain']
    url = op('--url') or f'https://{NOMBRE}.{sub}.workers.dev'
else: url = op('--url', 'http://localhost:8787')

# 1. la web, separada en archivos
T = tempfile.mkdtemp(); web = os.path.join(T, 'web')
print(subprocess.run([sys.executable, os.path.join(R, 'tools/armar_sitio.py'), web, '--url', url, '--nube'], check=True, capture_output=True, text=True).stdout.split(' en ')[0], 'preparados')
archivos, textos, kv = {}, {}, {}
for d, _, fs in os.walk(web):
    for f in sorted(fs):
        n = os.path.relpath(os.path.join(d, f), web).replace(os.sep, '/'); b = open(os.path.join(d, f), 'rb').read(); m = hashlib.sha256(b).hexdigest()[:32]; x = f.rsplit('.', 1)[-1].lower()
        assert not b[:5] == b'<?php', n; archivos[n] = [m, len(b), TIPOS[x]]
        if '/' not in n and x in ('html', 'css', 'js'): textos[n] = b.decode()   # van dentro del Worker: llegan sin esperar a KV
        else: kv.update({f'f:{m}:{i}': b[i * TROZO:(i + 1) * TROZO] for i in range(-(-len(b) // TROZO))})
panel = {f: open(os.path.join(R, 'panel', f), encoding='utf-8').read() for f in ('editor.js', 'editor.css', 'acceso.js', 'acceso.css')}
panel = {n: re.sub(r'^/\* =+.*?\*/\s*', '', t, count=1, flags=re.S).replace('url(../assets/', 'url(/assets/') for n, t in panel.items()}
j = lambda x: json.dumps(x, ensure_ascii=False)
mod = f"/* lo genera nube/publicar.py */\nexport const TROZO = {TROZO};\nexport const ARCHIVOS = {j(archivos)};\nexport const TEXTOS = {j(textos)};\nexport const PANEL = {j({'v': hashlib.sha256(j(panel).encode()).hexdigest()[:10], 'archivos': panel})};\n"
worker = open(os.path.join(AQUI, 'worker.js'), encoding='utf-8').read()
if LOCAL:
    shutil.rmtree(LOCAL, ignore_errors=True); os.makedirs(LOCAL + '/kv')
    for n, t in (('worker.js', worker), ('archivos.js', mod)): open(f'{LOCAL}/{n}', 'w', encoding='utf-8').write(t)
    for k, b in kv.items(): open(f'{LOCAL}/kv/' + k.replace(':', '_'), 'wb').write(b)
    shutil.rmtree(T); print(len(archivos), 'archivos,', len(kv), 'partes en', LOCAL); sys.exit()

# 2. fotos y videos nuevos, a KV
N = f'/accounts/{cuenta}/storage/kv/namespaces'; TIT = NOMBRE + '-web'
ns = next((x['id'] for x in pide('GET', N + '?per_page=100')['result'] if x['title'] == TIT), None) or pide('POST', N, {'title': TIT})['result']['id']
ya, cur = set(), ''
while True:
    x = pide('GET', f'{N}/{ns}/keys?limit=1000' + (f'&cursor={urllib.parse.quote(cur)}' if cur else '')); ya |= {k['name'] for k in x['result']}; cur = (x.get('result_info') or {}).get('cursor') or ''
    if not cur: break
nuevas = sorted(set(kv) - ya)
with cf.ThreadPoolExecutor(6) as p:
    for i, _ in enumerate(p.map(lambda k: pide('PUT', f'{N}/{ns}/values/{urllib.parse.quote(k, safe="")}', kv[k], 'application/octet-stream'), nuevas), 1):
        if i % 50 == 0 or i == len(nuevas): print(f'  {i} de {len(nuevas)} partes subidas', flush=True)

# 3. el servidor y la intranet
sec = [n for n in ('ENTRADA', 'CODIGO', 'RECUPERA') if os.environ.get(n)]
meta = {'main_module': 'worker.js', 'compatibility_date': FECHA, 'keep_bindings': ['secret_text'], 'bindings': [
    {'type': 'kv_namespace', 'name': 'WEB', 'namespace_id': ns}, {'type': 'durable_object_namespace', 'name': 'SACHA', 'class_name': 'Sacha'},
    *([] if '--publica' in A else [{'type': 'plain_text', 'name': 'PRUEBA', 'text': '1'}]), *[{'type': 'secret_text', 'name': n, 'text': entrada if n == 'ENTRADA' else os.environ[n].strip()} for n in sec]]}
if not antes.get('success') or 'SACHA' not in hay: meta['migrations'] = {'new_tag': 'v1', 'new_sqlite_classes': ['Sacha']}
bd = uuid.uuid4().hex; parte = lambda n, t, tipo: f'--{bd}\r\nContent-Disposition: form-data; name="{n}"; filename="{n}"\r\nContent-Type: {tipo}\r\n\r\n{t}\r\n'
cuerpo = parte('metadata', j(meta), 'application/json').replace('; filename="metadata"', '') + parte('worker.js', worker, 'application/javascript+module') + parte('archivos.js', mod, 'application/javascript+module') + f'--{bd}--\r\n'
pide('PUT', W, cuerpo.encode(), 'multipart/form-data; boundary=' + bd)
pide('POST', W + '/subdomain', {'enabled': True, 'previews_enabled': False})

# 4. lo que ya no usa la web se borra al final, cuando la versión nueva ya está en línea
sobra = sorted(k for k in ya - set(kv) if k.startswith('f:'))
for i in range(0, len(sobra), 1000): pide('POST', f'{N}/{ns}/bulk/delete', sobra[i:i + 1000])
shutil.rmtree(T); print(f'Listo: {url} | {len(nuevas)} partes nuevas, {len(sobra)} borradas | ' + ('visible para buscadores' if '--publica' in A else 'en prueba: los buscadores no la muestran'))
