# Landing Fundación Proyecto Sacha

Paso 1 · Dirección de arte (sin animación).

- `direccion-de-arte.html`: tablero de marca ya armado (fuentes incrustadas, imágenes en `assets/`). Se abre directo en el navegador.
- `src/direccion-de-arte.src.html`: fuente editable. `python3 build.py` regenera el HTML final.
- `css/tokens.css`: colores, tipografías, formas y tema claro/oscuro, para reutilizar en la landing.
- `assets/`: logotipos SVG (extraídos del `.ai` 2026), 5 patrones SVG, mascota, pósters, fotos de referencia y fuentes woff2.

Pendiente de confirmar: HEX oficial del menta (#C5FFE6 del manual vs #CBEFD4 usado en láminas) y licencia web de Myriad Pro.

## Paso 2 · Landing (`index.html`) · propuesta 5: «Sigue a Sacha»

Fuente en `src/index.src.html`, que incluye `src/index/style.css`, `src/index/body.html` y `src/index/app.js` (`python3 build.py` los une). Todo el contenido editable (videos, mazo del inicio, quiz, guía de acción, historias, cifras, fuentes, fauna, donación) está en el bloque `CONTENIDO EDITABLE` de `app.js`.

Fondo: claro (crema) como base y oscuro solo como «modo cine» en Videos y en el quiz. Razones: el logo principal del manual es dorado sobre crema; la mascota 3D y los patrones se leen mejor sobre colores planos claros; los estados del tablero (arena, menta, terracota, selva) necesitan un fondo neutro para distinguirse; los formularios y la guía de rescate son más legibles en claro; y el video luce mejor sobre oscuro, como en las plataformas de streaming. El tema oscuro del sistema también está diseñado.

Concepto: cada sección es un estado del tablero («un estado, un color») y Sacha acompaña el recorrido con el gesto que corresponde. Bordes ondulados entre secciones (la franja de las láminas), títulos en dos tonos y textura de pelaje en palabras clave.

Interacciones: mazo de cápsulas en el inicio (rota solo, se toca para abrir, la primera es el tráiler en movimiento) con Sacha comentando cada una; la palabra «reconoces» cambia de piel; los ojos de las dos A del logo siguen el puntero (`build.py` deja las pupilas movibles con `--px/--py`); barra de progreso con huella; carrusel de cápsulas con inclinación 3D y visor tipo historia; reproductor horizontal; quiz «¿Mito o realidad?» con Sacha reaccionando y resultado para compartir; guía «Encontré un animal» con reporte; recorrido del rescate con Sacha caminando sobre la línea al hacer scroll; historias reales con «Apadrinar»; mapa real; donación con deslizador y equivalencia en tiempo de operación. Todo se calma con «reducir movimiento».

Referencias de organización: Sheldrick Wildlife Trust (apadrinar y seguir historias), The Marine Mammal Center (recorrido del paciente y avisos de liberación) y Jaguar Rescue Center (cifras de impacto y adopción simbólica).

Datos reales (con fuente en la página): Sacha es un ocelote rescatado en junio de 2018 en Vinces; +3.500 animales desde 2018 (Expreso, cifra de 2023); ~1.100 auxiliados en 2022; centro en Chanduy, Santa Elena (proyectado). Del Drive de INTEGRADORA: presupuesto de $350.000 al año, sin voluntariado externo, WhatsApp interno.

Por confirmar con la fundación: línea pública de reportes, dirección y horario de ambas sedes, ubicación exacta del centro rural (el mapa muestra una zona referencial), fuente del 61 % de zarigüeyas atropelladas, estado del centro de Chanduy, cuenta bancaria, usuario de redes y si se ofrecerá apadrinamiento.

Reemplazos pendientes: el tráiler se generó a partir de una imagen de referencia (no es fauna local ni material de la fundación); las fotos del tablero de arte son de referencia. Cápsulas, videos horizontales, podcast y galería son de maqueta hasta cargar el material. Reporte, avisos, donaciones y convenios no envían datos ni procesan pagos.

## Propuesta alternativa (`propuesta-24h.html`) · «24 horas en Guayaquil»

Fuente en `src/propuesta-24h.src.html` + `src/b/{style.css,body.html,app.js}`. Al bajar pasa un día: el cielo de la página se funde de crema (06:00) a menta, arena, terracota (18:00), selva (20:30) y bosque (00:00 y 04:00), y vuelve a amanecer en el pie. Un reloj flotante muestra la hora y cuánto cuesta el día hasta ese momento ($350.000 ÷ 8.760 h ≈ $40 por hora). Cada hora muestra la fauna activa, lo que hace el equipo en ese momento y su cápsula: madrugadores (08:00), quirófano y quiz (12:00), traslado con camioneta que recorre el mapa (15:00), liberación e historias reales (18:00), fauna nocturna y guía «Encontré un animal» (20:30), cine con todas las cápsulas y videos horizontales (00:00), y donación «Cubre horas del próximo día» con un reloj de 24 segmentos (04:00). La cabecera es una línea de horas para saltar a cualquier momento. Es un mundo visual propio (día y noche), por eso no cambia con el tema del sistema.

## Propuesta institucional (`propuesta-institucional.html`) · estilo editorial

Fuente en `src/propuesta-institucional.src.html` + `src/d/{style.css,body.html,app.js}`. Lenguaje de informe de una fundación: papel crema y tinta bosque, líneas finas, secciones numeradas con rótulo fijo a la izquierda, datos con fuente y mucha jerarquía tipográfica (Oktah Round en peso 700, Myriad en textos). El color es información: terracota solo para lo urgente, dorado como acento, menta y arena de apoyo. La textura de pelaje queda en las cifras y los números de sección; Sacha tiene roles fijos (embajadora en la portada dentro de un arco, guía en el reporte, origen de la historia, llamada a ayudar y pie). Funciona en tema claro y oscuro.

Orden: portada con tráiler y cifras → 01 Videos (sala con video principal y lista, cápsulas verticales con visor tipo historia y podcast de YouTube) → 02 Qué hacemos (protocolo en cuatro etapas con línea que avanza al hacer scroll) → 03 Reportar (guía y formulario) → 04 Nosotros (historia real, línea de tiempo y mapa) → 05 Guía de campo (tabla filtrable, mitos y preguntas) → 06 En la prensa → 07 Transparencia y apoyo (presupuesto, qué cubre, donación y convenios) → 08 Redes. Cada video muestra «Seguir en [red]» y, al terminar, una tarjeta que lleva a esa red. Animaciones: titulares que suben por líneas, líneas finas que se dibujan, cifras que cuentan, video que se acerca con el scroll, lista y filas con barra que se desliza, ojos del logo que siguen el cursor. Todo se calma con «reducir movimiento».

Nota técnica: el podcast se incrusta con `youtube-nocookie.com`; las vistas previas de artefactos bloquean iframes externos, así que allí no se ve incrustado, pero en un sitio publicado sí.

## Propuesta «esencia» (`propuesta-esencia.html`) · wireframe + dirección de arte + ánimos de Sacha
Sigue los bloques del wireframe (hero con video en bucle, hilo narrativo por capítulos, Sacha y mapa, cápsulas, proceso, podcast, participa, redes) y usa la dirección de arte sin cambios: paleta, Oktah Round + Myriad, patrones de pelaje en numerales, láminas con fondo de estado y colina, mascota y logo con ojos.
- **Capítulos**: 01 Sacha (dato interactivo + video + mapa de sedes), 02 Cápsulas (reproductor vertical, 8 en 3 ejes, autoplay), 03 Proceso (4 pasos, qué hacer / qué no hacer, guía de reporte bajo demanda, preguntas), 04 Podcast (YouTube incrustado), 05 Participa (donación + convenios), epílogo de redes.
- **Cambios frente al wireframe**: voluntariado → convenios (la fundación no recibe voluntarios externos); la galería «Detrás de escena» queda fuera hasta tener fotos reales del equipo.
- **Código**: `src/e/` (`body.html`, `style.css`, `app.js`). Contenido editable al inicio de `app.js` (`VIDEOS`, `PODCAST`, `NETS`, textos).

### Ánimos de Sacha (`animos-de-sacha.html`)
Diez estados de la mascota usados como estados de la interfaz (triste sin donación → alegre con monto → agradecida al donar; alerta en reportes; dormida en episodios por publicar…). Cada ánimo = pose del manual/turnaround (`assets/mascot/`) + expresión retocada (`tools/mascot_expresiones.py`) + gesto vectorial en la paleta + movimiento corto. Definidos en `src/e/moods.{js,css}`; usar con `sacha('alerta',{h:'200px'})`. PNG transparentes de cada ánimo en `assets/mascot/animos/`.
Son variantes sobre el render existente, no ilustraciones 3D nuevas: para más expresiones conviene un ilustrador 3D.

## Propuesta «bento» (`propuesta-bento.html`) · referencia de conservación
Adapta la composición de una referencia (portada oscura con foto grande a la derecha, barra de acción, cifras con íconos, cuadrícula de bloques claros y oscuros con foto, franja de valores, llamado final a ancho completo) a la marca Sacha: paleta, Oktah Round + Myriad, patrones, colinas de las láminas y mascota (en la esquina derecha del hero) se mantienen.
- **Barra de acción del hero**: «¿Qué pasa? / ¿Qué animal?» abre la guía de reporte ya con la selección hecha (en la referencia era un buscador de especies).
- **Bloques**: fauna por grupo (cada tarjeta abre la guía), misión, apoyo, cómo ayudar, Sacha, video y podcast, cápsulas, proceso, preguntas, mapa, donación, convenios, newsletter y redes.
- **Esquinas**: 18 px en tarjetas y 14 px en piezas internas (tokens `--r-card`, `--r-lg`, `--r-md` en `src/f/style.css`); los botones siguen en píldora y las láminas conservan la colina.
- **Código**: `src/f/` (`body.html`, `style.css`, `app.js`), sobre `src/e/` (reproductores, reporte, mapa, donación) y `src/e/moods.*`. Las tres fotos son de referencia, no de la fundación.

## Propuesta «Todo sobre…» (`propuesta-todo-sobre.html`) · la lámina del manual como sistema de página
Parte del manual: las láminas «Todo sobre las ranas / los ocelotes», «¡Serpientes!», «Encontraste una…» y los pósters de patrón con Sacha. La página se arma con ese lenguaje (títulos en dos tamaños, foto + curva, foto en arco, foto en esquina, patrón + Sacha; esquinas de 10 px como en el manual).
- **Portada**: video con curva dorada, titular, Sacha en la esquina y «¿Encontraste una…?» con chips por animal; cifras como láminas de estado (arena, menta, selva, terracota).
- **Guía de campo**: ocho láminas filtrables. Cada una abre una ficha lateral «Encontraste una…» con dato, mito/realidad, qué hacer, qué no hacer, 911, «Reportar este caso» (abre la guía de reporte con el animal elegido) y la cápsula relacionada.
- **Resto**: cápsulas verticales, proceso, Sacha en ánimos, mapa, prensa (enlaces reales, incluidos casos de 2026), donación y convenios, podcast y redes (Facebook con la página real).
- **Imágenes**: solo hay tres fotos (las del manual: ocelote, rana, serpiente) y el video/portada de referencia. Las láminas sin foto usan los patrones del manual; cada una puede pasar a foto cambiando `v` y `photo` en `FICHAS` (`src/g/app.js`).
- **Código**: `src/g/` sobre `src/e/` y `src/e/moods.*`.
- **Investigación**: ver el resumen de hallazgos en la conversación (donación mensual por defecto con costos concretos, historias conectadas con el sitio, adopción simbólica, vías de denuncia en Ecuador).

## Propuesta final (`propuesta-final.html`)
Evolución de «Todo sobre…» con más blanco y fotografía:
- **Fondo**: blanco como base, crema para alternar, una banda con foto de fondo ($350.000) y verde solo en el pie.
- **Portada**: solo la foto del animal (fija, sin video ni mascota), curva dorada del manual, titular, «Ver los videos», «Donar» y chips «¿Encontraste una…?».
- **Guía de campo**: 12 láminas con foto (zarigüeya, iguana, boa, cocodrilo, mono aullador, ocelote, rana, aves, perezoso, lechuza, caimán, sapo); cada una abre su ficha.
- **Videos**: video introductorio «¿Quién es Sacha?», reportaje y tráiler horizontales con lista, carrusel de 8 cápsulas verticales con visor tipo historia y podcast de YouTube incrustado. Rutas en `VIDEOS` (`src/h/app.js`).
- **Fotos de referencia**: 25 imágenes de observaciones de iNaturalist (inaturalist-open-data, licencias CC BY / CC BY-NC / CC BY-SA), en `assets/photos/ref/`. Autor, licencia y enlace en `src/h/photos.js`; el pie muestra los créditos. Son para maqueta: se reemplazan por fotos propias.
- **Código**: `src/h/` sobre `src/e/` y `src/g/`.

## Propuesta «Recorrido» (`propuesta-recorrido.html`) · landing 3D por scroll
Respuesta a la referencia de diseño 3D: al hacer scroll la cámara avanza por **siete escenas** (portada → video introductorio → cápsulas verticales → podcast → fotografías → rescate → participa); cada escena se acerca con perspectiva y se desvanece, con anillos y arcos finos que pasan de largo, paralaje suave con el mouse y fondo que cambia de verde-negro a crema y blanco. Tras la última escena el escenario se libera y el pie (redes, contacto, créditos) se recorre con scroll libre.
- **Videos primero**: video introductorio «¿Quién es Sacha?» con lista de horizontales, **carrusel 3D de 8 cápsulas verticales** (flechas, teclado, arrastre; abre el visor tipo historia) y podcast de YouTube incrustado. Fotografías en un muro en perspectiva con visor.
- **Funciones en cajones laterales** (ficha «Encontraste una…», guía de reporte, mapa de sedes), para no cargar las escenas.
- **Marca**: paleta sin cambios (verde-negro, crema, blanco, selva; dorado y terracota solo como acento), Oktah Round + Myriad, láminas con colina, mascota solo en el video, la donación (triste→alegre→agradecida) y el pie.
- **Degradación**: móvil, pantallas bajas (<620 px) o «reducir movimiento» → página normal con las mismas escenas apiladas (`html.rig-on` activa el modo 3D).
- **Código**: `src/i/` (`body.html`, `style.css`, `app.js` con el motor en «RECORRIDO EN 3D»: `DEPTH`, `HOLD`, `TAIL`, `DECO`).

## Propuesta «Landing» (`propuesta-landing.html`) · el diseño del recorrido, como página normal
Misma identidad que `propuesta-recorrido.html` (que se conserva intacta como versión 3D), pero con scroll libre y más contenido: cifras (2018, +3.500, ~1.100, $350.000), videos (introductorio, horizontales, carrusel de cápsulas, podcast), **mosaico de fotografías** con visor, **historia de Sacha** (línea de tiempo, ficha y mascota con ánimos), **ubicaciones** (mapa interactivo de las dos sedes, «Cómo llegar» y aviso de que no hay visitas), rescate con preguntas frecuentes, prensa (enlaces reales, incluidos casos de 2026), donación y convenios, y redes en el pie.
- Cabecera transparente sobre la portada que se oscurece al avanzar, con menú de secciones y resaltado de la sección actual; títulos y tarjetas aparecen con una leve profundidad al entrar en pantalla.
- **Código**: `src/j/` (`body.html`, `style.css`, `app.js`) reutilizando `src/e/`, `g/`, `h/` e `i/`.

## Propuesta «Sacha institucional» (`propuesta-sacha.html`)
Evolución de `propuesta-landing.html` tomando lo que mejor funciona de Zaizoo, Wildpark y OnEarth (plantillas Webflow) y de Sheldrick Wildlife Trust, Wildlife SOS y Jaguar Rescue Center: portada en marco redondeado con barra flotante de vidrio, selector de foto de portada (sin movimiento automático), titulares con contraste de peso (Oktah 300/800), etiquetas con punto, frase con fotos en línea y contadores con fuente, lista «Qué hacemos» que cambia la foto, casos reales de prensa en carrusel, cuatro tarjetas de acción con foto, donación en tarjeta sobre foto a sangre, ubicaciones, historia de Sacha, preguntas con tarjeta de contacto, llamado final con patrón de marca y pie con boletín.
- Mascota solo en el video de Sacha, la donación y el pie. Código en `src/k/`.

## Propuesta «Sacha sobria» (`propuesta-sobria.html`)
Versión más institucional y seria de la anterior, con la misma dirección de arte: franja de servicio superior (reporte y 911), **cabecera fija de ancho completo** (no flotante) con el logo completo, portada dividida texto/foto sin marcos redondeados, franja de cifras en bosque, «Quiénes somos» con misión/forma de trabajo/educación en columnas, títulos en un solo peso con línea divisoria, esquinas de 8 px, botones rectangulares suaves, tarjetas con foto arriba y texto abajo, donación en panel blanco con datos de transparencia (RUC, rendición de cuentas). Código en `src/l/` sobre `src/k/`.

## Propuesta «Que vuelvan a casa» (`propuesta-casa.html`)
Diseño nuevo desde cero. Concepto: el video institucional vive como una ventana dentro del titular «Que vuelvan a casa» y, al hacer scroll, se abre hasta llenar la pantalla (un único gesto grande; en móvil y con «reducir movimiento» queda como bloque fijo). Después: quiénes somos con cifras que cuentan, carrusel de cápsulas verticales (arrastrable, con filtros y visor a pantalla completa), podcast con lista de episodios, cómo trabajamos en cuatro etapas con línea de avance, «Si encuentras uno» (12 animales con ficha), donación sobre menta y sedes con mapa. Cabecera fija de ancho completo. Oktah Round + Myriad; paleta del manual llevada a un tono institucional (papel, tinta selva, crema, menta solo para donar). Código en `src/m/`.

## Propuesta «Sacha Zaizoo» (`propuesta-zaizoo.html`)
Adaptación de la composición de la plantilla Zaizoo (Webflow) a Sacha: portada con bloque verde en escalón sobre foto a pantalla completa y titular a la derecha, tarjeta de cifra con botón de video, miniaturas por grupo de fauna, mosaico escalonado «qué hacemos», nosotros con cifras ligeras y paralaje, video institucional en bloque redondeado, carrusel de cápsulas verticales, podcast con lista de episodios, bloque «cómo ayudar» con cuatro tarjetas, campaña de donación en tarjeta, casos, guía de campo, sedes con mapa, marquesinas y pie con boletín. Cabecera fija (se encoge al hacer scroll).
Animaciones con GSAP 3.13 + ScrollTrigger + SplitText (incluidos en `vendor/`, inline en la página): entrada orquestada de la portada, titulares que suben por líneas, imágenes con revelado y paralaje, contadores, bloques que se abren con el scroll, tarjetas escalonadas, marquesinas que aceleran según la velocidad del scroll, cursor contextual y botones magnéticos. Con «reducir movimiento» la página es estática y completa. Código en `src/n/`.

## Propuesta «Sacha Arcline» (`propuesta-arcline.html`)
Adaptación del sistema de la plantilla Arcline (Webflow) a Sacha, con los videos como protagonistas. Portada con video a pantalla completa que queda fija mientras la página sube encima; intro con una píldora de video dentro del titular; tarjeta oscura de cifras con barras que caen y contadores; video institucional **vertical** en un teléfono que gira en 3D hasta quedar de frente, con capítulos que saltan dentro del video; cápsulas (reels) en carrusel 3D con la central nítida y reproduciéndose sola, laterales girados y desenfocados, filtros por eje y visor a pantalla completa; «Cómo trabajamos» en tarjetas apiladas que se encogen y desenfocan al llegar la siguiente, cada una con una ficha animada; podcast en video por episodios (YouTube, anclado al perfil); casos en carrusel; preguntas frecuentes con fichas rápidas; donación; sedes con mapa; cierre con un globo de puntos que gira (velocidad ligada al scroll); pie con la palabra Sacha gigante.
Sistema: blanco y gris cálido, verde bosque en lugar del azul, arena en lugar del amarillo, dorado en subrayados que se dibujan; botones rectos con esquina recortada y texto que rueda. Animaciones con GSAP + ScrollTrigger + Lenis (en `vendor/`). Las entradas usan IntersectionObserver, así también se ven en la previsualización; los efectos ligados al scroll caen a animaciones al aparecer si el marco no tiene scroll propio. Videos de referencia en `assets/video/` (corte vertical del video de portada y reels animados a partir de las fotos de referencia, en MP4 y WebM). Código en `src/o/`.


## Propuesta final «Sitio Sacha» (`sitio-sacha.html`)
Síntesis de todas las referencias y pedidos: institucional, elegante y sin caricatura (la mascota no aparece), con los videos como protagonistas y animaciones en todo el recorrido.
- **Portada**: montaje de video a pantalla completa que queda fijo mientras la página sube encima; titular que entra letra por letra; acceso al video institucional. Pantalla de carga breve con el logo.
- **Video institucional 16:9**: pantalla tipo cine que entra inclinada y gira hasta quedar de frente al hacer scroll; controles propios (reproducir, sonido, avance, pantalla completa) y cuatro capítulos que se iluminan y permiten saltar.
- **Cómo trabajamos**: cuatro tarjetas apiladas con una ficha animada cada una.
- **Cápsulas (reels)**: carrusel 3D circular con clips verticales reales; la central se reproduce sola; visor a pantalla completa.
- **Podcast**: un episodio, incrustado desde YouTube al pulsar reproducir (`POD.yt` en `src/p/_page.js`). En vistas previas que bloquean iframes muestra un aviso y el enlace a YouTube.
- **Casos**, **Apadrina** (cuatro pacientes de ejemplo con avance de recuperación; cajón con planes de $10, $25 y $50 al mes y formulario), **Donar** (formulario con medidor de minutos de operación cubiertos y video de fondo), **Preguntas y guía de reporte**, **Sedes** con mapa, cierre con globo que gira y pie.

Material de referencia: clips de Mixkit (licencia gratuita de Mixkit) en `assets/video/final/` (montaje de portada, montaje institucional, reels verticales y fotos fijas), fotos de iNaturalist con crédito, y como episodio de ejemplo el video de YouTube «Proyecto Sacha. Centro de Conservación de Vida Silvestre de Guayaquil» (Movimiento Animalista EC). El enlace de YouTube apunta al canal real `@proyectosacha3474`. Animaciones con GSAP + ScrollTrigger + Lenis. Código en `src/p/`.

## Propuesta «Sacha Zaizoo II» (`sacha-zaizoo-2.html`)
Versión sobria de Sacha Zaizoo, con los videos como composición principal: portada en video con el bloque verde y el pelaje del manual; video institucional con scroll inmersivo (la ventana crece hasta pantalla completa mientras aparecen las frases del guion «Un día en Sacha», con cierre «Si los reconoces, los cuidas» y botón para verlo con sonido); historia de Sacha con la mascota sobre un disco de pelaje y línea de tiempo (Sacha, Zafira, Vicenta); reels en carrusel 3D; podcast y casos en video incrustados desde YouTube (videos reales de Proyecto Sacha y de medios); galería de fotos que se recorre en horizontal con visor; «Apadrina y dona» con las cuatro causas de la web actual (alimenta, sana, construye, libera), montos mensuales y datos de transferencia, y apadrinamiento simbólico; «Si encuentras un animal» con los pasos de la fundación. Animaciones de entrada y de salida con GSAP + ScrollTrigger + SplitText + Lenis. Si el equipo tiene «Reducir movimiento», un aviso permite activarlas. Código en `src/r/`.

**Textos (noviembre 2026).** Reescritos con la voz de la fundación: cercana y serena, en «nosotros» que le habla a «tú», con frases cortas y verbos de cuidado. El eslogan «Si los reconoces, los cuidas.» solo aparece a los lados del video institucional. Se tomaron líneas aprobadas del guion del tráiler («El rescate no termina al llegar», «Cada animal que llega necesita atención y tiempo. Tu apoyo nos ayuda a continuar.»). Datos que conviene confirmar antes de publicar: rescates de 2025 (653, 549 urbanos; fuente: TikTok de la fundación), pacientes para apadrinar (nombres e historias de ejemplo) y el cálculo de minutos de cuidado (sobre $350.000 al año).

**Ubicación y cortina (noviembre 2026).** Nueva sección «Dónde estamos», antes del pie: «Estamos en Guayaquil», punto de recepción en el consultorio veterinario Mansión Mascota (Bálsamos Sur 418 y Ébanos, Urdesa Central, dirección tomada de proyectosacha.org), aviso de que el centro no recibe visitas y botón «Cómo llegar» a Google Maps. El mapa es una imagen fija armada con teselas de OpenStreetMap (`assets/photos/mapa-guayaquil.webp`, © colaboradores de OpenStreetMap). La página ya no menciona Santa Elena. La cortina de inicio vuelve a ser de cinco paneles verdes que suben escalonados, sin textura.

**Santa Elena y video de presentación (noviembre 2026).** «Dónde estamos» tiene dos mapas reales de OpenStreetMap con botones: Guayaquil (punto de recepción en Urdesa) y Santa Elena (refugio en el sector Chanduy, marcado como zona, no como punto exacto, porque no recibe visitas). Santa Elena vuelve a mencionarse en la portada, la historia, las etapas, las cifras, la donación, los materiales y el pie. El video institucional busca primero `assets/video/presentacion.mp4` (el reportaje de Ecuaterra, Ecuavisa, que da la fundación); si no está, usa el video actual.

## Propuesta «Sacha Zaizoo III» (`sacha-zaizoo-3.html`)
Misma identidad que la versión II (que se conserva intacta), con cambios de experiencia de usuario (diciembre 2026):
- **Orden**: portada, video, Conócelos, si encuentras un animal, reels, historia, cómo trabajamos, podcast, noticias, dona y apadrina, dónde estamos. Sigue la idea de la campaña: primero reconocer, después cuidar.
- **Encontré un animal**: botón con texto en la cabecera, acceso en la portada y barra fija en celulares (Reportar un animal / Donar).
- **Fichas de 12 especies**: cada foto de «Conócelos» y la lista «¿Viste uno cerca de ti?» abren una ficha con dato, «Haz esto», «No hagas esto» y «Reportar este animal», que entra a la guía con el tipo de animal ya elegido. Datos en `SP` (`src/s/_page.js`) y `FICHAS` (`src/s/_tool.js`). La fundación debe validar los textos de cada especie.
- **Lectura**: entradas que terminan antes de llegar a la zona de lectura, secciones fijas más cortas, texto de 15 px o más, zonas táctiles de 44 px o más, foco visible, enlace «Saltar al contenido».
- **Fotos**: copias livianas en `assets/photos/web/` (`-s` miniatura, `-m` tarjeta, sin sufijo para ver en grande). La portada usa `ocelote-hero-2k.webp` (2560 px) y el pie `ocelotes-pie.webp` (2880 px: dos ocelotes fotografiados en Ecuador, Frank Dietze, CC BY, [iNaturalist 40709335](https://www.inaturalist.org/observations/40709335), aumentada y oscurecida). El crédito del pie está en «Privacidad y cookies». **Por confirmar con la fundación**: la foto de la portada parece de una pantera nebulosa (Asia) y no de un ocelote.
- **Código**: `src/s/` (`body.html`, `_page.js`, `_motion.js`, `style.css` como capa sobre `src/r/style.css`). Tras editar los `.js`: `python3 tools/armar_app.py s` y luego `python3 build.py`.

**Reels y videos desde las redes (diciembre 2026).** Todo sale de `src/s/redes.json`: pega el enlace, escribe un título y ejecuta `python3 tools/actualizar_redes.py` (necesita ffmpeg y Pillow).
- **Reels**: solo Instagram, solo verticales y solo de `@proyectosacha`. El programa guarda en `assets/redes/` un fragmento de hasta 8 s sin sonido y su portada; el del centro se reproduce y el carrusel casi se detiene unos 6 s para verlo. Al tocarlo se ve completo y con sonido dentro de la página, desde la copia de `assets/redes/completo/`: empieza al primer toque, no deja cookies y tiene el botón «Ver en Instagram», flechas para pasar de reel y Escape para cerrar. El reproductor de Instagram solo se usa si a un reel le falta la copia. `"desde"`, `"dura"` y `"portada_en"` (en segundos) eligen el tramo y la portada.
- **Si Instagram no entrega el video** (pasa, por ejemplo, con música protegida), queda solo la portada. Para que se mueva, guarda el archivo original como `originales/<código del reel>.mp4` (carpeta fuera de git) y vuelve a ejecutar el programa.
- **Videos**: solo del canal de Proyecto Sacha, cuatro por pestaña. Al elegir uno se reproduce dentro de la página con el reproductor de YouTube, sin abrir otra pestaña. Necesita que la web esté en una dirección http(s): al abrir el archivo directamente o en la vista previa de Claude, el reproductor se bloquea y aparece el botón «Ver en YouTube». Para probarlo en el computador: `python3 -m http.server` y abrir `http://localhost:8000/sacha-zaizoo-3.html`.
- **Ver los últimos videos del canal**: `python3 tools/actualizar_redes.py --canal`. Para volver a descargar todo: `--todas`.
- **Cuentas**: Instagram `@proyectosacha`, YouTube `@proyectosacha467` (el canal enlazado desde proyectosacha.org; `@proyectosacha3474` es uno antiguo con 3 videos de 2018), TikTok `@proyectosacha`.

**Intranet del equipo (diciembre 2026).** Pantalla propia, separada de la web pública y conectada con ella: lo que se guarda ahí se ve en la web al momento. La página pública no tiene botones, enlaces ni código de edición.
- **Entrar**: en una dirección propia que no aparece en la web, en el código ni en este repositorio, que es público; `/intranet`, `/panel` y parecidas muestran «página no encontrada». La conoce solo el equipo y conviene guardarla en favoritos. En el paquete para PHP se elige con `--entrada`; sin esa opción es `/intranet`.
- **Qué se cambia**: animales, pacientes, videos, reels y noticias, uno por uno: foto, video, enlace, título y descripción, además de añadir, ordenar y quitar. **Los títulos y textos generales de cada sección no se editan**; se toman siempre de `src/s/body.html`.
- **Cómo funciona**: menú lateral, lista con búsqueda y una ficha por elemento con la vista previa de cómo quedará. «Ver la web» enseña los cambios antes de guardarlos. Lo que no se guardó se recupera al volver a entrar.
- **Pegar el enlace basta**: trae el título de YouTube, y el título, la portada y el video del reel. Si el reel usa música comercial, Instagram no deja verlo fuera de su app: la intranet lo avisa y pide el archivo original. Los videos pueden pesar hasta 30 MB.
- **Límites**: 60 animales, 40 pacientes, 24 videos por lista, 30 reels y 200 noticias. La portada no se alarga: muestra 5 noticias y el resto está en «Ver todas las noticias» (`#noticias`); las listas largas de videos y de especies se desplazan dentro de su espacio.
- **Instalar en Cloudflare**: ver «Publicar en Cloudflare».
- **Instalar en un hosting con PHP**: `python3 tools/armar_sitio.py <carpeta> [--url https://dominio] [--entrada palabra] --zip` prepara todo lo que se sube al hosting. Necesita PHP 7.4 o superior, sin base de datos (el WordPress actual de la fundación ya usa PHP). La primera vez, `intranet.php` pide el código que él mismo escribe en `panel/datos/codigo.php`: solo puede leerlo quien tiene acceso al hosting. Con ese código se crea la primera cuenta, la de la administradora.
- **Administradora**: la primera cuenta, de la directora Eliana Molineros. Puede quitar a cualquier persona y nadie puede quitarla a ella ni cambiarle la contraseña. Las demás personas pueden hacer todo lo demás, también añadir y quitar accesos (quien pierde el acceso queda fuera al instante). Lo comprueba el servidor (`esJefa` en `intranet.php`), no solo la pantalla.
- **Si la administradora olvida su contraseña**: se crea un archivo vacío `panel/datos/recuperar.txt` en el hosting y la intranet pide el código de `codigo.php` y una contraseña nueva.
- **Mensajes**: los avisos sobre animales y los apadrinamientos de la web llegan a la intranet, con foto, punto en el mapa y botones para responder por WhatsApp o llamar. «Por atender» reúne lo que necesita a Sacha; «Para saber», los casos en los que la autoridad ya va por el animal (no suman avisos); «Atendidos», lo terminado. Los recibe `enviar.php`: valida cada dato y la foto, descarta robots, limita los envíos seguidos y guarda todo en `panel/datos/`, que no se abre desde la web. No se envía ningún correo: la fundación todavía no tiene uno habilitado.
- **Versiones**: antes de cada cambio se guarda una copia (las últimas 30, en `panel/datos/copias/`). Se recuperan desde «Inicio».
- **Dónde se guarda**: contenido y orden en `contenido.json`, fotos y videos en `assets/editor/`, cuentas en `panel/datos/` (contraseñas cifradas; no se pueden abrir desde la web ni se suben a este repositorio). Al actualizar la web, el paquete no toca esos archivos.
- **En Claude**: quien puede editar el artifact ve un selector «Web pública / Intranet» (también con `#intranet` al final del enlace) y usa la misma intranet, que guarda en la base de datos del artifact. La entrada y el equipo son de muestra. Los visitantes no ven el selector y no va en el paquete del hosting (`panel/intranet.js` y `panel/intranet.css`).
- **Código**: `intranet.php` y `nube/worker.js` (acceso, equipo, guardado y archivos), `panel/editor.js` y `panel/editor.css` (la intranet), `panel/acceso.*` (pantalla de entrada), `src/s/_contenido.js` (datos y limpieza), `src/s/_carga.js` (lee lo guardado).

**Publicar en Cloudflare (diciembre 2026).** `python3 nube/publicar.py` arma la web y la sube como un Worker llamado `proyecto-sacha`. Hace lo mismo que la versión PHP (`nube/worker.js` reemplaza a `intranet.php`, `enviar.php` y `panel/base.php`) y cabe en el plan gratuito.
- **Qué va en cada lugar**: los textos, dentro del Worker; las fotos y los videos, en KV (`proyecto-sacha-web`), por contenido, así que solo se sube lo que cambió; los usuarios, mensajes, cambios de la web, versiones y archivos subidos, en un Durable Object. Volver a subir la web no toca nada de lo que guardó el equipo.
- **Variables**: `CLOUDFLARE_API_TOKEN` (editar Workers y KV) y, la primera vez, `ENTRADA` (dirección de la intranet, de 6 a 40 letras, números o guiones) y `CODIGO` (para crear la primera cuenta). Las dos últimas quedan como secretos en Cloudflare: **no se escriben en este repositorio**. Para cambiar la dirección de la intranet basta con cambiar el secreto `ENTRADA`.
- **Contraseñas**: quien recibe acceso entra con una contraseña temporal y ahí mismo elige la suya. Si la administradora olvida la suya, se añade en Cloudflare el secreto `RECUPERA` con una palabra de 8 letras o más: la dirección de la intranet pedirá esa palabra y una contraseña nueva. Cada palabra sirve una vez.
- **Prueba o publicada**: mientras no se use `--publica`, los buscadores no muestran la web. Con un dominio propio: `--url https://dominio --publica`.
- **Probar sin subir**: `python3 nube/publicar.py --local <carpeta>` deja el Worker y las partes de los archivos listos para Miniflare.

**Sacha en las noticias (diciembre 2026).** Sección `#prensa` con portadas de periódico compuestas con código: medio, fecha, titular y enlace a la nota original. Es una composición propia, con papel y foto en blanco y negro de estilo impreso, no una copia de la edición original. La portada de la web muestra 5; el resto se ve en «Todas las noticias» (`#noticias`), con búsqueda, filtro por año y 12 por página.
- **Notas**: 13, publicadas entre 2018 y 2026 y comprobadas una por una en la página de cada medio. No se encontraron ediciones impresas digitalizadas.
- **Derechos**: el titular se copia tal cual y enlaza a la nota. No se usan logotipos ni fotos de los medios. Las fotos (`assets/prensa/`) son de la propia fundación: tres aparecen en las notas acreditadas a Proyecto Sacha y el resto son cuadros de sus reels y de su canal de YouTube, con más resolución. Ilustran el tema; no siempre son del mismo caso que cuenta la nota.
- **Añadir una**: en la intranet, «Noticias». Al pegar el enlace se completan medio, titular y fecha (el servidor solo lee los medios de la lista `MEDIOS` de `intranet.php` y `nube/worker.js`; con otros se escribe a mano). También se puede subir la imagen de una portada impresa o de un boletín: se abre en grande dentro de la página. La primera de la lista es la grande.
- **Tipografía**: Libre Caslon Condensed (`assets/fonts/`), © The Libre Caslon Condensed Project Authors, licencia SIL Open Font License 1.1.
- **Código**: `src/s/_prensa.js`; nombres de los medios en `MEDIOS`.

**Encontré un animal (diciembre 2026).** Sacha no es el primer contacto: la guía (`src/s/_tool.js`) sigue el orden del proceso oficial y da los números, lo que hay que hacer y lo que hay que decir.
- **911**: heridos, tráfico o animales que pueden ser peligrosos, en todo el país. Activa a la Policía de Medio Ambiente (UPMA) y al Ministerio de Ambiente y Energía.
- **181** (Municipio de Guayaquil, Segura EP): casos que no son urgentes, solo en Guayaquil.
- **Sacha**: WhatsApp 096 351 8737 si no contestan o hay dudas. El mensaje en la web es la última opción y pregunta qué dijeron en el 911 o el 181.
- **Ley**: mover o tener fauna silvestre sin autorización es una infracción (Código Orgánico del Ambiente, art. 317 y 318). Por eso la web pide no trasladar al animal.
- **Sin confirmar**: el WhatsApp y el horario del 181 aparecen en buscadores, pero no en una fuente oficial, así que no se publican.
- **Fuentes**: [ECU 911](https://www.gob.ec/ecu-911/tramites/solicitud-atencion-emergencia-traves-diferentes-mecanismos-alerta), [Municipio de Guayaquil](https://guayaquil.gob.ec/caimanes-zarigueyas-y-boas-entre-los-992-animales-silvestres-rescatados-durante-2026/), [Ministerio de Gobierno](https://www.ministeriodegobierno.gob.ec/upma-protege-a-especies-silvestres-en-zona-8/), [Expreso](https://www.expreso.ec/guayaquil/incendios-en-guayaquil-guia-para-ayudar-un-animal-silvestre-afectado-por-el-fuego-258736.html), [El Comercio](https://www.elcomercio.com/actualidad/ecuador/rescate-monos-ardilla-loro-trafico-fauna-silvestre-ecuador-denuncia/).

**Firma de diseño**: «Designed by amurek.com», en la última línea del pie (`src/s/body.html`).

**Privacidad y cookies (diciembre 2026).** La web no usa cookies propias, publicidad ni mediciones. Las de terceros salen solo del reproductor de YouTube, que en su modo de privacidad guarda un dato en el navegador, y del de Instagram en el caso de un reel sin copia propia.
- **Aviso** en la primera visita con dos opciones del mismo peso: «Permitir» y «Solo lo necesario». La elección dura un año y se cambia en «Privacidad y cookies», al pie.
- **Los reels** se ven siempre con la copia de la web, con permiso o sin él. **Sin permiso**, YouTube pregunta en el propio video antes de cargarse. Hasta que la persona elige no se pide nada a Instagram ni a YouTube.
- **Intranet**: usa una cookie de sesión, necesaria para mantener la entrada abierta. La pantalla de entrada lo avisa.
- **Por validar con la fundación**: «Los datos que escribes» explica qué se recibe, para qué se usa y cómo pedir que se borre. Antes de publicar la web hay que revisarlo según la Ley Orgánica de Protección de Datos Personales de Ecuador, y decidir cuánto tiempo se guardan los mensajes. Si se añade una herramienta de estadísticas, debe respetar la elección de cookies.
- **Código**: `src/s/_cookies.js`; textos en `src/s/body.html` (`#ck` y `#ckDr`).

- **Celular**: el carrusel ya no se queda detenido después de tocar un reel o de bajar la página con el dedo encima.

**Paquete para el hosting (diciembre 2026).** `tools/armar_sitio.py` separa la página en `index.html`, `web.css` y `web.js`, y añade lo que necesita una web publicada: título, imagen para compartir (`assets/og/sacha.jpg`), íconos, datos para buscadores, página 404 y `.htaccess` con compresión, caché y cabeceras de seguridad (`src/s/hosting/`). La dirección final se pasa con `--url`; por defecto es `https://proyectosacha.org`.
- **Seguridad**: la página solo ejecuta su propio código (Content-Security-Policy) y nada de lo que se sube en `assets/` puede ejecutarse.
- **Tipografía**: `assets/fonts/OktahRound-web.woff2` sale de `tools/fuente_web.py`. Repara «¿» y «¡», que en el archivo original no engrosaban, y pesa 35 KB en vez de 184 KB. Las versiones anteriores siguen con el archivo original.
