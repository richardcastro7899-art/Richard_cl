/* Cartografía de una mente: un perfil de cerebro y sus curvas de nivel, calculadas.
   No es anatomía: es un mapa con pliegues, caminos y cruces. */
export const ANCHO = 500, ALTO = 390;
const PERFIL = 'M75 215C55 165 70 105 125 80C150 45 210 30 255 43C300 27 365 40 395 75C440 87 468 135 455 175C473 210 453 252 415 260C410 288 380 310 345 303C330 320 300 325 280 310L288 350C280 360 258 357 252 348L240 295C210 305 165 295 150 270C110 275 82 252 75 215Z';

function ruido(semilla) {
  const h = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7 + semilla * 74.7) * 43758.5453; return n - Math.floor(n); };
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return h(xi, yi) * (1 - u) * (1 - v) + h(xi + 1, yi) * u * (1 - v) + h(xi, yi + 1) * (1 - u) * v + h(xi + 1, yi + 1) * u * v; };
}

export const NIVELES = [7, 16, 25, 34, 43, 52, 61, 70, 79, 88, 97, 106];

export function cartografia(semilla = 4) {
  const W = ANCHO, H = ALTO, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), forma = new Path2D(PERFIL); x.fill(forma);
  const px = x.getImageData(0, 0, W, H).data, d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = px[i * 4 + 3] > 127 ? 1e5 : 0;
  const m = (i, j, k) => { if (d[j] + k < d[i]) d[i] = d[j] + k; };
  for (let y = 1; y < H - 1; y++) for (let X = 1; X < W - 1; X++) { const i = y * W + X; if (!d[i]) continue; m(i, i - 1, 1); m(i, i - W, 1); m(i, i - W - 1, 1.414); m(i, i - W + 1, 1.414); }
  for (let y = H - 2; y > 0; y--) for (let X = W - 2; X > 0; X--) { const i = y * W + X; if (!d[i]) continue; m(i, i + 1, 1); m(i, i + W, 1); m(i, i + W + 1, 1.414); m(i, i + W - 1, 1.414); }
  const a = ruido(semilla), b = ruido(semilla + 9), campo = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
    const i = y * W + X;
    campo[i] = d[i] ? d[i] + (a(X * .024, y * .024) - .5) * 34 + (b(X * .058, y * .058) - .5) * 13 : -24;
  }
  const curvas = (nivel) => {
    const s = [], P = 2;
    for (let y = 0; y < H - P; y += P) for (let X = 0; X < W - P; X += P) {
      const v = [campo[y * W + X], campo[y * W + X + P], campo[(y + P) * W + X + P], campo[(y + P) * W + X]];
      const q = [[X, y], [X + P, y], [X + P, y + P], [X, y + P]], cruces = [];
      for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; if ((v[k] > nivel) !== (v[l] > nivel)) { const t = (nivel - v[k]) / (v[l] - v[k]); cruces.push(q[k][0] + (q[l][0] - q[k][0]) * t, q[k][1] + (q[l][1] - q[k][1]) * t); } }
      for (let k = 0; k + 3 < cruces.length; k += 4) s.push(cruces[k], cruces[k + 1], cruces[k + 2], cruces[k + 3]);
    }
    return new Float32Array(s);
  };
  const niveles = NIVELES.map(curvas);
  return { forma, niveles, borde: curvas(1.5) };
}

/* traza un conjunto de segmentos; avance 0..1 dibuja de arriba hacia abajo */
export function trazar(x, seg, { escala = 1, grosor = 1, color = '#0A0A0A', avance = 1, alfa = 1 } = {}) {
  if (!seg || !seg.length || avance <= 0) return;
  const tope = ALTO * avance;
  x.save(); x.globalAlpha = alfa; x.strokeStyle = color; x.lineWidth = grosor; x.lineCap = 'round'; x.beginPath();
  for (let i = 0; i < seg.length; i += 4) { if (avance < 1 && seg[i + 1] > tope) continue; x.moveTo(seg[i] * escala, seg[i + 1] * escala); x.lineTo(seg[i + 2] * escala, seg[i + 3] * escala); }
  x.stroke(); x.restore();
}

/* un punto estable sobre una curva, cercano a donde se pide */
export function puntoEn(seg, x, y) {
  let mejor = [x, y], d = 1e9;
  for (let i = 0; i < seg.length; i += 4) { const k = (seg[i] - x) ** 2 + (seg[i + 1] - y) ** 2; if (k < d) { d = k; mejor = [seg[i], seg[i + 1]]; } }
  return mejor;
}
