/* =========================================================
   AMUREK · láminas de vidrio acanalado en 3D (WebGL2)
   Cada lámina es un panel con canto y perfil de estría. Juntas muestran una
   mirada; al girar pasan a la siguiente; al separarse forman la escultura de
   la portada. Una unidad es un píxel de pantalla en el plano z = 0.
   ========================================================= */
const VS = `#version 300 es
in vec2 a;
uniform vec3 uC, uVista;
uniform vec2 uMedio, uGiro;
uniform float uCanto, uGrueso;
out vec2 vUv; out vec3 vP, vN;
void main(){
  vec3 q = uCanto == 0. ? vec3((a.x * 2. - 1.) * uMedio.x, (a.y * 2. - 1.) * uMedio.y, 0.)
                        : vec3(uCanto * uMedio.x, (a.y * 2. - 1.) * uMedio.y, (a.x - .5) * uGrueso);
  vec3 n = uCanto == 0. ? vec3(0., 0., 1.) : vec3(uCanto, 0., 0.);
  float c = cos(uGiro.x), s = sin(uGiro.x);
  q = vec3(q.x * c + q.z * s, q.y, q.z * c - q.x * s);
  n = vec3(n.x * c + n.z * s, n.y, n.z * c - n.x * s);
  float cr = cos(uGiro.y), sr = sin(uGiro.y);
  q.xy = mat2(cr, sr, -sr, cr) * q.xy;
  vec3 p = uC + q;
  vUv = a; vP = p; vN = n;
  gl_Position = vec4(p.x / (uVista.x * .5), p.y / (uVista.y * .5), 0., (uVista.z - p.z) / uVista.z);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vP, vN;
uniform sampler2D uDel, uDet;
uniform vec4 uCdel, uCdet, uLuz;
uniform vec2 uTramo, uTam;
uniform float uFoto, uAlfa, uCanto, uLente, uCarga;
out vec4 o;
const vec3 MENTA = vec3(.455, .929, .753), PROF = vec3(.043, .361, .271), CLARO = vec3(.86, 1., .94);
void main(){
  bool delante = gl_FrontFacing;
  float su = delante ? vUv.x : 1. - vUv.x, s = su - .5, frente = abs(vN.z);
  float ruido = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  if (uCanto != 0.) {
    vec3 c = mix(PROF, CLARO, .38 + .42 * smoothstep(0., 1., vUv.y));
    float a = uAlfa * mix(.62, .92, uFoto) * mix(smoothstep(0., .3, vUv.y), 1., uFoto);
    o = vec4(c * a, a); return;
  }
  /* la foto, vista a través del perfil de la estría */
  float U = uTramo.x + uTramo.y * (.5 + s * (1. + uLente));
  vec2 uv = vec2(U, 1. - vUv.y);
  vec2 t1 = uCdel.xy + uv * uCdel.zw, t2 = uCdet.xy + uv * uCdet.zw;
  vec2 x1 = dFdx(t1), y1 = dFdy(t1), x2 = dFdx(t2), y2 = dFdy(t2);
  vec3 foto = vec3(0.);
  if (uFoto > .001) {
    foto = delante ? textureGrad(uDel, clamp(t1, .001, .999), x1, y1).rgb : textureGrad(uDet, clamp(t2, .001, .999), x2, y2).rgb;
    /* el mismo filtro de marca, tenue, que llevan las imágenes de la página */
    float lum = dot(foto, vec3(.2126, .7152, .0722));
    foto = clamp((mix(foto, vec3(lum), .74) - .5) * 1.02 + .5, 0., 1.) * 1.04;
    foto *= mix(vec3(1.), MENTA, .34);
    foto = 1. - (1. - clamp(foto, 0., 1.)) * (1. - PROF * .2);
    foto *= 1. - .3 * smoothstep(.3, .5, abs(s));
    foto += CLARO * (exp(-pow((s - .33) * 17., 2.)) * .12 + exp(-pow((s + .31) * 25., 2.)) * .05);
    foto = foto * (.26 + .74 * frente) + MENTA * pow(1. - frente, 2.) * .3;
  }
  /* el vidrio solo: perfil redondeado, cantos de luz y el punto que pasa por detrás */
  float ang = atan(vN.x, abs(vN.z)) + s * 2.2, dif = .5 + .5 * cos(ang + .65);
  float alto = vUv.y;
  vec2 pr = vP.xy + vec2(s * uTam.x * 3.4, 0.);
  float d = length(pr - uLuz.xy) / max(uLuz.z, 1.);
  float luz = ((1. - smoothstep(.84, 1.16, d)) * .74 + exp(-d * d * .34) * .34) * uLuz.w;
  float brillo = exp(-pow((s - .31) * 15., 2.)) * .52 + exp(-pow((s + .35) * 27., 2.)) * .26;
  float borde = smoothstep(.5 - 1.8 / max(uTam.x, 2.), .5, abs(s));
  float tapa = smoothstep(1. - 2.4 / max(uTam.y, 2.), 1., alto);
  float fr = pow(1. - frente, 1.6);
  vec3 base = mix(PROF * .28, PROF * 1.05, smoothstep(.05, .8, alto));
  base = mix(base, MENTA, smoothstep(.42, 1., alto) * dif * .68);
  float punto = clamp(luz * 1.08, 0., 1.);
  vec3 c = mix(base * (.42 + .72 * dif), MENTA * (.93 + .09 * cos(s * 3.1)), punto) + CLARO * (brillo * (.22 + .66 * alto) * (1. - punto * .85) + borde * .38 + tapa * .5) + MENTA * fr * .3 * (1. - punto);
  /* si se pasa de luz, se atenúa entero: el punto sigue siendo el menta de la marca */
  c /= max(1., max(c.r, max(c.g, c.b)));
  float a = clamp(.17 + .27 * alto * dif + luz * .72 + brillo * .4 * alto + borde * .46 + tapa * .5 + fr * .26, 0., .96);
  float pie = smoothstep(0., .42, alto);
  vec4 vidrio = vec4(c * a, a) * pie;
  o = mix(vidrio, vec4(foto, 1.), uFoto) * uAlfa;
  o.rgb += ruido * o.a;
}`;

const FONDO_VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
const FONDO_FS = `#version 300 es
precision highp float;
uniform vec2 uRes, uVista;
uniform vec4 uLuz;
uniform float uDisco, uEstria, uFase;
out vec4 o;
const vec3 MENTA = vec3(.455, .929, .753);
void main(){
  vec2 p = (gl_FragCoord.xy / uRes - .5) * uVista;
  vec3 c = vec3(.039);
  float f = fract((p.x + uFase) / uEstria) - .5;
  c += vec3(.8, 1., .93) * (exp(-pow((f - .34) * 18., 2.)) * .019 + exp(-pow((f + .1) * 4., 2.)) * .004);
  c *= 1. - .16 * smoothstep(.36, .5, abs(f));
  c = mix(c, MENTA, uDisco * (1. - smoothstep(-1., 1., length(p - uLuz.xy) - uLuz.z)));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  o = vec4(c, 1.);
}`;

export function laminas(lienzo) {
  const g = lienzo.getContext('webgl2', { alpha: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!g) return null;
  const programa = (v, f) => {
    const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(p)); return null; }
    const U = {};
    return { p, u: (n) => (n in U ? U[n] : (U[n] = g.getUniformLocation(p, n))) };
  };
  const L = programa(VS, FS), F = programa(FONDO_VS, FONDO_FS);
  if (!L || !F) return null;
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const aniso = g.getExtension('EXT_texture_filter_anisotropic');
  let unidades = 0, v = { W: 2, H: 2, D: 1600 };

  function textura(img, foco = [.5, .35]) {
    const unidad = ++unidades, t = g.createTexture();
    g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return { unidad, w: img.naturalWidth || img.width, h: img.naturalHeight || img.height, foco };
  }
  /* una textura vacía para las láminas que solo son vidrio */
  const vacia = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return textura(c); })();
  const cubre = (t, pw, ph) => { const e = Math.max(pw / t.w, ph / t.h), sx = pw / (t.w * e), sy = ph / (t.h * e); return [(1 - sx) * t.foco[0], (1 - sy) * t.foco[1], sx, sy]; };

  return {
    textura,
    medir() {
      const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      g.viewport(0, 0, w, h);
      v = { W: r.width, H: r.height, D: Math.max(1400, r.width * 1.25), w, h };
      return v;
    },
    /* lista: {x, y, z, ancho, alto, giro, ladeo, u0, du, foto, alfa, del, det, lente, grueso}; panel: tamaño de la mirada; luz: [x, y, radio, fuerza] */
    pintar({ lista, panel = [1, 1], luz = [0, 0, 1, 0], disco = 0, estria = 56, fase = 0 }) {
      g.disable(g.BLEND);
      g.useProgram(F.p);
      g.uniform2f(F.u('uRes'), v.w, v.h); g.uniform2f(F.u('uVista'), v.W, v.H); g.uniform4f(F.u('uLuz'), ...[luz[0], luz[1], luz[2], luz[3]]);
      g.uniform1f(F.u('uDisco'), disco); g.uniform1f(F.u('uEstria'), estria); g.uniform1f(F.u('uFase'), fase);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.useProgram(L.p);
      g.uniform3f(L.u('uVista'), v.W, v.H, v.D); g.uniform4f(L.u('uLuz'), ...luz);
      [...lista].sort((a, b) => a.z - b.z).forEach((s) => {
        if (s.alfa <= .004) return;
        const del = s.del || vacia, det = s.det || vacia;
        g.uniform1i(L.u('uDel'), del.unidad); g.uniform1i(L.u('uDet'), det.unidad);
        g.uniform4f(L.u('uCdel'), ...cubre(del, panel[0], panel[1])); g.uniform4f(L.u('uCdet'), ...cubre(det, panel[0], panel[1]));
        g.uniform3f(L.u('uC'), s.x, s.y, s.z); g.uniform2f(L.u('uMedio'), s.ancho / 2, s.alto / 2); g.uniform2f(L.u('uGiro'), s.giro, s.ladeo || 0);
        g.uniform2f(L.u('uTramo'), s.u0 || 0, s.du || 0); g.uniform2f(L.u('uTam'), s.ancho, s.alto);
        g.uniform1f(L.u('uFoto'), s.foto || 0); g.uniform1f(L.u('uAlfa'), s.alfa); g.uniform1f(L.u('uLente'), s.lente ?? .3); g.uniform1f(L.u('uGrueso'), s.grueso ?? 7);
        g.uniform1f(L.u('uCanto'), 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        const seno = Math.sin(s.giro);
        if (Math.abs(seno) > .04 && (s.grueso ?? 7) > 0) { g.uniform1f(L.u('uCanto'), seno < 0 ? 1 : -1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
      });
    },
    soltar() { const e = g.getExtension('WEBGL_lose_context'); e && e.loseContext(); }
  };
}
