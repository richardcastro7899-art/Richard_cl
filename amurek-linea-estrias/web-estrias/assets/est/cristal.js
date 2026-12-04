/* =========================================================
   AMUREK · vidrio claro en 3D (WebGL2)
   Ocho esferas, las conexiones entre ellas y tres aros se funden en una sola
   pieza de cristal transparente, delante de la misma lámina de estrías del
   resto de la web. Es la forma que cambia en el proceso.
   ========================================================= */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec4 uB[8], uA[3];
uniform vec3 uL[12];
uniform float uK, uEsc, uRadio, uPaso;
out vec4 o;
const float D = 6.;
const vec3 MENTA = vec3(.455, .929, .753), PROF = vec3(.043, .361, .271), CLARO = vec3(.86, 1., .94), TINTA = vec3(.039);

float funde(float a, float b){ float h = max(uK - abs(a - b), 0.) / uK; return min(a, b) - h * h * uK * .25; }
float cable(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.); return length(pa - ba * h) - r; }
/* aro: [radio, grosor, altura, inclinación], ladeado como una diagonal */
float aro(vec3 p, vec4 a){
  p.y -= a.z;
  p.xy = mat2(.97, -.243, .243, .97) * p.xy;
  float c = cos(a.w), s = sin(a.w);
  p.yz = mat2(c, -s, s, c) * p.yz;
  return length(vec2(length(p.xz) - a.x, p.y)) - a.y;
}
float mapa(vec3 p){
  float d = 10.;
  for (int i = 0; i < 8; i++) if (uB[i].w > .002) d = funde(d, length(p - uB[i].xyz) - uB[i].w);
  for (int j = 0; j < 12; j++) if (uL[j].z > .002) d = funde(d, cable(p, uB[int(uL[j].x)].xyz, uB[int(uL[j].y)].xyz, uL[j].z));
  for (int k = 0; k < 3; k++) if (uA[k].y > .003) d = funde(d, aro(p, uA[k]));
  return d;
}
vec3 normal(vec3 p){
  const vec2 e = vec2(1., -1.) * .0035;
  return normalize(e.xyy * mapa(p + e.xyy) + e.yyx * mapa(p + e.yyx) + e.yxy * mapa(p + e.yxy) + e.xxx * mapa(p + e.xxx));
}
float cuad(float x){ return x * x; }
/* la luz que hay detrás de la lámina: dos franjas inclinadas, quietas */
vec3 luces(vec2 q){
  float a = dot(q - vec2(.12, .04), vec2(.83, .56)), b = dot(q + vec2(.5, .1), vec2(.9, .43));
  vec3 c = TINTA + PROF * (.62 * exp(-a * a * 5.5) + .3 * exp(-b * b * 22.));
  return c + CLARO * (.3 * exp(-cuad((a - .05) * 9.)) + .17 * exp(-cuad((b + .02) * 15.)));
}
/* fondo: la pared de estrías de toda la web. Cada estría es una lente que corta
   la luz de atrás en una tira nítida; todo vuelve a tinta antes del borde */
vec3 fondo(vec2 u, float asp){
  float lejos = 1. - smoothstep(.56, .99, max(abs(u.x) / asp, abs(u.y)));
  float x = u.x / uPaso, f = fract(x) - .5;
  vec2 q = vec2((floor(x) + .5 + f * 1.7 - sin(f * 6.2831853) * .12) * uPaso, u.y);
  vec3 c = luces(q);
  c *= 1. - .34 * smoothstep(.28, .5, abs(f));
  c += CLARO * (exp(-cuad((f - .34) * 18.)) * .06 + exp(-cuad((f + .44) * 40.)) * .07);
  return mix(TINTA, c, lejos);
}
/* el estudio que se refleja en el cristal: cajas de luz sobre un cuarto oscuro */
vec3 estudio(vec3 d){
  vec3 c = mix(vec3(.012, .04, .031), vec3(.3, .46, .4), smoothstep(-.6, .95, d.y + d.x * .22));
  c += vec3(.94, 1., .97) * (exp(-cuad((d.x - .6) * 9.)) * 1.05 + exp(-cuad((d.x + .72) * 15.)) * .7);
  c += vec3(1.) * exp(-cuad((d.y - .8) * 8.)) * .8;
  return c;
}
vec3 cristal(vec3 p, vec3 rd, vec2 u){
  vec3 n = normal(p), dentro = refract(rd, n, 1. / 1.42);
  float t = .02, grosor = .02;
  for (int i = 0; i < 20; i++) { float d = -mapa(p + dentro * t); if (d < .004) break; t += max(d, .035); }
  grosor = t;
  vec3 q = p + dentro * t, n2 = -normal(q);
  /* la piel va apenas acanalada: las mismas estrías, talladas en la pieza */
  float f = fract(p.x * 6.4 + .5) - .5;
  vec3 canal = vec3(sin(f * 3.14159) * .3, 0., 0.), ne = normalize(n + canal);
  dentro = refract(rd, ne, 1. / 1.46);
  vec3 sale = refract(dentro, normalize(n2 - canal * .5), 1.46);
  if (dot(sale, sale) < .01) sale = reflect(dentro, n2);
  /* vidrio claro: deja ver la pared, torcida y con el color separado */
  vec3 tinte = exp(-grosor * vec3(.36, .06, .13));
  vec2 d = sale.xy * .62;
  vec3 pasa = vec3(fondo(u + d * 1.08, 1.6).r, fondo(u + d, 1.6).g, fondo(u + d * .92, 1.6).b) * 1.7;
  pasa = (pasa + estudio(sale) * .17 + CLARO * .018) * tinte;
  float cara = clamp(dot(n, -rd), 0., 1.);
  float fr = .035 + .965 * pow(1. - clamp(dot(ne, -rd), 0., 1.), 3.4);
  vec3 reflejo = reflect(rd, ne), c = mix(pasa, estudio(reflejo) * 1.12, fr);
  c += pow(max(dot(reflejo, normalize(vec3(-.5, .72, .56))), 0.), 110.) * 1.15;
  c += pow(max(dot(reflejo, normalize(vec3(.74, .12, .66))), 0.), 240.) * .8;
  c += CLARO * pow(1. - cara, 5.) * .5;
  c += CLARO * exp(-cuad((f - .31) * 22.)) * (.035 + .07 * cara);
  c *= 1. - .16 * smoothstep(.38, .5, abs(f));
  return c;
}
void main(){
  vec2 u = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  float asp = uRes.x / uRes.y, pixel = 2. / uRes.y / uEsc;
  vec3 base = fondo(u, asp);
  vec3 ro = vec3(0., 0., D), rd = normalize(vec3(u / uEsc, 0.) - ro);
  float b = dot(ro, rd), c = dot(ro, ro) - uRadio * uRadio, disc = b * b - c;
  vec3 col = base;
  if (disc > 0.) {
    float t = -b - sqrt(disc), fin = -b + sqrt(disc), cerca = 1e3, tc = t; bool toca = false;
    for (int i = 0; i < 72; i++) {
      float d = mapa(ro + rd * t);
      if (d < .0018) { toca = true; break; }
      float rel = d / (pixel * t / D); if (rel < cerca) { cerca = rel; tc = t; }
      t += d * .92; if (t > fin) break;
    }
    if (toca) col = cristal(ro + rd * t, rd, u);
    else if (cerca < 1.4) col = mix(cristal(ro + rd * tc, rd, u), base, smoothstep(0., 1.4, cerca));
  }
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  o = vec4(col, 1.);
}`;

export function cristal(lienzo) {
  const g = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!g) return null;
  const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VERT)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(pr)); return null; }
  g.useProgram(pr);
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const u = {}; ['uRes', 'uB', 'uA', 'uL', 'uK', 'uEsc', 'uRadio', 'uPaso'].forEach((n) => (u[n] = g.getUniformLocation(pr, ['uB', 'uA', 'uL'].includes(n) ? `${n}[0]` : n)));
  const B = new Float32Array(32), A = new Float32Array(12), L = new Float32Array(36);
  let calidad = 1.3, lentos = 0;

  return {
    /* bolas: [x, y, z, radio]; ligas: [i, j, grosor]; aros: [radio, grosor, altura, inclinación]; escala: cuánto ocupa una unidad respecto a media altura */
    pintar({ bolas, ligas, aros = [], k = .3, escala = .6, t = 0, dt = .016 }) {
      /* si el equipo va justo, baja un poco la resolución y se queda ahí */
      if (dt > .034 && dt < .09) { if (++lentos > 24 && calidad > .8) { calidad -= .15; lentos = 0; } } else lentos = Math.max(0, lentos - 1);
      const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, calidad), tope = Math.min(1, Math.sqrt(1.1e6 / Math.max(1, r.width * r.height * d * d)));
      const w = Math.max(2, Math.round(r.width * d * tope)), h = Math.max(2, Math.round(r.height * d * tope));
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      g.viewport(0, 0, w, h);
      let radio = .2;
      for (let i = 0; i < 8; i++) { const p = bolas[i] || [0, 0, 0, 0]; B.set(p, i * 4); if (p[3] > .002) radio = Math.max(radio, Math.hypot(p[0], p[1], p[2]) + p[3]); }
      A.fill(0); aros.slice(0, 3).forEach((a, i) => { A.set(a, i * 4); if (a[1] > .003) radio = Math.max(radio, a[0] + a[1] + Math.abs(a[2])); });
      L.fill(0); ligas.slice(0, 12).forEach((l, j) => L.set(l, j * 3));
      g.uniform4fv(u.uB, B); g.uniform4fv(u.uA, A); g.uniform3fv(u.uL, L);
      /* la estría mide lo mismo que en la página, en cualquier pantalla */
      const paso = (r.width < 520 ? 30 : 46) * 2 / Math.max(1, r.height);
      g.uniform2f(u.uRes, w, h); g.uniform1f(u.uK, Math.max(.02, k)); g.uniform1f(u.uEsc, escala); g.uniform1f(u.uRadio, radio + k * .5 + .05); g.uniform1f(u.uPaso, paso);
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
    /* dónde cae un punto del espacio sobre el lienzo, en fracciones de ancho y alto */
    proyecta([x, y, z], escala) {
      const r = lienzo.getBoundingClientRect(), s = 6 / (6 - z) * escala * r.height / 2;
      return [r.width / 2 + x * s, r.height / 2 - y * s, 6 / (6 - z)];
    }
  };
}
