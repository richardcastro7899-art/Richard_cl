import mundo from './mundo.json';
import tiempos from './tiempos.json';

export const FPS = 30;
export const ANCHO = 1920;
export const ALTO = 1080;
export const DURACION = Math.round(81.5 * FPS);

/** Segundo del video en que cae un pulso del villancico (los compases son de 3 pulsos). */
export const pulso = (i: number): number => (tiempos.compas as Record<string, number>)[String(i)];
export const ACORDE_FINAL = tiempos.acordeFinal;

/* ---------------------------------------------------------------- */
/* TEXTOS: se editan aqui                                            */
/* ---------------------------------------------------------------- */

export const TEXTOS = {
  apertura: 'Navidad 2026',
  idea: ['Este año, los adornos', 'somos nosotros'],
  gracias: ['Gracias por hacer', 'brillar este año'],
  cierre: 'Feliz Navidad',
  deseo: 'y un 2027 lleno de momentos juntos',
};

/** Orden de recorrido, frase manuscrita y pulso musical en que la camara llega a cada foto. */
export const RECORRIDO: Array<{id: number; frase: string; pulso: number}> = [
  {id: 8, pulso: 64, frase: 'Empezamos el año compartiendo la rosca'},
  {id: 10, pulso: 76, frase: 'Hubo almuerzos que se hicieron sobremesa'},
  {id: 13, pulso: 88, frase: 'y mesas para todos'},
  // entrada fuerte de la orquesta: se encienden las luces
  {id: 9, pulso: 97, frase: '¡Y llegaron los cumpleaños!'},
  {id: 6, pulso: 106, frase: 'Con selfie obligatoria'},
  {id: 5, pulso: 115, frase: 'Con globos, girasoles y pastel'},
  {id: 3, pulso: 124, frase: 'Primero, la foto formal'},
  {id: 7, pulso: 133, frase: 'y después, la de verdad'},
  {id: 11, pulso: 142, frase: 'Y sumamos más y más cumpleaños'},
  {id: 12, pulso: 151, frase: 'y todos cerca para celebrarlo'},
  {id: 4, pulso: 160, frase: 'La fiesta también salió de la oficina'},
  {id: 2, pulso: 241, frase: 'Mostramos lo que hicimos'},
  {id: 1, pulso: 253, frase: '¡Y brindamos por todo lo logrado!'},
];

/* ---------------------------------------------------------------- */
/* Momentos clave (segundos)                                         */
/* ---------------------------------------------------------------- */

export const T = {
  apertura: pulso(49),
  idea: pulso(55),
  zambullida: pulso(61) - 0.35,
  primera: pulso(64),
  encendido: pulso(97),
  estrella: pulso(268),
  gracias: pulso(268) + 0.35,
  alejar: pulso(277),
  cierre: pulso(289),
  deseo: pulso(295),
  marca: pulso(301),
};

export type Foto = {id: number; x: number; y: number; w: number; h: number; W: number; H: number; giro: number; frase: string; llega: number; zoom: number};

const m = mundo.marco;
export const FOTOS: Foto[] = RECORRIDO.map((r) => {
  const f = mundo.fotos.find((q) => q.id === r.id)!;
  const [w, h] = f.foto;
  const W = w + 2 * m.lado;
  const H = h + m.arriba + m.abajo;
  return {id: r.id, x: f.x, y: f.y, w, h, W, H, giro: f.giro, frase: r.frase, llega: pulso(r.pulso), zoom: Math.min(985 / H, 1.1)};
});
export const MARCO = m;
export const ARBOL = mundo.arbol;
/** El radio crece respecto al del arbol para que la foto del centro se vea bien. */
export const ESTRELLA = {...mundo.estrella, r: mundo.estrella.r * 1.27, dx: 470};
