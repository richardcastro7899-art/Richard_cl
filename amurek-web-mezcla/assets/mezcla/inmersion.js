/* =========================================================
   AMUREK · entrada inmersiva · «la constelación» (ronda 14)
   No es una carga: es un recorrido corto que invita a entrar. Cada gesto (rueda, deslizar, flechas o un toque)
   avanza un paso y miles de puntos de luz (constelacion.js, WebGL) cambian de forma con él:
     0 «Todo empieza con una chispa.»            los puntos llegan desde lejos y se juntan en un núcleo menta
     1 «Una idea se conecta con otra…»            dos núcleos y un río de puntos entre ellos; un pulso lo recorre
     2 «…y encuentra a las personas correctas.»   seis grupos alrededor de la idea, cada uno con su río
     3 «Así nace una marca que se recuerda.»      los puntos forman el isotipo exacto; la chispa es su punto
     4 «Tu idea puede ser la siguiente.»          la marca se suelta en un anillo que gira alrededor de la chispa
   Al entrar, los puntos vuelan hacia la cámara y se abre la portada. Se puede volver atrás.
   Ronda 15: quietos, los puntos se ordenan en la trama común de la web; al entrar se sueltan y el humo de puntos de
   la portada nace desde la chispa (evento «amurek:entra»), en la misma rejilla. Detrás del texto los
   puntos casi desaparecen (un claro para leer). «Saltar intro», arriba a la derecha, entra de una vez (también Esc).
   Una vez por sesión (?intro la fuerza).
   Hasta la ronda 13 la entrada eran las curvas del mapa de actividad; al usuario le pareció poco atractiva.
   ========================================================= */
import { $, quieto } from './base.js';
import { constelacion } from './constelacion.js?v=2';

const H = document.documentElement, G = window.gsap, P = $('#mz-entrada');

const PASOS = [
  ['Todo empieza', 'con una chispa.'],
  ['Una idea se conecta', 'con otra…'],
  ['…y encuentra a las', 'personas correctas.'],
  ['Así nace una marca', 'que se recuerda.'],
  ['Tu idea puede ser', 'la siguiente.'],
];

if (P) {
  let visto = false; try { visto = !!sessionStorage.getItem('amurek-portal'); } catch {}
  const quiere = !!(G && !quieto && !location.hash && (/[?&]intro/.test(location.search) || !visto));
  if (quiere) { H.classList.add('adp-on'); montar(); } else P.remove();
}

function montar() {
  P.hidden = false; P.removeAttribute('aria-hidden');
  const ultimo = PASOS.length - 1;
  /* el texto de cada paso, palabra por palabra */
  const palabra = (w, i) => `<span class="mz-in__w" style="--i:${i}"><span>${w}</span></span>`;
  const linea = (l) => l.split(' ').map(palabra).join(' ');
  P.insertAdjacentHTML('beforeend',
    PASOS.map((p, k) => `<div class="mz-in__st" data-st="${k}"><p class="mz-in__h">${p.map(linea).join('<br>')}</p>${k === ultimo
      ? '<div class="mz-in__act"><button type="button" class="mz-in__entrar"><span>Entrar a AMUREK</span><i></i></button><a class="mz-in__otro" href="contacto.html">o cuéntanos tu idea</a></div>' : ''}</div>`).join('') +
    '<p class="mz-in__guia" aria-hidden="true"><i></i><span>Desliza para continuar</span></p>' +
    '<button type="button" class="mz-in__saltar">Saltar intro</button>');
  const sts = [...P.querySelectorAll('.mz-in__st')], guia = $('.mz-in__guia', P), boton = $('.mz-in__entrar', P), guiaTx = $('span', guia), saltar = $('.mz-in__saltar', P);

  /* la constelación */
  let n = null;
  /* la rejilla de la trama empieza donde empieza la de la portada, así los puntos caen en el mismo lugar */
  const rejilla = () => { const h = document.querySelector('.mz-humo'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left, y: r.top }; };
  try { n = constelacion($('.mz-in__gl', P), { rejilla }); } catch (e) { console.error(e); }
  if (n) P.classList.add('con-gl');
  /* el claro detrás del texto del paso visible */
  const claro = (k) => {
    if (!n) return;
    const st = sts[k], h = $('.mz-in__h', st), act = $('.mz-in__act', st);
    const r = h.getBoundingClientRect(), b = act ? act.getBoundingClientRect() : r;
    n.texto({ left: Math.min(r.left, b.left), top: r.top, right: Math.max(r.right, b.right), bottom: Math.max(r.bottom, b.bottom) });
  };
  addEventListener('resize', () => paso >= 0 && claro(paso));
  let paso = -1, hecho = false, libre = 0;
  const ir = (k) => {
    k = Math.max(0, Math.min(ultimo, k)); if (k === paso) return;
    const antes = paso; paso = k;
    sts.forEach((st, i) => { st.classList.toggle('is-fue', i === antes); st.classList.toggle('is-on', i === k); });
    guia.classList.toggle('is-final', k === ultimo);
    guiaTx.textContent = k === ultimo ? 'Desliza para entrar' : 'Desliza para continuar';
    P.dataset.paso = k;
    if (n) { G.to(n.u, { P: k, duration: Math.abs(k - antes) > 1 ? 2.2 : (k === 3 ? 2 : 1.7), ease: 'power2.inOut', overwrite: 'auto' }); claro(k); }
    if (k === ultimo) setTimeout(() => boton.focus({ preventScroll: true }), 700);
    libre = performance.now() + (k === ultimo ? 1400 : 1050);
  };
  const sig = () => { if (performance.now() < libre) return; if (paso === ultimo) { entrar(); return; } ir(paso + 1); };
  const ant = () => { if (performance.now() < libre) return; ir(paso - 1); };

  /* entrar: los puntos vuelan hacia la cámara y se desvanecen; debajo ya está la portada */
  const llegada = (d) => G.fromTo([...document.querySelectorAll('.hero4__top > *, .hero4__bot > *')], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, stagger: .09, delay: d, ease: 'power3.out', clearProps: 'opacity,transform' });
  function entrar() {
    if (hecho) return; hecho = true;
    try { sessionStorage.setItem('amurek-portal', '1'); } catch {}
    quitar();
    P.classList.add('is-sale');
    sts.forEach((st) => { if (st.classList.contains('is-on')) st.classList.add('is-fue'); st.classList.remove('is-on'); });
    guia.classList.add('is-fuera'); saltar.classList.add('is-fuera');
    const tl = G.timeline();
    /* la portada: su humo de puntos nace desde la chispa */
    dispatchEvent(new CustomEvent('amurek:entra', { detail: { x: innerWidth * .5, y: innerHeight * (innerWidth < 700 ? .36 : .4) } }));
    if (n) {
      tl.to(n.u, { warp: 1, duration: 1.7, ease: 'power2.in' }, 0)
        .to(n.u, { a: 0, duration: .8, ease: 'power1.in' }, .9);
    }
    tl.add(() => {
      scrollTo(0, 0); window.__ad && window.__ad.lenis && window.__ad.lenis.scrollTo(0, { immediate: true, force: true });
      H.classList.remove('adp-on');
      llegada(.2);
    }, n ? .9 : 0);
    tl.to(P, { opacity: 0, duration: 1, ease: 'power2.inOut' }, n ? .9 : 0);
    tl.add(() => { n && n.parar(); P.remove(); });
  }

  /* gestos: rueda, teclas, deslizar o tocar */
  const rueda = (e) => { e.preventDefault(); if (Math.abs(e.deltaY) < 6) return; e.deltaY > 0 ? sig() : ant(); };
  const tecla = (e) => {
    if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) || (e.key === ' ' && document.activeElement !== boton)) { e.preventDefault(); sig(); }
    else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); ant(); }
    else if (e.key === 'Escape' || (e.key === 'Enter' && paso === ultimo)) { e.preventDefault(); entrar(); }
  };
  let y0 = null;
  const toca = (e) => { y0 = e.touches[0].clientY; };
  const suelta = (e) => {
    if (y0 === null) return; const dy = y0 - e.changedTouches[0].clientY; y0 = null;
    if (e.target.closest('.mz-in__act, .mz-in__saltar')) return;
    if (Math.abs(dy) > 40) dy > 0 ? sig() : ant(); else if (Math.abs(dy) < 10) sig();
  };
  const clic = (e) => { if (e.pointerType === 'touch' || e.target.closest('.mz-in__act, .mz-in__saltar')) return; sig(); };
  const quitar = () => {
    removeEventListener('wheel', rueda); removeEventListener('keydown', tecla);
    P.removeEventListener('touchstart', toca); P.removeEventListener('touchend', suelta); P.removeEventListener('pointerup', clic);
  };
  addEventListener('wheel', rueda, { passive: false }); addEventListener('keydown', tecla);
  P.addEventListener('touchstart', toca, { passive: true }); P.addEventListener('touchend', suelta);
  P.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  P.addEventListener('pointerup', clic);
  boton.addEventListener('click', entrar);
  saltar.addEventListener('click', entrar);

  /* arranca: los puntos llegan desde lejos y se juntan en la chispa */
  if (n) G.to(n.u, { nace: 1, duration: 3.2, ease: 'power2.out', delay: .1 });
  setTimeout(() => ir(0), 120);
  setTimeout(() => guia.classList.add('is-ve'), 1800);
}
