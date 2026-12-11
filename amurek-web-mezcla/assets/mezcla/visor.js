/* =========================================================
   AMUREK · mezcla · visor de proyectos (ronda 9, WebGL) · «cortina de luz»
   La imagen nueva entra como una cortina: de abajo hacia arriba al bajar, de arriba hacia abajo al subir.
   El borde es orgánico pero muy suave (ruido lento de baja frecuencia), con un filo menta casi invisible.
   A la vez la imagen nueva se asienta de 106 % a 100 % y la anterior se oscurece y avanza un poco (103 %).
   1,3 s con una curva que arranca y frena suave. Nada de picos, cortes ni separación de colores.
   El filtro de la marca se aplica aquí mismo (el mismo duotono que #ad-duo). Ronda 19: al pasar el mouse el color
   real se revela en trama desde donde entró, como en el resto de la web (revelado.js), y se recoge al salir.
   ========================================================= */
import { capa, RUIDO, TRAMA, paso } from './gl.js?v=3';

const FS = RUIDO + TRAMA + `
uniform sampler2D uA, uB;
uniform vec2 uSA, uSB, uPA, uPB;
uniform float uP, uDuo, uDir, uRK, uG;
uniform vec2 uRO;
const vec3 M = vec3(.455, .929, .753);
vec2 cubrir(vec2 uv, vec2 s, vec2 pos){
  float rc = uRes.x / uRes.y, rt = s.x / s.y;
  vec2 k = rc > rt ? vec2(1., rt / rc) : vec2(rc / rt, 1.);
  return (uv - .5) * k + .5 + (pos - .5) * (1. - k);
}
/* el mismo filtro que #ad-duo. Ronda 19 (pedido del usuario, con una captura de nk.studio): como el de nk, un mapa
   de degradado verde sobre la foto casi sin color: negro verdoso → esmeralda → menta pálida en las luces. La foto
   aporta solo el 8 %, en gris; el color real aparece al revelarla */
vec3 duo(vec3 c){
  float l = dot(c, vec3(.3333)) * 4.;
  vec3 t0 = vec3(.008, .045, .03), t1 = vec3(.012, .21, .155), t2 = vec3(.09, .45, .35), t3 = vec3(.40, .72, .62), t4 = vec3(.82, .95, .89);
  vec3 t = l < 1. ? mix(t0, t1, l) : l < 2. ? mix(t1, t2, l - 1.) : l < 3. ? mix(t2, t3, l - 2.) : mix(t3, t4, clamp(l - 3., 0., 1.));
  vec3 g = vec3(dot(c, vec3(.2126, .7152, .0722)));
  return t * .92 + g * .08;
}
void main(){
  vec2 uv = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / (uRes * uDpr);
  float e = uP < .5 ? 8. * uP * uP * uP * uP : 1. - 8. * pow(1. - uP, 4.);
  float sa = 1. + .03 * e, sb = 1.06 - .06 * e;
  vec3 ca = texture2D(uA, cubrir((uv - .5) / sa + .5, uSA, uPA)).rgb, cb = texture2D(uB, cubrir((uv - .5) / sb + .5, uSB, uPB)).rgb;
  /* el revelado: 0 = filtro de la marca, 1 = color real; en el frente, puntos de la trama con el filo menta */
  vec2 p = uv * uRes;
  float lejos = max(max(length(uRO), length(uRO - vec2(uRes.x, 0.))), max(length(uRO - vec2(0., uRes.y)), length(uRO - uRes)));
  float banda = uG * 8.;
  vec2 cc = centro(p, uG);
  float rv = clamp((uRK * (lejos + banda) - length(cc - uRO)) / banda, 0., 1.);
  float rm = rv <= 0. ? 0. : rv >= 1. ? 1. : punto(p, cc, max(1.2, uG * .62 * sqrt(rv)));
  float filoR = rv > 0. ? (1. - smoothstep(0., .5, rv)) * .9 * rm : 0.;
  vec3 a = mix(duo(ca), ca, rm * (1. - uDuo)) * (1. - .28 * e);
  vec3 b = mix(duo(cb), cb, rm * (1. - uDuo));
  a = mix(a, M, filoR); b = mix(b, M, filoR);
  float y = uDir > 0. ? 1. - uv.y : uv.y;
  float borde = (fbm(vec2(uv.x * 1.8 + uDir * 2., uT * .12)) - .5) * .09 + sin(uv.x * 2.6 + uT * .35) * .012;
  float frente = e * 1.14 - .07 - y + borde;
  float m = smoothstep(-.012, .024, frente);
  vec3 c = mix(a, b, m);
  float filo = exp(-pow(frente / .01, 2.)) * (1. - e);
  c += M * filo * .22;
  gl_FragColor = vec4(c, 1.);
}`;

export function visor(marco, medios, { quieto = false } = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'mz-idx__gl'; cv.setAttribute('aria-hidden', 'true');
  marco.append(cv);
  const st = { a: 0, b: 0, p: 1, dir: 1, rk: 0, robj: 0, ro: [0, 0] };
  let gl;
  const tex = medios.map(() => ({ t: null, w: 1, h: 1, pos: [.5, .5] }));
  const api = capa(cv, FS, {
    quieto, dprMax: 1.5, texturas: true,
    alPintar: (g, t, dt) => {
      const gl = g.gl;
      st.p = quieto ? 1 : Math.min(1, st.p + dt / 1.3);
      /* el revelado entra en 0,9 s y se recoge en 0,5 s; quieto, de una vez */
      st.rk = quieto ? st.robj : Math.max(0, Math.min(1, st.rk + (st.robj > st.rk ? dt / .9 : -dt / .5)));
      [st.a, st.b].forEach((i) => { const v = medios[i].video; if (v && !v.paused && v.readyState >= 2) subir(i, v, gl); });
      const A = tex[st.a], B = tex[st.b];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); g.i1('uA', 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t); g.i1('uB', 1);
      g.f2('uSA', A.w, A.h); g.f2('uSB', B.w, B.h); g.f2('uPA', A.pos[0], A.pos[1]); g.f2('uPB', B.pos[0], B.pos[1]);
      const re = st.robj > 0 ? 1 - Math.pow(1 - st.rk, 2.2) : st.rk * st.rk;
      g.f1('uP', st.p); g.f1('uDir', st.dir); g.f1('uDuo', 0); g.f1('uRK', re); g.f2('uRO', st.ro[0], st.ro[1]); g.f1('uG', paso() * 2);
    },
  });
  gl = api.gl;
  function subir(i, fuente, g = gl) {
    const gl = g, T = tex[i];
    if (!T.t) T.t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, T.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, fuente);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    T.w = fuente.videoWidth || fuente.naturalWidth || 1; T.h = fuente.videoHeight || fuente.naturalHeight || 1;
  }
  /* mientras carga, un cuadro tinta */
  const vacio = new ImageData(new Uint8ClampedArray([10, 10, 10, 255]), 1, 1);
  medios.forEach((m, i) => {
    subir(i, vacio); tex[i].pos = m.pos || [.5, .5];
    const im = new Image(); im.decoding = 'async'; im.src = m.src;
    im.decode().then(() => { subir(i, im); api.pintar(); }).catch(() => {});
  });
  return {
    ir(k, dir = 1) {
      if (k === st.b) return;
      /* si la cortina anterior iba por la mitad, la nueva parte de lo que más se ve */
      st.a = st.p > .45 ? st.b : st.a; st.b = k; st.p = 0; st.dir = dir;
    },
    color(on, x, y) { st.robj = on ? 1 : 0; if (x != null) st.ro = [x, y]; if (quieto) api.pintar(); },
    parar: api.parar,
  };
}
