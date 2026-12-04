# amurek.com — copia de revisión: carga y entrada «las piezas» (3 dic 2026)

Copia de la web publicada. **Cambian la pantalla de carga, la entrada inmersiva y los colores.**
El resto de las páginas conserva su diseño. **No está publicada.**

## Cómo abrirla

```powershell
node serve.mjs 5230
```

- http://localhost:5230/ — la carga y la entrada se ven una vez por sesión
- http://localhost:5230/index.html?intro — repetir la entrada
- En el panel de Claude está configurada como `amurek-conexion`.

## Concepto

Ideas que conectan, sin dibujar el logo: piezas distintas, cada una a su ritmo, que encajan
desde dos puntos de partida (menta y papel) hasta cerrar un solo recorrido alrededor de un vacío.
Por ese vacío se entra a la web.

| Momento | Texto | Qué pasa |
|---|---|---|
| Carga | ideas que conectan | Once piezas se giran y encajan; el punto recorre el camino y cierra el nombre |
| 1 | Toda marca empieza como una idea. | Piezas sueltas |
| 2 | Ninguna mente la ve igual. | Empiezan a encajar |
| 3 | Tu punto de partida y el nuestro. | Dos luces avanzan |
| 4 | Cuando todo encaja, la idea circula. | Se cierra el recorrido |
| 5 | Tu idea puede ser la siguiente. | Vista de frente, botón «Entrar a amurek» y paso por el centro |

## Archivos editables

| Archivo | Qué hace |
|---|---|
| `assets/intro/carga.js` | Pantalla de carga |
| `assets/intro/entrada.js` | Escena 3D (Three.js), recorrido, cámara y salida |
| `assets/intro/intro.css` | Estilos de ambas |
| `index.html` (`#portal`) | Textos de la entrada |
| `assets/ad/ad.js` | Solo cambia la función `portal()` |

## Colores

Menta `#74EDC0` en lugar de `#00FF8B` y menta profunda `#0B5C45` en lugar de `#007A46`, en toda la copia.

## Pendiente antes de publicar

- Aprobación de la dirección y de los textos.
- Probar en teléfonos reales, Safari y Firefox, y la fluidez a velocidad normal.
- Fotos y videos de `assets/ref/`: la web los rotula como referencia.
