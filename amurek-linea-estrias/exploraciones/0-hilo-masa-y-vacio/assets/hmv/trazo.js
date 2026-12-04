/* amurek · «hilo, masa y vacío» — el trazo que toma peso
   Un solo trazo: entra como hilo, gana peso hasta volverse masa y, al girar, deja una contraforma.
   Las medidas salen del isotipo y del wordmark oficiales. Todo es geometría exacta: sin degradados. */

export const U_LOGO = 26.12;
export const M = {
  codo: 43.025 / U_LOGO,       // radio del eje en la «a» (1,647 u)
  arco: 33.59 / U_LOGO,        // radio del eje en la «mu» (1,286 u)
  vano: 59.93 / U_LOGO,        // diámetro de la contraforma de la «a» (2,294 u)
  airePunto: 9 / U_LOGO,       // aire entre la «k» y el punto (0,345 u)
  aireCorte: 13.3 / U_LOGO,    // corte vertical de la «a» (0,509 u)
  angulo: 24                   // barra de la «e»
};
export const C = { tinta: '#0A0A0A', papel: '#F5F5F3', menta: '#74EDC0', profunda: '#0B5C45', grafito: '#1A1A1A' };

const rad = (g) => (g * Math.PI) / 180;
const grad = (r) => (r * 180) / Math.PI;
export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { t = limitar(t); return t * t * (3 - 2 * t); };
export const suavisimo = (t) => { t = limitar(t); return t * t * t * (t * (6 * t - 15) + 10); };
const n1 = (v) => Math.round(v * 10) / 10;

/* ---------- Camino: rectas, arcos exactos y curvas de curvatura continua ---------- */
export class Camino {
  constructor(x, y, rumbo = 0) { this.pts = [[x, y]]; this.rumbo = rumbo; this.marcas = {}; this._largo = 0; }
  get fin() { return this.pts[this.pts.length - 1]; }
  get largo() { return this._largo; }
  _poner(x, y) { const [a, b] = this.fin; const d = Math.hypot(x - a, y - b); if (d < 0.01) return; this._largo += d; this.pts.push([x, y]); }
  marca(nombre) { this.marcas[nombre] = this._largo; return this; }
  recta(len) {
    const [x, y] = this.fin, c = Math.cos(rad(this.rumbo)), s = Math.sin(rad(this.rumbo)), k = Math.max(1, Math.ceil(len / 2));
    for (let i = 1; i <= k; i++) this._poner(x + (c * len * i) / k, y + (s * len * i) / k);
    return this;
  }
  /* giro > 0 es horario en pantalla */
  arco(r, giro) {
    const [x, y] = this.fin, sg = Math.sign(giro), cx = x - sg * r * Math.sin(rad(this.rumbo)), cy = y + sg * r * Math.cos(rad(this.rumbo));
    const a0 = Math.atan2(y - cy, x - cx), k = Math.max(2, Math.ceil((r * Math.abs(rad(giro))) / 1.5));
    for (let i = 1; i <= k; i++) { const a = a0 + (rad(giro) * i) / k; this._poner(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    this.rumbo += giro;
    return this;
  }
  /* Curva spline cúbica (curvatura continua) que sale con el rumbo actual y pasa por los puntos.
     «llegada» fija el rumbo con que termina; si no, termina libre. */
  por(puntos, llegada = null) {
    const P = [this.fin, ...puntos], n = P.length - 1;
    const h = []; for (let i = 0; i < n; i++) h.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) || 1e-6);
    const resolver = (eje, d0, dn) => {
      const a = new Array(n + 1).fill(0), b = new Array(n + 1).fill(0), c = new Array(n + 1).fill(0), r = new Array(n + 1).fill(0);
      b[0] = 2 * h[0]; c[0] = h[0]; r[0] = 6 * ((P[1][eje] - P[0][eje]) / h[0] - d0);
      for (let i = 1; i < n; i++) { a[i] = h[i - 1]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i]; r[i] = 6 * ((P[i + 1][eje] - P[i][eje]) / h[i] - (P[i][eje] - P[i - 1][eje]) / h[i - 1]); }
      if (dn === null) { b[n] = 1; } else { a[n] = h[n - 1]; b[n] = 2 * h[n - 1]; r[n] = 6 * (dn - (P[n][eje] - P[n - 1][eje]) / h[n - 1]); }
      for (let i = 1; i <= n; i++) { const m = a[i] / b[i - 1]; b[i] -= m * c[i - 1]; r[i] -= m * r[i - 1]; }
      const M2 = new Array(n + 1); M2[n] = r[n] / b[n]; for (let i = n - 1; i >= 0; i--) M2[i] = (r[i] - c[i] * M2[i + 1]) / b[i];
      return M2;
    };
    const mx = resolver(0, Math.cos(rad(this.rumbo)), llegada === null ? null : Math.cos(rad(llegada)));
    const my = resolver(1, Math.sin(rad(this.rumbo)), llegada === null ? null : Math.sin(rad(llegada)));
    let ult = [this.rumbo, 0];
    for (let i = 0; i < n; i++) {
      const hi = h[i], k = Math.max(4, Math.ceil(hi / 1.5));
      const val = (M2, eje, t) => { const A = (hi - t) / hi, B = t / hi; return A * P[i][eje] + B * P[i + 1][eje] + (((A ** 3 - A) * M2[i] + (B ** 3 - B) * M2[i + 1]) * hi * hi) / 6; };
      for (let j = 1; j <= k; j++) { const t = (hi * j) / k, x = val(mx, 0, t), y = val(my, 1, t); const [a, b] = this.fin; if (Math.hypot(x - a, y - b) > 0.05) ult = [grad(Math.atan2(y - b, x - a))]; this._poner(x, y); }
    }
    this.rumbo = llegada === null ? ult[0] : llegada;
    return this;
  }
  /* Muestreo uniforme con tangente y normal, listo para dibujar */
  muestras(paso = 1.5) {
    const llave = `${paso}:${this.pts.length}`;
    if (this._memo && this._memo.llave === llave) return this._memo.m;
    const L = this._largo, k = Math.max(2, Math.ceil(L / paso)), out = [];
    let j = 0, acum = 0;
    const seg = (i) => Math.hypot(this.pts[i + 1][0] - this.pts[i][0], this.pts[i + 1][1] - this.pts[i][1]);
    for (let i = 0; i <= k; i++) {
      const s = (L * i) / k;
      while (j < this.pts.length - 2 && acum + seg(j) < s) { acum += seg(j); j++; }
      const d = seg(j) || 1e-6, t = limitar((s - acum) / d), a = this.pts[j], b = this.pts[j + 1];
      out.push({ s, x: mezcla(a[0], b[0], t), y: mezcla(a[1], b[1], t) });
    }
    for (let i = 0; i <= k; i++) {
      const a = out[Math.max(0, i - 1)], b = out[Math.min(k, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      out[i].tx = (b.x - a.x) / l; out[i].ty = (b.y - a.y) / l; out[i].nx = -out[i].ty; out[i].ny = out[i].tx;
    }
    this._memo = { llave, m: out };
    return out;
  }
  /* Los cruces se calculan una vez: durante una animación solo se muestran los ya dibujados */
  cruces(paso = 1.5) {
    const m = this.muestras(paso);
    if (!this._x || this._x.m !== m) this._x = { m, lista: cruces(m, 30) };
    return this._x.lista;
  }
}

/* ---------- Peso: claves [distancia, grosor]; entre claves la transición es suave ---------- */
export function peso(claves) {
  return (s) => {
    if (s <= claves[0][0]) return claves[0][1];
    for (let i = 1; i < claves.length; i++) {
      const [a, wa] = claves[i - 1], [b, wb] = claves[i];
      if (s <= b) return mezcla(wa, wb, suave((s - a) / (b - a || 1)));
    }
    return claves[claves.length - 1][1];
  };
}

/* Reduce puntos sin perder la forma (Ramer-Douglas-Peucker) */
function reducir(pts, tol) {
  if (pts.length < 3) return pts;
  const quedan = new Uint8Array(pts.length); quedan[0] = quedan[pts.length - 1] = 1;
  const pila = [[0, pts.length - 1]];
  while (pila.length) {
    const [a, b] = pila.pop(); const [ax, ay] = pts[a], [bx, by] = pts[b], l = Math.hypot(bx - ax, by - ay);
    let max = 0, idx = -1;
    for (let i = a + 1; i < b; i++) { const [x, y] = pts[i]; const d = l ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / l : Math.hypot(x - ax, y - ay); if (d > max) { max = d; idx = i; } }
    if (max > tol) { quedan[idx] = 1; pila.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => quedan[i]);
}
const escribir = (pts, tol = 0.18) => (pts.length ? `M${reducir(pts, tol).map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}Z` : '');

/* Contorno de un tramo [sa, sb] con el peso dado: extremos rectos, como las astas del logotipo */
export function contorno(m, w, sa = 0, sb = Infinity, extra = 0, tol) {
  const tramo = m.filter((p) => p.s >= sa && p.s <= sb);
  if (tramo.length < 2) return '';
  const izq = [], der = [];
  for (const p of tramo) { const h = w(p.s) / 2 + extra; izq.push([p.x + p.nx * h, p.y + p.ny * h]); der.push([p.x - p.nx * h, p.y - p.ny * h]); }
  return escribir(izq.concat(der.reverse()), tol);
}

/* ---------- Cruces ---------- */
export function cruces(m, minimo = 40) {
  const celda = 24, mapa = new Map(), out = [];
  const clave = (x, y) => `${Math.floor(x / celda)},${Math.floor(y / celda)}`;
  for (let i = 0; i < m.length - 1; i++) {
    const a = m[i], b = m[i + 1];
    for (const k of new Set([clave(a.x, a.y), clave(b.x, b.y)])) {
      for (const j of mapa.get(k) || []) {
        const c = m[j], d = m[j + 1];
        if (a.s - c.s < minimo) continue;
        const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
        if (!den) continue;
        const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den, u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
        if (t >= 0 && t < 1 && u >= 0 && u < 1) {
          const s1 = mezcla(c.s, d.s, u), s2 = mezcla(a.s, b.s, t);
          if (!out.some((q) => Math.abs(q.s1 - s1) < 12 && Math.abs(q.s2 - s2) < 12)) out.push({ s1, s2, x: mezcla(a.x, b.x, t), y: mezcla(a.y, b.y, t), sen: Math.abs(den) / (Math.hypot(b.x - a.x, b.y - a.y) * Math.hypot(d.x - c.x, d.y - c.y)) });
        }
      }
    }
    for (const k of new Set([clave(a.x, a.y), clave(b.x, b.y)])) { if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(i); }
  }
  return out.sort((p, q) => p.s2 - q.s2);
}

let serie = 0;
export const id = (p = 'h') => `${p}${(++serie).toString(36)}`;

/* ---------- El trazo completo en SVG ----------
   «sobre» dice qué rama pasa por arriba en cada cruce: 2 = la que llega después (por defecto), 1 = la primera.
   La rama de abajo se interrumpe con un aire de medio grosor a cada lado: la misma medida del corte de la «a». */
/* Geometría del trazo hasta una distancia: el contorno y, por cada cruce, qué se corta y qué va encima */
export function geometria(camino, w, { hasta = Infinity, desde = 0, sobre = [], aire = M.aireCorte, paso = 1.5, tol } = {}) {
  const todo = camino.muestras(paso);
  const m = hasta === Infinity && desde === 0 ? todo : todo.filter((p) => p.s >= desde && p.s <= hasta);
  if (m.length < 2) return { d: '', cortes: [], todo };
  const cortes = [];
  camino.cruces(paso).forEach((q, i) => {
    const arriba = (sobre[i] || 2) === 2 ? q.s2 : q.s1, abajo = arriba === q.s2 ? q.s1 : q.s2;
    if (Math.max(arriba, abajo) > hasta || Math.min(arriba, abajo) < desde) return;
    const wa = w(arriba), wb = w(abajo), g = wa * aire, L = (wb / 2) / Math.max(0.35, q.sen) + g + wa * 0.75;
    cortes.push({ hueco: contorno(m, w, arriba - L, arriba + L, g, tol), encima: contorno(m, w, arriba - L - 3, arriba + L + 3, 0, tol) });
  });
  return { d: contorno(m, w, 0, Infinity, 0, tol), cortes, todo };
}
export function trazoSVG(camino, w, { color = C.menta, caja = null, ...o } = {}) {
  const { d, cortes, todo } = geometria(camino, w, o);
  if (!d) return '';
  if (!cortes.length) return `<path data-t="" d="${d}" fill="${color}"/>`;
  const box = caja || limites(todo, 400), mk = id('mk');
  const r = `x="${n1(box[0])}" y="${n1(box[1])}" width="${n1(box[2])}" height="${n1(box[3])}"`;
  return `<defs><mask id="${mk}" maskUnits="userSpaceOnUse" ${r}><rect ${r} fill="#fff"/>${cortes.map((c) => `<path d="${c.hueco}" fill="#000"/>`).join('')}</mask></defs><path data-t="" d="${d}" fill="${color}" mask="url(#${mk})"/>${cortes.map((c) => `<path data-t="" d="${c.encima}" fill="${color}"/>`).join('')}`;
}
/* El mismo trazo en un lienzo (para video): el corte del cruce se hace en una capa aparte */
export function trazoLienzo(ctx, camino, w, { color = C.menta, capa, ...o } = {}) {
  const { d, cortes } = geometria(camino, w, o);
  if (!d) return;
  if (!cortes.length) { ctx.fillStyle = color; ctx.fill(new Path2D(d)); return; }
  const x = capa.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, capa.width, capa.height);
  x.setTransform(ctx.getTransform()); x.fillStyle = color; x.fill(new Path2D(d));
  x.globalCompositeOperation = 'destination-out'; cortes.forEach((c) => x.fill(new Path2D(c.hueco)));
  x.globalCompositeOperation = 'source-over'; cortes.forEach((c) => x.fill(new Path2D(c.encima)));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(capa, 0, 0); ctx.restore();
}
export function limites(m, margen = 0) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const p of m) { a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); d = Math.max(d, p.y); }
  return [a - margen, b - margen, c - a + 2 * margen, d - b + 2 * margen];
}

/* Control de calidad: dónde la curva es tan cerrada que el peso se pliega sobre sí mismo.
   Devuelve la peor relación (medio grosor / radio). Por encima de 1 hay una mella visible. */
export function revisar(camino, w, salto = 10) {
  const m = camino.muestras(2); let peor = 0, en = 0;
  const k = Math.max(1, Math.round(salto / 2));
  for (let i = k; i < m.length - k; i++) {
    const a = m[i - k], b = m[i], c = m[i + k];
    const ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y), ca = Math.hypot(a.x - c.x, a.y - c.y);
    const area = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
    if (area < 1e-3) continue;
    const R = (ab * bc * ca) / (4 * area), q = w(b.s) / 2 / R;
    if (q > peor) { peor = q; en = b.s; }
  }
  return { peor: Math.round(peor * 100) / 100, en: Math.round(en) };
}

/* ---------- Finales: los dos salen del logotipo ---------- */
/* Salida (como después de la «k»): el trazo termina recto, deja 0,345 u de aire y entrega el punto */
export function puntoSalida(camino, W) {
  const m = camino.muestras(2), p = m[m.length - 1], d = W * (M.airePunto + 0.5);
  return { x: p.x + p.tx * d, y: p.y + p.ty * d, r: W / 2 };
}
export const circulo = (q, color, extra = '') => `<circle cx="${n1(q.x)}" cy="${n1(q.y)}" r="${n1(q.r)}" fill="${color}"${extra}/>`;

/* Encuentro (como en la «a»): el trazo rodea una contraforma de 2,294 u y el punto queda en su centro.
   Devuelve el camino con el giro añadido y el vano resultante. El giro se corta recto a medio grosor de sí mismo. */
export function vano(camino, { cx, cy, W, entrada, sentido = -1, nodos = [], pesoAntes = null, giro = null, proporcion = M.codo, tallo = 1.5 }) {
  const rho = proporcion * W;
  const P = [cx + rho * Math.cos(rad(entrada)), cy + rho * Math.sin(rad(entrada))];
  /* Como en la «a», a la contraforma se llega por un asta recta tangente al giro: ahí el trazo gana su peso */
  const rumbo = entrada + 90 * sentido, T = tallo * rho;
  const Q = [P[0] - T * Math.cos(rad(rumbo)), P[1] - T * Math.sin(rad(rumbo))];
  if (T > 0) { camino.por([...nodos, Q], rumbo); camino.marca('asta'); camino.recta(T); camino.rumbo = rumbo; }
  else { camino.por([...nodos, P], rumbo); camino.marca('asta'); }
  camino.marca('vano');
  let total = giro;
  if (total === null) {
    const antes = camino.muestras(3).filter((p) => p.s < camino.marcas.vano - rho * 0.4);
    const wa = pesoAntes || (() => W);
    total = 360;
    while (total > 220) {
      const a = rad(entrada + sentido * total), x = cx + rho * Math.cos(a), y = cy + rho * Math.sin(a);
      if (antes.every((p) => Math.hypot(p.x - x, p.y - y) >= (W + wa(p.s)) / 2 + W * M.aireCorte)) break;
      total -= 1;
    }
  }
  camino.arco(rho, sentido * total);
  return { cx, cy, r: rho - W / 2, rho, W, punto: { x: cx, y: cy, r: W / 2 }, giro: total };
}

/* ---------- Tres hebras que se vuelven masa ----------
   Un solo contorno: las hebras comparten borde al tocarse, sin uniones ni costuras.
   «grosor(s)» es el de cada hebra y «aire(s)» la separación entre ellas; cuando el aire llega a 0 ya son un trazo. */
export function hebrasSVG(camino, { n = 3, grosor, aire, color = C.menta, paso = 1.5, hasta = Infinity, tol } = {}) {
  const m = camino.muestras(paso).filter((p) => p.s <= hasta);
  if (m.length < 2) return '';
  let punta = m.length - 1;
  while (punta > 0 && aire(m[punta - 1].s) <= 0.01) punta--;
  const borde = (k, lado, p) => { const t = grosor(p.s), c = (k - (n - 1) / 2) * (t + Math.max(0, aire(p.s))), o = c + (lado * t) / 2; return [p.x + p.nx * o, p.y + p.ny * o]; };
  const pts = [];
  m.forEach((p) => pts.push(borde(0, -1, p)));
  [...m].reverse().forEach((p) => pts.push(borde(n - 1, 1, p)));
  const haz = m.slice(0, punta + 1);
  for (let j = n - 1; j >= 1; j--) { haz.forEach((p) => pts.push(borde(j, -1, p))); [...haz].reverse().forEach((p) => pts.push(borde(j - 1, 1, p))); }
  return `<path d="${escribir(pts, tol)}" fill="${color}"/>`;
}

/* ---------- Contraformas del logotipo como ventanas ---------- */
/* Cada una devuelve el trazado del hueco (para recortar foto o video) dentro de la caja dada */
export const VENTANAS = {
  a: { nombre: 'Redonda', letra: '«a»', d: (x, y, w, h) => { const r = Math.min(w, h) / 2; return `M${n1(x + w / 2 - r)} ${n1(y + h / 2)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`; } },
  m: { nombre: 'Arco', letra: '«m»', d: (x, y, w, h) => { const r = w / 2; return `M${n1(x)} ${n1(y + h)}V${n1(y + r)}a${n1(r)} ${n1(r)} 0 0 1 ${n1(w)} 0V${n1(y + h)}Z`; } },
  u: { nombre: 'Cuenco', letra: '«u»', d: (x, y, w, h) => { const r = w / 2; return `M${n1(x)} ${n1(y)}H${n1(x + w)}V${n1(y + h - r)}a${n1(r)} ${n1(r)} 0 0 1 ${n1(-w)} 0Z`; } },
  r: { nombre: 'Codo', letra: '«r»', d: (x, y, w, h) => { const r = Math.min(w, h); return `M${n1(x)} ${n1(y + h)}V${n1(y + r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}H${n1(x + w)}V${n1(y + h)}Z`; } }
};
