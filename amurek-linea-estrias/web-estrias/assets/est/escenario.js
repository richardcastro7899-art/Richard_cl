/* =========================================================
   AMUREK · el escenario de la carga, la entrada y la portada
   Detrás del vidrio hay dos mundos: un retrato con el filtro de la marca y la
   luz que fluye de la portada publicada, sobre su suelo en retícula. Delante,
   hasta tres láminas de vidrio acanalado y una ventana clara donde se mira.
   ========================================================= */
import { lienzoGL, COMUN, LAMINA, imagen } from './motor.js';

/* la luz fluida de la portada publicada en amurek.com */
const FLUJO = COMUN + `
uniform vec2 uRes, uMouse; uniform float uT, uAngosto;
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
const mat2 R = mat2(.8, -.6, .6, .8);
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = R * p * 2.02 + vec2(3.1, 1.7); a *= .5; } return s; }
float cresta(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { float v = 1. - abs(2. * vn(p) - 1.); s += a * v * v; p = R * p * 2.03 + vec2(3.1, 1.7); a *= .5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.) + (uMouse - .5) * vec2(.07, -.05);
  float c = cos(-.32), s = sin(-.32);
  p = mat2(c, -s, s, c) * p; p *= vec2(.5, 1.45) * 1.2;
  float t = uT * .045;
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2.4 * q + vec2(1.7, 9.2) + t * 1.3), fbm(p + 2.4 * q + vec2(8.3, 2.8) - t));
  float humo = cresta(p + 2.6 * r), cuerpo = r.x * .6 + q.y * .4;
  float k = max(pow(clamp(humo, 0., 1.), 3.) * 4.4 - .14, 0.);
  k *= smoothstep(.3, .62, cuerpo);
  vec2 u2 = uv - .5;
  k *= exp(-cuad((u2.y - (.1 * sin(u2.x * 2.2 + uT * .05) - .16 * u2.x)) * 1.25));
  float luz = mix(.36 * .9, .96, smoothstep(.2, .95, k)) * k;
  luz = 1. - exp(-luz * 1.5);
  luz *= mix(mix(.55, 1., smoothstep(0., .65, uv.x)), .82, uAngosto);
  o = vec4(vec3(luz), 1.);
}`;

const ESCENA = COMUN + `
uniform vec2 uRes, uFotoTam, uFoco, uFuera, uVentana, uCab;
uniform sampler2D uFoto, uLuz;
uniform float uD, uZoom, uPie, uMalla, uHor, uT, uVentK, uExpo, uSombra;
uniform vec4 uP[3], uQ[3];
vec2 gMundo;
/* el suelo en retícula de la portada: líneas en perspectiva con una comba suave */
float malla(vec2 q){
  if (uMalla < .001) return 0.;
  float x = (q.x - uRes.x * .5) / uRes.y;
  float comba = .045 * exp(-x * x * 1.9) + .012 * sin(x * 3.4 + uT * .32);
  float y = q.y / uRes.y - uHor - comba;
  if (y < .004) return 0.;
  float z = .36 / y, gx = x * z * 7., gz = z * 7. + uT * .2;
  float px = 7. * z / uRes.y * 1.1, pz = 7. * .36 / (y * y) / uRes.y;
  float lx = 1. - smoothstep(px * .35, px * 1.35, abs(fract(gx + .5) - .5));
  float lz = 1. - smoothstep(pz * .35, pz * 1.35, abs(fract(gz + .5) - .5));
  float ve = smoothstep(0., .2, y) * (1. - smoothstep(.12, .34, max(px, pz)));
  return uMalla * .3 * min(1., lx + lz) * ve;
}
vec3 escena(vec2 q, float borron){
  vec3 c = vec3(0.);
  if (gMundo.x < .999) {
    c = tono(cubrir(uFoto, q, uRes, uFotoTam, uFoco, uZoom, borron)) * uExpo;
    c *= 1. - .42 * smoothstep(.3, 1.05, length((q / uRes - vec2(.5, .42)) * vec2(1.15, .9)));
  }
  if (gMundo.x > .001) {
    float g = texture(uLuz, vec2(q.x / uRes.x, 1. - q.y / uRes.y)).r;
    vec3 l = TINTA + g * vec3(.85, .97, .915);
    l += PROF * .42 * exp(-3.1 * length((q - uRes * vec2(.8, .74)) / uRes.y));
    l += vec3(.78, .96, .88) * malla(q);
    c = mix(c, l, gMundo.x);
  }
  return mix(c, TINTA, gMundo.y);
}
` + LAMINA + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  int n = -1;
  for (int j = 0; j < 3; j++) if (p.x >= uP[j].x && p.x < uP[j].y) n = j;
  vec3 col;
  if (n < 0) { gMundo = uFuera; col = escena(p, 0.); }
  else {
    vec4 P = uP[n], Q = uQ[n];
    vec2 eje = vec2(cos(P.w), sin(P.w));
    float s = dot(p - uRes * .5, eje) + Q.w, w = P.z;
    float centro = (floor(s / w) + .5) * w - Q.w;
    /* la ventana clara: las estrías que miras se alisan una a una */
    float vent = uVentK * (1. - smoothstep(uVentana.y * .3, uVentana.y, abs(centro - (uVentana.x - uRes.x * .5) * eje.x)));
    gMundo = Q.yz;
    col = estriado(p, eje, s, w, Q.x * (1. - vent * .97), 1., 1.);
  }
  /* los cantos de cada lámina: filo de luz hacia dentro y sombra hacia fuera */
  for (int j = 0; j < 3; j++) {
    vec4 P = uP[j];
    if (P.y - P.x < 2.) continue;
    float a = p.x - P.x, z = P.y - p.x, v = uQ[j].x;
    col += REFLEJO * v * (.5 * exp(-cuad((a - 1.4 * uD) / (1.1 * uD))) + .26 * exp(-cuad((z - 1.2 * uD) / uD)) + .06 * exp(-cuad((a - 13. * uD) / (8. * uD))) * step(0., a) * step(0., z));
    col *= 1. - v * (.38 * step(a, 0.) * exp(min(a, 0.) / (18. * uD)) + .2 * step(z, 0.) * exp(min(z, 0.) / (11. * uD)));
  }
  vec2 u = p / uRes;
  col = mix(col, vec3(.027, .043, .035), uPie * smoothstep(.36, 1.02, u.y));
  col *= 1. - uPie * .5 * (1. - smoothstep(0., .22, u.y));
  /* donde van las frases de la entrada, la imagen se apaga */
  if (uSombra > .001) col = mix(col, vec3(.027, .043, .035), uSombra * (uRes.x > uRes.y ? 1. - smoothstep(.04, .56, u.x) : smoothstep(.4, .86, u.y)));
  /* portada: la cabecera con el logo queda en tinta y el texto, protegido */
  if (uCab.y > .001) {
    col = mix(col, TINTA, uCab.y * (1. - smoothstep(uCab.x - 30. * uD, uCab.x + 170. * uD, p.y)));
    float lado = uRes.x > uRes.y ? 1. - smoothstep(.08, .66, u.x) : .5 * smoothstep(.2, .42, u.y) * (1. - smoothstep(.78, .98, u.y));
    col = mix(col, TINTA, uCab.y * .5 * lado);
  }
  o = vec4(col + grano(), 1.);
}`;

export function escenario(lienzo) {
  const L = lienzoGL(lienzo, ESCENA, { tope: 1.5 });
  if (!L) return null;
  const luz = L.programa(FLUJO); if (!luz) return null;
  const g = L.g;
  const vacia = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return L.textura(0, c); })();
  let foto = null;
  /* la luz se calcula en pequeño y el vidrio la amplía */
  const tex = g.createTexture(), marco = g.createFramebuffer();
  let lw = 0, lh = 0;
  const preparar = (w, h) => {
    if (w === lw && h === lh) return false;
    lw = w; lh = h;
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tex);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.bindFramebuffer(g.FRAMEBUFFER, marco); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    return true;
  };
  const datosP = new Float32Array(12), datosQ = new Float32Array(12);
  let cuadro = 0;

  return {
    cargarFoto: (src, foco = [.5, .3]) => imagen(src).then((i) => { foto = L.textura(2, i, { foco }); }),
    get tieneFoto() { return !!foto; },
    medir: () => L.medir(),
    /* e: { laminas: [[x0, x1, ancho, giro, fuerza, flujo, negro, fase]], fuera: [flujo, negro], ventana: [x, medio, k], pie, cab: [y, k], malla, mouse: [x, y], zoom }
       las x van en fracciones del ancho; ancho y fase, en píxeles CSS */
    pintar(e, t, dt = .016) {
      L.ritmo(dt);
      const m = L.medir(), d = m.d;
      const hayLuz = e.fuera[0] > .001 || e.laminas.some((l) => l[5] > .001);
      /* la luz se mueve despacio: basta con rehacerla un cuadro sí y otro no */
      if (hayLuz && (preparar(Math.max(2, Math.round(m.cw * .46)), Math.max(2, Math.round(m.ch * .46))) || ++cuadro % 2 || e.fija)) {
        g.bindFramebuffer(g.FRAMEBUFFER, marco); L.usar(luz);
        L.poner('uRes', lw, lh); L.poner('uMouse', ...(e.mouse || [.6, .5])); L.poner('uT', 8 + t); L.poner('uAngosto', m.cw < m.ch * .9 ? 1 : 0);
        L.dibujar(lw, lh);
        g.bindFramebuffer(g.FRAMEBUFFER, null);
      }
      L.usar();
      datosP.fill(0); datosQ.fill(0);
      e.laminas.slice(0, 3).forEach(([x0, x1, ancho, giro, fuerza, flujo, negro, fase], i) => {
        datosP.set([x0 * m.w, x1 * m.w, Math.max(8, ancho * d), giro], i * 4);
        datosQ.set([fuerza, flujo, negro, (fase || 0) * d], i * 4);
      });
      L.ligar('uFoto', 2, (foto || vacia).t); L.ligar('uLuz', 1, hayLuz ? tex : vacia.t);
      const f = foto || vacia;
      L.poner('uRes', m.w, m.h); L.poner('uD', d); L.poner('uFotoTam', f.w, f.h); L.poner('uFoco', ...f.foco); L.poner('uZoom', e.zoom || 1);
      L.lista('uP', datosP); L.lista('uQ', datosQ);
      L.poner('uFuera', ...e.fuera); L.poner('uVentana', e.ventana[0] * d, Math.max(1, e.ventana[1] * d)); L.poner('uVentK', e.ventana[2]);
      L.poner('uPie', e.pie || 0); L.poner('uCab', (e.cab?.[0] || 0) * d, e.cab?.[1] || 0);
      L.poner('uExpo', e.expo ?? 1); L.poner('uSombra', e.sombra || 0);
      L.poner('uMalla', e.malla || 0); L.poner('uHor', .6); L.poner('uT', t);
      L.dibujar();
    },
    soltar: () => L.soltar()
  };
}
