/* =========================================================
   AMUREK · página Contacto · «la voz» (ronda 18, WebGL)
   Cuéntanos tu idea: mientras escribes, tu voz llega. En reposo es una línea de puntos (una fila de la trama común)
   que respira apenas. Cada tecla manda una onda que cruza desde el formulario hacia nosotros; elegir un servicio
   manda una onda menta, como la chispa. Cuanto más completo está el formulario, más amplia queda la onda: la idea
   va tomando forma. Al enviar pasan tres ondas menta.
   Los puntos llenan la onda como las barras de un audio, en columnas de la trama; el borde se resuelve en puntos
   más chicos, como una trama de imprenta.
   ========================================================= */
import { capa, TRAMA, paso } from '../mezcla/gl.js?v=3';
import { quieto } from '../mezcla/base.js';

const N = 12;
const FS = TRAMA + `
uniform vec4 uB[${N}];
uniform float uG, uP;
const vec3 MENTA = vec3(.455, .929, .753), PAPEL = vec3(.961, .961, .953);
float onda(float x, out float m){
  float a = .07 + .035 * sin(x * .013 + uT * .9) * sin(uT * .37 + x * .004);
  a += uP * (.2 + .12 * sin(x * .021 - uT * 1.3));
  m = 0.;
  for (int k = 0; k < ${N}; k++) {
    vec4 b = uB[k];
    if (b.x < 0.) continue;
    /* cada onda nace en el borde del formulario (a la derecha) y cruza hacia la izquierda */
    float X = uRes.x + 60. - b.x * 330., w = 44. + b.x * 26., q = (x - X) / w;
    float e = exp(-q * q) * exp(-b.x * .85) * b.y;
    a += e * (.62 + .3 * sin(x * .08 + b.w));
    m += e * b.z;
  }
  return min(a, .94);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 c = centro(p, uG);
  float m, A = onda(c.x, m) * uRes.y * .5;
  float dy = abs(c.y - uRes.y * .5);
  float linea = smoothstep(uG * .9, uG * .3, dy);
  float dentro = smoothstep(A + uG * .7, A - uG * .7, dy);
  float k = max(linea, dentro);
  float a = k > .2 ? punto(p, c, max(1.15, uG * (.16 + .21 * k))) * smoothstep(.2, .42, k) : 0.;
  vec3 col = mix(PAPEL, MENTA, clamp(m * 1.7, 0., 1.));
  a *= smoothstep(0., uG * 5., c.x) * smoothstep(uRes.x, uRes.x - uG * 5., c.x) * (.62 + .38 * dentro);
  gl_FragColor = vec4(col * a, a);
}`;

export function voz(cv) {
  const B = new Float32Array(N * 4).fill(-1);
  const st = { p: 0, obj: 0, ult: -1 };
  const api = capa(cv, FS, {
    dprMax: 2, quieto,
    alPintar(a, t, dt) {
      for (let k = 0; k < N; k++) if (B[k * 4] >= 0) { B[k * 4] += dt; if (B[k * 4] > 6) B[k * 4] = -1; }
      st.p += (st.obj - st.p) * Math.min(1, dt * 2.4);
      a.gl.uniform4fv(a.U('uB'), B); a.f1('uG', paso()); a.f1('uP', quieto ? st.obj : st.p);
    },
  });
  /* una onda nueva; si la última acaba de salir, se suma a ella en vez de crear otra */
  const onda = (fuerza, menta = 0) => {
    if (quieto) return;
    if (st.ult >= 0 && B[st.ult * 4] >= 0 && B[st.ult * 4] < .12 && !menta) { B[st.ult * 4 + 1] = Math.min(1, B[st.ult * 4 + 1] + fuerza * .35); return; }
    let k = 0, viejo = -1;
    for (let i = 0; i < N; i++) { if (B[i * 4] < 0) { k = i; viejo = -2; break; } if (B[i * 4] > viejo) { viejo = B[i * 4]; k = i; } }
    B.set([0, fuerza, menta, Math.random() * 6.28], k * 4); st.ult = k;
  };
  return {
    tecla: () => onda(.34),
    elegir: (si) => onda(si ? .95 : .4, si ? 1 : 0),
    enviar: () => { onda(1, 1); setTimeout(() => onda(.9, 1), 260); setTimeout(() => onda(.8, 1), 520); },
    avance: (v) => { st.obj = v; if (quieto) api.pintar(); },
  };
}
