/* =========================================================
   AMUREK · páginas interiores (ronda 18): lo común y la pieza de cada página
   Lo común (igual que el home): las entradas suaves ([data-mz-rv]), el punto de la marca pegado a la última palabra
   del título y los enlaces dentro de la página con el scroll suave.
   Cada página carga solo su pieza: Servicios «los glifos», Proyectos «el revelado», Nosotros «la corriente» y
   Contacto «la voz». Si una pieza falla, la página sigue completa y legible.
   ========================================================= */
import { $, $$, quieto } from '../mezcla/base.js';

const seguro = (fn) => { try { const r = fn(); if (r && r.catch) r.catch((e) => console.error(e)); } catch (e) { console.error(e); } };

function entradas() {
  const els = $$('[data-mz-rv]');
  if (quieto) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
  addEventListener('load', () => els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .9 && r.bottom > 0) e.classList.add('is-in'); }));
}

/* el punto de la marca viaja pegado a la última palabra del título (main.js separa el título en palabras) */
function puntos() {
  const pegar = () => $$('.gen .ad-dot').forEach((d) => {
    const w = d.previousElementSibling;
    if (!w || !w.classList.contains('w') || w.contains(d)) return;
    const suelto = $('.w', d); if (suelto) suelto.replaceWith(suelto.textContent);
    w.append(d);
  });
  pegar(); addEventListener('load', pegar, { once: true });
}

/* enlaces a una parte de la misma página: con el scroll suave y dejando libre el espacio del menú */
function anclas() {
  const margen = (el) => parseFloat(getComputedStyle(el).scrollMarginTop) || 80;
  const ir = (el, inmediato = false) => {
    const y = el.getBoundingClientRect().top + scrollY - margen(el);
    const L = window.__ad && window.__ad.lenis;
    if (L) L.scrollTo(y, { immediate: inmediato || quieto, force: true, duration: 1.3 });
    else scrollTo({ top: y, behavior: inmediato || quieto ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('main a[href^="#"]'); if (!a) return;
    const el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!el) return;
    e.preventDefault(); ir(el);
    history.replaceState(null, '', a.getAttribute('href'));
  });
  /* al llegar desde otra página con #algo (por ejemplo servicios.html#web desde el pie) */
  if (location.hash.length > 1) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.closest('main')) addEventListener('load', () => setTimeout(() => ir(el, true), 80), { once: true });
  }
}

/* ---------- Servicios · el glifo del servicio que se lee ---------- */
async function servicios() {
  const S = $('.pg-svc'); if (!S) return;
  const cv = $('.pg-svc__cv', S), nom = $('.pg-svc__nom', S), arts = $$('.pg-s', S);
  const nombres = ['Una sola idea', ...arts.map((a) => a.dataset.nombre)];
  const { glifos } = await import('./glifos.js?v=1');
  const g = glifos(cv);
  let k = -1;
  const poner = (n) => {
    if (n === k) return; k = n; g.ir(n);
    nom.textContent = nombres[n];
    arts.forEach((a, i) => a.classList.toggle('is-on', i === n - 1));
  };
  /* el servicio activo es el último cuyo comienzo ya pasó la mitad de la pantalla (o la franja, en el teléfono) */
  const elegir = () => {
    const movil = innerWidth <= 880, linea = movil ? innerHeight * .62 : innerHeight * .56;
    let n = 0; arts.forEach((a, i) => { if (a.getBoundingClientRect().top < linea) n = i + 1; });
    poner(n);
  };
  addEventListener('scroll', elegir, { passive: true }); addEventListener('resize', elegir);
  elegir();
}

/* ---------- Proyectos · filtros y el revelado ---------- */
async function proyectos() {
  const S = $('.pg-pro'); if (!S) return;
  const cards = $$('.pg-c', S), bots = $$('[data-pf]', S), vivo = $('.pg-pro__vivo', S);
  let rev = null;
  try {
    const { revelado } = await import('./revelado.js?v=1');
    rev = revelado(cards.map((c) => ({ boton: $('.pg-c__b', c), medio: $('.pg-c__m', c), img: $('img', c) })));
  } catch (e) { console.error(e); }
  bots.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.pf;
    bots.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    rev && rev.soltar();
    const antes = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    cards.forEach((c) => { c.hidden = !(f === 'todo' || c.dataset.cat.split(' ').includes(f)); });
    if (vivo) vivo.textContent = f === 'todo' ? 'Se muestran todos los proyectos.' : `Se muestran los proyectos de ${b.textContent.trim()}.`;
    window.ScrollTrigger && window.ScrollTrigger.refresh();
    if (quieto) return;
    /* cada tarjeta viaja de donde estaba a su nuevo lugar; las que vuelven a aparecer suben un poco */
    cards.forEach((c, i) => {
      if (c.hidden) return;
      const a = antes.get(c), d = c.getBoundingClientRect();
      if (!a.width) { c.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: i * 40, easing: 'cubic-bezier(.16,.84,.2,1)', fill: 'backwards' }); return; }
      const dx = a.left - d.left, dy = a.top - d.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.65,0,.25,1)' });
    });
  }));
}

/* ---------- Nosotros · la corriente ---------- */
async function nosotros() {
  const cv = $('.pg-nos__cv'); if (!cv) return;
  const S = cv.closest('.pg-nos');
  const { corriente } = await import('./corriente.js?v=1');
  /* dónde se juntan las cuatro líneas (la chispa), en proporción del lienzo; la leyenda se ubica debajo */
  const donde = () => (innerWidth <= 760 ? { x: .7, y: .72, alto: .28 } : { x: .74, y: .7, alto: .3 });
  const poner = () => { const d = donde(); S.style.setProperty('--pg-cx', d.x * 100 + '%'); S.style.setProperty('--pg-cy', d.y * 100 + '%'); };
  poner(); addEventListener('resize', poner);
  corriente(cv, { donde });
}

/* ---------- Contacto · la voz y los tres bloques ---------- */
async function contacto() {
  const f = $('#form.pg-f'); if (!f) return;
  const pasos = $$('[data-paso]');
  const val = (n) => (f.elements[n] && f.elements[n].value || '').trim();
  const estado = () => {
    const b = [!!f.querySelector('input[name="serv"]:checked'), val('mensaje').length > 8, val('nombre').length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('correo'))];
    pasos.forEach((p, i) => p.classList.toggle('is-ok', b[i]));
    return b;
  };
  let v = null;
  const cv = $('.pg-con__cv');
  if (cv) { try { const { voz } = await import('./voz.js?v=1'); v = voz(cv); } catch (e) { console.error(e); } }
  const avance = () => { const n = estado().filter(Boolean).length; v && v.avance(n / 3); };
  f.addEventListener('input', (e) => { if (e.target.matches('textarea, input:not([type="checkbox"])')) v && v.tecla(); avance(); });
  f.addEventListener('change', (e) => { if (e.target.name === 'serv') v && v.elegir(e.target.checked); avance(); });
  f.addEventListener('submit', () => { if (estado()[2]) v && v.enviar(); });
  f.addEventListener('focusin', (e) => {
    const b = e.target.closest('[data-bloque]'); if (!b) return;
    pasos.forEach((p) => p.classList.toggle('is-on', p.dataset.paso === b.dataset.bloque));
  });
  avance();
}

const pieza = { servicios, proyectos, nosotros, contacto }[document.body.dataset.page];
[puntos, entradas, anclas, pieza].filter(Boolean).forEach(seguro);
