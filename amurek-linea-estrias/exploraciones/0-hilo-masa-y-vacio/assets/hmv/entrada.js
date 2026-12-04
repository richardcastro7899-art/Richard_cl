/* Pantalla inmersiva: un hilo cruza la profundidad y une cinco estaciones.
   Cada una es solo hilo a lo lejos, gana peso al acercarse y abre su contraforma con un proyecto;
   se atraviesa el vacío para llegar a la siguiente. Lienzo 2D con perspectiva: nítido y sin librerías. */
import { Camino, peso, geometria, C, suave, limitar, mezcla } from './trazo.js';
import { figura, figuraIsotipo, pesoCreciendo } from './formas.js';

const F = 700, DZ = 1400;

function estaciones() {
  const idea = new Camino(-940, 190, -4);
  idea.por([[-560, 150], [-330, -10], [-330, -190], [-460, -140], [-380, 60], [-80, 130], [150, -10], [310, -170], [430, -100], [330, 20], [220, -70], [380, -200], [660, -110]], -6);
  return [
    { f: { c: idea, w: peso([[0, 3.4], [idea.largo * 0.6, 4], [idea.largo, 7]]), W: 7, hilo: 3.4, punto: null, hueco: null }, x: 0, y: 0 },
    { f: figura('a', { x: -215, y: -215, w: 430, h: 430 }, 112, { cola: 240 }), x: 330, y: -60, media: 'assets/ref/w-golden.webp', fx: 0.56 },
    { f: figura('m', { x: -185, y: -250, w: 370, h: 520 }, 100, { cola: 220 }), x: -300, y: 110, media: 'assets/ref/trailer-a.webp', video: 'assets/ref/trailer-a' },
    { f: figura('u', { x: -185, y: -270, w: 370, h: 500 }, 100, { cola: 220 }), x: 280, y: -80, media: 'assets/ref/w-saddas.webp' },
    { f: figuraIsotipo(116), x: 0, y: 0 }
  ];
}

/* El hilo que une una estación con la siguiente, en tres dimensiones */
function puentes(E) {
  return E.slice(0, -1).map((a, k) => {
    const b = E[k + 1], ma = a.f.c.muestras(4), fin = ma[ma.length - 1], ini = b.f.c.muestras(4)[0], d = a.f.punto ? a.f.W * 1.15 : 0;
    const P0 = [a.x + fin.x + fin.tx * d, a.y + fin.y + fin.ty * d, k * DZ], P3 = [b.x + ini.x, b.y + ini.y, (k + 1) * DZ];
    const P1 = [P0[0] + fin.tx * 340, P0[1] + fin.ty * 340, P0[2] + DZ * 0.3], P2 = [P3[0] - ini.tx * 420, P3[1] - ini.ty * 420, P3[2] - DZ * 0.3];
    const pts = [];
    for (let i = 0; i <= 110; i++) { const t = i / 110, u = 1 - t; pts.push([0, 1, 2].map((j) => u * u * u * P0[j] + 3 * u * u * t * P1[j] + 3 * u * t * t * P2[j] + t * t * t * P3[j])); }
    return { pts, w0: a.f.punto ? a.f.hilo : 7, w1: b.f.hilo };
  });
}
/* Hebras sueltas entre estaciones: solo dan profundidad */
function hebras() {
  const out = [];
  for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) {
    const z = k * DZ + DZ * (0.25 + i * 0.25), lado = (i + k) % 2 ? 1 : -1, x = lado * (520 + i * 130), y = -330 + ((k * 3 + i) % 4) * 220;
    const c = new Camino(x, y, lado > 0 ? 150 : 30);
    c.por([[x - lado * 150, y + 90], [x - lado * 90, y + 210], [x - lado * 320, y + 150]]);
    out.push({ m: c.muestras(10), z });
  }
  return out;
}

export function entrada(caja, { reducido = false } = {}) {
  return new Promise((listo) => {
    const cv = caja.querySelector('canvas'), ctx = cv.getContext('2d'), capa = document.createElement('canvas');
    if (!ctx) { caja.remove(); listo(); return; }
    const E = estaciones(), P = puentes(E), H = hebras(), N = E.length - 1;
    const textos = [...caja.querySelectorAll('.ent__txt')], pasos = [...caja.querySelectorAll('[data-ir]')];
    E.forEach((e) => {
      if (e.media) { e.img = new Image(); e.img.src = e.media; e.img.onload = () => (sucio = true); }
      if (e.video && !reducido) {
        const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'metadata' });
        for (const [ext, tipo] of [['webm', 'video/webm'], ['mp4', 'video/mp4']]) { const s = document.createElement('source'); s.src = `${e.video}.${ext}`; s.type = tipo; v.appendChild(s); }
        e.vid = v;
      }
    });
    let vw = 0, vh = 0, dpr = 1, base = 1, movil = false, sucio = true, raf = 0;
    const medir = () => {
      vw = Math.max(320, caja.clientWidth || innerWidth); vh = Math.max(320, caja.clientHeight || innerHeight); dpr = Math.min(devicePixelRatio || 1, 2); movil = vw < 760;
      cv.width = capa.width = Math.round(vw * dpr); cv.height = capa.height = Math.round(vh * dpr);
      base = movil ? Math.min(vw / 720, vh / 1180) : Math.min(vw / 1250, vh / 880); sucio = true;
    };
    medir();
    const reposo = (k) => {
      const ox = movil ? 0 : k === 4 ? 0 : k === 0 ? vw * 0.06 : vw * 0.2, oy = movil ? -vh * (k === 4 ? 0.14 : 0.12) : k === 4 ? -vh * 0.17 : k === 0 ? -vh * 0.1 : 0;
      return [E[k].x - ox / base, E[k].y - oy / base];
    };
    let u = reducido ? N : 0, meta = u, t = 0, antes = 0, tocado = false, llegada = 0, salida = null;
    let px = 0, py = 0, mx = 0, my = 0, onda = -10;
    const camara = () => {
      const k = Math.min(N - 1, Math.floor(u)), f = limitar(u - k);
      const a = f < 0.5 ? reposo(k) : [E[k].x, E[k].y], b = f < 0.5 ? [E[k].x, E[k].y] : reposo(k + 1), q = suave(f < 0.5 ? f * 2 : (f - 0.5) * 2);
      const c = { x: mezcla(a[0], b[0], q) + px * 34, y: mezcla(a[1], b[1], q) + py * 26, z: u * DZ - F, cx: vw / 2, cy: vh / 2 };
      if (salida && salida.b > 0) { const s = suave(salida.b), r = reposo(N); c.x = mezcla(r[0], E[N].x, suave(salida.b * 1.6)); c.y = mezcla(r[1], E[N].y, suave(salida.b * 1.6)); c.z = N * DZ - mezcla(F, 36, s * s); }
      return c;
    };
    const proy = (x, y, z, c) => { const d = z - c.z; if (d < 30) return null; const s = (F / d) * base; return [c.cx + (x - c.x) * s, c.cy + (y - c.y) * s, s, d]; };

    function cinta(pts, anchos, color, alfa) {
      if (pts.length < 2) return;
      const izq = [], der = [];
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = Math.max(0.35, anchos[i] / 2);
        izq.push([p[0] + nx * h, p[1] + ny * h]); der.push([p[0] - nx * h, p[1] - ny * h]);
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = alfa; ctx.fillStyle = color; ctx.beginPath();
      izq.concat(der.reverse()).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath(); ctx.fill();
    }
    function puente(k, c) {
      const q = P[k], vib = Math.max(0, t - onda), A = vib < 2 ? 22 * Math.exp(-vib * 2.4) : 0;
      let tramo = [], anchos = [];
      const soltar = () => { cinta(tramo, anchos, C.menta, 1); tramo = []; anchos = []; };
      q.pts.forEach((p, i) => {
        const r = proy(p[0], p[1], p[2], c);
        /* Pegado a la cámara el hilo taparía los textos: ahí no se dibuja */
        if (!r || r[3] > DZ * 2.4 || r[3] < 430) return soltar();
        const s = i / (q.pts.length - 1), vibra = A * Math.sin(s * 38 - vib * 17) * Math.sin(Math.PI * s);
        tramo.push([r[0], r[1] + vibra]); anchos.push(Math.min(mezcla(q.w0, q.w1, s) * r[2], 7 * base * limitar((r[3] - 430) / 260, 0.25, 1)));
      });
      soltar();
    }
    function medio(e, g, alfa) {
      const el = e.vid && e.vid.readyState >= 2 ? e.vid : e.img;
      if (!el || (el === e.img && !el.complete)) return;
      const iw = el.videoWidth || el.naturalWidth, ih = el.videoHeight || el.naturalHeight;
      if (!iw) return;
      const b = e.f.caja, k = Math.max(b.w / iw, b.h / ih), w = iw * k, h = ih * k, q = suave((g - 0.42) / 0.55);
      ctx.save(); ctx.clip(new Path2D(e.f.hueco));
      ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + b.h / 2, Math.max(0.1, (q * Math.hypot(b.w, b.h)) / 2), 0, 7); ctx.clip();
      ctx.globalAlpha = alfa; ctx.drawImage(el, b.x - (w - b.w) * (e.fx ?? 0.5), b.y - (h - b.h) * 0.4, w, h);
      ctx.restore();
    }
    function dibujo(e, k, g) {
      if (g >= 1 && e.lleno) return e.lleno;
      const geo = k === 0 ? geometria(e.f.c, e.f.w, { paso: 4, hasta: e.f.c.largo * g }) : geometria(e.f.c, pesoCreciendo(e.f, g), { paso: 4 });
      const r = { p: new Path2D(geo.d), cortes: geo.cortes.map((x) => [new Path2D(x.hueco), new Path2D(x.encima)]) };
      if (g >= 1) e.lleno = r;
      return r;
    }
    function estacion(k, c) {
      const e = E[k], d = k * DZ - c.z;
      if (d < 30 || d > DZ * 2.45) return;
      const s = (F / d) * base, sx = c.cx + (e.x - c.x) * s, sy = c.cy + (e.y - c.y) * s;
      let alfa = k === N ? 1 : limitar((d - 40) / 200);
      if (d > DZ * 1.6) alfa *= limitar(1 - (d - DZ * 1.6) / (DZ * 0.85));
      if (alfa <= 0) return;
      const g = k === 0 ? (reducido ? 1 : suave(t / 1.9)) : reducido ? 1 : limitar((u - (k - 1)) * 1.15);
      const poner = (x) => x.setTransform(s * dpr, 0, 0, s * dpr, sx * dpr, sy * dpr);
      poner(ctx); ctx.globalAlpha = alfa;
      if (e.f.hueco && g > 0.42) medio(e, g, alfa);
      const t_ = dibujo(e, k, g);
      if (!t_.cortes.length) { ctx.globalAlpha = alfa; ctx.fillStyle = C.menta; ctx.fill(t_.p); }
      else {
        const x = capa.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, capa.width, capa.height);
        poner(x); x.fillStyle = C.menta; x.fill(t_.p);
        x.globalCompositeOperation = 'destination-out'; t_.cortes.forEach((q) => x.fill(q[0]));
        x.globalCompositeOperation = 'source-over'; t_.cortes.forEach((q) => x.fill(q[1]));
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alfa; ctx.drawImage(capa, 0, 0); poner(ctx);
      }
      if (e.f.punto && g > 0.84) {
        const p = 1 - Math.pow(1 - limitar((g - 0.84) / 0.16), 3);
        ctx.globalAlpha = alfa; ctx.fillStyle = k === N ? C.menta : C.papel; ctx.beginPath(); ctx.arc(e.f.punto.x, e.f.punto.y, e.f.punto.r * p, 0, 7); ctx.fill();
      }
    }
    function pintar() {
      const c = camara();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.tinta; ctx.fillRect(0, 0, cv.width, cv.height);
      for (const h of H) {
        const pts = [], an = [];
        for (const p of h.m) { const r = proy(p.x, p.y, h.z, c); if (r) { pts.push(r); an.push(2.6 * r[2]); } }
        const d = h.z - c.z; if (d < DZ * 2) cinta(pts, an, C.profunda, limitar((d - 60) / 300) * limitar(2 - d / DZ));
      }
      for (let k = N; k >= 0; k--) { if (k < N) puente(k, c); estacion(k, c); }
      ctx.globalAlpha = 1;
    }
    const rotular = () => {
      textos.forEach((x) => { const on = !salida && Math.abs(u - +x.dataset.k) < 0.3; x.classList.toggle('is-on', on); x.inert = !on; });
      pasos.forEach((b) => b.setAttribute('aria-current', String(Math.round(u) === +b.dataset.ir)));
    };
    const videos = () => E.forEach((e, k) => { if (!e.vid) return; const cerca = Math.abs(u - k) < 1.1; if (cerca && e.vid.paused) e.vid.play().catch(() => {}); if (!cerca && !e.vid.paused) e.vid.pause(); });

    const paso = (n) => {
      const dt = antes ? Math.min(0.05, (n - antes) / 1000) : 0.016; antes = n; t += dt;
      if (salida) {
        if (u < N - 0.001) u = mezcla(salida.u0, N, suave((salida.a += dt) / salida.dur)); else { u = N; salida.b = Math.min(1, salida.b + dt / 0.72); }
        if (salida.b >= 1) { pintar(); return cerrar(); }
      } else {
        u += (meta - u) * (1 - Math.exp(-dt * 3.4));
        if (Math.abs(meta - u) < 0.0015) u = meta;
        if (!tocado && Number.isInteger(meta) && meta < N && Math.abs(u - meta) < 0.02) { llegada += dt; if (llegada > (meta === 0 ? 3.6 : 3)) { meta += 1; llegada = 0; } }
      }
      px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4));
      rotular(); videos(); pintar();
      raf = requestAnimationFrame(paso);
    };

    /* ---- Control de la persona ---- */
    const ir = (v) => { tocado = true; meta = limitar(v, 0, N); };
    let iman = 0, arrastre = null;
    const rueda = (ev) => { ev.preventDefault(); if (salida) return; tocado = true; meta = limitar(meta + ev.deltaY / 620, 0, N); clearTimeout(iman); const s = Math.sign(ev.deltaY); iman = setTimeout(() => (meta = limitar(Math.round(meta + s * 0.24), 0, N)), 190); };
    const abajo = (ev) => { if (ev.target.closest('button')) return; arrastre = { y: ev.clientY, x: ev.clientX, m: meta, mov: 0 }; };
    const mover = (ev) => {
      if (ev.pointerType === 'mouse') { mx = (ev.clientX / vw) * 2 - 1; my = (ev.clientY / vh) * 2 - 1; }
      if (!arrastre) return;
      const dy = arrastre.y - ev.clientY; arrastre.mov = Math.max(arrastre.mov, Math.abs(dy) + Math.abs(arrastre.x - ev.clientX));
      if (arrastre.mov > 8) { tocado = true; meta = limitar(arrastre.m + dy / (vh * 0.5), 0, N); }
    };
    const arriba = () => { if (!arrastre) return; if (arrastre.mov > 8) meta = limitar(Math.round(meta + Math.sign(meta - arrastre.m) * 0.26), 0, N); else onda = t; arrastre = null; };
    const tecla = (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); return entrar(); }
      if (ev.key === 'Tab') {
        const f = [...caja.querySelectorAll('button')].filter((b) => !b.closest('[inert]')), i = f.indexOf(document.activeElement);
        ev.preventDefault(); return f[(i + (ev.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
      }
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(ev.key)) { ev.preventDefault(); ir(Math.round(meta) + 1); }
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(ev.key)) { ev.preventDefault(); ir(Math.round(meta) - 1); }
    };
    let cerrado = false;
    function cerrar() {
      if (cerrado) return; cerrado = true;
      cancelAnimationFrame(raf);
      removeEventListener('keydown', tecla); removeEventListener('resize', alMedir); caja.removeEventListener('wheel', rueda);
      E.forEach((e) => e.vid?.pause());
      caja.classList.add('sale');
      listo();
      setTimeout(() => caja.remove(), 650);
    }
    function entrar() {
      if (salida || cerrado) return;
      if (reducido) return cerrar();
      salida = { u0: u, a: 0, b: 0, dur: 0.18 + (N - u) * 0.17 };
      /* Si el equipo no puede animar, se entra igual */
      setTimeout(cerrar, 2600);
    }
    const alMedir = () => { medir(); if (reducido) pintar(); };
    caja.querySelectorAll('[data-entrar]').forEach((b) => b.addEventListener('click', entrar));
    pasos.forEach((b) => b.addEventListener('click', () => ir(+b.dataset.ir)));
    addEventListener('keydown', tecla); addEventListener('resize', alMedir);
    caja.hidden = false;
    medir();
    caja.querySelector('.ent__saltar').focus({ preventScroll: true });
    if (reducido) {
      /* Alternativa estática: la composición de llegada, sin recorrido */
      caja.classList.add('quieta'); rotular(); pintar(); E.forEach((e) => e.img && (e.img.onload = pintar));
      return;
    }
    caja.addEventListener('wheel', rueda, { passive: false });
    caja.addEventListener('pointerdown', abajo); caja.addEventListener('pointermove', mover); caja.addEventListener('pointerup', arriba); caja.addEventListener('pointercancel', arriba);
    rotular(); pintar();
    raf = requestAnimationFrame(paso);
  });
}
