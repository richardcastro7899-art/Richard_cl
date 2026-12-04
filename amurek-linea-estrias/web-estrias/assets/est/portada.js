/* =========================================================
   AMUREK · carga, mirada y portada: un solo gesto
   Una hoja de vidrio pasa y deja lo que viene. En la carga descubre el nombre;
   en la mirada, tres láminas se apartan para abrir caminos; al final una hoja
   trae la portada publicada, que queda vista a través del mismo vidrio.
   ========================================================= */
import { escenario } from './escenario.js';
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, animar, puntero } from './base.js';

const DURA = 2900;
/* tres momentos de la mirada: [x0, x1, estría, giro, sombra] */
const MOMENTOS = [
  [[-.04, .336, 0, 0, .3], [.336, .664, 1, 0, 0], [.664, 1.04, 2, .2, 0]],
  [[-.04, .2, 0, -.05, .22], [.665, .775, 1, 0, 0], [.815, 1.04, 2, .2, 0]],
  [[-.42, -.05, 0, -.1, .22], [1.06, 1.17, 1, 0, 0], [1.2, 1.55, 2, .26, 0]]
];
const ancho = (tipo, W) => W / (W < 760 ? [16, 6.5, 11] : [34, 12.5, 22])[tipo];
/* las estrías viajan con su lámina: la fase se ata al canto izquierdo */
const lamina = (x0, x1, w, giro, fuerza, flujo, negro, W) => [x0, x1, w, giro, fuerza, flujo, negro, (.5 - x0) * W];

function mirada(p, W, corre = [0, 0, 0]) {
  const a = eio(lim((p - .2) / .14)), b = eio(lim((p - .48) / .14));
  return MOMENTOS[0].map((base, i) => {
    const v = (j) => mezcla(mezcla(base[j], MOMENTOS[1][i][j], a), MOMENTOS[2][i][j], b);
    return lamina(v(0) + corre[i], v(1) + corre[i], ancho(base[2], W), v(3), 1, 0, v(4), W);
  });
}
/* la hoja de la portada: del ancho de la pantalla, entra desde la izquierda */
const hoja = (e, W, corre = 0) => {
  const x1 = mezcla(-.04, 1.06, e) + corre;
  return lamina(x1 - 1.1, x1, W / (W < 760 ? 9 : 19), 0, .95, 1, 0, W);
};

export function portada() {
  const raiz = document.documentElement, sec = $('#inicio'), cv = $('.in__cv'), heroe = $('.hero'), cortina = $('#carga');
  const entradas = $$('.in__guia, .in__saltar');
  let cargando = !!cortina && !raiz.classList.contains('sin-carga');
  if (quieto || innerHeight < 560) raiz.classList.add('sin-intro');
  const simple = () => raiz.classList.contains('sin-intro');

  /* mientras la marca grande está a la vista, la barra no la repite */
  const barra = $('.nav'), grande = $('.hero__logo');
  let aLaVista = false, llegado = null;
  const sinRepetir = () => barra && barra.classList.toggle('sin-marca', aLaVista && !!llegado);
  if (grande) new IntersectionObserver(([x]) => { aLaVista = x.isIntersecting; sinRepetir(); }, { rootMargin: '-64px 0px 0px 0px' }).observe(grande);
  const llegar = (si) => {
    if (si === llegado) return;
    llegado = si; sec.classList.toggle('llega', si); heroe.inert = !si;
    entradas.forEach((e) => (e.inert = si));
    sinRepetir(); dispatchEvent(new Event('scroll'));
  };

  let resolver;
  const fin = new Promise((ok) => (resolver = ok));
  let alCerrar = () => {};
  const cerrar = () => {
    if (!cargando) return;
    cargando = false;
    cortina.classList.add('fuera'); raiz.classList.remove('cargando');
    try { sessionStorage.setItem('amurek-carga', '1'); } catch (e) {}
    setTimeout(() => cortina.remove(), 500);
    alCerrar(); resolver();
  };
  if (!cargando) { cortina && cortina.remove(); raiz.classList.remove('cargando'); resolver(); }

  const E = escenario(cv);
  if (!E) { raiz.classList.add('sin-gl', 'sin-intro'); cerrar(); llegar(true); return fin; }

  let listo = simple();
  if (!listo) E.cargarFoto('assets/ref/w-golden.webp', [.5, .3]).then(() => (listo = true)).catch(() => { raiz.classList.add('sin-intro'); listo = true; });
  /* si la foto tarda demasiado, la entrada se salta */
  setTimeout(() => { if (!listo) { raiz.classList.add('sin-intro'); listo = true; } }, 4200);

  /* ---------- la ventana: donde miras, las estrías se alisan ---------- */
  let wx = null, mx = .6, my = .5, abierta = cargando ? 0 : 1;
  function ventana(t, dt, enPortada, caja) {
    const W = caja.width, H = caja.height;
    const dentro = !quieto && !tacto && puntero.activo && puntero.y > caja.top && puntero.y < caja.bottom;
    const solo = quieto ? W * .68 : enPortada ? W * (.68 + .18 * Math.sin(t * .23)) : W * (.5 + .2 * Math.sin(t * .4));
    const meta = dentro ? puntero.x - caja.left : solo;
    wx = wx === null || quieto ? meta : wx + (meta - wx) * Math.min(1, dt * 5);
    mx += ((dentro ? lim((puntero.x - caja.left) / W) : .6) - mx) * Math.min(1, dt * 1.6);
    my += ((dentro ? 1 - lim((puntero.y - caja.top) / H) : .5) - my) * Math.min(1, dt * 1.6);
    abierta = Math.min(1, abierta + dt * .9);
    return [wx, enPortada ? Math.max(120, W * .12) : Math.max(86, W * .12), .93 * (quieto ? 1 : abierta)];
  }

  const cabecera = $('.hero__cabecera');
  const bajoCabecera = () => cabecera.offsetTop + cabecera.offsetHeight;

  /* ---------- recorrido: mirada y portada ---------- */
  let p = -1, momento = -2, visto = false;
  const frases = $$('.in__t'), guias = $$('.in__guia button');
  function recorrido(t, dt) {
    const solo = simple(), caja = cv.getBoundingClientRect(), W = caja.width;
    const meta = solo ? 1 : lim(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - cv.offsetHeight));
    p = p < 0 || quieto ? meta : p + (meta - p) * Math.min(1, dt * 7);
    const e = solo ? 1 : eio(lim((p - .74) / .2));

    const i = solo || p >= .78 ? -1 : p < .27 ? 0 : p < .55 ? 1 : 2;
    if (i !== momento) {
      momento = i; frases.forEach((x, n) => x.classList.toggle('is-on', n === i));
      guias.forEach((x, n) => (n === Math.max(0, i) ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')));
    }
    sec.classList.toggle('pasa', !solo && p > .76);
    llegar(solo || p > .88);
    if (!solo && p > .93 && !visto) { visto = true; try { sessionStorage.setItem('amurek-intro', '1'); } catch (x) {} }

    const v = ventana(t, dt, e > .5, caja);
    E.pintar({
      laminas: e <= 0 ? mirada(p, W) : [hoja(e, W)], fuera: [0, 0], ventana: v,
      expo: .84, sombra: .84 * (1 - e), pie: mezcla(.55, .3, e), cab: [bajoCabecera(), e], malla: e,
      mouse: [mx, my], zoom: 1.04 + .08 * lim(p / .9), fija: quieto
    }, quieto ? 4 : t, dt);
  }

  /* ---------- carga ---------- */
  if (cargando) {
    history.scrollRestoration = 'manual'; scrollTo({ top: 0, behavior: 'instant' });
    const logo = cortina.querySelector('.carga__logo'), punto = cortina.appendChild(document.createElement('span'));
    punto.className = 'carga__punto';
    let t0 = 0, parado = 0;
    alCerrar = () => { p = -1; abierta = 0; };
    const descubrir = (v) => (logo.style.clipPath = v >= 1 ? 'none' : `inset(-8% ${((1 - v) * 100).toFixed(2)}% -8% -2%)`);
    llegar(false);

    if (quieto) {
      descubrir(1); logo.classList.add('con-punto'); logo.style.opacity = 1; punto.remove();
      setTimeout(cerrar, 700);
    } else {
      descubrir(0); logo.style.opacity = 1;
      const pintarCarga = (t, dt) => {
        const ahora = performance.now(); t0 = t0 || ahora;
        let k = (ahora - t0 - parado) / DURA;
        if (k > .7 && !listo) { parado = ahora - t0 - .7 * DURA; k = .7; }
        k = lim(k);
        cortina.classList.add('viva');
        const caja = cv.getBoundingClientRect(), W = caja.width, H = caja.height, movil = W < 760;
        const L = logo.getBoundingClientRect();
        /* el punto nace en el centro y viaja a su sitio en el nombre */
        const destino = [L.left + (744.30 - 74.49) / 682.87 * L.width, L.top + (188 - 54.21) / 146.85 * L.height];
        const nace = eio(lim(k / .12)), viaja = eio(lim((k - .13) / .27));
        const px = mezcla(W / 2, destino[0], viaja), py = mezcla(H / 2, destino[1], viaja) - Math.sin(Math.PI * viaja) * H * .07;
        const diametro = 26.12 / 682.87 * L.width;
        punto.style.width = punto.style.height = `${diametro}px`;
        punto.style.transform = `translate(${px - diametro / 2}px, ${py - diametro / 2}px) scale(${(nace * mezcla(2.4, 1, viaja)).toFixed(3)})`;
        punto.hidden = viaja >= 1; logo.classList.toggle('con-punto', viaja >= 1);
        /* la hoja cruza la pantalla y deja el nombre a su paso */
        const av = entre(k, .15, .7), medio = mezcla(-.34, 1.34, av), grueso = movil ? .62 : .36;
        descubrir(lim(((medio - grueso * .22) * W - L.left) / L.width));

        const sale = entre(k, .74, .86);
        logo.style.opacity = 1 - sale; logo.style.translate = `-50% calc(-50% - ${(sale * 26).toFixed(1)}px)`;
        const solo = simple(), llega = lim((k - .72) / .28);
        let laminas, extra;
        if (k < .72) {
          laminas = [lamina(medio - grueso / 2, medio + grueso / 2, W / (movil ? 9 : 19), 0, 1, 1, 0, W)];
          extra = { sombra: 0, pie: 0, cab: [0, 0], malla: .8 };
        } else if (solo) {
          const m = eio(llega);
          laminas = [hoja(1, W, (1 - m) * 1.1)];
          extra = { sombra: 0, pie: .3 * m, cab: [bajoCabecera(), m], malla: m };
        } else {
          /* entran las tres láminas de la mirada, una tras otra */
          const corre = [0, 1, 2].map((n) => (1 - eio(lim((llega - n * .14) / .72))) * 1.14);
          laminas = mirada(0, W, corre);
          extra = { sombra: .84 * eio(llega), pie: .55 * eio(llega), cab: [0, 0], malla: 0 };
        }
        E.pintar({ laminas, fuera: [0, 1], ventana: [W * .5, 100, 0], expo: .84, zoom: 1.04, mouse: [.6, .5], fija: true, ...extra }, t, dt);
        if (k >= 1) cerrar();
      };
      const paso = animar(null, (t, dt) => { if (!cargando) return paso(); pintarCarga(t, dt); });
      /* con la pestaña oculta no hay cuadros: el reloj real la cierra igual */
      const guardia = setInterval(() => { if (!cargando) return clearInterval(guardia); if (t0 && performance.now() - t0 > DURA + 2500) { listo = true; cerrar(); } else if (!t0 && document.hidden) cerrar(); }, 400);
    }
  }

  /* ---------- controles de la mirada ---------- */
  const recorre = () => Math.max(1, sec.offsetHeight - innerHeight);
  guias.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: sec.offsetTop + [.02, .4, .66][i] * recorre(), behavior: quieto ? 'instant' : 'smooth' })));
  $('.in__saltar').addEventListener('click', () => { scrollTo({ top: sec.offsetTop + recorre(), behavior: 'instant' }); p = 1; heroe.querySelector('a').focus({ preventScroll: true }); });

  fin.then(() => {
    if (quieto) {
      /* sin movimiento: un solo cuadro, que se rehace si cambia la ventana */
      llegar(true);
      const una = () => recorrido(0, .016);
      new ResizeObserver(una).observe(cv); requestAnimationFrame(una);
    } else animar(sec, (t, dt) => { if (listo) recorrido(t, dt); });
  });

  return fin;
}
