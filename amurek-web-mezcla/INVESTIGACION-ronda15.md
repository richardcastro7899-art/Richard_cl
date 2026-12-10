# Ronda 15 · Una sola textura: la trama de puntos

Diciembre de 2026. La pregunta del usuario después de la ronda 14:

- ¿Las animaciones WebGL, la animación 2D y el resto de la línea gráfica de los fondos se sienten de una misma línea?
  Si no, ¿qué recomiendo, sin que se vuelva repetitivo y teniendo en cuenta también el cierre?
- Después: «todo debería tener la misma textura». ¿La de puntos o polvo es la mejor?
- Y el pedido: implementar todo lo recomendado, recordar lo investigado y buscar más referencias con esa textura.

## El diagnóstico

No del todo. Cada fondo estaba bien hecho por separado, pero juntos eran cuatro «materiales» distintos:

- **luz en 3D** en la entrada (puntos que brillan con profundidad);
- **humo liso** en la portada (el original de amurek.com);
- **líneas de grabado** en el mapa de actividad y en el relieve;
- **trama de imprenta** en el cierre.

Además:

- había un corte entre la entrada (puntos) y la portada (humo);
- los puntos del cierre eran unas diez veces más grandes que los demás;
- cada sección se movía a su manera;
- la menta aparecía sin una regla clara.

## La respuesta: la trama de puntos

Sí, una sola textura, y la de puntos es la mejor para esta marca:

- **La marca es un punto.** La chispa es el punto del isotipo y el punto final de cada título.
- **Con puntos se hace todo.** Una fila de puntos es una línea; puntos de distinto tamaño son un tono; puntos sueltos
  son humo o polvo. Las mismas piezas sirven para el mapa, el relieve, el humo y el cierre sin que se parezcan.
- **Ya estaban.** La entrada y el cierre ya eran de puntos; solo faltaba ordenar el resto con la misma regla.
- **Imprenta y pantalla a la vez.** La trama viene del papel impreso (el cierre original de amurek.com) y en WebGL se
  vuelve viva. Se siente editorial y moderna al mismo tiempo, que es lo que el usuario pidió desde la ronda 10.
- **Es liviana.** Una trama se calcula en un solo paso del sombreador, sin miles de objetos.

La regla: **en reposo los puntos se ordenan en una trama fina; cuando algo pasa se sueltan como polvo; después
vuelven a su lugar.**

## El sistema (en `gl.js`)

- **La rejilla común:** trama hexagonal de 6 px (5 px en el teléfono), la misma en todos los fondos. El cierre usa el
  doble del paso: es el último escalón de la misma escala.
- **El terreno común:** un ruido muy lento debajo del mapa, del relieve y del borde de la trama del cierre. Así las
  tres comparten el mismo «suelo» aunque se vean distintas.
- **El nacimiento desde la chispa:** cada fondo aparece desde un punto menta real de la página: el título (servicios,
  portada sin entrada), el centro del video, la idea del proceso o el punto del botón del cierre. Un frente se abre
  desde ahí a 360 px por segundo.
- **El pulso:** el frente lleva un anillo menta, el mismo en todas las secciones. En el video, servicios, el proceso y
  el cierre vuelve a pasar cada ~19 s; en servicios también al cambiar de servicio.
- **Dos pasadas:** el dibujo (el humo, la densidad de la constelación) se calcula en una textura pequeña y la trama lo
  lee en el centro de cada punto. Es la técnica de Maxime Heckel y de los sombreadores de Paper.

## Sección por sección

- **Entrada, «la constelación».** Los mismos pasos y el mismo isotipo exacto de la ronda 14. Cuando los puntos están
  quietos se ordenan en la trama común (la chispa, los grupos y el isotipo se leen como una imagen impresa); mientras
  viajan, bajo el cursor o al nacer, se sueltan como polvo de luz. Al entrar, la portada nace del mismo punto. Es lo
  que hacen los componentes «Halftone Image Hover» y «Halftone 3D Logo» de Framer: la trama se deshace y se rehace.
- **Portada, «humo de puntos».** El humo original de amurek.com (aprobado) dibujado con la trama: donde es denso los
  puntos crecen y se aclaran; donde es fino quedan pequeños y grises. Ya no hay corte con la entrada. Referencia:
  «Halftone Ambient» de Framer y la identidad de Libre Graphics Meeting 2026, con trama en tiempo real.
- **Video y servicios, «el mapa».** Las mismas curvas de nivel, ahora como líneas de puntos (un mapa impreso en
  trama). Suaves, para que se lean los servicios. Referencia: la rejilla de puntos sutil de Codrops (2024).
- **Proceso, «el relieve».** Cada línea del paisaje es una fila de puntos; los puntos crecen donde la luz pega de
  frente. Nace desde la idea con el pulso. Sigue siendo el único fondo con altura.
- **Marca de agua.** Los tres arcos son punteados con el mismo paso.
- **Cierre, «la trama».** La misma rejilla con el doble del paso y puntos más pequeños que en la ronda 14; el borde
  sale del terreno común y el pulso nace del punto del botón «Cotiza tu proyecto». La lupa del cursor se queda.

## El ritmo

Fuerte en la entrada y la portada, suave en el video, servicios y la marca de agua, medio en el proceso, fuerte otra
vez en el cierre. Es lo que recomiendan los artículos de branding con movimiento de 2026: una sola firma de movimiento
(aquí, el pulso menta que nace de la chispa) que se repite con distinta intensidad, en vez de un efecto por sección.
Pictoplasma 2026 lo resume bien: dos puntos constantes bastan para darle cara a toda una identidad.

## Lo que no cambia

Las fotos y su filtro, los textos, el orden de las secciones, la tipografía, los colores y el sistema editorial de la
ronda 10. Planes sigue sin fondo. Se respetan `prefers-reduced-motion` y `?still` (todo aparece ya nacido, sin pulsos).

## Fuentes

Nuevas en esta ronda:

- Libre Graphics Meeting 2026, actualización de diseño (trama en tiempo real como identidad):
  https://libregraphicsmeeting.org/2026/news/2026-02-19_0001-design-update/
- Framer, Halftone Ambient: https://www.framer.com/marketplace/components/halftone-ambient
- Framer, Halftone 3D Logo: https://www.framer.com/marketplace/components/halftone-3d-logo/
- Framer, Halftone Image Hover (los puntos se dispersan y se rehacen):
  https://www.framer.com/marketplace/components/halftone-image-hover/
- Codrops, fondo sutil de rejilla de puntos con sombreadores:
  https://tympanus.net/codrops/2024/10/31/how-to-code-a-subtle-shader-background-effect-with-react-three-fiber/
- Codrops, partículas interactivas: https://tympanus.net/codrops/?p=37503
- Codrops, Dash Creative (julio de 2026):
  https://tympanus.net/codrops/2026/07/21/magnetic-commerce-building-the-dash-creative-website/
- Awwwards, video con distorsión de trama:
  https://www.awwwards.com/inspiration/video-with-halftone-distortion-shaders
- Creative Boom, Pictoplasma 2026 (dos puntos constantes):
  https://www.creativeboom.com/work/how-two-simple-dots-gave-pictoplasma-a-face-after-20-years-of-neutral-design/
- Creative Boom, branding con movimiento primero:
  https://www.creativeboom.com/insight/how-to-do-motion-first-branding-better/

De rondas anteriores, que siguen valiendo:

- Maxime Heckel, «Shades of Halftone»: https://blog.maximeheckel.com/posts/shades-of-halftone/
- Paper Shaders, Halftone Dots: https://shaders.paper.design/halftone-dots
- Codrops, sombreador de tramado en tiempo real:
  https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/
- Codrops, «Mineral Collection» (noviembre de 2026): https://tympanus.net/codrops/2026/11/03/mineral-collection/
