#!/usr/bin/env python3
"""Prepara la carpeta que se sube al hosting: la web, sus fotos y videos, y la intranet del equipo de Sacha.
Uso: python3 tools/armar_sitio.py <carpeta de destino> [--zip]
No incluye contenido.json ni los usuarios, para que al actualizar la web no se pierda lo que guardó el equipo."""
import os, re, shutil, sys
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = os.path.abspath(sys.argv[1])
h = open(os.path.join(R, 'sacha-zaizoo-3.html'), encoding='utf-8').read()
usa = set(re.findall(r'assets/[\w./-]+\.\w{2,5}', h)) | {'assets/logo/sacha-logo-oro.svg', 'assets/photos/ocelote-hero-2k.webp', 'assets/photos/ocelote-hero-m.webp', 'assets/fonts/OktahRound-var.woff2', 'assets/fonts/MyriadPro-Regular.woff2'}
for c in ('assets/photos/web', 'assets/redes'):
    usa |= {os.path.relpath(os.path.join(d, f), R) for d, _, fs in os.walk(os.path.join(R, c)) for f in fs}
usa |= {'intranet.php', 'intranet/index.php', 'panel/index.php', 'panel/editor.js', 'panel/editor.css', 'panel/acceso.js', 'panel/acceso.css'}
falta = sorted(x for x in usa if not os.path.isfile(os.path.join(R, x)))
for x in sorted(usa - set(falta)):
    os.makedirs(os.path.dirname(os.path.join(D, x)), exist_ok=True); shutil.copyfile(os.path.join(R, x), os.path.join(D, x))
# fuera de Claude, la página pública no necesita saber nada de la intranet: se quita esa parte y los comentarios que lo nombran
s, n = re.subn(r'/\*<claude>\*/.*?/\*</claude>\*/\n', '', h, flags=re.S)
s = re.sub(r'/\*(?:(?!\*/).)*?(?:intranet\.php|panel/editor)(?:(?!\*/).)*?\*/', '', s, flags=re.S)
assert n == 1 and 'editor.js' not in s and 'intranet.php' not in s
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(s)
print(len(usa) - len(falta) + 1, 'archivos en', D, '| no existen todavía:', falta)
if '--zip' in sys.argv:
    print(shutil.make_archive(D, 'zip', D))
