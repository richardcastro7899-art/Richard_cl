/* =========================================================
   AMUREK · la barra
   Arriba, el nombre y «Agencia creativa» en grande, como en la web publicada. Al
   bajar viajan hasta la barra, se encogen y recién entonces aparece el menú.
   ========================================================= */
import { $, $$, lim, mezcla, quieto } from './base.js';

export function barra() {
  const nav = $('.nav'), partes = $$('[data-tema]').filter((e) => e !== nav), portada = $('#inicio');
  const hueco = $('.hero__logo'), quien = $('.hero__quien');
  const enlace = $('.nav__logo'), marca = $('.viaja', enlace), lema = $('.nav__tag'), dos = $('.viaja', lema), lineas = $$('.viaja > span', lema);
  const boton = $('.nav__menu'), menu = $('#menu'), fondo = [$('main'), $('footer')];
  const enlaces = $$('.nav__enlaces a'), destinos = enlaces.map((a) => $(a.getAttribute('href')));
  let sitio = null, antes = scrollY, pide = false;

  /* dónde empieza cada uno (en la portada) y dónde termina (en la barra) */
  function medir() {
    const base = portada.getBoundingClientRect(), g = hueco.getBoundingClientRect(), q = quien.getBoundingClientRect();
    marca.style.width = `${g.width}px`;
    const grande = parseFloat(getComputedStyle(quien).fontSize), chico = parseFloat(getComputedStyle(lema).fontSize);
    dos.style.fontSize = `${grande}px`;
    const anchos = lineas.map((l) => l.offsetWidth), ancho = Math.max(...anchos), k = chico / grande;
    lema.style.width = `${Math.ceil(ancho * k) + 17}px`; lema.style.height = `${Math.ceil(dos.offsetHeight * k)}px`;
    sitio = {
      x: g.left - enlace.offsetLeft - marca.offsetLeft, y: g.top - base.top - enlace.offsetTop - marca.offsetTop, s: enlace.clientWidth / g.width,
      lx: q.right - ancho - lema.offsetLeft - dos.offsetLeft, ly: q.top - base.top - lema.offsetTop - dos.offsetTop, k,
      sobra: anchos.map((a) => ancho - a),
      recorrido: lim(g.bottom - base.top, 180, 340)
    };
    mira();
  }

  function mira() {
    pide = false;
    if (!sitio) return;
    const arriba = portada.getBoundingClientRect().top, abierta = !menu.hidden;
    let p = lim(-arriba / sitio.recorrido);
    if (quieto) p = p > .35 ? 1 : 0;
    if (abierta) p = 1;
    const e = p < .5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2, queda = 1 - e, baja = Math.max(0, arriba);
    marca.style.transform = `translate(${(sitio.x * queda).toFixed(2)}px, ${((sitio.y + baja) * queda).toFixed(2)}px) scale(${mezcla(1, sitio.s, e).toFixed(5)})`;
    dos.style.transform = `translate(${(sitio.lx * queda).toFixed(2)}px, ${((sitio.ly + baja) * queda).toFixed(2)}px) scale(${mezcla(1, sitio.k, e).toFixed(5)})`;
    lineas.forEach((l, i) => (l.style.translate = `${(sitio.sobra[i] * queda).toFixed(2)}px 0`));
    nav.style.setProperty('--np', p.toFixed(3));
    nav.classList.toggle('arriba', p < .6);

    let tema = 'oscuro';
    for (const s of partes) { const r = s.getBoundingClientRect(); if (r.top <= 38 && r.bottom > 38) tema = s.dataset.tema; }
    nav.dataset.tema = abierta ? 'oscuro' : tema;
    nav.classList.toggle('abierta', abierta);
    const d = scrollY - antes;
    if (Math.abs(d) > 6) { nav.classList.toggle('oculta', d > 0 && -arriba > innerHeight * .75 && !abierta); antes = scrollY; }
    if (p < 1) nav.classList.remove('oculta');
    /* la sección actual es la última que ya empezó, sea cual sea su orden en el menú */
    let aqui = 0, cerca = -Infinity;
    destinos.forEach((s, i) => { const y = s ? s.getBoundingClientRect().top : Infinity; if (y < innerHeight * .5 && y > cerca) { cerca = y; aqui = i; } });
    enlaces.forEach((a, i) => { if (i === aqui) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(mira); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(medir));
  new ResizeObserver(() => requestAnimationFrame(medir)).observe(hueco);
  const poner = (si) => { menu.hidden = !si; boton.setAttribute('aria-expanded', si); document.documentElement.style.overflow = si ? 'hidden' : ''; fondo.forEach((x) => (x.inert = si)); nav.classList.remove('oculta'); mira(); };
  boton.addEventListener('click', () => poner(menu.hidden));
  menu.addEventListener('click', (e) => e.target.closest('a') && poner(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { poner(false); boton.focus(); } });
  matchMedia('(min-width: 1041px)').addEventListener('change', (e) => e.matches && poner(false));
  medir();
  return medir;
}
