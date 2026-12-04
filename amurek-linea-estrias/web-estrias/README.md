# AMUREK · inicio «el punto y el cristal» (4 dic 2026, línea Estrías)

> **Línea descartada.** La cuarta ronda, que es la que está en esta carpeta, se rechazó: «luce muy
> rara, sobrecargada y sin coherencia visual». La propuesta nueva está en [`../web-claro/`](../web-claro/).
>
> La tercera ronda quedó en `_version-3/`. En `assets/est/`, los archivos `carga.js`, `intro.js`,
> `laminas.js`, `lineas.js`, `ola.js` y `lente.js` son restos de rondas anteriores que ya no se usan.
> El texto de abajo describe la tercera ronda.

Copia de la web publicada con **pantalla de carga, parte inmersiva e inicio nuevos**.
No está publicada. La carpeta publicada (`amurek-v3-publicar`) no se tocó.

Ver: servidor `amurek-estrias` → http://localhost:5270

- `?intro` repite la carga y la parte inmersiva
- `?sin` entra directo a la portada

Rondas anteriores: `_version-1/` (primera) y `_version-2/` (`index.html` + `assets/est` tal como se
revisaron en la segunda). `inicio-publicado.html` es el inicio publicado, para comparar.

## La línea

- **El punto menta** cierra cada titular (redondo, como el del logo). Siempre es el mismo color de marca.
- **La estría de vidrio** es el material de todo: carga, entrada, portada, líneas detrás de algunos
  titulares claros, paredes detrás de las piezas 3D y ola del cierre.
- **Titulares de un solo color**, que suben palabra por palabra.
- **Filtro de marca tenue** en entrada, tira, reels y proyectos; al pasar el cursor vuelve el color.

## Qué hace cada sección

| sección | comportamiento |
| --- | --- |
| Carga | el punto nace en el centro, viaja a su sitio y el logo se revela por columnas; sale como persiana |
| Entrada | una ventana de láminas que giran y muestran tres miradas; luego se abren y forman la escultura de la portada |
| Portada | la cabecera de la web original (logo grande y «Agencia creativa»), titular con palabra que cambia, escultura de láminas en 3D, tarjeta de asesor y una frase que se enciende al bajar |
| Tira | imágenes del mismo tamaño, líneas de vidrio detrás del titular |
| Showreel | empieza grande y, al hacer scroll, entra en la frase «Ideas en movimiento» |
| Reels | acordeón: uno abierto, los demás en franjas |
| Proyectos | un escenario y cuatro pestañas con miniatura; todo precargado y cambio inmediato |
| Servicios | piezas de cristal acanalado conectadas a «tu idea», sobre pared de estrías |
| Proceso | una pieza que cambia de forma: masa, red, aro y, al lanzar, núcleo con aros que se abren |
| Cierre y pie | como la web original: texto y lista sobre menta, ola de vidrio que baja al pie y logo grande |

## Archivos (`assets/est/`)

| archivo | qué hace |
| --- | --- |
| `laminas.js` | láminas de vidrio en 3D (entrada y portada) |
| `intro.js` | parte inmersiva y portada |
| `cristal.js` | vidrio menta acanalado en 3D (servicios y proceso) |
| `lineas.js` | líneas de vidrio detrás de titulares claros (`data-lineas`) |
| `ola.js` | ola del cierre |
| `escenas.js` | proyectos, servicios y proceso |
| `motor.js` | vidrio acanalado en WebGL2 (carga y planes) |
| `carga.js` | pantalla de carga |
| `marca.js` | logo (trazos sin modificar) |
| `inicio.js` | resto del inicio |
| `estrias.css` | estilos |
| `lente.js` | ya no se usa (era la lente de la portada anterior) |

## Falta antes de publicar

- Las demás páginas siguen con el diseño anterior.
- El inicio nuevo no usa `main.js`: faltan el aviso de cookies, la analítica y «Preferencias de cookies».
- Quitar `noindex` de `index.html`.
- Reemplazar fotos, videos, opiniones, cifras y nombres de referencia (y revisar licencias).
- Probar en teléfonos reales, Safari y Firefox, y medir la fluidez en un equipo sin tarjeta gráfica dedicada.
