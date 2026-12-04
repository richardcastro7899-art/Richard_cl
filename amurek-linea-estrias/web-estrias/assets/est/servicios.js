/* =========================================================
   AMUREK · servicios
   Una sola escena: a la izquierda el vidrio acanalado sostiene la lista; a la
   derecha se ve de qué trata cada servicio. Al elegir otro, una hoja de vidrio
   cruza la imagen y deja la nueva a su paso.
   ========================================================= */
import { lienzoGL, COMUN, LAMINA, imagen } from './motor.js';
import { $, $$, lim, mezcla, eio, quieto, animar } from './base.js';

const FRAG = COMUN + `
uniform vec2 uRes, uTamA, uTamB, uFocoA, uFocoB, uZoom, uGan;
uniform sampler2D uA, uB;
uniform float uD, uZona, uCaja, uFrente, uHoja, uMez, uPaso, uPasoHoja, uOscuro;
float gM;
vec3 foto(sampler2D t, vec2 q, vec2 tam, vec2 foco, float zoom, float gan, float b){
  return tono(cubrir(t, q - vec2(uCaja, 0.), vec2(uRes.x - uCaja, uRes.y), tam, foco, zoom, b) * gan);
}
vec3 escena(vec2 q, float borron){
  if (gM <= .002) return foto(uA, q, uTamA, uFocoA, uZoom.x, uGan.x, borron);
  if (gM >= .998) return foto(uB, q, uTamB, uFocoB, uZoom.y, uGan.y, borron);
  return mix(foto(uA, q, uTamA, uFocoA, uZoom.x, uGan.x, borron), foto(uB, q, uTamB, uFocoB, uZoom.y, uGan.y, borron), gM);
}
` + LAMINA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  /* la hoja que cruza va apenas inclinada */
  float xi = p.x + (p.y - uRes.y * .5) * .12, h1 = uFrente, h0 = uFrente - uHoja;
  bool hay = uHoja > 1., izq = p.x < uZona;
  gM = !hay ? 0. : izq ? smoothstep(0., .4, uMez) : 1. - smoothstep(h0, h1, xi);
  vec3 col;
  if (izq) {
    col = estriado(p, vec2(1., 0.), p.x - uZona, uPaso, 1., 1., 1.);
    col = mix(col, vec3(.027, .043, .035), uOscuro * (1. - .26 * smoothstep(uZona * .66, uZona, p.x)));
  } else if (hay && xi >= h0 && xi < h1) {
    col = estriado(p, vec2(.9929, .1191), xi - h0, uPasoHoja, 1., 1., 1.15);
  } else col = escena(p, 0.);
  /* el canto de la lámina fija */
  float a = p.x - uZona;
  col += REFLEJO * (.34 * exp(-cuad((a + 1.4 * uD) / (1.1 * uD))) + .035 * exp(-cuad((a + 15. * uD) / (10. * uD))) * step(a, 0.));
  col *= 1. - .34 * step(0., a) * exp(-max(a, 0.) / (24. * uD));
  /* y los de la hoja en marcha */
  if (hay && !izq) {
    float e0 = xi - h0, e1 = h1 - xi;
    col += REFLEJO * (.55 * exp(-cuad((e1 - 1.4 * uD) / (1.1 * uD))) + .3 * exp(-cuad((e0 - 1.2 * uD) / uD)) + .07 * exp(-cuad((e1 - 14. * uD) / (9. * uD))) * step(0., e1));
    col *= 1. - .34 * step(e1, 0.) * exp(min(e1, 0.) / (20. * uD));
    col *= 1. - .22 * step(e0, 0.) * exp(min(e0, 0.) / (12. * uD));
  }
  /* arriba y abajo se funde con la sección */
  float v = p.y / uRes.y;
  col = mix(col, TINTA, 1. - smoothstep(0., .15, v));
  col = mix(col, TINTA, smoothstep(.8, 1., v));
  o = vec4(col + grano(), 1.);
}`;

const ESPERA = 6.5, PASA = .95;

export function servicios() {
  const caja = $('.escenario'); if (!caja) return;
  const vista = $('.escenario__vista', caja), cv = $('canvas', vista), panel = $('.escenario__panel', caja);
  const tabs = $$('[role="tab"]', caja), paneles = $$('[role="tabpanel"]', caja), pausa = $('.escenario__pausa', caja);
  const datos = tabs.map((t) => ({ src: t.dataset.img, video: t.dataset.video, foco: (t.dataset.foco || '.5,.5').split(',').map(Number), gan: +(t.dataset.gan || 1), alt: t.dataset.alt || '' }));
  const angosto = matchMedia('(max-width: 900px)');
  const L = lienzoGL(cv, FRAG, { tope: 1.5 });
  vista.setAttribute('role', 'img');
  const decir = () => vista.setAttribute('aria-label', datos[activo].alt);

  let activo = 0, de = 0, a = 0, mez = 1, quedan = ESPERA, rota = !quieto, frenado = quieto, encima = false, ver = false, pide = true;

  /* ---------- texturas: se piden cuando la sección se acerca ---------- */
  const texturas = [];
  let vacia = null, video = null, iVideo = datos.findIndex((d) => d.video), respaldo = null;
  const cargar = () => {
    datos.forEach((d, i) => imagen(d.src).then((img) => { if (L) { texturas[i] = L.textura(2 + (i % 4), img, { foco: d.foco, mapas: !d.video }); pide = true; } }).catch(() => {}));
    if (iVideo >= 0 && !quieto && L) {
      video = document.createElement('video'); video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
      const ruta = datos[iVideo].video;
      video.innerHTML = `<source src="${ruta}.webm" type="video/webm"><source src="${ruta}.mp4" type="video/mp4">`;
      mover();
    }
  };
  const mover = () => {
    if (!video) return;
    if (ver && !frenado && (activo === iVideo || (mez < 1 && de === iVideo))) video.play().catch(() => {});
    else video.pause();
  };
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); cargar(); } }, { rootMargin: '900px 0px' }).observe(caja);
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; pide = true; mover(); }, { threshold: .12 }).observe(caja);

  if (L) vacia = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, 2, 2); return L.textura(0, c); })();
  else {
    caja.classList.add('sin-gl');
    respaldo = vista.appendChild(document.createElement('img'));
    respaldo.alt = ''; respaldo.src = datos[0].src;
  }

  /* ---------- elegir ---------- */
  const estadoPausa = () => { caja.classList.toggle('rota', rota); if (pausa) { pausa.textContent = rota ? 'Pausar' : 'Reanudar'; } };
  function elegir(i) {
    if (i === activo) return;
    tabs[activo].setAttribute('aria-selected', 'false'); tabs[activo].tabIndex = -1; paneles[activo].classList.remove('is-on');
    /* si la hoja iba a medias, se continúa desde donde está */
    if (mez >= 1 || mez > .45) { de = activo; mez = 0; }
    activo = i; quedan = ESPERA;
    tabs[i].setAttribute('aria-selected', 'true'); tabs[i].tabIndex = 0; paneles[i].classList.add('is-on');
    caja.style.setProperty('--av', 0);
    if (quieto) mez = 1;
    if (respaldo) respaldo.src = datos[i].src;
    decir(); pide = true; mover();
    if (angosto.matches) { const t = tabs[i], r = t.parentElement; r.scrollTo({ left: t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2, behavior: quieto ? 'instant' : 'smooth' }); }
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && !angosto.matches && elegir(i));
    t.addEventListener('focus', () => elegir(i));
    t.addEventListener('click', () => { rota = false; estadoPausa(); elegir(i); });
    t.addEventListener('keydown', (e) => {
      const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const meta = paso ? (i + paso + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
      if (meta < 0) return;
      e.preventDefault(); rota = false; estadoPausa(); tabs[meta].focus();
    });
  });
  if (pausa) {
    if (quieto) pausa.hidden = true;
    else pausa.addEventListener('click', () => { rota = !rota; frenado = !rota; quedan = ESPERA; caja.style.setProperty('--av', 0); estadoPausa(); mover(); });
  }
  caja.addEventListener('pointerenter', (e) => (encima = e.pointerType === 'mouse'));
  caja.addEventListener('pointerleave', () => (encima = false));
  estadoPausa(); decir();

  /* ---------- pintar ---------- */
  function pintar(t, dt) {
    if (rota && ver && !encima && !panel.contains(document.activeElement) && mez >= 1) {
      quedan -= dt; caja.style.setProperty('--av', lim(1 - quedan / ESPERA).toFixed(3));
      if (quedan <= 0) elegir((activo + 1) % tabs.length);
    }
    if (mez < 1) { mez = Math.min(1, mez + dt / PASA); if (mez >= 1) mover(); }
    if (!L) return;
    L.ritmo(dt);
    const m = L.medir(), d = m.d, movil = angosto.matches;
    const zona = movil ? m.cw * .13 : panel.offsetWidth;
    if (video && !video.paused && video.readyState >= 2 && texturas[iVideo]) {
      L.refrescar(texturas[iVideo], video);
      texturas[iVideo].w = video.videoWidth; texturas[iVideo].h = video.videoHeight;
    }
    const enMarcha = mez < 1, iA = enMarcha ? de : activo, A = texturas[iA] || vacia, B = texturas[activo] || vacia;
    const av = eio(mez), base = 1.035 + (frenado ? 0 : .018 * Math.sin(t * .24));
    const hoja = m.cw * (movil ? .5 : .24), frente = mezcla(zona - m.ch * .07, m.cw + hoja + m.ch * .07, av);
    L.usar();
    L.ligar('uA', 0, A.t); L.ligar('uB', 1, B.t);
    L.poner('uRes', m.w, m.h); L.poner('uD', d);
    L.poner('uTamA', A.w, A.h); L.poner('uTamB', B.w, B.h);
    L.poner('uFocoA', ...(A.foco || [.5, .5])); L.poner('uFocoB', ...(B.foco || [.5, .5]));
    L.poner('uZoom', base, base + .09 * (1 - av)); L.poner('uGan', datos[iA].gan, datos[activo].gan);
    L.poner('uZona', zona * d); L.poner('uCaja', (movil ? 0 : zona * .62) * d);
    L.poner('uHoja', enMarcha ? hoja * d : 0); L.poner('uFrente', frente * d); L.poner('uMez', mez);
    L.poner('uPaso', (movil ? zona / 2 : Math.max(40, zona / 9)) * d); L.poner('uPasoHoja', (m.cw / (movil ? 22 : 54)) * d);
    L.poner('uOscuro', movil ? .2 : .72);
    L.dibujar();
  }
  if (quieto) {
    /* sin movimiento: se repinta solo cuando algo cambia */
    new ResizeObserver(() => (pide = true)).observe(cv);
    animar(caja, () => { if (pide) { pide = false; pintar(0, .016); } });
  } else animar(caja, pintar);
}
