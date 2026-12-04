/* =========================================================
   AMUREK · sinapsis de cristal en el inicio (WebGL)
   - Portada: la idea (cristal facetado) recibe cintas de vidrio y de ella brotan filamentos.
   - Cómo trabajamos: la misma materia piensa, conecta, toma forma y se lanza.
   ========================================================= */
import * as THREE from 'three';
import { MENTA, AGUA, LILA, PAPEL, camino, repartir, liston, cristal, ambiente, fondo, filamentos, brote, orbe, nucleo, azar, lim, entre, eio } from './cristal.js';

const H = document.documentElement;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('motion-off') || /[?&]still/.test(location.search);
const raton = new THREE.Vector2();
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') raton.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });

function base(lienzo, fov, z) {
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.35 : 1.6)); R.setClearColor(0x000000, 0);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 120); cam.position.set(0, 0, z);
  const fd = fondo(R, { escala: .3 }), comun = ambiente(fd), fibras = [];
  const tallas = () => { const b = lienzo.getBoundingClientRect(), w = Math.max(1, b.width), h = Math.max(1, b.height); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); fd.medir(); fibras.forEach((f) => (f.u.uAlto.value = fd.pantalla.y)); return [w, h]; };
  return { R, S, cam, fd, comun, fibras, tallas };
}
/* solo dibuja cuando se ve y la entrada ya terminó */
function ciclo(lienzo, medir, pintar) {
  let visto = false, antes = performance.now(), t = 0;
  new IntersectionObserver(([e]) => (visto = e.isIntersecting), { rootMargin: '140px 0px' }).observe(lienzo);
  new ResizeObserver(medir).observe(lienzo); medir();
  (function paso(ahora) {
    requestAnimationFrame(paso);
    const dt = Math.min(.34, Math.max(0, (ahora - antes) / 1000)); antes = ahora;
    if (!visto || document.hidden || H.classList.contains('adp-on') || H.classList.contains('pre-on')) return;
    const q = quieto(); t += q ? 0 : dt; pintar(q ? 0 : t, q ? 1 : dt, q);
  })(performance.now());
}

/* ---------- portada ---------- */
export function portada(lienzo) {
  const { R, S, cam, fd, comun, fibras, tallas } = base(lienzo, 35, 18);
  comun.uCerca.value = 19; comun.uLejos.value = 34;
  const rnd = azar(5), todo = new THREE.Group(), g = new THREE.Group(); todo.add(g); S.add(todo);
  const cinta = (paso, radio, ancho, opts, giro) => {
    const m = new THREE.Mesh(liston(camino(paso, radio, .12), ancho, ancho * .48, { torsion: giro, fase: rnd() * 3, lados: 30 }), cristal(comun, opts)); m.frustumCulled = false; g.add(m); return m;
  };
  const centro = [6.2, .25, 0];
  const cintas = [
    { m: cinta([[16.4, -1.3, -1], [10, -1.3, -1], [10, 2.4, -.5], [8.2, 2.4, .3], [8.2, .25, .1], centro], .95, .34, { luz: MENTA, filo: .02, frec: 6, iris: .68 }, .36), t: .1, d: 1.9 },
    { m: cinta([[1.4, 7.4, -3], [1.4, 4.4, -2.4], [3.7, 4.4, -1.4], [3.7, .25, -.7], centro], 1.15, .2, { luz: AGUA, filo: .04, frec: 4, iris: .75, estrias: .11 }, .5), t: .7, d: 1.4 },
    { m: cinta([[12.7, -7.4, 1], [12.7, -3.8, 1], [9.5, -3.8, .8], [9.5, -2.7, .6], [6.2, -2.7, .3], centro], .9, .19, { luz: MENTA, filo: .04, frec: 5, iris: .65, estrias: .11 }, .5), t: 1.0, d: 1.4 },
    { m: cinta([[-.4, -6.4, -5], [2.9, -6.4, -3.6], [2.9, -1.9, -1.6], [4.6, -1.9, -.8], [4.6, .25, -.3], centro], .85, .11, { luz: LILA, filo: .05, frec: 5, iris: .7, estrias: .08 }, .7), t: 1.3, d: 1.4 }
  ];
  const idea = nucleo(comun, 1.12); idea.position.set(...centro); g.add(idea);
  const corona = filamentos(comun, brote(rnd, { n: innerWidth < 760 ? 36 : 62, radio: 3.5, nace: 1.1, plano: .5 }), rnd, { ancho: 1.35, tam: .13 }); corona.position.set(...centro); g.add(corona); fibras.push(corona);
  const gotas = [[10, .6, -.7, .34, AGUA, 1.2], [3.7, 2.5, -1, .27, MENTA, 1.5], [8, -2.7, .45, .3, LILA, 1.8]].map(([x, y, z, r, luz, t]) => { const o = orbe(comun, r, { luz }); o.position.set(x, y, z); g.add(o); return { o, t }; });
  let vida = 0;
  const medir = () => {
    tallas();
    const medio = Math.tan(cam.fov * Math.PI / 360) * 18, ancho = medio * cam.aspect;
    if (cam.aspect < 1) { const s = lim(ancho / 9.4, .28, .46); g.scale.setScalar(s); todo.position.set(-centro[0] * s + .95, 3.85, 0); }
    else { const s = lim(ancho / 12.4, .62, 1.04); g.scale.setScalar(s); todo.position.set(ancho * .47 - centro[0] * s, .1, 0); }
  };
  ciclo(lienzo, medir, (t, dt, q) => {
    vida = q ? 9 : vida + dt;
    const b = lienzo.getBoundingClientRect(), salida = lim(-b.top / Math.max(1, b.height));
    comun.uT.value = t;
    cintas.forEach((c) => { const k = eio(lim((vida - c.t) / c.d)), u = c.m.material.uniforms; u.uCabeza.value = k * 1.001; u.uCon.value = Math.max(.0001, eio(lim((vida - c.t - .45) / c.d))) * 1.01; c.m.visible = k > .004; });
    const nace = eio(lim((vida - 1.5) / 1.2));
    idea.latir(.2 + nace * .72, t); idea.scale.setScalar(.7 + .3 * eio(lim(vida / 1.2)));
    corona.u.uCrece.value = eio(lim((vida - 1.8) / 2)); corona.u.uFuerza.value = .85; corona.rotation.z = t * .045;
    gotas.forEach((x) => x.o.latir(vida > x.t, dt, cam, t, .85));
    g.rotation.set(Math.sin(t * .23) * .035 + raton.y * .07, -.16 + Math.sin(t * .17) * .07 + raton.x * .13 - salida * .55, 0);
    g.position.y = Math.sin(t * .5) * .13 + salida * 2.4;
    fd.pintar(t * .9 + 8, .5 + raton.x * .4, .5 - raton.y * .4);
    R.render(S, cam);
  });
}

/* ---------- cómo trabajamos: pensamos → conectamos → damos forma → lanzamos ---------- */
export function proceso(lienzo) {
  const { R, S, cam, fd, comun, fibras, tallas } = base(lienzo, 40, 15);
  const host = lienzo.closest('[data-scene-host]') || lienzo.parentElement;
  comun.uCerca.value = 15; comun.uLejos.value = 27;
  const g = new THREE.Group(); S.add(g);
  const N = 5, M = 170, rnd = azar(7);
  const forma = (paso, radio) => repartir(camino(paso, radio, .06), M);
  const paseo = (ini, pasos, largo) => {
    const P = [ini.slice()], p = ini.slice(); let eje = 0;
    for (let i = 0; i < pasos; i++) { eje = (eje + 1 + (rnd() < .3 ? 1 : 0)) % 3; const tope = eje === 2 ? 1.2 : 2.4; let v = (rnd() < .5 ? -1 : 1) * largo * (.7 + rnd() * .8); if (Math.abs(p[eje] + v) > tope) v = -v; p[eje] += v; P.push(p.slice()); }
    return P;
  };
  /* 0 · pensar: una cinta que explora, y pensamientos sueltos */
  const E0 = [forma(paseo([-1.7, -1.3, 0], 13, 1.6), .65)];
  for (let i = 1; i < N; i++) { const a = i / (N - 1) * Math.PI * 2 + .5, c = [Math.cos(a) * 3.1, Math.sin(a) * 2.6, (rnd() - .5) * 2]; E0.push(forma(paseo(c, 3, .5), .26)); }
  /* 1 · conectar: cinco caminos distintos llegan a la idea */
  const E1 = [
    forma([[-4.4, -2.7, 0], [-2.2, -2.7, 0], [-2.2, 0, 0], [0, 0, 0]], 1),
    forma([[-3.7, 3.1, -1], [-3.7, 1.6, -1], [-2.4, 1.6, -1], [-2.4, 3.1, -1], [-1.1, 3.1, -1], [-1.1, 1.4, 0], [0, 1.4, 0], [0, 0, 0]], .62),
    forma([[3.9, 3.2, 1], [3.9, 0, 1], [0, 0, 0]], 1.5),
    forma([[4.1, -2.9, -1], [3, -2.9, -1], [3, -1.9, -1], [1.8, -1.9, -1], [1.8, -1.1, 0], [0, -1.1, 0], [0, 0, 0]], .45),
    forma([[-.4, -3.7, 1.4], [1.2, -3.7, 1.4], [1.2, -2.4, 1.4], [-1.1, -2.4, .6], [-1.1, -1.1, .4], [0, -1.1, 0], [0, 0, 0]], .6)
  ];
  /* 2 · forma: arcos anidados con la geometría del logotipo */
  const E2 = Array.from({ length: N }, (_, i) => { const w = .62 + i * .6; return forma([[-w, -2.8, 0], [-w, -.55 + w, 0], [w, -.55 + w, 0], [w, -2.8, 0]], w); });
  /* 3 · lanzar: todo sube en la misma dirección */
  const E3 = Array.from({ length: N }, (_, i) => { const o = (i - 2) * .56; return forma([[-4.5, -2.6 + o, 0], [-1.2 - o, -2.6 + o, 0], [-1.2 - o, -.2 + o * .6, 0], [1.1 - o, -.2 + o * .6, 0], [1.1 - o, 3.6 - Math.abs(i - 2) * .7, 0]], 1); });
  const E = [E0, E1, E2, E3];
  const anchos = [.27, .17, .2, .15, .13], luces = [MENTA, AGUA, '#2fbf91', LILA, PAPEL];
  const cintas = Array.from({ length: N }, (_, i) => {
    const act = E0[i].map((v) => v.clone()), geo = liston(act, anchos[i], anchos[i] * .48, { torsion: .5 - i * .04, fase: i, lados: 24 });
    const m = new THREE.Mesh(geo, cristal(comun, { luz: luces[i], pulso: .9, frec: 2 + i * .6, iris: .65, estrias: .11 })); m.frustumCulled = false; g.add(m);
    const punta = orbe(comun, anchos[i] * 1.15, { luz: luces[i] }); g.add(punta);
    return { act, geo, m, punta };
  });
  const idea = nucleo(comun, .85); g.add(idea);
  const corona = filamentos(comun, brote(rnd, { n: innerWidth < 760 ? 30 : 52, radio: 3.1, nace: .85, plano: .6 }), rnd, { ancho: 1.35, tam: .13 }); g.add(corona); fibras.push(corona);
  let ultimo = -1, P = 0, intro = 0;
  const medir = () => {
    const [w] = tallas();
    const medio = Math.tan(cam.fov * Math.PI / 360) * 15, ancho = medio * cam.aspect;
    if (w < 760) { g.scale.setScalar(lim(ancho / 5.4, .33, .58)); g.position.set(0, medio * .38, 0); }
    else { const s = lim(ancho / 10.6, .5, .96); g.scale.setScalar(s); g.position.set(ancho * .43, -.1, 0); }
  };
  ciclo(lienzo, medir, (t, dt, q) => {
    const b = host.getBoundingClientRect(), k = q ? 1 : lim(-b.top / Math.max(1, b.height - innerHeight));
    const meta = entre(k, .13, .28) + entre(k, .4, .55) + entre(k, .68, .83);
    P += (meta - P) * Math.min(1, dt * 7); intro = q ? 1 : Math.min(1, intro + dt / 1.6);
    if (Math.abs(P - ultimo) > .001) {
      ultimo = P; const a = Math.min(2, Math.floor(P)), f = P - a;
      cintas.forEach((c, i) => { const m = eio(lim((f - i * .05) / .8)); for (let j = 0; j < M; j++) c.act[j].copy(E[a][i][j]).lerp(E[a + 1][i][j], m); c.geo.armar(c.act); });
    }
    comun.uT.value = t;
    const piensa = 1 - entre(P, .15, .8), red = lim(1 - Math.abs(P - 1) * 1.5), formado = lim(1 - Math.abs(P - 2) * 1.5), lanza = entre(P, 2.15, 3);
    cintas.forEach((c, i) => {
      const u = c.m.material.uniforms, dib = eio(lim(intro * 1.5 - i * .1));
      u.uCabeza.value = dib * 1.001; u.uCon.value = i === 0 ? 1.01 : eio(entre(P, .35 + i * .08, .95 + i * .08)) * 1.01;
      const fin = Math.min(M - 1, Math.floor(dib * (M - 1))); c.punta.position.copy(c.act[fin]);
      c.punta.visible = dib > .02 && red < .6; c.punta.latir(i === 0 || P > .9, dt, cam, t, .8 + lanza * .5);
    });
    /* la idea: piensa al centro, recibe las conexiones, se guarda en la forma y sale disparada */
    const y = -.55 * formado + lanza * 3.9, x = lanza * 1.1;
    idea.position.set(x, y, .15); idea.scale.setScalar(Math.max(.001, intro * (.6 + red * .55 - formado * .25 + lanza * .05)));
    idea.latir(.25 + red * .7 + lanza * .7, t);
    corona.position.copy(idea.position); corona.u.uCrece.value = Math.max(piensa * intro, red * .72, lanza); corona.u.uFuerza.value = Math.max(piensa * .8, red * .55, lanza * .75) * (1 - formado);
    corona.rotation.z = t * .06; corona.scale.setScalar(1 - red * .25 - lanza * .5);
    g.rotation.set(raton.y * .1 + Math.sin(t * .31) * .04 + (1 - entre(P, 1.4, 2)) * .1, raton.x * .22 + Math.sin(t * .22) * .17 * (1 - entre(P, 1.5, 2) * .55) - .12, 0);
    fd.pintar(t * 1.1 + k * 90 + 20);
    R.render(S, cam);
  });
}
