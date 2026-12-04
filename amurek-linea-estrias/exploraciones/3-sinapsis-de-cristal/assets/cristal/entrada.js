/* =========================================================
   AMUREK · entrada «sinapsis de cristal»
   Un viaje por dentro de una red de vidrio sobre la seda de la web. La cinta
   principal avanza; en cada sinapsis (un servicio) se le unen ideas que venían a
   su manera y brotan filamentos. Al final toda la red se recoge alrededor de un
   cristal: la idea de la persona. Ella completa la última conexión y entra.
   ========================================================= */
import * as THREE from 'three';
import { MENTA, PAPEL, AGUA, LILA, camino, liston, cristal, ambiente, fondo, filamentos, brote, orbe, nucleo, azar, lim, entre, eio } from './cristal.js';

const PRINCIPAL = [[1.8,-1.6,6],[1.8,-1.6,-6],[1.8,1.8,-6],[4.2,1.8,-6],[4.2,-2.2,-6],[4.2,-2.2,-16],[-.6,-2.2,-16],[-.6,-2.2,-22],[-.6,2.6,-22],[3,2.6,-22],[3,2.6,-32],[3,-1,-32],[5.4,-1,-32],[5.4,-1,-42],[.8,-1,-42],[.8,2.2,-42],[.8,2.2,-52],[4,2.2,-52],[4,-2,-52],[4,-2,-62],[1.4,-2,-62],[1.4,.4,-62],[1.4,.4,-75]];
const SERVICIOS = [
  { n: 'Branding', d: 'Tu voz y tu forma', en: [4.2, -2.2, -11], luz: MENTA, ramas: ['recta', 'curiosa'] },
  { n: 'Audiovisual', d: 'Video que se queda', en: [3, 2.6, -27], luz: AGUA, ramas: ['vuelta', 'escalera'] },
  { n: 'Redes y contenido', d: 'Conversación constante', en: [5.4, -1, -37], luz: MENTA, ramas: ['curiosa', 'recta'] },
  { n: 'Marketing digital', d: 'Llegar a quien importa', en: [.8, 2.2, -47], luz: LILA, ramas: ['escalera', 'vuelta'] },
  { n: 'Web y software', d: 'Donde todo funciona', en: [4, -2, -57], luz: MENTA, ramas: ['recta', 'curiosa'] }
];
/* dónde queda cada servicio cuando la red se recoge alrededor de la idea */
const ORBITA = [[-4.7, 2.0, .4], [-1.5, 4.0, -.8], [3.5, 3.1, .6], [4.8, -1.2, -.4], [1.0, -3.9, .8]];
const ORBITA_V = [[-2.5, 3.1, .4], [.2, 5.0, -.8], [2.6, 2.9, .6], [2.5, -2.5, -.4], [-2.2, -3.2, .8]];

/* cada manera de pensar es una manera de llegar: se arma desde la sinapsis hacia afuera y se invierte */
function rama(origen, tipo, rnd, lado) {
  const P = [new THREE.Vector3(...origen)], p = P[0].clone();
  const sx = lado % 2 ? -1 : 1, sy = origen[1] >= 0 ? 1 : -1;
  const ir = (x, y, z) => { p.x += x; p.y += y; p.z += z; P.push(p.clone()); };
  const l = (a, b) => a + rnd() * (b - a);
  if (tipo === 'recta') { ir(0, sy * l(2.4, 4), 0); ir(sx * l(7, 12), 0, 0); ir(0, 0, l(-7, 7)); ir(sx * l(2, 5), sy * l(2, 6), 0); ir(0, 0, l(-14, -6)); }
  else if (tipo === 'curiosa') { ir(sx * l(2.6, 3.6), 0, 0); for (let i = 0; i < 3; i++) { ir(0, sy * 2.2, 0); ir(sx * 1.5, 0, 0); ir(0, -sy * 2.2, 0); ir(sx * 1.5, 0, 0); } ir(0, sy * 3, 0); ir(sx * l(4, 7), 0, 0); }
  else if (tipo === 'vuelta') { ir(0, 0, 3.4); ir(sx * 3.8, 0, 0); ir(0, sy * 3.8, 0); ir(-sx * 2.4, 0, 0); ir(0, -sy * 2.1, 0); ir(sx * 6, 0, 0); ir(0, 0, l(4, 8)); ir(0, sy * l(4, 7), 0); ir(sx * l(4, 8), 0, 0); }
  else { for (let i = 0; i < 5; i++) { ir(sx * 2, 0, 0); ir(0, sy * 1.5, 0); } ir(0, 0, l(-9, -4)); ir(sx * l(4, 7), 0, 0); }
  P.reverse();
  return camino(P, tipo === 'recta' ? 1.6 : tipo === 'vuelta' ? 1.1 : .75, .2);
}

const U0 = .105;

export function crearEntrada(P, { alLlegar, alTerminar } = {}) {
  const H = document.documentElement;
  const $ = (s) => P.querySelector(s), $$ = (s) => [...P.querySelectorAll(s)];
  const lienzo = $('.en__cv'), sc = $('.en__sc'), caps = $$('.en__cap'), guias = $$('.en__guia button'), relleno = $('.en__guia b'), cta = $('.en__cta');
  const chico = matchMedia('(max-width: 760px)').matches;

  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, chico ? 1.35 : 1.6));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 400);
  const fd = fondo(R, { escala: chico ? .28 : .32 }); S.add(fd.cuadro);
  const rnd = azar(41), comun = ambiente(fd), gordoMain = { value: 0 };
  const fibras = [];
  const manojo = (opts, fOpts) => { const f = filamentos(comun, brote(rnd, opts), rnd, fOpts); fibras.push(f); S.add(f); return f; };

  /* ---------- la cinta principal ---------- */
  const pm = camino(PRINCIPAL, 1.3, .12), NM = pm.length;
  const puntoEn = (u, v = new THREE.Vector3()) => { const f = lim(u) * (NM - 1), i = Math.min(NM - 2, Math.floor(f)); return v.copy(pm[i]).lerp(pm[i + 1], f - i); };
  const uDe = (xyz) => { const q = new THREE.Vector3(...xyz); let b = 0, d = 1e9; pm.forEach((p, i) => { const k = p.distanceToSquared(q); if (k < d) { d = k; b = i; } }); return b / (NM - 1); };
  const principal = new THREE.Mesh(liston(pm, .36, .17, { torsion: .19, fase: .6, lados: 30 }), cristal(comun, { con: .1, filo: .004, frec: 11, estrias: .13, iris: .6, gordo: gordoMain }));
  principal.frustumCulled = false; S.add(principal);

  /* ---------- las sinapsis (servicios) y las ideas que llegan ---------- */
  const final = new THREE.Vector3(...PRINCIPAL[PRINCIPAL.length - 1]);
  const orbita = chico ? ORBITA_V : ORBITA;
  const nodos = SERVICIOS.map((s, k) => {
    const u = uDe(s.en), pos = puntoEn(u);
    const g = orbe(comun, .6, { luz: s.luz }); g.position.copy(pos); S.add(g);
    const f = manojo({ n: chico ? 18 : 28, radio: 3.2, nace: .6, plano: .75 }, { ancho: 1.6, tam: .17 }); f.position.copy(pos);
    const ramas = s.ramas.map((tipo, j) => {
      const m = new THREE.Mesh(liston(rama(pos.toArray(), tipo, rnd, j + k), .27, .12, { torsion: .45, fase: rnd() * 3, lados: 18 }), cristal(comun, { luz: [s.luz, MENTA, '#2fbf91', PAPEL][(j * 2 + k) % 4], sentido: 1, pulso: .95, frec: 4 + rnd() * 3, estrias: .1, iris: .5 }));
      m.frustumCulled = false; S.add(m); return { m, retraso: j * .18, con: 0, desfase: rnd() * .05 };
    });
    /* el arco de cristal que la une a la idea al final */
    const fin = final.clone().add(new THREE.Vector3(...orbita[k]));
    const d = fin.clone().sub(final), esquina = k % 2 ? new THREE.Vector3(fin.x, final.y, (final.z + fin.z) / 2) : new THREE.Vector3(final.x, fin.y, (final.z + fin.z) / 2);
    const arco = new THREE.Mesh(liston(camino([final, esquina, fin], Math.min(Math.abs(d.x), Math.abs(d.y)) * .95, .12), .17, .075, { torsion: .5, fase: k, lados: 18 }), cristal(comun, { luz: s.luz, sentido: -1, pulso: .95, frec: 3, estrias: .1, iris: .65 }));
    arco.frustumCulled = false; arco.visible = false; S.add(arco);
    return { ...s, u, pos, g, f, ramas, arco, fin, desde: -1, k: 0 };
  });

  /* la idea: el cristal del final y todo lo que brota de él */
  const idea = nucleo(comun, 1.35); idea.position.copy(final); S.add(idea);
  const corona = manojo({ n: chico ? 56 : 96, radio: chico ? 3.6 : 4.4, nace: 1.35, plano: .5 }, { ancho: 1.5, tam: .15 }); corona.position.copy(final);

  /* la gota de luz que vas siguiendo; al comienzo es una idea recién nacida, con filamentos */
  const guia = orbe(comun, .34, {}); S.add(guia);
  const brotando = manojo({ n: chico ? 30 : 46, radio: 2.5, nace: .38, plano: .55 }, { ancho: 1.4, tam: .13 });

  /* recorrido suave de la cámara a partir de la cinta (sin seguir cada giro, para no marear) */
  const TABLA = 240, suavizado = Array.from({ length: TABLA + 1 }, (_, i) => { const s = new THREE.Vector3(), t = new THREE.Vector3(); for (let k = -14; k <= 14; k++) s.add(puntoEn(i / TABLA + k * .0062, t)); return s.multiplyScalar(1 / 29); });
  const guiaEn = (u, v) => { const f = lim(u) * TABLA, i = Math.min(TABLA - 1, Math.floor(f)); return v.copy(suavizado[i]).lerp(suavizado[i + 1], f - i); };

  /* ---------- etiquetas ---------- */
  const caja = $('.en__nodos');
  const marca = (n, d, cl = '') => { const e = document.createElement('p'); e.className = 'en__nodo ' + cl; e.innerHTML = `<b>${n}</b>${d ? `<span>${d}</span>` : ''}`; caja.append(e); return e; };
  const marcas = nodos.map((n) => marca(n.n, n.d)), marcaIdea = marca('Tu idea', '', 'en__nodo--tu');

  let W = 1, Hh = 1;
  function medir() { W = P.clientWidth || innerWidth; Hh = P.clientHeight || innerHeight; R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); fd.medir(); fibras.forEach((f) => (f.u.uAlto.value = fd.pantalla.y)); }
  P.hidden = false; medir(); addEventListener('resize', medir);

  /* ---------- estado ---------- */
  let meta = 0, p = 0, intro = 0, arrancada = !H.classList.contains('pre-on'), vivo = true, cap = -2, desdeUltimo = 0;
  let carga = 0, sosteniendo = false, solo = false, inicioToque = 0, salida = null, llego = false, destello = null;
  const mira = new THREE.Vector2(), miraS = new THREE.Vector2();
  const ANCLAS = [0, .22, .46, .68, .94];
  const capDe = (v) => (v < .1 ? 0 : v < .34 ? 1 : v < .57 ? 2 : v < .795 ? 3 : v < .875 ? -1 : 4);
  const alcance = () => Math.max(1, sc.scrollHeight - sc.clientHeight);
  const irA = (k) => sc.scrollTo({ top: ANCLAS[k] * alcance(), behavior: 'smooth' });
  const capMeta = () => { const c = capDe(meta); return c < 0 ? 3 : c; };

  const alScroll = () => { meta = lim(sc.scrollTop / alcance()); };
  sc.addEventListener('scroll', alScroll, { passive: true });
  P.addEventListener('wheel', (e) => { if (!sc.contains(e.target)) sc.scrollTop += e.deltaY; }, { passive: true });
  document.addEventListener('carga:salida', () => setTimeout(() => (arrancada = true), 100), { once: true });
  document.addEventListener('carga:fin', () => P.classList.add('is-marca'), { once: true });
  if (arrancada) P.classList.add('is-marca');
  sc.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mira.set(e.clientX / W * 2 - 1, e.clientY / Hh * 2 - 1); }, { passive: true });
  guias.forEach((b, k) => b.addEventListener('click', () => irA(k)));

  /* conectar: mantener presionado o un clic (que completa solo) */
  cta.addEventListener('pointerdown', (e) => { if (e.button) return; sosteniendo = true; inicioToque = performance.now(); cta.setPointerCapture && cta.setPointerCapture(e.pointerId); });
  cta.addEventListener('pointerup', () => { if (!sosteniendo) return; sosteniendo = false; if (performance.now() - inicioToque < 320) solo = true; });
  cta.addEventListener('pointercancel', () => (sosteniendo = false));
  cta.addEventListener('click', (e) => { if (e.detail === 0) solo = true; });
  cta.addEventListener('contextmenu', (e) => e.preventDefault());
  $('.en__saltar').addEventListener('click', () => entrar('destello'));
  const tecla = (e) => {
    if (salida) return;
    if (e.key === 'Escape') return entrar('fundido');
    if (e.target.closest && e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); const k = capMeta(); k >= 4 ? (solo = true) : irA(k + 1); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); irA(Math.max(0, capMeta() - 1)); }
  };
  addEventListener('keydown', tecla);

  /* ---------- salida ---------- */
  function llegar() { if (llego) return; llego = true; alLlegar && alLlegar(); }
  function terminar() {
    if (!vivo) return; vivo = false;
    removeEventListener('resize', medir); removeEventListener('keydown', tecla);
    S.traverse((o) => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
    fd.soltar(); R.dispose(); R.forceContextLoss(); P.remove(); alTerminar && alTerminar();
    if (destello) setTimeout(() => destello.remove(), 1300);
  }
  function encender() { destello.animate([{ opacity: getComputedStyle(destello).opacity }, { opacity: 0 }], { duration: 1050, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }); }
  function entrar(forma) {
    if (salida) return;
    try { sessionStorage.setItem('amurek-portal', '1'); } catch {}
    scrollTo(0, 0); P.classList.add('is-leaving');
    setTimeout(() => { if (vivo) { llegar(); destello && encender(); terminar(); } }, 5000);   // si el navegador frena los cuadros
    if (forma === 'fundido') { salida = { fundido: true }; llegar(); P.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).onfinish = terminar; return; }
    destello = document.createElement('i'); destello.className = 'en__destello'; destello.setAttribute('aria-hidden', 'true'); document.body.append(destello);
    salida = { t: 0, hacia: p > .8 ? final.clone() : puntoEn(U0 + (1 - U0) * lim(p / .78)), de: null };
  }

  /* ---------- cuadro a cuadro ---------- */
  const g = new THREE.Vector3(), pos = new THREE.Vector3(), obj = new THREE.Vector3(), posF = new THREE.Vector3(), v = new THREE.Vector3(), mirando = new THREE.Vector3();
  let antes = performance.now(), reloj = 0, primero = true;
  /* centro: null en el viaje (etiqueta al lado); en el final, radio de la esfera en pantalla */
  function etiqueta(e, mundo, o, centro, abajo) {
    v.copy(mundo).project(cam);
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Hh;
    if (v.z >= 1 || x < 8 || x > W - 8 || y < 24 || y > Hh - 24) o = 0;
    e.style.opacity = o.toFixed(3); e.classList.toggle('is-centro', centro !== null); e.classList.toggle('is-izq', centro === null && x > W - 220); e.classList.toggle('is-abajo', abajo);
    if (centro !== null) e.style.setProperty('--sep', `${centro.toFixed(0)}px`);
    if (o > 0) e.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    return [x, y];
  }

  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.12, (ahora - antes) / 1000); antes = ahora; reloj += dt;
    if (!arrancada && !H.classList.contains('pre-on')) arrancada = true;
    if (!primero && !P.classList.contains('is-marca') && !document.getElementById('carga')) P.classList.add('is-marca');
    if (arrancada) intro = Math.min(1, intro + dt / 2.1);
    const ei = 1 - Math.pow(1 - intro, 3), vertical = cam.aspect < 1.05;
    if (!salida) { p += (meta - p) * (1 - Math.exp(-dt * 4.6)); if (Math.abs(meta - p) < .0002) p = meta; }

    const k = arrancada && !salida ? capDe(p) : -1;
    if (k !== cap) { cap = k; caps.forEach((c, n) => c.classList.toggle('is-on', n === k)); if (k >= 0) guias.forEach((b, n) => b.setAttribute('aria-current', n === k ? 'step' : 'false')); if (k === 4) desdeUltimo = reloj; P.classList.toggle('is-ultimo', k === 4); }
    relleno.style.transform = `scaleY(${lim(p / .94).toFixed(4)})`;
    if (!salida) {
      if (cap === 4 && meta > .993 && p > .975 && reloj - desdeUltimo > 1.3) solo = true;
      if (cap !== 4) { solo = false; sosteniendo = false; }
      carga = lim(carga + (sosteniendo ? dt / 1.05 : solo ? dt / .85 : -dt * 1.8));
      cta.style.setProperty('--carga', carga.toFixed(3));
      if (carga >= 1) entrar('destello');
    }
    comun.uCarga.value = carga; comun.uT.value = reloj + carga * 1.6;

    const um = U0 + (1 - U0) * lim(p / .78), rev = entre(p, .775, .94), erev = eio(rev);
    const encendido = um * (arrancada ? lim(intro * 1.35) : 0);
    const mu = principal.material.uniforms;
    mu.uCon.value = Math.max(.0001, encendido); mu.uCabeza.value = lim(encendido + .21); mu.uCola.value = rev > 0 ? eio(lim(rev * 1.5)) * 1.01 : -1;
    puntoEn(encendido, guia.position);
    const recien = 1 - entre(p, .03, .2);
    guia.visible = rev < .04; guia.latir(arrancada, dt, cam, reloj, 1.2); guia.scale.setScalar(1 + recien * .5 + .08 * Math.sin(reloj * 3));
    brotando.visible = recien > .01; brotando.position.copy(guia.position); brotando.u.uCrece.value = eio(lim((intro - .25) * 1.5)) * (.35 + .65 * recien); brotando.u.uFuerza.value = recien; brotando.rotation.z = reloj * .09; brotando.scale.setScalar(.7 + recien * .3);

    nodos.forEach((n, i) => {
      const llegado = um >= n.u - .004 && arrancada;
      if (llegado && n.desde < 0) n.desde = reloj; if (!llegado) n.desde = -1;
      const on = n.desde >= 0;
      const junta = eio(entre(rev, .08 + i * .06, .72 + i * .06));
      n.g.position.copy(n.pos).lerp(n.fin, junta); n.g.position.z += Math.sin(junta * Math.PI) * 3;
      n.g.latir(on, dt, cam, reloj, 1 + carga * .6);
      n.k = lim(n.k + (on ? dt / 1.15 : -dt * 2)); n.f.position.copy(n.g.position); n.f.u.uCrece.value = eio(n.k); n.f.scale.setScalar(1 - junta * .55); n.f.u.uFuerza.value = 1 - junta * .35;
      n.ramas.forEach((r) => {
        const dib = entre(um, n.u - .26 + r.desfase, n.u - .004), ru = r.m.material.uniforms;
        ru.uCabeza.value = Math.max(dib, .5 * ei); ru.uCola.value = rev > 0 ? lim(rev * 1.8) * 1.01 : -1;
        r.con = lim(r.con + (on && reloj - n.desde > r.retraso ? dt / 1.25 : -dt * 2)); ru.uCon.value = eio(r.con) * 1.02;
      });
      const a = entre(rev, .4 + i * .05, .95), au = n.arco.material.uniforms;
      n.arco.visible = a > .005; au.uCabeza.value = a * 1.001; au.uCon.value = Math.max(.0001, entre(rev, .55 + i * .05, 1)) * 1.01;
    });
    const brilla = entre(p, .8, .93);
    idea.visible = p > .5; idea.latir(.12 + brilla * .75 + carga * .7, reloj); idea.scale.setScalar(.55 + brilla * .45 + carga * .22);
    corona.visible = p > .74; corona.u.uCrece.value = entre(p, .8, .95) * .82 + carga * .18; corona.u.uFuerza.value = .85 + carga * .5; corona.rotation.z = reloj * .035 + carga * .5; corona.scale.setScalar(1 + carga * .18);

    /* ---------- cámara: dentro de la red → frente a la idea ---------- */
    guiaEn(um, g);
    miraS.lerp(mira, Math.min(1, dt * 2.6));
    pos.set(-.1 + (g.x - 1.8) * .3 + miraS.x * .85, 1.8 + g.y * .3 - miraS.y * .55, g.z + (vertical ? 19.5 : 15) + (1 - ei) * 10);
    obj.set(pos.x * .3 + 1.35 + (g.x - 1.8) * .16, g.y * .2 + .1, g.z - 5);
    const lejos = vertical ? lim(13.4 / cam.aspect, 22, 31) : 16.6 * lim(1.55 / cam.aspect, 1, 1.34);
    posF.set(final.x + miraS.x * 1.5, final.y + .35 - miraS.y * 1.0, final.z + lejos);
    pos.lerp(posF, erev); pos.y += Math.sin(erev * Math.PI) * 2.4; pos.x -= Math.sin(erev * Math.PI) * 3; obj.lerp(final, erev);
    let cx = vertical ? 0 : .13 + erev * .045, cy = vertical ? .12 + erev * .06 : erev * .015;

    if (salida && !salida.fundido) {
      if (!salida.de) salida.de = { pos: cam.position.clone(), obj: mirando.clone() };
      salida.t = Math.min(1, salida.t + dt / 1.3);
      const t = salida.t, m = Math.pow(t, 2.4), gira = eio(lim(t * 1.6));
      v.copy(salida.de.pos).sub(salida.hacia).normalize().multiplyScalar(1.5).add(salida.hacia);
      pos.copy(salida.de.pos).lerp(v, m); obj.copy(salida.de.obj).lerp(salida.hacia, gira); cx *= 1 - gira; cy *= 1 - gira;
      destello.style.opacity = entre(t, .5, .93).toFixed(3);
      if (t >= 1) { llegar(); encender(); terminar(); return; }
    }

    cam.position.copy(pos); cam.lookAt(obj); mirando.copy(obj);
    cam.setViewOffset(W, Hh, -cx * W, cy * Hh, W, Hh); cam.updateMatrixWorld();
    comun.uCerca.value = 17 + erev * 12; comun.uLejos.value = 50 + erev * 18; comun.uPegado.value = 8.5 * (1 - erev) + .01;
    gordoMain.value = carga * .05;
    fd.intensidad.value = .5 + erev * .1 + carga * .25;
    fd.pintar(reloj * 1.1 + p * 170 + 6, .5 + miraS.x * .5, .5 - miraS.y * .5);
    R.render(S, cam);

    /* etiquetas: en el viaje junto a cada sinapsis; al final, alrededor de la idea */
    const quieta = arrancada && !salida;
    nodos.forEach((n, i) => {
      const d = pos.z - n.pos.z;
      let o = quieta && rev < .05 && n.desde >= 0 ? entre(d, 3, 7) * (1 - entre(d, 21, 29)) : 0;
      if (quieta && rev >= .05) o = entre(rev, .72, 1) * (1 - lim(carga * 1.6));
      const alFinal = rev >= .05, o2 = orbita[i];
      const px = .6 / (Math.max(1, pos.z - n.g.position.z) * Math.tan(cam.fov * Math.PI / 360)) * Hh / 2;
      const [x, y] = etiqueta(marcas[i], n.g.position, o, alFinal ? px + 8 : null, alFinal && o2[1] < 0);
      if (!alFinal && o > 0 && (vertical ? y > Hh * .56 : x < W * .47 && y > Hh * .44)) marcas[i].style.opacity = '0';
    });
    v.set(final.x + .9, final.y - 2.05, final.z);
    etiqueta(marcaIdea, v, quieta ? entre(rev, .85, 1) * (1 - lim(carga * 1.6)) : 0, null, true);
    if (primero) { primero = false; window.__entradaLista = true; }
  }

  sc.scrollTop = 0; requestAnimationFrame(cuadro); sc.focus({ preventScroll: true });
  return { ir: irA, entrar };
}
