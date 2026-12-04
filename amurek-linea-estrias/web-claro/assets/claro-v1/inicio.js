/* AMUREK · inicio «cristal claro» */
import { $, $$, lim, mezcla, entre, eio, quieto, avance, animar, alVer, fuentesListas } from './base.js';
import { logo } from './marca.js';
import { portada } from './portada.js';
import { lineas } from './lineas.js';
import { servicios } from './servicios.js';
import { proceso } from './proceso.js';
import { cierre } from './cierre.js';

$$('[data-logo]').forEach((e) => (e.innerHTML = logo()));
$$('[data-grande]').forEach((e) => (e.innerHTML = logo('', true)));

/* ---------- navegación: toma el tono de la sección y se aparta al bajar ---------- */
function navegacion() {
  const nav = $('.nav'), partes = $$('[data-tema]').filter((e) => e !== nav), portadaSec = $('#inicio'), grande = $('.hero__logo');
  const boton = $('.nav__menu'), menu = $('#menu'), fondo = [$('main'), $('footer')];
  const enlaces = $$('.nav__enlaces a'), destinos = enlaces.map((a) => $(a.getAttribute('href')));
  let antes = scrollY, pide = false;
  const mira = () => {
    pide = false;
    let tema = 'oscuro';
    for (const s of partes) { const r = s.getBoundingClientRect(); if (r.top <= 38 && r.bottom > 38) tema = s.dataset.tema; }
    const abierta = !menu.hidden, arriba = scrollY < 40;
    nav.dataset.tema = abierta ? 'oscuro' : tema;
    nav.classList.toggle('solida', !arriba && !abierta);
    /* mientras se ve el nombre en grande, la barra no lo repite */
    nav.classList.toggle('sin-marca', !abierta && grande.getBoundingClientRect().bottom > 56 && portadaSec.getBoundingClientRect().bottom > 120);
    const d = scrollY - antes;
    if (Math.abs(d) > 6) { nav.classList.toggle('oculta', d > 0 && scrollY > innerHeight * .6 && !abierta); antes = scrollY; }
    if (arriba) nav.classList.remove('oculta');
    /* la sección actual es la última que ya empezó, sea cual sea su orden en el menú */
    let aqui = 0, cerca = -Infinity;
    destinos.forEach((s, i) => { const y = s ? s.getBoundingClientRect().top : Infinity; if (y < innerHeight * .5 && y > cerca) { cerca = y; aqui = i; } });
    enlaces.forEach((a, i) => { if (i === aqui) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(mira); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); mira();
  const poner = (si) => { menu.hidden = !si; boton.setAttribute('aria-expanded', si); document.documentElement.style.overflow = si ? 'hidden' : ''; fondo.forEach((e) => (e.inert = si)); nav.classList.remove('oculta'); mira(); };
  boton.addEventListener('click', () => poner(menu.hidden));
  menu.addEventListener('click', (e) => e.target.closest('a') && poner(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { poner(false); boton.focus(); } });
  matchMedia('(min-width: 1041px)').addEventListener('change', (e) => e.matches && poner(false));
}

/* cada titular es una sola frase que sube palabra por palabra */
function titulares() {
  $$('[data-sube]').forEach((t) => {
    let n = 0, ultima = null;
    const frag = document.createDocumentFragment();
    [...t.childNodes].forEach((nodo) => {
      if (nodo.nodeType === 3) nodo.textContent.split(/(\s+)/).forEach((trozo) => {
        if (!trozo) return;
        if (!trozo.trim()) return frag.append(' ');
        const caja = document.createElement('span'), dentro = caja.appendChild(document.createElement('span'));
        caja.className = 'pal'; caja.style.setProperty('--n', n++); dentro.textContent = trozo; frag.append(caja); ultima = dentro;
      });
      else if (nodo.classList && nodo.classList.contains('punto') && ultima) ultima.append(nodo);
      else { frag.append(nodo); ultima = null; }
    });
    t.replaceChildren(frag); t.classList.add('sube');
  });
}
function bloques() {
  $$('.ver, .sube').forEach((e) => alVer(e, () => e.classList.add('visto'), .12));
}

/* ---------- portada: la palabra cambia y, tras tres vueltas, descansa ---------- */
function gira() {
  const s = $('.gira__p'), titular = $('.hero__t'), sec = $('#inicio'), palabras = ['forma', 'movimiento', 'comunidad', 'clientes', 'pantalla'];
  if (quieto) return;
  let i = 0, pasos = palabras.length * 3;
  s.addEventListener('animationend', (e) => { if (e.animationName === 'palabra-entra') s.classList.remove('entra'); });
  const reloj = setInterval(() => {
    if (document.hidden || sec.dataset.pausa || !sec.classList.contains('llega') || titular.matches(':hover') || sec.getBoundingClientRect().bottom < innerHeight * .4) return;
    i = (i + 1) % palabras.length;
    if (--pasos <= 0 && i === 0) clearInterval(reloj);
    s.classList.remove('entra'); s.classList.add('sale');
    setTimeout(() => { s.textContent = palabras[i]; s.classList.remove('sale'); void s.offsetWidth; s.classList.add('entra'); }, 300);
  }, 2900);
}

/* ---------- tira de categorías: corre sola y se puede detener ---------- */
function tira() {
  const caja = $('.tira'), pista = $('.tira__pista'), boton = $('.tira__pausa');
  if (quieto) { boton.hidden = true; caja.classList.add('detenida'); return; }
  [...pista.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });
  boton.addEventListener('click', () => { const si = caja.classList.toggle('detenida'); boton.textContent = si ? 'Reanudar' : 'Pausar'; });
}

/* ---------- video ---------- */
function videos() {
  const principal = $('.reel__v video');
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !quieto) principal.play().catch(() => {}); else principal.pause(); }, { threshold: .3 }).observe(principal);
  const visor = $('#visor'), v = visor.querySelector('video');
  const abrir = (ruta, formatos = ['webm', 'mp4']) => {
    v.innerHTML = formatos.map((f) => `<source src="${ruta}.${f}" type="video/${f}">`).join('');
    v.load(); visor.showModal(); v.play().catch(() => {});
  };
  $$('[data-reproducir]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.reproducir)));
  visor.querySelector('button').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => e.target === visor && visor.close());
  visor.addEventListener('close', () => { v.pause(); v.innerHTML = ''; v.load(); });
  abanico(abrir);
}

/* reels: solo el abierto se mueve; si nadie elige, van pasando dos vueltas */
function abanico(abrir) {
  const lista = $('.abanico'), filas = $$('li', lista);
  let i = 0, quedan = 4.6, ver = false, vueltas = filas.length * 2;
  const mover = () => filas.forEach((li, k) => { const x = li.querySelector('video'); if (!x) return; if (k === i && ver && !quieto) x.play().catch(() => {}); else x.pause(); });
  const abre = (k) => { i = k; quedan = 4.6; filas.forEach((li, n) => li.classList.toggle('is-on', n === k)); mover(); };
  filas.forEach((li, k) => {
    const b = li.querySelector('button'); let estaba = false;
    const ruta = b.dataset.reel, formatos = li.querySelector('source[type="video/webm"]') ? ['webm', 'mp4'] : ['mp4'];
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abre(k));
    b.addEventListener('focus', () => abre(k));
    b.addEventListener('pointerdown', () => (estaba = li.classList.contains('is-on')));
    b.addEventListener('click', (e) => { const listo = estaba || e.detail === 0; vueltas = 0; abre(k); estaba = true; if (listo && ruta) abrir(ruta, formatos); });
  });
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; mover(); }, { threshold: .35 }).observe(lista);
  const angosto = matchMedia('(max-width: 760px)');
  lista.addEventListener('scroll', () => { if (!angosto.matches) return; const medio = lista.getBoundingClientRect().left + lista.clientWidth * .4; const k = filas.findIndex((li) => { const r = li.getBoundingClientRect(); return r.left <= medio && r.right >= medio; }); if (k >= 0 && k !== i) { vueltas = 0; abre(k); } }, { passive: true });
  if (!quieto) animar(lista, (t, dt) => { if (vueltas <= 0 || angosto.matches || lista.matches(':hover') || lista.contains(document.activeElement)) return; if ((quedan -= dt) <= 0) { vueltas--; abre((i + 1) % filas.length); } });
}

/* showreel: un solo movimiento, de pantalla grande a palabra dentro de la frase */
function showreel() {
  const sec = $('#showreel'), fija = $('.reel__fija'), caja = $('.reel__v'), hueco = $('.reel__hueco'), palabras = $$('.reel__w'), extras = $$('.reel__dato, .reel__play');
  if (quieto) return sec.classList.add('quieto');
  let p = -1;
  animar(sec, (t, dt) => {
    const meta = avance(sec); p = p < 0 ? meta : p + (meta - p) * Math.min(1, dt * 8);
    const W = fija.clientWidth, H = fija.clientHeight, lado = W < 700 ? 12 : W * .034, arriba = W < 700 ? 78 : 92;
    let x = 0, y = 0; for (let e = hueco; e && e !== fija; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const k = eio(lim((p - .13) / .6)), alto = hueco.offsetHeight;
    caja.style.left = `${mezcla(lado, x, k)}px`; caja.style.top = `${mezcla(arriba, y, k)}px`;
    caja.style.width = `${mezcla(W - lado * 2, hueco.offsetWidth, k)}px`; caja.style.height = `${mezcla(H - arriba - Math.max(lado, 16), alto, k)}px`;
    caja.style.borderRadius = `${mezcla(W < 700 ? 22 : 32, alto * .2, k)}px`;
    palabras.forEach((w, i) => { const v = entre(p, .46 + i * .09, .74 + i * .07); w.style.opacity = v; w.style.translate = `0 ${((1 - v) * .42).toFixed(3)}em`; });
    const a = 1 - entre(p, .14, .34); extras.forEach((e) => { e.style.opacity = a; });
  });
}

/* ---------- proyectos: todo precargado y cambio inmediato ---------- */
function vitrina() {
  const escena = $('.vitrina__escena'), figs = $$('figure', escena), tabs = $$('.vitrina__lista button'), hoja = $('.vitrina__hoja');
  let i = 0, ver = false, reloj = 0;
  const video = () => figs.forEach((f, k) => { const v = f.querySelector('video'); if (!v) return; if (k === i && ver && !quieto) v.play().catch(() => {}); else if (!f.classList.contains('is-antes')) v.pause(); });
  new IntersectionObserver(([x], io) => {
    if (!x.isIntersecting) return; io.disconnect();
    figs.forEach((f) => { const m = f.querySelector('img, video'); if (m.tagName === 'IMG') { m.loading = 'eager'; if (m.decode) m.decode().catch(() => {}); } else { m.preload = 'auto'; m.load(); video(); } });
  }, { rootMargin: '1400px 0px' }).observe(escena);
  function ir(k) {
    k = (k + figs.length) % figs.length; if (k === i) return;
    const antes = i; i = k; clearTimeout(reloj);
    figs.forEach((f, n) => { f.classList.remove('entra'); f.classList.toggle('is-antes', n === antes); f.classList.toggle('is-on', n === i); });
    void figs[i].offsetWidth; figs[i].classList.add('entra');
    hoja.classList.remove('pasa'); void hoja.offsetWidth; hoja.classList.add('pasa');
    tabs.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    escena.setAttribute('aria-label', `Ver el proyecto ${tabs[i].querySelector('b').textContent}`);
    video();
    reloj = setTimeout(() => { figs.forEach((f) => f.classList.remove('is-antes', 'entra')); video(); }, 560);
  }
  tabs.forEach((b, n) => {
    b.addEventListener('click', () => ir(n));
    b.addEventListener('pointerenter', (ev) => ev.pointerType === 'mouse' && ir(n));
    b.addEventListener('focus', () => ir(n));
    b.addEventListener('keydown', (ev) => {
      const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      const meta = paso ? (n + paso + tabs.length) % tabs.length : ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : -1;
      if (meta >= 0) { ev.preventDefault(); tabs[meta].focus(); }
    });
  });
  let x0 = null;
  escena.addEventListener('touchstart', (ev) => (x0 = ev.touches[0].clientX), { passive: true });
  escena.addEventListener('touchend', (ev) => { if (x0 === null) return; const d = ev.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 46) { ev.preventDefault(); ir(i + (d < 0 ? 1 : -1)); } });
  new IntersectionObserver(([x]) => { ver = x.isIntersecting; video(); }, { threshold: .3 }).observe(escena);
}

/* ---------- opiniones: una a la vez, a tu ritmo; y las cifras cuentan ---------- */
function voces() {
  const lista = $$('.voz'), [atras, sigue] = $$('.voces__mandos button'), n = $('.voces__n'), caja = $('.voces__escena');
  let i = 0;
  const ir = (k) => { lista[i].classList.remove('is-on'); i = (k + lista.length) % lista.length; lista[i].classList.add('is-on'); n.textContent = `${i + 1} de ${lista.length}`; };
  atras.addEventListener('click', () => ir(i - 1)); sigue.addEventListener('click', () => ir(i + 1));
  let x0 = null;
  caja.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  caja.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 46) ir(i + (d < 0 ? 1 : -1)); }, { passive: true });
  if (quieto) return;
  $$('[data-cuenta]').forEach((e) => {
    const fin = +e.dataset.cuenta;
    alVer(e, () => {
      const t0 = performance.now();
      const cuenta = () => { const k = lim((performance.now() - t0) / 1600); e.textContent = Math.round(fin * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(cuenta); };
      cuenta(); setTimeout(() => (e.textContent = fin), 1900);
    }, .6);
  });
}

/* ---------- pie: el nombre en grande ---------- */
function firma() {
  const caja = $('.pie__marca');
  caja.innerHTML = logo('', true);
  caja.querySelector('svg').insertAdjacentHTML('afterbegin', '<linearGradient id="pie-tinte" gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="202"><stop offset="0" stop-color="#F5F5F3"/><stop offset="1" stop-color="#F5F5F3" stop-opacity=".2"/></linearGradient>');
  alVer(caja, () => caja.classList.add('visto'), .4);
}
function correo() {
  const f = $('#correo'), i = f.querySelector('input'), aviso = f.querySelector('p');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = i.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { aviso.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    /* la propuesta es solo el home: el formulario sigue en la página de contacto publicada */
    location.href = `https://amurek.com/contacto.html?correo=${encodeURIComponent(v)}#form`;
  });
  i.addEventListener('input', () => i.removeAttribute('aria-invalid'));
}

/* ---------- arranque ---------- */
const seguro = (fn) => { try { fn(); } catch (e) { console.error(e); } };
(async () => {
  [titulares, navegacion, videos, tira, voces, correo, firma, vitrina].forEach(seguro);
  seguro(portada);
  await fuentesListas();
  [showreel, bloques, gira, lineas, servicios, proceso, cierre].forEach(seguro);
  const hero = $('#inicio');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('llega')));
  setTimeout(() => hero.classList.add('llega'), 600);
})();
