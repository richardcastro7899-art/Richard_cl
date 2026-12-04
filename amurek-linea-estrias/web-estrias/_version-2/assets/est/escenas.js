/* AMUREK · escenas de cristal: vitrina de proyectos, mapa del equipo y proceso */
import { vidrio, imagen } from './motor.js';
import { cristal } from './cristal.js';
import { $, $$, lim, mezcla, entre, eio, suave, quieto, tacto, animar, alVer, puntero } from './base.js';

/* ---------- proyectos: un escenario grande y cuatro pestañas iguales ---------- */
export function vitrina() {
  const escena = $('.vitrina__escena'), figs = $$('figure', escena), tabs = $$('.vitrina__lista button'), cv = $('.vitrina__cv');
  const medios = figs.map((f) => f.querySelector('img, video'));
  const focos = medios.map((m) => getComputedStyle(m).objectPosition.split(' ').map((v) => parseFloat(v) / 100));
  const DURA = 6;
  let V = null, tex = null, i = 0, de = 0, t0 = 0, quedan = DURA, ver = false;
  const video = () => figs.forEach((f, k) => { const v = f.querySelector('video'); if (!v) return; if (k === i && ver && !quieto) v.play().catch(() => {}); else v.pause(); });
  const mostrar = () => { figs.forEach((f, k) => f.classList.toggle('is-on', k === i)); video(); };
  alVer(escena, async () => {
    try {
      const imgs = await Promise.all(medios.map((m) => imagen(m.tagName === 'VIDEO' ? m.poster : m.src)));
      const v = quieto ? null : vidrio(cv, { tope: 1.6 }); if (!v) return;
      tex = imgs.map((im, k) => v.textura(im, focos[k])); V = v;
    } catch (e) { console.error(e); }
  }, .05);
  function pintar(k) {
    V.medir(); const W = cv.clientWidth, onda = Math.sin(Math.PI * k);
    V.pintar({ a: tex[de], b: tex[i], mez: eio(k), ancho: W / 15, fuerza: Math.pow(Math.max(0, onda), .6), ang: onda * .13, fase: k * W * .12, tono: 0, brillo: .6, sombra: .7 });
  }
  function ir(k) {
    k = (k + figs.length) % figs.length; if (k === i) return;
    de = i; i = k; quedan = DURA;
    tabs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.style.setProperty('--k', n === i && !quieto ? 0 : n === i ? 1 : 0); });
    escena.setAttribute('aria-label', `Ver el proyecto ${tabs[i].querySelector('b').textContent}`);
    if (V) { t0 = performance.now(); pintar(0); cv.classList.add('mueve'); }
    mostrar();
  }
  tabs.forEach((b, n) => b.addEventListener('click', () => ir(n)));
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; video(); }, { threshold: .3 }).observe(escena);
  animar(escena, (t, dt) => {
    if (t0) { const k = lim((performance.now() - t0) / 1150); pintar(k); if (k >= 1) { t0 = 0; cv.classList.remove('mueve'); } return; }
    if (quieto || !ver || escena.matches(':hover') || $('.vitrina__lista').contains(document.activeElement)) return;
    quedan -= dt; tabs[i].style.setProperty('--k', lim(1 - quedan / DURA));
    if (quedan <= 0) ir(i + 1);
  });
  /* el punto acompaña el cursor sobre la obra */
  const mirar = $('.mirar'); let x = 0, y = 0, sobre = false;
  escena.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; sobre = true; x = e.clientX; y = e.clientY; });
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

/* ---------- servicios: un solo equipo, cinco disciplinas conectadas a tu idea ---------- */
export function equipoUnido() {
  const filas = $$('.serv__lista > li'), mapa = $('.serv__mapa'), cv = $('canvas', mapa), nodos = $$('.serv__nodo', mapa);
  let sel = 0, giro = Math.PI / 2, toque = 0;
  const peso = filas.map((_, i) => (i ? 0 : 1));
  const elegir = (k) => {
    sel = k; toque = performance.now();
    filas.forEach((li, i) => { li.classList.toggle('is-on', i === k); li.querySelector('button').setAttribute('aria-expanded', i === k); });
    nodos.slice(1).forEach((n, i) => n.classList.toggle('is-on', i === k));
  };
  filas.forEach((li, i) => li.querySelector('button').addEventListener('click', () => elegir(i)));
  nodos.slice(1).forEach((n, i) => n.addEventListener('click', () => elegir(i)));
  const C = cristal(cv); if (!C) return mapa.classList.add('sin-gl');
  animar(mapa, (t, dt) => {
    const paso = Math.PI * 2 / 5, quiere = Math.PI / 2 - sel * paso;
    let falta = Math.atan2(Math.sin(quiere - giro), Math.cos(quiere - giro));
    giro += falta * Math.min(1, dt * (quieto ? 99 : 2.6));
    const caja = cv.getBoundingClientRect(), dentro = puntero.activo && puntero.x > caja.left && puntero.x < caja.right && puntero.y > caja.top && puntero.y < caja.bottom;
    const mx = dentro ? (puntero.x - caja.left) / caja.width - .5 : 0, my = dentro ? (puntero.y - caja.top) / caja.height - .5 : 0;
    const vaiven = quieto ? 0 : Math.sin(t * .42) * .1, incl = .56 + my * .26;
    peso.forEach((v, i) => (peso[i] = v + ((i === sel ? 1 : 0) - v) * Math.min(1, dt * 4)));
    const nucleo = [0, .14 + (quieto ? 0 : Math.sin(t * .9) * .018), 0, .35];
    const cinco = peso.map((p, i) => {
      const a = giro + i * paso + vaiven + mx * .5, R = 1.22;
      return giraX([Math.cos(a) * R, quieto ? 0 : Math.sin(t * .8 + i * 1.9) * .05, Math.sin(a) * R, .16 + p * .1], incl);
    });
    /* el impulso: una gota que viaja de la idea a la disciplina elegida */
    const gota = (f) => { const k = quieto ? .5 : (t * .46 + f) % 1, a = nucleo, b = cinco[sel]; return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k), .125 * Math.sin(Math.PI * k) * peso[sel]]; };
    const bolas = [nucleo, ...cinco, gota(0), gota(.5)];
    const ligas = [...peso.map((p, i) => [0, i + 1, .02 + p * .03]), ...peso.map((_, i) => [i + 1, (i + 1) % 5 + 1, .008])];
    const alto = caja.height, escala = Math.min(.64, caja.width / alto * .58);
    C.pintar({ bolas, ligas, k: .2, escala, t, dt });
    nodos.forEach((n, i) => {
      const b = bolas[i], [px, py, s] = C.proyecta(b, escala), bajo = b[3] * s * escala * alto / 2;
      n.style.translate = `${px.toFixed(1)}px ${(i ? py + bajo + 10 : py - bajo - 40).toFixed(1)}px`;
      n.style.opacity = i ? mezcla(.45, 1, lim((b[2] + 1.1) / 2.2)) : 1;
      n.style.zIndex = Math.round(b[2] * 10) + 20;
    });
  });
}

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
  const lanza = () => {
    const sube = Math.sin(t * 1.3) * .035, b = [[.56 + sube, .52 + sube, .1, .55]];
    for (let i = 1; i < 8; i++) { const f = i / 7, onda = Math.sin(t * 3.1 - i * .85) * .07 * f; b.push([.56 - f * 1.72 + onda, .52 - f * 1.58 - onda, Math.sin(t * 1.6 - i) * .1 * f, .3 * Math.pow(1 - f, 1.15) + .055]); }
    return { b, l: [.15, .09, .062, .045, .03, .022, .016, 0, 0, 0, 0, 0], k: .3 };
  };
  return [idea, red, forma, lanza];
}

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
    C.pintar({ bolas, ligas, k: mezcla(A.k, B.k, k), escala: Math.min(.62, caja.width / Math.max(1, caja.height) * .6), t, dt });
  });
}
