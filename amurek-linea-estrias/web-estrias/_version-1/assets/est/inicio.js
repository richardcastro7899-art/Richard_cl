/* AMUREK · inicio «el punto y las estrías» */
import { vidrio, imagen } from './motor.js';
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, animar, alVer, puntero, fuentesListas } from './base.js';
import { logo } from './marca.js';
import { carga } from './carga.js';
import { inmersiva } from './intro.js?v=3';

$$('[data-logo]').forEach((e) => (e.innerHTML = logo()));

/* ---------- navegación: toma el tono de la sección y se aparta al bajar ---------- */
function navegacion() {
  const nav = $('.nav'), partes = $$('[data-tema]').filter((e) => e !== nav), primera = $('#inicio'), boton = $('.nav__menu'), menu = $('#menu');
  let antes = scrollY, pide = false;
  const mira = () => {
    pide = false;
    let tema = 'oscuro';
    for (const s of partes) { const r = s.getBoundingClientRect(); if (r.top <= 38 && r.bottom > 38) tema = s.dataset.tema; }
    const abierta = !menu.hidden, libre = primera.getBoundingClientRect().bottom > 90;
    nav.dataset.tema = abierta ? 'oscuro' : tema;
    nav.classList.toggle('solida', !libre && !abierta);
    const d = scrollY - antes;
    if (Math.abs(d) > 6) { nav.classList.toggle('oculta', d > 0 && !libre && !abierta); antes = scrollY; }
    if (libre) nav.classList.remove('oculta');
  };
  const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(mira); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); mira();
  const poner = (si) => { menu.hidden = !si; boton.setAttribute('aria-expanded', si); document.documentElement.style.overflow = si ? 'hidden' : ''; nav.classList.remove('oculta'); mira(); };
  boton.addEventListener('click', () => poner(menu.hidden));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { poner(false); boton.focus(); } });
  matchMedia('(min-width: 1041px)').addEventListener('change', (e) => e.matches && poner(false));
}

function bloques() { $$('.ver').forEach((e) => alVer(e, () => e.classList.add('visto'), .12)); }

/* ---------- portada: la palabra cambia ---------- */
function gira() {
  const s = $('.gira__p'), sec = $('#inicio'), palabras = ['forma', 'movimiento', 'comunidad', 'clientes', 'pantalla'];
  let i = 0;
  if (quieto) return;
  s.addEventListener('animationend', (e) => { if (e.animationName === 'estria-abre') s.classList.remove('entra'); });
  setInterval(() => {
    if (document.hidden || !sec.classList.contains('llega') || sec.getBoundingClientRect().bottom < innerHeight * .4) return;
    i = (i + 1) % palabras.length;
    s.classList.remove('entra'); s.classList.add('sale');
    setTimeout(() => { s.textContent = palabras[i]; s.classList.remove('sale'); void s.offsetWidth; s.classList.add('entra'); }, 310);
  }, 2900);
}

/* ---------- tira de categorías ---------- */
function tira() {
  const pista = $('.tira__pista');
  if (quieto) return;
  [...pista.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });
}

/* ---------- video ---------- */
function videos() {
  const enPantalla = (v, umbral) => new IntersectionObserver(([e]) => { if (e.isIntersecting && !quieto) v.play().catch(() => {}); else v.pause(); }, { threshold: umbral }).observe(v);
  enPantalla($('.reel__v video'), .3);
  $$('video[data-auto]').forEach((v) => enPantalla(v, .35));
  $$('.reels__fila video').forEach((v) => {
    if (tacto) return enPantalla(v, .7);
    const b = v.closest('button');
    b.addEventListener('pointerenter', () => v.play().catch(() => {}));
    b.addEventListener('pointerleave', () => v.pause());
  });
  const visor = $('#visor'), v = visor.querySelector('video');
  $$('[data-reproducir]').forEach((b) => b.addEventListener('click', () => {
    v.innerHTML = `<source src="${b.dataset.reproducir}.webm" type="video/webm"><source src="${b.dataset.reproducir}.mp4" type="video/mp4">`;
    v.load(); visor.showModal(); v.play().catch(() => {});
  }));
  visor.querySelector('button').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => e.target === visor && visor.close());
  visor.addEventListener('close', () => { v.pause(); v.innerHTML = ''; v.load(); });

  /* el showreel crece mientras llega, sin retener el scroll */
  const caja = $('.reel__v');
  if (!quieto) animar(caja, () => {
    const r = caja.getBoundingClientRect(), alto = caja.offsetHeight, arriba = r.top + r.height / 2 - alto / 2;
    const k = entre((innerHeight - arriba) / (innerHeight * .92), 0, 1);
    caja.style.scale = (.7 + .3 * k).toFixed(4); caja.style.borderRadius = `${((1 - k) * 22).toFixed(1)}px`;
  });
}

/* ---------- franjas: la imagen se alinea una vez y queda limpia ---------- */
function franjas(fig, clase, n, mover) {
  const media = fig.querySelector('img, video'); if (!media) return;
  const src = media.tagName === 'VIDEO' ? media.poster : media.currentSrc || media.src;
  fig.classList.add('velada');
  const soltar = () => { fig.classList.remove('velada'); fig.querySelectorAll(`:scope > .${clase}`).forEach((x) => x.remove()); };
  imagen(src).then((img) => {
    fig.querySelectorAll(`:scope > .${clase}`).forEach((x) => x.remove());
    const W = fig.offsetWidth, H = fig.offsetHeight; if (!W || !H) return soltar();
    const e = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * e, h = img.naturalHeight * e;
    const pos = getComputedStyle(media).objectPosition.split(' ').map((v) => (parseFloat(v) || 0) / 100);
    const capa = document.createElement('div'); capa.className = clase; capa.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) {
      const a = Math.round(i * W / n), b = Math.round((i + 1) * W / n), f = capa.appendChild(document.createElement('i'));
      f.style.cssText = `left:${a}px;width:${b - a + 1}px;background-image:url("${img.src}");background-size:${w}px ${h}px;background-position:${(W - w) * (pos[0] ?? .5) - a}px ${(H - h) * (pos[1] ?? .5)}px;transition-delay:${i * 34}ms`;
      mover(f, i);
    }
    fig.appendChild(capa);
    requestAnimationFrame(() => requestAnimationFrame(() => capa.classList.add(clase === 'persiana' ? 'abre' : 'junta')));
    setTimeout(soltar, 1250 + n * 34);
  }).catch(soltar);
  setTimeout(soltar, 3500);
}
const desfase = (f, i) => (f.style.transform = `translateY(${(i % 2 ? 1 : -1) * (7 + (i * 11) % 15)}%)`);

function obras() {
  if (!quieto) $$('[data-abre]').filter((f) => f.closest('.obra')).forEach((fig) => {
    fig.classList.add('velada');
    alVer(fig, () => franjas(fig, 'lamas', 9, desfase), .35);
  });
  /* el punto acompaña el cursor sobre cada obra */
  const mirar = $('.mirar'); let x = 0, y = 0, sobre = false;
  $$('.obra').forEach((o) => { o.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; sobre = true; x = e.clientX; y = e.clientY; }); o.addEventListener('pointerleave', () => (sobre = false)); });
  addEventListener('scroll', () => { if (sobre && !$('.obra:hover')) sobre = false; }, { passive: true });
  animar(null, (t, dt) => {
    mirar.classList.toggle('on', sobre);
    if (!sobre) return;
    x += (puntero.x - x) * Math.min(1, dt * 12); y += (puntero.y - y) * Math.min(1, dt * 12);
    mirar.style.translate = `${x}px ${y}px`;
  });
}

function equipo() {
  if (quieto) return;
  $$('[data-persianas]').forEach((fig, k) => {
    fig.classList.add('velada');
    alVer(fig, () => setTimeout(() => franjas(fig, 'persiana', 7, () => {}), k * 110), .35);
  });
}

/* ---------- servicios ---------- */
function servicios() {
  const filas = $$('.serv__lista > li');
  filas.forEach((li) => {
    const b = li.querySelector('button');
    b.addEventListener('click', () => {
      if (li.classList.contains('is-on')) return;
      filas.forEach((x) => { x.classList.remove('is-on'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
      li.classList.add('is-on'); b.setAttribute('aria-expanded', 'true');
      if (!quieto) { const fig = li.querySelector('[data-lamas]'); fig.classList.add('velada'); setTimeout(() => franjas(fig, 'lamas', 8, desfase), 430); }
    });
  });
}

/* ---------- testimonios ---------- */
function voces() {
  const marco = $('.voces__marco'), fichas = $$('figure', marco), caja = $('.voces__puntos');
  let i = 0, quedan = 7.5, x0 = null;
  const puntos = fichas.map((_, k) => { const b = caja.appendChild(document.createElement('button')); b.type = 'button'; b.setAttribute('aria-label', `Opinión ${k + 1}`); b.addEventListener('click', () => ir(k)); return b; });
  function ir(k) { i = (k + fichas.length) % fichas.length; quedan = 7.5; fichas.forEach((f, n) => f.classList.toggle('is-on', n === i)); puntos.forEach((p, n) => (n === i ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'))); }
  ir(0);
  if (!quieto) animar(marco, (t, dt) => { if (marco.matches(':hover') || caja.contains(document.activeElement)) return; if ((quedan -= dt) <= 0) ir(i + 1); });
  marco.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  marco.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) ir(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
}

/* ---------- cuatro lecturas: cada retrato con su patrón; se aclara donde miras ---------- */
async function lecturas() {
  const caja = $('.lect__caja'), cv = $('.lect__cv'), marcos = $$('.lect__marco');
  const imgs = await Promise.all(marcos.map((x) => imagen(x.dataset.foto)));
  const V = vidrio(cv, { alfa: true, tope: 1.6 }); if (!V) return;
  const focos = [[.5, .12], [.5, .3], [.5, .22], [.45, .4]];
  const O = imgs.map((i, k) => V.textura(i, focos[k]));
  /* [franjas, ángulo, modo] */
  const patrones = [[7, 0, 0], [18, 0, 0], [10, .5, 0], [11, 0, 1]];
  const claro = [0, 0, 0, 0], quiere = [false, false, false, false];
  $$('.lect__lista li').forEach((li, k) => { ['pointerenter', 'focus'].forEach((ev) => li.addEventListener(ev, () => (quiere[k] = true))); ['pointerleave', 'blur'].forEach((ev) => li.addEventListener(ev, () => (quiere[k] = false))); });
  caja.classList.add('con-gl');
  animar(caja, (t, dt) => {
    const m = V.medir(), g = V.g, B = cv.getBoundingClientRect();
    g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
    marcos.forEach((e, k) => {
      const r = e.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) return;
      const x = r.left - B.left, y = r.top - B.top;
      const centrado = tacto && Math.abs(r.top + r.height / 2 - innerHeight / 2) < r.height * .36;
      claro[k] += ((quiere[k] || centrado ? 1 : 0) - claro[k]) * Math.min(1, dt * 3.6);
      const c = claro[k] > .995 ? 1 : claro[k] < .005 ? 0 : claro[k], [n, ang, modo] = patrones[k], respira = quieto ? 0 : Math.sin(t * .55 + k * 1.7);
      g.scissor(Math.round(x * m.d), Math.round(m.h - (y + r.height) * m.d), Math.round(r.width * m.d), Math.round(r.height * m.d));
      V.pintar({ a: O[k], x, y, w: r.width, h: r.height, ancho: r.width / n, fuerza: (1 - c) * (.93 + respira * .07), ang: ang + respira * .022, modo, tono: .38 * (1 - c), pie: .1, zoom: 1.03 + c * .05, fase: quieto ? 0 : respira * 5 });
    });
  });
}

/* ---------- planes: el punto detrás de los cristales ---------- */
function planes() {
  const cv = $('.planes__sol'), V = vidrio(cv, { tope: 1.25 }); if (!V) return cv.remove();
  animar(cv, (t) => {
    const m = V.medir();
    V.pintar({ fondo: '#0A0A0A', fondo2: '#0C1F18', ancho: m.cw / 15, fase: quieto ? 0 : t * 6, brillo: .34, punto: [m.cw * .5, m.ch * .46, m.cw * .25, 1], colorPunto: '#74EDC0', colorPunto2: '#0B5C45', vent: [m.cw * (.5 + (quieto ? 0 : Math.sin(t * .38) * .3)), m.cw * .13, .96] });
  });
}

/* ---------- cierre: menta, y el punto profundo tras el vidrio ---------- */
function cierre() {
  const sec = $('#cta'), cv = $('.cierre__cv'), V = vidrio(cv, { tope: 1.6 }); if (!V) return;
  let vx = -1;
  animar(sec, (t, dt) => {
    const m = V.medir(), W = m.cw, H = m.ch, alto = W < 760, r = sec.getBoundingClientRect();
    const k = quieto ? 1 : eio(lim((innerHeight - r.top) / (innerHeight * .95)));
    const dentro = puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    const quiere = dentro ? puntero.x - r.left : W * (.74 + Math.sin(t * .45) * .2);
    if (vx < 0) vx = quiere; vx += (quiere - vx) * Math.min(1, dt * (dentro ? 5 : 1.8));
    const radio = alto ? Math.min(W * .27, 108) : Math.min(H * .3, W * .165);
    V.pintar({ fondo: '#74EDC0', fondo2: '#8DF3CD', ancho: W / (alto ? 9 : 19), fuerza: 1, brillo: .42, sombra: .55, fase: quieto ? 0 : t * 6, punto: [W * (alto ? .7 : .815), (alto ? 156 : H * .46) + (1 - k) * H * .2, radio * (.42 + .58 * k), 1], colorPunto: '#0B5C45', colorPunto2: '#05241B', vent: [vx, W * (alto ? .26 : .12), .97] });
  });
}

function pie() {
  const f = $('#correo'), i = f.querySelector('input'), aviso = f.querySelector('p');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = i.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { aviso.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    location.href = `contacto.html?correo=${encodeURIComponent(v)}#form`;
  });
}

/* ---------- arranque ---------- */
const seguro = (fn) => { try { const r = fn(); if (r && r.catch) r.catch((e) => console.error(e)); return r; } catch (e) { console.error(e); } };
(async () => {
  seguro(navegacion); seguro(videos); seguro(tira); seguro(servicios); seguro(voces); seguro(pie); seguro(obras); seguro(equipo);
  await fuentesListas();
  const intro = seguro(inmersiva);
  await carga(intro && intro.listo);
  seguro(bloques); seguro(gira); seguro(lecturas); seguro(planes); seguro(cierre);
})();
