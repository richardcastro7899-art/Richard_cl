import { useLayoutEffect, useMemo, useRef } from "react";
import { loadFont } from "@remotion/fonts";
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
  Cierre AMUREK · línea gráfica «Neurona».
  La chispa se enciende, suelta sus puntos, los puntos forman el isotipo en trama,
  la trama se cierra en el isotipo exacto, el isotipo se vuelve la «a» y la chispa
  viaja hasta el punto final escribiendo «amurek.». Luego la frase y el sitio.
*/

loadFont({ family: "Inter Display", url: staticFile("fonts/interdisplay-600-latin.woff2"), weight: "600" });
loadFont({ family: "Roboto Mono", url: staticFile("fonts/robotomono-latin.woff2"), weight: "400" });

const TINTA = "#0A0A0A";
const PAPEL = "#F5F5F3";
const MENTA = "#74EDC0";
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

// Momentos (en cuadros, a 30 por segundo).
const T = {
  enciende: 4, // la chispa aparece
  pulso: 10, // el pulso recorre la trama del fondo
  suelta: 16, // salen los puntos
  cierra: 66, // la trama se cierra en el isotipo exacto
  macizo: 84,
  mueve: 92, // el isotipo pasa a ser la «a»
  sale: 112, // la chispa sale de la «a»
  llega: 142, // la chispa es el punto final
  frase: 146,
  sitio: 166,
  terreno: 120,
};

type Diseno = {
  vertical: boolean;
  isoS: number; // escala del isotipo grande
  cx: number;
  cy: number;
  ws: number; // escala del logotipo
  wx: number;
  wy: number;
  g: number; // paso de la trama del isotipo
  gl: number; // paso de la trama de las letras
  gb: number; // paso de la trama del fondo
  frase: number;
  fraseTop: number;
  sitio: number;
  sitioTop: number;
  terrenoAlto: number;
};

const diseno = (w: number, h: number): Diseno => {
  if (h > w) {
    return {
      vertical: true, isoS: 4.4, cx: w / 2, cy: 900,
      ws: 860 / 682.87, wx: 110, wy: 640,
      g: 12, gl: 6.5, gb: 15,
      frase: 86, fraseTop: 920, sitio: 38, sitioTop: 1168, terrenoAlto: 430,
    };
  }
  return {
    vertical: false, isoS: 3.6, cx: w / 2, cy: h / 2,
    ws: 1040 / 682.87, wx: 440, wy: 328,
    g: 11, gl: 7, gb: 14,
    frase: 66, fraseTop: 636, sitio: 30, sitioTop: 752, terrenoAlto: 230,
  };
};

const c01 = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...c01, easing: CURVA });

// Rejilla hexagonal de puntos dentro de un trazado (solo puntos que caben enteros).
// «cabe»: el punto entero queda dentro. «toca»: alguna parte del punto (radio r) cae dentro.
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

export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const L = useMemo(() => diseno(W, H), [W, H]);

  // Del espacio del logotipo a la pantalla.
  const wm = (x: number, y: number) => ({ x: L.wx + (x - 74.49) * L.ws, y: L.wy + (y - 54.21) * L.ws });
  const aFinal = wm(CHISPA.x, CHISPA.y);
  const pFinal = wm(PUNTO_FINAL.x, PUNTO_FINAL.y);

  const datos = useMemo(() => {
    const s = L.isoS;
    const tx = L.cx - CHISPA.x * s;
    const ty = L.cy - CHISPA.y * s;
    const r0 = L.g * 0.36;
    const iso = muestrear(ISO, s, tx, ty, L.g, r0, L.cx - 60 * s, L.cy - 60 * s, L.cx + 60 * s, L.cy + 60 * s).map((p, i) => {
      const d = Math.hypot(p.x - L.cx, p.y - L.cy);
      return {
        ...p,
        d,
        t0: T.suelta + (d / (60 * s)) * 22 + random(`t${i}`) * 8,
        jx: (random(`x${i}`) - 0.5) * 18,
        jy: (random(`y${i}`) - 0.5) * 18,
        giro: 0.25 + random(`g${i}`) * 0.25,
      };
    });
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
    // El borde: puntos que solo aparecen al cerrarse la trama, para que el trazo quede exacto.
    const dentro = new Set(iso.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`));
    const borde = muestrear(ISO, s, tx, ty, L.g, L.g * 0.64, L.cx - 60 * s, L.cy - 60 * s, L.cx + 60 * s, L.cy + 60 * s, "toca").filter(
      (p) => !dentro.has(`${p.x.toFixed(2)},${p.y.toFixed(2)}`),
    );
    return { iso, borde, letras, isoPath: new Path2D(ISO) };
  }, [L]);

  // Camino de la chispa: de la «a» al punto final, por encima de las letras.
  const camino = (u: number) => {
    const peak = wm(0, 40).y;
    const cy = (4 * peak - aFinal.y - pFinal.y) / 2;
    const cx = (aFinal.x + pFinal.x) / 2;
    return { x: bez(aFinal.x, cx, pFinal.x, u), y: bez(aFinal.y, cy, pFinal.y, u) };
  };
  const uDe = (f: number) => ease(f, T.sale, T.llega);
  // Cuadro en el que la chispa pasa por cada x (para escribir las letras).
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
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = TINTA;
    ctx.fillRect(0, 0, W, H);
    const circ = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    // Pulso: una onda recorre la trama del fondo desde la chispa (nada de motas: o el punto se ve, o no está).
    const R = (f - T.pulso) * 30;
    if (R > 0 && R < Math.hypot(W, H) + 200) {
      const band = 180;
      for (let j = 0, y = L.gb / 2; y < H; j++, y += L.gb * 0.866) {
        for (let x = (j % 2) * (L.gb / 2) + L.gb / 2; x < W; x += L.gb) {
          const d = Math.hypot(x - L.cx, y - L.cy);
          const k = R - d;
          if (k < 0 || k > band) continue;
          const v = 1 - k / band;
          const amp = Math.max(0, 1 - d / 1500);
          const r = L.gb * 0.3 * v * amp;
          if (r < 1.3) continue;
          ctx.fillStyle = v > 0.82 ? `rgba(116,237,192,${0.55 * amp})` : `rgba(245,245,243,${0.2 * amp})`;
          circ(x, y, r);
        }
      }
    }

    // El terreno: trama que sube por abajo y respira despacio.
    const sube = ease(f, T.terreno, T.terreno + 50);
    if (sube > 0) {
      const top = H - L.terrenoAlto;
      const gt = L.gb;
      for (let j = 0, y = H - gt / 2; y > top; j++, y -= gt * 0.866) {
        for (let x = (j % 2) * (gt / 2) + gt / 2; x < W; x += gt) {
          const h =
            0.5 +
            0.22 * Math.sin(x * 0.0042 + f * 0.018) +
            0.14 * Math.sin(x * 0.011 - f * 0.026 + 1.3) +
            0.08 * Math.sin(x * 0.023 + f * 0.04);
          const linea = H - L.terrenoAlto * h * sube;
          const k = Math.min(1, (y - linea) / 70);
          if (k <= 0) continue;
          const r = gt * 0.34 * k;
          if (r < 1.3) continue;
          const borde = k < 0.35;
          ctx.fillStyle = borde ? "rgba(245,245,243,0.34)" : `rgba(245,245,243,${0.1 + 0.08 * (1 - (H - y) / L.terrenoAlto)})`;
          circ(x, y, r);
        }
      }
    }

    // Transformación del isotipo: grande al centro → la «a» del logotipo.
    const m = ease(f, T.mueve, T.sale);
    const s = interpolate(m, [0, 1], [L.isoS, L.ws]);
    const ax = interpolate(m, [0, 1], [L.cx, aFinal.x]);
    const ay = interpolate(m, [0, 1], [L.cy, aFinal.y]);
    const tx = ax - CHISPA.x * s;
    const ty = ay - CHISPA.y * s;

    ctx.fillStyle = PAPEL;
    if (f < T.macizo) {
      // Los puntos viajan desde la chispa a su lugar y forman el isotipo en trama.
      const grow = ease(f, T.cierra, T.macizo);
      const rFin = interpolate(grow, [0, 1], [L.g * 0.36, L.g * 0.62]);
      if (grow > 0) {
        ctx.save();
        ctx.setTransform(s, 0, 0, s, tx, ty);
        ctx.clip(datos.isoPath, "evenodd");
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      for (const p of datos.iso) {
        const q = interpolate(f, [p.t0, p.t0 + 26], [0, 1], { ...c01, easing: CURVA });
        if (q <= 0) continue;
        const sx = L.cx + p.jx;
        const sy = L.cy + p.jy;
        const mx = (sx + p.x) / 2 - (p.y - sy) * p.giro;
        const my = (sy + p.y) / 2 + (p.x - sx) * p.giro;
        const x = bez(sx, mx, p.x, q);
        const y = bez(sy, my, p.y, q);
        const r = q < 1 ? L.g * 0.36 * (0.55 + 0.45 * q) : rFin;
        circ(x, y, r);
      }
      if (grow > 0) {
        const rb = interpolate(grow, [0, 1], [0, L.g * 0.62]);
        for (const p of datos.borde) circ(p.x, p.y, rb);
        ctx.restore();
      }
    } else {
      ctx.setTransform(s, 0, 0, s, tx, ty);
      ctx.fill(datos.isoPath, "evenodd");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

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
    let sxp = ax;
    let syp = ay;
    if (f >= T.sale) {
      const u = uDe(f);
      const p = camino(u);
      sxp = p.x;
      syp = p.y;
      // Estela: una línea es una fila de puntos.
      if (u > 0 && u < 1) {
        for (let k = 1; k <= 16; k++) {
          const uk = uDe(f - k * 0.7);
          if (uk <= 0) break;
          const pk = camino(uk);
          const rk = CHISPA.r * L.ws * 0.5 * (1 - k / 17);
          if (rk < 1.3) continue;
          ctx.globalAlpha = 0.9 - k / 20;
          circ(pk.x, pk.y, rk);
        }
        ctx.globalAlpha = 1;
      }
    }
    circ(sxp, syp, CHISPA.r * s * enc * late);

    // Al llegar: un anillo de puntos se abre desde el punto final.
    const an = interpolate(f, [T.llega, T.llega + 26], [0, 1], { ...c01, easing: CURVA });
    if (an > 0 && an < 1) {
      const rr = CHISPA.r * L.ws + an * 90 * L.ws;
      const n = 28;
      ctx.globalAlpha = 1 - an;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        circ(pFinal.x + Math.cos(a) * rr, pFinal.y + Math.sin(a) * rr, 3.2 * L.ws * (1 - an * 0.5));
      }
      ctx.globalAlpha = 1;
    }
  }, [frame, W, H, L, datos, cruce, aFinal.x, aFinal.y, pFinal.x, pFinal.y]);

  const palabras = L.vertical ? [["Donde", "tu", "idea"], ["encuentra", "forma"]] : [["Donde", "tu", "idea", "encuentra", "forma"]];
  let n = 0;
  const sitio = ease(frame, T.sitio, T.sitio + 20);

  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0 }} />
      <div
        style={{
          position: "absolute",
          top: L.fraseTop,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Inter Display",
          fontWeight: 600,
          fontSize: L.frase,
          lineHeight: 1.08,
          letterSpacing: "-0.03em",
          color: PAPEL,
        }}
      >
        {palabras.map((linea, li) => (
          <div key={li}>
            {linea.map((p, pi) => {
              const i = n++;
              const ultima = li === palabras.length - 1 && pi === linea.length - 1;
              const t = ease(frame, T.frase + i * 3, T.frase + i * 3 + 20);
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
      <div
        style={{
          position: "absolute",
          top: L.sitioTop,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: L.sitio * 0.55,
          fontFamily: "Roboto Mono",
          fontSize: L.sitio,
          letterSpacing: "0.08em",
          color: "#BDBDBA",
          opacity: sitio,
          translate: `0 ${(1 - sitio) * 12}px`,
        }}
      >
        <span style={{ width: L.sitio * 0.34, height: L.sitio * 0.34, borderRadius: "50%", background: MENTA, display: "inline-block" }} />
        AMUREK.COM
      </div>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <>
      <Composition id="CierreHorizontal" component={Cierre} durationInFrames={210} fps={30} width={1920} height={1080} />
      <Composition id="CierreVertical" component={Cierre} durationInFrames={210} fps={30} width={1080} height={1920} />
    </>
  );
};
