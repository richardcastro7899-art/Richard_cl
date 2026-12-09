# Ronda 11 · Un solo fondo animado y contraste entre secciones

Diciembre de 2026. Esta ronda responde a dos observaciones del usuario:

- La entrada, el fondo de «Ideas en movimiento» y el cierre no se sentían de la misma familia que la portada y Servicios.
- Algunas secciones seguidas no se distinguían entre sí: Servicios con Proceso, y Equipo, Clientes, Planes y Preguntas.

## Lo que encontramos en la investigación

### Referencias visuales del mapa de curvas de nivel

- El estilo de «curvas de nivel» (líneas topográficas) se usa mucho en identidades y fondos de portada de agencias.
  - Funciona sobre negro, con líneas finas y separadas: se ve técnico y elegante a la vez.
  - Ejemplos revisados: el artículo «Topographic Line Art with WebGL» de Dietcode y el ejemplo de topografía fractal de Motion.
  - En Framer hay componentes como «Contour Field Shader» y «Topographic Contour», pensados para portadas y webs de agencias.
- **Cómo se dibuja bien:** la dificultad técnica es que las líneas salgan finas y parejas, sin dientes.
  - La técnica recomendada mide cuánto cambia el mapa en cada pixel y con eso dibuja todas las líneas del mismo grosor.
  - Donde las curvas se juntan tanto que se volverían una mancha, se desvanecen.
  - Es lo que ya usaba Servicios y ahora usa todo el mapa.
- **Buenas prácticas** que repiten los componentes revisados: pausarse cuando no se ve y respetar a quien pide menos movimiento.

### Branding y línea gráfica en la web

- Las guías de marca actuales tratan el movimiento como parte de la identidad, con sus propias reglas. La pregunta no es solo qué se mueve, sino cómo y por qué. Ejemplos publicados: GitHub, GitLab y Forrester.
- **Un mismo recurso, con reglas fijas, en todos los puntos de contacto.** Webflow empezó por revisar dónde aparecía el movimiento en su web, videos y anuncios, y después fijó reglas para todos.
- **Moderación:** el movimiento debe servir a una función o a una emoción, nunca estar solo porque se puede.

### Composición y ritmo entre secciones

- **Ritmo alterno:** alternar bloques claros y oscuros es una forma reconocida de marcar el paso en páginas largas. La constancia ordena y la variación guía la vista hacia abajo (McGill, kit de diseño web).
- **Una pequeña variación** evita que la alternancia se vuelva mecánica. Aquí la dan los pares que cuentan una sola idea: video y reels, proyectos y cifras.
- **Gestalt:**
  - Lo que está cerca se lee como una sola cosa (proximidad).
  - Lo que comparte un área de color se lee como un grupo (región común).
  - Por eso dos secciones seguidas del mismo color parecían una sola. Cambiar el fondo marca el cambio de tema sin necesidad de adornos.
- **Footer con llamada final:** las agencias usan el cierre como una última invitación, a menudo oscuro, sobrio y unido al footer.

## Qué cambió

### Un solo fondo animado: el mapa de actividad

El mismo mapa de Servicios, con el mismo trazo, ahora cuenta la historia de la chispa en todas las secciones oscuras. Cada vez hace algo distinto:

- **Entrada:**
  - «Todo empieza con una chispa»: negro y un solo punto menta, con sus primeras curvas.
  - «Una idea se conecta con otra»: las curvas se abren como ondas y aparece otra idea; sus curvas se unen.
  - «…y encuentra a las personas correctas»: aparecen más ideas y el mapa llena la pantalla.
  - «Así nace una marca que se recuerda»: todas se juntan en una sola, más grande y tranquila.
  - Al entrar, el mapa se abre hacia la chispa y se desvanece sobre el humo de la portada, sin corte. Ya no hay luz blanca.
- **Ideas en movimiento:** las curvas rodean el video como el agua a una piedra. Cuando el video llega a su lugar en la frase, una sola onda recorre el mapa.
- **Servicios:** igual que antes. La atención junta las curvas y las enciende en menta.
- **Cierre:** pasa de menta a tinta.
  - Todas las curvas se juntan en la chispa, que queda en el claro entre el título y la lista. En el teléfono queda bajo el texto.
  - Al bajar, la chispa desciende hacia el footer y el mapa se apaga en la tinta, que sigue sin corte en el footer.
- **Marca de agua** (Qué hacemos y Equipo): en lugar de la neurona dibujada, hay unas pocas curvas del mismo mapa alrededor del punto de la marca. Se dibujan una vez y dejan un claro alrededor del texto.

La portada se queda como está: su humo gris y el mapa comparten el mismo carácter, fluido, fino y sin color.

### Contraste entre secciones

Ahora la página alterna tinta y papel:

- **Tinta:** Portada
- **Papel:** Qué hacemos
- **Tinta:** Ideas en movimiento y Reels
- **Papel:** Proyectos y Cifras
- **Tinta:** Servicios
- **Papel:** Equipo
- **Tinta:** Proceso
- **Papel:** Clientes
- **Tinta:** Planes
- **Papel:** Preguntas
- **Tinta:** Cierre y footer

Estos son los cambios que lo hacen posible:

- **Equipo pasa antes de Proceso.** El recorrido queda así: qué hacemos, quiénes lo hacen, cómo trabajamos, qué dicen los clientes y cómo contratarnos.
- **Planes pasa a tinta,** con las mismas filas de Servicios. Las líneas son claras, los puntos y la línea del mouse son menta, y el botón «Quiero este plan» es claro.
- **Vuelve el espacio completo** arriba y abajo de cada sección. En la ronda 10 se había reducido.
- **Video y Reels** siguen juntos porque cuentan una sola idea. Ahora los separa una línea fina sobre la etiqueta «Reels y video».

## Verificación

- **Escritorio (1440×900):** cada paso de la entrada y su salida, el video con el mapa, Servicios, Planes en tinta, el cierre con la chispa y el footer.
- **Teléfono (390×844):** la entrada completa, Planes, el video, el cierre con la chispa bajo el texto y la marca de agua.
- **Control responsive** (skill responsive-check) en 375, 768, 1280 y 1920 px de ancho: sin desborde horizontal ni elementos fuera de la pantalla. Tablet revisada en capturas.
- **Versión quieta (`?still`):** la página completa alterna tinta y papel y no hay errores en la consola.
- No se probó en Safari ni en un teléfono real.

## Fuentes

- [Dietcode, «Topographic Line Art with WebGL»](https://dietcode.pages.dev/p/topographic)
- [Motion, ejemplo de topografía fractal con Three.js](https://motion.dev/examples/js-three-shader-topography)
- [Framer, «Contour Field Shader»](https://www.framer.com/marketplace/components/contour-field-shader/)
- [Framer, «Topographic Contour»](https://www.framer.com/community/marketplace/components/topographic-contour/)
- [Ricky Reusser, curvas de nivel en fragment shaders](https://rreusser.github.io/notebooks/adaptive-contouring-in-fragment-shaders)
- [Evan Wallace, rejilla con líneas suaves](https://www.madebyevan.com/shaders/grid/)
- [GitHub, principios de movimiento de marca](https://brand.github.com/motion/principles)
- [GitLab, movimiento en su sistema de diseño](https://design.gitlab.com/brand-design/motion)
- [Creative Boom, branding con movimiento](https://www.creativeboom.com/insight/how-to-do-motion-first-branding-better/)
- [Webflow, principios de diseño en movimiento](https://webflow.com/blog/motion-design-principles)
- [LottieFiles, el movimiento como comportamiento de marca](https://lottiefiles.com/blog/interviews/motion-is-brand-behavior-a-perspective-from-illos-ilenia-notarangelo)
- [McGill, ritmo en diseño web](https://mcgill.ca/web-services/resources/toolkits/digital-design-toolkit/design-principles/rhythm)
- [Figma, principios de la Gestalt](https://www.figma.com/resource-library/gestalt-principles/)
- [Toptal, la Gestalt en diseño de interfaces](https://www.toptal.com/designers/ui/gestalt-principles)
- [Webflow, ejemplos de footers](https://webflow.com/blog/website-footer-design-examples)
- [HubSpot, ejemplos de footers](https://blog.hubspot.com/website/website-footer)
