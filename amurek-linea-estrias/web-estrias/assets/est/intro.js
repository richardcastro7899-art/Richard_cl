/* AMUREK · parte inmersiva y portada en un solo recorrido
   Una ventana de láminas de vidrio muestra tres miradas: las láminas giran y
   dejan pasar la siguiente. Al final se separan y se convierten en la escultura
   de la portada, y el punto de la última frase pasa por detrás del cristal. */
import { laminas } from './laminas.js';
import { imagen } from './motor.js';
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, animar, puntero, llegada } from './base.js';

const FOTOS = [['w-golden', [.5, .3]], ['w-man1', [.62, .16]], ['w-wild', [.46, .3]]];
const N = 24;

export function inmersiva() {
  const raiz = document.documentElement, sec = $('#inicio'), marco = $('.in__fija'), cv = $('.in__cv'), heroe = $('.hero'), V = laminas(cv);
  const simple = () => raiz.classList.contains('sin-intro');
  if (quieto) raiz.classList.add('sin-intro');
  if (!V) { raiz.classList.add('sin-gl', 'sin-intro'); sec.classList.add('llega'); return { listo: Promise.resolve() }; }

  const textos = $('.in__textos'), titulos = $$('.in__t'), meta = $('.in__meta'), guias = $$('.in__guia button'), cuenta = $('.in__cuenta b');
  let T = null;
  const listo = simple() ? Promise.resolve() : Promise.all(FOTOS.map(([n]) => imagen(`assets/ref/${n}.webp`))).then((imgs) => { T = imgs.map((i, k) => V.textura(i, FOTOS[k][1])); }).catch(() => { raiz.classList.add('sin-intro'); });

  const largo = () => Math.max(1, heroe.offsetTop);
  guias.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: sec.offsetTop + [.02, .35, .6][i] * largo(), behavior: 'smooth' })));
  $('.in__saltar').addEventListener('click', () => scrollTo({ top: sec.offsetTop + largo(), behavior: 'instant' }));

  const llega = llegada(1900);
  let p = -1, momento = -2, visto = false, mx = -1, empuje = 0;

  /* mientras la marca grande está a la vista, la barra no la repite */
  const barra = $('.nav'), grande = $('.hero__logo');
  let aLaVista = false;
  const sinRepetir = () => barra && barra.classList.toggle('sin-marca', aLaVista && sec.classList.contains('llega'));
  if (grande) new IntersectionObserver(([x]) => { aLaVista = x.isIntersecting; sinRepetir(); }, { rootMargin: '-64px 0px 0px 0px' }).observe(grande);

  animar(sec, (t, dt) => {
    if (!T && !simple()) return;
    const solo = simple() || !T, caja = sec.getBoundingClientRect();
    const meta1 = solo ? 1 : lim(-caja.top / largo());
    p = p < 0 || quieto ? meta1 : p + (meta1 - p) * Math.min(1, dt * 7);
    const entrada = llega(), { W, H } = V.medir(), ancho = W >= 900;
    /* cuánto llevas recorrido de la portada, que sigue hacia abajo */
    const sigue = lim((-caja.top - (solo ? 0 : largo())) / Math.max(1, heroe.offsetHeight));

    const e = solo ? -1 : p < .22 ? 0 : p < .46 ? 1 : p < .69 ? 2 : -1;
    titulos[2].classList.toggle('pasado', !solo && p >= .69);
    if (e !== momento && entrada > 0) {
      momento = e; titulos.forEach((x, i) => x.classList.toggle('is-on', i === e));
      guias.forEach((x, i) => (i === Math.max(0, e) ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')));
      if (e >= 0) cuenta.textContent = `0${e + 1}`;
    }
    sec.classList.toggle('pasa', !solo && p > .69);
    const enPortada = solo ? entrada > .06 : p > .85;
    if (sec.classList.contains('llega') !== enPortada) { sec.classList.toggle('llega', enPortada); sinRepetir(); }
    if (!solo && p > .93 && !visto) { visto = true; try { sessionStorage.setItem('amurek-intro', '1'); } catch (x) {} }

    /* el cursor mueve las láminas que tiene cerca */
    const r = cv.getBoundingClientRect(), dentro = !tacto && puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    if (mx < 0) mx = W * .72;
    mx += ((dentro ? puntero.x - r.left : mx) - mx) * Math.min(1, dt * 5);
    empuje += ((dentro ? 1 : 0) - empuje) * Math.min(1, dt * 2.4);

    /* la ventana de la mirada */
    const margen = parseFloat(getComputedStyle(textos).left) || 24;
    const pw = ancho ? Math.min(W * .42, (H - 190) * .82) : W - 40;
    const ph = ancho ? Math.min(H - 180, pw * 1.24) : Math.min(H * .5, pw * 1.28);
    const pcx = ancho ? W - margen - pw / 2 : W / 2, pcy = ancho ? H * .525 : 86 + ph / 2;
    const fase = (quieto ? 1.2 : t * .17) + sigue * 2.6;

    const lista = [];
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1);
      /* mirada: panel plano que gira lámina a lámina */
      const abre = quieto ? 1 : eio(lim(entrada * 1.7 - f * .7));
      const g1 = eio(lim((p - .15 - f * .075) / .085)), g2 = eio(lim((p - .385 - f * .075) / .085));
      const sx = pcx - pw / 2 + (i + .5) * pw / N;
      const cerca = empuje * Math.exp(-Math.pow((mx - sx) / (pw * .09), 2));
      const giroP = Math.PI * (g1 + g2) + (1 - abre) * 1.5 + cerca * .26;
      const lamina = Math.PI * (g1 + g2);
      const A = { x: sx - W / 2, y: H / 2 - pcy, z: Math.pow(Math.sin(lamina), 2) * 70 + cerca * 14, ancho: pw / N - 1, alto: ph, giro: giroP, ladeo: 0 };
      /* escultura de la portada: una cinta de vidrio que sube y se retuerce */
      const onda = Math.pow(Math.sin(Math.PI * (f * .8 + .13)), 2);
      const hx = ancho ? mezcla(W * .475, W * 1.035, f) : mezcla(-W * .01, W * 1.01, f);
      const lejos = empuje * Math.exp(-Math.pow((mx - hx) / (ancho ? 105 : 60), 2));
      const hh = H * (ancho ? .17 + .34 * onda : .06 + .15 * onda);
      const hy = H * (ancho ? .755 - f * .05 : .885) - Math.sin(f * 5.2 + fase) * H * (ancho ? .052 : .02);
      const B = {
        x: hx - W / 2, y: H / 2 - hy,
        z: Math.sin(f * 6.1 + fase * 1.3) * (ancho ? 130 : 60) + lejos * 70,
        ancho: ancho ? W * .56 / N * 1.16 : W / N * 1.22, alto: hh * (1 + lejos * .09),
        giro: Math.PI * 2 + Math.sin(f * 6.6 + fase * 1.15) * 1.04 + lejos * .75,
        ladeo: (ancho ? -.11 : -.07) + Math.sin(f * 3.1 + fase) * .06
      };
      const m = solo ? 1 : eio(lim((p - .665 - f * .085) / .23)), vuelo = Math.sin(Math.PI * m);
      const nace = solo ? eio(lim(entrada * 1.8 - f * .8)) : 1;
      const k = (n) => mezcla(A[n], B[n], m);
      const mitad = lamina > Math.PI;
      lista.push({
        x: k('x'), y: k('y') + vuelo * H * .035 - (1 - nace) * H * .16, z: k('z') + vuelo * 190,
        ancho: k('ancho'), alto: k('alto') * (.4 + .6 * nace), giro: solo ? B.giro + (1 - nace) * 1.3 : k('giro'), ladeo: k('ladeo'),
        u0: i / N, du: 1 / N, lente: mezcla(.34, .1, m),
        foto: solo ? 0 : 1 - entre(m, .08, .6),
        alfa: nace * mezcla(solo ? 1 : lim(abre * 2.2), ancho ? .5 + .5 * entre(f, 0, .5) : .9, m),
        del: T ? T[mitad ? 2 : 0] : null, det: T ? T[1] : null,
        grueso: mezcla(5, 8, m)
      });
    }

    /* el punto: sale de la última frase, viaja y queda como luz detrás del vidrio */
    const v = solo ? 1 : eio(entre(p, .69, .93));
    const fin = ancho ? [W * .765, H * .665, Math.min(W * .075, H * .13)] : [W * .68, H * .875, W * .12];
    let x0 = fin[0], y0 = fin[1], r0 = fin[2];
    if (!solo && p >= .68) {
      const cuerpo = parseFloat(getComputedStyle(titulos[2]).fontSize) || 80;
      let sx = 0, sy = 0; for (let n = meta; n && n !== marco; n = n.offsetParent) { sx += n.offsetLeft; sy += n.offsetTop; }
      x0 = sx + cuerpo * .135; y0 = sy + meta.offsetHeight - cuerpo * .336; r0 = cuerpo * .1;
    }
    const lx = mezcla(x0, fin[0] + (mx - W * .72) * .08 * empuje, v), ly = mezcla(y0, fin[1] + Math.sin(t * .5) * 12, v) - Math.sin(v * Math.PI) * H * .07;
    const lr = r0 * Math.pow(Math.max(.01, fin[2] / r0), v);
    const fuerza = solo ? eio(lim(entrada * 1.6 - .4)) : entre(p, .72, .92);
    const disco = solo || p < .69 ? 0 : 1 - entre(p, .78, .93);

    V.pintar({ lista, panel: [pw, ph], luz: [lx - W / 2, H / 2 - ly, lr, Math.max(fuerza, disco)], disco, estria: W / (ancho ? 26 : 10), fase: quieto ? 0 : t * 3 + sigue * 120 });
  });

  /* la frase de la portada se enciende palabra por palabra al avanzar */
  const dice = $('.hero__dice');
  if (dice) {
    const punto = dice.querySelector('.punto');
    const palabras = dice.textContent.trim().split(/\s+/).map((w) => { const s = document.createElement('span'); s.textContent = w; return s; });
    dice.replaceChildren(...palabras.flatMap((s, i) => (i ? [' ', s] : [s])));
    if (punto) palabras[palabras.length - 1].append(punto);
    if (!quieto) animar(dice, () => {
      const b = dice.getBoundingClientRect(), k = lim((innerHeight * .94 - b.top) / (innerHeight * .52));
      palabras.forEach((s, i) => (s.style.opacity = mezcla(.17, 1, entre(k, i / palabras.length * .78, i / palabras.length * .78 + .22)).toFixed(3)));
    });
  }

  return { listo };
}
