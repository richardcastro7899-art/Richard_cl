/* =========================================================
   AMUREK · «el revelado» (ronda 18 en Proyectos; ronda 19 en toda la web, WebGL)
   Pedido del usuario (ronda 19): la animación de Proyectos «me gustó realmente», que se use en todas las imágenes
   de la web que llevan el filtro de la marca.
   Las fotos y los videos esperan con el filtro (#ad-duo). Al pasar el mouse (o al llegar con el teclado), el color
   real aparece desde el punto por donde entraste, como una foto que se revela: la trama de puntos (el doble del
   paso común, como el cierre del home) crece detrás de un frente que sale de ahí, los puntos recién nacidos llevan
   el menta de la chispa y, cuando se tocan, la foto queda limpia, sin trama. Al salir, se recoge hacia el punto por
   donde saliste. En los videos el color se revela sobre el video en marcha.
   La trama solo vive mientras dura el cambio: la foto en reposo no la lleva (regla de la ronda 15).
   Un solo lienzo y un solo contexto para toda la página: se muda a la foto que se mira y copia su caja, su
   escala y su encuadre (object-position).
   En el teléfono y con movimiento reducido no se usa: ahí queda el filtro de siempre (y el color al pasar el
   mouse, con movimiento reducido, por CSS).
   ========================================================= */
import { capa, TRAMA, paso } from './gl.js?v=3';
import { quieto, tacto } from './base.js';

const FS = TRAMA + `
uniform sampler2D uImg;
uniform vec2 uTam, uO, uPos;
uniform float uK, uG;
const vec3 MENTA = vec3(.455, .929, .753);
vec2 cubrir(vec2 uv){
  float rc = uRes.x / uRes.y, rt = uTam.x / uTam.y;
  vec2 k = rc > rt ? vec2(1., rt / rc) : vec2(rc / rt, 1.);
  return (uv - .5) * k + .5 + (uPos - .5) * (1. - k);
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

/* object-position en proporciones (solo porcentajes y palabras; lo demás, al centro) */
const encuadre = (m) => {
  const pal = { left: 0, top: 0, center: .5, right: 1, bottom: 1 };
  return getComputedStyle(m).objectPosition.split(' ').slice(0, 2).map((v) => (v in pal ? pal[v] : v.endsWith('%') ? parseFloat(v) / 100 : .5));
};

export function revelado() {
  if (quieto || tacto) return null;
  const cv = document.createElement('canvas');
  cv.className = 'mz-rev'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
  cv.style.cssText = 'position:absolute;pointer-events:none;margin:0;max-width:none;';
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
        const m = st.cur, T = m && fuente(m);
        if (m) calzar(m);
        if (T) {
          a.gl.activeTexture(a.gl.TEXTURE0); a.gl.bindTexture(a.gl.TEXTURE_2D, T.t); a.i1('uImg', 0);
          a.f2('uTam', T.w, T.h); a.f2('uPos', T.pos[0], T.pos[1]);
        }
        if (st.k <= 0 && st.obj === 0) { cv.hidden = true; st.cur = null; }
      },
    });
  } catch (e) { console.error(e); return null; }
  const gl = api.gl;
  document.documentElement.classList.add('con-rev');

  const subir = (T, src, w, h) => {
    gl.bindTexture(gl.TEXTURE_2D, T.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    T.w = w; T.h = h; T.listo = true;
  };
  /* la textura de una foto (una vez) o de un video (cada cuadro mientras corre; antes, su póster) */
  function fuente(m) {
    let T = tex.get(m);
    if (!T) { T = { t: gl.createTexture(), w: 1, h: 1, pos: encuadre(m), listo: false, poster: null }; tex.set(m, T); }
    if (m.tagName === 'VIDEO') {
      if (m.readyState >= 2 && (!m.paused || !T.vid)) { subir(T, m, m.videoWidth, m.videoHeight); T.vid = true; }
      else if (!T.listo && m.poster && !T.poster) {
        T.poster = new Image(); T.poster.src = m.poster;
        T.poster.decode().then(() => { if (!T.vid) subir(T, T.poster, T.poster.naturalWidth, T.poster.naturalHeight); }).catch(() => {});
      }
    } else if (!T.listo && m.complete && m.naturalWidth) subir(T, m, m.naturalWidth, m.naturalHeight);
    return T.listo ? T : null;
  }
  /* el lienzo copia la caja de la foto (sin transformar) y su escala o transformación */
  function calzar(m) {
    const s = getComputedStyle(m);
    Object.assign(cv.style, {
      left: m.offsetLeft + 'px', top: m.offsetTop + 'px', width: m.offsetWidth + 'px', height: m.offsetHeight + 'px',
      scale: s.scale, translate: s.translate, transform: s.transform, transformOrigin: s.transformOrigin, borderRadius: s.borderRadius,
    });
  }
  const mudar = (m) => {
    const p = m.parentElement;
    if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    m.after(cv); calzar(m);
  };

  function entrar(m, x, y) {
    if (!m) return;
    if (st.cur !== m) {
      st.k = 0; st.cur = m; mudar(m);
      const T = tex.get(m); if (T) T.pos = encuadre(m);
    }
    st.o = [x, y]; st.obj = 1; cv.hidden = false;
    if (m.tagName === 'IMG' && !(m.complete && m.naturalWidth)) m.addEventListener('load', () => api.pintar(), { once: true });
  }
  function salir(m, x, y) { if (m && m !== st.cur) return; if (x != null) st.o = [x, y]; st.obj = 0; }
  /* coordenadas del puntero en la caja de la foto, sin la escala */
  const local = (m, e) => { const r = m.getBoundingClientRect(); return [(e.clientX - r.left) * (m.offsetWidth / (r.width || 1)), (e.clientY - r.top) * (m.offsetHeight / (r.height || 1))]; };
  const centroDe = (m) => [m.offsetWidth / 2, m.offsetHeight / 2];

  /* gatillo: el elemento que se mira (la tarjeta, la fila); medio: la foto o el video */
  function sobre(gatillo, medio) {
    const m = () => (typeof medio === 'function' ? medio() : medio);
    gatillo.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && m()) entrar(m(), ...local(m(), e)); });
    gatillo.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && m()) salir(m(), ...local(m(), e)); });
    gatillo.addEventListener('focusin', () => { if (gatillo.matches(':focus-within') && document.querySelector(':focus-visible') && m()) entrar(m(), ...centroDe(m())); });
    gatillo.addEventListener('focusout', (e) => { if (!gatillo.contains(e.relatedTarget) && m()) salir(m(), ...centroDe(m())); });
  }
  return { sobre, entrar, salir, local, centroDe, soltar: () => { st.obj = 0; st.k = 0; st.cur = null; cv.hidden = true; } };
}
