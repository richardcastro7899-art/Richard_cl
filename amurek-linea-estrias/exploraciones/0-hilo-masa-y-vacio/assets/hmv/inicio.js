/* Inicio de amurek.com con la línea «hilo, masa y vacío»: orden de llegada (carga, entrada, portada)
   y las composiciones del home. El texto y los enlaces funcionan aunque este archivo tarde. */
import { Camino, peso, vano, trazoSVG, geometria, circulo, puntoSalida, C, M, suave, limitar, mezcla } from './trazo.js';
import { figura, pesoCreciendo } from './formas.js';
import { iniciarSitio, privacidad } from './sitio.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const quieto = /[?&]still/.test(location.search);
const sinMovimiento = reducido || quieto;

/* Reloj corto: llama cuadro(t) hasta «dur»; si la página no puede animar, deja el estado final */
function animar(dur, cuadro) {
  if (sinMovimiento) { cuadro(dur); return () => {}; }
  let t0 = null, raf = 0, listo = false;
  const fin = () => { if (listo) return; listo = true; cancelAnimationFrame(raf); cuadro(dur); };
  const paso = (n) => { t0 ??= n; const t = (n - t0) / 1000; if (t >= dur) return fin(); cuadro(t); raf = requestAnimationFrame(paso); };
  raf = requestAnimationFrame(paso);
  const red = setTimeout(fin, dur * 1000 + 1200);
  return () => { clearTimeout(red); listo = true; cancelAnimationFrame(raf); };
}

/* ================= Portada ================= */
function portada() {
  const sec = $('.portada'), svg = $('.portada__linea'), video = $('.portada__video'), texto = $('.portada__txt');
  let P = null, avance = 0, parar = () => {}, pulso = null, raf = 0;
  function componer() {
    const W = sec.clientWidth, H = sec.clientHeight, movil = W < 900;
    if (W < 240 || H < 240) return false; /* sin tamaño todavía: se compone cuando lo tenga */
    let cx, cy, R, Ws, nodos, inicio;
    if (!movil) {
      R = Math.min(H * 0.285, W * 0.185); Ws = R * 0.43;
      cx = W - Math.max(R + Ws + 28, W * 0.262); cy = H * 0.5;
      inicio = [-60, H * 0.925];
      nodos = [[W * 0.15, H * 0.94], [W * 0.31, H * 0.915], [W * 0.425, H * 0.842], [W * 0.404, H * 0.79], [W * 0.364, H * 0.83], [W * 0.404, H * 0.915]];
    } else {
      const arriba = texto.offsetTop + texto.offsetHeight + 8, alto = H - arriba;
      R = Math.min(W * 0.3, alto * 0.32); Ws = R * 0.46;
      cx = W * 0.6; cy = arriba + alto * 0.47;
      const rho = R + Ws / 2;
      inicio = [-50, cy + rho * 1.2];
      nodos = [[W * 0.1, cy + rho * 1.24], [W * 0.21, cy + rho * 0.62], [W * 0.13, cy + rho * 0.45], [W * 0.1, cy + rho * 0.85], [W * 0.2, cy + rho * 1.12]];
    }
    const rho = R + Ws / 2;
    const c = new Camino(inicio[0], inicio[1], -2);
    vano(c, { cx, cy, W: Ws, entrada: 90, sentido: -1, tallo: 0.55, proporcion: rho / Ws, giro: 246, nodos });
    const w = peso([[0, 2.2], [Math.max(1, c.marcas.asta - W * 0.1), movil ? 3.6 : 5], [c.marcas.vano + Ws * 1.6, Ws]]);
    P = { c, w, Ws, cx, cy, R, punto: puntoSalida(c, Ws), W, H };
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    Object.assign(video.style, { left: `${cx - R - 1}px`, top: `${cy - R - 1}px`, width: `${2 * R + 2}px`, height: `${2 * R + 2}px` });
    return true;
  }
  /* El hilo es una cuerda: se pulsa con el cursor en sus tramos finos */
  function desplazado() {
    const m = P.c.muestras(4), x = P.c.cruces(4), t = performance.now() / 1000 - pulso.t;
    const A = pulso.a * Math.exp(-3.1 * t);
    if (A < 0.5) { pulso = null; return P.c; }
    const c = new Camino(0, 0);
    c.pts = m.map((p) => {
      let o = A * Math.sin(t * 24) * Math.exp(-(((p.s - pulso.s) / 90) ** 2));
      for (const q of x) o *= suave((Math.min(Math.abs(p.s - q.s1), Math.abs(p.s - q.s2)) - 30) / 60);
      return [p.x + p.nx * o, p.y + p.ny * o];
    });
    c._largo = c.pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - c.pts[i - 1][0], p[1] - c.pts[i - 1][1]) : 0), 0);
    return c;
  }
  function pintar(t) {
    avance = t;
    if (!P) return;
    const hasta = P.c.largo * suave((t - 0.05) / 1.25), g = limitar((t - 0.35) / 1.15);
    const f = { c: P.c, w: P.w, hilo: 2.4 };
    const camino = pulso ? desplazado() : P.c;
    const w = g >= 1 ? P.w : pesoCreciendo(f, g);
    const r = P.punto.r * (1 - Math.pow(1 - limitar((t - 1.35) / 0.3), 3));
    svg.innerHTML = (hasta > 2 ? trazoSVG(camino, w, { color: C.menta, hasta, paso: 4 }) : '') + (r > 0.5 ? circulo({ ...P.punto, r }, C.papel) : '');
    const q = suave((t - 0.8) / 0.8);
    video.style.clipPath = q >= 1 ? 'none' : `circle(${(q * 72).toFixed(1)}% at 50% 50%)`;
    video.style.visibility = q > 0 ? 'visible' : 'hidden';
  }
  const vibrar = () => { pintar(avance); raf = pulso ? requestAnimationFrame(vibrar) : 0; if (!pulso) pintar(avance); };
  let ultimo = null;
  sec.addEventListener('pointermove', (e) => {
    if (sinMovimiento || e.pointerType !== 'mouse' || avance < 1.6 || !P) return;
    const b = sec.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    const v = ultimo ? Math.hypot(x - ultimo[0], y - ultimo[1]) : 0; ultimo = [x, y];
    if (pulso || v < 3) return;
    const cerca = P.c.muestras(4).find((p) => p.s < P.c.marcas.asta - 40 && Math.hypot(p.x - x, p.y - y) < 20);
    if (!cerca) return;
    pulso = { s: cerca.s, a: Math.min(22, 7 + v * 0.55) * (y > cerca.y ? -1 : 1), t: performance.now() / 1000 };
    pulso.a = Math.abs(pulso.a);
    if (!raf) raf = requestAnimationFrame(vibrar);
  });
  const rehacer = () => { if (componer()) pintar(avance); };
  componer(); pintar(sinMovimiento ? 3 : 0);
  new ResizeObserver(rehacer).observe(sec);
  document.fonts?.ready.then(rehacer);
  return { entrar: () => { parar(); parar = animar(1.8, pintar); } };
}

/* ================= Proyectos: cada uno en su contraforma ================= */
function proyectos() {
  const escena = $('.proy__escena'), svg = $('.proy__linea'), fotos = $$('.proy__ventanas img'), caja = $('.proy__ventanas'), lista = $$('.proy__lista button'), abrir = $('.proy__abrir');
  const FORMAS = ['a', 'm', 'u', 'r'];
  let i = 0, F = null, parar = () => {}, g = 1, auto = 0, tocado = false, visible = false;
  const componer = () => {
    const W = escena.clientWidth, H = escena.clientHeight, t = FORMAS[i], Ws = Math.min(W * 0.095, 62);
    if (W < 200 || H < 200) return false;
    let b;
    if (t === 'a') { const d = Math.min(W * 0.6, H * 0.66); b = { x: W * 0.56 - d / 2, y: H * 0.5 - d / 2, w: d, h: d }; }
    else if (t === 'm') { const w = Math.min(W * 0.52, H * 0.6); b = { x: W * 0.56 - w / 2, y: H * 0.14, w, h: H * 0.86 }; }
    else if (t === 'u') { const w = Math.min(W * 0.52, H * 0.6); b = { x: W * 0.56 - w / 2, y: 0, w, h: H * 0.84 }; }
    else b = { x: W * 0.18, y: H * 0.17, w: W * 0.82, h: H * 0.83 };
    F = figura(t, b, Ws, { cola: W, codo: Math.min(b.w, b.h) * 0.46 });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    Object.assign(caja.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, borderRadius: F.radio });
    return true;
  };
  const pintar = (t) => {
    if (!F) return;
    g = limitar(t / 1.05);
    const r = F.punto.r * (1 - Math.pow(1 - limitar((t - 0.85) / 0.25), 3));
    svg.innerHTML = trazoSVG(F.c, pesoCreciendo(F, g), { color: C.menta, hasta: F.c.largo * suave(t / 0.85), paso: 4 }) + (r > 0.5 ? circulo({ ...F.punto, r }, C.papel) : '');
  };
  const elegir = (k, mano = true) => {
    i = (k + lista.length) % lista.length; tocado ||= mano;
    lista.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    fotos.forEach((f, n) => { f.classList.toggle('is-on', n === i); f.setAttribute('aria-hidden', String(n !== i)); });
    const d = JSON.parse(lista[i].dataset.ficha);
    abrir.textContent = d.accion; abrir.dataset.project = JSON.stringify(d);
    componer(); parar(); parar = animar(1.15, pintar);
  };
  lista.forEach((b, n) => b.addEventListener('click', () => elegir(n)));
  $('.proy__ant').addEventListener('click', () => elegir(i - 1));
  $('.proy__sig').addEventListener('click', () => elegir(i + 1));
  escena.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); elegir(i + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); elegir(i - 1); } });
  let x0 = null;
  escena.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  escena.addEventListener('pointerup', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 44) elegir(i + (d < 0 ? 1 : -1)); else if (Math.abs(d) < 6) abrir.click(); });
  $('.proy').addEventListener('pointerenter', () => (tocado = true));
  $('.proy').addEventListener('focusin', () => (tocado = true));
  elegir(0, false); parar(); pintar(1.15);
  let estrenado = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !estrenado) { estrenado = true; parar(); parar = animar(1.15, pintar); }
    clearInterval(auto);
    if (visible && !sinMovimiento) auto = setInterval(() => { if (!tocado) elegir(i + 1, false); }, 5200);
  }, { threshold: 0.35 }).observe(escena);
  new ResizeObserver(() => { if (componer()) pintar(1.15); }).observe(escena);
}

/* ================= Servicios ================= */
function servicios() {
  const items = $$('.serv__item');
  const abrir = (n) => items.forEach((it, k) => { it.classList.toggle('is-on', k === n); $('.serv__t', it).setAttribute('aria-expanded', String(k === n)); });
  items.forEach((it, n) => {
    const b = $('.serv__t', it);
    b.addEventListener('click', () => { abrir(n); if (innerWidth < 900) b.scrollIntoView({ block: 'nearest', behavior: sinMovimiento ? 'auto' : 'smooth' }); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && innerWidth >= 900) abrir(n); });
  });
}

/* ================= Cierre: la salida lleva la mirada al botón ================= */
function cierre() {
  const sec = $('.cierre'), svg = $('.cierre__linea');
  let t = sinMovimiento ? 2 : 0, S = null;
  const componer = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    const Ws = Math.min(H * 0.17, W * 0.13, 104);
    const c = new Camino(-60, H * 0.82, -3);
    c.por([[W * 0.2, H * 0.86], [W * 0.4, H * 0.68], [W * 0.34, H * 0.55], [W * 0.26, H * 0.66], [W * 0.36, H * 0.84]], 18);
    c.por([[W * 0.52, H * 0.8]], 0).marca('a').recta(Math.max(10, W * 0.06)).arco(M.codo * Ws, -M.angulo).recta(Math.max(20, W * 0.2));
    S = { c, w: peso([[0, 2.4], [c.marcas.a - W * 0.18, 4], [c.marcas.a + W * 0.04, Ws]]), p: puntoSalida(c, Ws) };
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); pintar(t);
  };
  const pintar = (v) => {
    t = v; if (!S) return;
    const r = S.p.r * (1 - Math.pow(1 - limitar((v - 1.25) / 0.3), 3));
    svg.innerHTML = (v > 0.02 ? trazoSVG(S.c, pesoCreciendo({ c: S.c, w: S.w, hilo: 2.4 }, limitar((v - 0.3) / 1.1)), { color: C.tinta, hasta: S.c.largo * suave(v / 1.25), paso: 4 }) : '') + (r > 0.5 ? circulo({ ...S.p, r }, C.papel) : '');
  };
  componer();
  new ResizeObserver(componer).observe(svg);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); animar(1.65, pintar); } }, { threshold: 0.3 });
  io.observe(sec);
}

/* ================= Detalles de recorrido ================= */
function recorrido() {
  /* La galería: se duplica para que la vuelta no tenga corte */
  const fila = $('.cinta__fila'), pausa = $('.cinta__pausa');
  if (sinMovimiento) pausa.hidden = true;
  else {
    $$('li', fila).forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); fila.appendChild(c); });
    $('.cinta').classList.add('rueda');
    pausa.addEventListener('click', () => { const si = pausa.getAttribute('aria-pressed') !== 'true'; pausa.setAttribute('aria-pressed', String(si)); pausa.textContent = si ? 'Seguir la galería' : 'Pausar la galería'; $('.cinta').classList.toggle('quieta', si); });
  }
  /* Entradas: una sola vez al verse; el contenido nunca depende de ellas */
  const ver = $$('.ver');
  if (!sinMovimiento && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    ver.forEach((e) => { if (e.getBoundingClientRect().top > innerHeight * 0.92) { e.classList.add('espera'); io.observe(e); } });
    setTimeout(() => ver.forEach((e) => { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('visto'); }), 1500);
  }
  /* El video dentro del titular se abre cuando llega a la vista */
  const mov = $('.mov__t');
  new IntersectionObserver(([e]) => { if (e.isIntersecting) mov.classList.add('abierto'); }, { threshold: 0.7 }).observe(mov);
  if (sinMovimiento) mov.classList.add('abierto');
  /* La barra: el hilo gana peso según cuánto has recorrido */
  const barra = $('.nav__avance'), fija = $('#fija');
  let pedido = 0, antes = 0;
  const medir = () => {
    pedido = 0;
    const max = raiz.scrollHeight - innerHeight, p = max > 0 ? limitar(scrollY / max) : 0;
    barra.style.setProperty('--p', p.toFixed(4));
    const sube = scrollY < antes - 6, baja = scrollY > antes + 6;
    if (sube || baja) antes = scrollY;
    const tapa = ['#top', '#cta', '#pie'].some((s) => { const r = $(s).getBoundingClientRect(); return r.top < innerHeight * 0.9 && r.bottom > innerHeight * 0.12; });
    if (tapa) fija.classList.remove('is-on'); else if (sube) fija.classList.add('is-on'); else if (baja) fija.classList.remove('is-on');
  };
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(medir); }, { passive: true });
  medir();
}

/* ================= Orden de llegada ================= */
async function arrancar() {
  iniciarSitio({ reducido: sinMovimiento });
  const piezas = {};
  for (const [n, f] of Object.entries({ portada, proyectos, servicios, cierre, recorrido })) { try { piezas[n] = f(); } catch (e) { console.error(n, e); } }
  const carga = $('#carga'), ent = $('#entrada');
  const conEntrada = raiz.classList.contains('con-entrada') && !quieto && !!ent;
  const fondo = [$('#nav'), $('#main'), $('#pie')];
  const modulo = conEntrada ? import('./entrada.js') : null;
  if (conEntrada) fondo.forEach((e) => (e.inert = true));
  const marcar = (k) => { try { sessionStorage.setItem(k, '1'); } catch { /* sin almacenamiento */ } };
  try {
    if (carga && raiz.classList.contains('con-carga') && !sinMovimiento) {
      const { pantallaDeCarga } = await import('./carga.js');
      await pantallaDeCarga(carga);
    } else carga?.remove();
    marcar('amurek-pre');
    if (conEntrada) {
      raiz.classList.add('en-entrada');
      await (await modulo).entrada(ent, { reducido });
      marcar('amurek-entrada');
    } else ent?.remove();
  } catch (e) { console.error('llegada', e); carga?.remove(); ent?.remove(); }
  fondo.forEach((e) => (e.inert = false));
  raiz.classList.remove('con-carga', 'con-entrada', 'en-entrada');
  raiz.classList.add('revelado');
  if (!location.hash) scrollTo(0, 0);
  piezas.portada?.entrar();
  privacidad();
  window.__listo = true;
}
arrancar();
