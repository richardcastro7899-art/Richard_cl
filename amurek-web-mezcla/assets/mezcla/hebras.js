/* =========================================================
   AMUREK · la neurona en 2D (canvas)
   La misma idea de neurona.js dibujada con trazos finos: un núcleo y hebras onduladas con su punta de luz;
   algunas puntas son sinapsis. Sirve quieta (marca de agua) o respirando (cierre).
     crearHebras(semilla, cantidad)  → las hebras, siempre iguales para la misma semilla
     dibujarHebras(ctx, hebras, cx, cy, R, op)
       op: t (tiempo), color ('r,g,b'), alfa, crece (0–1), nucleo, puntas, sx/sy (estirar)
   ========================================================= */
export const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

export function crearHebras(semilla = 3, cantidad = 140) {
  const r = azar(semilla), hs = [];
  for (let i = 0; i < cantidad; i++) {
    hs.push({
      a: r() * Math.PI * 2, l: .22 + Math.pow(r(), .65) * .78, f: 2 + r() * 4.5, ph: r() * 6.283,
      amp: .05 + r() * .13, dr: (r() - .5) * .8, w: .45 + r() * .75, sin: r() < .07, al: .35 + r() * .65,
    });
  }
  return hs;
}

export function dibujarHebras(ctx, hs, cx, cy, R, op = {}) {
  const { t = 0, color = '116,237,192', alfa = 1, crece = 1, nucleo = true, puntas = true, sx = 1, sy = 1 } = op;
  const N = 18, TR = [0, 7, 13, N], AL = [1, .6, .28];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = new Float32Array((N + 1) * 2);
  for (const h of hs) {
    const L = h.l * R * crece; if (L < 1) continue;
    for (let k = 0; k <= N; k++) {
      const s = k / N, ang = h.a + h.dr * s * s + Math.sin(s * h.f + t * .55 + h.ph) * h.amp * s, d = L * s;
      pts[k * 2] = cx + Math.cos(ang) * d * sx; pts[k * 2 + 1] = cy + Math.sin(ang) * d * sy;
    }
    ctx.lineWidth = h.w;
    for (let j = 0; j < 3; j++) {
      ctx.strokeStyle = `rgba(${color},${(alfa * h.al * .6 * AL[j]).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(pts[TR[j] * 2], pts[TR[j] * 2 + 1]);
      for (let k = TR[j] + 1; k <= TR[j + 1]; k++) ctx.lineTo(pts[k * 2], pts[k * 2 + 1]);
      ctx.stroke();
    }
    if (!puntas) continue;
    const x = pts[N * 2], y = pts[N * 2 + 1];
    if (h.sin) {
      const pul = .55 + .45 * Math.pow(Math.max(0, Math.sin(t * 1.3 + h.ph * 3)), 6);
      ctx.fillStyle = `rgba(${color},${(alfa * .12 * pul).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.fill();
      ctx.fillStyle = `rgba(${color},${(alfa * .9 * pul).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.2832); ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${color},${(alfa * h.al * .85).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 1.05, 0, 6.2832); ctx.fill();
    }
  }
  if (nucleo) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * .16);
    g.addColorStop(0, `rgba(${color},${(alfa * .55).toFixed(3)})`); g.addColorStop(.35, `rgba(${color},${(alfa * .18).toFixed(3)})`); g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g; ctx.fillRect(cx - R * .16, cy - R * .16, R * .32, R * .32);
  }
}
