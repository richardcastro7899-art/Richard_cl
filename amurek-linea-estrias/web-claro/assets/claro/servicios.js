/* =========================================================
   AMUREK · servicios
   Cinco servicios conectados a un mismo nodo. Al elegir otro, el impulso viaja
   por su conexión y, al llegar, una pieza pequeña nace ahí y crece con la imagen.
   La conexión activa se va llenando: es el tiempo que queda.
   ========================================================= */
import { lienzoGL, CABECERA, PIEZA, imagen, videoMudo } from './gl.js';
import { $, $$, lim, mezcla, eio, quieto, animar, puntero } from './base.js';
import { hacer, suavizada, nodo, impulso, redondo } from './trazo.js';

const FRAG = CABECERA + `
uniform vec2 uRes, uTamA, uTamB, uFocoA, uFocoB;
uniform sampler2D uA, uB;
uniform vec4 uPieza, uOtra;
uniform float uR, uR2, uD, uMez, uZoomA, uZoomB, uGanA, uGanB, uBrillo;
vec3 foto(sampler2D t, vec2 q, vec4 caja, vec2 tam, vec2 foco, float zoom, float gan){
  return tono(cubrir(t, q - (caja.xy - caja.zw), caja.zw * 2., tam, foco, zoom) * gan);
}
vec3 vista(vec2 q, int cual){
  return cual == 0 ? foto(uA, q, uPieza, uTamA, uFocoA, uZoomA, uGanA) : foto(uB, q, uOtra, uTamB, uFocoB, uZoomB, uGanB);
}
` + PIEZA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 luz = normalize(vec2(-.6, -.8));
  vec4 g = pieza(p, uPieza.xy, uPieza.zw, uR, 46. * uD, 62. * uD, uD, luz, 0);
  float s = dot((p - uPieza.xy) / uPieza.w, vec2(.84, .54)) - uBrillo;
  g.rgb += BRILLO * (.045 * exp(-cuad(s / .17)) + .026 * exp(-cuad((s - .3) / .028)));
  vec3 col = g.rgb * g.a; float a = g.a;
  if (uMez > 0.) {
    col *= 1. - .66 * sombraPieza(p, uOtra.xy, uOtra.zw, uR2, 34. * uD) * (1. - uMez);
    vec4 h = pieza(p, uOtra.xy, uOtra.zw, uR2, 36. * uD, 48. * uD, uD, luz, 1);
    col = h.rgb * h.a + col * (1. - h.a); a = h.a + a * (1. - h.a);
  }
  o = vec4(col + grano() * a, a);
}`;

const ESPERA = 6.5, PASA = .95, VIAJE = .42;

export function servicios() {
  const sec = $('#servicios'); if (!sec) return;
  const cuerpo = $('.serv__cuerpo', sec), escena = $('.serv__escena', sec), cv = $('canvas', escena), panel = $('.serv__panel', sec);
  const tabs = $$('[role="tab"]', sec), paneles = $$('[role="tabpanel"]', sec), pausa = $('.serv__pausa', sec), fila = $('.serv__tabs', sec), svg = $('.serv__red', sec);
  const datos = tabs.map((t) => ({ src: t.dataset.img, video: t.dataset.video, foco: (t.dataset.foco || '.5,.5').split(',').map(Number), gan: +(t.dataset.gan || 1), alt: t.dataset.alt || '' }));
  const angosto = matchMedia('(max-width: 900px)');
  const L = lienzoGL(cv, FRAG, { alfa: true, tope: 1.5 });

  let activo = 0, de = 0, mez = 1, viaje = 0, quedan = ESPERA, rota = !quieto, frenado = quieto, encima = false, ver = false, pide = true, brillo = -.5;
  let caminos = [], tomas = [], lleno = null, enviar = null, centro = [0, 0];
  const decir = () => escena.setAttribute('aria-label', datos[activo].alt);

  /* ---------- la red: de cada nombre al nodo que alimenta la escena ---------- */
  const avance = () => {
    if (!lleno || !caminos[activo]) return;
    const c = caminos[activo], largo = c.getTotalLength(), k = rota ? lim(1 - quedan / ESPERA) : 1;
    lleno.setAttribute('d', c.getAttribute('d')); lleno.style.strokeDasharray = `${redondo(largo * k)} ${redondo(largo + 4)}`; lleno.style.opacity = k > .002 ? 1 : 0;
  };
  const marcarRed = () => { caminos.forEach((c, k) => c.classList.toggle('on', k === activo)); tomas.forEach((g, k) => g.classList.toggle('on', k === activo)); avance(); };
  function trazar() {
    svg.textContent = ''; caminos = []; tomas = []; lleno = null; enviar = null;
    if (angosto.matches) return;
    const a = cuerpo.getBoundingClientRect(), f = fila.getBoundingClientRect(), m = escena.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${redondo(a.width)} ${redondo(a.height)}`);
    centro = [m.left - a.left - 30, f.top - a.top + f.height / 2];
    const salidas = tabs.map((t) => { const r = t.getBoundingClientRect(); return [f.right - a.left - 9, r.top - a.top + r.height / 2]; });
    caminos = salidas.map((p) => hacer('path', { class: 'lazo', d: suavizada(p, centro) }, svg));
    hacer('path', { class: 'lazo on', d: `M${redondo(centro[0])} ${redondo(centro[1])}H${redondo(m.left - a.left + 4)}` }, svg);
    lleno = hacer('path', { class: 'lazo lazo--lleno' }, svg);
    tomas = salidas.map((p) => nodo(svg, p, 7.5));
    nodo(svg, centro, 15, 'nodo--idea', 3);
    enviar = impulso(hacer('circle', { class: 'chispa', r: 5 }, svg));
    marcarRed();
  }

  /* ---------- las imágenes se piden cuando la sección se acerca ---------- */
  const texturas = [], iVideo = datos.findIndex((d) => d.video);
  let video = null, respaldo = null, vacia = null;
  const mover = () => {
    if (!video) return;
    if (ver && !frenado && !document.documentElement.classList.contains('videos-quietos') && (activo === iVideo || (mez < 1 && de === iVideo))) video.play().catch(() => {});
    else video.pause();
  };
  const cargar = () => {
    if (!L) return;
    datos.forEach((d, i) => imagen(d.src).then((img) => { texturas[i] = L.textura(img, { foco: d.foco, mapas: !d.video }); pide = true; }).catch(() => {}));
    if (iVideo >= 0 && !quieto) { video = videoMudo(datos[iVideo].video); mover(); }
  };
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); cargar(); } }, { rootMargin: '900px 0px' }).observe(cuerpo);
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; pide = true; mover(); }, { threshold: .12 }).observe(cuerpo);

  if (L) {
    const c = document.createElement('canvas'); c.width = c.height = 2;
    const x = c.getContext('2d'); x.fillStyle = '#0c110f'; x.fillRect(0, 0, 2, 2);
    vacia = L.textura(c, { mapas: false });
  } else {
    sec.classList.add('sin-gl'); cv.remove();
    respaldo = escena.appendChild(document.createElement('img'));
    respaldo.alt = ''; respaldo.loading = 'lazy'; respaldo.src = datos[0].src;
  }

  /* ---------- elegir ---------- */
  const marca = () => { if (pausa) pausa.textContent = rota ? 'Pausar' : 'Reanudar'; avance(); };
  function elegir(i) {
    if (i === activo) return;
    tabs[activo].setAttribute('aria-selected', 'false'); tabs[activo].tabIndex = -1; paneles[activo].classList.remove('is-on');
    /* si la anterior ya casi llenaba la escena, pasa a ser la base */
    if (mez >= 1 || mez > .5) de = activo;
    mez = quieto ? 1 : .0001;
    activo = i; quedan = ESPERA; viaje = quieto || angosto.matches ? 0 : VIAJE;
    tabs[i].setAttribute('aria-selected', 'true'); tabs[i].tabIndex = 0; paneles[i].classList.add('is-on');
    if (respaldo) respaldo.src = datos[i].src;
    decir(); pide = true; mover(); marcarRed(); if (enviar) enviar(caminos[i], VIAJE * 1000);
    if (angosto.matches) { const t = tabs[i]; fila.scrollTo({ left: t.offsetLeft - fila.offsetLeft - (fila.clientWidth - t.offsetWidth) / 2, behavior: quieto ? 'instant' : 'smooth' }); }
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && !angosto.matches && elegir(i));
    t.addEventListener('focus', () => elegir(i));
    t.addEventListener('click', () => { rota = false; marca(); elegir(i); });
    t.addEventListener('keydown', (e) => {
      const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const meta = paso ? (i + paso + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
      if (meta < 0) return;
      e.preventDefault(); rota = false; marca(); tabs[meta].focus();
    });
  });
  if (pausa) {
    if (quieto) pausa.hidden = true;
    else pausa.addEventListener('click', () => { rota = !rota; frenado = !rota; quedan = ESPERA; marca(); mover(); });
  }
  cuerpo.addEventListener('pointerenter', (e) => (encima = e.pointerType === 'mouse'));
  cuerpo.addEventListener('pointerleave', () => (encima = false));
  marca(); decir();
  new ResizeObserver(() => { trazar(); pide = true; }).observe(cuerpo);
  document.addEventListener('videos', mover);
  /* desde la red de la portada */
  document.addEventListener('ir-servicio', (e) => { rota = false; marca(); elegir(e.detail); });

  /* ---------- pintar ---------- */
  function pintar(t, dt) {
    if (rota && ver && !encima && !panel.contains(document.activeElement) && mez >= 1) {
      quedan -= dt; avance();
      if (quedan <= 0) elegir((activo + 1) % tabs.length);
    }
    if (mez < 1) { if (viaje > 0) viaje -= dt; else { mez = Math.min(1, mez + dt / PASA); if (mez >= 1) mover(); } }
    if (!L) return;
    L.ritmo(dt);
    const m = L.medir(), d = m.d, movil = angosto.matches;
    const marco = escena.getBoundingClientRect(), x0 = marco.left - m.x;
    const ancho = m.cw - x0;
    const P = [(x0 + ancho / 2) * d, m.ch / 2 * d, (ancho / 2 - .5) * d, (m.ch / 2 - .5) * d];
    const enMarcha = mez < 1, e = eio(mez);
    /* de dónde sale la pieza pequeña: del nodo donde llega el impulso (en móvil, junto al nombre) */
    const r = tabs[activo].getBoundingClientRect(), a = cuerpo.getBoundingClientRect();
    const inicio = movil
      ? [lim(r.left + r.width / 2 - m.x, 64, m.cw - 64) * d, (m.ch - 34) * d, 56 * d, 26 * d]
      : [(a.left + centro[0] - m.x) * d, (a.top + centro[1] - m.y) * d, 15 * d, 17 * d];
    const otra = inicio.map((v, i) => mezcla(v, P[i], e));
    const radio = (movil ? 24 : 32) * d;

    if (video && !video.paused && video.readyState >= 2 && texturas[iVideo]) L.refrescar(texturas[iVideo], video);
    const iA = enMarcha ? de : activo, A = texturas[iA] || vacia, B = texturas[activo] || vacia;
    const base = 1.045 + (frenado ? 0 : .018 * Math.sin(t * .24));
    const dentro = !quieto && puntero.activo && puntero.y > marco.top && puntero.y < marco.bottom;
    brillo += ((dentro ? -.5 + (lim((puntero.x - marco.left) / marco.width, -.3, 1.3) - .5) * .9 : -.5) - brillo) * Math.min(1, dt * 2.5);

    L.usar();
    L.ligar('uA', 0, A); L.ligar('uB', 1, B);
    L.poner('uRes', m.w, m.h); L.poner('uD', d);
    L.poner('uTamA', A.w, A.h); L.poner('uTamB', B.w, B.h);
    L.poner('uFocoA', ...A.foco); L.poner('uFocoB', ...B.foco);
    L.poner('uZoomA', base); L.poner('uZoomB', base + .12 * (1 - e));
    L.poner('uGanA', datos[iA].gan); L.poner('uGanB', datos[activo].gan);
    L.poner('uPieza', ...P); L.poner('uOtra', ...otra);
    L.poner('uR', radio); L.poner('uR2', mezcla(14 * d, radio, e));
    L.poner('uMez', enMarcha && viaje <= 0 ? mez : 0); L.poner('uBrillo', brillo);
    L.dibujar();
  }
  if (quieto) {
    new ResizeObserver(() => (pide = true)).observe(cuerpo);
    animar(cuerpo, () => { if (pide) { pide = false; pintar(0, .016); } });
  } else animar(cuerpo, pintar);
}
