/* =========================================================
   AMUREK · entrada · «la constelación» (ronda 14, WebGL; ronda 16: limpia y con otra historia)
   Miles de puntos de luz (papel y menta) que cambian de forma: cada punto tiene un lugar en cada forma y viaja de una
   a otra con un pequeño remolino, uno detrás de otro (en las palabras, de izquierda a derecha, como se lee): la forma
   cambia con movimiento, nunca con un fundido.
   Formas: 0 la chispa (un núcleo menta), 1 el isotipo exacto (relleno y contorno muestreados del trazado del
   logotipo, la chispa es su punto) y dos «ranuras» para palabras: los puntos escriben una palabra grande y su punto
   final es la chispa, en menta, como en todos los títulos de la web. Las ranuras se turnan: mientras se ve una, la
   otra recibe la palabra siguiente.
   Quietos, los puntos se ordenan en la trama común de la web (la misma rejilla de la portada y de todos los fondos);
   al moverse (nacer, cambiar de forma, el cursor, la salida) se sueltan como polvo de luz y al llegar vuelven a ella.
   Ronda 16: el usuario notó que los puntos muy pequeños sobre el negro se veían como suciedad y hacían ver la imagen
   difuminada. Por eso ya no hay polvo de fondo (todos los puntos pertenecen a la forma), la trama no dibuja motas: un
   punto existe con un tamaño mínimo claro o no existe, y se lee la luz de cada punto con un leve promedio con sus
   vecinos para que los tamaños no tiemblen. Los puntos sueltos son redondos y nítidos, no manchas suaves.
   Tres pasadas: la luz de los puntos quietos en una textura pequeña (un texel por punto de la rejilla), la trama que
   la lee, y encima los puntos sueltos.
   ========================================================= */
import { ISO, PUNTO } from './base.js';
import { programa, textura, VS_PLANO, TRAMA, paso } from './gl.js?v=3';

const VS = `
attribute vec3 a0, a1, a2, a3;
attribute vec4 aR, aM;
uniform vec2 uRes, uC, uRot;
uniform vec3 uMouse;
uniform vec4 uTxt;
uniform float uDe, uHa, uL, uT, uEsc, uDpr, uWarp, uA, uNace, uChispa, uFbo;
varying vec4 vC;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
float eio(float k){ return k < .5 ? 4. * k * k * k : 1. - pow(-2. * k + 2., 3.) / 2.; }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
float en(float k, float i){ return 1. - step(.5, abs(k - i)); }
vec3 forma(float i){ return a0 * en(i, 0.) + a1 * en(i, 1.) + a2 * en(i, 2.) + a3 * en(i, 3.); }
float menta(float i){ return aM.x * en(i, 0.) + aM.y * en(i, 1.) + aM.z * en(i, 2.) + aM.w * en(i, 3.); }
void main(){
  vec3 A = forma(uDe), B = forma(uHa);
  /* el turno de cada punto: al azar; hacia una palabra, de izquierda a derecha */
  float s = aR.x, lee = step(1.5, uHa) * clamp(B.x * uEsc / uRes.x + .5, 0., 1.);
  float o = mix(s, lee * .8 + s * .2, step(1.5, uHa));
  float D = .45, l = eio(clamp((uL - D * o) / (1. - D), 0., 1.));
  vec3 p = mix(A, B, l);
  /* el remolino del viaje */
  float g = sin(3.14159 * l);
  p = rotY(p, g * (.5 + s * .45));
  p += g * .09 * vec3(sin(s * 41. + uT * .7), cos(s * 57. + uT * .6), sin(s * 73. - uT * .5));
  /* respiración: viva en la chispa, casi nada en la marca y las palabras */
  float J = mix(.0012, .011, uChispa);
  p += J * vec3(sin(uT * .9 + s * 31.), sin(uT * .77 + s * 17.), sin(uT * .63 + s * 23.));
  /* al nacer llegan desde lejos */
  float n = eio(clamp(uNace * 1.5 - s * .5, 0., 1.));
  vec3 lejos = vec3((aR.z * 2. - 1.) * 3.4, (aR.w * 2. - 1.) * 2.1, -(.4 + fract(s * 13.7) * 5.));
  p = mix(lejos, p, n);
  /* la cámara */
  p = rotX(rotY(p, uRot.x), uRot.y);
  p.z += uWarp * (1.6 + s * 3.4);
  float F = 3.2, q = F - p.z, per = F / max(q, .05);
  vec2 sc = uC + p.xy * uEsc * per;
  /* el cursor aparta los puntos (y los suelta de la trama) */
  vec2 dm = sc - uMouse.xy; float dd = length(dm);
  float suelto = uMouse.z * exp(-dd * dd / 7000.);
  sc += dm / max(dd, 1.) * uMouse.z * 30. * exp(-dd * dd / 9800.);
  gl_Position = vec4(sc.x / uRes.x * 2. - 1., 1. - sc.y / uRes.y * 2., 0., 1.);
  /* nítidos: nunca más pequeños que un punto claro */
  gl_PointSize = max(1.9, (1.3 + aR.y * 1.3) * clamp(per, .25, 5.)) * uDpr;
  /* suelto o en la trama: suelto mientras viaja, al nacer, al salir y bajo el cursor */
  float lib = max(max(smoothstep(.02, .3, g), 1. - smoothstep(.7, 1., n)), max(smoothstep(0., .2, uWarp), suelto));
  float m = mix(menta(uDe), menta(uHa), l);
  float a = (.42 + .42 * aR.y) * uA * clamp(n * 1.4 - s * .3, 0., 1.);
  a *= clamp(pow(per, 1.2), .35, 1.5) * (1. - smoothstep(.2, .9, uWarp) * .9) * step(.15, q);
  /* un claro para leer: los puntos casi desaparecen detrás del texto */
  vec2 bx = max(max(uTxt.xy - sc, sc - uTxt.zw), 0.);
  a *= mix(.06, 1., smoothstep(0., 46., length(bx)));
  if (uFbo > .5) { gl_PointSize = 2.; float w = a * (1. - lib) * .2; vC = vec4(w, w * m, 0., 1.); }
  else vC = vec4(mix(G, M * .92, m), a * lib);
}`;

const FS = `
precision mediump float;
uniform highp float uFbo;
varying vec4 vC;
void main(){
  /* en la textura: la luz del punto se reparte entre los cuatro texels más cercanos */
  if (uFbo > .5) { vec2 o = abs(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC.rg * (1. - o.x) * (1. - o.y), 0., 0.); return; }
  /* suelto: un punto redondo de borde nítido, no una mancha */
  float r = length(gl_PointCoord - .5);
  float a = (1. - smoothstep(.38, .5, r)) * vC.a;
  gl_FragColor = vec4(vC.rgb * a, a);
}`;

/* la trama: lee la luz juntada en cada punto de la rejilla (con un leve promedio con sus vecinos, para que los tamaños
   no tiemblen) y dibuja un punto que crece donde hay más. Sin motas: el punto más pequeño ya es un punto claro. */
const FS_T = `
precision highp float;
uniform vec2 uRes, uO, uTx; uniform float uDpr, uG, uA;
uniform sampler2D uTex;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
` + TRAMA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p - uO, uG) + uO;
  vec2 t = vec2(c.x / uRes.x, 1. - c.y / uRes.y), e = 1. / uTx;
  vec4 v = texture2D(uTex, t) * .6 + (texture2D(uTex, t + vec2(e.x, 0.)) + texture2D(uTex, t - vec2(e.x, 0.))
         + texture2D(uTex, t + vec2(0., e.y)) + texture2D(uTex, t - vec2(0., e.y))) * .1;
  float lum = v.r, men = v.g / max(v.r, 1e-4);
  float k = pow(clamp(lum * 1.2, 0., 1.), .5);
  float r = uG * .46 * max(.4, k);
  float a = punto(p, c, r) * smoothstep(.035, .075, lum) * uA;
  vec3 col = mix(G * .93, M * .9, clamp(men, 0., 1.));
  gl_FragColor = vec4(col * a, a);
}`;

/* azar con semilla, para que la constelación sea siempre la misma */
function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* el isotipo, en unidades del mundo: 1 = su alto; el centro del círculo (la chispa) en el origen */
const IC = { x: 130.575, y: 144.97 }, IK = 1 / 112.17;
const A0 = Math.atan2(198.53 - 144.97, 147.24 - 130.575), A1 = Math.atan2(169.88 - 144.97, 147.24 - 130.575);
function contorno() {
  const t = [], arco = (r, a, b) => ({ L: Math.abs(b - a) * r, f: (u) => [IC.x + Math.cos(a + (b - a) * u) * r, IC.y + Math.sin(a + (b - a) * u) * r] });
  const recta = (x0, y0, x1, y1) => ({ L: Math.hypot(x1 - x0, y1 - y0), f: (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] });
  t.push(arco(56.085, A0, Math.PI * 2), recta(186.66, 144.97, 186.66, 201.06), recta(186.66, 201.06, 160.54, 201.06),
    recta(160.54, 201.06, 160.54, 144.97), arco(29.965, 0, A1 - Math.PI * 2), recta(147.24, 169.88, 147.24, 198.53));
  const total = t.reduce((s, x) => s + x.L, 0);
  return (u) => { let d = u * total; for (const x of t) { if (d <= x.L) return x.f(d / x.L); d -= x.L; } return t[t.length - 1].f(1); };
}

/* la chispa y el isotipo; las ranuras de palabras empiezan como el isotipo */
function construir(N) {
  const R = azar(1407), gau = () => { let s = 0; for (let i = 0; i < 4; i++) s += R(); return (s - 2) / 1.15; };
  const esfera = (r) => { const z = R() * 2 - 1, a = R() * 6.2832, k = Math.sqrt(1 - z * z), d = r * Math.cbrt(R()); return [Math.cos(a) * k * d, Math.sin(a) * k * d, z * d]; };
  const ctx = document.createElement('canvas').getContext('2d'), forma = new Path2D(ISO), borde = contorno();
  const dentro = () => { for (;;) { const x = 74.49 + R() * 112.17, y = 88.885 + R() * 112.17; if (ctx.isPointInPath(forma, x, y)) return [x, y]; } };
  const mundo = ([x, y], z = 0) => [(x - IC.x) * IK, (y - IC.y) * IK, z];
  const P = [0, 1, 2, 3].map(() => new Float32Array(N * 3)), AR = new Float32Array(N * 4), AM = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const q = i / N;
    /* 0 · la chispa: un núcleo lleno y un borde que se apaga (en la trama, puntos que se achican hacia afuera) */
    const s0 = q < .72 ? esfera(.085) : esfera(.085 + Math.abs(gau()) * .07);
    /* 1 · la marca: el punto, el contorno y el relleno exactos */
    let s1, m1 = 0;
    if (q < .1) { const a = R() * 6.2832, r = PUNTO.r * Math.sqrt(R()); s1 = mundo([PUNTO.x + Math.cos(a) * r, PUNTO.y + Math.sin(a) * r]); m1 = 1; }
    else if (q < .36) s1 = mundo(borde(R()));
    else s1 = mundo(dentro());
    P[0].set(s0, i * 3); P[1].set(s1, i * 3); P[2].set(s1, i * 3); P[3].set(s1, i * 3);
    AR.set([R(), R(), R(), R()], i * 4);
    AM.set([R() < .94 ? 1 : 0, m1, m1, m1], i * 4);
  }
  return { P, AR, AM };
}

/* una palabra grande: los puntos se reparten dentro de las letras, y un poco más en su punto final (la chispa). Se mide
   en píxeles de la pantalla y se pasa al mundo; el conjunto queda centrado en el origen. */
function palabra(texto, N, { W, esc, fuente, movil }) {
  texto = texto.replace(/\.+$/, '');
  const R = azar(7 + [...texto].reduce((s, c) => s * 31 + c.charCodeAt(0), 0)), c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const fija = (px) => { c.font = `600 ${px}px ${fuente}`; try { c.letterSpacing = (-.045 * px).toFixed(2) + 'px'; } catch {} };
  fija(100); const w100 = Math.max(1, c.measureText(texto).width);
  const px = Math.max(24, Math.min((W * (movil ? .8 : .66)) / (w100 + 22) * 100, esc * (movil ? .62 : .82)));
  fija(px);
  const m = c.measureText(texto), w = m.width, pad = Math.ceil(px * .3), base = Math.ceil(px * 1.05);
  const r = px * .078, gx = pad + w + px * .03 + r, gy = base - r;
  c.canvas.width = Math.ceil(gx + r + pad); c.canvas.height = Math.ceil(px * 1.4); fija(px);
  c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.fillText(texto, pad, base);
  const d = c.getImageData(0, 0, c.canvas.width, c.canvas.height).data, cw = c.canvas.width, tinta = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i] > 120) { tinta.push(k); const x = k % cw, y = (k / cw) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x1 = Math.max(x1, gx + r); y1 = Math.max(y1, gy + r);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, P = new Float32Array(N * 3), Mn = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let x, y;
    if (R() < .07 || !tinta.length) { const a = R() * 6.2832, t = r * Math.sqrt(R()); x = gx + Math.cos(a) * t; y = gy + Math.sin(a) * t; Mn[i] = 1; }
    else { const k = tinta[(R() * tinta.length) | 0]; x = (k % cw) + R(); y = ((k / cw) | 0) + R(); }
    P[i * 3] = (x - cx) / esc; P[i * 3 + 1] = (y - cy) / esc; P[i * 3 + 2] = 0;
  }
  return { P, Mn, chispa: [(gx - cx) / esc, (gy - cy) / esc] };
}

export function constelacion(cv, { rejilla = null, fuente = () => 'Inter, sans-serif' } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error('sin WebGL');
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  ['a0', 'a1', 'a2', 'a3', 'aR', 'aM'].forEach((n, i) => gl.bindAttribLocation(pr, i + 1, n));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const cache = {}, U = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(pr, n)));
  /* la trama: un triángulo que cubre el lienzo (atributo 0) y la textura pequeña donde se junta la luz */
  const T = programa(gl, VS_PLANO, FS_T), tx = textura(gl), quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const u = { warp: 0, a: 1, nace: 0 };
  const st = { W: 0, H: 0, dpr: 1, N: 0, txt: [0, 0, 0, 0], rx: 0, ry: 0, mx: -9999, my: -9999, mz: 0, omz: 0, t: 0, g: 6, ox: 0, oy: 0 };
  /* el viaje: de una forma a otra; «cola» guarda el siguiente pedido mientras tanto */
  const v = { de: 0, ha: 0, L: 1, dur: 1, cola: null };
  const ranura = { 2: null, 3: null }, chispaDe = { 2: [0, 0], 3: [0, 0] };
  let datos = null;
  const bufs = {};
  const atributo = (nombre, d, n) => {
    const loc = gl.getAttribLocation(pr, nombre); if (loc < 0) return;
    const b = bufs[nombre] || (bufs[nombre] = gl.createBuffer());
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
  };
  const movil = () => st.W < 700;
  const escala = () => Math.min(st.W * .5, st.H * .34);
  /* la altura de cada forma: las palabras un poco más arriba, para dejar sitio a la pregunta */
  const alto = (i) => st.H * (i >= 2 ? (movil() ? .27 : .33) : (movil() ? .36 : .4));
  const sembrar = (k) => {
    if (!datos || !ranura[k]) return;
    const w = palabra(ranura[k], st.N, { W: st.W, esc: escala(), fuente: fuente(), movil: movil() });
    datos.P[k].set(w.P); for (let i = 0; i < st.N; i++) datos.AM[i * 4 + k] = w.Mn[i];
    chispaDe[k] = w.chispa;
    atributo('a' + k, datos.P[k], 3); atributo('aM', datos.AM, 4);
  };
  const medir = () => {
    st.dpr = Math.min(devicePixelRatio || 1, 2); st.W = cv.clientWidth; st.H = cv.clientHeight;
    cv.width = Math.max(1, Math.round(st.W * st.dpr)); cv.height = Math.max(1, Math.round(st.H * st.dpr));
    gl.viewport(0, 0, cv.width, cv.height);
    st.g = paso(st.W); tx.medir(st.W / st.g, st.H / st.g);
    const o = rejilla ? rejilla() : null; st.ox = o ? o.x : 0; st.oy = o ? o.y : 0;
    const N = movil() ? 12000 : 26000;
    if (N !== st.N) {
      st.N = N; datos = construir(N);
      datos.P.forEach((p, k) => atributo('a' + k, p, 3)); atributo('aR', datos.AR, 4); atributo('aM', datos.AM, 4);
    }
    sembrar(2); sembrar(3);
  };
  const ro = new ResizeObserver(medir); ro.observe(cv); medir();
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); st.mx = e.clientX - r.left; st.my = e.clientY - r.top; st.omz = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { st.omz = 0; });

  const DUR = (de, ha) => (ha === 1 ? (de === 0 ? 2.1 : 1.7) : ha === 0 ? 1.6 : de >= 2 ? 1.6 : 1.9);
  const arrancar = () => {
    const d = v.cola; v.cola = null; if (d == null) return;
    let ha;
    if (typeof d === 'number') ha = d;
    else {
      if (v.ha >= 2 && ranura[v.ha] === d) return;
      ha = v.ha === 2 ? 3 : 2; ranura[ha] = d; sembrar(ha);
    }
    if (ha === v.ha) return;
    v.de = v.ha; v.ha = ha; v.L = 0; v.dur = DUR(v.de, ha);
  };
  const ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  gl.enable(gl.BLEND);
  let vivo = true, antes = performance.now();
  const cuadro = (ahora) => {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; if (document.hidden) return;
    st.t += dt;
    if (v.L < 1) { v.L = Math.min(1, v.L + dt / v.dur); if (v.L >= 1) { v.de = v.ha; arrancar(); } }
    const Le = ease(v.L), cuanto = (i) => (v.de === i ? 1 - Le : 0) + (v.ha === i ? Le : 0);
    const chispa = cuanto(0), marca = cuanto(1), cy = alto(v.de) + (alto(v.ha) - alto(v.de)) * Le;
    /* la cámara: un vaivén lento y el cursor, solo en la chispa; la marca y las palabras quedan rectas */
    const ox = st.mz > .01 ? (st.mx / st.W - .5) : 0, oy = st.mz > .01 ? (st.my / st.H - .5) : 0;
    const rx = (Math.sin(st.t * .11) * .16 + ox * .38 * st.mz) * chispa, ry = (Math.sin(st.t * .083) * .06 + oy * .22 * st.mz) * chispa;
    const k = Math.min(1, dt * 2.4); st.rx += (rx - st.rx) * k; st.ry += (ry - st.ry) * k; st.mz += (st.omz - st.mz) * Math.min(1, dt * 2);
    gl.useProgram(pr); gl.disableVertexAttribArray(0);
    gl.uniform2f(U('uRes'), st.W, st.H); gl.uniform2f(U('uC'), st.W * .5, cy); gl.uniform2f(U('uRot'), st.rx, st.ry);
    gl.uniform3f(U('uMouse'), st.mx, st.my, st.mz * (1 - marca)); gl.uniform4f(U('uTxt'), ...st.txt);
    gl.uniform1f(U('uDe'), v.de); gl.uniform1f(U('uHa'), v.ha); gl.uniform1f(U('uL'), v.L); gl.uniform1f(U('uChispa'), chispa);
    gl.uniform1f(U('uT'), st.t); gl.uniform1f(U('uEsc'), escala()); gl.uniform1f(U('uDpr'), st.dpr);
    gl.uniform1f(U('uWarp'), u.warp); gl.uniform1f(U('uA'), u.a); gl.uniform1f(U('uNace'), u.nace);
    /* 1 · la luz de los puntos quietos, en la textura pequeña */
    gl.bindFramebuffer(gl.FRAMEBUFFER, tx.fb); gl.viewport(0, 0, tx.w, tx.h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U('uFbo'), 1);
    gl.drawArrays(gl.POINTS, 0, st.N);
    /* 2 · la trama */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(T.pr); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.tex); gl.uniform1i(T.U('uTex'), 0);
    gl.uniform2f(T.U('uRes'), st.W, st.H); gl.uniform2f(T.U('uO'), st.ox, st.oy); gl.uniform2f(T.U('uTx'), tx.w, tx.h);
    gl.uniform1f(T.U('uDpr'), st.dpr); gl.uniform1f(T.U('uG'), st.g); gl.uniform1f(T.U('uA'), u.a);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* 3 · los puntos sueltos, encima */
    gl.useProgram(pr); gl.disableVertexAttribArray(0); gl.uniform1f(U('uFbo'), 0);
    gl.drawArrays(gl.POINTS, 0, st.N);
  };
  requestAnimationFrame(cuadro);
  return {
    u,
    /* ir a una forma: 0 la chispa, 1 el isotipo, o un texto (una palabra que escriben los puntos) */
    ir(d) { v.cola = d; if (v.L >= 1) arrancar(); },
    /* ¿qué se ve (o hacia dónde va)? */
    destino() { return v.cola != null ? v.cola : v.ha >= 2 ? ranura[v.ha] : v.ha; },
    viajando() { return v.L < 1 || v.cola != null; },
    /* dónde está la chispa de la forma que se ve, en px del lienzo (de ahí nace el humo de la portada) */
    chispa() {
      const e = escala(), cy = alto(v.ha), c = v.ha >= 2 ? chispaDe[v.ha] : [0, 0];
      return { x: st.W * .5 + c[0] * e, y: cy + c[1] * e };
    },
    /* la caja del texto visible (px del lienzo), para abrir un claro detrás */
    texto(r) { st.txt = r ? [r.left - 10, r.top - 10, r.right + 10, r.bottom + 10] : [0, 0, 0, 0]; },
    parar() { vivo = false; ro.disconnect(); },
  };
}
