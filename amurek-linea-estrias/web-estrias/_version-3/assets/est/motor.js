/* =========================================================
   AMUREK · el vidrio acanalado (WebGL2)
   Sin cortes de sierra: el perfil de cada estría es continuo, los cantos se
   suavizan con varias muestras por píxel, las fotos usan mapas reducidos y el
   lienzo se dibuja a la resolución real de la pantalla.
   Detrás del vidrio puede ir una foto, un color de la marca y el punto.
   ========================================================= */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uOrig, uTam, uAres, uBres, uAf, uBf;
uniform sampler2D uA, uB;
uniform float uMezcla, uAncho, uFuerza, uAng, uModo, uTono, uPie, uZoom, uSolido, uFase, uBrillo, uSombra;
uniform vec3 uVent, uFondo, uFondo2, uColorPunto, uColorPunto2;
uniform vec4 uPunto, uEsfera;
out vec4 o;

vec3 toma(sampler2D s, vec2 res, vec2 foco, vec2 q, float borron){
  float e = max(uTam.x / res.x, uTam.y / res.y) * uZoom;
  vec2 libre = res * e - uTam, uv = (q + libre * foco) / (res * e);
  float paso = 1.0 + borron;
  return textureGrad(s, clamp(uv, .001, .999), vec2(paso / (res.x * e), 0.), vec2(0., paso / (res.y * e))).rgb;
}
vec3 liso(vec2 q){
  float d = length(q - uPunto.xy) / max(uPunto.z, 1.);
  return mix(uFondo2, uFondo, smoothstep(.7, 3.4, d));
}
/* lo que hay detrás del vidrio: una foto, el color de la marca (o el paso de una a otro) y el punto */
vec3 escena(vec2 q, vec2 qp, float borron){
  vec3 c = vec3(0.);
  if (uSolido < .999) {
    float t = clamp(uMezcla * 1.7 - .7 * q.x / uTam.x, 0., 1.); t = t * t * (3. - 2. * t);
    if (t < .999) c = toma(uA, uAres, uAf, q + vec2(t * uAncho * .5, 0.), borron);
    if (t > .001) c = mix(c, toma(uB, uBres, uBf, q - vec2((1. - t) * uAncho * .5, 0.), borron), t);
    float lum = dot(c, vec3(.299, .587, .114));
    c = mix(c, vec3(lum) * vec3(.88, 1.02, .95) + vec3(.004, .018, .012), uTono);
  }
  if (uSolido > .001) c = mix(c, liso(q), uSolido);
  if (uPunto.w > .001) {
    vec3 cp = mix(uColorPunto, uColorPunto2, smoothstep(-.3, .95, (qp.y - uPunto.y) / max(uPunto.z, 1.)));
    c = mix(c, cp, uPunto.w * (1. - smoothstep(-1.2, 1.2, length(qp - uPunto.xy) - uPunto.z)));
  }
  return c;
}
/* un píxel del vidrio: s es la posición a lo ancho de las estrías */
vec3 vidrio(vec2 p){
  vec2 c = p - uTam * .5, eje = vec2(cos(uAng), sin(uAng)), nucleo = vec2(0., -uTam.y * .1), radio = c - nucleo;
  float s = mix(dot(c, eje), length(radio), uModo) + uFase;
  vec2 dir = normalize(mix(eje, radio / max(length(radio), 1.), uModo));
  float f = fract(s / uAncho) - .5, af = abs(f);
  float vent = uVent.z * (1. - smoothstep(uVent.y * .35, uVent.y, abs(p.x - uVent.x)));
  float k = uFuerza * (1. - vent);
  if (k < .002) return escena(p, p, 0.);
  /* lente de la estría: curva continua que casi nunca se pliega, para que ningún borde salga en dientes */
  float lente = f * .96 * (1. - smoothstep(.18, .5, af));
  vec2 d = dir * lente * uAncho * k;
  /* el punto usa una curva que nunca se pliega: su silueta ondula, sin dientes ni astillas */
  vec2 dp = dir * sin(f * 6.2831853) * .15 * uAncho * k;
  float borron = k * (.6 + 2.2 * smoothstep(.2, .5, af));
  vec3 col = vec3(escena(p + d * 1.05, p + dp * 1.09, borron).r, escena(p + d, p + dp, borron).g, escena(p + d * .95, p + dp * .91, borron).b);
  float canto = (af - .5) * uAncho;
  col *= 1. - k * uSombra * .24 * smoothstep(.2, .5, af);
  col += vec3(.86, 1., .95) * k * uBrillo * (exp(-pow((f - .33) * 15., 2.)) * .17 + exp(-pow((f + .2) * 9., 2.)) * .05);
  col *= 1. - k * uSombra * .2 * exp(-canto * canto / 5.);
  col += vec3(.9, 1., .96) * k * uBrillo * .1 * exp(-pow(canto + 3.2, 2.) / 2.6);
  return col;
}
/* el punto como canica de vidrio en tinta, por delante de las estrías */
vec3 esfera(vec2 p, vec3 col){
  vec2 q = p - uEsfera.xy; float r = uEsfera.z, d = length(q) / r;
  col *= 1. - .2 * uEsfera.w * exp(-pow((length(q - vec2(0., r * .3)) / r - .92) * 3.4, 2.)) * step(1., d);
  float dentro = (1. - smoothstep(-1.1, 1.1, (d - 1.) * r)) * uEsfera.w;
  if (dentro < .001) return col;
  vec2 n2 = q / r, fuera = q / max(length(q), .001); vec3 n = vec3(n2, sqrt(max(0., 1. - d * d))), L = normalize(vec3(-.55, -.72, .45));
  float borde = smoothstep(.42, 1., d), k = .55 + 1.05 * borde * borde;
  vec3 ve = vidrio(uEsfera.xy + q * k * vec2(-1., 1.));
  vec3 c = mix(vec3(.039), ve * .62, .07 + .5 * pow(borde, 3.));
  c += pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 60.) * .85;
  c += vec3(.5, .98, .8) * exp(-pow((d - .88) * 13., 2.)) * smoothstep(.35, 1., dot(fuera, vec2(.45, .9))) * .55;
  c += vec3(.9, 1., .96) * exp(-pow((d - .965) * 55., 2.)) * (.12 + .3 * smoothstep(.2, 1., dot(fuera, vec2(-.55, -.83))));
  return mix(col, c, dentro);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uOrig;
  vec3 col;
  if (uFuerza > .002) {
    /* cuatro muestras por píxel: los cantos quedan lisos aunque la estría vaya inclinada */
    col = (vidrio(p + vec2(-.375, -.125)) + vidrio(p + vec2(-.125, .375)) + vidrio(p + vec2(.125, -.375)) + vidrio(p + vec2(.375, .125))) * .25;
  } else col = escena(p, p, 0.);
  col = mix(col, vec3(.039, .047, .043), uPie * smoothstep(.36, 1.02, p.y / uTam.y));
  col *= 1. - uPie * .32 * (1. - smoothstep(0., .22, p.y / uTam.y));
  if (uEsfera.w > .001) col = esfera(p, col);
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  o = vec4(col, 1.);
}`;

export const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

export function vidrio(lienzo, { alfa = false, tope = 2 } = {}) {
  const g = lienzo.getContext('webgl2', { alpha: alfa, premultipliedAlpha: true, antialias: false });
  if (!g) return null;
  const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VERT)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(pr)); return null; }
  g.useProgram(pr);
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const U = {}; const u = (n) => (n in U ? U[n] : (U[n] = g.getUniformLocation(pr, n)));
  const aniso = g.getExtension('EXT_texture_filter_anisotropic');
  let unidades = 0, m = { w: 2, h: 2, d: 1, cw: 2, ch: 2 };

  function textura(fuente, foco = [.5, .35]) {
    const unidad = unidades++, t = g.createTexture();
    g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, fuente); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return { unidad, w: fuente.naturalWidth || fuente.width, h: fuente.naturalHeight || fuente.height, foco };
  }
  const vacia = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return textura(c); })();

  return {
    g, textura,
    medir() {
      const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, tope), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      g.viewport(0, 0, w, h); m = { w, h, d, cw: r.width, ch: r.height }; return m;
    },
    /* todo en píxeles CSS */
    pintar({ a = vacia, b = a, x = 0, y = 0, w = m.cw, h = m.ch, mez = 0, ancho = 60, fuerza = 1, ang = 0, modo = 0, tono = .2, pie = 0, zoom = 1, vent = [0, 1, 0], punto = [0, 0, 1, 0], colorPunto = '#74EDC0', colorPunto2 = null, fondo = null, fondo2 = null, solido = null, fase = 0, brillo = 1, sombra = 1, esfera = [0, 0, 1, 0] } = {}) {
      const d = m.d;
      g.uniform1i(u('uA'), a.unidad); g.uniform1i(u('uB'), b.unidad);
      g.uniform2f(u('uRes'), m.w, m.h); g.uniform2f(u('uOrig'), x * d, y * d); g.uniform2f(u('uTam'), w * d, h * d);
      g.uniform2f(u('uAres'), a.w, a.h); g.uniform2f(u('uBres'), b.w, b.h); g.uniform2f(u('uAf'), ...a.foco); g.uniform2f(u('uBf'), ...b.foco);
      g.uniform1f(u('uMezcla'), mez); g.uniform1f(u('uAncho'), Math.max(6, ancho * d)); g.uniform1f(u('uFuerza'), fuerza); g.uniform1f(u('uAng'), ang); g.uniform1f(u('uModo'), modo); g.uniform1f(u('uTono'), tono); g.uniform1f(u('uPie'), pie); g.uniform1f(u('uZoom'), zoom);
      g.uniform3f(u('uVent'), vent[0] * d, Math.max(1, vent[1] * d), vent[2]);
      g.uniform4f(u('uPunto'), punto[0] * d, punto[1] * d, Math.max(.5, punto[2] * d), punto[3]); g.uniform3f(u('uColorPunto'), ...hex(colorPunto)); g.uniform3f(u('uColorPunto2'), ...hex(colorPunto2 || colorPunto));
      g.uniform1f(u('uFase'), fase * d); g.uniform1f(u('uBrillo'), brillo); g.uniform1f(u('uSombra'), sombra);
      g.uniform4f(u('uEsfera'), esfera[0] * d, esfera[1] * d, Math.max(.5, esfera[2] * d), esfera[3]);
      g.uniform1f(u('uSolido'), solido ?? (fondo ? 1 : 0)); g.uniform3f(u('uFondo'), ...hex(fondo || '#0A0A0A')); g.uniform3f(u('uFondo2'), ...hex(fondo2 || fondo || '#0A0A0A'));
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
    soltar() { const e = g.getExtension('WEBGL_lose_context'); e && e.loseContext(); }
  };
}
export const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src; });
