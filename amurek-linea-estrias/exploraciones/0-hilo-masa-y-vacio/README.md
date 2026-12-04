# amurek.com — copia de revisión con «hilo, masa y vacío» (3 dic 2026)

Copia de la web publicada. **Solo cambian la pantalla de carga, la entrada inmersiva y el inicio.**
Las demás páginas siguen igual que en amurek.com. **No está publicada** y lleva `noindex` en el inicio.

## Cómo abrirla

```powershell
node serve.mjs 5220
```

- http://localhost:5220/ — inicio (la carga y la entrada se ven una vez por sesión)
- http://localhost:5220/index.html?intro — repetir la carga y la entrada
- http://localhost:5220/index.html?still — inicio sin movimiento
- http://localhost:5220/anterior.html — el inicio que está publicado, para comparar

En el panel de Claude está configurada como `amurek-hilo`.

## Archivos editables

| Archivo | Qué hace |
|---|---|
| `index.html` | Textos, secciones y enlaces del inicio |
| `assets/hmv/inicio.css` | Estilos |
| `assets/hmv/inicio.js` | Portada, proyectos, servicios, cierre y orden de llegada |
| `assets/hmv/carga.js` | Pantalla de carga |
| `assets/hmv/entrada.js` | Entrada inmersiva (lienzo 2D con perspectiva) |
| `assets/hmv/formas.js`, `trazo.js` | Geometría del trazo y las contraformas |
| `assets/hmv/sitio.js` | Menú, cookies, formulario corto, WhatsApp, redes y visores |
| `assets/hmv/marca`, `fuentes`, `iconos`, `ilustraciones` | Firmas oficiales sin cambios, Inter (OFL), iconos 3.0 |

Los datos de contacto y redes están al inicio de `sitio.js`.

## Qué cambió respecto a la web publicada

- Menta `#74EDC0` y menta profunda `#0B5C45`; Inter con corte para titulares.
- El inicio ya no usa GSAP, Lenis ni Three.js desde internet.
- El showreel vive dentro de la contraforma de la portada.
- Orden del proceso: Pensamos, Le damos forma, La conectamos, Y la lanzamos.
- Se quitaron las cifras de referencia (+120, +45, 92 %, +300) y los retratos de personas de referencia.
- Sin scroll retenido: ninguna sección queda fija.

## Antes de publicar

- Fotos y videos de `assets/ref/`: la propia web los rotula como referencia. Confirmar licencia o reemplazar.
- Opiniones y nombres: son de ejemplo.
- Falta probar en teléfonos reales, Safari y Firefox.
- Quitar `<meta name="robots" content="noindex">` de `index.html`.
