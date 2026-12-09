/* =========================================================
   AMUREK · mezcla · línea «Neurona» (ronda 9)
   El concepto: la idea como una chispa/neurona que se enciende. Cada sección lo cuenta de otra manera, sin repetir:
   - marca de agua: una neurona a tinta reducida a líneas finas y el punto de la marca, en la esquina; se dibuja una vez
   - showreel «Ideas en movimiento»: la neurona (neurona.js, WebGL) se enciende detrás del video
   - reels: cinta continua; solo se reproduce la pieza del centro
   - proyectos: índice con visor (visor.js, WebGL): «cortina de luz», la imagen nueva entra con un borde orgánico
     suave y un zoom muy leve, en el sentido del scroll
   - servicios: filas iguales sobre un «mapa de actividad» (fondos.js, WebGL): curvas de nivel que se juntan donde
     está la atención
   - cifras: contador mecánico, línea fina que se dibuja y la chispa al terminar
   - proceso: 2D, 64 puntos: idea (neurona) → red → el isotipo exacto en construcción → crecimiento (gráfica limpia)
   - planes: editorial, sin fondo animado (es donde se decide: lectura primero)
   - cierre: «la chispa vuelve» (fondos.js, WebGL): el arco menta baja al footer y suelta anillos finísimos
   ========================================================= */
import { $, $$, lim, mezcla, entre, eio, sale, quieto, tacto, avance, animar, alVer } from './base.js';
import { neurona } from './neurona.js?v=4';
import { visor } from './visor.js?v=3';
import { actividad, chispa } from './fondos.js?v=3';

const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const seguro = (fn) => { try { fn(); } catch (e) { console.error(e); } };
const conNeurona = (cv, ini) => { try { return neurona(cv, ini); } catch (e) { console.error(e); return null; } };

/* ---------------------------------------------------------
   MARCA DE AGUA · una neurona a tinta reducida a lo esencial (ronda 9): solo líneas de un mismo grosor fino,
   pocas ramas largas, y donde las ramas se juntan, el punto de la marca (sin cuerpo relleno). Sale de la
   esquina superior derecha, cortada por el borde. Se dibuja una sola vez al entrar en la sección y queda quieta.
   --------------------------------------------------------- */
function trazosCajal(w, R) {
  const r = azar(23), trazos = [];
  const sx = w - R * .2, sy = R * .1;
  const curva = (x, y, x2, y2, mx, my, d0) => {
    const pts = [];
    let d = d0, px = x, py = y;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      const qx = a * x + b * mx + c * x2, qy = a * y + b * my + c * y2;
      d += Math.hypot(qx - px, qy - py); pts.push([qx, qy, d]); px = qx; py = qy;
    }
    trazos.push(pts); return d;
  };
  const rama = (x, y, ang, len, nivel, d0) => {
    const dobla = (r() - .5) * .45, ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    const d = curva(x, y, ex, ey, x + Math.cos(ang + dobla) * len * .55, y + Math.sin(ang + dobla) * len * .55, d0);
    if (nivel <= 0) return;
    const abre = .34 + r() * .2;
    rama(ex, ey, ang - abre, len * (.62 + r() * .14), nivel - 1, d);
    rama(ex, ey, ang + abre, len * (.62 + r() * .14), nivel - 1, d);
  };
  /* dendrita apical: una línea larga que entra en diagonal, con dos ramas laterales y un penacho al final */
  let x = sx, y = sy, ang = Math.PI * .7, d = 0;
  for (let i = 0; i < 5; i++) {
    ang += (r() - .5) * .12;
    const l = R * .14, nx = x + Math.cos(ang) * l, ny = y + Math.sin(ang) * l;
    d = curva(x, y, nx, ny, (x + nx) / 2 + (r() - .5) * 4, (y + ny) / 2, d);
    if (i === 1) rama(nx, ny, ang + .9, R * .16, 1, d);
    if (i === 3) rama(nx, ny, ang - .85, R * .13, 0, d);
    x = nx; y = ny;
  }
  rama(x, y, ang - .3, R * .14, 1, d);
  rama(x, y, ang + .35, R * .11, 0, d);
  /* basales y axón: pocas, casi todas salen del cuadro */
  for (const a of [-2.2, -.2, 1.25]) rama(sx, sy, a, R * .13, 1, 0);
  curva(sx, sy, sx - R * .05, sy + R * .5, sx + R * .03, sy + R * .26, 0);
  return { trazos, punto: [sx, sy], largo: Math.max(...trazos.map((t) => t[t.length - 1][2])) };
}
function marcas() {
  $$('[data-marca]').forEach((host) => {
    const cv = document.createElement('canvas');
    cv.className = 'mz-marca'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const ctx = cv.getContext('2d');
    let antes = '', dib = null, u = quieto ? 1 : 0, w = 0, h = 0, dpr = 1;
    const pintar = () => {
      if (!dib) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const hasta = dib.largo * sale(u);
      ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(11,92,69,.3)';
      ctx.beginPath();
      for (const t of dib.trazos) {
        if (t[0][2] > hasta) continue;
        ctx.moveTo(t[0][0], t[0][1]);
        for (let i = 1; i < t.length; i++) {
          const [x, y, d] = t[i];
          if (d <= hasta) { ctx.lineTo(x, y); continue; }
          const [x0, y0, d0] = t[i - 1], k = (hasta - d0) / (d - d0);
          ctx.lineTo(x0 + (x - x0) * k, y0 + (y - y0) * k); break;
        }
      }
      ctx.stroke();
      ctx.fillStyle = `rgba(11,92,69,${(.6 * lim(u * 3)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(dib.punto[0], dib.punto[1], 3, 0, 6.2832); ctx.fill();
      /* un claro para leer (ronda 10): las líneas se desvanecen alrededor de cada texto de la sección */
      const caja = cv.getBoundingClientRect();
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.filter = 'blur(12px)'; ctx.fillStyle = '#000';
      for (const el of $$('h2, p, .mz-k', host)) {
        const r = el.getBoundingClientRect();
        if (!r.width || r.top - caja.top > h || r.left - caja.left > w) continue;
        ctx.fillRect(r.left - caja.left - 22, r.top - caja.top - 16, r.width + 44, r.height + 32);
      }
      ctx.restore();
    };
    const medir = () => {
      w = cv.clientWidth; h = cv.clientHeight; const clave = `${w}x${h}`;
      if (!w || !h || clave === antes) return; antes = clave;
      dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      dib = trazosCajal(w, w < 700 ? Math.min(240, w * .46) : Math.min(440, Math.max(300, w * .27)));
      pintar();
    };
    new ResizeObserver(medir).observe(cv); medir();
    addEventListener('load', pintar, { once: true });
    if (quieto) return;
    alVer(host, () => {
      const t0 = performance.now();
      const paso = (ahora) => { u = lim((ahora - t0) / 1800); pintar(); if (u < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    }, .12);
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
   entra en el visor como una «cortina de luz» (visor.js): de abajo hacia arriba al bajar, de arriba hacia abajo al
   subir, con un borde orgánico muy suave y un zoom leve. Sin WebGL, una cortina recta con CSS.
   Clic en la fila o en el visor: el visor de proyectos de main.js.
   --------------------------------------------------------- */
function proyectos() {
  const idx = $('#proyectos .mz-idx'); if (!idx) return;
  const its = $$('.mz-idx__it', idx), capas = $$('.mz-idx__capa', idx), marco = $('.mz-idx__marco', idx);
  const medios = capas.map((c) => {
    const im = $('img', c), vd = $('video', c), op = im && im.style.objectPosition;
    return { src: im ? (im.currentSrc || im.src) : vd.poster, video: vd || null, pos: op ? op.split(' ').map((v) => parseFloat(v) / 100) : [.5, .5] };
  });
  let v = null;
  try { v = visor(marco, medios, { quieto }); idx.classList.add('con-gl'); } catch (e) { console.error(e); }
  let act = 0, sobre = -1, z = 2, tPrev = 0;
  capas[0].style.zIndex = z;
  const video = (k, on) => { const el = $('video', capas[k]); if (!el) return; if (on && !quieto) { el.preload = 'auto'; el.play().catch(() => {}); } else el.pause(); };
  const activar = (k) => {
    if (k === act) return;
    const antes = act, dir = k > antes ? 1 : -1; act = k;
    its.forEach((it, i) => it.classList.toggle('is-on', i === k));
    if (v) v.ir(k, dir);
    else {
      marco.classList.toggle('is-sube', dir < 0);
      capas.forEach((c, i) => { if (i !== antes) c.classList.remove('is-prev'); if (i !== k) c.classList.remove('is-on'); });
      capas[antes].classList.add('is-prev');
      const c = capas[k]; c.style.zIndex = ++z; void c.offsetWidth; c.classList.add('is-on');
      clearTimeout(tPrev); tPrev = setTimeout(() => capas[antes].classList.remove('is-prev'), 1300);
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
    if (innerWidth <= 900 || sobre >= 0) return;
    let k = act, md = 1e9;
    its.forEach((it, i) => { const r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * .5); if (d < md) { md = d; k = i; } });
    activar(k);
  });
}

/* ---------------------------------------------------------
   SERVICIOS · cinco filas iguales sobre un «mapa de actividad» (fondos.js, WebGL, ronda 9): curvas de nivel muy
   finas que se mueven despacio, como un mapa de actividad del cerebro. Donde está tu atención (el mouse, o el
   servicio al centro de la pantalla) las curvas se juntan y se encienden en menta. Muy tenue: se leen los servicios.
   --------------------------------------------------------- */
function servicios() {
  const S = $('#servicios.mz-svc'); if (!S) return;
  const its = $$('.mz-svc__it', S), cv = $('.mz-svc__gl', S);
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
  let mapa = null;
  if (cv) { try { mapa = actividad(cv, { quieto }); S.classList.add('con-gl'); } catch (e) { console.error(e); cv.remove(); } }
  if (!mapa) return;
  let mx = -1, my = -1;
  S.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  S.addEventListener('pointerleave', () => { mx = -1; });
  animar(S, () => {
    const sr = cv.getBoundingClientRect();
    if (mx >= 0 && encima >= 0) { mapa.foco(mx, my, 1); return; }
    let k = activo;
    if (k < 0) { let md = 1e9; its.forEach((it, i) => { const r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * .5); if (d < md) { md = d; k = i; } }); }
    const r = its[k].getBoundingClientRect();
    mapa.foco(sr.width * .68, r.top + r.height / 2 - sr.top, activo >= 0 ? .85 : .55);
  });
}

/* ---------------------------------------------------------
   CIFRAS · editorial (ronda 9): sobre cada cifra se dibuja una línea fina de izquierda a derecha; los dígitos
   giran como un contador mecánico dentro de una ventana (números de ancho fijo) y, al terminar, se enciende
   la chispa: el punto de la marca junto al número. Sin líneas de registro médico.
   --------------------------------------------------------- */
function cifras() {
  const L = $('#cifras .tsm__stats'); if (!L) return;
  const lis = $$('li', L); if (!lis.length) return;
  L.classList.add('mz-cifras');
  lis.forEach((li, i) => {
    li.style.setProperty('--k', i);
    const num = $('.ad-num', li); if (!num) return;
    const valor = num.textContent.trim();
    num.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = valor;
    const od = document.createElement('span'); od.className = 'mz-od'; od.setAttribute('aria-hidden', 'true');
    [...valor].forEach((ch, j) => {
      const col = document.createElement('span'); col.className = 'mz-od__c';
      col.style.setProperty('--d', 10 + +ch); col.style.setProperty('--j', valor.length - 1 - j);
      const tira = document.createElement('span'); tira.className = 'mz-od__t';
      for (let k = 0; k < 20; k++) { const e = document.createElement('span'); e.textContent = k % 10; tira.append(e); }
      col.append(tira); od.append(col);
    });
    num.append(sr, od);
    const b = $('b', li), chispa = document.createElement('i'); chispa.className = 'mz-chispa'; chispa.setAttribute('aria-hidden', 'true');
    if (b) b.append(chispa);
  });
  if (quieto) { L.classList.add('is-in', 'quieto'); return; }
  alVer(L, () => L.classList.add('is-in'), .45);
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
  /* 3 · crecimiento (ronda 9): una gráfica limpia y entera dentro de su cuadro. Curva de 40 puntos; 12 barras
     que nacen de una base recta y llegan exactamente a un punto de la curva; la curva termina en la chispa. */
  const e3 = { p: [], a: [], r: [] };
  const GX0 = -.4, GX1 = .4, GYB = .27, GYT = -.29, CUR = 40, BAR = (N - CUR) / 2;
  const curva = (u) => [GX0 + u * (GX1 - GX0), GYB - (GYB - GYT) * Math.pow(u, 2.2)];
  for (let i = 0; i < CUR; i++) { e3.p.push(curva(i / (CUR - 1))); e3.r.push(i === CUR - 1 ? 4.5 : 1.5); if (i) e3.a.push([i - 1, i, 0]); }
  for (let b = 0; b < BAR; b++) {
    const ci = Math.round(3 + b * (CUR - 4) / (BAR - 1)), [x, y] = e3.p[ci], i = CUR + b * 2;
    e3.p.push([x, GYB], [x, y]); e3.r.push(.9, 0); e3.a.push([i, i + 1, 0]);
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
    const pf = Math.pow(peso[2], 2), vivo = quieto ? 0 : 1 - Math.min(1, (peso[2] + peso[3]) * 1.6);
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
      if (E === e3) return;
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
    /* el crecimiento: base y guías rectas, un anillo en la chispa final y dos rótulos pequeños */
    if (peso[3] > .01) {
      const w3 = peso[3], px = (v) => Math.round(v) + .5;
      const yb = px(cy + GYB * S), xa = cx + (GX0 - .03) * S, xz = cx + (GX1 + .03) * S;
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(245,245,243,${(.22 * w3).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(xa, yb); ctx.lineTo(xz, yb); ctx.stroke();
      ctx.strokeStyle = `rgba(245,245,243,${(.07 * w3).toFixed(3)})`; ctx.beginPath();
      for (const g of [.25, .5, .75]) { const y = px(cy + (GYB - (GYB - GYT) * g) * S); ctx.moveTo(xa, y); ctx.lineTo(xz, y); }
      ctx.stroke();
      const ex = pos[(CUR - 1) * 2], ey = pos[(CUR - 1) * 2 + 1];
      ctx.strokeStyle = `rgba(${M},${(.5 * w3).toFixed(3)})`; ctx.beginPath(); ctx.arc(ex, ey, 11, 0, 6.2832); ctx.stroke();
      const wl = Math.max(0, (w3 - .6) / .4); /* los rótulos solo cuando la gráfica ya está armada */
      ctx.font = `500 ${S < 400 ? 10 : 11}px "Roboto Mono", ui-monospace, monospace`; ctx.fillStyle = `rgba(245,245,243,${(.5 * wl).toFixed(3)})`;
      ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillText('LANZAMIENTO', xa, yb + 12);
      ctx.textAlign = 'right'; ctx.fillText('CRECIMIENTO', xz, yb + 12);
      ctx.globalCompositeOperation = 'lighter';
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
   CIERRE · «la chispa vuelve» (fondos.js, WebGL, ronda 9): el menta del cierre es el punto de la marca visto muy
   de cerca; su borde baja al footer como un arco y desde él salen anillos finísimos, una señal que se propaga
   y se apaga en la tinta. La página empieza con una chispa (la entrada) y termina con ella.
   --------------------------------------------------------- */
function cierre() {
  const sec = $('#cta'), cv = sec && $('.mz-cta__gl', sec); if (!cv) return;
  try { chispa(cv, sec, { quieto }); } catch (e) { console.error(e); cv.remove(); sec.classList.add('sin-gl'); }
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

/* ---------------------------------------------------------
   EL PUNTO DE LA MARCA (ronda 10): cada título de sección termina en él. Al revelar el título palabra por
   palabra (main.js), el punto quedaba como una pieza suelta y podía caer solo en la línea siguiente; aquí se
   pega a la última palabra para que viajen juntos.
   --------------------------------------------------------- */
function puntos() {
  const pegar = () => $$('.gen .ad-dot').forEach((d) => {
    const w = d.previousElementSibling;
    if (!w || !w.classList.contains('w') || w.contains(d)) return;
    const suelto = $('.w', d); if (suelto) suelto.replaceWith(suelto.textContent);
    w.append(d);
  });
  pegar(); addEventListener('load', pegar, { once: true });
}

[puntos, marcas, showreel, reels, proyectos, servicios, cifras, proceso, cierre, entradas].forEach(seguro);
