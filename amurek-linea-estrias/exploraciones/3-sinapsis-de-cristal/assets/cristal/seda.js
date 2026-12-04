/* =========================================================
   AMUREK · la seda del inicio, reutilizable.
   Es el mismo shader del hero de amurek.com: así la carga, la entrada y la web
   comparten un solo material. Se dibuja a baja resolución porque es suave.
   ========================================================= */
(function () {
  var FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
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
  vec3 cr = vec3(.96, .96, .95), ro = vec3(.36, .38, .37);
  vec3 col = mix(ro * .9, cr, smoothstep(.2, .95, k)) * k;
  col = 1. - exp(-col * 1.4);
  col *= mix(mix(.5, 1., smoothstep(0., .65, uv.x)), .8, uNarrow);
  gl_FragColor = vec4(col, clamp(max(col.r, max(col.g, col.b)), 0., 1.));
}`;
  window.amurekSeda = function (lienzo, escala) {
    var gl = lienzo.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return null;
    function sh(t, c) { var s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'uRes'), uT = gl.getUniformLocation(pr, 'uT'), uM = gl.getUniformLocation(pr, 'uMouse'), uN = gl.getUniformLocation(pr, 'uNarrow');
    var w = 0, h = 0, vivo = true;
    function medir() {
      var k = escala || .42, r = lienzo.getBoundingClientRect();
      w = Math.max(2, Math.round(r.width * k)); h = Math.max(2, Math.round(r.height * k));
      lienzo.width = w; lienzo.height = h; gl.viewport(0, 0, w, h);
    }
    medir();
    return {
      medir: medir,
      pintar: function (t, mx, my) {
        if (!vivo) return;
        gl.uniform2f(uR, w, h); gl.uniform1f(uT, t); gl.uniform2f(uM, mx == null ? .6 : mx, my == null ? .5 : my); gl.uniform1f(uN, w < h * .9 ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      soltar: function () { if (!vivo) return; vivo = false; var e = gl.getExtension('WEBGL_lose_context'); e && e.loseContext(); }
    };
  };
})();
