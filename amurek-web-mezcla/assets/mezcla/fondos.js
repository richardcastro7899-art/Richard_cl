/* =========================================================
   AMUREK · mezcla · «el mapa de actividad» (WebGL). Desde la ronda 11 es el único fondo animado de la web:
   curvas de nivel finísimas, como un mapa de la actividad del cerebro, que cuentan la historia de la chispa.
   Siempre el mismo trazo (una línea de un pixel, papel muy tenue, menta donde hay actividad); cambia lo que hace:
   - entrada: nace de un solo punto menta como ondas en el agua; aparecen otras ideas y sus curvas se unen;
     al entrar, el mapa se abre (se acerca a la chispa) y deja ver la portada.
   - video («Ideas en movimiento»): las curvas rodean el video como el agua a una piedra; cuando llega a su
     lugar, una sola onda recorre el mapa.
   - servicios: donde está la atención las curvas se juntan y se encienden en menta.
   - cierre: todas las curvas se juntan en la chispa; al bajar, la chispa desciende hacia el footer y se apaga.
   ========================================================= */
import { capa, RUIDO } from './gl.js?v=1';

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

/* ---------- entrada ----------
   Hasta seis centros (ideas). Cada uno hunde el mapa como un embudo, así sus curvas se aprietan hacia él;
   cuando dos están cerca, sus curvas se unen. Todo en fracciones de la pantalla para que GSAP lo anime. */
const FS_ENTRADA = RUIDO + CURVAS + M + `
uniform vec4 uC[6];
uniform vec4 uV, uO, uS;
uniform vec3 uZ;
uniform float uA, uRu, uE;
float campo(vec2 q){
  float f = fbm(q / (560. * uE) + vec2(uT * .012, -uT * .008)) * uRu;
  for (int i = 0; i < 6; i++) f += uC[i].z / (1. + length(q - uC[i].xy) / max(uC[i].w, 1.));
  return f;
}
void main(){
  vec2 s = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 p = uZ.xy + (s - uZ.xy) / uZ.z;
  float f = campo(p), fx = campo(p + vec2(1.5, 0.)), fy = campo(p + vec2(0., 1.5));
  float gr = length(vec2(fx - f, fy - f)) / 1.5 / uZ.z;
  float l = curvas(f, gr, 9.);
  float rev = 1. - smoothstep(uV.z - uV.w, uV.z + uV.w, length(s - uV.xy));
  float dw = length(s - uO.xy) - uO.z;
  float onda = exp(-dw * dw / 2600.) * uO.w;
  float cerca = 0.;
  for (int i = 0; i < 6; i++) { vec2 d = (p - uC[i].xy) / (uC[i].w * 2.2 + 1.); cerca += min(uC[i].z, 1.) * exp(-dot(d, d)); }
  cerca = clamp(cerca, 0., 1.);
  float a = l * rev * (.085 + .2 * cerca + .45 * onda) * uA;
  vec3 c = mix(G, M, clamp(cerca * .7 + onda, 0., 1.));
  float pt = (1. - smoothstep(uS.z - .9, uS.z + .9, length(s - uS.xy))) * uS.w;
  for (int i = 1; i < 6; i++) {
    vec2 cs = uZ.xy + (uC[i].xy - uZ.xy) * uZ.z;
    pt = max(pt, (1. - smoothstep(1.7, 3.1, length(s - cs))) * clamp(uC[i].z * 1.3, 0., 1.) * .75 * uA);
  }
  gl_FragColor = vec4(c * a * (1. - pt) + M * pt, a * (1. - pt) + pt);
}`;

export function entrada(cv, { quieto = false } = {}) {
  const u = {
    centros: Array.from({ length: 6 }, () => ({ x: .5, y: .42, peso: 0, r: .16 })),
    rev: .06, onda: { r: 0, f: 0 }, chispa: { x: .5, y: .42, t: 5, a: 0, late: 0 }, zoom: 1, a: 1, ruido: .3,
  };
  const C = new Float32Array(24);
  const api = capa(cv, FS_ENTRADA, {
    quieto, dprMax: 1.5,
    alPintar: (g, t) => {
      const W = g.W, H = g.H, m = Math.min(W, H), dg = Math.hypot(W, H);
      u.centros.forEach((c, i) => { C[i * 4] = c.x * W; C[i * 4 + 1] = c.y * H; C[i * 4 + 2] = c.peso; C[i * 4 + 3] = c.r * m; });
      g.gl.uniform4fv(g.U('uC'), C);
      const sx = u.chispa.x * W, sy = u.chispa.y * H;
      g.gl.uniform4f(g.U('uV'), sx, sy, u.rev * dg, 40 + u.rev * dg * .25);
      g.gl.uniform4f(g.U('uO'), sx, sy, u.onda.r * dg, u.onda.f);
      g.gl.uniform4f(g.U('uS'), sx, sy, u.chispa.t * (1 + Math.sin(t * 2.2) * .14 * u.chispa.late), u.chispa.a);
      g.f3('uZ', sx, sy, u.zoom); g.f1('uA', u.a); g.f1('uRu', u.ruido); g.f1('uE', Math.max(.55, Math.min(1, m / 900)));
    },
  });
  return { u, pintar: api.pintar, parar: api.parar };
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

/* ---------- cierre ----------
   Todas las curvas se juntan en la chispa (un embudo suave). Al bajar hacia el footer, la chispa desciende
   y el mapa se apaga en la tinta, que sigue sin corte en el footer. El cursor la atrae apenas. */
const FS_CIERRE = RUIDO + CURVAS + M + `
uniform vec4 uS;
uniform float uP;
float campo(vec2 q){
  return fbm(q / 620. + vec2(uT * .010, -uT * .006)) * .8 + 1.45 / (1. + length(q - uS.xy) / (150. * uS.z));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float f = campo(p), fx = campo(p + vec2(1.5, 0.)), fy = campo(p + vec2(0., 1.5));
  float gr = length(vec2(fx - f, fy - f)) / 1.5;
  float l = curvas(f, gr, 10.);
  float dS = length(p - uS.xy);
  float cerca = exp(-dS / (260. * uS.z));
  float bordes = smoothstep(0., 120., p.y) * (1. - smoothstep(uRes.y - 200., uRes.y - 10., p.y));
  float a = l * (.065 + .2 * cerca) * bordes * (1. - uP * .55);
  vec3 c = mix(G, M, clamp(cerca * .85, 0., 1.));
  float pt = (1. - smoothstep(uS.w - .9, uS.w + .9, dS)) * (1. - smoothstep(uRes.y - 60., uRes.y, uS.y));
  gl_FragColor = vec4(c * a * (1. - pt) + M * pt, a * (1. - pt) + pt);
}`;

export function chispa(cv, host, { quieto = false } = {}) {
  const st = { p: quieto ? .35 : 0, mx: 0, ox: 0 };
  const texto = host.querySelector('.cta3__in');
  const api = capa(cv, FS_CIERRE, {
    quieto, dprMax: 1.25,
    alPintar: (g, t, dt) => {
      const W = g.W, H = g.H, movil = W < 700;
      const r = host.getBoundingClientRect();
      const meta = Math.min(1, Math.max(0, (innerHeight * .55 - r.top) / (r.height + innerHeight * .2)));
      if (!quieto) st.p += (meta - st.p) * Math.min(1, dt * 3);
      st.ox += (st.mx - st.ox) * Math.min(1, (dt || 1) * 2.5);
      /* en escritorio la chispa baja por el claro entre el título y la lista; en el teléfono, por el claro bajo el texto */
      let x = W * .645 + st.ox, y = H * (.22 + .72 * st.p);
      if (movil) {
        const lib = texto ? Math.min(H - 70, texto.getBoundingClientRect().bottom - cv.getBoundingClientRect().top + 80) : H * .7;
        x = W * .5; y = lib + (H - 20 - lib) * st.p;
      }
      g.gl.uniform4f(g.U('uS'), x, y, movil ? .62 : 1, 5);
      g.f1('uP', st.p);
    },
  });
  if (!quieto) {
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rc = cv.getBoundingClientRect();
      st.mx = Math.max(-1, Math.min(1, (e.clientX - rc.left) / rc.width * 2 - 1)) * 36;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { st.mx = 0; });
  }
  return { parar: api.parar };
}
