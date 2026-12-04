/* Las figuras de la web: el mismo trazo que entra como hilo, gana peso y rodea una ventana.
   Cada ventana es una contraforma del logotipo: «a» redonda, «m» arco, «u» cuenco y «r» codo. */
import { Camino, peso, vano, puntoSalida, VENTANAS, M, mezcla, suave, limitar } from './trazo.js';

const n = (v) => Math.round(v * 10) / 10;

export function figura(tipo, caja, W, { hilo = Math.max(2.4, W * 0.055), cola = W * 4, codo = null } = {}) {
  const { x, y, w, h } = caja;
  let c, claves, hueco, radio = '0';
  if (tipo === 'a') {
    const R = Math.min(w, h) / 2, cx = x + w / 2, cy = y + h / 2, rho = R + W / 2;
    c = new Camino(cx - rho * 1.35 - cola, cy + rho * 0.82, 12);
    vano(c, { cx, cy, W, entrada: 90, sentido: -1, tallo: 0.6, proporcion: rho / W, giro: 250, nodos: [[cx - rho * 1.3, cy + rho * 1.04]] });
    claves = [[0, hilo], [Math.max(1, c.marcas.asta - rho * 0.7), hilo * 1.5], [c.marcas.vano + rho * 0.9, W]];
    hueco = VENTANAS.a.d(cx - R, cy - R, 2 * R, 2 * R); radio = '50%';
  } else if (tipo === 'm') {
    const xL = x - W / 2, yc = y + w / 2, yb = y + h, rc = W * 1.25;
    c = new Camino(xL - rc - cola, yb + W * 0.08, 0);
    c.recta(cola).marca('sube').arco(rc, -90);
    c.recta(Math.max(1, c.fin[1] - yc)).marca('forma').arco((w + W) / 2, 180).recta(Math.max(1, yb - yc - W * 1.15));
    claves = [[0, hilo], [c.marcas.sube, hilo * 1.5], [c.marcas.forma + W * 0.4, W]];
    hueco = VENTANAS.m.d(x, y, w, h); radio = `${n(w / 2)}px ${n(w / 2)}px 0 0`;
  } else if (tipo === 'u') {
    const xL = x - W / 2, yc = y + h - w / 2, rc = W * 1.25;
    c = new Camino(xL - rc - cola, y - W * 0.08, 0);
    c.recta(cola).marca('baja').arco(rc, 90);
    c.recta(Math.max(1, yc - c.fin[1])).marca('forma').arco((w + W) / 2, -180).recta(Math.max(1, yc - y - W * 1.15));
    claves = [[0, hilo], [c.marcas.baja, hilo * 1.5], [c.marcas.forma + W * 0.4, W]];
    hueco = VENTANAS.u.d(x, y, w, h); radio = `0 0 ${n(w / 2)}px ${n(w / 2)}px`;
  } else {
    const Ri = codo ?? Math.min(w, h) * 0.58, R = Ri + W / 2, xL = x - W / 2;
    c = new Camino(xL, y + h + cola, -90);
    c.recta(Math.max(1, y + h + cola - (y + Ri))).marca('forma').arco(R, 90);
    c.recta(Math.max(1, w - Ri - W * 1.9)).arco(M.codo * W, -M.angulo).recta(W * 0.7);
    claves = [[0, hilo], [Math.max(1, c.marcas.forma - W * 3), hilo * 1.5], [c.marcas.forma + W * 0.6, W]];
    hueco = `M${n(x)} ${n(y + h)}V${n(y + Ri)}A${n(Ri)} ${n(Ri)} 0 0 1 ${n(x + Ri)} ${n(y)}H${n(x + w)}V${n(y + h)}Z`; radio = `${n(Ri)}px 0 0 0`;
  }
  return { tipo, c, w: peso(claves), W, hilo, punto: puntoSalida(c, W), hueco, radio, caja };
}

/* El isotipo como llegada: contraforma de 2,294 u, corte recto y el punto en el centro */
export function figuraIsotipo(W, { hilo = Math.max(2.4, W * 0.05) } = {}) {
  const c = new Camino(-W * 9, W * 2.6, -10);
  const v = vano(c, { cx: 0, cy: 0, W, entrada: 90, sentido: -1, tallo: 1.1, nodos: [[-W * 4.6, W * 2.2], [-W * 2.9, W * 1.75]] });
  const w = peso([[0, hilo], [Math.max(1, c.marcas.asta - W * 2), hilo * 1.6], [c.marcas.vano + W, W]]);
  return { tipo: 'iso', c, w, W, hilo, punto: v.punto, hueco: null, caja: { x: -v.r, y: -v.r, w: 2 * v.r, h: 2 * v.r } };
}

/* El peso llega detrás de la cabeza: g = 0 es solo hilo; g = 1 es la forma completa */
export const pesoCreciendo = (f, g) => (g >= 1 ? f.w : (s) => mezcla(Math.min(f.w(s), f.hilo * 1.25), f.w(s), suave(limitar(g * 1.75 - (s / f.c.largo) * 0.75))));
