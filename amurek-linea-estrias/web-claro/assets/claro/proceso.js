/* =========================================================
   AMUREK · el proceso
   La red de la portada, nítida: ocho nodos que se reordenan en cada etapa.
   Se escucha, se conecta, toma forma y sale al mundo.
   ========================================================= */
import { $, $$, lim, mezcla, entre, eio, quieto, animar, puntero } from './base.js';
import { crearRed, arco, giro, aplica } from './red.js';

/* medidas en «medias pantallas»: 1 = la mitad del lado corto de la escena */
const nodo = (p, an, al, g = [0, 0, 0], mas = {}) => ({ p, h: [an, al, Math.min(an, al) * .34], g, brillo: 0, menta: 0, aros: 0, ...mas });
const lejano = (i) => { const a = i / 7 * Math.PI * 2 + .6; return nodo([Math.cos(a) * 1.5, Math.sin(a) * 1.3, -1.6], 0, 0); };
const lazo = (de, a, alfa, comba = .16, fondo = 0) => ({ de, a, alfa, comba, fondo });
/* un impulso que, al llegar, enciende los contornos del nodo */
const llega = (v, espera) => (v > 1 ? lim((v - 1) / espera) : -1);

const ETAPAS = [
  /* escuchamos: la idea en el centro y lo que cuentas entrando en ella */
  (t) => {
    const n = [
      nodo([0, .02, 0], .235, .282, [.08 + Math.sin(t * .27) * .1, Math.sin(t * .34) * .4, -.08], { menta: 1, brillo: .25, aros: .3 }),
      nodo([-.74, .48 + Math.sin(t * .7) * .035, -.1], .088, .106, [.1, .45, .12]),
      nodo([.72, -.46 + Math.sin(t * .6 + 2) * .035, .16], .072, .086, [-.14, -.5, -.1]),
    ];
    for (let i = 3; i < 8; i++) n.push(lejano(i));
    const v = (t * .36 + .5) % 1.5, w = (t * .36 + 1.25) % 1.5;
    n[0].onda = Math.max(llega(v, .5), llega(w, .5));
    return { n, l: [lazo(1, 0, .26, .2, .25), lazo(2, 0, .26, .2, -.1)], pulsos: { '1-0': [v], '2-0': [w] } };
  },
  /* conectamos: de la idea a cada persona */
  (t) => {
    const P = [[0, .02, .05, .165, .198], [-.72, .56, 0, .095, .115], [.62, .64, -.22, .12, .097], [.84, -.14, .12, .09, .11], [.36, -.72, -.05, .115, .092], [-.6, -.56, .2, .1, .12], [-.92, .03, -.35, .062, .074], [.03, .82, -.42, .056, .067]];
    const n = P.map(([x, y, z, an, al], i) => nodo([x, y + Math.sin(t * .8 + i * 1.4) * .018, z], an, al, [.05 + Math.sin(t * .5 + i) * .08, Math.sin(t * .34) * .3 + Math.sin(i * 2.2) * .28, Math.sin(i * 3.1) * .08]));
    Object.assign(n[0], { menta: 1, brillo: .3, aros: .2 });
    const pulsos = {};
    for (let j = 1; j <= 5; j++) {
      const v = (t * .42 + j * .29) % 1.45;
      pulsos[`0-${j}`] = [v]; n[j].onda = llega(v, .45); n[j].brillo = v > 1 ? .7 * (1 - llega(v, .45)) : 0;
    }
    return { n, l: [...[1, 2, 3, 4, 5].map((j) => lazo(0, j, .36, j % 2 ? .13 : -.13, j % 2 ? .2 : -.15)), lazo(1, 6, .17, .2), lazo(6, 5, .17, .2), lazo(1, 7, .15, -.2), lazo(7, 2, .15, -.2), lazo(3, 4, .17, -.2)], pulsos };
  },
  /* damos forma: la red se ordena en la misma silueta de la pieza */
  (t) => {
    const g = [.1 + Math.sin(t * .31) * .05, Math.sin(t * .4) * .34, -.04], m = giro(g);
    const n = [nodo(aplica(m, [0, 0, .05]), .27, .324, g, { menta: 1, brillo: .35, aros: .3 })];
    const u = (t * .75) % 7, pulsos = {}, l = [];
    for (let i = 1; i < 8; i++) {
      const a = Math.PI / 2 + (i - 1) / 7 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sig = i % 7 + 1;
      n.push(nodo(aplica(m, [Math.sign(c) * Math.pow(Math.abs(c), .6) * .74, Math.sign(s) * Math.pow(Math.abs(s), .6) * .8, 0]), .064, .077, g));
      l.push(lazo(i, sig, .44, -.15));
      pulsos[`${i}-${sig}`] = [u, (u + 3.5) % 7].filter((x) => Math.floor(x) === i - 1).map((x) => x % 1);
    }
    for (let i = 1; i < 8; i++) { const d = ((u - (i - 1)) % 3.5 + 3.5) % 3.5; n[i].brillo = d < 1 ? .8 * (1 - d) : 0; }
    return { n, l, pulsos };
  },
  /* lanzamos: la idea sube, deja estela y llega a otros */
  (t) => {
    const v = Math.sin(t * 1.1) * .018, r = [.16, -.22 + Math.sin(t * .5) * .2, -.36], tras = (k) => [r[0], r[1] + k, r[2]];
    const n = [
      nodo([.36, .34 + v, .12], .205, .246, r, { menta: 1, brillo: .45, aros: .28 }),
      nodo([-.03, -.05 + v * .6, .02], .1, .12, tras(.22)),
      nodo([-.32, -.34 + v * .3, -.08], .073, .088, tras(.45)),
      nodo([-.57, -.57, -.18], .053, .064, tras(.7)),
      nodo([-.78, -.76, -.28], .037, .045, tras(.95)),
      nodo([.88, -.24, -.4], .06, .072, [0, -.4, 0]),
      nodo([-.34, .7, -.35], .066, .08, [.1, .5, 0]),
      nodo([.9, .8, -.55], .048, .058, [.1, -.3, 0]),
    ];
    const u = (t * .5) % 1.75, pulsos = {};
    ['4-3', '3-2', '2-1', '1-0'].forEach((c, i) => (pulsos[c] = u < 1 && Math.floor(u * 4) === i ? [(u * 4) % 1] : []));
    const sale = (u - 1) / .45;
    for (let j = 5; j < 8; j++) { pulsos[`0-${j}`] = u > 1 && sale < 1 ? [sale] : []; n[j].onda = sale > 1 ? lim((u - 1.45) / .3) : -1; n[j].brillo = sale > 1 ? .7 * (1 - lim((u - 1.45) / .3)) : 0; }
    n[0].onda = u > 1 ? lim((u - 1) / .7) : -1;
    return { n, l: [lazo(4, 3, .42, .1), lazo(3, 2, .42, -.1), lazo(2, 1, .42, .1), lazo(1, 0, .42, -.1), lazo(0, 5, .22, .2), lazo(0, 6, .22, -.2), lazo(0, 7, .2, .16)], pulsos };
  },
];

/* de una etapa a la siguiente: los nodos viajan y las conexiones se recogen y vuelven a crecer */
function entreEtapas(A, Z, k, E) {
  const nodos = A.n.map((p, i) => {
    const q = Z.n[i], j = eio(lim((k - i * .022) / (1 - 7 * .022))), v = (x, y) => x.map((c, e) => mezcla(c, y[e], j));
    const g = !p.h[0] ? q.g : !q.h[0] ? p.g : v(p.g, q.g);
    const en = v(p.p, q.p).map((c) => c * E), h = v(p.h, q.h).map((c) => c * E), onda = k < .08 ? p.onda : k > .92 ? q.onda : -1;
    return { p: en, h, r: h[0] * .62, giro: g, brillo: mezcla(p.brillo, q.brillo, j), menta: mezcla(p.menta, q.menta, j), aros: { a: mezcla(p.aros, q.aros, j), paso: .088 * E, alcance: (i ? .2 : .36) * E, onda: onda ?? -1 } };
  });
  const juntas = new Map();
  A.l.forEach((x) => juntas.set(`${x.de}-${x.a}`, [x, null]));
  Z.l.forEach((y) => { const c = `${y.de}-${y.a}`; if (juntas.has(c)) juntas.get(c)[1] = y; else juntas.set(c, [null, y]); });
  const enlaces = [];
  for (const [c, [x, y]] of juntas) {
    const a = x || y, b = y || x;
    const crece = !x ? entre(k, .42, .98) : !y ? 1 - entre(k, .02, .5) : 1;
    const pulsos = k < .08 ? A.pulsos[c] : k > .92 ? Z.pulsos[c] : null;
    enlaces.push({ p: arco(nodos[a.de].p, nodos[a.a].p, mezcla(a.comba, b.comba, k), mezcla(a.fondo, b.fondo, k) * E), alfa: mezcla(a.alfa, b.alfa, k), crece, pulsos: (pulsos || []).filter((t) => t > 0 && t < 1), ancho: 8, radio: Math.max(2.8, E * 1.3) });
  }
  return { nodos, enlaces };
}

export function proceso() {
  const sec = $('#proceso'), pasos = $$('.lect__pasos > li', sec), zona = $('.lect__escena', sec), cv = $('canvas', zona), marcas = $$('.lect__marcas li', zona);
  let red = null;
  try { red = crearRed(cv); } catch (e) { console.error(e); }
  if (!red) zona.classList.add('sin-gl');

  let s = -1, activo = -1, mx = 0, my = 0, pide = true;
  /* la red late mientras haces algo; a los cinco segundos de calma se queda quieta */
  let reloj = 2.2, marcha = 1, hasta = performance.now() + 5000, antes = '';
  const despierta = () => (hasta = performance.now() + 5000);
  addEventListener('scroll', despierta, { passive: true }); addEventListener('resize', () => { pide = true; despierta(); });
  zona.addEventListener('pointermove', despierta, { passive: true });
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { pide = true; despierta(); } }).observe(sec);

  /* en qué etapa vas, según qué texto está a la altura de la vista */
  function paso(dt) {
    const angosto = innerWidth <= 880, ojo = innerHeight * (angosto ? .66 : .52);
    const centros = pasos.map((p) => { const r = p.getBoundingClientRect(); return r.top + r.height / 2; });
    let meta = 0;
    for (let i = 0; i < centros.length - 1; i++) if (ojo > centros[i]) meta = i + lim((ojo - centros[i]) / Math.max(1, centros[i + 1] - centros[i]));
    meta = Math.floor(meta) + entre(meta - Math.floor(meta), .18, .82);
    s = s < 0 || quieto ? meta : s + (meta - s) * Math.min(1, dt * 4.5);
    const n = Math.round(s);
    if (n !== activo) { activo = n; pasos.forEach((p, i) => p.classList.toggle('is-on', i === n)); marcas.forEach((m, i) => m.classList.toggle('is-on', i === n)); }
    return n;
  }

  function pintar(dt) {
    if (!red) return;
    red.ritmo(dt);
    marcha += ((!quieto && performance.now() < hasta ? 1 : 0) - marcha) * Math.min(1, dt * 1.6);
    if (!quieto) reloj += dt * marcha;
    const clave = `${s.toFixed(3)} ${mx.toFixed(3)} ${my.toFixed(3)}`;
    if (!quieto && !pide && marcha < .01 && clave === antes) return;
    antes = clave; pide = false;

    const m = red.medir();
    const caja = cv.getBoundingClientRect();
    const dentro = !quieto && puntero.activo && puntero.x > caja.left && puntero.x < caja.right && puntero.y > caja.top && puntero.y < caja.bottom;
    const lento = Math.min(1, dt * 4);
    mx += ((dentro ? (puntero.x - caja.left) / caja.width - .5 : 0) - mx) * lento;
    my += ((dentro ? (puntero.y - caja.top) / caja.height - .5 : 0) - my) * lento;
    const camara = { gx: my * .16, gy: mx * .26, sy: .06 };
    red.camara(camara);

    const E = Math.min(m.cw, m.ch * .92) * .49 * red.unidad(0);
    const quietoEn = quieto ? Math.round(s) : s, a = Math.min(2, Math.floor(quietoEn)), k = lim(quietoEn - a);
    const { nodos, enlaces } = entreEtapas(ETAPAS[a](reloj), ETAPAS[a + 1](reloj), k, E);
    red.pintar({ camara, nodos, enlaces, humo: { t: reloj + 29, mx: .5 + mx * .6, my: .5 + my * .6, angosto: true }, luz: .86, verde: .22, foco: [.5, .54], borde: 1 });
  }

  const cuadro = (t, dt) => { paso(dt); pintar(dt); };
  if (quieto) {
    new ResizeObserver(() => (pide = true)).observe(cv);
    let etapa = -1;
    animar(sec, () => { const n = paso(.016); if (pide || n !== etapa) { etapa = n; pide = true; pintar(.016); } });
  } else animar(sec, cuadro);
}
