/* =========================================================
   AMUREK · utilidades comunes de las propuestas
   ========================================================= */
import { logo, VISTA, TRAZOS } from './marca.js';
export { logo };

export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, k) => a + (b - a) * k;
export const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
export const entre = (v, a, b) => suave((v - a) / (b - a));
export const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* progreso de una sección fijada: 0 al llegar, 1 al soltarse */
export const avance = (el) => { const r = el.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); };

/* un solo reloj; cada pieza dice si se ve */
const piezas = [];
let antes = performance.now(), reloj = 0;
(function paso(ahora) {
  requestAnimationFrame(paso);
  const dt = Math.min(.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora; reloj += dt;
  if (document.hidden) return;
  for (const p of piezas) if (p.visto) p.fn(reloj, dt);
})(antes);
export function animar(el, fn) {
  const p = { fn, visto: !el }; piezas.push(p);
  if (el) new IntersectionObserver(([e]) => (p.visto = e.isIntersecting), { rootMargin: '120px 0px' }).observe(el);
  return () => { const i = piezas.indexOf(p); i >= 0 && piezas.splice(i, 1); };
}

/* entrada de la portada: empieza al irse la carga y sigue el reloj, no los cuadros */
export function llegada(ms) {
  let t0 = 0;
  return () => { const c = document.getElementById('carga'); if (!t0 && (!c || c.classList.contains('fuera'))) t0 = performance.now(); return t0 ? (quieto ? 1 : lim((performance.now() - t0) / ms)) : 0; };
}

export const puntero = { x: -9999, y: -9999, activo: false };
addEventListener('pointermove', (e) => { puntero.x = e.clientX; puntero.y = e.clientY; puntero.activo = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => (puntero.activo = false));

const RUTAS = [['../index.html', 'Tablero', 'tablero'], ['../gota/', '1 · Gota', 'gota'], ['../estrias/', '2 · Estrías', 'estrias'], ['../capas/', '3 · Capas', 'capas']];

export function montar(actual) {
  $$('[data-logo]').forEach((e) => (e.innerHTML = logo()));
  const n = document.createElement('nav'); n.className = 'rutas'; n.setAttribute('aria-label', 'Propuestas');
  n.innerHTML = RUTAS.map(([h, t, id]) => `<a href="${h}"${id === actual ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  document.body.append(n);
  const vistos = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); vistos.unobserve(e.target); } }), { threshold: .18 });
  $$('.ver').forEach((e) => vistos.observe(e));
  const nav = $('.nav'), zonas = $$('[data-tema]').filter((e) => e !== nav);
  const tema = () => { const z = zonas.find((e) => { const r = e.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }); if (z && nav) nav.dataset.tema = z.dataset.tema; };
  addEventListener('scroll', tema, { passive: true }); addEventListener('resize', tema); tema();
  return { tema };
}

/* la carga: dura lo justo y se salta con ?sin */
export function cargar(el, duracion, pintar) {
  return new Promise((listo) => {
    if (!el) return listo();
    if (/[?&]sin/.test(location.search) || quieto) { el.remove(); return listo(); }
    document.documentElement.style.overflow = 'hidden';
    scrollTo(0, 0);
    let t0 = 0, hecho = false;
    const fin = () => { if (hecho) return; hecho = true; document.documentElement.style.overflow = ''; el.classList.add('fuera'); listo(); setTimeout(() => el.remove(), 900); };
    (function cuadro(ahora) {
      if (hecho) return; if (!t0) t0 = ahora;
      const k = lim((ahora - t0) / duracion); pintar(k, (ahora - t0) / 1000);
      if (k >= 1) return setTimeout(fin, 120);
      requestAnimationFrame(cuadro);
    })(performance.now());
    el.addEventListener('click', fin);
    setTimeout(fin, duracion + 5000);
  });
}

/* dibuja el logotipo oficial en un lienzo 2D; devuelve dónde quedó el punto */
let _trazos;
function trazosDelLogo() {
  if (_trazos) return _trazos;
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${TRAZOS}</svg>`, 'image/svg+xml');
  _trazos = [...doc.querySelectorAll('path')].map((p) => {
    const t = p.closest('g[transform]'), m = t && /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(t.getAttribute('transform') || '');
    return { d: new Path2D(p.getAttribute('d')), x: m ? +m[1] : 0, y: m ? +m[2] : 0 };
  });
  return _trazos;
}
export function dibujarLogo(c, x, y, ancho, color, colorPunto) {
  const [vx, vy, vw] = VISTA.split(' ').map(Number), s = ancho / vw;
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(-vx, -vy); c.fillStyle = color;
  for (const t of trazosDelLogo()) { c.save(); c.translate(t.x, t.y); c.fill(t.d, 'evenodd'); c.restore(); }
  if (colorPunto) { c.fillStyle = colorPunto; c.beginPath(); c.arc(744.3, 188, 13.06, 0, 6.2832); c.fill(); }
  c.restore();
  return { x: x + (744.3 - vx) * s, y: y + (188 - vy) * s, r: 13.06 * s, alto: ancho * 146.85 / vw };
}

/* WebGL mínimo: un rectángulo, un shader y texturas */
export function gl(lienzo, frag, opciones = {}) {
  const g = lienzo.getContext('webgl', { alpha: !!opciones.alfa, premultipliedAlpha: true, antialias: false });
  if (!g) return null;
  const sh = (tipo, src) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
  const pr = g.createProgram();
  g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(pr, sh(g.FRAGMENT_SHADER, 'precision highp float;\n' + frag)); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(pr)); return null; }
  g.useProgram(pr);
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const u = {}; const donde = (n) => (n in u ? u[n] : (u[n] = g.getUniformLocation(pr, n)));
  let unidades = 0;
  return {
    g,
    f: (n, x) => g.uniform1f(donde(n), x),
    v2: (n, x, y) => g.uniform2f(donde(n), x, y),
    v3: (n, x, y, z) => g.uniform3f(donde(n), x, y, z),
    v4: (n, x, y, z, w) => g.uniform4f(donde(n), x, y, z, w),
    lista4: (n, arr) => g.uniform4fv(donde(n), arr),
    textura(n) {
      const unidad = unidades++, t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, t);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([10, 10, 10, 255]));
      g.uniform1i(donde(n), unidad);
      return { usar(fuente) { g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, fuente); }, ligar(i) { g.uniform1i(donde(i), unidad); } };
    },
    medir(tope = 1.6) { const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, tope), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } g.viewport(0, 0, w, h); return { w, h, d, cw: r.width, ch: r.height }; },
    pintar() { g.drawArrays(g.TRIANGLES, 0, 3); },
    soltar() { const e = g.getExtension('WEBGL_lose_context'); e && e.loseContext(); }
  };
}
export const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
export const fuentesListas = () => Promise.all(['500 80px "Inter Tight"', '600 40px "Inter Tight"', '500 20px "Inter"'].map((f) => document.fonts.load(f))).catch(() => {});
