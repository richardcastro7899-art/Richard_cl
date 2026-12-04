/* AMUREK · parte inmersiva y portada en un solo lienzo
   Tres miradas a través del vidrio; en la tercera las estrías se abren, el punto
   del titular crece y pasa a ser el fondo de la portada, otra vez tras el cristal. */
import { vidrio, imagen, hex } from './motor.js';
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, avance, animar, puntero, llegada } from './base.js';

const FOTOS = [['w-golden', [.5, .3]], ['w-man1', [.62, .16]], ['w-wild', [.46, .3]]];
const tono = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(mezcla(v, y[i], k) * 255).toString(16).padStart(2, '0')).join(''); };
/* dónde descansa el punto en la portada */
const reposo = (w, h) => (w < h ? { x: w * .68, y: h * .27, r: Math.min(w * .38, h * .19) } : { x: w * .73, y: h * .4, r: Math.min(h * .33, w * .21) });

export function inmersiva() {
  const raiz = document.documentElement, sec = $('#inicio'), cv = $('.in__cv'), V = vidrio(cv);
  const simple = () => raiz.classList.contains('sin-intro');
  if (quieto) raiz.classList.add('sin-intro');
  if (!V) { raiz.classList.add('sin-gl', 'sin-intro'); sec.classList.add('llega'); return { listo: Promise.resolve() }; }

  const textos = $('.in__textos'), titulos = $$('.in__t'), meta = $('.in__meta'), guias = $$('.in__guia button');
  let T = null;
  const listo = simple() ? Promise.resolve() : Promise.all(FOTOS.map(([n]) => imagen(`assets/ref/${n}.webp`))).then((imgs) => { T = imgs.map((i, k) => V.textura(i, FOTOS[k][1])); }).catch(() => { raiz.classList.add('sin-intro'); });

  const recorrido = () => sec.offsetHeight - innerHeight;
  guias.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: sec.offsetTop + [.02, .34, .66][i] * recorrido(), behavior: 'smooth' })));
  $('.in__saltar').addEventListener('click', () => scrollTo({ top: sec.offsetTop + recorrido(), behavior: 'instant' }));

  const llega = llegada(1700);
  let p = -1, momento = -2, vx = -1, fuerzaV = 0, px = 0, py = 0, visto = false;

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
    if (sec.classList.contains('llega') !== enPortada) sec.classList.toggle('llega', enPortada);
    if (!solo && p > .92 && !visto) { visto = true; try { sessionStorage.setItem('amurek-intro', '1'); } catch (x) {} }

    /* la ventana nítida sigue tu mirada; sin cursor, pasea sola */
    const dentro = puntero.activo && puntero.y > caja.top && puntero.y < caja.bottom;
    const quiere = dentro ? puntero.x - caja.left : W * (.56 + Math.sin(t * .34) * .3);
    if (vx < 0) vx = quiere; vx += (quiere - vx) * Math.min(1, dt * (dentro ? 5 : 1.8));
    fuerzaV += ((dentro ? .96 : tacto ? .86 : .78) - fuerzaV) * Math.min(1, dt * 2);
    px += ((dentro ? (puntero.x - caja.left) / W - .5 : 0) - px) * Math.min(1, dt * 2.5);
    py += ((dentro ? (puntero.y - caja.top) / H - .5 : 0) - py) * Math.min(1, dt * 2.5);

    /* guion */
    const m1 = entre(p, .17, .3), m2 = entre(p, .38, .5), abre = eio(entre(p, .53, .65));
    const viaje = solo ? 1 : eio(entre(p, .705, .9)), vuelve = solo ? 1 : eio(entre(p, .755, .91));
    const fuerza = solo ? 1 : p < .705 ? 1 - abre : vuelve;
    const anchoIntro = W / (alto ? 8 : 17) * (1 - abre * .45) * (1 + (1 - entrada) * .8), anchoPortada = W / (alto ? 8.5 : 18) * (1 + (1 - entrada) * (solo ? .8 : 0));

    /* el punto: nace en el titular y crece hasta la portada */
    let punto = [0, 0, 1, 0];
    const R = reposo(W, H);
    if (solo || p >= .7) {
      const cuerpo = parseFloat(getComputedStyle(titulos[2]).fontSize) || 80, t3 = titulos[2];
      const x0 = solo ? R.x : textos.offsetLeft + t3.offsetLeft + meta.offsetLeft + cuerpo * .135;
      const y0 = solo ? R.y : textos.offsetTop + t3.offsetTop + meta.offsetTop + meta.offsetHeight - cuerpo * .336;
      const r0 = solo ? R.r * (.55 + .45 * eio(entrada)) : cuerpo * .1;
      const respira = quieto ? 0 : Math.sin(t * .7) * .014 * viaje;
      const r = r0 * Math.pow(Math.max(1, (solo ? r0 : R.r) / r0), viaje) * (1 + respira);
      punto = [mezcla(x0, R.x - px * 34, viaje), mezcla(y0, R.y - py * 26, viaje) - Math.sin(viaje * Math.PI) * H * .05, r, solo ? lim(entrada * 2.4) : 1];
    }

    const A = !T ? undefined : p < .35 ? T[0] : T[1], B = !T ? undefined : p < .35 ? T[1] : T[2];
    V.pintar({
      a: A, b: B, mez: p < .35 ? m1 : m2,
      fondo: '#0A0A0A', fondo2: '#0E2A21', solido: solo ? 1 : viaje,
      ancho: mezcla(anchoIntro, anchoPortada, vuelve), fuerza,
      ang: (1 - entrada) * .3 + (solo ? 0 : (Math.sin(m1 * Math.PI) - Math.sin(m2 * Math.PI)) * .13),
      fase: quieto ? 0 : t * 5 + (solo ? 0 : p * W * .12),
      tono: .2 * (1 - abre * .75), pie: mezcla(.84, .12, viaje), zoom: 1.09 - p * .08, brillo: mezcla(1, .52, viaje),
      vent: [vx, W * (alto ? .24 : .115), fuerzaV * entrada],
      punto, colorPunto: '#74EDC0', colorPunto2: tono('#74EDC0', '#0B5C45', viaje)
    });
  });

  return { listo };
}
