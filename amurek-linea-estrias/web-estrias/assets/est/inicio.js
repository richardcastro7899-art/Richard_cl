/* AMUREK · inicio «un solo vidrio» */
import { imagen } from './motor.js';
import { $, $$, lim, mezcla, entre, eio, quieto, avance, animar, alVer, fuentesListas } from './base.js';
import { logo } from './marca.js';
import { portada } from './portada.js';
import { servicios } from './servicios.js';
import { vitrina, proceso } from './escenas.js';
import { estaticos } from './estatico.js';
import { cierre } from './cierre.js';

$$('[data-logo]').forEach((e) => (e.innerHTML = logo()));
$$('[data-grande]').forEach((e) => (e.innerHTML = logo('', true)));

/* ---------- navegación: toma el tono de la sección y se aparta al bajar ---------- */
function navegacion() {
  const nav = $('.nav'), partes = $$('[data-tema]').filter((e) => e !== nav), primera = $('#inicio'), boton = $('.nav__menu'), menu = $('#menu');
  const fondo = [$('main'), $('footer')];
  let antes = scrollY, pide = false;
  const mira = () => {
    pide = false;
    let tema = 'oscuro';
    for (const s of partes) { const r = s.getBoundingClientRect(); if (r.top <= 38 && r.bottom > 38) tema = s.dataset.tema; }
    /* la barra va suelta mientras dura la entrada y la portada */
    const abierta = !menu.hidden, libre = primera.getBoundingClientRect().bottom > innerHeight - 40;
    nav.dataset.tema = abierta ? 'oscuro' : tema;
    nav.classList.toggle('solida', !libre && !abierta);
    const d = scrollY - antes;
    if (Math.abs(d) > 6) { nav.classList.toggle('oculta', d > 0 && !libre && !abierta); antes = scrollY; }
    if (libre) nav.classList.remove('oculta');
  };
  const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(mira); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); mira();
  const poner = (si) => { menu.hidden = !si; boton.setAttribute('aria-expanded', si); document.documentElement.style.overflow = si ? 'hidden' : ''; fondo.forEach((e) => (e.inert = si)); nav.classList.remove('oculta'); mira(); };
  boton.addEventListener('click', () => poner(menu.hidden));
  menu.addEventListener('click', (e) => e.target.closest('a') && poner(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { poner(false); boton.focus(); } });
  matchMedia('(min-width: 1041px)').addEventListener('change', (e) => e.matches && poner(false));
}

function bloques() {
  $$('.ver').forEach((e) => alVer(e, () => e.classList.add('visto'), .12));
  $$('.sube').forEach((e) => alVer(e, () => e.classList.add('visto'), .2));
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

/* ---------- portada: la palabra cambia y, tras tres vueltas, descansa ---------- */
function gira() {
  const s = $('.gira__p'), titular = $('.hero__t'), sec = $('#inicio'), palabras = ['forma', 'movimiento', 'comunidad', 'clientes', 'pantalla'];
  if (quieto) return;
  let i = 0, pasos = palabras.length * 3;
  s.addEventListener('animationend', (e) => { if (e.animationName === 'palabra-entra') s.classList.remove('entra'); });
  const reloj = setInterval(() => {
    if (document.hidden || !sec.classList.contains('llega') || titular.matches(':hover') || sec.getBoundingClientRect().bottom < innerHeight * .4) return;
    i = (i + 1) % palabras.length;
    if (--pasos <= 0 && i === 0) clearInterval(reloj);
    s.classList.remove('entra'); s.classList.add('sale');
    setTimeout(() => { s.textContent = palabras[i]; s.classList.remove('sale'); void s.offsetWidth; s.classList.add('entra'); }, 300);
  }, 2900);
}

/* ---------- tira de categorías: corre sola y se puede detener ---------- */
function tira() {
  const caja = $('.tira'), pista = $('.tira__pista'), boton = $('.tira__pausa');
  if (quieto) { boton.hidden = true; return; }
  [...pista.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });
  boton.addEventListener('click', () => { const si = caja.classList.toggle('detenida'); boton.textContent = si ? 'Reanudar' : 'Pausar'; });
}

/* ---------- video ---------- */
function videos() {
  const enPantalla = (v, umbral) => new IntersectionObserver(([e]) => { if (e.isIntersecting && !quieto) v.play().catch(() => {}); else v.pause(); }, { threshold: umbral }).observe(v);
  enPantalla($('.reel__v video'), .3);
  $$('video[data-auto]').forEach((v) => enPantalla(v, .35));
  const visor = $('#visor'), v = visor.querySelector('video');
  const abrir = (ruta) => {
    v.innerHTML = `<source src="${ruta}.webm" type="video/webm"><source src="${ruta}.mp4" type="video/mp4">`;
    v.load(); visor.showModal(); v.play().catch(() => {});
  };
  $$('[data-reproducir]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.reproducir)));
  visor.querySelector('button').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => e.target === visor && visor.close());
  visor.addEventListener('close', () => { v.pause(); v.innerHTML = ''; v.load(); });
  abanico(abrir);
}

/* reels: solo la lámina abierta se mueve; si nadie la elige, van pasando */
function abanico(abrir) {
  const lista = $('.abanico'), filas = $$('li', lista);
  let i = 0, quedan = 4.6, ver = false, vueltas = filas.length * 2;
  const mover = () => filas.forEach((li, k) => { const x = li.querySelector('video'); if (!x) return; if (k === i && ver && !quieto) x.play().catch(() => {}); else x.pause(); });
  const abre = (k) => { i = k; quedan = 4.6; filas.forEach((li, n) => li.classList.toggle('is-on', n === k)); mover(); };
  filas.forEach((li, k) => {
    const b = li.querySelector('button'); let estaba = false;
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abre(k));
    b.addEventListener('focus', () => abre(k));
    b.addEventListener('pointerdown', () => (estaba = li.classList.contains('is-on')));
    b.addEventListener('click', (e) => { const listo = estaba || e.detail === 0; vueltas = 0; abre(k); estaba = true; if (listo && b.dataset.reel) abrir(b.dataset.reel); });
  });
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; mover(); }, { threshold: .35 }).observe(lista);
  const angosto = matchMedia('(max-width: 760px)');
  lista.addEventListener('scroll', () => { if (!angosto.matches) return; const medio = lista.getBoundingClientRect().left + lista.clientWidth * .4; const k = filas.findIndex((li) => { const r = li.getBoundingClientRect(); return r.left <= medio && r.right >= medio; }); if (k >= 0 && k !== i) abre(k); }, { passive: true });
  /* pasa solo dos vueltas; después manda quien mira */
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
    caja.style.borderRadius = `${mezcla(18, alto * .17, k)}px`;
    palabras.forEach((w, i) => { const v = entre(p, .46 + i * .09, .74 + i * .07); w.style.opacity = v; w.style.translate = `0 ${((1 - v) * .42).toFixed(3)}em`; });
    const a = 1 - entre(p, .14, .34); extras.forEach((e) => { e.style.opacity = a; });
  });
}

/* ---------- equipo: persianas de vidrio que se abren una vez ---------- */
function franjas(fig, clase, n) {
  const media = fig.querySelector('img'); if (!media) return;
  const src = media.currentSrc || media.src;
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
    }
    fig.appendChild(capa);
    requestAnimationFrame(() => requestAnimationFrame(() => capa.classList.add('abre')));
    setTimeout(soltar, 1250 + n * 34);
  }).catch(soltar);
  setTimeout(soltar, 3500);
}
function equipo() {
  if (quieto) return;
  $$('[data-persianas]').forEach((fig, k) => {
    fig.classList.add('velada');
    alVer(fig, () => setTimeout(() => franjas(fig, 'persiana', 7), k * 110), .35);
  });
}

/* ---------- testimonios: se pasan a mano, y las cifras cuentan ---------- */
function voces() {
  const pista = $('.voces__pista'), [atras, sigue] = $$('.voces__mandos button');
  const paso = () => pista.children[0].offsetWidth + (parseFloat(getComputedStyle(pista).columnGap) || 0);
  const mira = () => {
    atras.disabled = pista.scrollLeft < 8;
    sigue.disabled = pista.scrollLeft > pista.scrollWidth - pista.clientWidth - 8;
  };
  const ir = (d) => pista.scrollBy({ left: d * paso(), behavior: quieto ? 'instant' : 'smooth' });
  atras.addEventListener('click', () => ir(-1)); sigue.addEventListener('click', () => ir(1));
  pista.addEventListener('scroll', mira, { passive: true }); new ResizeObserver(mira).observe(pista); mira();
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

function pie() {
  const f = $('#correo'), i = f.querySelector('input'), aviso = f.querySelector('p');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = i.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { aviso.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    location.href = `contacto.html?correo=${encodeURIComponent(v)}#form`;
  });
  i.addEventListener('input', () => i.removeAttribute('aria-invalid'));
}

/* ---------- arranque ---------- */
const seguro = (fn) => { try { const r = fn(); if (r && r.catch) r.catch((e) => console.error(e)); return r; } catch (e) { console.error(e); } };
(async () => {
  seguro(titulares); seguro(navegacion); seguro(videos); seguro(tira); seguro(voces); seguro(pie); seguro(firma); seguro(equipo);
  const entrada = seguro(portada);
  await Promise.all([entrada, fuentesListas()]);
  seguro(showreel); seguro(bloques); seguro(gira); seguro(vitrina); seguro(servicios); seguro(proceso); seguro(estaticos); seguro(cierre);
})();
