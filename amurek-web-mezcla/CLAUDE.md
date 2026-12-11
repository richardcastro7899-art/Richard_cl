# Instrucciones para seguir este trabajo (Amurek · web «Mezcla»)

Léelo completo antes de tocar nada. El detalle de cada sección está en `README.md`.

## Qué es

- La web de la agencia creativa **AMUREK** (amurek.com). Aquí se trabaja el **home** (`index.html`) y, desde la ronda 18, **Servicios, Proyectos, Nosotros y Contacto** (`servicios.html`, `proyectos.html`, `nosotros.html`, `contacto.html`). Las páginas legales son las originales.
- La línea gráfica vigente se llama **«Neurona»** (aprobada en la ronda 6): la idea como una neurona que se enciende; conectar ideas, conexiones neuronales, lo neurodivergente.
- Estado: **ronda 21 entregada el 11 dic 2026** (responsive y detalle técnico) y **publicada en amurek.com** a pedido del usuario. Hay también una vista privada en un artifact de claude.ai.

## Cómo verla

- `node serve.mjs 5320` y abrir **http://localhost:5320/**. Usar **siempre el puerto 5320**; al usuario le molesta que cambie de puerto en cada ronda.
- En la app de escritorio existe `.claude/launch.json` en esta carpeta, con la configuración `amurek-mezcla`.
- La entrada sale una vez por sesión. Para volver a verla: borrar `sessionStorage` o abrir con `?intro`. Para saltarla al probar: `sessionStorage.setItem('amurek-portal','1')`.
- Para moverte por la página en pruebas: `window.__ad.lenis.scrollTo(y, {immediate:true, force:true})`.

## Cómo trabaja el usuario (Richard)

- Escribe en español, a veces dictado por voz. Responde en español sencillo, sin jerga técnica.
- Prefiere **entregas rápidas y luego correcciones**, no repasos largos antes de mostrar.
- Siempre verificar en el navegador (escritorio 1440×900 y teléfono) antes de entregar, y explicar qué cambió en cada sección.
- Cuando pide un concepto nuevo, quiere que se **investigue con referencias visuales** y se implemente con **WebGL y animación 2D**. Citar las fuentes.
- **No publicar** (ni Cloudflare ni nada) sin que lo pida explícitamente. En la ronda 21 lo pidió para esa ronda; cada nueva publicación necesita su pedido.
- Antes de cada ronda, guardar una copia de `index.html`, `assets/mezcla/` y `assets/ad/ad.js` (aquí basta con un commit).

## Reglas de diseño

- **Paleta oficial:** tinta `#0A0A0A`, papel `#F5F5F3`, menta `#74EDC0` (sobre oscuro), **menta media `#119C69`** (sobre papel; ronda 18, reemplaza a la menta profunda `#0B5C45`). La menta media tiene 3,2 a 1 con el papel: sirve para puntos, líneas e iconos, **nunca como color de texto**. El neón `#00FF8B` antiguo ya no se usa. El logo no cambia.
- **Tipografía:** no cambiar de familia. Inter para el texto, Roboto Mono para las etiquetas y, desde la ronda 17, **Inter Display** (la versión de Inter para tamaños grandes) en los títulos, con un espaciado por tamaño (ver `README.md`).
- **Una sola textura: la trama de puntos** (ronda 15, el usuario lo pidió: «todo debería tener la misma textura»). La marca es un punto (la chispa) y una línea (la conexión); todo lo vivo se dibuja con **la misma trama** (`gl.js`: `TRAMA` y `paso()`, rejilla hexagonal de 6 px, 5 px en el teléfono) y una línea es una fila de puntos. En reposo los puntos se ordenan en la trama; cuando algo pasa se sueltan como polvo; luego vuelven. Todos comparten **el terreno** (`TERRENO`), **nacen desde la chispa** (el punto menta del título, del botón o la idea) y llevan **el mismo pulso menta** (`PULSO`, `firma()`). Cada sección la usa a su manera:
  - **Entrada:** «la constelación» (`constelacion.js`): miles de puntos de luz que se leen en trama al quedarse quietos. Desde la ronda 16 la entrada **saluda y pregunta** («Hola, somos AMUREK.» con la chispa que se vuelve el isotipo exacto → «¿Qué quieres crear?»: los puntos escriben la palabra de cada servicio con la chispa menta como punto final) y la web llega con la respuesta (`tuIdea()` en `mezcla.js`: la palabra de la portada, Servicios abierto en ese servicio y «Cotiza tu proyecto» con el servicio). No volver a contar en la entrada la historia del proceso.
  - **Portada:** «humo de puntos» (`humo.js`): el humo gris original dibujado con la trama; nace donde termina la entrada.
  - **Video y Servicios:** «el mapa de actividad» (`fondos.js`): curvas de nivel vistas desde arriba, en puntos (ronda 11, al usuario le gusta el de Servicios).
  - **Proceso:** «el relieve» (`relieve.js`): filas de puntos vistas de lado que se levantan en cada etapa.
  - **Cierre:** «la trama» (`fondos.js`): trama de puntos de imprenta sobre menta que baja a la tinta del footer, con el doble del paso común. Es la de amurek.com adaptada: el usuario la pidió en la ronda 14 (en la ronda 8 había pedido quitar la ola de halftone; ahora la quiere de vuelta, en menta).
  - **Marca de agua:** tres arcos punteados en la esquina (ronda 12, aprobada).
  - **Nada de motas** (ronda 16): sobre el negro, los puntos muy pequeños se ven como suciedad. En la trama un punto tiene un tamaño mínimo claro o no está; sin polvo de fondo; los puntos sueltos son nítidos, no manchas suaves.
  - Escala de puntos: finos en el mapa y la marca de agua, medianos en el relieve y la portada, el doble del paso en el cierre. Intensidad: fuerte en entrada y portada, suave en video, servicios y marca de agua, media en el proceso, fuerte en el cierre.
  - Planes queda sin fondo. Las secciones claras quedan sin fondo animado (solo la marca de agua). Las fotos y su filtro no llevan trama en reposo.
  - **Filtro de las fotos** (ronda 19, como nk.studio): la foto pasa a grises y se pinta con un mapa de cinco verdes (de `#020B08` a `#D1F2E3`, aprox.), con un 8 % del gris para el detalle. `#ad-duo` en el index y el mismo cálculo en `visor.js`.
  - **El revelado** (ronda 19, `assets/mezcla/revelado.js`): en todas las fotos y videos con filtro, y solo en ellos, el color real aparece en trama desde donde entra el cursor, con el filo menta. Un solo lienzo WebGL por página. No en el teléfono ni con movimiento reducido.
  - **Las fotos del equipo** (ronda 20, como el equipo de nk.studio): a color, sin el filtro ni el revelado, con un tono leve hacia el verde de la marca y una luz menta en una esquina que se enciende con un destello y sigue al cursor (`luz.js`, `.mz-luz`). El usuario quiere que se vea la persona con su color.
  - **No repetir la entrada ni un mismo dibujo en otras secciones** (ronda 13): cada sección debe sentirse parte de la web sin ser igual.
  - Cuando algo cambie de forma, que sea **un movimiento continuo de una forma a otra** (cada punto viaja a su lugar), nunca un fundido entre dos dibujos.
  - No mezclar otros estilos de fondo: neuronas dibujadas, «esporas», anillos sueltos, humo liso, líneas de grabado continuas. `neurona.js` y `trazo.js` quedaron sin uso.
  - En la ronda 8 el usuario se molestó por repetir la neurona y las esporas de sección en sección.
  - El usuario quiere que se sienta **muy premium y moderno**; lo moderno viene del WebGL y la animación 2D.
  - Una entrada inmersiva siempre con **«Saltar intro»** visible.
- **Botones** (ronda 17): lleno solo para cotizar o escribir; «ver», «conocer» y similares son texto subrayado con flecha (`.mz-lnk`).
- **Sin botón de pausa** (ronda 18, pedido del usuario): se quitó «Pausar animaciones» de la ronda 17. No volver a ponerlo; el movimiento se apaga con `prefers-reduced-motion` y `?still`.
- **Aviso de cookies:** siempre en la esquina inferior izquierda, en todas las páginas y tamaños (ronda 18).
- **Páginas internas** (ronda 18): misma cabecera, menú, pie y sistema editorial que el home, pero **cada página con su maqueta y su pieza viva** en la trama de puntos: los glifos (Servicios, Canvas 2D), la corriente (Nosotros, WebGL) y la voz (Contacto, WebGL); en Proyectos, el revelado (desde la ronda 19, el mismo de toda la web). No repetir una pieza en otra página. Desde la ronda 19 cada una termina con el panel menta de la marca (separa el llamado del footer) y tiene más contenido: el usuario las sentía vacías y quiere que luzcan como el home. El formulario de Contacto usa los mismos campos que el del home (`main.js` lo valida).
- **Textos:** cada sección dice algo distinto; no repetir frases entre secciones. Clientes y tres nombres del Equipo son marcadores: no publicar opiniones inventadas.
- **Minimalista y no invasivo:** los fondos no deben competir con el contenido; lo importante es que se lean los servicios, los planes, etc.
- **Una sola línea gráfica, nunca un «Frankenstein»** (ronda 10). Todo sale del mismo sistema editorial, descrito en `README.md` y `INVESTIGACION-ronda10.md`:
  - etiqueta de sección = punto de 6 px y una palabra en monoespaciada;
  - títulos del mismo tamaño que terminan en el punto de la marca;
  - párrafo del encabezado a la derecha, en la misma línea en todas las secciones;
  - filas con línea fina en vez de tarjetas;
  - botón lleno solo para la acción principal y texto subrayado con flecha para lo secundario;
  - un borde izquierdo común.
  - Antes de diseñar algo nuevo, usa estas piezas. En la ronda 9 los planes tenían un diseño distinto y al usuario no le gustó.
- **Alternar tinta y papel** (ronda 11): el usuario notaba que secciones seguidas del mismo color parecían una sola. Orden: portada · qué hacemos · video y reels · proyectos y cifras · servicios · equipo · proceso · clientes · planes · preguntas · cierre y footer. Cada sección con su espacio completo.
- **No numerar nada:** ni secciones («01, 02…»), ni proyectos, ni cifras. Al usuario no le gusta.
- **Animaciones** sobrias, nunca exageradas.
- Nada de fondos difuminados ni manchas borrosas, teléfonos como forma, mosaicos con jerarquía desigual, ni la «canica negra».
- **No fijar secciones con el scroll** salvo donde de verdad aporte.
- Si aparece el **isotipo** de AMUREK, debe ser el trazado exacto, recto y limpio.
  - Fuente: `assets/brand/AMUREK_isotipo_negro.svg`.
  - Trazado: `M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z`
  - Punto: círculo en (130.57,144.97) con radio 13.06.
- **Iconos:** que se sientan parte de la línea; sin degradados, cortes torcidos ni choques.
- Nada vivo detrás de texto sin un claro para leer. Respetar `prefers-reduced-motion` y `?still`.
- **Conceptos ya rechazados, no reutilizar:**
  - home «Forma» (cristal 3D)
  - «Cristal tallado» (un cristal encima de lo que había)
  - «El hilo» (sobrecargado, cliché de red neuronal)
  - Entrada con las curvas del mapa (ronda 13, «poco atractiva») y «el trazo» de una sola línea en el Proceso (ronda 13).
  - Cierre con bandas o escalones lisos de menta («muy simple») y con líneas finas de grabado («parece interferencia»).
  - Entrada con la historia «chispa → ideas → personas → marca» (ronda 16: repetía «Cómo trabajamos»).
  - Salida de la entrada con un círculo o anillo que sale del centro (ronda 18; el usuario la rechazó en la ronda 19).
  - El equipo como lista o como fotos con nombre y cargo debajo (ronda 20: «se siente como una lista»; quiere que el equipo tenga protagonismo).

## Historia de rondas (resumen)

- **Ronda 6:** se aprueba «Neurona», basada en un video del usuario: núcleo de luz, cientos de hilos ondulados, puntas y sinapsis, en menta.
- **Ronda 7:**
  - Entrada: entra sola con un scroll más y sale con una luz blanca.
  - Proyectos pasan a índice con visor.
  - Servicios en filas iguales.
  - El isotipo aparece en «Le damos forma».
- **Ronda 8** (correcciones del usuario → solución):
  - **Marca de agua** muy invasiva → neurona a tinta estilo Ramón y Cajal, en la esquina, cortada por el borde y quieta.
  - **Filtro** de imágenes → más suave (38 %). (En la ronda 12 el usuario pidió lo contrario, tipo nk.studio, y en la 13 un poco menos brillante: ver abajo.)
  - **Proyectos:** le gusta que cambie al bajar, pero no la línea al visor → la imagen crece como neurona desde una marca menta en el borde del visor.
  - **Servicios:** que resalten → fondo liso y separadores como axones con impulso (WebGL).
  - **Cifras:** la red era exagerada → conteo y una espiga (potencial de acción).
  - **Isotipo:** se veía chueco → trazado exacto.
  - **Planes:** quería otro fondo, no la espora → electroencefalograma tenue (WebGL).
  - **Cierre:** cambiar la ola de halftone que conecta con el footer → fibras en grabado (WebGL).

- **Ronda 9** (correcciones del usuario → solución):
  - **Marca de agua:** más minimalista → solo líneas de un grosor, pocas ramas y el punto de la marca; sin cuerpo relleno. Se dibuja una vez al entrar.
  - **Proyectos:** la transición no era elegante → «cortina de luz» (WebGL): borde orgánico suave, zoom leve, en el sentido del scroll. Números (01)–(04).
  - **Servicios:** faltaba fondo → «mapa de actividad» (WebGL): curvas de nivel finísimas que se juntan en menta donde está la atención.
  - **Cifras:** la espiga parecía de medicina → contador mecánico, línea fina que se dibuja y la chispa al terminar.
  - **Proceso:** la última etapa no se veía bien → gráfica limpia y alineada, sin temblor, y se queda más tiempo en pantalla.
  - **Planes:** feos y con líneas de medicina → editorial en papel, sin fondo animado, número grande (04 / 12).
  - **Cierre:** las fibras no iban con el concepto → «la chispa vuelve» (WebGL): arco menta y anillos finísimos hacia el footer.
  - Encabezados de sección en monoespaciada con número (se quitó el número en la ronda 10).
  - Con el visto bueno del usuario: las cifras pasan a una sección propia tras Proyectos, las opiniones se mueven antes de Planes y se quitan los «Cotiza tu proyecto» repetidos de Servicios y Proceso. Orden: Proyectos → Cifras → Servicios → Proceso → Equipo → Clientes → Planes → Preguntas → Cierre.

- **Ronda 10** (pedido: analizar todo, investigar diseño de agencias premium como nk.studio y que todo luzca como una misma línea):
  - Un solo sistema editorial para todo el home (ver «Reglas de diseño»). Sin numeración.
  - **Planes** pasan a filas con la misma gramática que Servicios; se quitó el «04 / 12».
  - **Opiniones** y **Preguntas** sin tarjetas: filas y citas con línea fina.
  - **Servicios:** encabezado común; enlaces «Cotizar … →» y «Qué incluye» en vez de dos botones.
  - Portada, cierre y footer alineados al borde común; el punto del título ya no cae solo en otra línea.
  - La marca de agua deja un claro alrededor del texto. La entrada perdió los rectángulos oscuros de la frase.
  - Investigación y diagnóstico completos en `INVESTIGACION-ronda10.md`.

- **Ronda 11** (pedido: que la entrada, «Ideas en movimiento» y el cierre se sientan de la misma familia que Servicios y la portada, y que se note el cambio entre secciones):
  - El mapa de actividad pasa a ser el único fondo animado: entrada (chispa → ondas → ideas que se unen → una marca; al entrar el mapa se abre sobre la portada), video (las curvas lo rodean y una onda al llegar), cierre en tinta (las curvas se juntan en la chispa, que baja al footer) y marca de agua (fragmento del mapa).
  - Alternancia tinta y papel: Equipo antes de Proceso, Planes en tinta con las filas de Servicios, espacio completo en cada sección y una línea fina entre el video y Reels.
  - Investigación y fuentes en `INVESTIGACION-ronda11.md`.

- **Ronda 12** (pedido: mejoras con investigación previa; el usuario aprobó todas las recomendaciones):
  - **Entrada:** curvas más visibles y en menta cerca de las ideas; un pulso menta recorre cada unión; en «Así nace una marca» el mapa forma **el isotipo exacto** (distancia con signo del trazado, en `fondos.js`); destello menta al entrar; las curvas se acercan apenas al cursor.
  - **Ideas en movimiento:** el video exactamente al centro: «Ideas en» / video / «movimiento.».
  - **Marca de agua:** más pequeña y editorial: tres arcos finos en la esquina.
  - **Proceso:** rehecho con el mismo mapa (WebGL): chispa → ideas que se unen → isotipo exacto → cresta que sube. En el teléfono, el dibujo y su texto coinciden.
  - **Planes:** fondo tenue del mapa con un foco por plan; claros detrás de los textos.
  - **Cierre:** panel menta que se deshace en líneas de grabado hacia la tinta del footer (el grosor de la línea es el tono).
  - **Filtro de imágenes** (pedido expreso, con una captura de nk.studio): más intenso y casi sin color: duotono tinta → menta al 62 % sobre la foto con saturación al 15 %. El visor usa la misma fórmula.
  - Investigación y fuentes en `INVESTIGACION-ronda12.md`.

- **Ronda 13** (correcciones del usuario → solución):
  - **Proceso** repetía la entrada y sus cambios de forma no eran coherentes (se fundían dos dibujos) → «el trazo» (`trazo.js`, Canvas 2D): una sola línea en papel que rodea la idea → va a cada persona → se cierra en el isotipo exacto con anclas → se abre en una curva que despega. Cada punto viaja a su lugar en la forma siguiente, uno tras otro, con un pequeño giro.
  - **Cierre:** las líneas finas parecían interferencia; pidió otra propuesta, con movimiento muy lento y leve → «escalones de menta»: pocas bandas anchas que bajan a la tinta del footer y ondulan ±4 px muy despacio.
  - **Planes:** se pidió analizar el fondo → se quitó (es donde se decide); el plan al centro se marca en el teléfono y el botón flotante se esconde ahí.
  - **Filtro:** un poco menos brillante, misma saturación baja. Además, en el teléfono el servicio al centro y la pieza central de los reels ya no se encienden a todo color: el color real, solo al elegir con el mouse.
  - Investigación y fuentes en `INVESTIGACION-ronda13.md`.

- **Ronda 14** (pedido: entrada más atractiva, el cierre como el de amurek.com adaptado, otra animación WebGL en el Proceso; todo más premium y moderno, con referencias e investigación 2026):
  - **Entrada:** «la constelación» (`constelacion.js`, WebGL): miles de puntos de luz con profundidad; chispa → dos ideas y un río con un pulso → seis grupos de personas → el isotipo exacto de puntos → un anillo alrededor de la chispa. Al entrar, los puntos vuelan hacia la cámara. Botón «Saltar intro» (y Esc).
  - **Proceso:** «el relieve» (`relieve.js`, WebGL): paisaje de líneas en perspectiva que se levanta en la idea → ondas hacia seis personas → el isotipo en relieve con cúpula menta → una cresta de crecimiento. El cambio barre de izquierda a derecha.
  - **Cierre:** «la trama» (`fondos.js`): la trama de puntos de amurek.com, en menta y tinta, con ola lenta, un pulso cada ~19 s y una lupa bajo el cursor.
  - Sistema «punto y línea» para que todo sea de la misma familia sin repetirse.
  - Investigación y fuentes en `INVESTIGACION-ronda14.md`. Copia de la ronda 13: commit `371cc31`.

- **Ronda 15** (pregunta del usuario: ¿los fondos se sienten de una misma línea? → no del todo: cuatro «materiales» distintos, un corte entre la entrada y la portada, puntos del cierre diez veces más grandes, un movimiento por sección. Pidió «la misma textura» e implementar todo lo recomendado):
  - **Base común** en `gl.js`: trama de puntos, terreno, pulso y nacimiento desde la chispa.
  - **Entrada:** la constelación se ordena en la trama al quedarse quieta y se suelta en polvo al viajar.
  - **Portada:** humo de puntos (`humo.js`); nace desde la chispa al terminar la entrada.
  - **Video y Servicios:** el mapa en puntos; nace desde el video o el título; pulso al cambiar de servicio.
  - **Proceso:** el relieve en filas de puntos, desde el mismo terreno; nace desde la idea.
  - **Marca de agua:** arcos punteados.
  - **Cierre:** la trama con el doble del paso común, borde del terreno y el pulso desde el punto del botón.
  - Investigación y fuentes en `INVESTIGACION-ronda15.md`. Copia de la ronda 14: commit `3d216a6`.

- **Ronda 16** (le gustó la textura; pidió puntos limpios en la entrada, otra historia porque repetía el proceso, con investigación de qué conviene mostrar, y una ola suave en el borde del cierre):
  - **Entrada:** saluda y pregunta «¿Qué quieres crear?»; los puntos escriben la palabra del servicio y la web se abre con esa respuesta. Dos pasos, saltable, una vez por sesión.
  - **Puntos limpios:** sin polvo de fondo, sin motas, tamaños parejos, puntos sueltos nítidos.
  - **Cierre:** el borde hacia el footer ondula como una ola lenta.
  - Investigación y fuentes en `INVESTIGACION-ronda16.md`. Copia de la ronda 15: commit `fc02a31`.

- **Ronda 17** (pedido: revisar toda la web con habilidades de diseño, dirección de arte y redacción; tipografía, textos y animación; investigar y mejorar con libertad creativa):
  - **Tipografía:** Inter Display en los títulos y un espaciado por tamaño (antes había dos espaciados en títulos iguales).
  - **Botones:** lleno solo para cotizar o escribir; lo demás es texto con flecha.
  - **Textos:** la portada dice para quién es; sin repeticiones; títulos nuevos en Proyectos, Equipo, Preguntas y Cierre; el formulario del pie dice lo que hace.
  - **Pausar animaciones** en el pie.
  - **Claros detrás del texto:** en el humo de la portada y en el mapa de Servicios.
  - Investigación y fuentes en `INVESTIGACION-ronda17.md`. Copia de la ronda 16: commit `0327cd2`.

- **Ronda 18** (pedido: puntos más nítidos, filtro más suave, investigar otro verde, entrada fluida, otra forma para «Y la lanzamos», revisar planes, quitar la pausa, cookies abajo a la izquierda y crear las páginas internas, cada una con su diseño):
  - **Mapa** de video y Servicios en dos pasadas: puntos nítidos a la resolución real y sin velo gris.
  - **Filtro:** la foto conserva el 40 % de su color; el duotono pesa el 34 %.
  - **Menta media `#119C69`** sobre papel, en lugar de `#0B5C45`.
  - **Entrada:** la chispa se abre en un anillo de puntos que muestra la web (sin fundido).
  - **«Y la lanzamos»:** el punto del isotipo se carga en su plataforma y despega con una estela.
  - **Planes:** revisados, sin cambios. **Pausa:** quitada. **Cookies:** abajo a la izquierda.
  - **Cuatro páginas nuevas** con maqueta y pieza propia (ver «Archivos clave»).
  - Investigación y fuentes en `INVESTIGACION-ronda18.md`. Copia de la ronda 17: commit `84369a9`.

- **Ronda 19** (pedido: filtro como nk.studio, el revelado de Proyectos en todas las fotos con filtro, separar el último llamado del footer, páginas internas con más contenido y movimiento, y otra salida de la entrada sin círculo):
  - **Filtro:** mapa de cinco verdes medido en la captura de nk.studio; ya no queda color real en reposo.
  - **Revelado** en todas las fotos y videos con filtro, en el home y las páginas (`revelado.js` compartido).
  - **Cierres:** cada página termina con el panel menta de la marca (`cierreTrama`, el mismo del home), con su propio texto. Se reusó a propósito; si el usuario lo prefiere distinto, cambiarlo.
  - **Servicios:** para quién, cómo y dónde; pasos, «Ideal para», «Cómo se contrata» y enlace a sus proyectos en cada servicio; cinta; «Arma el equipo que necesitas» (objetivos → servicios marcados en el formulario); «Por proyecto o todos los meses»; preguntas.
  - **Proyectos:** qué incluyó cada uno; cuadrícula o lista; filtro desde Servicios (`?f=`); «Todo lo que cabe en un proyecto».
  - **Nosotros:** manifiesto que se enciende palabra por palabra; «Lo que cambia cuando todo nace junto»; «De la primera idea al lanzamiento».
  - **Contacto:** «Qué pasa después», preguntas y el cierre con todos los canales.
  - **Entrada:** «la chispa se vuelve línea»: la chispa se estira en una línea de puntos menta y la entrada se abre hacia arriba y abajo desde ella, con el borde en trama.
  - Investigación y fuentes en `INVESTIGACION-ronda19.md`. Copia de la ronda 18: commit `f3ed038`.

- **Ronda 20** (le gustó la web; pidió el equipo como nk.studio, a color con un destello verde, con más protagonismo en el home y en Nosotros, y que la entrada salga con un destello, como un flash):
  - **Fotos del equipo:** a color con un tono leve y una luz menta que se enciende con un destello y sigue al cursor (`luz.js`).
  - **Home, «el elenco»:** cuatro retratos altos; el que miras se abre. Cargo, nombre con el punto y una frase. En el teléfono, una cinta.
  - **Nosotros:** retratos grandes en dos columnas desfasadas, con «A cargo de».
  - **Entrada, «el destello»:** los puntos vuelan hacia la cámara, la luz de la chispa crece hasta el blanco (halo menta) y se deshace en la trama mientras aparece la portada. Reemplaza «la chispa se vuelve línea» de la ronda 19.
  - Investigación y fuentes en `INVESTIGACION-ronda20.md`. Copia de la ronda 19: commit `079f45e`.

- **Ronda 21** (pedido: investigar cómo se hace un buen responsive y cómo lo hacen otras agencias, corregir espaciado, tipografía, color y lo técnico en escritorio y teléfono, y publicar en amurek.com):
  - Revisión automática en nueve anchos (320 a 1920) y en horizontal, como pantalla táctil. No había desbordes; se corrigieron detalles.
  - **Zonas táctiles de 44 px** en pantallas táctiles (en escritorio no cambia lo que se ve).
  - **Ninguna letra bajo 12 px.**
  - **Tableta:** proyectos del home en dos columnas, filtro de Proyectos en una fila y pie en dos por dos.
  - **Teléfono:** la frase de Nosotros fuera de las líneas, Preguntas sin margen derecho y los títulos de las páginas dentro del margen a 320 px.
  - **Teléfono en horizontal:** el título del video, el Proceso en dos columnas y el equipo que cabe en la pantalla.
  - Visor y reproductor con `dvh`.
  - Todo está en el bloque «RONDA 21» al final de `mezcla.css` y `paginas.css`.
  - **Publicada en amurek.com.**
  - Investigación, agencias (nk.studio, locomotive.ca, koto.studio) y fuentes en `INVESTIGACION-ronda21.md`. Copia de la ronda 20: commit `9aaf150`.

## Archivos clave

- `index.html`: el home. El filtro de imágenes es `#ad-duo`, dentro del SVG del principio. Los scripts llevan `?v=` para forzar la recarga; **súbelo en cada cambio**.
- `assets/mezcla/` (el código de la línea):
  - `base.js`: utilidades.
  - `gl.js`: capa WebGL común, ruido y `ISO_SDF` (distancia exacta al isotipo, la usa el relieve). Desde la ronda 15, la textura común: `TRAMA` y `paso()` (la rejilla de puntos), `TERRENO`, `PULSO` y `firma()` (nacimiento y pulso), `programa()`, `textura()` y `VS_PLANO` (para las dos pasadas: campo en una textura pequeña → trama).
  - `neurona.js`: la neurona WebGL (sin uso desde la ronda 11).
  - `inmersion.js`: la entrada (el saludo, la pregunta y sus respuestas, «Saltar intro») y, desde la ronda 20, su salida «el destello» (`destello()` y `salir()`). Guarda la respuesta en `sessionStorage` (`amurek-idea`).
  - `luz.js` (ronda 20): la luz menta de los retratos del equipo (home y Nosotros).
  - `constelacion.js`: «la constelación» de la entrada (ronda 14, WebGL; en trama desde la ronda 15; desde la ronda 16 forma la chispa, el isotipo y palabras).
  - `humo.js`: «humo de puntos» de la portada (ronda 15, WebGL). Reemplaza el lienzo `.hero4__cv` de `main.js` (en el index es `.mz-humo`).
  - `visor.js`: el visor de proyectos (con el filtro y el revelado dentro de su shader).
  - `revelado.js` (ronda 19): el revelado en trama de todas las fotos con filtro, del home y de las páginas. Un solo lienzo que se muda a la foto que miras.
  - `relieve.js`: «el relieve» del Proceso (ronda 14, WebGL).
  - `trazo.js`: «el trazo» de la ronda 13 (sin uso desde la ronda 14).
  - `fondos.js`: el mapa de actividad (video y servicios) y «la trama» del cierre (`cierreTrama`).
  - `mezcla.js`: la lógica de cada sección.
  - `mezcla.css`: los estilos.
  - `haz.js` y `hebras.js` quedaron sin uso.
- `servicios.html`, `proyectos.html`, `nosotros.html`, `contacto.html` (ronda 18): **se generan** con `herramientas/paginas.py`, que toma del `index.html` la cabecera, el menú, el pie y el visor. Si cambias el home (o una versión `?v=`), vuelve a correr `python3 -I herramientas/paginas.py .` desde esta carpeta; el contenido de cada página está en ese script.
- `assets/paginas/` (ronda 18): `paginas.js` (lo común y la lógica de cada página), `paginas.css`, `glifos.js` (Servicios), `corriente.js` (Nosotros) y `voz.js` (Contacto). El revelado de Proyectos pasó a `assets/mezcla/revelado.js` en la ronda 19. Desde la ronda 19, `paginas.js` también arma el cierre de cada página (`cierreTrama`), el manifiesto que se enciende (`leer()`), el camino de Nosotros (`camino()`) y la cuadrícula o lista de Proyectos; con `?still` pone `pg-quieto` en el `html`.
- `assets/ad/ad.js` y `ad.css`: la base original. `ad.css` usa selectores `html.ad #id`, así que para sobrescribir hay que igualar esa especificidad.
- `assets/ref/`: imágenes y videos de referencia de terceros. **No usarlos en la web publicada sin licencia.**

## Publicación (solo si el usuario lo pide)

- amurek.com es un Cloudflare Worker llamado «amurek», con assets: `html_handling` `auto-trailing-slash`, `not_found_handling` `404-page`, `compatibility_date` `2026-11-01`, sin bindings.
- **Desde la ronda 21 se publica desde esta carpeta.**
  - Se arma una carpeta limpia (en el scratchpad) con solo los archivos del sitio: las nueve páginas `.html` (con `404.html`), `main.js`, `styles.css`, `assets/`, `_headers`, `robots.txt` y `sitemap.xml`.
  - Quedan fuera los `.md`, `herramientas/`, `serve.mjs` y `.claude/`.
  - Desde una computadora: un `wrangler.jsonc` con esas opciones en la carpeta limpia, y `npx wrangler@4 deploy`.
  - **Desde la sesión en la nube, `wrangler deploy` no sirve:** la conexión con Cloudflare reemplaza el permiso de subida de archivos y falla con «401 Unauthorized».
    - En su lugar, `herramientas/publicar_cloudflare.py` y `herramientas/manifiesto_cloudflare.mjs`: lo que Cloudflare ya tiene queda como archivos; lo que cambió va en un Worker pequeño. Pasos en `README.md`, «Publicación».
    - Probar siempre en local con el navegador antes de desplegar.
    - `not_found_handling` va en «none»: con «404-page», Cloudflare responde la 404 a las visitas directas sin pasar por el Worker.
    - `keep_assets` no sirve: conserva la configuración anterior.
  - Publicado en la ronda 21: versión `d7752ace-7632-4338-9554-07607b43bb94`.
- Antes se publicaba desde `amurek-v3-publicar` en la máquina del usuario, con `npx wrangler@4 deploy` (en PowerShell: `npx.cmd`).
- **Volver a la versión anterior a la ronda 21:** `npx wrangler rollback 7a1c8e2b-5bb8-4f43-a7ab-f709f45d0142`, o en Cloudflare: Workers → amurek → Deployments. Desde la nube: `POST /accounts/{cuenta}/workers/scripts/amurek/deployments` con esa versión al 100 %.
- En la web publicada siguen las imágenes de `assets/ref/` (de terceros, sin licencia) y las opiniones y nombres de referencia. Recordárselo al usuario.
