/* =========================================================
   AMUREK · mezcla · «el trazo» del proceso (ronda 13)
   Un solo trazo en papel que cambia de forma con cada etapa (Canvas 2D). Es otro lenguaje que el de la entrada:
   allí son cientos de curvas de nivel como fondo; aquí es una sola línea que dibuja, como un lápiz de diseñador.
     Pensamos tu idea: el trazo rodea la idea dos veces, como quien la encierra en un círculo en su libreta
     La conectamos con tu público: se estira y va de la idea a cada persona, una tras otra
     Le damos forma: se cierra en el contorno exacto del isotipo; la idea pasa a ser su punto; anclas de diseño
     Y la lanzamos: se abre en una curva que despega de una base fina; la idea viaja a su punta
   Cómo cambia de forma: cada figura se mide en el mismo número de puntos, repartidos a lo largo de la línea
   (las esquinas del isotipo caen justo en un punto, así queda recto). Para pasar de una a otra se empareja cada
   punto con el más cercano posible (en una figura cerrada se busca por dónde empezarla y en qué sentido recorrerla)
   y cada punto viaja a su lugar con un pequeño giro, uno detrás de otro: la línea fluye a la forma nueva en vez de
   desvanecerse. Un destello menta recorre el trazo despacio mientras está quieto.
   ========================================================= */
const N = 720, IC = { x: 130.575, y: 144.97 }, IK = .6 / 112.17;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/* --- figuras, en unidades del lienzo (S = 1) y centradas en la idea --- */
const arco = (cx, cy, r, a0, a1, rx = 1, ry = 1) => {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * r * 900)), p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry]); }
  return p;
};
const recta = (a, b) => [a, b];
const iso = (x, y) => [(x - IC.x) * IK, (y - IC.y) * IK];

/* el trazo que rodea la idea: casi dos vueltas, con el pulso de una mano */
function rodeo() {
  const p = [], n = 900, R = .23;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = Math.PI * .82 + Math.PI * 2 * 1.72 * u, r = R * (1 + .045 * Math.sin(u * 7.1) - .05 * u);
    p.push([.012 * u + Math.cos(a) * r * 1.07, -.008 * u + Math.sin(a) * r * .93]);
  }
  return [p];
}
/* de la idea a cada persona, una tras otra (en el sentido del reloj, como el rodeo) */
const PERSONAS = [[-.16, .14], [-.36, -.06], [-.14, -.3], [.18, -.26], [.37, .02], [.2, .29]];
function cadena() { const v = [[0, 0], ...PERSONAS]; return v.slice(1).map((b, i) => recta(v[i], b)); }
/* el isotipo exacto, en sus seis tramos (las esquinas quedan en los extremos de cada tramo) */
const A0 = Math.atan2(198.53 - 144.97, 147.24 - 130.575), A1 = Math.atan2(169.88 - 144.97, 147.24 - 130.575);
function isotipo() {
  const arcoIso = (r, a, b) => arco(0, 0, r * IK, a, b);
  return [
    arcoIso(56.085, A0, Math.PI * 2),
    recta(iso(186.66, 144.97), iso(186.66, 201.06)),
    recta(iso(186.66, 201.06), iso(160.54, 201.06)),
    recta(iso(160.54, 201.06), iso(160.54, 144.97)),
    arcoIso(29.965, 0, A1 - Math.PI * 2),
    recta(iso(147.24, 169.88), iso(147.24, 198.53)),
  ];
}
const ANCLAS = [[186.66, 144.97], [186.66, 201.06], [160.54, 201.06], [160.54, 144.97], [147.24, 169.88], [147.24, 198.53], [74.49, 144.97], [130.575, 88.885]].map(([x, y]) => iso(x, y));
/* la curva que despega de la base */
const BASE = .27, FIN = [.4, -.29];
function despegue() {
  const p = [], n = 400;
  for (let i = 0; i <= n; i++) { const t = i / n; p.push([-.4 + .8 * t, BASE - .56 * Math.pow(t, 2.1)]); }
  return [p];
}

/* --- medir cada figura en N puntos, tramo por tramo (la esquina es siempre un punto) --- */
const largo = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
function enPuntos(tramos, n) {
  const L = tramos.map(largo), tot = L.reduce((a, b) => a + b, 0);
  const cuantos = L.map((l) => Math.max(2, Math.round(n * l / tot)));
  let sobra = cuantos.reduce((a, b) => a + b, 0) - n, k = cuantos.indexOf(Math.max(...cuantos));
  cuantos[k] -= sobra;
  const out = [];
  tramos.forEach((p, t) => {
    const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    let j = 1;
    for (let q = 0; q < cuantos[t]; q++) {
      const s = L[t] * q / cuantos[t];
      while (j < p.length - 1 && c[j] < s) j++;
      const a = p[j - 1], b = p[j], u = (s - c[j - 1]) / Math.max(1e-9, c[j] - c[j - 1]);
      out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, q === 0 ? 1 : 0]);
    }
  });
  return out;
}
/* figura abierta: N puntos y el último en su extremo; cerrada: N - 1 puntos en el lazo */
function abierta(tramos) { const p = enPuntos(tramos, N - 1), u = tramos[tramos.length - 1]; p.push([...u[u.length - 1], 1]); return p; }
const cerrada = (tramos) => enPuntos(tramos, N - 1);

/* --- emparejar dos figuras para que cada punto recorra lo menos posible --- */
const costo = (A, B) => { let s = 0; for (let i = 0; i < A.length; i++) { const dx = A[i][0] - B[i][0], dy = A[i][1] - B[i][1]; s += dx * dx + dy * dy; } return s; };
function voltear(A, B) { const R = [...B].reverse(); return costo(A, R) < costo(A, B) ? R : B; }
function girarLazo(A, lazo) {
  /* se prueba cada punto de arranque (lejos de las esquinas, para que la unión del lazo no redondee ninguna) y los
     dos sentidos; el lazo se cierra repitiendo su primer punto al final */
  const M = lazo.length, esq = lazo.map((p) => p[2]);
  const lejos = (i) => { for (let d = -6; d <= 6; d++) if (esq[(i + d + M) % M]) return false; return true; };
  let mejor = null, mc = Infinity;
  for (const sentido of [1, -1]) {
    const L = sentido > 0 ? lazo : [lazo[0], ...lazo.slice(1).reverse()];
    for (let r = 0; r < M; r += 3) {
      if (!lejos(sentido > 0 ? r : (M - r) % M)) continue;
      let s = 0;
      for (let i = 0; i < M; i++) { const b = L[(i + r) % M], a = A[i], dx = a[0] - b[0], dy = a[1] - b[1]; s += dx * dx + dy * dy; }
      const a = A[N - 1], b = L[r]; s += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
      if (s < mc) { mc = s; mejor = { L, r }; }
    }
  }
  const out = []; for (let i = 0; i < M; i++) out.push(mejor.L[(i + mejor.r) % M]); out.push(out[0]);
  return out;
}

export function trazo(cv, { quieto = false } = {}) {
  const ctx = cv.getContext('2d'); if (!ctx) throw new Error('sin 2d');
  const f0 = abierta(rodeo()), f1 = voltear(f0, abierta(cadena())), lazo = cerrada(isotipo()), f3 = abierta(despegue());
  const f2a = girarLazo(f1, lazo), f2b = girarLazo(f3, lazo);
  const pasos = [[f0, f1], [f1, f2a], [f2b, f3]];
  const chispa = [[0, 0], [0, 0], [0, 0], FIN];
  const X = new Float32Array(N), Y = new Float32Array(N);
  let W = 0, H = 0, dpr = 1, geo = { cx: 0, cy: 0, S: 0, K: 1 }, vivo = true, ultimo = -1;

  const medir = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const S = Math.min(W, H) * .94; geo = { cx: W / 2, cy: H / 2, S, K: S * IK };
    ultimo = -1;
  };

  const pintar = (P, t) => {
    medir(); if (!W || !H) return;
    const { cx, cy, S } = geo, k = Math.min(2, Math.floor(P)), e = lim(P - k), [A, B] = pasos[k];
    /* cada punto sale un poco después que el anterior y gira apenas alrededor de la idea en el camino */
    const D = .42, giro = .3;
    for (let i = 0; i < N; i++) {
      const l = eio(lim((e - D * i / (N - 1)) / (1 - D))), a = A[i], b = B[i];
      let x = a[0] + (b[0] - a[0]) * l, y = a[1] + (b[1] - a[1]) * l;
      const g = Math.sin(Math.PI * l) * giro, c = Math.cos(g), s = Math.sin(g);
      X[i] = cx + (x * c - y * s) * S; Y[i] = cy + (x * s + y * c) * S;
    }
    /* la idea viaja con la punta del trazo (el último punto), con el mismo giro */
    const pe = eio(lim((e - D) / (1 - D))), gc = Math.sin(Math.PI * pe) * giro;
    const hx = chispa[k][0] + (chispa[k + 1][0] - chispa[k][0]) * pe, hy = chispa[k][1] + (chispa[k + 1][1] - chispa[k][1]) * pe;
    const ch = [hx * Math.cos(gc) - hy * Math.sin(gc), hx * Math.sin(gc) + hy * Math.cos(gc)];
    const pesos = [0, 1, 2, 3].map((j) => lim(1 - Math.abs(P - j) * 2.6));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'miter'; ctx.miterLimit = 2.5;
    const papel = (a) => `rgba(245,245,243,${a.toFixed(3)})`;

    /* guías de cada etapa, finas y en papel tenue: personas, anclas del isotipo, base con sus marcas */
    if (pesos[1] > 0) {
      ctx.fillStyle = papel(.85 * pesos[1]);
      PERSONAS.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(cx + x * S, cy + y * S, 3.2, 0, Math.PI * 2); ctx.fill(); });
    }
    if (pesos[2] > 0) {
      ctx.strokeStyle = papel(.55 * pesos[2]); ctx.lineWidth = 1;
      const la = W < 520 ? 5 : 7;
      ANCLAS.forEach(([x, y]) => ctx.strokeRect(Math.round(cx + x * S) - la / 2, Math.round(cy + y * S) - la / 2, la, la));
    }
    if (pesos[3] > 0) {
      ctx.strokeStyle = papel(.28 * pesos[3]); ctx.lineWidth = 1; ctx.beginPath();
      const yb = Math.round(cy + BASE * S) + .5; ctx.moveTo(cx - .43 * S, yb); ctx.lineTo(cx + .43 * S, yb);
      for (let q = 0; q <= 4; q++) { const xq = Math.round(cx + (-.4 + .2 * q) * S) + .5; ctx.moveTo(xq, yb); ctx.lineTo(xq, yb + 5); }
      ctx.stroke();
    }

    /* el trazo */
    ctx.strokeStyle = papel(.86); ctx.lineWidth = W < 520 ? 1.4 : 1.6; ctx.beginPath(); ctx.moveTo(X[0], Y[0]);
    for (let i = 1; i < N; i++) ctx.lineTo(X[i], Y[i]);
    ctx.stroke();

    /* un destello menta lo recorre despacio, de punta a punta */
    if (!quieto) {
      const ciclo = 5.2, w = 110, h = ((t % ciclo) / 3.4) * (N + w);
      ctx.strokeStyle = '#74EDC0'; ctx.lineWidth = (W < 520 ? 1.4 : 1.6) + .6;
      for (let i = Math.max(1, Math.floor(h - w)); i < Math.min(N, h); i += 4) {
        const q = (i - (h - w)) / w; ctx.globalAlpha = Math.sin(Math.PI * q) * .9;
        ctx.beginPath(); ctx.moveTo(X[i - 1], Y[i - 1]); for (let j = i; j < Math.min(N, i + 5); j++) ctx.lineTo(X[j], Y[j]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* la idea: un punto menta que en «Le damos forma» crece hasta ser el punto del isotipo */
    const rg = 13.06 * geo.K, r = 6 + (rg - 6) * (k === 1 ? eio(e) : k === 2 ? 1 - eio(e) : 0);
    ctx.fillStyle = '#74EDC0'; ctx.beginPath();
    ctx.arc(cx + ch[0] * S, cy + ch[1] * S, r * (quieto ? 1 : 1 + Math.sin(t * 2.1) * .04), 0, Math.PI * 2); ctx.fill();
  };

  addEventListener('resize', () => { ultimo = -1; }, { passive: true });
  return {
    etapa(P, t = 0) { if (!vivo) return; if (quieto && P === ultimo) return; ultimo = P; pintar(P, t); },
    geo: () => geo,
    parar() { vivo = false; },
  };
}
