# Amurek · web «Mezcla» (ronda 21, 11 dic 2026)

La web original de amurek.com (`amurek-v3-publicar/public`) con lo mejor de la «Cristal claro» (`v1.html`): el **home** y, desde la ronda 18, las páginas **Servicios, Proyectos, Nosotros y Contacto**.
Desde la ronda 6 la línea gráfica es **«Neurona»**: el concepto del video que mandó el usuario (`Grabación 2026-12-06 225529.mp4`).
Es un núcleo de luz con cientos de hilos finos y ondulados, puntas de luz y sinapsis que parpadean en los bordes, todo respirando,
recoloreado al menta de la marca. La idea: conectar ideas, conexiones neuronales, lo neurodivergente. **Publicada en amurek.com desde la ronda 21** (ver «Publicación»).

## Cómo verla

Siempre en el mismo puerto: **<http://localhost:5320/>** (en la app, configuración `amurek-mezcla` de `.claude/launch.json`;
a mano: `node serve.mjs 5320`). Sin pantalla de carga. La entrada sale una vez por sesión; para volver a verla, borrar
`sessionStorage` (o abrir con `?intro`). Para saltarla al probar: `sessionStorage.setItem('amurek-portal','1')`.
Copias temporales: ronda 5 en `scratchpad/antes-ronda6/`, ronda 6 en `scratchpad/antes-ronda7/`, ronda 7 en `scratchpad/antes-ronda8/`.
La copia de la ronda 9 está en git (commit `b0d1fcf`); la de la ronda 11, en el commit `2b1c4e8`; la de la ronda 12, en el commit `dd55f9d`; la de la ronda 13, en el commit `371cc31`; la de la ronda 14, en el commit `3d216a6`; la de la ronda 15, en el commit `fc02a31`; la de la ronda 16, en el commit `0327cd2`; la de la ronda 17, en el commit `84369a9`; la de la ronda 18, en el commit `f3ed038`; la de la ronda 19, en el commit `079f45e`; la de la ronda 20, en el commit `9aaf150`.
Para elegir otra respuesta en la entrada, borrar también `amurek-idea` de `sessionStorage`.

## Ronda 21: el responsive, el detalle técnico de diseño y la publicación

Investigación, revisión, cambios y fuentes en `INVESTIGACION-ronda21.md`. Copia de la ronda 20: commit `9aaf150`.

- **Revisión en todos los anchos** (320, 360, 390, 414, 768, 1024, 1280, 1440 y 1920 px, y el teléfono y la tableta en horizontal, como pantalla táctil). No había desbordes hacia el costado ni errores; los cambios son de detalle. Todos están al final de `mezcla.css` y `paginas.css`, en el bloque «RONDA 21».
- **Zonas táctiles de 44 px** en pantallas táctiles: enlaces con flecha, menú, logo, botones, pie, redes, filtros, índice, objetivos, datos de contacto y «Configurar» del aviso de cookies. En escritorio no cambia nada de lo que se ve.
- **Ninguna letra bajo 12 px:** la etiqueta del menú, el cargo de los retratos, el autor de las opiniones, las notas de los planes, las etapas del Proceso, «Saltar intro» y lo que incluye cada proyecto.
- **Tableta:**
  - Los proyectos del home, en dos columnas.
  - El filtro de Proyectos, en una fila que se desliza.
  - El pie, en dos por dos entre 901 y 1279 px; ya no parte el correo.
- **Teléfono:**
  - La frase de la portada de Nosotros, abajo y fuera de las líneas animadas.
  - Preguntas sin el margen derecho que dejaba líneas cortas.
  - Opiniones un poco más anchas.
  - De 320 a 380 px, el título grande de las páginas y los datos de Contacto caben dentro del margen.
- **Teléfono en horizontal:**
  - El título del video ya no se corta.
  - El Proceso va en dos columnas (texto y relieve lado a lado).
  - Los retratos del equipo caben en la pantalla.
- **Capas de pantalla completa** (visor, reproductor, galería) con `dvh`, que sigue a la barra del navegador.
- **Buscadores:** la dirección oficial de las páginas internas, sin `.html` (`herramientas/paginas.py`), y el mapa del sitio con la fecha nueva.
- **Publicada en amurek.com** (pedido expreso del usuario). Ver «Publicación».

## Ronda 20: el equipo con luz y protagonismo, y la entrada que sale con un destello

Investigación, decisiones y fuentes en `INVESTIGACION-ronda20.md`. Copia de la ronda 19: commit `079f45e`.

- **Las fotos del equipo, a color y con una luz menta** (pedido con una captura del equipo de nk.studio; `assets/mezcla/luz.js` y `.mz-luz` en `mezcla.css`):
  - Ya no llevan el filtro verde de las demás fotos ni el revelado: se ve la persona con su color.
  - Un tono leve las une a la web: un poco menos de saturación, un velo verde muy suave y los bordes y el pie hacia el verde casi negro, donde va el texto.
  - Una luz menta en una esquina de cada retrato se enciende con un destello cuando el retrato llega a la pantalla, sigue al cursor por encima de la foto y vuelve a su esquina al salir. Animación 2D; quieta con movimiento reducido o `?still`.
- **El equipo con protagonismo en el home: «el elenco»** (antes eran cuatro fotos con nombre y cargo debajo, se leía como una lista):
  - Cuatro retratos altos, uno junto al otro, con el cargo en una etiqueta, el nombre con el punto de la marca y una frase de lo que hace cada uno.
  - El que miras (con el mouse o el teclado) se abre y los demás se recogen. Cada retrato lleva a Nosotros.
  - En el teléfono, una cinta que se desliza con el dedo, con un retrato grande tras otro.
- **El equipo en Nosotros:** retratos grandes en dos columnas desfasadas (todos del mismo tamaño), con la misma luz, el cargo, el nombre, la frase y «A cargo de»: de qué se encarga cada uno en un proyecto. En el teléfono, una columna.
- **La entrada sale con un destello** (`inmersion.js`; pedido: le gusta que los puntos vengan hacia él y quiere que la web aparezca con un flash):
  - Los puntos vuelan hacia la cámara cada vez más rápido y, a la vez, la chispa se enciende y su luz crece hasta cubrir la pantalla: blanca al centro (el papel de la marca) con un halo menta.
  - En el blanco, la entrada se va y el humo de la portada nace desde la chispa.
  - La luz se deshace en la trama de puntos de la web (cada punto se achica y se vuelve menta) y aparece la portada, con su texto llegando. Unos dos segundos y medio; un solo destello.
  - Sin WebGL, el mismo destello con una capa lisa.

## Ronda 19: filtro como nk.studio, el revelado en todas las fotos, páginas con más contenido y otra salida de la entrada

Investigación, decisiones y fuentes en `INVESTIGACION-ronda19.md`. Copia de la ronda 18: commit `f3ed038`.

- **Filtro de las fotos como nk.studio** (pedido con una captura de nk.studio; `#ad-duo` y `visor.js`):
  - Se midieron los tonos de la captura: sombras verde muy oscuro, medios esmeralda y luces menta pálida, sin el color original.
  - Ahora la foto pasa a grises y se pinta con un mapa de cinco tonos verdes (de `#020B08` a `#D1F2E3`, aprox.); queda un 8 % del gris para el detalle.
- **El revelado en todas las fotos con filtro** (le gustó el de Proyectos; `assets/mezcla/revelado.js`, WebGL):
  - Al pasar el mouse o llegar con el teclado, el color real aparece en trama desde el punto por donde entras, con el filo menta, y se recoge hacia donde sales.
  - Un solo lienzo para toda la página, que se muda a la foto que miras. Funciona sobre fotos y sobre videos en marcha.
  - En el home: «Qué hacemos», reels, el visor de Proyectos (en el mismo shader del visor), Servicios y Equipo. En las páginas: los servicios, los proyectos (también en la lista) y el equipo.
  - En el teléfono y con movimiento reducido queda el filtro de siempre (con movimiento reducido, el color aparece por CSS).
- **El último llamado ya no se mezcla con el footer:** cada página termina con el cierre de la marca (el panel menta con la trama que baja a la tinta del footer, la misma pieza del home), con su propio texto: «Te ayudamos a elegir.» (Servicios), «Puede ser el tuyo.» (Proyectos), «Conozcámonos.» (Nosotros) y «Escríbenos por donde prefieras.» con los canales (Contacto).
- **Páginas con más contenido y más movimiento** (pedido: «siento las secciones muy vacías»). Todo sale de lo que ya dice el home o de lo que hace cada servicio; no se inventaron clientes, cifras ni resultados:

  | Página | Lo nuevo |
  |---|---|
  | Servicios | Para quién, cómo y dónde en el encabezado. En cada servicio: «Cómo lo trabajamos» (tres pasos sobre una fila de puntos que se enciende en menta cuando ese servicio es el que lees), «Cómo se contrata» y un enlace a sus proyectos. Una **cinta** con todo lo que hacemos. **«Arma el equipo que necesitas»**: cinco objetivos (lanzar una marca, lanzar un producto o campaña, crecer en redes, vender en línea, renovar tu imagen) con los servicios que conviene juntar; «Cotizar esto» llega al formulario con esos servicios marcados y el objetivo escrito. **«Por proyecto o todos los meses»**. Preguntas que se abren. |
  | Proyectos | Cada proyecto dice qué incluyó. **Cuadrícula o lista** (la lista son filas con línea fina y la foto chica, con el mismo revelado). Desde Servicios llega con el filtro puesto (`?f=branding`). **«Todo lo que cabe en un proyecto»**: cinco columnas que llevan a cada servicio. |
  | Nosotros | «Quiénes somos» **se enciende palabra por palabra** al leerlo y suma para quién y cómo. **«Lo que cambia cuando todo nace junto»**: cinco proveedores frente a un solo equipo, fila por fila. **«De la primera idea al lanzamiento»**: las cuatro etapas sobre una fila de puntos que se llena de menta al bajar, con lo que recibes en cada una. |
  | Contacto | **«Qué pasa después»** (te respondemos, conversamos, propuesta, empezamos). Cinco preguntas que se abren. El cierre con todos los canales (correo, WhatsApp, Instagram, Behance, LinkedIn y TikTok). |

- **La entrada aparece de otra forma: «la chispa se vuelve línea»** (`inmersion.js`; pedido: que no sea un círculo que sale del centro y que se sienta cómodo):
  - El punto menta de la palabra elegida (o del isotipo) se enciende y se estira en una línea de puntos menta que cruza la pantalla: el punto y la línea de la marca.
  - Desde esa línea, la entrada se abre como un telón hacia arriba y hacia abajo. El borde se deshace en la trama: los puntos se achican y los del frente son menta, el mismo filo del revelado.
  - La portada nace desde la chispa y su texto llega mientras se abre. Unos dos segundos y medio, sin fundido. Sin WebGL, la misma abertura con una máscara lisa.

## Ronda 18: puntos nítidos, filtro más suave, otro verde y cuatro páginas nuevas

Investigación, decisiones y fuentes en `INVESTIGACION-ronda18.md`. Copia de la ronda 17: commit `84369a9`.

- **Puntos nítidos en el mapa** (video y Servicios, `fondos.js`):
  - El lienzo se estiraba en pantallas de alta densidad y dejaba un velo gris de puntitos.
  - Ahora va en dos pasadas: las curvas en una imagen pequeña y la trama a la resolución real de la pantalla, hasta 2×.
  - Cada punto está, nítido, o no está.
- **Filtro de las fotos más suave** (`#ad-duo` y `visor.js`):
  - La foto conserva el 40 % de su color (antes el 15 %).
  - El duotono de la marca pesa el 34 % (antes el 62 %) y la foto el 62 % (antes el 32 %).
- **Menta media `#119C69`** sobre papel, en lugar de la menta profunda `#0B5C45`:
  - Contraste de 3,2 a 1 con el papel: suficiente para puntos, líneas e iconos (WCAG 1.4.11) y más cerca de la menta de la marca.
  - **Nunca como color de texto**: no llega al 4,5 a 1 del texto.
- **La entrada se abre desde la chispa** (`inmersion.js`):
  - El punto menta final se enciende y se vuelve un anillo de puntos que crece hasta salir de la pantalla. Dentro ya está la web y el texto de la portada llega mientras pasa.
  - Unos dos segundos, sin fundido.
- **«Y la lanzamos»: el punto despega** (`relieve.js`):
  - El punto del isotipo se carga en una plataforma del paisaje.
  - Al despegar sale una onda, y el punto sube y se inclina a la derecha con una estela de puntos.
- **Planes:** revisados y sin cambios, porque ya cumplen la línea.
- **Sin botón de pausa:** se quitó, como pidió el usuario, y se borra lo guardado (`amurek-quieto`). Siguen `prefers-reduced-motion` y `?still`.
- **Cookies siempre abajo a la izquierda** (`styles.css`), en todas las páginas y tamaños; en el teléfono ocupa el ancho, pegado abajo.
- **Cuatro páginas nuevas**: misma cabecera, menú, pie, etiquetas, títulos, filas y botones que el home, pero cada una con su maqueta y su pieza viva en trama de puntos (`assets/paginas/`):

  | Página | Maqueta | Pieza viva |
  |---|---|---|
  | `servicios.html` | Servicios a la izquierda y escenario fijo a la derecha. En el teléfono, el escenario es una franja fija arriba. | **Los glifos** (`glifos.js`, Canvas 2D): un dibujo de puntos para cada servicio. Al bajar, cada punto viaja al dibujo siguiente. |
  | `proyectos.html` | Filtros fijos y una cuadrícula pareja con el visor del home. | **El revelado** (`revelado.js`, WebGL): el color real aparece en trama desde donde entra el cursor, con un filo menta. |
  | `nosotros.html` | Pantalla completa en tinta, «Quiénes somos», cuatro ideas y el equipo. | **La corriente** (`corriente.js`, WebGL): cuatro filas de puntos, una por persona, que se juntan en una chispa. |
  | `contacto.html` | Panel fijo en tinta y formulario en papel en tres bloques, con pasos fijos arriba y preguntas al final. | **La voz** (`voz.js`, WebGL): una onda de puntos que responde a lo que se escribe y elige. |

  - **Cómo se generan:** `herramientas/paginas.py` arma las cuatro a partir del `index.html`, tomando la cabecera, el menú, el pie y el visor. Para rehacerlas después de cambiar el home: `python3 -I herramientas/paginas.py .` desde esta carpeta.
  - El código común está en `assets/paginas/paginas.js` (entradas, punto de los títulos, anclas y la lógica de cada página) y `paginas.css`.
  - «Cotizar …» lleva el servicio al formulario de Contacto (`?servicio=`).
- **Sin numerar:** el contador «1 / 4» del visor quedó escondido.

## Ronda 17: revisión completa (tipografía, textos, botones y pausa)

Investigación, diagnóstico y fuentes en `INVESTIGACION-ronda17.md`. Copia de la ronda 16: commit `0327cd2`.

- **Tipografía:**
  - Los títulos usan **Inter Display**: la misma Inter, en la versión que su autor dibujó para tamaños grandes. El archivo es `assets/fonts/interdisplay-600-latin.woff2` (22 KB, licencia OFL).
  - Un espaciado por tamaño:

    | Títulos | Espaciado |
    |---|---|
    | La mayoría | −0,03 em |
    | Los más grandes | −0,035 em |
    | Servicios y menú | −0,02 em |
    | Reels | −0,015 em |

  - El texto corrido sigue en Inter y las etiquetas en Roboto Mono.
- **Botones:** lleno solo para cotizar o escribir. «Ver proyectos», «Ver proyecto», «Ver todos los proyectos», «Conoce al equipo» y «Escríbenos» (en Preguntas) son texto subrayado con flecha.
- **Textos:**
  - La portada dice para quién es: emprendimientos, pymes y marcas en crecimiento.
  - Se quitaron repeticiones: «para que tu marca crezca» y las etapas del proceso en la portada.
  - Títulos nuevos: Proyectos («Ideas que ya tomaron forma.»), Equipo («Las personas detrás de tu proyecto.»), Preguntas («Lo que suelen preguntarnos.») y Cierre («Empecemos tu proyecto.»).
  - El formulario del pie dice lo que hace.
- **Pausa:** «Pausar animaciones» en el pie (WCAG 2.2.2). Se quitó en la ronda 18 a pedido del usuario.
- **Claros detrás del texto:**
  - El humo de la portada baja detrás del párrafo y los botones.
  - El mapa de Servicios se aparta del encabezado y del texto de cada servicio.
- **Pendiente antes de publicar:**
  - Opiniones reales en Clientes, o quitar la sección.
  - Los nombres del equipo.
  - Confirmar las cifras.

## Ronda 16: la entrada habla con el visitante, puntos limpios y la ola del cierre

El usuario aprobó la textura, pero pidió tres cosas: los puntos muy pequeños sobre el negro se veían sucios; la historia
de la entrada (chispa → ideas → personas → marca) ya la cuenta «Cómo trabajamos»; y el borde del cierre hacia el footer
debía moverse suave, como una ola. Investigación y fuentes en `INVESTIGACION-ronda16.md`.

- **La estrategia de la entrada:** una entrada vale la pena solo si es corta, se puede saltar y da algo que la página no
  da; la primera impresión se forma en un instante; se recuerdan el pico y el final. Por eso la entrada ahora **saluda y
  pregunta**: «Hola, somos AMUREK.» (la chispa se vuelve el isotipo) → «¿Qué quieres crear?» con cinco respuestas, una
  por servicio. Los puntos **escriben la palabra** («marca.», «video.», «redes.», «campaña.», «web.») con la chispa menta
  como punto final.
- **La web llega con su respuesta:** la portada dice «Donde tu idea encuentra movimiento.» (la palabra de su servicio),
  Servicios se abre en ese servicio y «Cotiza tu proyecto» lleva el servicio al formulario. Dura la sesión.
- **Puntos limpios:** sin polvo de fondo, sin motas (un punto tiene un tamaño mínimo claro o no está), tamaños parejos y
  puntos sueltos nítidos. La textura es la misma.
- **El cierre:** el borde de la trama hacia el footer ondula como una ola lenta (±25 px, una vuelta cada ~12 s).

## Ronda 15: una sola textura, la trama de puntos

El usuario preguntó si los fondos se sentían de una misma línea. Diagnóstico: no del todo. Había cuatro «materiales»
distintos (luz en 3D en la entrada, humo liso en la portada, líneas de grabado en el mapa y el relieve, trama de imprenta
en el cierre), un corte entre la entrada y la portada, puntos del cierre unas diez veces más grandes que el resto y un
movimiento distinto en cada sección. La respuesta, aprobada por el usuario: **una sola textura, la trama de puntos**
(la marca es un punto). Investigación y fuentes en `INVESTIGACION-ronda15.md`.

- **La rejilla común** (`gl.js`): trama hexagonal de **6 px** (5 px en el teléfono). Todo lo vivo se dibuja con ella:
  en reposo los puntos se ordenan en la trama; cuando algo pasa, se sueltan como polvo; después vuelven a su lugar.
- **El terreno común:** el mismo ruido lento debajo del mapa, del relieve y del borde de la trama del cierre.
- **La firma del movimiento:** cada fondo **nace de la chispa** (el punto menta de su título, del botón o de la idea):
  un frente se abre desde ahí con **un pulso menta**, el mismo en todas las secciones; en el video, servicios, el proceso y el
  cierre vuelve a pasar cada ~19 s (en la portada solo al nacer).
- **Una escala de puntos:** finos en el mapa y la marca de agua, medianos en el relieve y la portada, y el doble del paso
  en el cierre (el último paso de la misma escala, ya no diez veces más grandes).
- **Ritmo de intensidad:** fuerte en la entrada y la portada, suave en el video, servicios y la marca de agua, medio en
  el proceso y fuerte otra vez en el cierre.
- Lo que no cambió: las fotos y su filtro, los textos, el orden de las secciones y la tipografía.

## Ronda 10: una sola línea gráfica

La investigación y el diagnóstico sección por sección están en `INVESTIGACION-ronda10.md`. En resumen, cada sección
hablaba con su propio acento (números, tarjetas, botones distintos) y ahora todo sale de un mismo sistema editorial:

- **Etiqueta de sección:** un punto de 6 px y una palabra en monoespaciada mayúscula (`.mz-k`). **Nada numerado**:
  ni secciones, ni proyectos, ni cifras.
- **Título:** el mismo tamaño en todas las secciones (`--t-h2`), a 18 px de su etiqueta, y **termina en el punto de la marca**
  (`<i class="ad-dot">.</i>`): menta sobre tinta, menta media sobre papel. `puntos()` en `mezcla.js` lo pega a la última palabra.
- **Encabezado:** título en dos tercios a la izquierda y párrafo a la derecha (`.mz-cab`), alineado abajo; todos los párrafos
  empiezan en la misma línea.
- **Filas con línea fina, sin tarjetas:** servicios, planes, opiniones y preguntas.
- **Botones:** el botón lleno solo para la acción principal (esquina de 5–6 px y el punto); lo secundario es texto subrayado
  con una flecha corta (`.mz-lnk`).
- **Borde común:** portada, secciones, cierre y footer empiezan en `--edge`.
- **Alternancia tinta y papel** (ronda 11): portada · qué hacemos · video y reels · proyectos y cifras · servicios · equipo ·
  proceso · clientes · planes · preguntas · cierre y footer. Cada sección con su espacio completo arriba y abajo.
- La marca de agua deja un **claro alrededor del texto** (las líneas se desvanecen cerca de títulos y párrafos).

## Cada sección

| Sección | Propuesta |
|---|---|
| **Portada** «humo de puntos» | **Ronda 15** (`humo.js`, WebGL). El mismo humo gris de la portada original, ahora **dibujado con la trama común**: donde el humo es denso los puntos crecen y se aclaran; donde es fino quedan pequeños y grises. Después de la entrada **nace desde la chispa** (los puntos de la constelación se sueltan y el humo se abre desde ahí con el pulso menta); sin entrada, nace desde el punto del título. Bajo el cursor los puntos se apartan apenas y vuelven. Reemplaza al lienzo `.hero4__cv` de `main.js`. **Ronda 16:** si en la entrada el visitante eligió qué quiere crear, la frase empieza con su palabra («Donde tu idea encuentra movimiento.») y se queda unos segundos más antes de seguir con las demás; los botones «Cotiza tu proyecto» (portada, menú y cierre) llevan su servicio al formulario (`tuIdea()` en `mezcla.js`). |
| **Entrada** «la constelación» | **Ronda 16: otra historia y puntos limpios.** La historia de antes repetía «Cómo trabajamos»; ahora la entrada **saluda y pregunta**, en dos pasos: «Hola, somos AMUREK.» (los puntos llegan, se juntan en la chispa y la chispa se vuelve **el isotipo exacto**) → «¿Qué quieres crear?» con cinco respuestas (una marca, un video, redes y contenido, una campaña, una web), como etiquetas de la web: un punto de 6 px y la palabra. Los puntos **escriben la palabra** de la respuesta en grande («marca.», «video.», «redes.», «campaña.», «web.»), de izquierda a derecha, con **la chispa menta como punto final**; pasan solas cada ~3,6 s y se quedan en la que el visitante apunta (mouse, teclado o flechas). Al elegir, los puntos terminan la palabra, vuelan hacia la cámara y el humo de la portada nace desde su punto menta. «Prefiero ver todo», bajar, Esc o «Saltar intro» entran sin elegir. **Puntos limpios:** ya no hay polvo de fondo (todos los puntos pertenecen a la forma), la trama no dibuja motas (un punto tiene un tamaño mínimo claro o no está), cada punto lee la luz con un leve promedio con sus vecinos y los puntos sueltos son redondos y nítidos. **Ronda 15:** al quedarse quietos, los puntos **se ordenan en la trama común** (la chispa, los grupos y el isotipo se leen como una imagen impresa en trama); mientras viajan de una forma a otra, bajo el cursor o al nacer, se sueltan como polvo de luz y luego vuelven a su lugar en la rejilla. Al entrar, la portada nace del mismo punto. **Ronda 14** (`constelacion.js`, WebGL; al usuario la entrada de curvas le pareció poco atractiva). Miles de **puntos de luz** (papel y menta) en un espacio con profundidad; cada gesto (rueda, deslizar, flechas o un toque) avanza un paso y cada punto viaja a su nuevo lugar con un pequeño remolino, uno detrás de otro (nunca un fundido): «Todo empieza con una chispa.» (los puntos llegan desde lejos y se juntan en un núcleo menta) → «Una idea se conecta con otra…» (dos núcleos y un río de puntos entre ellos; un pulso de luz lo recorre) → «…y encuentra a las personas correctas.» (seis grupos alrededor de la idea, cada uno con su río) → «Así nace una marca que se recuerda.» (los puntos forman **el isotipo exacto**, relleno y contorno muestreados del trazado; la chispa es su punto, en menta) → «Tu idea puede ser la siguiente.» (la marca se suelta en un anillo inclinado que gira alrededor de la chispa) con el botón **Entrar a AMUREK**. Al entrar, los puntos **vuelan hacia la cámara** y se abre la portada. El cursor aparta los puntos y mueve apenas la cámara (salvo en el isotipo, que queda recto). Detrás del texto los puntos casi desaparecen. **«Saltar intro»** arriba a la derecha (y Esc) entra de una vez. 26 000 puntos en escritorio, 12 000 en el teléfono. |
| **Ideas en movimiento** | Desde la ronda 11, detrás del video está **el mismo mapa**: sus curvas lo rodean como el agua a una piedra (corren paralelas a su borde). Cuando el video llega a su lugar en la frase, **una sola onda** recorre el mapa. **Ronda 12:** el video queda **exactamente al centro**: «Ideas en» arriba, el video y «movimiento.» abajo; al bajar, las dos líneas se abren desde el centro. **Ronda 15:** las curvas son **líneas de puntos** de la trama común (un mapa impreso en trama), nacen desde el centro del video y la onda es el pulso menta común. |
| **Filtro de la marca** | **Tipo nk.studio** (pedido del usuario en la ronda 12): duotono de tinta a menta **al 62 %** sobre la foto **casi sin color** (saturación al 15 %). **Ronda 13:** un poco menos brillante (luces y medios tonos más bajos; la foto aporta el 32 %) y la misma saturación baja. `#ad-duo` en el index; el visor de proyectos (`visor.js`) usa la misma fórmula. El color real aparece **solo al elegir con el mouse**: desde la ronda 13, en el teléfono el servicio al centro y la pieza al centro de los reels ya no se encienden a todo color. **Ronda 18:** más suave: la foto conserva el 40 % de su color y el duotono pesa el 34 %. |
| **Reels** | Cinta continua; solo se reproduce el del centro. Una línea fina sobre la etiqueta lo separa del video (misma tinta, otra sección). **Ronda 13:** todas las piezas llevan el filtro de la marca, también la del centro (antes iba a todo color); las de los lados, un poco más oscuras; el color real al pasar el mouse. |
| **Proyectos** «índice y visor» | A la izquierda, los cuatro nombres en grande (sin números desde la ronda 10); a la derecha, el visor (`visor.js`, WebGL). Al bajar (o con el mouse) cambia el proyecto con una **«cortina de luz»**: la imagen nueva entra de abajo hacia arriba al bajar (de arriba hacia abajo al subir) con un borde orgánico muy suave y un filo menta casi invisible; a la vez se asienta de 106 % a 100 % y la anterior se oscurece. 1,3 s. Sin WebGL, una cortina recta con CSS. En el teléfono: una columna con la imagen arriba de cada nombre. |
| **Servicios** «filas y mapa de actividad» | Cinco filas iguales con separadores finos; cada una cierra con «Cotizar … →» (enlace subrayado) y «Qué incluye». Detrás, un **mapa de actividad** (`fondos.js`, WebGL): curvas de nivel finísimas que se mueven muy despacio; donde está la atención (el mouse o el servicio al centro) se juntan y se encienden en menta. En el teléfono, el servicio al centro mantiene el filtro (ronda 13). **Ronda 15:** las curvas son **líneas de puntos** de la trama común, el mapa nace desde el punto del título y, al cambiar de servicio, el pulso menta sale desde la atención. **Ronda 16:** si en la entrada eligió un servicio, en escritorio la sección se abre en él. |
| **Cifras** (sección propia, justo después de Proyectos) | Editorial: una línea fina se dibuja sobre cada cifra, los dígitos **giran como un contador mecánico** (números de ancho fijo) y al terminar se enciende **la chispa** (el punto de la marca). Etiquetas sin número. Desde el cierre de la ronda 9 van solas, como prueba de los proyectos que se acaban de ver. |
| **Opiniones** (testimonios) | Movidas antes de Planes: la prueba social justo antes de decidir. Desde la ronda 10 son **citas editoriales** sin tarjetas ni fotos: línea fina arriba, la frase en la tipografía de títulos, comillas en menta media (menta profunda hasta la ronda 17) y la firma en monoespaciada. |
| **Cómo trabajamos** | **Ronda 14: «el relieve»** (`relieve.js`, WebGL; el trazo de la ronda 13 no convenció). Un paisaje de **72 líneas finas en perspectiva** (cada una tapa a las de atrás, como un grabado en relieve) que se levanta en una forma distinta en cada etapa: **Pensamos tu idea** (el paisaje en calma y la idea se levanta al centro, con su cima en menta) → **La conectamos con tu público** (de la idea salen ondas que recorren el paisaje y llegan a seis personas, con la cima menta) → **Le damos forma** (el paisaje se levanta en **el isotipo exacto**, en relieve; su punto es una cúpula menta) → **Y la lanzamos** (una cresta sube de izquierda a derecha como una curva de crecimiento y un brillo menta la recorre). El cambio entre etapas **barre el paisaje de izquierda a derecha**: cada punto de cada línea sube o baja hacia su nueva altura, sin fundidos. Bajo el cursor el paisaje se levanta apenas. Las formas se miden en el plano de la pantalla, así el isotipo queda recto. Es otro lenguaje que la entrada (puntos) y el mapa (curvas vistas desde arriba). **Ronda 15:** cada línea es **una fila de puntos** de la trama común (los puntos crecen donde la luz pega de frente), el paisaje sale del mismo terreno que el mapa y nace desde la idea con el pulso menta. **Ronda 18:** en **Y la lanzamos** el punto del isotipo despega: se carga en su plataforma, sale una onda por el paisaje y el punto sube y se inclina a la derecha con una estela de puntos. |
| **Planes** | **Sobre tinta** desde la ronda 11 (para alternar con Clientes y Preguntas). **Ronda 13: sin fondo animado** (se quitó el de la ronda 12: es donde se decide y las curvas pasaban cerca del texto). **Filas con la misma gramática que Servicios**: nombre y frase a la izquierda, lo que incluye al centro con puntos menta, y a la derecha el botón claro «Quiero este plan» con una nota en monoespaciada. Al elegir un plan (mouse, teclado o, en el teléfono, el plan al centro de la pantalla) la línea de arriba se dibuja en menta y aparece el punto tras el nombre. Mientras Planes se ve, el botón flotante «Cotiza tu proyecto» se esconde. «¿No sabes cuál elegir?» cierra con un enlace subrayado y WhatsApp. |
| **Cierre** | **Ronda 14: «la trama»** (`fondos.js`, WebGL). El usuario pidió el fondo del cierre de **amurek.com** adaptado a la marca: panel menta con el texto en tinta y, bajo el texto, una **trama de puntos de imprenta** (rejilla hexagonal) que crece hasta volverse la tinta del footer. Cada punto tiene un solo tamaño (se lee como trama impresa, no como degradado). Una ola muy lenta mueve el borde de la trama, cada ~19 s **un pulso** la recorre de izquierda a derecha y bajo el cursor los puntos crecen como bajo **una lupa**. Detrás del texto solo hay puntos finísimos. Reemplaza los escalones de la ronda 13 («se siente muy simple»). Sin WebGL, una trama quieta en CSS. **Ronda 15:** la misma rejilla con **el doble del paso común** (12 px; 10 px en el teléfono) y puntos más pequeños; el borde de la trama sale del terreno común; el pulso nace del **punto del botón** «Cotiza tu proyecto» y la trama se abre desde ahí al llegar. **Ronda 16:** el borde que baja al footer **ondula como una ola lenta**: una onda larga que avanza despacio y otra más corta a otro paso (±25 px, una vuelta cada ~12 s); quieta con `prefers-reduced-motion` o `?still`. |
| **Marca de agua** | En «Qué hacemos» y Equipo. **Ronda 12: más pequeña y editorial**: **tres arcos finos** en la esquina superior derecha, cortados por el borde, sin el punto. Se dibujan una vez, de adentro hacia afuera, y dejan un claro alrededor del texto. (Ronda 11: siete curvas del mapa alrededor del punto.) **Ronda 15:** los arcos son **punteados**, con el paso de la trama común. |

## Reglas de la línea

1. **Paleta:** tinta `#0A0A0A`, papel `#F5F5F3`, menta `#74EDC0` (sobre oscuro), menta media `#119C69` (sobre papel, desde la ronda 18; antes `#0B5C45`). La menta media es solo para puntos, líneas e iconos, **nunca para texto**.
2. **Una sola textura: la trama de puntos** (ronda 15). La marca es un punto (la chispa) y una línea (la conexión); desde la ronda 15 **todo lo vivo se dibuja con la misma trama** (`gl.js`: rejilla hexagonal de 6 px, 5 px en el teléfono), y la línea es una fila de puntos. Cada sección la usa a su manera: la constelación (entrada), el humo de puntos (portada), el mapa en trama (video y servicios, curvas vistas desde arriba), el relieve en filas de puntos (proceso), los arcos punteados (marca de agua) y la trama del cierre (doble paso). Todas comparten **el terreno**, **el nacimiento desde la chispa** y **el pulso menta**. Planes queda sin fondo; las fotos y su filtro no cambian. **No repetir un mismo dibujo en dos secciones** ni mezclar otros estilos (neuronas dibujadas, esporas, anillos sueltos, humo liso, líneas de grabado).
3. **Lectura primero:** viñeta o claro detrás del texto.
4. **Liviana:** videos solo al centro o al pasar el mouse; WebGL solo mientras se ve (máx. 1,5× de densidad).
5. **Un radio:** `--mz-r` 20 px (16 px en móvil).

Respeta `prefers-reduced-motion` y `?still`. Sin WebGL, la entrada queda sobre fondo tinta, los proyectos se revelan en círculo, los servicios quedan con líneas finas, el video queda sobre tinta lisa, el proceso muestra solo sus textos y el cierre lleva una trama de puntos quieta en CSS.

## Archivos

`assets/mezcla/`: `gl.js?v=3` (capa WebGL común, ruido, la distancia exacta al isotipo `ISO_SDF` y, desde la ronda 15, la trama común `TRAMA`/`paso`, el terreno `TERRENO`, el pulso `PULSO`/`firma` y la textura pequeña para las dos pasadas), `humo.js?v=2` (WebGL: el humo de puntos de la portada), `visor.js?v=9` (WebGL: visor de proyectos, cortina de luz y, desde la ronda 19, el revelado en trama), `revelado.js?v=1` (ronda 19, WebGL: el revelado en todas las fotos con filtro), `constelacion.js?v=3` (WebGL: los puntos de la entrada, el isotipo y las palabras), `relieve.js?v=3` (WebGL: el relieve del proceso y el despegue de «Y la lanzamos»), `fondos.js?v=18` (WebGL: **el mapa de actividad** del video y servicios, en dos pasadas, y la trama del cierre), `inmersion.js?v=27` (la entrada: saludo, pregunta y, desde la ronda 20, el destello que abre la web), `luz.js?v=1` (ronda 20: la luz menta de los retratos del equipo), `mezcla.js?v=47` (punto de los títulos, la respuesta del visitante, portada, marca de agua, showreel, reels, proyectos, servicios, cifras, proceso, planes, cierre, equipo, entradas), `mezcla.css?v=53`, `base.js`. Sin uso: `trazo.js` (desde la ronda 14), `neurona.js` (desde la ronda 11),
`haz.js` y `hebras.js` (desde la ronda 8).
En `assets/ad/ad.js?v=50` las cifras viejas (partículas) se apagan cuando la lista lleva `data-mz`. `assets/ad/ad.css?v=48` y `styles.css?v=ad48` (el aviso de cookies abajo a la izquierda).

`assets/paginas/` (ronda 18): `paginas.js?v=3` (lo común, el revelado, la luz del equipo, el cierre y la lógica de cada página), `paginas.css?v=6`, `glifos.js` (Servicios), `corriente.js` (Nosotros) y `voz.js` (Contacto). El revelado de Proyectos pasó a `assets/mezcla/revelado.js` en la ronda 19. Las páginas las arma `herramientas/paginas.py`.

## Publicación

- amurek.com es un Worker de Cloudflare llamado «amurek» que solo sirve archivos. Opciones: direcciones sin `.html` (`auto-trailing-slash`), la página `404.html` para lo que no existe y `compatibility_date` `2026-11-01`.
- Desde la ronda 21 se publica **desde esta carpeta**. Se arma una carpeta limpia con solo los archivos del sitio:
  - las nueve páginas (`index`, `servicios`, `proyectos`, `nosotros`, `contacto`, `privacidad`, `terminos`, `cookies` y `404`);
  - `main.js`, `styles.css`, `assets/`, `_headers`, `robots.txt` y `sitemap.xml`.
  - Quedan fuera los `.md`, `herramientas/`, `serve.mjs` y `.claude/`.
- **Desde una computadora** con `wrangler login`: en la carpeta limpia, un `wrangler.jsonc` con esas opciones y `npx wrangler@4 deploy`.
- **Desde la sesión en la nube** (así se publicó la ronda 21), `wrangler deploy` falla al subir archivos con «401 Unauthorized»: la conexión con Cloudflare reemplaza el permiso de subida. En su lugar:
  - `node herramientas/manifiesto_cloudflare.mjs CARPETA/public todos.json` (necesita `hash-wasm`; ver el script) y una sesión de subida (`POST /accounts/{cuenta}/workers/scripts/amurek/assets-upload-session`) con ese manifiesto. Cloudflare responde qué archivos no tiene.
  - `python3 -I herramientas/publicar_cloudflare.py CARPETA SALIDA todos.json sesion.json` mete esos archivos en `worker.js` y deja los demás en `SALIDA/iguales`.
  - Otra sesión de subida con el manifiesto de `iguales` devuelve la lista vacía y el permiso final (`jwt`). Va en `SALIDA/metadata.json`.
  - Subir `worker.js` y `metadata.json` como versión (`POST .../workers/scripts/amurek/versions`), probarla en local con `wrangler dev -c SALIDA/wrangler.prueba.jsonc` y desplegarla (`POST .../deployments`).
  - Probar también con el navegador: con `not_found_handling` en «404-page», Cloudflare responde la 404 a las visitas directas sin pasar por el Worker. Por eso queda en «none» y la 404 la sirve el Worker.
- **Publicado hoy:** despliegue `af678ec3-5de5-4fa4-9971-8b0479c72f2f`, versión `d7752ace-7632-4338-9554-07607b43bb94` (11 dic 2026): 50 archivos como archivos de Cloudflare y 36 en el Worker.
- Antes de la ronda 21 se publicaba desde `amurek-v3-publicar` en la máquina del usuario.
- **Para volver a la versión anterior** a la ronda 21: en Cloudflare, Workers → amurek → Deployments, o `npx wrangler rollback 7a1c8e2b-5bb8-4f43-a7ab-f709f45d0142`.
- **Provisional en la web publicada:**
  - Las imágenes de `assets/ref/` son de terceros, sin licencia.
  - Las opiniones de clientes y tres nombres del equipo son de referencia.
  - Hay que cambiarlos por material real antes de promocionar la web.

## Verificado (11 dic 2026, ronda 21)

- **En vivo, en amurek.com:**
  - las ocho páginas y los archivos son idénticos a esta carpeta;
  - las redirecciones sin `.html` funcionan (también con `?f=`);
  - la 404 responde para lo que no existe;
  - las cabeceras de seguridad están en páginas y fotos;
  - en el navegador, a 1440 px y en un iPhone 13, sin errores.

- Una revisión automática en el home y las cuatro páginas, en 320, 360, 390, 414, 768, 1024, 1280, 1440 y 1920 px y en horizontal (844 × 390 y 1024 × 768). Sin desbordes hacia el costado y sin errores en la consola.
- En pantallas táctiles, todos los botones y enlaces miden 44 px o más de alto. La única excepción es el enlace «Inicio» del pie, que mide 41 px de ancho, por encima del mínimo de 24.
- Ninguna letra bajo 12 px. Los campos del formulario, de 16 px o más.
- En capturas:
  - Escritorio 1440: el elenco, los proyectos y el pie.
  - 1024: el pie en dos por dos.
  - 768: los proyectos en dos columnas.
  - 390: Nosotros, con el aviso de cookies.
  - 320: Proyectos y Contacto.
  - En horizontal: el video, el equipo y el Proceso.
- `?still` sin errores.

## Verificado (11 dic 2026, ronda 20)

- Home y las cuatro páginas en escritorio 1440×900, sin errores en la consola.
- El elenco del home: en reposo, los cuatro iguales; con el mouse, el retrato se abre, la luz sigue al cursor y las frases de los demás se recogen.
- En el teléfono, la cinta del equipo se desliza y deja ver el retrato siguiente.
- Nosotros: los cuatro retratos grandes, desfasados en escritorio y en una columna en el teléfono.
- Con `?still`: la luz queda encendida y quieta en su esquina; no hay revelado en el equipo.
- El destello, cuadro a cuadro en escritorio: puntos hacia la cámara, luz que crece desde la chispa, blanco, trama que se apaga y portada. Con «Saltar intro», a velocidad normal, en escritorio y teléfono: la entrada se quita y la página sigue viva, sin errores.

## Verificado (11 dic 2026, ronda 19)

- **Escritorio (1440×900) y teléfono (390×844)**, las cinco páginas de arriba abajo, sin errores en consola.
- **Filtro:** el verde de nk en las fotos y en el visor.
- **Revelado:** Servicios (foto), Proyectos (cuadrícula y lista), Equipo (home y Nosotros), «Qué hacemos», reels (sobre el video en marcha) y el visor de Proyectos: entra en trama con el filo menta, queda en color y vuelve al filtro al salir.
- **Cierres:** el panel menta con la trama aparece antes del footer en las cuatro páginas.
- **Proyectos:** la vista en lista (las tarjetas suben a su lugar, sin deformarse) y `?f=branding` llega filtrado.
- **Nosotros:** el texto se enciende al leerlo y la fila de puntos se llena etapa por etapa (en el teléfono, en vertical).
- **Contacto:** desde «Cotizar esto» llegan marcados Branding, Web y software y Redes y contenido, con «Quiero lanzar una marca.» escrito.
- **Entrada:** cuadro a cuadro (también en cámara lenta) en escritorio y teléfono: la chispa, la línea, la abertura con el borde en trama y la portada. La página sigue sana después.
- **`?still`** en las cinco páginas: sin entrada, sin revelado, todo el texto visible y las etapas encendidas.

## Verificado (11 dic 2026, ronda 18)

- **Escritorio (1440×900) y teléfono (iPhone 13):**
  - El mapa de video y Servicios con puntos nítidos y sin velo.
  - El filtro más suave en las fotos y en el visor.
  - La menta media en las secciones claras.
  - La salida de la entrada: el anillo de puntos que se abre desde la chispa.
  - «Y la lanzamos»: la carga, la onda y el vuelo del punto.
  - El aviso de cookies abajo a la izquierda.
- **Servicios:** los glifos cambian de un servicio a otro y la franja fija funciona en el teléfono.
- **Proyectos:**
  - El revelado al pasar el mouse: la trama con el filo menta, luego el color real y, al salir, de vuelta al duotono.
  - El filtro «Audiovisual» muestra Aurora y Brisa y lo anuncia.
  - El visor abre sin el contador.
- **Nosotros:** las cuatro líneas llegan a la chispa con su texto y dejan un claro para leer.
- **Contacto:**
  - La onda responde a elegir un servicio, escribir y completar.
  - `?servicio=Branding` llega elegido.
  - Enviar sin nombre lleva al campo con su mensaje.
- **`?still`** en las cuatro páginas: todo el texto se ve.
- **Resultado:** sin desborde horizontal y sin errores en consola.

## Verificado (11 dic 2026, ronda 17)

- **Escritorio (1440×900) y teléfono (iPhone 13):**
  - Todo el home de arriba abajo.
  - La entrada con Inter Display (también la palabra de puntos).
  - El claro del humo en la portada del teléfono y el del mapa de Servicios.
- **El botón «Pausar animaciones»** (quitado en la ronda 18):
  - Recarga quieta en el mismo punto y dice «Reanudar animaciones».
  - Al volver a entrar sigue quieta.
  - «Reanudar animaciones» lo devuelve todo.
- **`?still`.**
- **Resultado:** sin desborde horizontal y sin errores en consola.

## Verificado (10 dic 2026, ronda 16)

En escritorio (1440×900) y teléfono (iPhone 13): el saludo (la chispa y el isotipo de puntos), la pregunta y las cinco palabras escritas con puntos (también el viaje de una a otra), de cerca los puntos nítidos y sin motas; elegir con el mouse y con el teclado (Tab hasta «Una web» y Enter): la portada dice «pantalla.», Servicios se abre en «Web y software» y los cuatro «Cotiza tu proyecto» llevan el servicio; Esc entra sin elegir. La ola del borde del cierre en cuatro momentos. Todas las secciones y `?still`. Sin desborde horizontal. Sin errores en consola.

## Verificado (10 dic 2026, ronda 15)

En escritorio (1440×900) y teléfono (iPhone 13, 390×844): los cinco pasos de la entrada en trama y el viaje entre ellos, el isotipo de puntos, la salida y el nacimiento del humo de puntos en la portada; la portada sin entrada; el mapa punteado alrededor del video y en servicios (con el cambio de servicio); los arcos punteados; las cuatro etapas del relieve en filas de puntos; la trama del cierre hasta el footer. `?still` (todo nacido, sin pulsos). Sin desborde horizontal. Sin errores en consola. Investigación y fuentes en `INVESTIGACION-ronda15.md`.

## Verificado (9 dic 2026, ronda 14)

En escritorio (1440×900) y teléfono (iPhone 13, 390×844): los cinco pasos de la entrada y el paso entre ellos (cuadro a cuadro), el isotipo de puntos comparado con el trazado, «Saltar intro», la salida a la portada; las cuatro etapas del relieve y el barrido entre ellas; la trama del cierre con su pulso y la lupa del cursor hasta el footer; y la página completa de arriba abajo. `?still` con la página completa. Sin desborde horizontal. Sin errores en consola. Investigación y fuentes en `INVESTIGACION-ronda14.md`.

## Verificado (9 dic 2026, ronda 13)

En escritorio (1440×900) y teléfono (iPhone 13, 390×844): las cuatro etapas del proceso y el paso entre ellas (cuadro a
cuadro), Planes sin fondo y con el foco del plan al centro en el teléfono, el cierre con sus bandas hasta el footer, el
filtro nuevo (comparado lado a lado con el de la ronda 12), reels y servicios con el filtro también en el teléfono, y la
entrada completa. `?still` con la página completa. Sin desborde horizontal. Sin errores en consola.
Investigación y fuentes en `INVESTIGACION-ronda13.md`.

## Verificado (9 dic 2026, ronda 12)

En escritorio (1440×900): la entrada completa (el pulso menta entre ideas, el isotipo exacto, el destello al entrar), el video
al centro de la frase, el filtro nuevo en proyectos, las cuatro etapas del proceso, el foco de cada plan y el cierre menta que se
deshace en el footer. En teléfono (iPhone 13, 390×844): las mismas pantallas; en el proceso, el dibujo y su texto coinciden.
Tablet (768) revisada en capturas. Sin desborde horizontal en 375, 768, 1280 y 1920 px. `?still` con la página completa.
Sin errores en consola. Investigación y fuentes en `INVESTIGACION-ronda12.md`.

## Verificado (9 dic 2026, ronda 11)

En escritorio (1440×900): cada paso de la entrada y su salida a la portada, el video rodeado por el mapa, Servicios, Planes
en tinta, el cierre con la chispa y el footer. En teléfono (390×844): la entrada completa, Planes, el video, el cierre con la
chispa bajo el texto y la marca de agua. Sin desborde horizontal en 375, 768, 1280 y 1920 px (skill responsive-check);
tablet revisada en capturas. `?still` con la página completa alternando tinta y papel. Sin errores en consola.
Investigación y fuentes en `INVESTIGACION-ronda11.md`.

## Verificado (9 dic 2026, ronda 10)

En escritorio (1440×900) y teléfono (390×844): todas las etiquetas y títulos en el mismo borde, con el mismo tamaño y la misma
distancia; el punto del título de Servicios ya no cae solo; planes en filas; opiniones y preguntas sin tarjetas; la marca de agua
con su claro; la entrada sin los rectángulos oscuros en la frase; `?still`. Sin errores en consola.

## Verificado (9 dic 2026, ronda 9)

En escritorio (1440×900): marca de agua dibujándose, cortina de luz del visor (cuadro a cuadro), mapa de actividad de servicios,
cifras girando hasta su valor con la chispa, la gráfica final del proceso entera y quieta, planes editoriales, la chispa del cierre
y `?still`. En móvil (390×844): marca de agua, servicios, cifras, proceso, planes y cierre. Sin errores en consola.
Orden del home desde el cierre de la ronda 9: Portada → Qué hacemos → Ideas en movimiento → Reels → Proyectos → Cifras → Servicios →
Proceso → Equipo → Clientes → Planes → Preguntas → Cierre (desde la ronda 11, Equipo va antes de Proceso). Se quitaron los botones «Cotiza tu proyecto»
repetidos de Servicios y de Proceso (cada servicio ya tiene su «Cotizar…» y el menú lo tiene siempre a la vista).

No se probó en Safari ni en un móvil real.
