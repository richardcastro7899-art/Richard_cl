# Ronda 19 · filtro como nk.studio, el revelado en todas las fotos, páginas con más contenido y otra salida de la entrada (11 dic 2026)

Pedido del usuario, en resumen:

- El filtro de las fotos, como el de nk.studio (mandó una captura). Cree que es la saturación: las imágenes de fondo son menos saturadas.
- La animación de Proyectos que muestra el color al pasar el mouse le gustó: llevarla a todas las fotos que tienen filtro, y solo a esas.
- En Proyectos, «Puede ser el tuyo» y el footer se mezclan como uno solo: separarlos, quizá con el color de la marca. Lo mismo en las demás páginas.
- Las páginas se sienten vacías: falta información y contenido. Que se vean igual de bien que el home, con más movimiento, investigando cómo se diseñan y distribuyen las páginas de agencias creativas. El WebGL y la animación 2D, siempre como parte de la estética.
- La entrada le gusta, pero la web no debe aparecer con un círculo que sale del centro. Quiere algo que luzca bien, que transicione bien y que se sienta cómodo.

Copia de la ronda 18: commit `f3ed038`.

## El filtro de las fotos

**Lo que se midió en la captura de nk.studio:** se tomaron los tonos de las fotos de la captura, de lo más oscuro a lo más claro.

| Zona | Tonos medidos |
|---|---|
| Sombras | de `#01160E` a `#12342D` |
| Medios | de `#0B513F` a `#57857A` |
| Luces | de `#A3CDC3` a `#C5EADA` |

**Lo que dice la medición:**

- No es solo menos saturación. En la captura no queda nada del color original de la foto: ni pieles, ni cielos, ni rojos.
- Toda la foto se vuelve una escala de verdes: verde casi negro en las sombras, esmeralda en los medios y menta pálida en las luces. Es un **mapa de degradado** (cada gris de la foto se cambia por un verde), no un duotono suave encima de la foto.
- El filtro de la ronda 18 dejaba el 40 % del color real, y por eso se veía distinto.

**Lo que se hizo** (`#ad-duo` en el `index.html` y el mismo cálculo en `visor.js`):

- La foto pasa a grises.
- Cada gris se cambia por un verde de una escala de cinco tonos, sacada de la medición: de `#020B08` a `#D1F2E3`, aprox.
- Queda un 8 % del gris original para no perder el detalle en las caras y las texturas.
- El visor de Proyectos usa la misma escala dentro de su shader, así las fotos del visor y las del resto de la web son iguales.

## El revelado en todas las fotos con filtro

Al usuario le gustó el revelado de Proyectos de la ronda 18: el color real aparece en trama de puntos desde donde entra el cursor, con un filo menta. Se llevó a todas las fotos y videos que tienen el filtro, y a ninguna otra imagen.

- **Una sola pieza para toda la web** (`assets/mezcla/revelado.js`, WebGL). Un solo lienzo que se muda a la foto que miras, en vez de un lienzo por foto: así no se multiplican las capas WebGL.
- **Cómo se ve:** el color real aparece en trama desde el punto por donde entra el cursor, con el filo menta, en unos 0,9 s. Al salir, se recoge hacia donde sale el cursor, en medio segundo. Funciona sobre fotos y sobre videos en marcha.
- **Dónde está:**
  - En el home: «Qué hacemos», los reels, el visor de Proyectos (en el mismo shader del visor), Servicios y Equipo.
  - En las páginas: los servicios, los proyectos (también en la vista de lista) y el equipo.
- **Teclado:** también se enciende al llegar con el tabulador.
- **En el teléfono y con movimiento reducido** no hay revelado y queda el filtro de siempre. No hay mouse en el teléfono, y es la misma regla de la ronda 13: el color real, solo al elegir con el mouse. Con movimiento reducido el color aparece de una vez, por CSS.
- La pieza de la ronda 18 de Proyectos (`assets/paginas/revelado.js`) se borró: ahora es la misma de toda la web.

## El último llamado y el footer

**El problema:** en las páginas, el llamado final («Puede ser el tuyo.») estaba en tinta y el footer también. Se leían como una sola sección.

**Lo que hacen las referencias:**

- Koto termina Servicios con un bloque propio, con mucho aire, antes del pie: «For new projects, partnerships, and collaborations, contact us here» y un solo botón.
- Anagrama separa el final con una fila de oficinas y datos de contacto sobre una línea fina.

**Lo que se hizo:**

- Cada página termina con **el cierre de la marca**: el panel menta con la trama de puntos que baja hasta la tinta del footer. Es la misma pieza del home (`cierreTrama` en `fondos.js`).
- Se reusó a propósito: es el color de la marca, como pidió el usuario, y hace que el final de todas las páginas sea reconocible. El panel menta separa claramente el llamado del footer.
- Cada cierre tiene su propio texto, para no repetir:
  - Servicios: «Te ayudamos a elegir.»
  - Proyectos: «Puede ser el tuyo.»
  - Nosotros: «Conozcámonos.»
  - Contacto: «Escríbenos por donde prefieras.», con todos los canales.

## Las páginas internas: qué contenido y en qué orden

### Lo que se revisó

Se capturaron y revisaron estas páginas el 11 dic 2026:

- **nk.studio:** servicios, la página de un servicio (branding), trabajos, un caso (Pomelo), estudio y contacto.
- **Locomotive**, página de la agencia: un manifiesto grande, la misión y cómo trabajan, capacidades por disciplina, el equipo por áreas y la lista de premios.
- **Anagrama**, servicios y enfoque: las áreas de trabajo y, debajo, la lista detallada de lo que hacen en cada disciplina. Al final, oficinas y contacto.
- **Koto**, servicios: cada área con una frase de lo que logra, la lista de lo que incluye y un proyecto de ejemplo. Después, clientes, una opinión y el cierre de contacto.
- **Basement**, servicios y equipo.

También se leyeron guías sobre cómo se arman estas páginas (ver «Fuentes»).

### Lo que tienen en común

- **Servicios:**
  - Cada servicio dice para quién es, cómo se trabaja y qué entregas incluye (Koto, Anagrama, nk.studio).
  - Cada servicio lleva a proyectos de ese servicio.
  - htmlburger destaca, en las webs de agencias, una página de servicios con las especialidades y otra del proceso, que deja claro qué esperar.
- **Proyectos:**
  - Cada proyecto dice qué se hizo.
  - Se pueden filtrar por disciplina.
  - Las guías de casos de estudio (Webflow, HubSpot) usan reto, enfoque y resultado, con una maqueta sobria para que el trabajo mande. Sin resultados reales, lo honesto es decir qué incluyó cada proyecto y no inventar cifras.
- **Nosotros:**
  - Locomotive abre su página de agencia con un manifiesto en texto grande; después vienen la misión, cómo trabajan, las capacidades y el equipo.
  - Nielsen Norman Group: la página «Nosotros» debe explicar con claridad qué hace la empresa y transmitir confianza con detalles reales.
  - WorkflowMax reúne páginas «Nosotros» de agencias; algunas cambian las biografías por preguntas y respuestas.
- **Contacto:**
  - Koto y Anagrama dejan los datos de contacto y las oficinas a la vista, sin obligar a usar el formulario.
  - Unicorn Platform plantea el portafolio de una agencia como un sistema para que el cliente vea si encaja. Decir qué pasa después de escribir y responder las dudas antes ayuda a eso.

### Lo que se hizo en cada página

Todo sale de lo que ya dice el home o de lo que hace cada servicio. **No se inventaron clientes, cifras, plazos ni resultados.**

**Servicios:**

- El encabezado dice para quién es, cómo se trabaja y dónde.
- En cada servicio:
  - «Cómo lo trabajamos»: tres pasos sobre una fila de puntos que se enciende en menta cuando ese servicio es el que lees.
  - «Ideal para» y «Cómo se contrata».
  - Un enlace «Ver proyectos de …» que abre Proyectos con ese filtro puesto.
- Una **cinta** con todo lo que hacemos, que pasa lenta y se detiene al poner el mouse encima.
- **«Arma el equipo que necesitas»:** se parte de lo que la persona quiere lograr y no del nombre del servicio. Hay cinco objetivos, cada uno con los servicios que conviene juntar:
  - lanzar una marca
  - lanzar un producto o una campaña
  - crecer en redes
  - vender en línea
  - renovar tu imagen

  «Cotizar esto» abre el formulario con esos servicios marcados y el objetivo ya escrito.
- **«Por proyecto o todos los meses»:** las dos formas de trabajar, sin precios inventados.
- Preguntas que se abren y se cierran.

**Proyectos:**

- Cada proyecto dice qué incluyó.
- **Cuadrícula o lista:** la lista son filas con línea fina y la foto chica, con el mismo revelado. Al cambiar de vista, las piezas suben en cascada; no se estiran.
- Al filtrar, las piezas se deslizan a su nuevo lugar.
- Desde Servicios llega con el filtro puesto (`?f=branding`).
- **«Todo lo que cabe en un proyecto»:** cinco columnas, una por servicio, que llevan a Servicios.

**Nosotros:**

- «Quiénes somos» pasa a ser un manifiesto en texto grande que **se enciende palabra por palabra** al leerlo. Es animación 2D sobre el propio texto.
- Suma para quién y cómo trabajamos.
- **«Lo que cambia cuando todo nace junto»:** cinco proveedores frente a un solo equipo, fila por fila.
- **«De la primera idea al lanzamiento»:** cuatro etapas sobre una fila de puntos que se llena de menta al bajar, con lo que recibes en cada una. En el teléfono la fila es vertical.
- El equipo, con el revelado en las fotos.

**Contacto:**

- **«Qué pasa después»:** te respondemos, conversamos, te enviamos una propuesta y empezamos.
- Cinco preguntas que se abren y se cierran.
- El cierre con todos los canales: correo, WhatsApp, Instagram, Behance, LinkedIn y TikTok.

**El movimiento**, siempre con la misma trama de puntos y sin repetir un dibujo:

- Cada página conserva su pieza viva de la ronda 18: los glifos, la corriente y la voz.
- A eso se suman:
  - el revelado en las fotos
  - la fila de puntos de los pasos y del camino
  - el manifiesto que se enciende
  - la cinta
  - el cierre de la marca
- Con `?still` o movimiento reducido todo queda quieto y todo el texto se ve.

## La salida de la entrada: «la chispa se vuelve línea»

**El problema:** en la ronda 18 la web aparecía dentro de un anillo de puntos que crecía desde el centro. El usuario no quiere un círculo que salga del centro. Pide algo que luzca bien, que transicione bien y que se sienta cómodo.

**Por qué esta propuesta:**

- La marca es **un punto y una línea**: la chispa y la conexión. Es la regla de la línea gráfica desde la ronda 14. El círculo no era parte de ese vocabulario; la línea sí.
- **Comodidad:**
  - Una abertura horizontal, como un telón o un párpado, se lee de inmediato.
  - No tapa el centro, donde aparece el título de la portada.
  - No gira ni hace zoom.
  - Las guías de movimiento (Webflow) piden que cada animación tenga un propósito y guíe la atención.
- **Sin fundido:** como pide la línea desde la ronda 13, todo es un movimiento continuo.
- **El mismo filo que el revelado:** el borde de la abertura se deshace en la trama con los puntos del frente en menta. Así la entrada y las fotos hablan igual.

**Cómo se ve** (`inmersion.js`, WebGL, unos dos segundos y medio):

- El punto menta de la palabra elegida, o el del isotipo, se enciende.
- Se estira en una línea de puntos menta que cruza la pantalla.
- Desde esa línea, la entrada se abre hacia arriba y hacia abajo. El borde se deshace en la trama: los puntos se achican y los del frente son menta.
- La portada nace desde la chispa y su texto llega mientras se abre.
- Sin WebGL: la misma abertura, con una máscara lisa.

## Verificación

- Escritorio 1440×900 y teléfono, en el home y las cuatro páginas, bajando de principio a fin, sin errores.
- El revelado:
  - en las fotos de Servicios, la lista de Proyectos y el equipo
  - en los reels del home, sobre el video en marcha
- Proyectos:
  - con `?f=branding` muestra solo lo de branding
  - la vista de lista funciona
- Contacto, al llegar desde «Arma el equipo que necesitas»: los servicios quedan marcados y el mensaje queda escrito.
- La salida de la entrada:
  - cuadro a cuadro, en escritorio y teléfono
  - con «Saltar intro», a velocidad normal: la página sigue viva y sin errores
- Con `?still`:
  - no hay entrada ni revelado
  - no queda nada escondido
  - el manifiesto y el camino se ven completos

## Pendiente antes de publicar

- Los proyectos siguen siendo los marcadores del home: nombres, textos e imágenes de referencia de `assets/ref/`, que no se pueden publicar sin licencia.
- Tres nombres del equipo son marcadores.
- No se inventaron resultados, opiniones ni cifras.

## Fuentes

**Referencias visuales** (páginas revisadas el 11 dic 2026):

- nk.studio:
  - servicios: <https://www.nk.studio/services>
  - branding: <https://www.nk.studio/services/branding>
  - trabajos: <https://www.nk.studio/work>
  - caso Pomelo: <https://www.nk.studio/work/pomelo>
  - estudio: <https://www.nk.studio/studio>
  - contacto: <https://www.nk.studio/contact>
- Locomotive, agencia: <https://locomotive.ca/en/agency>
- Anagrama:
  - servicios: <https://www.anagrama.com/services>
  - enfoque: <https://www.anagrama.com/approach>
- Koto, servicios: <https://koto.com/services>

**Guías:**

- Nielsen Norman Group, «About Us» information on websites: <https://www.nngroup.com/articles/about-us-information-on-websites/>
- Webflow, cómo escribir casos de estudio: <https://webflow.com/blog/write-the-perfect-case-study>
- Webflow, principios de diseño de movimiento: <https://webflow.com/blog/motion-design-principles>
- HubSpot, ejemplos de casos de estudio: <https://blog.hubspot.com/marketing/case-study-examples>
- HubSpot, webs de agencias creativas: <https://blog.hubspot.com/website/creative-agency-websites>
- htmlburger, estructuras de páginas de servicios para agencias: <https://htmlburger.com/blog/best-service-page-frameworks-for-agencies-and-freelancers/>
- htmlburger, webs de agencias de diseño: <https://htmlburger.com/blog/design-agency-websites/>
- WorkflowMax, páginas de agencias: <https://www.workflowmax.com/blog/creatives/top-25-agency-pages-dont-know>
- Colorlib, ejemplos de webs de agencias creativas 2026: <https://colorlib.com/wp/creative-agency-website-examples/>
- Unicorn Platform, portafolios de agencias en 2026: <https://unicornplatform.com/blog/agency-portfolio-sites-in-2026/>
- Awwwards, galería de agencias de diseño: <https://www.awwwards.com/inspiration_search/design-agencies/>
