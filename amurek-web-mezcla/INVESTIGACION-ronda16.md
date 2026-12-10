# Ronda 16: la entrada con otra historia, puntos limpios y la ola del cierre (10 dic 2026)

## Lo que pidió el usuario

- La entrada le gusta, pero **los puntos muy pequeños sobre el negro se ven como suciedad** o hacen ver la imagen
  difuminada.
- **La historia de la entrada ya está en otra sección.** Investigar qué conviene poner en una entrada inmersiva para la
  experiencia del visitante, cuál es la mejor estrategia y qué mostrar, y rediseñarla con esa investigación,
  **manteniendo la textura WebGL aprobada**.
- En el paso del cierre al footer, que **el borde tenga un movimiento pequeño y suave, como una ola**.

## Diagnóstico

- **La suciedad.** En el primer paso, casi ocho de cada diez puntos eran «polvo» repartido en una caja grande detrás de
  la chispa. En la trama, ese polvo se veía como miles de motas de tamaños distintos sobre todo el fondo (se nota en la
  captura que mandó el usuario: un rectángulo gris de puntitos). Además, la trama dibujaba puntos de menos de un
  píxel, que se leen como grano, y los puntos sueltos eran manchas suaves que daban sensación de desenfoque.
- **La historia repetida.** «Todo empieza con una chispa → una idea se conecta con otra → encuentra a las personas
  correctas → así nace una marca» es la misma historia de **«Cómo trabajamos»**: pensamos tu idea, la conectamos con tu
  público, le damos forma y la lanzamos. El visitante la veía dos veces.

## Qué dice la investigación

- **Una entrada cuesta.** Retrasa lo que el visitante vino a ver. Jakob Nielsen las llamaba «skip intros» porque la
  gente las quiere saltar cuanto antes. Las guías coinciden: muy corta, con una salida visible, una sola vez y
  respetando a quien pide menos movimiento (Wildcore, UXPin, The Orange Byte, Originux, InVision).
- **La primera impresión es instantánea.** El estudio de Lindgaard (2006) mostró que el atractivo visual de una página se
  juzga en unos 50 milisegundos, y que ese juicio coincide con el que se hace mirando más tiempo. Lo primero que se ve
  tiene que ser limpio.
- **Mover la página con la rueda desorienta.** Nielsen Norman Group encontró que se tolera solo cuando va revelando
  información relevante paso a paso, y que quien llega con una tarea tiene menos paciencia. Entonces: pocos pasos, cada
  uno útil, y siempre una forma de salir.
- **Se recuerda el pico y el final.** Según la regla del pico y el final (Kahneman; NN/g), la gente juzga una experiencia
  por su momento más intenso y por cómo termina, no por cuánto dura. Conviene un solo pico y un final que entregue a la
  portada.
- **Lo que busca quien contrata.** Ver rápido si la agencia hace lo que necesita y que le hablen de su caso: la
  relevancia y la prueba pesan más que la decoración (Clutch, Orbit Media, Low Code Agency).
- **Preguntar qué busca** (que el visitante elija su camino) ayuda cuando las necesidades son de verdad distintas, como
  los cinco servicios, pero más opciones no siempre es mejor: tiene que ser opcional y tener una salida por defecto
  (FunnelEnvy, Atticus Li, la definición de «conversion path»).

## La estrategia

Que la entrada haga lo que **ninguna sección hace**: hablar con el visitante. Dos pasos, se puede saltar y sale una vez
por sesión.

- **El saludo, con la marca** (la primera impresión, limpia): «Hola, somos AMUREK.» Los puntos llegan, se juntan en la
  chispa y la chispa se vuelve el isotipo exacto. Debajo: «Antes de entrar, cuéntanos qué tienes en mente.»
- **La pregunta:** «¿Qué quieres crear?» Cinco respuestas, una por servicio: una marca, un video, redes y contenido, una
  campaña, una web. Los puntos **escriben la palabra en grande** («marca.», «video.», «redes.», «campaña.», «web.») y el
  punto final es la chispa en menta, como en todos los títulos de la web. Las palabras pasan solas, una tras otra, para
  mostrar que se puede elegir; al apuntar a una respuesta se queda en ella.
- **El final** (el pico): al elegir, los puntos terminan la palabra y vuelan hacia la cámara; el humo de la portada
  nace desde su punto menta y la portada ya viene con la respuesta: **«Donde tu idea encuentra movimiento.»** (forma,
  movimiento, comunidad, clientes o pantalla). Además, Servicios se abre en ese servicio y los botones «Cotiza tu
  proyecto» llevan el servicio al formulario de contacto.
- **Quien no quiere elegir** entra igual: «Prefiero ver todo», bajar, Esc o «Saltar intro».
- No repite nada: ni el proceso, ni las fotos de Servicios, ni el video. Las palabras son la respuesta del visitante,
  y la frase de la portada se completa con ella.

## Puntos limpios (sin cambiar la textura)

- **Sin polvo de fondo:** todos los puntos pertenecen a la forma (la chispa, el isotipo o la palabra). Alrededor, negro
  limpio.
- **Sin motas:** en la trama, un punto existe con un tamaño mínimo claro o no existe; ya no hay puntos de menos de un
  píxel.
- **Tamaños parejos:** cada punto de la rejilla lee la luz con un leve promedio con sus vecinos, para que los tamaños
  no tiemblen y las letras y el isotipo se vean como una imagen impresa.
- **Puntos sueltos nítidos:** mientras viajan, los puntos son redondos y de borde firme, nunca manchas suaves.
- Sigue siendo la misma textura aprobada: la constelación que se ordena en la trama común al quedarse quieta y se
  suelta como polvo de luz al moverse.

## El borde del cierre, como ola

El borde donde la trama menta se vuelve la tinta del footer ahora ondula como una ola lenta: una onda larga que avanza
despacio y otra más corta a otro paso, para que no se vea mecánica. Unos ±25 px, una vuelta cada ~12 s. Con
`prefers-reduced-motion` o `?still` queda quieta.

## Fuentes

Nuevas en esta ronda:

- Nielsen Norman Group, «Scrolljacking 101»: <https://www.nngroup.com/articles/scrolljacking-101/>
- Nielsen Norman Group, «The Peak–End Rule»: <https://www.nngroup.com/articles/peak-end-rule/>
- Laws of UX, regla del pico y el final: <https://lawsofux.com/peak-end-rule/>
- Lindgaard y otros (2006), «Attention web designers: You have 50 milliseconds to make a good first impression!»: <https://www.tandfonline.com/doi/abs/10.1080/01449290500330448> y la nota de Nature: <https://www.nature.com/news/2006/060109/full/news060109-13.html>
- Jakob Nielsen sobre las páginas de entrada («skip intro»), citado en NZ Herald: <https://nzherald.co.nz/technology/glamour-obscures-basics-of-net-use/N73AJEXABBB23I4EM7CJU5AJ3A>
- Wildcore, animaciones que ayudan y las que frenan: <https://www.wildcore.studio/blog/website-animations-guide>
- UXPin, pantallas de entrada (2026): <https://www.uxpin.com/studio/blog/splash-screen/>
- The Orange Byte, entradas sin molestar: <https://theorangebyte.com/splash-screen-design-guidelines-ux/>
- Originux, errores comunes en pantallas de entrada: <https://www.originux.com/resources/blog/splash-screen-and-app-launch-design-best-practices-and-common-mistakes/>
- Clutch, qué valoran los compradores en una web: <https://clutch.co/resources/top-6-website-features-people-value>
- Orbit Media, qué quieren los visitantes: <https://www.orbitmedia.com/blog/website-features-content/>
- Low Code Agency, qué revisan los compradores: <https://www.lowcode.agency/blog/what-b2b-buyers-check-on-your-website-before-replying-to-outreach>
- FunnelEnvy, autosegmentación sin perder conversiones: <https://www.funnelenvy.com/blog/how-to-use-self-segmentation-to-qualify-leads-without-killing-conversions>
- Atticus Li, más caminos no siempre es mejor: <https://atticusli.com/blog/posts/what-a-heatmap-revealed-about-a-homepage-built-for-the-wrong-visitor/>
- «Conversion path» (definición): <https://en.wikipedia.org/wiki/Conversion_path>
- Copula Agency en Awwwards (entrada corta y manifiesto, junio de 2026): <https://www.awwwards.com/sites/copula-agency>
- emapop, «The halftone shader» (marzo de 2026): <https://www.emapop.com/writing/2026/03/25/the-halftone-shader>
- Animata, Halftone Image: <https://animata.design/docs/image/halftone-image>
- Memorables, inspiración de trama: <https://memorabl.es/inspiration/halftone-design>

Siguen valiendo las de la ronda 15 (`INVESTIGACION-ronda15.md`), sobre todo Framer «Halftone Image Hover» (puntos que
se sueltan y se rehacen) y Maxime Heckel «Shades of Halftone».
