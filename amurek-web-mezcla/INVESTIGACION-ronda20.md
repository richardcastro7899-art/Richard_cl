# Ronda 20 · el equipo con luz y protagonismo, y la entrada que sale con un destello (11 dic 2026)

Pedido del usuario, en resumen. Le gusta la web y su estética. Pidió tres cosas:

- Que las fotos del equipo se vean como en nk.studio (mandó una captura): la persona a color, con un destellito verde y un filtro leve para que se sienta parte de la web, pero sin el filtro de las demás fotos.
- Que el equipo tenga más protagonismo en el home y en Nosotros, porque se sentía como una lista.
- Que la entrada, que le gusta porque los puntos vienen hacia él, termine con un destello, como un flash, y que después aparezca la web. El color puede ser el de la marca o blanco.

Copia de la ronda 19: commit `079f45e`.

## Lo que muestra la captura de nk.studio

- Retratos verticales, todos del mismo tamaño, en una cuadrícula.
- **La luz:** las personas se ven con su color de piel. El fondo es verde muy oscuro y una luz verde menta entra desde una esquina o desde atrás. Esa luz es lo que une todas las fotos y las hace parte de la marca.
- **El cargo**, en una etiqueta pequeña sobre la foto.
- **El nombre** con un punto final («Agustin.»).
- **Una frase corta** de cada persona.

**Lo que no se puede copiar tal cual:** en nk.studio la luz es de la sesión de fotos (fondo verde y una luz de color en el estudio). Nuestras fotos tienen fondos claros y distintos entre sí.

**Lo que se hizo:** el efecto se arma encima de la foto.

- **Un tono leve.** La foto conserva su color, con un poco menos de saturación, un velo verde muy suave, y los bordes y el pie hacia el verde casi negro. Ahí va el texto, que se lee bien.
- **Una luz menta en una esquina.** Se enciende con un pequeño destello cuando el retrato aparece en pantalla, sigue al cursor por encima de la foto y vuelve a su esquina.
- **Sin el filtro verde ni el revelado en trama:** el usuario quiere ver a la persona con su color, y el revelado solo va donde hay filtro.
- Del lenguaje de nk.studio y de la web se tomaron el cargo en una etiqueta (en monoespaciada, como las etiquetas de la web), el nombre con el punto de la marca (en menta) y una frase por persona.

**Recomendación para cuando se fotografíe al equipo:** una sesión con fondo verde oscuro y una luz menta detrás daría el efecto de nk.studio de verdad, y el tono de la web lo terminaría de unir.

## Por qué el equipo se sentía como una lista, y qué se cambió

**En el home** eran cuatro fotos iguales con nombre y cargo debajo. Se leían como un directorio: nada invitaba a mirar a una persona en particular.

Ahora es **el elenco**:

- Cuatro retratos altos, uno junto al otro, que ocupan casi toda la pantalla.
- Cada uno con su cargo, su nombre y una frase.
- El retrato que miras, con el mouse o con el teclado, se abre y los demás se recogen. La persona queda al frente sin que haya un mosaico desigual: en reposo, los cuatro son iguales.
- Cada retrato lleva a Nosotros.
- En el teléfono es una cinta que se desliza con el dedo, con un retrato grande tras otro y el siguiente asomando.

**En Nosotros** era una lista de filas con una foto pequeña.

Ahora son retratos grandes en dos columnas, con la segunda columna más abajo (desfasada), todos del mismo tamaño:

- Cada uno con la misma luz, el cargo, el nombre, la frase y «A cargo de»: de qué se encarga en un proyecto.
- Es otra maqueta que la del home, como pide la regla de las páginas internas, y le da al equipo el espacio de la página «Nosotros».

Nielsen Norman Group pide que la página «Nosotros» transmita confianza y pone las fotos reales como una forma de mostrar autenticidad.

**Textos:**

- Las frases y el «A cargo de» describen el trabajo de cada cargo; no son logros ni opiniones inventadas.
- Tres nombres siguen siendo marcadores, igual que sus fotos de referencia.

## El destello de la entrada

**Cómo es:**

- Los puntos siguen viniendo hacia la cámara, cada vez más rápido.
- A la vez, la chispa (el punto menta de la palabra elegida o del isotipo) se enciende y su luz crece hasta cubrir la pantalla: blanca al centro, con un halo menta.
- En el blanco, la entrada se va y el humo de la portada nace desde la chispa.
- La luz se deshace en la trama de puntos de la web: cada punto se achica y se vuelve menta, primero lejos de la chispa y al final cerca de ella. Mientras, la portada aparece con su texto.

**Decisiones:**

- **Blanco con halo menta.** El blanco es el papel de la marca (`#F5F5F3`), no un blanco puro, para que no encandile. El menta aparece mientras la luz crece y mientras se apaga, así el destello es de la marca.
- **Un solo destello.** La regla de accesibilidad pide no pasar de tres destellos por segundo (WCAG 2.3.1). Aquí hay uno solo, que sube en un segundo y se apaga en otro.
- **No se apaga con un fundido.** La luz se deshace en la trama de puntos, la textura de toda la web. Los puntos más pequeños se atenúan antes de irse, para que no quede un borde duro.
- Dura unos dos segundos y medio.
- Con «Saltar intro» y Esc pasa lo mismo.
- Con movimiento reducido no hay entrada.
- Sin WebGL, una capa lisa se enciende y se apaga.

## Fuentes

- nk.studio, página del estudio y su equipo (captura del usuario, 11 dic 2026): <https://www.nk.studio/studio>
- Nielsen Norman Group, «About Us» information on websites: <https://www.nngroup.com/articles/about-us-information-on-websites/>
- W3C, «Understanding Success Criterion 2.3.1: Three Flashes or Below Threshold»: <https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html>
