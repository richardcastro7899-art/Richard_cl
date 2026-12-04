/* =========================================================
   AMUREK · la red de vidrio (WebGL2)
   Un nodo es la pieza de esquinas amplias, ahora con volumen. Una conexión es
   una línea fina, como los contornos, y por ella viaja el punto menta. Los
   contornos que rodean un nodo son la señal que emite.
   ========================================================= */
import { CABECERA, HUMO } from './gl.js';

const F = 1 / Math.tan((34 * Math.PI) / 360);
const CERCA = .1, LEJOS = 240, TRAMOS = 72;

const V_LLENO = `#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

/* detrás de la red: la luz de la portada, un fundido a negro arriba y un resplandor profundo */
const F_FONDO = CABECERA + `
uniform sampler2D uHumo; uniform vec2 uRes, uFund, uFoco; uniform float uInt, uVerde, uSuelo, uVela, uBorde;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float l = texture(uHumo, uv).r * uInt;
  vec3 c = TINTA + vec3(.8, .85, .83) * l * .74 + (MENTA - TINTA) * .07 * l * l;
  vec2 q = (uv - uFoco) * vec2(uRes.x / uRes.y, 1.);
  c += PROF * uVerde * exp(-dot(q, q) * 4.6);
  float y = 1. - uv.y;
  c = mix(TINTA, c, smoothstep(uFund.x, uFund.y, y) * (1. - uSuelo * smoothstep(.8, 1., y)));
  /* cuando la escena es una ventana dentro de la sección, la luz se apaga antes de llegar al canto */
  vec2 b = abs(uv * 2. - 1.);
  c = mix(c, TINTA, uBorde * smoothstep(.46, .98, max(b.x, b.y)));
  o = vec4(mix(c, TINTA, uVela) + grano(), 1.);
}`;

const SD = `
float sd(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }`;

/* los contornos: cada uno gana esquina a medida que se aleja del nodo */
const V_AROS = `#version 300 es
layout(location=0) in vec2 a;
uniform mat4 uPV; uniform mat3 uR; uniform vec3 uPos; uniform vec2 uTam;
out vec2 vQ;
void main(){ vQ = a * uTam; gl_Position = uPV * vec4(uPos + uR * vec3(vQ, 0.), 1.); }`;
const F_AROS = CABECERA + SD + `
in vec2 vQ; uniform vec4 uH; uniform float uAlc, uPaso, uFase, uA, uOnda, uD;
void main(){
  float d = sd(vQ, uH.xy, min(uH.w, min(uH.x, uH.y)));
  if (d < uPaso * .45 || d > uAlc) discard;
  float px = max(fwidth(d), 1e-5);
  float dist = abs(fract(d / uPaso - uFase + .5) - .5) * uPaso / px;
  float linea = clamp(.55 + .45 * uD - dist, 0., 1.);
  float cae = 1. - d / uAlc;
  /* la onda: un contorno se enciende en menta mientras sale del nodo */
  float e = uOnda < 0. ? 0. : exp(-cuad((d / uAlc - uOnda) / .075)) * (1. - uOnda);
  vec3 c = mix(PAPEL, MENTA, clamp(e * 2.2, 0., 1.));
  float a = linea * cae * cae * (uA + e * 1.5);
  o = vec4(c * a, a);
}`;

/* las conexiones: cintas finas sobre una curva; el impulso deja estela */
const V_LAZO = `#version 300 es
layout(location=0) in vec2 a;
uniform mat4 uPV; uniform vec3 uP[4]; uniform vec2 uRes; uniform float uAncho;
out float vT, vS, vCerca;
vec3 bez(float t){ float s = 1. - t; return uP[0] * s * s * s + uP[1] * 3. * s * s * t + uP[2] * 3. * s * t * t + uP[3] * t * t * t; }
void main(){
  float t = a.x, t2 = t < .98 ? t + .02 : t - .02, sg = t < .98 ? 1. : -1.;
  vec4 p = uPV * vec4(bez(t), 1.), q = uPV * vec4(bez(t2), 1.);
  vec2 dir = (q.xy / max(q.w, .25) - p.xy / max(p.w, .25)) * uRes * sg;
  dir = dot(dir, dir) > 1e-7 ? normalize(dir) : vec2(1., 0.);
  p.xy += vec2(-dir.y, dir.x) * a.y * uAncho / uRes * 2. * p.w;
  vT = t; vS = a.y; vCerca = smoothstep(.5, 3.2, p.w);
  gl_Position = p;
}`;
const F_LAZO = CABECERA + `
in float vT, vS, vCerca; uniform float uAncho, uD, uAlfa, uCrece; uniform vec3 uPul;
float cola(float p){ if (p < -.5) return 0.; float x = vT - p; return x < 0. ? exp(x / .12) : exp(-x / .007); }
void main(){
  if (vT > uCrece) discard;
  float x = abs(vS) * uAncho;
  float nucleo = clamp(.5 * uD + .5 - x, 0., 1.);
  float halo = exp(-x / (1.7 * uD)) * (1. - abs(vS));
  float e = min(1., cola(uPul.x) + cola(uPul.y) + cola(uPul.z));
  float punta = uCrece < .999 ? exp(-(uCrece - vT) / .035) : 0.;
  e = min(1., e + punta);
  vec3 c = mix(PAPEL, MENTA, clamp(e * 1.7, 0., 1.));
  float a = min(1., nucleo * (uAlfa + e * .9) + halo * e * .45) * vCerca;
  o = vec4(c * a, a);
}`;

const V_PUNTO = `#version 300 es
layout(location=0) in vec2 a;
uniform mat4 uPV; uniform vec3 uPos; uniform vec2 uRes; uniform float uTam;
out vec2 vQ; out float vCerca;
void main(){
  vec4 p = uPV * vec4(uPos, 1.); p.xy += a * uTam / uRes * 2. * p.w;
  vQ = a * uTam; vCerca = smoothstep(.5, 3.2, p.w); gl_Position = p;
}`;
const F_PUNTO = CABECERA + `
in vec2 vQ; in float vCerca; uniform float uRad, uAlfa, uHalo, uBlanco;
void main(){
  float d = length(vQ);
  float disco = clamp(uRad + .5 - d, 0., 1.);
  float halo = exp(-max(d - uRad, 0.) / (uRad * 1.5)) * uHalo * (1. - smoothstep(uRad * 3., uRad * 5.5, d));
  float a = min(1., disco + halo * (1. - disco)) * uAlfa * vCerca;
  o = vec4(mix(MENTA, PAPEL, uBlanco) * a, a);
}`;

/* el nodo: una losa de esquinas amplias; la forma se calcula aquí para que no se deforme */
const V_NODO = `#version 300 es
layout(location=0) in vec4 aDir; layout(location=1) in vec3 aPer;
uniform mat4 uPV, uV; uniform mat3 uR; uniform vec3 uPos; uniform vec4 uH;
out vec3 vN, vP; out vec2 vQ;
void main(){
  float R = min(uH.w, min(uH.x, uH.y)), e = min(R, uH.z) * .94;
  vec3 l, n;
  if (aPer.z > .5) { l = vec3(0., 0., aPer.y * uH.z); n = vec3(0., 0., aPer.y); }
  else {
    float s = sin(aPer.x), c = cos(aPer.x);
    l = vec3(aDir.zw * (uH.xy - R) + aDir.xy * (R - e + e * s), aPer.y * (uH.z - e) + e * c);
    n = vec3(aDir.xy * s, c);
  }
  vec4 w = vec4(uPos + uR * l, 1.);
  vP = (uV * w).xyz; vN = n; vQ = l.xy;
  gl_Position = uPV * w;
}`;
/* el mismo material de la pieza: el centro deja ver; el canto curva la luz */
const F_NODO = CABECERA + SD + `
in vec3 vN, vP; in vec2 vQ;
uniform mat4 uV; uniform mat3 uR; uniform vec4 uH; uniform sampler2D uA; uniform vec2 uRes;
uniform float uAlfa, uBrillo, uMenta, uFuerza, uLod, uVelo;
vec2 borde2(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r, s = vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.);
  if (max(q.x, q.y) > 0.) return s * normalize(max(q, 0.));
  return s * (q.x > q.y ? vec2(1., 0.) : vec2(0., 1.));
}
vec3 estudio(vec3 d){
  vec3 c = mix(vec3(.008, .016, .013), vec3(.14, .18, .165), smoothstep(-.5, .9, d.y + d.x * .25));
  c += BRILLO * (exp(-cuad((d.x - .62) * 7.)) * .75 + exp(-cuad((d.x + .74) * 12.)) * .5);
  return c + vec3(exp(-cuad((d.y - .78) * 7.)) * .6);
}
void main(){
  float R = min(uH.w, min(uH.x, uH.y));
  float s = sd(vQ, uH.xy, R), dentro = max(-s, 0.), px = max(fwidth(s), 1e-5);
  float W = min(min(uH.x, uH.y) * .5, px * 46.);
  float t = clamp(dentro / W, 0., 1.), k = pow(1. - t, 2.2);
  vec2 g = borde2(vQ, uH.xy, R);
  vec3 N = normalize(mat3(uV) * (uR * normalize(vN + vec3(g * k * 1.2 * step(0., vN.z), 0.))));
  vec3 V = normalize(-vP);
  float cara = clamp(abs(dot(N, V)), 0., 1.);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 off = -N.xy * uFuerza * vec2(uRes.y / uRes.x, 1.) * (k * 1.4 + .12);
  vec3 pasa = vec3(textureLod(uA, uv + off * 1.1, uLod).r, textureLod(uA, uv + off, uLod).g, textureLod(uA, uv + off * .9, uLod).b);
  pasa = pasa * 1.26 + BRILLO * (.014 + .035 * uBrillo);
  float lado = dot(g, vec2(-.6, .8));
  float a = mix(clamp(uVelo + .1 * uBrillo, 0., 1.), 1., smoothstep(0., .8, k));
  vec3 rgb = pasa * a * (1. - .2 * exp(-cuad((t - .46) / .17)) * (1. - .5 * abs(lado)));
  /* la cara: un velo en diagonal, como en las piezas de la página */
  float deg = clamp(dot(vQ / uH.xy, vec2(.62, -.78)) * .36 + .5, 0., 1.);
  rgb += BRILLO * (.075 * (1. - smoothstep(0., .52, deg)) + .042 * smoothstep(.64, 1., deg)) * (1. + .8 * uBrillo);
  float fr = .02 + .98 * pow(1. - cara, 3.4);
  rgb += estudio(reflect(-V, N)) * fr * .85;
  /* el filo y la luz que entra por el canto */
  float filo = exp(-cuad((dentro / px - 1.2) / 1.));
  rgb += mix(BRILLO, MENTA, clamp(uBrillo, 0., 1.) * .8) * filo * (.16 + .55 * cuad(lado) + .35 * uBrillo);
  rgb += BRILLO * k * (.13 * cuad(max(lado, 0.)) + .06 * cuad(max(-lado, 0.)) + .018);
  rgb += MENTA * k * uBrillo * .09;
  if (uMenta > 0. && vN.z > .5) {
    float rad = min(uH.x, uH.y) * .15, dd = length(vQ) - rad;
    float cubre = clamp(.5 - dd / max(fwidth(dd), 1e-5), 0., 1.);
    rgb += MENTA * exp(-max(dd, 0.) / (rad * 1.5)) * .3 * uMenta * (1. - cubre);
    rgb = mix(rgb, MENTA, cubre * clamp(uMenta, 0., 1.));
    a = mix(a, 1., cubre * clamp(uMenta, 0., 1.));
  }
  o = vec4(rgb + grano() * a, a) * uAlfa;
}`;

/* ---------- geometría ---------- */
function losa(n = 10, k = 6) {
  const v = [], idx = [], contorno = [];
  for (let c = 0; c < 4; c++) {
    const medio = (c + .5) * Math.PI / 2, sx = Math.sign(Math.cos(medio)), sy = Math.sign(Math.sin(medio));
    for (let i = 0; i <= n; i++) { const a = (c + i / n) * Math.PI / 2; contorno.push([Math.cos(a), Math.sin(a), sx, sy]); }
  }
  const M = contorno.length, anillos = [];
  for (let i = 0; i <= k; i++) anillos.push([i / k * Math.PI / 2, 1]);
  for (let i = 0; i <= k; i++) anillos.push([Math.PI / 2 + i / k * Math.PI / 2, -1]);
  v.push(0, 0, 0, 0, 0, 1, 1);
  for (const [phi, z] of anillos) for (const o of contorno) v.push(...o, phi, z, 0);
  const fondo = v.length / 7; v.push(0, 0, 0, 0, Math.PI, -1, 1);
  const en = (r, i) => 1 + r * M + (i % M);
  for (let i = 0; i < M; i++) idx.push(0, en(0, i), en(0, i + 1));
  for (let r = 0; r < anillos.length - 1; r++) for (let i = 0; i < M; i++) idx.push(en(r, i), en(r + 1, i), en(r + 1, i + 1), en(r, i), en(r + 1, i + 1), en(r, i + 1));
  for (let i = 0; i < M; i++) idx.push(fondo, en(anillos.length - 1, i + 1), en(anillos.length - 1, i));
  return { v: new Float32Array(v), i: new Uint16Array(idx) };
}

/* ---------- matrices (por columnas, como las quiere WebGL) ---------- */
const por4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
/* giro de un nodo: x, luego y, luego z */
export const giro = ([x = 0, y = 0, z = 0]) => {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  return new Float32Array([cz * cy, sz * cy, -sy, cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx, cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx]);
};
export const aplica = (m, [x, y, z]) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];

/* una conexión entre dos puntos, arqueada de lado y en profundidad */
export function arco(a, b, comba = .18, fondo = 0) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], largo = Math.hypot(d[0], d[1]) || 1;
  const n = [-d[1] / largo, d[0] / largo];
  const p = (k) => [a[0] + d[0] * k + n[0] * largo * comba, a[1] + d[1] * k + n[1] * largo * comba, a[2] + d[2] * k + fondo];
  return [a, p(.3), p(.7), b];
}
export const enArco = ([a, b, c, d], t) => { const s = 1 - t; return [0, 1, 2].map((i) => a[i] * s * s * s + 3 * b[i] * s * s * t + 3 * c[i] * s * t * t + d[i] * t * t * t); };

export function crearRed(lienzo, { tope = 1.75 } = {}) {
  const g = lienzo.getContext('webgl2', { alpha: false, antialias: true, depth: false, powerPreference: 'high-performance' });
  if (!g) return null;
  const parte = (tipo, src) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
  const programa = (v, f) => {
    const p = g.createProgram(); g.attachShader(p, parte(g.VERTEX_SHADER, v)); g.attachShader(p, parte(g.FRAGMENT_SHADER, f)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(p)); return null; }
    const lugar = new Map();
    return { p, u: (n) => { let l = lugar.get(n); if (l === undefined) { l = g.getUniformLocation(p, n); lugar.set(n, l); } return l; } };
  };
  /* el humo usa el atributo «a» sin posición fija: es el único, así que cae en 0 */
  const P = { humo: programa(V_LLENO, HUMO), fondo: programa(V_LLENO, F_FONDO), aros: programa(V_AROS, F_AROS), lazo: programa(V_LAZO, F_LAZO), punto: programa(V_PUNTO, F_PUNTO), nodo: programa(V_NODO, F_NODO) };
  if (Object.values(P).some((p) => !p)) return null;

  const vao = (datos, atributos, indices) => {
    const a = g.createVertexArray(); g.bindVertexArray(a);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, datos, g.STATIC_DRAW);
    for (const [i, n, paso, desde] of atributos) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, paso, desde); }
    if (indices) { const e = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, indices, g.STATIC_DRAW); }
    g.bindVertexArray(null); return a;
  };
  const lleno = vao(new Float32Array([-1, -1, 3, -1, -1, 3]), [[0, 2, 0, 0]]);
  const cuad = vao(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2, 0, 0]]);
  const tira = []; for (let i = 0; i <= TRAMOS; i++) tira.push(i / TRAMOS, -1, i / TRAMOS, 1);
  const cinta = vao(new Float32Array(tira), [[0, 2, 0, 0]]);
  const forma = losa();
  const solido = vao(forma.v, [[0, 4, 28, 0], [1, 3, 28, 16]], forma.i);

  const capa = (mapas) => {
    const tex = g.createTexture(), marco = g.createFramebuffer(); let w = 0, h = 0;
    return {
      tex, get w() { return w; }, get h() { return h; },
      preparar(an, al) {
        an = Math.max(2, Math.round(an)); al = Math.max(2, Math.round(al));
        if (an === w && al === h) return;
        w = an; h = al; g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, tex);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
        if (mapas) g.generateMipmap(g.TEXTURE_2D);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mapas ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        g.bindFramebuffer(g.FRAMEBUFFER, marco); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
        g.bindTexture(g.TEXTURE_2D, null);
      },
      usar() { g.bindFramebuffer(g.FRAMEBUFFER, marco); g.viewport(0, 0, w, h); }
    };
  };
  const humo = capa(false), detras = capa(true);

  let med = { w: 2, h: 2, d: 1, cw: 2, ch: 2, x: 0, y: 0 }, calidad = tope, lentos = 0;
  let cam = { z: 10, x: 0, y: 0, gx: 0, gy: 0, sx: 0, sy: 0 }, V = new Float32Array(16), PV = new Float32Array(16);

  function camara(c = {}) {
    cam = { z: 10, x: 0, y: 0, gx: 0, gy: 0, sx: 0, sy: 0, ...c };
    const cx = Math.cos(cam.gx), sx = Math.sin(cam.gx), cy = Math.cos(cam.gy), sy = Math.sin(cam.gy), asp = med.cw / Math.max(1, med.ch);
    /* la vista orbita alrededor del punto que está a «z» de la cámara */
    const rx = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]);
    const ry = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
    const t = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cam.x, -cam.y, 0, 1]);
    const lej = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -cam.z, 1]);
    V = por4(lej, por4(rx, por4(ry, t)));
    const pr = new Float32Array([F / asp, 0, 0, 0, 0, F, 0, 0, -cam.sx, -cam.sy, (LEJOS + CERCA) / (CERCA - LEJOS), -1, 0, 0, 2 * LEJOS * CERCA / (CERCA - LEJOS), 0]);
    PV = por4(pr, V);
  }
  /* de un punto de la pantalla (px del lienzo) al mundo, a la profundidad z, sin giro de cámara */
  const mundo = (x, y, z = 0) => {
    const asp = med.cw / Math.max(1, med.ch), d = cam.z - z;
    return [cam.x + (x / med.cw * 2 - 1 - cam.sx) * d * asp / F, cam.y + (1 - y / med.ch * 2 - cam.sy) * d / F, z];
  };
  const unidad = (z = 0) => 2 * Math.max(.1, cam.z - z) / F / Math.max(1, med.ch);   /* unidades de mundo por px */
  const pantalla = ([x, y, z]) => {
    const w = PV[3] * x + PV[7] * y + PV[11] * z + PV[15];
    return [((PV[0] * x + PV[4] * y + PV[8] * z + PV[12]) / w + 1) / 2 * med.cw, (1 - (PV[1] * x + PV[5] * y + PV[9] * z + PV[13]) / w) / 2 * med.ch, w];
  };

  function medir() {
    const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, calidad), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    med = { w, h, d, cw: Math.max(1, r.width), ch: Math.max(1, r.height), x: r.left, y: r.top };
    return med;
  }

  const textura = (u, tex) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, tex); };

  /* lo que queda detrás del vidrio: fondo, contornos, conexiones e impulsos */
  function atras(e, w, h, d) {
    g.disable(g.BLEND); g.disable(g.CULL_FACE);
    let p = P.fondo; g.useProgram(p.p); textura(0, humo.tex);
    g.uniform1i(p.u('uHumo'), 0); g.uniform2f(p.u('uRes'), w, h); g.uniform2f(p.u('uFund'), ...(e.fundido || [-1, -.5])); g.uniform2f(p.u('uFoco'), ...(e.foco || [.5, .5]));
    g.uniform1f(p.u('uInt'), e.luz ?? 1); g.uniform1f(p.u('uVerde'), e.verde ?? .2); g.uniform1f(p.u('uSuelo'), e.suelo || 0); g.uniform1f(p.u('uVela'), e.vela || 0); g.uniform1f(p.u('uBorde'), e.borde || 0);
    g.bindVertexArray(lleno); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);

    p = P.aros; g.useProgram(p.p); g.uniformMatrix4fv(p.u('uPV'), false, PV); g.uniform1f(p.u('uD'), d); g.bindVertexArray(cuad);
    for (const n of e.nodos) {
      const a = n.aros; if (!a || (a.a <= .002 && !(a.onda >= 0)) || n.alfa === 0) continue;
      const alc = a.alcance, hx = n.h[0], hy = n.h[1];
      g.uniformMatrix3fv(p.u('uR'), false, n.R); g.uniform3f(p.u('uPos'), ...n.p); g.uniform2f(p.u('uTam'), hx + alc, hy + alc);
      g.uniform4f(p.u('uH'), hx, hy, n.h[2], n.r); g.uniform1f(p.u('uAlc'), alc); g.uniform1f(p.u('uPaso'), a.paso); g.uniform1f(p.u('uFase'), a.fase || 0);
      g.uniform1f(p.u('uA'), a.a * (n.alfa ?? 1)); g.uniform1f(p.u('uOnda'), a.onda ?? -1);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }

    p = P.lazo; g.useProgram(p.p); g.uniformMatrix4fv(p.u('uPV'), false, PV); g.uniform2f(p.u('uRes'), w, h); g.uniform1f(p.u('uD'), d); g.bindVertexArray(cinta);
    for (const l of e.enlaces || []) {
      if (l.alfa <= .002 && !(l.pulsos && l.pulsos.length)) continue;
      if (l.crece <= 0) continue;
      g.uniform3fv(p.u('uP[0]'), l.p.flat()); g.uniform1f(p.u('uAncho'), (l.ancho || 7) * d); g.uniform1f(p.u('uAlfa'), l.alfa); g.uniform1f(p.u('uCrece'), l.crece ?? 1);
      const s = l.pulsos || []; g.uniform3f(p.u('uPul'), s[0] ?? -1, s[1] ?? -1, s[2] ?? -1);
      g.drawArrays(g.TRIANGLE_STRIP, 0, (TRAMOS + 1) * 2);
    }

    p = P.punto; g.useProgram(p.p); g.uniformMatrix4fv(p.u('uPV'), false, PV); g.uniform2f(p.u('uRes'), w, h); g.bindVertexArray(cuad);
    const punto = (en, r, alfa, halo, blanco = 0) => { if (alfa <= .002) return; g.uniform1f(p.u('uBlanco'), blanco); g.uniform3f(p.u('uPos'), ...en); g.uniform1f(p.u('uRad'), r * d); g.uniform1f(p.u('uTam'), r * d * 6); g.uniform1f(p.u('uAlfa'), alfa); g.uniform1f(p.u('uHalo'), halo); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    for (const l of e.enlaces || []) for (const t of l.pulsos || []) if (t > 0 && t < Math.min(1, l.crece ?? 1)) punto(enArco(l.p, t), l.radio || 3.4, Math.min(1, t * 9, (1 - t) * 9), .5);
    for (const q of e.puntos || []) punto(q.p, q.r, q.alfa ?? 1, q.halo ?? .4, q.blanco || 0);
  }

  function pintar(e) {
    camara(e.camara);
    const { w, h, d, cw, ch } = med;
    for (const n of e.nodos) { n.R = giro(n.giro || []); const z = V[2] * n.p[0] + V[6] * n.p[1] + V[10] * n.p[2] + V[14]; n.lejos = -z; }

    humo.preparar(cw * .42, ch * .42); humo.usar();
    g.disable(g.BLEND); g.disable(g.CULL_FACE);
    let p = P.humo; g.useProgram(p.p); const q = e.humo || {};
    g.uniform2f(p.u('uRes'), humo.w, humo.h); g.uniform1f(p.u('uT'), q.t || 0); g.uniform2f(p.u('uMouse'), q.mx ?? .5, q.my ?? .5); g.uniform1f(p.u('uAngosto'), q.angosto ? 1 : 0);
    g.bindVertexArray(lleno); g.drawArrays(g.TRIANGLES, 0, 3);

    detras.preparar(w * .5, h * .5);
    textura(1, null); detras.usar(); atras(e, detras.w, detras.h, d * .5);
    textura(1, detras.tex); g.generateMipmap(g.TEXTURE_2D);

    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h);
    atras(e, w, h, d);

    /* los nodos, del más lejano al más cercano; son convexos, basta con ocultar sus caras de atrás */
    g.enable(g.CULL_FACE); g.cullFace(g.BACK);
    p = P.nodo; g.useProgram(p.p); g.uniformMatrix4fv(p.u('uPV'), false, PV); g.uniformMatrix4fv(p.u('uV'), false, V);
    textura(1, detras.tex); g.uniform1i(p.u('uA'), 1); g.uniform2f(p.u('uRes'), w, h); g.bindVertexArray(solido);
    for (const n of [...e.nodos].sort((a, b) => b.lejos - a.lejos)) {
      const alfa = (n.alfa ?? 1) * Math.min(1, Math.max(0, (n.lejos - 1.1) / 2.2));
      if (alfa <= .003 || n.h[0] <= .002) continue;
      const lado = Math.min(n.h[0], n.h[1]) * F / (2 * Math.max(.6, n.lejos));
      g.uniformMatrix3fv(p.u('uR'), false, n.R); g.uniform3f(p.u('uPos'), ...n.p); g.uniform4f(p.u('uH'), n.h[0], n.h[1], n.h[2], n.r);
      g.uniform1f(p.u('uAlfa'), alfa); g.uniform1f(p.u('uBrillo'), n.brillo || 0); g.uniform1f(p.u('uMenta'), n.menta || 0);
      g.uniform1f(p.u('uFuerza'), Math.min(.11, lado * .55)); g.uniform1f(p.u('uLod'), n.borroso || 0); g.uniform1f(p.u('uVelo'), n.velo ?? .07);
      g.drawElements(g.TRIANGLES, forma.i.length, g.UNSIGNED_SHORT, 0);
    }
    g.bindVertexArray(null);
  }

  lienzo.addEventListener('webglcontextlost', (ev) => ev.preventDefault());

  return {
    medir, camara, mundo, unidad, pantalla, pintar,
    get medidas() { return med; },
    /* si el equipo va justo, baja un poco la resolución y se queda ahí; nunca por debajo de 1 */
    ritmo(dt) { if (dt > .034 && dt < .09) { if (++lentos > 40 && calidad > 1) { calidad = Math.max(1, calidad - .25); lentos = 0; } } else lentos = Math.max(0, lentos - 1); }
  };
}
