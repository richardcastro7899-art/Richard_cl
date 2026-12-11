/* =========================================================
   AMUREK · página Servicios · «los glifos» (ronda 18, Canvas 2D)
   Cada servicio tiene su glifo, dibujado con la trama común de puntos (la misma rejilla de 6 px, 5 en el teléfono):
   la chispa (una sola idea), un sello (branding), una pantalla con «play» (audiovisual), la cuadrícula de un perfil
   (redes), barras que crecen (marketing) y una ventana con el cursor (web). Al bajar, el glifo del servicio que se lee
   se arma con los puntos del anterior: cada punto viaja a su nuevo lugar (nunca un fundido), suelto como polvo
   mientras viaja y ordenado en la trama al llegar. El cambio nace desde la chispa con el pulso común.
   Distinto de lo que hay en el home: aquí la trama dibuja iconos, no paisajes ni humo.
   ========================================================= */
import { quieto, tacto } from '../mezcla/base.js';
import { paso } from '../mezcla/gl.js?v=3';

const N = 260; /* tamaño del lienzo donde se dibuja cada glifo antes de pasarlo a la trama */
const MENTA = '#74EDC0', PAPEL = 'rgba(245,245,243,.86)';

/* cada glifo en coordenadas de -1 a 1: b = la parte en papel, a = el acento en menta */
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const GLIFOS = [
  /* la chispa: una sola idea */
  { b() {}, a(c) { c.beginPath(); c.arc(0, 0, .34, 0, 6.2832); c.fill(); } },
  /* branding: un sello con el punto de la marca */
  { b(c) { c.lineWidth = .17; c.beginPath(); c.arc(0, 0, .74, 0, 6.2832); c.stroke(); },
    a(c) { c.beginPath(); c.arc(0, 0, .27, 0, 6.2832); c.fill(); } },
  /* producción audiovisual: una pantalla con «play» */
  { b(c) { c.lineWidth = .15; rr(c, -.9, -.6, 1.8, 1.2, .16); c.stroke(); },
    a(c) { c.beginPath(); c.moveTo(-.2, -.32); c.lineTo(-.2, .32); c.lineTo(.34, 0); c.closePath(); c.fill(); } },
  /* redes y contenido: la cuadrícula de un perfil, con la publicación nueva en menta */
  { b(c) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 2 || j !== 0) { rr(c, -.86 + i * .6, -.86 + j * .6, .48, .48, .07); c.fill(); } },
    a(c) { rr(c, .34, -.86, .48, .48, .07); c.fill(); } },
  /* marketing digital: barras que crecen; la última, en menta */
  { b(c) { [[-.82, .5], [-.36, .82], [.1, 1.16]].forEach(([x, h]) => { rr(c, x, .8 - h, .34, h, .05); c.fill(); }); },
    a(c) { rr(c, .56, -.8, .34, 1.6, .05); c.fill(); } },
  /* web y software: una ventana con su barra, dos líneas de texto y el cursor en menta */
  { b(c) {
      c.lineWidth = .13; rr(c, -.92, -.7, 1.84, 1.4, .14); c.stroke();
      c.fillRect(-.92, -.7, 1.84, .3);
      rr(c, -.66, -.12, .9, .13, .06); c.fill(); rr(c, -.66, .16, .58, .13, .06); c.fill();
    },
    a(c) { c.beginPath(); [[.2, -.02], [.2, .56], [.34, .43], [.45, .66], [.54, .62], [.43, .39], [.62, .39]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); } },
];

/* pasa un glifo a la trama: los puntos de la rejilla hexagonal que caen dentro, con su tamaño (más chicos en el
   borde, como una trama de imprenta) y su color */
function aTrama(gl, S, g) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true });
  const dibujar = (fn, color) => {
    c.save(); c.translate(N / 2, N / 2); c.scale(N / 2.2, N / 2.2);
    c.fillStyle = c.strokeStyle = color; c.filter = 'none'; fn(c); c.restore();
  };
  c.clearRect(0, 0, N, N);
  c.globalCompositeOperation = 'lighter';
  dibujar(gl.b, '#ff0000'); dibujar(gl.a, '#00ff00');
  const px = c.getImageData(0, 0, N, N).data;
  const leer = (x, y) => {
    const i = (Math.max(0, Math.min(N - 1, Math.round(x))) + Math.max(0, Math.min(N - 1, Math.round(y))) * N) * 4;
    return [px[i] / 255, px[i + 1] / 255];
  };
  const out = [], h = g * .8660254, k = N / S;
  for (let j = 0, y = g * .5; y < S; j++, y += h) {
    for (let x = (j % 2 ? g : g * .5); x < S; x += g) {
      /* el valor en el centro y un poco alrededor: así el borde queda en puntos más chicos */
      let b = 0, a = 0;
      for (const [dx, dy] of [[0, 0], [.32, 0], [-.32, 0], [0, .32], [0, -.32]]) { const v = leer((x + dx * g) * k, (y + dy * g) * k); b += v[0]; a += v[1]; }
      b /= 5; a /= 5;
      const v = Math.max(a, b);
      if (v < .18) continue;
      out.push({ x, y, r: g * (.18 + .24 * Math.sqrt(v)), m: a >= b ? 1 : 0 });
    }
  }
  return out;
}

export function glifos(cv, { alCambiar = null } = {}) {
  const ctx = cv.getContext('2d');
  const st = { S: 0, dpr: 1, g: 6, k: -1, puntos: [], desde: null, t0: 0, dur: 1.15, sets: [], ver: true, px: -1e4, py: -1e4, pz: 0, tz: 0 };

  const medir = () => {
    const S = Math.round(Math.min(cv.clientWidth, cv.clientHeight)); if (!S) return;
    st.dpr = Math.min(devicePixelRatio || 1, 2); st.g = paso(innerWidth);
    cv.width = Math.round(cv.clientWidth * st.dpr); cv.height = Math.round(cv.clientHeight * st.dpr);
    if (S !== st.S) { st.S = S; st.sets = GLIFOS.map((gl) => aTrama(gl, S, st.g)); if (st.k >= 0) { st.puntos = st.sets[st.k].map((p) => ({ ...p })); st.desde = null; } }
    pintar(performance.now());
  };

  /* el cambio: cada punto del glifo anterior viaja a un punto del nuevo. Se ordenan los dos por ángulo alrededor del
     centro (así casi no se cruzan) y el más corto se repite para tener la misma cantidad */
  const ir = (k) => {
    if (k === st.k || !st.sets.length) { st.k = k; return; }
    const A = st.puntos.length ? st.puntos.map((p) => ({ ...p })) : [{ x: st.S / 2, y: st.S / 2, r: 0, m: 1 }];
    const B = st.sets[k];
    const c = st.S / 2, ang = (p) => Math.atan2(p.y - c, p.x - c) + Math.hypot(p.x - c, p.y - c) * 1e-4;
    const a = [...A].sort((p, q) => ang(p) - ang(q)), b = [...B].sort((p, q) => ang(p) - ang(q));
    const n = Math.max(a.length, b.length);
    st.desde = [];
    for (let i = 0; i < n; i++) {
      const p = a[Math.floor(i * a.length / n)], q = b[Math.floor(i * b.length / n)];
      /* cada punto sale un poco después según su distancia al centro: el cambio nace desde la chispa */
      const d = Math.hypot(q.x - c, q.y - c) / c;
      st.desde.push({ x0: p.x, y0: p.y, r0: p.r, m0: p.m, x1: q.x, y1: q.y, r1: q.r, m1: q.m, re: d * .32 + Math.random() * .08, s: Math.random() * 2 - 1 });
    }
    st.k = k; st.t0 = performance.now();
    st.puntos = B.map((p) => ({ ...p }));
    if (quieto) st.desde = null;
    alCambiar && alCambiar(k);
    pintar(performance.now());
  };

  function pintar(ahora) {
    const W = cv.width / st.dpr, H = cv.height / st.dpr;
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const ox = (W - st.S) / 2, oy = (H - st.S) / 2, c = st.S / 2;
    const t = (ahora - st.t0) / 1000;
    const base = new Path2D(), menta = new Path2D();
    const empujar = (x, y) => {
      if (st.pz < .01) return [x, y];
      const dx = x + ox - st.px, dy = y + oy - st.py, d2 = dx * dx + dy * dy, f = st.pz * 9 * Math.exp(-d2 / 2600), d = Math.sqrt(d2) || 1;
      return [x + dx / d * f, y + dy / d * f];
    };
    const punto = (x, y, r, m) => { [x, y] = empujar(x, y); const p = m > .5 ? menta : base; p.moveTo(ox + x + r, oy + y); p.arc(ox + x, oy + y, r, 0, 6.2832); };
    if (st.desde) {
      let fin = true;
      for (const q of st.desde) {
        const u = Math.max(0, Math.min(1, (t - q.re) / st.dur)); if (u < 1) fin = false;
        const e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        /* mientras viaja, el punto se suelta: una curva hacia un lado y un poco más chico */
        const sx = q.x1 - q.x0, sy = q.y1 - q.y0, cur = Math.sin(Math.PI * e) * q.s * .22;
        const x = q.x0 + sx * e - sy * cur, y = q.y0 + sy * e + sx * cur;
        const r = Math.max(1.1, (q.r0 + (q.r1 - q.r0) * e) * (1 - .3 * Math.sin(Math.PI * e)));
        /* el pulso: al pasar el frente, los puntos crecen un poco */
        const fr = Math.hypot(x - c, y - c) - t * 360, pu = Math.exp(-fr * fr / 3600) * Math.exp(-t * .5);
        punto(x, y, r * (1 + .35 * pu), e < .5 ? q.m0 : q.m1);
      }
      if (fin) st.desde = null;
    } else {
      for (const p of st.puntos) punto(p.x, p.y, p.r, p.m);
    }
    ctx.fillStyle = PAPEL; ctx.fill(base);
    ctx.fillStyle = MENTA; ctx.fill(menta);
  }

  const ro = new ResizeObserver(medir); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { st.ver = e.isIntersecting; }, { rootMargin: '100px 0px' }); io.observe(cv);
  if (!quieto && !tacto) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); st.px = e.clientX - r.left; st.py = e.clientY - r.top;
      st.tz = st.px >= 0 && st.py >= 0 && st.px <= r.width && st.py <= r.height ? 1 : 0;
    }, { passive: true });
  }
  medir();
  if (!quieto) {
    const cuadro = (ahora) => {
      requestAnimationFrame(cuadro);
      if (!st.ver || document.hidden) return;
      const z = st.pz; st.pz += (st.tz - st.pz) * .08;
      if (st.desde || Math.abs(st.pz - z) > .001 || st.pz > .01) pintar(ahora);
    };
    requestAnimationFrame(cuadro);
  }
  return { ir, get k() { return st.k; } };
}
