/* =========================================================
   AMUREK · entrada inmersiva · «el mapa de actividad» (ronda 11; más viva en la ronda 12)
   No es una carga: es un recorrido corto que invita a entrar. Cada gesto (rueda, deslizar, flechas o un toque)
   avanza un paso y el mapa (fondos.js, el mismo de Servicios) cambia con él:
     0 «Todo empieza con una chispa.»            negro y un solo punto menta, con sus primeras curvas
     1 «Una idea se conecta con otra…»            las curvas se abren como ondas; aparece otra idea, se unen y un
                                                  pulso menta recorre la unión
     2 «…y encuentra a las personas correctas.»   aparecen más ideas y un pulso va de la chispa a cada una
     3 «Así nace una marca que se recuerda.»      las curvas toman la forma exacta del isotipo de AMUREK y la chispa
                                                  crece hasta ser su punto
     4 «Tu idea puede ser la siguiente.»          el isotipo se suelta en ondas; un gesto más (o el botón) y se entra
   Al entrar, las curvas pasan por delante con un destello menta y se abre la portada. Se puede volver atrás.
   En escritorio el cursor atrae apenas las curvas. Una vez por sesión (?intro la fuerza).
   ========================================================= */
import { $, quieto } from './base.js';
import { entrada } from './fondos.js?v=13';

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
    '<p class="mz-in__guia" aria-hidden="true"><i></i><span>Desliza para continuar</span></p>');
  const sts = [...P.querySelectorAll('.mz-in__st')], guia = $('.mz-in__guia', P), boton = $('.mz-in__entrar', P), guiaTx = $('span', guia);

  /* el mapa: la chispa al centro y hasta cinco ideas más */
  let n = null;
  try { n = entrada($('.mz-in__gl', P)); } catch (e) { console.error(e); }
  if (n) P.classList.add('con-gl');
  const SX = .5, SY = innerWidth < 700 ? .34 : .4;
  const c = (x, y, peso, r) => ({ x, y, peso, r }), cero = c(SX, SY, 0, .1);
  const OTRAS = [c(.25, .63, .8, .12), c(.8, .2, .7, .1), c(.85, .66, .6, .1), c(.13, .19, .55, .09), c(.6, .09, .5, .08)];
  const ESTADOS = [
    { rev: .07, ruido: .2, centros: [c(SX, SY, .9, .16), cero, cero, cero, cero, cero] },
    { rev: .55, ruido: .28, onda: 1, puentes: [1], centros: [c(SX, SY, 1, .16), OTRAS[0], cero, cero, cero, cero] },
    { rev: 1.6, ruido: .34, onda: 1, puentes: [2, 3, 4, 5, 1], centros: [c(SX, SY, 1, .16), ...OTRAS] },
    { rev: 1.6, ruido: .26, onda: 1, iso: 1, centros: [c(SX, SY, 1.5, .2), cero, cero, cero, cero, cero] },
    { rev: 1.6, ruido: .24, late: 1, centros: [c(SX, SY, 1.25, .19), cero, cero, cero, cero, cero] },
  ];
  if (n) { n.u.chispa.y = SY; n.u.centros.forEach((cc) => { cc.y = SY; }); n.u.rev = 0; }
  const aplicar = (e, dur) => {
    G.to(n.u, { rev: e.rev, ruido: e.ruido, iso: e.iso || 0, duration: e.iso ? dur * 1.25 : dur, ease: 'power2.inOut', overwrite: 'auto' });
    (e.puentes || []).forEach((j, q) => G.fromTo(n.u.puentes[j], { k: 0 }, { k: 1.4, duration: 1.5, delay: .55 + q * .16, ease: 'power1.inOut', overwrite: 'auto' }));
    e.centros.forEach((cc, i) => G.to(n.u.centros[i], { ...cc, duration: dur, delay: i ? .12 + i * .08 : 0, ease: 'power2.inOut', overwrite: 'auto' }));
    G.to(n.u.chispa, { a: 1, late: e.late || 0, duration: 1.2, ease: 'power2.out', overwrite: 'auto' });
    if (e.onda) G.fromTo(n.u.onda, { r: 0, f: .9 }, { r: 1.1, f: 0, duration: 2.6, ease: 'power1.out', overwrite: 'auto' });
  };
  let paso = -1, hecho = false, libre = 0;
  const ir = (k) => {
    k = Math.max(0, Math.min(ultimo, k)); if (k === paso) return;
    const antes = paso; paso = k;
    sts.forEach((st, i) => { st.classList.toggle('is-fue', i === antes); st.classList.toggle('is-on', i === k); });
    guia.classList.toggle('is-final', k === ultimo);
    guiaTx.textContent = k === ultimo ? 'Desliza para entrar' : 'Desliza para continuar';
    P.dataset.paso = k;
    if (n) aplicar(ESTADOS[k], k === 0 ? 2.4 : 1.6);
    if (k === ultimo) setTimeout(() => boton.focus({ preventScroll: true }), 700);
    libre = performance.now() + (k === ultimo ? 1400 : 1050);
  };
  const sig = () => { if (performance.now() < libre) return; if (paso === ultimo) { entrar(); return; } ir(paso + 1); };
  const ant = () => { if (performance.now() < libre) return; ir(paso - 1); };

  /* entrar: el mapa se abre hacia la chispa y se desvanece; debajo ya está la portada */
  const llegada = (d) => G.fromTo([...document.querySelectorAll('.hero4__top > *, .hero4__bot > *')], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, stagger: .09, delay: d, ease: 'power3.out', clearProps: 'opacity,transform' });
  function entrar() {
    if (hecho) return; hecho = true;
    try { sessionStorage.setItem('amurek-portal', '1'); } catch {}
    quitar();
    P.classList.add('is-sale');
    sts.forEach((st) => { if (st.classList.contains('is-on')) st.classList.add('is-fue'); st.classList.remove('is-on'); });
    guia.classList.add('is-fuera');
    const tl = G.timeline();
    if (n) {
      G.fromTo(n.u.onda, { r: 0, f: 1 }, { r: 1.2, f: 0, duration: 1.6, ease: 'power1.out', overwrite: 'auto' });
      tl.to(n.u, { zoom: 7, iso: 0, duration: 1.7, ease: 'power2.in' }, 0)
        .to(n.u, { destello: 1, duration: .7, ease: 'power2.out' }, .1)
        .to(n.u, { a: 0, duration: .8, ease: 'power1.in' }, .8)
        .to(n.u.chispa, { a: 0, duration: .5, ease: 'power1.in' }, 1.05);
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
    if (e.target.closest('.mz-in__act')) return;
    if (Math.abs(dy) > 40) dy > 0 ? sig() : ant(); else if (Math.abs(dy) < 10) sig();
  };
  const clic = (e) => { if (e.pointerType === 'touch' || e.target.closest('.mz-in__act')) return; sig(); };
  const quitar = () => {
    removeEventListener('wheel', rueda); removeEventListener('keydown', tecla);
    P.removeEventListener('touchstart', toca); P.removeEventListener('touchend', suelta); P.removeEventListener('pointerup', clic);
  };
  addEventListener('wheel', rueda, { passive: false }); addEventListener('keydown', tecla);
  P.addEventListener('touchstart', toca, { passive: true }); P.addEventListener('touchend', suelta);
  P.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  P.addEventListener('pointerup', clic);
  boton.addEventListener('click', entrar);

  /* arranca: la chispa */
  setTimeout(() => ir(0), 120);
  setTimeout(() => guia.classList.add('is-ve'), 1800);
}
