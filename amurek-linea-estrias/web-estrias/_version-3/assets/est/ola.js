/* AMUREK · el cierre sobre menta: una ola de láminas de vidrio que baja hasta el pie
   Es la ola de la portada vista de frente: tres capas, de la más clara a la tinta
   del pie. Se levanta al llegar y se abre donde pasa el cursor. */
import { $, lim, mezcla, eio, quieto, tacto, animar, puntero } from './base.js';

export function ola() {
  const sec = $('#cta'), cv = $('.cierre__cv'), g = cv && cv.getContext('2d'); if (!g) return;
  let mx = -1, fuerza = 0;
  /* capas: [altura base, vaivén, ritmo, velocidad, cuerpo arriba, cuerpo abajo, canto de luz] */
  const CAPAS = [
    [.31, .085, .115, .4, 'rgba(255,255,255,.34)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,.85)'],
    [.215, .072, .15, -.5, 'rgba(11,92,69,.62)', 'rgba(11,92,69,.86)', 'rgba(214,255,238,.72)'],
    [.11, .048, .19, .62, '#10241D', '#0A0A0A', 'rgba(150,244,205,.55)']
  ];
  animar(sec, (t, dt) => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
    const W = r.width, H = r.height, angosto = W < 900;
    const llega = quieto ? 1 : eio(lim((innerHeight - r.top) / (innerHeight * 1.05)));
    const dentro = !tacto && puntero.activo && puntero.y > r.top && puntero.y < r.bottom;
    if (mx < 0) mx = W * .72;
    mx += ((dentro ? puntero.x - r.left : mx) - mx) * Math.min(1, dt * 5);
    fuerza += ((dentro ? 1 : 0) - fuerza) * Math.min(1, dt * 2.6);
    const reloj = quieto ? 2 : t;

    /* estrías muy suaves sobre el menta, para que todo sea el mismo vidrio */
    const fondoPaso = W / (angosto ? 9 : 22);
    for (let x = 0; x < W; x += fondoPaso) {
      const v = g.createLinearGradient(x, 0, x + fondoPaso, 0);
      v.addColorStop(0, 'rgba(6,70,50,.075)'); v.addColorStop(.2, 'rgba(6,70,50,0)'); v.addColorStop(.74, 'rgba(255,255,255,0)'); v.addColorStop(.83, 'rgba(255,255,255,.2)'); v.addColorStop(.9, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(6,70,50,.06)');
      g.fillStyle = v; g.fillRect(x, 0, fondoPaso + .5, H);
    }

    /* las olas son curvas suaves; cada estría las ondula un poco, como a través
       de un vidrio acanalado, sin cortes ni dientes */
    const n = angosto ? 12 : 32, paso = W / n;
    CAPAS.forEach(([base, vaiven, ritmo, vel, arriba, abajo, canto], c) => {
      const altura = (X) => {
        const f = X / W, k = X / (W / 52);
        const onda = Math.sin(k * ritmo + reloj * vel + c * 1.9) * .82 + Math.sin(k * ritmo * 2 - reloj * vel * .7 + c) * .18;
        const sube = Math.pow(lim(f), 1.7) * (.1 - c * .026);
        const toque = fuerza * Math.exp(-Math.pow((X - mx) / 150, 2)) * (.11 - c * .018);
        return Math.max(8, H * (base + onda * vaiven + sube + toque) * (angosto ? .62 : 1) * (.25 + .75 * llega) * (c === 2 ? 1 : .6 + .4 * llega));
      };
      for (let i = 0; i < n; i++) {
        const x = i * paso, centro = x + paso / 2, filo = [];
        for (let j = 0; j <= 14; j++) { const q = j / 14 - .5; filo.push([x + (j / 14) * paso, H - altura(centro + (q + Math.sin(q * Math.PI * 2) * .2) * paso)]); }
        const y = Math.min(...filo.map((p) => p[1]));
        const forma = new Path2D(); forma.moveTo(x, H);
        filo.forEach(([px, py]) => forma.lineTo(px, py));
        forma.lineTo(x + paso, H); forma.closePath();
        const cuerpo = g.createLinearGradient(0, y, 0, H);
        cuerpo.addColorStop(0, arriba); cuerpo.addColorStop(1, abajo);
        g.fillStyle = cuerpo; g.fill(forma);
        /* el perfil de la estría: sombra a un lado, filo de luz al otro */
        g.save(); g.clip(forma);
        const luz = g.createLinearGradient(x, 0, x + paso, 0);
        luz.addColorStop(0, c === 2 ? 'rgba(0,0,0,.34)' : 'rgba(5,45,33,.18)'); luz.addColorStop(.3, 'rgba(0,0,0,0)'); luz.addColorStop(.7, 'rgba(255,255,255,0)'); luz.addColorStop(.83, c === 2 ? 'rgba(160,248,210,.13)' : 'rgba(255,255,255,.26)'); luz.addColorStop(.93, 'rgba(255,255,255,0)');
        g.fillStyle = luz; g.fillRect(x, y, paso, H - y);
        g.restore();
        g.beginPath(); filo.forEach(([px, py], j) => (j ? g.lineTo(px, py) : g.moveTo(px, py)));
        g.strokeStyle = canto; g.lineWidth = 1.5; g.stroke();
      }
    });
    /* la última franja se une al pie sin junta */
    const fin = g.createLinearGradient(0, H - 56, 0, H);
    fin.addColorStop(0, 'rgba(10,10,10,0)'); fin.addColorStop(1, '#0A0A0A');
    g.fillStyle = fin; g.fillRect(0, H - 56, W, 57);
  });
}
