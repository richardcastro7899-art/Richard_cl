/* =========================================================
   AMUREK · la lente de la portada
   El punto de la marca, hecho de vidrio: nítido y redondo, cruza el titular
   y a través de él las letras se ven en tinta, ampliadas y dobladas en el borde.
   ========================================================= */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec3 uC;
uniform vec4 uCaja;
uniform float uA;
uniform sampler2D uTxt;
out vec4 o;
float letra(vec2 q){
  vec2 uv = (q - uCaja.xy) / uCaja.zw;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return 0.;
  return texture(uTxt, uv).a;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = p - uC.xy;
  float r = uC.z, d = length(q) / r;
  vec3 menta = vec3(.4549, .9294, .7529);
  float dentro = 1. - smoothstep(-1.1, 1.1, (d - 1.) * r);
  float halo = exp(-max(d - 1., 0.) * 6.5) * .13;
  vec4 fuera = vec4(menta * halo, halo);
  if (dentro < .001) { o = fuera * uA * (1. - smoothstep(1.45, 1.6, d)); return; }
  vec2 n2 = q / r, haciaFuera = q / max(length(q), .001);
  vec3 n = vec3(n2, sqrt(max(0., 1. - d * d)));
  /* la lente: amplía el centro y dobla el borde; sin separar colores, solo menta y tinta */
  float borde = smoothstep(.55, 1., d), k = .855 + .56 * borde * borde;
  float t = letra(uC.xy + q * k);
  vec3 L = normalize(vec3(-.55, -.7, .5));
  vec3 base = mix(menta, vec3(.80, .99, .91), smoothstep(.5, 1., dot(n, L)) * .5);
  base *= 1. - .17 * smoothstep(.5, 1., d) * smoothstep(-.1, 1., dot(n2, vec2(.55, .8)));
  vec3 c = mix(base, vec3(.039), t);
  /* el borde se vuelve vidrio claro sobre las letras dobladas */
  c = mix(c, base, smoothstep(.93, .99, d) * .75);
  c += pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 70.) * .7;
  float canto = exp(-pow((d - .968) * 58., 2.));
  c = mix(c, vec3(.94, 1., .97), canto * (.26 + .56 * smoothstep(.15, 1., dot(haciaFuera, vec2(-.6, -.8)))));
  c += vec3(.86, 1., .94) * exp(-pow((d - .855) * 20., 2.)) * smoothstep(.55, 1., dot(haciaFuera, vec2(.5, .86))) * .3;
  o = (vec4(c, 1.) * dentro + fuera * (1. - dentro)) * uA;
}`;

export function lente(lienzo, marco, titular) {
  const g = lienzo.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!g) return null;
  const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VERT)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(pr)); return null; }
  g.useProgram(pr);
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const u = {}; ['uRes', 'uC', 'uCaja', 'uA', 'uTxt'].forEach((n) => (u[n] = g.getUniformLocation(pr, n)));
  const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex);
  [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((p) => g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE));
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);

  const hoja = document.createElement('canvas'), x = hoja.getContext('2d');
  let caja = [0, 0, 1, 1], hasta = 0, hecha = false;

  /* copia el titular tal como está en pantalla, letra por letra */
  function copiar(d) {
    const M = marco.getBoundingClientRect(), T = titular.getBoundingClientRect();
    const cx = T.left - M.left - 60, cy = T.top - M.top - 70, cw = T.width + 120, ch = T.height + 140;
    const W = Math.max(2, Math.round(cw * d)), H = Math.max(2, Math.round(ch * d));
    if (hoja.width !== W || hoja.height !== H) { hoja.width = W; hoja.height = H; } else x.clearRect(0, 0, W, H);
    const ox = M.left + cx, oy = M.top + cy, rango = document.createRange();
    const paseo = document.createTreeWalker(titular, NodeFilter.SHOW_TEXT);
    for (let nodo = paseo.nextNode(); nodo; nodo = paseo.nextNode()) {
      const el = nodo.parentElement, cs = getComputedStyle(el), cuerpo = parseFloat(cs.fontSize);
      let alfa = 1, corte = null;
      for (let e = el; e && e !== titular; e = e.parentElement) {
        alfa *= parseFloat(getComputedStyle(e).opacity);
        if (e.matches('.linea, .gira')) { const r = e.getBoundingClientRect(); corte = corte ? [Math.max(corte[0], r.top), Math.min(corte[1], r.bottom)] : [r.top, r.bottom]; }
      }
      if (alfa < .02) continue;
      x.save();
      if (corte) { x.beginPath(); x.rect(0, (corte[0] - oy) * d, W, Math.max(0, corte[1] - corte[0]) * d); x.clip(); }
      x.globalAlpha = alfa; x.fillStyle = '#000';
      if (el.classList.contains('punto')) {
        const r = el.getBoundingClientRect();
        x.beginPath(); x.arc((r.left - ox + cuerpo * .135) * d, (r.bottom - oy - cuerpo * .336) * d, cuerpo * .1 * d, 0, 7); x.fill();
      } else {
        x.font = `${cs.fontWeight} ${cuerpo * d}px ${cs.fontFamily}`;
        const m = x.measureText('Hg'), sube = m.fontBoundingBoxAscent / d, baja = m.fontBoundingBoxDescent / d;
        for (let i = 0; i < nodo.length; i++) {
          const ch1 = nodo.data[i]; if (!ch1.trim()) continue;
          rango.setStart(nodo, i); rango.setEnd(nodo, i + 1);
          const r = rango.getBoundingClientRect();
          x.fillText(ch1, (r.left - ox) * d, (r.top - oy + (r.height - sube - baja) / 2 + sube) * d);
        }
      }
      x.restore();
    }
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, hoja);
    caja = [cx * d, cy * d, W, H]; hecha = true;
  }

  const api = {
    /* el titular cambió o se está moviendo: volver a copiarlo durante un rato */
    sucio(ms = 120) { hasta = Math.max(hasta, performance.now() + ms); hecha = false; },
    pintar(px, py, r, alfa) {
      const M = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), W = Math.max(2, Math.round(M.width * d)), H = Math.max(2, Math.round(M.height * d));
      if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; hecha = false; }
      g.viewport(0, 0, W, H); g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      if (alfa <= .001 || r < .5) return;
      if (!hecha || performance.now() < hasta) copiar(d);
      const R = r * 1.62;
      g.enable(g.SCISSOR_TEST); g.scissor(Math.floor((px - R) * d), Math.floor(H - (py + R) * d), Math.ceil(R * 2 * d), Math.ceil(R * 2 * d));
      g.uniform1i(u.uTxt, 0); g.uniform2f(u.uRes, W, H); g.uniform3f(u.uC, px * d, py * d, r * d); g.uniform4f(u.uCaja, ...caja); g.uniform1f(u.uA, alfa);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
  };
  addEventListener('resize', () => api.sucio(400));
  addEventListener('palabra', () => api.sucio(1100));
  document.fonts.ready.then(() => api.sucio(300));
  return api;
}
