import { useLayoutEffect, useMemo, useRef } from "react";
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/*
  Cierre AMUREK · línea gráfica «Neurona», versión editorial.
  Un solo plano que se abre: la chispa se enciende y suelta sus puntos; los puntos forman
  el isotipo en trama y se cierran en el trazo exacto; la cámara se aleja y el isotipo
  resulta ser la «a» de una lámina editorial (reglas de puntos, etiquetas, márgenes).
  La chispa viaja al punto final escribiendo «amurek.»; al llegar, su pulso hace nacer
  el humo de puntos. Luego la frase y el pie. El sonido está en public/sonido/cierre.wav
  y se arma con herramientas/sonido.py, con estos mismos tiempos.
*/

loadFont({ family: "Inter Display", url: staticFile("fonts/interdisplay-600-latin.woff2"), weight: "600" });
loadFont({ family: "Roboto Mono", url: staticFile("fonts/robotomono-latin.woff2"), weight: "400" });

const TINTA = "#0A0A0A";
const PAPEL = "#F5F5F3";
const MENTA = "#74EDC0";
const GRIS = "#BDBDBA";
const CURVA = Easing.bezier(0.16, 0.84, 0.2, 1);

// Trazado exacto del isotipo: la «a» del logotipo; la chispa es el punto de adentro.
const ISO = "M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z";
const CHISPA = { x: 130.575, y: 144.975, r: 13.06 };
const PUNTO_FINAL = { x: 744.3, y: 188.0 };
// El resto del logotipo (m, r, e, k), con su corrimiento horizontal.
const LETRAS: { d: string; dx: number }[] = [
  {
    d: "M200.07 135.54L200.07 201.06L226.19 201.06L226.19 135.54Q226.19 131.35 227.8 127.55Q229.36 123.87 232.2 121.02Q235.05 118.18 238.73 116.62Q242.53 115.01 246.72 115.01Q250.91 115.01 254.71 116.62Q258.39 118.18 261.24 121.02Q264.08 123.87 265.64 127.55Q267.25 131.35 267.25 135.54L267.25 201.06L293.37 201.06L293.37 135.54Q293.37 131.35 294.98 127.55Q296.54 123.87 299.38 121.02Q302.23 118.18 305.91 116.62Q309.71 115.01 313.9 115.01Q318.09 115.01 321.89 116.62Q325.57 118.18 328.42 121.02Q331.26 123.87 332.82 127.55Q334.43 131.35 334.43 135.54L334.43 154.41Q334.43 163.89 338.1 172.57Q341.64 180.95 348.09 187.4Q354.54 193.85 362.92 197.39Q371.6 201.06 381.08 201.06Q390.56 201.06 399.24 197.39Q407.62 193.85 414.07 187.4Q420.52 180.95 424.06 172.57Q427.73 163.89 427.73 154.41L427.73 88.89L401.61 88.89L401.61 154.41Q401.61 158.6 400 162.4Q398.44 166.08 395.6 168.93Q392.75 171.77 389.07 173.33Q385.27 174.94 381.08 174.94Q376.89 174.94 373.09 173.33Q369.41 171.77 366.56 168.93Q363.72 166.08 362.16 162.4Q360.55 158.6 360.55 154.41L360.55 135.54Q360.55 126.06 356.88 117.38Q353.34 109 346.89 102.55Q340.44 96.1 332.06 92.56Q323.38 88.89 313.9 88.89Q304.42 88.89 295.74 92.56Q287.36 96.1 280.91 102.55Q280.61 102.86 280.31 103.17Q280.01 102.86 279.71 102.55Q273.26 96.1 264.88 92.56Q256.2 88.89 246.72 88.89Q237.24 88.89 228.56 92.56Q220.18 96.1 213.73 102.55Q207.28 109 203.74 117.38Q200.07 126.06 200.07 135.54Z",
    dx: 0,
  },
  { d: "M441.14,201.06V144.975A56.085 56.085 0 0 1 497.225,88.89V115.01A29.965 29.965 0 0 0 467.26,144.975V201.06Z", dx: 0 },
  { d: "M628 164.98A56.085 56.085 0 1 1 630.74 134.72L556.27 167.88A29.965 29.965 0 0 0 597.91 164.98ZM545.65 144.01A29.965 29.965 0 0 1 594.93 122.07Z", dx: -19.245 },
  { d: "M643.25 54.21H669.37V122.89A34 34 0 0 0 703.37 88.89H729.49A60.120000000000005 60.120000000000005 0 0 1 707.64 135.26A76.12 76.12 0 0 1 745.49 201.06H719.37A50 50 0 0 0 669.37 151.06V201.06H643.25Z", dx: -23.245 },
];

// Momentos, en cuadros (30 por segundo). herramientas/sonido.py usa los mismos.
const T = {
  enciende: 4,
  pulso: 10,
  suelta: 16,
  cierra: 66,
  macizo: 84,
  aleja: 88, // la cámara se aleja
  quieta: 124,
  reglas: 100,
  etiquetas: 132,
  sale: 126, // la chispa sale de la «a»
  llega: 156, // la chispa es el punto final
  frase: 162,
  pie: 178,
};
export const DURACION = 240;

type Diseno = {
  vertical: boolean;
  m: number; // margen
  ws: number; // escala del logotipo
  wx: number;
  wy: number;
  k0: number; // acercamiento inicial de la cámara
  g: number; // paso de la trama del isotipo, en pantalla
  gl: number; // paso de la trama de las letras
  gb: number; // paso de la trama del fondo
  gh: number; // paso del humo
  frase: number;
  fraseTop: number;
  reglaA: number;
  reglaB: number;
  etiqueta: number;
  humo: { x0: number; x1: number; y0: number; y1: number; fx: number; fy: number };
};

const diseno = (w: number, h: number): Diseno => {
  if (h > w) {
    const ws = 900 / 682.87;
    const wy = 820;
    return {
      vertical: true, m: 90, ws, wx: 90, wy, k0: 3.4,
      g: 12, gl: 6.5, gb: 15, gh: 9,
      frase: 92, fraseTop: wy + 146.85 * ws + 66,
      reglaA: 330, reglaB: 1470, etiqueta: 26,
      humo: { x0: 0, x1: w, y0: 350, y1: wy - 40, fx: 330, fy: 0 },
    };
  }
  const ws = 1100 / 682.87;
  const wy = 372;
  return {
    vertical: false, m: 120, ws, wx: 120, wy, k0: 2.3,
    g: 11, gl: 7, gb: 14, gh: 9,
    frase: 68, fraseTop: wy + 146.85 * ws + 62,
    reglaA: 148, reglaB: 932, etiqueta: 21,
    humo: { x0: 1240, x1: w, y0: 160, y1: 920, fx: 1250, fy: 0 },
  };
};

const c01 = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...c01, easing: CURVA });
const liso = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Ruido suave para el humo (determinista).
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.2, y * 2.03 + 1.3) + 0.15 * vnoise(x * 4.1 + 9.1, y * 4.1 + 3.7);

// Rejilla hexagonal dentro de un trazado. «cabe»: el punto entero queda dentro; «toca»: alguna parte cae dentro.
const muestrear = (d: string, s: number, tx: number, ty: number, g: number, r: number, x0: number, y0: number, x1: number, y1: number, modo: "cabe" | "toca" = "cabe") => {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 4;
  const ctx = cv.getContext("2d")!;
  const p = new Path2D(d);
  ctx.setTransform(s, 0, 0, s, tx, ty);
  const out: { x: number; y: number }[] = [];
  const dy = g * 0.866;
  for (let j = 0, y = y0; y <= y1; j++, y += dy) {
    for (let x = x0 + (j % 2) * (g / 2); x <= x1; x += g) {
      let ok = ctx.isPointInPath(p, x, y, "evenodd");
      if (modo === "cabe") {
        for (let k = 0; ok && k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ok = ctx.isPointInPath(p, x + Math.cos(a) * r, y + Math.sin(a) * r, "evenodd");
        }
      } else {
        for (let k = 0; !ok && k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          for (const f of [0.5, 1]) ok = ok || ctx.isPointInPath(p, x + Math.cos(a) * r * f, y + Math.sin(a) * r * f, "evenodd");
        }
      }
      if (ok) out.push({ x, y });
    }
  }
  return out;
};

const bez = (a: number, b: number, c: number, t: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

const Etiqueta: React.FC<{ texto: string; size: number; punto?: boolean; t: number; derecha?: boolean }> = ({ texto, size, punto, t, derecha }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: derecha ? "flex-end" : "flex-start",
      gap: size * 0.6,
      fontFamily: "Roboto Mono",
      fontSize: size,
      letterSpacing: "0.08em",
      color: GRIS,
      opacity: t,
      translate: `0 ${(1 - t) * size * 0.6}px`,
      whiteSpace: "nowrap",
    }}
  >
    {punto ? <span style={{ width: size * 0.32, height: size * 0.32, borderRadius: "50%", background: MENTA, display: "inline-block" }} /> : null}
    {texto}
  </div>
);

export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const L = useMemo(() => diseno(W, H), [W, H]);

  // Todo vive en la lámina final («mundo»); la cámara la muestra de cerca al principio.
  const wm = (x: number, y: number) => ({ x: L.wx + (x - 74.49) * L.ws, y: L.wy + (y - 54.21) * L.ws });
  const A = wm(CHISPA.x, CHISPA.y);
  const P = wm(PUNTO_FINAL.x, PUNTO_FINAL.y);

  const datos = useMemo(() => {
    const s = L.ws;
    const tx = A.x - CHISPA.x * s;
    const ty = A.y - CHISPA.y * s;
    const g = L.g / L.k0;
    const r0 = g * 0.36;
    const caja = [A.x - 60 * s, A.y - 60 * s, A.x + 60 * s, A.y + 60 * s] as const;
    const iso = muestrear(ISO, s, tx, ty, g, r0, ...caja).map((p, i) => {
      const d = Math.hypot(p.x - A.x, p.y - A.y);
      return {
        ...p,
        t0: T.suelta + (d / (60 * s)) * 22 + random(`t${i}`) * 8,
        jx: ((random(`x${i}`) - 0.5) * 18) / L.k0,
        jy: ((random(`y${i}`) - 0.5) * 18) / L.k0,
        giro: 0.25 + random(`g${i}`) * 0.25,
      };
    });
    const dentro = new Set(iso.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`));
    const borde = muestrear(ISO, s, tx, ty, g, g * 0.64, ...caja, "toca").filter((p) => !dentro.has(`${p.x.toFixed(3)},${p.y.toFixed(3)}`));
    const letras = LETRAS.map((l) => {
      const tx2 = L.wx + (l.dx - 74.49) * L.ws;
      const ty2 = L.wy - 54.21 * L.ws;
      return {
        path: new Path2D(l.d),
        tx: tx2,
        ty: ty2,
        puntos: muestrear(l.d, L.ws, tx2, ty2, L.gl, L.gl * 0.64, L.wx - 10, L.wy - 10, L.wx + 700 * L.ws, L.wy + 160 * L.ws, "toca"),
      };
    });
    return { iso, borde, letras, isoPath: new Path2D(ISO), g };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L]);

  // Camino de la chispa: de la «a» al punto final, por encima de las letras.
  const camino = (u: number) => {
    const peak = wm(0, 34).y;
    const cy = (4 * peak - A.y - P.y) / 2;
    const cx = (A.x + P.x) / 2;
    return { x: bez(A.x, cx, P.x, u), y: bez(A.y, cy, P.y, u) };
  };
  const uDe = (f: number) => ease(f, T.sale, T.llega);
  const cruce = useMemo(() => {
    const xs: number[] = [];
    for (let f = T.sale; f <= T.llega; f += 0.25) xs.push(camino(uDe(f)).x);
    return (x: number) => {
      const i = xs.findIndex((v) => v >= x);
      return i < 0 ? T.llega : T.sale + i * 0.25;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L]);

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const f = frame;
    const circ = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = TINTA;
    ctx.fillRect(0, 0, W, H);

    // La cámara: de muy cerca de la chispa a la lámina completa, en un solo movimiento.
    const c = ease(f, T.aleja, T.quieta);
    const k = Math.pow(L.k0, 1 - c);
    const sx = interpolate(c, [0, 1], [W / 2, A.x]);
    const sy = interpolate(c, [0, 1], [H / 2, A.y]);
    const cam = () => ctx.setTransform(k, 0, 0, k, sx - A.x * k, sy - A.y * k);
    const pant = (x: number, y: number) => ({ x: (x - A.x) * k + sx, y: (y - A.y) * k + sy });

    // Pulso inicial: una onda recorre la trama del fondo desde la chispa (o el punto se ve, o no está).
    const R = (f - T.pulso) * 30;
    if (R > 0 && R < Math.hypot(W, H) + 200) {
      const band = 180;
      for (let j = 0, y = L.gb / 2; y < H; j++, y += L.gb * 0.866) {
        for (let x = (j % 2) * (L.gb / 2) + L.gb / 2; x < W; x += L.gb) {
          const d = Math.hypot(x - W / 2, y - H / 2);
          const kk = R - d;
          if (kk < 0 || kk > band) continue;
          const v = 1 - kk / band;
          const amp = Math.max(0, 1 - d / 1500);
          const r = L.gb * 0.3 * v * amp;
          if (r < 1.3) continue;
          ctx.fillStyle = v > 0.82 ? `rgba(116,237,192,${0.55 * amp})` : `rgba(245,245,243,${0.2 * amp})`;
          circ(x, y, r);
        }
      }
    }

    // El humo de puntos: nace con el pulso de la chispa al llegar al punto final.
    const hR = interpolate(f, [T.llega, T.llega + 60], [0, 1900], { ...c01, easing: Easing.bezier(0.3, 0.1, 0.3, 1) });
    if (hR > 0) {
      const hz = L.humo;
      const t = f * 0.6;
      for (let j = 0, y = hz.y0; y < hz.y1; j++, y += L.gh * 0.866) {
        for (let x = hz.x0 + (j % 2) * (L.gh / 2); x < hz.x1; x += L.gh) {
          const dist = Math.hypot(x - P.x, y - P.y);
          const frente = (hR - dist) / 160;
          if (frente <= 0) continue;
          const mask =
            (L.vertical ? liso(hz.fx - 160, hz.fx + 260, x) : liso(hz.fx, hz.fx + 280, x)) *
            liso(hz.y0, hz.y0 + 160, y) *
            (1 - liso(hz.y1 - 220, hz.y1, y));
          if (mask <= 0) continue;
          const wx = fbm(x * 0.0026 + 3.1, y * 0.0026 + t * 0.0016);
          const n = fbm(x * 0.0042 + wx * 1.7 + t * 0.0022, y * 0.0042 - wx * 0.9 - t * 0.0011);
          const d = liso(0.46, 0.86, n) * mask;
          const r = L.gh * 0.48 * d * Math.min(1, frente);
          if (r < 1.8) continue;
          const borde = frente < 1;
          ctx.fillStyle = borde ? `rgba(116,237,192,${0.75 * d + 0.15})` : `rgba(245,245,243,${0.1 + 0.5 * d})`;
          circ(x, y, r);
        }
      }
    }

    // Reglas editoriales: una línea es una fila de puntos.
    const regla = (y: number, a: number, b: number, desdeIzq: boolean) => {
      const p = ease(f, a, b);
      if (p <= 0) return;
      const x0 = L.m;
      const x1 = W - L.m;
      const frente = desdeIzq ? x0 + p * (x1 - x0 + 40) : x1 - p * (x1 - x0 + 40);
      ctx.fillStyle = "rgba(245,245,243,0.42)";
      for (let x = x0; x <= x1 + 0.5; x += (x1 - x0) / Math.round((x1 - x0) / 7)) {
        const dd = desdeIzq ? frente - x : x - frente;
        if (dd < 0) continue;
        const s = pant(x, y);
        const r = 1.55 * Math.min(1, dd / 40) * k;
        if (r < 0.9) continue;
        circ(s.x, s.y, r);
      }
    };
    regla(L.reglaA, T.reglas, T.reglas + 40, true);
    regla(L.reglaB, T.reglas + 8, T.reglas + 48, false);

    // El isotipo: la trama viaja desde la chispa y se cierra en el trazo exacto.
    const g = datos.g;
    ctx.fillStyle = PAPEL;
    if (f < T.macizo) {
      const grow = ease(f, T.cierra, T.macizo);
      cam();
      if (grow > 0) {
        ctx.save();
        ctx.transform(L.ws, 0, 0, L.ws, A.x - CHISPA.x * L.ws, A.y - CHISPA.y * L.ws);
        ctx.clip(datos.isoPath, "evenodd");
        cam();
      }
      const rFin = interpolate(grow, [0, 1], [g * 0.36, g * 0.62]);
      for (const p of datos.iso) {
        const q = interpolate(f, [p.t0, p.t0 + 26], [0, 1], { ...c01, easing: CURVA });
        if (q <= 0) continue;
        const ox = A.x + p.jx;
        const oy = A.y + p.jy;
        const mx = (ox + p.x) / 2 - (p.y - oy) * p.giro;
        const my = (oy + p.y) / 2 + (p.x - ox) * p.giro;
        circ(bez(ox, mx, p.x, q), bez(oy, my, p.y, q), q < 1 ? g * 0.36 * (0.55 + 0.45 * q) : rFin);
      }
      if (grow > 0) {
        const rb = interpolate(grow, [0, 1], [0, g * 0.62]);
        for (const p of datos.borde) circ(p.x, p.y, rb);
        ctx.restore();
      }
    } else {
      cam();
      ctx.transform(L.ws, 0, 0, L.ws, A.x - CHISPA.x * L.ws, A.y - CHISPA.y * L.ws);
      ctx.fill(datos.isoPath, "evenodd");
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Las letras se escriben en trama cuando pasa la chispa y se cierran en el trazo exacto.
    if (f >= T.sale) {
      for (const l of datos.letras) {
        const fin = cruce(Math.max(...l.puntos.map((p) => p.x))) + 17;
        if (f >= fin) {
          ctx.setTransform(L.ws, 0, 0, L.ws, l.tx, l.ty);
          ctx.fill(l.path, "evenodd");
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          continue;
        }
        ctx.save();
        ctx.setTransform(L.ws, 0, 0, L.ws, l.tx, l.ty);
        ctx.clip(l.path, "evenodd");
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        for (const p of l.puntos) {
          const t = cruce(p.x) - 2;
          const r = interpolate(f, [t, t + 6, t + 18], [0, L.gl * 0.36, L.gl * 0.64], { ...c01, easing: CURVA });
          if (r < 0.9) continue;
          circ(p.x, p.y, r);
        }
        ctx.restore();
      }
    }

    // La chispa.
    ctx.fillStyle = MENTA;
    const enc = ease(f, T.enciende, T.enciende + 14);
    const late = 1 + 0.18 * Math.sin(Math.PI * interpolate(f, [T.suelta - 4, T.suelta + 8], [0, 1], c01));
    if (f < T.sale) {
      const s = pant(A.x, A.y);
      circ(s.x, s.y, CHISPA.r * L.ws * k * enc * late);
    } else {
      const u = uDe(f);
      const p = camino(u);
      if (u > 0 && u < 1) {
        for (let kk = 1; kk <= 16; kk++) {
          const uk = uDe(f - kk * 0.7);
          if (uk <= 0) break;
          const pk = camino(uk);
          const rk = CHISPA.r * L.ws * 0.5 * (1 - kk / 17);
          if (rk < 1.3) continue;
          ctx.globalAlpha = 0.9 - kk / 20;
          circ(pk.x, pk.y, rk);
        }
        ctx.globalAlpha = 1;
      }
      circ(p.x, p.y, CHISPA.r * L.ws);
    }

    // Al llegar: un anillo de puntos se abre desde el punto final.
    const an = interpolate(f, [T.llega, T.llega + 26], [0, 1], { ...c01, easing: CURVA });
    if (an > 0 && an < 1) {
      const rr = CHISPA.r * L.ws + an * 90 * L.ws;
      ctx.globalAlpha = 1 - an;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        circ(P.x + Math.cos(a) * rr, P.y + Math.sin(a) * rr, 3.2 * L.ws * (1 - an * 0.5));
      }
      ctx.globalAlpha = 1;
    }
  }, [frame, W, H, L, datos, cruce, A.x, A.y, P.x, P.y]);

  const palabras = L.vertical ? [["Donde", "tu", "idea"], ["encuentra", "forma"]] : [["Donde", "tu", "idea", "encuentra", "forma"]];
  let n = 0;
  const et = ease(frame, T.etiquetas, T.etiquetas + 22);
  const pie = ease(frame, T.pie, T.pie + 22);
  const fila = (y: number): React.CSSProperties => ({ position: "absolute", left: L.m, right: L.m, top: y, display: "flex", justifyContent: "space-between" });

  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Audio src={staticFile("sonido/cierre.wav")} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0 }} />
      <div style={fila(L.reglaA - L.etiqueta - 22)}>
        <Etiqueta texto="AGENCIA CREATIVA" size={L.etiqueta} punto t={et} />
        <Etiqueta texto="ECUADOR" size={L.etiqueta} t={ease(frame, T.etiquetas + 6, T.etiquetas + 28)} derecha />
      </div>
      <div
        style={{
          position: "absolute",
          top: L.fraseTop,
          left: L.m - 2,
          fontFamily: "Inter Display",
          fontWeight: 600,
          fontSize: L.frase,
          lineHeight: 1.06,
          letterSpacing: "-0.03em",
          color: PAPEL,
        }}
      >
        {palabras.map((linea, li) => (
          <div key={li}>
            {linea.map((p, pi) => {
              const i = n++;
              const ultima = li === palabras.length - 1 && pi === linea.length - 1;
              const t = ease(frame, T.frase + i * 3, T.frase + i * 3 + 22);
              return (
                <span key={pi} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.12em", marginRight: pi < linea.length - 1 ? "0.24em" : 0 }}>
                  <span style={{ display: "inline-block", translate: `0 ${(1 - t) * 110}%`, opacity: interpolate(t, [0, 0.35], [0, 1], c01) }}>
                    {p}
                    {ultima ? <span style={{ color: MENTA }}>.</span> : null}
                  </span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div style={fila(L.reglaB + 18)}>
        <Etiqueta texto="AMUREK.COM" size={L.etiqueta} t={pie} />
        <Etiqueta texto="ESTRATEGIA · DISEÑO · VIDEO · WEB" size={L.etiqueta} t={ease(frame, T.pie + 6, T.pie + 28)} derecha />
      </div>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <>
      <Composition id="CierreHorizontal" component={Cierre} durationInFrames={DURACION} fps={30} width={1920} height={1080} />
      <Composition id="CierreVertical" component={Cierre} durationInFrames={DURACION} fps={30} width={1080} height={1920} />
    </>
  );
};
