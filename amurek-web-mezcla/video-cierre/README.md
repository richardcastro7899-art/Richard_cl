# Cierre de videos AMUREK (Remotion)

Animación de cierre para videos y reels, con la línea gráfica «Neurona»:
la chispa menta se enciende y suelta un pulso por la trama; sus puntos viajan y forman
el isotipo en trama; la trama se cierra en el trazo exacto; el isotipo pasa a ser la «a»
y la chispa viaja hasta el punto final escribiendo «amurek.» en trama.
Luego entran la frase «Donde tu idea encuentra forma.» y AMUREK.COM, con el terreno de puntos abajo.

- `CierreHorizontal`: 1920 × 1080, 7 s, 30 cuadros por segundo.
- `CierreVertical`: 1080 × 1920, 7 s, 30 cuadros por segundo.
- Videos listos en `videos/`. Todo el diseño está en `src/Composition.tsx`.

Para verlo y editarlo: `npm i` y luego `npx remotion studio`.

Para exportar:

    npx remotion render CierreHorizontal videos/amurek-cierre-horizontal.mp4 --codec=h264 --crf=16
    npx remotion render CierreVertical videos/amurek-cierre-vertical.mp4 --codec=h264 --crf=16

En la nube hay que agregar `--browser-executable` con la ruta del Chromium instalado.
