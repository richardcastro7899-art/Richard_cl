/* =========================================================
   AMUREK · mezcla · visor de proyectos (ronda 8, WebGL)
   El proyecto nuevo crece dentro del visor como una neurona: desde el punto del borde que mira al proyecto
   elegido avanza un frente irregular, con fibras finas que se adelantan (dendritas) y un filo de luz menta.
   En el borde queda una marca menta a la altura del proyecto: ahí «llega» la conexión, sin hilos.
   El filtro de la marca se aplica aquí mismo (duotono suave) y se quita al pasar el mouse.
   ========================================================= */
import { capa, RUIDO } from './gl.js?v=1';

const FS = RUIDO + `
uniform sampler2D uA, uB;
uniform vec2 uSA, uSB, uPA, uPB;
uniform float uP, uDuo, uMarca;
uniform vec2 uO;
const vec3 M = vec3(.455, .929, .753);
vec2 cubrir(vec2 uv, vec2 s, vec2 pos){
  float rc = uRes.x / uRes.y, rt = s.x / s.y;
  vec2 k = rc > rt ? vec2(1., rt / rc) : vec2(rc / rt, 1.);
  return (uv - .5) * k + .5 + (pos - .5) * (1. - k);
}
vec3 duo(vec3 c){
  float l = dot(c, vec3(.3333));
  vec3 t = l < .5 ? mix(vec3(.04, .05, .05), vec3(.3, .48, .41), l * 2.) : mix(vec3(.3, .48, .41), vec3(.8, .97, .88), l * 2. - 1.);
  return mix(c, t, .38 * uDuo);
}
void main(){
  vec2 uv = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / (uRes * uDpr);
  vec3 a = duo(texture2D(uA, cubrir(uv, uSA, uPA)).rgb);
  vec3 b = duo(texture2D(uB, cubrir(uv, uSB, uPB)).rgb);
  float asp = uRes.x / uRes.y;
  vec2 d = (uv - uO) * vec2(asp, 1.);
  float r = length(d), an = atan(d.y, d.x);
  float e = uP * uP * (3. - 2. * uP);
  float lob = fbm(vec2(an * 2.2 + 3.1, r * 2.6 - uT * .12));
  float fib = ruido(vec2(an * 26., r * 2.2));
  float R = e * 2.2;
  float frente = R * (.78 + lob * .42 + pow(fib, 5.) * .55) - r;
  float m = smoothstep(-.003, .003, frente);
  vec3 c = mix(a, b, m);
  float vivo = sin(e * 3.14159);
  float filo = (1. - smoothstep(0., .014, abs(frente))) * vivo;
  float hebra = pow(ruido(vec2(an * 70., r * .9)), 14.) * smoothstep(-.12, 0., frente) * (1. - m) * vivo;
  c += M * (filo * .55 + hebra * .7);
  float px = uv.x * uRes.x, py = (uv.y - uO.y) * uRes.y;
  float barra = (1. - smoothstep(2., 3., px)) * (1. - smoothstep(20., 23., abs(py)));
  c = mix(c, M, barra * uMarca);
  gl_FragColor = vec4(c, 1.);
}`;

export function visor(marco, medios, { quieto = false } = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'mz-idx__gl'; cv.setAttribute('aria-hidden', 'true');
  marco.append(cv);
  const st = { a: 0, b: 0, p: 1, ox: 0, oy: .5, oyObj: .5, duo: 1, duoObj: 1, marca: 1 };
  let gl;
  const tex = medios.map(() => ({ t: null, w: 1, h: 1, pos: [.5, .5] }));
  const api = capa(cv, FS, {
    quieto, dprMax: 1.5, texturas: true,
    alPintar: (g, t, dt) => {
      const gl = g.gl;
      st.p = quieto ? 1 : Math.min(1, st.p + dt / 1.25);
      st.oy += (st.oyObj - st.oy) * Math.min(1, dt * 7);
      st.duo += (st.duoObj - st.duo) * Math.min(1, dt * 5);
      [st.a, st.b].forEach((i) => { const v = medios[i].video; if (v && !v.paused && v.readyState >= 2) subir(i, v, gl); });
      const A = tex[st.a], B = tex[st.b];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); g.i1('uA', 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t); g.i1('uB', 1);
      g.f2('uSA', A.w, A.h); g.f2('uSB', B.w, B.h); g.f2('uPA', A.pos[0], A.pos[1]); g.f2('uPB', B.pos[0], B.pos[1]);
      g.f1('uP', st.p); g.f2('uO', st.ox, st.oy); g.f1('uDuo', st.duo); g.f1('uMarca', st.marca);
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
    ir(k) {
      if (k === st.b) return;
      st.a = st.p > .55 ? st.b : st.a; st.b = k; st.p = 0;
    },
    origen(oy) { st.oyObj = Math.max(.06, Math.min(.94, oy)); },
    color(on) { st.duoObj = on ? 0 : 1; },
    parar: api.parar,
  };
}
