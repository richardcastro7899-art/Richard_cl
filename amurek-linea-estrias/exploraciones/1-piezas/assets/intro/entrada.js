/* =========================================================
   AMUREK · entrada «las piezas» (hilo, masa y vacío)
   Veinticuatro piezas, cada una a su ritmo. Con el scroll encajan desde dos
   puntos de partida (menta y papel) hasta cerrar un solo recorrido alrededor
   de un vacío. Por ese vacío se entra a la web.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const TINTA = '#0A0A0A', PAPEL = '#F5F5F3', MENTA = '#74EDC0', PROFUNDA = '#0B5C45';

/* recorrido cerrado en una retícula de 5 × 5; el centro queda vacío */
const RUTA = [[1,2],[1,1],[0,1],[0,0],[1,0],[2,0],[2,1],[3,1],[3,0],[4,0],[4,1],[4,2],[3,2],[3,3],[4,3],[4,4],[3,4],[2,4],[2,3],[1,3],[1,4],[0,4],[0,3],[0,2]];
const N = RUTA.length, PASO = 1, LADO = .955;
const PIEL = { 3: 'v', 13: 'v', 17: 'v', 8: 'p', 15: 'p', 23: 'p', 21: 'm' };
const PIELES = {
  g: { cuerpo: '#232726', rug: .46, surco: '#505956', a: MENTA, b: PAPEL, uno: MENTA, brillo: '#E9FFF7' },
  p: { cuerpo: '#D9DAD5', rug: .62, surco: '#ABADA6', a: PROFUNDA, b: '#2A2C2B', uno: PROFUNDA, brillo: '#74EDC0' },
  v: { cuerpo: PROFUNDA, rug: .44, surco: '#1C8A6B', a: MENTA, b: PAPEL, uno: MENTA, brillo: '#E9FFF7' },
  m: { cuerpo: '#69D9AF', rug: .56, surco: '#3FA784', a: TINTA, b: PAPEL, uno: TINTA, brillo: '#F5F5F3' }
};

const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
const tramo = (v, a, b) => suave((v - a) / (b - a));
const eio = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const encaje = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const azar = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- geometría ---------- */
function ladoHacia(i, j) {
  const [r, c] = RUTA[i], [r2, c2] = RUTA[j];
  if (r2 < r) return [0, -.5]; if (r2 > r) return [0, .5];
  return c2 < c ? [-.5, 0] : [.5, 0];
}
/* punto local (x, z) del canal de la pieza i, t = 0 en la entrada y 1 en la salida */
function canal(i, t) {
  const p = ladoHacia(i, (i + N - 1) % N), q = ladoHacia(i, (i + 1) % N);
  if (p[0] + q[0] === 0 && p[1] + q[1] === 0) return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const o = [p[0] + q[0], p[1] + q[1]];
  const a0 = Math.atan2(p[1] - o[1], p[0] - o[0]);
  let d = Math.atan2(q[1] - o[1], q[0] - o[0]) - a0;
  if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  return [o[0] + .5 * Math.cos(a0 + d * t), o[1] + .5 * Math.sin(a0 + d * t)];
}
const distancia = (i) => { const c = (a, b) => Math.min((a - b + N) % N, (b - a + N) % N); return Math.min(c(i, 0), c(i, 12)); };
/* en qué sentido crece la luz dentro de la pieza y de cuál de los dos puntos de partida viene */
function crecimiento(i, t) {
  if (i === 0 || i === 12) return Math.abs(t - .5) * 2;
  if (i === 6 || i === 18) return 1 - Math.abs(t - .5) * 2;
  const adelante = (i >= 1 && i <= 5) || (i >= 13 && i <= 17);
  return adelante ? t : 1 - t;
}
function origen(i, t) {
  if (i === 6) return t < .5 ? 0 : 1;
  if (i === 18) return t < .5 ? 1 : 0;
  return i >= 7 && i <= 17 ? 1 : 0;
}

function cinta(i) {
  const pasos = 36, ancho = .19, pos = [], aT = [], aS = [], aC = [], aV = [], idx = [];
  for (let k = 0; k <= pasos; k++) {
    const t = .024 + .952 * (k / pasos);
    const a = canal(i, lim(t - .004)), b = canal(i, lim(t + .004)), p = canal(i, t);
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    for (const v of [-1, 1]) {
      pos.push(p[0] - tz * v * ancho / 2, .004, p[1] + tx * v * ancho / 2);
      aT.push(crecimiento(i, t)); aS.push((i + t) / N); aC.push(origen(i, t)); aV.push(v);
    }
    if (k < pasos) { const n = k * 2; idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 1));
  g.setAttribute('aV', new THREE.Float32BufferAttribute(aV, 1));
  g.setIndex(idx);
  return g;
}

function prisma(alto, radios) {
  const s = LADO / 2, b = .022, [no, ne, se, so] = radios, f = new THREE.Shape();
  f.moveTo(-s + so, -s);
  f.lineTo(s - se, -s); f.absarc(s - se, -s + se, se, -Math.PI / 2, 0, false);
  f.lineTo(s, s - ne); f.absarc(s - ne, s - ne, ne, 0, Math.PI / 2, false);
  f.lineTo(-s + no, s); f.absarc(-s + no, s - no, no, Math.PI / 2, Math.PI, false);
  f.lineTo(-s, -s + so); f.absarc(-s + so, -s + so, so, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(f, { depth: alto - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 18 });
  g.rotateX(-Math.PI / 2); g.translate(0, -(alto - b), 0);
  return toCreasedNormals(g, Math.PI / 5);
}

const VERT = `attribute float aT, aS, aC, aV; varying float vT, vS, vC, vV, vD;
void main(){ vT=aT; vS=aS; vC=aC; vV=aV; vec4 mv=modelViewMatrix*vec4(position,1.0); vD=-mv.z; gl_Position=projectionMatrix*mv; }`;
const FRAG = `uniform float uFill, uUnion, uCabeza, uHay, uDestello, uCerca, uLejos;
uniform vec3 uSurco, uA, uB, uUno, uBrillo, uNiebla; varying float vT, vS, vC, vV, vD;
void main(){
  float luz = 1.0 - smoothstep(uFill * 1.1 - .07, uFill * 1.1, vT);
  vec3 c = mix(uSurco, mix(mix(uA, uB, vC), uUno, uUnion), luz);
  float d = fract(uCabeza - vS); float estela = uHay * (1.0 - smoothstep(0.0, .17, d));
  c = mix(c, uBrillo, estela * estela * .9);
  c = mix(c, uBrillo, uDestello * luz * .75);
  c *= 1.0 - .2 * smoothstep(.62, 1.0, abs(vV));
  c = mix(c, uNiebla, smoothstep(uCerca, uLejos, vD));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

function halo(color, centro = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  const rgb = color === MENTA ? '116,237,192' : '245,245,243';
  g.addColorStop(0, `rgba(${rgb},${centro})`); g.addColorStop(.45, `rgba(${rgb},${centro * .28})`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* =========================================================
   ENTRADA
   ========================================================= */
export function crearEntrada(P, { alLlegar, alTerminar } = {}) {
  const H = document.documentElement;
  const $ = (s) => P.querySelector(s), $$ = (s) => [...P.querySelectorAll(s)];
  const lienzo = $('.en__cv'), sc = $('.en__sc'), caps = $$('.en__cap'), guias = $$('.en__guia button');
  const chico = matchMedia('(max-width: 760px)').matches;

  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, chico ? 1.5 : 1.8));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, .05, 80);
  S.fog = new THREE.Fog(new THREE.Color(TINTA), 10, 26);
  const pm = new THREE.PMREMGenerator(R);
  const sala = new RoomEnvironment(); S.environment = pm.fromScene(sala, .04).texture;

  S.add(new THREE.HemisphereLight(0xf5f5f3, 0x07100c, .55));
  const sol = new THREE.DirectionalLight(0xffffff, 2.1); sol.position.set(-4.5, 9, 4.5);
  sol.castShadow = true; sol.shadow.mapSize.set(chico ? 1024 : 2048, chico ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 28 });
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4; S.add(sol);
  const contra = new THREE.DirectionalLight(new THREE.Color(MENTA), .9); contra.position.set(7, 2.5, -6); S.add(contra);

  /* ---------- las piezas ---------- */
  const rnd = azar(23);
  const comun = { uUnion: { value: 0 }, uCabeza: { value: 0 }, uHay: { value: 0 }, uCerca: { value: 10 }, uLejos: { value: 26 }, uNiebla: { value: new THREE.Color(TINTA) } };
  /* primer cuadro compuesto en pantalla: [horizontal, vertical, profundidad]. El titular queda libre abajo a la izquierda */
  const SUELTAS = [
    [.10, .50, 11], [.97, .16, 12.5], [-.55, .38, 15], [.87, -.34, 8.2], [-.08, .28, 16.5], [.33, .83, 13.5],
    [.04, .80, 17], [.56, .12, 17], [.17, -.10, 12], [.96, .76, 14.5], [.31, -.55, 15], [.80, -.02, 16],
    [.72, .58, 11], [-.27, .66, 11.5], [-.43, .88, 16], [.60, -.72, 9.6], [-.94, .82, 14], [.50, -.24, 13],
    [.04, -.68, 17], [-.17, .05, 19], [.74, .33, 19], [.40, .27, 8.4], [.47, .62, 19], [-.73, .55, 12]
  ];
  const grupo = new THREE.Group(); S.add(grupo);
  const piezas = RUTA.map(([r, c], i) => {
    const k = PIEL[i] || 'g', piel = PIELES[k];
    const alto = .24 + rnd() * .44 + (Math.abs(r - 2) <= 1 && Math.abs(c - 2) <= 1 ? .22 : 0);
    const radios = [.045, .045, .045, .045];
    if (r === 0 && c === 0) radios[0] = .44; if (r === 0 && c === 4) radios[1] = .44;
    if (r === 4 && c === 4) radios[2] = .44; if (r === 4 && c === 0) radios[3] = .44;
    const cuerpo = new THREE.Mesh(prisma(alto, radios), new THREE.MeshStandardMaterial({ color: new THREE.Color(piel.cuerpo), roughness: piel.rug, metalness: .14, envMapIntensity: .42 }));
    cuerpo.castShadow = cuerpo.receiveShadow = true; cuerpo.userData.i = i;
    const u = { ...comun, uFill: { value: 0 }, uDestello: { value: 0 },
      uSurco: { value: new THREE.Color(piel.surco) }, uA: { value: new THREE.Color(piel.a) }, uB: { value: new THREE.Color(piel.b) },
      uUno: { value: new THREE.Color(piel.uno) }, uBrillo: { value: new THREE.Color(piel.brillo) } };
    const linea = new THREE.Mesh(cinta(i), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }));
    const g = new THREE.Group(); g.add(cuerpo, linea); grupo.add(g);

    const fin = new THREE.Vector3((c - 2) * PASO, 0, (r - 2) * PASO);
    const suelta = new THREE.Vector3();
    const giro = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.02 + (rnd() - .5) * .85, (rnd() - .5) * .85, (rnd() - .5) * 1.5, 'ZYX'));
    const eje = new THREE.Vector3(rnd() - .5, rnd() - .2, rnd() - .5).normalize();
    const L = .15 + distancia(i) * .08 + (rnd() - .5) * .018;
    return { g, cuerpo, u, fin, suelta, giro, eje, L, ini: Math.max(.012, L - .2),
      modo: i % 3, ritmo: .35 + rnd() * .55, fase: rnd() * 7, vel: (rnd() < .5 ? -1 : 1) * (.07 + rnd() * .15),
      esquina: (rnd() < .5 ? -1 : 1) * Math.PI / 2, puesta: false, destello: 0, alza: 0, vuelta: 0 };
  });

  /* el campo en el piso */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec2 vP; void main(){ vP=(modelMatrix*vec4(position,1.0)).xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float uA; varying vec2 vP; void main(){ vec2 g=abs(fract(vP/1.0)-.5)/fwidth(vP); float l=1.0-min(min(g.x,g.y),1.0); float f=1.0-smoothstep(2.0,15.0,length(vP)); gl_FragColor=vec4(.96,.96,.95, l*f*.085*uA); }'
  }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -2.7; S.add(piso);

  /* lo que se asoma por el vacío */
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: halo(MENTA, .85), transparent: true, depthWrite: false, opacity: 0, fog: false }));
  fondo.rotation.x = -Math.PI / 2; fondo.position.y = -1.25; S.add(fondo);

  /* el punto: la idea que recorre lo que ya está conectado */
  const idea = new THREE.Group();
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.125, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAPEL), fog: false }));
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(MENTA, .7), transparent: true, depthWrite: false, opacity: .55, fog: false }));
  aura.scale.setScalar(.82); idea.add(bola, aura); idea.visible = false; S.add(idea);

  /* ---------- cámara ---------- */
  /* p, distancia, azimut, altura, objetivo y, corrimiento a la derecha */
  const CLAVES = [[0, 13.4, 0, 11, .95, .1], [.23, 13.2, 27, 26, .15, .185], [.47, 12.8, 41, 38, -.2, .19], [.71, 13, -23, 48, -.25, .19], [.9, 13.9, 0, 77, -.1, .18], [1, 13.5, 0, 80, -.1, .18]];
  function clave(p) {
    let i = 0; while (i < CLAVES.length - 2 && p > CLAVES[i + 1][0]) i++;
    const a = CLAVES[Math.max(0, i - 1)], b = CLAVES[i], c = CLAVES[i + 1], d = CLAVES[Math.min(CLAVES.length - 1, i + 2)];
    const t = lim((p - b[0]) / (c[0] - b[0])), t2 = t * t, t3 = t2 * t;
    return [1, 2, 3, 4, 5].map((n) => {
      const m1 = (c[n] - a[n]) * .32, m2 = (d[n] - b[n]) * .32;
      return (2 * t3 - 3 * t2 + 1) * b[n] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[n] + (t3 - t2) * m2;
    });
  }

  let W = 1, Hh = 1;
  function encuadre(p) {
    let [dist, az, el, ty, corr] = clave(p);
    const angosta = cam.aspect < 1.05;
    const lejos = angosta ? lim(1.1 / cam.aspect, 1.1, 2.15) : lim(1.62 / cam.aspect, 1, 1.38);
    return { az, el, ty, r: dist * lejos, cx: angosta ? 0 : corr * lim(.55 + (cam.aspect - 1.05) * .9, .55, 1), cy: angosta ? .13 : 0 };
  }
  const objetivo = new THREE.Vector3();
  function apuntar(az, el, r, ty, cx, cy) {
    const A = az * Math.PI / 180, E = el * Math.PI / 180;
    objetivo.set(0, ty, 0);
    cam.position.set(Math.sin(A) * Math.cos(E) * r, Math.sin(E) * r + ty, Math.cos(A) * Math.cos(E) * r);
    cam.lookAt(objetivo); cam.setViewOffset(W, Hh, -cx * W, cy * Hh, W, Hh); cam.updateMatrixWorld();
  }
  /* las piezas sueltas se colocan según la ventana: en vertical suben para dejar sitio al texto */
  function colocar() {
    const e = encuadre(0); apuntar(e.az, e.el, e.r, e.ty, e.cx, e.cy);
    const vertical = cam.aspect < 1.05;
    piezas.forEach((z, i) => {
      const [sx, sy, d] = SUELTAS[i];
      z.suelta.set(vertical ? sx * .86 : sx, vertical ? -.04 + (sy + 1) * .45 : sy, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d * (vertical ? 1.25 : 1)).add(cam.position);
    });
  }
  function medir() { W = P.clientWidth || innerWidth; Hh = P.clientHeight || innerHeight; R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); colocar(); }

  P.hidden = false; medir(); addEventListener('resize', medir);

  /* ---------- estado ---------- */
  let meta = 0, p = 0, intro = 0, arrancada = !H.classList.contains('pre-on'), vivo = true, cap = -1, enUltimo = 0;
  let salida = null, salto = null, llego = false;
  const puntero = new THREE.Vector2(9, 9), mira = new THREE.Vector2(), miraS = new THREE.Vector2(), rayo = new THREE.Raycaster();
  let sobre = -1;
  const ANCLAS = [0, .25, .49, .72, .905];
  const capDe = (v) => (v < .12 ? 0 : v < .37 ? 1 : v < .6 ? 2 : v < .815 ? 3 : 4);
  const alcance = () => Math.max(1, sc.scrollHeight - sc.clientHeight);
  const irA = (k) => sc.scrollTo({ top: ANCLAS[k] * alcance(), behavior: 'smooth' });

  const alScroll = () => { meta = lim(sc.scrollTop / alcance()); };
  sc.addEventListener('scroll', alScroll, { passive: true });
  // la rueda sobre un botón también avanza el recorrido
  P.addEventListener('wheel', (e) => { if (!sc.contains(e.target)) sc.scrollTop += e.deltaY; }, { passive: true });
  const empezar = () => { if (arrancada) return; arrancada = true; };
  document.addEventListener('carga:salida', () => setTimeout(empezar, 120), { once: true });
  const alPuente = () => P.classList.add('is-marca');
  document.addEventListener('carga:fin', alPuente, { once: true });
  if (arrancada) P.classList.add('is-marca');

  guias.forEach((b, k) => b.addEventListener('click', () => irA(k)));
  $('.en__saltar').addEventListener('click', () => entrar('rapido'));
  $('.en__cta').addEventListener('click', () => entrar('directo'));
  const tecla = (e) => {
    if (salida) return;
    if (e.key === 'Escape') return entrar('fundido');
    if (e.target.closest && e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); const k = capDe(meta); k >= 4 ? entrar('directo') : irA(k + 1); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); irA(Math.max(0, capDe(meta) - 1)); }
  };
  addEventListener('keydown', tecla);

  let toque = null;
  sc.addEventListener('pointermove', (e) => { puntero.set(e.clientX / W * 2 - 1, -(e.clientY / Hh) * 2 + 1); if (e.pointerType === 'mouse') mira.copy(puntero); }, { passive: true });
  sc.addEventListener('pointerleave', () => { puntero.set(9, 9); mira.set(0, 0); });
  sc.addEventListener('pointerdown', (e) => { toque = [e.clientX, e.clientY]; puntero.set(e.clientX / W * 2 - 1, -(e.clientY / Hh) * 2 + 1); });
  sc.addEventListener('pointerup', (e) => {
    if (!toque || salida || Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 8) return;
    const i = buscar(); if (i < 0) return; const z = piezas[i]; if (z.vuelta <= 0) z.vuelta = 1; z.destello = 1;
    if (e.pointerType !== 'mouse') puntero.set(9, 9);
  });
  const buscar = () => { if (Math.abs(puntero.x) > 1) return -1; rayo.setFromCamera(puntero, cam); const h = rayo.intersectObjects(piezas.map((z) => z.cuerpo), false)[0]; return h ? h.object.userData.i : -1; };

  /* ---------- salida ---------- */
  function entrar(forma) {
    if (salida) return;
    try { sessionStorage.setItem('amurek-portal', '1'); } catch {}
    scrollTo(0, 0); P.classList.add('is-leaving'); asegurar();
    if (forma === 'rapido' && p < .86) { salto = { t: 0, de: p }; salida = { t: -1 }; return; }
    if (forma === 'fundido') {
      salida = { t: 2, fundido: true }; llegar();
      P.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).onfinish = terminar;
      return;
    }
    salida = { t: 0 };
  }
  // si el navegador frena los cuadros (pestaña en segundo plano), la entrada igual termina
  const asegurar = () => setTimeout(() => { if (vivo) { llegar(); terminar(); } }, 6000);
  function llegar() { if (llego) return; llego = true; alLlegar && alLlegar(); }
  function terminar() {
    if (!vivo) return; vivo = false;
    removeEventListener('resize', medir); removeEventListener('keydown', tecla);
    S.traverse((o) => { o.geometry && o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } });
    pm.dispose(); R.dispose(); R.forceContextLoss();
    P.remove(); alTerminar && alTerminar();
  }

  /* el hueco central se abre y detrás está la web */
  const v3 = new THREE.Vector3();
  function hueco(escala) {
    const m = .523, pts = [[-m, -m], [m, -m], [m, m], [-m, m]].map(([x, z]) => { v3.set(x * escala, 0, z * escala).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * Hh]; });
    const mez = (a, b, k) => `${(a[0] + (b[0] - a[0]) * k).toFixed(1)} ${(a[1] + (b[1] - a[1]) * k).toFixed(1)}`;
    let d = `M${mez(pts[0], pts[1], .09)}`;
    for (let n = 1; n <= 4; n++) { const a = pts[(n - 1) % 4], b = pts[n % 4], c = pts[(n + 1) % 4]; d += `L${mez(a, b, .91)}Q${mez(b, b, 0)} ${mez(b, c, .09)}`; }
    P.style.clipPath = `path(evenodd, "M-2 -2H${W + 2}V${Hh + 2}H-2Z ${d}Z")`;
  }

  /* ---------- cuadro a cuadro ---------- */
  const q = new THREE.Quaternion(), qs = new THREE.Quaternion(), qh = new THREE.Quaternion(), qv = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), c3 = new THREE.Vector3();
  let antes = performance.now(), reloj = 0, recorrido = 0, primero = true;

  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.12, (ahora - antes) / 1000); antes = ahora; reloj += dt;
    if (arrancada) intro = Math.min(1, intro + dt / 1.9);
    const ei = 1 - Math.pow(1 - intro, 3);

    if (salto) { salto.t = Math.min(1, salto.t + dt / 1.15); p = salto.de + (.9 - salto.de) * eio(salto.t); if (salto.t >= 1) { salto = null; salida = { t: 0 }; } }
    else if (!salida) p += (meta - p) * (1 - Math.exp(-dt * 5.2));
    if (Math.abs(meta - p) < .0002 && !salida) p = meta;

    /* capítulo y textos */
    const k = arrancada && !salida ? capDe(p) : -1;
    if (k !== cap) { cap = k; caps.forEach((c, n) => c.classList.toggle('is-on', n === k)); if (k >= 0) guias.forEach((b, n) => b.setAttribute('aria-current', n === k ? 'step' : 'false')); if (k === 4) enUltimo = reloj; P.classList.toggle('is-ultimo', k === 4); }
    if (!salida && cap === 4 && meta > .992 && p > .95 && reloj - enUltimo > 1.1) entrar('directo');

    const union = tramo(p, .665, .735);
    comun.uUnion.value = union;

    /* cada pieza: suelta a su ritmo → sobre su sitio → encaja */
    sobre = salida ? -1 : buscar();
    sc.style.cursor = sobre >= 0 ? 'pointer' : '';
    for (let i = 0; i < N; i++) {
      const z = piezas[i], avance = lim((p - z.ini) / (z.L - z.ini));
      const libre = 1 - suave(avance * 1.35);
      /* tres maneras de moverse: giro continuo, a saltos de un cuarto y vaivén */
      let ang;
      if (z.modo === 0) ang = reloj * z.vel * 2;
      else if (z.modo === 1) { const t = reloj * z.ritmo * .7 + z.fase; ang = (Math.floor(t) + eio(lim((t % 1) * 3.2))) * Math.PI / 2 * Math.sign(z.vel); }
      else ang = Math.sin(reloj * z.ritmo + z.fase) * .75;
      qs.copy(z.giro);
      if (z.modo === 2) qs.premultiply(qv.setFromAxisAngle(Y, ang)); else qs.multiply(qv.setFromAxisAngle(Y, ang));
      qs.premultiply(qv.setFromAxisAngle(z.eje, Math.sin(reloj * z.ritmo * .8 + z.fase) * .17));

      a3.copy(z.suelta).sub(z.fin).multiplyScalar(1 + (1 - ei) * (.9 + (i % 5) * .22)).add(z.fin);
      a3.y += Math.sin(reloj * z.ritmo + z.fase) * .17 * libre; a3.x += Math.cos(reloj * z.ritmo * .6 + z.fase) * .1 * libre;

      const alto = .95;
      if (avance < .76) {
        const e = eio(avance / .76);
        c3.copy(z.fin); c3.y += alto;
        b3.copy(a3).lerp(c3, .5); b3.y += 1.3;
        const u = 1 - e;
        z.g.position.set(0, 0, 0).addScaledVector(a3, u * u).addScaledVector(b3, 2 * u * e).addScaledVector(c3, e * e);
        qh.setFromAxisAngle(Y, z.esquina);
        z.g.quaternion.copy(qs).slerp(qh, e);
      } else {
        const e = (avance - .76) / .24, baja = encaje(e);
        z.g.position.copy(z.fin); z.g.position.y += alto * (1 - lim(baja, -1, 1.07));
        z.g.quaternion.setFromAxisAngle(Y, z.esquina * (1 - eio(lim(e * 1.3))));
      }

      const puesta = avance >= .995;
      if (puesta && !z.puesta) z.destello = 1; z.puesta = puesta;
      z.u.uFill.value = tramo(p, z.L - .012, z.L + .042);
      z.destello = Math.max(0, z.destello - dt * 1.6); z.u.uDestello.value = z.destello * z.destello;

      z.alza += ((i === sobre ? 1 : 0) - z.alza) * Math.min(1, dt * 10);
      z.g.position.y += z.alza * (puesta ? .22 : .08);
      if (z.vuelta > 0) { z.vuelta = Math.max(0, z.vuelta - dt / .95); q.setFromAxisAngle(Y, eio(1 - z.vuelta) * Math.PI * 2); z.g.quaternion.premultiply(q); z.g.position.y += Math.sin((1 - z.vuelta) * Math.PI) * .45; }
      z.g.scale.setScalar(1 + z.alza * (puesta ? 0 : .07));
    }

    /* el punto */
    recorrido = (recorrido + dt * .082) % 1;
    const hay = tramo(p, .7, .76);
    comun.uHay.value = hay; comun.uCabeza.value = recorrido;
    idea.visible = hay > .01;
    if (idea.visible) {
      const s = recorrido * N, i = Math.floor(s) % N, l = canal(i, s - Math.floor(s)), z = piezas[i];
      idea.position.set(z.fin.x + l[0], .13 + z.alza * .22, z.fin.z + l[1]); idea.scale.setScalar(hay);
    }
    fondo.material.opacity = tramo(p, .74, .9) * (.5 + .08 * Math.sin(reloj * 1.7));

    /* cámara */
    let { az, el, ty, r, cx, cy } = encuadre(p);
    miraS.lerp(mira, Math.min(1, dt * 3));
    az += miraS.x * 5; el -= miraS.y * 3.2;
    r *= 1 + (1 - ei) * .24;

    if (salida && !salida.fundido && salida.t >= 0) {
      salida.t = Math.min(1, salida.t + dt / 1.75);
      const t = salida.t, gira = eio(lim(t / .55)), cae = Math.pow(lim((t - .08) / .92), 2.6);
      az *= 1 - gira; el += (89.7 - el) * gira; cx *= 1 - gira; cy *= 1 - gira; ty *= 1 - gira;
      r += (.4 - r) * cae;
      const hunde = lim(t / .5);
      idea.position.lerp(v3.set(0, .1 - hunde * hunde * 1.9, 0), eio(lim(t / .32))); idea.scale.setScalar(1 - lim((t - .3) / .2));
      fondo.material.opacity *= 1 - lim((t - .3) / .25);
      piso.material.uniforms.uA.value = 1 - lim(t / .4);
    }
    apuntar(az, el, r, ty, cx, cy);
    S.fog.near = r - .5; S.fog.far = r + 15; comun.uCerca.value = S.fog.near; comun.uLejos.value = S.fog.far;
    R.render(S, cam);

    if (salida && !salida.fundido && salida.t >= 0) {
      const t = salida.t;
      if (t > .2) llegar();
      if (t > .27) hueco(eio(lim((t - .27) / .3)));
      if (t >= 1) terminar();
    }
    if (primero) { primero = false; window.__entradaLista = true; }
  }

  sc.scrollTop = 0; requestAnimationFrame(cuadro); sc.focus({ preventScroll: true });
  return { ir: irA, entrar };
}
