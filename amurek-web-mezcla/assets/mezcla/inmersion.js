/* =========================================================
   AMUREK · entrada inmersiva · «la neurona» (ronda 6)
   No es una carga: es un recorrido corto que invita a entrar. Cada gesto (rueda, deslizar, flechas o un toque)
   avanza un paso y la neurona cambia con él:
     0 «Todo empieza con una chispa.»            un punto de luz con apenas unos hilos
     1 «Una idea se conecta con otra…»            la neurona se abre: cientos de hilos y sus sinapsis
     2 «…y encuentra a las personas correctas.»   aparecen otras neuronas y la señal viaja entre ellas (la red)
     3 «Así nace una marca que se recuerda.»      la red se apaga y la idea crece hasta llenar la pantalla
     4 «Tu idea puede ser la siguiente.»          la invitación: un gesto más (o el botón) y se entra
   Al entrar, la neurona se enciende hasta llenar la pantalla de luz; la luz se disuelve y aparece la web.
   Se puede volver atrás. Una vez por sesión (?intro la fuerza).
   ========================================================= */
import { $, quieto } from './base.js';
import { neurona } from './neurona.js?v=4';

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
    '<p class="mz-in__guia" aria-hidden="true"><i></i><span>Desliza para continuar</span></p><div class="mz-in__luz" aria-hidden="true"></div>');
  const sts = [...P.querySelectorAll('.mz-in__st')], guia = $('.mz-in__guia', P), boton = $('.mz-in__entrar', P), luz = $('.mz-in__luz', P), guiaTx = $('span', guia);

  /* la neurona: un núcleo principal y cuatro más que aparecen en el paso de la red */
  let n = null;
  try {
    n = neurona($('.mz-in__gl', P), {
      nucleos: (a) => [[0, 0, 1], [-a * .74, .55, .42], [a * .76, .5, .4], [-a * .6, -.62, .38], [a * .68, -.6, .44]],
      puentes: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 3], [2, 4]],
      luz: 0, crece: .05, red: 0, esc: .9, ver: [1, 0, 0, 0, 0],
    });
  } catch (e) { console.error(e); }
  if (n) P.classList.add('con-gl');
  const vv = n ? n.u.ver.map((v) => ({ v })) : [];

  const ESTADOS = [
    { crece: .1, esc: .9, red: 0, luz: 1, ver: [1, 0, 0, 0, 0] },
    { crece: 1, esc: 1, red: 0, luz: 1, ver: [1, 0, 0, 0, 0] },
    { crece: 1, esc: .6, red: 1, luz: 1, ver: [1, 1, 1, 1, 1] },
    { crece: 1.1, esc: 1.5, red: 0, luz: 1.12, ver: [1, 0, 0, 0, 0] },
    { crece: 1, esc: .95, red: 0, luz: .7, ver: [1, 0, 0, 0, 0] },
  ];
  let paso = -1, hecho = false, libre = 0;
  const ir = (k) => {
    k = Math.max(0, Math.min(ultimo, k)); if (k === paso) return;
    const antes = paso; paso = k;
    sts.forEach((st, i) => { st.classList.toggle('is-fue', i === antes); st.classList.toggle('is-on', i === k); });
    guia.classList.toggle('is-final', k === ultimo);
    guiaTx.textContent = k === ultimo ? 'Desliza para entrar' : 'Desliza para continuar';
    P.dataset.paso = k;
    if (n) {
      const e = ESTADOS[k];
      G.to(n.u, { crece: e.crece, esc: e.esc, red: e.red, luz: e.luz, duration: k === 0 ? 2.4 : 1.6, ease: 'power2.inOut', overwrite: 'auto' });
      e.ver.forEach((v, i) => G.to(vv[i], { v, duration: 1.2, delay: v ? .2 + i * .08 : 0, ease: 'power2.out', overwrite: 'auto', onUpdate: () => { n.u.ver[i] = vv[i].v; } }));
      if (k === 1 || k === 3) n.pulsar(1);
    }
    if (k === ultimo) setTimeout(() => boton.focus({ preventScroll: true }), 700);
    libre = performance.now() + (k === ultimo ? 1400 : 1050);
  };
  const sig = () => { if (performance.now() < libre) return; if (paso === ultimo) { entrar(); return; } ir(paso + 1); };
  const ant = () => { if (performance.now() < libre) return; ir(paso - 1); };

  /* entrar: la neurona se enciende, una luz llena la pantalla y al disolverse ya está la web */
  const llegada = (d) => G.fromTo([...document.querySelectorAll('.hero4__top > *, .hero4__bot > *')], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, stagger: .09, delay: d, ease: 'power3.out', clearProps: 'opacity,transform' });
  function entrar() {
    if (hecho) return; hecho = true;
    try { sessionStorage.setItem('amurek-portal', '1'); } catch {}
    quitar();
    P.classList.add('is-sale');
    sts.forEach((st) => { if (st.classList.contains('is-on')) st.classList.add('is-fue'); st.classList.remove('is-on'); });
    guia.classList.add('is-fuera');
    const tl = G.timeline();
    if (n) { n.pulsar(1); tl.to(n.u, { esc: 2.4, crece: 1.25, luz: 2.6, duration: 1.5, ease: 'power2.in' }, 0); }
    tl.fromTo(luz, { opacity: 0, scale: .12 }, { opacity: 1, scale: 1, duration: 1.15, ease: 'power2.in' }, n ? .45 : 0);
    tl.add(() => {
      scrollTo(0, 0); window.__ad && window.__ad.lenis && window.__ad.lenis.scrollTo(0, { immediate: true, force: true });
      P.classList.add('is-luz'); n && n.parar();
      H.classList.remove('adp-on');
      llegada(.25);
    });
    tl.to(luz, { opacity: 0, scale: 1.18, duration: 1.2, ease: 'power2.out' }, '+=.08');
    tl.add(() => P.remove());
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
