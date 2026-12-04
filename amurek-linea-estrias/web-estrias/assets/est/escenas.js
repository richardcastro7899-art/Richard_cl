/* AMUREK · escenas: vitrina de proyectos y proceso */
import { cristal } from './cristal.js';
import { $, $$, lim, mezcla, entre, eio, quieto, animar, puntero } from './base.js';

/* ---------- proyectos: todo precargado y cambio inmediato ---------- */
export function vitrina() {
  const escena = $('.vitrina__escena'), figs = $$('figure', escena), tabs = $$('.vitrina__lista button'), hoja = $('.vitrina__hoja');
  let i = 0, ver = false, reloj = 0;
  const video = () => figs.forEach((f, k) => { const v = f.querySelector('video'); if (!v) return; if (k === i && ver && !quieto) v.play().catch(() => {}); else if (!f.classList.contains('is-antes')) v.pause(); });
  /* se carga antes de que llegues: al cambiar no hay nada que esperar */
  new IntersectionObserver(([x], io) => {
    if (!x.isIntersecting) return; io.disconnect();
    figs.forEach((f) => { const m = f.querySelector('img, video'); if (m.tagName === 'IMG') { m.loading = 'eager'; m.decode && m.decode().catch(() => {}); } else { m.preload = 'auto'; m.load(); } });
  }, { rootMargin: '1400px 0px' }).observe(escena);
  function ir(k) {
    k = (k + figs.length) % figs.length; if (k === i) return;
    const antes = i; i = k; clearTimeout(reloj);
    figs.forEach((f, n) => { f.classList.remove('entra'); f.classList.toggle('is-antes', n === antes); f.classList.toggle('is-on', n === i); });
    void figs[i].offsetWidth; figs[i].classList.add('entra');
    hoja.classList.remove('pasa'); void hoja.offsetWidth; hoja.classList.add('pasa');
    tabs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
    escena.setAttribute('aria-label', `Ver el proyecto ${tabs[i].querySelector('b').textContent}`);
    video();
    reloj = setTimeout(() => { figs.forEach((f) => f.classList.remove('is-antes', 'entra')); video(); }, 560);
  }
  tabs.forEach((b, n) => {
    b.tabIndex = n ? -1 : 0;
    b.addEventListener('click', () => ir(n));
    b.addEventListener('pointerenter', (ev) => ev.pointerType === 'mouse' && ir(n));
    b.addEventListener('focus', () => ir(n));
    b.addEventListener('keydown', (ev) => {
      const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      const meta = paso ? (n + paso + tabs.length) % tabs.length : ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : -1;
      if (meta >= 0) { ev.preventDefault(); tabs[meta].focus(); }
    });
  });
  /* deslizar con el dedo sobre la obra */
  let x0 = null;
  escena.addEventListener('touchstart', (ev) => (x0 = ev.touches[0].clientX), { passive: true });
  escena.addEventListener('touchend', (ev) => { if (x0 === null) return; const d = ev.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 46) ir(i + (d < 0 ? 1 : -1)); }, { passive: true });
  new IntersectionObserver(([x]) => { ver = x.isIntersecting; video(); }, { threshold: .3 }).observe(escena);
  /* el punto acompaña el cursor sobre la obra */
  const mirar = $('.mirar'); let x = 0, y = 0, sobre = false;
  escena.addEventListener('pointerenter', (ev) => { if (ev.pointerType !== 'mouse') return; sobre = true; x = ev.clientX; y = ev.clientY; });
  escena.addEventListener('pointerleave', () => (sobre = false));
  addEventListener('scroll', () => { if (sobre && !escena.matches(':hover')) sobre = false; }, { passive: true });
  animar(null, (t, dt) => {
    mirar.classList.toggle('on', sobre);
    if (!sobre) return;
    x += (puntero.x - x) * Math.min(1, dt * 12); y += (puntero.y - y) * Math.min(1, dt * 12);
    mirar.style.translate = `${x}px ${y}px`;
  });
}

const giraY = ([x, y, z, r], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a), r];
const giraX = ([x, y, z, r], a) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a), r];

/* ---------- proceso: una sola pieza de cristal que cambia de forma con cada etapa ---------- */
const PARES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 3], [0, 5], [2, 6], [1, 4]];
function formas(t) {
  const idea = () => {
    const b = [[0, 0, 0, .86 + Math.sin(t * .9) * .025]];
    for (let i = 1; i < 8; i++) { const a = i * 2.399 + t * (.22 + i * .018), h = Math.sin(i * 1.7 + t * .31); const q = .6 + Math.sin(t * .7 + i * 2.1) * .12; b.push([Math.cos(a) * Math.sqrt(1 - h * h * .8) * q, h * q * .86, Math.sin(a) * Math.sqrt(1 - h * h * .8) * q, .25]); }
    return { b, l: PARES.map(() => 0), k: .52 };
  };
  const red = () => {
    const P = [[0, 0, .1, .34], [-1.08, .55, .2, .2], [-.4, 1.02, -.3, .14], [.86, .78, .1, .25], [1.14, -.26, -.35, .16], [.5, -.96, .25, .23], [-.66, -.82, -.1, .17], [-1.16, -.1, -.4, .12]];
    const g = Math.sin(t * .36) * .55;
    return { b: P.map((p, i) => giraY([p[0], p[1] + Math.sin(t * .8 + i * 1.3) * .045, p[2], p[3]], g)), l: [.04, .028, .028, .028, .0, .028, .028, .032, .045, .045, .018, .022], k: .2 };
  };
  const forma = () => {
    const b = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.push(giraY(giraX([Math.cos(a) * .88, Math.sin(a) * .88, 0, .235 + Math.sin(a * 2 + t * 1.4) * .035], .5 + Math.sin(t * .4) * .22), t * .48)); }
    return { b, l: PARES.map((_, j) => (j < 8 ? .19 : 0)), k: .26 };
  };
  /* lanzar: el núcleo emite aros que se abren y suelta una gota hacia arriba */
  const lanza = () => {
    const nace = (t * .34) % 1, y = -.06 + Math.sin(t * 1.1) * .025;
    const b = [[0, y, 0, .37], [.1 * nace, y + .06 + eio(nace) * .86, .05, .17 * Math.pow(Math.sin(Math.PI * Math.pow(nace, .7)), .7)]];
    for (let i = 2; i < 8; i++) b.push([0, y, 0, 0]);
    return { b, l: PARES.map(() => 0), k: .22, aro: 1 };
  };
  return [idea, red, forma, lanza];
}
const aros = (t, peso) => [0, 1, 2].map((i) => {
  const f = (t * .17 + i / 3) % 1;
  return [.4 + f * .96, peso * (.092 * Math.pow(1 - f, .8) + .016) * entre(f, 0, .16) * (1 - entre(f, .9, 1)), -.04 - f * .2, .44];
});

export function proceso() {
  const sec = $('#proceso'), pasos = $$('.lect__pasos > li', sec), zona = $('.lect__escena', sec), cv = $('canvas', zona), marcas = $$('.lect__marcas li', zona);
  const C = cristal(cv); if (!C) return zona.classList.add('sin-gl');
  let s = -1, activo = -1;
  animar(sec, (t, dt) => {
    /* en qué etapa vas, según qué texto está a la altura de la vista */
    const angosto = innerWidth <= 880, ojo = innerHeight * (angosto ? .74 : .52);
    const centros = pasos.map((p) => { const r = p.getBoundingClientRect(); return r.top + r.height / 2; });
    let meta = 0;
    for (let i = 0; i < centros.length - 1; i++) if (ojo > centros[i]) meta = i + lim((ojo - centros[i]) / Math.max(1, centros[i + 1] - centros[i]));
    meta = Math.floor(meta) + entre(meta - Math.floor(meta), .18, .82);
    s = s < 0 || quieto ? meta : s + (meta - s) * Math.min(1, dt * 4.5);
    const n = Math.round(s);
    if (n !== activo) { activo = n; pasos.forEach((p, i) => p.classList.toggle('is-on', i === n)); marcas.forEach((m, i) => m.classList.toggle('is-on', i === n)); }
    const F = formas(quieto ? 2 : t), a = Math.min(2, Math.floor(s)), k = eio(lim(s - a)), A = F[a](), B = F[a + 1]();
    const caja = cv.getBoundingClientRect(), dentro = puntero.activo && puntero.x > caja.left && puntero.x < caja.right && puntero.y > caja.top && puntero.y < caja.bottom;
    const mx = dentro ? (puntero.x - caja.left) / caja.width - .5 : 0, my = dentro ? (puntero.y - caja.top) / caja.height - .5 : 0;
    const bolas = A.b.map((p, i) => giraX(giraY(p.map((v, j) => mezcla(v, B.b[i][j], k)), mx * .7), my * .45));
    const ligas = PARES.map(([i, j], x) => [i, j, mezcla(A.l[x], B.l[x], k)]);
    const peso = mezcla(A.aro || 0, B.aro || 0, entre(k, .35, 1));
    C.pintar({ bolas, ligas, aros: peso > 0 ? aros(quieto ? 2.4 : t, peso) : [], k: mezcla(A.k, B.k, k), escala: Math.min(.62, caja.width / Math.max(1, caja.height) * .6), t, dt });
  });
}
