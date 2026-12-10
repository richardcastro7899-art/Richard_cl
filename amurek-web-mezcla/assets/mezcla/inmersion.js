/* =========================================================
   AMUREK · entrada inmersiva (ronda 16: otra historia, puntos más limpios)
   Hasta la ronda 15 la entrada contaba «chispa → ideas que se conectan → personas → marca», la misma historia que
   ya cuenta «Cómo trabajamos». Ahora hace lo que ninguna sección hace: saluda y le pregunta al visitante qué quiere
   crear, y la web que se abre ya viene con su respuesta. Lo decidimos con la investigación de
   INVESTIGACION-ronda16.md: una entrada vale la pena solo si es corta, se puede saltar y da algo que la página no da;
   la primera impresión se forma en un instante; lo que se recuerda es el momento más intenso y el final.
     0 «Hola, somos AMUREK.»   los puntos llegan desde lejos, se juntan en la chispa y la chispa se vuelve el isotipo
     1 «¿Qué quieres crear?»   cinco respuestas (una por servicio). Los puntos escriben la palabra de cada una en grande
                               y su punto final es la chispa, en menta, como en todos los títulos. Pasan solas, una
                               tras otra, hasta que el visitante apunta a una; al elegirla se entra.
   Al entrar, los puntos vuelan hacia la cámara y el humo de puntos de la portada nace desde la chispa de la palabra
   (evento «amurek:entra»). Si el visitante eligió algo, la portada dice «Donde tu idea encuentra movimiento.» (o la
   palabra que corresponda), Servicios se abre en ese servicio y los botones «Cotiza tu proyecto» llevan el servicio
   al formulario (mezcla.js, tuIdea()). «Prefiero ver todo», bajar o Esc entran sin elegir.
   Siempre con «Saltar intro» arriba a la derecha. Una vez por sesión (?intro la fuerza).
   ========================================================= */
import { $, quieto } from './base.js';
import { constelacion } from './constelacion.js?v=3';

const H = document.documentElement, G = window.gsap, P = $('#mz-entrada');

/* lo que se puede crear: la respuesta y la palabra que escriben los puntos (en el orden de Servicios) */
const IDEAS = [
  { op: 'Una marca', palabra: 'marca' },
  { op: 'Un video', palabra: 'video' },
  { op: 'Redes y contenido', palabra: 'redes' },
  { op: 'Una campaña', palabra: 'campaña' },
  { op: 'Una web', palabra: 'web' },
];

if (P) {
  let visto = false; try { visto = !!sessionStorage.getItem('amurek-portal'); } catch {}
  const quiere = !!(G && !quieto && !location.hash && (/[?&]intro/.test(location.search) || !visto));
  if (quiere) { H.classList.add('adp-on'); montar(); } else P.remove();
}

function montar() {
  P.hidden = false; P.removeAttribute('aria-hidden');
  const palabra = (w, i) => `<span class="mz-in__w" style="--i:${i}"><span>${w}</span></span>`;
  const linea = (l, n = 0) => l.split(' ').map((w, i) => palabra(w, i + n)).join(' ');
  P.insertAdjacentHTML('beforeend',
    `<div class="mz-in__st" data-st="0"><p class="mz-in__h">${linea('Hola, somos')}<br class="mz-in__br"> ${palabra('AMUREK<i class="ad-dot">.</i>', 2)}</p>` +
    '<p class="mz-in__p">Antes de entrar, cuéntanos qué tienes en mente.</p></div>' +
    `<div class="mz-in__st mz-in__st--q" data-st="1"><p class="mz-in__h mz-in__h--q" id="mz-in-q">${linea('¿Qué quieres crear?')}</p>` +
    `<div class="mz-in__act"><ul class="mz-in__ops" aria-labelledby="mz-in-q">${IDEAS.map((d, k) => `<li><button type="button" class="mz-in__op" data-k="${k}"><i aria-hidden="true"></i>${d.op}</button></li>`).join('')}</ul>` +
    '<button type="button" class="mz-in__otro">Prefiero ver todo</button></div></div>' +
    '<p class="mz-in__guia" aria-hidden="true"><i></i><span>Desliza para continuar</span></p>' +
    '<button type="button" class="mz-in__saltar">Saltar intro</button>');
  const sts = [...P.querySelectorAll('.mz-in__st')], guia = $('.mz-in__guia', P), guiaTx = $('span', guia), saltar = $('.mz-in__saltar', P);
  const ops = [...P.querySelectorAll('.mz-in__op')], lista = $('.mz-in__ops', P), todo = $('.mz-in__otro', P);
  const ultimo = sts.length - 1;
  sts.forEach((st) => { st.inert = true; });

  /* la constelación */
  let n = null;
  /* la rejilla de la trama empieza donde empieza la de la portada, así los puntos caen en el mismo lugar */
  const rejilla = () => { const h = document.querySelector('.mz-humo'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left, y: r.top }; };
  const fuente = () => getComputedStyle($('.mz-in__h', P)).fontFamily;
  try { n = constelacion($('.mz-in__gl', P), { rejilla, fuente }); } catch (e) { console.error(e); }
  if (n) P.classList.add('con-gl');
  /* el claro detrás del texto del paso visible */
  const claro = (k) => {
    if (!n) return;
    const cajas = [...sts[k].children].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    if (!cajas.length) return;
    n.texto({ left: Math.min(...cajas.map((r) => r.left)), top: Math.min(...cajas.map((r) => r.top)), right: Math.max(...cajas.map((r) => r.right)), bottom: Math.max(...cajas.map((r) => r.bottom)) });
  };
  addEventListener('resize', () => paso >= 0 && claro(paso));

  /* la palabra que se ve: pasa sola cada tanto, salvo cuando el visitante apunta a una respuesta */
  let muestra = -1, quieta = false, reloj = 0;
  const mostrar = (k) => {
    muestra = k; ops.forEach((o, i) => o.classList.toggle('is-ve', i === k));
    if (n) n.ir(IDEAS[k].palabra);
  };
  const rotar = () => { clearInterval(reloj); reloj = setInterval(() => { if (!quieta && paso === 1 && !hecho) mostrar((muestra + 1) % IDEAS.length); }, 3600); };

  let paso = -1, hecho = false, libre = 0, teclado = false;
  const ir = (k) => {
    k = Math.max(0, Math.min(ultimo, k)); if (k === paso) return;
    const antes = paso; paso = k;
    sts.forEach((st, i) => { st.classList.toggle('is-fue', i === antes); st.classList.toggle('is-on', i === k); st.inert = i !== k; });
    guia.classList.toggle('is-final', k === ultimo);
    guiaTx.textContent = k === ultimo ? 'Elige o desliza para entrar' : 'Desliza para continuar';
    P.dataset.paso = k;
    if (k === 1) { mostrar(muestra < 0 ? 0 : muestra); rotar(); if (teclado) setTimeout(() => ops[0].focus({ preventScroll: true }), 700); }
    else { clearInterval(reloj); if (n && antes >= 0) n.ir(1); }
    if (n) setTimeout(() => claro(k), 60);
    libre = performance.now() + 1100;
  };
  const sig = () => { if (performance.now() < libre) return; if (paso === ultimo) { entrar(-1); return; } ir(paso + 1); };
  const ant = () => { if (performance.now() < libre) return; ir(paso - 1); };

  /* entrar: si eligió algo, primero los puntos terminan de escribir su palabra; luego vuelan hacia la cámara */
  const llegada = (d) => G.fromTo([...document.querySelectorAll('.hero4__top > *, .hero4__bot > *')], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, stagger: .09, delay: d, ease: 'power3.out', clearProps: 'opacity,transform' });
  function entrar(idea) {
    if (hecho) return; hecho = true; clearInterval(reloj);
    try { sessionStorage.setItem('amurek-portal', '1'); if (idea >= 0) sessionStorage.setItem('amurek-idea', String(idea)); } catch {}
    quitar();
    if (idea >= 0) { ops.forEach((o, i) => { o.classList.toggle('is-ve', i === idea); o.classList.toggle('is-elegida', i === idea); }); if (n) n.ir(IDEAS[idea].palabra); }
    const espera = n && idea >= 0 && n.viajando() ? 1.3 : 0;
    G.delayedCall(espera, salir, [idea]);
  }
  function salir(idea) {
    P.classList.add('is-sale');
    sts.forEach((st) => { if (st.classList.contains('is-on')) st.classList.add('is-fue'); st.classList.remove('is-on'); });
    guia.classList.add('is-fuera'); saltar.classList.add('is-fuera');
    const tl = G.timeline();
    /* la portada: su humo de puntos nace desde la chispa (el punto final de la palabra o el del isotipo) */
    const c = n ? n.chispa() : { x: innerWidth * .5, y: innerHeight * .4 };
    dispatchEvent(new CustomEvent('amurek:entra', { detail: { x: c.x, y: c.y, idea } }));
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

  /* las respuestas: apuntar muestra su palabra; elegir entra */
  ops.forEach((o, i) => {
    o.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || hecho) return; quieta = true; mostrar(i); });
    o.addEventListener('focus', () => { if (hecho) return; quieta = true; mostrar(i); });
    o.addEventListener('click', () => entrar(i));
  });
  lista.addEventListener('pointerleave', () => { quieta = lista.contains(document.activeElement); rotar(); });
  lista.addEventListener('focusout', (e) => { if (!lista.contains(e.relatedTarget)) { quieta = false; rotar(); } });
  todo.addEventListener('click', () => entrar(-1));

  /* gestos: rueda, teclas, deslizar o tocar */
  const rueda = (e) => { e.preventDefault(); if (Math.abs(e.deltaY) < 6) return; e.deltaY > 0 ? sig() : ant(); };
  const tecla = (e) => {
    if (e.key === 'Tab') { teclado = true; return; }
    /* en un botón, Enter y espacio lo pulsan */
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('button')) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); sig(); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); ant(); }
    else if (paso === 1 && ['ArrowRight', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); quieta = true; mostrar((muestra + (e.key === 'ArrowRight' ? 1 : IDEAS.length - 1)) % IDEAS.length); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); sig(); }
    else if (e.key === 'Escape') { e.preventDefault(); entrar(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (paso === 1) entrar(quieta ? muestra : -1); else sig(); }
  };
  let y0 = null;
  const toca = (e) => { y0 = e.touches[0].clientY; };
  const suelta = (e) => {
    if (y0 === null) return; const dy = y0 - e.changedTouches[0].clientY; y0 = null;
    if (e.target.closest('.mz-in__act, .mz-in__saltar')) return;
    if (Math.abs(dy) > 40) dy > 0 ? sig() : ant(); else if (Math.abs(dy) < 10 && paso === 0) sig();
  };
  const clic = (e) => { if (e.pointerType === 'touch' || paso !== 0 || e.target.closest('.mz-in__act, .mz-in__saltar')) return; sig(); };
  const quitar = () => {
    removeEventListener('wheel', rueda); removeEventListener('keydown', tecla);
    P.removeEventListener('touchstart', toca); P.removeEventListener('touchend', suelta); P.removeEventListener('pointerup', clic);
  };
  addEventListener('wheel', rueda, { passive: false }); addEventListener('keydown', tecla);
  P.addEventListener('touchstart', toca, { passive: true }); P.addEventListener('touchend', suelta);
  P.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  P.addEventListener('pointerup', clic);
  saltar.addEventListener('click', () => entrar(-1));

  /* arranca: los puntos llegan desde lejos y se juntan en la chispa; luego la chispa se vuelve el isotipo */
  if (n) { G.to(n.u, { nace: 1, duration: 2.6, ease: 'power2.out', delay: .1 }); setTimeout(() => { if (!hecho && paso === 0) n.ir(1); }, 1900); }
  setTimeout(() => ir(0), 120);
  setTimeout(() => guia.classList.add('is-ve'), 1800);
}
