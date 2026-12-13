# Cierre de videos AMUREK (Remotion)

Animación de cierre para videos y reels, con la línea gráfica «Neurona», en versión editorial.
Es un solo plano que se abre: la chispa menta se enciende y suelta un pulso por la trama;
sus puntos viajan y forman el isotipo en trama, que se cierra en el trazo exacto. La cámara
se aleja y el isotipo resulta ser la «a» de una lámina editorial (reglas de puntos y etiquetas
en monoespaciada, como el manual). La chispa viaja al punto final escribiendo «amurek.»;
al llegar, su pulso hace nacer el humo de puntos. Luego la frase y el pie.

Sonido: `public/sonido/cierre.wav`, sintetizado con `herramientas/sonido.py`
(`python3 -I herramientas/sonido.py`), con los mismos tiempos de la animación. No usa muestras de terceros.

- `CierreHorizontal`: 1920 × 1080, 8 s, 30 cuadros por segundo.
- `CierreVertical`: 1080 × 1920, 8 s, 30 cuadros por segundo.
- Videos listos en `videos/`. Todo el diseño está en `src/Composition.tsx`.

Para verlo y editarlo: `npm i` y luego `npx remotion studio`.

Para exportar:

    npx remotion render CierreHorizontal videos/amurek-cierre-horizontal.mp4 --codec=h264 --crf=16 --audio-bitrate=320k
    npx remotion render CierreVertical videos/amurek-cierre-vertical.mp4 --codec=h264 --crf=16 --audio-bitrate=320k

En la nube hay que agregar `--browser-executable` con la ruta del Chromium instalado.
