/* AMUREK · pantalla de carga
   El punto aparece detrás del vidrio, las estrías se alinean y el punto viaja
   a su sitio en el logo. Al llegar, las letras suben una a una desde la línea base. */
import { vidrio, hex } from './motor.js';
import { $, $$, lim, mezcla, entre, eio, sale, quieto } from './base.js';

const DURA = 3300;
const tono = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(mezcla(v, y[i], k) * 255).toString(16).padStart(2, '0')).join(''); };
const sube = (k) => 1 - Math.pow(1 - lim(k), 4);

export function carga(espera) {
  const el = $('#carga'), raiz = document.documentElement;
  if (!el || raiz.classList.contains('sin-carga')) { el && el.remove(); raiz.classList.remove('cargando'); return Promise.resolve(); }
  const logo = el.querySelector('.carga__logo'), V = vidrio(el.querySelector('canvas'));
  const letras = $$('.marca__s', logo);
  const poner = (k) => letras.forEach((g, i) => { const a = .55 + i * .048, v = sube((k - a) / .25); g.setAttribute('transform', `translate(0 ${((1 - v) * 176).toFixed(2)})`); });

  return new Promise((ok) => {
    let hecho = false, listo = false;
    Promise.race([Promise.resolve(espera).catch(() => {}), new Promise((r) => setTimeout(r, 4200))]).then(() => (listo = true));
    const fin = () => {
      if (hecho) return; hecho = true;
      poner(1.2);
      el.classList.add('fuera'); raiz.classList.remove('cargando');
      try { sessionStorage.setItem('amurek-carga', '1'); } catch (e) {}
      setTimeout(() => { V && V.soltar(); el.remove(); }, 900);
      ok();
    };
    if (!V || quieto) { poner(1.2); logo.style.opacity = 1; logo.classList.add('con-punto'); setTimeout(fin, 900); return; }

    poner(0); logo.style.opacity = 1;
    const t0 = performance.now();
    function paso() {
      if (hecho) return;
      const k = lim((performance.now() - t0) / DURA);
      const m = V.medir(), L = logo.getBoundingClientRect();
      const destino = { x: L.left + (744.30 - 74.49) / 682.87 * L.width, y: L.top + (188 - 54.21) / 146.85 * L.height, r: 13.06 / 682.87 * L.width };
      const nace = sale(lim(k / .24)), abre = eio(entre(k, .22, .52)), viaje = eio(entre(k, .36, .66));
      const R = Math.min(m.cw, m.ch) * .24;
      V.pintar({
        fondo: '#0A0A0A', fondo2: tono('#103227', '#0A0A0A', viaje),
        ancho: mezcla(m.cw / (m.cw < m.ch ? 7 : 13), m.cw / 40, abre), fuerza: 1 - abre, ang: (1 - eio(entre(k, 0, .52))) * .38, fase: k * 150, brillo: .75,
        punto: [mezcla(m.cw / 2, destino.x, viaje), mezcla(m.ch / 2, destino.y, viaje) - Math.sin(viaje * Math.PI) * m.ch * .07, mezcla(R * (.3 + .7 * nace), destino.r, viaje), nace],
        colorPunto: '#74EDC0'
      });
      poner(k);
      logo.classList.toggle('con-punto', viaje > .995);
      if (k >= 1 && listo) return fin();
      requestAnimationFrame(paso);
    }
    paso();
    /* si la pestaña está oculta, el reloj real la cierra igual */
    const guardia = setInterval(() => { if (hecho) return clearInterval(guardia); if (performance.now() - t0 > DURA + 300 && listo) { clearInterval(guardia); fin(); } }, 200);
  });
}
