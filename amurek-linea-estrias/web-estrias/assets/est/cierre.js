/* =========================================================
   AMUREK · el cierre
   Tres olas de la marca sobre menta, vistas a través de la misma lámina. Suben
   con tu recorrido y se aclaran donde miras; si no haces nada, no se mueven.
   ========================================================= */
import { lienzoGL, COMUN, LAMINA } from './motor.js';
import { $, lim, eio, quieto, tacto, animar, puntero } from './base.js';

const FRAG = COMUN + `
uniform vec2 uRes, uVentana; uniform float uD, uPaso, uSube, uAngosto;
/* capa: alto base, vaivén, ritmo, desfase */
float alto(float x, vec4 c, float cae){
  float k = x / uRes.x * 52.;
  float onda = sin(k * c.z + c.w + uSube * 1.7) * .82 + sin(k * c.z * 2. - c.w - uSube) * .18;
  return uRes.y * (c.x + onda * c.y + pow(clamp(x / uRes.x, 0., 1.), 1.7) * cae) * mix(1., .64, uAngosto) * (.3 + .7 * uSube);
}
void capa(inout vec3 c, vec2 q, float h, vec3 arriba, vec3 abajo, float a, vec3 filo, float luz, float suavidad){
  float tope = uRes.y - h, d = q.y - tope;
  float dentro = smoothstep(-suavidad, suavidad, d);
  vec3 cuerpo = mix(arriba, abajo, clamp(d / max(h, 1.), 0., 1.));
  c = mix(c, cuerpo, dentro * a);
  c = mix(c, filo, luz * exp(-cuad((d - 1.5 * uD) / (suavidad + 1.2 * uD))));
}
vec3 escena(vec2 q, float borron){
  float s = uD * (.8 + borron * 1.6);
  vec3 c = mix(vec3(.545, .945, .8), MENTA, smoothstep(0., .6, q.y / uRes.y));
  c = mix(c, vec3(.82, .985, .915), .75 * exp(-cuad(dot(q / uRes - vec2(.78, .2), vec2(.86, .5)) / .1)));
  capa(c, q, alto(q.x, vec4(.31, .085, .115, 0.), .1), vec3(1.), MENTA, .46, vec3(1.), .85, s);
  capa(c, q, alto(q.x, vec4(.215, .072, .15, 1.9), .074), vec3(.07, .43, .325), PROF, .93, vec3(.84, 1., .93), .75, s);
  capa(c, q, alto(q.x, vec4(.108, .048, .19, 3.8), .048), vec3(.063, .141, .114), TINTA, 1., vec3(.59, .96, .8), .55, s);
  return c;
}
` + LAMINA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float centro = (floor(p.x / uPaso) + .5) * uPaso;
  float vent = uVentana.y * (1. - smoothstep(uRes.x * .035, uRes.x * .12, abs(centro - uVentana.x)));
  vec3 col = estriado(p, vec2(1., 0.), p.x, uPaso, 1. - .96 * vent, .34, 1.15);
  /* la última franja se une al pie sin junta */
  col = mix(col, TINTA, smoothstep(uRes.y - 84. * uD, uRes.y - 2. * uD, p.y));
  o = vec4(col + grano(), 1.);
}`;

export function cierre() {
  const sec = $('#cta'), cv = $('.cierre__cv'); if (!sec || !cv) return;
  const L = lienzoGL(cv, FRAG, { tope: 1.5 });
  if (!L) { cv.remove(); sec.classList.add('sin-gl'); return; }
  let mx = null, fuerza = 0, antes = '';
  const pintar = (t, dt) => {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const sube = quieto ? 1 : eio(lim((innerHeight - r.top) / (innerHeight * 1.05)));
    const dentro = !quieto && !tacto && puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    if (mx === null) mx = r.width * .72;
    if (dentro) mx += (puntero.x - r.left - mx) * Math.min(1, dt * 5);
    fuerza += ((dentro ? 1 : 0) - fuerza) * Math.min(1, dt * 3);
    const clave = [r.width, r.height, sube.toFixed(4), mx.toFixed(1), fuerza.toFixed(3)].join();
    if (clave === antes) return;
    antes = clave;
    const m = L.medir(), angosto = m.cw < 900;
    L.usar();
    L.poner('uRes', m.w, m.h); L.poner('uD', m.d); L.poner('uSube', sube); L.poner('uAngosto', angosto ? 1 : 0);
    L.poner('uPaso', (m.cw / (angosto ? 10 : 26)) * m.d);
    L.poner('uVentana', mx * m.d, fuerza);
    L.dibujar();
  };
  if (quieto) { const una = () => pintar(0, .016); new ResizeObserver(una).observe(cv); una(); }
  else animar(sec, pintar);
}
