# Ronda 10 · Investigación y una sola línea gráfica

Diciembre de 2026. Análisis de la entrada inmersiva y del home, sección por sección, y una investigación sobre diseño web para agencias creativas premium. Al final están los cambios aplicados y las fuentes.

## La idea en una frase

El home tenía buenas piezas, pero cada sección hablaba con su propio acento: unas con números, otras con tarjetas, otras con botones distintos. Una agencia premium se reconoce porque **todo sale de la misma mano**. Por eso esta ronda no agrega efectos nuevos: ordena lo que ya existe bajo un solo sistema editorial.

## Lo que aprendimos de la investigación

### nk.studio y las agencias editoriales que se sienten caras

Revisé nk.studio, Locomotive, BASIC/DEPT® y Unseen Studio, y leí guías sobre webs de agencias y de marcas de lujo. Coinciden en lo siguiente:

- **Un recurso de marca que se repite siempre igual.** En nk.studio cada título grande termina en un punto de su color de marca («Move the needle.», «Build clarity.», «Empower brands.»). Es una sola idea gráfica, repetida con disciplina, que hace que todo parezca de la misma familia. AMUREK ya tiene ese recurso: el punto menta del logo.
- **Tipografía grande y pocas cosas a la vez.** El lujo está en el espacio vacío, la letra grande y las líneas finas, no en los efectos.
- **Etiquetas pequeñas y sobrias.** Una marca mínima (en nk.studio, una barra «/») y un texto corto en mayúsculas pequeñas. Sin numerar las secciones.
- **Un solo tipo de enlace secundario:** texto subrayado con una flecha corta («SEE OUR IMPACT →»). Los botones llenos se reservan para la acción principal.
- **Listas con líneas finas, sin tarjetas.** Servicios, planes, preguntas y cifras se leen como filas de una revista, separadas por una línea de un pixel.
- **Paneles que alternan claro y oscuro** con el mismo margen izquierdo, para que el ojo siempre sepa dónde empieza cada bloque.

### Composición visual

- **Un borde común.** Todo empieza en la misma línea izquierda: etiquetas, títulos, textos y botones. Así la página «respira» ordenada aunque cada sección sea distinta.
- **Una sola retícula para los encabezados.** Título grande a la izquierda (dos tercios) y párrafo corto a la derecha (un tercio), alineado abajo con el título.
- **Un solo ritmo vertical.** Las guías de sistemas visuales recomiendan pocos tamaños de espacio, siempre los mismos. Cuando dos secciones del mismo color van seguidas, se separan con un solo espacio, no con dos.
- **Una escala tipográfica corta.** El mismo tamaño para todos los títulos de sección, el mismo para los párrafos y la letra monoespaciada solo para etiquetas pequeñas.

### Cómo llevar la línea gráfica a la web

- La línea gráfica no es el adorno de cada sección, sino **las reglas que se repiten**: colores, el punto de la marca, la forma de los botones, el tipo de línea y el tipo de movimiento.
- Un recurso que aparece en un solo lugar se siente pegado. Un recurso que aparece en todas partes, siempre igual, se siente marca.
- **Un concepto por sección** (la neurona en la entrada y en «Ideas en movimiento», el mapa de actividad en Servicios, la chispa en el cierre), pero contado con el mismo idioma visual.

### WebGL y animación 2D

- **Con medida y con propósito:** pocos efectos, cada uno con una razón. Se pausan cuando salen de pantalla y tienen un tope de resolución en pantallas retina.
- **Nada vivo detrás del texto** sin un claro para leer.
- **Siempre hay una versión quieta** para quien pide menos movimiento en su sistema (`prefers-reduced-motion`) y con `?still`.
- **Movimiento de marca:** una sola curva de animación, tiempos algo lentos y entradas suaves. Lo que se mueve sirve para guiar la vista, no para decorar.

### Experiencia de usuario en el home de una agencia

- El orden que más se repite en las guías: mensaje principal, trabajo y resultados, servicios, cómo trabajan, equipo, opiniones, planes, preguntas y una llamada final clara.
- Menos botones repetidos: una acción principal por bloque y enlaces discretos para lo secundario.
- Las opiniones cerca de los planes, para dar confianza justo cuando el cliente decide.

## Diagnóstico y cambios, sección por sección

### Entrada inmersiva

- **Qué estaba mal:** la sombra de las letras de la frase se cortaba en rectángulos oscuros alrededor de cada palabra. El botón «Entrar» tenía una esquina distinta a los demás.
- **Qué cambió:** se quitó esa sombra y el botón usa la misma esquina que el resto de la web. La neurona y su recorrido siguen igual.

### Portada

- **Qué estaba mal:** el texto y los botones empezaban 12 px más a la izquierda que todas las demás secciones, y la tarjeta «Habla con un asesor» tampoco seguía el margen.
- **Qué cambió:** ahora todo sigue el borde común de la página, a la izquierda y a la derecha.

### Qué hacemos

- **Qué estaba mal:** no tenía etiqueta y el párrafo iba debajo del título, a diferencia de las demás secciones.
- **Qué cambió:** lleva su etiqueta «Qué hacemos», el título termina en el punto de la marca y el párrafo va a la derecha, como en las demás. La marca de agua ahora deja un claro alrededor del texto para que se lea limpio.

### Ideas en movimiento

- Se queda como está: aquí vive la neurona completa.

### Reels y video

- **Qué cambió:** suma la etiqueta «Reels y video» y el punto de la marca en el título.

### Proyectos

- **Qué estaba mal:** los proyectos llevaban números del (01) al (04) y el botón «Ver proyecto» tenía otra forma.
- **Qué cambió:** sin números. El botón tiene la misma forma que todos los botones de la web. La cortina de luz sigue igual.

### Cifras

- **Qué estaba mal:** las etiquetas llevaban «01 —», «02 —», etc.
- **Qué cambió:** sin números. Quedan la cifra, la línea fina, el punto de la marca al terminar y la etiqueta.

### Servicios

- **Qué estaba mal:** el encabezado tenía un diseño propio, distinto del resto. Cada servicio cerraba con dos botones en caja, que pesaban más que el contenido. El punto del título podía quedar solo en la línea siguiente.
- **Qué cambió:** el encabezado usa la misma retícula que las demás secciones. Cada servicio termina con un enlace subrayado con flecha («Cotizar branding →») y uno más discreto («Qué incluye»). El punto viaja siempre pegado a la última palabra.

### Proceso

- **Qué estaba mal:** en la última etapa, los rótulos de la gráfica aparecían antes que la gráfica.
- **Qué cambió:** ahora aparecen solo cuando la gráfica ya está dibujada.

### Equipo

- **Qué cambió:** el encabezado usa la retícula común. La marca de agua deja un claro alrededor del texto.

### Clientes

- **Qué estaba mal:** las opiniones eran tarjetas con foto y borde, otro idioma visual.
- **Qué cambió:** son citas editoriales. Cada una lleva una línea fina arriba, la frase en la tipografía de títulos, unas comillas en menta profunda y la firma en letra monoespaciada. Ya no hay tarjetas ni fotos de relleno.

### Planes

- **Qué estaba mal:** era el error más visible de la ronda anterior. Tenía otro diseño, con un número gigante «04 / 12» y columnas, que no se parecía a nada del resto.
- **Qué cambió:** ahora los planes son filas, con la misma gramática que Servicios y Proyectos:
  - a la izquierda, el nombre del plan y una frase;
  - al centro, lo que incluye, con puntos de la marca;
  - a la derecha, el botón «Quiero este plan» y una nota pequeña (por ejemplo «Ideal para algo puntual»).
- Al pasar el mouse, la línea de arriba se dibuja en menta profunda y aparece el punto al final del nombre. «¿No sabes cuál elegir?» cierra con un enlace subrayado y WhatsApp.

### Preguntas

- **Qué estaba mal:** las preguntas eran cajas y el bloque de la izquierda era una tarjeta.
- **Qué cambió:** son filas separadas por líneas finas, igual que Servicios y Planes. Entre Planes y Preguntas hay un solo espacio.

### Cierre y footer

- **Qué cambió:** las palomitas de la lista son ahora puntos de la marca, y todo sigue el borde común. En el footer, el campo y su botón usan las mismas esquinas que el resto.

## Las reglas del sistema (para no perderlas)

- **Etiqueta de sección:** un punto de 6 px y una palabra en monoespaciada mayúscula, sin números. El punto es menta profunda sobre papel y menta sobre tinta.
- **Títulos de sección:** todos del mismo tamaño, terminan en el punto de la marca y están a 18 px de su etiqueta.
- **Párrafo del encabezado:** a la derecha, en el último tercio, alineado abajo con el título, con el mismo tamaño y ancho en todas las secciones.
- **Filas con línea fina, sin tarjetas,** para servicios, planes, opiniones y preguntas.
- **Botones:**
  - Botón lleno solo para la acción principal, siempre con la misma esquina y el punto.
  - Para lo secundario, texto subrayado con una flecha corta.
- **Borde común:** todo empieza en la misma línea izquierda, en escritorio y en teléfono.
- **Un solo espacio entre secciones** del mismo color.
- **Nada numerado:** ni secciones, ni proyectos, ni cifras.

## Fuentes

- [nk.studio](https://nk.studio) y su [perfil en Awwwards](https://www.awwwards.com/nkdotstudio/)
- [W3 Awards, sobre nk.studio](https://www.w3award.com/?p=6854)
- [Locomotive](https://locomotive.ca), [BASIC/DEPT®](https://www.basicagency.com) y [Unseen Studio](https://unseen.co), revisadas en el navegador
- [Webflow, webs de marcas de lujo](https://webflow.com/blog/luxury-brand-websites)
- [Colorlib, ejemplos de webs de agencias creativas](https://colorlib.com/wp/creative-agency-website-examples/)
- [Hontran, webs premiadas de 2026](https://www.hontran.dev/blog/best-award-winning-websites-2026)
- [Unicorn Platform, portafolios de agencias en 2026](https://unicornplatform.com/blog/agency-portfolio-sites-in-2026/)
- [Font Awesome, cómo construir un sistema visual](https://blog.fontawesome.com/how-to-build-a-visual-design-system/)
- [Lullabot, ritmo y proporción en diseño](https://www.lullabot.com/articles/designing-rhythm-and-proportion)
- [DevX, sistemas de espaciado](https://www.devx.com/?p=79540)
- [MDN, buenas prácticas de WebGL](https://developer.mozilla.org/docs/Web/API/WebGL_API/WebGL_best_practices)
- [web.dev, movimiento y accesibilidad](https://web.dev/learn/accessibility/motion)
- [Smashing Magazine, respetar la preferencia de menos movimiento](https://www.smashingmagazine.com/2021/10/respecting-users-motion-preferences/)
- [Creative Boom, branding con movimiento](https://www.creativeboom.com/insight/how-to-do-motion-first-branding-better/)
- [Webflow, principios de diseño en movimiento](https://webflow.com/blog/motion-design-principles)
