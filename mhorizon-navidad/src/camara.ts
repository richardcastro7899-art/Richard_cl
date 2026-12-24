import {Easing} from 'remotion';
import {ANCHO, ARBOL, ESTRELLA, FOTOS, T} from './datos';

export type Cam = {x: number; y: number; z: number; r: number};

export const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const tramo = (t: number, a: number, b: number, e: (n: number) => number = (n) => n) => e(lim((t - a) / (b - a)));
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

const viaje = Easing.bezier(0.62, 0, 0.14, 1);
const lejos = Easing.bezier(0.5, 0, 0.16, 1);

type Parada = {t: number; x: number; y: number; z: number; d: number; r: number};

const paradas: Parada[] = [
  {t: T.zambullida + 0.4, x: -1500, y: 4150, z: 0.62, d: 0.1, r: 0},
  ...FOTOS.map((f, i) => ({t: f.llega, x: f.x, y: f.y, z: f.zoom, d: f.llega < T.encendido - 0.1 ? 1.5 : 1.02, r: (i % 2 ? 1 : -1) * 0.35})),
  {t: T.estrella, x: ESTRELLA.x + ESTRELLA.dx, y: ESTRELLA.y + 60, z: 1, d: 1.5, r: 0},
];

// Encuadre final: el arbol completo a la derecha y el saludo a la izquierda.
const Z_FIN = 0.1285;
const FIN = {x: (ANCHO / 2 - 1370) / Z_FIN, y: 2470, z: Z_FIN};

const quieta = (p: Parada, t: number): Cam => {
  const u = t - p.t;
  return {x: p.x + u * 3, y: p.y, z: p.z * (1 + 0.009 * lim(u, -1.5, 9)), r: p.r * (1 - 0.12 * u)};
};

export const camara = (t: number): Cam => {
  if (t > T.alejar) {
    const e = tramo(t, T.alejar, T.cierre + 0.5, lejos);
    const a = quieta(paradas[paradas.length - 1], t);
    const zf = FIN.z * (1 + 0.0035 * Math.max(0, t - T.cierre));
    const z = Math.exp(mezcla(Math.log(a.z), Math.log(zf), e));
    const w = (1 / z - 1 / a.z) / (1 / zf - 1 / a.z);
    return {x: mezcla(a.x, FIN.x, w), y: mezcla(a.y, FIN.y, w), z, r: 0};
  }
  let i = 0;
  while (i < paradas.length - 1 && t > paradas[i + 1].t - paradas[i + 1].d * 0.72) i++;
  const p = paradas[i];
  const c = quieta(p, t);
  if (i === 0) return c;
  const k = tramo(t, p.t - p.d * 0.72, p.t + p.d * 0.28, viaje);
  if (k >= 1) return c;
  const o = paradas[i - 1];
  const a = quieta(o, t);
  const dist = Math.hypot(o.x - p.x, o.y - p.y);
  const baja = 1 - Math.min(0.26, dist / 8000) * Math.sin(Math.PI * k);
  return {
    x: mezcla(a.x, c.x, k),
    y: mezcla(a.y, c.y, k) - Math.sin(Math.PI * k) * dist * 0.03,
    z: Math.exp(mezcla(Math.log(a.z), Math.log(c.z), k)) * baja,
    r: mezcla(a.r, c.r, k) + Math.sin(Math.PI * k) * Math.sign(p.x - o.x) * 0.9,
  };
};

export const radioArbol = (y: number) =>
  ARBOL.radioPunta + (ARBOL.radioBase - ARBOL.radioPunta) * Math.pow(lim((y - ARBOL.punta) / (ARBOL.base - ARBOL.punta)), 0.92);
