# amurek.com — copia de revisión «sinapsis de cristal» (4 dic 2026)

Copia de la web publicada con una línea gráfica nueva en la carga, la entrada y el inicio.
**No está publicada.**

## Cómo abrirla

```powershell
node serve.mjs 5250
```

- http://localhost:5250/ — la carga y la entrada se ven una vez por sesión
- http://localhost:5250/index.html?intro — repetir la entrada
- En el panel de Claude está configurada como `amurek-cristal`.

## La línea

| Elemento | Qué representa |
|---|---|
| Curva del logotipo en vidrio acanalado | El camino de una idea (rectas y arcos de radio constante) |
| Esferas de cristal | Sinapsis; en la entrada, cada una es un servicio |
| Filamentos de luz | Lo que brota cuando dos ideas se conectan |
| Cristal facetado | La idea de la persona |
| Seda de la portada | El fondo que el cristal refracta |

Color: menta `#74EDC0`, profunda `#0B5C45`, tinta `#0A0A0A`, papel `#F5F5F3`.
El violeta, el agua y el cálido solo aparecen como reflejo dentro del cristal. El logo no cambia.

## Dónde está cada cosa

| Archivo (`assets/cristal/`) | Qué hace |
|---|---|
| `cristal.js` | Material de vidrio, seda, cintas, filamentos, esferas y cristal facetado |
| `carga.js`, `carga3d.js` | Pantalla de carga |
| `entrada.js` | Entrada inmersiva |
| `escenas.js` | Portada y «Cómo trabajamos» |
| `home.js` | Riel lateral, subrayado, showreel, servicios, cifras, cierre y pie |
| `cristal.css` | Estilos y superficies de cristal |

En `assets/ad/ad.js` solo cambian la función `portal()` y que, en el inicio, las cifras y el cierre
los dibuja `home.js`. Los textos de la entrada están en `index.html` (`#portal`).

Se conservan sin cambios: la seda y el campo de la portada, la ola de servicios, el campo de planes,
proyectos, reels y equipo.

## Pendiente antes de publicar

- Aprobación de la dirección y de los textos.
- Probar en teléfonos reales, Safari y Firefox, y la fluidez a velocidad normal.
- Fotos y videos de `assets/ref/`: la web los rotula como referencia.

## Copias anteriores

`amurek-web-conexion-2026-12-03` (piezas) y `amurek-web-sinapsis-2026-12-03` (hilo opaco).
