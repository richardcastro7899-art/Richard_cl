/* AMUREK · la red plana: los mismos nodos y conexiones, dibujados en SVG */
import { quieto } from './base.js';

const NS = 'http://www.w3.org/2000/svg';
export const hacer = (nombre, atributos = {}, padre) => {
  const e = document.createElementNS(NS, nombre);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  if (padre) padre.appendChild(e);
  return e;
};
export const redondo = (n) => Math.round(n * 10) / 10;

/* una conexión arqueada: «comba» la separa de la recta, de un lado o del otro */
export const curva = ([ax, ay], [bx, by], comba = .16) => {
  const dx = bx - ax, dy = by - ay, nx = -dy * comba, ny = dx * comba;
  return `M${redondo(ax)} ${redondo(ay)}C${redondo(ax + dx * .3 + nx)} ${redondo(ay + dy * .3 + ny)} ${redondo(ax + dx * .7 + nx)} ${redondo(ay + dy * .7 + ny)} ${redondo(bx)} ${redondo(by)}`;
};
/* una que sale y llega en horizontal */
export const suavizada = ([ax, ay], [bx, by]) => { const m = (ax + bx) / 2; return `M${redondo(ax)} ${redondo(ay)}C${redondo(m)} ${redondo(ay)} ${redondo(m)} ${redondo(by)} ${redondo(bx)} ${redondo(by)}`; };

/* el nodo: la pieza de esquinas amplias, con sus contornos */
export const nodo = (padre, [x, y], mitad, clase = '', contornos = 0) => {
  const g = hacer('g', { class: `nodo ${clase}`.trim() }, padre);
  for (let i = contornos; i >= 1; i--) {
    const m = mitad + i * mitad * .62;
    hacer('rect', { class: 'contorno', x: redondo(x - m), y: redondo(y - m * 1.14), width: redondo(m * 2), height: redondo(m * 2.28), rx: redondo(mitad * .62 + i * mitad * .62), style: `--i:${i}` }, g);
  }
  hacer('rect', { class: 'pieza', x: redondo(x - mitad), y: redondo(y - mitad * 1.14), width: redondo(mitad * 2), height: redondo(mitad * 2.28), rx: redondo(mitad * .64) }, g);
  hacer('circle', { class: 'centro', cx: redondo(x), cy: redondo(y), r: redondo(Math.max(2.2, mitad * .2)) }, g);
  return g;
};

/* el punto menta que recorre una conexión */
export function impulso(punto) {
  let raf = 0;
  return (camino, dura = 460, alLlegar) => {
    cancelAnimationFrame(raf);
    if (quieto || !camino) { punto.style.opacity = 0; if (alLlegar) alLlegar(); return; }
    const largo = camino.getTotalLength(), t0 = performance.now();
    const paso = (ahora) => {
      const k = Math.min(1, (ahora - t0) / dura), e = k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2;
      const p = camino.getPointAtLength(largo * e);
      punto.setAttribute('cx', p.x); punto.setAttribute('cy', p.y); punto.style.opacity = k < 1 ? 1 : 0;
      if (k < 1) raf = requestAnimationFrame(paso); else if (alLlegar) alLlegar();
    };
    paso(t0);
  };
}
