/* =========================================================
   AMUREK · el vidrio (WebGL2)
   Un solo material para toda la web: la lámina de vidrio acanalado.
   Cada escena define qué hay detrás (función escena) y todas comparten la
   misma lente, los mismos reflejos y el mismo filtro de marca.
   ========================================================= */
export const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

/* cabecera común: colores de la marca, filtro y recorte de fotos */
export const COMUN = `#version 300 es
precision highp float;
out vec4 o;
const vec3 TINTA = vec3(.039), PAPEL = vec3(.961, .961, .953), MENTA = vec3(.455, .929, .753), PROF = vec3(.043, .361, .271);
const vec3 SOMBRA = vec3(.031, .129, .098), CLARO = vec3(.812, .894, .847), REFLEJO = vec3(.89, 1., .95);
/* el filtro de las imágenes: dos tintas apagadas de la marca; el color original no pasa */
vec3 tono(vec3 c){ float l = clamp((dot(c, vec3(.2126, .7152, .0722)) - .5) * 1.08 + .5, 0., 1.); return mix(SOMBRA, CLARO, l); }
vec3 cubrir(sampler2D t, vec2 q, vec2 caja, vec2 res, vec2 foco, float zoom, float borron){
  float e = max(caja.x / res.x, caja.y / res.y) * zoom;
  vec2 tam = res * e, uv = (q + (tam - caja) * foco) / tam;
  float paso = 1. + borron;
  return textureGrad(t, uv, vec2(paso / tam.x, 0.), vec2(0., paso / tam.y)).rgb;
}
float grano(){ return (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; }
/* cuadrado seguro: pow() con base negativa no está definido en todas las tarjetas */
float cuad(float x){ return x * x; }
`;

/* la estría: lente cilíndrica continua dentro de cada acanaladura. La junta
   entre dos estrías se suaviza mezclando ambas muestras en el mismo píxel,
   así los cantos nunca salen en dientes, ni siquiera inclinados. */
export const LAMINA = `
float lente(float f){ return f * 1.3 - sin(f * 6.2831853) * .1; }
vec3 tres(vec2 p, vec2 d, float b){ return vec3(escena(p + d * 1.07, b).r, escena(p + d, b).g, escena(p + d * .93, b).b); }
/* p: píxel · eje: dirección a lo ancho · s: posición a lo ancho · w: ancho de estría · k: fuerza */
vec3 estriado(vec2 p, vec2 eje, float s, float w, float k, float sombra, float brillo){
  if (k < .004) return escena(p, 0.);
  float f = fract(s / w) - .5, af = abs(f), canto = (.5 - af) * w;
  float b = k * (.4 + 2.2 * smoothstep(.2, .5, af));
  vec3 c = tres(p, eje * lente(f) * w * k, b);
  if (canto < .75) c = mix(c, tres(p, -eje * sign(f) * lente(.5) * w * k, b), .5 - canto / 1.5);
  c *= 1. - k * sombra * (.3 * smoothstep(.2, .5, af) + .26 * exp(-canto * canto / 3.));
  float l = exp(-cuad((f - .31) * 14.)) * .2 + exp(-cuad((f + .24) * 8.)) * .06 + exp(-cuad(canto - 2.8) / 1.5) * .11 * step(f, 0.);
  c += REFLEJO * k * brillo * l * (1. - clamp(c, 0., 1.) * .55);
  return c;
}
`;

export function lienzoGL(lienzo, fragmento, { alfa = false, tope = 1.5, conservar = false } = {}) {
  const g = lienzo.getContext('webgl2', { alpha: alfa, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: conservar, powerPreference: 'high-performance' });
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
  let actual, calidad = tope, lentos = 0, medida = { w: 2, h: 2, d: 1, cw: 2, ch: 2 };
  const usar = (pr = principal) => { actual = pr; g.useProgram(pr.p); };
  const donde = (n) => { let l = actual.u.get(n); if (l === undefined) { l = g.getUniformLocation(actual.p, n); actual.u.set(n, l); } return l; };
  usar();

  function textura(unidad, fuente, { foco = [.5, .35], mapas = true } = {}) {
    const t = g.createTexture();
    g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, fuente);
    if (mapas) g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mapas ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (aniso && mapas) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return { t, w: fuente.naturalWidth || fuente.videoWidth || fuente.width, h: fuente.naturalHeight || fuente.videoHeight || fuente.height, foco };
  }

  return {
    g, programa, usar, textura,
    /* pone una textura en una unidad y la conecta a un muestreador */
    ligar(nombre, unidad, tex) { g.activeTexture(g.TEXTURE0 + unidad); g.bindTexture(g.TEXTURE_2D, tex.t || tex); g.uniform1i(donde(nombre), unidad); },
    /* cuadro nuevo de un video */
    refrescar(tex, video) { g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, tex.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, video); },
    poner(nombre, a, b, c, d) {
      const l = donde(nombre);
      if (b === undefined) g.uniform1f(l, a); else if (c === undefined) g.uniform2f(l, a, b); else if (d === undefined) g.uniform3f(l, a, b, c); else g.uniform4f(l, a, b, c, d);
    },
    lista(nombre, datos) { g.uniform4fv(donde(`${nombre}[0]`), datos); },
    /* si el equipo va justo, baja un poco la resolución y se queda ahí */
    ritmo(dt) { if (dt > .034 && dt < .09) { if (++lentos > 30 && calidad > .8) { calidad -= .2; lentos = 0; } } else lentos = Math.max(0, lentos - 1); },
    medir() {
      const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, calidad), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      medida = { w, h, d, cw: r.width, ch: r.height }; return medida;
    },
    dibujar(w = lienzo.width, h = lienzo.height) { g.viewport(0, 0, w, h); g.drawArrays(g.TRIANGLES, 0, 3); },
    soltar() { const e = g.getExtension('WEBGL_lose_context'); e && e.loseContext(); }
  };
}

export const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src; });
