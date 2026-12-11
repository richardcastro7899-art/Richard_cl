/* =========================================================
   AMUREK · páginas interiores (ronda 18; ronda 19): lo común y la pieza de cada página
   Lo común (igual que el home): las entradas suaves ([data-mz-rv]), el punto de la marca pegado a la última palabra
   del título, los enlaces dentro de la página con el scroll suave, el revelado en todas las fotos con filtro y el
   cierre de la marca (la trama menta que baja al footer, la misma pieza del home).
   Cada página carga solo su pieza: Servicios «los glifos», Proyectos «el revelado», Nosotros «la corriente» y
   Contacto «la voz». Si una pieza falla, la página sigue completa y legible.
   ========================================================= */
import { $, $$, quieto } from '../mezcla/base.js';
import { revelado } from '../mezcla/revelado.js?v=1';
import { luz } from '../mezcla/luz.js?v=1';

if (quieto) document.documentElement.classList.add('pg-quieto');
let REV = null;
try { REV = revelado(); } catch (e) { console.error(e); }
const medioDe = (el) => el && $(':is(img, video):not(.mz-rev)', el);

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

/* ronda 20 · el equipo de Nosotros: retratos a color con la luz menta (sin el filtro ni el revelado) */
function equipo() { const t = $$('.pg-pe'); if (t.length) luz(t); }

/* el revelado (ronda 19, pedido del usuario): el color real aparece en trama desde el cursor en todas las fotos con
   filtro: los servicios y los proyectos (también en la lista). Desde la ronda 20 el equipo va a color, con su luz */
function revelados() {
  if (!REV) return;
  $$('.pg-s__m').forEach((f) => REV.sobre(f, medioDe(f)));
  $$('.pg-c__b').forEach((b) => REV.sobre(b, () => medioDe($('.pg-c__m', b))));
}

/* el cierre: el panel menta con la trama que baja a la tinta del footer (fondos.js, la misma pieza del home) */
async function cierre() {
  const sec = $('#cta.pg-cierre'), cv = sec && $('.mz-cta__gl', sec); if (!cv) return;
  try {
    const { cierreTrama } = await import('../mezcla/fondos.js?v=18');
    cierreTrama(cv, sec, { quieto }); sec.classList.add('con-gl');
  } catch (e) { console.error(e); cv.remove(); sec.classList.add('sin-gl'); }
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
  const cards = $$('.pg-c', S), bots = $$('[data-pf]', S), vistas = $$('[data-vista]', S), vivo = $('.pg-pro__vivo', S), grid = $('.pg-pro__grid', S);
  /* al filtrar, cada tarjeta viaja de donde estaba a su nuevo lugar; las que vuelven a aparecer suben un poco */
  const mover = (cambio, nueva = false) => {
    REV && REV.soltar();
    const antes = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    cambio();
    window.ScrollTrigger && window.ScrollTrigger.refresh();
    if (quieto) return;
    let k = 0;
    cards.forEach((c) => {
      if (c.hidden) return;
      const a = antes.get(c), d = c.getBoundingClientRect();
      /* al cambiar de vista (o al volver a aparecer) cada tarjeta sube a su lugar, una tras otra, sin deformarse */
      if (nueva || !a.width) { c.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: k++ * 55, easing: 'cubic-bezier(.16,.84,.2,1)', fill: 'backwards' }); return; }
      const dx = a.left - d.left, dy = a.top - d.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.65,0,.25,1)' });
    });
  };
  const filtrar = (b) => {
    const f = b.dataset.pf;
    bots.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    mover(() => cards.forEach((c) => { c.hidden = !(f === 'todo' || c.dataset.cat.split(' ').includes(f)); }));
    if (vivo) vivo.textContent = f === 'todo' ? 'Se muestran todos los proyectos.' : `Se muestran los proyectos de ${b.textContent.trim()}.`;
  };
  bots.forEach((b) => b.addEventListener('click', () => filtrar(b)));
  /* cuadrícula o lista: la misma tarjeta cambia de forma */
  vistas.forEach((b) => b.addEventListener('click', () => {
    const lista = b.dataset.vista === 'lista';
    if (grid.classList.contains('is-lista') === lista) return;
    vistas.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    mover(() => grid.classList.toggle('is-lista', lista), true);
    if (vivo) vivo.textContent = lista ? 'Proyectos en lista.' : 'Proyectos en cuadrícula.';
  }));
  /* al llegar desde Servicios («Ver proyectos de branding»): el filtro de ese servicio ya puesto */
  const f0 = new URLSearchParams(location.search).get('f');
  const b0 = f0 && bots.find((b) => b.dataset.pf === f0);
  if (b0) { bots.forEach((o) => o.setAttribute('aria-pressed', String(o === b0))); cards.forEach((c) => { c.hidden = !c.dataset.cat.split(' ').includes(f0); }); }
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

/* Nosotros · el texto de quiénes somos se enciende palabra por palabra mientras se lee (con movimiento reducido o
   ?still queda entero en tinta) */
function leer() {
  const el = $('[data-leer]'); if (!el || quieto) return;
  const pal = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = pal.map((w) => `<span class="pl" aria-hidden="true">${w}</span>`).join(' ');
  const ws = $$('.pl', el);
  const ir = () => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    /* empieza cuando el texto entra por abajo y termina cuando su final pasa la mitad de la pantalla */
    const k = Math.max(0, Math.min(1, (vh * .88 - r.top) / Math.max(1, r.height + vh * .38)));
    const n = Math.round(k * ws.length);
    ws.forEach((w, i) => w.classList.toggle('is-on', i < n));
  };
  addEventListener('scroll', ir, { passive: true }); addEventListener('resize', ir); ir();
}

/* Nosotros · cómo trabajamos: la fila de puntos se llena de menta al bajar y cada etapa se enciende al llegarle */
function camino() {
  const C = $('.pg-ca__in'); if (!C) return;
  const ps = $$('.pg-ca__p', C);
  const ir = () => {
    const r = C.getBoundingClientRect(), vh = innerHeight, vertical = innerWidth <= 880;
    const k = quieto ? 1 : vertical ? (vh * .72 - r.top) / Math.max(1, r.height) : (vh * .86 - r.top) / (vh * .5);
    const kk = Math.max(0, Math.min(1, k));
    C.style.setProperty('--k', kk.toFixed(4));
    ps.forEach((p) => {
      const pos = vertical ? p.offsetTop / Math.max(1, C.offsetHeight) : p.offsetLeft / Math.max(1, C.offsetWidth);
      p.classList.toggle('is-on', kk >= pos + .01 || kk >= 1);
    });
  };
  addEventListener('scroll', ir, { passive: true }); addEventListener('resize', ir); ir();
}

/* ---------- Contacto · la voz y los tres bloques ---------- */
async function contacto() {
  const f = $('#form.pg-f'); if (!f) return;
  const pasos = $$('[data-paso]');
  /* desde «Según tu objetivo» (Servicios) llegan varios servicios y el objetivo: quedan marcados y escritos */
  const q = new URLSearchParams(location.search), sv = (q.get('servicio') || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (sv.length > 1) $$('input[name="serv"]', f).forEach((i) => { if (sv.includes(i.value)) i.checked = true; });
  if (q.get('objetivo') && f.elements.mensaje && !f.elements.mensaje.value) f.elements.mensaje.value = q.get('objetivo');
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
[puntos, entradas, anclas, revelados, equipo, cierre, leer, camino, pieza].filter(Boolean).forEach(seguro);
