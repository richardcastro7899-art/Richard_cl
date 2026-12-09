/* =========================================================
   AMUREK · mezcla · fondos WebGL
   «El mapa de actividad» (ronda 11): curvas de nivel finísimas, como un mapa de la actividad del cerebro.
   Siempre el mismo trazo (una línea de un pixel, papel muy tenue, menta donde hay actividad); cambia lo que hace:
   - video («Ideas en movimiento»): las curvas rodean el video como el agua a una piedra; cuando llega a su
     lugar, una sola onda recorre el mapa.
   - servicios: donde está la atención las curvas se juntan y se encienden en menta.
   Y «la trama» del cierre (ronda 14): la trama de puntos del cierre original de amurek.com, adaptada a la marca.
   Desde la ronda 14 la entrada tiene su propia escena (constelacion.js) y el proceso, la suya (relieve.js).
   ========================================================= */
import { capa, RUIDO } from './gl.js?v=2';

const M = 'const vec3 M = vec3(.455, .929, .753);\nconst vec3 G = vec3(.96, .96, .95);\n';
/* el trazo común: una curva de un pixel con borde suave; donde se juntan demasiado se desvanecen */
const CURVAS = `
float curvas(float f, float gr, float N){
  float v = f * N, q = abs(v - floor(v + .5));
  float esp = 1. / (N * max(gr, 1e-6));
  return (1. - smoothstep(.3, 1.1, q * esp)) * smoothstep(3., 9., esp);
}
`;

/* ---------- servicios ---------- */
const FS_ACTIVIDAD = RUIDO + `
uniform vec4 uF;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
float campo(vec2 q){
  vec2 s = q / vec2(640., 520.);
  float f = fbm(s + vec2(uT * .010, -uT * .007)) * 1.15;
  vec2 d = (q - uF.xy) / vec2(380., 240.);
  return f + uF.z * .42 * exp(-dot(d, d));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float f = campo(p), fx = campo(p + vec2(1.5, 0.)), fy = campo(p + vec2(0., 1.5));
  float gr = max(length(vec2(fx - f, fy - f)) / 1.5, 1e-5);
  float N = 14.;
  float v = f * N, q = abs(v - floor(v + .5));
  float px = q / (N * gr);
  float linea = 1. - smoothstep(.25, 1.05, px);
  vec2 d = (p - uF.xy) / vec2(420., 260.);
  float cerca = exp(-dot(d, d)) * uF.z;
  float bordes = smoothstep(0., 140., p.y) * smoothstep(0., 140., uRes.y - p.y);
  float a = linea * (.055 + .2 * cerca) * bordes;
  vec3 c = mix(G, M, smoothstep(.05, .6, cerca));
  gl_FragColor = vec4(c * a, a);
}`;

export function actividad(cv, { quieto = false } = {}) {
  const st = { x: -1, y: 0, z: 0, ox: 0, oy: 0, oz: 0 };
  const api = capa(cv, FS_ACTIVIDAD, {
    quieto, dprMax: 1,
    alPintar: (g, t, dt) => {
      if (st.x < 0) { st.x = st.ox; st.y = st.oy; }
      const k = quieto ? 1 : Math.min(1, dt * 2.2);
      st.x += (st.ox - st.x) * k; st.y += (st.oy - st.y) * k; st.z += (st.oz - st.z) * Math.min(1, quieto ? 1 : dt * 1.5);
      g.gl.uniform4f(g.U('uF'), st.x, st.y, st.z, 0);
    },
  });
  return {
    foco(x, y, z) { st.ox = x; st.oy = y; st.oz = z; if (quieto) api.pintar(); },
    parar: api.parar,
  };
}

/* ---------- video («Ideas en movimiento») ----------
   El video es una piedra en el agua: el mapa se levanta a su alrededor y las curvas corren paralelas a su borde. */
const FS_VIDEO = RUIDO + CURVAS + M + `
uniform vec4 uB;
uniform vec4 uL;
float caja(vec2 p){
  vec2 c = uB.xy + uB.zw * .5, q = abs(p - c) - uB.zw * .5 + uL.x;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uL.x;
}
float campo(vec2 q){
  float f = fbm(q / 600. + vec2(uT * .010, -uT * .007)) * .9;
  return f + 1.1 / (1. + max(caja(q), 0.) / 170.);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float f = campo(p), fx = campo(p + vec2(1.5, 0.)), fy = campo(p + vec2(0., 1.5));
  float gr = length(vec2(fx - f, fy - f)) / 1.5;
  float l = curvas(f, gr, 10.);
  float d = max(caja(p), 0.);
  float cerca = exp(-d / 240.);
  float dw = d - uL.z;
  float onda = exp(-dw * dw / 2200.) * uL.w;
  float a = l * (.06 + .14 * cerca + .4 * onda) * uL.y;
  vec3 c = mix(G, M, clamp(cerca * .35 + onda, 0., 1.));
  gl_FragColor = vec4(c * a, a);
}`;

export function video(cv, { quieto = false } = {}) {
  const st = { x: 0, y: 0, w: 0, h: 0, r: 24, luz: 0, onda: -1 };
  const api = capa(cv, FS_VIDEO, {
    quieto, dprMax: 1.25,
    alPintar: (g, t, dt) => {
      let o = 0, f = 0;
      if (st.onda >= 0) { st.onda += dt; o = st.onda * 520; f = Math.max(0, 1 - st.onda / 2.6); if (f <= 0) st.onda = -1; }
      g.gl.uniform4f(g.U('uB'), st.x, st.y, st.w, st.h);
      g.gl.uniform4f(g.U('uL'), st.r, st.luz, o, f * .9);
    },
  });
  return {
    caja(x, y, w, h, r) { Object.assign(st, { x, y, w, h, r }); },
    luz(v) { st.luz = v; if (quieto) api.pintar(); },
    onda() { st.onda = 0; },
    parar: api.parar,
  };
}

/* ---------- cierre (ronda 14): «la trama» ----------
   Pedido del usuario: el fondo del cierre de la web original de amurek.com, adaptado a la marca. Es una trama de
   medios tonos: sobre la menta, puntos de tinta (el punto de la marca) que crecen hacia abajo hasta juntarse en la
   tinta del footer, así el cierre y el footer son una sola pieza. Detrás del texto, solo una trama finísima.
   El borde de la trama ondula muy despacio; cada tanto la cruza un pulso, como un impulso por una neurona, y bajo el
   cursor los puntos crecen como bajo una lupa. Cada punto tiene un solo tamaño (se mide en su centro): por eso se ve
   como una trama impresa y no como un degradado.
   uY = dónde empieza a crecer y dónde ya es tinta (px del panel); uG = el paso de la trama; uM = cursor y fuerza. */
const FS_CIERRE = M + `
uniform vec2 uY;
uniform vec3 uM;
uniform float uG;
const vec3 T = vec3(.039);
float tam(vec2 c){
  float v = (c.y - uY.x) / max(uY.y - uY.x, 1.);
  float ola = sin(c.x * .0052 + uT * .32) * .07 + sin(c.x * .0021 - uT * .21 + c.y * .004) * .05;
  float px = mod(uT * 110., uRes.x + 900.) - 450.;
  float pul = exp(-(c.x - px) * (c.x - px) / 29000.) * .09 * smoothstep(-.3, .2, v);
  float k = smoothstep(0., 1.04, v + ola + pul);
  float d = length(c - uM.xy);
  return max(k, uM.z * pow(max(0., 1. - d / 190.), 2.) * .55 * smoothstep(uY.x - 140., uY.x + 40., c.y));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float g = uG, rmax = g * .74, j0 = floor(p.y / g), cob = 0., fina = 0.;
  for (int dj = -1; dj <= 1; dj++) {
    float j = j0 + float(dj), off = mod(j, 2.) * g * .5, i0 = floor((p.x - off) / g);
    for (int di = -1; di <= 1; di++) {
      vec2 c = vec2((i0 + float(di)) * g + off + g * .5, j * g + g * .5);
      float k = tam(c), d = length(p - c);
      if (k < .035) fina = max(fina, clamp((.8 - d) * uDpr + .5, 0., 1.));
      else cob = max(cob, clamp((rmax * k - d) * uDpr + .5, 0., 1.));
    }
  }
  gl_FragColor = vec4(mix(M, T, max(cob, fina * .16)), 1.);
}`;

export function cierreTrama(cv, host, { quieto = false } = {}) {
  const texto = host.querySelector('.cta3__in');
  const m = { x: -9999, y: -9999, z: 0, ox: -9999, oy: -9999, oz: 0 };
  if (!quieto) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); m.ox = e.clientX - r.left; m.oy = e.clientY - r.top;
      m.oz = m.ox >= 0 && m.oy >= 0 && m.ox <= r.width && m.oy <= r.height ? 1 : 0;
    }, { passive: true });
  }
  const api = capa(cv, FS_CIERRE, {
    quieto, dprMax: 1.5,
    alPintar: (g, t, dt) => {
      const H = g.H, movil = g.W < 700, paso = movil ? 12 : 16;
      const fin = texto ? texto.getBoundingClientRect().bottom - cv.getBoundingClientRect().top : H * .5;
      if (m.x < -9000) { m.x = m.ox; m.y = m.oy; }
      const k = Math.min(1, (dt || 0) * 5); m.x += (m.ox - m.x) * k; m.y += (m.oy - m.y) * k;
      m.z += (m.oz - m.z) * Math.min(1, (dt || 0) * 2.5);
      g.f2('uY', Math.min(fin + (movil ? 8 : 4), H * .72), H + paso * .6); g.f1('uG', paso); g.f3('uM', m.x, m.y, m.z);
    },
  });
  return { parar: api.parar };
}
