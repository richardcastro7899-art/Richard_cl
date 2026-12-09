/* AMUREK · mezcla · utilidades de movimiento */
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, k) => a + (b - a) * k;
export const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
export const entre = (v, a, b) => suave((v - a) / (b - a));
export const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const sale = (k) => 1 - Math.pow(1 - lim(k), 3);
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
export const tacto = matchMedia('(hover: none)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const avance = (el) => { const r = el.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); };
export const NS = 'http://www.w3.org/2000/svg';

/* el isotipo de la marca («a» con su punto), tal cual el logotipo publicado */
export const ISO = 'M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z';
export const PUNTO = { x: 130.57, y: 144.97, r: 13.06 };

/* un solo reloj; cada pieza corre solo mientras se ve */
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
  if (el) new IntersectionObserver(([e]) => (p.visto = e.isIntersecting), { rootMargin: '140px 0px' }).observe(el);
  return () => { const i = piezas.indexOf(p); if (i >= 0) piezas.splice(i, 1); };
}
export function alVer(el, fn, umbral = .25) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(el); } }, { threshold: umbral });
  io.observe(el);
}

export const puntero = { x: .5, y: .5, px: -9999, py: -9999, activo: false };
addEventListener('pointermove', (e) => { puntero.px = e.clientX; puntero.py = e.clientY; puntero.x = e.clientX / innerWidth; puntero.y = e.clientY / innerHeight; puntero.activo = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => (puntero.activo = false));
