/* =========================================================
   AMUREK · mezcla · «el mapa de actividad» (WebGL). Desde la ronda 11 es el único fondo animado de la web:
   curvas de nivel finísimas, como un mapa de la actividad del cerebro, que cuentan la historia de la chispa.
   Siempre el mismo trazo (una línea de un pixel, papel muy tenue, menta donde hay actividad); cambia lo que hace:
   - entrada: nace de un solo punto menta como ondas en el agua; aparecen otras ideas y sus curvas se unen (un pulso
     menta recorre la unión); en «Así nace una marca» las curvas toman la forma exacta del isotipo y la chispa pasa a
     ser su punto (ronda 12); al entrar, el mapa se abre con un destello menta y deja ver la portada.
   - video («Ideas en movimiento»): las curvas rodean el video como el agua a una piedra; cuando llega a su
     lugar, una sola onda recorre el mapa.
   - servicios: donde está la atención las curvas se juntan y se encienden en menta.
   - proceso (ronda 12): las mismas curvas cambian de forma con cada etapa: la chispa, ideas que se unen, el isotipo
     exacto y una cresta que sube.
   - planes (ronda 12): el mapa más quieto, con un foco por plan que se enciende al elegirlo.
   - cierre (ronda 12): la menta de la marca se deshace en líneas de grabado hasta la tinta del footer.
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

/* el isotipo de AMUREK exacto, como distancia con signo (en unidades del SVG original; negativa dentro).
   Trazo: M147.24,198.53 A56.085 56.085 0 1 1 186.66,144.97 V201.06 H160.54 V144.97 A29.965 29.965 0 1 0 147.24,169.88 Z
   Su caja tiene el centro en el del círculo, (130.575, 144.97), y mide 112.17 de alto; el punto es un círculo de
   radio 13.06 en ese mismo centro. */
const ISO = `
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
/* el hueco del isotipo (alrededor del punto) y la ranura bajo él: ahí no se dibujan curvas */
float huecoIso(vec2 p){
  bool h = (length(p - IC) < 29.965 && !(p.y > 144.97 && p.x > 147.24)) || (p.x > 147.24 && p.x < 160.54 && p.y > 144.97 && p.y < 201.06);
  return h ? 1. : 0.;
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
   cuando dos están cerca, sus curvas se unen y un pulso menta recorre la unión (uK, uno por idea).
   uI lleva el mapa a la forma del isotipo exacto, centrado en la chispa, que crece hasta ser su punto.
   uD es el destello menta de la salida; uM, el cursor, que atrae apenas las curvas. Todo en fracciones de la
   pantalla para que GSAP lo anime. */
const FS_ENTRADA = RUIDO + CURVAS + M + ISO + `
uniform vec4 uC[6];
uniform float uK[6];
uniform vec4 uV, uO, uS, uM;
uniform vec3 uZ;
uniform float uA, uRu, uE, uI, uKi, uD;
float base(vec2 q){ return fbm(q / (560. * uE) + vec2(uT * .012, -uT * .008)) * uRu + uM.z * .3 / (1. + length(q - uM.xy) / 160.); }
float centros(vec2 q){
  float f = 0.;
  for (int i = 0; i < 6; i++) f += uC[i].z / (1. + length(q - uC[i].xy) / max(uC[i].w, 1.));
  return f;
}
float sdfIso(vec2 q){ return iso(IC + (q - uS.xy) / uKi) * uKi; }
float campo(vec2 q){
  float f = base(q);
  if (uI < .999) f += centros(q) * (1. - uI);
  if (uI > .001) f += uI * 1.3 / (1. + max(sdfIso(q), 0.) / (uKi * 42.));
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
  float cerca = 0., pulso = 0.;
  for (int i = 0; i < 6; i++) {
    vec2 d = (p - uC[i].xy) / (uC[i].w * 2.2 + 1.); cerca += min(uC[i].z, 1.) * exp(-dot(d, d));
    if (i > 0 && uK[i] > 0. && uK[i] < 1.4) {
      vec2 a = uC[0].xy, ab = uC[i].xy - a; float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1.), 0., 1.);
      float dl = length(p - a - ab * h), u = h - uK[i];
      pulso += exp(-dl * dl / 9000.) * exp(-u * u / .03) * (1. - smoothstep(1., 1.4, uK[i]));
    }
  }
  float di = 1e5;
  if (uI > .001) {
    /* dentro del isotipo, en su hueco y pegado a su borde no hay curvas: el contorno exacto queda solo */
    di = sdfIso(p); cerca = mix(cerca, exp(-max(di, 0.) / (uKi * 70.)), uI);
    l *= 1. - uI * max(huecoIso(IC + (p - uS.xy) / uKi), 1. - smoothstep(5., 14., di * uZ.z));
  }
  cerca = clamp(cerca, 0., 1.); pulso = clamp(pulso, 0., 1.);
  float a = l * rev * (.12 + .3 * cerca + .5 * onda + 1.1 * pulso + .5 * uD) * uA;
  vec3 c = mix(G, M, clamp(cerca * .8 + onda + pulso + uD, 0., 1.));
  /* el contorno exacto del isotipo, nítido, en papel */
  float borde = (1. - smoothstep(.45, 1.25, abs(di) * uZ.z)) * uI * uA;
  vec3 col = c * a * (1. - borde) + G * .92 * borde;
  float al = a * (1. - borde) + .92 * borde;
  float pt = (1. - smoothstep(uS.z - .9, uS.z + .9, length(s - uS.xy))) * uS.w;
  for (int i = 1; i < 6; i++) {
    vec2 cs = uZ.xy + (uC[i].xy - uZ.xy) * uZ.z;
    pt = max(pt, (1. - smoothstep(1.7, 3.1, length(s - cs))) * clamp(uC[i].z * 1.3, 0., 1.) * .75 * uA * (1. - uI));
  }
  gl_FragColor = vec4(col * (1. - pt) + M * pt, al * (1. - pt) + pt);
}`;

export function entrada(cv, { quieto = false } = {}) {
  const u = {
    centros: Array.from({ length: 6 }, () => ({ x: .5, y: .42, peso: 0, r: .16 })),
    puentes: Array.from({ length: 6 }, () => ({ k: -1 })),
    rev: .06, onda: { r: 0, f: 0 }, chispa: { x: .5, y: .42, t: 5, a: 0, late: 0 }, zoom: 1, a: 1, ruido: .3, iso: 0, destello: 0,
  };
  const C = new Float32Array(24), K = new Float32Array(6), mouse = { x: 0, y: 0, z: 0, oz: 0 };
  const api = capa(cv, FS_ENTRADA, {
    quieto, dprMax: 1.5,
    alPintar: (g, t, dt) => {
      const W = g.W, H = g.H, m = Math.min(W, H), dg = Math.hypot(W, H);
      u.centros.forEach((c, i) => { C[i * 4] = c.x * W; C[i * 4 + 1] = c.y * H; C[i * 4 + 2] = c.peso; C[i * 4 + 3] = c.r * m; });
      u.puentes.forEach((b, i) => { K[i] = b.k; });
      g.gl.uniform4fv(g.U('uC'), C); g.fv('uK', K);
      const sx = u.chispa.x * W, sy = u.chispa.y * H;
      /* el isotipo: alto = la mitad del ancho en el teléfono, un tercio del alto en escritorio */
      const ki = Math.min(W * .5, H * .34) / 112.17;
      const radio = u.chispa.t * (1 + Math.sin(t * 2.2) * .14 * u.chispa.late);
      g.gl.uniform4f(g.U('uV'), sx, sy, u.rev * dg, 40 + u.rev * dg * .25);
      g.gl.uniform4f(g.U('uO'), sx, sy, u.onda.r * dg, u.onda.f);
      g.gl.uniform4f(g.U('uS'), sx, sy, radio + (13.06 * ki - radio) * u.iso, u.chispa.a);
      mouse.z += (mouse.oz - mouse.z) * Math.min(1, (dt || 0) * 2);
      g.gl.uniform4f(g.U('uM'), mouse.x, mouse.y, mouse.z * (1 - u.iso), 0);
      g.f3('uZ', sx, sy, u.zoom); g.f1('uA', u.a); g.f1('uRu', u.ruido); g.f1('uE', Math.max(.55, Math.min(1, m / 900)));
      g.f1('uI', u.iso); g.f1('uKi', ki); g.f1('uD', u.destello);
    },
  });
  if (!quieto) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.oz = 1;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.oz = 0; });
  }
  return { u, pintar: api.pintar, parar: api.parar };
}

/* ---------- proceso (ronda 12) ----------
   Las mismas curvas cambian de forma con cada etapa; uW lleva el peso de cada una (dos a la vez en el cambio):
     Pensamos: la chispa y sus primeras ondas.
     Conectamos: aparecen cuatro ideas más (tu público) y sus curvas se unen a la tuya.
     Damos forma: las curvas toman el isotipo exacto; su contorno nítido en papel y la chispa como su punto.
     Lanzamos: las curvas se estiran en una cresta que sube; la curva nítida sobre una base y la chispa al final.
   uG = centro (x, y), S = lado de la escena, K = escala del isotipo. Sin puntos brillantes ni halos. */
const FS_PROCESO = RUIDO + CURVAS + M + ISO + `
uniform vec4 uW, uS, uG;
float S, K; vec2 C;
float base(vec2 q){ return fbm(q / 430. + vec2(uT * .012, -uT * .008)) * .3; }
float emb(vec2 q, vec2 c, float r){ return 1. / (1. + length(q - c) / r); }
float f1(vec2 q){
  return 1.15 * emb(q, C, S * .1) + .7 * emb(q, C + S * vec2(-.3, -.21), S * .07) + .7 * emb(q, C + S * vec2(.31, -.15), S * .07)
       + .6 * emb(q, C + S * vec2(-.21, .25), S * .06) + .65 * emb(q, C + S * vec2(.26, .24), S * .06);
}
float sdfI(vec2 q){ return iso(IC + (q - C) / K) * K; }
vec2 pc(float t){ return C + S * vec2(-.4 + .8 * t, .27 - .56 * pow(t, 2.2)); }
/* distancia a la curva de crecimiento (20 tramos) y cuánto se ha avanzado en x (0 al inicio, 1 en la chispa);
   el avance se mide en x y no en el punto más cercano, para que el campo no tenga saltos */
vec2 dCurva(vec2 q){
  float md = 1e5; vec2 a = pc(0.);
  for (int i = 1; i <= 20; i++) {
    vec2 b = pc(float(i) / 20.), ba = b - a, qa = q - a;
    md = min(md, length(qa - ba * clamp(dot(qa, ba) / dot(ba, ba), 0., 1.)));
    a = b;
  }
  return vec2(md, clamp((q.x - C.x) / (.8 * S) + .5, 0., 1.));
}
float campo(vec2 q){
  float f = base(q);
  if (uW.x > .001) f += uW.x * 1.5 * emb(q, C, S * .1);
  if (uW.y > .001) f += uW.y * f1(q);
  if (uW.z > .001) f += uW.z * 1.3 / (1. + max(sdfI(q), 0.) / (K * 42.));
  if (uW.w > .001) { vec2 c = dCurva(q); f += uW.w * (.5 + c.y) / (1. + c.x / (S * .11)); }
  return f;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  C = uG.xy; S = uG.z; K = uG.w;
  float f = campo(p), fx = campo(p + vec2(1.5, 0.)), fy = campo(p + vec2(0., 1.5));
  float gr = length(vec2(fx - f, fy - f)) / 1.5;
  float l = curvas(f, gr, 9.);
  float cerca = uW.x * exp(-length(p - C) / (S * .16));
  if (uW.y > .001) {
    float cc = exp(-length(p - C) / (S * .16));
    cc = max(cc, .8 * exp(-length(p - C - S * vec2(-.3, -.21)) / (S * .09)));
    cc = max(cc, .8 * exp(-length(p - C - S * vec2(.31, -.15)) / (S * .09)));
    cc = max(cc, .8 * exp(-length(p - C - S * vec2(-.21, .25)) / (S * .08)));
    cc = max(cc, .8 * exp(-length(p - C - S * vec2(.26, .24)) / (S * .08)));
    cerca += uW.y * cc;
  }
  float nitido = 0.;
  if (uW.z > .001) {
    float di = sdfI(p);
    cerca += uW.z * exp(-max(di, 0.) / (K * 70.));
    l *= 1. - uW.z * max(huecoIso(IC + (p - C) / K), 1. - smoothstep(5., 14., di));
    nitido = max(nitido, (1. - smoothstep(.45, 1.25, abs(di))) * uW.z * uW.z);
  }
  if (uW.w > .001) {
    vec2 c = dCurva(p);
    cerca += uW.w * exp(-c.x / (S * .12)) * (.35 + .65 * c.y);
    l *= 1. - uW.w * (1. - smoothstep(4., 12., c.x));
    nitido = max(nitido, (1. - smoothstep(.45, 1.25, c.x)) * uW.w * uW.w);
    /* la base, recta y tenue */
    float yb = C.y + .27 * S, x0 = C.x - .43 * S, x1 = C.x + .43 * S;
    float bs = (1. - smoothstep(.45, 1.2, abs(p.y - yb))) * step(x0, p.x) * step(p.x, x1);
    nitido = max(nitido, bs * .28 * uW.w * uW.w);
  }
  cerca = clamp(cerca, 0., 1.);
  float borde = smoothstep(0., 60., p.x) * smoothstep(0., 60., uRes.x - p.x) * smoothstep(0., 50., p.y) * smoothstep(0., 50., uRes.y - p.y);
  float a = l * borde * (.12 + .32 * cerca);
  vec3 c = mix(G, M, clamp(cerca * .85, 0., 1.));
  vec3 col = c * a * (1. - nitido) + G * .92 * nitido;
  float al = a * (1. - nitido) + .92 * nitido;
  /* la chispa y, al conectar, las otras ideas */
  float pt = (1. - smoothstep(uS.z - .9, uS.z + .9, length(p - uS.xy))) * uS.w;
  if (uW.y > .001) {
    float o = 0.;
    o = max(o, 1. - smoothstep(1.7, 3.1, length(p - C - S * vec2(-.3, -.21))));
    o = max(o, 1. - smoothstep(1.7, 3.1, length(p - C - S * vec2(.31, -.15))));
    o = max(o, 1. - smoothstep(1.7, 3.1, length(p - C - S * vec2(-.21, .25))));
    o = max(o, 1. - smoothstep(1.7, 3.1, length(p - C - S * vec2(.26, .24))));
    pt = max(pt, o * .8 * uW.y);
  }
  gl_FragColor = vec4(col * (1. - pt) + M * pt, al * (1. - pt) + pt);
}`;

export function proceso(cv, { quieto = false } = {}) {
  const st = { P: 0 };
  let geo = { cx: 0, cy: 0, S: 0, K: 1 };
  const api = capa(cv, FS_PROCESO, {
    quieto, dprMax: 1.25,
    alPintar: (g) => {
      const W = g.W, H = g.H, S = Math.min(W, H) * .94, K = S * .6 / 112.17, cx = W / 2, cy = H / 2;
      geo = { cx, cy, S, K };
      const w = [0, 1, 2, 3].map((k) => Math.max(0, 1 - Math.abs(st.P - k)));
      g.gl.uniform4f(g.U('uW'), w[0], w[1], w[2], w[3]);
      g.gl.uniform4f(g.U('uG'), cx, cy, S, K);
      /* la chispa viaja: al centro, crece hasta ser el punto del isotipo y termina en la punta de la curva */
      const ex = cx + .4 * S, ey = cy - .29 * S;
      const x = cx * (w[0] + w[1] + w[2]) + ex * w[3], y = cy * (w[0] + w[1] + w[2]) + ey * w[3];
      const r = 5 * (w[0] + w[1] + w[3]) + 13.06 * K * w[2];
      g.gl.uniform4f(g.U('uS'), x, y, r, 1);
    },
  });
  return {
    etapa(P) { if (Math.abs(P - st.P) < 1e-4) return; st.P = P; if (quieto) api.pintar(); },
    geo: () => geo,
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

/* ---------- planes (ronda 12) ----------
   El mapa en su versión más quieta, con un foco por plan, en su botón: al elegir un plan (el mouse encima, o en el
   teléfono el plan que llega al centro) sus curvas se juntan y se tiñen de menta; el otro descansa. Las curvas se
   apagan detrás de cada texto (uQ: hasta doce cajas de texto, en px de la sección), así nada vivo queda bajo lo que se lee. */
const FS_PLANES = RUIDO + CURVAS + M + `
uniform vec4 uF0, uF1;
uniform vec4 uQ[12];
float campo(vec2 q){
  float f = fbm(q / vec2(640., 520.) + vec2(uT * .008, -uT * .006)) * 1.1;
  vec2 a = (q - uF0.xy) / vec2(300., 190.), b = (q - uF1.xy) / vec2(300., 190.);
  return f + uF0.z * .45 * exp(-dot(a, a)) + uF1.z * .45 * exp(-dot(b, b));
}
float caja(vec2 p, vec4 r){ vec2 q = abs(p - r.xy - r.zw * .5) - r.zw * .5; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float f = campo(p), fx = campo(p + vec2(1.5, 0.)), fy = campo(p + vec2(0., 1.5));
  float gr = max(length(vec2(fx - f, fy - f)) / 1.5, 1e-5);
  float l = curvas(f, gr, 13.);
  vec2 a = (p - uF0.xy) / vec2(340., 220.), b = (p - uF1.xy) / vec2(340., 220.);
  float cerca = clamp(uF0.z * exp(-dot(a, a)) + uF1.z * exp(-dot(b, b)), 0., 1.);
  float claro = 1.;
  for (int i = 0; i < 12; i++) if (uQ[i].z > 0.) claro = min(claro, smoothstep(0., 26., caja(p, uQ[i] + vec4(-14., -10., 28., 20.))));
  float bordes = smoothstep(0., 120., p.y) * smoothstep(0., 120., uRes.y - p.y);
  float al = l * (.06 + .24 * cerca * cerca) * bordes * claro;
  vec3 c = mix(G, M, smoothstep(.15, .75, cerca));
  gl_FragColor = vec4(c * al, al);
}`;

export function planes(cv, { quieto = false } = {}) {
  const st = { f: [{ x: 0, y: 0, z: 0, ox: 0, oy: 0, oz: 0 }, { x: 0, y: 0, z: 0, ox: 0, oy: 0, oz: 0 }], q: new Float32Array(48), listo: false };
  const api = capa(cv, FS_PLANES, {
    quieto, dprMax: 1,
    alPintar: (g, t, dt) => {
      const k = quieto || !st.listo ? 1 : Math.min(1, dt * 2.4); st.listo = true;
      st.f.forEach((f) => { f.x += (f.ox - f.x) * k; f.y += (f.oy - f.y) * k; f.z += (f.oz - f.z) * k; });
      g.gl.uniform4f(g.U('uF0'), st.f[0].x, st.f[0].y, st.f[0].z, 0);
      g.gl.uniform4f(g.U('uF1'), st.f[1].x, st.f[1].y, st.f[1].z, 0);
      g.gl.uniform4fv(g.U('uQ'), st.q);
    },
  });
  return {
    focos(lista) { lista.forEach((o, i) => { if (st.f[i]) Object.assign(st.f[i], { ox: o.x, oy: o.y, oz: o.z }); }); if (quieto) api.pintar(); },
    claros(rects) { st.q.fill(0); rects.slice(0, 12).forEach((r, i) => st.q.set([r.x, r.y, r.w, r.h], i * 4)); },
    parar: api.parar,
  };
}

/* ---------- cierre (ronda 12) ----------
   La menta de la marca, lisa detrás del texto, se deshace hacia abajo en líneas finas que siguen el mapa: cada línea
   adelgaza hasta desaparecer y queda la tinta del footer, sin corte. Es la técnica del grabado de los billetes:
   el tono sale del grosor de la línea, no de un difuminado. Las líneas se mueven muy despacio y el cursor las
   curva apenas. uY = dónde empieza a deshacerse y dónde termina (px del panel). */
const FS_CIERRE = RUIDO + M + `
uniform vec2 uY;
uniform vec4 uM;
float ondas(vec2 q){ return fbm(q / 700. + vec2(uT * .006, uT * .004)); }
float campo(vec2 q){
  vec2 d = (q - uM.xy) / 150.;
  return q.y / 11. + ondas(q) * 4.5 + uM.z * 1.4 * exp(-dot(d, d));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float n = ondas(p);
  float tono = pow(clamp(1. - (p.y - uY.x) / max(uY.y - uY.x, 1.) + (n - .5) * .18, 0., 1.), 1.35);
  float f = campo(p), fx = campo(p + vec2(1., 0.)), fy = campo(p + vec2(0., 1.));
  float esp = 1. / max(length(vec2(fx - f, fy - f)), 1e-4);
  float q = abs(f - floor(f + .5));
  float a = clamp((tono * .56 - q) * esp + .5, 0., 1.) * smoothstep(0., .1, tono);
  gl_FragColor = vec4(M * a, a);
}`;

export function cierreMenta(cv, host, { quieto = false } = {}) {
  const texto = host.querySelector('.cta3__in');
  const mouse = { x: 0, y: 0, z: 0, oz: 0 };
  const api = capa(cv, FS_CIERRE, {
    quieto, dprMax: 1.5,
    alPintar: (g, t, dt) => {
      const H = g.H, movil = g.W < 700;
      const fin = texto ? texto.getBoundingClientRect().bottom - cv.getBoundingClientRect().top + (movil ? 30 : 16) : H * .5;
      g.f2('uY', Math.min(fin, H * .7), H - 8);
      mouse.z += (mouse.oz - mouse.z) * Math.min(1, (dt || 1) * 2);
      g.gl.uniform4f(g.U('uM'), mouse.x, mouse.y, mouse.z, 0);
    },
  });
  if (!quieto) {
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.oz = 1;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { mouse.oz = 0; });
  }
  return { parar: api.parar };
}
