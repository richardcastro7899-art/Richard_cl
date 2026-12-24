import {Easing, staticFile} from 'remotion';
import {ALTO, ANCHO, ARBOL, ESTRELLA, FOTOS, Foto, FPS, MARCO, T} from './datos';
import {Cam, camara, lim, mezcla, tramo} from './camara';
import {TINTA} from './fuentes';
import luces from './luces.json';

/* ---------------------------------------------------------------- */
/* Carga de imagenes (una sola vez por pestana de render)            */
/* ---------------------------------------------------------------- */

type Img = HTMLImageElement | HTMLCanvasElement;
export type Recursos = Record<string, Img>;

const cargar = (ruta: string) =>
  new Promise<HTMLImageElement>((ok, mal) => {
    const i = new Image();
    i.onload = () => i.decode().then(() => ok(i), () => ok(i));
    i.onerror = () => mal(new Error(`No se pudo cargar ${ruta}`));
    i.src = staticFile(ruta);
  });

const lienzo = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
};

const desenfocar = (im: Img, w: number, h: number, px: number, negro = false) => {
  const m = px * 3;
  const [c, x] = lienzo(w + 2 * m, h + 2 * m);
  x.filter = `${negro ? 'brightness(0) ' : ''}blur(${px}px)`;
  x.drawImage(im, m, m, w, h);
  return c;
};

const brillo = (r: number, paradas: Array<[number, string]>) => {
  const [c, x] = lienzo(r * 2, r * 2);
  const g = x.createRadialGradient(r, r, 0, r, r, r);
  paradas.forEach(([p, col]) => g.addColorStop(p, col));
  x.fillStyle = g;
  x.fillRect(0, 0, r * 2, r * 2);
  return c;
};

export const cargarEscena = async (): Promise<Recursos> => {
  const n: Record<string, string> = {
    sala: 'escena/sala.jpg',
    salaSuave: 'escena/sala-suave.jpg',
    salaBokeh: 'escena/sala-bokeh.jpg',
    apagado: 'escena/arbol-apagado.webp',
    encendido: 'escena/arbol-encendido.webp',
    apagadoLejos: 'escena/arbol-apagado-lejos.webp',
    encendidoLejos: 'escena/arbol-encendido-lejos.webp',
    estrella: 'escena/estrella.webp',
    medallon: 'fotos/estrella.webp',
  };
  for (let i = 0; i < 4; i++) n[`rama${i}`] = `escena/rama${i}.webp`;
  for (let i = 0; i < 5; i++) n[`esfera${i}`] = `escena/esfera${i}.webp`;
  FOTOS.forEach((f) => (n[`foto${f.id}`] = `fotos/foto-${String(f.id).padStart(2, '0')}.webp`));
  const R: Recursos = {};
  await Promise.all(Object.entries(n).map(async ([k, v]) => (R[k] = await cargar(v))));

  for (let i = 0; i < 4; i++) {
    const im = R[`rama${i}`] as HTMLImageElement;
    R[`ramaSombra${i}`] = desenfocar(im, im.width / 2, im.height / 2, 7, true);
    R[`ramaFuera${i}`] = desenfocar(im, im.width * 0.7, im.height * 0.7, 15);
  }
  for (let i = 0; i < 5; i++) {
    R[`esferaFuera${i}`] = desenfocar(R[`esfera${i}`], 420, 420, 17);
    R[`esferaSombra${i}`] = desenfocar(R[`esfera${i}`], 210, 210, 9, true);
  }
  R.halo = brillo(128, [
    [0, 'rgba(255,236,190,1)'],
    [0.045, 'rgba(255,214,140,.95)'],
    [0.1, 'rgba(255,178,84,.52)'],
    [0.28, 'rgba(255,146,48,.17)'],
    [0.6, 'rgba(255,120,30,.045)'],
    [1, 'rgba(255,110,20,0)'],
  ]);
  R.haloGrande = brillo(256, [
    [0, 'rgba(255,240,205,.95)'],
    [0.12, 'rgba(255,214,140,.55)'],
    [0.35, 'rgba(255,170,80,.2)'],
    [0.7, 'rgba(255,140,50,.05)'],
    [1, 'rgba(255,130,40,0)'],
  ]);
  R.copo = brillo(32, [
    [0, 'rgba(255,255,255,1)'],
    [0.35, 'rgba(255,252,245,.75)'],
    [1, 'rgba(255,250,240,0)'],
  ]);
  R.disco = brillo(128, [
    [0, 'rgba(255,205,130,.34)'],
    [0.8, 'rgba(255,196,112,.42)'],
    [0.93, 'rgba(255,214,150,.62)'],
    [1, 'rgba(255,200,120,0)'],
  ]);
  return R;
};

/* ---------------------------------------------------------------- */
/* Utilidades                                                        */
/* ---------------------------------------------------------------- */

const azar = (s: number) => {
  const v = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const TAU = Math.PI * 2;
const ESC_ARBOL = 0.6;
const ARBOL_X0 = -3900;
const ARBOL_Y0 = -1400;

/** Intensidad general de las luces: tenues al inicio, plenas con la entrada de la orquesta. */
const nivelLuces = (t: number) => {
  const base = 0.3;
  const sube = tramo(t, T.encendido - 0.06, T.encendido + 0.5, Easing.out(Easing.quad));
  const golpe = t > T.encendido ? 0.3 * Math.exp(-(t - T.encendido) * 2.2) : 0;
  const estrella = t > T.estrella ? 0.22 * Math.exp(-(t - T.estrella) * 1.4) : 0;
  return mezcla(base, 1, sube) + golpe + estrella;
};

const enMundo = (x: CanvasRenderingContext2D, c: Cam) => {
  x.translate(ANCHO / 2, ALTO / 2);
  x.rotate((c.r * Math.PI) / 180);
  x.scale(c.z, c.z);
  x.translate(-c.x, -c.y);
};

const cubrir = (x: CanvasRenderingContext2D, im: Img, esc: number, dx: number, dy: number, fx = 0.5, fy = 0.5) => {
  // fx, fy: punto de la imagen que queda fijo al escalar
  const w = ANCHO * esc;
  const h = ALTO * esc;
  x.drawImage(im, (ANCHO - w) * fx + dx, (ALTO - h) * fy + dy, w, h);
};

/* ---------------------------------------------------------------- */
/* Fotos colgadas                                                    */
/* ---------------------------------------------------------------- */

const CUERDA = 150;
const K_FOTO = 1.12;
const PAD = 90;

const escalaFoto = (t: number) => 1 + 0.05 * tramo(t, T.alejar + 1, T.cierre + 0.5, Easing.inOut(Easing.quad));

const balanceo = (f: Foto, t: number, i: number) => {
  const u = t - f.llega + 0.12;
  const vivo = u > 0 && u < 9 ? Math.exp(-u * 1.05) * Math.sin(u * 4.3) * 2.5 * (i % 2 ? 1 : -1) : 0;
  return f.giro + vivo + 0.22 * Math.sin(t * 0.9 + i * 1.7);
};

const adornoEsfera = (x: CanvasRenderingContext2D, R: Recursos, k: number, px: number, py: number, r: number, largo: number, ang: number) => {
  x.save();
  x.translate(px, py);
  x.rotate(ang);
  x.strokeStyle = 'rgba(236,200,120,.9)';
  x.lineWidth = 2.6;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, largo);
  x.stroke();
  // imagen de 420 px: centro de la esfera en y=235, anilla en y=27, radio 168
  const e = r / 168;
  x.translate(0, largo - 27 * e);
  const s = R[`esferaSombra${k}`];
  x.globalAlpha *= 0.5;
  x.drawImage(s, (-105 - 27 + 6) * 2 * e, (-27 + 11) * 2 * e, s.width * 2 * e, s.height * 2 * e);
  x.globalAlpha /= 0.5;
  x.drawImage(R[`esfera${k}`], -210 * e, 0, 420 * e, 420 * e);
  x.restore();
};

const ramaSobre = (x: CanvasRenderingContext2D, R: Recursos, k: number, px: number, py: number, grados: number, esc: number, espejo: boolean) => {
  const im = R[`rama${k}`];
  const s = R[`ramaSombra${k}`];
  x.save();
  x.translate(px, py);
  x.rotate((grados * Math.PI) / 180);
  x.scale(espejo ? -esc : esc, esc);
  const m = 21;
  x.globalAlpha = 0.55;
  x.drawImage(s, (-im.width / 4 - m) * 2 + 10, (-im.height / 2 - m) * 2 + 22, s.width * 2, s.height * 2);
  x.globalAlpha = 1;
  x.drawImage(im, -im.width / 2, -im.height, im.width, im.height);
  x.restore();
};

const pintarFoto = (x: CanvasRenderingContext2D, R: Recursos, f: Foto, i: number, t: number, detalle: boolean) => {
  const e = escalaFoto(t);
  const im = R[`foto${f.id}`];
  const lado = i % 2 ? 1 : -1;
  x.save();
  x.translate(f.x, f.y);
  x.scale(e, e);
  x.translate(0, -f.H / 2 - CUERDA);
  x.rotate((balanceo(f, t, i) * Math.PI) / 180);
  // cordon rojo
  x.lineCap = 'round';
  x.strokeStyle = '#6d0d14';
  x.lineWidth = 9;
  x.beginPath();
  x.moveTo(-5, -20);
  x.lineTo(-1, CUERDA + 16);
  x.moveTo(6, -20);
  x.lineTo(1, CUERDA + 16);
  x.stroke();
  x.strokeStyle = '#c8202b';
  x.lineWidth = 4.5;
  x.stroke();
  // copia impresa
  x.translate(0, CUERDA + f.H / 2);
  x.drawImage(im, -f.W / 2 - PAD, -f.H / 2 - PAD, im.width / K_FOTO, im.height / K_FOTO);
  // ojal de laton
  x.lineWidth = 6;
  x.strokeStyle = '#7b5520';
  x.beginPath();
  x.arc(0, -f.H / 2 + 17, 10, 0, TAU);
  x.stroke();
  x.strokeStyle = '#e9c778';
  x.lineWidth = 3;
  x.stroke();
  // frase manuscrita, se escribe al llegar
  const p = tramo(t, f.llega + 0.12, f.llega + 0.12 + Math.min(1.25, 0.03 * f.frase.length + 0.15), Easing.inOut(Easing.quad));
  if (p > 0) {
    const base = f.w < 900 ? 58 : 68;
    x.font = `${base}px "${TINTA}"`;
    let ancho = x.measureText(f.frase).width;
    const cabe = f.w - 20;
    if (ancho > cabe) {
      x.font = `${(base * cabe) / ancho}px "${TINTA}"`;
      ancho = cabe;
    }
    const y = f.H / 2 - MARCO.abajo / 2 + 18;
    x.save();
    x.beginPath();
    x.rect(-ancho / 2 - 30, y - 110, (ancho + 60) * p, 200);
    x.clip();
    x.textAlign = 'center';
    x.fillStyle = '#1f3a2c';
    x.strokeStyle = '#1f3a2c';
    x.lineWidth = 1.5;
    x.fillText(f.frase, 0, y);
    x.strokeText(f.frase, 0, y);
    x.restore();
  }
  x.restore();

  if (!detalle) return;
  // ramas y esfera que abrazan la foto sin tapar rostros
  const viento = Math.sin(t * 0.8 + i) * 0.7;
  ramaSobre(x, R, i % 4, f.x + lado * (f.W / 2 + 165), f.y - f.H / 2 - 135, -lado * 83 + viento, 0.62, i % 3 === 0);
  // la rama interior de la 12 caeria sobre los globos de la 11, su vecina
  // y la de la 10 se arrima a su foto para no tocar a nadie en la 8
  const interior = f.id === 10 ? 95 : (i + 2) % 4 === 2 ? 310 : 205;
  if (f.id !== 12) ramaSobre(x, R, (i + 2) % 4, f.x - lado * (f.W / 2 + interior), f.y - f.H / 2 - 60, -lado * 168 - viento, 0.6, i % 2 === 0);
  adornoEsfera(
    x,
    R,
    [4, 0, 3, 2, 1][i % 5],
    f.x - lado * (f.W / 2 + 92),
    f.y + f.H / 2 - 470,
    88,
    150,
    (Math.sin(t * 1.3 + i * 2) * 1.6 * Math.PI) / 180 + (balanceo(f, t, i) - f.giro) * 0.012,
  );
};

/* ---------------------------------------------------------------- */
/* Estrella                                                          */
/* ---------------------------------------------------------------- */

/** Bombillas de la serie, en pixeles de la foto original (ver herramientas/estrella_foto.py). */
const LUCES_FOTO = [[313, 379], [709, 419], [731, 660], [377, 638], [355, 684], [567, 834], [635, 815], [612, 905], [316, 884], [781, 984]];

const pintarEstrella = (x: CanvasRenderingContext2D, R: Recursos, t: number) => {
  const on = tramo(t, T.estrella - 0.04, T.estrella + 0.22, Easing.out(Easing.quad));
  const golpe = t > T.estrella ? Math.exp(-(t - T.estrella) * 1.9) : 0;
  const {r} = ESTRELLA;
  x.save();
  x.translate(ESTRELLA.x, ESTRELLA.y);
  if (on > 0) {
    x.globalCompositeOperation = 'lighter';
    const g = r * (3.6 + golpe * 2.2) * (1 + 0.03 * Math.sin(t * 2.6));
    x.globalAlpha = 0.62 * on + 0.3 * golpe;
    x.drawImage(R.haloGrande, -g, -g, g * 2, g * 2);
    // rayos lentos: varias cunas superpuestas para que el borde sea suave
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU + t * 0.06 + azar(k) * 0.2;
      const largo = r * (k % 2 ? 2.0 : 3.0) * (0.82 + 0.18 * Math.sin(t * 1.5 + k * 2.1)) * (1 + golpe * 0.6);
      const gr = x.createLinearGradient(0, 0, Math.sin(a) * largo, -Math.cos(a) * largo);
      gr.addColorStop(0, `rgba(255,222,150,${0.075 * on})`);
      gr.addColorStop(0.35, `rgba(255,206,124,${0.045 * on})`);
      gr.addColorStop(1, 'rgba(255,190,100,0)');
      x.fillStyle = gr;
      x.globalAlpha = 1;
      for (let q = 1; q <= 5; q++) {
        const ab = 0.016 * q;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.sin(a - ab) * largo, -Math.cos(a - ab) * largo);
        x.lineTo(Math.sin(a + ab) * largo, -Math.cos(a + ab) * largo);
        x.fill();
      }
    }
  }
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  const s = r * 1.06 * (1 + 0.07 * golpe);
  x.filter = on < 1 ? `brightness(${0.38 + 0.68 * on})` : `brightness(${1.06 + 0.3 * golpe})`;
  x.drawImage(R.estrella, -s, -s, s * 2, s * 2);
  x.filter = 'none';
  if (on > 0) {
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.34 * on + 0.35 * golpe;
    x.drawImage(R.haloGrande, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8);
  }
  // foto en el centro: apagada hasta que la estrella se enciende
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  const m = r * 0.875 * (1 + 0.07 * golpe);
  x.filter = `brightness(${on < 1 ? 0.34 + 0.68 * on : 1.02 + 0.22 * golpe})`;
  x.drawImage(R.medallon, -m, -m, m * 2, m * 2);
  x.filter = 'none';
  if (on > 0) {
    // titilan las luces que ya estan en la foto
    x.globalCompositeOperation = 'lighter';
    const k = ((r * 0.53) / 372) * (1 + 0.07 * golpe);
    LUCES_FOTO.forEach(([lx, ly], i) => {
      const b = r * 0.11 * (0.75 + 0.25 * Math.sin(t * 5.1 + i * 2.3));
      x.globalAlpha = on * (0.32 + 0.3 * Math.sin(t * (2.4 + azar(i) * 2) + i * 1.9) + 0.35 * golpe);
      x.drawImage(R.halo, (lx - 530) * k - b, (ly - 655) * k - b, b * 2, b * 2);
    });
  }
  x.restore();
};

/* ---------------------------------------------------------------- */
/* Mundo completo en un instante                                     */
/* ---------------------------------------------------------------- */

const pintarMundo = (x: CanvasRenderingContext2D, R: Recursos, t: number) => {
  const c = camara(t);
  const L = nivelLuces(t);
  const cerca = lim((c.z - 0.2) / 0.5); // 1 en primeros planos, 0 en el plano general

  // sala al fondo
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  const esc = 1.04 + 0.5 * Math.sqrt(lim(c.z, 0, 1.2)) - 0.18;
  const px = lim(-c.x * 0.035 * cerca, -240, 240);
  const py = lim(-(c.y - 2500) * 0.02 * cerca, -90, 90);
  cubrir(x, R.salaSuave, Math.max(1.02, esc), px, py);
  if (cerca > 0) {
    x.globalAlpha = cerca;
    cubrir(x, R.salaBokeh, Math.max(1.02, esc), px, py);
    x.globalAlpha = 1;
  }
  x.fillStyle = `rgba(14,8,5,${mezcla(0.34, 0.3, cerca)})`;
  x.fillRect(0, 0, ANCHO, ALTO);

  // arbol
  x.save();
  enMundo(x, c);
  const lejano = c.z < 0.34;
  const aw = 4680 / ESC_ARBOL;
  const ah = 4740 / ESC_ARBOL;
  if (c.z < 0.5) {
    // sombra sobre el piso
    x.save();
    x.translate(0, 6330);
    x.scale(1, 0.09);
    x.globalAlpha = 0.75;
    const g = x.createRadialGradient(0, 0, 200, 0, 0, 4300);
    g.addColorStop(0, 'rgba(5,3,2,1)');
    g.addColorStop(1, 'rgba(5,3,2,0)');
    x.fillStyle = g;
    x.fillRect(-4400, -4400, 8800, 8800);
    x.restore();
  }
  const on = lim((L - 0.12) / 0.88);
  x.drawImage(lejano ? R.apagadoLejos : R.apagado, ARBOL_X0, ARBOL_Y0, aw, ah);
  x.globalAlpha = on;
  x.drawImage(lejano ? R.encendidoLejos : R.encendido, ARBOL_X0, ARBOL_Y0, aw, ah);
  x.globalAlpha = 1;

  // luces
  const mx = ANCHO / 2 / c.z + 200;
  const my = ALTO / 2 / c.z + 200;
  const foco = FOTOS[3];
  const radio = Math.max(158, 17 / c.z);
  const verLuces = (sobre: boolean) => {
    x.globalCompositeOperation = 'lighter';
    (luces as number[][]).forEach(([lx, ly, tam, fase], i) => {
      if (sobre !== (i % 9 === 0)) return;
      if (Math.abs(lx - c.x) > mx || Math.abs(ly - c.y) > my) return;
      const d = Math.hypot(lx - foco.x, ly - foco.y);
      const ola = tramo(t, T.encendido + d / 9000 - 0.05, T.encendido + d / 9000 + 0.22);
      const tit = 0.74 + 0.26 * Math.sin(t * (1.6 + fase * 2.2) + fase * 40);
      const v = (0.4 + 0.6 * ola + (L > 1 ? (L - 1) * 0.9 : 0)) * tit;
      const r = radio * tam * (0.8 + 0.3 * ola);
      x.globalAlpha = lim(v);
      x.drawImage(R.halo, lx - r, ly - r, r * 2, r * 2);
    });
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
  };
  verLuces(false);

  // fotos
  FOTOS.forEach((f, i) => {
    const hw = f.W / 2 + 520;
    const hh = f.H / 2 + 420;
    if (Math.abs(f.x - c.x) > ANCHO / 2 / c.z + hw || Math.abs(f.y - c.y) > ALTO / 2 / c.z + hh) return;
    pintarFoto(x, R, f, i, t, c.z > 0.16);
  });
  if (c.y < 1500 || c.z < 0.5) pintarEstrella(x, R, t);
  x.restore();

  // primer plano fuera de foco: se mueve mas rapido que las fotos
  if (cerca > 0.35) {
    const q = 1.5;
    x.save();
    FOTOS.forEach((f, i) => {
      const lado = i % 2 ? 1 : -1;
      const sx = ANCHO / 2 + (f.x - c.x) * c.z * q + lado * (i % 3 === 1 ? 900 : 960);
      const sy = ALTO / 2 + (f.y - c.y) * c.z * q + (i % 2 ? 430 : 470);
      if (sx < -800 || sx > ANCHO + 800 || sy < -800 || sy > ALTO + 800) return;
      x.globalAlpha = lim((cerca - 0.35) / 0.4);
      if (i % 3 === 1) {
        const im = R[`esferaFuera${[0, 4, 2, 1, 3][i % 5]}`];
        x.drawImage(im, sx - im.width * 0.42, sy - im.height * 0.42, im.width * 0.84, im.height * 0.84);
      } else {
        const im = R[`ramaFuera${i % 4}`];
        x.save();
        x.translate(sx + lado * 130, sy + 200);
        x.rotate((-lado * 38 * Math.PI) / 180);
        x.drawImage(im, (-im.width / 2) * 0.8, -im.height * 0.8, im.width * 0.8, im.height * 0.8);
        x.restore();
      }
    });
    // discos de luz
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const wx = mezcla(-3600, 3600, azar(i * 3.1));
      const wy = mezcla(-1500, 5600, azar(i * 7.7 + 2));
      const p2 = 1.25 + azar(i + 50) * 0.6;
      const sx = ANCHO / 2 + (wx - c.x) * c.z * p2;
      const sy = ALTO / 2 + (wy - c.y) * c.z * p2;
      const borde = Math.max(lim((Math.abs(sx - ANCHO / 2) - 560) / 260), lim((Math.abs(sy - ALTO / 2) - 430) / 120));
      if (sx < -200 || sx > ANCHO + 200 || sy < -200 || sy > ALTO + 200 || borde <= 0) continue;
      const r = 34 + azar(i * 1.9) * 74;
      x.globalAlpha = borde * lim(L) * (0.24 + 0.2 * Math.sin(t * 1.4 + i * 2.3)) * cerca;
      x.drawImage(R.disco, sx - r, sy - r, r * 2, r * 2);
    }
    x.restore();
  }
};

/* ---------------------------------------------------------------- */
/* Sala de apertura                                                  */
/* ---------------------------------------------------------------- */

const pintarApertura = (x: CanvasRenderingContext2D, R: Recursos, t: number) => {
  const e = tramo(t, T.zambullida - 0.5, T.primera - 0.15, Easing.in(Easing.cubic));
  const esc = (1.02 + 0.011 * t) * Math.exp(e * 1.9);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  cubrir(x, R.sala, esc, 0, 0, 0.735, 0.4);
  // la profundidad de campo se cierra mientras se leen los titulos y al entrar al arbol
  const suave = Math.max(0.78 * tramo(t, 0.7, 2.0), 0);
  x.globalAlpha = suave;
  cubrir(x, R.salaSuave, esc, 0, 0, 0.735, 0.4);
  x.globalAlpha = tramo(t, T.zambullida - 0.1, T.zambullida + 0.6);
  cubrir(x, R.salaBokeh, esc, 0, 0, 0.735, 0.4);
  x.globalAlpha = 1;
  x.fillStyle = 'rgba(16,8,4,.12)';
  x.fillRect(0, 0, ANCHO, ALTO);
};

/* ---------------------------------------------------------------- */
/* Fotograma                                                         */
/* ---------------------------------------------------------------- */

const nieve = (x: CanvasRenderingContext2D, R: Recursos, t: number) => {
  const c = camara(Math.max(t, T.primera));
  const fuerza = 0.75 + 0.25 * tramo(t, T.cierre, T.cierre + 1.5);
  for (let i = 0; i < 120; i++) {
    const p = azar(i * 5.3);
    const r = 2.2 + p * p * 11;
    const v = 34 + p * 105;
    const par = 0.05 + p * 0.22;
    const W = ANCHO + 120;
    const H = ALTO + 120;
    const sx = azar(i * 9.1) * W + Math.sin(t * (0.5 + p) + i) * 34 - c.x * par * Math.min(c.z, 1);
    const sy = azar(i * 2.7) * H + t * v - c.y * par * Math.min(c.z, 1);
    x.globalAlpha = (p > 0.85 ? 0.3 : 0.62) * fuerza * (0.7 + 0.3 * Math.sin(t * 2 + i * 1.3));
    x.drawImage(R.copo, (((sx % W) + W) % W) - 60 - r, (((sy % H) + H) % H) - 60 - r, r * 2, r * 2);
  }
  x.globalAlpha = 1;
};

const destellos = (x: CanvasRenderingContext2D, R: Recursos, t: number, t0: number, ox: number, oy: number, n: number) => {
  const u = t - t0;
  if (u < 0 || u > 2.6) return;
  x.save();
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = azar(i * 3.3 + t0) * TAU;
    const vel = 260 + azar(i * 8.1 + t0) * 1150;
    const fr = (1 - Math.exp(-u * 2.3)) / 2.3;
    const sx = ox + Math.cos(a) * vel * fr * 1.5;
    const sy = oy + Math.sin(a) * vel * fr + 90 * u * u;
    const vida = 1.1 + azar(i + 7) * 1.5;
    if (u > vida) continue;
    const r = (7 + azar(i * 1.7) * 17) * (1 - (u / vida) * 0.6);
    x.globalAlpha = (1 - u / vida) * (0.55 + 0.45 * Math.sin(t * 17 + i * 5));
    x.drawImage(R.halo, sx - r * 2.4, sy - r * 2.4, r * 4.8, r * 4.8);
  }
  x.restore();
};

let suma: readonly [HTMLCanvasElement, CanvasRenderingContext2D] | null = null;

export const pintar = (x: CanvasRenderingContext2D, R: Recursos, frame: number) => {
  const t = frame / FPS;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-over';
  x.imageSmoothingQuality = 'high';
  x.filter = 'none';

  const entra = tramo(t, T.primera - 1.15, T.primera - 0.55);
  if (entra < 1) pintarApertura(x, R, t);
  if (entra > 0) {
    // obturador de 180 grados: varias muestras cuando la camara viaja rapido
    const a = camara(t - 0.25 / FPS);
    const b = camara(t + 0.25 / FPS);
    const z = (a.z + b.z) / 2;
    const px = Math.hypot(a.x - b.x, a.y - b.y) * z + Math.abs(Math.log(a.z / b.z)) * 900;
    const n = Math.round(lim(px / 5, 1, 12));
    if (n === 1 && entra === 1) {
      pintarMundo(x, R, t);
    } else {
      suma = suma ?? lienzo(ANCHO, ALTO);
      const [cv, s] = suma;
      s.imageSmoothingQuality = n > 2 ? 'low' : 'high';
      if (entra < 1) {
        s.setTransform(1, 0, 0, 1, 0, 0);
        pintarMundo(s, R, t);
        x.globalAlpha = entra;
        x.drawImage(cv, 0, 0);
      } else {
        for (let k = 0; k < n; k++) {
          pintarMundo(s, R, t + ((k + 0.5) / n - 0.5) * (0.5 / FPS));
          x.setTransform(1, 0, 0, 1, 0, 0);
          x.globalAlpha = 1 / (k + 1);
          x.drawImage(cv, 0, 0);
        }
      }
      x.globalAlpha = 1;
    }
  }

  x.setTransform(1, 0, 0, 1, 0, 0);
  // resplandor al entrar al arbol y al encenderse las luces
  const paso = Math.exp(-Math.pow((t - (T.primera - 0.85)) / 0.42, 2)) * 0.6;
  const luz = t > T.encendido - 0.12 ? 0.42 * Math.exp(-Math.max(0, t - T.encendido) * 3.1) * tramo(t, T.encendido - 0.12, T.encendido) : 0;
  const est = t > T.estrella - 0.1 ? 0.25 * Math.exp(-Math.max(0, t - T.estrella) * 2.4) * tramo(t, T.estrella - 0.1, T.estrella) : 0;
  const dest = paso + luz + est;
  if (dest > 0.01) {
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = lim(dest);
    x.drawImage(R.haloGrande, -ANCHO * 0.35, -ALTO * 0.9, ANCHO * 1.7, ALTO * 2.8);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
  destellos(x, R, t, T.encendido, ANCHO / 2, ALTO / 2, 90);
  destellos(x, R, t, T.estrella, ANCHO / 2 - ESTRELLA.dx, ALTO / 2 - 60, 80);
  destellos(x, R, t, T.cierre + 0.1, 520, 470, 60);
  nieve(x, R, t);

  // vineta y fundidos
  const g = x.createRadialGradient(ANCHO / 2, ALTO / 2, 520, ANCHO / 2, ALTO / 2, 1180);
  g.addColorStop(0, 'rgba(10,5,3,0)');
  g.addColorStop(1, 'rgba(10,5,3,.46)');
  x.fillStyle = g;
  x.fillRect(0, 0, ANCHO, ALTO);
};

export {ARBOL};
