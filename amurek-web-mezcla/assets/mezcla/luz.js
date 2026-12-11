/* =========================================================
   AMUREK · la luz del equipo (ronda 20)
   El usuario mandó cómo presenta nk.studio a su equipo: retratos a color con un destello verde. Pidió algo así: que
   se vea la persona con su color, con un filtro leve para que se sienta parte de la web, y sin el filtro de las demás
   fotos. Cada retrato (.mz-luz) lleva:
     · un tono suave (la foto casi a todo color, con las sombras hacia el verde de la marca), en CSS;
     · una luz menta (.mz-luz__d) en una esquina, que se enciende con un destello cuando el retrato llega a la
       pantalla, sigue al cursor por encima de la foto y vuelve a su esquina al salir.
   Animación 2D, sin WebGL: solo se mueve una capa. Con movimiento reducido o ?still la luz queda quieta en su
   esquina, encendida.
   ========================================================= */
import { quieto } from './base.js';

export function luz(tarjetas) {
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  tarjetas.forEach((t) => {
    const fig = t.querySelector('.mz-luz'), d = fig && fig.querySelector('.mz-luz__d');
    if (!d) return;
    /* la esquina de reposo: arriba, a la izquierda o a la derecha según la tarjeta */
    const reposo = () => { const r = fig.getBoundingClientRect(); return { x: r.width * (t.dataset.luz === 'd' ? .84 : .16), y: r.height * .04 }; };
    let p = reposo(), obj = { ...p }, raf = 0, dentro = false;
    const pon = () => { d.style.translate = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`; };
    const paso = () => {
      p.x += (obj.x - p.x) * .1; p.y += (obj.y - p.y) * .1; pon();
      raf = Math.abs(obj.x - p.x) + Math.abs(obj.y - p.y) > .4 ? requestAnimationFrame(paso) : 0;
    };
    const ir = (x, y) => { obj = { x, y }; if (quieto) { p = { ...obj }; pon(); return; } if (!raf) raf = requestAnimationFrame(paso); };
    pon();
    /* la tarjeta cambia de ancho (el elenco del home se abre): la luz de reposo la acompaña */
    new ResizeObserver(() => { if (dentro) return; const q = reposo(); obj = q; p = { ...q }; pon(); }).observe(fig);
    if (fino && !quieto) {
      t.addEventListener('pointermove', (e) => { dentro = true; const r = fig.getBoundingClientRect(); ir(e.clientX - r.left, e.clientY - r.top); });
      t.addEventListener('pointerleave', () => { dentro = false; const q = reposo(); ir(q.x, q.y); });
    }
    /* con el teclado, la luz va al rostro */
    t.addEventListener('focus', () => { dentro = true; const r = fig.getBoundingClientRect(); ir(r.width * .5, r.height * .3); });
    t.addEventListener('blur', () => { dentro = false; const q = reposo(); ir(q.x, q.y); });
  });
  /* el destello: cada luz se enciende cuando su retrato llega a la pantalla */
  if (quieto) { tarjetas.forEach((t) => t.classList.add('luz-on')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; e.target.classList.add('luz-on'); io.unobserve(e.target);
  }), { threshold: .3 });
  tarjetas.forEach((t) => io.observe(t));
}
