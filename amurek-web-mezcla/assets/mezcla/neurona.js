/* =========================================================
   AMUREK · neurona (WebGL propio, sin librerías)
   El concepto de la ronda 6, tomado del video de referencia fotograma a fotograma:
   - un núcleo que brilla (blanco menta en el centro, alargado en vertical);
   - cientos de hilos finos y ondulados que salen de él, más densos cerca del núcleo, que se desvanecen al alejarse;
   - en la punta de cada hilo, un punto de luz;
   - en la periferia, grupos de brillo (sinapsis) que se encienden y se apagan;
   - todo respira y se mueve despacio, sin cortes.
   Pasado al menta de la marca sobre tinta. Admite varios núcleos y «puentes» entre ellos (la red):
   así la misma neurona sirve para pensar una idea, conectarla con otras y formar una red.

   neurona(canvas, { nucleos, puentes, hilos, luz, crece, red, esc, cursor })
     nucleos: [[x, y, tamaño], ...] en unidades de alto (y de -1 a 1, x según el ancho) o una función (aspecto) => lista
     u.luz, u.crece (0–1+), u.red (puentes, 0–1), u.esc, u.pulso, u.ver[i] (cada núcleo)
     mover(i, x, y): reubica un núcleo · parar(): detiene y libera
   ========================================================= */
const MAX = 6;
const MENTA = 'vec3(.455,.929,.753)';

const VS = `
attribute vec4 aA; attribute vec4 aB;
uniform float uT, uAsp, uCrece, uEsc, uRed, uLuz, uPulso, uKind, uDpr;
uniform vec3 uN[${MAX}]; uniform float uV[${MAX}];
varying float vA; varying float vB;
void main(){
  float t=aB.x; float sd=aA.z; int ci=int(aA.w+.5);
  vec3 C=uN[ci]; float vis=uV[ci];
  vec2 p=vec2(0.); float a=0.; vB=0.;
  if(aB.z<.5){
    /* hilo: sale del núcleo y ondula; crece según uCrece (cada hilo a su ritmo) */
    float g=clamp(uCrece*1.25-sd*.25,0.,1.); g=g*g*(3.-2.*g);
    float tt=t*g;
    float ang=aA.x+sin(uT*.21+sd*31.)*.12*tt+sin(uT*.55+sd*7.)*.05*tt;
    float L=aA.y*C.z*uEsc*(.94+.06*sin(uT*.7+sd*9.))*(1.+uPulso*.12);
    vec2 d=vec2(cos(ang)*.92,sin(ang)*1.06), n=vec2(-d.y,d.x);
    float w=sin(tt*7.+sd*40.+uT*.8)*.06+sin(tt*17.+sd*13.-uT*1.3)*.024+sin(tt*33.+sd*5.+uT*2.1)*.009;
    p=C.xy+d*L*tt+n*w*L*min(tt*1.6,1.);
    float onda=exp(-pow((tt-fract(uT*.22+sd*3.))*8.,2.));
    a=(pow(1.-tt,1.35)*.5+.05+onda*.22*(1.-tt))*vis*smoothstep(0.,.03,g);
    vB=tt;
    if(uKind>1.5){
      /* sinapsis: un grupo de brillo cerca de la punta que se enciende y se apaga */
      float f=pow(max(0.,sin(uT*(.45+fract(sd*7.)*.5)+sd*50.)),10.);
      a=f*vis*g*(.55+uPulso*.6);
      gl_PointSize=(18.+fract(sd*13.)*34.)*uDpr*(.7+C.z*.4);
    } else if(uKind>.5){
      a=(.45+.55*fract(sd*17.))*vis*g*(.55+uPulso*.5);
      gl_PointSize=(1.4+fract(sd*23.)*1.8)*uDpr;
    }
  } else {
    /* puente: un haz de hilos entre dos núcleos; una señal lo recorre */
    int cj=int(aB.y+.5); vec3 D=uN[cj];
    float t=uKind>.5?fract(uT*.16+sd*2.):aB.x;
    vec2 dd=D.xy-C.xy; float len=length(dd); vec2 dn=dd/max(len,1e-4), n=vec2(-dn.y,dn.x);
    float g=clamp(uRed*1.3-sd*.3,0.,1.);
    float s=sin(3.14159*t);
    float w=(sin(t*5.+sd*20.+uT*.6)*.06+sin(t*12.+sd*7.-uT)*.022+(fract(sd*91.)-.5)*.05)*len*s;
    p=C.xy+dd*t+n*w;
    float se=exp(-pow((t-fract(uT*.16+sd*2.))*10.,2.));
    a=(.07+se*.7)*min(vis,uV[cj])*step(t,g)*(.6+.4*s);
    vB=.4;
    if(uKind>.5){ a=se*min(vis,uV[cj])*step(t,g); gl_PointSize=(2.+se*2.)*uDpr; }
  }
  vA=a*uLuz;
  gl_Position=vec4(p.x/uAsp,p.y,0.,1.);
}`;

const FS = `
precision highp float;
uniform float uKind; varying float vA; varying float vB;
void main(){
  vec3 M=${MENTA};
  vec3 col=mix(vec3(.86,1.,.95),M,smoothstep(.0,.32,vB));
  float a=vA;
  if(uKind>.5){
    vec2 q=gl_PointCoord-.5; float r=length(q);
    if(uKind>1.5){ a*=exp(-r*r*16.)*.9+exp(-r*r*120.)*.5; col=mix(M,vec3(.92,1.,.97),.45); }
    else { a*=smoothstep(.5,.1,r); col=vec3(.9,1.,.96); }
  }
  gl_FragColor=vec4(col*a,a);
}`;

/* el núcleo: un brillo alargado (fondo de tinta + resplandor), sin bordes */
const VS_N = `attribute vec2 aP; varying vec2 vP; void main(){ vP=aP; gl_Position=vec4(aP,0.,1.); }`;
const FS_N = `
precision highp float;
uniform float uAsp, uLuz, uEsc, uPulso, uT;
uniform vec3 uN[${MAX}]; uniform float uV[${MAX}];
varying vec2 vP;
void main(){
  vec2 p=vec2(vP.x*uAsp,vP.y);
  float g=0., h=0.;
  for(int i=0;i<${MAX};i++){
    vec2 d=p-uN[i].xy; float s=uN[i].z*mix(1.,uEsc,.4);
    d.y*=.72; d.x*=1.05;
    float r=dot(d,d)/(s*s);
    g+=uV[i]*exp(-r*38.)*(1.+.12*sin(uT*1.3+float(i)));
    h+=uV[i]*exp(-r*5.)*.16;
  }
  vec3 M=${MENTA};
  g=g*1.25/(1.+g*.9);
  vec3 col=vec3(.039)+M*h*(.9+uPulso*.5)+mix(M,vec3(.95,1.,.98),.6)*g*(1.+uPulso*.6);
  gl_FragColor=vec4(col*min(uLuz,1.4)+vec3(.039)*(1.-min(uLuz,1.)),1.);
}`;

export function neurona(canvas, o = {}) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const movil = Math.min(innerWidth, innerHeight) < 700 || innerWidth < 760;
  const HILOS = o.hilos || (movil ? 230 : 440), SEG = 30, DPR = Math.min(devicePixelRatio || 1, o.dpr || 1.5);

  const prog = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, src]) => {
      const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  const P = prog(VS, FS), PN = prog(VS_N, FS_N);

  /* núcleos y su tamaño */
  let asp = 1;
  const lista = () => (typeof o.nucleos === 'function' ? o.nucleos(asp) : (o.nucleos || [[0, 0, 1]])).slice(0, MAX);
  let nuc = lista();
  const u = { luz: o.luz ?? 1, crece: o.crece ?? 1, red: o.red ?? 0, esc: o.esc ?? 1, pulso: 0, ver: Array.from({ length: MAX }, (_, i) => (i < nuc.length ? (o.ver ? o.ver[i] ?? 1 : 1) : 0)) };
  const puentes = o.puentes || [];

  /* geometría: hilos (líneas), puntas (puntos), sinapsis (puntos grandes) y puentes */
  let s = 20261208;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pesos = nuc.map((n) => n[2]), suma = pesos.reduce((a, b) => a + b, 0);
  const lin = [], pun = [], sin = [];
  nuc.forEach((n, ci) => {
    const k = Math.max(24, Math.round(HILOS * pesos[ci] / suma));
    for (let h = 0; h < k; h++) {
      const ang = rnd() * Math.PI * 2, L = .22 + Math.pow(rnd(), 1.7) * .8, sd = rnd();
      for (let j = 0; j < SEG; j++) {
        lin.push(ang, L, sd, ci, j / SEG, 0, 0, 0);
        lin.push(ang, L, sd, ci, (j + 1) / SEG, 0, 0, 0);
      }
      pun.push(ang, L, sd, ci, 1, 0, 0, 0);
      if (rnd() < .05) sin.push(ang, L * (.7 + rnd() * .3), sd, ci, 1, 0, 0, 0);
    }
  });
  puentes.forEach(([a, b]) => {
    for (let h = 0; h < 5; h++) {
      const sd = rnd();
      for (let j = 0; j < SEG; j++) {
        lin.push(0, 0, sd, a, j / SEG, b, 1, 0);
        lin.push(0, 0, sd, a, (j + 1) / SEG, b, 1, 0);
      }
      pun.push(0, 0, sd, a, .5, b, 1, 0);
    }
  });
  const buf = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 8 }; };
  const B = { lin: buf(lin), pun: buf(pun), sin: buf(sin) };
  const pantalla = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pantalla); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const loc = (p, nombres) => Object.fromEntries(nombres.map((k) => [k, gl.getUniformLocation(p, k)]));
  const U = loc(P, ['uT', 'uAsp', 'uCrece', 'uEsc', 'uRed', 'uLuz', 'uPulso', 'uKind', 'uDpr', 'uN', 'uV']);
  const UN = loc(PN, ['uT', 'uAsp', 'uLuz', 'uEsc', 'uPulso', 'uN', 'uV']);
  const aA = gl.getAttribLocation(P, 'aA'), aB = gl.getAttribLocation(P, 'aB'), aP = gl.getAttribLocation(PN, 'aP');

  /* tamaño */
  let W = 1, H = 1;
  const medir = () => {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    W = Math.round(w * DPR); H = Math.round(h * DPR);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    asp = w / h; nuc = lista();
  };
  const ro = new ResizeObserver(medir); ro.observe(canvas); medir();

  /* el cursor mueve el núcleo principal muy poco */
  const pt = { x: 0, y: 0, tx: 0, ty: 0 };
  const mover = (e) => { if (e.pointerType !== 'mouse') return; pt.tx = (e.clientX / innerWidth - .5) * 2; pt.ty = (e.clientY / innerHeight - .5) * 2; };
  if (o.cursor !== false) addEventListener('pointermove', mover, { passive: true });

  const extra = Array.from({ length: MAX }, () => [0, 0]);
  const datosN = new Float32Array(MAX * 3), datosV = new Float32Array(MAX);

  let visible = true, vivo = true, t = 0, antes = performance.now(), raf = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '120px 0px' }); io.observe(canvas);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function dibujar(ahora) {
    if (!vivo) return;
    raf = requestAnimationFrame(dibujar);
    const dt = Math.min(.1, (ahora - antes) / 1000); antes = ahora;
    if (!visible || document.hidden) return;
    if (W <= 2) medir();
    t += quieto ? 0 : dt;
    pt.x += (pt.tx - pt.x) * Math.min(1, dt * 2.5); pt.y += (pt.ty - pt.y) * Math.min(1, dt * 2.5);
    u.pulso = Math.max(0, u.pulso - dt * .9);
    for (let i = 0; i < MAX; i++) {
      const n = nuc[i] || [0, 0, 0], m = i === 0 ? .06 : .02;
      datosN[i * 3] = n[0] + extra[i][0] + pt.x * m; datosN[i * 3 + 1] = n[1] + extra[i][1] - pt.y * m; datosN[i * 3 + 2] = n[2];
      datosV[i] = nuc[i] ? u.ver[i] : 0;
    }
    gl.viewport(0, 0, W, H);
    /* fondo y núcleos */
    gl.disable(gl.BLEND);
    gl.useProgram(PN);
    gl.uniform1f(UN.uT, t); gl.uniform1f(UN.uAsp, asp); gl.uniform1f(UN.uLuz, u.luz); gl.uniform1f(UN.uEsc, u.esc); gl.uniform1f(UN.uPulso, u.pulso);
    gl.uniform3fv(UN.uN, datosN); gl.uniform1fv(UN.uV, datosV.map((v) => v * Math.min(1, u.crece * 3)));
    gl.bindBuffer(gl.ARRAY_BUFFER, pantalla); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(aP);
    /* hilos, puntas y sinapsis: luz que se suma */
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uCrece, u.crece); gl.uniform1f(U.uEsc, u.esc); gl.uniform1f(U.uRed, u.red);
    gl.uniform1f(U.uLuz, u.luz); gl.uniform1f(U.uPulso, u.pulso); gl.uniform1f(U.uDpr, DPR);
    gl.uniform3fv(U.uN, datosN); gl.uniform1fv(U.uV, datosV);
    gl.enableVertexAttribArray(aA); gl.enableVertexAttribArray(aB);
    const pasar = (k, modo, kind) => {
      if (!B[k].n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, B[k].b);
      gl.vertexAttribPointer(aA, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(aB, 4, gl.FLOAT, false, 32, 16);
      gl.uniform1f(U.uKind, kind); gl.drawArrays(modo, 0, B[k].n);
    };
    pasar('lin', gl.LINES, 0); pasar('pun', gl.POINTS, 1); pasar('sin', gl.POINTS, 2);
  }
  raf = requestAnimationFrame(dibujar);

  return {
    u,
    mover(i, x, y) { extra[i][0] = x - (nuc[i] ? nuc[i][0] : 0); extra[i][1] = y - (nuc[i] ? nuc[i][1] : 0); },
    aspecto: () => asp,
    pulsar(v = 1) { u.pulso = Math.max(u.pulso, v); },
    parar() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', mover); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); },
  };
}
