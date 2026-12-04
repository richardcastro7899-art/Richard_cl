/* AMUREK · utilidades del inicio */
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

export const puntero = { x: -9999, y: -9999, activo: false };
addEventListener('pointermove', (e) => { puntero.x = e.clientX; puntero.y = e.clientY; puntero.activo = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => (puntero.activo = false));

/* empieza cuando la pantalla de carga se va y sigue el reloj real */
export function llegada(ms) {
  let t0 = 0;
  return () => { const c = document.getElementById('carga'); if (!t0 && (!c || c.classList.contains('fuera') || getComputedStyle(c).display === 'none')) t0 = performance.now(); return t0 ? (quieto ? 1 : lim((performance.now() - t0) / ms)) : 0; };
}
export const fuentesListas = () => Promise.race([Promise.all(['500 80px "Inter Tight"', '600 40px "Inter Tight"', '500 18px "Inter"'].map((f) => document.fonts.load(f))).catch(() => {}), new Promise((r) => setTimeout(r, 1800))]);
