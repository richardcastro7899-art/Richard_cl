# Ronda 18 · puntos nítidos, filtro más suave, otro verde, entrada fluida, «Y la lanzamos» y cuatro páginas nuevas (11 dic 2026)

Pedido del usuario, en resumen:

- El fondo de «Ideas en movimiento» y el de Servicios se veían de baja resolución, sin que se notaran los puntos.
- El filtro de las fotos estaba muy fuerte: bajar la saturación y también el filtro de la marca.
- Investigar si conviene otro tono de verde en las secciones blancas.
- Que el paso de la entrada a la web sea fluido, por ejemplo con un destello.
- Que «Y la lanzamos» se entienda como un lanzamiento.
- Analizar los planes y mejorarlos solo si hace falta.
- Quitar el botón «Pausar animaciones».
- ¿Una agencia nueva debería tener más páginas? Si la respuesta es sí, crear Servicios, Proyectos, Nosotros y Contacto. Cada una con un diseño distinto, con la misma línea y las mismas texturas, y con su propia pieza en WebGL o en 2D. Buscar referencias, por ejemplo nk.studio.
- El aviso de cookies, siempre en la esquina inferior izquierda.

Copia de la ronda 17: commit `84369a9`.

## Los puntos del mapa

Había dos causas:

- **Pantallas de alta densidad:** el lienzo se pintaba a 1,25 píxeles por píxel. En una pantalla de alta densidad (casi todos los teléfonos y los Mac) la imagen se estiraba y los puntos quedaban borrosos.
- **Velo gris:** donde no pasaba ninguna curva quedaba igual un puntito a medio tono en cada lugar de la rejilla. Así se formaba un velo gris finísimo sobre toda la sección.

Ahora el mapa se hace en dos pasadas, como el humo de la portada:

- Las curvas se calculan en una imagen pequeña.
- La trama se pinta a la resolución real de la pantalla, hasta el doble, sin costar más.
- Cada punto tiene un tamaño mínimo claro: o está, nítido, o no está.

## El filtro de las fotos

| | Antes | Ahora |
|---|---|---|
| Color de la foto original | 15 % | 40 % |
| Peso del duotono de la marca | 62 % | 34 % |
| Peso de la foto | 32 % | 62 % |

La foto vuelve a mandar, pero sigue sin estar saturada. El duotono menta queda como un tinte, no como una máscara. El visor de proyectos usa la misma fórmula.

## El segundo verde

La pregunta era si el verde oscuro que acompaña a la menta en las secciones blancas (`#0B5C45`) es el correcto.

**Lo que dicen las guías:**

- La menta de la marca (`#74EDC0`) sobre papel tiene un contraste de 1,3 a 1. No se ve. Por eso hace falta un segundo verde sobre fondo claro: es lo habitual en las marcas con un color claro (18F, Universidad de Arizona).
- Las piezas gráficas (puntos, líneas, iconos) necesitan un contraste de **3 a 1** con el fondo (WCAG 1.4.11). El texto necesita **4,5 a 1** (WCAG 1.4.3).
- El verde de antes tenía 7,3 a 1: mucho más de lo necesario para un punto o una línea. Por eso se veía casi negro y se alejaba de la menta.

**La decisión: menta media `#119C69`.**

| Verde | Sobre papel | Sobre tinta |
|---|---|---|
| Menta `#74EDC0` | 1,32 | 13,78 |
| Antes: `#0B5C45` | 7,31 | 2,48 |
| **Ahora: `#119C69`** | **3,22** | 5,64 |

- Tiene el mismo tono de la menta, más oscuro, y se reconoce como la marca.
- Pasa el 3 a 1 de las piezas gráficas.
- No pasa el 4,5 a 1 del texto, así que **nunca se usa como color de texto**. Todos los textos siguen en tinta.
- Se usa en el punto de los títulos, las líneas activas, los puntos de las listas, la marca de agua y el punto de los botones sobre papel.

## La entrada que se abre desde la chispa

Antes la entrada se fundía con la portada. Ahora **la chispa se abre**:

1. El punto menta final de la palabra se enciende.
2. Se vuelve un anillo de puntos que crece hasta salir de la pantalla.
3. Dentro del anillo ya está la web. El texto de la portada llega mientras pasa el anillo.

Es una transición de una forma a otra (cada punto viaja), no un fundido. Cumple la regla de «nacer desde la chispa» y dura unos dos segundos. Verificado en escritorio y teléfono.

## «Y la lanzamos»

Antes era una cresta que subía, como una curva de crecimiento, y no se entendía como un lanzamiento. Ahora **el punto del isotipo despega**:

1. Se carga en su plataforma: una cúpula baja en el paisaje de puntos, que se aprieta.
2. Al despegar sale una onda por el paisaje.
3. El punto sube recto y se inclina a la derecha hasta salir por el borde. Arranca despacio y acelera, y su estela de puntos se apaga desde la cola.

Con `?still` se ve a mitad del vuelo.

## Los planes

Se revisaron con las mismas guías de la ronda 17. Ya cumplen lo que piden:

- Tienen la misma forma que Servicios.
- No tienen fondo animado, porque es donde se decide.
- Hay un solo botón por plan.
- Tienen el enlace «¿No sabes cuál elegir?».
- Se marca el plan al centro en el teléfono.

Cambiarlos solo por cambiar habría roto la línea. **No se tocaron.**

## El botón de pausa

Se quitó, como pidió el usuario, y se borra lo que había guardado en el navegador (`amurek-quieto`). Lo que sigue protegiendo a quien lo necesita:

- `prefers-reduced-motion`: el ajuste del sistema operativo deja todo quieto.
- `?still`.

## El aviso de cookies

Antes, la distancia al borde de abajo usaba el margen lateral de la página. En un monitor ancho ese margen crece, y el aviso subía casi hasta el medio de la pantalla. Ahora:

- **En escritorio:** el aviso tiene el mismo margen pequeño abajo y a la izquierda en cualquier tamaño.
- **En el teléfono:** ocupa el ancho, pegado abajo.

Vale en todas las páginas, porque está en `styles.css`.

## ¿Más páginas para una agencia nueva? Sí

Una agencia que empieza necesita dos cosas: que la encuentren y que confíen en ella. Las dos piden páginas propias.

- **Buscadores:** cada servicio con su propia página y su texto se puede encontrar por lo que la gente busca («branding en Ecuador», «producción de video»). Un home no puede posicionar cinco cosas a la vez (The Admin Bar, DreamHost).
- **Servicios:** una página de servicios que convierte dice qué incluye, qué recibe el cliente y para quién es. Además, cada servicio tiene su propia llamada a la acción (DreamHost, Knapsack Creative).
- **Proyectos:** los casos convencen más que las promesas. Lo que mejor funciona es una cuadrícula con filtros por tipo de trabajo y que cada proyecto se abra para verlo (HubSpot, Shorthand).
- **Nosotros:** en una agencia nueva, la gente compra a las personas. La página de estudio cuenta quiénes son, cómo piensan y quién hace el trabajo (The Admin Bar).
- **Contacto:**
  - Un formulario por pasos, con preguntas cortas y fáciles al inicio, se completa más que uno largo de una vez.
  - Hay que pedir solo lo necesario, decir cuándo se responde y dar otra vía (correo, WhatsApp) (Formidable Forms, QuickSprout, Fillout, Jetpack).

### nk.studio

Lo que muestran sus páginas internas:

- Servicios en filas con video.
- Una cuadrícula de trabajos con filtros.
- Una página de estudio.
- El contacto como un formulario de cuatro pasos.

La dirección `/about` da error 404: su «nosotros» es la página de estudio. No se copió nada; solo el patrón de cada página.

## Las cuatro páginas

Las cuatro siguen la misma línea:

- La misma cabecera, el mismo menú y el mismo pie que el home.
- Las mismas etiquetas, títulos con el punto de la marca, filas con línea fina y botones.
- La alternancia de tinta y papel.

Pero cada una tiene **una maqueta distinta** y **su propia pieza viva**, dibujada con la misma trama de puntos.

| Página | Maqueta | Pieza viva |
|---|---|---|
| **Servicios** | Dos columnas. A la izquierda, cada servicio con su descripción, lo que incluye, lo que recibes, para quién es y «Cotizar …». A la derecha, un escenario fijo. En el teléfono, el escenario es una franja fija arriba. | **Los glifos** (Canvas 2D). Un dibujo de puntos para cada servicio: un anillo con su centro (branding), una pantalla con «play» (audiovisual), una cuadrícula (redes), barras (marketing) y una ventana con cursor (web). Al bajar, cada punto viaja a su lugar en el dibujo del servicio siguiente, desde el centro hacia afuera, con el pulso menta. El cursor aparta los puntos. |
| **Proyectos** | Filtros fijos arriba (todos, branding, audiovisual, redes, marketing, web) y una cuadrícula pareja de dos columnas (una en el teléfono). Al filtrar, las tarjetas se reacomodan con movimiento y se anuncia en voz alta para lectores de pantalla: «Se muestran los proyectos de …». Cada tarjeta abre el visor del home. | **El revelado** (WebGL). Al pasar el mouse sobre una foto con el filtro de la marca, el color real aparece desde el punto por donde entró el cursor, como una trama de puntos que crece con un filo menta. Al salir, vuelve al duotono. Con el teclado, desde el centro. En el teléfono, sin efecto. |
| **Nosotros** | La pantalla completa en tinta con «Nuestro estudio.». Luego «Quiénes somos», las cuatro ideas que guían el trabajo (dos por dos, con líneas) y el equipo en filas. | **La corriente** (WebGL). Cuatro filas de puntos, una por persona, con su propia onda. Se juntan en una sola chispa menta: «Cuatro personas, una sola visión». El cursor empuja las líneas y unos pulsos viajan hacia la chispa. Deja un claro grande para el texto. |
| **Contacto** | Dos columnas: un panel fijo en tinta (título, promesas, correo, WhatsApp, Ecuador) y el formulario en papel, en tres bloques. Arriba, unas pastillas fijas indican el paso: «¿Qué quieres crear?», «Cuéntanos más», «¿Cómo te contactamos?». Debajo, «Lo que suelen preguntarnos.». | **La voz** (WebGL). Una onda de puntos en el panel que responde al formulario: cada tecla deja un pequeño golpe, elegir un servicio deja uno menta, la onda se ensancha a medida que se completa y al enviar salen tres golpes menta. |

**Detalles comunes:**

- «Cotizar …» en Servicios abre Contacto con el servicio ya elegido (`?servicio=`).
- El formulario es el mismo del home (mismos campos, mismos mensajes de error), así que funciona igual.
- El contador «1 / 4» del visor se escondió, porque la regla es no numerar.
- Con `?still` o `prefers-reduced-motion` todas las piezas quedan quietas y todo el texto se ve.

**Pendiente antes de publicar:**

- Los proyectos son los mismos marcadores del home: nombres, textos e imágenes de referencia de `assets/ref/`, que no se pueden publicar sin licencia.
- Tres nombres del equipo son marcadores.
- No se inventaron resultados ni opiniones.

## Fuentes

- nk.studio: páginas internas revisadas el 11 dic 2026 (servicios, trabajos, estudio y contacto).
- W3C, «Understanding Success Criterion 1.4.11: Non-text Contrast»: <https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast>
- Universidad de Arizona, «Accessible branding»: <https://accessibility.arizona.edu/documents-media/accessible-branding>
- 18F, «Color palette»: <https://brand.18f.gov/color-palette/>
- WebAIM, «Contrast and Color Accessibility»: <https://webaim.org/articles/contrast/>
- The Admin Bar, páginas que necesita la web de una agencia: <https://theadminbar.com/web-agency-pages/>
- DreamHost, cómo escribir una página de servicios que convierte: <https://www.dreamhost.com/blog/how-to-write-a-services-page-that-converts/>
- Knapsack Creative, cómo escribir una página de servicios: <https://knapsackcreative.com/blog/web-design/how-to-write-a-services-page-for-your-website>
- HubSpot, ejemplos de casos de estudio: <https://blog.hubspot.com/marketing/case-study-examples>
- Shorthand, ejemplos de casos de estudio: <https://shorthand.com/the-craft/case-study-examples/>
- Formidable Forms, cómo mejorar la conversión de un formulario: <https://formidableforms.com/how-to-improve-your-form-conversions/>
- QuickSprout, técnicas para páginas de contacto: <https://www.quicksprout.com/contact-page-techniques>
- Fillout, ejemplos de formularios de contacto: <https://www.fillout.com/blog/contact-form-examples>
- Jetpack, páginas de contacto: <https://jetpack.com/?p=358251>
