# MHORIZON · Navidad 2026

Video navideño con las fotos del año: 13 colgadas del árbol y una en la estrella, hecho con [Remotion](https://www.remotion.dev). Las fotos cuelgan como adornos de un árbol gigante: la cámara lo recorre foto por foto y al final se aleja y muestra el árbol completo.

| | |
|---|---|
| Formato | 16:9, 1920 × 1080 px, 30 fps |
| Duración | 81,5 s |
| Audio | «We Wish You a Merry Christmas», editado a la duración del video |
| Salida | `out/mhorizon-navidad-2026.mp4` (H.264 + AAC) |

## Cambiar textos, orden o fotos

- **Frases y títulos:** `src/datos.ts` (`TEXTOS` y `RECORRIDO`).
- **Posición y tamaño de cada foto en el árbol:** `src/mundo.json`.
- **Reemplazar una foto:** guardar la nueva como `<número>.jpg` y volver a generar los marcos con
  `python3 herramientas/marcos.py <carpeta_fotos> src/mundo.json public/fotos`.
- **Foto de la estrella:** `python3 herramientas/estrella_foto.py <foto.jpg> public/fotos/estrella.webp`. El centro, el radio y el contorno del gorro están medidos sobre la foto actual; con otra foto hay que ajustarlos en el script, igual que `LUCES_FOTO` en `src/escena.ts`.

Cada llegada de cámara cae en un compás del villancico (`src/tiempos.json`), así que conviene mover los pulsos de `RECORRIDO` de 3 en 3.

## Fotos y video fuera del repositorio

`public/fotos/` y `out/*.mp4` están en `.gitignore` porque este repositorio es público y las fotos muestran a personas del equipo. Para volver a generar el video desde un clon, hay que guardar las 13 fotos originales como `1.jpg` … `13.jpg` y la de la estrella aparte, y ejecutar `herramientas/marcos.py` y `herramientas/estrella_foto.py` como se indica arriba.

## Uso

```bash
npm install
npm run studio   # previsualización
npm run render   # exporta el MP4 a out/
```

Si Remotion no puede descargar su navegador, añade `--browser-executable=/ruta/a/chrome-headless-shell`.

## Créditos y licencias

- **Música:** «We Wish You a Merry Christmas», Kevin MacLeod ([incompetech.com](https://incompetech.com)), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). La licencia pide dar crédito aunque el uso no sea comercial. El video no lo muestra, así que debe ir en el texto con el que se comparta. La pista fue recortada y se le añadió reverberación al final.
- **Sala y abeto:** [Poly Haven](https://polyhaven.com) (Christmas Photo Studio 01, Fir Sapling), CC0.
- **Tipografías:** Style Script, La Belle Aurore, Fraunces y Red Hat Display, SIL OFL 1.1.
- **Logotipo:** reconstruido a partir de las tazas de las fotos (`Marca` en `src/Titulos.tsx`). Conviene sustituirlo por el archivo oficial.

`herramientas/` guarda los scripts con los que se generaron los marcos, la sala, el árbol y la música.

El MP4 que sale de Remotion pesa unos 150 MB. Las copias de entrega se generan con FFmpeg: 1080p para presentar y `-whatsapp.mp4` a 720p, por debajo de los 16 MB que admite WhatsApp como video.
