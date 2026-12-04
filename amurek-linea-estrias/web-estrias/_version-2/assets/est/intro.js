/* AMUREK · parte inmersiva y portada en un solo recorrido
   Tres miradas a través del vidrio; en la tercera las estrías se abren, el punto
   del titular crece y llega a la portada convertido en una lente de cristal. */
import { vidrio, imagen } from './motor.js';
import { lente } from './lente.js';
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, avance, animar, puntero, llegada } from './base.js';

const FOTOS = [['w-golden', [.5, .3]], ['w-man1', [.62, .16]], ['w-wild', [.46, .3]]];
const ESTRIA = .55; /* en la portada el vidrio queda en calma */

export function inmersiva() {
  const raiz = document.documentElement, sec = $('#inicio'), marco = $('.in__fija'), cv = $('.in__cv'), V = vidrio(cv);
  const simple = () => raiz.classList.contains('sin-intro');
  if (quieto) raiz.classList.add('sin-intro');
  if (!V) { raiz.classList.add('sin-gl', 'sin-intro'); sec.classList.add('llega'); return { listo: Promise.resolve() }; }

  const textos = $('.in__textos'), titulos = $$('.in__t'), meta = $('.in__meta'), guias = $$('.in__guia button');
  const titular = $('.hero__t'), linea = $('.hero__t .linea > span'), L = lente($('.in__lente'), marco, titular);
  let T = null;
  const listo = simple() ? Promise.resolve() : Promise.all(FOTOS.map(([n]) => imagen(`assets/ref/${n}.webp`))).then((imgs) => { T = imgs.map((i, k) => V.textura(i, FOTOS[k][1])); }).catch(() => { raiz.classList.add('sin-intro'); });

  const recorrido = () => sec.offsetHeight - innerHeight;
  guias.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: sec.offsetTop + [.02, .34, .66][i] * recorrido(), behavior: 'smooth' })));
  $('.in__saltar').addEventListener('click', () => scrollTo({ top: sec.offsetTop + recorrido(), behavior: 'instant' }));

  /* dónde descansa la lente: cruzando las dos líneas del titular */
  const sitio = (e) => { let x = 0, y = 0; while (e && e !== marco) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; };
  function reposo(W) {
    const [x, y] = sitio(titular), w = titular.offsetWidth, h = titular.offsetHeight, alto = W < 700;
    return { x: x + w / 2 + linea.offsetWidth * .26, y: y + h * .52, r: alto ? Math.min(W * .16, 70) : Math.min(h * .47, W * .09), arriba: y, abajo: y + h, ancho: w };
  }

  const llega = llegada(1700);
  let p = -1, momento = -2, vx = -1, fuerzaV = 0, visto = false, lx = null, ly = 0;

  animar(sec, (t, dt) => {
    const solo = simple() || !T;
    if (!T && !simple()) return;
    const meta1 = solo ? 1 : avance(sec);
    p = p < 0 || quieto ? meta1 : p + (meta1 - p) * Math.min(1, dt * 7.5);
    const entrada = llega(), m = V.medir(), W = m.cw, H = m.ch, alto = W < H, caja = cv.getBoundingClientRect();

    /* textos */
    const e = solo ? -1 : p < .23 ? 0 : p < .44 ? 1 : p < .735 ? 2 : -1;
    titulos[2].classList.toggle('pasado', !solo && p >= .735);
    if (e !== momento && entrada > 0) { momento = e; titulos.forEach((x, i) => x.classList.toggle('is-on', i === e)); guias.forEach((x, i) => (i === Math.max(0, e) ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'))); }
    const enPortada = (solo ? entrada > .08 : p > .84);
    if (sec.classList.contains('llega') !== enPortada) { sec.classList.toggle('llega', enPortada); L && L.sucio(1900); }
    if (!solo && p > .92 && !visto) { visto = true; try { sessionStorage.setItem('amurek-intro', '1'); } catch (x) {} }

    /* la ventana nítida sigue tu mirada; sin cursor, pasea sola */
    const dentro = puntero.activo && puntero.y > caja.top && puntero.y < caja.bottom;
    const quiere = dentro ? puntero.x - caja.left : W * (.56 + Math.sin(t * .34) * .3);
    if (vx < 0) vx = quiere; vx += (quiere - vx) * Math.min(1, dt * (dentro ? 5 : 1.8));
    fuerzaV += ((dentro ? .96 : tacto ? .86 : .78) - fuerzaV) * Math.min(1, dt * 2);

    /* guion */
    const m1 = entre(p, .17, .3), m2 = entre(p, .38, .5), abre = eio(entre(p, .53, .65));
    const viaje = solo ? 1 : eio(entre(p, .705, .885)), cristal = solo ? lim(entrada * 2 - .3) : entre(p, .85, .915), vuelve = solo ? 1 : eio(entre(p, .915, .995));
    const fuerza = solo ? ESTRIA : p < .705 ? 1 - abre : vuelve * ESTRIA;
    const anchoIntro = W / (alto ? 8 : 17) * (1 - abre * .45) * (1 + (1 - entrada) * .8), anchoPortada = W / (alto ? 9 : 21) * (1 + (1 - entrada) * (solo ? .8 : 0));

    /* la lente: ya en la portada, sigue tu cursor sobre el titular */
    const R = reposo(W);
    const paseo = quieto ? 0 : 1;
    let qx = R.x + Math.sin(t * (tacto ? .42 : .5)) * (tacto ? R.ancho * .2 : 12) * paseo, qy = R.y + Math.cos(t * .66) * 9 * paseo;
    if (cristal >= 1 && dentro && !tacto) {
      const mx = puntero.x - caja.left, my = puntero.y - caja.top;
      if (my > R.arriba - R.r * .7 && my < R.abajo + R.r * .35) { qx = mx; qy = my; }
    }
    if (lx === null || cristal < 1) { lx = R.x; ly = R.y; }
    else { const s = Math.min(1, dt * 4.4); lx += (qx - lx) * s; ly += (qy - ly) * s; }

    /* el punto: nace en el titular y crece hasta la lente */
    let punto = [R.x, R.y, R.r, 0], rl = R.r;
    if (solo) { rl = R.r * (.35 + .65 * eio(lim(entrada * 1.25 - .15))); punto = [lx, ly, rl, 0]; }
    else if (p >= .7) {
      const cuerpo = parseFloat(getComputedStyle(titulos[2]).fontSize) || 80, t3 = titulos[2];
      const x0 = textos.offsetLeft + t3.offsetLeft + meta.offsetLeft + cuerpo * .135;
      const y0 = textos.offsetTop + t3.offsetTop + meta.offsetTop + meta.offsetHeight - cuerpo * .336;
      const r0 = cuerpo * .1, r = r0 * Math.pow(Math.max(1, R.r / r0), viaje);
      const x = cristal >= 1 ? lx : mezcla(x0, R.x, viaje), y = cristal >= 1 ? ly : mezcla(y0, R.y, viaje) - Math.sin(viaje * Math.PI) * H * .05;
      punto = [x, y, r, cristal >= 1 ? 0 : 1]; rl = r;
    }

    const A = !T ? undefined : p < .35 ? T[0] : T[1], B = !T ? undefined : p < .35 ? T[1] : T[2];
    V.pintar({
      a: A, b: B, mez: p < .35 ? m1 : m2,
      fondo: '#0A0A0A', fondo2: '#0E2A21', solido: solo ? 1 : viaje,
      ancho: mezcla(anchoIntro, anchoPortada, vuelve), fuerza,
      ang: (1 - entrada) * .3 + (solo ? 0 : (Math.sin(m1 * Math.PI) - Math.sin(m2 * Math.PI)) * .13),
      fase: quieto ? 0 : t * 5 + (solo ? 0 : p * W * .12),
      tono: .2 * (1 - abre * .75), pie: mezcla(.84, .1, viaje), zoom: 1.09 - p * .08, brillo: mezcla(1, .3, viaje), sombra: mezcla(1, .7, viaje),
      vent: [vx, W * (alto ? .24 : .115), fuerzaV * entrada * (1 - viaje)],
      punto, colorPunto: '#74EDC0'
    });
    L && L.pintar(cristal >= 1 ? lx : punto[0], cristal >= 1 ? ly : punto[1], rl, cristal);
  });

  return { listo };
}
