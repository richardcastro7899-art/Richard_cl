/* =========================================================
   AMUREK · el fondo de los titulares
   El mismo vidrio, quieto: luz de la marca y el suelo en retícula de la portada
   vistos a través de la lámina. Se dibuja una sola vez y solo se rehace si
   cambia el tamaño; nada se mueve detrás del texto.
   ========================================================= */
import { lienzoGL, COMUN, LAMINA } from './motor.js';
import { $$ } from './base.js';

const FRAG = COMUN + `
uniform vec2 uRes; uniform float uD, uTipo, uPaso;
float banda(vec2 u, float ang, float c, float ancho){ float d = dot(u - .5, vec2(sin(ang), cos(ang))) - c; return exp(-d * d / (ancho * ancho)); }
float suelo(vec2 q){
  float H = uRes.y, x = (q.x - uRes.x * .5) / H, y = q.y / H - .38 - .06 * exp(-x * x * 1.3);
  if (y < .01) return 0.;
  float z = .4 / y, gx = x * z * 6., gz = z * 6., px = 6. * z / H * 1.2, pz = 2.4 / (y * y) / H;
  float lx = 1. - smoothstep(px * .4, px * 1.4, abs(fract(gx + .5) - .5)), lz = 1. - smoothstep(pz * .4, pz * 1.4, abs(fract(gz + .5) - .5));
  return min(1., lx + lz) * smoothstep(0., .2, y) * (1. - smoothstep(.13, .36, max(px, pz)));
}
vec3 escena(vec2 q, float borron){
  vec2 u = q / uRes;
  if (uTipo < .5) {
    vec3 c = PAPEL;
    c = mix(c, vec3(.70, .905, .82), banda(u, -.62, -.04, .12) * smoothstep(.2, .75, u.x));
    c = mix(c, vec3(.55, .77, .685), .8 * banda(u, -.62, .22, .065) * smoothstep(.34, .85, u.x));
    c = mix(c, vec3(1.), .95 * banda(u, -.62, .09, .045));
    return mix(c, PROF, .24 * suelo(q) * smoothstep(.1, .6, u.x));
  }
  if (uTipo < 1.5) {
    vec3 c = vec3(.918, .937, .926);
    c = mix(c, vec3(.60, .89, .77), banda(u, -.5, -.2, .14));
    c = mix(c, vec3(.25, .51, .42), .7 * banda(u, -.5, .09, .055));
    c = mix(c, vec3(1.), banda(u, -.5, .2, .065));
    c = mix(c, vec3(.52, .85, .71), .92 * banda(u, -.5, .42, .12));
    return mix(c, PROF, .5 * banda(u, -.5, -.42, .06));
  }
  vec3 c = TINTA;
  c += PROF * .8 * banda(u, -.55, -.12, .12);
  c += MENTA * .17 * banda(u, -.55, -.09, .03);
  c += vec3(.8, .95, .89) * .13 * banda(u, -.55, .24, .018);
  return c + PROF * .42 * banda(u, -.55, .34, .14);
}
` + LAMINA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), u = p / uRes;
  vec3 col = estriado(p, vec2(1., 0.), p.x, uPaso, 1., uTipo < 1.5 ? .34 : 1., uTipo < 1.5 ? 1.5 : 1.15) + grano();
  float a = uTipo < .5 ? smoothstep(0., .24, u.y) * (1. - smoothstep(.62, 1., u.y)) * mix(.5, 1., smoothstep(0., .55, u.x))
          : uTipo < 1.5 ? smoothstep(0., .16, u.y) * (1. - smoothstep(.84, 1., u.y))
          : smoothstep(0., .1, u.y) * (1. - smoothstep(.62, 1., u.y));
  o = vec4(clamp(col, 0., 1.) * a, a);
}`;

const TIPOS = { claro: 0, voces: 1, noche: 2 };

export function estaticos() {
  const piezas = $$('[data-fondo]');
  if (!piezas.length) return;
  const origen = document.createElement('canvas');
  const L = lienzoGL(origen, FRAG, { alfa: true, conservar: true });
  if (!L) return;
  const lista = piezas.map((el) => {
    const cv = document.createElement('canvas'); cv.className = 'fondo'; cv.setAttribute('aria-hidden', 'true');
    el.prepend(cv); el.classList.add('con-fondo');
    return { cv, tipo: TIPOS[el.dataset.fondo] || 0, hecho: '' };
  });
  function dibujar(p) {
    const r = p.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(r.width * d), h = Math.round(r.height * d), clave = `${w}x${h}`;
    if (!w || !h || p.hecho === clave) return;
    p.hecho = clave;
    origen.width = w; origen.height = h; p.cv.width = w; p.cv.height = h;
    L.usar();
    L.poner('uRes', w, h); L.poner('uD', d); L.poner('uTipo', p.tipo);
    L.poner('uPaso', (r.width < 760 ? r.width / 10 : r.width / 24) * d);
    L.dibujar(w, h);
    p.cv.getContext('2d').drawImage(origen, 0, 0);
  }
  /* un cambio de tamaño se atiende cuando termina */
  const cambio = new Map();
  const vigia = new ResizeObserver((entradas) => entradas.forEach((e) => {
    const p = lista.find((x) => x.cv === e.target);
    clearTimeout(cambio.get(p)); cambio.set(p, setTimeout(() => dibujar(p), p.hecho ? 180 : 0));
  }));
  lista.forEach((p) => { dibujar(p); vigia.observe(p.cv); });
}
