/* =========================================================
   AMUREK · la portada
   La luz de la web publicada, que sale del negro, y la red de vidrio: tu idea al
   centro y, alrededor, lo que se conecta para darle forma. La palabra del titular
   y el nodo que se enciende son la misma cosa.
   ========================================================= */
import { crearRed, arco } from './red.js';
import { $, $$, lim, mezcla, sale, eio, quieto, animar, puntero } from './base.js';

/* sitio dentro de la zona de la red (de 0 a 1), profundidad y tamaño */
const IDEA = { f: [.5, .49], z: 0, s: .142 };
const SERVICIOS = [
  { f: [.16, .2], z: -.5, s: .075, comba: .15 },
  { f: [.74, .11], z: -1.1, s: .068, comba: -.13 },
  { f: [.87, .54], z: .35, s: .072, comba: .12 },
  { f: [.66, .83], z: -.3, s: .066, comba: -.15 },
  { f: [.15, .73], z: .25, s: .07, comba: .13 }
];
const LEJANOS = [{ f: [.45, .02], z: -3.6, s: .04 }, { f: [1.04, .24], z: -2.8, s: .034 }, { f: [.36, .97], z: -4, s: .046 }];
/* entre sí: quién más se habla, además de con la idea */
const PUENTES = [[['s', 0], ['s', 1]], [['s', 2], ['s', 3]], [['s', 4], ['s', 3]], [['l', 0], ['s', 1]], [['l', 1], ['s', 2]], [['l', 2], ['s', 4]]];
const PALABRAS = ['forma', 'movimiento', 'comunidad', 'clientes', 'pantalla'];
const ESPERA = 2.9;

export function portada() {
  const sec = $('#inicio'), cv = $('.hero__cv'), zona = $('.hero__red'), pausa = $('.hero__pausa'), titular = $('.hero__t'), palabra = $('.gira__p'), cabecera = $('.hero__cabecera');
  const items = $$('li', zona), idea = items.find((li) => li.classList.contains('hero__idea')), nombres = items.filter((li) => li !== idea);

  let activo = 0, quedan = ESPERA + 1.6, dichas = 0, parado = false, encima = false, sucio = true;
  const brillo = SERVICIOS.map((_, i) => (i ? 0 : 1)), ondas = SERVICIOS.map(() => -1);
  let pulsos = [], ondaIdea = -1, golpe = 0;

  /* ---------- la palabra del titular ---------- */
  let cambio = 0;
  const decir = (i) => {
    if (palabra.textContent === PALABRAS[i]) return;
    if (quieto) { palabra.textContent = PALABRAS[i]; return; }
    clearTimeout(cambio); palabra.classList.remove('entra'); palabra.classList.add('sale');
    cambio = setTimeout(() => { palabra.textContent = PALABRAS[i]; palabra.classList.remove('sale'); void palabra.offsetWidth; palabra.classList.add('entra'); }, 300);
  };
  palabra.addEventListener('animationend', (e) => { if (e.animationName === 'palabra-entra') palabra.classList.remove('entra'); });

  function encender(i, conPalabra = true) {
    activo = i; sucio = true;
    nombres.forEach((li, k) => li.classList.toggle('is-on', k === i));
    if (!quieto) { ondas[i] = 0; pulsos.push({ i, t: 0 }); }
    if (conPalabra) decir(i);
  }

  nombres.forEach((li, i) => {
    const a = li.querySelector('a');
    const elegir = () => { encima = true; quedan = ESPERA; if (activo !== i) encender(i); };
    a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && elegir());
    a.addEventListener('focus', elegir);
    a.addEventListener('pointerleave', () => (encima = false));
    a.addEventListener('blur', () => (encima = false));
    a.addEventListener('click', () => document.dispatchEvent(new CustomEvent('ir-servicio', { detail: +a.dataset.servicio })));
  });
  nombres[0].classList.add('is-on');

  if (quieto) pausa.hidden = true;
  else pausa.addEventListener('click', () => {
    parado = !parado; sucio = true;
    pausa.setAttribute('aria-pressed', parado);
    pausa.setAttribute('aria-label', `${parado ? 'Reanudar' : 'Pausar'} el movimiento de la portada`);
  });

  const R = crearRed(cv, { tope: 1.6 });
  if (!R) return plano(sec, zona, items, pausa);

  let t0 = 0, mx = .5, my = .5, reloj = 14, ver = true;
  new IntersectionObserver(([e]) => { ver = e.isIntersecting; sucio = true; }).observe(sec);
  new ResizeObserver(() => (sucio = true)).observe(sec);

  function pintar(t, dt) {
    if (!t0 && sec.classList.contains('llega')) t0 = performance.now();
    /* segundos desde que la portada llegó */
    const s = quieto ? 99 : t0 ? (performance.now() - t0) / 1000 : 0;
    const vivo = !quieto && !parado;
    if (vivo) {
      reloj += dt;
      if (s > 2 && !encima && !titular.matches(':hover') && ver && (quedan -= dt) <= 0) {
        quedan = ESPERA; dichas++;
        const sigue = (activo + 1) % SERVICIOS.length;
        /* tras tres vueltas la palabra descansa; la red sigue conversando */
        const habla = dichas <= PALABRAS.length * 3;
        encender(sigue, habla); if (!habla) decir(0);
      }
      pulsos = pulsos.filter((p) => { p.t += dt / 1.15; if (p.t < 1) return true; ondaIdea = 0; golpe = 1; return false; });
      ondas.forEach((o, i) => { if (o >= 0) ondas[i] = o + dt / 1.7 > 1 ? -1 : o + dt / 1.7; });
      if (ondaIdea >= 0) ondaIdea = ondaIdea + dt / 2 > 1 ? -1 : ondaIdea + dt / 2;
      golpe *= Math.exp(-dt * 2.4);
    }
    brillo.forEach((b, i) => (brillo[i] = quieto ? +(i === activo) : b + (+(i === activo) - b) * Math.min(1, dt * 5)));

    const m = R.medir();
    if (!quieto) R.ritmo(dt);
    const caja = zona.getBoundingClientRect(), zx = caja.left - m.x, zy = caja.top - m.y, zw = caja.width, zh = caja.height;
    const base = Math.min(zw, zh * 1.12);
    const ix = zx + zw * IDEA.f[0], iy = zy + zh * IDEA.f[1];
    const dentro = vivo && puntero.activo;
    const k = Math.min(1, dt * 2.2);
    mx += ((dentro ? lim(puntero.x / innerWidth) : .5) - mx) * k;
    my += ((dentro ? lim(puntero.y / innerHeight) : .5) - my) * k;
    const camara = { z: 10, sx: ix / m.cw * 2 - 1, sy: 1 - iy / m.ch * 2, gx: (my - .5) * .09, gy: (.5 - mx) * .15 };
    R.camara(camara);

    const sitio = (n, i) => R.mundo(zx + n.f[0] * zw, zy + n.f[1] * zh + (quieto ? 0 : Math.sin(reloj * .62 + i * 1.9) * 5), n.z);
    const pieza = (n, p, crece) => { const h = n.s * base * R.unidad(n.z) * crece; return { p, h: [h, h * 1.17, h * .34], r: h * .64 }; };
    const entra = (desde, dura) => sale(lim((s - desde) / dura));

    const eI = entra(.25, 1);
    const centro = {
      ...pieza(IDEA, sitio(IDEA, 0), mezcla(.55, 1, eI) * (1 + golpe * .035)), alfa: eI, menta: eio(lim((s - 1.2) / .7)), brillo: golpe * .8, velo: .09,
      giro: [Math.sin(reloj * .27) * .1 + (my - .5) * .16, Math.sin(reloj * .33) * .34 + (mx - .5) * .3, -.07]
    };
    centro.aros = { a: .21 * entra(1, 1.4), paso: centro.h[0] * .4, alcance: centro.h[0] * 3.1, onda: ondaIdea };

    const lados = SERVICIOS.map((n, i) => {
      const e = entra(.35 + i * .09, .9);
      const q = { ...pieza(n, sitio(n, i + 1), mezcla(.4, 1, e) * (1 + brillo[i] * .09)), alfa: e, brillo: brillo[i], giro: [Math.sin(reloj * .41 + i) * .2, Math.sin(reloj * .3 + i * 1.7) * .46, Math.sin(i * 3.1) * .12] };
      q.aros = { a: (.045 + .15 * brillo[i]) * entra(1.2, 1.2), paso: q.h[0] * .5, alcance: q.h[0] * 2.7, onda: ondas[i] };
      return q;
    });
    const fondo = LEJANOS.map((n, i) => ({ ...pieza(n, sitio(n, i + 7), 1), alfa: .6 * entra(.8 + i * .15, 1.2), borroso: 1.6, giro: [Math.sin(reloj * .22 + i * 2) * .4, Math.sin(reloj * .18 + i) * .7, .2 * i - .2] }));

    const enlaces = lados.map((q, i) => ({ p: arco(q.p, centro.p, SERVICIOS[i].comba), alfa: .2 + .32 * brillo[i], crece: eio(lim((s - .75 - i * .1) / 1)), pulsos: pulsos.filter((p) => p.i === i).map((p) => eio(p.t)) }));
    const de = ([tipo, i]) => (tipo === 's' ? lados[i] : fondo[i]).p;
    PUENTES.forEach(([a, b], i) => enlaces.push({ p: arco(de(a), de(b), i % 2 ? .16 : -.16), alfa: i < 3 ? .12 : .08, crece: eio(lim((s - 1.4 - i * .08) / 1.1)) }));

    /* el punto de unión de cada nodo: blanco en reposo, menta cuando habla */
    const puntos = lados.flatMap((q, i) => [{ p: q.p, r: 2.4, alfa: .75 * q.alfa * (1 - brillo[i]), halo: .2, blanco: 1 }, { p: q.p, r: 3.6, alfa: q.alfa * brillo[i], halo: .7 }]);

    const alto = cabecera.getBoundingClientRect().bottom - m.y;
    R.pintar({
      camara, nodos: [centro, ...lados, ...fondo], enlaces, puntos,
      humo: { t: reloj, mx, my, angosto: m.cw < 900 },
      fundido: [(alto - 70) / m.ch, (alto - 70) / m.ch + .4], foco: [ix / m.cw, 1 - iy / m.ch], verde: .22 + golpe * .1, luz: m.cw < 900 ? .8 : .96
    });

    /* los nombres siguen a sus nodos */
    const poner = (li, q, ve) => {
      const [x, y] = R.pantalla([q.p[0], q.p[1] - q.h[1], q.p[2]]), porPx = q.h[0] / R.unidad(q.p[2]);
      li.style.transform = `translate(${(x - zx).toFixed(1)}px, ${(y - zy + 7).toFixed(1)}px) translateX(-50%)`;
      li.style.setProperty('--nw', `${Math.round(porPx * 2)}px`); li.style.setProperty('--nh', `${Math.round(porPx * 2.34)}px`);
      li.style.opacity = ve.toFixed(2);
    };
    poner(idea, centro, entra(1.6, .8));
    nombres.forEach((li, i) => poner(li, lados[i], entra(1 + i * .09, .8)));
  }

  if (quieto) animar(sec, () => { if (sucio) { sucio = false; pintar(0, .016); } });
  else animar(sec, (t, dt) => {
    if (parado && !sucio) return;
    sucio = false; pintar(t, dt);
  });
}

/* sin WebGL la red se dibuja plana, con las mismas posiciones */
function plano(sec, zona, items, pausa) {
  sec.classList.add('sin-gl'); pausa.hidden = true;
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'hero__plana'); svg.setAttribute('aria-hidden', 'true'); zona.prepend(svg);
  const sitios = [IDEA, ...SERVICIOS];
  const trazar = () => {
    const w = zona.clientWidth, h = zona.clientHeight, base = Math.min(w, h * 1.12);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const centro = [w * IDEA.f[0], h * IDEA.f[1]];
    let d = '';
    sitios.forEach((n, i) => {
      const x = w * n.f[0], y = h * n.f[1], hw = n.s * base, hh = hw * 1.17;
      if (i) d += `<path d="M${x} ${y}L${centro[0]} ${centro[1]}"/>`;
      d += `<rect x="${x - hw}" y="${y - hh}" width="${hw * 2}" height="${hh * 2}" rx="${hw * .64}"/>`;
      if (!i) d += `<circle cx="${x}" cy="${y}" r="${hw * .16}"/>`;
      const li = items[i];
      li.style.transform = `translate(${x}px, ${y + hh + 7}px) translateX(-50%)`; li.style.opacity = 1;
      li.style.setProperty('--nw', `${hw * 2}px`); li.style.setProperty('--nh', `${hh * 2}px`);
    });
    svg.innerHTML = d;
  };
  new ResizeObserver(trazar).observe(zona); trazar();
}
