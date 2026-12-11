# Ronda 21 · el responsive y el detalle técnico de diseño, y la publicación en amurek.com (11 dic 2026)

Pedido del usuario, en resumen. Quiere que la web se vea bien en el teléfono, la tableta y la computadora:

- Analizar la web e investigar cómo se hace un buen responsive, mirando también cómo lo resuelven otras agencias.
- Corregir todo lo técnico de diseño (espaciado, tipografía, color y lo demás), en escritorio y en el teléfono.
- Publicarla en amurek.com (Cloudflare).

Copia de la ronda 20: commit `9aaf150`.

## Qué dice la investigación sobre un buen responsive

**Diseñar desde el contenido, no desde los aparatos.** Los cortes se ponen donde el contenido se rompe, no en anchos de modelos de teléfono. El tamaño de la letra y los espacios crecen de forma continua con el ancho (`clamp()`), y una pieza se adapta al espacio que tiene (consultas de contenedor). La web ya trabajaba así; se revisaron los puntos donde se rompía.

**Zonas táctiles de 44 px.**

- La norma de accesibilidad WCAG 2.2 pide un mínimo de 24 × 24 px (nivel AA) y recomienda 44 × 44 px (nivel AAA).
- Apple pide 44 pt y Google (Material) 48 dp.
- La zona que se toca puede ser más grande que lo que se ve: se agranda con relleno o con una capa invisible, sin cambiar el diseño.

**La altura de la pantalla en el teléfono.** La barra del navegador aparece y desaparece. Por eso:

- Las secciones de pantalla completa usan `svh` (la altura con la barra visible), con `vh` de respaldo para los navegadores viejos.
- Las capas que cubren todo (el visor, el reproductor) usan `dvh`, que sigue a la barra.

**Texto.**

- El cuerpo, de 16 px o más. Los campos de un formulario, de 16 px: con menos, el iPhone se acerca al tocarlos.
- Las líneas, de 45 a 75 caracteres.
- Las etiquetas, no menos de 12 px.

**Bordes del iPhone.** Si una web se extiende hasta el borde (`viewport-fit=cover`), hay que usar `env(safe-area-inset-*)` con `max()` para que nada quede debajo de la isla o de la barra de inicio. La web no se extiende hasta el borde, así que el navegador ya deja ese margen. Los elementos fijos de abajo (el botón flotante y el aviso de cookies) igual suman la barra de inicio.

**Imágenes.**

- La primera imagen grande no se carga con retraso y lleva prioridad alta.
- Las demás cargan cuando hacen falta.
- En la web, la portada no tiene foto (es el humo de puntos), así que no hay imagen que adelantar. Las fotos de más abajo ya cargan cuando hacen falta.

**Efectos de mouse solo donde hay mouse.** Lo que pasa al pasar el cursor va dentro de `(hover: hover) and (pointer: fine)`, para que en el teléfono no se quede «pegado» al tocar. La web ya lo hacía en el elenco, el revelado y la luz del equipo.

## Lo que hacen otras agencias en el teléfono

Se capturaron nk.studio, locomotive.ca y koto.studio a 390 px de ancho (el de un iPhone común). Las capturas quedaron en el scratchpad de la sesión (`r21ref/`), solo como estudio.

- **Márgenes de 16 a 20 px** a los lados. La web usa 24 px: un poco más de aire, en línea con su estilo editorial.
- **Títulos grandes también en el teléfono.** En nk.studio el título mide 56 px a 390 de ancho y 120 px a 768. La web: 47 px en la portada y 41 px en los títulos de sección. Están bien.
- **Texto de 14 a 16 px** y etiquetas monoespaciadas de unos 13 px. La web: 16 a 17 px y etiquetas de 12 px.
- **Cabecera compacta:** logo y un botón de menú. Igual que la web.
- **Filas a todo el ancho con líneas finas, e imágenes al ancho del contenido.** Es el mismo sistema editorial de la web.
- **El aviso de cookies como una hoja abajo.** En la web es el panel de abajo a la izquierda, que en el teléfono ocupa el ancho.

**Conclusión:** la web ya seguía el mismo patrón que estas agencias. Lo que faltaba era técnico: zonas táctiles, letra chica en algunas etiquetas, la tableta y el teléfono en horizontal.

## Cómo se revisó

Un script con el navegador recorrió el home y las cuatro páginas en **320, 360, 390, 414, 768, 1024, 1280, 1440 y 1920 px**, y en el teléfono y la tableta en horizontal, como pantalla táctil. En cada ancho buscó:

- desbordes hacia el costado;
- botones y enlaces de menos de 44 px;
- letra de menos de 12 px;
- líneas muy largas o muy cortas;
- textos que se salen de su caja;
- errores en la consola.

Además se miró cada pantalla en capturas.

**Lo que estaba bien:**

- Ningún desborde hacia el costado en ningún ancho ni página.
- Sin errores en la consola.
- La tipografía, coherente: cuerpo de 16 a 17 px, títulos de 41 px en el teléfono y 69 px en escritorio, etiquetas de 12 px.
- El contraste de los textos secundarios: de 4,7 a 1 sobre el papel y de 5 a 7 a 1 sobre la tinta.

## Lo que se corrigió

**Zonas táctiles** (en pantallas táctiles; en escritorio no cambia nada de lo que se ve):

- Los enlaces con flecha (`.mz-lnk`) medían 21 px de alto. Ahora tienen una zona invisible de 44 px.
- El botón del menú, el logo, los enlaces del menú en la tableta, los botones, el botón flotante y «Configurar» del aviso de cookies pasan a 44 px.
- El pie: enlaces de 26 px y redes de 40 px, a 44 px.
- En las páginas, los filtros de Proyectos, el índice de Servicios, los objetivos, las tarjetas de capacidades y los datos de Contacto, a 44 px.

**Letra chica.** Algunas etiquetas medían de 10,6 a 11,8 px y ahora tienen 12 px o más:

- la etiqueta del menú;
- el cargo en los retratos;
- el autor de las opiniones;
- las notas de los planes;
- las etapas del Proceso en el teléfono;
- «Saltar intro»;
- lo que incluye cada proyecto.

**Tableta (768 a 1024 px):**

- Los proyectos del home iban uno por pantalla (el diseño del teléfono estirado). Ahora van en dos columnas.
- La barra de filtros de Proyectos se partía en dos filas. Ahora es una sola fila que se desliza.
- El pie con cuatro columnas angostas partía el correo en dos líneas. Entre 901 y 1279 px ahora son dos columnas por dos filas.

**Teléfono:**

- En Nosotros, la frase «Cuatro personas, una sola visión» quedaba encima de las líneas animadas de la corriente. Ahora va abajo, en su propio espacio.
- Las respuestas de Preguntas tenían un margen derecho que dejaba líneas muy cortas.
- Los campos del formulario ya miden 16 px o más, así que el iPhone no se acerca al tocarlos.
- Las tarjetas de opiniones eran un poco angostas.

**Teléfonos pequeños (320 a 380 px):**

- El título grande de las páginas («Proyectos seleccionados.») se pasaba unos píxeles del margen. Ahora se achica un poco por debajo de 380 px; a 390 px sigue igual.
- En Contacto, el correo se salía de su columna. La columna de las etiquetas es un poco más angosta en esos anchos.
- El botón del menú se encogía a 42 px; ahora mantiene sus 44.

**Teléfono en horizontal (unos 844 × 390):**

- El título del video, «Ideas en movimiento», se cortaba.
- El dibujo del Proceso tapaba el texto. Ahora van lado a lado: el texto a la izquierda y el relieve a la derecha.
- Los retratos del equipo eran más altos que la pantalla. Ahora caben enteros.

**Buscadores:** la dirección oficial (`canonical`) de Servicios, Proyectos, Nosotros y Contacto apuntaba a la versión con `.html`, que en amurek.com redirige a la dirección sin `.html`. Ahora apunta directo a la dirección sin `.html`, igual que el mapa del sitio y las páginas legales. El mapa del sitio lleva la fecha de esta publicación.

**Altura de la pantalla:** el visor de proyectos, el reproductor del showreel y la galería usan `dvh`, que sigue a la barra del navegador. Así sus botones no quedan escondidos debajo de ella.

## Lo que se dejó como estaba, y por qué

- **Las etapas apagadas del Proceso en el teléfono** tienen poco contraste a propósito: marcan las que no están activas, y la activa se lee bien.
- **La pastilla fija de pasos en Contacto, en el teléfono**, se ve bien y no tapa el formulario.
- **El enlace «Inicio» del pie** mide 41 px de ancho por 44 de alto. Cumple de sobra el mínimo de 24 px.

## La publicación

amurek.com es un Worker de Cloudflare llamado «amurek». Se publicó el 11 dic 2026 desde una carpeta limpia, armada en el scratchpad de la sesión, con:

- las páginas: home, Servicios, Proyectos, Nosotros, Contacto, las tres legales y la de error 404;
- `main.js`, `styles.css`, `assets/`, `_headers`, `robots.txt` y `sitemap.xml`;
- nada de los documentos, las herramientas ni el servidor de prueba.

**Cómo se publicó, y por qué no con `wrangler deploy`.** Desde la sesión en la nube, la conexión con Cloudflare pone su propia credencial en cada pedido. Esa credencial reemplaza el permiso especial que Cloudflare exige para subir archivos, y `wrangler deploy` falló con «401 Unauthorized». No se publicó nada en ese intento. Se publicó así:

- **Los 50 archivos que Cloudflare ya tenía, iguales** (fotos, videos, fuentes, íconos, `robots.txt` y la página 404), quedaron como archivos de Cloudflare. Como ya estaban guardados, no hubo que subirlos.
- **Los 36 que cambiaron o son nuevos** (las páginas, los estilos y el código) van dentro de un Worker pequeño. Ese Worker los sirve con las mismas reglas del sitio:
  - direcciones sin `.html`;
  - las cabeceras de seguridad de `_headers`;
  - validación de caché;
  - la página 404 para lo que no existe.
- Lo arma `herramientas/publicar_cloudflare.py` (con `herramientas/manifiesto_cloudflare.mjs`).
- Antes de activarlo se probó en un simulador local de Cloudflare, con `curl` y con el navegador.
- **Un tropiezo en el camino.** En una primera publicación (unos seis minutos), Cloudflare conservó la configuración anterior y siguió mostrando las páginas viejas. La web no se rompió: se veía la versión anterior completa.
- En la prueba de la segunda forma apareció otro problema: con la opción «404-page», Cloudflare respondía la página de error a las visitas directas. Se resolvió antes de publicar: la 404 la sirve el Worker.
- **Ya en vivo, se comprobó:**
  - las ocho páginas y los archivos son idénticos a los de esta carpeta;
  - las redirecciones sin `.html` funcionan, también con `?f=`;
  - la 404 responde para lo que no existe;
  - las cabeceras de seguridad están en las páginas y en las fotos;
  - en el navegador, a 1440 px y en un iPhone, cero errores.
- **Mientras sea así**, cada visita a una página pasa por el Worker. El plan gratuito de Workers permite 100.000 al día, de sobra para esta web.
- La próxima publicación desde una computadora con `npx wrangler@4 deploy` y la carpeta limpia deja todo otra vez solo como archivos.

**Para volver a la versión anterior**, la que estaba publicada antes de esta ronda:

- en el panel de Cloudflare: Workers → amurek → Deployments;
- o con `npx wrangler rollback 7a1c8e2b-5bb8-4f43-a7ab-f709f45d0142`.

**Ojo con lo que sigue siendo provisional.** La versión publicada ya usaba las imágenes de `assets/ref/` y las opiniones y nombres de referencia, y siguen ahí. Hay que cambiarlos por material con licencia y datos reales antes de promocionar la web.

## Fuentes

- Chrome for Developers, «Responsive design» (guía de web moderna): <https://developer.chrome.com/docs/modern-web-guidance/guides/css/responsive-design>
- W3C, «What's new in WCAG 2.2» (tamaño mínimo de zonas táctiles, 2.5.8): <https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/>
- Smashing Magazine, «Accessible target sizes» (2024), y Deque, regla `target-size` de axe.
- web.dev, «The large, small, and dynamic viewport units»: <https://web.dev/blog/viewport-units>
- WebKit, error 261185 (altura de la pantalla en Safari): <https://bugs.webkit.org/show_bug.cgi?id=261185>
- web.dev, «Typography» (Learn Design): <https://web.dev/learn/design/typography>
- Learn UI Design, «Font size guidelines»: <https://www.learnui.design/blog/mobile-desktop-website-font-size-guidelines.html>
- Smashing Magazine, «Size matters: balancing line length and font size» (2014).
- WebKit, «Designing websites for iPhone X» (`safe-area-inset`): <https://webkit.org/blog/7929/designing-websites-for-iphone-x/>
- MDN, `env()`: <https://developer.mozilla.org/en-US/docs/Web/CSS/env>
- web.dev, «Image performance» (Learn Images): <https://web.dev/learn/images/performance-issues>
- Chrome for Developers, «Optimizing resource loading with fetchpriority»: <https://developer.chrome.com/docs/web-platform/fetch-priority>
- Smashing Magazine, guía de `hover` y `pointer` (2022), y web.dev, «Interaction» (Learn Design): <https://web.dev/learn/design/interaction>
- Agencias, vistas a 390 px: <https://nk.studio>, <https://locomotive.ca/en>, <https://koto.studio>
