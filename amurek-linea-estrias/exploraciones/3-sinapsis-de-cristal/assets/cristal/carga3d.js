/* =========================================================
   AMUREK · carga en cristal
   La curva del logotipo, en vidrio, cruza la seda. En cada sinapsis que toca,
   brotan filamentos. Al final se recoge en una gota de luz que cierra el nombre.
   ========================================================= */
import * as THREE from 'three';
import { MENTA, AGUA, LILA, camino, liston, cristal, ambiente, fondo, filamentos, brote, orbe, azar, lim, eio } from './cristal.js';

const C = window.__carga;
if (C && !C.quieto && C.activa()) { try { crear(); } catch (e) { console.warn(e); } }

function crear() {
  const R = new THREE.WebGLRenderer({ canvas: C.lienzo, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.4 : 1.7));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 120);
  const fd = fondo(R, { escala: .34 }); S.add(fd.cuadro); fd.intensidad.value = .52;
  const comun = ambiente(fd); comun.uCerca.value = 30; comun.uLejos.value = 60;
  const g = new THREE.Group(); S.add(g);
  const rnd = azar(12);

  const pts = camino([[-11.5, -.35, 0], [-1.86, -.35, 0], [-1.86, .98, 0], [-.62, .98, .35], [-.62, -1.24, .35], [.62, -1.24, -.2], [.62, .98, -.2], [1.86, .98, 0], [1.86, -.35, 0], [11.5, -.35, 0]], .62, .07);
  const N = pts.length, en = (u, v = new THREE.Vector3()) => { const f = lim(u) * (N - 1), i = Math.min(N - 2, Math.floor(f)); return v.copy(pts[i]).lerp(pts[i + 1], f - i); };
  const uDe = (x, y) => { let b = 0, d = 1e9; pts.forEach((p, i) => { const k = (p.x - x) ** 2 + (p.y - y) ** 2; if (k < d) { d = k; b = i; } }); return b / (N - 1); };
  const cinta = new THREE.Mesh(liston(pts, .3, .15, { torsion: .42, fase: .5, lados: 32 }), cristal(comun, { con: .0001, filo: .015, frec: 7, estrias: .12, iris: .62 }));
  cinta.frustumCulled = false; g.add(cinta);

  const brotes = [];
  const nodos = [[-3.7, -.35, MENTA, 2.3], [-1.24, .98, AGUA, 1.9], [0, -1.24, MENTA, 2.1], [1.24, .98, LILA, 1.9]].map(([x, y, luz, radio]) => {
    const u = uDe(x, y), p = en(u);
    const o = orbe(comun, .27, { luz }); o.position.copy(p); o.position.z += .12; g.add(o);
    const f = filamentos(comun, brote(rnd, { n: 22, radio, nace: .22, plano: .45 }), rnd, { ancho: 1.5, tam: .15 }); f.position.copy(o.position); g.add(f); brotes.push(f);
    return { u, o, f, k: 0 };
  });
  const guia = orbe(comun, .25, {}); g.add(guia);
  const fin = uDe(3.5, -.35), v = new THREE.Vector3();

  let W = 1, H = 1;
  const medir = () => {
    W = C.el.clientWidth || innerWidth; H = C.el.clientHeight || innerHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); fd.medir();
    brotes.forEach((f) => (f.u.uAlto.value = fd.pantalla.y));
    g.scale.setScalar(cam.aspect < 1.25 ? lim(cam.aspect * .8, .36, 1) : 1);
  };
  medir(); addEventListener('resize', medir);

  let vivo = true, t = -1, antes = performance.now(), inicio = 0, saliendo = 0, salto = false;
  document.addEventListener('carga:salida', () => (saliendo = .0001), { once: true });
  document.addEventListener('carga:fin', () => {
    vivo = false; removeEventListener('resize', medir);
    S.traverse((o) => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); fd.soltar(); R.dispose(); R.forceContextLoss();
  }, { once: true });

  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.1, (ahora - antes) / 1000); antes = ahora;
    if (t >= 0) t = (ahora - inicio) / 1000;
    const tt = Math.max(0, t);
    comun.uT.value = tt;
    const traza = eio(lim((tt - .15) / 1.85)), recoge = eio(lim((tt - 2.25) / .6));
    const cabeza = traza + (fin - 1) * recoge, cola = fin * recoge, u = cinta.material.uniforms;
    u.uCabeza.value = Math.max(cola, cabeza); u.uCola.value = cola; u.uCon.value = Math.max(.0001, u.uCabeza.value);
    cinta.visible = !salto && tt > .12;
    en(u.uCabeza.value, guia.position); guia.position.z += .1; guia.visible = cinta.visible; guia.latir(tt > .15, dt, cam, tt, 1.15);
    nodos.forEach((n) => {
      const on = traza >= n.u && tt > .15;
      n.k = on ? lim((tt - (n.desde || (n.desde = tt))) / .95) : 0; n.f.u.uCrece.value = Math.max(eio(n.k), .34 * lim(tt / .9)); n.f.u.uFuerza.value = (on ? 1 : .55) * (1 - recoge);
      n.o.latir(on, dt, cam, tt); n.o.scale.setScalar((on ? 1 : .001) * (1 - recoge)); n.o.visible = on && recoge < .98;
    });
    saliendo && (saliendo = Math.min(1, saliendo + dt / 1.05));
    const gira = 1 - eio(lim(tt / 2.5));
    g.rotation.set(.07 * gira, -.34 * gira + Math.sin(tt * .5) * .015, 0);
    cam.position.set(0, 0, 21.5 - 2 * eio(lim(tt / 2.6)) - 9 * eio(saliendo)); cam.lookAt(0, 0, 0);
    fd.pintar(tt * 3.2 + 8 + (performance.now() / 1000) * .2);
    R.render(S, cam);
    if (t < 0) { if (C.empezar()) { t = 0; inicio = performance.now(); } else vivo = false; return; }
    if (!salto && recoge >= 1) {
      salto = true;
      v.copy(guia.position).applyMatrix4(g.matrixWorld).project(cam);
      const alto = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z;
      C.saltar((v.x + 1) / 2 * W, (1 - v.y) / 2 * H, .5 * g.scale.x / alto * H);
    }
  }
  requestAnimationFrame(cuadro);
}
