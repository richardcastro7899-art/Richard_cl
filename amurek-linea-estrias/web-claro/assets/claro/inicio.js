/* AMUREK · inicio «cristal claro» */
import { $, $$, lim, mezcla, entre, eio, quieto, avance, animar, alVer, fuentesListas } from './base.js';
import { logo } from './marca.js';
import { portada } from './portada.js';
import { barra } from './barra.js';
import { reels, obras, voces } from './secciones.js';
import { hacer, redondo } from './trazo.js';
import { lineas } from './lineas.js';
import { servicios } from './servicios.js';
import { proceso } from './proceso.js';
import { cierre } from './cierre.js';

$$('[data-grande]').forEach((e) => (e.innerHTML = logo('', true)));

/* cada titular es una sola frase que sube palabra por palabra */
function titulares() {
  $$('[data-sube]').forEach((t) => {
    let n = 0, ultima = null;
    const frag = document.createDocumentFragment();
    [...t.childNodes].forEach((nodo) => {
      if (nodo.nodeType === 3) nodo.textContent.split(/(\s+)/).forEach((trozo) => {
        if (!trozo) return;
        if (!trozo.trim()) return frag.append(' ');
        const caja = document.createElement('span'), dentro = caja.appendChild(document.createElement('span'));
        caja.className = 'pal'; caja.style.setProperty('--n', n++); dentro.textContent = trozo; frag.append(caja); ultima = dentro;
      });
      else if (nodo.classList && nodo.classList.contains('punto') && ultima) ultima.append(nodo);
      else { frag.append(nodo); ultima = null; }
    });
    t.replaceChildren(frag); t.classList.add('sube');
  });
}
function bloques() {
  $$('.ver, .sube').forEach((e) => alVer(e, () => e.classList.add('visto'), .12));
}

/* ---------- tira de categorías: corre sola y se puede detener ---------- */
function tira() {
  const caja = $('.tira'), pista = $('.tira__pista'), boton = $('.tira__pausa');
  if (quieto) { boton.hidden = true; caja.classList.add('detenida'); return; }
  [...pista.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });
  boton.addEventListener('click', () => { const si = caja.classList.toggle('detenida'); boton.textContent = si ? 'Reanudar' : 'Pausar'; });
}

/* ---------- video: el showreel y el visor con sonido ---------- */
function videos() {
  const principal = $('.reel__v video'), raiz = document.documentElement;
  let ver = false;
  const mover = () => { if (ver && !quieto && !raiz.classList.contains('videos-quietos')) principal.play().catch(() => {}); else principal.pause(); };
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; mover(); }, { threshold: .3 }).observe(principal);
  document.addEventListener('videos', mover);
  const visor = $('#visor'), v = visor.querySelector('video');
  const abrir = (ruta) => {
    const origen = $(`[data-reel="${ruta}"] source[type="video/webm"]`) || ruta === 'assets/ref/showreel';
    v.innerHTML = (origen ? ['webm', 'mp4'] : ['mp4']).map((f) => `<source src="${ruta}.${f}" type="video/${f}">`).join('');
    v.load(); visor.showModal(); v.play().catch(() => {});
  };
  $$('[data-reproducir], [data-reel]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.reproducir || b.dataset.reel)));
  visor.querySelector('button').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => e.target === visor && visor.close());
  visor.addEventListener('close', () => { v.pause(); v.innerHTML = ''; v.load(); });
}

/* la señal: un hilo del video al punto final, un impulso y dos contornos. Después queda plano */
function senal(fija) {
  const svg = fija.appendChild(hacer('svg', { class: 'reel__senal', 'aria-hidden': 'true', focusable: 'false' }));
  const hilo = hacer('path', {}, svg), aros = [0, 1].map(() => hacer('rect', {}, svg)), punto = hacer('circle', { r: 5 }, svg);
  let animas = [];
  const borrar = () => { animas.forEach((a) => a.cancel()); animas = []; hilo.style.opacity = 0; punto.style.opacity = 0; };
  borrar();
  return {
    borrar,
    enviar(de, a, radio) {
      borrar();
      const fin = a[1] - radio * 1.5, medio = (de[1] + fin) / 2;
      hilo.setAttribute('d', `M${redondo(de[0])} ${redondo(de[1])}C${redondo(de[0])} ${redondo(medio)} ${redondo(a[0])} ${redondo(medio)} ${redondo(a[0])} ${redondo(fin)}`);
      const largo = hilo.getTotalLength();
      hilo.style.strokeDasharray = `${largo} ${largo}`;
      animas.push(hilo.animate([{ strokeDashoffset: largo, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .3 }, { strokeDashoffset: 0, opacity: 1, offset: .72 }, { strokeDashoffset: -largo, opacity: 0 }], { duration: 2300, easing: 'ease-in-out', fill: 'forwards' }));
      const camino = Array.from({ length: 13 }, (_, i) => { const q = hilo.getPointAtLength(largo * (i / 12)); return { transform: `translate(${redondo(q.x)}px, ${redondo(q.y)}px)`, opacity: 1 }; });
      camino[12].opacity = 0;
      animas.push(punto.animate(camino, { duration: 760, delay: 420, easing: 'ease-in-out', fill: 'forwards' }));
      aros.forEach((c, i) => {
        const m = radio * (2.2 + i * 1.5);
        Object.entries({ x: a[0] - m, y: a[1] - m, width: m * 2, height: m * 2, rx: m * .64 }).forEach(([k, v]) => c.setAttribute(k, redondo(v)));
        animas.push(c.animate([{ opacity: 0, scale: .45 }, { opacity: .9 - i * .4, scale: .85, offset: .25 }, { opacity: 0, scale: 1.35 }], { duration: 900, delay: 1120 + i * 130, easing: 'ease-out' }));
      });
    },
  };
}

/* showreel: un solo movimiento, de pantalla grande a palabra dentro de la frase */
function showreel() {
  const sec = $('#showreel'), fija = $('.reel__fija'), caja = $('.reel__v'), hueco = $('.reel__hueco'), palabras = $$('.reel__w'), extras = $$('.reel__dato, .reel__play');
  if (quieto) return sec.classList.add('quieto');
  const aviso = senal(fija), fin = $('.reel__w .punto');
  let p = -1, enviada = false;
  animar(sec, (t, dt) => {
    const meta = avance(sec); p = p < 0 ? meta : p + (meta - p) * Math.min(1, dt * 8);
    const W = fija.clientWidth, H = fija.clientHeight, lado = W < 700 ? 12 : W * .034, arriba = W < 700 ? 78 : 92;
    let x = 0, y = 0; for (let e = hueco; e && e !== fija; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const k = eio(lim((p - .13) / .6)), alto = hueco.offsetHeight;
    caja.style.left = `${mezcla(lado, x, k)}px`; caja.style.top = `${mezcla(arriba, y, k)}px`;
    caja.style.width = `${mezcla(W - lado * 2, hueco.offsetWidth, k)}px`; caja.style.height = `${mezcla(H - arriba - Math.max(lado, 16), alto, k)}px`;
    caja.style.borderRadius = `${mezcla(W < 700 ? 22 : 32, alto * .2, k)}px`;
    palabras.forEach((w, i) => { const v = entre(p, .46 + i * .09, .74 + i * .07); w.style.opacity = v; w.style.translate = `0 ${((1 - v) * .42).toFixed(3)}em`; });
    const a = 1 - entre(p, .14, .34); extras.forEach((e) => { e.style.opacity = a; });
    if (!enviada && p > .87 && fin) {
      enviada = true;
      const f = fija.getBoundingClientRect(), r = fin.getBoundingClientRect(), t = parseFloat(getComputedStyle(fin).fontSize);
      /* el punto se dibuja en el ::before: a .135em de la izquierda y .336em del pie de la caja */
      aviso.enviar([x + hueco.offsetWidth * .68, y + alto], [r.left - f.left + t * .135, r.bottom - f.top - t * .336], t * .1);
    } else if (enviada && p < .62) { enviada = false; aviso.borrar(); }
  });
}

/* ---------- pie: el nombre en grande ---------- */
function firma() {
  const caja = $('.pie__marca');
  caja.innerHTML = logo('', true);
  caja.querySelector('svg').insertAdjacentHTML('afterbegin', '<linearGradient id="pie-tinte" gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="202"><stop offset="0" stop-color="#F5F5F3"/><stop offset="1" stop-color="#F5F5F3" stop-opacity=".2"/></linearGradient>');
  alVer(caja, () => caja.classList.add('visto'), .4);
}
function correo() {
  const f = $('#correo'), i = f.querySelector('input'), aviso = f.querySelector('p');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = i.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { aviso.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    /* la propuesta es solo el home: el formulario sigue en la página de contacto publicada */
    location.href = `https://amurek.com/contacto.html?correo=${encodeURIComponent(v)}#form`;
  });
  i.addEventListener('input', () => i.removeAttribute('aria-invalid'));
}

/* ---------- arranque ---------- */
const seguro = (fn) => { try { fn(); } catch (e) { console.error(e); } };
(async () => {
  [titulares, videos, tira, correo, firma].forEach(seguro);
  let medirBarra;
  seguro(() => (medirBarra = barra()));
  seguro(portada);
  await fuentesListas();
  if (medirBarra) medirBarra();
  [showreel, bloques, lineas, reels, obras, servicios, voces, proceso, cierre].forEach(seguro);
  const llegan = () => { $('#inicio').classList.add('llega'); $('.nav').classList.add('llega'); };
  requestAnimationFrame(() => requestAnimationFrame(llegan));
  setTimeout(llegan, 600);
})();
