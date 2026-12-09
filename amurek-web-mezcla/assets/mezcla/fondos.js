/* =========================================================
   AMUREK · mezcla · fondos de la ronda 9 (WebGL). Cada sección cuenta la chispa/neurona de otra manera:
   - actividad (servicios): un mapa de actividad del cerebro hecho de curvas de nivel finísimas sobre la tinta.
     El campo se mueve muy despacio; donde está la atención (mouse o servicio elegido) las curvas se juntan
     alrededor de un foco y se encienden en menta. Muy tenue: lo que se lee son los servicios.
   - chispa (cierre): el menta del cierre es el punto de la marca visto muy de cerca. Su borde baja al footer
     como un arco amplio y de él salen anillos de línea finísima, cada vez más separados, que se alejan y se
     apagan en la tinta: una señal que se propaga. Con el scroll el arco se asienta; el cursor lo atrae apenas.
   ========================================================= */
import { capa, RUIDO } from './gl.js?v=1';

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

/* ---------- cierre ---------- */
const FS_CHISPA = `
uniform vec3 uM;
uniform float uP, uZ;
const vec3 MENTA = vec3(.455, .929, .753);
const vec3 TINTA = vec3(.039);
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float W = uRes.x, H = uRes.y;
  float s = min(uZ * (.2 + .14 * uP), W * (.07 + .04 * uP));
  float yb = H - uZ * .56;
  float R = (W * W * .25 + s * s) / (2. * s);
  vec2 c = vec2(W * .5, yb - R);
  float tira = uM.z * 16. * exp(-pow((p.x - uM.x) / 220., 2.));
  float d = length(p - c) - R - tira;
  float tinta = smoothstep(-.7, .7, d);
  float dd = max(d, 0.);
  float k = log(1. + dd / 26.) * 2.4 - uT * .12;
  float q = abs(k - floor(k + .5));
  float px = q * (26. + dd) / 2.4;
  float anillo = (1. - smoothstep(.3, 1.05, px)) * step(1.5, d);
  float lejos = exp(-dd / (uZ * .5)) * (1. - smoothstep(H - 70., H - 8., p.y));
  float a = anillo * lejos * .38;
  vec3 col = mix(MENTA, TINTA, tinta) + MENTA * a;
  gl_FragColor = vec4(col * tinta, tinta);
}`;

export function chispa(cv, host, { quieto = false } = {}) {
  const st = { mx: -999, x: -999, z: 0, zObj: 0, p: .5 };
  const zona = () => {
    const panel = cv.parentElement, cs = panel && getComputedStyle(panel);
    const pb = cs ? parseFloat(cs.paddingBottom) || 0 : 0;
    return Math.max(160, pb * .9);
  };
  let Z = zona();
  const api = capa(cv, FS_CHISPA, {
    quieto, dprMax: 1.5,
    alPintar: (g, t, dt) => {
      const r = host.getBoundingClientRect();
      const meta = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .5)));
      st.p = quieto ? 1 : st.p + (meta - st.p) * Math.min(1, dt * 3);
      st.x += (st.mx - st.x) * Math.min(1, dt * 5);
      st.z += (st.zObj - st.z) * Math.min(1, dt * 2.5);
      g.f3('uM', st.x, 0, st.z); g.f1('uP', st.p); g.f1('uZ', Z);
    },
  });
  new ResizeObserver(() => { Z = zona(); api.pintar(); }).observe(cv);
  if (!quieto) {
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); st.mx = e.clientX - r.left;
      if (st.zObj === 0) st.x = st.mx;
      st.zObj = e.clientY - r.top > r.height - Z * 1.3 ? 1 : .35;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { st.zObj = 0; });
  }
  return { parar: api.parar };
}
