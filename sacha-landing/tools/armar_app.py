#!/usr/bin/env python3
"""Une los módulos de JavaScript de una versión en su app.js. Uso: python3 tools/armar_app.py s"""
import os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
v = sys.argv[1] if len(sys.argv) > 1 else 's'
rd = lambda p: open(os.path.join(R, p + '.js'), encoding='utf-8').read().rstrip('\n')
mods = [(v if os.path.isfile(os.path.join(R, v, m + '.js')) else 'n') + '/' + m for m in ('_data', '_util', '_player', '_tool', '_drw', '_cases')] + [v + '/' + m for m in ('_redes', '_contenido', '_page', '_prensa', '_cookies', '_motion', '_carga')]
# los módulos comunes están en n/; una versión puede tener el suyo propio con el mismo nombre
# _data.js abre la función que envuelve todo; aquí se cierra
out = '\n'.join(rd(m) for m in mods) + "\n\ndocument.documentElement.classList.add('ready');\n})();\n"
open(os.path.join(R, v, 'app.js'), 'w', encoding='utf-8').write(out)
print(v + '/app.js', len(out) // 1024, 'KB')
