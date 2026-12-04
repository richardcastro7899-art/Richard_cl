/* =========================================================
   AMUREK · el cierre
   Como el publicado: menta, y una trama de puntos que sube hasta fundirse con
   la tinta del pie. Ahora la trama respira sola, y sobre su cresta corre una
   conexión: unos pocos nodos y un impulso que la recorre hasta el siguiente.
   ========================================================= */
import { lienzoGL, CABECERA } from './gl.js';
import { $, lim, eio, quieto, animar } from './base.js';

const FRAG = CABECERA + `
uniform vec2 uRes;
uniform float uD, uLinea, uBanda, uCae, uIni, uSube, uT, uAngosto;
/* la cresta de la trama en x (0 a 1): pasa por debajo del texto y sube donde ya no lo hay */
float cresta(float x){
  return uLinea - uCae * smoothstep(uIni, uIni + .54, x) + sin(x * 5.4 + 1.2 + uSube * 2.2 - uT * .46) * uBanda * .2 + sin(x * 12.3 - uSube * 1.6 + uT * .72) * uBanda * .085;
}
vec3 trama(vec2 q){
  vec2 luz = vec2(.76 + .05 * sin(uT * .19), .16 + .04 * cos(uT * .14));
  vec3 c = mix(MENTA, vec3(.8, .98, .91), .75 * exp(-cuad(length((q / uRes - luz) * vec2(1., 1.25)) / .4)));
  float paso = 14. * uD, alto = paso * .866;
  float fila = floor(q.y / alto), corre = .5 * mod(fila, 2.);
  vec2 centro = vec2((floor(q.x / paso + corre) + .5 - corre) * paso, (fila + .5) * alto);
  float k = clamp((centro.y - cresta(centro.x / uRes.x)) / uBanda, 0., 1.);
  float d = length(q - centro) - pow(k, 1.1) * .7 * paso;
  vec3 punto = mix(PROF, TINTA, smoothstep(.12, .7, k));
  c = mix(c, punto, clamp(.5 - d / uD, 0., 1.) * step(.001, k));
  /* al final todo es tinta: se une con el pie sin junta */
  return mix(c, TINTA, smoothstep(uRes.y - 56. * uD, uRes.y - 3. * uD, q.y));
}
float hilo(float x){ return cresta(x) - 34. * uD; }
float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float lim01(float v){ return clamp(v, 0., 1.); }
/* un nodo sobre el hilo; «t» es cuánto hace que pasó el impulso */
vec3 nodo(vec3 c, vec2 q, float x, float tam, float t, float aros){
  vec2 en = vec2(x * uRes.x, hilo(x)), b = vec2(7., 8.4) * tam * uD;
  float R = 4.6 * tam * uD, d = caja(q - en, b, R);
  float vivo = t < 0. ? 0. : exp(-t * 9.);
  if (aros > 0.) for (int i = 1; i <= 2; i++) {
    float sale = t < 0. ? 0. : lim01(t * 4.2 - float(i - 1) * .18);
    float m = (float(i) * 9. + 12. * sale) * uD;
    float l = clamp(.9 * uD - abs(caja(q - en, b + m, R + m)), 0., 1.);
    c = mix(c, TINTA, l * (.2 - float(i) * .05 + .3 * vivo));
  }
  float dentro = clamp(.5 - d, 0., 1.);
  c = mix(c, mix(vec3(.86, 1., .94), vec3(1.), vivo), dentro);
  c = mix(c, TINTA, clamp(1.1 * uD - abs(d + .5 * uD), 0., 1.) * (.62 + .38 * vivo));
  float p = length(q - en) - (2. + .9 * vivo) * tam * uD;
  return mix(c, mix(PROF, TINTA, vivo), clamp(.5 - p, 0., 1.));
}
void main(){
  vec2 q = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 c = trama(q);
  float x = q.x / uRes.x;
  float f = hilo(x), pend = hilo(x + 1. / uRes.x) - f;
  float dist = abs(q.y - f) / sqrt(1. + pend * pend);
  /* el impulso: cruza de izquierda a derecha y deja una estela en la línea */
  float px = fract(uT * .082) * 1.3 - .14;
  float tras = px - x, estela = tras > 0. ? exp(-tras / .07) : 0.;
  c = mix(c, TINTA, clamp(.95 * uD - dist, 0., 1.) * (.3 + .66 * estela));
  float n1 = uAngosto > .5 ? .16 : .13, n2 = uAngosto > .5 ? .5 : .47, n3 = uAngosto > .5 ? .84 : .83;
  c = nodo(c, q, n1, .8, px > n1 ? (px - n1) : -1., 0.);
  c = nodo(c, q, n2, 1., px > n2 ? (px - n2) : -1., 0.);
  c = nodo(c, q, n3, uAngosto > .5 ? 1.45 : 2.2, px > n3 ? (px - n3) : -1., 1.);
  float punta = length(q - vec2(px * uRes.x, hilo(px))) - 4.6 * uD;
  c = mix(c, TINTA, clamp(.5 - punta, 0., 1.));
  c = mix(c, TINTA, exp(-max(punta, 0.) / (7. * uD)) * .22);
  o = vec4(c + grano(), 1.);
}`;

export function cierre() {
  const sec = $('#cta'), cv = $('.cierre__cv'), texto = $('.cierre__texto'), boton = $('.cierre__pausa'); if (!sec || !cv) return;
  const L = lienzoGL(cv, FRAG, { tope: 1.5 });
  if (!L) { cv.remove(); boton.remove(); sec.classList.add('sin-gl'); return; }
  let antes = '', reloj = 7.6, anda = !quieto;
  if (quieto) boton.hidden = true;
  else boton.addEventListener('click', () => { anda = !anda; boton.setAttribute('aria-pressed', !anda); boton.setAttribute('aria-label', anda ? 'Pausar la animación' : 'Reanudar la animación'); });
  const pintar = (t, dt) => {
    const r = cv.getBoundingClientRect(), p = texto.getBoundingClientRect(); if (!r.width) return;
    if (anda) { reloj += dt; L.ritmo(dt); }
    const sube = quieto ? 1 : eio(lim((innerHeight - r.top) / (innerHeight * 1.05)));
    const angosto = r.width <= 900, abajo = p.bottom - r.top;
    const banda = Math.max(90, Math.min(r.height * .22, 210));
    const linea = abajo + (angosto ? 104 : 134);
    const cae = angosto ? 24 : Math.min(r.height * .4, abajo * .55);
    const ini = lim((p.right - r.left) / r.width - .15, .4, .74);
    const clave = [r.width, r.height, abajo.toFixed(0), sube.toFixed(4), reloj.toFixed(3)].join();
    if (clave === antes) return;
    antes = clave;
    const m = L.medir(), d = m.d;
    L.usar();
    L.poner('uRes', m.w, m.h); L.poner('uD', d); L.poner('uSube', sube); L.poner('uT', reloj); L.poner('uAngosto', angosto ? 1 : 0);
    L.poner('uLinea', (linea + (1 - sube) * r.height * .18) * d); L.poner('uBanda', banda * d); L.poner('uCae', cae * d); L.poner('uIni', ini);
    L.dibujar();
  };
  if (quieto) { const una = () => { antes = ''; pintar(0, .016); }; new ResizeObserver(una).observe(cv); new ResizeObserver(una).observe(texto); una(); }
  else animar(sec, pintar);
}
