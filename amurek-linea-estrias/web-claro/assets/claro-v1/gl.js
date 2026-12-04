/* =========================================================
   AMUREK · una sola pieza de vidrio (WebGL2)
   Liso y claro: el centro deja ver sin deformar; solo el canto curva la luz.
   Aquí viven el material y el filtro de las imágenes; cada escena solo dice
   qué se ve a través de la pieza.
   ========================================================= */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

export const CABECERA = `#version 300 es
precision highp float;
out vec4 o;
const vec3 TINTA = vec3(.039), PAPEL = vec3(.961, .961, .953), MENTA = vec3(.455, .929, .753), PROF = vec3(.043, .361, .271);
/* el filtro: dos tintas casi grises con un velo de menta; el color original no pasa */
const vec3 SOMBRA = vec3(.047, .067, .060), LUZ = vec3(.856, .902, .882), BRILLO = vec3(.93, 1., .965);
vec3 tono(vec3 c){ float l = clamp((dot(c, vec3(.2126, .7152, .0722)) - .5) * 1.05 + .5, 0., 1.); return mix(SOMBRA, LUZ, l); }
vec3 cubrir(sampler2D t, vec2 q, vec2 caja, vec2 res, vec2 foco, float zoom){
  float e = max(caja.x / res.x, caja.y / res.y) * zoom;
  vec2 tam = res * e, uv = (q + (tam - caja) * foco) / tam;
  return textureGrad(t, uv, vec2(1. / tam.x, 0.), vec2(0., 1. / tam.y)).rgb;
}
float cuad(float x){ return x * x; }
float grano(){ return (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; }
`;

/* la pieza: un rectángulo de esquinas amplias con el canto biselado.
   Antes de pegar PIEZA, la escena declara  vec3 vista(vec2 q, int cual)  */
export const PIEZA = `
float sdPieza(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec2 nPieza(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r, s = vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.);
  if (max(q.x, q.y) > 0.) return s * normalize(max(q, 0.));
  return s * (q.x > q.y ? vec2(1., 0.) : vec2(0., 1.));
}
/* c: centro · b: medio tamaño · r: esquina · w: ancho del canto · f: fuerza · d: densidad de pantalla */
vec4 pieza(vec2 p, vec2 c, vec2 b, float r, float w, float f, float d, vec2 luz, int cual){
  vec2 rel = p - c; float sd = sdPieza(rel, b, r);
  if (sd > 1.) return vec4(0.);
  r = min(r, min(b.x, b.y)); w = min(w, r);
  float e = max(-sd, 0.), t = clamp(e / w, 0., 1.), k = pow(1. - t, 2.2);
  vec2 n = nPieza(rel, b, r), off = -n * k * f;
  vec3 col = k < .004 ? vista(p, cual)
    : vec3(vista(p + off * 1.065, cual).r, vista(p + off, cual).g, vista(p + off * .935, cual).b);
  float cara = dot(n, luz);
  /* el filo, la luz que entra por el canto y una línea fina donde termina el bisel */
  col += BRILLO * exp(-cuad((e - 1.1 * d) / (.9 * d))) * (.2 + .62 * cuad(cara));
  col += BRILLO * k * (.17 * cuad(max(cara, 0.)) + .07 * cuad(max(-cara, 0.)) + .025);
  col *= 1. - .2 * exp(-cuad((t - .42) / .17)) * (1. - .5 * abs(cara));
  return vec4(col, clamp(.5 - sd, 0., 1.));
}
float sombraPieza(vec2 p, vec2 c, vec2 b, float r, float alcance){
  float sd = sdPieza(p - c - vec2(0., alcance * .55), b, r);
  return exp(-max(sd, 0.) / alcance);
}
`;

export function lienzoGL(lienzo, fragmento, { alfa = false, tope = 1.5 } = {}) {
  const g = lienzo.getContext('webgl2', { alpha: alfa, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!g) return null;
  const parte = (tipo, src) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
  const programa = (frag) => {
    const p = g.createProgram(); g.attachShader(p, parte(g.VERTEX_SHADER, VERT)); g.attachShader(p, parte(g.FRAGMENT_SHADER, frag)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(p)); return null; }
    return { p, u: new Map() };
  };
  const principal = programa(fragmento); if (!principal) return null;
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const aniso = g.getExtension('EXT_texture_filter_anisotropic');
  let actual, calidad = tope, lentos = 0;
  const usar = (pr = principal) => { actual = pr; g.useProgram(pr.p); };
  const donde = (n) => { let l = actual.u.get(n); if (l === undefined) { l = g.getUniformLocation(actual.p, n); actual.u.set(n, l); } return l; };
  usar();

  /* la unidad 7 queda para crear y refrescar, sin pisar las que están en uso */
  function textura(fuente, { foco = [.5, .5], mapas = true } = {}) {
    const t = g.createTexture();
    g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, fuente);
    if (mapas) g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mapas ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (aniso && mapas) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return { t, w: fuente.naturalWidth || fuente.videoWidth || fuente.width, h: fuente.naturalHeight || fuente.videoHeight || fuente.height, foco };
  }

  return {
    g, programa, usar, textura,
    ligar(nombre, unidad, tex) { g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, tex.t || tex); g.uniform1i(donde(nombre), unidad); },
    refrescar(tex, video) { g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, tex.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, video); tex.w = video.videoWidth; tex.h = video.videoHeight; },
    poner(nombre, a, b, c, d) {
      const l = donde(nombre);
      if (b === undefined) g.uniform1f(l, a); else if (c === undefined) g.uniform2f(l, a, b); else if (d === undefined) g.uniform3f(l, a, b, c); else g.uniform4f(l, a, b, c, d);
    },
    entero(nombre, v) { g.uniform1i(donde(nombre), v); },
    lista(nombre, datos) { g.uniform4fv(donde(`${nombre}[0]`), datos); },
    matrices(nombre, datos) { g.uniformMatrix3fv(donde(`${nombre}[0]`), false, datos); },
    /* si el equipo va justo, baja un poco la resolución y se queda ahí */
    ritmo(dt) { if (dt > .034 && dt < .09) { if (++lentos > 30 && calidad > .8) { calidad -= .2; lentos = 0; } } else lentos = Math.max(0, lentos - 1); },
    medir() {
      const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, calidad), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      return { w, h, d, cw: r.width, ch: r.height, x: r.left, y: r.top };
    },
    dibujar(w = lienzo.width, h = lienzo.height) { g.viewport(0, 0, w, h); g.drawArrays(g.TRIANGLES, 0, 3); },
    /* una escena que se pinta aparte, a menos resolución, y luego se usa como textura */
    capa() {
      const tex = g.createTexture(), marco = g.createFramebuffer(); let w = 0, h = 0;
      return {
        tex,
        preparar(an, al) {
          an = Math.max(2, Math.round(an)); al = Math.max(2, Math.round(al));
          const nuevo = an !== w || al !== h;
          if (nuevo) {
            w = an; h = al; g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, tex);
            g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
            g.bindFramebuffer(g.FRAMEBUFFER, marco); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
          }
          return nuevo;
        },
        pintar(pr, poner) {
          g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, null);
          for (let i = 0; i < 7; i++) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, null); }
          g.bindFramebuffer(g.FRAMEBUFFER, marco); usar(pr); poner(w, h); g.viewport(0, 0, w, h); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); usar();
        }
      };
    }
  };
}

export const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src; });

export const videoMudo = (ruta, formatos = ['webm', 'mp4']) => {
  const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
  v.innerHTML = formatos.map((f) => `<source src="${ruta}.${f}" type="video/${f}">`).join('');
  return v;
};

/* la luz que fluye de la portada publicada en amurek.com (declara uniforms propios) */
export const HUMO = CABECERA + `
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
