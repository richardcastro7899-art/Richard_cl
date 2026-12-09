/* =========================================================
   AMUREK · mezcla · fondos de la ronda 8 (WebGL). Cada sección cuenta la neurona de otra manera:
   - axones (servicios): las líneas entre servicios son axones con mielina; en el servicio elegido el impulso
     salta de nodo en nodo (conducción saltatoria). Fondo tinta liso, sin nada más.
   - ritmo (planes): trazos de electroencefalograma que un barrido escribe despacio, como en un monitor,
     en menta profunda muy tenue sobre papel.
   - fibras (cierre): el paso del menta al footer hecho de fibras finas que suben como un grabado en líneas;
     se engrosan hasta volverse tinta, se mecen, se estiran hacia el cursor y por algunas sube una señal.
   ========================================================= */
import { capa, RUIDO } from './gl.js?v=1';

/* ---------- servicios ---------- */
const FS_AXON = `
uniform float uY[6]; uniform float uN, uA, uK, uHead, uPer; uniform vec2 uX;
const vec3 M = vec3(.455, .929, .753);
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float xl = p.x - uX.x, L = uX.y - uX.x;
  if (xl < -4. || xl > L + 4.) { gl_FragColor = vec4(0.); return; }
  float per = uPer, gap = 6.;
  float j = floor(xl / per), fx = xl - j * per;
  float a = 0.;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= uN) break;
    float dy = p.y - uY[i];
    if (abs(dy) > 16.) continue;
    float on = (abs(fi - uA) < .5 || abs(fi - uA - 1.) < .5) ? uK : 0.;
    float head = uHead - (fi > uA + .5 ? 3. : 0.);
    float lit = (head >= j ? exp(-(head - j) * .42) : 0.) * on;
    float th = .5 + .5 * lit;
    float cx = clamp(fx, gap * .5 + th, per - gap * .5 - th);
    float d = length(vec2(fx - cx, dy)) - th;
    float linea = (1. - smoothstep(-.45, .55, d)) * step(0., xl) * step(xl, L);
    float halo = exp(-max(d, 0.) * max(d, 0.) / 14.) * lit * .3 * step(0., xl) * step(xl, L);
    float nx = fx < per * .5 ? fx : fx - per;
    float jn = fx < per * .5 ? j : j + 1.;
    float nodo = exp(-(nx * nx + dy * dy) / 5.) * on * exp(-abs(head - jn) * 2.6) * step(.5, jn);
    a = max(a, linea * (.15 + .78 * lit) + halo + nodo * .9);
  }
  a = clamp(a, 0., 1.);
  gl_FragColor = vec4(M * a, a);
}`;

export function axones(cv, { quieto = false } = {}) {
  const st = { ys: [0, 0, 0, 0, 0, 0], n: 0, x0: 0, x1: 0, act: -1, k: 0, kObj: 0, head: -2, per: 86 };
  const api = capa(cv, FS_AXON, {
    quieto, dprMax: 2,
    alPintar: (g, t, dt) => {
      st.k += (st.kObj - st.k) * Math.min(1, dt * 4);
      const nSeg = Math.ceil((st.x1 - st.x0) / st.per);
      st.head += dt * 7.5; if (st.head > nSeg + 9) st.head = -3;
      g.fv('uY[0]', st.ys); g.f1('uN', st.n); g.f2('uX', st.x0, st.x1);
      g.f1('uA', st.act); g.f1('uK', quieto ? st.kObj : st.k); g.f1('uHead', quieto ? nSeg * .6 : st.head); g.f1('uPer', st.per);
    },
  });
  return {
    lineas(ys, x0, x1) { st.ys = ys.slice(0, 6).concat([0, 0, 0, 0, 0, 0]).slice(0, 6); st.n = Math.min(6, ys.length); st.x0 = x0; st.x1 = x1; st.per = (x1 - x0) < 700 ? 64 : 86; api.pintar(); },
    activar(k, fuerza) { if (k !== st.act) { st.act = k; st.head = -1; } st.kObj = k < 0 ? 0 : fuerza; },
    parar: api.parar,
  };
}

/* ---------- planes ---------- */
const FS_RITMO = `
uniform float uY[5]; uniform float uS, uV;
const vec3 P = vec3(.043, .361, .271);
float onda(float x, float ts, float i){
  float f = x * .011;
  float v = sin(f + i * 1.7 + ts * .9) * .5 + sin(f * 2.7 - i * 1.3 + ts * 1.7) * .26
          + sin(f * 6.3 + i * 2.9 + ts * 3.1) * .12 + sin(f * 13.7 + i * 4.1 - ts * 5.) * .05;
  float env = .4 + .6 * pow(.5 + .5 * sin(ts * .35 + i * 2.1 + x * .0015), 2.);
  return v * env;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float g = mod(uS - p.x, uRes.x);
  float ts = uT - g / uV;
  float a = 0.;
  for (int k = 0; k < 5; k++) {
    float i = float(k);
    if (abs(p.y - uY[k]) > 40.) continue;
    float amp = 15.;
    float y = uY[k] + onda(p.x, ts, i) * amp;
    float y2 = uY[k] + onda(p.x + 1., ts - 1. / uV, i) * amp;
    float d = abs(p.y - y) / sqrt(1. + (y2 - y) * (y2 - y));
    a = max(a, 1. - smoothstep(.3, 1.05, d));
  }
  float fresco = exp(-g / (uRes.x * .4));
  float borra = 1. - smoothstep(uRes.x - 110., uRes.x - 50., g);
  a *= (.1 + .3 * fresco) * borra;
  gl_FragColor = vec4(P * a, a);
}`;

export function ritmo(cv, { quieto = false } = {}) {
  const st = { ys: [0, 0, 0, 0, 0], s: 0, v: 110 };
  const api = capa(cv, FS_RITMO, {
    quieto, dprMax: 2,
    alPintar: (g, t, dt) => {
      st.s = quieto ? g.W * .7 : (st.s + dt * st.v) % Math.max(1, g.W);
      g.fv('uY[0]', st.ys); g.f1('uS', st.s); g.f1('uV', st.v);
    },
  });
  return { lineas(ys) { st.ys = ys.slice(0, 5).concat([-999, -999, -999, -999, -999]).slice(0, 5); api.pintar(); }, parar: api.parar };
}

/* ---------- cierre ---------- */
const FS_FIBRAS = RUIDO + `
uniform vec3 uM;
const vec3 TI = vec3(.039);
const vec3 MB = vec3(.86, 1., .95);
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float sp = uRes.x < 700. ? 7. : 9.;
  float H = uRes.y;
  vec2 dm = p - uM.xy;
  float em = exp(-dot(dm, dm) / (130. * 130.)) * uM.z;
  float sw = sin(p.y * .011 - uT * .7 + p.x * .003) * 1.3 + sin(p.y * .004 + uT * .4 + p.x * .0011) * 2.;
  float qx = p.x - sw - sign(dm.x) * em * 12.;
  float id = floor(qx / sp), xc = (id + .5) * sp, dx = abs(qx - xc);
  float tope = H * .7 + sin(xc * .0042 + uT * .26) * H * .035 + sin(xc * .0016 - uT * .17) * H * .03 + (h1(id) - .5) * H * .045;
  float rx = exp(-pow((xc - uM.x) / 150., 2.));
  tope -= uM.z * rx * clamp((tope - uM.y) * .4, 0., H * .1);
  float v = clamp((p.y - tope) / max(1., H - tope), 0., 1.);
  float w = mix(.9, sp * 1.12, pow(v, 1.45)) * smoothstep(0., 24., p.y - tope);
  float a = (1. - smoothstep(w * .5 - .55, w * .5 + .55, dx)) * step(tope, p.y);
  float sel = step(h1(id + 7.3), .09);
  float sy = H - fract(uT * .16 + h1(id + 2.1)) * (H - tope + 40.);
  float s = sel * exp(-pow((p.y - sy) / 18., 2.)) * smoothstep(.0, .45, v);
  vec3 col = mix(TI, MB, s * .6);
  gl_FragColor = vec4(col * a, a);
}`;

export function fibras(cv, host, { quieto = false } = {}) {
  const st = { mx: -999, my: -999, x: -999, y: -999, z: 0, zObj: 0 };
  const api = capa(cv, FS_FIBRAS, {
    quieto, dprMax: 1.75,
    alPintar: (g, t, dt) => {
      const a = Math.min(1, dt * 6); st.x += (st.mx - st.x) * a; st.y += (st.my - st.y) * a;
      st.z += (st.zObj - st.z) * Math.min(1, dt * 3);
      g.f3('uM', st.x, st.y, st.z);
    },
  });
  if (!quieto) {
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); st.mx = e.clientX - r.left; st.my = e.clientY - r.top;
      if (st.zObj === 0) { st.x = st.mx; st.y = st.my; } st.zObj = 1;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { st.zObj = 0; });
  }
  return { parar: api.parar };
}
