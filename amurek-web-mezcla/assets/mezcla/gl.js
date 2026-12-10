/* =========================================================
   AMUREK · mezcla · capa WebGL de pantalla completa (ronda 8) y piezas comunes de los shaders
   Un triángulo que cubre el lienzo y un fragment shader. Mide con ResizeObserver, dibuja solo mientras se ve
   y con la pestaña visible; con movimiento reducido pinta un solo cuadro.
   En el shader: uRes (px CSS), uDpr, uT (segundos). La coordenada en px CSS con y hacia abajo es
   vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
   Ronda 15, «una sola textura»: todos los fondos se dibujan con la misma trama de puntos (TRAMA, paso()), salen del
   mismo terreno (TERRENO) y comparten la firma de movimiento: el pulso menta y el nacimiento desde la chispa
   (PULSO, firma()).
   ========================================================= */
const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

export function capa(cv, fs, { dprMax = 1.5, quieto = false, alPintar = null, texturas = false } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error('sin WebGL');
  const sh = (tipo, src) => {
    const o = gl.createShader(tipo); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    return o;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision highp float;\nuniform vec2 uRes; uniform float uDpr, uT;\n' + fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  const cache = {};
  const U = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(pr, n)));

  const api = {
    gl, U, W: 0, H: 0, dpr: 1, t: 0, visible: false,
    f1: (n, v) => gl.uniform1f(U(n), v),
    f2: (n, a, b) => gl.uniform2f(U(n), a, b),
    f3: (n, a, b, c) => gl.uniform3f(U(n), a, b, c),
    fv: (n, arr) => gl.uniform1fv(U(n), arr),
    i1: (n, v) => gl.uniform1i(U(n), v),
    pintar: () => pintar(0),
    parar: () => { vivo = false; ro.disconnect(); io.disconnect(); },
  };
  if (texturas) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

  function pintar(dt) {
    if (!api.W || !api.H) return;
    gl.useProgram(pr);
    api.f2('uRes', api.W, api.H); api.f1('uDpr', api.dpr); api.f1('uT', api.t);
    alPintar && alPintar(api, api.t, dt);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const medir = () => {
    api.dpr = Math.min(devicePixelRatio || 1, dprMax); api.W = cv.clientWidth; api.H = cv.clientHeight;
    cv.width = Math.max(1, Math.round(api.W * api.dpr)); cv.height = Math.max(1, Math.round(api.H * api.dpr));
    gl.viewport(0, 0, cv.width, cv.height); pintar(0);
  };
  const ro = new ResizeObserver(medir); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { api.visible = e.isIntersecting; }, { rootMargin: '120px 0px' }); io.observe(cv);
  medir();
  let vivo = true, antes = performance.now();
  if (!quieto) {
    const cuadro = (ahora) => {
      if (!vivo) return; requestAnimationFrame(cuadro);
      const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
      if (!api.visible || document.hidden) return;
      api.t += dt; pintar(dt);
    };
    requestAnimationFrame(cuadro);
  }
  return api;
}

/* ruido de valor 2D y fbm, para pegar al inicio de los shaders que lo usan */
export const RUIDO = `
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hs(i), hs(i + vec2(1., 0.)), u.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * ruido(p); p *= 2.03; a *= .5; } return v; }
`;

/* el isotipo de AMUREK exacto, como distancia con signo (en unidades del SVG original; negativa dentro).
   Trazo: M147.24,198.53 A56.085 56.085 0 1 1 186.66,144.97 V201.06 H160.54 V144.97 A29.965 29.965 0 1 0 147.24,169.88 Z
   Su caja tiene el centro en el del círculo, (130.575, 144.97), y mide 112.17 de alto; el punto es un círculo de
   radio 13.06 en ese mismo centro. */
export const ISO_SDF = `
const vec2 IC = vec2(130.575, 144.97);
float dSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
float dArco(vec2 p, float R, float a0, vec2 e0){
  vec2 d = p - IC; float a = atan(d.y, d.x); if (a < 0.) a += 6.2831853;
  return a >= a0 ? abs(length(d) - R) : min(length(p - e0), length(p - IC - vec2(R, 0.)));
}
float iso(vec2 p){
  float r = length(p - IC);
  bool dentro = (r >= 29.965 && r <= 56.085 && !(p.y > 144.97 && p.x > 147.24)) || (p.x >= 160.54 && p.x <= 186.66 && p.y >= 144.97 && p.y <= 201.06);
  float d = min(dArco(p, 56.085, 1.26915, vec2(147.24, 198.53)), dArco(p, 29.965, .98117, vec2(147.24, 169.88)));
  d = min(d, min(dSeg(p, vec2(186.66, 144.97), vec2(186.66, 201.06)), dSeg(p, vec2(186.66, 201.06), vec2(160.54, 201.06))));
  d = min(d, min(dSeg(p, vec2(160.54, 201.06), vec2(160.54, 144.97)), dSeg(p, vec2(147.24, 169.88), vec2(147.24, 198.53))));
  return dentro ? -d : d;
}
`;

/* ---------- ronda 15 · la trama: una sola rejilla de puntos para toda la web ----------
   Rejilla hexagonal (como una trama de imprenta), con un paso común: 6 px en escritorio y 5 en el teléfono.
   El cierre usa el doble (12 y 10), así sus puntos son el último paso de la misma escala.
   centro(p, g): el centro del punto más cercano. punto(p, c, r): cuánto cubre un punto de radio r (borde suave). */
export const paso = (w = innerWidth) => (w < 700 ? 5 : 6);
export const TRAMA = `
vec2 centro(vec2 p, float g){
  vec2 s = vec2(g, g * 1.7320508), a = mod(p, s) - s * .5, b = mod(p - s * .5, s) - s * .5;
  return p - (dot(a, a) < dot(b, b) ? a : b);
}
float punto(vec2 p, vec2 c, float r){ return clamp((r - length(p - c)) * uDpr + .5, 0., 1.); }
`;

/* ---------- ronda 15 · el terreno: el mismo paisaje invisible debajo de todos los fondos ----------
   El mapa lo ve desde arriba (curvas de nivel), el relieve de lado y la trama del cierre lo usa para su borde. */
export const TERRENO = `
float terreno(vec2 q){ return fbm(q / 620. + vec2(uT * .010, -uT * .007)); }
`;

/* ---------- ronda 15 · la firma de movimiento: el pulso menta ----------
   Igual en toda la web: la misma velocidad, el mismo ancho y el mismo color. Cada fondo nace de la chispa (el punto
   menta más cercano: el de su título, el del botón, la idea): el dibujo aparece detrás del frente de un pulso que
   sale de ahí. Después, cada tanto, vuelve a pasar un pulso suave desde el mismo punto.
   uPu = (x, y, edad en s, fuerza) del pulso; uNa = (x, y, edad, -) del nacimiento. Edad negativa: todavía no. */
export const PULSO = `
uniform vec4 uPu, uNa;
const float PV = 360., PA = 70.;
float pulso(vec2 p){
  if (uPu.z < 0.) return 0.;
  float x = length(p - uPu.xy) - uPu.z * PV;
  return exp(-x * x / (PA * PA)) * exp(-uPu.z * .32) * uPu.w;
}
float nacido(vec2 p){ return uNa.z < 0. ? 0. : smoothstep(PA * .5, -PA * .5, length(p - uNa.xy) - uNa.z * PV); }
`;
export function firma({ quieto = false, cada = 19 } = {}) {
  const s = { pu: [0, 0, -1, 0], na: [0, 0, quieto ? 1e4 : -1, 0], o: null, prox: cada };
  return {
    nacio: () => s.na[2] >= 0,
    /* nace desde (x, y), una sola vez */
    nacer(x, y) { if (s.na[2] >= 0) return; s.na = [x, y, 0, 0]; s.o = [x, y]; if (!quieto) s.pu = [x, y, 0, 1]; s.prox = cada; },
    /* un pulso ahora, desde (x, y) */
    emitir(x, y, f = 1) { if (!quieto) { s.pu = [x, y, 0, f]; s.prox = cada; } },
    /* de dónde salen los pulsos que vuelven cada tanto */
    origen(x, y) { s.o = [x, y]; },
    paso(dt) {
      if (quieto) return;
      if (s.na[2] >= 0 && s.na[2] < 1e3) s.na[2] += dt;
      if (s.pu[2] >= 0) { s.pu[2] += dt; if (s.pu[2] > 9) s.pu[2] = -1; }
      if (s.na[2] > 0 && cada && s.o) { s.prox -= dt; if (s.prox <= 0) { s.prox = cada; s.pu = [s.o[0], s.o[1], 0, .7]; } }
    },
    unif(gl, U) { gl.uniform4f(U('uPu'), ...s.pu); gl.uniform4f(U('uNa'), ...s.na); },
  };
}

/* ---------- ronda 15 · dos pasadas: un campo a baja resolución y la trama encima ----------
   Para fondos caros de calcular (el humo de la portada, la constelación): primero se pinta el campo en una textura
   pequeña (un texel cada medio paso) y la trama lee esa textura en el centro de cada punto. */
export function programa(gl, vs, fs) {
  const sh = (tipo, src) => { const o = gl.createShader(tipo); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  const cache = {};
  return { pr, U: (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(pr, n))) };
}
export function textura(gl) {
  const tex = gl.createTexture(), fb = gl.createFramebuffer(), t = { tex, fb, w: 0, h: 0 };
  t.medir = (w, h) => {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (w === t.w && h === t.h) return;
    t.w = w; t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  return t;
}
export const VS_PLANO = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
