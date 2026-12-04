/* Pantalla de carga: el hilo entra, gana peso, entrega el punto y se recoge mientras aparece la firma oficial. */
import { Camino, peso, trazoSVG, M, C, suave, limitar, mezcla } from './trazo.js';

function ruta(x, y, ancho) {
  const k = ancho / 682.87, u = 26.12 * k;
  const punto = { x: x + (744.3 - 74.49) * k, y: y + (188 - 54.21) * k, r: 13.06 * k };
  const a = (M.angulo * Math.PI) / 180, d = u * (M.airePunto + 0.5);
  const E = [punto.x - Math.cos(a) * d, punto.y + Math.sin(a) * d], largo = 5.4 * u;
  const S = [E[0] - Math.cos(a) * largo, E[1] + Math.sin(a) * largo], R = M.codo * u;
  const A = [S[0] - R * Math.sin(a), S[1] + R * (1 - Math.cos(a))];
  const c = new Camino(-260, A[1] + 5 * u, -6);
  c.por([[A[0] - 24 * u, A[1] + 3.6 * u], [A[0] - 16 * u, A[1] - 0.6 * u], [A[0] - 18.4 * u, A[1] - 4 * u], [A[0] - 19.4 * u, A[1] - 0.4 * u], [A[0] - 14 * u, A[1] + 3 * u], [A[0] - 7 * u, A[1]]], 0);
  c.marca('a').recta(7 * u).arco(R, -M.angulo).recta(largo);
  return { c, w: peso([[0, u * 0.16], [c.marcas.a - 8 * u, u * 0.22], [c.marcas.a + 4 * u, u]]), u, punto };
}

export function pantallaDeCarga(caja) {
  return new Promise((listo) => {
    const svg = caja.querySelector('svg'), linea = svg.querySelector('.carga__linea'), punto = svg.querySelector('.carga__punto'), ventana = svg.querySelector('.carga__ventana');
    const R = ruta(380, 330, 740);
    const encuadrar = () => svg.setAttribute('viewBox', innerWidth / innerHeight < 1 ? '345 250 810 380' : '0 0 1600 900');
    encuadrar();
    let t0 = null, fin = false;
    const cuadro = (t) => {
      const hasta = R.c.largo * suave((t - 0.05) / 1.1), desde = R.c.largo * suave((t - 1.32) / 0.55);
      const w = (s) => mezcla(Math.min(R.w(s), R.u * 0.24), R.w(s), suave((t - (s / R.c.largo) * 0.5 - 0.45) / 0.6));
      linea.innerHTML = desde < R.c.largo - 2 && hasta > 2 ? trazoSVG(R.c, w, { color: C.menta, hasta, desde, paso: 3 }) : '';
      const p = 1 - Math.pow(1 - limitar((t - 1.15) / 0.28), 3);
      punto.setAttribute('r', (R.punto.r * p).toFixed(2));
      ventana.setAttribute('width', (780 * suave((t - 1.42) / 0.55)).toFixed(1));
    };
    punto.setAttribute('cx', R.punto.x); punto.setAttribute('cy', R.punto.y);
    const terminar = () => {
      if (fin) return; fin = true;
      cuadro(3);
      removeEventListener('keydown', terminar); caja.removeEventListener('pointerdown', terminar);
      caja.classList.add('fuera');
      listo();
      setTimeout(() => caja.remove(), 800);
    };
    const paso = (n) => {
      if (fin) return;
      t0 ??= n;
      const t = (n - t0) / 1000;
      cuadro(t);
      if (t < 2.25) requestAnimationFrame(paso); else terminar();
    };
    addEventListener('keydown', terminar); caja.addEventListener('pointerdown', terminar);
    cuadro(0);
    requestAnimationFrame(paso);
    /* Si la pestaña está oculta o el equipo va lento, la carga nunca retiene más de 3,5 s */
    setTimeout(terminar, 3500);
  });
}
