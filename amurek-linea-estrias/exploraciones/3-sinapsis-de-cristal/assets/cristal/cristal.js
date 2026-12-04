/* =========================================================
   AMUREK · sinapsis de cristal
   La línea gráfica en un solo material: la curva del logotipo (rectas y arcos de
   radio constante) hecha de vidrio acanalado que refracta la seda de la web;
   sinapsis como esferas de cristal; filamentos neuronales que brotan cuando dos
   ideas se conectan; y un cristal facetado que es la idea.
   Los colores se calculan en espacio de pantalla, igual que la seda.
   ========================================================= */
import * as THREE from 'three';
import SEDA from './seda.glsl.js';

export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
export const entre = (v, a, b) => suave((v - a) / (b - a));
export const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const azar = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
export const MENTA = '#74EDC0', PAPEL = '#F5F5F3', PROFUNDA = '#0B5C45', TINTA = '#0A0A0A', AGUA = '#6fd6f2', LILA = '#a794ff', BRASA = '#ffc08a';

/* ---------- la geometría del logotipo llevada al espacio ---------- */
export function camino(paso, radio, cada = .14) {
  const P = paso.map((p) => (p.isVector3 ? p.clone() : new THREE.Vector3(...p))), fino = [P[0].clone()];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Vector3();
  for (let i = 1; i < P.length - 1; i++) {
    const largoA = P[i].distanceTo(P[i - 1]), largoB = P[i + 1].distanceTo(P[i]);
    a.subVectors(P[i], P[i - 1]).normalize(); b.subVectors(P[i + 1], P[i]).normalize();
    const cos = lim(a.dot(b), -1, 1), ang = Math.acos(cos);
    if (ang < .01 || ang > 3.1) { fino.push(P[i].clone()); continue; }
    const tg = Math.tan(ang / 2), t = Math.min(radio * tg, i > 1 ? largoA / 2 : largoA, i < P.length - 2 ? largoB / 2 : largoB), r = t / tg;
    S.copy(P[i]).addScaledVector(a, -t); n.copy(b).addScaledVector(a, -cos).normalize(); C.copy(S).addScaledVector(n, r);
    const m = Math.max(6, Math.ceil(ang * r / cada));
    for (let k = 0; k <= m; k++) { const f = ang * k / m; fino.push(C.clone().addScaledVector(n, -r * Math.cos(f)).addScaledVector(a, r * Math.sin(f))); }
  }
  fino.push(P[P.length - 1].clone());
  return repartir(fino, null, cada);
}
export function repartir(linea, n, cada = .14) {
  const ac = [0]; for (let i = 1; i < linea.length; i++) ac.push(ac[i - 1] + linea[i].distanceTo(linea[i - 1]));
  const L = ac[ac.length - 1], N = n ? n - 1 : Math.max(2, Math.ceil(L / cada)), out = [];
  let j = 1;
  for (let k = 0; k <= N; k++) {
    const s = L * k / N; while (j < linea.length - 1 && ac[j] < s) j++;
    const d = ac[j] - ac[j - 1] || 1; out.push(linea[j - 1].clone().lerp(linea[j], lim((s - ac[j - 1]) / d)));
  }
  out.largo = L; return out;
}

/* ---------- listón: sección ovalada que gira suavemente a lo largo del camino ---------- */
export function liston(pts, ancho, grosor, { torsion = 0, fase = 0, lados = 28 } = {}) {
  const n = pts.length, V = (lados + 1) * n;
  const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), tan = new Float32Array(V * 3), au = new Float32Array(V), aa = new Float32Array(V), idx = [];
  for (let i = 0; i < n; i++) for (let k = 0; k <= lados; k++) {
    const o = i * (lados + 1) + k; au[o] = i / (n - 1); aa[o] = k / lados * Math.PI * 2;
    if (i < n - 1 && k < lados) { const q = o + lados + 1; idx.push(o, q, o + 1, o + 1, q, q + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tan, 3));
  g.setAttribute('aU', new THREE.BufferAttribute(au, 1)); g.setAttribute('aA', new THREE.BufferAttribute(aa, 1)); g.setIndex(idx);
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), v = new THREE.Vector3();
  g.armar = (p) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      if (i) s += p[i].distanceTo(p[i - 1]);
      T.subVectors(p[Math.min(n - 1, i + 1)], p[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-10) T.set(0, 0, 1); T.normalize();
      if (!i) { N.set(0, 0, 1); if (Math.abs(T.z) > .9) N.set(0, 1, 0); }
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-8) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); B.crossVectors(T, N);
      const g2 = fase + torsion * s, cg = Math.cos(g2), sg = Math.sin(g2);
      X.copy(B).multiplyScalar(cg).addScaledVector(N, sg); Y.copy(N).multiplyScalar(cg).addScaledVector(B, -sg);
      for (let k = 0; k <= lados; k++) {
        const o = (i * (lados + 1) + k) * 3, a = k / lados * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
        pos[o] = p[i].x + X.x * c * ancho + Y.x * d * grosor; pos[o + 1] = p[i].y + X.y * c * ancho + Y.y * d * grosor; pos[o + 2] = p[i].z + X.z * c * ancho + Y.z * d * grosor;
        v.copy(X).multiplyScalar(c / ancho).addScaledVector(Y, d / grosor).normalize(); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z;
        v.copy(X).multiplyScalar(-d * ancho).addScaledVector(Y, c * grosor).normalize(); tan[o] = v.x; tan[o + 1] = v.y; tan[o + 2] = v.z;
      }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.aT.needsUpdate = true;
  };
  g.armar(pts); g.computeBoundingSphere();
  return g;
}

/* ---------- el cristal ---------- */
const VERT = `attribute float aU, aA; attribute vec3 aT; uniform float uGordo; varying float vU, vA; varying vec3 vN, vT, vP;
void main(){ vU = aU; vA = aA; vec4 mv = modelViewMatrix * vec4(position + normal * uGordo, 1.0); vP = mv.xyz; vN = normalMatrix * normal; vT = normalMatrix * aT; gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform sampler2D uFondo; uniform vec2 uPantalla;
uniform float uCabeza, uCola, uCon, uFilo, uSentido, uT, uPulso, uFrec, uCarga, uEstrias, uNucleo, uCerca, uLejos, uPegado, uIris, uFuerza;
uniform vec3 uLuz; varying float vU, vA; varying vec3 vN, vT, vP;
vec3 iris(float x){ return vec3(.40,.70,.70) + vec3(.40,.30,.32) * cos(6.2831 * (x + vec3(.62,.30,.44))); }
/* el estudio que se refleja y se ve a través del vidrio: cajas de luz y rebotes de color */
vec3 estudio(vec3 d){
  float x = d.x, y = d.y;
  vec3 c = vec3(.010,.016,.017);
  c += vec3(.92,.97,1.0) * smoothstep(.46,.60,y) * (1.0 - smoothstep(.70,.93,y)) * 1.05;
  c += vec3(1.0) * exp(-pow((x - .76) * 12.0, 2.0)) * smoothstep(-.75,.15,y) * 1.2;
  c += vec3(.62,.90,1.0) * exp(-pow((x + .66) * 8.0, 2.0)) * .62;
  c += vec3(.455,.929,.753) * smoothstep(.22,.96,-y) * .82;
  c += vec3(.62,.48,1.0) * exp(-pow((x + .22) * 4.6, 2.0) - pow((y + .12) * 6.5, 2.0)) * .55;
  c += vec3(1.0,.74,.50) * exp(-pow((x - .36) * 7.0, 2.0) - pow((y + .56) * 7.5, 2.0)) * .45;
  c += vec3(1.0) * exp(-pow((x - .12) * 22.0, 2.0)) * smoothstep(.1,.45,y) * .5;
  return c;
}
void main(){
  if (vU > uCabeza || vU < uCola) discard;
  float lado = uSentido > 0.0 ? 1.0 - vU : vU;
  float con = uCon <= 0.0 ? 0.0 : 1.0 - smoothstep(uCon * (1.0 + uFilo) - uFilo, uCon * (1.0 + uFilo), lado);
  vec3 N = normalize(vN);
  if (uEstrias > 0.0) N = normalize(N + normalize(vT) * sin(vA * 17.0) * uEstrias);
  vec3 V = normalize(-vP);
  float nv = clamp(dot(N, V), 0.0, 1.0), borde = 1.0 - nv;
  vec2 uv = gl_FragCoord.xy / uPantalla, des = N.xy * (.05 + .11 * borde);
  vec3 atras = vec3(texture2D(uFondo, uv - des * .84).r, texture2D(uFondo, uv - des).g, texture2D(uFondo, uv - des * 1.2).b);
  vec3 rR = refract(-V, N, 1.0 / 1.38), rG = refract(-V, N, 1.0 / 1.48), rB = refract(-V, N, 1.0 / 1.60);
  vec3 dentro = vec3(estudio(normalize(rR + N * 1.28)).r, estudio(normalize(rG + N * 1.28)).g, estudio(normalize(rB + N * 1.28)).b);
  vec3 reflejo = estudio(reflect(-V, N));
  vec3 cuerpo = atras * 1.3 + dentro * .40 + vec3(.012,.022,.020);
  cuerpo *= mix(vec3(.92,.97,.96), uLuz * 1.14, con * .78);
  cuerpo += uLuz * con * (.2 + .54 * pow(nv, 2.2)) * uFuerza;
  float onda = fract(lado * uFrec - uT * (.40 + uCarga * 1.7));
  float pulso = smoothstep(.76, .96, onda) * (1.0 - smoothstep(.96, 1.0, onda));
  cuerpo += mix(uLuz, vec3(1.0), .6) * pulso * con * uPulso * (.28 + .72 * nv);
  float fres = .045 + .955 * pow(borde, 3.2);
  vec3 c = mix(cuerpo, reflejo * 1.28, fres) + reflejo * mix(vec3(.2), uLuz * .24, con * .7);
  c += iris(nv * 1.25 + vU * 2.4 + uT * .028) * pow(borde, 1.7) * uIris;
  c += vec3(.82,1.0,.94) * pow(borde, 6.5) * .5;
  c += uLuz * uNucleo * pow(nv, 4.0) * .95 + vec3(1.0) * uNucleo * pow(nv, 20.0) * .85;
  c = mix(c, atras, smoothstep(uCerca, uLejos, -vP.z) * .9);
  c = mix(atras, c, .24 + .76 * smoothstep(uPegado * .45, uPegado, -vP.z));
  gl_FragColor = vec4(c, 1.0);
}`;

export const ambiente = (fondo) => ({
  uT: { value: 0 }, uCarga: { value: 0 }, uCerca: { value: 18 }, uLejos: { value: 52 }, uPegado: { value: .01 }, uGordo: { value: 0 },
  uFondo: { value: fondo.textura }, uPantalla: { value: fondo.pantalla }
});
export function cristal(comun, { luz = MENTA, con = 0, filo = .08, sentido = -1, pulso = .9, frec = 3, estrias = .13, nucleo = 0, iris = .55, fuerza = 1, gordo = null } = {}) {
  const u = { ...comun, uCabeza: { value: 1 }, uCola: { value: -1 }, uCon: { value: con }, uFilo: { value: filo }, uSentido: { value: sentido }, uPulso: { value: pulso }, uFrec: { value: frec },
    uEstrias: { value: estrias }, uNucleo: { value: nucleo }, uIris: { value: iris }, uFuerza: { value: fuerza }, uLuz: { value: rgb(luz) } };
  if (gordo) u.uGordo = gordo;
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG });
}

/* ---------- la seda, en el mismo lienzo, para que el cristal la refracte ---------- */
export function fondo(R, { escala = .34 } = {}) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, stencilBuffer: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new THREE.Scene();
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const u = { uRes: { value: new THREE.Vector2(4, 4) }, uT: { value: 8 }, uMouse: { value: new THREE.Vector2(.6, .5) }, uNarrow: { value: 0 } };
  const seda = new THREE.Mesh(tri, new THREE.RawShaderMaterial({ vertexShader: 'attribute vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: SEDA, uniforms: u, depthTest: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  seda.frustumCulled = false; esc.add(seda);
  const pantalla = new THREE.Vector2(4, 4), color = new THREE.Color(), tinta = new THREE.Color().setRGB(10 / 255, 10 / 255, 10 / 255, THREE.LinearSRGBColorSpace);
  const cuadro = new THREE.Mesh(tri, new THREE.ShaderMaterial({ uniforms: { uMapa: { value: rt.texture }, uK: { value: .55 } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D uMapa;uniform float uK;varying vec2 vUv;void main(){vec3 s=texture2D(uMapa,vUv).rgb;gl_FragColor=vec4(mix(vec3(.039),s,uK),1.);}' }));
  cuadro.frustumCulled = false; cuadro.renderOrder = -100;
  return {
    textura: rt.texture, pantalla, cuadro, intensidad: cuadro.material.uniforms.uK,
    medir() { R.getDrawingBufferSize(pantalla); const w = Math.max(4, Math.round(pantalla.x / R.getPixelRatio() * escala)), h = Math.max(4, Math.round(pantalla.y / R.getPixelRatio() * escala)); rt.setSize(w, h); u.uRes.value.set(w, h); u.uNarrow.value = w < h * .9 ? 1 : 0; },
    pintar(t, mx = .6, my = .5) {
      u.uT.value = t; u.uMouse.value.set(mx, my);
      const alfa = R.getClearAlpha(); R.getClearColor(color);
      R.setRenderTarget(rt); R.setClearColor(tinta, 1); R.clear(); R.render(esc, cam); R.setRenderTarget(null); R.setClearColor(color, alfa);
    },
    soltar() { rt.dispose(); tri.dispose(); seda.material.dispose(); cuadro.material.dispose(); }
  };
}

/* ---------- filamentos neuronales: fibras de luz que brotan, con una cuenta en la punta ---------- */
let _gota;
export function gota() {
  if (_gota) return _gota;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.62)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _gota = new THREE.CanvasTexture(c); return _gota;
}
const TONOS = [MENTA, AGUA, MENTA, LILA, '#2fbf91', PAPEL, MENTA, BRASA];
/* un manojo que brota de un centro en todas direcciones, cada fibra a su manera */
export function brote(rnd, { n = 30, radio = 2.4, nace = .3, plano = .65, pasos = 22 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2 + rnd() * .7, z = (rnd() - .5) * 2 * plano, d = new THREE.Vector3(Math.cos(a), Math.sin(a), z).normalize();
    const lado = new THREE.Vector3(-d.y, d.x, (rnd() - .5)).normalize(), L = radio * (.45 + rnd() * .6), curva = (rnd() - .5) * 1.1, sube = (rnd() - .3) * .55;
    const p0 = d.clone().multiplyScalar(nace), p1 = d.clone().multiplyScalar(L * .5).addScaledVector(lado, curva * L * .55), p2 = d.clone().multiplyScalar(L).addScaledVector(lado, curva * L * .16);
    p2.y += sube * L * .4;
    return new THREE.QuadraticBezierCurve3(p0, p1, p2).getPoints(pasos);
  });
}
export function filamentos(comun, curvas, rnd, { ancho = 1.7, cuentas = true, tam = .17 } = {}) {
  const pos = [], sig = [], lado = [], au = [], sem = [], col = [], idx = [], puntas = [], pcol = [], psem = [];
  let base = 0;
  curvas.forEach((c, j) => {
    const s = rnd(), t = rgb(TONOS[j % TONOS.length]), n = c.length;
    for (let i = 0; i < n; i++) {
      const p = c[i], q = i < n - 1 ? c[i + 1] : p.clone().multiplyScalar(2).sub(c[i - 1]);
      for (const l of [-1, 1]) { pos.push(p.x, p.y, p.z); sig.push(q.x, q.y, q.z); lado.push(l); au.push(i / (n - 1)); sem.push(s); col.push(t.x, t.y, t.z); }
      if (i < n - 1) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    base += n * 2; const f = c[n - 1]; puntas.push(f.x, f.y, f.z); pcol.push(t.x, t.y, t.z); psem.push(s);
  });
  const at = (a, n) => new THREE.Float32BufferAttribute(a, n);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', at(pos, 3)); g.setAttribute('aSig', at(sig, 3)); g.setAttribute('aLado', at(lado, 1)); g.setAttribute('aU', at(au, 1)); g.setAttribute('aS', at(sem, 1)); g.setAttribute('aC', at(col, 3)); g.setIndex(idx);
  const u = { uT: comun.uT, uCarga: comun.uCarga, uPantalla: comun.uPantalla, uCrece: { value: 0 }, uFuerza: { value: 1 }, uAncho: { value: ancho * Math.min(devicePixelRatio || 1, 1.8) }, uMapa: { value: gota() }, uTam: { value: tam }, uAlto: { value: 600 } };
  const grupo = new THREE.Group();
  const fibras = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aSig, aC; attribute float aLado, aU, aS; uniform vec2 uPantalla; uniform float uAncho, uT; varying float vU, vS, vL; varying vec3 vC;
      void main(){ vU = aU; vS = aS; vL = aLado; vC = aC;
        vec3 mece = vec3(sin(uT * .9 + aS * 19.0), cos(uT * .7 + aS * 31.0), sin(uT * .6 + aS * 7.0)) * .09 * aU * aU;
        vec4 a = projectionMatrix * modelViewMatrix * vec4(position + mece, 1.0), b = projectionMatrix * modelViewMatrix * vec4(aSig + mece, 1.0);
        vec2 d = (b.xy / b.w - a.xy / a.w) * uPantalla; d = d / max(length(d), 1e-5);
        a.xy += vec2(-d.y, d.x) * aLado * uAncho * (1.0 - aU * .6) / uPantalla * a.w * 2.0; gl_Position = a; }`,
    fragmentShader: `uniform float uCrece, uT, uFuerza, uCarga; varying float vU, vS, vL; varying vec3 vC;
      void main(){ float g = clamp(uCrece * 1.45 - vS * .45, 0.0, 1.0); if (vU > g) discard;
        float suave = 1.0 - abs(vL); float onda = fract(vU * 1.3 - uT * (.45 + uCarga) + vS * 9.0);
        float pulso = smoothstep(.82, .98, onda) * (1.0 - smoothstep(.98, 1.0, onda));
        vec3 c = mix(vec3(.455,.929,.753), vC, smoothstep(.1, .85, vU));
        float a = (.2 + .42 * vU + pulso * .85) * (.35 + .65 * smoothstep(0.0, .6, suave + .25)) * uFuerza;
        gl_FragColor = vec4(c + pulso * .45, a); }` }));
  fibras.frustumCulled = false; grupo.add(fibras);
  if (cuentas) {
    const p = new THREE.BufferGeometry(); p.setAttribute('position', at(puntas, 3)); p.setAttribute('aC', at(pcol, 3)); p.setAttribute('aS', at(psem, 1));
    const pm = new THREE.Points(p, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aC; attribute float aS; uniform float uT, uCrece, uTam, uAlto; varying vec3 vC; varying float vA;
        void main(){ vC = aC; vec3 mece = vec3(sin(uT * .9 + aS * 19.0), cos(uT * .7 + aS * 31.0), sin(uT * .6 + aS * 7.0)) * .09;
          float g = clamp(uCrece * 1.45 - aS * .45, 0.0, 1.0); vA = smoothstep(.9, 1.0, g) * (.72 + .28 * sin(uT * 2.2 + aS * 40.0));
          vec4 mv = modelViewMatrix * vec4(position + mece, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = uTam * (.6 + aS * .8) * uAlto * projectionMatrix[1][1] / max(-mv.z, 1.0) * length(modelMatrix[0].xyz); }`,
      fragmentShader: `uniform sampler2D uMapa; uniform float uFuerza; varying vec3 vC; varying float vA;
        void main(){ float a = texture2D(uMapa, gl_PointCoord).a; gl_FragColor = vec4(mix(vC, vec3(1.0), pow(a, 3.0)), a * vA * uFuerza); }` }));
    pm.frustumCulled = false; grupo.add(pm);
  }
  grupo.u = u;
  return grupo;
}

/* ---------- sinapsis: esfera de cristal que se enciende por dentro y abre un anillo ---------- */
export function orbe(comun, radio, { luz = MENTA, iris = .8 } = {}) {
  const g = new THREE.Group();
  const bola = new THREE.Mesh(new THREE.SphereGeometry(radio, 48, 32), cristal(comun, { luz, estrias: 0, iris, pulso: 0, con: 0 }));
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: gota(), color: new THREE.Color(luz), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  aura.scale.setScalar(radio * 5.6);
  const anillo = new THREE.Mesh(new THREE.RingGeometry(.965, 1, 72), new THREE.MeshBasicMaterial({ color: new THREE.Color(luz), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, side: THREE.DoubleSide }));
  g.add(bola, aura, anillo);
  let onda = 9, antes = false, v = 0;
  g.latir = (encendida, dt, cam, t, fuerza = 1) => {
    if (encendida && !antes) onda = 0; antes = encendida; onda += dt;
    v += ((encendida ? 1 : 0) - v) * Math.min(1, dt * 4.5);
    bola.material.uniforms.uNucleo.value = v * (.6 + .1 * Math.sin(t * 2.3)) * fuerza; bola.material.uniforms.uCon.value = v * 1.2; bola.material.uniforms.uFuerza.value = .62;
    aura.material.opacity = v * .3 * fuerza;
    const k = lim(onda / 1.2); anillo.visible = k < 1; anillo.material.opacity = (1 - k) * .55; anillo.scale.setScalar(radio * (1.2 + (1 - Math.pow(1 - k, 3)) * 2.6)); anillo.quaternion.copy(cam.quaternion);
    bola.scale.setScalar(1 + (1 - lim(onda / .55)) * .28);
  };
  return g;
}
/* la idea: un cristal facetado con luz adentro */
export function nucleo(comun, radio) {
  const g = new THREE.Group();
  const caras = new THREE.IcosahedronGeometry(radio, 1); caras.computeVertexNormals();
  const fuera = new THREE.Mesh(caras, cristal(comun, { estrias: 0, iris: 1.05, pulso: 0, con: 0, luz: MENTA }));
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: gota(), color: new THREE.Color(MENTA), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: .2 }));
  aura.scale.setScalar(radio * 4.4);
  const dentro = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(radio * 1.004, 1)), new THREE.LineBasicMaterial({ color: 0xcffbe9, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(fuera, dentro, aura);
  g.latir = (v, t) => { fuera.material.uniforms.uNucleo.value = v * (.3 + .06 * Math.sin(t * 1.9)); fuera.material.uniforms.uCon.value = .12 + v * .5; fuera.material.uniforms.uFuerza.value = .5; aura.material.opacity = .08 + v * .18; dentro.material.opacity = .16 + v * .2; fuera.rotation.set(t * .13, t * .19, 0); dentro.rotation.copy(fuera.rotation); };
  return g;
}
