/* =========================================================
   AMUREK · entrada · «la constelación» (ronda 14, WebGL)
   Miles de puntos de luz (papel y menta) en un espacio con profundidad cuentan la historia de la chispa. Cada punto
   tiene un lugar en cada paso y viaja de uno a otro con un pequeño remolino, uno detrás de otro: la forma cambia con
   movimiento, nunca con un fundido.
     0 la chispa: un núcleo menta y, muy atrás, un polvo tenue de ideas posibles
     1 una idea se conecta con otra: dos núcleos y un río de puntos entre ellos; un pulso de luz lo recorre
     2 las personas correctas: seis grupos pequeños alrededor de la idea, con su río cada uno
     3 la marca: los puntos forman el isotipo exacto (relleno y contorno, muestreados del trazado del logotipo) y la
       chispa es su punto, en menta
     4 la siguiente idea: la marca se suelta en un anillo que gira despacio alrededor de la chispa
   Al nacer, los puntos llegan desde lejos y se juntan; al entrar, vuelan hacia la cámara y dejan ver la portada.
   El cursor aparta los puntos con suavidad y mueve apenas la cámara (salvo en la marca, que queda recta y quieta).
   Ronda 15, «una sola textura»: quietos, los puntos se ordenan en la trama común de la web (la misma rejilla de la
   portada y de todos los fondos): su luz se junta en los puntos de la rejilla, que crecen donde hay más. Cuando pasa
   algo (nacen, cambian de forma, el cursor, la salida) se sueltan y vuelan como polvo de luz; al llegar, vuelven a
   la rejilla. Es la idea de AMUREK: la chispa suelta y luego la forma.
   Tres pasadas: la luz de los puntos quietos en una textura pequeña (un texel por punto de la rejilla), la trama que
   la lee, y encima los puntos sueltos.
   ========================================================= */
import { ISO, PUNTO } from './base.js';
import { programa, textura, VS_PLANO, TRAMA, paso } from './gl.js?v=3';

const VS = `
attribute vec3 a0, a1, a2, a3, a4;
attribute vec4 aR, aM;
uniform vec2 uRes, uC, uRot;
uniform vec3 uMouse;
uniform vec4 uTxt;
uniform float uP, uT, uEsc, uDpr, uWarp, uA, uNace, uFbo;
varying vec4 vC;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
float eio(float k){ return k < .5 ? 4. * k * k * k : 1. - pow(-2. * k + 2., 3.) / 2.; }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
float en(float k, float i){ return 1. - step(.5, abs(k - i)); }
void main(){
  float s = aR.x;
  float k = clamp(floor(uP), 0., 3.), e = clamp(uP - k, 0., 1.);
  float D = .45, l = eio(clamp((e - D * s) / (1. - D), 0., 1.));
  /* el polvo del principio gira muy despacio; el anillo del final, un poco más */
  vec3 p0 = rotY(a0, uT * .02);
  vec3 p4 = rotX(rotY(a4, uT * .11), -.42);
  vec3 A = a1 * en(k, 1.) + a2 * en(k, 2.) + a3 * en(k, 3.) + p0 * en(k, 0.);
  vec3 B = a2 * en(k, 1.) + a3 * en(k, 2.) + p4 * en(k, 3.) + a1 * en(k, 0.);
  vec3 p = mix(A, B, l);
  /* el remolino del viaje */
  float g = sin(3.14159 * l);
  p = rotY(p, g * (.55 + s * .5));
  p += g * .1 * vec3(sin(s * 41. + uT * .7), cos(s * 57. + uT * .6), sin(s * 73. - uT * .5));
  /* respiración: más viva en la chispa, casi nada en la marca */
  float w3 = max(0., 1. - abs(uP - 3.));
  float J = mix(.011, .0012, w3);
  p += J * vec3(sin(uT * .9 + s * 31.), sin(uT * .77 + s * 17.), sin(uT * .63 + s * 23.));
  /* al nacer llegan desde lejos */
  float n = eio(clamp(uNace * 1.5 - s * .5, 0., 1.));
  p *= mix(2.6, 1., n);
  /* la cámara */
  p = rotX(rotY(p, uRot.x), uRot.y);
  p.z += uWarp * (1.6 + s * 3.4);
  float F = 3.2, q = F - p.z, per = F / max(q, .05);
  vec2 sc = uC + p.xy * uEsc * per;
  /* el cursor aparta los puntos (y los suelta de la trama) */
  vec2 dm = sc - uMouse.xy; float dd = length(dm);
  float suelto = uMouse.z * exp(-dd * dd / 7000.);
  sc += dm / max(dd, 1.) * uMouse.z * 34. * exp(-dd * dd / 9800.);
  gl_Position = vec4(sc.x / uRes.x * 2. - 1., 1. - sc.y / uRes.y * 2., 0., 1.);
  gl_PointSize = (1. + aR.y * 1.5) * clamp(per, .25, 6.) * uDpr;
  /* suelto o en la trama: suelto mientras viaja, al nacer, al salir y bajo el cursor */
  float lib = max(max(smoothstep(.02, .3, sin(3.14159 * l)), 1. - smoothstep(.7, 1., n)), max(smoothstep(0., .2, uWarp), suelto));
  /* color y brillo */
  float m0 = aM.x, m1 = aM.y, m2 = aM.z, m3 = aM.w, m4 = aR.z;
  float mA = m1 * en(k, 1.) + m2 * en(k, 2.) + m3 * en(k, 3.) + m0 * en(k, 0.);
  float mB = m2 * en(k, 1.) + m3 * en(k, 2.) + m4 * en(k, 3.) + m1 * en(k, 0.);
  float m = mix(mA, mB, l);
  /* el pulso que recorre los ríos (pasos 1 y 2) */
  float w = aR.w, f2 = step(3.5, w); w -= 4. * f2; float f1 = step(1.5, w); w -= 2. * f1;
  float rio = (f1 * max(0., 1. - abs(uP - 1.)) + f2 * max(0., 1. - abs(uP - 2.))) * step(0., w);
  float u = fract(w - uT * .32), pul = rio * exp(-(u - .5) * (u - .5) / .006);
  float SA = mix(mix(1., .92, clamp(uP, 0., 1.)), mix(.64, .85, clamp(uP - 3., 0., 1.)), clamp(uP - 2., 0., 1.));
  float a = (.32 + .5 * aR.y) * SA * uA * clamp(n * 1.4 - s * .3, 0., 1.);
  a *= clamp(pow(per, 1.4), .12, 1.6) * (1. - smoothstep(.2, .9, uWarp) * .9) * step(.15, q);
  a = a * (1. + pul * 2.2);
  /* un claro para leer: los puntos casi desaparecen detrás del texto */
  vec2 bx = max(max(uTxt.xy - sc, sc - uTxt.zw), 0.);
  a *= mix(.07, 1., smoothstep(0., 46., length(bx)));
  float mm = clamp(m + pul, 0., 1.);
  if (uFbo > .5) { gl_PointSize = 2.; float w = a * (1. - lib) * .2; vC = vec4(w, w * mm, 0., 1.); }
  else vC = vec4(mix(G, M * .9, mm), a * lib);
}`;

const FS = `
precision mediump float;
uniform highp float uFbo;
varying vec4 vC;
void main(){
  /* en la textura: la luz del punto se reparte entre los cuatro texels más cercanos */
  if (uFbo > .5) { vec2 o = abs(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC.rg * (1. - o.x) * (1. - o.y), 0., 0.); return; }
  float r = length(gl_PointCoord - .5);
  float a = (1. - smoothstep(.28, .5, r)) * vC.a;
  gl_FragColor = vec4(vC.rgb * a, a);
}`;

/* la trama: lee la luz juntada en cada punto de la rejilla; el punto crece donde hay más */
const FS_T = `
precision highp float;
uniform vec2 uRes, uO; uniform float uDpr, uG, uA;
uniform sampler2D uTex;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
` + TRAMA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p - uO, uG) + uO;
  vec4 v = texture2D(uTex, vec2(c.x / uRes.x, 1. - c.y / uRes.y));
  float lum = v.r, men = v.g / max(v.r, 1e-4);
  float r = uG * .46 * pow(clamp(lum * 1.15, 0., 1.), .45);
  float a = punto(p, c, r) * smoothstep(.004, .025, lum) * uA;
  vec3 col = mix(G * .92, M * .88, clamp(men, 0., 1.));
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

function construir(N, ancho) {
  const R = azar(1407), gau = () => { let s = 0; for (let i = 0; i < 4; i++) s += R(); return (s - 2) / 1.15; };
  const esfera = (r) => { const z = R() * 2 - 1, a = R() * 6.2832, k = Math.sqrt(1 - z * z), d = r * Math.cbrt(R()); return [Math.cos(a) * k * d, Math.sin(a) * k * d, z * d]; };
  const polvo = (zf) => [(R() * 2 - 1) * 3.4, (R() * 2 - 1) * 2.1, -(.4 + R() * zf)];
  const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  /* el río entre dos puntos: un arco que se curva hacia arriba */
  const rio = (a, b, u) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L, c = Math.sin(Math.PI * u) * .16 * L;
    return [a[0] + dx * u + nx * c + gau() * .014, a[1] + dy * u + ny * c + gau() * .014, a[2] + (b[2] - a[2]) * u + gau() * .02];
  };
  const SEG = [.68 * ancho, .3, -.35];
  const PER = [[-.95, .38], [-1.25, -.28], [-.55, -.78], [.42, -.82], [1.2, -.36], [1.0, .4]].map(([x, y], i) => [x * ancho * .86, y, (i % 2 ? -.3 : .15)]);
  const ANILLO = Math.min(1, ancho * .92);
  /* el isotipo: un trazado para saber qué está dentro */
  const ctx = document.createElement('canvas').getContext('2d'), forma = new Path2D(ISO), borde = contorno();
  const dentro = () => { for (;;) { const x = 74.49 + R() * 112.17, y = 88.885 + R() * 112.17; if (ctx.isPointInPath(forma, x, y)) return [x, y]; } };
  const mundo = ([x, y], z = 0) => [(x - IC.x) * IK, (y - IC.y) * IK, z];

  const P = [0, 1, 2, 3, 4].map(() => new Float32Array(N * 3)), AR = new Float32Array(N * 4), AM = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const q = i / N, ru = R(), mint = (p) => (R() < p ? 1 : 0);
    let s0, s1, s2, s3, s4, m0, m1, m2, m3, m4, enRio1 = 0, enRio2 = 0;
    /* 0 · la chispa */
    if (q < .22) { const v = esfera(1), r = .035 * Math.abs(gau()) + (R() < .3 ? R() * .16 : 0), L = Math.hypot(...v) || 1; s0 = v.map((c) => c / L * r); m0 = mint(.85); } else { s0 = polvo(6); m0 = mint(.05); }
    /* 1 · dos ideas y su río */
    if (q < .16) { s1 = esfera(.12); m1 = mint(.8); }
    else if (q < .26) { s1 = sum(SEG, esfera(.085)); m1 = mint(.35); }
    else if (q < .5) { s1 = rio([0, 0, 0], SEG, ru); m1 = 0; enRio1 = 1; }
    else { s1 = polvo(4); m1 = mint(.05); }
    /* 2 · las personas correctas */
    const j = Math.floor(R() * 6);
    if (q < .12) { s2 = esfera(.12); m2 = mint(.8); }
    else if (q < .42) { s2 = sum(PER[j], esfera(.055)); m2 = mint(.25); }
    else if (q < .62) { s2 = rio([0, 0, 0], PER[j], ru); m2 = 0; enRio2 = 1; }
    else { s2 = polvo(4); m2 = mint(.05); }
    /* 3 · la marca: el punto, el contorno y el relleno exactos */
    if (q < .1) { const a = R() * 6.2832, r = PUNTO.r * Math.sqrt(R()); s3 = mundo([PUNTO.x + Math.cos(a) * r, PUNTO.y + Math.sin(a) * r]); m3 = 1; }
    else if (q < .36) { s3 = mundo(borde(R())); m3 = 0; }
    else if (q < .86) { s3 = mundo(dentro()); m3 = 0; }
    else { s3 = polvo(3); s3[2] -= 2.5; m3 = mint(.05); }
    /* 4 · la siguiente idea: un anillo alrededor de la chispa (en su plano; el shader lo inclina y lo gira) */
    if (q < .1) { s4 = esfera(.09); m4 = 1; }
    else if (q < .8) { const a = R() * 6.2832, r = (.72 + gau() * .05 + (R() < .22 ? R() * .45 : 0)) * ANILLO; s4 = [Math.cos(a) * r, gau() * .02, Math.sin(a) * r]; m4 = mint(.12); }
    else { s4 = polvo(4); m4 = mint(.05); }
    [s0, s1, s2, s3, s4].forEach((v, k) => P[k].set(v, i * 3));
    AR.set([R(), R(), m4, enRio1 || enRio2 ? ru + 2 * enRio1 + 4 * enRio2 : -1], i * 4);
    AM.set([m0, m1, m2, m3], i * 4);
  }
  return { P, AR, AM };
}

export function constelacion(cv, { rejilla = null } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error('sin WebGL');
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  ['a0', 'a1', 'a2', 'a3', 'a4', 'aR', 'aM'].forEach((n, i) => gl.bindAttribLocation(pr, i + 1, n));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const cache = {}, U = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(pr, n)));
  /* la trama: un triángulo que cubre el lienzo (atributo 0) y la textura pequeña donde se junta la luz */
  const T = programa(gl, VS_PLANO, FS_T), tx = textura(gl), quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const u = { P: 0, warp: 0, a: 1, nace: 0 };
  const st = { W: 0, H: 0, dpr: 1, N: 0, ancho: 0, txt: [0, 0, 0, 0], rx: 0, ry: 0, mx: -9999, my: -9999, mz: 0, omz: 0, t: 0, g: 6, ox: 0, oy: 0 };
  const bufs = {};
  const atributo = (nombre, datos, n) => {
    const loc = gl.getAttribLocation(pr, nombre); if (loc < 0) return;
    const b = bufs[nombre] || (bufs[nombre] = gl.createBuffer());
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
  };
  const escala = () => Math.min(st.W * .5, st.H * .34);
  const medir = () => {
    st.dpr = Math.min(devicePixelRatio || 1, 2); st.W = cv.clientWidth; st.H = cv.clientHeight;
    cv.width = Math.max(1, Math.round(st.W * st.dpr)); cv.height = Math.max(1, Math.round(st.H * st.dpr));
    gl.viewport(0, 0, cv.width, cv.height);
    st.g = paso(st.W); tx.medir(st.W / st.g, st.H / st.g);
    const o = rejilla ? rejilla() : null; st.ox = o ? o.x : 0; st.oy = o ? o.y : 0;
    const movil = st.W < 700, ancho = Math.max(.75, Math.min(1.6, st.W * .44 / escala()));
    const N = movil ? 12000 : 26000;
    if (N !== st.N || Math.abs(ancho - st.ancho) > .08) {
      st.N = N; st.ancho = ancho;
      const d = construir(N, ancho);
      d.P.forEach((p, k) => atributo('a' + k, p, 3)); atributo('aR', d.AR, 4); atributo('aM', d.AM, 4);
    }
  };
  const ro = new ResizeObserver(medir); ro.observe(cv); medir();
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); st.mx = e.clientX - r.left; st.my = e.clientY - r.top; st.omz = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { st.omz = 0; });

  gl.enable(gl.BLEND);
  let vivo = true, antes = performance.now();
  const cuadro = (ahora) => {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; if (document.hidden) return;
    st.t += dt;
    const movil = st.W < 700, cy = st.H * (movil ? .36 : .4), w3 = Math.max(0, 1 - Math.abs(u.P - 3)), libre = 1 - w3;
    /* la cámara: un vaivén lento y el cursor; recta en la marca */
    const ox = st.mz > .01 ? (st.mx / st.W - .5) : 0, oy = st.mz > .01 ? (st.my / st.H - .5) : 0;
    const rx = (Math.sin(st.t * .11) * .16 + ox * .38 * st.mz) * libre, ry = (Math.sin(st.t * .083) * .06 + oy * .22 * st.mz) * libre;
    const k = Math.min(1, dt * 2.4); st.rx += (rx - st.rx) * k; st.ry += (ry - st.ry) * k; st.mz += (st.omz - st.mz) * Math.min(1, dt * 2);
    gl.useProgram(pr); gl.disableVertexAttribArray(0);
    gl.uniform2f(U('uRes'), st.W, st.H); gl.uniform2f(U('uC'), st.W * .5, cy); gl.uniform2f(U('uRot'), st.rx, st.ry);
    gl.uniform3f(U('uMouse'), st.mx, st.my, st.mz * libre); gl.uniform4f(U('uTxt'), ...st.txt);
    gl.uniform1f(U('uP'), u.P); gl.uniform1f(U('uT'), st.t); gl.uniform1f(U('uEsc'), escala()); gl.uniform1f(U('uDpr'), st.dpr);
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
    gl.uniform2f(T.U('uRes'), st.W, st.H); gl.uniform2f(T.U('uO'), st.ox, st.oy); gl.uniform1f(T.U('uDpr'), st.dpr);
    gl.uniform1f(T.U('uG'), st.g); gl.uniform1f(T.U('uA'), u.a);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* 3 · los puntos sueltos, encima */
    gl.useProgram(pr); gl.disableVertexAttribArray(0); gl.uniform1f(U('uFbo'), 0);
    gl.drawArrays(gl.POINTS, 0, st.N);
  };
  requestAnimationFrame(cuadro);
  return {
    u,
    /* la caja del texto visible (px del lienzo), para abrir un claro detrás */
    texto(r) { st.txt = r ? [r.left - 10, r.top - 10, r.right + 10, r.bottom + 10] : [0, 0, 0, 0]; },
    parar() { vivo = false; ro.disconnect(); },
  };
}
