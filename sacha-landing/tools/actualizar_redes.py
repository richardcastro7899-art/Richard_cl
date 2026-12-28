#!/usr/bin/env python3
"""Muestra en la web los reels de Instagram y los videos cortos de YouTube sin subir ningún video.

1. Pega el enlace y escribe un título en src/s/redes.json
2. Ejecuta:  python3 tools/actualizar_redes.py

Descarga la portada pública de cada publicación, la guarda en assets/redes/ y arma la página.
Con  --canal  muestra los últimos videos del canal de YouTube, para elegir.
Campos opcionales: "portada" (ruta de una imagen propia, por si la red no entrega la suya),
"corte_abajo" y "corte_arriba" (parte de la portada que se recorta, de 0 a 1)."""
import html, io, json, os, re, subprocess, sys, urllib.request
from PIL import Image

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LISTA = os.path.join(RAIZ, 'src/s/redes.json')
CANAL = 'UCP4-FGsa4UpdOuo0su6NUwA'
TAM = (540, 960)


def bajar(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl/8.5.0'}), timeout=25).read()


def leer(enlace):
    """Devuelve (red, id) o detiene el programa con un mensaje claro."""
    m = re.match(r'https://(?:www\.)?instagram\.com/(?:[\w.]+/)?(?:reels?|p|tv)/([\w-]+)', enlace)
    if m:
        return 'instagram', m.group(1)
    m = re.match(r'https://(?:(?:www\.|m\.)?youtube\.com/(?:shorts/|watch\?v=)|youtu\.be/)([\w-]{11})', enlace)
    if m:
        return 'youtube', m.group(1)
    sys.exit('No reconozco este enlace (debe ser de Instagram o YouTube): ' + enlace)


def portada(red, id):
    if red == 'youtube':
        for n in ('oardefault', 'maxresdefault', 'hqdefault'):
            try:
                return bajar(f'https://i.ytimg.com/vi/{id}/{n}.jpg')
            except Exception:
                continue
        raise RuntimeError('YouTube no entregó la portada')
    pag = bajar(f'https://www.instagram.com/p/{id}/embed/captioned/').decode('utf-8', 'ignore')
    m = re.search(r'class="EmbeddedMediaImage"[^>]*src="(https://[^"]+)"', pag)
    if not m:
        raise RuntimeError('Instagram no entregó la portada (¿es privada o se borró?)')
    return bajar(html.unescape(m.group(1)))


def guardar(datos, destino, arriba, abajo):
    im = Image.open(io.BytesIO(datos)).convert('RGB')
    w, h = im.size
    im = im.crop((0, round(h * arriba), w, round(h * (1 - abajo))))
    w, h = im.size
    r = TAM[0] / TAM[1]
    if w / h > r:
        n = round(h * r); x = (w - n) // 2; im = im.crop((x, 0, x + n, h))
    else:
        n = round(w / r); y = (h - n) // 2; im = im.crop((0, y, w, y + n))
    im.resize(TAM, Image.LANCZOS).save(destino, quality=80, method=6)


def main():
    if '--canal' in sys.argv:
        x = bajar('https://www.youtube.com/feeds/videos.xml?channel_id=' + CANAL).decode('utf-8')
        for e in re.findall(r'<entry>(.*?)</entry>', x, re.S):
            g = lambda p: html.unescape(re.search(p, e, re.S).group(1))
            print(g(r'<published>(.{10})'), g(r'<link[^>]*href="([^"]+)"'), '·', g(r'<title>(.*?)</title>')[:80])
        return
    d = json.load(open(LISTA, encoding='utf-8'))
    os.makedirs(os.path.join(RAIZ, 'assets/redes'), exist_ok=True)
    salida, faltan = [], 0
    for r in d['reels']:
        red, id = leer(r['enlace'])
        rel = r.get('portada') or f'assets/redes/{id}.webp'
        ruta = os.path.join(RAIZ, rel)
        if not os.path.exists(ruta) or '--todas' in sys.argv and not r.get('portada'):
            try:
                guardar(portada(red, id), ruta, r.get('corte_arriba', 0), r.get('corte_abajo', 0))
                print('portada nueva:', rel)
            except Exception as e:
                faltan += 1
                print('SIN PORTADA, no se muestra:', r['enlace'], '->', e)
                continue
        salida.append({'red': red, 'url': r['enlace'], 't': r['titulo'], 'img': rel})
    js = ('/* Generado por tools/actualizar_redes.py a partir de redes.json. No editar a mano. */\n'
          'var REDES=' + json.dumps({'cuentas': d['cuentas'], 'reels': salida}, ensure_ascii=False, indent=1) + ';\n')
    open(os.path.join(RAIZ, 'src/s/_redes.js'), 'w', encoding='utf-8').write(js)
    print(len(salida), 'publicaciones listas' + (f', {faltan} sin portada' if faltan else ''))
    for orden in (['tools/armar_app.py', 's'], ['build.py']):
        subprocess.run([sys.executable, *orden], cwd=RAIZ, check=True, stdout=subprocess.DEVNULL)
    print('página armada: sacha-zaizoo-3.html')


if __name__ == '__main__':
    main()
