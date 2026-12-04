/* =========================================================
   AMUREK · la línea a lo largo del inicio
   Riel de sinapsis, subrayado, filamentos del showreel, conexión de servicios,
   cifras, cierre y pie: la misma curva, los mismos reflejos de cristal.
   ========================================================= */
import { portada, proceso } from './escenas.js?v=4';

const H = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('motion-off') || /[?&]still/.test(location.search);
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, padre) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); padre && padre.appendChild(n); return n; };
/* el reflejo del cristal en dos dimensiones */
function reflejo(s, id, claro) {
  const d = svg('defs', {}, s), g = svg('linearGradient', { id, gradientUnits: 'objectBoundingBox', x1: 0, y1: 0, x2: 1, y2: 1 }, d);
  (claro ? [['0', '#0B5C45'], ['.5', '#1d8f78'], ['.78', '#4a63b8'], ['1', '#0B5C45']] : [['0', '#74EDC0'], ['.42', '#6fd6f2'], ['.72', '#a794ff'], ['1', '#74EDC0']]).forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, g));
  return `url(#${id})`;
}

const hayGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (hayGL) {
  const a = $('.cr-hero'); if (a) try { portada(a); } catch (e) { console.warn(e); }
  const b = $('canvas[data-cristal="proceso"]'); if (b) try { proceso(b); } catch (e) { console.warn(e); }
}
[riel, subrayado, corrientes, servicios, cifras, cierre, pie].forEach((f) => { try { f(); } catch (e) { console.error(e); } });

function alVer(el, fn, umbral = .4) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: umbral }); io.observe(el); }

/* ---------- el riel: la misma curva, de arriba abajo, con una sinapsis por sección ---------- */
function riel() {
  const SEC = [['top', 'Inicio', 'o'], ['hacemos', 'Tu idea', 'c'], ['showreel', 'Showreel', 'o'], ['reels', 'Reels', 'o'], ['proyectos', 'Proyectos', 'c'], ['servicios', 'Servicios', 'o'], ['testimonios', 'Opiniones', 'c'], ['proceso', 'Cómo trabajamos', 'o'], ['equipo', 'Equipo', 'o'], ['planes', 'Planes', 'o'], ['faq', 'Preguntas', 'c'], ['cta', 'Empezar', 'v']]
    .map(([id, n, tono]) => ({ el: document.getElementById(id), n, tono })).filter((s) => s.el);
  if (SEC.length < 3) return;
  const nav = document.createElement('nav'); nav.className = 'cr-riel'; nav.setAttribute('aria-label', 'Secciones del inicio');
  const paso = 40, alto = paso * (SEC.length - 1), X = (i) => (i % 2 ? 13 : 3);
  const s = svg('svg', { viewBox: `-2 -6 20 ${alto + 12}`, width: 20, height: alto + 12, 'aria-hidden': 'true' }, nav);
  let d = `M${X(0)} 0`;
  for (let i = 1; i < SEC.length; i++) { const ym = paso * (i - .5), dir = X(i) > X(i - 1) ? 1 : -1; d += `V${ym - 5}A5 5 0 0 ${dir > 0 ? 0 : 1} ${X(i - 1) + 5 * dir} ${ym}A5 5 0 0 ${dir > 0 ? 1 : 0} ${X(i)} ${ym + 5}V${paso * i}`; }
  svg('path', { d, class: 'cr-riel__via' }, s); const luz = svg('path', { d, class: 'cr-riel__luz' }, s);
  const botones = SEC.map((sec, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.left = `${X(i) + 2}px`; b.style.top = `${paso * i + 6}px`;
    b.innerHTML = `<i></i><span>${sec.n}</span>`; nav.append(b);
    b.addEventListener('click', () => { const y = sec.el.getBoundingClientRect().top + scrollY + (i ? 2 : 0), l = window.__ad && window.__ad.lenis; l ? l.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: quieto() ? 'auto' : 'smooth' }); });
    return b;
  });
  document.body.append(nav);
  const barra = document.createElement('i'); barra.className = 'cr-barra'; barra.setAttribute('aria-hidden', 'true'); document.body.append(barra);
  const L = luz.getTotalLength(); luz.style.strokeDasharray = L;
  let actual = -1, pend = false;
  const mirar = () => {
    pend = false;
    const m = innerHeight * .5; let k = 0; SEC.forEach((sec, i) => { if (sec.el.getBoundingClientRect().top <= m) k = i; });
    const r = SEC[k].el.getBoundingClientRect(), sig = SEC[k + 1] ? SEC[k + 1].el.getBoundingClientRect().top : r.bottom;
    const f = lim((m - r.top) / Math.max(1, sig - r.top)), avance = lim((k + (SEC[k + 1] ? f : 0)) / (SEC.length - 1));
    luz.style.strokeDashoffset = L * (1 - avance); barra.style.transform = `scaleX(${lim(scrollY / Math.max(1, H.scrollHeight - innerHeight)).toFixed(4)})`;
    nav.classList.toggle('is-on', scrollY > innerHeight * .65);
    if (k !== actual) { actual = k; botones.forEach((b, i) => { b.classList.toggle('is-paso', i < k); b.setAttribute('aria-current', i === k ? 'true' : 'false'); }); nav.dataset.tono = SEC[k].tono; }
  };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(mirar); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); mirar();
}

/* ---------- «que se note»: la curva lo subraya ---------- */
function subrayado() {
  const m = $('.cr-marca'); if (!m) return;
  const s = $('svg', m); const u = reflejo(s, 'cr-sub', true); $('path', s).setAttribute('stroke', u); $('circle', s).setAttribute('fill', u);
  alVer(m, () => m.classList.add('is-on'), .9);
}

/* un tramo con la geometría del logotipo: sube, hace el arco y baja. Con h = 0 es una recta */
function arco(x, px, y, h, r) { r = Math.min(r, h / 2); if (r < .6) return; x.lineTo(px - r, y); x.arcTo(px, y, px, y - h, r); x.lineTo(px, y - h + r); x.arc(px + r, y - h + r, r, Math.PI, 0); x.lineTo(px + 2 * r, y - r); x.arcTo(px + 2 * r, y, px + 3 * r, y, r); }
function valle(x, px, y, h, r) { r = Math.min(r, h / 2); if (r < .6) return; x.lineTo(px - r, y); x.arcTo(px, y, px, y + h, r); x.lineTo(px, y + h - r); x.arc(px + r, y + h - r, r, Math.PI, 0, true); x.lineTo(px + 2 * r, y + r); x.arcTo(px + 2 * r, y, px + 3 * r, y, r); }
function corriente(x, W, y, desfase, periodo, alto, radio) {
  x.beginPath(); x.moveTo(-periodo, y);
  for (let px = -periodo + (((desfase % periodo) + periodo) % periodo); px < W + periodo; px += periodo) { arco(x, px, y, alto, radio); valle(x, px + radio * 2, y, alto * .8, radio); }
  x.lineTo(W + periodo, y); x.stroke();
}
function lienzo2d(cv, pintar) {
  const x = cv.getContext('2d'); let W = 0, Hh = 0, on = false, mx = -9999, my = -9999, sx = -9999, sy = -9999, t = 0, antes = performance.now();
  const medir = () => { const dpr = Math.min(devicePixelRatio || 1, 1.75); W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); pintar(x, W, Hh, t, sx, sy); };
  new ResizeObserver(medir).observe(cv);
  new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(cv);
  addEventListener('pointermove', (e) => { if (!on) return; const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; if (sx < -9000) { sx = mx; sy = my; } }, { passive: true });
  (function paso(ahora) {
    requestAnimationFrame(paso); const dt = Math.min(.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora;
    if (!on || document.hidden || quieto() || H.classList.contains('adp-on')) return;
    t += dt; sx += (mx - sx) * Math.min(1, dt * 6); sy += (my - sy) * Math.min(1, dt * 6); pintar(x, W, Hh, t, sx, sy);
  })(performance.now());
}

/* ---------- fondo del showreel: filamentos de luz que, al llegar al titular, van en la misma dirección ---------- */
function corrientes() {
  const J = $('.adj'), cv = J && $('.adj__bg', J); if (!cv) return;
  const TONO = ['116,237,192', '111,214,242', '167,148,255', '245,245,243'];
  lienzo2d(cv, (x, W, Hh, t, mx, my) => {
    x.clearRect(0, 0, W, Hh); x.lineCap = 'round'; x.globalCompositeOperation = 'lighter';
    const b = J.getBoundingClientRect(), k = lim(-b.top / Math.max(1, b.height - innerHeight)), g = lim((k - .6) / .3), ordena = g * g * (3 - 2 * g);
    const n = 7, gap = Hh / n;
    for (let i = 0; i < n; i++) {
      const y0 = gap * (i + .5), cerca = Math.max(0, 1 - Math.abs(y0 - my) / (gap * 1.5)), periodo = 430 + ((i * 137) % 330), radio = 15 + ((i * 7) % 4) * 6;
      const alto = (gap * .6 + cerca * 30) * (1 - ordena), dir = i % 2 && ordena < .5 ? -1 : 1, mueve = t * (24 + (i * 13) % 30) * dir + i * 97;
      /* un manojo de tres fibras por idea, cada una apenas distinta */
      for (let f = 0; f < 3; f++) {
        const color = TONO[(i + f) % 4], y = y0 + (f - 1) * (5 + (1 - ordena) * 7) + Math.sin(t * .5 + i + f * 1.7) * 5 * (1 - ordena);
        const ant = mueve + f * 17 * (1 - ordena), h = alto * (1 - f * .12), r = radio + f * 2;
        x.setLineDash([]); x.lineWidth = 1.2; x.strokeStyle = `rgba(${color},${(.14 + cerca * .12).toFixed(3)})`; corriente(x, W, y, ant, periodo, h, r);
        const largo = 88 - f * 16, hueco = 820 + i * 61 + f * 140, corre = (t * (180 + i * 19 + f * 33) + i * 233 + f * 305) * (1 + ordena * .8);
        x.setLineDash([largo, hueco]); x.lineDashOffset = -corre;
        x.lineWidth = 6; x.strokeStyle = `rgba(${color},.075)`; corriente(x, W, y, ant, periodo, h, r);
        x.lineWidth = 1.7; x.strokeStyle = `rgba(${color},${(.55 + cerca * .35).toFixed(3)})`; corriente(x, W, y, ant, periodo, h, r);
        x.setLineDash([.1, largo + hueco - .1]); x.lineDashOffset = -corre + largo;
        x.lineWidth = 13; x.strokeStyle = `rgba(${color},.13)`; corriente(x, W, y, ant, periodo, h, r);
        x.lineWidth = 4.5; x.strokeStyle = 'rgba(245,245,243,.85)'; corriente(x, W, y, ant, periodo, h, r);
      }
    }
    x.setLineDash([]); x.globalCompositeOperation = 'source-over';
  });
}

/* ---------- servicios: la curva une el servicio elegido con su detalle ---------- */
function servicios() {
  const S = $('#servicios.adsv'), lado = S && $('.adsv__side', S); if (!lado) return;
  const s = svg('svg', { class: 'cr-union', 'aria-hidden': 'true' }, null); lado.append(s);
  const d0 = svg('defs', {}, s), gr = svg('linearGradient', { id: 'cr-union', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: 600 }, d0);
  [['0', '#74EDC0'], ['.5', '#6fd6f2'], ['1', '#a794ff']].forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, gr));
  const via = svg('path', { class: 'cr-union__via' }, s), halo = svg('path', { class: 'cr-union__luz cr-union__halo', pathLength: 1, stroke: 'url(#cr-union)' }, s), luz = svg('path', { class: 'cr-union__luz', pathLength: 1, stroke: 'url(#cr-union)' }, s), a = svg('circle', { r: 5 }, s), b = svg('circle', { r: 6 }, s);
  const dentro = (el) => { const r = el.getBoundingClientRect(), L = lado.getBoundingClientRect(); return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height }; };
  const unir = (anima) => {
    const it = $('.adsv__s.is-on .adsv__t', S), media = $('.adsv__pane.is-on .adsv__m', S); if (!it || !media || innerWidth <= 900) { s.style.display = 'none'; return; }
    s.style.display = '';
    const p = dentro(it), q = dentro(media), x0 = p.x - 8, y0 = p.y + p.h / 2, xr = Math.min(p.x, q.x) - 30, y1 = q.y + q.h / 2, r = 18;
    const d = `M${x0} ${y0}H${xr + r}A${r} ${r} 0 0 0 ${xr} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 0 ${xr + r} ${y1}H${q.x}`;
    [via, halo, luz].forEach((e) => e.setAttribute('d', d)); a.setAttribute('cx', x0); a.setAttribute('cy', y0); b.setAttribute('cx', q.x); b.setAttribute('cy', y1);
    if (anima && !quieto()) { s.classList.remove('is-on'); void s.getBoundingClientRect(); }
    s.classList.add('is-on');
  };
  let luego = 0;
  new MutationObserver((m) => { if (m.some((r) => r.target.classList.contains('adsv__s'))) { requestAnimationFrame(() => unir(true)); clearTimeout(luego); luego = setTimeout(() => unir(false), 750); } }).observe($('.adsv__list', S), { attributes: true, attributeFilter: ['class'], subtree: true });
  new IntersectionObserver(([e]) => e.isIntersecting && setTimeout(() => unir(false), 500), { threshold: [0, .2] }).observe(S);
  new ResizeObserver(() => unir(false)).observe(lado);
  setTimeout(() => unir(true), 600); document.fonts && document.fonts.ready.then(() => unir(false));
}

/* ---------- cifras: cada una llega por su propio camino ---------- */
function cifras() {
  const L = $('#testimonios .tsm__stats'); if (!L) return;
  const caminos = ['M2 14H54A8 8 0 0 0 70 14A8 8 0 0 1 86 14H112', 'M2 14H30A8 8 0 0 1 46 14V16A8 8 0 0 0 62 16V14H112', 'M2 14H66A8 8 0 0 0 82 14H112', 'M2 14H22A8 8 0 0 1 38 14A8 8 0 0 0 54 14A8 8 0 0 1 70 14H112'];
  $$('b', L).forEach((b, i) => {
    const caja = b.parentElement; caja.classList.add('cr-cifra'); caja.style.setProperty('--i', i);
    const s = svg('svg', { viewBox: '0 0 124 26', class: 'cr-cifra__hilo', 'aria-hidden': 'true' }), u = reflejo(s, `cr-cif${i}`, true);
    svg('path', { d: caminos[i % 4], pathLength: 1, stroke: u }, s); svg('circle', { cx: 117, cy: 14, r: 6, fill: u }, s); svg('circle', { cx: 115, cy: 12, r: 1.8, class: 'cr-cifra__brillo' }, s);
    caja.prepend(s);
  });
  L.classList.add('cr-cifras'); alVer(L, () => L.classList.add('is-on'), .5);
}

/* ---------- cierre: sobre menta, cintas de vidrio oscuro que engrosan hasta volverse el negro del pie ---------- */
function cierre() {
  const cv = $('#cta .ad-flow'); if (!cv) return;
  lienzo2d(cv, (x, W, Hh, t, mx, my) => {
    x.clearRect(0, 0, W, Hh); x.lineCap = 'butt';
    const n = 11, desde = Hh * .6;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), y0 = desde + (Hh - desde) * Math.pow(f, .86), grueso = 2 + Math.pow(f, 1.6) * (Hh * .062);
      const cerca = Math.max(0, 1 - Math.abs(y0 - my) / 150), periodo = 540 + (i % 3) * 96, pts = [];
      for (let px = -20; px <= W + 20; px += 10) pts.push([px, y0 + Math.sin(px / periodo * 6.283 + t * (.5 + f * .45) + i * .55) * (24 - f * 15) + Math.sin(px * .0031 - t * .34 + i * .21) * 13 * (1 - f) - cerca * Math.exp(-((px - mx) ** 2) / 22000) * 28]);
      const trazo = (dy, w, c) => { x.beginPath(); pts.forEach((p, k) => (k ? x.lineTo(p[0], p[1] + dy) : x.moveTo(p[0], p[1] + dy))); x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
      trazo(0, grueso, '#0A0A0A');
      if (grueso > 7) trazo(grueso * .09, grueso * .36, `rgba(11,92,69,${(.9 - f * .75).toFixed(2)})`);
      if (grueso > 4) {   /* el canto del vidrio: un filo claro arriba y la dispersión abajo */
        const brillo = x.createLinearGradient(0, 0, W, 0), c = (t * .07 + i * .13) % 1;
        brillo.addColorStop(0, 'rgba(111,214,242,0)'); brillo.addColorStop(lim(c - .18), 'rgba(111,214,242,0)'); brillo.addColorStop(c, `rgba(232,255,246,${(1 - f * .55).toFixed(2)})`); brillo.addColorStop(lim(c + .2), 'rgba(167,148,255,0)'); brillo.addColorStop(1, 'rgba(167,148,255,0)');
        trazo(-grueso * .28, Math.max(1.4, grueso * .14), brillo); trazo(-grueso * .42, 1.2, `rgba(111,214,242,${(.75 - f * .55).toFixed(2)})`); trazo(grueso * .4, 1.6, `rgba(167,148,255,${(.85 - f * .66).toFixed(2)})`);
      }
    }
    x.fillStyle = '#0A0A0A'; x.fillRect(0, Hh - Hh * .03, W, Hh * .04);
  });
}

/* ---------- el pie: la curva llega al punto de la frase ---------- */
function pie() {
  const c = $('#foot .ad-claim'), punto = c && $('.ad-dot', c); if (!punto) return;
  const caja = c.parentElement; caja.classList.add('cr-pie');
  const s = svg('svg', { class: 'cr-pie__hilo', 'aria-hidden': 'true' }); const d0 = svg('defs', {}, s), gr = svg('linearGradient', { id: 'cr-pie', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 520, y2: 0 }, d0);
  [['0', '#a794ff'], ['.45', '#6fd6f2'], ['1', '#74EDC0']].forEach(([o, col]) => svg('stop', { offset: o, 'stop-color': col }, gr));
  const p = svg('path', { pathLength: 1, stroke: 'url(#cr-pie)' }, s); caja.append(s);
  const trazar = () => {
    const B = caja.getBoundingClientRect(), d = punto.getBoundingClientRect(), C = c.getBoundingClientRect();
    const x1 = d.left + d.width / 2 - B.left, y1 = d.bottom - B.top - d.height * .22, y2 = C.bottom - B.top + 24, r = 14;
    p.setAttribute('d', `M${-B.left} ${y2}H${x1 - r}A${r} ${r} 0 0 0 ${x1} ${y2 - r}V${y1 + 6}`);
  };
  new ResizeObserver(trazar).observe(caja); document.fonts && document.fonts.ready.then(trazar);
  alVer(c, () => { trazar(); s.classList.add('is-on'); }, .8);
}
