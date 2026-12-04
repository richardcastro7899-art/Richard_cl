/* AMUREK · inicio «el punto y las estrías» */
import { vidrio, imagen } from './motor.js';
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, avance, animar, alVer, puntero, fuentesListas } from './base.js';
import { logo } from './marca.js';
import { carga } from './carga.js';
import { vitrina, equipoUnido, proceso } from './escenas.js';
import { inmersiva } from './intro.js';

$$('[data-logo]').forEach((e) => (e.innerHTML = logo('', e.classList.contains('carga__logo'))));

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

/* ---------- portada: la palabra cambia ---------- */
function gira() {
  const s = $('.gira__p'), sec = $('#inicio'), palabras = ['forma', 'movimiento', 'comunidad', 'clientes', 'pantalla'];
  let i = 0;
  if (quieto) return;
  s.addEventListener('animationend', (e) => { if (e.animationName === 'palabra-entra') { s.classList.remove('entra'); dispatchEvent(new Event('palabra')); } });
  setInterval(() => {
    if (document.hidden || !sec.classList.contains('llega') || sec.getBoundingClientRect().bottom < innerHeight * .4) return;
    i = (i + 1) % palabras.length;
    s.classList.remove('entra'); s.classList.add('sale');
    dispatchEvent(new Event('palabra'));
    setTimeout(() => { s.textContent = palabras[i]; s.classList.remove('sale'); void s.offsetWidth; s.classList.add('entra'); dispatchEvent(new Event('palabra')); }, 340);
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
  let i = 0, quedan = 4.6, ver = false;
  const mover = () => filas.forEach((li, k) => { const x = li.querySelector('video'); if (!x) return; if (k === i && ver && !quieto) x.play().catch(() => {}); else x.pause(); });
  const abre = (k) => { i = k; quedan = 4.6; filas.forEach((li, n) => li.classList.toggle('is-on', n === k)); mover(); };
  filas.forEach((li, k) => {
    const b = li.querySelector('button'); let estaba = false;
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abre(k));
    b.addEventListener('focus', () => abre(k));
    b.addEventListener('pointerdown', () => (estaba = li.classList.contains('is-on')));
    b.addEventListener('click', (e) => { const listo = estaba || e.detail === 0; abre(k); estaba = true; if (listo && b.dataset.reel) abrir(b.dataset.reel); });
  });
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; mover(); }, { threshold: .35 }).observe(lista);
  const angosto = matchMedia('(max-width: 760px)');
  lista.addEventListener('scroll', () => { if (!angosto.matches) return; const medio = lista.getBoundingClientRect().left + lista.clientWidth * .4; const k = filas.findIndex((li) => { const r = li.getBoundingClientRect(); return r.left <= medio && r.right >= medio; }); if (k >= 0 && k !== i) abre(k); }, { passive: true });
  if (!quieto) animar(lista, (t, dt) => { if (angosto.matches || lista.matches(':hover') || lista.contains(document.activeElement)) return; if ((quedan -= dt) <= 0) abre((i + 1) % filas.length); });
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
function equipo() {
  if (quieto) return;
  $$('[data-persianas]').forEach((fig, k) => {
    fig.classList.add('velada');
    alVer(fig, () => setTimeout(() => franjas(fig, 'persiana', 7, () => {}), k * 110), .35);
  });
}

/* ---------- testimonios: la cinta da la vuelta y las cifras cuentan ---------- */
function voces() {
  const pista = $('.voces__pista');
  if (!quieto) [...pista.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });
  if (quieto) return;
  $$('[data-cuenta]').forEach((e) => {
    const fin = +e.dataset.cuenta;
    alVer(e, () => {
      const t0 = performance.now();
      const paso = () => { const k = lim((performance.now() - t0) / 1600); e.textContent = Math.round(fin * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(paso); };
      paso(); setTimeout(() => (e.textContent = fin), 1900);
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

/* ---------- planes: el punto detrás de los cristales ---------- */
function planes() {
  const cv = $('.planes__sol'), V = vidrio(cv, { tope: 1.25 }); if (!V) return cv.remove();
  animar(cv, (t) => {
    const m = V.medir();
    V.pintar({ fondo: '#0A0A0A', fondo2: '#0C1F18', ancho: m.cw / 15, fase: quieto ? 0 : t * 6, brillo: .34, punto: [m.cw * .5, m.ch * .46, m.cw * .25, 1], colorPunto: '#74EDC0', vent: [m.cw * (.5 + (quieto ? 0 : Math.sin(t * .38) * .3)), m.cw * .13, .96] });
  });
}

/* ---------- cierre: menta, y el punto en tinta tras el vidrio ---------- */
function cierre() {
  const sec = $('#cta'), cv = $('.cierre__cv'), V = vidrio(cv, { tope: 1.6 }); if (!V) return;
  let vx = -1, px = 0, py = 0;
  animar(sec, (t, dt) => {
    const m = V.medir(), W = m.cw, H = m.ch, alto = W < 760, r = sec.getBoundingClientRect();
    const k = quieto ? 1 : eio(lim((innerHeight - r.top) / (innerHeight * .95)));
    const dentro = puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    const quiere = dentro ? puntero.x - r.left : W * (.74 + Math.sin(t * .45) * .2);
    if (vx < 0) vx = quiere; vx += (quiere - vx) * Math.min(1, dt * (dentro ? 5 : 1.8));
    const radio = alto ? Math.min(W * .27, 108) : Math.min(H * .3, W * .165);
    /* el punto se inclina hacia donde miras */
    px += ((dentro && !alto ? (puntero.x - r.left) / W - .5 : 0) - px) * Math.min(1, dt * 2.2);
    py += ((dentro && !alto ? (puntero.y - r.top) / H - .5 : 0) - py) * Math.min(1, dt * 2.2);
    const cx = W * (alto ? .7 : .8) + px * W * .09, cy = (alto ? 156 : H * .46) + py * H * .12 + (1 - k) * H * .2, cr = radio * (.42 + .58 * k) * (quieto ? 1 : 1 + Math.sin(t * .8) * .012);
    V.pintar({ fondo: '#74EDC0', fondo2: '#8DF3CD', ancho: W / (alto ? 9 : 19), fuerza: 1, brillo: .42, sombra: .55, fase: quieto ? 0 : t * 6, punto: [cx, cy, cr, 0], esfera: [cx, cy, cr, 1], vent: [vx, W * (alto ? .26 : .12), .97] });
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
  seguro(titulares); seguro(navegacion); seguro(videos); seguro(tira); seguro(voces); seguro(pie); seguro(firma); seguro(equipo);
  await fuentesListas();
  const intro = seguro(inmersiva);
  await carga(intro && intro.listo);
  seguro(showreel); seguro(bloques); seguro(gira); seguro(vitrina); seguro(equipoUnido); seguro(proceso); seguro(planes); seguro(cierre);
})();
