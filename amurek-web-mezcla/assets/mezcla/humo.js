/* =========================================================
   AMUREK · portada · «humo de puntos» (ronda 15, WebGL)
   El mismo humo de la portada original (la seda que fluye despacio, aprobada por el usuario), dibujado con la trama
   común de puntos: donde el humo es denso los puntos crecen y se aclaran, donde es fino quedan pequeños y grises.
   Así la portada es de la misma textura que la entrada: al entrar, los puntos de la constelación se sueltan y el humo
   nace desde la chispa (un pulso menta abre el dibujo). Sin entrada, nace desde el punto del título.
   Bajo el cursor, los puntos se apartan apenas de su lugar en la rejilla y vuelven.
   Dos pasadas: el humo se calcula en una textura pequeña y la trama la lee en el centro de cada punto.
   ========================================================= */
import { programa, textura, VS_PLANO, TRAMA, PULSO, firma, paso } from './gl.js?v=3';

/* el humo del original (main.js), en el rango 0 a 1 */
const FS_CAMPO = `
precision highp float;
uniform vec2 uRes; uniform float uT; uniform vec2 uMouse; uniform float uNarrow;
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
const mat2 R = mat2(.8, -.6, .6, .8);
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = R * p * 2.02 + vec2(3.1, 1.7); a *= .5; } return s; }
float ridge(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { float v = 1. - abs(2. * vn(p) - 1.); s += a * v * v; p = R * p * 2.03 + vec2(3.1, 1.7); a *= .5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.) + (uMouse - .5) * vec2(.07, -.05);
  float c = cos(-.32), s = sin(-.32);
  p = mat2(c, -s, s, c) * p; p *= vec2(.5, 1.45) * 1.2;
  float t = uT * .045;
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2.4 * q + vec2(1.7, 9.2) + t * 1.3), fbm(p + 2.4 * q + vec2(8.3, 2.8) - t));
  float sm = ridge(p + 2.6 * r), body = r.x * .6 + q.y * .4;
  float k = max(pow(clamp(sm, 0., 1.), 3.) * 4.4 - .14, 0.);
  k *= smoothstep(.3, .62, body);
  vec2 u2 = uv - .5;
  k *= exp(-pow((u2.y - (.1 * sin(u2.x * 2.2 + uT * .05) - .16 * u2.x)) * 1.25, 2.));
  float v = 1. - exp(-k * 1.25);
  v *= mix(mix(.5, 1., smoothstep(0., .65, uv.x)), .8, uNarrow);
  gl_FragColor = vec4(v, v, v, 1.);
}`;

const FS_TRAMA = `
precision highp float;
uniform vec2 uRes; uniform float uDpr, uT, uG;
uniform vec3 uCur;
uniform vec4 uClaro;
uniform sampler2D uTex;
const vec3 M = vec3(.455, .929, .753);
const vec3 G = vec3(.96, .96, .95);
const vec3 Gr = vec3(.44, .45, .45);
` + TRAMA + PULSO + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p, uG);
  float v = texture2D(uTex, vec2(c.x / uRes.x, 1. - c.y / uRes.y)).r;
  float pu = pulso(c);
  v = v * nacido(c) + pu * .28 * smoothstep(.02, .2, v + .1);
  /* ronda 17: un claro detrás del texto de la portada (el humo baja a un rastro suave, sin corte) */
  if (uClaro.z > uClaro.x) {
    vec2 d = abs(c - (uClaro.xy + uClaro.zw) * .5) - (uClaro.zw - uClaro.xy) * .5;
    float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
    v *= mix(.2, 1., smoothstep(-12., 56., sd));
  }
  /* bajo el cursor los puntos se sueltan: se apartan un poco de su lugar en la rejilla */
  vec2 dm = c - uCur.xy; float dd = length(dm);
  vec2 cc = c + dm / max(dd, 1.) * uCur.z * uG * .42 * exp(-dd * dd / 14000.);
  float r = uG * .6 * sqrt(clamp(v, 0., 1.));
  float a = punto(p, cc, r) * smoothstep(.006, .04, v);
  vec3 col = mix(mix(Gr, G, smoothstep(.15, .8, v)), M, clamp(pu * 1.4, 0., .9));
  gl_FragColor = vec4(col * a, a);
}`;

export function humo(cv, { quieto = false, origen = null } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error('sin WebGL');
  const A = programa(gl, VS_PLANO, FS_CAMPO), B = programa(gl, VS_PLANO, FS_TRAMA), tx = textura(gl);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const pu = firma({ quieto, cada: 0 });
  const claro = [0, 0, 0, 0];
  const st = { W: 0, H: 0, dpr: 1, g: 6, t: 8, ver: false, mx: .6, my: .5, tmx: .6, tmy: .5, cx: -9999, cy: -9999, cz: 0, tz: 0 };

  const medir = () => {
    st.dpr = Math.min(devicePixelRatio || 1, 1.5); st.W = cv.clientWidth; st.H = cv.clientHeight; st.g = paso(st.W);
    cv.width = Math.max(1, Math.round(st.W * st.dpr)); cv.height = Math.max(1, Math.round(st.H * st.dpr));
    tx.medir(st.W / (st.g * .5), st.H / (st.g * .5));
    pintar(0);
  };
  function pintar(dt) {
    if (!st.W || !st.H) return;
    pu.paso(dt);
    /* el humo en la textura pequeña */
    gl.bindFramebuffer(gl.FRAMEBUFFER, tx.fb); gl.viewport(0, 0, tx.w, tx.h); gl.disable(gl.BLEND);
    gl.useProgram(A.pr);
    gl.uniform2f(A.U('uRes'), tx.w, tx.h); gl.uniform1f(A.U('uT'), st.t); gl.uniform2f(A.U('uMouse'), st.mx, 1 - st.my);
    gl.uniform1f(A.U('uNarrow'), st.W < st.H * .9 ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* la trama en la pantalla */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(B.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.tex); gl.uniform1i(B.U('uTex'), 0);
    gl.uniform2f(B.U('uRes'), st.W, st.H); gl.uniform1f(B.U('uDpr'), st.dpr); gl.uniform1f(B.U('uT'), st.t); gl.uniform1f(B.U('uG'), st.g);
    gl.uniform3f(B.U('uCur'), st.cx, st.cy, st.cz);
    gl.uniform4f(B.U('uClaro'), claro[0], claro[1], claro[2], claro[3]);
    pu.unif(gl, B.U);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const ro = new ResizeObserver(medir); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { st.ver = e.isIntersecting; }, { rootMargin: '80px 0px' }); io.observe(cv);
  if (!quieto) addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = cv.getBoundingClientRect(); st.tmx = (e.clientX - r.left) / r.width; st.tmy = (e.clientY - r.top) / r.height;
    st.cx = e.clientX - r.left; st.cy = e.clientY - r.top; st.tz = st.tmy >= 0 && st.tmy <= 1 ? 1 : 0;
  }, { passive: true });
  medir();

  let vivo = true, antes = performance.now();
  const cuadro = (ahora) => {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
    if (!st.ver || document.hidden || (document.documentElement.classList.contains('adp-on') && !pu.nacio())) return;
    st.t += dt;
    const k = Math.min(1, dt * 3); st.mx += (st.tmx - st.mx) * k; st.my += (st.tmy - st.my) * k; st.cz += (st.tz - st.cz) * Math.min(1, dt * 2);
    pintar(dt);
  };
  if (!quieto) requestAnimationFrame(cuadro);
  return {
    /* nace desde (x, y) en px del lienzo; sin coordenadas, desde el origen que se dio al crearlo */
    nacer(x, y) {
      if (x === undefined) { const o = origen ? origen() : null; x = o ? o.x : st.W * .5; y = o ? o.y : st.H * .4; }
      pu.nacer(x, y); if (quieto) pintar(0);
    },
    /* el claro detrás del texto, en px del lienzo */
    claro(x0, y0, x1, y1) { claro.splice(0, 4, x0, y0, x1, y1); pintar(0); },
    parar() { vivo = false; ro.disconnect(); io.disconnect(); },
  };
}
