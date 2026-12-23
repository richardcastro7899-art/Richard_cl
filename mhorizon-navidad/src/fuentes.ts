import {staticFile} from 'remotion';

export const TITULO = 'Style Script MH';
export const TINTA = 'La Belle Aurore MH';
export const TEXTO = 'Fraunces MH';
export const MARCA = 'Red Hat Display MH';

const ARCHIVOS: Array<[string, string]> = [
  [TITULO, 'StyleScript.ttf'],
  [TINTA, 'LaBelleAurore.ttf'],
  [TEXTO, 'Fraunces.ttf'],
  [MARCA, 'RedHatDisplay-500.ttf'],
];

// Fuentes locales: el render no depende de la red.
export const cargarFuentes = () =>
  Promise.all(
    ARCHIVOS.map(([familia, archivo]) =>
      new FontFace(familia, `url(${staticFile(`fuentes/${archivo}`)})`).load().then((f) => document.fonts.add(f)),
    ),
  );
