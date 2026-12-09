# Ronda 12 · Mejoras con investigación previa

Diciembre de 2026. El usuario pidió revisar el home y proponer mejoras, con investigación antes de tocar nada. Aprobó todas
las recomendaciones y añadió una: que el filtro de las imágenes también baje la saturación, como en una captura de nk.studio.

## Lo que se aplicó y por qué

### Entrada: el mapa forma el isotipo

- **Qué cambió.** Las curvas se ven más y se encienden en menta cerca de cada idea. Cuando dos ideas se unen, un pulso menta
  recorre la unión. En «Así nace una marca» el mapa toma la forma exacta del isotipo. Al entrar hay un destello menta. Con el
  mouse, las curvas se acercan apenas al cursor.
- **Por qué.** Las intros premium cuentan una historia corta que termina en la marca, no en un efecto suelto (The Spark,
  Cappen, el manifiesto de OFF+BRAND). Las identidades de línea fina de Linea, Common Ground, Laand y Gummerleathes llevan
  la misma línea desde el patrón hasta el logo.
- **Cómo.** El isotipo se dibuja con su distancia exacta: cada pixel sabe a qué distancia está del trazado oficial. Así las
  curvas lo rodean sin deformarlo y su contorno queda recto y limpio. Es la técnica de los «campos de distancia» que explican
  Red Blob Games, GameDev ShaderLab y thi.ng. Dentro del isotipo, en su hueco y pegado a su borde no hay curvas: el
  contorno queda solo.

### Ideas en movimiento: el video al centro

- **Qué cambió.** «Ideas en» arriba, el video exactamente al centro y «movimiento.» abajo. Al bajar, las dos líneas se abren
  desde el centro.
- **Por qué.** Los componentes «Parting Text» y «Scroll Cinematic» de Framer resuelven así la frase que se abre para dejar
  pasar un video: el centro queda para la imagen y el texto la enmarca.

### Marca de agua: tres arcos

- **Qué cambió.** Pasó de siete curvas alrededor del punto a tres arcos finos en la esquina, cortados por el borde.
- **Por qué.** En las identidades editoriales que revisamos, la marca de agua es un fragmento mínimo del sistema, no un dibujo
  completo. Menos líneas se leen como detalle de imprenta y no compiten con el texto.

### Proceso: el mismo mapa en cuatro etapas

- **Qué cambió.** Los puntos se reemplazaron por el mapa: la chispa → cuatro ideas que se unen → el isotipo exacto → una
  cresta que sube (Lanzamiento / Crecimiento). En el teléfono, el dibujo y su texto van juntos.
- **Por qué.** Las secciones de «cómo trabajamos» mejor resueltas transforman una sola forma de etapa en etapa en lugar de
  cambiar de dibujo (Spartanbits; el artículo de Codrops sobre transformar formas con el scroll; MorphField). La
  coordinación con GSAP y Lenis sigue lo que cuenta Trionn.

### Planes: un foco por plan

- **Qué cambió.** Un fondo tenue del mapa cuyas curvas se juntan en menta junto al botón del plan que miras. Detrás de cada
  texto hay un claro sin curvas.
- **Por qué.** Mantiene el único fondo de la web y guía la vista hacia la decisión sin competir con lo que se lee.

### Cierre: la menta se deshace en el footer

- **Qué cambió.** Un panel menta con el texto en tinta. Debajo, la menta se deshace en líneas de grabado que adelgazan hasta
  perderse en la tinta del footer.
- **Por qué.** Los footers con degradado o trama (Gradient Footer, Halftone Footer) y las guías de degradados en modo oscuro
  muestran que el paso al footer funciona mejor con una textura que con un corte. El grabado de líneas da ese paso sin
  manchas ni difuminados: cada línea es nítida y su grosor marca el tono, como en la patente de grabado y en la explicación
  de Britannica sobre el fotograbado.

### Filtro de imágenes, tipo nk.studio

- **Qué cambió.** Duotono de tinta a menta al 62 % sobre la foto casi sin color (saturación al 15 %), con más menta en los
  tonos medios. El visor de proyectos usa la misma fórmula. El color real aparece al pasar el mouse.
- **Por qué.** Lo pidió el usuario con la captura de nk.studio: imágenes muy verdes y apagadas. Las guías de duotono (G2,
  FIU, Alamy) coinciden en que el efecto se lee mejor cuando la foto pierde casi todo su color propio y el tono de la marca
  domina.

## Fuentes

- Linea Scenic Rail, sistema de identidad: <https://contra.com/p/PXm7ZqYc-brand-identity-system-for-linea-scenic-rail>
- Common Ground: <https://jeremy-snowsill-ytbd.squarespace.com/common-ground>
- Laand: <https://www.behance.net/gallery/Laand/10680713>
- Gummerleathes: <https://creativepool.com/ohyeah/projects/gummerleathes-rebrand-for-gummerleathes/who-liked>
- Creative Bloq, identidades de línea: <https://www.creativebloq.com/branding/bold-identity-work-takes-line-art-approach-10134966>
- The Spark (Awwwards): <https://www.awwwards.com/sites/the-spark>
- The Spark en Codrops: <https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/>
- Cappen: <https://www.awwwards.com/sites/cappen-4>
- OFF+BRAND, intro: <https://www.awwwards.com/inspiration/intro-loader-off-brand-manifesto>
- Parting Text (Framer): <https://www.framer.com/marketplace/components/parting-text/>
- Scroll Cinematic (Framer): <https://www.framer.com/marketplace/components/scroll-cinematic/>
- Codrops, formas que cambian con el scroll: <https://tympanus.net/codrops/2023/11/16/on-scroll-shape-morph-animations>
- MorphField (Framer): <https://www.framer.com/community/marketplace/components/morphfield/>
- Spartanbits, «How we work»: <https://www.awwwards.com/inspiration/how-we-work-spartanbits>
- Trionn en Codrops: <https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/>
- Red Blob Games, efectos con campos de distancia: <https://www.redblobgames.com/x/2404-distance-field-effects/>
- GameDev ShaderLab, combinar campos de distancia: <https://gamedev.net/shaderlab/27-combining-distance-fields/>
- thi.ng geom-sdf: <https://www.npmjs.com/package/@thi.ng/geom-sdf>
- Gradient Footer (Framer): <https://www.framer.com/marketplace/components/gradient-footer/>
- Halftone Footer (Framer): <https://www.framer.com/marketplace/components/halftone-footer/>
- Degradados en portadas oscuras: <https://www.shbuk.dedyn.io/en/blog/dark-mode-hero-gradient/>
- Frontend Masters: <https://frontendmasters.com/blog/?p=4594>
- Patente de grabado de líneas: <https://patents.google.com/patent/US6928925B1/en>
- Britannica, fotograbado: <https://www.britannica.com/technology/photoengraving/Production-specifications>
- G2, efecto duotono: <https://learn.g2.com/duotone-effect>
- FIU, cómo hacer duotonos: <https://core.fiu.edu/blog/2026/how-to-create-duotone-images.html>
- Alamy, duotono: <https://www.alamy.com/blog/how-to-make-a-duotone-image>
- nk.studio: la captura que mandó el usuario como referencia del filtro.

## Pendiente antes de publicar

- Las opiniones y los nombres del equipo son de referencia (salvo Richard Castro).
- `assets/ref/` tiene imágenes y videos de terceros: no usarlos en la web publicada sin licencia.
