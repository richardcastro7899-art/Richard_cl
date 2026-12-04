# AMUREK · inicio «Cristal claro» y red de vidrio

Documento de entrega (4 dic 2026). Solo el home. **Nada está publicado en amurek.com.**

## Las dos versiones

| Archivo | Qué es | Estado |
| --- | --- | --- |
| [`v1.html`](v1.html) + `assets/claro-v1/` | **Cristal claro**: una pieza de vidrio liso repetida en todo el home | Terminada y revisada |
| [`index.html`](index.html) + `assets/claro/` | Ronda siguiente: **red neuronal de vidrio** | **En trabajo, quedó interrumpida** |

## Cómo verlas

Se necesita [Node.js](https://nodejs.org). Desde la carpeta que contiene `web-claro`:

```powershell
node web-claro/serve.mjs 5280
```

- Ronda en trabajo: http://localhost:5280
- Cristal claro: http://localhost:5280/v1.html

## La línea

- Parte de la portada publicada: logo grande, «Agencia creativa», «Donde tu idea encuentra forma» y la luz que fluye.
- Vidrio liso y claro, con borde biselado. Las estrías se descartaron.
- Colores: Tinta `#0A0A0A`, Papel `#F5F5F3`, Menta `#74EDC0`, Profunda `#0B5C45`.
- Inter Tight para titulares e Inter para texto. Logo sin cambios y sin ®.
- Punto menta al final de cada titular. Mucho aire.

## Último pedido (ronda en trabajo)

> Me gusta que tal si le aplicamos ese estilo y lo mezclamos con una red neuronal con el estilo de cristal que armaste, obviamente me gusta lo que has hecho, el showreel no le pondria filtro lo ejaria normal, al hero quisiera que le quites esa linea separadora que tiene y quisiera que pongas el difuminado que tenia antes la web en la original, y como transicionaba el logo y agencia creativa al nav bar, ademas quiero que quites esa tarjeta de cristal que tiene las presentaciones o fotografias, no se si el difuminado superior debe ser blanco o fundido negro tu decide. ademas si crees que se puede mejorar el hero hazlo, si no mantenlo como esta, me gusta la idea que tuviste, podemos usar ese estilo de backgorund pero ahora con el nuevo concepto que te propuse de la red neuronal. en ideas en movimientoi me gusta , no se si se deba añadir alguna animacion o si tu consideras que estando plano sirve y forma parte de la linea grafica, los reels me gustaria presentarlos de una manera mejor, pero quiero que se presenten al mismo tiempo todos por si acaso asi como estan ahora pero mejorar su presentacion , igual lo de proyectos seleccionados, tambien los servicios, y los comentarios de clientes , como trabajamos me gusta pero la animacion se ve en baja resolucion, tambien recuerda adaptarla al nuevo concepto que hablamos, empieza tu proyecto con nosotros me agrada pero quita esa tarjeta del lado derecho, hace ruido. ademas le falta una animacion a esa separacion del call to action con el footer, eso deberia moverse suavemente. ademas hazme la parte inmersiva de la web antes de presentarla el recorrido, no quiero presentar los trabajos de la web por si acaso, tu propon algo con el concepto que hablamos puedes buscar referencia y hacerlo en animacion 2d, webgl o animacion 3d o en todas. asi mismo la pantalla de carga. quiero que toda la web tenga el nuevo concepto. ahora, no quiero que sigas lo que te digo al pie de la letra, quiero que me contradigas si hay algo que no luciria bien o que no quedaria como deberia quedar. ya que tu eres un directo de arte y diseñador digital y desarrollador web, debes evaluar que tan bueno quedaria en la web. todo debe lucir que forma parte de una misma linea grafica.

## Cómo va ese pedido

| Punto | Estado |
| --- | --- |
| Portada: red de vidrio, fundido negro sin línea, sin tarjeta, nombre que baja al menú | Hecho |
| Reels, proyectos, servicios y opiniones con la red | Rehechos; falta revisión completa |
| Showreel sin filtro y señal del video al punto final | Empezado; falta revisar |
| «Cómo trabajamos» sobre la red, a resolución completa | Empezado; falta revisar |
| Cierre sin tarjeta, trama en movimiento y conexión hacia el pie | Empezado; falta revisar |
| Red quieta en fondos claros, equipo, planes y preguntas | Empezado; falta revisar |
| Pantalla de carga | **Falta** |
| Parte inmersiva (sin mostrar trabajos) | **Falta** |

Al subir esta carpeta, `index.html` y `v1.html` cargaron y se recorrieron en Chrome de escritorio
(1440 px) sin errores de consola. La ronda en trabajo no se ha revisado sección por sección ni en móvil.

## Criterio de trabajo

- Actuar como dirección de arte: decir cuando algo no vaya a verse bien.
- Una sola línea gráfica en toda la web, elegante, de agencia creativa y sin sobrecarga.
- No publicar ni tocar amurek.com sin que se pida.

## Archivos de la ronda en trabajo (`assets/claro/`)

| Archivo | Qué hace |
| --- | --- |
| `red.js` | Motor de la red de vidrio |
| `portada.js` | Portada |
| `barra.js` | Navegación y paso del logo al menú |
| `trazo.js`, `lineas.js` | Conexiones y red quieta de los fondos |
| `secciones.js`, `servicios.js` | Secciones del home y servicios |
| `proceso.js` | «Cómo trabajamos» |
| `cierre.js` | Cierre y paso al pie |
| `gl.js` | Base WebGL2 |
| `inicio.js`, `base.js`, `marca.js` | Arranque, utilidades y logo |
| `claro.css` | Estilos |

## Revisado en Cristal claro (`v1`)

En Chromium con Intel HD 520: escritorio y móvil simulado, anchos de 320 a 1920 px, cerca de 60
cuadros por segundo, movimiento reducido, sin WebGL, teclado y contraste de textos. Las imágenes de
[`capturas/`](capturas/) son de esta versión.

## Pendiente antes de publicar

- Terminar la ronda en trabajo, la carga y la parte inmersiva.
- Probar en teléfonos reales, Safari y Firefox; pasar Lighthouse, axe y lector de pantalla.
- Probar el envío del formulario del pie.
- Botón de pausa para los videos de fondo.
- Aviso de cookies, analítica y «Preferencias de cookies».
- Quitar `noindex`.
- Reemplazar fotos, videos, opiniones, cifras y nombres de referencia (salvo Richard Castro) y revisar
  licencias. Las referencias son de terceros y este repositorio es público.
- Aplicar la línea a las demás páginas.
