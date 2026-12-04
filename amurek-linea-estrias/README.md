# AMUREK · línea gráfica «el punto y el cristal»

Todo lo trabajado en la sesión del 3 y 4 de diciembre de 2026: instrucciones, decisiones, las tres
propuestas, las exploraciones, las versiones del inicio y los materiales de referencia.

**Estado:** el trabajo actual está en `web-claro/`: **Cristal claro** gustó (`v1.html`) y la ronda
siguiente, **red neuronal de vidrio** (`index.html`), está en trabajo. El detalle está en
[`web-claro/README.md`](web-claro/README.md). La línea Estrías se descartó. Nada de esto está publicado y amurek.com sigue igual.

## Qué hay en esta carpeta

| Carpeta | Qué es |
| --- | --- |
| [`web-claro/`](web-claro/) | **Propuesta actual**: solo el home, «Cristal claro» |
| [`web-estrias/`](web-estrias/) | Línea Estrías, descartada. En la raíz está la cuarta ronda; `_version-1/`, `_version-2/` y `_version-3/` guardan las anteriores |
| [`propuestas/`](propuestas/) | Las **tres propuestas**: Gota, Estrías y Capas |
| [`exploraciones/0-hilo-masa-y-vacio/`](exploraciones/0-hilo-masa-y-vacio/) | Punto de partida, de la sesión anterior: «hilo, masa y vacío» |
| [`exploraciones/1-piezas/`](exploraciones/1-piezas/) | Primera exploración: piezas que conectan |
| [`exploraciones/2-hilo/`](exploraciones/2-hilo/) | Segunda: el hilo (solo carga y entrada) |
| [`exploraciones/3-sinapsis-de-cristal/`](exploraciones/3-sinapsis-de-cristal/) | Tercera: sinapsis de cristal |
| [`materiales/`](materiales/) | Paleta, capturas y las [imágenes y videos de referencia](materiales/referencias/) |

## Cómo verlo en tu computadora

Se necesita [Node.js](https://nodejs.org). Entra a la carpeta que quieras ver y ejecuta:

| Carpeta | Comando | Dirección |
| --- | --- | --- |
| `web-claro` | `node serve.mjs 5280` | http://localhost:5280 |
| `web-estrias` | `node serve.mjs 5270` | http://localhost:5270 |
| `propuestas` | `node serve.mjs 5260` | http://localhost:5260 |
| `exploraciones/0-hilo-masa-y-vacio` | `node serve.mjs 5220` | http://localhost:5220 |
| `exploraciones/1-piezas` | `node serve.mjs 5230` | http://localhost:5230 |
| `exploraciones/2-hilo` | `node serve.mjs 5240` | http://localhost:5240 |
| `exploraciones/3-sinapsis-de-cristal` | `node serve.mjs 5250` | http://localhost:5250 |

En `web-estrias`, `?intro` repite la carga y la entrada, y `?sin` va directo a la portada.

## Marca

| Color | Valor | Uso |
| --- | --- | --- |
| Tinta | `#0A0A0A` | fondo oscuro y texto sobre claro |
| Papel | `#F5F5F3` | fondo claro y texto sobre oscuro |
| Menta | `#74EDC0` | color principal: punto y acentos |
| Menta profunda | `#0B5C45` | complemento |

![Paleta](materiales/paleta.png)

- Reemplaza al neón anterior (`#00FF8B`).
- Tipografía: **Inter Tight** para titulares e **Inter** para texto. No se cambia.
- **Logo sin cambios**: no se deforma con el vidrio y va sin ®.
- **Punto menta**: redondo como el del logo. Es la firma de la línea, como la barra «/» en NK Studio.

## Concepto

Ideas que conectan: personas, mentes neurodivergentes, conexiones neuronales. **Sin ser literal.**
Es una **agencia creativa**: editorial, elegante y atractiva, sin exagerar.
Referencia principal: [nk.studio](https://nk.studio).
Material de la línea: **vidrio liso y claro**, una sola pieza con borde biselado. El vidrio acanalado
(estrías) quedó descartado.

## Instrucciones y preferencias

### Línea gráfica
- Una sola línea en toda la web: carga, entrada, inicio, secciones, cierre y pie.
- El cristal predomina, combinado con 2D, WebGL y 3D en ciertas secciones.
- Editorial pero atractivo. Sin saturar ni exagerar.
- En algunas secciones claras (no en todas), líneas de fondo solo detrás del titular, que se funden con la página.
- Los fondos deben pertenecer a la línea: nada difuminado que se sienta aparte.

### Color y titulares
- El punto y el acento siempre en el mismo color de marca.
- Titulares de un solo color que transicionan. Nada de segunda mitad en gris.
- El punto final del titular va en acento.

### Imágenes y trabajos
- Todas del mismo tamaño y en composiciones ordenadas.
- Filtro del color de marca, **tenue**.
- Los trabajos se tienen que poder percibir bien detrás o a través del vidrio.

### Movimiento y experiencia
- Fluido, con buena experiencia de usuario y carga rápida al cambiar entre elementos.
- Sin retener el scroll salvo donde de verdad aporte.

### Lo que se descartó
- Partículas.
- Rompecabezas o piezas planas.
- Mostrar trabajos durante la entrada inmersiva.
- Formar el logo o el isotipo en la entrada o en la portada.
- Una esfera o punto gigante pasando sobre el titular de la portada.
- Cintas, esferas y filamentos como tema principal (se sentía lejos de una agencia creativa).
- Bordes celestes en los botones.
- Cortes de sierra en las estrías.
- Punto o canica negra en el cierre.
- Imágenes de distintos tamaños o escalonadas.
- Filtro de imagen encendido, y también dejar las fotos con sus colores originales.
- Un círculo de fondo detrás de las opiniones.
- Fondos en movimiento detrás de los titulares.
- La línea de estrías completa: «luce muy rara, sobrecargada y sin coherencia visual».

### Forma de trabajo
- Preferible entregar antes y recibir correcciones a hacer repasos largos.
- No publicar sin que se pida. La web publicada no se modifica desde este trabajo.

## Propuesta actual: Cristal claro

Parte de la portada publicada en amurek.com y usa un solo recurso de vidrio, repetido de la portada
al cierre. Prioriza el aire y una idea por pantalla. La descripción completa, las capturas y lo que
se comprobó están en [`web-claro/README.md`](web-claro/README.md).

![Portada de Cristal claro](web-claro/capturas/1-portada.jpg)

La pantalla de carga y la entrada inmersiva se harán cuando el home esté aprobado.

## Historial: Estrías, tercera ronda, sección por sección

| Sección | Lo que se pidió | Cómo estaba |
| --- | --- | --- |
| Carga | Gusta el punto que aparece al centro. Mejorar cómo aparecen las letras y alinearla con el resto | El punto viaja a su sitio, el logo se revela por columnas como las estrías y la pantalla sale como persiana |
| Entrada con scroll | Gusta la transición desde el punto. Presentarla de otra forma | Ventana de láminas que giran con tres retratos: «Nadie percibe igual», «Cada mirada abre un camino», «Ahí empieza la idea». Luego forman la escultura de la portada. Se puede saltar |
| Portada | Editorial, a partir de la original publicada, más larga, con cristal y 3D | Logo grande y «Agencia creativa», «Donde tu idea encuentra forma» con palabra que cambia, escultura de láminas en 3D, tarjeta de asesor y frase que se enciende al bajar |
| «Tu idea merece una marca que se note» | Imágenes iguales con filtro tenue | Tira de imágenes del mismo tamaño y líneas de vidrio detrás del titular |
| Showreel | Gusta mucho la transición | Empieza grande y con un solo scroll entra en «Ideas en movimiento» |
| Reels | Gustan, se quedan | Uno abierto y los demás en franjas |
| Proyectos | Cambiar de uno a otro sin demora | Un escenario y cuatro pestañas con miniatura, todo precargado |
| Un solo equipo | Gusta. Analizar si las formas encajan con el vidrio | Se mantienen las piezas conectadas, ahora en cristal acanalado sobre pared de estrías |
| Opiniones | Antes se sentían demasiado simples | Cinta de tarjetas de vidrio y cifras (de referencia) |
| Cómo trabajamos contigo | Gusta el cambio de forma. Cambiar «Y la lanzamos» y el fondo | Masa, red, aro y un núcleo que suelta una gota y abre aros. Fondo de estrías definidas |
| Equipo | Gusta | Sin cambios de fondo. Salvo Richard Castro, los nombres son de referencia |
| Planes | Gustan | Tarjetas iguales |
| Cierre y pie | Como la web original, con cristal y sin punto negro | Texto y lista sobre menta, ola vista a través de estrías y pie con «amurek» grande |

### Capturas de la tercera ronda

| Entrada | Portada |
| --- | --- |
| ![Entrada](materiales/capturas/1-entrada.jpg) | ![Portada](materiales/capturas/2-portada.jpg) |
| **Líneas de fondo** | **Proceso: la conectamos** |
| ![Líneas de fondo](materiales/capturas/3-lineas-de-fondo.jpg) | ![Proceso](materiales/capturas/4-proceso-red.jpg) |
| **Proceso: y la lanzamos** | **Cierre** |
| ![Lanzamos](materiales/capturas/5-proceso-lanzamos.jpg) | ![Cierre](materiales/capturas/6-cierre.jpg) |

## Las tres propuestas

Antes de construir sobre Estrías se presentaron tres maneras de ver una mente, cada una con un solo
recurso de cristal repetido en la carga, la portada, las secciones, el cierre y el pie.

### 1 · Gota

![Gota](propuestas/miniaturas/gota.jpg)

El punto del logo se vuelve cristal líquido. Cada mente es una gota; cuando dos se tocan, se funden
y aparece la idea.

- **WebGL:** gotas que refractan los titulares y se unen con el scroll y el cursor.
- **2D:** lente de aumento sobre el retrato y los servicios.
- **Tono:** claro, limpio, mucho aire. Papel, tinta, profunda y menta.
- **Quedaba por afinar:** al pasar sobre algunas letras se formaban manchas raras.

### 2 · Estrías (elegida)

![Estrías](propuestas/miniaturas/estrias.jpg)

Vidrio acanalado sobre personas. Cada cabeza percibe con su propio patrón; donde se encuentran, la
imagen se aclara.

- **WebGL:** retratos que cambian estría por estría y se abren donde miras.
- **2D:** lamas de cristal que se alinean en cada servicio.
- **Tono:** fotográfico, de revista, sereno. Tinta, papel, profunda y menta.
- **Por qué se recomendó:** es la que más se siente agencia creativa, pone a las personas al centro y la idea neurodivergente se entiende sola.

### 3 · Capas

![Capas](propuestas/miniaturas/capas.jpg)

Cortes de vidrio de una mente. Separados muestran patrones distintos; una señal los cruza y,
alineados, forman la idea completa.

- **3D:** láminas grabadas que se abren, se conectan y se alinean.
- **2D:** curvas que se dibujan en la carga, los cortes y el cierre.
- **Tono:** calmo, de galería, preciso. Niebla (tono derivado de la profunda, sin aprobar), tinta, profunda y menta.
- **Quedaba por afinar:** al comienzo el vidrio se notaba poco. Carga Three.js desde internet.
- **Idea guardada:** su lámina final es la imagen más clara del cerebro; puede sumarse como sección.

## Recorrido de la sesión

| Paso | Qué se pidió | Qué se hizo | Respuesta |
| --- | --- | --- | --- |
| 0 | Ver la web publicada en amurek.com | Se mostró la versión publicada | Gusta, falta coherencia gráfica |
| 1 | Nueva carga y entrada, sin trabajos ni partículas, algo que se construya con el scroll | **Piezas** | Se aleja del concepto; gusta la curva, el rompecabezas se siente plano |
| 2 | Analizar el inicio y hacerlo más inmersivo, con conexiones neuronales | **El hilo** | Pidió detenerse y quedarse con lo hecho |
| 3 | Unir referencias de cristal con líneas y tema neuronal | **Sinapsis de cristal** | Gusta la idea, pero se aleja de una agencia creativa |
| 4 | Propuestas nuevas, editoriales, como NK Studio | **Gota, Estrías y Capas** | Elige Estrías |
| 5 | Cuidar cortes de sierra, que los trabajos se vean y usar el punto como firma | **Estrías**, primera versión del inicio | La dirección gusta bastante |
| 6 | Letras de la carga, portada, imágenes, color, showreel, proyectos, servicios, opiniones y proceso | Segunda ronda | La portada no convence |
| 7 | Portada editorial, nueva entrada, líneas de fondo, filtro tenue, proyectos rápidos, proceso y cierre | **Tercera ronda** | Se aleja del vidrio; se siente cargada |
| 8 | Más cristal, una sola línea, fondos quietos, portada desde la publicada, servicios con imagen, opiniones sin círculo y nueva carga e inmersiva | **Cuarta ronda**: un solo vidrio acanalado en toda la web | Rechazada: rara, sobrecargada y sin coherencia |
| 9 | Otra propuesta, solo el home, con estética de agencia creativa y buscando en la red | **Cristal claro** | Pendiente de revisión |

### Observaciones con captura

La curva de la primera exploración gustó; el rompecabezas no:

![Curva y piezas](materiales/observacion-curva-y-piezas.png)

Los cortes de sierra que hubo que corregir en las estrías:

![Cortes de sierra](materiales/observacion-cortes-de-sierra.png)

## Referencias

- [nk.studio](https://nk.studio): referencia principal de línea editorial
- Dribbble: [3D Illustration System](https://dribbble.com/shots/27532349-3D-Illustration-System), [3D logo animation, glass](https://dribbble.com/shots/27370449-3d-logo-animation-Glass-premium-brand-concept), [Intelligent shape for LLM brand](https://dribbble.com/shots/27235348-Intelligent-shape-for-LLM-brand), [Pomo logo CGI](https://dribbble.com/shots/27266245-Pomo-logo-CGI-by-Milkinside), [Brain icon, thinking process](https://dribbble.com/shots/24139321-Brain-icon-Thinking-process), [Liquid Glass Orb](https://dribbble.com/shots/27724881-Liquid-Glass-Orb), [búsqueda de cintas de vidrio](https://dribbble.com/search/glass-ribbon-green-brand-3d)
- [Video de Shutterstock: formas triangulares y flujos de información](https://www.shutterstock.com/video/clip-4246834119-triangular-shapes-visual-pathways-information-flows-technological)
- Codrops: [rejilla de vidrio líquido](https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/), [HAOQI.DESIGN por dentro](https://tympanus.net/codrops/2026/08/15/inside-haoqi-design-letting-dom-and-webgl-share-a-retro-futurist-stage/)
- [21st.dev: cintas de vidrio](https://21st.dev/@ham7a311/components/glass-ribbons)
- [Awwwards, sitio del año 2024](https://www.awwwards.com/annual-awards-2024/site-of-the-year) y [caso Igloo Inc](https://awwwards.com/igloo-inc-case-study.html)
- [Fichas de Truchet](https://en.wikipedia.com/wiki/Truchet_tile)

### Imágenes y videos de referencia

**Son de terceros** y algunas imágenes llevan marca de agua. Están solo como referencia de trabajo:
no usarlas en la web ni en piezas publicadas sin tener la licencia.

| Video | Peso y nota |
| --- | --- |
| [`389859_medium.mp4`](materiales/referencias/videos/389859_medium.mp4) | 12 MB |
| [`312139_medium.mp4`](materiales/referencias/videos/312139_medium.mp4) | 3 MB |
| [`359787_medium.mp4`](materiales/referencias/videos/359787_medium.mp4) | 31 MB |
| [`378375_medium.mp4`](materiales/referencias/videos/378375_medium.mp4) | 6 MB |
| [`27669-365224683_medium.mp4`](materiales/referencias/videos/27669-365224683_medium.mp4) | 7 MB |
| [`63331-506377495_medium.mp4`](materiales/referencias/videos/63331-506377495_medium.mp4) | 7 MB. Autos en una calle: no se usó |

| | |
| --- | --- |
| ![Torsión azul](materiales/referencias/imagenes/1-torsion-azul-iridiscente.webp) | ![Cinta azul y dorada](materiales/referencias/imagenes/2-cinta-azul-y-dorada.png) |
| ![Aros con reflejos](materiales/referencias/imagenes/3-aros-con-reflejos.png) | ![Cinta lila](materiales/referencias/imagenes/4-cinta-transparente-lila.png) |

## Pendiente

- Revisar la propuesta Cristal claro.
- Pantalla de carga y entrada inmersiva en la misma línea, cuando el home esté aprobado.
- Aplicar la línea a las demás páginas, que conservan el diseño anterior.
- El inicio nuevo no usa `main.js`: faltan el aviso de cookies, la analítica y «Preferencias de cookies».
- Dar botón de pausa a los videos de fondo.
- Quitar `noindex` de `index.html` antes de publicar.
- Reemplazar fotos, videos, opiniones, cifras y nombres de referencia, y revisar licencias.
- Probar en teléfonos reales, Safari y Firefox, y pasar axe, Lighthouse y un lector de pantalla.

## Para retomar el trabajo en otra sesión

1. Leer este documento completo, incluidos los mensajes originales de abajo.
2. Trabajar sobre `web-claro/`.
3. Mantener la línea: vidrio liso y claro, punto menta, tipografía y logo sin cambios, y mucho aire.
4. No publicar ni tocar la web publicada sin que se pida.

## Anexo: mensajes originales
Los pedidos tal como se enviaron. Muchos son dictados por voz: «giro», «geo» y «Hue» significan **Hero** (la portada).

### 1. Mostrar la web publicada

> Puedes buscar, bueno, aquí en mis archivos o aquí en las sesiones, la web que se armó, la misma que está en amurek.com y muéstramela por aquí.

### 2. Carga, entrada y color nuevo

> Perfecto. Ahora vamos a modificar ciertas cosas de la página, ¿ok? Porque mira, a mí me gusta realmente esa versión. Me gusta, me gusta. Solamente quisiera mejorarla más para que la línea gráfica tenga un poco más de coherencia en todo, ¿verdad? Primero empecemos con el tema del... Vamos a empezar por algo sencillo, ¿ok? Algo que tal vez pareciera que es mucho, pero que sirve. Eh, Vamos primero con el tema de la pantalla de carga y la parte inmersiva, ¿ok? El concepto de la marca son prácticamente ideas que conectan, o que es el tema neurológico de las personas neurodivergentes, ¿no? Que es el tema de conexión y ese tipo de cosas. Ahora, yo sí quiero que se note un poco el tema de la marca, me gusta, y luce caro, eso me gusta, ¿verdad? Entonces quiero hacer unas cuantas modificaciones. Quiero que, ¿cómo te explico? Quiero que, a ver, el inicio realmente yo no quisiera mostrar mis trabajos mientras yo voy haciendo la parte inmersiva del scroll, ¿verdad? Quiero algo que se sienta más fluido y que tenga el concepto de la marca en la parte inmersiva, ¿verdad? La experiencia de usuario debe ser adecuado, debe ser atractivo, dinámico y debe ser tener un toque elegante, ¿ok? Asimismo, el tema de la pantalla de carga debe tener el concepto de la marca, el tema neurodivergente, ideas que conectan, el tema de todo eso de ahí, ¿no? Obviamente, recuerda que nada tiene que ser 100%, eh, ¿cómo te digo? El concepto de la marca no tiene que ser 100% ser tan literal. O sea, si yo digo que el tema neurodivergente, no lo vamos tan literal. Hagámoslo de una manera que sirva. Ahora, el tema de las partículas, a mí no me gusta eso de las partículas. Eso sí, tal vez te quites porque no me gusta. Entonces, primero vamos trabajando con la pantalla de carga y la pantalla de inmersiva, ¿ok? Yo no quisiera que salga que salgan mis presentaciones o trabajos en la pantalla inmersiva, preferible. Podríamos hacer esa, es que mira, vamos a hacer una estructura. No sé si tú quieres hacer una estructura 3D o tal vez una estructura 2D, animación 2D, con WebGL, y podríamos hacer que mientras uno va haciendo scroll se va construyendo. Pongámosle como un rompecabezas, o como una estructura que se va construyendo poco a poco. No quiero que se cree el isotipo ni el logo, no, una estructura que tenga que ver con el concepto de la marca y que vaya apareciendo texto o cosas que motiven al cliente a querer adentrarse más, querer conocer más de la marca. ¿Ok? Entonces, eso empezamos por ahí. Ya puedes investigar referencias en internet, imágenes, videos y toda esa cuestión. Primero hagamos eso, solamente esa pequeña modificación y muéstramelo para ver cómo queda. Algo más que se me olvidó mencionarte es que el color de la marca, más que nada la paleta de color, se ha modificado, ¿no? Ya te paso yo los colores para que tú los tengas y sepas qué colores son los que están usando ahora para la marca. Más que nada es el color principal, ¿no? Y los otros son como colores complementarios, por así decirlo.
> _(con 1 imagen adjunta)_

### 3. Más coherencia con el inicio

> Ok, mira, viendo la vista previa, sí, me agrada, pero siento que, no sé, la estamos alejando un poco del concepto que teníamos de todo el resto de la web. No sé, yo lo siento así. Trata de ver, de analizar primero la web que tenemos, ¿verdad? Analizar más que nada el home, en la parte de las animaciones 2D y el WebGL y ver qué concepto se adaptaría para que todo luzca igual, ¿ok? Y modifícame todo el home y toda la parte de carga y la parte inmersiva. Trata que la parte inmersiva tenga una buena experiencia de usuario y no simplemente sea algo sencillo, porque no me da mucha sensación. Incluso, mira, la pantalla de carga, esas cuadrículas como que más o menos tienen algo de idea. Me gusta me gusta la curva que tú creaste, me gusta, siento que le da esa sensación de línea gráfica, pero así como rompecabezas como que no sé, no me convence. Entonces, si no me gusta la idea del rompecabezas realmente, si la siento muy plana, muy normal. Trata de tú buscar en internet imágenes, referencias, un concepto que se adapte más a lo que ya tenemos. Y para algún tema neurodivergente, el tema de línea gráfica, que se adapte y que sea más inmersivo. Y trata de que sea más inmersivo. Tú mira cómo podrías hacer ¿cómo se llama? La parte la parte inmersiva para que cuando entre el cliente lo vea y se sienta como una experiencia de usuario adecuada. Tú hazla como tú consideres, como creas que es la mejor manera, pero sí, aplicando el concepto, la dirección de arte, el concepto de la marca, el tema de neurodivergente, el tema de las ideas que conectan, temas de todo eso de ahí, todo eso, tema de las conexiones neuronales y esas cosas, ¿no? Eh, hazlo como consideres, pero que se sienta como una línea gráfica y adaptarlo en todo el home también, aparte de ahí. Usa WebGL, animación 2D. Si crees que tienes que usar animación 3D, puedes usarlo también, no tengo problema.
> _(con 1 imagen adjunta)_

### 4. Detener los cambios

> Mm, de Detente no me gustó realmente. O sea, mantente en lo que hiciste hasta ahorita nomás.

### 5. Referencias de cristal

> `389859_medium.mp4` `63331-506377495_medium.mp4` `389859_medium.mp4` `312139_medium.mp4` `312139_medium.mp4` `359787_medium.mp4` `378375_medium.mp4` `27669-365224683_medium.mp4`
> https://dribbble.com/shots/27532349-3D-Illustration-System , https://dribbble.com/shots/27370449-3d-logo-animation-Glass-premium-brand-concept , https://dribbble.com/shots/27235348-Intelligent-shape-for-LLM-brand , https://dribbble.com/shots/27266245-Pomo-logo-CGI-by-Milkinside , https://dribbble.com/shots/24139321-Brain-icon-Thinking-process , https://dribbble.com/shots/27724881-Liquid-Glass-Orb , https://www.shutterstock.com/video/clip-4246834119-triangular-shapes-visual-pathways-information-flows-technological , Ok, te dejé algunas referencias de texturas, videos, cosas que se podrían usar de cómo quiero que se vea. O sea, quiero como que se unan ambas y el tema de las líneas, el tema neuronal y todo. Se representa así, textura, la textura y todo. Es lo que siento lo que le va a dar esa línea gráfica única. Y quisiera que la unes y me propongas algo y aplícalo en todo, en el home, en la parte de la propia carga y en la parte inmersiva. Es algo que siento que luce bien y que se puede mezclar ambas cosas. Si te das cuenta, es como un cristal, como un tema de glass, cosas así, ¿no? Entonces eso para mí eso es genial.
> _(con 4 imagenes adjuntas)_

### 6. Pedir propuestas nuevas

> A ver, mira, me agrada la idea, pero siento que la estás haciendo demasiada, pero demasiada alejado de lo que sería una agencia creativa. Recuerda que era una agencia creativa y el estilo es algo editorial, ¿ok? No es tan exagerado. Y recuerda que el concepto de la marca son las personas, los cerebros neurodivergentes, las conexiones de ideas, eh, el tema cerebral, cosas así como que conexiones de neuronas, las conexiones neuronales. Y a eso quiero que le añadas el efecto de cristal que hemos estado trabajando, que lo añadas en 2D, animaciones 2D, en animaciones 3D, en WebGL, ¿ok? No quiero que me uses lo mismo que habíamos trabajado anterior y que nada más lo haga cristal. No, eso no me refiero. Dame propuestas nuevas. A eso me refiero. Propuestas nuevas y que toda la web se sienta que tiene una línea gráfica, ¿ok? Que los colores, las estas, todo sea, y obviamente tiene que lucir elegante sin lucir demasiado saturado o que exagerado, sino que un tono. Por ejemplo, mira, nk.studio, ellos tienen un, un muy buen branding, eso me gusta. Así que hazlo y mira.

### 7. Elegir Estrías

> O sea, sí, me gusta el tema de las estrías. O sea, me gusta, podríamos empezar con eso y ver cómo sale. Únicamente sí te diría que cuides ciertos detalles de, o sea, que cuides ciertos detalles porque, por ejemplo, mira, te adjunto una imagen, en esta imagen cuando se ponen verticales las líneas se ven como pixeleadas o como cortes de sierra, ¿no? Y asimismo, si yo presento trabajos o cositas así, me gusta que la gente pueda verlo, pero date cuenta que se pueden visualizar a través de esto, las imágenes, pero al mismo tiempo tendría como que ese problema de no poder percibir los trabajos de manera correcta, ¿no? Igual tú aplícalo como creas que es lo adecuado, pero me gusta el tema de las estrellas, siento que es verdad, tiene un aire más editorial y me gusta realmente. Aplícalo con lo que tenemos, veamos cómo lo puede trabajar, pero acuerda que todo se debe sentir como una misma línea gráfica. eh, por ejemplo, si te das cuenta, NK.studio, ellos tienen un slash, ¿verdad? Inclinado, con un slash inclinado que siempre suelen ponerlo atrás de ciertas palabras o cosas así, que es como que digamos su línea gráfica, ¿no? Nosotros tenemos algo parecido, que es nuestro puntito, el puntito menta, ¿no? Que también se usa para ciertos lugares, eso también funciona. Y es lo que te digo, o sea, tratemos o sea, de ver cómo ellos trabajan, analizar mucho el tema de NK Studio y vemos cómo lo podemos implementar. Si necesitas buscar más referencias de otras agencias o visuales o lo que sea, podemos hacerlo. Asimismo, tal vez ponerle un poquito de WebGL, animaciones 2D o animaciones 3D, pero con la misma línea gráfica que me has propuesto, que hemos estado trabajando, ¿no? Recuerda que todo tiene que ser coherente, una experiencia de usuario adecuado, y todo y se siente esa esencia que queremos construir, que te dije desde un principio, que queremos que se sienta un poquito más de agencia creativa como tal, que es como un poco más editorial, ¿no? Sin exagerar. Y ya, entonces, eso, ya te paso lo que te digo de los 10 de sierra para que tú puedas verlo. Y de ahí me parece muy bien todo. Así que dame la propuesta de la pantalla de carga, de la parte inmersiva y del home para ver cómo queda.
> _(con 1 imagen adjunta)_

### 8. Segunda ronda de observaciones

> Ok, perfecto. Mira, me gusta la dirección, me gusta bastante. Algo que tal vez te diría es tal vez la pantalla de carga. Me gusta cómo aparece el puntito en medio y luego transiciona, pero no me gusta cómo aparecen las letras. Se siente raro cómo aparecen así. Trata de la pantalla de carga, mejor el tema de cómo aparecen las letras, ¿no? Lo otro que te diría es de que, mira, el Hue me gusta la animación de inmersiva, la que entonces scroll y todo, y de ahí transiciona, ¿no? Del punto automáticamente transiciona al otro. Me gusta, me agrada. Eh, Me agrada. Ahora, lo que yo no sé si es adecuado que en el Hero vaya de fondo el punto. Analízalo, mira si es adecuado, como lo tienen las otras marcas. Y no se siente raro, o se siente que funciona o no funciona. Tú mira, analízalo ahí. Ya, obviamente tampoco quiero que pongas el isotipo ahí, no quiero eso. Ya, y mira si es que tal vez el Hero se lo puede mejorar, el Hero de alguna manera, para que funcione, o para que luzca mucho mejor, no sé. Y lo otro que te diría es de que, por ejemplo, el botón de cotiza tu proyecto ahí en el Hero, al tiene como que unos bordes de color celeste que se ven medio raros. Trata de que, no sé, de corregir eso de los bordes. Y ahora, mira, quiero que las imágenes, me doy cuenta que en las imágenes que tú pones en tu idea merece una marca que se note. Se siente raro, se siente como que, o sea, no me gusta que haya unas más largas, otras más verticales, no. Trata de que todas estén en el mismo tamaño, ¿no? Eh, y ponles un filtro del color de la marca, eh, para que la imagen no se sienta tanto saturado con tantos colores, ¿no? Ahora, otra cosa que estoy cuenta es que estás usando el punto, otro color del punto, y debe tener el mismo color de la marca, porque se siente raro que haya otro color de marca en el punto, en el acento. Eso trata siempre de tener el mismo color de la marca, ¿no? Eh, y, y de ahí, ¿qué más te diría? Ya, mira, lo de ideas en movimiento a mí me agrada, me gusta, me agrada. Tal vez te diría de que la imagen no salga desde tan grande, sino que empiece desde más chiquito. Por ejemplo, a mí me gustaba como lo teníamos antes, cómo se mostraba y se hacía zoom. Obviamente no me gustaba el doble zoom que se hacía, que se hacía grande, otra vez chiquito y transicionaba. No me gustaba del todo. Podríamos hacer como que empieza grande, que ya está grande, o sea, ideas en movimiento ya está grande el scroll, ¿verdad? O sea, el video ya está grande. Y cuando yo voy a transicionar, hago un scroll, el efecto de scroll, que mantengo el scroll y el showreel transiciona a un texto pequeño, ¿ok? Que es como se tenía antes, pero antes era en dos partes, ahora solamente quiero uno. La parte de, por ejemplo, el contenido que tiene el scroll, me doy cuenta que tienes así mismo los colores, ponle el mismo filtro también para que no se sientan que hay muchos colores saturados. Eh, Otra cosa es que no me gusta mucho la presentación de cómo se está poniendo, una más arriba, otra más abajo. Trata de presentarla de otra manera que luzca más atractivo, ¿no? Y la parte de proyectos que es seleccionados, ideas que ya toman forma. Ya mira, algo que me estoy cuenta es que tú estás poniendo también el resto de las palabras como de color gris. No me gusta eso realmente. Siento como que, no sé, se siente raro. Trata de ponerla una sola como que transicione y ya. Así mismo, mira, lo del proyecto seleccionado también me estás poniendo lo más grande, lo más chiquito. Y no se siente como que fuera un, algo atractivo, ¿no? O sea, como que tuviera algo atractivo y ese tipo de cosas, ¿no? Se siente raro. O sea, se siente como que todo es ordenado y eso no sucede. El tema de un solo equipo para que tu marca, mira, ahí no me gusta cómo estás presentando el tema del este, se siente muy sencillo, muy normal. Eh, y luego pone los que dicen nuestros clientes, ok. Pones lo que dicen nuestros clientes. Pero no me agrada, se siente demasiado simple también, no se entiende. A ver, mira, a mí me gustaba mucho cómo se teníamos antes el tema del diseño, pero obviamente con esta dirección de arte y todo había que modificarlo, ¿no? Yo lo entiendo completamente. Por ejemplo, lo del plan es elige plan, me agrada más siendo sincero. Te diría también el tema de los botones, que quiero este plan, tiene unos bordes así mismo alrededor. Lo que tal vez te diría que sí, tal vez podríamos corregir. El tema de, por ejemplo, del footer, donde dice empieza tu proyecto con nosotros, también me agrada, tampoco lo veo mal. Sí me agrada también cómo se presenta, creo que se lo podría mejorar un poquito. Y así mismo dice, donde te encuentra forma. Me gustaba cómo terminaba el giro con el amur acá abajo así. O sea, mira, hay muchas cosas que a mí me gustaba del anterior, ¿ya? Por ejemplo, a mí me gustaba mucho el tema de las animaciones 2D, el WebGL, animaciones 3D que se ponían en ciertas partes de las secciones. Eso me gustaba, le daba una estética un poco más diferente, que date cuenta que nk.studio también pone esas animaciones en ciertas secciones. Entonces, así mismo yo quería ponerlo aquí en ciertas secciones, obviamente con el tema de lo que se hizo del diseño de arte, ¿no? Que era el tema de los cristales y esas cosas, pero con nuestra marca. Entonces, esa propuesta sí quisiera que tal vez me la mejores, porque sí se siente que le falta esa intención de la marca, o sea, para que se vea mucho más atractivo. Acuérdate que necesita tener que todo tenga el mismo diseño de arte, no se sienta simple. O sea, quiero que se sienta editorial, pero atractivo, así como nk.studio. Date cuenta que ellos son editorial, pero un editorial mucho más atractivo, y así mismo. Hay cosas que me gustaban del anterior que se pueden usar aquí y se las pueden mejorar. Por ejemplo, hice 4 lecturas de tu idea, cómo trabajamos contigo, pones pensamos idea, lo que conecta con tu público, la damos forma y lanzamos. Pones imágenes, pero siento que esas imágenes no sería mejor poner como teníamos antes, algo de un WebGL, una animación 2D o 3D que vaya cambiando de forma o vaya mostrándose otra cosa o que cambie transiciones. Pero obviamente con la estética de cristal que hemos estado trabajando. Ya no quiero la misma estética que estaba antes, por si acaso, ni las mismas animaciones 2D que teníamos antes, ni esas cosas, ¿no? Sino que ahora vaya con el concepto de cristal que estamos armando.

### 9. Tercera ronda de observaciones

> A ver, mira, el Hero no me está gustando como lo estás haciendo de la vista previa que estoy viendo. Eh, Siento que no me agrada el Hero. O sea, no siento que tiene la estética. Acuérdate que tenemos que tener la misma línea gráfica que estamos teniendo de cristal, de toda esa cuestión que hemos estado trabajando. Por ejemplo, el anterior se sentía más editorial. Este aquí no la siento así. Esa esfera grandota que es un punto, no me gusta. O sea, como tener el punto va a pasar por encima. Se ve feo, no me gusta. Trata de hacer otra propuesta. Si tú crees que preferible usamos el que teníamos antes y se modifican ciertas cosas de la sección de la página web original, la que trabajamos de inicio, eh, y si el estilo cree que el giro está bien ahí y que se lo puede mejorar, como que tal vez haciéndolo más largo, como sea, pues ese podemos iniciar desde ahí, ¿no? Y añadirle el efecto de cristal en ciertas partes o cosas así, animaciones de 3D, WebGL, donde tú creas. No, pero no me gusta realmente cómo estás presentándome el geo. No le veo sentido realmente. Siento que ya te saliste mucho de la línea que hemos estado trabajando y eso es lo que quiero que mantengas, ¿no? Y ahora necesito que mantengas el mismo tema de la línea gráfica, eh, que mantengas eso, porque eso es algo que sirve, ¿no? Así que quisiera que eso de ahí mantenga. Y otra cosa es que me di cuenta, que si te das cuenta en la página web de nk.studio, ellos en las secciones claras o blancas, ellos tienen como que en ciertas partes o sea, no en todas las secciones blancas, pero en ciertas partes de los titulares, al fondo tienen como unas líneas, si te das cuenta, de fondo, como un background de fondo. Solamente donde va el título, por lo general suelen tener eso, eh, y luego desaparece o se va acoplando con la web y en ciertas secciones es blanca. Es algo que también me gustaría añadir, pero obviamente con la línea gráfica y con el estilo que estamos manejando, que es el tema ¿cómo se llama? Con el estilo de cristal que hemos estado manejando, ¿no? O sea, todo eso de ahí, y eso quisiera que lo añada. Y date cuenta también cómo ellos manejan su giro. Su giro es mucho, también tienen un WebGL, una animación 2D o 3D. Eso también quisiera, o sea, ten en cuenta eso. O sea, eso sí puedes hacerlo, por favor, porque no me está gustando realmente. Y de ahí procede con el resto que ya hemos trabajado. Ok, y otras cosas a corregir es ok, mira, a mí me gusta la parte de la pantalla de carga, pero no sé, trata de que la estética sea más lineal con todo lo que hemos trabajado. Luego viene la parte inmersiva, la del scroll. Me gusta, pero siento que podemos mejorarla. Ahora, mira, lo que tiene que predominar en la web es la estética que estamos llevando ahora, que es la parte de cristal, ¿no? O sea, eso trata de que tenga la misma línea gráfica, todo tenga la misma línea gráfica, todo sea coherente, ¿ya? Eh, Trata de que predomine todo, que todo sea coherente, ¿no? La parte inmersiva de cuando uno es scroll y va teniendo eso no me gusta esa de ahí. Trata de cambiarla por otra forma en presentarla. Ahora, como te dije, el Hero no me gustaba. Eso ya te lo dije, entonces tienes que ya cambiarlo. Ahora, la parte de los filtros de las imágenes me gusta, pero ahora siento que está demasiado fuerte. Está demasiado fuerte el tema del filtro, se ve demasiado foco, está demasiado encendido. Trata de ponerlo un poquito más tenue. La parte del showframe me gusta cuando transiciona, lo veo excelente. Me agrada realmente. Eh, y la parte de los reels me gusta. Eh, Tal vez te diría de que o sea, me gustan los reels, me gustan realmente los reels, no mucho que decir, así que vamos a dejarlo ahí. Y la parte de los proyectos seleccionados, mira, me gusta, lo que no me gusta es que tenga que ver con el tema de carga, de que haya que cargar, de que demore tanto en pasar de uno al otro. Trata de que tal vez la carga de una sección a la otra sea así mismo, que no demore tanto. Ahora, en eso es ahí como que mira tú, o si tú crees que hay otra forma de presentarlo que sea más atractivo, pero obviamente que se alinee con el tema de la línea gráfica que estamos manejando, del estilo y todo, ¿no? ¿No? En ese sentido. Ahora la parte de un equipo para que tu marca crezca, sí, me gusta realmente eso de ahí. Igual tú analiza si tú crees que esa forma hecha por WebGL, 2D o 3D, no sé qué estará hecha, es la adecuada para presentar o para que forme parte de la línea gráfica de la marca. Si tú crees que esas formas, o sea, las formas o la estética funcionan junto con la estética de, del, del vidrio o de esa cosa que estamos manejando que tú me propusiste. Mira si tú crees que funciona así eh, o no. Eso sí tienes que analizarlo porque tiene que ir con la estética que tú me habías propuesto de un inicio, ¿no? Claro, lo que tú me dijiste que era del- de lo que estábamos proponiendo. Ahora, ¿cómo trabajamos contigo? Me gusta, ¿para qué me gusta? Me gusta cómo cambia forma, me gusta cuando se va dando la estética. Lo que no me gusta es y lanzamos, esa forma de y lanzamos no me gusta. Cambia esa forma por otra forma. El fondo también se siente raro, se siente como un fondo, no sé, o sea, siento que quisiste poner la estética de la línea gráfica, que me agrada, pero se siente un poquito raro. eh, Se siente un poquito raro ese fondo, como que difuminado, no se siente como que pertenece a la línea gráfica, trata de que se sienta que pertenezca a la línea gráfica. Ahora, la parte de un equipo experto, ok, me agrada, no quiero mucho que hacer aquí tampoco, en ese sentido. Luego viene la parte de elige tu plan y empieza el proyecto, me gusta, eh, no lo veo mal. Y ahora viene la parte de empieza tu proyecto con nosotros. Mira, no me gusta esa espera, ese punto negro, no me gusta, no me gusta. eh, No me gusta realmente. O sea, me gustaba, mira, me gustaba cómo se presentaba en la web anterior, en la original, esta parte de empieza tu proyecto con nosotros junto con el footer. Me gustaba cómo se presentaba. Obviamente quiero que le añadas nada más la estética de cristal. El punto negro, o sea, no me gusta. No, bueno, no lo sacas. Tal vez mira qué más se puede poner ahí o que luzca. Acuérdate que no tiene que lucir tan exagerado. O sea, no me refiero a que la web no tiene que lucir tan exagerada en ciertas cosas. Si no tienes estilo editorial elegante, pero que sea atractivo, que tenga una buena experiencia de usuario y toda esa cuestión. Entonces, todo eso es lo que busco. Así que eso trata de analizarlo, mejorarme esas cosas. Si tú tienes que buscar referencias o más referencias visuales como videos, fotos acerca de la estética de cristal o esas cosas, puedes hacerlo. De lo que hemos visto, puedes hacerlo, más estéticas, videos, otras webs que son iguales, animaciones de sí mismo, animaciones 3D, WebGL de otras webs, o usa también esa misma estética, o en repositorios de videos, imágenes que tengan esa estética, textura. Puedes hacerlo, no tengo ningún problema. ¿Ok? Pero creo que se sienta una misma línea gráfica, no que se sienta separado y que se sienta como un editorial elegante y toda esa cuestión, ¿no? Entonces, eso.

### 10. Subir todo al repositorio

> Ahora, mira, quiero que me subas todo esto al repositorio de Richard. Además, quiero que crees un punto MD con todas las instrucciones o las cosas que hemos estado hablando aquí en esta sesión y todos los materiales o cosas que sirvan, por ejemplo, el tema de las tres propuestas que tú me hiciste antes de empezar a trabajar. También quiero que lo subas al repositorio. Eso también quisiera que lo subas. Entonces, súbeme eso, porfa.

### 11. Subir también imágenes y videos

> A ver, necesito que subas todo, hasta las imágenes y videos. Todo, todo. Porque eso nadie lo va a publicar, solamente para trabajarlo y que tenga un modo. Así que súbelo. El repositorio ahí mismo, por favor.

### 12. Cuarta ronda de observaciones

> Siento que te estas alejando mucho del tema de los cristales o del glass o del vidrio. siento que ya se esta alejando de la opcion de la propuesta que me hiciste elegir de esas 3 propuesta. lee el .md para que entiendas. ademas el backgorund que va de fondo en los titulos debe ser estatico y no en movimiento. cambiame el hero, te dije que tomes como punto inicial el que ya se habia creado en la pagina oficial de amurek.com, ademas los filtros de las imagenes no se nota mucho el filtro que se usa. trata que no luzca tan encendido pero tampoco que se note el color de las imagenes. se debe crear una sola linea grafica, que todo sea coherente asi como nk.studio , trata de analiza a nk y ver como ellos llevan su linea grafica, puedes buscar en referencia de otras web de agencias creativa, referencia visuales, video, imagenes, texturas. que tengan el concepto de cristales o glass, o todo lo que tu estas trabajando de vidrio. que se sienta que todo es una misma linea grafica. que la párte donde se presenta los servicios en vez de presentar esa forma, puedes hacer que la forma ayude a transicionar y presentar la imagen del servicio para que sea mejor en poder ver de que trata el servicio, busca que la forma hecha por webgl, animacion 2d o 3d, se adapte y se integre como un recurso, no que luzca separado en esa seccion. puedes mejorar esa seccion. en los comentarios de clientes no me gusta que este ese circulo de fondo en el background. siento que actualmente la web sale mucho de la estetica elegante que se estaba creando y se siento muy cargada. trata de que luzca como vidrio o glass, actualmente eso no luce asi. puedes usar webgl, animacion 2d y animacion 3d donde consideres. asi mismo dame otra propuesta que se alinea con la linea grafica para la pantalla de carga y la parte inmersiva. antes de hacer todo esto quiero que descargues e instales todas las skills necesarias que necesites para dar el mejor acabado y trabajo web que puedes hacer

> ya instale los pluguins es necesario crear una sesion nueva para que los uses. usalos todos

> tu puedes abrir una sesion nueva y continuar con lo que te pedi, usando todo todo los plugins y skills que necesitas para este trabajo?

### 13. Descartar Estrías y pedir otra propuesta

> No me gusta como quedo la web, luce muy rara sobrecargada y sin coherencia visual. no me gusta esa linea grafica. dame otra propuesta que se alinee a todo lo que yo queria que vaya con la estetica de una agencia creativa. dame solo el home para ver como queda. busca en red
