/* PROPUESTA 2 · «Estrías»
   Cada cabeza percibe con su propio patrón. El vidrio acanalado es esa percepción:
   se abre donde miras y, al encontrar la conexión, la idea se ve clara.
   WebGL para la carga, la portada, las cuatro lecturas y el cierre; 2D en los servicios. */
import { $, $$, lim, mezcla, entre, eio, quieto, avance, animar, llegada, puntero, montar, cargar, dibujarLogo, gl, imagen, fuentesListas } from '../comun/base.js';

const PAPEL = '#F5F5F3', TINTA = '#0A0A0A', PROFUNDA = '#0B5C45', MENTA = '#74EDC0';
const foto = (n) => imagen(`../comun/fotos/${n}.webp`);

const FRAG = `
uniform vec2 uRes, uOrig, uTam, uAres, uBres, uAf, uBf;
uniform sampler2D uA, uB;
uniform float uMezcla, uAncho, uFuerza, uAng, uModo, uTono, uPie, uZoom;
uniform vec3 uVent;
vec3 toma(sampler2D s, vec2 res, vec2 foco, vec2 q){
  float e = max(uTam.x / res.x, uTam.y / res.y) * uZoom;
  vec2 libre = res * e - uTam;
  vec2 uv = (q + libre * foco) / (res * e);
  return texture2D(s, clamp(uv, .001, .999)).rgb;
}
float azar(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrig;
  vec2 c = p - uTam * .5, eje = vec2(cos(uAng), sin(uAng)), nucleo = vec2(0., -uTam.y * .1);
  vec2 radio = c - nucleo;
  float s = mix(dot(c, eje), length(radio), uModo);
  vec2 dir = normalize(mix(eje, radio / max(length(radio), 1.), uModo));
  float i = floor(s / uAncho), f = fract(s / uAncho) - .5;
  float vent = uVent.z * (1. - smoothstep(uVent.y * .5, uVent.y, abs(p.x - uVent.x)));
  float k = uFuerza * (1. - vent);
  float desvio = (f * 1.55 - sin(f * 6.2831) * .13) * uAncho * k;
  float turno = clamp(uMezcla * 1.7 - azar(i + 3.) * .7, 0., 1.);
  turno = turno * turno * (3. - 2. * turno);
  vec2 qa = p + vec2(0., -turno * uAncho * 1.6), qb = p + vec2(0., (1. - turno) * uAncho * 1.6);
  vec2 lado = vec2(-dir.y, dir.x) * uAncho * .05 * k;
  vec3 col = vec3(0.);
  for (int j = -1; j <= 1; j++) {
    vec2 o = dir * desvio, b = lado * float(j);
    vec3 a1 = vec3(toma(uA, uAres, uAf, qa + o * 1.1 + b).r, toma(uA, uAres, uAf, qa + o + b).g, toma(uA, uAres, uAf, qa + o * .9 + b).b);
    vec3 b1 = vec3(toma(uB, uBres, uBf, qb + o * 1.1 + b).r, toma(uB, uBres, uBf, qb + o + b).g, toma(uB, uBres, uBf, qb + o * .9 + b).b);
    col += mix(a1, b1, turno);
  }
  col /= 3.;
  float lum = dot(col, vec3(.299, .587, .114));
  col = mix(col, vec3(lum) * vec3(.87, 1.02, .95) + vec3(.004, .018, .012), uTono);
  col *= 1. - k * .36 * smoothstep(.24, .5, abs(f));
  col += vec3(.86, 1., .94) * k * (smoothstep(.28, .43, f) * (1. - smoothstep(.43, .49, f)) * .26 + exp(-pow((f + .2) * 13., 2.)) * .06);
  col *= 1. - k * .3 * smoothstep(.465, .5, abs(f));
  col = mix(col, vec3(.043, .063, .055), uPie * smoothstep(.34, 1.02, p.y / uTam.y));
  col *= 1. - uPie * .34 * (1. - smoothstep(0., .22, p.y / uTam.y));
  gl_FragColor = vec4(col, 1.);
}`;

function lienzo(cv, { alfa = false, tope = 1.4 } = {}) {
  const r = gl(cv, FRAG, { alfa }); if (!r) return null;
  r.g.uniform1i(r.g.getUniformLocation(r.g.getParameter(r.g.CURRENT_PROGRAM), 'uA'), 0);
  const fotos = [];
  return {
    r,
    cargar(fuente, foco = [.5, .35]) { const t = r.textura('_' + fotos.length); t.usar(fuente); const o = { t, w: fuente.naturalWidth || fuente.width, h: fuente.naturalHeight || fuente.height, foco, fuente }; fotos.push(o); return o; },
    pintar(a, b, { x = 0, y = 0, w, h, mez = 0, ancho = 60, fuerza = 1, ang = 0, modo = 0, tono = .25, pie = 0, zoom = 1, vent = [0, 1, 0] }, m) {
      const d = m.d, W = (w ?? m.cw) * d, H = (h ?? m.ch) * d;
      a.t.ligar('uA'); b.t.ligar('uB');
      r.v2('uRes', m.w, m.h); r.v2('uOrig', x * d, y * d); r.v2('uTam', W, H); r.v2('uAres', a.w, a.h); r.v2('uBres', b.w, b.h); r.v2('uAf', ...a.foco); r.v2('uBf', ...b.foco);
      r.f('uMezcla', mez); r.f('uAncho', Math.max(4, ancho * d)); r.f('uFuerza', fuerza); r.f('uAng', ang); r.f('uModo', modo); r.f('uTono', tono); r.f('uPie', pie); r.f('uZoom', zoom);
      r.v3('uVent', vent[0] * d, Math.max(1, vent[1] * d), vent[2]);
      r.pintar();
    }
  };
}

/* ---------- carga: el nombre se ve a través de las estrías hasta que se alinean ---------- */
async function carga() {
  const el = $('#carga'); if (!el) return;
  const cv = el.querySelector('canvas'), L = lienzo(cv); if (!L) return el.remove();
  const m = L.r.medir(1.4), hoja = document.createElement('canvas'); hoja.width = m.w; hoja.height = m.h;
  const c = hoja.getContext('2d');
  const grad = c.createRadialGradient(m.w * .5, m.h * .5, 0, m.w * .5, m.h * .5, m.w * .62); grad.addColorStop(0, '#12332a'); grad.addColorStop(.55, '#0b1512'); grad.addColorStop(1, '#0a0a0a');
  c.fillStyle = grad; c.fillRect(0, 0, m.w, m.h);
  const ancho = Math.min(m.w * .64, 580 * m.d); dibujarLogo(c, (m.w - ancho) / 2, (m.h - ancho * 146.85 / 682.87) / 2, ancho, PAPEL, MENTA);
  const o = L.cargar(hoja, [.5, .5]);
  await cargar(el, 2400, (k) => {
    const n = L.r.medir(1.4), abre = eio(lim((k - .14) / .66));
    L.pintar(o, o, { ancho: mezcla(n.cw / 9, n.cw / 30, abre), fuerza: 1 - abre, ang: (1 - abre) * .42, tono: 0 }, n);
  });
  setTimeout(() => L.r.soltar(), 1200);
}

/* ---------- portada inmersiva: tres miradas, una idea ---------- */
function portada(imgs) {
  const sec = $('#inicio'), cv = $('.h__cv'), L = lienzo(cv); if (!L) return;
  const [a, b, c] = [L.cargar(imgs[0], [.5, .2]), L.cargar(imgs[1], [.5, .16]), L.cargar(imgs[2], [.58, .3])];
  const titulos = $$('.h__t'), marcas = $$('.h__pasos li'), llega = llegada(1600);
  let p = 0, et = 0, vx = -1, vs = 0, entrada = 0;
  animar(sec, (t, dt) => {
    p += (avance(sec) - p) * (quieto ? 1 : Math.min(1, dt * 7)); entrada = llega();
    const m = L.r.medir(1.4), r = cv.getBoundingClientRect(), vertical = m.cw < m.ch;
    const e = p < .33 ? 0 : p < .68 ? 1 : 2;
    if (e !== et) { et = e; titulos.forEach((x, i) => x.classList.toggle('is-on', i === e)); marcas.forEach((x, i) => x.classList.toggle('is-on', i === e)); }
    const m1 = entre(p, .24, .42), m2 = entre(p, .58, .76), claro = eio(lim((p - .76) / .2));
    const [desde, hasta, mez] = p < .5 ? [a, b, m1] : [b, c, m2];
    /* la ventana nítida sigue tu mirada; sola, recorre el retrato */
    const dentro = puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    const meta = dentro ? puntero.x - r.left : m.cw * (.62 + Math.sin(t * .42) * .2);
    if (vx < 0) vx = meta; vx += (meta - vx) * Math.min(1, dt * 4.5);
    vs += ((dentro ? 1 : .9) - vs) * Math.min(1, dt * 2);
    const ancho = m.cw / (vertical ? 9 : 19) * (1 - claro * .5) * (1 + (1 - entrada) * .9);
    L.pintar(desde, hasta, { mez, ancho, fuerza: 1 - claro, ang: (1 - entrada) * .3 + Math.sin(m1 * 3.1416) * .1 - Math.sin(m2 * 3.1416) * .1, tono: .3 - claro * .12, pie: .86, zoom: 1.06 - p * .05, vent: [vx, m.cw * (vertical ? .26 : .13) * (1 + claro * 3), vs * entrada] }, m);
  });
}

/* ---------- cuatro lecturas: cada una con su patrón ---------- */
async function lecturas() {
  const cv = $('.lecturas__cv'), marcos = $$('.lecturas__marco'), L = lienzo(cv, { alfa: true }); if (!L) return;
  const imgs = await Promise.all(marcos.map((x) => foto(x.dataset.foto)));
  const focos = [[.5, .12], [.5, .3], [.5, .2], [.45, .4]];
  const O = imgs.map((i, k) => L.cargar(i, focos[k]));
  /* [franjas, ángulo, modo] */
  const patrones = [[6.5, 0, 0], [19, 0, 0], [10, .62, 0], [11, 0, 1]];
  const claro = [0, 0, 0, 0], quiere = [false, false, false, false];
  $$('.lecturas__lista li').forEach((li, k) => { ['pointerenter', 'focus'].forEach((ev) => li.addEventListener(ev, () => (quiere[k] = true))); ['pointerleave', 'blur'].forEach((ev) => li.addEventListener(ev, () => (quiere[k] = false))); });
  animar(cv, (t, dt) => {
    const m = L.r.medir(1.4), g = L.r.g, B = cv.getBoundingClientRect(), tacto = matchMedia('(hover: none)').matches;
    g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
    marcos.forEach((e, k) => {
      const r = e.getBoundingClientRect(), x = r.left - B.left, y = r.top - B.top;
      const medio = tacto && Math.abs(r.top + r.height / 2 - innerHeight / 2) < r.height * .34;
      claro[k] += ((quiere[k] || medio ? 1 : 0) - claro[k]) * Math.min(1, dt * 3.4);
      const [n, ang, modo] = patrones[k];
      g.scissor(Math.round(x * m.d), Math.round(m.h - (y + r.height) * m.d), Math.round(r.width * m.d), Math.round(r.height * m.d));
      const respira = quieto ? 0 : Math.sin(t * .6 + k * 1.7);
      L.pintar(O[k], O[k], { x, y, w: r.width, h: r.height, ancho: r.width / n, fuerza: (1 - claro[k]) * (.92 + respira * .08), ang: ang + respira * .025, modo, tono: .42 * (1 - claro[k]), pie: .12, zoom: 1.04 + claro[k] * .05 }, m);
    });
  });
}

/* ---------- el texto que se aclara palabra por palabra ---------- */
function palabras() {
  const p = $('.idea__texto');
  p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
  const s = $$('span', p);
  animar(p, () => { const r = p.getBoundingClientRect(), k = lim((innerHeight * .86 - r.top) / (r.height + innerHeight * .3)); s.forEach((x, i) => x.classList.toggle('is-on', quieto || i < k * s.length * 1.08)); });
}

/* ---------- 2D: las lamas de los servicios ---------- */
function lamas() {
  const caja = $('.lamas'), N = 9, franjas = Array.from({ length: N }, () => caja.appendChild(document.createElement('i')));
  const cache = {};
  let actual = null, x = 0, y = 0, tx = 0, ty = 0;
  const poner = async (nombre) => {
    if (actual === nombre) return; actual = nombre;
    const img = cache[nombre] || (cache[nombre] = await foto(nombre)); if (actual !== nombre) return;
    const W = caja.offsetWidth, H = caja.offsetHeight, e = Math.max(W / img.naturalWidth, H / img.naturalHeight), iw = img.naturalWidth * e, ih = img.naturalHeight * e;
    caja.classList.remove('clara');
    franjas.forEach((f, i) => {
      const a = W / N; f.style.left = `${i * a}px`; f.style.width = `${a + .6}px`; f.style.backgroundImage = `url("${img.src}")`; f.style.backgroundSize = `${iw}px ${ih}px`; f.style.backgroundPosition = `${(W - iw) / 2 - i * a}px ${(H - ih) * .25}px`;
      f.style.transition = 'none'; f.style.translate = `${(i % 2 ? 1 : -1) * (6 + (i * 7) % 12)}px ${(i % 2 ? -1 : 1) * (22 + (i * 13) % 34)}px`;
    });
    void caja.offsetWidth;
    franjas.forEach((f, i) => { f.style.transition = ''; f.style.transitionDelay = `${i * 28}ms`; f.style.translate = '0 0'; });
    caja.classList.add('clara');
  };
  $$('.serv__lista li').forEach((li) => {
    li.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; if (!caja.classList.contains('activa')) { x = tx = e.clientX; y = ty = e.clientY; } caja.classList.add('activa'); poner(li.dataset.foto); });
    li.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
  });
  $('.serv__lista').addEventListener('pointerleave', () => { caja.classList.remove('activa'); actual = null; });
  addEventListener('scroll', () => { if (!$('.serv__lista').matches(':hover')) { caja.classList.remove('activa'); actual = null; } }, { passive: true });
  animar($('.serv'), (t, dt) => { x += (tx - x) * Math.min(1, dt * 7); y += (ty - y) * Math.min(1, dt * 7); const W = caja.offsetWidth, H = caja.offsetHeight; caja.style.translate = `${lim(x + 40, 12, innerWidth - W - 12)}px ${lim(y - H / 2, 90, innerHeight - H - 70)}px`; });
}

/* ---------- cierre: «Hablemos» se enfoca al llegar ---------- */
function cierre() {
  const sec = $('#cierre'), cv = $('.cierre__cv'), L = lienzo(cv); if (!L) return;
  let o = null, ancho = 0, vx = 0;
  const dibujar = (m) => {
    const hoja = document.createElement('canvas'); hoja.width = m.w; hoja.height = m.h; const c = hoja.getContext('2d');
    c.fillStyle = PROFUNDA; c.fillRect(0, 0, m.w, m.h);
    let t = m.w * .2; c.font = `500 ${t}px "Inter Tight", sans-serif`; c.letterSpacing = `${-t * .055}px`;
    const w = c.measureText('Hablemos.').width; if (w > m.w * .88) { t *= m.w * .88 / w; c.font = `500 ${t}px "Inter Tight", sans-serif`; c.letterSpacing = `${-t * .055}px`; }
    const total = c.measureText('Hablemos.').width, x = (m.w - total) / 2, y = m.h * .5 + t * .2;
    c.fillStyle = PAPEL; c.fillText('Hablemos', x, y); c.fillStyle = MENTA; c.fillText('.', x + c.measureText('Hablemos').width, y);
    if (!o) o = L.cargar(hoja, [.5, .5]); else { o.t.usar(hoja); o.w = m.w; o.h = m.h; }
  };
  animar(sec, (t, dt) => {
    const m = L.r.medir(1.4); if (m.w !== ancho) { ancho = m.w; dibujar(m); }
    const r = sec.getBoundingClientRect(), llega = eio(lim((innerHeight - r.top) / (innerHeight * .92)));
    const dentro = puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    vx += ((dentro ? puntero.x - r.left : m.cw * (.5 + Math.sin(t * .5) * .38)) - vx) * Math.min(1, dt * 4);
    L.pintar(o, o, { ancho: m.cw / 17, fuerza: quieto ? 0 : 1 - llega * .8, tono: 0, vent: [vx, m.cw * .17, 1] }, m);
  });
}

(async () => {
  await fuentesListas();
  const espera = carga();
  const imgs = await Promise.all(['w-golden', 'n-elegant', 'w-wild'].map(foto));
  montar('estrias'); portada(imgs);
  await espera;
  palabras(); lecturas(); lamas(); cierre();
})();
