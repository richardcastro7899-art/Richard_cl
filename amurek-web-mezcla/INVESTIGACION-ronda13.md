# Ronda 13 · El trazo del proceso, el cierre por escalones y saturación baja en todo

Diciembre de 2026. Las observaciones del usuario sobre la ronda 12:

- **Proceso** («Pensamos tu idea» y las demás etapas) repetía la entrada. Debía sentirse parte de la web, pero no
  ser igual. Además, los cambios de forma no eran coherentes: tenían que pasar de una forma a otra con movimiento.
- **Cierre:** las líneas del fondo que conecta con el footer eran tan finas que parecían interferencia. Pidió otra
  propuesta, con movimiento muy lento y leve.
- **Planes:** analizar si se deja, se quita o se rediseña su fondo.
- **Filtro:** un poco menos brillante, con la saturación de las imágenes igual de baja.
- **Toda la página:** volver a revisar qué añadir, modificar o mover.

## Proceso: «el trazo»

- **Qué es.** Una sola línea en papel que dibuja, como el lápiz de un diseñador, y cambia de forma con cada etapa:
  - rodea la idea (el punto menta), como quien la encierra en un círculo en su libreta;
  - va de la idea a cada persona, una tras otra;
  - se cierra en el contorno exacto del isotipo, con anclas de diseño en sus esquinas; la idea crece hasta ser su
    punto;
  - se abre en una curva que despega de una base fina.
- **Por qué es distinto de la entrada.** La entrada es un fondo de cientos de curvas de nivel. El proceso es un
  dibujo de una sola línea, con su propio gesto. Comparte la paleta, el punto menta y el isotipo, así que sigue
  siendo la misma marca.
- **Cómo cambia de forma.** Es la técnica que recomiendan las herramientas de transformación de formas (flubber,
  KUTE.js, Remotion, el script de D3 de araker):
  - las dos figuras se miden en el mismo número de puntos (aquí 720), repartidos a lo largo de la línea;
  - se empareja cada punto con el más cercano de la figura siguiente; en una figura cerrada se busca también por
    dónde empezarla y en qué sentido recorrerla.
  - Así cada punto viaja a su lugar en vez de fundirse un dibujo con otro, que era lo que se veía mal en la ronda
    12. Los puntos salen uno detrás de otro y giran apenas alrededor de la idea, así la línea fluye a su nueva forma.
- **El isotipo.** Las esquinas del isotipo caen exactamente en un punto, para que quede recto y limpio.
- **El logo como línea.** Las guías de animación de logos coinciden en que, si la marca es una línea, se anima
  dibujando la línea, y en que el trazo que se une para formar la marca va bien con logos geométricos o de contorno
  (Moonbeam, Vistaprint).
- **Referencias de cambio de forma con el scroll.** Codrops, los ejemplos de morphing en SVG de Awwwards y MorphField.

## Cierre: «escalones de menta»

- **Qué es.** Bajo el texto, la menta baja al footer en pocas bandas anchas (de cuatro a siete). Cada banda deja ver
  un poco más de tinta que la anterior, hasta que queda solo la tinta del footer.
- **Por qué.** Las líneas finas de la ronda 12 vibraban como una pantalla con interferencia. Un degradado por
  escalones, de los carteles, tiene bandas tan pocas y tan anchas que no vibran. El tono sale del ancho de cada banda
  y no de un difuminado, que es la regla de la línea. Fuentes:
  - Frontend Masters, sobre degradados con un número fijo de pasos;
  - CSS-Tricks y LogRocket, sobre franjas de color sólido frente a degradados;
  - el componente Gradient Footer de Framer, sobre el paso al footer.
- **Movimiento.** Los bordes ondulan apenas (unos 4 px) y muy despacio. No reaccionan al cursor.
- **Otra opción que queda pendiente.** La «cortina»: el cierre sube y deja ver el footer, que está fijo debajo
  (Framer Academy, Motion). Se descartó por ahora porque cambia cómo se mueve la página al final, no solo el fondo.

## Planes: sin fondo

- Las guías de páginas de precios insisten en lo mismo: claridad, que se vean las diferencias de un vistazo y una
  estructura visual constante con el resto (HubSpot, Eleken, Branded Agency).
- El fondo de la ronda 12 pasaba cerca de los textos. Planes ya tiene su forma de destacar un plan, la línea menta y
  el punto. Por eso se quitó el fondo:
  - en el teléfono, el plan que llega al centro de la pantalla recibe ese mismo gesto;
  - el botón flotante «Cotiza tu proyecto» se esconde mientras Planes se ve, porque tapaba el texto y repetía la
    acción de cada plan.

## Filtro y saturación baja en toda la página

- **El filtro** quedó un poco menos brillante: luces y medios tonos más bajos, y la foto aporta el 32 % en vez del
  38 %. La saturación sigue al 15 %. Se comprobó lado a lado con el de la ronda 12.
- **Al revisar la página entera** apareció algo que iba en contra del pedido: en el teléfono, el servicio al centro
  se mostraba a todo color, y en los reels la pieza del centro también (en el teléfono y en la computadora). Ahora:
  - todo lleva el filtro;
  - el color real aparece solo al elegir con el mouse, como en el resto de la web.

## Lo que se revisó y no cambia

- Portada, «Qué hacemos», el video, Proyectos, Cifras, Equipo, Clientes, Preguntas y el footer siguen bien dentro
  de la línea. No hubo errores en consola ni desborde horizontal.
- **Pendiente antes de publicar:**
  - las opiniones y los nombres del equipo son de referencia (salvo Richard Castro);
  - `assets/ref/` tiene imágenes y videos de terceros sin licencia para la web publicada.

## Fuentes

- Codrops, «On-Scroll Shape Morph Animations»: <https://tympanus.net/codrops/2023/11/16/on-scroll-shape-morph-animations>
- Codrops, «On-Scroll Morphing Background Shapes»: <https://tympanus.net/codrops/2017/05/23/on-scroll-morphing-background-shapes/>
- Awwwards, morphing en SVG: <https://www.awwwards.com/inspiration/svg-morphing-studio-bauhaus>
- MorphField (Framer): <https://www.framer.com/community/marketplace/components/morphfield/>
- Remotion, interpolar trazos: <https://www.remotion.dev/docs/paths/interpolate-paths>
- KUTE.js, transformar SVG: <https://thednp.github.io/kute.js/svgMorph.html>
- araker, transformar formas con D3: <https://github.com/araker/svg_morph>
- Moonbeam, ejemplos de animación de logos: <https://www.moonb.io/blog/logo-animation-examples>
- Vistaprint, cómo animar un logo: <https://www.vistaprint.com/hub/how-to-animate-a-logo>
- Frontend Masters, degradados por escalones: <https://frontendmasters.com/blog/step-gradients-with-a-given-number-of-steps/>
- CSS-Tricks, franjas con degradados: <https://css-tricks.com/?p=306104>
- LogRocket, franjas y degradados: <https://blog.logrocket.com/?p=172166>
- Gradient Footer (Framer): <https://www.framer.com/marketplace/components/gradient-footer/>
- Framer Academy, footer que se descubre: <https://www.framer.com/academy/lessons/fixed-footer-reveal>
- Motion, footer que se descubre: <https://motion.dev/ui/components/footer-reveal>
- HubSpot, buenas prácticas de páginas de precios: <https://blog.hubspot.com/marketing/best-practices-pricing-page>
- Eleken, diseño de páginas de precios: <https://www.eleken.co/blog-posts/saas-pricing-page-design-8-best-practices-with-examples>
- Branded Agency, diseño de páginas de precios: <https://brandedagency.com/blog/pricing-page-design>
- nk.studio: la captura del usuario, referencia del filtro desde la ronda 12.
