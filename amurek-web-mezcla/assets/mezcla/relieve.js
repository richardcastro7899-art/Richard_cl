/* =========================================================
   AMUREK · mezcla · «el relieve» del proceso (ronda 14, WebGL)
   Un paisaje de líneas finas en perspectiva (cada línea tapa a las de atrás, como en un grabado de relieve) que se
   levanta en una forma distinta en cada etapa. Es otro lenguaje que el de la entrada (puntos de luz) y que el del
   mapa de actividad (curvas vistas desde arriba): aquí las líneas se ven de lado y tienen altura.
     Pensamos tu idea: el paisaje está en calma y la idea se levanta en el centro, con su cima en menta
     La conectamos con tu público: de la idea salen ondas que recorren el paisaje y llegan a seis personas
     Le damos forma: el paisaje se levanta en el isotipo exacto, en relieve; su punto es una cúpula menta
     Y la lanzamos (ronda 18): el punto del isotipo despega. Se carga en su plataforma, sale volando hacia arriba y
       a la derecha dejando una estela de puntos que se curva y sale de la pantalla, y desde donde despegó una onda
       menta recorre el paisaje. Se repite cada ~5 s. (Hasta la ronda 17 era una cresta que subía como una curva de
       crecimiento; el usuario dijo que se veía como algo que se alzó, no como algo que se lanza.)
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
uniform float uP, uT, uDpr, uFilas, uL;
varying float vV, vS, vA, vM, vO, vN, vPu;
` + TERRENO + PULSO + `
const float HI = .62;
const float DESPEGA = .7;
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
    /* el despegue: la plataforma (una cúpula baja donde estaba el punto del isotipo) se carga y, al despegar, sale de
       ahí una onda menta que recorre el paisaje y se apaga. uL: segundos dentro del ciclo (negativo: todavía no) */
    float r = length(q), pad = pico(q, vec2(0.), .05);
    float carga = uL < 0. ? 0. : uL < DESPEGA ? smoothstep(0., DESPEGA, uL) : 1. - smoothstep(DESPEGA, DESPEGA + .25, uL);
    float tt = uL - DESPEGA, vivo = step(0., tt) * step(0., uL);
    float rr = tt * .3, ola = exp(-pow((r - rr) / .03, 2.)) * exp(-tt * .75) * vivo;
    float eco = .01 * sin(r * 42. - tt * 7.) * exp(-r * 2.6) * exp(-tt * 1.1) * vivo * smoothstep(.0, .04, rr - r);
    h = .03 * pad * (1. + 1.1 * carga) + .05 * ola + eco;
    m = max(smoothstep(.45, .9, pad) * (.55 + .45 * carga), smoothstep(.15, .8, ola));
    b = .3 * pad + .45 * ola;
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
  const st = { W: 0, H: 0, dpr: 1, filas: 0, n: 0, P: -1, t: 0, mx: 0, my: 0, mz: 0, omz: 0, ox: 0, oy: 0, t3: -1, L: -1 };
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

  /* ---------- ronda 18 · el vuelo de «Y la lanzamos» ----------
     El punto que despega y su estela: puntos sobre el paisaje, uno cada paso de la trama a lo largo de la curva (los
     puntos quedan quietos en su lugar, la estela se dibuja como una línea de puntos que avanza). La cola es gris
     papel y se vuelve menta hacia el punto; todo se apaga al llegar al borde y al terminar el vuelo. */
  const CICLO = 5.2, DESPEGA = .7, VUELO = 1.9, PMAX = 420;
  const pp = gl.createProgram();
  gl.attachShader(pp, sh(gl.VERTEX_SHADER, `attribute vec4 aP; attribute float aM; uniform vec2 uRes; uniform float uDpr; varying float vA, vR, vM;
void main(){ vA = aP.w; vM = aM; vR = aP.z * uDpr; gl_PointSize = vR * 2. + 2.; gl_Position = vec4(aP.x / uRes.x * 2. - 1., 1. - aP.y / uRes.y * 2., 0., 1.); }`));
  gl.attachShader(pp, sh(gl.FRAGMENT_SHADER, `precision highp float; varying float vA, vR, vM;
const vec3 M = vec3(.455, .929, .753); const vec3 G = vec3(.96, .96, .95);
void main(){ vec2 d = (gl_PointCoord - .5) * (vR * 2. + 2.); float a = clamp(vR - length(d) + .5, 0., 1.) * vA; gl_FragColor = vec4(mix(G, M, vM) * a, a); }`));
  gl.linkProgram(pp); if (!gl.getProgramParameter(pp, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pp));
  const pb = gl.createBuffer(), pd = new Float32Array(PMAX * 5), lP = gl.getAttribLocation(pp, 'aP'), lM = gl.getAttribLocation(pp, 'aM');
  const uPR = gl.getUniformLocation(pp, 'uRes'), uPD = gl.getUniformLocation(pp, 'uDpr');
  const suave = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  /* la curva del vuelo: sube recta desde la plataforma y se inclina hacia la derecha hasta salir por el borde */
  const curva = () => {
    const g = geo(), y0 = g.cy - g.S * .062, xf = Math.max(st.W + 40, g.cx + g.S * .7);
    const P = [[g.cx, y0], [g.cx, y0 - g.S * .3], [g.cx + g.S * .12, y0 - g.S * .5], [xf, y0 - g.S * .56]];
    const pts = []; let L = 0, a = null;
    for (let i = 0; i <= 80; i++) {
      const t = i / 80, u = 1 - t;
      const x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0];
      const y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1];
      if (a) L += Math.hypot(x - a[0], y - a[1]); pts.push([x, y, L]); a = [x, y];
    }
    const en = (s) => { let i = 1; while (i < pts.length - 1 && pts[i][2] < s) i++; const p0 = pts[i - 1], p1 = pts[i], k = (s - p0[2]) / Math.max(1e-6, p1[2] - p0[2]); return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k]; };
    return { L, en };
  };
  /* el punto sale despacio y acelera (como un despegue); la estela se apaga desde la cola: cada punto de la estela
     se enciende cuando el punto pasa y se apaga con el tiempo, menta al principio y gris papel después */
  const vuelo = () => {
    const ph = st.L; if (ph < 0 || st.P < 2.5) return 0;
    const fade = suave(2.55, 2.95, st.P), g = paso(st.W), c = curva();
    const borde = (x, y) => suave(-10, 60, y) * suave(-10, 70, st.W - x);
    const u = ph < DESPEGA ? 0 : (ph - DESPEGA) / VUELO, cab = c.L * Math.pow(Math.min(1.3, u), 1.8);
    let n = 0; const pon = (x, y, r, a, m) => { if (n < PMAX && a > .004) { pd.set([x, y, r, a, m], n * 5); n++; } };
    for (let s = g; s <= Math.min(cab, c.L); s += g) {
      const pasa = DESPEGA + VUELO * Math.pow(s / c.L, 1 / 1.8), edad = ph - pasa, [x, y] = c.en(s);
      const a = Math.exp(-edad / 1.3), cerca = Math.exp(-edad / .45);
      pon(x, y, Math.max(1.15, g * (.17 + .16 * cerca)), fade * borde(x, y) * (.18 + .72 * a), Math.min(1, .25 + cerca));
    }
    if (cab <= c.L + 20) {
      const [x, y] = c.en(Math.min(cab, c.L)), nace = ph < DESPEGA ? suave(.05, DESPEGA, ph) : 1;
      pon(x, y, g * (.42 + .3 * nace), fade * borde(x, y) * nace, 1);
    }
    return n;
  };

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function pintar() {
    if (!st.W || !st.H) return;
    const g = geo();
    gl.useProgram(pr);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('uRes'), st.W, st.H); gl.uniform4f(U('uGeo'), g.cx, g.cy, g.S, 0);
    gl.uniform3f(U('uMouse'), (st.mx - g.cx) / g.S, (st.my - g.cy) / g.S, st.mz);
    gl.uniform1f(U('uP'), st.P); gl.uniform1f(U('uT'), st.t); gl.uniform1f(U('uDpr'), st.dpr);
    gl.uniform1f(U('uFilas'), st.filas); gl.uniform1f(U('uG'), paso(st.W)); gl.uniform1f(U('uL'), st.P > 2.5 ? st.L : -1); pu.unif(gl, U);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    gl.drawElements(gl.TRIANGLES, st.n, gl.UNSIGNED_SHORT, 0);
    /* el vuelo, encima del paisaje */
    const n = vuelo(); if (!n) return;
    gl.useProgram(pp); gl.uniform2f(uPR, st.W, st.H); gl.uniform1f(uPD, st.dpr);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pd.subarray(0, n * 5), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(lP); gl.vertexAttribPointer(lP, 4, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(lM); gl.vertexAttribPointer(lM, 1, gl.FLOAT, false, 20, 16);
    gl.drawArrays(gl.POINTS, 0, n);
    gl.disableVertexAttribArray(lM);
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
      /* el reloj del despegue: empieza al llegar a «Y la lanzamos»; quieto, se ve a mitad del vuelo */
      if (P > 2.5) { if (st.t3 < 0) st.t3 = t; } else st.t3 = -1;
      const z = st.t3 < 0 ? -1 : t - st.t3 - .25;
      st.L = quieto ? (P > 2.5 ? DESPEGA + VUELO * .62 : -1) : z < 0 ? -1 : z % CICLO;
      const k = Math.min(1, dt * 4); st.mx += (st.ox - st.mx) * k; st.my += (st.oy - st.my) * k; st.mz += (st.omz - st.mz) * Math.min(1, dt * 2);
      pintar();
    },
    geo,
    parar() { ro.disconnect(); },
  };
}
