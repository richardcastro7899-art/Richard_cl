/* AMUREK · la red quieta, sobre papel
   El contorno de la pieza repetido hacia afuera, y en su centro un nodo de
   vidrio conectado con unos pocos. Se dibuja una vez al llegar y ahí se queda:
   detrás de un titular nada se mueve. */
import { $$, quieto, alVer } from './base.js';
import { hacer, curva, redondo } from './trazo.js';

/* cada titular reparte sus nodos de otra manera: [x, y, tamaño, comba] desde el centro */
const REPARTOS = [
  [[-296, -22, 14, .16], [168, 34, 10, -.18], [104, -146, 9, .2]],
  [[-250, -104, 12, -.15], [176, -64, 11, .18], [-150, 44, 8, .2]],
  [[-318, -58, 13, .14], [128, -150, 10, -.18], [180, 28, 9, .16]],
];

function pieza(padre, x, y, m, tinte, grande) {
  const g = hacer('g', { class: grande ? 'pieza' : 'pieza pieza--chica' }, padre);
  const caja = (d, mas) => hacer('rect', { x: redondo(x - m + d), y: redondo(y - m * 1.18 + d), width: redondo((m - d) * 2), height: redondo((m * 1.18 - d) * 2), rx: redondo(Math.max(2, m * .66 - d)), ...mas }, g);
  caja(0, { class: 'cuerpo', fill: `url(#${tinte})` });
  caja(grande ? 2 : 1.4, { class: 'filo' });
  hacer('circle', { class: grande ? 'nucleo' : 'nucleo nucleo--gris', cx: redondo(x), cy: redondo(y), r: redondo(grande ? m * .19 : Math.max(2, m * .22)) }, g);
}

export function lineas() {
  $$('[data-lineas]').forEach((caja, n) => {
    const svg = hacer('svg', { class: 'lineas', 'aria-hidden': 'true', focusable: 'false' });
    caja.prepend(svg);
    const bajada = caja.querySelector('.bajada'), tinte = `vidrio-${n}`;
    let antes = '', visto = false;
    const trazar = () => {
      const s = svg.getBoundingClientRect(), w = s.width, h = s.height; if (!w || !h) return;
      const angosto = w < 880, k = angosto ? .52 : Math.min(1, w / 1300);
      const arriba = bajada ? bajada.getBoundingClientRect().top - s.top : h * .6;
      const cx = w * (angosto ? .84 : .79), cy = angosto ? h * .17 : Math.max(150 * k, Math.min(h * .4, arriba - 98 * k));
      const clave = `${Math.round(w)}x${Math.round(h)}x${Math.round(cy)}`; if (clave === antes) return; antes = clave;
      svg.setAttribute('viewBox', `0 0 ${redondo(w)} ${redondo(h)}`);
      svg.textContent = '';
      const grad = hacer('linearGradient', { id: tinte, x1: 0, y1: 0, x2: .8, y2: 1 }, hacer('defs', {}, svg));
      [[0, '#fff', 1], [.52, '#fff', .42], [1, '#74edc0', .42]].forEach(([o, c, a]) => hacer('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, grad));
      for (let i = 1; i < 9; i++) {
        const mw = (36 + i * 44) * k, mh = mw * 1.2, r = Math.min(mw, (24 + i * 27) * k);
        hacer('rect', { class: 'contorno', x: redondo(cx - mw), y: redondo(cy - mh), width: redondo(mw * 2), height: redondo(mh * 2), rx: redondo(r), opacity: (1 - i / 9.4).toFixed(2) }, svg);
      }
      const nodos = REPARTOS[n % REPARTOS.length].map(([x, y, m, comba]) => ({ x: cx + x * k, y: cy + y * k, m: m * Math.max(.72, k), comba }));
      const caminos = nodos.map((q, i) => hacer('path', { class: 'union', pathLength: 1, style: `--i:${i}`, d: curva([cx, cy], [q.x, q.y], q.comba) }, svg));
      nodos.forEach((q, i) => { pieza(svg, q.x, q.y, q.m, tinte, false); svg.lastChild.style.setProperty('--i', i); });
      const viaja = hacer('circle', { class: 'viajero', r: redondo(4.6 * Math.max(.8, k)) }, svg);
      const en = (t) => { const p = caminos[0].getPointAtLength(caminos[0].getTotalLength() * t); viaja.setAttribute('cx', redondo(p.x)); viaja.setAttribute('cy', redondo(p.y)); };
      en(.6);
      pieza(svg, cx, cy, 34 * Math.max(.7, k), tinte, true);
      if (visto || quieto) svg.classList.add('visto');
      svg.enviar = () => {
        const t0 = performance.now() + 700;
        (function paso(ahora) { const p = Math.min(1, Math.max(0, (ahora - t0) / 1500)); en(.6 * (1 - Math.pow(1 - p, 3))); viaja.style.opacity = ahora < t0 ? 0 : 1; if (p < 1) requestAnimationFrame(paso); })(performance.now());
      };
    };
    new ResizeObserver(trazar).observe(caja);
    trazar();
    alVer(caja, () => { visto = true; trazar(); svg.classList.add('visto'); if (!quieto && svg.enviar) svg.enviar(); }, .3);
  });
}
