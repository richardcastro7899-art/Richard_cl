/* =========================================================
   AMUREK · mezcla · línea «Neurona» (ronda 13)
   El concepto: la idea como una chispa que enciende la actividad del cerebro. Desde la ronda 11 un solo fondo animado,
   el «mapa de actividad» (fondos.js, WebGL), cuenta esa chispa en las secciones oscuras; las claras quedan limpias:
   - marca de agua: tres arcos finos del mismo mapa a tinta, pequeños y cortados por la esquina; se dibuja una vez
   - showreel «Ideas en movimiento»: las curvas rodean el video como el agua a una piedra; al llegar, una onda
   - reels: cinta continua; solo se reproduce la pieza del centro
   - proyectos: índice con visor (visor.js, WebGL): «cortina de luz», la imagen nueva entra con un borde orgánico
     suave y un zoom muy leve, en el sentido del scroll
   - servicios: filas iguales sobre un «mapa de actividad» (fondos.js, WebGL): curvas de nivel que se juntan donde
     está la atención
   - cifras: contador mecánico, línea fina que se dibuja y la chispa al terminar
   - proceso: «el trazo» (trazo.js, ronda 13): una sola línea que cambia de forma, punto por punto: rodea la idea →
     la conecta con cada persona → el isotipo exacto con sus anclas → una curva que despega
   - planes: filas sobre tinta, sin fondo animado: es donde se decide (ronda 13)
   - cierre: la menta de la marca baja al footer en pocas bandas anchas que ondulan muy despacio (ronda 13)
   ========================================================= */
import { $, $$, lim, mezcla, entre, eio, sale, quieto, tacto, avance, animar, alVer } from './base.js';
import { visor } from './visor.js?v=5';
import { actividad, video, cierreMenta } from './fondos.js?v=13';
import { trazo } from './trazo.js?v=1';

const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const seguro = (fn) => { try { fn(); } catch (e) { console.error(e); } };

/* ---------------------------------------------------------
   MARCA DE AGUA · ronda 12: más pequeña y editorial. Tres arcos finos del mapa de actividad a tinta, abiertos y
   cortados por la esquina superior derecha, como la marca de un mapa impreso; sin punto. Viven en el margen de
   arriba de la sección, lejos del texto (y aun así dejan un claro alrededor de cada texto). Los arcos nunca se cruzan
   (comparten la misma ondulación). Se dibujan una vez al entrar en la sección, de adentro hacia afuera, y quedan quietos.
   --------------------------------------------------------- */
function trazosMapa(w, R) {
  const r = azar(23), trazos = [];
  const cx = w + R * .04, cy = -R * .06;
  const f = [r() * 6.2832, r() * 6.2832, r() * 6.2832];
  const ondula = (a, k) => .05 * Math.sin(a * 2 + f[0] + k * .3) + .03 * Math.sin(a * 3 + f[1] - k * .2) + .015 * Math.sin(a * 5 + f[2]);
  for (let k = 0; k < 3; k++) {
    const rk = R * (.46 + .27 * k), pts = [];
    let d = k * R * .12, px = 0, py = 0;
    for (let i = 0; i <= 64; i++) {
      const a = Math.PI / 2 - .12 + (Math.PI / 2 + .24) * i / 64, rr = rk * (1 + ondula(a, k));
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * .9;
      if (i) d += Math.hypot(x - px, y - py);
      pts.push([x, y, d]); px = x; py = y;
    }
    trazos.push(pts);
  }
  return { trazos, largo: Math.max(...trazos.map((t) => t[t.length - 1][2])) };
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
      ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(11,92,69,.16)';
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
      dib = trazosMapa(w, w < 700 ? Math.min(118, w * .3) : Math.min(200, Math.max(140, w * .12)));
      pintar();
    };
    new ResizeObserver(medir).observe(cv); medir();
    addEventListener('load', pintar, { once: true });
    if (quieto) return;
    alVer(host, () => {
      const t0 = performance.now();
      const paso = (ahora) => { u = lim((ahora - t0) / 1400); pintar(); if (u < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    }, .12);
  });
}

/* ---------------------------------------------------------
   SHOWREEL · el video se encoge desde la pantalla completa hasta el centro exacto de la pantalla, entre «Ideas en» y
   «movimiento.», que se separan para dejarlo pasar (ronda 12). Detrás, el mapa de actividad lo rodea como el agua a
   una piedra (las curvas corren paralelas a su borde); cuando el video llega, una sola onda recorre el mapa.
   --------------------------------------------------------- */
function showreel() {
  const sec = $('#showreel'); if (!sec) return;
  const fija = $('.mz-reel__fija', sec), caja = $('.mz-reel__v', sec), hueco = $('.mz-reel__hueco', sec);
  const palabras = $$('.mz-reel__w', sec), extras = $$('.mz-reel__dato, .mz-reel__play', sec);
  let n = null;
  try { n = video($('.mz-reel__gl', sec), { quieto }); sec.classList.add('con-gl'); } catch (e) { console.error(e); }
  if (quieto) { sec.classList.add('quieto'); if (n) { const r = caja.getBoundingClientRect(), f = fija.getBoundingClientRect(); n.caja(r.left - f.left, r.top - f.top, r.width, r.height, 22); n.luz(.8); } return; }
  let p = -1, llego = false;
  animar(sec, (t, dt) => {
    const meta = avance(sec); p = p < 0 ? meta : p + (meta - p) * Math.min(1, dt * 8);
    const W = fija.clientWidth, H = fija.clientHeight, lado = W < 700 ? 12 : W * .034, arriba = W < 700 ? 78 : 92;
    let x = 0, y = 0; for (let e = hueco; e && e !== fija; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const k = eio(lim((p - .13) / .6)), alto = hueco.offsetHeight;
    const L = mezcla(lado, x, k), T = mezcla(arriba, y, k), A = mezcla(W - lado * 2, hueco.offsetWidth, k), B = mezcla(H - arriba - Math.max(lado, 16), alto, k);
    caja.style.left = `${L}px`; caja.style.top = `${T}px`; caja.style.width = `${A}px`; caja.style.height = `${B}px`;
    caja.style.borderRadius = `${mezcla(W < 700 ? 22 : 28, alto * .2, k)}px`;
    /* las dos líneas salen del centro, como si el video las separara: «Ideas en» sube y «movimiento.» baja */
    palabras.forEach((w, i) => { const v = entre(p, .46 + i * .05, .74 + i * .05); w.style.opacity = v; w.style.translate = `0 ${((1 - v) * (i ? -.5 : .5)).toFixed(3)}em`; });
    const a = 1 - entre(p, .14, .34); extras.forEach((e) => { e.style.opacity = a; });
    if (n) {
      n.caja(L, T, A, B, mezcla(W < 700 ? 22 : 28, alto * .2, k));
      n.luz(.35 + .65 * entre(p, .12, .5) * (1 - entre(p, .94, 1) * .5));
      if (!llego && k > .97) { llego = true; n.onda(); }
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
   PROCESO · ronda 13: «el trazo» (trazo.js, Canvas 2D). Una sola línea en papel cambia de forma con cada etapa,
   punto por punto, para que se sienta parte de la web sin repetir la entrada (allí el mapa de curvas es un fondo):
     Pensamos tu idea: el trazo rodea la idea, como quien la encierra en un círculo
     La conectamos con tu público: va de la idea a cada persona, una tras otra
     Le damos forma: se cierra en el contorno exacto del isotipo, con sus anclas; la idea es su punto
     Y la lanzamos: se abre en una curva que despega de una base fina; dos rótulos pequeños
   Cada etapa se queda quieta la mayor parte de su tramo de scroll y cambia en el medio, sin saltos.
   La etapa activa es la que está más cerca del centro de lo que se ve; en el teléfono, donde el dibujo ocupa la
   parte de arriba, la referencia está más arriba, justo bajo el dibujo, para que el texto y el dibujo coincidan.
   --------------------------------------------------------- */
function proceso() {
  const sec = $('#proceso'); if (!sec) return;
  const cv = $('.mz-proc__cv', sec);
  const pasos = $$('.mz-proc__pasos > li', sec), marcasLi = $$('.mz-proc__marcas li', sec), escena = $('.mz-proc__escena', sec);
  let mapa = null;
  if (cv) { try { mapa = trazo(cv, { quieto }); } catch (e) { console.error(e); } }
  const rot = ['Lanzamiento', 'Crecimiento'].map((t, i) => {
    const e = document.createElement('span'); e.className = 'mz-proc__rot' + (i ? ' is-der' : ''); e.textContent = t; escena.append(e); return e;
  });
  const medir = () => {
    const er = escena.getBoundingClientRect(), movil = er.width > innerWidth * .8, arriba = movil ? Math.max(0, er.bottom) : 0;
    const ref = arriba + (innerHeight - arriba) * (movil ? .4 : .5), cs = pasos.map((li) => { const r = li.getBoundingClientRect(); return r.top + r.height / 2; });
    if (ref <= cs[0]) return 0; if (ref >= cs[cs.length - 1]) return cs.length - 1;
    for (let i = 0; i < cs.length - 1; i++) if (ref >= cs[i] && ref < cs[i + 1]) return i + (ref - cs[i]) / (cs[i + 1] - cs[i]);
    return 0;
  };
  let activo = -1, P = -1;
  const marcar = (k) => {
    if (k === activo) return; activo = k;
    pasos.forEach((li, i) => li.classList.toggle('is-on', i === k));
    marcasLi.forEach((li, i) => li.classList.toggle('is-on', i === k));
  };
  const rotular = () => {
    if (!mapa) return;
    const g = mapa.geo(), w3 = Math.max(0, 1 - Math.abs(P - 3)), y = cv.offsetTop + g.cy + .27 * g.S + 12;
    rot[0].style.left = (cv.offsetLeft + g.cx - .43 * g.S) + 'px'; rot[1].style.left = (cv.offsetLeft + g.cx + .43 * g.S) + 'px';
    rot.forEach((e) => { e.style.top = y + 'px'; e.style.opacity = Math.max(0, (w3 - .6) / .4).toFixed(3); });
  };
  animar(escena, (t, dt) => {
    const o = medir(); marcar(Math.round(o));
    const k = Math.min(2, Math.floor(o)), meta = k + eio(lim((o - k - .3) / .4));
    if (P < 0 || quieto) P = Math.round(o); else P += (meta - P) * Math.min(1, dt * 3);
    if (mapa) mapa.etapa(P, t);
    rotular();
  });
}

/* ---------------------------------------------------------
   PLANES · ronda 13: sin fondo animado. En el teléfono (sin mouse), el plan que llega al centro de la pantalla
   recibe el mismo gesto que al pasar el mouse: su línea superior en menta y el punto tras el nombre. Mientras la
   sección se ve, el botón flotante «Cotiza tu proyecto» se esconde (cada plan ya tiene el suyo).
   --------------------------------------------------------- */
function planes() {
  const S = $('#planes.mz-pl'); if (!S) return;
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('mz-en-planes', e.isIntersecting)).observe(S);
  if (!tacto) return;
  const its = $$('.mz-pl__it', S); let k = -1;
  animar(S, () => {
    let md = innerHeight * .3, c = -1;
    its.forEach((it, i) => { const r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * .5); if (d < md) { md = d; c = i; } });
    if (c !== k) { k = c; its.forEach((it, i) => it.classList.toggle('is-foco', i === k)); }
  });
}

/* ---------------------------------------------------------
   CIERRE · ronda 13: «escalones de menta». La menta de la marca, lisa detrás del texto, baja hacia el footer en
   pocas bandas anchas, cada una con un poco más de tinta, hasta quedar en la tinta del footer (fondos.js, WebGL).
   Sus bordes ondulan apenas y muy despacio. En la ronda 12 eran líneas finas de grabado y parecían interferencia.
   --------------------------------------------------------- */
function cierre() {
  const sec = $('#cta'), cv = sec && $('.mz-cta__gl', sec); if (!cv) return;
  try { cierreMenta(cv, sec, { quieto }); sec.classList.add('con-gl'); } catch (e) { console.error(e); cv.remove(); sec.classList.add('sin-gl'); }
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

[puntos, marcas, showreel, reels, proyectos, servicios, cifras, proceso, planes, cierre, entradas].forEach(seguro);
