# Ronda 17 · revisión completa: dirección de arte, tipografía, textos y animación (11 dic 2026)

Pedido del usuario: analizar toda la web con las habilidades de diseño, web y dirección de arte; ver que toda la web siga una misma dirección de arte; revisar si la tipografía está bien; adecuar los textos a la web; analizar si el WebGL y las animaciones 2D son adecuados; investigar antes en internet y mejorar con libertad creativa.

Copia de la ronda 16: commit `0327cd2`.

## Cómo se revisó

- Capturas de todo el home en escritorio (1440×900), tableta (768×1024) y teléfono (iPhone 13), recorriendo la página de arriba abajo.
- Medición en el navegador de cada estilo de texto: familia, tamaño, peso, interlineado y espaciado entre letras.
- Revisión de las fuentes: archivos, ejes y funciones de Inter, Inter Tight y Roboto Mono.
- Guías usadas: revisión web (mensaje, aspecto genérico, coherencia, textos, maquetación, accesibilidad, velocidad, estados), diagnóstico de textos (posicionamiento, orden del mensaje y redacción, citando el texto existente), tipografía y movimiento.

## Diagnóstico

### Dirección de arte: está unida

La trama de puntos, la menta, el punto de la marca al final de cada título, la alternancia tinta y papel y las filas con línea fina se mantienen en todo el home. No hay piezas de otro estilo.

Lo que rompía la unidad era menor:

- **Botones.** La regla dice «botón lleno solo para la acción principal», pero había seis botones llenos: los cuatro «Ver proyecto», «Ver todos los proyectos», «Conoce al equipo», el «Escríbenos» de Preguntas y el «Ver proyectos» de la portada. Así, «ver» pesaba lo mismo que «cotizar».
- **Espaciado de los títulos.** Títulos del mismo tamaño usaban dos espaciados distintos: −0,036 em en cinco secciones y −0,04 em en otras tres.

### Tipografía

La web usa **Inter** para todo y **Roboto Mono** para las etiquetas. La pareja está bien: es neutra, se lee muy bien en español y deja que hablen el logo redondeado y la trama. No hace falta cambiar de familia.

El punto débil está en los títulos grandes:

- Inter es una letra pensada para textos pequeños de pantalla. Con 70 a 144 px, y apretada a mano con espaciado negativo, se ve genérica.
- El archivo que carga la web es la versión de Google Fonts (Inter 4.001, solo el eje de peso). No trae el diseño «Display» que el mismo autor dibujó para tamaños grandes.

Lo que dicen las fuentes:

- Inter 4 añadió un tamaño óptico «Display»: líneas limpias, curvas suaves y detalles delicados para el texto grande. Ese diseño es más apretado y refinado.
- Las reseñas de 2026 coinciden en que Inter «en títulos se ve genérica» y recomiendan precisamente su versión Display.

También había una referencia sin uso: el `--f-display` original apunta a «Switzer», que nunca se carga, y el archivo de Inter Tight se declara pero no se usa.

La medida de los párrafos está bien, entre 40 y 70 caracteres por línea, dentro del rango clásico de 45 a 75 (unos 66 es lo ideal).

### Textos

- **Repeticiones:**
  - «para que tu marca crezca» aparecía en Qué hacemos y en el título de Servicios.
  - La portada repetía las etapas del Proceso: «Pensamos tu idea, la conectamos con tu público y le damos forma».
- **A quién se dirige.** Solo se decía en Preguntas («emprendimientos, pymes y marcas en crecimiento»); en la portada no.
- **Frases hechas:** «Proyectos seleccionados.», «Un equipo de expertos.», «Preguntas respondidas.» y «Todo lo que quieres saber…», que además promete de más.
- **Un texto que no decía lo que el título:** la etapa «La conectamos con tu público» hablaba de «ordenar la información».
- **El formulario del pie:** decía «Tu correo» y el botón «Escríbenos», pero en realidad lleva al formulario de contacto con el correo ya escrito.
- **Clientes y Equipo siguen con marcadores.** Las opiniones son de ejemplo (la sección lo dice: «Aquí irán las de tus clientes reales») y tres nombres del equipo son «Nombre Apellido».
  - Desde octubre de 2024, la regla de la FTC de EE. UU. trata como engañosas las opiniones que no son de personas reales, y quien las publica en su web responde por ellas.
  - Antes de publicar hay que poner opiniones reales o quitar la sección. Esto no se inventa.
- **Las cifras** (+120, +45, 92 %, +300) vienen de la web original. Hay que confirmar que sean reales.

### WebGL y animación 2D

En general son adecuados:

- Todos comparten la misma trama.
- Se detienen fuera de pantalla y con la pestaña oculta (`IntersectionObserver`, `document.hidden`).
- Respetan `prefers-reduced-motion` y `?still`.
- La resolución está limitada (dpr de 1,25 a 1,5), como recomiendan las buenas prácticas de WebGL de MDN.

Problemas encontrados:

- **Nada para pausar.** El código original traía un «Pausar animaciones» (`#motionToggle`), pero el botón no estaba en la página ni tenía acción. La norma WCAG 2.2.2 (nivel A) exige poder pausar lo que se mueve solo más de cinco segundos junto a otro contenido: la palabra de la portada, las cintas de imágenes y de opiniones, y los fondos. La W3C recomienda un solo control para toda la página.
- **Texto sobre animación sin claro:**
  - En el teléfono, el humo de la portada pasa por debajo del párrafo.
  - En Servicios, las curvas pasan por debajo de los títulos y los párrafos.
  - La regla de la línea dice: nada vivo detrás de texto sin un claro.

## Qué se cambió

### Tipografía

- **Inter Display** (la misma familia, versión para títulos) en todos los títulos.
  - Archivo oficial de Inter 4.1, licencia OFL, recortado al latín: 22 KB.
  - Se precarga.
  - Si se pide un peso menor a 600, cae en la Inter de siempre.
- **Un espaciado por tamaño:**

  | Títulos | Espaciado |
  |---|---|
  | La mayoría | −0,03 em |
  | Los más grandes («Ideas en movimiento», nombres de proyectos, entrada) | −0,035 em |
  | Servicios y menú | −0,02 em |
  | Reels | −0,015 em |

- Cifras con números de ancho fijo.

### Botones

- Lleno solo para cotizar o escribir.
- «Ver proyectos», «Ver proyecto», «Ver todos los proyectos», «Conoce al equipo» y «Escríbenos» (en Preguntas) pasan a texto subrayado con flecha, como «Cotizar branding →».

### Textos

| Dónde | Antes | Ahora |
|---|---|---|
| Portada | Marca, video, contenido, campañas y web con un solo equipo. Pensamos tu idea, la conectamos con tu público y le damos forma. | Marca, video, redes, campañas y web para emprendimientos, pymes y marcas en crecimiento, de la primera idea al lanzamiento. |
| Qué hacemos | …trabajando juntos para que tu marca crezca. | …que cuentan la misma historia. |
| Proyectos | Proyectos seleccionados. | Ideas que ya tomaron forma. |
| Equipo | Un equipo de expertos. | Las personas detrás de tu proyecto. |
| Proceso, segunda etapa | Ordenamos la información y definimos la idea central… | Definimos a quién le hablas, qué le dices y dónde: la idea central que guía todo el trabajo. |
| Preguntas | Preguntas respondidas. / Todo lo que quieres saber antes de empezar. | Lo que suelen preguntarnos. / Precios, formas de trabajo y cómo empezar, en pocas líneas. |
| Cierre | Empieza tu proyecto con nosotros. | Empecemos tu proyecto. |
| Pie, formulario | Tu correo / Escríbenos / Te respondemos en un día hábil… | Empieza con tu correo / Escribir mensaje / Te llevamos al formulario con tu correo ya escrito… |

Se mantiene a propósito la firma del pie, «Donde tu idea encuentra forma.»: cierra la página con la frase de la portada.

### Animación

- **«Pausar animaciones»** en el pie, junto al copyright.
  - Deja toda la página quieta: es el mismo modo que `?still`.
  - Se recuerda en el navegador (`localStorage` `amurek-quieto`) y la página vuelve al mismo punto.
  - Dice «Reanudar animaciones» para volver.
- **Claro detrás del texto:**
  - El humo de la portada baja a un rastro suave detrás del párrafo y los botones (`humo.js`, `uClaro`).
  - El mapa de Servicios se aparta del encabezado y del texto de cada servicio (`fondos.js`, `uTx`).
  - El dibujo sigue alrededor, sin corte.

## Fuentes

- Inter 4, tamaño óptico Display: [rsms.me/inter](https://rsms.me/inter/), [versiones de Inter](https://github.com/rsms/inter/releases), [Pimp my Type: Inter 4.0](https://pimpmytype.com/?p=21075), [Pimp my Type: parejas para Inter](https://pimpmytype.com/inter-pairings/), [inter-display.css (Debian)](https://sources.debian.org/src/fonts-inter/4.1%2Bds-1/docs/inter-display.css).
- Cansancio de las grotescas en 2026: [fontalternatives.com](https://fontalternatives.com/blog/neo-grotesk-fatigue-2026/), [Creative Boom, tipos de 2026](https://www.creativeboom.com/the-edit/15-typefaces-designers-cant-stop-using-or-admiring-in-2026/).
- Medida de línea: [Wikipedia, Line length](https://www.wikipedia.com/wiki/Line_length), [Viget, The Line Length Misconception](https://www.viget.com/articles/the-line-length-misconception).
- Redacción web y botones en español: [Arsys, UX writing](https://www.arsys.es/blog/ux-writing-que-es-y-como-utilizarlo-en-tu-negocio-online), [Platzi, elementos del UI copy](https://platzi.com/cursos/ux-writing/elementos-del-ui-copy-botones-menus-e-in/), [Jacar, elección de palabras](https://jacar.es/la-eleccion-de-palabras-en-tu-app-clave-para-la-experiencia-del-usuario/).
- Webs de agencias: [Awwwards, agencias](https://www.awwwards.com/inspiration_search/design-agencies/), [Colorlib, agencias creativas 2026](https://colorlib.com/wp/creative-agency-website-examples/), [10Web, webs de agencias](https://10web.io/blog/agency-websites/).
- Pausar lo que se mueve: [W3C, Understanding SC 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide).
- WebGL y movimiento: [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [Chrome, guía de movimiento](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion.md.txt), [motion.dev, rendimiento de animaciones](https://motion.dev/magazine/web-animation-performance-tier-list).
- Opiniones falsas: [FTC, regla final de 2024](https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials), [FTC, preguntas y respuestas](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers).
