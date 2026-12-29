/* ======================  LA WEB DE SACHA EN CLOUDFLARE  ======================
   Hace lo mismo que intranet.php, enviar.php y panel/base.php, sin PHP:
   · entrega la web pública (los textos van dentro del Worker; las fotos y los videos, en KV);
   · recibe los mensajes de la gente en /enviar;
   · abre la intranet del equipo en la dirección que guarda el secreto ENTRADA. Esa dirección no está escrita en
     ningún archivo ni en la web pública: cualquier otra, como /intranet o /panel, muestra «página no encontrada».
   Usuarios, mensajes, cambios de la web, versiones anteriores y archivos subidos viven en una sola base de datos:
   el Durable Object «Sacha». archivos.js lo genera nube/publicar.py.
   Secretos: ENTRADA (dirección de la intranet) y CODIGO (para crear la primera cuenta). RECUPERA es opcional: si la
   administradora olvida su contraseña, se añade con una palabra de 8 letras o más y la entrada pide esa palabra. */
import { DurableObject } from 'cloudflare:workers';
import { ARCHIVOS, TEXTOS, PANEL, TROZO } from './archivos.js';

const SECCIONES = ['animales', 'pacientes', 'videos', 'reels', 'prensa'];
const MEDIOS = ['expreso.ec', 'extra.ec', 'eluniverso.com', 'elcomercio.com', 'primicias.ec', 'vistazo.com', 'eltelegrafo.com.ec', 'ecuavisa.com', 'teleamazonas.com', 'mongabay.com', 'gk.city', 'metroecuador.com.ec', 'lahora.com.ec', 'elmercurio.com.ec', 'larepublica.ec', 'kchcomunicacion.com', 'orato.world'];   // solo de estos sitios se lee el titular
const MAX_ARCHIVO = 31457280, MAX_SECCION = 262144, HORAS = 12, COPIAS = 30, JEFA = 'Eliana Molineros';
const MAX_FOTO = 6291456, MAX_MENSAJES = 500, POR_PERSONA = 8, POR_DIA = 200, MEGA = 1048576;
const TIPOS = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', webm: 'video/webm' };
const GENERALES = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), payment=(), geolocation=(self)', 'Strict-Transport-Security': 'max-age=31536000' };
const LUGARES = "img-src 'self' data: blob: https://i.ytimg.com; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.instagram.com; object-src 'none'; base-uri 'none'; form-action 'self'";

/* un problema que la persona puede entender y resolver */
class Aviso extends Error { constructor(texto, codigo = 422) { super(texto); this.codigo = codigo; } }
const caducada = () => new Aviso('La página caducó. Recárgala.', 403);
const ahora = () => Math.floor(Date.now() / 1000);
const azar = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
const corta = (t, n) => [...t].slice(0, n).join('');
const txt = (v, n) => typeof v === 'string' ? corta(v.replace(/\s+/g, ' ').trim(), n) : '';
const json = (d, c = 200) => new Response(JSON.stringify(d), { status: c, headers: { ...GENERALES, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
/* de qué conexión viene: en IPv6 cuenta la red entera de una casa u oficina, que puede cambiar de dirección cuantas veces quiera */
function conexion(r) { const ip = r.headers.get('CF-Connecting-IP') || ''; if (!ip.includes(':')) return ip; const [a, b] = ip.split('::'), x = a.split(':').filter(Boolean), y = (b || '').split(':').filter(Boolean); return [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y].slice(0, 4).join(':'); }
/* compara sin revelar por el tiempo cuánto se parecen */
async function iguales(a, b) { const [x, y] = await Promise.all([huella(String(a)), huella(String(b))]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; }

/* ---------- archivos por partes: un video se puede adelantar sin descargarlo entero ---------- */
function entrega(r, tam, tipo, cabeceras, lee) {
  const h = new Headers({ ...GENERALES, ...cabeceras, 'Content-Type': tipo, 'Accept-Ranges': 'bytes' });
  let a = 0, b = tam - 1, c = 200;
  const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get('Range') || '');
  const igual = r.headers.get('If-Range');   // si el archivo cambió mientras se veía, se envía entero
  if (m && (m[1] || m[2]) && (!igual || igual === h.get('ETag'))) {
    if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(+m[2], b); } else a = Math.max(0, tam - +m[2]);
    if (a > b) { h.set('Content-Range', 'bytes */' + tam); return new Response(null, { status: 416, headers: h }); }
    c = 206; h.set('Content-Range', `bytes ${a}-${b}/${tam}`);
  }
  h.set('Content-Length', String(b - a + 1));
  if (r.method === 'HEAD') return new Response(null, { status: c, headers: h });
  let en = a;   // se lee a medida que el navegador lo va recibiendo
  const cuerpo = new ReadableStream({ type: 'bytes', async pull(s) {
    try {
      const x = await lee(en); if (!x) throw new Error('falta una parte');   // [bytes, dónde empieza]
      const parte = new Uint8Array(x[0]).subarray(en - x[1], b + 1 - x[1]); en += parte.length; s.enqueue(parte); if (en > b) s.close();
    } catch (x) { s.error(x); }
  } });
  return new Response(cuerpo.pipeThrough(new FixedLengthStream(b - a + 1)), { status: c, headers: h });
}

/* ---------- la web pública ---------- */
const prueba = env => env.PRUEBA ? { 'X-Robots-Tag': 'noindex, nofollow' } : {};
function noEsta(r, env) { return new Response(r.method === 'HEAD' ? null : TEXTOS['404.html'], { status: 404, headers: { ...GENERALES, ...prueba(env), 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; font-src 'self'; base-uri 'self'; frame-ancestors 'none'" } }); }
async function publico(r, env, u, ruta) {
  const n = ruta === '/' ? 'index.html' : ruta.slice(1), x = Object.hasOwn(ARCHIVOS, n) ? ARCHIVOS[n] : null;
  if (!x || n === '404.html') return noEsta(r, env);
  const [marca, tam, tipo] = x, sello = (/^(text|image\/svg)/.test(tipo) ? 'W/' : '') + `"${marca}"`;   // «W/»: al comprimir un texto, Cloudflare solo conserva así la marca
  const cab = { ...prueba(env), ETag: sello, 'Cache-Control': n === 'index.html' ? 'no-cache' : u.searchParams.has('v') || n.endsWith('.woff2') ? 'public, max-age=31536000, immutable' : 'public, max-age=86400, stale-while-revalidate=2592000' };
  if ((r.headers.get('If-None-Match') || '').replace(/W\//g, '').split(/\s*,\s*/).includes(`"${marca}"`)) return new Response(null, { status: 304, headers: { ...GENERALES, ...cab } });
  if (Object.hasOwn(TEXTOS, n)) return new Response(r.method === 'HEAD' ? null : TEXTOS[n], { headers: { ...GENERALES, ...cab, 'Content-Type': tipo } });
  return entrega(r, tam, tipo, cab, async en => { const i = Math.floor(en / TROZO), b = await env.WEB.get(`f:${marca}:${i}`, { type: 'arrayBuffer', cacheTtl: 86400 }); return b && [b, i * TROZO]; });
}

export default {
  async fetch(r, env) {
    const u = new URL(r.url), sacha = () => env.SACHA.get(env.SACHA.idFromName('sacha'), { locationHint: 'enam' });
    if (u.protocol === 'http:' && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) { u.protocol = 'https:'; return Response.redirect(u.href, 301); }
    let ruta; try { ruta = decodeURIComponent(u.pathname); } catch { return noEsta(r, env); }
    const baja = ruta.toLowerCase().replace(/\/+$/, ''), entrada = '/' + (env.ENTRADA || '').toLowerCase();
    if (entrada.length > 5 && (baja === entrada || baja.startsWith(entrada + '/'))) {
      if (baja === entrada && ruta !== entrada) return Response.redirect(u.origin + entrada + u.search, 302);   // con mayúsculas o una barra al final también vale
      return sacha().fetch(r);
    }
    if (ruta === '/enviar' && r.method === 'POST') return sacha().fetch(r);
    if (r.method !== 'GET' && r.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...GENERALES, Allow: 'GET, HEAD' } });
    if (ruta === '/index.html') return Response.redirect(u.origin + '/', 301);
    if (ruta === '/contenido.json' || /^\/assets\/editor\/[\w.-]+$/.test(ruta)) { const x = await sacha().fetch(r); return x.status === 404 ? noEsta(r, env) : x; }
    return publico(r, env, u, ruta);
  }
};

/* ---------- contraseñas: PBKDF2 en seis vueltas de 100.000, el máximo por vuelta en Cloudflare ---------- */
async function cifra(clave, sal = azar(16)) {
  let b = new TextEncoder().encode(clave);
  for (let i = 0; i < 6; i++) { const k = await crypto.subtle.importKey('raw', b, 'PBKDF2', false, ['deriveBits']); b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal + i), iterations: 100000 }, k, 256)); }
  return sal + '$' + [...b].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function coincide(clave, c) { return iguales(await cifra(clave, c.split('$')[0]), c); }
function claveBien(c) {
  c = typeof c === 'string' ? c : ''; if (c.length < 10) throw new Aviso('La contraseña debe tener al menos 10 caracteres.'); if (c.length > 72) throw new Aviso('La contraseña es demasiado larga.');
  if (new Set(c).size < 5) throw new Aviso('Esa contraseña es muy fácil de adivinar. Combina varias palabras o números.'); return c;
}
/* tmp: la contraseña la puso otra persona; al entrar por primera vez se elige una propia */
async function personaNueva(f, tmp) {
  const u = txt(f.get('usuario'), 80).toLowerCase(), n = txt(f.get('nombre'), 40);
  if (!n) throw new Aviso('Escribe el nombre.');
  if (!/^[a-z0-9._@+-]{3,80}$/.test(u)) throw new Aviso('El usuario puede ser un correo o un nombre corto, sin espacios ni tildes.');
  return { u, n, c: await cifra(claveBien(f.get('clave'))), tmp: tmp ? 1 : 0 };
}

/* ---------- archivos: se aceptan por su contenido, nunca por su nombre ---------- */
function clase(b) {
  const x = new Uint8Array(b.buffer ? b : new Uint8Array(b)).subarray(0, 16), s = String.fromCharCode(...x);
  return s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP' ? 'webp' : s.startsWith('\xFF\xD8\xFF') ? 'jpg' : s.startsWith('\x89PNG\r\n\x1A\n') ? 'png' : s.slice(4, 8) === 'ftyp' ? 'mp4' : s.startsWith('\x1A\x45\xDF\xA3') ? 'webm' : '';
}

/* ---------- traer datos de un enlace de YouTube, Instagram o un periódico ---------- */
async function trae(url, max, seg) {
  let r; try { r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'curl/8.5.0', Accept: '*/*' }, signal: AbortSignal.timeout(seg * 1000) }); } catch { throw new Aviso('Ese sitio no respondió.', 500); }
  if (r.status !== 200 || !r.body) throw new Aviso('Ese sitio no respondió.', 500);
  const L = []; let n = 0;
  try { for await (const x of r.body) { n += x.byteLength; if (n > max) throw new Aviso('El video pesa más de 30 MB. Se muestra la portada; para que se mueva, sube una versión más liviana.'); L.push(x); } } catch (x) { throw x instanceof Aviso ? x : new Aviso('Ese sitio no respondió.', 500); }
  const b = new Uint8Array(n); let en = 0; for (const x of L) { b.set(x, en); en += x.byteLength; } return b;
}
const lee8 = b => new TextDecoder().decode(b);
const NOMBRES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', uuml: 'ü', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', iexcl: '¡', iquest: '¿', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ndash: '–', mdash: '—', hellip: '…' };
const claro = s => s.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (t, x, d, n) => { const c = x ? parseInt(x, 16) : d ? +d : 0; return c ? (c < 0x110000 ? String.fromCodePoint(c) : '') : Object.hasOwn(NOMBRES, n) ? NOMBRES[n] : t; });
function meta(h, n) {
  const k = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*?content=(["'])([\\s\\S]*?)\\1`, 'i').exec(h) || new RegExp(`<meta[^>]+content=(["'])([^>]*?)\\1[^>]*?(?:property|name)=["']${k}["']`, 'i').exec(h);
  return m ? claro(claro(m[2])) : '';
}
async function nota(u) {
  const h = lee8(await trae('https://' + u, 5000000, 20)), s = meta(h, 'og:site_name'); let t = meta(h, 'og:title');
  if (s) t = t.replace(new RegExp('\\s+[-|–]\\s+' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'u'), '');
  const m = /"datePublished"\s*:\s*"(\d{4}-\d\d-\d\d)/.exec(h), f = m ? m[1] : meta(h, 'article:published_time').slice(0, 10);
  return { t: txt(t, 200), f: /^\d{4}-\d\d-\d\d$/.test(f) ? f : '' };
}
const deInstagram = u => /^https:\/\/[\w.-]+\.(cdninstagram\.com|fbcdn\.net)\//.test(u);
async function reel(id) {
  const u = `https://www.instagram.com/p/${id}/embed/captioned/`; let h;
  try { h = lee8(await trae(u, 4000000, 15)); } catch { await new Promise(s => setTimeout(s, 2000)); h = lee8(await trae(u, 4000000, 20)); }   // a veces Instagram no contesta a la primera
  let p = {}, m = /"contextJSON"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(h); if (m) try { p = JSON.parse(JSON.parse(`"${m[1]}"`))?.gql_data?.shortcode_media || {}; } catch { p = {}; }
  m = /class="EmbeddedMediaImage"[^>]*src="(https:[^"]+)"/.exec(h); const foto = m ? claro(m[1]) : p.display_url || '';
  let t = String(p.edge_media_to_caption?.edges?.[0]?.node?.text || '').split('\n')[0].replace(/[#@][\w.]+|[^\p{L}\p{N}\p{P}\s$%+]/gu, '').replace(/\s+/g, ' ').trim();   // primera línea, sin etiquetas ni emojis
  if ((m = /^(.{12,70}?[!?]|.{12,70}?(?=[,.:;]))(\s|[,.:;]|$)/u.exec(t))) t = m[1]; else if ([...t].length > 70 && (m = /^(.{1,64})\s/u.exec(t))) t = m[1];
  return { t: txt(t.replace(/\.+$/, ''), 90), foto, video: p.video_url || '' };
}

/* ======================  LA BASE DE DATOS Y LA INTRANET  ====================== */
export class Sacha extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    for (const x of [
      'usuarios(i INTEGER PRIMARY KEY AUTOINCREMENT, u TEXT UNIQUE, n TEXT, c TEXT, sello TEXT, tmp INTEGER)',
      'sesiones(id TEXT PRIMARY KEY, u TEXT, sello TEXT, t INTEGER, token TEXT)',
      'intentos(i INTEGER PRIMARY KEY AUTOINCREMENT, k TEXT, t INTEGER)', 'envios(i INTEGER PRIMARY KEY AUTOINCREMENT, k TEXT, t INTEGER)',
      'mensajes(i INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, ok INTEGER, aut TEXT, d TEXT)',
      'contenido(k TEXT PRIMARY KEY, c TEXT)', 'copias(i INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, f INTEGER, n TEXT, k TEXT, d TEXT)',
      'archivos(n TEXT PRIMARY KEY, tam INTEGER, f INTEGER)', 'trozos(n TEXT, de INTEGER, b BLOB, PRIMARY KEY(n, de)) WITHOUT ROWID', 'ajustes(k TEXT PRIMARY KEY, v TEXT)'
    ]) this.sql.exec('CREATE TABLE IF NOT EXISTS ' + x);
  }
  todo(q, ...v) { return this.sql.exec(q, ...v).toArray(); }
  uno(q, ...v) { return this.todo(q, ...v)[0]; }
  junto(f) { return this.ctx.storage.transactionSync(f); }

  /* ---------- archivos subidos ---------- */
  guarda(n, b, de = 0) { for (let i = 0; i < b.byteLength; i += MEGA) this.sql.exec('INSERT INTO trozos VALUES(?,?,?)', n, de + i, b.slice(i, i + MEGA)); this.sql.exec('INSERT INTO archivos VALUES(?,?,?) ON CONFLICT(n) DO UPDATE SET tam=excluded.tam, f=excluded.f', n, de + b.byteLength, ahora()); }
  quita(n) { this.sql.exec('DELETE FROM trozos WHERE n=?', n); this.sql.exec('DELETE FROM archivos WHERE n=?', n); }
  /* pasa a la web un archivo ya completo y devuelve su dirección */
  publica(n) {
    const x = clase(this.uno('SELECT b FROM trozos WHERE n=? AND de=0', n)?.b || new Uint8Array()); if (!x) { this.quita(n); throw new Aviso('Ese archivo no es una foto ni un video MP4.'); }
    const a = 'assets/editor/' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + azar(6) + '.' + x;
    this.junto(() => { this.sql.exec('UPDATE trozos SET n=? WHERE n=?', a, n); this.sql.exec('UPDATE archivos SET n=?, f=? WHERE n=?', a, ahora(), n); }); return a;
  }
  sirve(r, n, cab) {
    const x = this.uno('SELECT tam FROM archivos WHERE n=?', n); if (!x) return null;
    const c = clase(this.uno('SELECT substr(b,1,16) AS b FROM trozos WHERE n=? AND de=0', n).b);
    return entrega(r, x.tam, TIPOS[c] || 'application/octet-stream', { 'Content-Security-Policy': "default-src 'none'", 'X-Robots-Tag': 'noindex', ...cab }, en => { const y = this.uno('SELECT de, b FROM trozos WHERE n=? AND de<=? ORDER BY de DESC LIMIT 1', n, en); return y && [y.b, y.de]; });
  }

  /* ---------- contenido de la web y versiones anteriores ---------- */
  contenido() { const d = {}; for (const x of this.todo('SELECT k, c FROM contenido')) d[x.k] = JSON.parse(x.c); return d; }
  guardaCopia(k, n, sola) {
    const u = this.uno('SELECT i, f, n, k FROM copias ORDER BY i DESC LIMIT 1');
    if (!sola && u && u.n === n && u.k !== '["todo"]' && u.f > ahora() - 15) { this.sql.exec('UPDATE copias SET k=?, f=? WHERE i=?', JSON.stringify([...new Set([...JSON.parse(u.k), k])]), ahora(), u.i); return; }   // varias secciones guardadas de una vez
    this.sql.exec('INSERT INTO copias(id,f,n,k,d) VALUES(?,?,?,?,?)', azar(8), ahora(), n, JSON.stringify([k]), JSON.stringify(this.contenido()));
    this.sql.exec('DELETE FROM copias WHERE i NOT IN (SELECT i FROM copias ORDER BY i DESC LIMIT ?)', COPIAS);
  }
  cambio() { this.sql.exec("INSERT INTO ajustes VALUES('version',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", azar(6)); }
  /* borra subidas que ya no usa la web ni ninguna versión guardada, después de dos días, y las que quedaron a medias */
  limpia() {
    this.sql.exec("DELETE FROM trozos WHERE n IN (SELECT n FROM archivos WHERE n LIKE 'sube-%' AND f<?)", ahora() - 86400); this.sql.exec("DELETE FROM archivos WHERE n LIKE 'sube-%' AND f<?", ahora() - 86400);
    for (const x of this.todo("SELECT n FROM archivos WHERE n LIKE 'assets/editor/%' AND f<?", ahora() - 172800)) if (!this.uno('SELECT 1 FROM contenido WHERE instr(c,?) UNION ALL SELECT 1 FROM copias WHERE instr(d,?) LIMIT 1', x.n, x.n)) this.quita(x.n);
  }

  /* ---------- personas y sesión ---------- */
  gente() { return this.todo('SELECT * FROM usuarios ORDER BY i'); }   // la primera cuenta es la administradora: nadie puede quitarla
  async sesion(r) {
    const c = /(?:^|;\s*)sacha=([0-9a-f]{64})/.exec(r.headers.get('Cookie') || ''); if (!c) return null;
    const id = await huella(c[1]), s = this.uno('SELECT * FROM sesiones WHERE id=? AND t>?', id, ahora() - HORAS * 3600), l = s && this.gente(), y = s && l.find(x => x.u === s.u && x.sello === s.sello);
    return y ? { ...y, id, token: s.token, jefa: l[0].u === y.u } : null;   // sin sesión si se le quitó el acceso o cambió su contraseña
  }
  async abre(u) {
    const c = azar(32); this.sql.exec('DELETE FROM sesiones WHERE t<?', ahora() - HORAS * 3600); this.sql.exec('INSERT INTO sesiones VALUES(?,?,?,?,?)', await huella(c), u.u, u.sello, ahora(), azar(24));
    return this.va('', `sacha=${c}; Path=/${this.env.ENTRADA}; HttpOnly; Secure; SameSite=Lax`);
  }
  va(a = '', galleta) { const h = new Headers({ Location: `/${this.env.ENTRADA}${a}`, 'Cache-Control': 'no-store' }); if (galleta) h.append('Set-Cookie', galleta); return new Response(null, { status: 303, headers: h }); }
  /* intentos cada 15 minutos: 6 por persona y conexión, 20 por conexión y 40 por persona desde cualquier parte. Se cuentan antes de comprobar, para que varios a la vez no se cuelen */
  async frena(r, u) {
    const ip = conexion(r), k = [await huella(ip + '|' + u), await huella(ip), await huella('|' + u)], n = [6, 20, 40]; this.sql.exec('DELETE FROM intentos WHERE t<?', ahora() - 900);
    if (k.some((x, i) => this.uno('SELECT count(*) AS n FROM intentos WHERE k=?', x).n >= n[i])) throw new Aviso('Demasiados intentos. Espera 15 minutos y vuelve a probar.');
    for (const x of k) this.sql.exec('INSERT INTO intentos(k,t) VALUES(?,?)', x, ahora());
    return () => { for (const x of [k[0], k[2]]) this.sql.exec('DELETE FROM intentos WHERE k=?', x); this.sql.exec('DELETE FROM intentos WHERE i=(SELECT max(i) FROM intentos WHERE k=?)', k[1]); };   // acertó: se olvidan
  }
  porVer() { return this.uno("SELECT count(*) AS n FROM mensajes WHERE ok=0 AND aut<>'van'").n; }   // mensajes sin atender

  /* ---------- páginas de entrada ---------- */
  hoja(titulo, cuerpo, error = '', codigo = 200) {
    const E = '/' + this.env.ENTRADA, v = PANEL.v;
    return new Response(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${e(titulo)} · Proyecto Sacha</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${E}/acceso.css?v=${v}"></head><body><main><img class="logo" src="/assets/logo/sacha-logo-oro.svg" alt="Proyecto Sacha" width="150" height="56"><h1>${e(titulo)}</h1>${error ? `<p class="mal" role="alert">${e(error)}</p>` : ''}${cuerpo}</main><script src="${E}/acceso.js?v=${v}"></script></body></html>`,
      { status: codigo, headers: { ...GENERALES, 'X-Frame-Options': 'DENY', 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" } });
  }
  campo(n, l, tipo = 'text', auto = 'off', v = '', ayuda = '') { return `<label for="${n}">${e(l)}</label><input id="${n}" name="${n}" type="${tipo}" autocomplete="${auto}"${n === 'usuario' ? ' autocapitalize="none" spellcheck="false"' : ''} value="${e(v)}" required${ayuda ? ` aria-describedby="${n}-a"` : ''}>${ayuda ? `<small id="${n}-a">${e(ayuda)}</small>` : ''}`; }

  async conCodigo(r, f, bueno) { const bien = await this.frena(r, 'codigo'); if (!await iguales(txt(f.get('codigo'), 60).toUpperCase(), bueno.toUpperCase())) throw new Aviso('El código no coincide.'); bien(); }
  /* primera vez: se crea la cuenta de la administradora */
  async primera(r, f) {
    const bueno = this.env.CODIGO || ''; let error = '';
    if (bueno.length < 8) return this.hoja('Falta un paso', '<p>Para crear la primera cuenta, añade en Cloudflare el secreto <b>CODIGO</b> con una palabra de 8 letras o más.</p>');
    if (f) try {
      await this.conCodigo(r, f, bueno); const u = await personaNueva(f, f.get('temporal') === '1'); u.sello = azar(16);
      this.junto(() => { if (this.gente().length) throw new Aviso('Ya existe una cuenta.'); this.sql.exec('INSERT INTO usuarios(u,n,c,sello,tmp) VALUES(?,?,?,?,?)', u.u, u.n, u.c, u.sello, u.tmp); }); return await this.abre(u);
    } catch (x) { if (!(x instanceof Aviso)) throw x; error = x.message; }
    const v = n => String(f?.get(n) ?? '');
    return this.hoja('Crea la cuenta de la administradora', `<p>Es la cuenta principal: puede cambiar la web y dar acceso a otras personas, y nadie más puede quitarla.</p><form method="post">${this.campo('codigo', 'Código', 'text', 'off', v('codigo'))}${this.campo('nombre', 'Nombre de la administradora', 'text', 'name', v('nombre') || JEFA)}${this.campo('usuario', 'Usuario o correo', 'text', 'username', v('usuario'))}${this.campo('clave', 'Contraseña', 'password', 'new-password', '', 'Al menos 10 caracteres. Una frase larga es fácil de recordar.')}<button>Crear la cuenta</button></form>`, error);
  }
  /* la administradora olvidó su contraseña: quien maneja la cuenta de Cloudflare añade el secreto RECUPERA; cada palabra sirve una sola vez */
  async recupera(r, f, jefa) {
    let error = '';
    if (f) try {
      await this.conCodigo(r, f, this.env.RECUPERA); const u = { ...jefa, c: await cifra(claveBien(f.get('clave'))), sello: azar(16) }, h = await huella(this.env.RECUPERA);
      this.junto(() => { this.sql.exec('UPDATE usuarios SET c=?, sello=?, tmp=0 WHERE i=?', u.c, u.sello, u.i); this.sql.exec("INSERT INTO ajustes VALUES('recuperada',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", h); }); return await this.abre(u);
    } catch (x) { if (!(x instanceof Aviso)) throw x; error = x.message; }
    return this.hoja('Nueva contraseña', `<p>Es para la cuenta de la administradora, <b>${e(jefa.n)}</b> (usuario: ${e(jefa.u)}).</p><form method="post">${this.campo('codigo', 'Código', 'text', 'off', String(f?.get('codigo') ?? ''))}${this.campo('clave', 'Nueva contraseña', 'password', 'new-password', '', 'Al menos 10 caracteres.')}<button>Guardar y entrar</button></form>`, error);
  }
  async entra(r, f) {
    let error = '';
    if (f) try {
      const u = txt(f.get('usuario'), 80).toLowerCase(), bien = await this.frena(r, u), p = this.uno('SELECT * FROM usuarios WHERE u=?', u);
      const ok = await coincide(String(f.get('clave') ?? '').slice(0, 200), p ? p.c : '0$0');   // tarda lo mismo si el usuario no existe
      if (p && ok) { bien(); return await this.abre(p); }
      error = 'El usuario o la contraseña no coinciden.';
    } catch (x) { if (!(x instanceof Aviso)) throw x; error = x.message; }
    return this.hoja('Intranet de Sacha', `<p>Entra para leer los mensajes de la gente y cambiar los animales, los pacientes, los videos y las noticias de la web.</p><form method="post">${this.campo('usuario', 'Usuario o correo', 'text', 'username', String(f?.get('usuario') ?? ''))}${this.campo('clave', 'Contraseña', 'password', 'current-password')}<button>Entrar</button></form><p class="nota">¿Olvidaste tu contraseña? Pide a otra persona del equipo que te ponga una nueva.</p><p class="nota"><a href="/">Volver a la web</a></p>`, error);
  }
  /* quien entra con la contraseña que le pasaron elige la suya */
  async estrena(f, yo) {
    let error = '';
    if (f) try {
      const c = claveBien(f.get('clave')); if (await coincide(c, yo.c)) throw new Aviso('Elige una contraseña distinta de la que te pasaron.');
      this.cambiaClave(yo, await cifra(c), 0); return this.va();
    } catch (x) { if (!(x instanceof Aviso)) throw x; error = x.message; }
    return this.hoja('Elige tu contraseña', `<p>Hola, ${e(yo.n.split(' ')[0])}. La contraseña con la que entraste es solo para empezar. Escribe una que solo tú conozcas.</p><form method="post" action="/${this.env.ENTRADA}">${`<input type="text" name="usuario" autocomplete="username" value="${e(yo.u)}" hidden>`}${this.campo('clave', 'Tu nueva contraseña', 'password', 'new-password', '', 'Al menos 10 caracteres. Una frase larga es fácil de recordar.')}<button>Guardar y entrar</button></form>`, error);
  }
  cambiaClave(p, c, tmp, sesion = p.id) { const s = azar(16); this.junto(() => { this.sql.exec('UPDATE usuarios SET c=?, sello=?, tmp=? WHERE u=?', c, s, tmp, p.u); this.sql.exec('DELETE FROM sesiones WHERE u=? AND id<>?', p.u, sesion || ''); if (sesion) this.sql.exec('UPDATE sesiones SET sello=? WHERE id=?', s, sesion); }); }

  /* la misma página que ve el público, con la intranet encima */
  pagina(yo) {
    const E = this.env.ENTRADA, no = azar(16), v = PANEL.v, d = JSON.stringify({ url: E, token: yo.token, nombre: yo.n, adm: yo.jefa, n: this.porVer() }).replace(/[<>&'\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    let h = TEXTOS['index.html'].replace(/<meta http-equiv="Content-Security-Policy" content="[^"]+">\s*/, '');
    h = h.replace('<head>', () => `<head><meta name="robots" content="noindex"><style>.ed-on body>*:not(.ed){visibility:hidden}</style><script nonce="${no}">window.SACHA_PANEL=${d};document.documentElement.classList.add('ed-on')</script>`);
    const i = h.lastIndexOf('</body>'); h = h.slice(0, i) + `<link rel="stylesheet" href="/${E}/editor.css?v=${v}"><script src="/${E}/editor.js?v=${v}" defer></script>` + h.slice(i);
    return new Response(h, { headers: { ...GENERALES, 'X-Frame-Options': 'DENY', 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Security-Policy': `default-src 'self'; script-src 'self' 'nonce-${no}'; style-src 'self' 'unsafe-inline'; ${LUGARES}; frame-ancestors 'none'` } });
  }

  async fetch(r) {
    const u = new URL(r.url), ruta = decodeURIComponent(u.pathname);
    try {
      if (ruta === '/contenido.json') {
        const v = this.uno("SELECT v FROM ajustes WHERE k='version'")?.v, d = this.contenido(); if (!v || !Object.keys(d).length) return new Response(null, { status: 204, headers: { ...GENERALES, 'Cache-Control': 'no-cache' } });
        const h = { ...GENERALES, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache', ETag: `W/"${v}"` };
        return (r.headers.get('If-None-Match') || '').includes(`"${v}"`) ? new Response(null, { status: 304, headers: h }) : new Response(JSON.stringify(d), { headers: h });
      }
      if (ruta.startsWith('/assets/editor/')) return this.sirve(r, ruta.slice(1), { 'Cache-Control': 'public, max-age=31536000, immutable' }) || new Response(null, { status: 404 });
      if (r.method === 'POST' && !this.propio(r, u)) return json({ error: 'Petición no válida.' }, 403);
      if (ruta === '/enviar') return await this.recibe(r);
      return await this.intranet(r, u, ruta);
    } catch (x) {
      if (!(x instanceof Aviso)) console.error(x);
      return json({ error: x instanceof Aviso ? x.message : ruta === '/enviar' ? 'No se pudo guardar.' : 'Algo falló en el servidor. Vuelve a intentarlo.' }, x instanceof Aviso ? x.codigo : 500);
    }
  }
  /* los formularios solo se aceptan desde la propia web */
  propio(r, u) { try { return new URL(r.headers.get('Origin') || r.headers.get('Referer') || '').host === u.host; } catch { return false; } }

  /* ---------- lo que envía la gente desde la web ----------
     La web pide llamar primero al 911 o al 181: aquí llega qué les contestaron. Si la autoridad ya va, el mensaje es solo informativo.
     Aquí solo se puede entregar un mensaje: nadie puede leerlos ni cambiarlos sin entrar con su usuario. No se envía ningún correo. */
  async recibe(r) {
    const pesada = 'La foto pesa demasiado. Envía el mensaje sin ella o con una más liviana.'; if (+(r.headers.get('Content-Length') || 0) > MAX_FOTO + 65536) throw new Aviso(pesada);
    let f; try { f = await r.formData(); } catch { throw new Aviso('Petición no válida.', 400); }
    if (txt(f.get('web'), 200)) return json({ ok: 1 });   // casilla invisible: solo la llenan los programas de spam
    const pide = (v, t) => { if (!v) throw new Aviso(t); return v; };
    const m = { id: azar(12), f: ahora(), ok: false, nombre: pide(txt(f.get('nombre'), 80), 'Escribe tu nombre.') };
    const tel = () => { const t = txt(f.get('tel'), 30); if (!/^[\d\s()+.-]+$/.test(t) || t.replace(/\D/g, '').length < 7) throw new Aviso('Escribe un teléfono válido.'); return t; };
    let foto = null;
    if (f.get('tipo') === 'reporte') {
      const t = tel(), aut = String(f.get('aut') ?? ''); if (!['van', 'nocontestan', 'nopueden'].includes(aut)) throw new Aviso('Cuéntanos qué te dijeron en el 911 o en el 181.');
      const g = String(f.get('gps') ?? ''), gps = /^-?\d{1,2}\.\d{3,6},-?\d{1,3}\.\d{3,6}$/.test(g) ? g : '', lugar = txt(f.get('lugar'), 200); if (!gps) pide(lugar, 'Indica dónde está el animal.');
      const detalle = corta(String(f.get('detalle') ?? '').split(/\r\n|\r|\n/).map(x => txt(x, 1000)).filter(Boolean).join('\n'), 1000);
      Object.assign(m, { tipo: 'reporte', situacion: txt(f.get('situacion'), 80), animal: txt(f.get('animal'), 80), lugar, gps, detalle, tel: t, aut });
      const p = f.get('foto');
      if (p && typeof p !== 'string' && p.size) { if (p.size > MAX_FOTO) throw new Aviso(pesada); foto = new Uint8Array(await p.arrayBuffer()); if (!['jpg', 'png', 'webp'].includes(clase(foto))) throw new Aviso('Esa foto no se pudo abrir. Usa una JPG o PNG.'); }
    } else if (f.get('tipo') === 'apadrina') {
      const t = tel(), x = parseInt(f.get('monto'), 10) || 0; if (x < 1 || x > 99999) throw new Aviso('Elige un monto.');
      Object.assign(m, { tipo: 'apadrina', paciente: pide(txt(f.get('paciente'), 40), 'Elige a un paciente.'), especie: txt(f.get('especie'), 40), monto: x, tel: t });
    } else throw new Aviso('Petición no válida.');
    const ip = await huella(conexion(r));
    this.junto(() => {   // contra el abuso: 8 envíos por conexión cada 15 minutos y 200 al día en total
      this.sql.exec('DELETE FROM envios WHERE t<?', ahora() - 86400); const n = (q, ...v) => this.uno('SELECT count(*) AS n FROM ' + q, ...v).n;
      if (n('envios WHERE k=? AND t>?', ip, ahora() - 900) >= POR_PERSONA || n('envios') >= POR_DIA) throw new Aviso('Recibimos muchos mensajes seguidos desde tu conexión. Escríbenos por WhatsApp, por favor.');
      while (n('mensajes') >= MAX_MENSAJES) {   // primero salen los más antiguos ya atendidos o informativos; los pendientes no se borran solos
        const x = this.uno("SELECT id FROM mensajes WHERE ok=1 OR aut='van' ORDER BY i LIMIT 1"); if (!x) throw new Aviso('La bandeja está llena. Escríbenos por WhatsApp, por favor.');
        this.borraMensaje(x.id);
      }
      this.sql.exec('INSERT INTO envios(k,t) VALUES(?,?)', ip, ahora()); if (foto) { this.guarda('mensaje-' + m.id, foto); m.foto = true; }
      this.sql.exec('INSERT INTO mensajes(id,ok,aut,d) VALUES(?,0,?,?)', m.id, m.aut || '', JSON.stringify(m));
    });
    return json({ ok: 1 });
  }
  borraMensaje(id) { this.quita('mensaje-' + id); this.sql.exec('DELETE FROM mensajes WHERE id=?', id); }

  async intranet(r, u, ruta) {
    const E = '/' + this.env.ENTRADA.toLowerCase(), a = u.searchParams.get('a') || '', post = r.method === 'POST', yo = await this.sesion(r);
    if (!post && r.method !== 'GET') return new Response(null, { status: 405 });
    if (ruta !== E) {   // el editor solo se entrega con sesión; los estilos de la entrada, a quien ya conoce la dirección
      const n = ruta.slice(E.length + 1), x = Object.hasOwn(PANEL.archivos, n) ? PANEL.archivos[n] : null;
      if (!x || !n.startsWith('acceso.') && !yo) return new Response('No encontrado', { status: 404, headers: { ...GENERALES, 'X-Robots-Tag': 'noindex' } });
      return new Response(x, { headers: { ...GENERALES, 'Content-Type': (n.endsWith('.css') ? 'text/css' : 'text/javascript') + '; charset=utf-8', 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Robots-Tag': 'noindex' } });
    }
    const gente = this.gente(), forma = async () => post ? await r.formData().catch(() => new FormData()) : null;
    if (!a) {
      if (!gente.length) return this.primera(r, await forma());
      if ((this.env.RECUPERA || '').length >= 8 && this.uno("SELECT v FROM ajustes WHERE k='recuperada'")?.v !== await huella(this.env.RECUPERA)) return this.recupera(r, await forma(), gente[0]);
      if (!yo) return this.entra(r, await forma());
      if (yo.tmp) return this.estrena(await forma(), yo);
      return this.pagina(yo);
    }
    if (!yo || yo.tmp) return json({ error: 'Tu sesión terminó. Vuelve a entrar: tus cambios sin guardar te esperan.' }, 401);
    if ((post || a === 'info') && r.headers.get('X-Token') !== yo.token) throw caducada();

    switch (a) {
      case 'hola': this.sql.exec('UPDATE sesiones SET t=? WHERE id=? AND t<?', ahora(), yo.id, ahora() - 600); return json({ ok: 1, n: this.porVer() });
      case 'salir': if (post) this.sql.exec('DELETE FROM sesiones WHERE id=?', yo.id); return post ? json({ ok: 1 }) : this.va();
      case 'guardar': {
        if (!post) break;
        const b = await r.text(); let j; try { j = b.length > 2 * MAX_SECCION ? null : JSON.parse(b); } catch { j = null; }
        const k = j?.k, c = j?.c ?? null, t = JSON.stringify(c); if (!SECCIONES.includes(k) || typeof c !== 'object' || Array.isArray(c) || t.length > MAX_SECCION) throw new Aviso('No se pudo leer el cambio.', 400);
        if (c && !Array.isArray(c[k === 'videos' ? 'grupos' : 'lista'])) throw new Aviso('El cambio llegó incompleto. Vuelve a guardarlo.', 400);
        this.junto(() => {
          if ((this.uno('SELECT c FROM contenido WHERE k=?', k)?.c ?? 'null') !== JSON.stringify(j.antes ?? null)) throw new Aviso('Otra persona del equipo cambió esta sección mientras editabas. Copia tus textos, descarta y recarga para ver los suyos.', 409);
          this.guardaCopia(k, yo.n); if (c) this.sql.exec('INSERT INTO contenido VALUES(?,?) ON CONFLICT(k) DO UPDATE SET c=excluded.c', k, t); else this.sql.exec('DELETE FROM contenido WHERE k=?', k);
          this.cambio(); this.limpia();
        });
        return json({ ok: 1 });
      }
      case 'subir': {
        if (!post) break;
        const f = await r.formData(), id = String(f.get('id') ?? ''), de = parseInt(f.get('desde'), 10), T = parseInt(f.get('total'), 10) || 0, p = f.get('parte');
        if (!/^[0-9a-f]{24}$/.test(id) || !(de >= 0) || T < 1) break;
        if (T > MAX_ARCHIVO) throw new Aviso('El archivo pesa más de 30 MB.', 413);
        const n = 'sube-' + await huella(yo.u + id), b = p && typeof p !== 'string' ? new Uint8Array(await p.arrayBuffer()) : new Uint8Array();
        if ((this.uno('SELECT tam FROM archivos WHERE n=?', n)?.tam || 0) !== de || !b.length || de + b.length > T) { this.quita(n); throw new Aviso('La subida se interrumpió. Vuelve a intentarlo.', 409); }
        this.junto(() => this.guarda(n, b, de)); return json(de + b.length === T ? { ref: this.publica(n) } : { ok: 1 });
      }
      case 'info': {
        const red = u.searchParams.get('red'), id = u.searchParams.get('id') || '';
        if (red === 'web') { const w = u.searchParams.get('u') || ''; return json(w.length > 600 || !new RegExp('^(?:[a-z0-9-]+\\.)*(?:' + MEDIOS.map(x => x.replace(/\./g, '\\.')).join('|') + ')/[\\w./%-]*$', 'i').test(w) ? {} : await nota(w)); }
        if (!/^[\w-]{5,40}$/.test(id)) throw new Aviso('Enlace no válido.', 400);
        if (red === 'yt') return json({ t: txt(JSON.parse(lee8(await trae('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), 100000, 12))).title, 120) });
        const x = await reel(id), pone = async (url, max, seg) => { const b = await trae(url, max, seg), n = 'sube-' + azar(16); this.junto(() => this.guarda(n, b)); return this.publica(n); };
        if (u.searchParams.get('parte') === 'video') return json(deInstagram(x.video) ? { vid: await pone(x.video, MAX_ARCHIVO, 120) } : {});
        return json({ t: x.t, foto: deInstagram(x.foto) ? await pone(x.foto, 8000000, 20) : '', video: !!x.video, solo: !x.video });
      }
      case 'equipo': {
        const f = await forma(), q = String(f?.get('que') ?? ''), w = txt(f?.get('usuario'), 80).toLowerCase(), jefa = gente[0].u;
        if (q === 'nueva') { const n = await personaNueva(f, true); if (this.uno('SELECT 1 FROM usuarios WHERE u=?', n.u)) throw new Aviso('Ese usuario ya existe.'); this.sql.exec('INSERT INTO usuarios(u,n,c,sello,tmp) VALUES(?,?,?,?,1)', n.u, n.n, n.c, azar(16)); }
        else if (q === 'quita') { if (w === yo.u) throw new Aviso(yo.jefa ? 'La cuenta de la administradora no se puede quitar.' : 'No puedes quitarte a ti. Pídeselo a otra persona del equipo.'); if (w === jefa) throw new Aviso('Nadie puede quitar a la administradora.'); this.junto(() => { this.sql.exec('DELETE FROM usuarios WHERE u=?', w); this.sql.exec('DELETE FROM sesiones WHERE u=?', w); }); }
        else if (q === 'clave') { if (w === jefa && !yo.jefa) throw new Aviso('Solo la administradora puede cambiar su contraseña.'); const p = this.uno('SELECT * FROM usuarios WHERE u=?', w); if (!p) throw new Aviso('Esa persona ya no tiene acceso.'); const suya = w === yo.u; this.cambiaClave(p, await cifra(claveBien(f.get('clave'))), suya && f.get('temporal') !== '1' ? 0 : 1, suya ? yo.id : ''); }
        else if (post) throw new Aviso('Petición no válida.');
        return json({ dicho: { nueva: 'Persona añadida. Pásale la dirección de esta página, su usuario y su contraseña: al entrar elegirá una propia.', quita: 'Acceso quitado.', clave: w === yo.u ? 'Contraseña cambiada.' : 'Contraseña cambiada. Al entrar elegirá una propia.' }[q] || '', gente: this.gente().map((x, i) => ({ u: x.u, n: x.n, yo: x.u === yo.u, adm: i === 0 })) });
      }
      case 'mensajes': {
        const f = await forma(), id = String(f?.get('id') ?? ''), q = String(f?.get('que') ?? '');
        if (post) this.junto(() => { if (q === 'borra') this.borraMensaje(id); else this.sql.exec('UPDATE mensajes SET ok=? WHERE id=?', q === 'listo' ? 1 : 0, id); });
        return json({ mensajes: this.todo('SELECT ok, d FROM mensajes ORDER BY i DESC').map(x => ({ ...JSON.parse(x.d), ok: !!x.ok })) });
      }
      case 'foto': { const id = u.searchParams.get('id') || ''; return /^[0-9a-f]{24}$/.test(id) && this.sirve(r, 'mensaje-' + id, { 'Cache-Control': 'private, max-age=3600' }) || json({ error: 'Esa foto ya no está.' }, 404); }
      /* volver la web a como estaba antes de un cambio; el estado actual también queda guardado, así que se puede deshacer */
      case 'copias': {
        const f = await forma();
        if (post) this.junto(() => {
          const x = this.uno('SELECT d FROM copias WHERE id=?', String(f.get('id') ?? '')); if (!x) throw new Aviso('Esa versión ya no está.');
          this.guardaCopia('todo', yo.n, true); this.sql.exec('DELETE FROM contenido'); for (const [k, c] of Object.entries(JSON.parse(x.d))) this.sql.exec('INSERT INTO contenido VALUES(?,?)', k, JSON.stringify(c)); this.cambio();
        });
        return json({ copias: this.todo('SELECT id, f, n, k FROM copias ORDER BY i DESC').map(x => ({ ...x, k: JSON.parse(x.k) })) });
      }
    }
    throw new Aviso('Petición no válida.', 400);
  }
}
