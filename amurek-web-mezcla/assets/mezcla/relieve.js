/* =========================================================
   AMUREK · mezcla · «el relieve» del proceso (ronda 14, WebGL)
   Un paisaje de líneas finas en perspectiva (cada línea tapa a las de atrás, como en un grabado de relieve) que se
   levanta en una forma distinta en cada etapa. Es otro lenguaje que el de la entrada (puntos de luz) y que el del
   mapa de actividad (curvas vistas desde arriba): aquí las líneas se ven de lado y tienen altura.
     Pensamos tu idea: el paisaje está en calma y la idea se levanta en el centro, con su cima en menta
     La conectamos con tu público: de la idea salen ondas que recorren el paisaje y llegan a seis personas
     Le damos forma: el paisaje se levanta en el isotipo exacto, en relieve; su punto es una cúpula menta
     Y la lanzamos: una cresta sube de izquierda a derecha como una curva de crecimiento y un brillo menta la recorre
   El cambio entre etapas barre el paisaje de izquierda a derecha: cada punto de cada línea sube o baja hacia su
   nueva altura, sin fundidos. Las formas se miden en el plano de la pantalla, así el isotipo queda exacto y recto.
   Bajo el cursor el paisaje se levanta apenas.
   Ronda 15, «una sola textura»: cada línea es una fila de puntos de la trama común (los puntos quedan en las columnas
   de la rejilla y suben o bajan con el paisaje; filas alternas corridas medio paso, como la rejilla hexagonal). Los
   puntos crecen donde la línea es más clara. Las colinas de fondo salen del mismo terreno que el mapa de servicios.
   El paisaje nace desde la idea con el pulso común y, cada tanto, el pulso vuelve a recorrerlo.
   ========================================================= */
import { ISO_SDF, RUIDO, TERRENO, PULSO, firma, paso } from './gl.js?v=3';

const VS = ISO_SDF + RUIDO + `
attribute vec3 aV;
uniform vec2 uRes;
uniform vec4 uGeo;
uniform vec3 uMouse;
uniform float uP, uT, uDpr, uFilas;
varying float vV, vS, vA, vM, vO, vN, vPu;
` + TERRENO + PULSO + `
const float HI = .62;
float eio(float k){ return k < .5 ? 4. * k * k * k : 1. - pow(-2. * k + 2., 3.) / 2.; }
float en(float k, float i){ return 1. - step(.5, abs(k - i)); }
float pico(vec2 q, vec2 c, float r){ vec2 d = q - c; return exp(-dot(d, d) / (r * r)); }
/* las seis personas, en unidades del lienzo (S = 1) */
vec2 per(int i){
  if (i == 0) return vec2(-.36, .12); if (i == 1) return vec2(-.25, -.2); if (i == 2) return vec2(.02, -.27);
  if (i == 3) return vec2(.29, -.17); if (i == 4) return vec2(.38, .12); return vec2(.1, .27);
}
/* altura (en unidades de S), menta y brillo de cada etapa en el punto q */
vec3 etapa(float k, vec2 q){
  float h = 0., m = 0., b = 0.;
  if (k < .5) {
    float p = pico(q, vec2(0.), .085) * (1. + .05 * sin(uT * 1.3));
    h = .17 * p + .025 * pico(q, vec2(0.), .24); m = smoothstep(.55, .92, p); b = .3 * p;
  } else if (k < 1.5) {
    float r = length(q), pc = pico(q, vec2(0.), .075);
    h = .1 * pc + .014 * sin(r * 46. - uT * 2.4) * exp(-r * 2.2) * smoothstep(.02, .09, r);
    for (int i = 0; i < 6; i++) { float pp = pico(q, per(i), .045); h += .07 * pp; m = max(m, smoothstep(.5, .9, pp)); b = max(b, .3 * pp); }
    m = max(m, smoothstep(.55, .92, pc)); b = max(b, .3 * pc);
  } else if (k < 2.5) {
    /* el isotipo exacto, apenas levantado y con sus líneas más claras; el punto, una cúpula menta */
    vec2 s = IC + q / HI * 112.17;
    float d = iso(s) * HI / 112.17, dp = length(s - IC) / 13.06, dentro = 1. - smoothstep(-.0035, .0035, d);
    h = .034 * dentro; b = .42 * dentro;
    if (dp < 1.) { h = .075 * sqrt(1. - dp * dp); m = 1.; b = .3; }
  } else {
    float x = clamp((q.x + .46) / .92, 0., 1.), cresta = pow(x, 1.7);
    float banda = exp(-pow((q.y + .02 - .12 * (1. - x)) / .11, 2.));
    h = .3 * cresta * banda + .011 * sin(q.x * 26. - uT * 1.6 + q.y * 4.) * (1. - .6 * banda) * smoothstep(-.5, .1, q.x);
    float t = fract(uT * .16), brillo = exp(-pow((x - t * 1.3 + .15) / .07, 2.));
    m = smoothstep(.12, .27, h) * .75 + brillo * banda * smoothstep(.015, .05, h);
    b = .3 * banda * x;
  }
  return vec3(h, m, b);
}
float base(vec2 q){ return .003 * sin(q.x * 9. + uT * .5 + q.y * 5.) + .002 * sin(q.x * 19. - uT * .37 + q.y * 3.) + (terreno(q * uGeo.z) - .5) * .045; }
vec3 altura(vec2 q, float xf){
  float k = clamp(floor(uP), 0., 2.), e = clamp(uP - k, 0., 1.);
  float D = .4, l = eio(clamp((e - D * xf) / (1. - D), 0., 1.));
  vec3 a = etapa(k, q), b = etapa(k + 1., q);
  vec3 r = mix(a, b, l);
  vec2 dm = q - uMouse.xy;
  r.x += base(q) + uMouse.z * .035 * exp(-dot(dm, dm) / .006);
  return r;
}
void main(){
  float xf = aV.x, v = aV.y, abajo = aV.z;
  float S = uGeo.z, cx = uGeo.x, cy = uGeo.y;
  /* filas: las de atrás más juntas y más angostas (perspectiva) */
  float g = pow(v, 1.22), per = .78 + .3 * v;
  float yb = cy + S * (-.31 + .67 * g);
  float xb = cx + (xf - .5) * uRes.x * (.9 + .16 * v);
  vec2 q = vec2(xb - cx, yb - cy) / S;
  vec3 hm = altura(q, xf);
  float dx = 2.5 / S;
  float hl = altura(q - vec2(dx, 0.), xf).x, hr = altura(q + vec2(dx, 0.), xf).x;
  float y = yb - hm.x * S * per;
  float pend = (hl - hr) * S * per / 5.;
  float fr = min(16., 3.6 * (1. + abs(pend)));
  vec2 sc = vec2(xb, abajo > .5 ? uRes.y + 2. : y - fr);
  vV = abajo > .5 ? uRes.y + 2. - y : -fr;
  vS = pend;
  /* las de atrás, más tenues; se apagan hacia los lados */
  float lado = smoothstep(0., .16, xf) * smoothstep(1., .84, xf);
  vA = min(1., .2 + .62 * v + hm.z) * lado * smoothstep(0., .08, v);
  vM = hm.y * lado;
  /* la fila: las impares, corridas medio paso; el nacimiento y el pulso, medidos en la pantalla */
  vO = mod(floor(v * (uFilas - 1.) + .5), 2.);
  vec2 sp = vec2(xb, y);
  vN = nacido(sp); vPu = pulso(sp);
  gl_Position = vec4(sc.x / uRes.x * 2. - 1., 1. - sc.y / uRes.y * 2., 0., 1.);
}`;

const FS = `
precision highp float;
uniform float uDpr, uG;
varying float vV, vS, vA, vM, vO, vN, vPu;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
const vec3 T = vec3(.039);
void main(){
  /* el punto de la rejilla más cercano sobre esta línea: su columna y la altura de la línea en esa columna */
  float x = gl_FragCoord.x / uDpr, o = vO * uG * .5;
  float xc = (floor((x - o) / uG) + .5) * uG + o, dx = x - xc, dy = vV + vS * dx;
  float b = clamp(vA + vM * .5, 0., 1.);
  float r = uG * (.08 + .3 * b + .12 * vPu) * vN;
  float cov = clamp((r - length(vec2(dx, dy))) * uDpr + .5, 0., 1.);
  vec3 c = mix(G, M, clamp(vM + vPu * 1.2, 0., 1.));
  float a = cov * (.55 + .45 * b);
  if (vV < 0.) gl_FragColor = vec4(c * a, a);
  else gl_FragColor = vec4(mix(T, c, a), 1.);
}`;

export function relieve(cv, { quieto = false } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error('sin WebGL');
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const cache = {}, U = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(pr, n)));
  const vb = gl.createBuffer(), ib = gl.createBuffer(), loc = gl.getAttribLocation(pr, 'aV');
  const st = { W: 0, H: 0, dpr: 1, filas: 0, n: 0, P: -1, t: 0, mx: 0, my: 0, mz: 0, omz: 0, ox: 0, oy: 0 };
  const pu = firma({ quieto });

  /* la malla: cada fila es una tira de la línea hacia abajo (la línea arriba, tinta debajo), de atrás hacia adelante */
  const malla = (R, Sg) => {
    const V = new Float32Array(R * (Sg + 1) * 2 * 3), I = new Uint16Array(R * Sg * 6);
    let a = 0, b = 0;
    for (let r = 0; r < R; r++) {
      const v = r / (R - 1), o = r * (Sg + 1) * 2;
      for (let i = 0; i <= Sg; i++) { V.set([i / Sg, v, 0, i / Sg, v, 1], a); a += 6; }
      for (let i = 0; i < Sg; i++) { const t0 = o + i * 2, b0 = t0 + 1, t1 = t0 + 2, b1 = t0 + 3; I.set([t0, t1, b0, b0, t1, b1], b); b += 6; }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    st.filas = R; st.n = I.length;
  };
  const geo = () => { const S = Math.min(st.W, st.H) * .95; return { cx: st.W / 2, cy: st.H * .52, S }; };
  const medir = () => {
    st.dpr = Math.min(devicePixelRatio || 1, 2); st.W = cv.clientWidth; st.H = cv.clientHeight;
    cv.width = Math.max(1, Math.round(st.W * st.dpr)); cv.height = Math.max(1, Math.round(st.H * st.dpr));
    gl.viewport(0, 0, cv.width, cv.height);
    const R = st.W < 520 ? 46 : 72;
    if (R !== st.filas) malla(R, st.W < 520 ? 160 : 280);
    if (st.P >= 0) pintar();
  };
  const ro = new ResizeObserver(medir); ro.observe(cv); medir();
  if (!quieto) addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { st.omz = 0; return; }
    const r = cv.getBoundingClientRect(); st.ox = e.clientX - r.left; st.oy = e.clientY - r.top;
    st.omz = st.ox >= 0 && st.oy >= 0 && st.ox <= r.width && st.oy <= r.height ? 1 : 0;
  }, { passive: true });

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function pintar() {
    if (!st.W || !st.H) return;
    const g = geo();
    gl.useProgram(pr);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('uRes'), st.W, st.H); gl.uniform4f(U('uGeo'), g.cx, g.cy, g.S, 0);
    gl.uniform3f(U('uMouse'), (st.mx - g.cx) / g.S, (st.my - g.cy) / g.S, st.mz);
    gl.uniform1f(U('uP'), st.P); gl.uniform1f(U('uT'), st.t); gl.uniform1f(U('uDpr'), st.dpr);
    gl.uniform1f(U('uFilas'), st.filas); gl.uniform1f(U('uG'), paso(st.W)); pu.unif(gl, U);
    gl.drawElements(gl.TRIANGLES, st.n, gl.UNSIGNED_SHORT, 0);
  }
  return {
    /* P: la etapa (0 a 3, con decimales mientras cambia); t: el reloj */
    etapa(P, t, dt = 0) {
      if (quieto && P === st.P) return;
      /* nace desde la idea cuando el paisaje entra en la pantalla; los pulsos que vuelven salen del mismo lugar */
      const g = geo(), ix = g.cx, iy = g.cy - g.S * .12;
      pu.origen(ix, iy);
      if (!pu.nacio()) { const r = cv.getBoundingClientRect(); if (r.top + iy < innerHeight * .8) pu.nacer(ix, iy); }
      pu.paso(dt);
      st.P = P; st.t = t;
      const k = Math.min(1, dt * 4); st.mx += (st.ox - st.mx) * k; st.my += (st.oy - st.my) * k; st.mz += (st.omz - st.mz) * Math.min(1, dt * 2);
      pintar();
    },
    geo,
    parar() { ro.disconnect(); },
  };
}
