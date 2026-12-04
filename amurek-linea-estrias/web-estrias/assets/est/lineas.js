/* AMUREK · líneas de vidrio detrás de algunos titulares claros
   Estrías finas que se curvan como si pasaran bajo una lente. Viven solo en la
   cabecera de la sección y se van apagando hasta quedar en el papel. */
import { $$, mezcla, quieto, tacto, animar, puntero } from './base.js';

export function lineas() {
  $$('[data-lineas]').forEach((sec, orden) => {
    const cab = sec.querySelector('.cab, .dice__cab'); if (!cab) return;
    const cv = document.createElement('canvas'); cv.className = 'lineas'; cv.setAttribute('aria-hidden', 'true');
    sec.prepend(cv); sec.classList.add('con-lineas');
    const g = cv.getContext('2d');
    const lado = sec.dataset.lineas === 'derecha' ? .68 : .3;
    let W = 0, H = 0, cx = -1, cy = 0, sucio = true;
    const medir = () => {
      const w = sec.clientWidth, h = Math.round(cab.offsetTop + cab.offsetHeight + Math.min(innerHeight * .16, 150)), d = Math.min(devicePixelRatio || 1, 2);
      if (w === W && h === H) return;
      W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = `${h}px`; g.setTransform(d, 0, 0, d, 0, 0); sucio = true;
    };
    function dibujar() {
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
      const paso = W < 700 ? 20 : 28, rx = Math.min(W * .27, 440) + 90, ry = H * .66;
      /* dónde queda una estría que sale de x0, al pasar bajo la lente */
      const curva = (x0, y) => { const dx = x0 - cx, dy = y - cy, r = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry); return r < 1 ? x0 + dx * (1 - r) * (1 - r) * .74 : x0; };
      for (let x0 = -paso * 4; x0 <= W + paso * 4; x0 += paso) {
        const cerca = Math.max(0, 1 - Math.abs(x0 - cx) / rx);
        [[0, `rgba(11, 92, 69, ${(.13 + cerca * .13).toFixed(3)})`, 1], [2.2, 'rgba(255, 255, 255, .95)', 1.8], [8, `rgba(116, 237, 192, ${(cerca * .34).toFixed(3)})`, 5]].forEach(([corre, color, grueso]) => {
          g.beginPath();
          for (let y = 0; y <= H + 10; y += 10) { const x = curva(x0 + corre, y); y ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.strokeStyle = color; g.lineWidth = grueso; g.stroke();
        });
      }
      /* se funde con la página: fuerte arriba, nada abajo y suave hacia los lados */
      g.globalCompositeOperation = 'destination-in';
      const baja = g.createLinearGradient(0, 0, 0, H);
      baja.addColorStop(0, 'rgba(0,0,0,.9)'); baja.addColorStop(.52, 'rgba(0,0,0,.72)'); baja.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = baja; g.fillRect(0, 0, W, H);
      g.save(); g.translate(cx, H * .36); g.scale(Math.max(W * .72, 520), H * 1.05);
      const foco = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      foco.addColorStop(0, 'rgba(0,0,0,1)'); foco.addColorStop(.46, 'rgba(0,0,0,.8)'); foco.addColorStop(1, 'rgba(0,0,0,.07)');
      g.fillStyle = foco; g.fillRect(-3, -3, 6, 6); g.restore();
    }
    addEventListener('resize', () => (sucio = true));
    animar(sec, (t) => {
      medir();
      const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const dentro = !tacto && puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
      const qx = dentro ? puntero.x - r.left : W * (lado + (quieto ? 0 : Math.sin(t * .24 + orden * 2) * .09));
      const qy = dentro ? mezcla(H * .48, puntero.y - r.top, .55) : H * (.47 + (quieto ? 0 : Math.sin(t * .31 + orden) * .05));
      if (cx < 0) { cx = qx; cy = qy; sucio = true; }
      const nx = cx + (qx - cx) * .045, ny = cy + (qy - cy) * .045;
      if (!sucio && Math.abs(nx - cx) < .12 && Math.abs(ny - cy) < .12) return;
      cx = nx; cy = ny; sucio = false; dibujar();
    });
  });
}
