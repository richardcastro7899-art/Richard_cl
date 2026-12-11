/* =========================================================
   AMUREK · mezcla · fondos WebGL
   «El mapa de actividad» (ronda 11): curvas de nivel finísimas, como un mapa de la actividad del cerebro.
   Siempre el mismo trazo (una línea de un pixel, papel muy tenue, menta donde hay actividad); cambia lo que hace:
   - video («Ideas en movimiento»): las curvas rodean el video como el agua a una piedra; cuando llega a su
     lugar, una sola onda recorre el mapa.
   - servicios: donde está la atención las curvas se juntan y se encienden en menta.
   Y «la trama» del cierre (ronda 14): la trama de puntos del cierre original de amurek.com, adaptada a la marca.
   Desde la ronda 14 la entrada tiene su propia escena (constelacion.js) y el proceso, la suya (relieve.js).
   Ronda 15, «una sola textura»: las curvas del mapa se dibujan con la trama común de puntos (las mismas curvas, como un
   mapa impreso en trama), salen del mismo terreno que el relieve y el borde del cierre, y nacen desde la chispa con el
   pulso común. La trama del cierre usa el doble del paso común: sus puntos son el último paso de la misma escala.
   ========================================================= */
import { capa, RUIDO, TRAMA, TERRENO, PULSO, firma, paso, programa, textura, VS_PLANO } from './gl.js?v=3';

const M = 'const vec3 M = vec3(.455, .929, .753);\nconst vec3 G = vec3(.96, .96, .95);\n';
/* las curvas en trama: qué tan cerca de una curva de nivel queda el centro de cada punto (px); donde las curvas se
   juntan demasiado se desvanecen */
const CURVAS = `
float curvas(float f, float gr, float N, float g){
  float v = f * N, q = abs(v - floor(v + .5));
  float esp = 1. / (N * max(gr, 1e-6));
  return (1. - smoothstep(.15, g * .62, q * esp)) * smoothstep(7., 16., esp);
}
`;

/* ---------- ronda 18 · el mapa en dos pasadas ----------
   Pedido del usuario: el fondo de «Ideas en movimiento» y el de Servicios se veían «de baja resolución», sin que se
   apreciaran los puntos. Tenía dos causas: el lienzo se pintaba a 1,25 px por px (en una pantalla retina se estiraba
   y los puntos quedaban borrosos) y donde no pasaba ninguna curva quedaba igual un puntito a medio tono en cada lugar
   de la rejilla, un velo gris finísimo sobre toda la sección. Ahora las curvas se calculan en una textura pequeña (un
   texel cada medio paso, como el humo de la portada) y la trama se pinta a la resolución real de la pantalla (hasta
   2x) sin costar más. Cada punto tiene un tamaño mínimo claro: o está, nítido, o no está. */
function mapa(cv, fsCampo, fsTrama, { quieto = false, antes = null, unif = null } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) throw new Error('sin WebGL');
  const A = programa(gl, VS_PLANO, 'precision highp float;\nuniform vec2 uRes, uTam; uniform float uT, uG;\n' + fsCampo);
  const B = programa(gl, VS_PLANO, 'precision highp float;\nuniform vec2 uRes; uniform float uDpr, uT, uG;\nuniform sampler2D uTex;\n' + fsTrama);
  const tx = textura(gl);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const api = { gl, W: 0, H: 0, dpr: 1, g: 6, t: 0, visible: false };
  function pintar(dt) {
    if (!api.W || !api.H) return;
    antes && antes(api, dt);
    /* las curvas, en la textura pequeña */
    gl.bindFramebuffer(gl.FRAMEBUFFER, tx.fb); gl.viewport(0, 0, tx.w, tx.h); gl.disable(gl.BLEND);
    gl.useProgram(A.pr);
    gl.uniform2f(A.U('uRes'), tx.w, tx.h); gl.uniform2f(A.U('uTam'), api.W, api.H);
    gl.uniform1f(A.U('uT'), api.t); gl.uniform1f(A.U('uG'), api.g);
    unif && unif(gl, A.U);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* la trama, a la resolución de la pantalla */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(B.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.tex); gl.uniform1i(B.U('uTex'), 0);
    gl.uniform2f(B.U('uRes'), api.W, api.H); gl.uniform1f(B.U('uDpr'), api.dpr);
    gl.uniform1f(B.U('uT'), api.t); gl.uniform1f(B.U('uG'), api.g);
    unif && unif(gl, B.U);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const medir = () => {
    api.dpr = Math.min(devicePixelRatio || 1, 2); api.W = cv.clientWidth; api.H = cv.clientHeight; api.g = paso(api.W);
    cv.width = Math.max(1, Math.round(api.W * api.dpr)); cv.height = Math.max(1, Math.round(api.H * api.dpr));
    tx.medir(api.W / (api.g * .5), api.H / (api.g * .5));
    pintar(0);
  };
  const ro = new ResizeObserver(medir); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { api.visible = e.isIntersecting; }, { rootMargin: '120px 0px' }); io.observe(cv);
  medir();
  let vivo = true, previo = performance.now();
  if (!quieto) {
    const cuadro = (ahora) => {
      if (!vivo) return; requestAnimationFrame(cuadro);
      const dt = Math.min(.05, (ahora - previo) / 1000); previo = ahora;
      if (!api.visible || document.hidden) return;
      api.t += dt; pintar(dt);
    };
    requestAnimationFrame(cuadro);
  }
  api.pintar = () => pintar(0);
  api.parar = () => { vivo = false; ro.disconnect(); io.disconnect(); };
  return api;
}

/* el punto del mapa: tamaño mínimo claro (1 px de radio, 2 px de ancho), un poco más grande sobre la curva, cerca del
   foco y al pasar el pulso; donde la curva no llega, no hay punto */
const PUNTO_MAPA = `
float puntoMapa(vec2 p, vec2 c, float k, float extra){
  return punto(p, c, max(1.05, uG * (.18 + .06 * k + extra))) * smoothstep(.12, .42, k);
}
`;

/* ---------- servicios ---------- */
const FS_ACTIVIDAD_CAMPO = RUIDO + TERRENO + CURVAS + `
uniform vec4 uF;
uniform vec4 uTx[6];
/* ronda 17: claros detrás de los textos (el título y cada servicio), para que las curvas no pasen por debajo de las letras */
float claro(vec2 c){
  float m = 1e4;
  for (int i = 0; i < 6; i++) {
    vec4 r = uTx[i]; if (r.z <= r.x) continue;
    vec2 d = abs(c - (r.xy + r.zw) * .5) - (r.zw - r.xy) * .5;
    m = min(m, length(max(d, 0.)) + min(max(d.x, d.y), 0.));
  }
  return mix(.16, 1., smoothstep(-6., 34., m));
}
float campo(vec2 q){
  float f = terreno(q) * 1.15;
  vec2 d = (q - uF.xy) / vec2(380., 240.);
  return f + uF.z * .42 * exp(-dot(d, d));
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes, c = vec2(uv.x, 1. - uv.y) * uTam;
  float f = campo(c), fx = campo(c + vec2(1.5, 0.)), fy = campo(c + vec2(0., 1.5));
  float gr = length(vec2(fx - f, fy - f)) / 1.5;
  float bordes = smoothstep(0., 140., c.y) * smoothstep(0., 140., uTam.y - c.y);
  gl_FragColor = vec4(curvas(f, gr, 14., uG) * bordes * claro(c), 0., 0., 1.);
}`;
const FS_ACTIVIDAD = TRAMA + PULSO + PUNTO_MAPA + M + `
uniform vec4 uF;
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p, uG);
  float k = texture2D(uTex, vec2(c.x / uRes.x, 1. - c.y / uRes.y)).r * nacido(c);
  vec2 d = (c - uF.xy) / vec2(420., 260.);
  float cerca = exp(-dot(d, d)) * uF.z, pu = pulso(c);
  float a = puntoMapa(p, c, k, .08 * cerca + .12 * pu) * (.46 + .4 * cerca + .45 * pu);
  vec3 col = mix(G, M, clamp(smoothstep(.05, .6, cerca) + pu * 1.2, 0., 1.));
  gl_FragColor = vec4(col * a, a);
}`;

export function actividad(cv, { quieto = false } = {}) {
  const st = { x: -1, y: 0, z: 0, ox: 0, oy: 0, oz: 0 };
  const tx = new Float32Array(24);
  const pu = firma({ quieto });
  const api = mapa(cv, FS_ACTIVIDAD_CAMPO, FS_ACTIVIDAD, {
    quieto,
    antes: (g, dt) => {
      if (st.x < 0) { st.x = st.ox; st.y = st.oy; }
      const k = quieto ? 1 : Math.min(1, dt * 2.2);
      st.x += (st.ox - st.x) * k; st.y += (st.oy - st.y) * k; st.z += (st.oz - st.z) * Math.min(1, quieto ? 1 : dt * 1.5);
      pu.origen(st.x, st.y); pu.paso(dt);
    },
    unif: (gl, U) => { gl.uniform4f(U('uF'), st.x, st.y, st.z, 0); gl.uniform4fv(U('uTx'), tx); pu.unif(gl, U); },
  });
  return {
    /* rectángulos de texto [x0, y0, x1, y1] en px del lienzo (hasta 6) */
    textos(rs) { tx.fill(0); rs.slice(0, 6).forEach((r, i) => tx.set(r, i * 4)); if (quieto) api.pintar(); },
    foco(x, y, z) { st.ox = x; st.oy = y; st.oz = z; if (quieto) api.pintar(); },
    nacio: pu.nacio,
    nacer(x, y) { pu.nacer(x, y); if (quieto) api.pintar(); },
    emitir(x, y) { pu.emitir(x, y, .8); },
    parar: api.parar,
  };
}

/* ---------- video («Ideas en movimiento») ----------
   El video es una piedra en el agua: el mapa se levanta a su alrededor y las curvas corren paralelas a su borde.
   Nace desde el centro del video la primera vez que se ve; cuando el video llega a su lugar, sale de él un pulso. */
const CAJA = `
uniform vec4 uB;
uniform vec4 uL;
float caja(vec2 p){
  vec2 c = uB.xy + uB.zw * .5, q = abs(p - c) - uB.zw * .5 + uL.x;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uL.x;
}
`;
const FS_VIDEO_CAMPO = RUIDO + TERRENO + CURVAS + CAJA + `
float campo(vec2 q){
  float f = terreno(q) * .9;
  return f + 1.1 / (1. + max(caja(q), 0.) / 170.);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes, c = vec2(uv.x, 1. - uv.y) * uTam;
  float f = campo(c), fx = campo(c + vec2(1.5, 0.)), fy = campo(c + vec2(0., 1.5));
  float gr = length(vec2(fx - f, fy - f)) / 1.5;
  gl_FragColor = vec4(curvas(f, gr, 10., uG), 0., 0., 1.);
}`;
const FS_VIDEO = TRAMA + PULSO + PUNTO_MAPA + CAJA + M + `
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p, uG);
  float k = texture2D(uTex, vec2(c.x / uRes.x, 1. - c.y / uRes.y)).r * nacido(c);
  float d = max(caja(c), 0.), cerca = exp(-d / 240.), pu = pulso(c);
  float a = puntoMapa(p, c, k, .05 * cerca + .14 * pu) * (.46 + .3 * cerca + .45 * pu) * uL.y;
  vec3 c3 = mix(G, M, clamp(cerca * .35 + pu * 1.2, 0., 1.));
  gl_FragColor = vec4(c3 * a, a);
}`;

export function video(cv, { quieto = false } = {}) {
  const st = { x: 0, y: 0, w: 0, h: 0, r: 24, luz: 0 };
  const pu = firma({ quieto });
  const api = mapa(cv, FS_VIDEO_CAMPO, FS_VIDEO, {
    quieto,
    antes: (g, dt) => {
      const cx = st.x + st.w / 2, cy = st.y + st.h / 2;
      if (!pu.nacio() && st.w > 0 && g.visible) pu.nacer(cx, cy);
      pu.origen(cx, cy); pu.paso(dt);
    },
    unif: (gl, U) => { gl.uniform4f(U('uB'), st.x, st.y, st.w, st.h); gl.uniform4f(U('uL'), st.r, st.luz, 0, 0); pu.unif(gl, U); },
  });
  return {
    caja(x, y, w, h, r) { Object.assign(st, { x, y, w, h, r }); },
    luz(v) { st.luz = v; if (quieto) api.pintar(); },
    onda() { pu.emitir(st.x + st.w / 2, st.y + st.h / 2, 1); },
    parar: api.parar,
  };
}

/* ---------- cierre (ronda 14): «la trama» ----------
   Pedido del usuario: el fondo del cierre de la web original de amurek.com, adaptado a la marca. Es una trama de
   medios tonos: sobre la menta, puntos de tinta (el punto de la marca) que crecen hacia abajo hasta juntarse en la
   tinta del footer, así el cierre y el footer son una sola pieza. Detrás del texto, solo una trama finísima.
   Bajo el cursor los puntos crecen como bajo una lupa. Cada punto tiene un solo tamaño (se mide en su centro): por eso
   se ve como una trama impresa y no como un degradado.
   Ronda 15: la misma rejilla que el resto de la web, con el doble de paso (12 px; 10 en el teléfono), así es el último
   paso de la escala de puntos; su borde sube y baja con las colinas del mismo terreno del mapa; y el pulso común sale
   del punto del botón «Cotiza tu proyecto» cuando el cierre aparece y luego cada tanto.
   uY = dónde empieza a crecer y dónde ya es tinta (px del panel); uG = el paso de la trama; uM = cursor y fuerza. */
const FS_CIERRE = RUIDO + TERRENO + PULSO + M + `
uniform vec2 uY;
uniform vec3 uM;
uniform float uG;
const vec3 T = vec3(.039);
float tam(vec2 c){
  float v = (c.y - uY.x) / max(uY.y - uY.x, 1.);
  /* ronda 16: el borde que baja al footer ondula como una ola lenta: una onda larga que avanza despacio y otra más
     corta, a otro paso, para que no se vea mecánica (unos ±25 px; una vuelta cada ~12 s) */
  float x = c.x / max(uRes.x, 1.) * 6.2832;
  float ola = (terreno(c * .8) - .5) * .26 + sin(x * 1.1 - uT * .52) * .058 + sin(x * 2.6 + uT * .37 + 1.3) * .022;
  float pul = pulso(c) * .14 * smoothstep(-.6, .1, v);
  float k = smoothstep(0., 1.04, v + ola + pul);
  float d = length(c - uM.xy);
  return max(k, uM.z * pow(max(0., 1. - d / 190.), 2.) * .55 * smoothstep(uY.x - 140., uY.x + 40., c.y));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float g = uG, h = g * .8660254, rmax = g * .74, j0 = floor(p.y / h), cob = 0., fina = 0.;
  for (int dj = -1; dj <= 1; dj++) {
    float j = j0 + float(dj), off = mod(j, 2.) * g * .5, i0 = floor((p.x - off) / g);
    for (int di = -1; di <= 1; di++) {
      vec2 c = vec2((i0 + float(di)) * g + off, j * h);
      float k = tam(c), d = length(p - c);
      if (k < .035) fina = max(fina, clamp((.8 - d) * uDpr + .5, 0., 1.));
      else cob = max(cob, clamp((rmax * k - d) * uDpr + .5, 0., 1.));
    }
  }
  gl_FragColor = vec4(mix(M, T, max(cob, fina * .16)), 1.);
}`;

export function cierreTrama(cv, host, { quieto = false } = {}) {
  const texto = host.querySelector('.cta3__in'), boton = host.querySelector('.cta3__btn .dot') || host.querySelector('.cta3__btn');
  const m = { x: -9999, y: -9999, z: 0, ox: -9999, oy: -9999, oz: 0 };
  const pu = firma({ quieto });
  if (!quieto) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect(); m.ox = e.clientX - r.left; m.oy = e.clientY - r.top;
      m.oz = m.ox >= 0 && m.oy >= 0 && m.ox <= r.width && m.oy <= r.height ? 1 : 0;
    }, { passive: true });
  }
  const api = capa(cv, FS_CIERRE, {
    quieto, dprMax: 1.5,
    alPintar: (g, t, dt) => {
      const H = g.H, movil = g.W < 700, pasoT = paso(g.W) * 2, cr = cv.getBoundingClientRect();
      const fin = texto ? texto.getBoundingClientRect().bottom - cr.top : H * .5;
      /* el pulso sale del punto del botón: la primera vez que el botón se ve y luego cada tanto */
      if (boton) {
        const b = boton.getBoundingClientRect(), bx = b.left + b.width / 2 - cr.left, by = b.top + b.height / 2 - cr.top;
        pu.origen(bx, by);
        if (!pu.nacio() && b.top < innerHeight * .82 && b.bottom > 0) pu.nacer(bx, by);
      }
      pu.paso(dt || 0);
      if (m.x < -9000) { m.x = m.ox; m.y = m.oy; }
      const k = Math.min(1, (dt || 0) * 5); m.x += (m.ox - m.x) * k; m.y += (m.oy - m.y) * k;
      m.z += (m.oz - m.z) * Math.min(1, (dt || 0) * 2.5);
      g.f2('uY', Math.min(fin + (movil ? 8 : 4), H * .72), H + pasoT * .6); g.f1('uG', pasoT); g.f3('uM', m.x, m.y, m.z);
      pu.unif(g.gl, g.U);
    },
  });
  return { parar: api.parar };
}
