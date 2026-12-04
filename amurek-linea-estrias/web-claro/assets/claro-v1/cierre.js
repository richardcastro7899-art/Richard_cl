/* =========================================================
   AMUREK · el cierre
   Como el publicado: menta, y una trama de puntos que sube hasta fundirse con
   la tinta del pie. Delante, la pieza de vidrio con lo que puedes esperar.
   La trama solo se mueve con tu recorrido.
   ========================================================= */
import { lienzoGL, CABECERA, PIEZA } from './gl.js';
import { $, lim, eio, quieto, animar, puntero } from './base.js';

const FRAG = CABECERA + `
uniform vec2 uRes; uniform vec4 uPieza;
uniform float uD, uR, uLinea, uBanda, uCae, uSube, uBrillo;
vec3 trama(vec2 q, float suave){
  vec3 c = mix(MENTA, vec3(.8, .98, .91), .75 * exp(-cuad(length((q / uRes - vec2(.76, .16)) * vec2(1., 1.25)) / .4)));
  float paso = 14. * uD, alto = paso * .866;
  float fila = floor(q.y / alto), corre = .5 * mod(fila, 2.);
  vec2 centro = vec2((floor(q.x / paso + corre) + .5 - corre) * paso, (fila + .5) * alto);
  float x = centro.x / uRes.x;
  float linea = uLinea + (1. - x) * uCae + sin(x * 5.4 + 1.2 + uSube * 2.2) * uBanda * .22 + sin(x * 12.3 - uSube * 1.6) * uBanda * .09;
  float k = clamp((centro.y - linea) / uBanda, 0., 1.);
  float d = length(q - centro) - pow(k, 1.1) * .7 * paso;
  vec3 punto = mix(PROF, TINTA, smoothstep(.12, .7, k));
  c = mix(c, punto, clamp(.5 - d / suave, 0., 1.) * step(.001, k));
  /* al final todo es tinta: se une con el pie sin junta */
  return mix(c, TINTA, smoothstep(uRes.y - 56. * uD, uRes.y - 3. * uD, q.y));
}
vec3 vista(vec2 q, int cual){ return mix(trama(q, 2.4 * uD), vec3(.96, 1., .98), .24); }
` + PIEZA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 luz = normalize(vec2(-.6, -.8));
  vec3 col = trama(p, uD);
  col = mix(col, PROF * .55, .34 * sombraPieza(p, uPieza.xy, uPieza.zw, uR, 46. * uD));
  vec4 g = pieza(p, uPieza.xy, uPieza.zw, uR, 52. * uD, 76. * uD, uD, luz, 0);
  float s = dot((p - uPieza.xy) / uPieza.w, vec2(.84, .54)) - uBrillo;
  g.rgb += .1 * exp(-cuad(s / .2)) + .07 * exp(-cuad((s - .34) / .026));
  col = mix(col, g.rgb, g.a);
  o = vec4(col + grano(), 1.);
}`;

export function cierre() {
  const sec = $('#cta'), cv = $('.cierre__cv'), pieza = $('.cierre__pieza'); if (!sec || !cv) return;
  const L = lienzoGL(cv, FRAG, { tope: 1.5 });
  if (!L) { cv.remove(); sec.classList.add('sin-gl'); return; }
  let antes = '', brillo = -.45;
  const pintar = (t, dt) => {
    const r = cv.getBoundingClientRect(), p = pieza.getBoundingClientRect(); if (!r.width) return;
    const sube = quieto ? 1 : eio(lim((innerHeight - r.top) / (innerHeight * 1.05)));
    const dentro = !quieto && puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    brillo += ((dentro ? -.45 + (lim(puntero.x / innerWidth) - .7) * 1.1 : -.45) - brillo) * Math.min(1, dt * 3);
    const angosto = r.width <= 900, abajo = p.bottom - r.top;
    /* la trama empieza donde termina el texto y alcanza el borde de la pieza */
    const linea = angosto ? abajo - 96 : abajo - p.height * .46;
    const banda = Math.max(90, angosto ? r.height - linea - 40 : Math.min(r.height * .27, r.height - linea - 60));
    const cae = angosto ? 0 : r.height * .215;
    const clave = [r.width, r.height, abajo.toFixed(0), sube.toFixed(4), brillo.toFixed(3)].join();
    if (clave === antes) return;
    antes = clave;
    const m = L.medir(), d = m.d;
    L.usar();
    L.poner('uRes', m.w, m.h); L.poner('uD', d); L.poner('uSube', sube);
    L.poner('uPieza', (p.left - r.left + p.width / 2) * d, (p.top - r.top + p.height / 2) * d, p.width / 2 * d, p.height / 2 * d);
    L.poner('uR', (r.width < 700 ? 24 : 32) * d);
    L.poner('uLinea', (linea + (1 - sube) * r.height * .2) * d); L.poner('uBanda', banda * d); L.poner('uCae', cae * d);
    L.poner('uBrillo', brillo);
    L.dibujar();
  };
  if (quieto) { const una = () => { antes = ''; pintar(0, .016); }; new ResizeObserver(una).observe(cv); new ResizeObserver(una).observe(pieza); una(); }
  else animar(sec, pintar);
}
