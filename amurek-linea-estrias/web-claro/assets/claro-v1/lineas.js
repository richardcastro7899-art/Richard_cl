/* AMUREK · las líneas quietas
   El contorno de la pieza de vidrio, repetido hacia afuera detrás de algunos
   titulares sobre papel. No se mueven. */
import { $$ } from './base.js';

export function lineas() {
  $$('[data-lineas]').forEach((caja) => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'lineas'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    caja.prepend(svg);
    let antes = '';
    const trazar = () => {
      const w = svg.clientWidth || svg.getBoundingClientRect().width, h = svg.clientHeight || svg.getBoundingClientRect().height;
      const clave = `${w}x${h}`; if (!w || !h || clave === antes) return; antes = clave;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const angosto = w < 700, cx = w * (angosto ? .94 : .83), cy = h * (angosto ? .2 : .36);
      const paso = angosto ? 26 : 42;
      let dibujo = '';
      for (let i = 0; i < 9; i++) {
        const mw = (angosto ? 34 : 54) + i * paso, mh = mw * 1.22, r = Math.min(mw, 28 + i * paso * .62);
        dibujo += `<rect x="${cx - mw}" y="${cy - mh}" width="${mw * 2}" height="${mh * 2}" rx="${r}" opacity="${(1 - i / 9.6).toFixed(2)}"/>`;
      }
      svg.innerHTML = dibujo;
    };
    new ResizeObserver(trazar).observe(svg);
    trazar();
  });
}
