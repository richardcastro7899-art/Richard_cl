/* PROPUESTA 1 · «Gota»
   Cada mente es una gota. Cuando dos se tocan, se funden: ahí hay conexión.
   El mismo cristal líquido (WebGL) refracta la tipografía en la carga, la portada,
   el proceso y el cierre; en 2D son las lentes de la foto y de los servicios. */
import { $, $$, lim, mezcla, entre, eio, quieto, avance, animar, llegada, puntero, montar, cargar, dibujarLogo, gl, imagen, fuentesListas } from '../comun/base.js';

const PAPEL = '#F5F5F3', TINTA = '#0A0A0A', PROFUNDA = '#0B5C45', MENTA = '#74EDC0';
const MAX = 14;

const FRAG = `
uniform vec2 uRes, uFotoRes; uniform sampler2D uA, uB, uFoto;
uniform vec4 uG[${MAX}]; uniform float uK, uCruce, uVentana, uSolido, uOscuro, uBorde, uEsc;
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float mapa(vec2 p){ float d = 1e5; for (int i = 0; i < ${MAX}; i++) { vec4 g = uG[i]; if (g.z > .5) d = smin(d, length(p - g.xy) - g.z, uK); } return d; }
vec3 fondo(vec2 p){ vec2 uv = clamp(p / uRes, .001, .999); return mix(texture2D(uA, uv).rgb, texture2D(uB, uv).rgb, uCruce); }
vec3 foto(vec2 p){ float s = max(uRes.x / uFotoRes.x, uRes.y / uFotoRes.y); vec2 uv = (p - uRes * .5) / (uFotoRes * s) + vec2(.5, .46); return texture2D(uFoto, clamp(uv, .001, .999)).rgb; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float d = mapa(p);
  vec3 tinte = vec3(.455, .929, .753);
  vec3 fuera = fondo(p);
  if (d > -2.) {
    float ds = mapa(p - vec2(16., 30.) * uEsc);
    float sombra = 1. - smoothstep(-34. * uEsc, 44. * uEsc, ds);
    fuera *= 1. - sombra * mix(.075, .22, uOscuro);
    fuera = mix(fuera, mix(vec3(.80, 1., .91), tinte * .75, uOscuro), sombra * smoothstep(6. * uEsc, -54. * uEsc, ds) * .42);
  }
  vec3 col = fuera;
  if (d < 1.2) {
    float e = 2.0;
    vec2 g = vec2(mapa(p + vec2(e, 0.)) - mapa(p - vec2(e, 0.)), mapa(p + vec2(0., e)) - mapa(p - vec2(0., e)));
    g = g / max(length(g), 1e-4);
    vec2 c = vec2(0.); float w = 0., rr = 0.;
    for (int i = 0; i < ${MAX}; i++) { vec4 q = uG[i]; if (q.z > .5) { float f = pow(q.z / max(length(p - q.xy), q.z * .45), 7.); c += q.xy * f; rr += q.z * f; w += f; } }
    c /= max(w, 1e-5); rr /= max(w, 1e-5);
    float borde = min(uBorde, rr * .72);
    float s = 1. - clamp(-d / borde, 0., 1.);                    /* 1 en el canto, 0 en el centro */
    vec3 n = normalize(vec3(g * s, sqrt(max(1. - s * s, 0.)) + .02));
    vec2 doblez = -g * pow(s, 3.2) * borde * .55;
    vec2 lupa = (c - p) * .23 * (1. - s * .45) * (1. - uVentana);
    vec2 base = p + lupa;
    col = vec3(fondo(base + doblez * 1.045).r, fondo(base + doblez).g, fondo(base + doblez * .955).b);
    if (uVentana > 0.) { vec2 b2 = p + doblez * .8; vec3 f = vec3(foto(b2 + doblez * .035).r, foto(b2).g, foto(b2 - doblez * .035).b); col = mix(col, f, uVentana); }
    col = mix(col, col * mix(vec3(1.), tinte * 1.14, .6), (.07 + .5 * pow(s, 1.6)) * (1. - uVentana));
    col += tinte * uOscuro * (.045 + .22 * pow(s, 3.)) * (1. - uVentana);
    col *= 1. - mix(.2, .04, uOscuro) * pow(s, 4.2);
    vec3 L = normalize(vec3(-.52, -.66, .54));
    float luz = max(dot(n, L), 0.);
    col += vec3(1.) * (pow(luz, 46.) * .95 + pow(luz, 7.) * .09);
    col += vec3(1.) * smoothstep(.05, .0, abs(s - .8)) * max(dot(g, vec2(-.5, -.86)), 0.) * .5;
    float caustica = smoothstep(.42, .96, s) * pow(max(dot(g, normalize(vec2(.56, .74))), 0.), 1.6);
    col = mix(col, mix(vec3(.88, 1., .95), tinte, uOscuro * .6), caustica * mix(.66, .42, uOscuro));
    col = mix(col, vec3(1.), smoothstep(2.6, .2, abs(d + 2.4)) * max(dot(-g, vec2(.54, .68)), 0.) * .75);
    col = mix(col, col * mix(.7, 1.5, uOscuro), smoothstep(1.8, 0., abs(d + .5)) * .7);
    col = mix(col, mix(vec3(.043, .361, .271), tinte, uOscuro), uSolido);
    col = mix(fuera, col, smoothstep(1.2, -1.2, d));
  }
  gl_FragColor = vec4(col, 1.);
}`;

/* un lienzo de gotas: fondo dibujado en 2D que el cristal refracta */
function lienzoGotas(cv, { tope = 1.5 } = {}) {
  const r = gl(cv, FRAG); if (!r) return null;
  const texA = r.textura('uA'), texB = r.textura('uB'), texF = r.textura('uFoto');
  const hojaA = document.createElement('canvas'), hojaB = document.createElement('canvas'), datos = new Float32Array(MAX * 4);
  let m = { w: 2, h: 2, d: 1, cw: 2, ch: 2 }, dibujoA = null, dibujoB = null;
  const redibujar = () => {
    [[hojaA, dibujoA, texA], [hojaB, dibujoB || dibujoA, texB]].forEach(([hoja, fn, tex]) => {
      if (!fn) return; hoja.width = m.w; hoja.height = m.h; const c = hoja.getContext('2d'); fn(c, m.w, m.h, m.d); tex.usar(hoja);
    });
  };
  const api = {
    get m() { return m; },
    fondos(a, b) { dibujoA = a; dibujoB = b; api.medir(true); },
    foto(img) { texF.usar(img); r.v2('uFotoRes', img.naturalWidth, img.naturalHeight); },
    medir(forzar) { const n = r.medir(tope); if (forzar || n.w !== m.w || n.h !== m.h) { m = n; redibujar(); } },
    /* gotas en píxeles CSS: [x, y, radio] */
    pintar(gotas, { k = 30, cruce = 0, ventana = 0, solido = 0, oscuro = 0, borde = 78 } = {}) {
      api.medir(); datos.fill(0);
      gotas.slice(0, MAX).forEach((g, i) => { datos[i * 4] = g[0] * m.d; datos[i * 4 + 1] = g[1] * m.d; datos[i * 4 + 2] = g[2] * m.d; });
      r.lista4('uG', datos); r.v2('uRes', m.w, m.h); r.f('uK', Math.max(1, k * m.d)); r.f('uCruce', cruce); r.f('uVentana', ventana); r.f('uSolido', solido); r.f('uOscuro', oscuro); r.f('uBorde', borde * m.d); r.f('uEsc', m.d); r.pintar();
    },
    soltar: r.soltar
  };
  return api;
}

/* titular centrado dibujado en el fondo; el punto final toma el color de la marca */
function titular(lineas, { fondo = PAPEL, tinta = TINTA, acento = PROFUNDA, sube = 0 } = {}) {
  return (c, w, h) => {
    c.fillStyle = fondo; c.fillRect(0, 0, w, h);
    let t = Math.min(w * .14, h * .215);
    const poner = () => { c.font = `500 ${t}px "Inter Tight", sans-serif`; c.letterSpacing = `${-t * .052}px`; };
    poner(); const ancho = Math.max(...lineas.map((l) => c.measureText(l + '.').width));
    if (ancho > w * .9) { t *= w * .9 / ancho; poner(); }
    c.textBaseline = 'alphabetic';
    const alto = t * .96, y0 = h * (.5 - sube) - (lineas.length - 1) * alto / 2 + t * .34;
    lineas.forEach((l, i) => {
      const fin = i === lineas.length - 1, total = c.measureText(l + (fin ? '.' : '')).width, x = (w - total) / 2;
      c.fillStyle = tinta; c.fillText(l, x, y0 + i * alto);
      if (fin) { c.fillStyle = acento; c.fillText('.', x + c.measureText(l).width, y0 + i * alto); }
    });
  };
}

/* ---------- carga: varias gotas llegan a su manera y se vuelven el punto del nombre ---------- */
async function carga() {
  const el = $('#carga'); if (!el) return;
  const L = lienzoGotas(el.querySelector('canvas'));
  if (!L) return el.remove();
  let punto = { x: 0, y: 0, r: 8 };
  L.fondos((c, w, h, d) => {
    c.fillStyle = PAPEL; c.fillRect(0, 0, w, h);
    const ancho = Math.min(w * .66, 620 * d), alto = ancho * 146.85 / 682.87;
    const p = dibujarLogo(c, (w - ancho) / 2, (h - alto) / 2, ancho, TINTA);
    punto = { x: p.x / d, y: p.y / d, r: p.r / d };
  });
  await cargar(el, 2500, (k, s) => {
    const { cw, ch } = L.m, u = Math.min(cw, ch);
    const salidas = [[.14, .2, .095, 1], [.86, .16, .07, 1.35], [.9, .8, .105, .8], [.22, .84, .06, 1.6], [.52, .08, .045, 1.15]];
    const junta = eio(lim((k - .12) / .62)), cierra = eio(lim((k - .72) / .24));
    const gotas = salidas.map(([x, y, r, ritmo], i) => {
      const v = Math.pow(junta, ritmo), vaiven = Math.sin(s * (1.3 + i * .6) + i) * u * .018 * (1 - junta);
      return [mezcla(x * cw, punto.x, v) + vaiven, mezcla(y * ch, punto.y, v) + vaiven * .7, mezcla(r * u * lim(k * 6), punto.r * (i === 2 ? 1 : .5), Math.max(cierra, v * .72))];
    });
    L.pintar(gotas, { k: mezcla(26, 4, cierra), solido: entre(k, .82, .95), borde: 60 });
  });
  setTimeout(() => L.soltar(), 1200);
}

/* ---------- portada inmersiva ---------- */
function portada(img) {
  const sec = $('#inicio'), cv = $('.h__cv'), intro = $('.h__intro'), saltar = $('.h__saltar'), final = $('.h__final'), nav = $('.nav');
  const L = lienzoGotas(cv); if (!L) return;
  L.foto(img);
  L.fondos(titular(['Cada mente', 've distinto']), titular(['Las ideas', 'se conectan']));
  /* cada gota tiene su forma de moverse: lenta, a saltos, en círculo, inquieta */
  const G = [[.155, .255, .096, 0], [.8, .25, .125, 2], [.69, .73, .082, 1], [.3, .76, .066, 3], [.56, .13, .042, 2], [.92, .6, .052, 3], [.07, .56, .036, 1]];
  const mano = { x: 0, y: 0, listo: false }, llega = llegada(1300);
  let p = 0, entrada = 0;
  animar(sec, (t, dt) => {
    const meta = avance(sec); p += (meta - p) * (quieto ? 1 : Math.min(1, dt * 7)); entrada = llega();
    L.medir();
    const { cw, ch } = L.m, u = Math.min(cw, ch), cx = cw / 2, cy = ch / 2, vertical = cw < ch;
    const toca = entre(p, .2, .52), ventana = entre(p, .55, .7), abre = eio(lim((p - .72) / .24)), e = 1 - Math.pow(1 - entrada, 3);
    const gotas = G.map(([x, y, r, modo], i) => {
      let dx = 0, dy = 0; const f = i * 1.7;
      if (!quieto) {
        if (modo === 0) { dx = Math.sin(t * .35 + f) * .018; dy = Math.cos(t * .27 + f) * .024; }
        else if (modo === 1) { const q = t * .55 + f, k = Math.floor(q), v = eio(lim((q - k) * 2.6)); const a = (j) => Math.sin(j * 12.9 + f) * .022; dx = mezcla(a(k), a(k + 1), v); dy = mezcla(a(k + 3), a(k + 4), v); }
        else if (modo === 2) { dx = Math.cos(t * .5 + f) * .022; dy = Math.sin(t * .5 + f) * .022; }
        else { dx = Math.sin(t * 1.15 + f) * .01 + Math.sin(t * .31) * .012; dy = Math.cos(t * .92 + f) * .016; }
      }
      const ang = i / G.length * 6.283 + t * .16, anillo = u * (.3 - ventana * .3) * (i === 1 ? .3 : 1);
      let px = (x + dx) * cw, py = (y + dy) * ch;
      if (vertical) py = (y < .5 ? y * .72 + .02 : y * .72 + .24) * ch + dy * ch;
      px = mezcla(px, cx + Math.cos(ang) * anillo * 1.5, toca); py = mezcla(py, cy + Math.sin(ang) * anillo * .8, toca);
      px = mezcla(px, cx, abre); py = mezcla(py, cy, abre);
      const radio = r * u * (vertical ? 1.15 : 1) * e * (1 + ventana * (i === 1 ? 1.5 : -.25)) + (i === 1 ? abre * Math.hypot(cw, ch) * .72 : 0);
      return [px, py, radio];
    });
    /* la gota que sigue tu mano (o que pasea sola en el teléfono) */
    const b = cv.getBoundingClientRect();
    const mx = puntero.activo ? puntero.x - b.left : cw * (.5 + Math.sin(t * .4) * .3), my = puntero.activo ? puntero.y - b.top : ch * (.5 + Math.sin(t * .63) * .17);
    if (!mano.listo) { mano.x = mx; mano.y = my; mano.listo = true; }
    mano.x += (mx - mano.x) * Math.min(1, dt * 5); mano.y += (my - mano.y) * Math.min(1, dt * 5);
    gotas.push([mezcla(mano.x, cx, ventana), mezcla(mano.y, cy, ventana), u * .075 * e * (1 - abre * .6)]);
    L.pintar(gotas, { k: 24 + toca * 74 + abre * 70, cruce: entre(p, .27, .4), ventana: entre(p, .6, .74), borde: 82 + abre * 40 });
    intro.style.opacity = saltar.style.opacity = (1 - entre(p, .04, .16)).toFixed(3);
    saltar.style.pointerEvents = p > .12 ? 'none' : '';
    final.style.opacity = entre(p, .86, .96).toFixed(3);
    const tema = abre > .82 ? 'oscuro' : 'claro'; if (sec.dataset.tema !== tema) { sec.dataset.tema = tema; if (b.bottom > 80) nav.dataset.tema = tema; }
  });
}

/* ---------- proceso: cuatro maneras de juntarse ---------- */
function pasos() {
  const cv = $('.pasos__cv'), lugares = $$('.pasos__lugar'), L = lienzoGotas(cv); if (!L) return;
  const medidas = () => { const b = cv.getBoundingClientRect(); return lugares.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, w: r.width, h: r.height, palabra: e.dataset.palabra }; }); };
  const dibujo = (c, w, h, d) => {
    c.fillStyle = PAPEL; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const m of medidas()) { const t = Math.min(m.w * .34, m.h * .3) * d; c.font = `500 ${t}px "Inter Tight", sans-serif`; c.letterSpacing = `${-t * .05}px`; c.fillStyle = TINTA; c.fillText(m.palabra, m.x * d, m.y * d); }
  };
  L.fondos(dibujo, null);
  let ancho = 0;
  animar(cv, (t) => {
    L.medir(); if (L.m.cw !== ancho) { ancho = L.m.cw; L.medir(true); }
    const M = medidas(), gotas = [], q = quieto ? 2 : t;
    M.forEach((m, i) => {
      const u = Math.min(m.w, m.h);
      if (i === 0) { gotas.push([m.x + Math.sin(q * .6) * u * .08, m.y + Math.cos(q * .8) * u * .05, u * (.2 + Math.sin(q * 1.1) * .012)]); gotas.push([m.x + Math.cos(q * .9) * u * .34, m.y + Math.sin(q * .9) * u * .28, u * .06]); gotas.push([m.x + Math.cos(q * .5 + 3) * u * .36, m.y + Math.sin(q * .7 + 3) * u * .32, u * .042]); }
      else if (i === 1) { const s = (Math.sin(q * .9) + 1) / 2, sep = u * (.1 + s * .22); gotas.push([m.x - sep, m.y + sep * .18, u * .16], [m.x + sep, m.y - sep * .18, u * .135], [m.x + Math.sin(q * 1.4) * u * .05, m.y - u * .34 + s * u * .1, u * .038]); }
      else if (i === 2) { for (let j = 0; j < 3; j++) { const a = j / 3 * 6.283 + q * .34, R = u * (.17 + Math.sin(q * .7) * .025); gotas.push([m.x + Math.cos(a) * R, m.y + Math.sin(a) * R, u * .13]); } }
      else { const s = (q * .32) % 1, sube = eio(s); gotas.push([m.x - u * .04, m.y + u * (.24 - sube * .08), u * .15], [m.x + u * (.02 + sube * .2), m.y + u * (.14 - sube * .56), u * .115 * (1 - lim((s - .82) / .18))], [m.x + u * (.01 + sube * .08), m.y + u * (.18 - sube * .3), u * .05 * (1 - s)]); }
    });
    L.pintar(gotas, { k: 16, borde: 46 });
  });
}

/* ---------- 2D: lente sobre el retrato y lupa sobre los servicios ---------- */
function lentes() {
  const fig = $('.personas__foto'), lente = $('.personas__lente'), img = fig.querySelector('img');
  let x = .56, y = .36, mx = x, my = y, encima = false;
  fig.addEventListener('pointermove', (e) => { const r = fig.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; encima = true; });
  fig.addEventListener('pointerleave', () => (encima = false));
  animar(fig, (t, dt) => {
    if (!encima && !quieto) { mx = .53 + Math.sin(t * .45) * .13; my = .4 + Math.sin(t * .67) * .12; }
    x += (mx - x) * Math.min(1, dt * 6); y += (my - y) * Math.min(1, dt * 6);
    const W = fig.clientWidth, H = fig.clientHeight, R = lente.offsetWidth / 2, Z = 1.55;
    if (!img.naturalWidth) return;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s, ox = (W - iw) / 2, oy = (H - ih) / 2;
    lente.style.translate = `${x * W - R}px ${y * H - R}px`;
    lente.style.backgroundImage = `url("${img.src}")`; lente.style.backgroundSize = `${iw * Z}px ${ih * Z}px`;
    lente.style.backgroundPosition = `${R - (x * W - ox) * Z}px ${R - (y * H - oy) * Z}px`;
  });
  const caja = $('.serv__caja'), lista = $('.serv__lista'), lupa = $('.lupa'), vista = $('.lupa__vista');
  vista.innerHTML = lista.outerHTML;
  let lx = 0, ly = 0, tx = 0, ty = 0;
  caja.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = caja.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!lupa.classList.contains('activa')) { lx = tx; ly = ty; lupa.classList.add('activa'); } });
  caja.addEventListener('pointerleave', () => lupa.classList.remove('activa'));
  animar(caja, (t, dt) => {
    lx += (tx - lx) * Math.min(1, dt * 11); ly += (ty - ly) * Math.min(1, dt * 11);
    const R = lupa.offsetWidth / 2, Z = 1.18;
    lupa.style.translate = `${lx}px ${ly}px`; vista.style.width = `${lista.offsetWidth}px`;
    vista.style.transform = `translate(${R - lx * Z}px, ${R - ly * Z}px) scale(${Z})`;
  });
}

/* ---------- cierre ---------- */
function cierre() {
  const sec = $('#cierre'), cv = $('.cierre__cv'), L = lienzoGotas(cv); if (!L) return;
  L.fondos((c, w, h) => titular(w < h ? ['Hablemos', 'de tu', 'idea'] : ['Hablemos', 'de tu idea'], { fondo: PROFUNDA, tinta: PAPEL, acento: MENTA, sube: .07 })(c, w, h), null);
  const mano = { x: 0, y: 0 };
  animar(sec, (t, dt) => {
    L.medir();
    const { cw, ch } = L.m, u = Math.min(cw, ch), b = cv.getBoundingClientRect(), q = quieto ? 3 : t;
    const dentro = puntero.activo && puntero.y > b.top && puntero.y < b.bottom;
    const mx = dentro ? puntero.x - b.left : cw * (.5 + Math.sin(q * .37) * .32), my = dentro ? puntero.y - b.top : ch * (.42 + Math.sin(q * .52) * .14);
    mano.x += (mx - mano.x) * Math.min(1, dt * 4); mano.y += (my - mano.y) * Math.min(1, dt * 4);
    const s = (Math.sin(q * .42) + 1) / 2;
    L.pintar([[mano.x, mano.y, u * .115], [cw * (.8 - s * .06), ch * (.2 + s * .05), u * .09], [cw * (.84 - s * .13), ch * (.3 - s * .02), u * .055], [cw * (.14 + s * .05), ch * (.64 - s * .08), u * .07]], { k: 52, oscuro: 1, borde: 74 });
  });
}

(async () => {
  await fuentesListas();
  const img = await imagen('../comun/fotos/knit.webp').catch(() => null);
  montar('gota');
  const espera = carga();
  if (img) portada(img);
  await espera;
  pasos(); lentes(); cierre();
})();
