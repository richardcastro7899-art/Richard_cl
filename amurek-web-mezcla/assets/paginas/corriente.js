/* =========================================================
   AMUREK · página Nosotros · «la corriente» (ronda 18, WebGL)
   Cuatro personas, una sola visión. Cuatro líneas (una línea es una fila de puntos de la trama común) entran por la
   izquierda, cada una con su propio ritmo y su propia ola: pensamos distinto. A medida que avanzan se calman y se
   juntan en la chispa, el punto menta de la marca; de ahí sigue una sola línea hacia la derecha.
   Por las líneas viaja la corriente: paquetes de puntos un poco más grandes que van hacia la chispa y se vuelven
   menta al llegar. El cursor aparta las líneas un poco, como una mano en el agua.
   Nace desde la chispa con el pulso común (firma()) y cada tanto vuelve a pasar un pulso suave desde ahí.
   No es una red: no hay nodos ni hilos cruzados, solo cuatro corrientes que se vuelven una.
   ========================================================= */
import { capa, TRAMA, PULSO, firma, paso } from '../mezcla/gl.js?v=3';
import { quieto, tacto } from '../mezcla/base.js';

const FS = TRAMA + PULSO + `
uniform vec2 uC, uM;
uniform vec4 uY;
uniform float uG, uA;
const vec3 MENTA = vec3(.455, .929, .753), PAPEL = vec3(.961, .961, .953);

/* la altura de la línea i en x: su ola propia se apaga al acercarse a la chispa */
float linea(float x, float i, float y0){
  float u = clamp(x / uC.x, 0., 1.), w = 1. - u * u * (3. - 2. * u);
  float ola = sin(x * (.0052 + .0019 * i) - uT * (.32 + .09 * i) + i * 1.9) * uA * (.55 + .2 * i)
            + sin(x * (.011 + .003 * i) + uT * (.21 + .05 * i) + i * 4.1) * uA * .3;
  float y = uC.y + (y0 + ola) * w + sin(x * .0042 - uT * .28) * uA * .16;
  /* el cursor aparta la línea, como una mano en el agua */
  vec2 d = vec2(x, y) - uM;
  y += sign(d.y) * uA * .9 * exp(-dot(d, d) / 9000.) * w;
  return y;
}
/* la corriente: paquetes que viajan hacia la chispa */
float flujo(float x, float i){ return pow(.5 + .5 * sin(x * .021 - uT * 2. + i * 2.3), 4.); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p, uG);
  float k = 0., f = 0.;
  for (int j = 0; j < 4; j++) {
    float i = float(j), y0 = uY[j];
    float y = linea(c.x, i, y0), s = (linea(c.x + 2., i, y0) - linea(c.x - 2., i, y0)) / 4.;
    float d = abs(c.y - y) / sqrt(1. + s * s);
    float on = smoothstep(uG * .95, uG * .2, d);
    if (on > k) { k = on; f = flujo(c.x, c.x > uC.x ? 0. : i); }
  }
  /* la chispa: un punto lleno, hecho de la misma trama, que respira */
  float dc = length(c - uC), R = uG * (4.3 + .3 * sin(uT * 1.3));
  float chispa = smoothstep(R + uG * .6, R - uG * .6, dc);
  float pu = pulso(c);
  float naci = nacido(c);
  /* cerca de la chispa la corriente se vuelve menta */
  float llega = smoothstep(uC.x - 260., uC.x, c.x) * f + smoothstep(uC.x, uC.x + 140., c.x) * .35;
  float r = uG * (.19 + .17 * f + .12 * pu);
  float a = k > .18 ? punto(p, c, max(1.15, r * (.55 + .45 * k))) * smoothstep(.18, .4, k) : 0.;
  float ac = punto(p, c, uG * (.4 + .06 * pu)) * chispa;
  vec3 col = mix(PAPEL, MENTA, clamp(llega + pu * .8, 0., 1.));
  float al = max(a * (.72 + .28 * f), ac) * naci;
  col = mix(col, MENTA, step(a, ac));
  /* se apaga en los bordes del lienzo */
  al *= smoothstep(0., uG * 6., c.x) * smoothstep(uRes.x, uRes.x - uG * 6., c.x);
  gl_FragColor = vec4(col * al, al);
}`;

export function corriente(cv, { donde = () => ({ x: .76, y: .7, alto: .4 }) } = {}) {
  const fi = firma({ quieto, cada: 14 });
  const st = { mx: -1e4, my: -1e4, tx: -1e4, ty: -1e4, C: [0, 0], Y: [0, 0, 0, 0], A: 30 };
  const medir = (W, H) => {
    const d = donde(W, H);
    st.C = [W * d.x, H * d.y];
    const h = H * d.alto;
    /* las cuatro entran a distintas alturas, no del todo parejas */
    st.Y = [-.5, -.17, .2, .5].map((v) => v * h);
    st.A = Math.max(14, Math.min(34, H * .045));
  };
  let api;
  api = capa(cv, FS, {
    dprMax: 2, quieto,
    alPintar(a, t, dt) {
      if (!a.W) return;
      medir(a.W, a.H);
      if (!fi.nacio()) fi.nacer(st.C[0], st.C[1]);
      fi.origen(st.C[0], st.C[1]); fi.paso(dt);
      st.mx += (st.tx - st.mx) * .08; st.my += (st.ty - st.my) * .08;
      a.f2('uC', st.C[0], st.C[1]); a.f2('uM', st.mx, st.my);
      a.gl.uniform4f(a.U('uY'), ...st.Y); a.f1('uG', paso()); a.f1('uA', st.A);
      fi.unif(a.gl, a.U);
    },
  });
  if (!quieto && !tacto) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect();
      st.tx = e.clientX - r.left; st.ty = e.clientY - r.top;
      if (st.mx < -1e3) { st.mx = st.tx; st.my = st.ty; }
    }, { passive: true });
  }
  return api;
}
