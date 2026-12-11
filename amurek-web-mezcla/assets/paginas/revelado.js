/* =========================================================
   AMUREK · página Proyectos · «el revelado» (ronda 18, WebGL)
   Las fotos de los proyectos esperan con el filtro de la marca (#ad-duo). Al pasar el mouse (o al llegar con el
   teclado), el color real aparece desde el punto donde entraste, como una foto que se revela: la trama de puntos
   (el doble del paso común, como el cierre del home) crece detrás de un frente que sale de ahí, los puntos recién
   nacidos llevan el menta de la chispa y, cuando se tocan, la foto queda limpia, sin trama. Al salir, se recoge
   hacia el punto por donde saliste.
   La trama solo vive mientras dura el cambio: la foto en reposo no la lleva (regla de la ronda 15).
   Un solo lienzo y un solo contexto para toda la página: se muda a la tarjeta que se mira.
   En el teléfono y con movimiento reducido no se usa: ahí basta el filtro de siempre.
   ========================================================= */
import { capa, TRAMA, paso } from '../mezcla/gl.js?v=3';
import { quieto, tacto } from '../mezcla/base.js';

const FS = TRAMA + `
uniform sampler2D uImg;
uniform vec2 uTam, uO;
uniform float uK, uG;
const vec3 MENTA = vec3(.455, .929, .753);
vec2 cubrir(vec2 uv){
  float rc = uRes.x / uRes.y, rt = uTam.x / uTam.y;
  vec2 k = rc > rt ? vec2(1., rt / rc) : vec2(rc / rt, 1.);
  return (uv - .5) * k + .5;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float lejos = max(max(length(uO), length(uO - vec2(uRes.x, 0.))), max(length(uO - vec2(0., uRes.y)), length(uO - uRes)));
  float banda = uG * 8.;
  float frente = uK * (lejos + banda);
  vec2 c = centro(p, uG);
  /* v: 0 donde el frente no llegó, 1 donde ya pasó del todo */
  float v = clamp((frente - length(c - uO)) / banda, 0., 1.);
  if (v <= 0.) { gl_FragColor = vec4(0.); return; }
  vec3 col = texture2D(uImg, cubrir(p / uRes)).rgb;
  float a = 1.;
  if (v < 1.) a = punto(p, c, max(1.2, uG * .62 * sqrt(v)));
  /* el filo del frente: los puntos que acaban de nacer son menta */
  col = mix(col, MENTA, (1. - smoothstep(0., .5, v)) * .9);
  gl_FragColor = vec4(col * a, a);
}`;

export function revelado(tarjetas) {
  if (quieto || tacto || !tarjetas.length) return null;
  const cv = document.createElement('canvas');
  cv.className = 'pg-rev'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
  const st = { k: 0, obj: 0, o: [0, 0], cur: null };
  const tex = new Map();
  let api;
  try {
    api = capa(cv, FS, {
      dprMax: 2, texturas: true,
      alPintar(a, t, dt) {
        /* entra en 0,9 s y se recoge en 0,5 s, con una curva que frena suave */
        const v = st.obj > st.k ? dt / .9 : -dt / .5;
        st.k = Math.max(0, Math.min(1, st.k + v));
        const e = st.obj > 0 ? 1 - Math.pow(1 - st.k, 2.2) : st.k * st.k;
        a.f1('uK', e); a.f1('uG', paso() * 2); a.f2('uO', st.o[0], st.o[1]);
        const T = st.cur && tex.get(st.cur);
        if (T) { a.gl.activeTexture(a.gl.TEXTURE0); a.gl.bindTexture(a.gl.TEXTURE_2D, T.t); a.i1('uImg', 0); a.f2('uTam', T.w, T.h); }
        if (st.k <= 0 && st.obj === 0) cv.hidden = true;
      },
    });
  } catch (e) { console.error(e); return null; }
  const gl = api.gl;

  const subir = (img) => {
    if (tex.has(img)) return tex.get(img);
    if (!img.complete || !img.naturalWidth) return null;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const T = { t, w: img.naturalWidth, h: img.naturalHeight }; tex.set(img, T); return T;
  };

  const entrar = (m, img, x, y) => {
    if (!subir(img)) return;
    if (st.cur !== img) { st.k = 0; m.append(cv); st.cur = img; }
    st.o = [x, y]; st.obj = 1; cv.hidden = false;
  };
  const salir = (x, y) => { if (x != null) st.o = [x, y]; st.obj = 0; };

  tarjetas.forEach(({ boton, medio, img }) => {
    const local = (e) => { const r = medio.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    boton.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') entrar(medio, img, ...local(e)); });
    boton.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && st.cur === img) salir(...local(e)); });
    boton.addEventListener('focus', () => { if (boton.matches(':focus-visible')) entrar(medio, img, medio.clientWidth / 2, medio.clientHeight / 2); });
    boton.addEventListener('blur', () => { if (st.cur === img) salir(medio.clientWidth / 2, medio.clientHeight / 2); });
  });
  /* al filtrar, una tarjeta puede desaparecer bajo el mouse */
  return { soltar: () => { st.obj = 0; st.k = 0; cv.hidden = true; } };
}
