# Amurek · web «Mezcla» (ronda 13, 9 dic 2026)

La web original de amurek.com (`amurek-v3-publicar/public`) con lo mejor de la «Cristal claro» (`v1.html`), solo en el **home**.
Desde la ronda 6 la línea gráfica es **«Neurona»**: el concepto del video que mandó el usuario (`Grabación 2026-12-06 225529.mp4`).
Es un núcleo de luz con cientos de hilos finos y ondulados, puntas de luz y sinapsis que parpadean en los bordes, todo respirando,
recoloreado al menta de la marca. La idea: conectar ideas, conexiones neuronales, lo neurodivergente. No se ha publicado nada.

## Cómo verla

Siempre en el mismo puerto: **<http://localhost:5320/>** (en la app, configuración `amurek-mezcla` de `.claude/launch.json`;
a mano: `node serve.mjs 5320`). Sin pantalla de carga. La entrada sale una vez por sesión; para volver a verla, borrar
`sessionStorage` (o abrir con `?intro`). Para saltarla al probar: `sessionStorage.setItem('amurek-portal','1')`.
Copias temporales: ronda 5 en `scratchpad/antes-ronda6/`, ronda 6 en `scratchpad/antes-ronda7/`, ronda 7 en `scratchpad/antes-ronda8/`.
La copia de la ronda 9 está en git (commit `b0d1fcf`); la de la ronda 11, en el commit `2b1c4e8`; la de la ronda 12, en el commit `dd55f9d`.

## Ronda 10: una sola línea gráfica

La investigación y el diagnóstico sección por sección están en `INVESTIGACION-ronda10.md`. En resumen, cada sección
hablaba con su propio acento (números, tarjetas, botones distintos) y ahora todo sale de un mismo sistema editorial:

- **Etiqueta de sección:** un punto de 6 px y una palabra en monoespaciada mayúscula (`.mz-k`). **Nada numerado**:
  ni secciones, ni proyectos, ni cifras.
- **Título:** el mismo tamaño en todas las secciones (`--t-h2`), a 18 px de su etiqueta, y **termina en el punto de la marca**
  (`<i class="ad-dot">.</i>`): menta sobre tinta, menta profunda sobre papel. `puntos()` en `mezcla.js` lo pega a la última palabra.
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
| **Entrada** «recorrido» | Cinco pantallas con **el mapa de actividad** (`fondos.js`, WebGL; desde la ronda 11, en lugar de la neurona): «Todo empieza con una chispa.» (negro y un solo punto menta con sus primeras curvas) → «Una idea se conecta con otra…» (las curvas se abren como ondas, aparece otra idea y se unen) → «…y encuentra a las personas correctas.» (más ideas, el mapa llena la pantalla) → «Así nace una marca que se recuerda.» (todas se juntan en una sola) → «Tu idea puede ser la siguiente.» con el botón **Entrar a AMUREK**. Un scroll más en la última pantalla entra solo. Al entrar, **el mapa se abre hacia la chispa** y se desvanece sobre el humo de la portada (ya no hay luz blanca). **Ronda 12:** las curvas se ven más y se encienden en menta cerca de cada idea; cuando dos ideas se unen, **un pulso menta recorre la unión**; en «Así nace una marca…» el mapa toma **la forma exacta del isotipo** (su contorno nítido en papel y la chispa crece hasta ser su punto); al entrar hay un **destello menta**; con el mouse, las curvas se acercan apenas al cursor. |
| **Ideas en movimiento** | Desde la ronda 11, detrás del video está **el mismo mapa**: sus curvas lo rodean como el agua a una piedra (corren paralelas a su borde). Cuando el video llega a su lugar en la frase, **una sola onda** recorre el mapa. **Ronda 12:** el video queda **exactamente al centro**: «Ideas en» arriba, el video y «movimiento.» abajo; al bajar, las dos líneas se abren desde el centro. |
| **Filtro de la marca** | **Tipo nk.studio** (pedido del usuario en la ronda 12): duotono de tinta a menta **al 62 %** sobre la foto **casi sin color** (saturación al 15 %). **Ronda 13:** un poco menos brillante (luces y medios tonos más bajos; la foto aporta el 32 %) y la misma saturación baja. `#ad-duo` en el index; el visor de proyectos (`visor.js`) usa la misma fórmula. El color real aparece **solo al elegir con el mouse**: desde la ronda 13, en el teléfono el servicio al centro y la pieza al centro de los reels ya no se encienden a todo color. |
| **Reels** | Cinta continua; solo se reproduce el del centro. Una línea fina sobre la etiqueta lo separa del video (misma tinta, otra sección). **Ronda 13:** todas las piezas llevan el filtro de la marca, también la del centro (antes iba a todo color); las de los lados, un poco más oscuras; el color real al pasar el mouse. |
| **Proyectos** «índice y visor» | A la izquierda, los cuatro nombres en grande (sin números desde la ronda 10); a la derecha, el visor (`visor.js`, WebGL). Al bajar (o con el mouse) cambia el proyecto con una **«cortina de luz»**: la imagen nueva entra de abajo hacia arriba al bajar (de arriba hacia abajo al subir) con un borde orgánico muy suave y un filo menta casi invisible; a la vez se asienta de 106 % a 100 % y la anterior se oscurece. 1,3 s. Sin WebGL, una cortina recta con CSS. En el teléfono: una columna con la imagen arriba de cada nombre. |
| **Servicios** «filas y mapa de actividad» | Cinco filas iguales con separadores finos; cada una cierra con «Cotizar … →» (enlace subrayado) y «Qué incluye». Detrás, un **mapa de actividad** (`fondos.js`, WebGL): curvas de nivel finísimas que se mueven muy despacio; donde está la atención (el mouse o el servicio al centro) se juntan y se encienden en menta. En el teléfono, el servicio al centro mantiene el filtro (ronda 13). |
| **Cifras** (sección propia, justo después de Proyectos) | Editorial: una línea fina se dibuja sobre cada cifra, los dígitos **giran como un contador mecánico** (números de ancho fijo) y al terminar se enciende **la chispa** (el punto de la marca). Etiquetas sin número. Desde el cierre de la ronda 9 van solas, como prueba de los proyectos que se acaban de ver. |
| **Opiniones** (testimonios) | Movidas antes de Planes: la prueba social justo antes de decidir. Desde la ronda 10 son **citas editoriales** sin tarjetas ni fotos: línea fina arriba, la frase en la tipografía de títulos, comillas en menta profunda y la firma en monoespaciada. |
| **Cómo trabajamos** | **Ronda 13: «el trazo»** (`trazo.js`, Canvas 2D). El usuario sintió que la ronda 12 repetía la entrada; ahora tiene su propio lenguaje dentro de la línea: **una sola línea en papel** que dibuja como un lápiz de diseñador y cambia de forma con cada etapa: **Pensamos tu idea** (rodea la idea, el punto menta, como quien la encierra en un círculo) → **La conectamos con tu público** (va de la idea a cada persona, una tras otra) → **Le damos forma** (se cierra en **el contorno exacto del isotipo**, con anclas de diseño en sus esquinas; la idea crece hasta ser su punto) → **Y la lanzamos** (se abre en una curva que despega de una base fina con marcas; la idea viaja a su punta; rótulos Lanzamiento / Crecimiento). **Cómo cambia de forma:** cada figura se mide en los mismos 720 puntos (las esquinas del isotipo caen justo en un punto); se empareja cada punto con el más cercano de la figura siguiente y cada uno viaja a su lugar con un pequeño giro, uno detrás de otro: la línea fluye a la forma nueva, sin fundidos. Un destello menta recorre el trazo despacio. Cada etapa se queda quieta la mayor parte de su tramo de scroll. |
| **Planes** | **Sobre tinta** desde la ronda 11 (para alternar con Clientes y Preguntas). **Ronda 13: sin fondo animado** (se quitó el de la ronda 12: es donde se decide y las curvas pasaban cerca del texto). **Filas con la misma gramática que Servicios**: nombre y frase a la izquierda, lo que incluye al centro con puntos menta, y a la derecha el botón claro «Quiero este plan» con una nota en monoespaciada. Al elegir un plan (mouse, teclado o, en el teléfono, el plan al centro de la pantalla) la línea de arriba se dibuja en menta y aparece el punto tras el nombre. Mientras Planes se ve, el botón flotante «Cotiza tu proyecto» se esconde. «¿No sabes cuál elegir?» cierra con un enlace subrayado y WhatsApp. |
| **Cierre** | **Ronda 13: «escalones de menta».** Panel menta con el texto en tinta; bajo el texto, la menta **baja al footer en pocas bandas anchas** (de 4 a 7 según el alto; `fondos.js`, WebGL): cada banda deja ver un poco más de tinta que la anterior hasta quedar en la tinta del footer, como un degradado por escalones de cartel. Sus bordes ondulan apenas (±4 px) y muy despacio. Reemplaza las líneas finas de grabado de la ronda 12, que parecían interferencia. Botón tinta «Cotiza tu proyecto» con el punto menta; la lista lleva puntos menta profunda. Sin WebGL, las mismas bandas quietas en CSS. |
| **Marca de agua** | En «Qué hacemos» y Equipo. **Ronda 12: más pequeña y editorial**: **tres arcos finos** en la esquina superior derecha, cortados por el borde, sin el punto. Se dibujan una vez, de adentro hacia afuera, y dejan un claro alrededor del texto. (Ronda 11: siete curvas del mapa alrededor del punto.) |

## Reglas de la línea

1. **Paleta:** tinta `#0A0A0A`, papel `#F5F5F3`, menta `#74EDC0` (sobre oscuro), menta profunda `#0B5C45` (sobre papel).
2. **Un solo fondo animado: el mapa de actividad** (desde la ronda 11). Curvas de nivel finísimas que cuentan la chispa en las secciones oscuras: entrada, video y servicios. El proceso tiene su propio dibujo (un solo trazo, ronda 13) y el cierre, sus bandas de menta; Planes queda sin fondo. La portada conserva su humo gris, que comparte el mismo carácter. **No mezclar otros estilos de fondo** (neuronas dibujadas, esporas, arcos o anillos sueltos); los tres arcos de la marca de agua son curvas del mismo mapa.
3. **Lectura primero:** viñeta o claro detrás del texto.
4. **Liviana:** videos solo al centro o al pasar el mouse; WebGL solo mientras se ve (máx. 1,5× de densidad).
5. **Un radio:** `--mz-r` 20 px (16 px en móvil).

Respeta `prefers-reduced-motion` y `?still`. Sin WebGL, la entrada queda sobre fondo tinta, los proyectos se revelan en círculo, los servicios quedan con líneas finas, el video queda sobre tinta lisa, el proceso muestra solo sus textos y el cierre lleva las bandas quietas en CSS.

## Archivos

`assets/mezcla/`: `gl.js?v=1` (capa WebGL común y ruido), `visor.js?v=5` (WebGL: visor de proyectos, cortina de luz),
`fondos.js?v=13` (WebGL: **el mapa de actividad** en la entrada con el isotipo, el video y servicios; y las bandas menta del
cierre), `trazo.js?v=1` (Canvas 2D: el trazo del proceso), `inmersion.js?v=20` (recorrido de entrada), `mezcla.js?v=40`
(punto de los títulos, marca de agua, showreel, reels, proyectos, servicios, cifras, proceso, planes, cierre, entradas),
`mezcla.css?v=41`, `base.js`. Sin uso: `neurona.js` (desde la ronda 11),
`haz.js` y `hebras.js` (desde la ronda 8).
En `assets/ad/ad.js?v=49` las cifras viejas (partículas) se apagan cuando la lista lleva `data-mz`.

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
