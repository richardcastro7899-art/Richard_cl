/* PROPUESTA 3 · «Capas»
   Una mente en láminas de vidrio (3D). Cada lámina lleva grabada una parte del mapa;
   separadas muestran patrones distintos, una señal las cruza y, alineadas, forman
   el dibujo completo. En 2D, las mismas curvas son los cortes, la carga y el cierre. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { $, $$, lim, mezcla, entre, eio, quieto, avance, animar, llegada, puntero, montar, cargar, dibujarLogo, fuentesListas } from '../comun/base.js';
import { ANCHO, ALTO, cartografia, trazar, puntoEn } from './cartografia.js';

const TINTA = '#0A0A0A', PROFUNDA = '#0B5C45', MENTA = '#74EDC0', NIEBLA = '#E4EAE7';
const mapa = cartografia(4);

const ajustar = (cv, tope = 2) => { const d = Math.min(devicePixelRatio || 1, tope), r = cv.getBoundingClientRect(), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; return [cv.getContext('2d'), w, h, d, true]; } return [cv.getContext('2d'), w, h, d, false]; };

/* ---------- carga: el mapa se dibuja curva por curva ---------- */
async function carga() {
  const el = $('#carga'); if (!el) return;
  const cv = el.querySelector('canvas');
  await cargar(el, 2500, (k) => {
    const [x, w, h, d] = ajustar(cv);
    x.clearRect(0, 0, w, h);
    const e = Math.min(w * .7 / ANCHO, h * .62 / ALTO), sale = entre(k, .64, .8), entra = entre(k, .74, .92);
    x.save(); x.translate((w - ANCHO * e) / 2, (h - ALTO * e) / 2);
    trazar(x, mapa.borde, { escala: e, grosor: 1.4 * d, color: TINTA, avance: eio(lim(k / .36)), alfa: 1 - sale });
    mapa.niveles.forEach((s, i) => trazar(x, s, { escala: e, grosor: 1.1 * d, color: i === 4 ? PROFUNDA : TINTA, avance: eio(lim((k - .05 - i * .028) / .36)), alfa: (1 - sale) * (i === 4 ? 1 : .62) }));
    x.restore();
    if (entra > 0) { const a = Math.min(w * .6, 560 * d); x.globalAlpha = entra; dibujarLogo(x, (w - a) / 2, (h - a * 146.85 / 682.87) / 2 + (1 - entra) * 18 * d, a, TINTA, PROFUNDA); x.globalAlpha = 1; }
  });
}

/* ---------- portada: las láminas en 3D ---------- */
function grabado(indices) {
  const E = 2.9, c = document.createElement('canvas'); c.width = ANCHO * E; c.height = ALTO * E; const x = c.getContext('2d');
  trazar(x, mapa.borde, { escala: E, grosor: 4.2, color: '#fff', alfa: .55 });
  indices.forEach((i) => trazar(x, mapa.niveles[i], { escala: E, grosor: 6.4, color: '#fff' }));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const VIDRIO_V = `varying vec3 vN, vV, vL; varying vec3 vP;
void main(){ vL = normal; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`;
const VIDRIO_F = `uniform float uT, uViva, uAlfa; varying vec3 vN, vV, vL; varying vec3 vP;
void main(){
  vec3 n = normalize(vN), v = normalize(vV);
  float f = pow(1.0 - abs(dot(n, v)), 2.2);
  float canto = 1.0 - smoothstep(.55, .9, abs(vL.z));
  vec2 uv = vP.xy / vec2(7.6, 6.0) + .5;
  float banda = exp(-pow((uv.x * .8 + uv.y * .55 - .86 - .08 * sin(uT * .35)) * 7.0, 2.0)) + .55 * exp(-pow((uv.x * .8 + uv.y * .55 - .42) * 16.0, 2.0));
  vec2 b = min(uv, 1.0 - uv) * vec2(7.6, 6.0);
  float marco = 1.0 - smoothstep(.025, .075, min(b.x, b.y)), interior = exp(-min(b.x, b.y) * 3.2);
  vec3 cara = mix(vec3(.70, .87, .81), vec3(1.0), clamp(banda * 1.15, 0.0, 1.0));
  float a = .15 + f * .34 + banda * .3 + uViva * .13 + interior * .2;
  vec3 filo = mix(vec3(.20, .47, .39), vec3(.62, .96, .84), smoothstep(-.4, .8, vP.y / 3.0 + vP.x / 6.0));
  filo = mix(filo, vec3(.66, .78, .96), smoothstep(.55, 1.0, sin(vP.x * 1.1 + vP.y * .7)) * .55);
  vec3 c = mix(cara, filo, canto);
  a = mix(a, .82, canto);
  c = mix(c, filo, marco * .85); a = mix(a, .62, marco);
  gl_FragColor = vec4(c, a * uAlfa);
}`;

function portada() {
  const sec = $('#inicio'), cv = $('.h__cv'), textos = $$('.h__t'), marcas = $$('.h__marcas p');
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 200);
  const todo = new THREE.Group(); S.add(todo);
  const N = 6, caja = new RoundedBoxGeometry(7.6, 6, .13, 4, .06);
  const aMundo = (p) => [(p[0] / ANCHO - .5) * 7.2, (.5 - p[1] / ALTO) * 7.2 * ALTO / ANCHO];
  const cruces = [[150, 190], [215, 120], [262, 200], [300, 135], [345, 215], [395, 150]];
  const laminas = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group();
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uViva: { value: 0 }, uAlfa: { value: 1 } }, vertexShader: VIDRIO_V, fragmentShader: VIDRIO_F });
    const vidrio = new THREE.Mesh(caja, mat);
    const trazo = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2 * ALTO / ANCHO), new THREE.MeshBasicMaterial({ map: grabado([i, i + 6]), transparent: true, depthWrite: false, color: new THREE.Color(TINTA), opacity: .86, side: THREE.DoubleSide }));
    trazo.position.z = .075;
    const [px, py] = aMundo(puntoEn(mapa.niveles[i + 2], ...cruces[i]));
    const nodo = new THREE.Mesh(new THREE.SphereGeometry(.085, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(PROFUNDA) }));
    nodo.position.set(px, py, .1);
    g.add(vidrio, trazo, nodo); todo.add(g);
    return { g, mat, trazo, nodo, activa: 0 };
  });
  /* la sombra sobre la mesa */
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(11,52,40,.34)'); gr.addColorStop(1, 'rgba(11,52,40,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -3.75; todo.add(sombra);
  /* la señal que cruza todas las láminas */
  const senal = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(PROFUNDA), transparent: true }));
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(MENTA) }));
  const halo = new THREE.Mesh(new THREE.RingGeometry(.24, .27, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(PROFUNDA), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  todo.add(senal, cabeza, halo);

  const medir = () => { const r = cv.getBoundingClientRect(); R.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); };
  medir(); addEventListener('resize', medir);
  const tinta = new THREE.Color(TINTA), prof = new THREE.Color(PROFUNDA), v = new THREE.Vector3(), mira = new THREE.Vector2(), CUAL = [0, 2, 3, 5];
  const llega = llegada(1800);
  let p = 0, cual = 0, entrada = 0;
  animar(sec, (t, dt) => {
    p += (avance(sec) - p) * (quieto ? 1 : Math.min(1, dt * 6)); entrada = llega();
    const e = p < .14 ? 0 : p < .45 ? 1 : p < .73 ? 2 : 3;
    if (e !== cual) { cual = e; textos.forEach((x, i) => x.classList.toggle('is-on', i === e)); }
    const abre = eio(lim((p - .08) / .3)), cruza = eio(lim((p - .45) / .22)), junta = eio(lim((p - .7) / .2)), ei = 1 - Math.pow(1 - entrada, 3);
    const ancho = cam.aspect > 1.05;
    mira.x += ((puntero.activo ? puntero.x / innerWidth - .5 : 0) - mira.x) * Math.min(1, dt * 3); mira.y += ((puntero.activo ? puntero.y / innerHeight - .5 : 0) - mira.y) * Math.min(1, dt * 3);
    const sep = mezcla(mezcla(.26, 1.62, abre), .035, junta) + (1 - ei) * .7;
    laminas.forEach((l, i) => {
      const z = ((N - 1) / 2 - i) * sep;
      l.g.position.set(0, (quieto ? 0 : Math.sin(t * .7 + i * .9) * .07 * (1 - junta)), z);
      const sel = e === 1 ? CUAL[Math.min(3, Math.floor(lim((p - .16) / .28) * 4))] === i : false;
      l.activa += ((sel ? 1 : 0) - l.activa) * Math.min(1, dt * 6);
      l.mat.uniforms.uT.value = t; l.mat.uniforms.uViva.value = l.activa; l.mat.uniforms.uAlfa.value = mezcla(1, i ? .16 : .8, junta) * ei;
      const llego = cruza > (i + .2) / N;
      l.trazo.material.color.copy(tinta).lerp(prof, Math.max(l.activa, llego ? (1 - junta) * .85 : 0, junta * (i % 3 === 1 ? 1 : .15)));
      l.trazo.material.opacity = mezcla(.74 + l.activa * .26 + (llego ? .12 : 0), .95, junta) * (.35 + .65 * ei);
      l.nodo.scale.setScalar(llego && junta < .5 ? 1.25 + Math.sin(t * 3 + i) * .12 : (1 - junta) * .75 + .001);
    });
    /* la señal */
    const pts = laminas.map((l) => v.copy(l.nodo.position).add(l.g.position).clone());
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    senal.geometry.dispose();
    const visible = cruza > .01 && junta < .6;
    senal.visible = cabeza.visible = halo.visible = visible;
    if (visible) {
      const geo = new THREE.TubeGeometry(curva, 90, .026, 8); geo.setDrawRange(0, Math.floor(cruza * 90) * 8 * 6); senal.geometry = geo; senal.material.opacity = 1 - junta / .6;
      curva.getPointAt(cruza, cabeza.position); halo.position.copy(cabeza.position); halo.quaternion.copy(cam.quaternion); todo.getWorldQuaternion(halo.quaternion).invert().multiply(cam.quaternion);
      const l = (t * 1.3) % 1; halo.scale.setScalar(1 + l * 1.3); halo.material.opacity = (1 - l) * (1 - junta / .6);
    } else senal.geometry = new THREE.BufferGeometry();
    /* composición: a la derecha del texto; en vertical, arriba */
    const ry = mezcla(mezcla(-.62, -.98, abre), 0, junta) + mira.x * .16 * (1 - junta * .5) + (1 - ei) * -.5;
    todo.rotation.set(mezcla(mezcla(.2, .24, abre), 0, junta) + mira.y * .1 * (1 - junta * .5), ry, 0);
    const lejos = ancho ? mezcla(mezcla(28, 42, abre), 27, junta) * lim(1.6 / cam.aspect, 1, 1.4) : mezcla(mezcla(54, 76, abre), 46, junta);
    cam.position.set(0, 0, lejos); cam.lookAt(0, 0, 0);
    const W = cv.clientWidth, H = cv.clientHeight;
    cam.setViewOffset(W, H, -(ancho ? mezcla(.19, .2, abre) : 0) * W, (ancho ? mezcla(.02, .03, junta) : .15) * H, W, H);
    sombra.scale.set(8 + sep * 3, 3 + sep * 5, 1); sombra.material.opacity = .85 * ei;
    R.render(S, cam);
    /* etiquetas junto a cuatro láminas */
    marcas.forEach((m, k) => {
      const l = laminas[CUAL[k]];
      v.set(3.75, k % 2 ? -2.75 : 2.75, 0).add(l.g.position); todo.updateMatrixWorld(); v.applyMatrix4(todo.matrixWorld).project(cam);
      const o = ancho ? entre(p, .17 + k * .065, .22 + k * .065) * (1 - entre(p, .68, .74)) : 0;
      m.style.opacity = o.toFixed(3); m.style.translate = `${Math.min(W - 190, (v.x + 1) / 2 * W + 4)}px ${(1 - v.y) / 2 * H - 8}px`;
    });
  });
}

/* ---------- 2D: cuatro cortes que se completan ---------- */
function cortes() {
  $$('.cortes__lista li').forEach((li, k) => {
    const cv = li.querySelector('canvas'), propios = [k, k + 4, k + 8];
    let quiere = false, lleno = 0, visto = 0, ultimo = -1;
    ['pointerenter', 'focus'].forEach((e) => li.addEventListener(e, () => (quiere = true))); ['pointerleave', 'blur'].forEach((e) => li.addEventListener(e, () => (quiere = false)));
    animar(cv, (t, dt) => {
      const tacto = matchMedia('(hover: none)').matches, r = cv.getBoundingClientRect(), medio = tacto && Math.abs(r.top + r.height / 2 - innerHeight / 2) < r.height * .3;
      visto = quieto ? 1 : Math.min(1, visto + dt / (1.4 + k * .25)); lleno = lim(lleno + (quiere || medio ? dt / .8 : -dt / .5));
      const [x, w, h, d, cambio] = ajustar(cv), firma = Math.round(visto * 200) * 1000 + Math.round(lleno * 200);
      if (firma === ultimo && !cambio) return; ultimo = firma;
      x.clearRect(0, 0, w, h);
      const e = Math.min(w * .9 / ANCHO, h * .84 / ALTO) * (1 + lleno * .04);
      x.save(); x.translate((w - ANCHO * e) / 2, (h - ALTO * e) / 2);
      trazar(x, mapa.borde, { escala: e, grosor: d, color: TINTA, alfa: .26 });
      mapa.niveles.forEach((s, i) => { if (!propios.includes(i)) trazar(x, s, { escala: e, grosor: d, color: TINTA, avance: eio(lleno), alfa: .5 }); });
      propios.forEach((i) => trazar(x, mapa.niveles[i], { escala: e, grosor: 1.7 * d, color: PROFUNDA, avance: eio(visto) }));
      const [px, py] = puntoEn(mapa.niveles[k + 4], 130 + k * 80, 150 + (k % 2) * 60);
      x.fillStyle = MENTA; x.strokeStyle = PROFUNDA; x.lineWidth = 1.5 * d; x.beginPath(); x.arc(px * e, py * e, 6 * d * eio(visto), 0, 6.2832); x.fill(); x.stroke();
      x.restore();
    });
  });
}

/* ---------- cierre: el mapa vuelve a dibujarse sobre profunda ---------- */
function cierre() {
  const sec = $('#cierre'), cv = $('.cierre__cv');
  animar(sec, (t) => {
    const [x, w, h, d] = ajustar(cv, 1.5), r = sec.getBoundingClientRect(), k = quieto ? 1 : lim((innerHeight - r.top) / (innerHeight * 1.05));
    x.clearRect(0, 0, w, h);
    const ancho = w > h, e = ancho ? h * .92 / ALTO : w * 1.12 / ANCHO;
    x.save(); x.translate(ancho ? w - ANCHO * e * .98 : (w - ANCHO * e) / 2, ancho ? (h - ALTO * e) / 2 : h * .08);
    trazar(x, mapa.borde, { escala: e, grosor: 1.3 * d, color: MENTA, avance: eio(k), alfa: .55 });
    mapa.niveles.forEach((s, i) => { const onda = .5 + .5 * Math.sin(t * 1.5 - i * .75); trazar(x, s, { escala: e, grosor: (1 + onda * .7) * d, color: MENTA, avance: eio(lim(k * 1.5 - i * .045)), alfa: .13 + (quieto ? .2 : Math.pow(onda, 4) * .6) }); });
    x.restore();
  });
}

(async () => {
  await fuentesListas();
  montar('capas');
  const espera = carga();
  try { portada(); } catch (e) { console.error(e); }
  await espera;
  cortes(); cierre();
})();
