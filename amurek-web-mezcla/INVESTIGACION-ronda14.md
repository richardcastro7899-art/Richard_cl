# Ronda 14 · La constelación, el relieve y la trama

Diciembre de 2026. Las observaciones del usuario sobre la ronda 13:

- **Entrada inmersiva:** no le gusta; pidió otra propuesta más atractiva.
- **Cierre:** el fondo se siente muy simple. Le gusta el de la página original de amurek.com, adaptado a este
  concepto de marca.
- **Cómo trabajamos:** tampoco le gustó la animación; pidió cambiarla por otra en WebGL que luzca más atractiva.
- **Toda la web:** más atractiva, muy premium y moderna, y lo moderno viene del WebGL y la animación 2D. Buscar
  referencias visuales antes, sumar la investigación previa e investigar lo nuevo de 2026.

## La idea que une todo: punto y línea

La marca de AMUREK es un punto (la chispa) y una línea (la conexión). En vez de inventar un estilo nuevo por sección
(el «Frankenstein» que el usuario rechazó en la ronda 10), todo lo vivo sale de esas dos piezas, y cada sección las
usa a su manera para que no se repita nada:

- **Puntos:** la entrada (miles de puntos de luz que forman la historia) y el cierre (una trama de puntos de imprenta).
- **Líneas:** el mapa de actividad del video y de servicios (curvas vistas desde arriba), el proceso (líneas vistas
  de lado, con altura) y la marca de agua (tres arcos).

Las tendencias de 2026 van en la misma dirección: menos efectos sueltos y más sistemas de marca con movimiento,
donde la animación cuenta algo de la marca (Webflow, Figma, Bubble). Los estudios que más destacan en Awwwards y
Codrops usan un solo lenguaje técnico (WebGL con GSAP y Lenis) para toda la web, como Trionn.

## Entrada: «la constelación»

- **Qué es.** Miles de puntos de luz (papel y menta) en un espacio con profundidad (26 000 en escritorio, 12 000 en
  el teléfono). Cada paso de la frase cambia su forma:
  - **la chispa:** los puntos llegan desde lejos y se juntan en un núcleo menta;
  - **una idea se conecta con otra:** dos núcleos y un río de puntos entre ellos; un pulso de luz lo recorre;
  - **las personas correctas:** seis grupos alrededor de la idea, cada uno con su río;
  - **la marca:** los puntos forman el isotipo exacto (relleno y contorno, tomados del trazado del logo); la chispa es
    su punto, en menta;
  - **la siguiente:** la marca se suelta en un anillo inclinado que gira despacio alrededor de la chispa.
- **Al entrar**, los puntos vuelan hacia la cámara y se abre la portada.
- **Cómo cambia de forma.** Cada punto tiene un lugar en cada paso y viaja de uno a otro con un pequeño remolino, uno
  detrás de otro. Es la técnica de las partículas que forman un logo (Blit Studio en Awwwards) y del componente
  MorphField de Framer: la forma cambia con movimiento, nunca con un fundido, como pidió el usuario en la ronda 13.
- **Por qué es más atractiva.** Tiene profundidad real (la cámara se mueve apenas con el mouse y los puntos de atrás
  son más pequeños), luz (la chispa y los pulsos en menta) y un final con un gesto claro (el vuelo hacia la cámara),
  como los cargadores de manifiesto que se destacan en Awwwards (OFF+BRAND).
- **Lectura.** Detrás del texto los puntos casi desaparecen. El isotipo queda recto y quieto (sin el movimiento de
  cámara).
- **Saltar intro.** Las guías de experiencias inmersivas de 2026 (Metabole y las tendencias de Figma) insisten en no
  atrapar a la visita: siempre una salida visible. Se añadió «Saltar intro» arriba a la derecha (y Esc).

## Cómo trabajamos: «el relieve»

- **Qué es.** Un paisaje de 72 líneas finas en perspectiva. Cada línea tapa a las de atrás, como un grabado en
  relieve o la portada de Unknown Pleasures (las «ridgelines» que se volvieron un clásico del diseño de datos). En
  cada etapa el paisaje se levanta en otra forma:
  - **Pensamos tu idea:** el paisaje en calma y la idea se levanta al centro, con su cima en menta;
  - **La conectamos con tu público:** de la idea salen ondas que recorren el paisaje y llegan a seis personas;
  - **Le damos forma:** el paisaje se levanta en el isotipo exacto, en relieve; su punto es una cúpula menta;
  - **Y la lanzamos:** una cresta sube de izquierda a derecha como una curva de crecimiento y un brillo menta la
    recorre.
- **Por qué es distinto.** La entrada son puntos; el mapa de servicios son curvas vistas desde arriba. Aquí las líneas
  se ven de lado y tienen altura: es de la misma familia, pero no se repite.
- **Cómo cambia de forma.** El cambio barre el paisaje de izquierda a derecha: cada punto de cada línea sube o baja a
  su nueva altura. Sin fundidos. Los ejemplos de procesos con scroll de Awwwards (Digidop y otros) usan la misma idea:
  una sola escena que se transforma por etapas, en vez de cuatro dibujos.
- **El isotipo** se mide en el plano de la pantalla, así queda recto y exacto aunque el paisaje esté en perspectiva.

## Cierre: «la trama»

- **Qué es.** El cierre de amurek.com (`ctaFlow`) tiene una trama de puntos que ondula hacia el footer. Se adaptó a
  la marca: panel menta con el texto en tinta y, bajo el texto, una trama de puntos de imprenta (rejilla hexagonal)
  que crece hasta volverse la tinta del footer.
- **Por qué se ve premium y no simple.** Cada punto tiene un solo tamaño, medido en su centro: se lee como una trama
  impresa de verdad y no como un degradado. Es la técnica que explican Maxime Heckel («Shades of Halftone»), los
  sombreadores de trama de Paper y el artículo de Codrops sobre sombreadores de tramado en tiempo real. La colección
  Mineral de Codrops (noviembre de 2026) muestra lo mismo: texturas de imprenta vivas como sello de marcas premium.
- **Movimiento muy lento y leve** (lo que pidió en la ronda 13): una ola lenta mueve el borde de la trama; cada
  ~19 segundos un pulso la recorre de izquierda a derecha; bajo el cursor los puntos crecen como bajo una lupa.
- **Lectura.** Detrás del texto solo hay puntos finísimos.
- **Por qué vuelve la trama.** En la ronda 8 se quitó la ola de halftone del cierre. Ahora el usuario la pide de
  vuelta, adaptada: en menta y tinta, y con el punto de la marca como pieza.

## Lo que se revisó en toda la web y no cambia

- **Portada:** el humo gris queda; es la primera impresión y ya fue aprobado.
- **Ideas en movimiento y Servicios:** el mapa de actividad queda (al usuario le gusta el de Servicios).
- **Proyectos:** la cortina de luz del visor queda.
- **Planes:** sin fondo, como en la ronda 13 (es donde se decide).
- **Filtro de imágenes:** el de la ronda 13 queda.
- Escritorio, teléfono y `?still` revisados de arriba abajo: sin desborde y sin errores.

## Antes de publicar

- Las opiniones y los nombres del equipo siguen siendo de ejemplo.
- `assets/ref/` tiene imágenes y videos de terceros: no usarlos en la web publicada sin licencia.

## Fuentes

- amurek.com, el cierre original (`ctaFlow`): https://amurek.com/
- Maxime Heckel, «Shades of Halftone»: https://blog.maximeheckel.com/posts/shades-of-halftone/
- Codrops, «Mineral Collection» (noviembre de 2026): https://tympanus.net/codrops/2026/11/03/mineral-collection/
- Paper Shaders, Halftone Dots: https://shaders.paper.design/halftone-dots
- Codrops, sombreador de tramado en tiempo real: https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/
- Codrops, la arquitectura de Trionn (GSAP, Three.js, Lenis y audio): https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/
- Awwwards, partículas que forman un logo (Blit Studio): https://www.awwwards.com/inspiration/logo-particles-animation-blit-studio
- Awwwards, cargador de manifiesto (OFF+BRAND): https://www.awwwards.com/inspiration/intro-loader-off-brand-manifesto
- Awwwards, proceso con scroll (Digidop): https://www.awwwards.com/inspiration/process-how-it-works-digidop-com
- Framer, MorphField Particle: https://www.framer.com/marketplace/components/morphfield-particle/
- Metabole, ejemplos de webs inmersivas: https://metabole.studio/en/blog/immersive-website-examples
- Webflow, tendencias de diseño web 2026: https://webflow.com/blog/web-design-trends-2026
- Figma, tendencias de diseño web: https://www.figma.com/resource-library/web-design-trends/
- Bubble, tendencias de diseño web: https://bubble.io/blog/web-design-trends/
