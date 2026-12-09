# Amurek · web «Mezcla» (ronda 8, 9 dic 2026)

La web original de amurek.com (`amurek-v3-publicar/public`) con lo mejor de la «Cristal claro» (`v1.html`), solo en el **home**.
Desde la ronda 6 la línea gráfica es **«Neurona»**: el concepto del video que mandó el usuario (`Grabación 2026-12-06 225529.mp4`).
Es un núcleo de luz con cientos de hilos finos y ondulados, puntas de luz y sinapsis que parpadean en los bordes, todo respirando,
recoloreado al menta de la marca. La idea: conectar ideas, conexiones neuronales, lo neurodivergente. No se ha publicado nada.

## Cómo verla

Siempre en el mismo puerto: **<http://localhost:5320/>** (en la app, configuración `amurek-mezcla` de `.claude/launch.json`;
a mano: `node serve.mjs 5320`). Sin pantalla de carga. La entrada sale una vez por sesión; para volver a verla, borrar
`sessionStorage` (o abrir con `?intro`). Para saltarla al probar: `sessionStorage.setItem('amurek-portal','1')`.
Copias temporales: ronda 5 en `scratchpad/antes-ronda6/`, ronda 6 en `scratchpad/antes-ronda7/`, ronda 7 en `scratchpad/antes-ronda8/`.

## Cada sección

| Sección | Propuesta |
|---|---|
| **Entrada** «recorrido» | Cinco pantallas con la neurona (WebGL): «Todo empieza con una chispa.» → «Una idea se conecta con otra…» → «…y encuentra a las personas correctas.» → «Así nace una marca que se recuerda.» → «Tu idea puede ser la siguiente.» con el botón **Entrar a AMUREK**. Desde la ronda 7, **un scroll más en la última pantalla entra solo** (la guía dice «Desliza para entrar»); el botón sigue. Al entrar, la neurona se agranda y una **luz blanca** crece desde el centro hasta cubrir todo; detrás ya está la portada, y cuando la luz se abre la portada llega con un fundido suave. |
| **Ideas en movimiento** | Sin cambios: la neurona crece detrás del video mientras baja a su lugar en la frase. |
| **Filtro de la marca** | Duotono de tinta a menta mezclado al 38 % con la foto original desde la ronda 8 (`#ad-duo` en el index; el visor de proyectos usa la misma medida). El color real aparece al pasar el mouse. |
| **Reels** | Cinta continua; solo se reproduce el del centro. |
| **Proyectos** «índice y visor» | A la izquierda, los cuatro nombres en grande; a la derecha, el visor (`visor.js`, WebGL). Al bajar (o con el mouse) cambia el proyecto: **sin línea**; la imagen nueva **crece dentro del visor como una neurona** (lóbulos y fibras con un filo menta) desde una **marca menta en el borde izquierdo** del visor, a la altura de la píldora «Ver proyecto» del proyecto elegido. Clic en la fila o en el visor abre el proyecto. En el teléfono: una columna con la imagen arriba de cada nombre. |
| **Servicios** «filas y axones» | Cinco filas iguales, mismo orden de antes. El fondo es tinta lisa; las **líneas entre filas son axones con mielina** (`fondos.js`, WebGL): segmentos con pequeños cortes, muy tenues, y en el servicio elegido (mouse o el del centro) un impulso que **salta de nodo en nodo** por su línea de arriba y la de abajo. |
| **Cifras** (testimonios) | Sin red: cada número **cuenta** hasta su valor y debajo se dibuja una vez **un potencial de acción** (una sola espiga, como en un registro neuronal) en menta profunda. |
| **Cómo trabajamos** | 64 puntos en 2D: **Pensamos tu idea** (neurona) → **La conectamos con tu público** (red) → **Le damos forma**: ahora es **el isotipo exacto** (mismo trazado que `AMUREK_isotipo_negro.svg`), recto, con sus anclas en los extremos y cuadrantes reales, manejadores, guías finas y rectas (círculos, ejes, corte) y las esquinas de un visor; en esta etapa los puntos no tiemblan → **Y la lanzamos** (curva de crecimiento). |
| **Planes** | Fondo papel con **trazos de electroencefalograma** (`fondos.js`, WebGL) que un barrido escribe despacio, muy tenues, por los bordes y entre las tarjetas. Sin marca de agua. Botones «Agendar una reunión» y «WhatsApp» corregidos para que se lean sobre papel. |
| **Cierre** | El paso del menta al footer ya no es la ola de halftone ni la neurona: es un **campo de fibras** (`fondos.js`, WebGL) que suben desde el footer como un grabado en líneas, se engrosan hasta volverse tinta, se mecen y se estiran un poco hacia el cursor; por algunas sube una señal clara. |
| **Marca de agua** | En «Tu idea merece una marca que se note» y equipo: **una neurona piramidal dibujada a tinta**, al estilo de las láminas de Ramón y Cajal, con el cuerpo en la esquina superior derecha y **cortada por el borde**; la dendrita entra en la sección con pocas ramas. Solo líneas, menta profunda muy tenue, quieta. |

## Reglas de la línea

1. **Paleta:** tinta `#0A0A0A`, papel `#F5F5F3`, menta `#74EDC0` (sobre oscuro), menta profunda `#0B5C45` (sobre papel).
2. **La neurona es la marca, contada distinto en cada sección:** la neurona completa solo en la entrada e «Ideas en movimiento»; el resto usa otra parte de ella (dibujo a tinta, crecimiento, axones, espiga, isotipo, electroencefalograma, fibras). **No repetir la neurona ni las «esporas» de sección en sección.**
3. **Lectura primero:** viñeta o claro detrás del texto.
4. **Liviana:** videos solo al centro o al pasar el mouse; WebGL solo mientras se ve (máx. 1,5× de densidad).
5. **Un radio:** `--mz-r` 20 px (16 px en móvil).

Respeta `prefers-reduced-motion` y `?still`. Sin WebGL, la entrada queda sobre fondo tinta, los proyectos se revelan en círculo, los servicios quedan con líneas finas y el cierre con un degradado a tinta.

## Archivos

`assets/mezcla/`: `neurona.js?v=4` (WebGL: hilos, puntas, sinapsis), `gl.js?v=1` (capa WebGL común y ruido),
`visor.js?v=2` (WebGL: visor de proyectos), `fondos.js?v=2` (WebGL: axones de servicios, electroencefalograma de planes, fibras del cierre),
`inmersion.js?v=9` (recorrido y luz de entrada), `mezcla.js?v=25` (marca de agua, showreel, reels, proyectos, servicios, cifras, proceso,
planes, cierre, entradas), `mezcla.css?v=23`, `base.js`. `haz.js` y `hebras.js` quedaron sin uso desde la ronda 8.
En `assets/ad/ad.js?v=49` las cifras viejas (partículas) se apagan cuando la lista lleva `data-mz`.

## Verificado (9 dic 2026, ronda 8)

En escritorio (1440×900): la marca de agua en la esquina, el filtro más suave, el visor de proyectos creciendo al bajar y con el mouse
(sin línea), los axones de servicios con el impulso, las cifras contando con su espiga, el isotipo recto en «Le damos forma», el
electroencefalograma de planes y las fibras del cierre (también con el cursor). En móvil (375×812): marca de agua, servicios y cierre.
Sin errores nuevos en consola. No se probó en Safari ni en un móvil real.
