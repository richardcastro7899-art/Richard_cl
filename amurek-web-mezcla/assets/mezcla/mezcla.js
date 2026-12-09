/* =========================================================
   AMUREK · mezcla · línea «Neurona» (ronda 8)
   El concepto: la idea como una neurona que se enciende. Cada sección lo cuenta de otra manera, sin repetir:
   - marca de agua: una neurona piramidal dibujada a tinta, al estilo de las láminas de Ramón y Cajal, que sale
     de la esquina superior derecha y queda cortada por el borde (quieta, muy tenue)
   - showreel «Ideas en movimiento»: la neurona (neurona.js, WebGL) se enciende detrás del video
   - reels: cinta continua; solo se reproduce la pieza del centro
   - proyectos: índice con visor (visor.js, WebGL): el proyecto nuevo crece en el visor como una neurona,
     desde el punto del borde que mira al proyecto elegido
   - servicios: filas iguales; las líneas entre ellas son axones con mielina (fondos.js, WebGL) y en el servicio
     elegido el impulso salta de nodo en nodo
   - cifras: un potencial de acción (una sola espiga) se dibuja bajo cada número mientras cuenta
   - proceso: 2D, 64 puntos: idea (neurona) → red → el isotipo exacto en construcción → crecimiento
   - planes: trazos de electroencefalograma que un barrido escribe despacio (fondos.js, WebGL)
   - cierre: el paso al footer hecho de fibras que suben, como un grabado en líneas (fondos.js, WebGL)
   ========================================================= */
import { $, $$, lim, mezcla, entre, eio, quieto, tacto, avance, animar, alVer, NS } from './base.js';
import { neurona } from './neurona.js?v=4';
import { visor } from './visor.js?v=2';
import { axones, ritmo, fibras } from './fondos.js?v=2';

const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const seguro = (fn) => { try { fn(); } catch (e) { console.error(e); } };
const conNeurona = (cv, ini) => { try { return neurona(cv, ini); } catch (e) { console.error(e); return null; } };

/* ---------------------------------------------------------
   MARCA DE AGUA · una neurona piramidal a tinta (como las láminas de Ramón y Cajal): el cuerpo en la esquina
   superior derecha, cortado por el borde; la dendrita apical entra en la sección con unas pocas ramas.
   Solo líneas, en menta profunda muy tenue. Quieta.
   --------------------------------------------------------- */
function cajal(ctx, w, R) {
  const r = azar(41);
  ctx.strokeStyle = ctx.fillStyle = 'rgba(11,92,69,.2)';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const trazo = (x, y, x2, y2, mx, my, a) => { ctx.lineWidth = a; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke(); };
  const rama = (x, y, ang, len, ancho, nivel) => {
    const dobla = (r() - .5) * .5;
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    trazo(x, y, ex, ey, x + Math.cos(ang + dobla) * len * .55, y + Math.sin(ang + dobla) * len * .55, ancho);
    if (nivel <= 0) return;
    const abre = .3 + r() * .32, k = Math.max(.55, ancho * .66);
    rama(ex, ey, ang - abre, len * (.58 + r() * .2), k, nivel - 1);
    if (r() < .8) rama(ex, ey, ang + abre, len * (.58 + r() * .2), k, nivel - 1);
  };
  const sx = w - R * .16, sy = R * .08, ap = Math.PI * .7;
  /* dendrita apical: entra en diagonal, se afina y abre un penacho al final */
  let x = sx, y = sy, ang = ap, ancho = 2.2;
  for (let i = 0; i < 6; i++) {
    ang += (r() - .5) * .14;
    const l = R * .13, nx = x + Math.cos(ang) * l, ny = y + Math.sin(ang) * l;
    trazo(x, y, nx, ny, (x + nx) / 2, (y + ny) / 2, ancho);
    if (i === 1 || i === 3) rama(nx, ny, ang + (i === 1 ? .95 : -.95), R * (.1 + r() * .04), ancho * .55, 2);
    x = nx; y = ny; ancho *= .86;
  }
  for (const d of [-.45, .1, .55]) rama(x, y, ang + d, R * .12, ancho * .8, 2);
  /* basales: alrededor del cuerpo; las de arriba y la derecha quedan fuera del cuadro */
  for (const a of [-2.4, -1.25, -.15, .75, 1.55]) rama(sx, sy, a + (r() - .5) * .3, R * (.09 + r() * .05), 1.5, 2);
  /* axón: fino, hacia abajo */
  trazo(sx, sy, sx - R * .04, sy + R * .62, sx + R * .03, sy + R * .3, .8);
  /* cuerpo: un triángulo apenas curvo que apunta a la apical */
  const s = R * .04;
  ctx.beginPath();
  ctx.moveTo(sx + Math.cos(ap) * s * 1.9, sy + Math.sin(ap) * s * 1.9);
  ctx.quadraticCurveTo(sx + Math.cos(ap + 1.2) * s * .9, sy + Math.sin(ap + 1.2) * s * .9, sx + Math.cos(ap + 2.4) * s, sy + Math.sin(ap + 2.4) * s);
  ctx.quadraticCurveTo(sx + Math.cos(ap + Math.PI) * s * 1.2, sy + Math.sin(ap + Math.PI) * s * 1.2, sx + Math.cos(ap - 2.4) * s, sy + Math.sin(ap - 2.4) * s);
  ctx.quadraticCurveTo(sx + Math.cos(ap - 1.2) * s * .9, sy + Math.sin(ap - 1.2) * s * .9, sx + Math.cos(ap) * s * 1.9, sy + Math.sin(ap) * s * 1.9);
  ctx.fill();
}
function marcas() {
  $$('[data-marca]').forEach((host) => {
    const cv = document.createElement('canvas');
    cv.className = 'mz-marca'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const ctx = cv.getContext('2d'); let antes = '';
    const pintar = () => {
      const w = cv.clientWidth, h = cv.clientHeight, clave = `${w}x${h}`;
      if (!w || !h || clave === antes) return; antes = clave;
      const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      cajal(ctx, w, w < 700 ? Math.min(300, w * .6) : Math.min(420, Math.max(280, w * .26)));
    };
    new ResizeObserver(pintar).observe(cv); pintar();
    if (quieto) { cv.classList.add('is-in'); return; }
    alVer(host, () => cv.classList.add('is-in'), .08);
  });
}

/* ---------------------------------------------------------
   SHOWREEL · el video baja hasta su lugar en la frase; la neurona crece detrás de él, con el núcleo
   siempre a sus espaldas. Cuando el video llega, la neurona late (sinapsis encendidas).
   --------------------------------------------------------- */
function showreel() {
  const sec = $('#showreel'); if (!sec) return;
  const fija = $('.mz-reel__fija', sec), caja = $('.mz-reel__v', sec), hueco = $('.mz-reel__hueco', sec);
  const palabras = $$('.mz-reel__w', sec), extras = $$('.mz-reel__dato, .mz-reel__play', sec);
  const n = conNeurona($('.mz-reel__gl', sec), { luz: 0, esc: 1.45, crece: .2 });
  if (n) sec.classList.add('con-gl');
  if (quieto) { sec.classList.add('quieto'); if (n) { n.u.luz = .8; n.u.crece = 1; } return; }
  let p = -1, llego = false;
  animar(sec, (t, dt) => {
    const meta = avance(sec); p = p < 0 ? meta : p + (meta - p) * Math.min(1, dt * 8);
    const W = fija.clientWidth, H = fija.clientHeight, lado = W < 700 ? 12 : W * .034, arriba = W < 700 ? 78 : 92;
    let x = 0, y = 0; for (let e = hueco; e && e !== fija; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const k = eio(lim((p - .13) / .6)), alto = hueco.offsetHeight;
    const L = mezcla(lado, x, k), T = mezcla(arriba, y, k), A = mezcla(W - lado * 2, hueco.offsetWidth, k), B = mezcla(H - arriba - Math.max(lado, 16), alto, k);
    caja.style.left = `${L}px`; caja.style.top = `${T}px`; caja.style.width = `${A}px`; caja.style.height = `${B}px`;
    caja.style.borderRadius = `${mezcla(W < 700 ? 22 : 28, alto * .2, k)}px`;
    palabras.forEach((w, i) => { const v = entre(p, .46 + i * .09, .74 + i * .07); w.style.opacity = v; w.style.translate = `0 ${((1 - v) * .42).toFixed(3)}em`; });
    const a = 1 - entre(p, .14, .34); extras.forEach((e) => { e.style.opacity = a; });
    if (n) {
      n.u.luz = entre(p, .3, .62) * (1 - entre(p, .94, 1) * .6);
      n.u.crece = .2 + .9 * entre(p, .32, .8);
      n.mover(0, (L + A / 2 - W / 2) / (H / 2), -(T + B / 2 - H / 2) / (H / 2));
      if (!llego && k > .97) { llego = true; n.pulsar(1); }
      if (k < .6) llego = false;
    }
  });
}

/* ---------------------------------------------------------
   REELS · carrusel continuo: la cinta avanza sola hacia la izquierda, sin pausas.
   Solo se reproduce la pieza que cruza el centro (o la que tiene el mouse encima); las demás
   quedan en su póster con el tono de la marca. Con el mouse encima la cinta va lenta; se puede arrastrar.
   --------------------------------------------------------- */
function reels() {
  const sec = $('#reels'); const rl = sec && $('.mz-rl', sec); if (!rl) return;
  const pista = $('.mz-rl__pista', rl), base = $$('.mz-rl__it', pista), n = base.length;
  const tit = $('.mz-rl__t', sec), sub = $('.mz-rl__s', sec), info = $('.mz-rl__info', sec);
  base.forEach((el, i) => { el.dataset.i = i; });
  const todos = [...base];
  const paso = () => base[0].offsetWidth + (parseFloat(getComputedStyle(pista).columnGap) || 0);
  let copias = 1;
  const clonar = () => {
    const necesita = Math.max(3, Math.ceil(innerWidth / (paso() * n)) + 2);
    while (copias < necesita) {
      base.forEach((el) => {
        const c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true'); c.classList.add('is-copia');
        c.querySelectorAll('button').forEach((b) => b.setAttribute('tabindex', '-1'));
        $('.mz-rl__am', c)?.remove();
        pista.appendChild(c); todos.push(c);
      });
      copias++;
    }
  };
  clonar(); addEventListener('resize', clonar);

  let off = 0, encima = false, visible = false, sobre = null, centro = -1, x0 = null, offIni = 0, arrastre = false;
  const VEL = 46;
  const titular = (i) => {
    info.classList.add('is-cambio');
    setTimeout(() => { tit.textContent = base[i].dataset.tit; sub.textContent = base[i].dataset.sub; info.classList.remove('is-cambio'); }, 220);
  };
  const abrir = (el) => { if (arrastre) return; $('.mz-rl__am', base[+el.dataset.i]).click(); };

  todos.forEach((el) => {
    $('.mz-rl__ir', el).addEventListener('click', () => abrir(el));
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sobre = el; });
    el.addEventListener('pointerleave', () => { if (sobre === el) sobre = null; });
  });
  rl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encima = true; });
  rl.addEventListener('pointerleave', () => { encima = false; });
  pista.addEventListener('pointerdown', (e) => { x0 = e.clientX; offIni = off; arrastre = false; });
  addEventListener('pointermove', (e) => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) arrastre = true; off = offIni - dx; });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; setTimeout(() => { arrastre = false; }, 60); });
  pista.addEventListener('dragstart', (e) => e.preventDefault());
  rl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); off += paso(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); off -= paso(); }
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .25 }).observe(rl);

  animar(sec, (t, dt) => {
    const p = paso(), S = p * n, w = base[0].offsetWidth, mid = rl.clientWidth / 2;
    if (x0 === null && !quieto) off += dt * VEL * (encima ? .28 : 1);
    const o = ((off % S) + S) % S;
    pista.style.transform = `translate3d(${(mid - w / 2 - S - o).toFixed(2)}px,0,0)`;
    let mejor = null, md = 1e9;
    todos.forEach((el, j) => {
      const d = Math.abs(j * p - S - o);
      const k = Math.max(0, 1 - d / (p * 1.25));
      el.style.setProperty('--k', k.toFixed(3));
      if (d < md) { md = d; mejor = el; }
    });
    todos.forEach((el) => {
      const v = el._v === undefined ? (el._v = $('video', el)) : el._v; if (!v) return;
      const on = visible && !quieto && !document.querySelector('dialog[open]') && ((el === mejor && md < w * .5) || el === sobre);
      if (on && v.paused) { if (v.preload !== 'auto') v.preload = 'auto'; v.muted = true; v.play().catch(() => {}); }
      else if (!on && !v.paused) v.pause();
    });
    const i = +mejor.dataset.i;
    if (i !== centro) { centro = i; titular(i); }
  });
}

/* ---------------------------------------------------------
   PROYECTOS · índice con visor. El proyecto elegido (mouse, foco, o el que cruza el centro de la pantalla al bajar)
   se enciende y crece dentro del visor como una neurona (visor.js), desde la marca menta del borde que queda a
   la altura de su «Ver proyecto». Sin WebGL, la imagen se revela en círculo desde ese punto.
   Clic en la fila o en el visor: el visor de proyectos de main.js.
   --------------------------------------------------------- */
function proyectos() {
  const idx = $('#proyectos .mz-idx'); if (!idx) return;
  const its = $$('.mz-idx__it', idx), capas = $$('.mz-idx__capa', idx), marco = $('.mz-idx__marco', idx);
  const vers = its.map((it) => $('.mz-idx__ver', it));
  const medios = capas.map((c) => {
    const im = $('img', c), vd = $('video', c), op = im && im.style.objectPosition;
    return { src: im ? (im.currentSrc || im.src) : vd.poster, video: vd || null, pos: op ? op.split(' ').map((v) => parseFloat(v) / 100) : [.5, .5] };
  });
  let v = null;
  try { v = visor(marco, medios, { quieto }); idx.classList.add('con-gl'); } catch (e) { console.error(e); }
  let act = 0, sobre = -1, z = 2, tPrev = 0, oy = 50;
  capas[0].style.zIndex = z;
  const video = (k, on) => { const el = $('video', capas[k]); if (!el) return; if (on && !quieto) { el.preload = 'auto'; el.play().catch(() => {}); } else el.pause(); };
  const activar = (k) => {
    if (k === act) return;
    const antes = act; act = k;
    its.forEach((it, i) => it.classList.toggle('is-on', i === k));
    if (v) v.ir(k);
    else {
      marco.style.setProperty('--oy', `${oy.toFixed(1)}%`);
      capas.forEach((c, i) => { if (i !== antes) c.classList.remove('is-prev'); if (i !== k) c.classList.remove('is-on'); });
      capas[antes].classList.add('is-prev');
      const c = capas[k]; c.style.zIndex = ++z; void c.offsetWidth; c.classList.add('is-on');
      clearTimeout(tPrev); tPrev = setTimeout(() => capas[antes].classList.remove('is-prev'), 1200);
    }
    video(antes, false); video(k, idx.classList.contains('is-sobre'));
  };
  const sobreOn = (on) => { idx.classList.toggle('is-sobre', on); video(act, on); v && v.color(on); };
  its.forEach((it, i) => {
    it.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; sobre = i; activar(i); sobreOn(true); });
    it.addEventListener('pointerleave', () => { if (sobre === i) { sobre = -1; sobreOn(false); } });
    it.addEventListener('focusin', () => { sobre = i; activar(i); });
    it.addEventListener('focusout', () => { if (sobre === i) sobre = -1; });
  });
  marco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { sobre = act; sobreOn(true); } });
  marco.addEventListener('pointerleave', () => { sobre = -1; sobreOn(false); });
  marco.addEventListener('click', () => $('.mz-idx__b', its[act]).click());

  animar(idx, () => {
    if (innerWidth <= 900) return;
    if (sobre < 0) {
      let k = act, md = 1e9;
      its.forEach((it, i) => { const r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * .5); if (d < md) { md = d; k = i; } });
      activar(k);
    }
    const pr = vers[act].getBoundingClientRect(), mr = marco.getBoundingClientRect();
    if (!mr.height) return;
    const f = lim((pr.top + pr.height / 2 - mr.top) / mr.height, .08, .92);
    oy = f * 100;
    if (v) v.origen(f);
  });
}

/* ---------------------------------------------------------
   SERVICIOS · cinco filas iguales. Las líneas que las separan son axones con mielina (WebGL, fondos.js):
   en el servicio bajo el mouse (o el que está al centro de la pantalla) el impulso salta de nodo en nodo
   por su línea de arriba y la de abajo. El resto del fondo es tinta lisa: lo que se lee son los servicios.
   --------------------------------------------------------- */
function servicios() {
  const S = $('#servicios.mz-svc'); if (!S) return;
  const its = $$('.mz-svc__it', S), cv = $('.mz-svc__gl', S), L = $('.mz-svc__l', S);
  let encima = -1, activo = -2;
  const activar = (k) => {
    if (k === activo) return; activo = k;
    its.forEach((it, i) => {
      const on = i === k; it.classList.toggle('is-on', on);
      $$('video', it).forEach((v) => { if (on && !quieto) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
    });
  };
  its.forEach((it, i) => {
    it.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; encima = i; activar(i); });
    it.addEventListener('pointerleave', () => { if (encima === i) { encima = -1; activar(-1); } });
    it.addEventListener('focusin', () => { encima = i; activar(i); });
    it.addEventListener('focusout', () => { if (encima === i) { encima = -1; activar(-1); } });
  });
  if (tacto) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) activar(its.indexOf(e.target)); }), { rootMargin: '-42% 0px -42% 0px' });
    its.forEach((it) => io.observe(it));
  }
  let ax = null;
  if (cv) { try { ax = axones(cv, { quieto }); S.classList.add('con-gl'); } catch (e) { console.error(e); cv.remove(); } }
  if (!ax) return;
  const medirL = () => {
    const sr = cv.getBoundingClientRect(), lr = L.getBoundingClientRect();
    ax.lineas([lr.top - sr.top + .5].concat(its.map((it) => it.getBoundingClientRect().bottom - sr.top - .5)), lr.left - sr.left, lr.right - sr.left);
  };
  const ro = new ResizeObserver(medirL); ro.observe(L); ro.observe(S); medirL();
  animar(S, () => {
    let k = encima >= 0 ? encima : activo;
    if (k < 0) { let md = 1e9; its.forEach((it, i) => { const r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * .5); if (d < md) { md = d; k = i; } }); }
    ax.activar(k, encima >= 0 || activo >= 0 ? 1 : .6);
  });
}

/* ---------------------------------------------------------
   CIFRAS · bajo cada número se dibuja un potencial de acción (una sola espiga, como en un registro neuronal)
   mientras el número cuenta hasta su valor. Una vez, sin nada más.
   --------------------------------------------------------- */
function cifras() {
  const L = $('#testimonios .tsm__stats'); if (!L) return;
  const lis = $$('li', L); if (!lis.length) return;
  L.classList.add('mz-cifras');
  lis.forEach((li, i) => {
    const b = $('b', li); if (!b) return;
    li.style.setProperty('--k', i);
    const sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('class', 'mz-ap'); sv.setAttribute('viewBox', '0 0 160 24'); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('focusable', 'false');
    const pa = document.createElementNS(NS, 'path');
    pa.setAttribute('d', 'M0 16H58c4 0 5.5 1.6 7.5 2.6L70 3.2l4.2 18.6c1.4 1.8 3.4-5.8 7.8-5.8H160');
    pa.setAttribute('pathLength', '1');
    sv.append(pa); b.after(sv);
  });
  if (quieto) { L.classList.add('is-in'); return; }
  const nums = lis.map((li) => $('.ad-num', li));
  const fines = nums.map((n) => (n ? parseInt(n.textContent, 10) || 0 : 0));
  nums.forEach((n) => { if (n) { const b = n.closest('b'); b.style.minWidth = `${Math.ceil(b.getBoundingClientRect().width)}px`; n.textContent = '0'; } });
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return; io.disconnect();
    L.classList.add('is-in');
    const t0 = performance.now();
    const cuadro = (ahora) => {
      let sigue = false;
      nums.forEach((n, i) => {
        if (!n) return;
        const u = lim((ahora - t0 - 250 - i * 180) / 1300);
        n.textContent = Math.round(fines[i] * (1 - Math.pow(1 - u, 3)));
        if (u < 1) sigue = true;
      });
      if (sigue) requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }, { threshold: .5 });
  io.observe(L);
}

/* ---------------------------------------------------------
   PROCESO · 64 puntos de luz que cambian de forma con cada etapa (2D):
   0 Pensamos tu idea: una neurona; hilos ondulados desde un núcleo y sinapsis entre vecinos (pensar es conectar)
   1 La conectamos con tu público: un punto central busca a otros y arma una red (centro, nodos y sus personas)
   2 Le damos forma: la red entra en un teléfono; el borde se dibuja con los mismos puntos
   3 Y la lanzamos: los puntos suben en una curva de crecimiento con sus barras
   Las conexiones de una etapa se apagan mientras se encienden las de la siguiente; una señal las recorre.
   --------------------------------------------------------- */
function proceso() {
  const sec = $('#proceso'); if (!sec) return;
  const cv = $('.mz-proc__cv', sec), ctx = cv && cv.getContext('2d'); if (!ctx) return;
  const pasos = $$('.mz-proc__pasos > li', sec), marcasLi = $$('.mz-proc__marcas li', sec), escena = $('.mz-proc__escena', sec);
  const N = 64;
  let semilla = 7;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

  /* 0 · neurona */
  const e0 = { p: [[0, 0]], a: [], r: [6] };
  for (let i = 1; i < N; i++) { const g = rnd() * Math.PI * 2, d = .12 + Math.pow(rnd(), .75) * .34; e0.p.push([Math.cos(g) * d * .95, Math.sin(g) * d * 1.05]); e0.r.push(1.4 + rnd() * 1.6); e0.a.push([0, i, 1]); }
  for (let i = 1; i < N; i++) {
    let mj = -1, md = 1e9;
    for (let j = 1; j < N; j++) { if (j === i) continue; const d = Math.hypot(e0.p[i][0] - e0.p[j][0], e0.p[i][1] - e0.p[j][1]); if (d < md) { md = d; mj = j; } }
    if (mj > i && md < .13) e0.a.push([i, mj, 1]);
  }
  /* 1 · red: centro, 7 nodos y sus personas */
  const e1 = { p: [[0, 0]], a: [], r: [6] };
  const HUB = 7, hubs = [];
  for (let k = 0; k < HUB; k++) { const g = -Math.PI / 2 + k * Math.PI * 2 / HUB; hubs.push(g); e1.p.push([Math.cos(g) * .22, Math.sin(g) * .22]); e1.r.push(4); e1.a.push([0, 1 + k, 0]); e1.a.push([1 + k, 1 + ((k + 1) % HUB), 0]); }
  for (let i = 1 + HUB, j = 0; i < N; i++, j++) {
    const k = j % HUB, q = Math.floor(j / HUB), g = hubs[k] + (q - 3.5) * .13, d = .36 + (q % 2) * .07;
    e1.p.push([Math.cos(g) * d, Math.sin(g) * d]); e1.r.push(1.8); e1.a.push([1 + k, i, 0]);
  }
  /* 2 · forma: el isotipo de AMUREK exacto, en construcción. Los puntos caen en las anclas reales del trazo
     (los extremos de cada tramo y los cuadrantes de los círculos, como los muestra un programa de diseño),
     con sus manejadores; encima se dibuja el contorno vectorial del isotipo y su punto. Guías rectas y las
     cuatro esquinas de un visor de cámara, en escuadra. En esta etapa los puntos no se mueven. */
  const e2 = { p: [], a: [], r: [] };
  const KI = .27 / 56.085;
  const RO = 56.085 * KI, RI = 29.965 * KI, XS = 16.665 * KI, YB = 56.09 * KI;
  const YS0 = Math.sqrt(56.085 ** 2 - 16.665 ** 2) * KI, YE = Math.sqrt(29.965 ** 2 - 16.665 ** 2) * KI;
  const TAU = Math.PI * 2, A0 = Math.atan2(YS0, XS), A1 = Math.atan2(YE, XS), VF = .42;
  const pon = (x, y, r) => { e2.p.push([x, y]); e2.r.push(r); return e2.p.length - 1; };
  const tramos = [
    { arco: RO, a0: A0, a1: TAU }, { de: [RO, 0], a: [RO, YB] }, { de: [RO, YB], a: [RI, YB] },
    { de: [RI, YB], a: [RI, 0] }, { arco: RI, a0: TAU, a1: A1 }, { de: [XS, YE], a: [XS, YS0] },
  ];
  const Ls = tramos.map((t) => (t.arco ? t.arco * Math.abs(t.a1 - t.a0) : Math.hypot(t.a[0] - t.de[0], t.a[1] - t.de[1])));
  const total = Ls.reduce((a, b) => a + b, 0);
  const sDe = (k, u) => Ls.slice(0, k).reduce((a, b) => a + b, 0) + Ls[k] * u;
  const enS = (s) => {
    let k = 0; while (k < tramos.length - 1 && s > Ls[k]) { s -= Ls[k]; k++; }
    const t = tramos[k], u = Math.min(1, s / Ls[k]);
    return t.arco ? [Math.cos(t.a0 + (t.a1 - t.a0) * u) * t.arco, Math.sin(t.a0 + (t.a1 - t.a0) * u) * t.arco] : [t.de[0] + (t.a[0] - t.de[0]) * u, t.de[1] + (t.a[1] - t.de[1]) * u];
  };
  const lista = [];
  tramos.forEach((t, k) => {
    lista.push({ s: sDe(k, 0), ancla: true });
    if (t.arco) for (const q of [Math.PI / 2, Math.PI, Math.PI * 1.5]) { const u = (q - t.a0) / (t.a1 - t.a0); if (u > 0 && u < 1) lista.push({ s: sDe(k, u), ancla: true, q: true }); }
  });
  for (let i = 0; i < 27; i++) lista.push({ s: (i + .5) * total / 27 });
  lista.sort((x, y) => x.s - y.s);
  const anclas = [], cuadr = [], oculto2 = new Uint8Array(N);
  const contorno = lista.map((o) => {
    const [x, y] = enS(o.s), v = pon(x, y, o.ancla ? 2 : 1.4);
    if (o.ancla) anclas.push(v); else oculto2[v] = 1;
    if (o.q) cuadr.push(v);
    return v;
  });
  contorno.forEach((v, i) => e2.a.push([v, contorno[(i + 1) % contorno.length], 2]));
  cuadr.forEach((v) => {
    const [x, y] = e2.p[v], g = Math.atan2(y, x), l = Math.hypot(x, y) * .5523 * .6, tx = -Math.sin(g) * l, ty = Math.cos(g) * l;
    e2.a.push([v, pon(x + tx, y + ty, 1.6), 0], [v, pon(x - tx, y - ty, 1.6), 0]);
  });
  const centro = pon(0, 0, 3); oculto2[centro] = 1;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const c = pon(sx * VF, sy * VF, 1.3);
    e2.a.push([c, pon(sx * (VF - .07), sy * VF, 1.1), 0], [c, pon(sx * VF, sy * (VF - .07), 1.1), 0]);
  }
  while (e2.p.length < N) { oculto2[pon(0, 0, 0)] = 1; }
  const ISO = new Path2D('M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z');
  /* 3 · crecimiento: curva de 40 puntos y 12 barras */
  const e3 = { p: [], a: [], r: [], flecha: true };
  const curva = (u) => [-.42 + u * .84, .3 - .64 * Math.pow(u, 2.3)];
  const CUR = 40;
  for (let i = 0; i < CUR; i++) { e3.p.push(curva(i / (CUR - 1))); e3.r.push(i === CUR - 1 ? 5 : 1.7); if (i) e3.a.push([i - 1, i, 0]); }
  for (let b = 0; b < (N - CUR) / 2; b++) {
    const u = (b + .5) / ((N - CUR) / 2), [x, yc] = curva(u), i = CUR + b * 2;
    e3.p.push([x, .36], [x, yc + .05]); e3.r.push(1.4, 2.2); e3.a.push([i, i + 1, 0]);
    if (b) e3.a.push([i - 2, i, 0]);
  }
  const etapas = [e0, e1, e2, e3];

  let W = 0, Hh = 0, dpr = 1;
  const medirCv = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; Hh = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); };
  new ResizeObserver(medirCv).observe(cv); medirCv();

  let P = quieto ? 3 : 0, activo = -1;
  const medir = () => {
    const er = escena.getBoundingClientRect(), arriba = er.width > innerWidth * .8 ? Math.max(0, er.bottom) : 0;
    const mid = (arriba + innerHeight) / 2, cs = pasos.map((li) => { const r = li.getBoundingClientRect(); return r.top + r.height / 2; });
    if (mid <= cs[0]) return 0; if (mid >= cs[cs.length - 1]) return cs.length - 1;
    for (let i = 0; i < cs.length - 1; i++) if (mid >= cs[i] && mid < cs[i + 1]) return i + (mid - cs[i]) / (cs[i + 1] - cs[i]);
    return 0;
  };
  const marcar = (k) => {
    if (k === activo) return; activo = k;
    pasos.forEach((li, i) => li.classList.toggle('is-on', i === k));
    marcasLi.forEach((li, i) => li.classList.toggle('is-on', i === k));
  };
  const M = '116,237,192';
  const pos = new Float32Array(N * 2), rad = new Float32Array(N);

  animar(escena, (t, dt) => {
    const o = medir(); if (!quieto) P += (o - P) * Math.min(1, dt * 3);
    marcar(Math.round(o));
    if (!W || !Hh) return;
    const S = Math.min(W, Hh) * .94, cx = W / 2, cy = Hh / 2;
    const i0 = Math.min(2, Math.floor(P)), fr = P - i0, A = etapas[i0], B = etapas[i0 + 1], eg = eio(lim(fr));
    const peso = [0, 1, 2, 3].map((k) => Math.max(0, 1 - Math.abs(P - k)));
    const pf = Math.pow(peso[2], 2), vivo = quieto ? 0 : 1 - Math.min(1, peso[2] * 1.6);
    for (let i = 0; i < N; i++) {
      const e = eio(lim(fr * 1.5 - (i / N) * .5));
      const ax = A.p[i][0], ay = A.p[i][1], bx = B.p[i][0], by = B.p[i][1];
      pos[i * 2] = cx + (ax + (bx - ax) * e + Math.sin(t * .7 + i * 1.7) * .004 * vivo) * S;
      pos[i * 2 + 1] = cy + (ay + (by - ay) * e + Math.cos(t * .6 + i * 2.3) * .004 * vivo) * S;
      rad[i] = A.r[i] + (B.r[i] - A.r[i]) * e;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);

    /* guías de construcción: hilos rectos y finos (círculos, ejes, tangentes y el corte), alineados al píxel */
    if (pf > .01) {
      const px = (v) => Math.round(v) + .5, ext = VF * S;
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${M},${(.15 * pf).toFixed(3)})`;
      for (const rr of [RO, RI, 13.06 * KI]) { ctx.beginPath(); ctx.arc(cx, cy, rr * S, 0, 6.2832); ctx.stroke(); }
      ctx.beginPath();
      for (const gx of [0, -RO, RO, RI, XS]) { ctx.moveTo(px(cx + gx * S), cy - ext); ctx.lineTo(px(cx + gx * S), cy + ext); }
      for (const gy of [0, -RO, YB]) { ctx.moveTo(cx - ext, px(cy + gy * S)); ctx.lineTo(cx + ext, px(cy + gy * S)); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    /* el núcleo de la idea */
    if (peso[0] > .01) {
      const g = ctx.createRadialGradient(pos[0], pos[1], 0, pos[0], pos[1], S * .16);
      g.addColorStop(0, `rgba(225,255,242,${(.55 * peso[0]).toFixed(3)})`); g.addColorStop(.25, `rgba(${M},${(.22 * peso[0]).toFixed(3)})`); g.addColorStop(1, `rgba(${M},0)`);
      ctx.fillStyle = g; ctx.fillRect(pos[0] - S * .16, pos[1] - S * .16, S * .32, S * .32);
    }
    /* conexiones: las de la etapa que se va se apagan, las de la que llega se encienden */
    const trazar = (E, w) => {
      if (w < .01) return;
      for (const [a, b, tipo] of E.a) {
        const x1 = pos[a * 2], y1 = pos[a * 2 + 1], x2 = pos[b * 2], y2 = pos[b * 2 + 1], curvo = tipo === 1;
        const al = (curvo ? .3 : .34) * w * (tipo === 2 ? 1 - pf : 1); if (al < .01) continue;
        ctx.strokeStyle = `rgba(${M},${al.toFixed(3)})`; ctx.lineWidth = curvo ? .9 : 1;
        ctx.beginPath(); ctx.moveTo(x1, y1);
        if (curvo) {
          const dx = x2 - x1, dy = y2 - y1, ond = Math.sin(t * .9 + a * 1.3 + b * .7) * .22;
          ctx.bezierCurveTo(x1 + dx * .33 - dy * ond, y1 + dy * .33 + dx * ond, x1 + dx * .66 + dy * ond * .6, y1 + dy * .66 - dx * ond * .6, x2, y2);
        } else ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      /* una señal recorre algunas conexiones */
      ctx.fillStyle = `rgba(225,255,242,${(.85 * w).toFixed(3)})`;
      if (E === e2) ctx.fillStyle = `rgba(225,255,242,${(.85 * w * (1 - pf)).toFixed(3)})`;
      for (let k = 0; k < E.a.length; k += 3) {
        const [a, b] = E.a[k], u = (t * .32 + k * .137) % 1;
        const x = pos[a * 2] + (pos[b * 2] - pos[a * 2]) * u, y = pos[a * 2 + 1] + (pos[b * 2 + 1] - pos[a * 2 + 1]) * u;
        ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 6.2832); ctx.fill();
      }
    };
    trazar(A, 1 - eg); trazar(B, eg);
    if (pf > .01) {
      const k = KI * S;
      ctx.save(); ctx.translate(cx - 130.57 * k, cy - 144.97 * k); ctx.scale(k, k);
      ctx.fillStyle = `rgba(${M},${(.12 * pf).toFixed(3)})`; ctx.fill(ISO);
      ctx.lineWidth = 1.4 / k; ctx.lineJoin = 'miter'; ctx.strokeStyle = `rgba(${M},${(.95 * pf).toFixed(3)})`; ctx.stroke(ISO);
      ctx.fillStyle = `rgba(${M},${(.95 * pf).toFixed(3)})`; ctx.beginPath(); ctx.arc(130.57, 144.97, 13.06, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
    /* la flecha del crecimiento */
    if (peso[3] > .01) {
      const x = pos[(CUR - 1) * 2], y = pos[(CUR - 1) * 2 + 1], px = pos[(CUR - 3) * 2], py = pos[(CUR - 3) * 2 + 1];
      const g = Math.atan2(y - py, x - px), l = S * .045;
      ctx.strokeStyle = `rgba(${M},${(.8 * peso[3]).toFixed(3)})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(g - .5) * l, y - Math.sin(g - .5) * l); ctx.lineTo(x, y); ctx.lineTo(x - Math.cos(g + .5) * l, y - Math.sin(g + .5) * l); ctx.stroke();
    }
    /* los puntos, con un halo suave */
    for (let i = 0; i < N; i++) {
      const x = pos[i * 2], y = pos[i * 2 + 1], r = rad[i], al = 1 - (oculto2[i] ? pf : 0);
      if (al < .02 || r <= 0) continue;
      ctx.fillStyle = `rgba(${M},${(.12 * al * (1 - pf * .8)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = r > 3 ? `rgba(232,255,246,${(.95 * al).toFixed(3)})` : `rgba(${M},${(.9 * al).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    /* las anclas del trazo, cuadradas como en un programa de diseño */
    ctx.globalCompositeOperation = 'source-over';
    if (pf > .05) {
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(232,255,246,${(.9 * pf).toFixed(3)})`; ctx.fillStyle = `rgba(10,10,10,${pf.toFixed(3)})`;
      for (const v of anclas) { const x = Math.round(pos[v * 2]) + .5, y = Math.round(pos[v * 2 + 1]) + .5; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.strokeRect(x - 4, y - 4, 8, 8); }
    }
  });
}

/* ---------------------------------------------------------
   PLANES · fondo papel con trazos de electroencefalograma (fondos.js, WebGL): un barrido los escribe despacio,
   en menta profunda muy tenue, por los bordes y los espacios entre las tarjetas. Las tarjetas son lo que se ve.
   --------------------------------------------------------- */
function planes() {
  const sec = $('#planes.mz-pl'); if (!sec) return;
  const cv = document.createElement('canvas'); cv.className = 'mz-pl__gl'; cv.setAttribute('aria-hidden', 'true');
  sec.prepend(cv);
  let r; try { r = ritmo(cv, { quieto }); } catch (e) { console.error(e); cv.remove(); return; }
  const cab = $('.mz-cab', sec), g = $('.mz-pl__g', sec), meet = $('.mz-pl__meet', sec);
  const medirP = () => {
    const sr = sec.getBoundingClientRect(), cr = cab.getBoundingClientRect(), gr = g.getBoundingClientRect();
    const mr = meet ? meet.getBoundingClientRect() : gr, y = (v) => v - sr.top;
    r.lineas([y(sr.top + (cr.top - sr.top) * .5), y((cr.bottom + gr.top) / 2), y(gr.top + gr.height * .5), y((gr.bottom + mr.top) / 2), y(mr.bottom + (sr.bottom - mr.bottom) * .5)]);
  };
  const ro = new ResizeObserver(medirP); ro.observe(sec); medirP();
}

/* ---------------------------------------------------------
   CIERRE · el paso del menta al footer es un campo de fibras (fondos.js, WebGL): suben finas desde el footer,
   se engrosan hasta volverse tinta, se mecen y se estiran hacia el cursor; por algunas sube una señal
   --------------------------------------------------------- */
function cierre() {
  const sec = $('#cta'), cv = sec && $('.mz-cta__gl', sec); if (!cv) return;
  try { fibras(cv, sec, { quieto }); } catch (e) { console.error(e); cv.remove(); sec.classList.add('sin-gl'); }
}

/* ---------------------------------------------------------
   Entradas: [data-mz-rv] sube suave
   --------------------------------------------------------- */
function entradas() {
  const els = $$('[data-mz-rv]');
  if (quieto) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .16, rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
  addEventListener('load', () => els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .9 && r.bottom > 0) e.classList.add('is-in'); }));
}

[marcas, showreel, reels, proyectos, servicios, cifras, proceso, planes, cierre, entradas].forEach(seguro);
