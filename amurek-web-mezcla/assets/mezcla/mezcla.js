/* =========================================================
   AMUREK · mezcla · línea «Neurona» (ronda 15: una sola textura, la trama de puntos)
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
   - proceso: «el relieve» (relieve.js, ronda 14): líneas en perspectiva que se levantan en cada forma: la idea →
     ondas que llegan a las personas → el isotipo exacto en relieve → una cresta que sube
   - planes: filas sobre tinta, sin fondo animado: es donde se decide (ronda 13)
   - cierre: «la trama» (ronda 14): puntos de tinta sobre la menta que crecen hasta la tinta del footer, como en el
     cierre original de amurek.com
   La entrada inmersiva está en inmersion.js y constelacion.js (ronda 14: miles de puntos de luz que forman la marca).
   Ronda 15, «una sola textura»: todos los fondos se dibujan con la misma trama de puntos (gl.js): la portada es un
   humo de puntos (humo.js), el mapa y el relieve son filas de puntos, la marca de agua son arcos punteados y el cierre
   usa la misma rejilla con el doble de paso. Cada fondo nace de la chispa (el punto menta de su título, del botón o la
   idea) con el mismo pulso menta, que vuelve a pasar cada tanto.
   ========================================================= */
import { $, $$, lim, mezcla, entre, eio, sale, quieto, tacto, avance, animar, alVer } from './base.js';
import { visor } from './visor.js?v=9';
import { revelado } from './revelado.js?v=1';
import { luz } from './luz.js?v=1';
import { actividad, video, cierreTrama } from './fondos.js?v=18';
import { relieve } from './relieve.js?v=3';
import { humo } from './humo.js?v=2';
import { paso } from './gl.js?v=3';

const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const seguro = (fn) => { try { fn(); } catch (e) { console.error(e); } };
/* ronda 19 · «el revelado» (revelado.js): un solo lienzo que revela el color real de la foto o el video que se mira */
let REV = null;
try { REV = revelado(); } catch (e) { console.error(e); }
const medioDe = (el) => el && $(':is(img, video):not(.mz-rev)', el);

/* ---------------------------------------------------------
   MARCA DE AGUA · ronda 12: más pequeña y editorial. Ronda 15: los arcos son filas de puntos de la trama común. Tres arcos finos del mapa de actividad a tinta, abiertos y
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
      /* ronda 15: los arcos son puntos de la trama común, uno cada paso */
      const hasta = dib.largo * sale(u), g = paso(w);
      ctx.fillStyle = 'rgba(17,156,105,.4)'; /* ronda 18: la menta media de los fondos claros */
      ctx.beginPath();
      for (const t of dib.trazos) {
        let sig = t[0][2];
        for (let i = 1; i < t.length; i++) {
          const [x0, y0, d0] = t[i - 1], [x, y, d] = t[i];
          while (sig <= d && sig <= hasta) {
            const k = (sig - d0) / Math.max(d - d0, 1e-6), px = x0 + (x - x0) * k, py = y0 + (y - y0) * k;
            ctx.moveTo(px + 1.15, py); ctx.arc(px, py, 1.15, 0, 6.2832); sig += g;
          }
        }
      }
      ctx.fill();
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
   TU IDEA · ronda 16. Si en la entrada el visitante eligió qué quiere crear, la web se abre con su respuesta: la
   portada dice «Donde tu idea encuentra movimiento.» (la palabra de su servicio, y luego siguen las demás), Servicios
   se abre en ese servicio y los botones «Cotiza tu proyecto» llevan el servicio al formulario. Dura la sesión.
   --------------------------------------------------------- */
const IDEAS = [['forma', 'Branding'], ['movimiento', 'Producción audiovisual'], ['comunidad', 'Redes y contenido'], ['clientes', 'Marketing digital'], ['pantalla', 'Web y software']];
function tuIdea() {
  const cotiza = $$('a.btn').filter((a) => /Cotiza tu proyecto/.test(a.textContent));
  const aplicar = (k) => {
    if (!(k >= 0 && k < IDEAS.length)) return;
    document.documentElement.dataset.idea = k;
    /* la portada: la palabra que se ve es la suya; las demás siguen en su orden */
    const sp = $$('.hs__word > span');
    if (sp.length === IDEAS.length) {
      const on = Math.max(0, sp.findIndex((s) => s.classList.contains('is-on')));
      sp.forEach((s, j) => { const t = s.firstChild; if (t && t.nodeType === 3) t.textContent = IDEAS[(k + j - on + 2 * IDEAS.length) % IDEAS.length][0]; });
      /* que se quede su tiempo completo antes de pasar a la siguiente */
      document.dispatchEvent(new Event('motionchange'));
    }
    const url = 'contacto.html?servicio=' + encodeURIComponent(IDEAS[k][1]) + '#form';
    cotiza.forEach((a) => { a.href = url; });
  };
  let k = -1; try { k = parseInt(sessionStorage.getItem('amurek-idea') || '-1', 10); } catch {}
  aplicar(k);
  addEventListener('amurek:entra', (e) => {
    const k = e.detail ? e.detail.idea : -1; aplicar(k);
    /* recién llegado, su palabra se queda un rato más (cada aviso reinicia la pausa entre palabras) */
    if (k >= 0) [2400, 4800].forEach((ms) => setTimeout(() => document.dispatchEvent(new Event('motionchange')), ms));
  });
}

/* ---------------------------------------------------------
   PORTADA · ronda 15: «humo de puntos» (humo.js). El mismo humo de la portada original, dibujado con la trama común.
   Después de la entrada nace desde la chispa (los puntos de la constelación se sueltan y el humo aparece desde ahí);
   sin entrada, nace desde el punto del título.
   --------------------------------------------------------- */
function portada() {
  const panel = $('#heroPanel'), cv = panel && $('.mz-humo', panel); if (!cv) return;
  const punto = () => {
    const d = $('.hero4__t .is-on .ad-dot', panel) || $('.hero4__t .ad-dot', panel); if (!d) return null;
    const r = cv.getBoundingClientRect(), b = d.getBoundingClientRect();
    return { x: b.left + b.width / 2 - r.left, y: b.top + b.height * .7 - r.top };
  };
  let h = null;
  try { h = humo(cv, { quieto, origen: punto }); panel.classList.add('con-humo'); } catch (e) { console.error(e); cv.remove(); return; }
  /* ronda 17: claro detrás del párrafo y los botones (en el teléfono el humo pasaba por debajo del texto) */
  const txt = $('.hero4__bot', panel);
  const medirClaro = () => { if (!txt) return; const r = cv.getBoundingClientRect(), t = txt.getBoundingClientRect(); h.claro(t.left - r.left, t.top - r.top, t.right - r.left, t.bottom - r.top); };
  medirClaro(); addEventListener('resize', medirClaro, { passive: true }); addEventListener('load', medirClaro, { once: true });
  if (document.fonts) document.fonts.ready.then(medirClaro);
  if (document.documentElement.classList.contains('adp-on')) {
    addEventListener('amurek:entra', (e) => { const r = cv.getBoundingClientRect(); h.nacer(e.detail.x - r.left, e.detail.y - r.top); }, { once: true });
  } else setTimeout(() => h.nacer(), quieto ? 0 : 450);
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
    REV && REV.sobre(el, medioDe($('.mz-rl__m', el)));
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
  /* ronda 19: el color real se revela en trama desde donde entra el mouse (el visor lo dibuja en su propio WebGL) */
  const sobreOn = (on, e) => {
    idx.classList.toggle('is-sobre', on); video(act, on);
    if (!v) return;
    const r = marco.getBoundingClientRect();
    v.color(on, e ? e.clientX - r.left : r.width / 2, e ? e.clientY - r.top : r.height / 2);
  };
  its.forEach((it, i) => {
    it.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; sobre = i; activar(i); sobreOn(true, e); });
    it.addEventListener('pointerleave', (e) => { if (sobre === i) { sobre = -1; sobreOn(false, e); } });
    it.addEventListener('focusin', () => { sobre = i; activar(i); });
    it.addEventListener('focusout', () => { if (sobre === i) sobre = -1; });
  });
  marco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { sobre = act; sobreOn(true, e); } });
  marco.addEventListener('pointerleave', (e) => { sobre = -1; sobreOn(false, e); });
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
  /* ronda 19: al elegir un servicio, el color real de su pieza se revela en trama desde el lado por donde llegó el mouse */
  its.forEach((it, i) => {
    const m = medioDe($('.mz-svc__m', it));
    it.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; encima = i; activar(i); REV && m && REV.entrar(m, ...REV.local(m, e)); });
    it.addEventListener('pointerleave', (e) => { if (encima === i) { encima = -1; activar(-1); REV && m && REV.salir(m, ...REV.local(m, e)); } });
    it.addEventListener('focusin', () => { encima = i; activar(i); if (REV && m && document.querySelector(':focus-visible')) REV.entrar(m, ...REV.centroDe(m)); });
    it.addEventListener('focusout', (e) => { if (it.contains(e.relatedTarget)) return; if (encima === i) { encima = -1; activar(-1); } REV && m && REV.salir(m, ...REV.centroDe(m)); });
  });
  if (tacto) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) activar(its.indexOf(e.target)); }), { rootMargin: '-42% 0px -42% 0px' });
    its.forEach((it) => io.observe(it));
  }
  let mapa = null;
  if (cv) { try { mapa = actividad(cv, { quieto }); S.classList.add('con-gl'); } catch (e) { console.error(e); cv.remove(); } }
  if (!mapa) return;
  /* ronda 17: claros detrás del encabezado y del texto de cada servicio */
  const caja = (els) => { const r = cv.getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    els.filter(Boolean).forEach((e) => { const b = e.getBoundingClientRect(); if (!b.width) return; x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); });
    return x1 > x0 ? [x0 - r.left, y0 - r.top, x1 - r.left, y1 - r.top] : [0, 0, 0, 0]; };
  const claros = () => mapa.textos([caja([$('.mz-cab h2', S), $('.mz-cab__p', S)]), ...its.map((it) => caja([$('.mz-svc__tx', it), $('.mz-svc__tags', it), $('.mz-svc__act', it)]))]);
  claros(); addEventListener('resize', claros, { passive: true }); addEventListener('load', claros, { once: true });
  if (document.fonts) document.fonts.ready.then(claros);
  let mx = -1, my = -1, ultimo = -2, cuando = 0;
  const tit = $('h2 .ad-dot', S) || $('h2', S);
  S.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  S.addEventListener('pointerleave', () => { mx = -1; });
  let previa = false;
  let ultClaro = 0;
  animar(S, (t) => {
    const sr = cv.getBoundingClientRect();
    if (t - ultClaro > .5) { ultClaro = t; claros(); }
    /* ronda 16: si en la entrada eligió este servicio, la sección se abre en él */
    if (!previa) { previa = true; const k = parseInt(document.documentElement.dataset.idea, 10); if (!tacto && k >= 0 && encima < 0) activar(k); }
    /* ronda 15: el mapa nace desde el punto del título; cada vez que se elige otro servicio, sale un pulso de él */
    if (!mapa.nacio() && tit) { const b = tit.getBoundingClientRect(); if (b.top < innerHeight * .8) mapa.nacer(b.left + b.width / 2 - sr.left, b.top + b.height * .7 - sr.top); }
    if (activo !== ultimo) { ultimo = activo; if (activo >= 0 && t - cuando > 1.2) { cuando = t; const r = its[activo].getBoundingClientRect(); mapa.emitir(mx >= 0 ? mx : sr.width * .68, r.top + r.height / 2 - sr.top); } }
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
   PROCESO · ronda 14: «el relieve» (relieve.js, WebGL). Un paisaje de líneas finas en perspectiva que se levanta
   en una forma distinta en cada etapa; distinto de la entrada (puntos de luz) y del mapa (curvas vistas desde arriba):
     Pensamos tu idea: la idea se levanta en el centro, con su cima en menta
     La conectamos con tu público: ondas que salen de la idea y llegan a seis personas
     Le damos forma: el isotipo exacto en relieve; su punto, una cúpula menta
     Y la lanzamos: una cresta que sube de izquierda a derecha, recorrida por un brillo menta
   Cada etapa se queda quieta la mayor parte de su tramo de scroll y cambia en el medio: el cambio barre el paisaje
   de izquierda a derecha, cada punto hacia su nueva altura, sin fundidos.
   La etapa activa es la que está más cerca del centro de lo que se ve; en el teléfono, donde el dibujo ocupa la
   parte de arriba, la referencia está más arriba, justo bajo el dibujo, para que el texto y el dibujo coincidan.
   --------------------------------------------------------- */
function proceso() {
  const sec = $('#proceso'); if (!sec) return;
  const cv = $('.mz-proc__cv', sec);
  const pasos = $$('.mz-proc__pasos > li', sec), marcasLi = $$('.mz-proc__marcas li', sec), escena = $('.mz-proc__escena', sec);
  let mapa = null;
  if (cv) { try { mapa = relieve(cv, { quieto }); } catch (e) { console.error(e); } }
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
  animar(escena, (t, dt) => {
    const o = medir(); marcar(Math.round(o));
    const k = Math.min(2, Math.floor(o)), meta = k + eio(lim((o - k - .3) / .4));
    if (P < 0 || quieto) P = Math.round(o); else P += (meta - P) * Math.min(1, dt * 3);
    if (mapa) mapa.etapa(P, t, dt);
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
   CIERRE · ronda 14: «la trama». El fondo del cierre de la web original de amurek.com, adaptado a la marca: sobre
   la menta, puntos de tinta que crecen hacia abajo hasta juntarse en la tinta del footer (fondos.js, WebGL). El borde
   ondula muy despacio, cada tanto lo cruza un pulso y bajo el cursor los puntos crecen como bajo una lupa.
   --------------------------------------------------------- */
function cierre() {
  const sec = $('#cta'), cv = sec && $('.mz-cta__gl', sec); if (!cv) return;
  try { cierreTrama(cv, sec, { quieto }); sec.classList.add('con-gl'); } catch (e) { console.error(e); cv.remove(); sec.classList.add('sin-gl'); }
}

/* ---------------------------------------------------------
   EL REVELADO en las fotos sueltas (ronda 19): la cinta de «Qué hacemos». Desde la ronda 20 el Equipo va a color, con
   su propia luz (luz.js), sin el filtro ni el revelado
   --------------------------------------------------------- */
function revelados() {
  if (!REV) return;
  $$('.strip .scard').forEach((c) => REV.sobre(c, medioDe($('figure', c))));
}

/* ---------------------------------------------------------
   Entradas: [data-mz-rv] sube suave
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   EL EQUIPO (ronda 20): la luz menta de cada retrato (luz.js)
   --------------------------------------------------------- */
function equipo() { luz($$('.mz-eq__elenco .mz-pe')); }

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

[puntos, tuIdea, portada, marcas, showreel, reels, proyectos, servicios, cifras, proceso, planes, cierre, revelados, equipo, entradas].forEach(seguro);
