/* =========================================================
   AMUREK · la portada
   La luz que fluye de la web publicada y, delante, una sola pieza de vidrio con
   un proyecto dentro. El siguiente entra como una pieza pequeña que crece hasta
   ocuparla.
   ========================================================= */
import { lienzoGL, CABECERA, PIEZA, HUMO, imagen, videoMudo } from './gl.js';
import { $, lim, eio, sale, mezcla, quieto, animar, puntero } from './base.js';

const OBRAS = [
  { img: 'assets/ref/w-golden.webp', nombre: 'Nómada', tipo: 'Identidad y papelería', foco: [.5, .4] },
  { img: 'assets/ref/trailer-a.webp', video: 'assets/ref/trailer-a', nombre: 'Aurora', tipo: 'Spot de lanzamiento', foco: [.5, .5] },
  { img: 'assets/ref/w-saddas.webp', nombre: 'Carmín', tipo: 'Campaña de producto', foco: [.5, .5] }
];
const ESPERA = 4.8, PASA = 1.25, CAMBIOS = 12;

const FRAG = CABECERA + `
uniform vec2 uRes, uTamA, uTamB, uFocoA, uFocoB, uCorre;
uniform sampler2D uHumo, uA, uB;
uniform vec4 uPieza, uOtra;
uniform float uR, uR2, uD, uMez, uZoom, uVe, uBrillo;
vec3 foto(sampler2D t, vec2 q, vec4 caja, vec2 tam, vec2 foco, float zoom){
  vec3 c = tono(cubrir(t, q - uCorre - (caja.xy - caja.zw), caja.zw * 2., tam, foco, zoom));
  /* una sombra arriba a la izquierda para que el nombre se lea siempre */
  float y = (q.y - caja.y + caja.w) / (caja.w * 2.);
  float x = (q.x - caja.x + caja.z) / (caja.z * 2.);
  return mix(c, TINTA, mix(.78, .5, smoothstep(.35, .95, x)) * (1. - smoothstep(.08, .42, y)));
}
vec3 vista(vec2 q, int cual){
  return cual == 0 ? foto(uA, q, uPieza, uTamA, uFocoA, 1.07) : foto(uB, q, uOtra, uTamB, uFocoB, uZoom);
}
` + PIEZA + `
vec3 fondo(vec2 p){
  float l = texture(uHumo, vec2(p.x / uRes.x, 1. - p.y / uRes.y)).r;
  return mix(TINTA + vec3(.8, .85, .83) * l * .74, MENTA, .09 * l * l);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 luz = normalize(vec2(-.6, -.8));
  vec3 col = fondo(p);
  col *= 1. - .62 * uVe * sombraPieza(p, uPieza.xy, uPieza.zw, uR, 62. * uD);
  vec4 g = pieza(p, uPieza.xy, uPieza.zw, uR, 40. * uD, 54. * uD, uD, luz, 0);
  if (g.a > 0.) {
    if (uMez > 0.) {
      g.rgb *= 1. - .6 * sombraPieza(p, uOtra.xy, uOtra.zw, uR2, 30. * uD) * (1. - uMez);
      vec4 h = pieza(p, uOtra.xy, uOtra.zw, uR2, 32. * uD, 42. * uD, uD, luz, 1);
      g.rgb = mix(g.rgb, h.rgb, h.a);
    }
    /* el reflejo ancho de la cara: se mueve con quien mira */
    float s = dot((p - uPieza.xy) / uPieza.w, vec2(.84, .54)) - uBrillo;
    g.rgb += BRILLO * (.05 * exp(-cuad(s / .17)) + .03 * exp(-cuad((s - .3) / .028)));
    col = mix(col, g.rgb, g.a * uVe);
  }
  o = vec4(col + grano(), 1.);
}`;

export function portada() {
  const sec = $('#inicio'), cv = $('.hero__cv'), hueco = $('.hero__pieza'), pausa = $('.hero__pausa');
  const nombre = $('.hero__nombre'), t1 = $('b', nombre), t2 = $('span', nombre);
  const decir = (o) => { t1.textContent = o.nombre; t2.textContent = o.tipo; hueco.setAttribute('aria-label', `Proyecto ${o.nombre}: ${o.tipo.toLowerCase()}`); };
  const L = lienzoGL(cv, FRAG, { tope: 1.4 });
  const luzPr = L && L.programa(HUMO);
  if (!L || !luzPr) {
    sec.classList.add('sin-gl'); pausa.hidden = true;
    const img = hueco.insertBefore(new Image(), hueco.firstChild);
    img.alt = ''; img.src = OBRAS[0].img;
    return;
  }
  const humo = L.capa();
  const lleno = document.createElement('canvas'); lleno.width = lleno.height = 2;
  { const x = lleno.getContext('2d'); x.fillStyle = '#0c110f'; x.fillRect(0, 0, 2, 2); }
  const vacia = L.textura(lleno, { mapas: false });

  const texturas = [], videos = [];
  let sucio = true, ver = true;
  OBRAS.forEach((o, i) => {
    imagen(o.img).then((img) => { texturas[i] = L.textura(img, { foco: o.foco, mapas: !o.video }); sucio = true; }).catch(() => {});
    if (o.video && !quieto) videos[i] = videoMudo(o.video);
  });

  let actual = 0, sigue = 1, mez = 0, quedan = ESPERA, cambios = 0, encima = false, dicho = true;
  let t0 = 0, mx = .5, my = .5, reloj = 14, parado = false;
  hueco.addEventListener('pointerenter', (e) => (encima = e.pointerType === 'mouse'));
  hueco.addEventListener('pointerleave', () => (encima = false));
  const mover = () => videos.forEach((v, i) => { if (!v) return; if (ver && !parado && (i === actual || (mez > 0 && i === sigue))) v.play().catch(() => {}); else v.pause(); });
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; sucio = true; mover(); }).observe(sec);
  if (quieto) pausa.hidden = true;
  else pausa.addEventListener('click', () => {
    parado = !parado;
    pausa.setAttribute('aria-pressed', parado);
    pausa.setAttribute('aria-label', `${parado ? 'Reanudar' : 'Pausar'} el movimiento de la portada`);
    if (parado) sec.dataset.pausa = '1'; else delete sec.dataset.pausa;
    mover();
  });

  function pintar(t, dt) {
    if (!quieto) {
      L.ritmo(dt);
      if (!parado) reloj += dt;
      if (mez === 0 && ver && !encima && !parado && cambios < CAMBIOS && texturas[(actual + 1) % OBRAS.length]) {
        quedan -= dt;
        if (quedan <= 0) { sigue = (actual + 1) % OBRAS.length; mez = .0001; dicho = false; cambios++; nombre.classList.add('cambia'); mover(); }
      } else if (mez > 0) {
        mez = Math.min(1, mez + dt / PASA);
        if (!dicho && mez > .55) { dicho = true; decir(OBRAS[sigue]); nombre.classList.remove('cambia'); }
        if (mez >= 1) { actual = sigue; mez = 0; quedan = ESPERA; mover(); }
      }
    }
    const m = L.medir(), d = m.d, r = hueco.getBoundingClientRect();
    if (!t0 && sec.classList.contains('llega')) t0 = performance.now();
    const ve = quieto ? 1 : sale(t0 ? lim((performance.now() - t0 - 420) / 1100) : 0);
    const dentro = !quieto && puntero.activo;
    const k = Math.min(1, dt * 2.4);
    mx += ((dentro ? lim(puntero.x / innerWidth) : .5) - mx) * k;
    my += ((dentro ? lim(puntero.y / innerHeight) : .5) - my) * k;

    /* la pieza va donde la página le hace sitio */
    const cx = (r.left - m.x + r.width / 2) * d, cy = (r.top - m.y + r.height / 2) * d;
    const crece = mezcla(.94, 1, ve), hw = r.width / 2 * d * crece, hh = r.height / 2 * d * crece;
    const radio = (m.cw < 700 ? 24 : 32) * d;
    const e = eio(mez);
    const otra = [cx + hw * .44 * (1 - e), cy + hh * .56 * (1 - e), hw * mezcla(.2, 1, e), hh * mezcla(.17, 1, e)];

    humo.preparar(m.cw * .5, m.ch * .5);
    humo.pintar(luzPr, (w, h) => {
      L.poner('uRes', w, h); L.poner('uT', reloj);
      L.poner('uMouse', mx, my); L.poner('uAngosto', m.cw < 900 ? 1 : 0);
    });

    const v = videos[1];
    if (v && !v.paused && v.readyState >= 2 && texturas[1]) L.refrescar(texturas[1], v);
    const A = texturas[actual] || vacia, B = texturas[mez > 0 ? sigue : actual] || vacia;
    L.ligar('uHumo', 0, humo.tex); L.ligar('uA', 1, A); L.ligar('uB', 2, B);
    L.poner('uRes', m.w, m.h); L.poner('uD', d); L.poner('uVe', ve);
    L.poner('uTamA', A.w, A.h); L.poner('uTamB', B.w, B.h);
    L.poner('uFocoA', ...A.foco); L.poner('uFocoB', ...B.foco);
    L.poner('uPieza', cx, cy, hw, hh); L.poner('uOtra', ...otra);
    L.poner('uR', radio); L.poner('uR2', mezcla(14 * d, radio, e));
    L.poner('uMez', mez); L.poner('uZoom', mezcla(1.22, 1.07, e));
    L.poner('uCorre', (mx - .5) * -12 * d, (my - .5) * -9 * d);
    L.poner('uBrillo', -.5 + (mx - .5) * .9 + (quieto ? 0 : Math.sin((reloj - 14) * .17) * .07));
    L.dibujar();
  }

  decir(OBRAS[0]);
  if (quieto) {
    const otra = () => { pintar(0, .016); };
    new ResizeObserver(() => (sucio = true)).observe(sec);
    animar(sec, () => { if (sucio) { sucio = false; otra(); } });
  } else animar(sec, pintar);
}
