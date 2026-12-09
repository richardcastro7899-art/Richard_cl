# Amurek · web «Mezcla» (ronda 9, 9 dic 2026)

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
| **Proyectos** «índice y visor» | A la izquierda, los cuatro nombres en grande con su número (01)–(04); a la derecha, el visor (`visor.js`, WebGL). Al bajar (o con el mouse) cambia el proyecto con una **«cortina de luz»**: la imagen nueva entra de abajo hacia arriba al bajar (de arriba hacia abajo al subir) con un borde orgánico muy suave y un filo menta casi invisible; a la vez se asienta de 106 % a 100 % y la anterior se oscurece. 1,3 s. Sin WebGL, una cortina recta con CSS. En el teléfono: una columna con la imagen arriba de cada nombre. |
| **Servicios** «filas y mapa de actividad» | Cinco filas iguales con separadores finos. Detrás, un **mapa de actividad** (`fondos.js`, WebGL): curvas de nivel finísimas que se mueven muy despacio; donde está la atención (el mouse o el servicio al centro) se juntan y se encienden en menta. |
| **Cifras** (sección propia, justo después de Proyectos) | Editorial: una línea fina se dibuja sobre cada cifra, los dígitos **giran como un contador mecánico** (números de ancho fijo) y al terminar se enciende **la chispa** (el punto de la marca). Etiquetas «01 —». Desde el cierre de la ronda 9 van solas, como prueba de los proyectos que se acaban de ver. |
| **Opiniones** (testimonios) | Movidas antes de Planes: la prueba social justo antes de decidir. Encabezado alineado al borde común. |
| **Cómo trabajamos** | 64 puntos en 2D: **Pensamos tu idea** (neurona) → **La conectamos con tu público** (red) → **Le damos forma**: ahora es **el isotipo exacto** (mismo trazado que `AMUREK_isotipo_negro.svg`), recto, con sus anclas en los extremos y cuadrantes reales, manejadores, guías finas y rectas (círculos, ejes, corte) y las esquinas de un visor; en esta etapa los puntos no tiemblan → **Y la lanzamos**: una gráfica limpia (base recta, barras que llegan justo a la curva, guías finas, la chispa al final y los rótulos LANZAMIENTO / CRECIMIENTO); sin temblor, y la etapa se queda en pantalla más tiempo. |
| **Planes** | Editorial y **sin fondo animado** (es donde se decide). Papel, dos columnas separadas por una línea fina, **número grande** (04 etapas · 12 meses), lista con separadores y el botón al pie. Al pasar el mouse se dibuja una línea menta profunda bajo el número. |
| **Cierre** | **«La chispa vuelve»** (`fondos.js`, WebGL): el menta del cierre es el punto de la marca visto de cerca; su borde baja al footer como un arco amplio y suelta **anillos finísimos** que se alejan y se apagan en la tinta. Con el scroll el arco se asienta; el cursor lo atrae apenas. |
| **Marca de agua** | En «Tu idea merece una marca que se note» y equipo: una neurona a tinta **reducida a líneas** de un mismo grosor, pocas ramas y el **punto de la marca** donde se juntan (sin cuerpo relleno), en la esquina superior derecha y cortada por el borde. Se dibuja una sola vez al entrar y queda quieta. |

## Reglas de la línea

1. **Paleta:** tinta `#0A0A0A`, papel `#F5F5F3`, menta `#74EDC0` (sobre oscuro), menta profunda `#0B5C45` (sobre papel).
2. **La neurona es la marca, contada distinto en cada sección:** la neurona completa solo en la entrada e «Ideas en movimiento»; el resto usa otra parte de ella (dibujo a tinta, crecimiento, axones, espiga, isotipo, electroencefalograma, fibras). **No repetir la neurona ni las «esporas» de sección en sección.**
3. **Lectura primero:** viñeta o claro detrás del texto.
4. **Liviana:** videos solo al centro o al pasar el mouse; WebGL solo mientras se ve (máx. 1,5× de densidad).
5. **Un radio:** `--mz-r` 20 px (16 px en móvil).

Respeta `prefers-reduced-motion` y `?still`. Sin WebGL, la entrada queda sobre fondo tinta, los proyectos se revelan en círculo, los servicios quedan con líneas finas y el cierre con un degradado a tinta.

## Archivos

`assets/mezcla/`: `neurona.js?v=4` (WebGL: hilos, puntas, sinapsis), `gl.js?v=1` (capa WebGL común y ruido),
`visor.js?v=3` (WebGL: visor de proyectos, cortina de luz), `fondos.js?v=3` (WebGL: mapa de actividad de servicios y chispa del cierre),
`inmersion.js?v=9` (recorrido y luz de entrada), `mezcla.js?v=27` (marca de agua, showreel, reels, proyectos, servicios, cifras, proceso,
cierre, entradas), `mezcla.css?v=26`, `base.js`. `haz.js` y `hebras.js` quedaron sin uso desde la ronda 8.
En `assets/ad/ad.js?v=49` las cifras viejas (partículas) se apagan cuando la lista lleva `data-mz`.

## Verificado (9 dic 2026, ronda 9)

En escritorio (1440×900): marca de agua dibujándose, cortina de luz del visor (cuadro a cuadro), mapa de actividad de servicios,
cifras girando hasta su valor con la chispa, la gráfica final del proceso entera y quieta, planes editoriales, la chispa del cierre
y `?still`. En móvil (390×844): marca de agua, servicios, cifras, proceso, planes y cierre. Sin errores en consola.
Orden del home desde el cierre de la ronda 9: Portada → Le damos forma → Ideas en movimiento → Reels → (01) Proyectos → Cifras → (02) Servicios →
(03) Proceso → (04) Equipo → (05) Clientes → (06) Planes → (07) Preguntas → Cierre. Se quitaron los botones «Cotiza tu proyecto»
repetidos de Servicios y de Proceso (cada servicio ya tiene su «Cotizar…» y el menú lo tiene siempre a la vista).

No se probó en Safari ni en un móvil real.
