/* =========================================================
   AMUREK · reels, proyectos y opiniones
   Todo a la vista y a la vez. Lo que está activo se conecta, se enciende y
   recupera su color; lo demás espera con el filtro de la marca.
   ========================================================= */
import { $, $$, lim, quieto, animar, alVer } from './base.js';
import { hacer, curva, suavizada, nodo, impulso, redondo } from './trazo.js';

const raiz = document.documentElement;
const detenidos = () => quieto || raiz.classList.contains('videos-quietos');
const vigilar = (caja, fn, umbral = .2) => new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold: umbral }).observe(caja);

/* ---------- reels: los cuatro a la vez, unidos por un mismo hilo ---------- */
export function reels() {
  const caja = $('.rl'), items = $$('.rl__lista > li', caja), chispa = $('.rl__chispa', caja), boton = $('.rl__pausa'), videos = $$('video', caja);
  let activo = 0, quedan = 3.6, ver = false, encima = false;
  const sonar = () => videos.forEach((v) => { if (ver && !detenidos()) v.play().catch(() => {}); else v.pause(); });
  const seguir = () => {
    const n = $('.rl__hilo i', items[activo]), a = caja.getBoundingClientRect(), b = n.getBoundingClientRect();
    chispa.style.translate = `${redondo(b.left - a.left + b.width / 2)}px ${redondo(b.top - a.top + b.height / 2)}px`;
  };
  const poner = (i) => { activo = i; quedan = 3.6; items.forEach((li, k) => li.classList.toggle('is-on', k === i)); seguir(); };
  items.forEach((li, i) => {
    const m = $('.rl__marco', li);
    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encima = true; poner(i); } });
    m.addEventListener('pointerleave', () => (encima = false));
    m.addEventListener('focus', () => poner(i));
    m.addEventListener('pointerdown', () => poner(i));
  });
  if (quieto) boton.hidden = true;
  else boton.addEventListener('click', () => {
    const si = raiz.classList.toggle('videos-quietos');
    boton.textContent = si ? 'Reanudar videos' : 'Pausar videos';
    sonar(); document.dispatchEvent(new Event('videos'));
  });
  vigilar(caja, (si) => { ver = si; sonar(); }, .12);
  new ResizeObserver(seguir).observe(caja);
  if (!quieto) animar(caja, (t, dt) => { if (encima || detenidos() || caja.contains(document.activeElement)) return; if ((quedan -= dt) <= 0) poner((activo + 1) % items.length); });
}

/* ---------- proyectos: cuatro iguales alrededor de un mismo nodo ---------- */
export function obras() {
  const caja = $('.obras'), svg = $('.obras__red'), items = $$('.obra', caja), videos = $$('video', caja);
  let activo = 0, quedan = 3.8, ver = false, encima = false, caminos = [], enviar = null;
  const sonar = () => videos.forEach((v) => { if (ver && !detenidos()) v.play().catch(() => {}); else v.pause(); });
  const marcar = () => { items.forEach((li, k) => li.classList.toggle('is-on', k === activo)); caminos.forEach((c, k) => c.classList.toggle('on', k === activo)); };
  const poner = (i) => { quedan = 3.8; if (i === activo) return; activo = i; marcar(); if (enviar) enviar(caminos[i], 520); };

  function trazar() {
    svg.textContent = ''; caminos = []; enviar = null;
    const a = caja.getBoundingClientRect(), m = items.map((li) => { const r = $('.obra__v', li).getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; });
    const hueco = m[1].x - (m[0].x + m[0].w);
    if (hueco < 30) return;
    svg.setAttribute('viewBox', `0 0 ${redondo(a.width)} ${redondo(a.height)}`);
    const cx = m[0].x + m[0].w + hueco / 2, arriba = m[0].y + m[0].h / 2, abajo = m[2].y + m[2].h / 2, centro = [cx, (m[0].y + m[0].h + m[2].y) / 2];
    const llegadas = m.map((r, i) => [i % 2 ? r.x : r.x + r.w, i < 2 ? arriba : abajo]);
    caminos = llegadas.map((p, i) => hacer('path', { class: 'lazo', d: `M${redondo(centro[0])} ${redondo(centro[1])}C${redondo(centro[0])} ${redondo(p[1])} ${redondo(centro[0])} ${redondo(p[1])} ${redondo(p[0])} ${redondo(p[1])}` }, svg));
    llegadas.forEach((p, i) => hacer('circle', { class: 'toma', cx: redondo(p[0]), cy: redondo(p[1]), r: 4.5, 'data-i': i }, svg));
    nodo(svg, centro, Math.min(24, hueco * .27), 'nodo--idea', 3);
    enviar = impulso(hacer('circle', { class: 'chispa', r: 5 }, svg));
    marcar();
  }
  items.forEach((li, i) => {
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encima = true; poner(i); } });
    li.addEventListener('pointerleave', () => (encima = false));
    li.addEventListener('focusin', () => poner(i));
  });
  new ResizeObserver(trazar).observe(caja);
  vigilar(caja, (si) => { ver = si; sonar(); }, .08);
  document.addEventListener('videos', sonar);
  /* con el dedo no hay «encima»: manda la que está en el centro de la pantalla */
  if (matchMedia('(max-width: 760px)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) poner(items.indexOf(e.target)); }), { rootMargin: '-46% 0px -46% 0px' });
    items.forEach((li) => io.observe(li));
  } else if (!quieto) animar(caja, (t, dt) => { if (encima || caja.contains(document.activeElement) || !ver) return; if ((quedan -= dt) <= 0) poner((activo + 1) % items.length); });
}

/* ---------- opiniones: la voz en grande; el impulso viaja hacia la siguiente ---------- */
const SITIOS = [[.5, .13], [.86, .4], [.71, .83], [.27, .83], [.14, .4]];
const TURNO = 7;
export function voces() {
  const lista = $$('.voz'), [atras, sigue, pausa] = $$('.voces__mandos button'), n = $('.voces__n'), escena = $('.voces__escena');
  const red = $('.voces__red'), svg = $('svg', red), botones = $$('li button', red);
  let i = 0, paso = 0, rota = !quieto, encima = false, anillo = [], radios = [], nodos = [], chispa = null, lleno = null;
  botones.forEach((b, k) => { b.parentElement.style.left = `${SITIOS[k][0] * 100}%`; b.parentElement.style.top = `${SITIOS[k][1] * 100}%`; });

  function marcar() {
    botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    nodos.forEach((g, k) => g.classList.toggle('on', k === i));
    radios.forEach((c, k) => c.classList.toggle('on', k === i));
  }
  function ir(k) {
    k = (k + lista.length) % lista.length; paso = 0;
    if (k !== i) { lista[i].classList.remove('is-on'); i = k; lista[i].classList.add('is-on'); }
    n.textContent = `${i + 1} de ${lista.length}`; marcar(); avanzar();
  }
  /* el tramo hacia la siguiente se va llenando: es el tiempo que queda */
  function avanzar() {
    if (!lleno || !anillo.length) return;
    const c = anillo[i], largo = c.getTotalLength();
    lleno.setAttribute('d', c.getAttribute('d')); lleno.style.strokeDasharray = `${redondo(largo * paso)} ${redondo(largo + 4)}`;
    const p = c.getPointAtLength(largo * paso); chispa.setAttribute('cx', p.x); chispa.setAttribute('cy', p.y);
    lleno.style.opacity = chispa.style.opacity = rota && paso > 0 ? 1 : 0;
  }
  function trazar() {
    const w = red.clientWidth, h = red.clientHeight; if (!w) return;
    svg.textContent = ''; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const puntos = SITIOS.map(([x, y]) => [x * w, y * h]), centro = [w * .5, h * .51], mitad = Math.max(17, Math.min(w, h) * .062);
    radios = puntos.map((p, k) => hacer('path', { class: 'lazo', d: curva(p, centro, k % 2 ? .14 : -.14) }, svg));
    anillo = puntos.map((p, k) => hacer('path', { class: 'lazo lazo--anillo', d: curva(p, puntos[(k + 1) % puntos.length], -.17) }, svg));
    lleno = hacer('path', { class: 'lazo lazo--lleno' }, svg);
    chispa = hacer('circle', { class: 'chispa', r: 4.5 }, svg);
    nodo(svg, centro, mitad * 1.25, 'nodo--idea', 0);
    nodos = puntos.map((p) => nodo(svg, p, mitad, '', 3));
    red.style.setProperty('--mitad', `${redondo(mitad)}px`);
    marcar(); avanzar();
  }
  new ResizeObserver(trazar).observe(red);

  atras.addEventListener('click', () => ir(i - 1)); sigue.addEventListener('click', () => ir(i + 1));
  botones.forEach((b, k) => b.addEventListener('click', () => ir(k)));
  if (quieto) pausa.hidden = true;
  else pausa.addEventListener('click', () => { rota = !rota; pausa.textContent = rota ? 'Pausar' : 'Reanudar'; avanzar(); });
  escena.addEventListener('pointerenter', (e) => (encima = e.pointerType === 'mouse'));
  escena.addEventListener('pointerleave', () => (encima = false));
  let x0 = null;
  escena.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  escena.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 46) ir(i + (d < 0 ? 1 : -1)); }, { passive: true });
  if (quieto) return;
  animar(escena, (t, dt) => {
    if (!rota || encima || escena.contains(document.activeElement)) return;
    paso = Math.min(1, paso + dt / TURNO); if (paso >= 1) ir(i + 1); else avanzar();
  });
  $$('[data-cuenta]').forEach((e) => {
    const fin = +e.dataset.cuenta;
    alVer(e, () => {
      const t0 = performance.now();
      const cuenta = () => { const k = lim((performance.now() - t0) / 1600); e.textContent = Math.round(fin * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(cuenta); };
      cuenta(); setTimeout(() => (e.textContent = fin), 1900);
    }, .6);
  });
}
