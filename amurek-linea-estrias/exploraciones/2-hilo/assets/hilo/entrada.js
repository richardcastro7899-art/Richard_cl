/* =========================================================
   AMUREK · entrada «el hilo»
   Un viaje por dentro de una red de ideas, sobre la seda de la web.
   El hilo principal avanza; en cada sinapsis se le unen ideas que venían a su
   manera (una recta, una curiosa, una que da la vuelta, una por escalones) y se
   encienden. Cada sinapsis es un servicio. Al final la cámara sale y se ve todo
   conectado; la persona completa la última conexión y entra.
   ========================================================= */
import * as THREE from 'three';
import { PAPEL, MENTA, camino, tubo, esmalte, ambiente, sinapsis, halo, azar, lim, suave, entre, eio } from './hilo.js';

const PRINCIPAL = [[1.8,-1.6,6],[1.8,-1.6,-6],[1.8,1.8,-6],[4.2,1.8,-6],[4.2,-2.2,-6],[4.2,-2.2,-16],[-.6,-2.2,-16],[-.6,-2.2,-22],[-.6,2.6,-22],[3,2.6,-22],[3,2.6,-32],[3,-1,-32],[5.4,-1,-32],[5.4,-1,-42],[.8,-1,-42],[.8,2.2,-42],[.8,2.2,-52],[4,2.2,-52],[4,-2,-52],[4,-2,-62],[1.4,-2,-62],[1.4,.4,-62],[1.4,.4,-75]];
const SERVICIOS = [
  { n: 'Branding', d: 'Tu voz y tu forma', en: [4.2, -2.2, -11], ramas: ['recta', 'curiosa', 'vuelta'] },
  { n: 'Audiovisual', d: 'Video que se queda', en: [3, 2.6, -27], ramas: ['vuelta', 'escalera', 'recta'] },
  { n: 'Redes y contenido', d: 'Conversación constante', en: [5.4, -1, -37], ramas: ['curiosa', 'recta', 'escalera'] },
  { n: 'Marketing digital', d: 'Llegar a quien importa', en: [.8, 2.2, -47], ramas: ['escalera', 'vuelta', 'curiosa'] },
  { n: 'Web y software', d: 'Donde todo funciona', en: [4, -2, -57], ramas: ['recta', 'curiosa', 'vuelta'] }
];
const FINAL = { n: 'Tu idea', en: [1.4, .4, -75], ramas: ['recta', 'vuelta', 'curiosa', 'escalera'] };

/* cada manera de pensar es una manera de llegar: se arma desde la sinapsis hacia afuera y se invierte */
function rama(origen, tipo, rnd, lado) {
  const P = [new THREE.Vector3(...origen)], p = P[0].clone();
  const sx = lado % 2 ? -1 : 1, sy = origen[1] >= 0 ? 1 : -1;
  const ir = (x, y, z) => { p.x += x; p.y += y; p.z += z; P.push(p.clone()); };
  const l = (a, b) => a + rnd() * (b - a);
  if (tipo === 'recta') { ir(0, sy * l(2, 4), 0); ir(sx * l(7, 12), 0, 0); ir(0, 0, l(-7, 7)); ir(sx * l(2, 5), sy * l(2, 6), 0); ir(0, 0, l(-14, -6)); }
  else if (tipo === 'curiosa') { ir(sx * l(2.4, 3.4), 0, 0); for (let i = 0; i < 4; i++) { ir(0, sy * 2, 0); ir(sx * 1.25, 0, 0); ir(0, -sy * 2, 0); ir(sx * 1.25, 0, 0); } ir(0, sy * 3, 0); ir(sx * l(4, 7), 0, 0); }
  else if (tipo === 'vuelta') { ir(0, 0, 3); ir(sx * 3.4, 0, 0); ir(0, sy * 3.4, 0); ir(-sx * 2.2, 0, 0); ir(0, -sy * 1.9, 0); ir(sx * 6, 0, 0); ir(0, 0, l(4, 8)); ir(0, sy * l(4, 7), 0); ir(sx * l(4, 8), 0, 0); }
  else { for (let i = 0; i < 6; i++) { ir(sx * 1.7, 0, 0); ir(0, sy * 1.25, 0); } ir(0, 0, l(-9, -4)); ir(sx * l(4, 7), 0, 0); }
  P.reverse();
  return camino(P, tipo === 'recta' ? 1.4 : tipo === 'vuelta' ? .9 : .62, .2);
}
const U0 = .105;

export function crearEntrada(P, { alLlegar, alTerminar } = {}) {
  const H = document.documentElement;
  const $ = (s) => P.querySelector(s), $$ = (s) => [...P.querySelectorAll(s)];
  const lienzo = $('.en__cv'), sc = $('.en__sc'), caps = $$('.en__cap'), guias = $$('.en__guia button'), relleno = $('.en__guia b'), cta = $('.en__cta');
  const chico = matchMedia('(max-width: 760px)').matches;

  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, chico ? 1.5 : 1.8));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 400);
  const seda = window.amurekSeda && window.amurekSeda($('.en__seda'), chico ? .32 : .36);

  const rnd = azar(41), comun = ambiente(), gordoMain = { value: 0 };

  /* ---------- hilo principal ---------- */
  const pm = camino(PRINCIPAL, 1.25, .13), NM = pm.length;
  const puntoEn = (u, v = new THREE.Vector3()) => { const f = lim(u) * (NM - 1), i = Math.min(NM - 2, Math.floor(f)); return v.copy(pm[i]).lerp(pm[i + 1], f - i); };
  const uDe = (xyz) => { const q = new THREE.Vector3(...xyz); let b = 0, d = 1e9; pm.forEach((p, i) => { const k = p.distanceToSquared(q); if (k < d) { d = k; b = i; } }); return b / (NM - 1); };
  const principal = new THREE.Mesh(tubo(pm, .2, 18), esmalte(comun, { base: '#39423f', luz: MENTA, con: .1, filo: .004, sentido: -1, pulso: .8, frec: 11, gordo: gordoMain }));
  principal.frustumCulled = false; S.add(principal);

  /* ---------- sinapsis y las ideas que llegan ---------- */
  const luces = [MENTA, PAPEL, '#2fbf91', MENTA];
  const nodos = [...SERVICIOS, FINAL].map((s, k) => {
    const final = k === SERVICIOS.length, u = final ? 1 : uDe(s.en), pos = puntoEn(u);
    const g = sinapsis(final ? .52 : .37, final ? PAPEL : MENTA); g.position.copy(pos); S.add(g);
    const ramas = s.ramas.map((tipo, j) => {
      const pts = rama(pos.toArray(), tipo, rnd, j + k);
      const m = new THREE.Mesh(tubo(pts, .09 + rnd() * .06, 12), esmalte(comun, { base: '#4b5551', luz: luces[(j + k) % 4], sentido: 1, pulso: .9, frec: 4 + rnd() * 3 }));
      m.frustumCulled = false; S.add(m);
      return { m, retraso: j * .16, con: 0, desfase: rnd() * .05 };
    });
    return { ...s, u, pos, g, ramas, desde: -1, final };
  });

  /* la punta del hilo: la idea que vas siguiendo */
  const punta = new THREE.Mesh(new THREE.SphereGeometry(.25, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAPEL) }));
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: new THREE.Color(MENTA), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }));
  aura.scale.setScalar(2.2); S.add(punta, aura);

  /* recorrido suave de la cámara a partir del hilo (sin seguir cada giro, para no marear) */
  const TABLA = 240, suavizado = Array.from({ length: TABLA + 1 }, (_, i) => {
    const s = new THREE.Vector3(), t = new THREE.Vector3(); for (let k = -14; k <= 14; k++) s.add(puntoEn(i / TABLA + k * .0062, t)); return s.multiplyScalar(1 / 29);
  });
  const guiaEn = (u, v) => { const f = lim(u) * TABLA, i = Math.min(TABLA - 1, Math.floor(f)); return v.copy(suavizado[i]).lerp(suavizado[i + 1], f - i); };

  /* ---------- etiquetas de las sinapsis ---------- */
  const caja = $('.en__nodos');
  const marcas = nodos.map((n) => { const e = document.createElement('p'); e.className = 'en__nodo' + (n.final ? ' en__nodo--tu' : ''); e.innerHTML = `<b>${n.n}</b>${n.d ? `<span>${n.d}</span>` : ''}`; caja.append(e); return e; });

  let W = 1, Hh = 1;
  function medir() { W = P.clientWidth || innerWidth; Hh = P.clientHeight || innerHeight; R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); seda && seda.medir(); }
  P.hidden = false; medir(); addEventListener('resize', medir);

  /* ---------- estado ---------- */
  let meta = 0, p = 0, intro = 0, arrancada = !H.classList.contains('pre-on'), vivo = true, cap = -2, desdeUltimo = 0;
  let carga = 0, sosteniendo = false, solo = false, inicioToque = 0, salida = null, llego = false, destello = null;
  const mira = new THREE.Vector2(), miraS = new THREE.Vector2();
  const ANCLAS = [0, .22, .46, .68, .94];
  const capDe = (v) => (v < .1 ? 0 : v < .34 ? 1 : v < .57 ? 2 : v < .795 ? 3 : v < .865 ? -1 : 4);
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
  const soltar = () => { if (!sosteniendo) return; sosteniendo = false; if (performance.now() - inicioToque < 320) solo = true; };
  cta.addEventListener('pointerup', soltar); cta.addEventListener('pointercancel', () => (sosteniendo = false));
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
    R.dispose(); R.forceContextLoss(); seda && seda.soltar(); P.remove(); alTerminar && alTerminar();
    if (destello) setTimeout(() => destello.remove(), 1300);
  }
  function encender() {
    destello.animate([{ opacity: getComputedStyle(destello).opacity }, { opacity: 0 }], { duration: 1050, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
  }
  function entrar(forma) {
    if (salida) return;
    try { sessionStorage.setItem('amurek-portal', '1'); } catch {}
    scrollTo(0, 0); P.classList.add('is-leaving');
    // si el navegador frena los cuadros (pestaña en segundo plano), la entrada igual termina
    setTimeout(() => { if (vivo) { llegar(); destello && encender(); terminar(); } }, 5000);
    if (forma === 'fundido') {
      salida = { fundido: true }; llegar();
      P.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).onfinish = terminar; return;
    }
    destello = document.createElement('i'); destello.className = 'en__destello'; destello.setAttribute('aria-hidden', 'true'); document.body.append(destello);
    const hacia = p > .8 ? nodos[nodos.length - 1].pos.clone() : puntoEn(U0 + (1 - U0) * lim(p / .78));
    salida = { t: 0, hacia, de: null };
  }

  /* ---------- cuadro a cuadro ---------- */
  const q = new THREE.Vector3(), g = new THREE.Vector3(), pos = new THREE.Vector3(), obj = new THREE.Vector3(), posM = new THREE.Vector3(), centro = new THREE.Vector3(2, 0, -37), arriba = new THREE.Vector3(), v = new THREE.Vector3();
  let antes = performance.now(), reloj = 0, primero = true;

  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.12, (ahora - antes) / 1000); antes = ahora; reloj += dt;
    if (arrancada) intro = Math.min(1, intro + dt / 2.1);
    const ei = 1 - Math.pow(1 - intro, 3);
    if (!salida) { p += (meta - p) * (1 - Math.exp(-dt * 4.6)); if (Math.abs(meta - p) < .0002) p = meta; }

    const k = arrancada && !salida ? capDe(p) : -1;
    if (k !== cap) { cap = k; caps.forEach((c, n) => c.classList.toggle('is-on', n === k)); if (k >= 0) guias.forEach((b, n) => b.setAttribute('aria-current', n === k ? 'step' : 'false')); if (k === 4) desdeUltimo = reloj; P.classList.toggle('is-ultimo', k === 4); }
    relleno.style.transform = `scaleY(${lim(p / .94).toFixed(4)})`;

    /* la última conexión la completa la persona */
    if (!salida) {
      if (cap === 4 && meta > .993 && p > .975 && reloj - desdeUltimo > 1.3) solo = true;
      if (cap !== 4) { solo = false; sosteniendo = false; }
      carga = lim(carga + (sosteniendo ? dt / 1.05 : solo ? dt / .85 : -dt * 1.8));
      cta.style.setProperty('--carga', carga.toFixed(3)); P.classList.toggle('is-cargando', carga > .02);
      if (carga >= 1) entrar('destello');
    }
    comun.uCarga.value = carga; comun.uT.value = reloj + carga * 1.5;

    const um = U0 + (1 - U0) * lim(p / .78), rev = eio(entre(p, .775, .93)), encendido = um * (arrancada ? lim(intro * 1.35) : 0);
    /* lo recorrido queda encendido; el camino que falta se anticipa apagado */
    principal.material.uniforms.uCon.value = Math.max(.0001, encendido); principal.material.uniforms.uCabeza.value = lim(encendido + .2 + rev);
    puntoEn(encendido, punta.position); aura.position.copy(punta.position);
    punta.scale.setScalar((1 + .12 * Math.sin(reloj * 3.2)) * (1 + rev * .8)); aura.scale.setScalar(2.2 + rev * 2.4 + .2 * Math.sin(reloj * 2.1));
    const finListo = um > .985;
    punta.visible = aura.visible = !finListo;

    nodos.forEach((n) => {
      const llegado = um >= n.u - .004 && arrancada;
      if (llegado && n.desde < 0) n.desde = reloj; if (!llegado) n.desde = -1;
      const encendida = n.desde >= 0 && (!n.final || rev > .55);
      n.g.latir(encendida, dt, cam, reloj, n.final ? 1.4 + carga * 1.6 : 1);
      n.g.scale.setScalar(1 + rev * (n.final ? 1.5 + carga * 1.2 : .7));
      n.ramas.forEach((r) => {
        const dib = n.final ? entre(p, .64, .86) : entre(um, n.u - .24 + r.desfase, n.u - .004);
        r.m.material.uniforms.uCabeza.value = lim(Math.max(dib, rev * 1.2, n.final ? 0 : .5 * ei));
        const objetivo = encendida && reloj - n.desde > r.retraso ? 1 : 0;
        r.con = lim(r.con + (objetivo ? dt / 1.25 : -dt * 2));
        r.m.material.uniforms.uCon.value = eio(r.con) * 1.02;
      });
    });

    /* ---------- cámara: dentro de la red → toda la red ---------- */
    guiaEn(um, g);
    miraS.lerp(mira, Math.min(1, dt * 2.6));
    const vertical = cam.aspect < 1.05;
    pos.set(-.1 + (g.x - 1.8) * .3 + miraS.x * .85, 1.8 + g.y * .3 - miraS.y * .55, g.z + (vertical ? 19.5 : 15) + (1 - ei) * 10);
    obj.set(pos.x * .3 + 1.35 + (g.x - 1.8) * .16, g.y * .2 + .1, g.z - 5);
    const dist = vertical ? 134 : lim(146 / cam.aspect, 74, 128);
    if (vertical) posM.set(.16, 1, .1).normalize(); else posM.set(1, .3, .16).normalize();
    posM.multiplyScalar(dist).add(centro); posM.x += miraS.x * 5; posM.y -= miraS.y * 4;
    pos.lerp(posM, rev); pos.y += Math.sin(rev * Math.PI) * 7; obj.lerp(centro, rev);
    arriba.set(0, 1, 0); if (vertical) arriba.lerp(v.set(0, 0, -1), rev).normalize();
    let cx = vertical ? 0 : .13 - rev * .1, cy = vertical ? .12 : rev * .13;

    if (salida && !salida.fundido) {
      if (!salida.de) salida.de = { pos: cam.position.clone(), obj: salida.obj || obj.clone() };
      salida.t = Math.min(1, salida.t + dt / 1.25);
      const t = salida.t, m = Math.pow(t, 2.5), gira = eio(lim(t * 1.6));
      v.copy(salida.de.pos).sub(salida.hacia).normalize().multiplyScalar(1.4).add(salida.hacia);
      pos.copy(salida.de.pos).lerp(v, m); obj.copy(salida.de.obj).lerp(salida.hacia, gira); cx *= 1 - gira; cy *= 1 - gira;
      destello.style.opacity = entre(t, .5, .93).toFixed(3);
      if (t >= 1) { llegar(); encender(); terminar(); return; }
    }

    cam.position.copy(pos); cam.up.copy(arriba); cam.lookAt(obj);
    cam.setViewOffset(W, Hh, -cx * W, cy * Hh, W, Hh); cam.updateMatrixWorld();
    comun.uCerca.value = 17 + rev * 86; comun.uLejos.value = 50 + rev * 140;
    comun.uPegado.value = 8.5 * (1 - rev) + .01;
    comun.uGordo.value = rev * .13; gordoMain.value = rev * .22 + carga * .06;
    R.render(S, cam);
    seda && seda.pintar(reloj * 1.1 + p * 170 + 6, .5 + miraS.x * .5, .5 - miraS.y * .5);

    /* etiquetas junto a cada sinapsis */
    nodos.forEach((n, i) => {
      v.copy(n.pos).project(cam);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Hh, d = pos.z - n.pos.z;
      let o = 0;
      if (arrancada && !salida && v.z < 1) {
        o = n.desde >= 0 && !n.final ? entre(d, 2.5, 6) * (1 - entre(d, 20, 28)) : 0;
        if (rev > 0) o = Math.max(o * (1 - rev * 2), entre(rev, .75, 1) * (n.final && carga > .05 ? 1 - carga : 1));
        const tapaTexto = vertical ? y > Hh * .56 : (x < W * .47 && y > Hh * .44);
        if (tapaTexto || x < 12 || x > W - 40 || y < 70 || y > Hh - 40) o = 0;
      }
      const m = marcas[i]; m.style.opacity = o.toFixed(3); m.classList.toggle('is-izq', x > W - 210); m.classList.toggle('is-abajo', rev > .5 && n.pos.y < 0);
      if (o > 0) m.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
    if (primero) { primero = false; window.__entradaLista = true; }
  }

  sc.scrollTop = 0; requestAnimationFrame(cuadro); sc.focus({ preventScroll: true });
  return { ir: irA, entrar };
}
