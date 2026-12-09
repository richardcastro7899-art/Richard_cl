/* =========================================================
   AMUREK · «haz» (WebGL, fondo de servicios)
   La neurona vista de otra forma: sus hebras estiradas a lo ancho como un haz de fibras. Las señales viajan
   por ellas de izquierda a derecha y todas se recogen en un nudo de luz (una sinapsis) que se ubica donde
   se mira: el servicio bajo el mouse o el que está al centro de la pantalla.
     haz(canvas) → { u: { fx, fy, junta, luz }, parar() }   fx, fy en píxeles del canvas (CSS)
   ========================================================= */
const MENTA = 'vec3(.455,.929,.753)';

const VS = `
attribute vec2 aA;
uniform float uT, uKind, uDpr, uJunta, uLuz;
uniform vec2 uRes, uF;
varying float vA, vG;
float h(float n){ return fract(sin(n*91.7)*43758.5453); }
void main(){
  float s=aA.y;
  float u=aA.x;
  if(uKind>.5) u=fract(aA.x+uT*(.018+h(s*3.1)*.03));
  vec2 px=vec2(-.06*uRes.x+u*1.12*uRes.x, 0.);
  float base=(.04+s*.92)*uRes.y;
  float ond=sin(px.x*.0042+s*23.+uT*.2)*34.+sin(px.x*.011-uT*.33+s*11.)*9.;
  float wd=px.x<uF.x?470.:140.;
  float g=exp(-pow((px.x-uF.x)/wd,2.))*uJunta;
  float nudo=uF.y+(s-.5)*96.+sin(uT*.7+s*40.)*5.;
  px.y=mix(base+ond*(1.-g*.85),nudo,g);
  vec2 c=px/uRes*2.-1.;
  gl_Position=vec4(c.x,-c.y,0.,1.);
  vG=g;
  float a=(.075+.3*g)*(.5+.5*h(s*7.7));
  if(uKind>.5){ gl_PointSize=(1.5+2.*h(s*5.3)+2.5*g)*uDpr; a=.38+.55*g; }
  vA=a*uLuz;
}`;
const FS = `
precision highp float;
uniform float uKind;
varying float vA, vG;
void main(){
  vec3 c=mix(${MENTA},vec3(.9,1.,.96),vG*.55);
  float a=vA;
  if(uKind>.5){ float d=length(gl_PointCoord-.5); a*=smoothstep(.5,.08,d); c=mix(c,vec3(1.),.35); }
  gl_FragColor=vec4(c*a,a);
}`;
const VS_F = `attribute vec2 aP; void main(){ gl_Position=vec4(aP,0.,1.); }`;
const FS_F = `
precision highp float;
uniform vec2 uFd; uniform float uJunta, uLuz, uDpr, uT;
void main(){
  float d=length(gl_FragCoord.xy-uFd)/uDpr;
  float g=exp(-d*d/(150.*150.))*.16+exp(-d*d/(36.*36.))*.18*(1.+.15*sin(uT*1.4));
  vec3 col=vec3(.039)+${MENTA}*g*uJunta*uLuz;
  gl_FragColor=vec4(col,1.);
}`;

export function haz(canvas, o = {}) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('sin WebGL');
  const movil = innerWidth < 760, DPR = Math.min(devicePixelRatio || 1, o.dpr || (movil ? 1 : 1.25));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = o.hebras || (movil ? 64 : 120), SEG = 96;

  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const P = prog(VS, FS), PF = prog(VS_F, FS_F);
  const loc = (p, ns) => Object.fromEntries(ns.map((n) => [n, gl.getUniformLocation(p, n)]));
  const U = loc(P, ['uT', 'uKind', 'uDpr', 'uJunta', 'uLuz', 'uRes', 'uF']), UF = loc(PF, ['uFd', 'uJunta', 'uLuz', 'uDpr', 'uT']);

  /* geometría: segmentos de cada hebra y dos señales por hebra */
  const lin = [], pun = [];
  for (let i = 0; i < N; i++) {
    const s = (i + .5) / N + (((i * 7919) % 97) / 97 - .5) * .6 / N;
    for (let k = 0; k < SEG; k++) lin.push(k / SEG, s, (k + 1) / SEG, s);
    pun.push(((i * 37) % 101) / 101, s, ((i * 61) % 103) / 103 + .5, s);
  }
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const bL = buf(lin), bP = buf(pun), bF = buf([-1, -1, 3, -1, -1, 3]);
  const aA = gl.getAttribLocation(P, 'aA'), aP = gl.getAttribLocation(PF, 'aP');

  const u = { fx: 0, fy: 0, junta: 1, luz: 1 };
  let W = 1, H = 1, w = 1, h = 1, visible = false, raf = 0, t = 0, antes = performance.now();
  const medir = () => {
    w = Math.max(1, canvas.clientWidth); h = Math.max(1, canvas.clientHeight);
    W = Math.round(w * DPR); H = Math.round(h * DPR);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  };
  const ro = new ResizeObserver(medir); ro.observe(canvas); medir();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '120px' }); io.observe(canvas);

  const dibujar = (ahora) => {
    raf = requestAnimationFrame(dibujar);
    const dt = Math.min(.1, (ahora - antes) / 1000); antes = ahora;
    if (!visible || document.hidden) return;
    if (W <= 2) medir();
    t += quieto ? 0 : dt;
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.useProgram(PF);
    gl.uniform2f(UF.uFd, u.fx * DPR, (h - u.fy) * DPR); gl.uniform1f(UF.uJunta, u.junta); gl.uniform1f(UF.uLuz, u.luz); gl.uniform1f(UF.uDpr, DPR); gl.uniform1f(UF.uT, t);
    gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uDpr, DPR); gl.uniform1f(U.uJunta, u.junta); gl.uniform1f(U.uLuz, u.luz);
    gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uF, u.fx, u.fy);
    gl.enableVertexAttribArray(aA);
    gl.uniform1f(U.uKind, 0); gl.bindBuffer(gl.ARRAY_BUFFER, bL); gl.vertexAttribPointer(aA, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.LINES, 0, lin.length / 2);
    gl.uniform1f(U.uKind, 1); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.vertexAttribPointer(aA, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, pun.length / 2);
  };
  raf = requestAnimationFrame(dibujar);
  return { u, parar() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); } };
}
