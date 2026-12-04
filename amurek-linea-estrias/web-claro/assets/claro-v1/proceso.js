/* =========================================================
   AMUREK · el proceso
   La misma pieza de vidrio, ahora con volumen: una losa que se reparte, se
   conecta, se cierra en una forma y sale. Detrás, la luz de la portada.
   ========================================================= */
import { lienzoGL, CABECERA, HUMO } from './gl.js';
import { $, $$, lim, mezcla, entre, eio, quieto, animar, puntero } from './base.js';

const FRAG = CABECERA + `
uniform vec2 uRes;
uniform sampler2D uHumo;
uniform vec4 uC[8], uH[8], uL[5], uAro;
uniform mat3 uM[9];
uniform float uK, uEsc, uRadio;
const float D = 6.;
float funde(float a, float b){ float h = max(uK - abs(a - b), 0.) / uK; return min(a, b) - h * h * uK * .25; }
/* una losa: el contorno redondeado de la pieza, con grosor y cantos suaves */
float perfil(vec2 w, float e){ w += e; return length(max(w, 0.)) + min(max(w.x, w.y), 0.) - e; }
float losa(vec3 p, vec3 h, float R){
  R = min(R, min(h.x, h.y)); float e = min(.075, h.z * .9);
  vec2 q = abs(p.xy) - h.xy + R; float s = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - R;
  return perfil(vec2(s, abs(p.z) - h.z), e);
}
float marco(vec3 p){
  float R = uAro.x * .52; vec2 q = abs(p.xy) - uAro.x + R; float s = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - R;
  s = abs(s + uAro.y) - uAro.y;
  return perfil(vec2(s, abs(p.z) - uAro.z), min(.075, uAro.z * .9));
}
float cable(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.); return length(pa - ba * h) - r; }
float mapa(vec3 p){
  float d = 10.;
  for (int i = 0; i < 8; i++) if (uH[i].x > .004) d = funde(d, losa(uM[i] * (p - uC[i].xyz), uH[i].xyz, uC[i].w));
  for (int j = 0; j < 5; j++) if (uL[j].z > .003) d = funde(d, cable(p, uC[int(uL[j].x)].xyz, uC[int(uL[j].y)].xyz, uL[j].z));
  if (uAro.w > .01) d = funde(d, marco(uM[8] * p));
  return d;
}
vec3 normal(vec3 p){
  const vec2 e = vec2(1., -1.) * .0035;
  return normalize(e.xyy * mapa(p + e.xyy) + e.yyx * mapa(p + e.yyx) + e.yxy * mapa(p + e.yxy) + e.xxx * mapa(p + e.xxx));
}
/* detrás: la luz de la portada, un resplandor profundo y una franja suave que el vidrio puede doblar */
vec3 fondo(vec2 u){
  float asp = uRes.x / uRes.y;
  float l = texture(uHumo, vec2(u.x / asp, u.y) * .5 + .5).r;
  vec3 c = TINTA + vec3(.75, .79, .77) * l * .46;
  c += mix(PROF, vec3(.2, .24, .22), .55) * .38 * exp(-dot(u - vec2(.12, .02), u - vec2(.12, .02)) * 2.4);
  c += BRILLO * .15 * exp(-cuad(dot(u - vec2(.1, .02), vec2(.52, .85)) * 8.)) * exp(-dot(u, u) * 1.9);
  float lejos = 1. - smoothstep(.56, .99, max(abs(u.x) / asp, abs(u.y)));
  return mix(TINTA, c, lejos);
}
/* el estudio que se refleja en el vidrio: dos cajas de luz y un techo, en un cuarto oscuro */
vec3 estudio(vec3 d){
  vec3 c = mix(vec3(.016, .03, .026), vec3(.3, .38, .35), smoothstep(-.6, .95, d.y + d.x * .22));
  c += BRILLO * (exp(-cuad((d.x - .6) * 8.)) * .95 + exp(-cuad((d.x + .72) * 14.)) * .62);
  c += vec3(1.) * exp(-cuad((d.y - .8) * 8.)) * .75;
  return c;
}
vec3 vidrio(vec3 p, vec3 rd, vec2 u){
  vec3 n = normal(p), dentro = refract(rd, n, 1. / 1.46);
  float t = .02;
  for (int i = 0; i < 14; i++) { float d = -mapa(p + dentro * t); if (d < .004) break; t += max(d, .03); }
  vec3 n2 = -normal(p + dentro * t), sale = refract(dentro, n2, 1.46);
  if (dot(sale, sale) < .01) sale = reflect(dentro, n2);
  vec3 tinte = exp(-t * vec3(.2, .09, .12));
  vec2 d = sale.xy * .62;
  vec3 pasa = vec3(fondo(u + d * 1.09).r, fondo(u + d).g, fondo(u + d * .91).b) * 1.55;
  pasa = (pasa + estudio(sale) * .15 + BRILLO * .018) * tinte;
  float cara = clamp(dot(n, -rd), 0., 1.), fr = .035 + .965 * pow(1. - cara, 3.4);
  vec3 reflejo = reflect(rd, n), c = mix(pasa, estudio(reflejo) * 1.12, fr);
  c += pow(max(dot(reflejo, normalize(vec3(-.5, .72, .56))), 0.), 90.) * .9;
  c += pow(max(dot(reflejo, normalize(vec3(.74, .12, .66))), 0.), 200.) * .7;
  c += BRILLO * pow(1. - cara, 4.) * .34;
  return c;
}
void main(){
  vec2 u = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  float pixel = 2. / uRes.y / uEsc;
  vec3 base = fondo(u), col = base;
  vec3 ro = vec3(0., 0., D), rd = normalize(vec3(u / uEsc, 0.) - ro);
  float b = dot(ro, rd), c = dot(ro, ro) - uRadio * uRadio, disc = b * b - c;
  if (disc > 0.) {
    float t = -b - sqrt(disc), fin = -b + sqrt(disc), cerca = 1e3, tc = t; bool toca = false;
    for (int i = 0; i < 64; i++) {
      float d = mapa(ro + rd * t);
      if (d < .0018) { toca = true; break; }
      float rel = d / (pixel * t / D); if (rel < cerca) { cerca = rel; tc = t; }
      t += d * .9; if (t > fin) break;
    }
    if (toca) col = vidrio(ro + rd * t, rd, u);
    else if (cerca < 1.4) col = mix(vidrio(ro + rd * tc, rd, u), base, smoothstep(0., 1.4, cerca));
  }
  o = vec4(col + grano(), 1.);
}`;

/* giro en x, y, z, escrito por filas: así llega al sombreador ya invertido */
const giro = ([x, y, z]) => {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  return [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx, sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx, -sy, cy * sx, cy * cx];
};
const por = (a, b) => [0, 1, 2].flatMap((f) => [0, 1, 2].map((c) => a[f * 3] * b[c] + a[f * 3 + 1] * b[3 + c] + a[f * 3 + 2] * b[6 + c]));
const aplica = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

const losa = (c, h, R, r = [0, 0, 0]) => ({ c, h, R, r });
const nada = (c = [0, 0, 0]) => losa(c, [0, 0, 0], .05);
const CABLES = [1, 2, 3, 4, 5];

/* las cuatro etapas, cada una con ocho piezas, sus puentes y el aro */
function formas(t) {
  const idea = () => {
    const p = [losa([0, 0, 0], [.6, .76, .15], .34, [.1 + Math.sin(t * .27) * .13, Math.sin(t * .34) * .55, -.12])];
    [0, 1].forEach((i) => { const a = t * .42 + i * Math.PI; p.push(losa([Math.cos(a) * 1.02, Math.sin(a * .7) * .3 + (i ? -.52 : .52), Math.sin(a) * .56], [.19, .19, .065], .09, [a * .4, a * .6, .3])); });
    while (p.length < 8) p.push(nada());
    return { p, l: 0, k: .2, aro: 0 };
  };
  const red = () => {
    const g = giro([.06, Math.sin(t * .34) * .48, 0]);
    const P = [[[0, 0, .08], [.31, .39, .1], .17], [[-.92, .62, .1], [.22, .22, .075], .1], [[.86, .76, -.16], [.27, .2, .075], .09], [[.94, -.56, .16], [.2, .27, .075], .09], [[-.74, -.8, -.1], [.28, .18, .075], .08], [[-1.1, -.06, -.28], [.13, .13, .06], .06]];
    const p = P.map(([c, h, R], i) => losa(aplica(g, [c[0], c[1] + Math.sin(t * .8 + i * 1.4) * .04, c[2]]), h, R, [Math.sin(t * .5 + i) * .12, Math.sin(t * .34) * .48 + Math.sin(i * 2.2) * .24, Math.sin(i * 3.1) * .1]));
    p.push(nada(), nada());
    return { p, l: .03, k: .15, aro: 0 };
  };
  const forma = () => {
    const r = [.2 + Math.sin(t * .31) * .1, Math.sin(t * .4) * .52, -.1], m = giro(r);
    const p = [losa([0, 0, 0], [.22, .22, .085], .1, [r[0], r[1] - t * .5, r[2]])];
    /* las demás se quedan sobre el borde del aro y se funden en él */
    for (let i = 1; i < 8; i++) { const a = i / 7 * Math.PI * 2; p.push(nada(aplica(m, [Math.cos(a) * .8, Math.sin(a) * .8, 0]))); }
    return { p, l: 0, k: .22, aro: 1, r };
  };
  const lanza = () => {
    const dir = [.36, .93], vaiven = Math.sin(t * 1.1) * .035;
    const r = [.18, -.2 + Math.sin(t * .5) * .26, -.37];
    const p = [losa([.18, .22 + vaiven, 0], [.43, .58, .13], .26, r)];
    for (let i = 0; i < 4; i++) {
      const f = (t * .22 + i / 4) % 1, lejos = .8 + f * .82, tam = .23 * Math.pow(Math.sin(Math.PI * Math.pow(f, .6)), .7) * (1 - f * .42), lado = Math.sin(i * 4.1) * .1;
      p.push(losa([.18 - dir[0] * lejos + dir[1] * lado, .22 - dir[1] * lejos - dir[0] * lado, Math.cos(i * 2.7) * .14], [tam, tam, tam * .34], tam * .46, [r[0], r[1] + f * 1.4, r[2]]));
    }
    while (p.length < 8) p.push(nada([.18, .22, 0]));
    return { p, l: 0, k: .17, aro: 0 };
  };
  return [idea, red, forma, lanza];
}

export function proceso() {
  const sec = $('#proceso'), pasos = $$('.lect__pasos > li', sec), zona = $('.lect__escena', sec), cv = $('canvas', zona), marcas = $$('.lect__marcas li', zona);
  const L = lienzoGL(cv, FRAG, { tope: .9 });
  const luzPr = L && L.programa(HUMO);
  const humo = luzPr && L.capa();
  if (!humo) zona.classList.add('sin-gl');

  const C = new Float32Array(32), H = new Float32Array(32), B = new Float32Array(20), M = new Float32Array(81);
  let s = -1, activo = -1, mx = 0, my = 0, pide = true;
  /* las piezas respiran mientras haces algo; a los cinco segundos de calma se quedan quietas */
  let reloj = 2.2, marcha = 1, hasta = performance.now() + 5000, antes = '';
  const despierta = () => (hasta = performance.now() + 5000);
  addEventListener('scroll', despierta, { passive: true }); addEventListener('resize', () => { pide = true; despierta(); });
  zona.addEventListener('pointermove', despierta, { passive: true });
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { pide = true; despierta(); } }).observe(sec);

  function paso(t, dt) {
    /* en qué etapa vas, según qué texto está a la altura de la vista */
    const angosto = innerWidth <= 880, ojo = innerHeight * (angosto ? .66 : .52);
    const centros = pasos.map((p) => { const r = p.getBoundingClientRect(); return r.top + r.height / 2; });
    let meta = 0;
    for (let i = 0; i < centros.length - 1; i++) if (ojo > centros[i]) meta = i + lim((ojo - centros[i]) / Math.max(1, centros[i + 1] - centros[i]));
    meta = Math.floor(meta) + entre(meta - Math.floor(meta), .18, .82);
    s = s < 0 || quieto ? meta : s + (meta - s) * Math.min(1, dt * 4.5);
    const n = Math.round(s);
    if (n !== activo) { activo = n; pasos.forEach((p, i) => p.classList.toggle('is-on', i === n)); marcas.forEach((m, i) => m.classList.toggle('is-on', i === n)); }
    return n;
  }

  function pintar(t, dt) {
    paso(t, dt);
    if (!humo) return;
    L.ritmo(dt);
    marcha += ((!quieto && performance.now() < hasta ? 1 : 0) - marcha) * Math.min(1, dt * 1.6);
    if (!quieto) reloj += dt * marcha;
    const clave = `${s.toFixed(3)} ${mx.toFixed(3)} ${my.toFixed(3)}`;
    if (!quieto && !pide && marcha < .01 && clave === antes) return;
    antes = clave; pide = false;
    const F = formas(reloj), a = Math.min(2, Math.floor(s)), k = eio(lim(s - a)), A = F[a](), Z = F[a + 1]();
    const caja = cv.getBoundingClientRect();
    const dentro = !quieto && puntero.activo && puntero.x > caja.left && puntero.x < caja.right && puntero.y > caja.top && puntero.y < caja.bottom;
    const lento = Math.min(1, dt * 4);
    mx += ((dentro ? (puntero.x - caja.left) / caja.width - .5 : 0) - mx) * lento;
    my += ((dentro ? (puntero.y - caja.top) / caja.height - .5 : 0) - my) * lento;
    const mundo = giro([my * .4, mx * .65, 0]);

    let radio = .2;
    for (let i = 0; i < 8; i++) {
      const p = A.p[i], q = Z.p[i], mz = (u, v) => u.map((x, j) => mezcla(x, v[j], k));
      /* una pieza que nace o desaparece no arrastra el giro de la otra */
      const r = !p.h[0] ? q.r : !q.h[0] ? p.r : mz(p.r, q.r);
      const c = aplica(mundo, mz(p.c, q.c)), h = mz(p.h, q.h);
      C.set([...c, !p.h[0] ? q.R : !q.h[0] ? p.R : mezcla(p.R, q.R, k)], i * 4);
      H.set([...h, 0], i * 4);
      M.set(por(mundo, giro(r)), i * 9);
      if (h[0] > .004) radio = Math.max(radio, Math.hypot(...c) + Math.hypot(...h));
    }
    const l = mezcla(A.l, Z.l, k);
    CABLES.forEach((j, i) => B.set([0, j, l, 0], i * 4));
    const peso = mezcla(A.aro, Z.aro, entre(k, .12, .88)), ra = A.aro ? A.r : Z.aro ? Z.r : [0, 0, 0];
    const aro = [.9 * mezcla(.72, 1, peso), .15 * peso, .13 * peso, peso];
    M.set(por(mundo, giro(ra)), 72);
    if (peso > .01) radio = Math.max(radio, aro[0] * 1.3);

    const m = L.medir();
    humo.preparar(m.cw * .45, m.ch * .45);
    humo.pintar(luzPr, (w, h) => { L.poner('uRes', w, h); L.poner('uT', reloj + 29); L.poner('uMouse', .5 + mx * .6, .5 + my * .6); L.poner('uAngosto', 1); });
    L.ligar('uHumo', 0, humo.tex);
    L.poner('uRes', m.w, m.h);
    L.lista('uC', C); L.lista('uH', H); L.lista('uL', B); L.matrices('uM', M);
    L.poner('uAro', ...aro);
    L.poner('uK', Math.max(.02, mezcla(A.k, Z.k, k)));
    const escala = Math.min(.6, m.cw / Math.max(1, m.ch) * .56);
    L.poner('uEsc', escala); L.poner('uRadio', radio + .14);
    L.dibujar();
  }

  if (quieto) {
    new ResizeObserver(() => (pide = true)).observe(cv);
    let etapa = -1;
    animar(sec, (t, dt) => { const n = paso(t, dt); if (pide || n !== etapa) { etapa = n; pintar(0, .016); } });
  } else animar(sec, pintar);
}
