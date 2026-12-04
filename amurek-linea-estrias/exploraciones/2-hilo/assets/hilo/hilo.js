/* =========================================================
   AMUREK · el hilo
   La línea gráfica de la web: rectas y arcos de radio constante (la geometría del
   logotipo), llevados a tres dimensiones. Un material de esmalte brillante, que se
   dibuja, se conecta desde sus sinapsis y deja pasar pulsos.
   ========================================================= */
import * as THREE from 'three';

export const TINTA = '#0A0A0A', PAPEL = '#F5F5F3', MENTA = '#74EDC0', PROFUNDA = '#0B5C45';

export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
export const entre = (v, a, b) => suave((v - a) / (b - a));
export const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const azar = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* puntos de paso → camino con esquinas redondeadas, muestreado a distancias iguales */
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

/* vuelve a muestrear una línea: por distancia (cada) o en una cantidad fija (n puntos) */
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

/* ---------- tubo que se puede volver a calcular cada cuadro ---------- */
export function tubo(pts, radio, lados = 14) {
  const n = pts.length, pos = new Float32Array(n * (lados + 1) * 3), nor = new Float32Array(n * (lados + 1) * 3), u = new Float32Array(n * (lados + 1)), idx = [];
  for (let i = 0; i < n; i++) for (let k = 0; k <= lados; k++) {
    u[i * (lados + 1) + k] = i / (n - 1);
    if (i < n - 1 && k < lados) { const p = i * (lados + 1) + k, q = p + lados + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aU', new THREE.BufferAttribute(u, 1)); g.setIndex(idx);
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), v = new THREE.Vector3();
  g.armar = (p) => {
    for (let i = 0; i < n; i++) {
      T.subVectors(p[Math.min(n - 1, i + 1)], p[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-10) T.set(0, 0, 1); T.normalize();
      if (!i) { N.set(0, 1, 0); if (Math.abs(T.y) > .9) N.set(1, 0, 0); }
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-8) { N.set(1, 0, 0).addScaledVector(T, -T.x); } N.normalize(); B.crossVectors(T, N);
      for (let k = 0; k <= lados; k++) {
        const a = k / lados * Math.PI * 2, o = (i * (lados + 1) + k) * 3;
        v.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
        nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z;
        pos[o] = p[i].x + v.x * radio; pos[o + 1] = p[i].y + v.y * radio; pos[o + 2] = p[i].z + v.z * radio;
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  };
  g.armar(pts); g.computeBoundingSphere();
  return g;
}

const VERT = `attribute float aU; uniform float uGordo; varying float vU; varying vec3 vN, vP;
void main(){ vU = aU; vec4 mv = modelViewMatrix * vec4(position + normal * uGordo, 1.0); vP = mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform float uCabeza, uCola, uCon, uFilo, uSentido, uT, uPulso, uFrec, uCerca, uLejos, uCarga, uPegado;
uniform vec3 uBase, uLuz, uNiebla; varying float vU; varying vec3 vN, vP;
void main(){
  if (vU > uCabeza || vU < uCola) discard;
  float lado = uSentido > 0.0 ? 1.0 - vU : vU;
  float con = uCon <= 0.0 ? 0.0 : 1.0 - smoothstep(uCon * (1.0 + uFilo) - uFilo, uCon * (1.0 + uFilo), lado);
  vec3 base = mix(uBase, uLuz, con);
  vec3 N = normalize(vN), V = normalize(-vP);
  float d = max(dot(N, normalize(vec3(-.4, .78, .5))), 0.0);
  vec3 c = base * (.24 + .76 * d);
  vec3 R = reflect(-V, N);
  float caja = smoothstep(.5, .78, R.y) * (1.0 - smoothstep(.84, .99, R.y));
  float chispa = pow(max(dot(R, normalize(vec3(.75, .15, .62))), 0.0), 38.0);
  float borde = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  c += vec3(.9, .94, .92) * (caja * .3 + chispa * .55) * (.4 + .6 * con);
  c += mix(vec3(.2, .23, .22), uLuz, con) * borde * .6;
  float onda = fract(lado * uFrec - uT * (.42 + uCarga * 1.6));
  float pulso = smoothstep(.8, .97, onda) * (1.0 - smoothstep(.97, 1.0, onda));
  c = mix(c, vec3(.86, 1.0, .94), pulso * con * uPulso);
  c = mix(c, uNiebla, smoothstep(uCerca, uLejos, -vP.z));
  c = mix(uNiebla, c, .16 + .84 * smoothstep(uPegado * .45, uPegado, -vP.z));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

/* uniformes compartidos por todos los hilos de una escena */
export const ambiente = () => ({ uPegado: { value: .01 }, uT: { value: 0 }, uCerca: { value: 14 }, uLejos: { value: 46 }, uNiebla: { value: new THREE.Color('#0b0c0c') }, uCarga: { value: 0 }, uGordo: { value: 0 } });
export function esmalte(comun, { base = '#2b302e', luz = MENTA, con = 0, filo = .08, sentido = -1, pulso = .85, frec = 3, gordo = null } = {}) {
  const u = { ...comun, uCabeza: { value: 1 }, uCola: { value: -1 }, uCon: { value: con }, uFilo: { value: filo }, uSentido: { value: sentido }, uPulso: { value: pulso }, uFrec: { value: frec },
    uBase: { value: new THREE.Color(base) }, uLuz: { value: new THREE.Color(luz) } };
  if (gordo) u.uGordo = gordo;
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG });
}

/* resplandor suave para sinapsis y puntas */
let _halo;
export function halo() {
  if (_halo) return _halo;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.28, 'rgba(255,255,255,.34)'); g.addColorStop(.62, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _halo = new THREE.CanvasTexture(c); return _halo;
}

/* sinapsis: el punto de la marca, con un anillo que se abre cuando se enciende */
export function sinapsis(radio, color = MENTA) {
  const g = new THREE.Group();
  const bola = new THREE.Mesh(new THREE.SphereGeometry(radio, 32, 22), new THREE.MeshBasicMaterial({ color: new THREE.Color('#303634') }));
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: new THREE.Color(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  const anillo = new THREE.Mesh(new THREE.RingGeometry(.955, 1, 72), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide }));
  aura.scale.setScalar(radio * 8); g.add(bola, aura, anillo);
  const apagado = new THREE.Color('#303634'), vivo = new THREE.Color(color);
  let onda = 9, antes = false;
  g.latir = (encendida, dt, cam, t, fuerza = 1) => {
    if (encendida && !antes) onda = 0; antes = encendida; onda += dt;
    bola.material.color.lerp(encendida ? vivo : apagado, Math.min(1, dt * 7));
    aura.material.opacity += ((encendida ? .34 * fuerza + .06 * Math.sin(t * 2.4) : 0) - aura.material.opacity) * Math.min(1, dt * 5);
    const k = lim(onda / 1.15); anillo.visible = k < 1; anillo.material.opacity = (1 - k) * .65; anillo.scale.setScalar(radio * (1.3 + (1 - Math.pow(1 - k, 3)) * 2.5));
    anillo.quaternion.copy(cam.quaternion);
    bola.scale.setScalar(1 + (1 - lim(onda / .5)) * .45);
  };
  return g;
}
