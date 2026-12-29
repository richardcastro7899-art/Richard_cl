#!/usr/bin/env python3
"""Lleva a la web los reels de Instagram y los videos de YouTube de Proyecto Sacha.

1. Pega el enlace y escribe un título en src/s/redes.json ("reels" o "videos").
2. Ejecuta:  python3 tools/actualizar_redes.py

Reels: guarda en assets/redes/ un fragmento corto y sin sonido, que se reproduce al pasar por el centro,
su portada y una copia completa con sonido (completo/), que se ve donde no se puede abrir el reproductor de Instagram. Campos opcionales, en segundos:
"desde" (inicio del fragmento), "dura" (8 si no se indica), "portada_en" (momento de la portada) y
"quita" ([desde, hasta] dentro del fragmento: una parte que se salta, por ejemplo un destello).
"corte_arriba" y "corte_abajo" recortan una parte de la imagen, de 0 a 1.
Si Instagram no entrega el video, guarda el archivo original como originales/<código del reel>.mp4.

Videos: se ven en la página con el reproductor de YouTube; aquí solo se descarga la portada.

--todas  vuelve a descargar todo.   --canal  muestra los últimos videos del canal de YouTube."""
import html, io, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.request
from PIL import Image

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LISTA = os.path.join(RAIZ, 'src/s/redes.json')
CANAL = 'UCP4-FGsa4UpdOuo0su6NUwA'
W, H = 720, 1280
TODAS = '--todas' in sys.argv


def bajar(url, seg=60):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl/8.5.0'}), timeout=seg).read()


def codigo(enlace, red):
    p = {'instagram': r'https://(?:www\.)?instagram\.com/(?:[\w.]+/)?(?:reels?|p|tv)/([\w-]+)',
         'youtube': r'https://(?:(?:www\.|m\.)?youtube\.com/watch\?v=|youtu\.be/)([\w-]{11})'}[red]
    m = re.match(p, enlace)
    if not m:
        sys.exit(f'Este enlace no es de {red.capitalize()}: {enlace}')
    return m.group(1)


def ffmpeg(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


def reel(r, id, vid, img, todo):
    """Crea el fragmento y la portada. Devuelve True si hay video."""
    propio = os.path.join(RAIZ, 'originales', id + '.mp4')
    with tempfile.TemporaryDirectory() as tmp:
        fuente, foto = propio, None
        if not os.path.exists(propio):
            pag = bajar(f'https://www.instagram.com/p/{id}/embed/captioned/').decode('utf-8', 'ignore')
            m = re.search(r'"contextJSON"\s*:\s*"((?:\\.|[^"\\])*)"', pag)
            post = ((json.loads(json.loads('"' + m.group(1) + '"')).get('gql_data') or {}).get('shortcode_media') or {}) if m else {}
            f = re.search(r'class="EmbeddedMediaImage"[^>]*src="(https://[^"]+)"', pag)
            foto = html.unescape(f.group(1)) if f else None
            fuente = None
            if post.get('video_url'):
                fuente = os.path.join(tmp, 'v.mp4')
                open(fuente, 'wb').write(bajar(post['video_url']))
            time.sleep(3)  # Instagram frena las consultas muy seguidas
        ar, ab = r.get('corte_arriba', 0), r.get('corte_abajo', 0)
        if fuente:
            ajuste = f'crop=iw:ih*{1 - ar - ab}:0:ih*{ar},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setsar=1'
            desde = r.get('desde', 0)
            q = r.get('quita')
            salto = f",select='not(between(t,{q[0]},{q[1]}))',setpts=N/30/TB" if q else ''
            ffmpeg('-ss', str(desde), '-t', str(r.get('dura', 8)), '-i', fuente, '-an', '-vf', ajuste + ',fps=30' + salto,
                   '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', vid)
            cuadro = os.path.join(tmp, 'c.png')
            ffmpeg('-ss', str(desde + r.get('portada_en', 0)), '-i', fuente, '-frames:v', '1', '-vf', ajuste, cuadro)
            Image.open(cuadro).convert('RGB').save(img, quality=82, method=6)
            # la copia completa conserva la calidad con la que Instagram la entrega; solo se convierte si algún navegador no la abriría
            info = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt', '-of', 'csv=p=0', fuente], capture_output=True, text=True).stdout.strip()
            if info == 'h264,yuv420p':
                ffmpeg('-i', fuente, '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-movflags', '+faststart', todo)
            else:
                ffmpeg('-i', fuente, '-vf', f'scale={W}:{H}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,setsar=1,fps=30',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-maxrate', '2400k', '-bufsize', '4800k', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '112k', '-ac', '2', '-movflags', '+faststart', todo)
            return True
        if not foto:
            raise RuntimeError('Instagram no entregó nada (¿es privado, se borró o hay que esperar unos minutos?)')
        im = Image.open(io.BytesIO(bajar(foto))).convert('RGB')
        w, h = im.size
        im = im.crop((0, round(h * ar), w, round(h * (1 - ab))))
        encajar(im, W / H).resize((W, H), Image.LANCZOS).save(img, quality=82, method=6)
        return False


def encajar(im, r):
    w, h = im.size
    if w / h > r:
        n = round(h * r); x = (w - n) // 2
        return im.crop((x, 0, x + n, h))
    n = round(w / r); y = (h - n) // 2
    return im.crop((0, y, w, y + n))


def portada_yt(id, destino):
    for n in ('maxresdefault', 'sddefault', 'hqdefault'):
        try:
            im = Image.open(io.BytesIO(bajar(f'https://i.ytimg.com/vi/{id}/{n}.jpg'))).convert('RGB')
            break
        except Exception:
            continue
    else:
        raise RuntimeError('YouTube no entregó la portada')
    im = encajar(im, 16 / 9)
    caja = im.convert('L').point(lambda v: 255 if v > 26 else 0).getbbox()  # quita franjas negras
    im = encajar(im.crop(caja) if caja else im, 16 / 9)
    if im.width > 1280:
        im = im.resize((1280, 720), Image.LANCZOS)
    im.save(destino, quality=82, method=6)


def main():
    if '--canal' in sys.argv:
        x = bajar('https://www.youtube.com/feeds/videos.xml?channel_id=' + CANAL).decode('utf-8')
        for e in re.findall(r'<entry>(.*?)</entry>', x, re.S):
            g = lambda p: html.unescape(re.search(p, e, re.S).group(1))
            print(g(r'<published>(.{10})'), g(r'<link[^>]*href="([^"]+)"'), '·', g(r'<title>(.*?)</title>')[:80])
        return
    if not shutil.which('ffmpeg'):
        sys.exit('Falta el programa ffmpeg, que prepara los videos: https://ffmpeg.org/download.html')
    d = json.load(open(LISTA, encoding='utf-8'))
    dirr = os.path.join(RAIZ, 'assets/redes'); [os.makedirs(os.path.join(dirr, x), exist_ok=True) for x in ('yt', 'completo')]
    reels, videos, usados = [], {}, set()
    for r in d['reels']:
        id = codigo(r['enlace'], 'instagram')
        vid, img = os.path.join(dirr, id + '.mp4'), os.path.join(dirr, id + '.webp')
        todo = os.path.join(dirr, 'completo', id + '.mp4')
        if TODAS or not all(map(os.path.exists, (img, vid, todo))):
            try:
                print('reel:', r['titulo'], '->', 'video listo' if reel(r, id, vid, img, todo) else f'SOLO PORTADA. Para que se mueva, guarda el video original como originales/{id}.mp4')
            except Exception as e:
                print('NO SE MUESTRA:', r['enlace'], '->', e)
                continue
        x = {'url': r['enlace'], 't': r['titulo'], 'img': f'assets/redes/{id}.webp'}
        if os.path.exists(vid):
            x['vid'] = f'assets/redes/{id}.mp4'; usados.add(id + '.mp4')
        if os.path.exists(todo):
            x['full'] = f'assets/redes/completo/{id}.mp4'; usados.add('completo/' + id + '.mp4')
        usados.add(id + '.webp'); reels.append(x)
    for grupo, lista in d['videos'].items():
        videos[grupo] = []
        for v in lista:
            id = codigo(v['enlace'], 'youtube'); img = os.path.join(dirr, 'yt', id + '.webp')
            if TODAS or not os.path.exists(img):
                portada_yt(id, img); print('portada:', v['titulo'])
            videos[grupo].append({'id': id, 't': v['titulo']}); usados.add('yt/' + id + '.webp')
    js = ('/* Generado por tools/actualizar_redes.py a partir de redes.json. No editar a mano. */\n'
          'var REDES=' + json.dumps({'cuentas': d['cuentas'], 'reels': reels, 'videos': videos}, ensure_ascii=False, indent=1) + ';\n')
    open(os.path.join(RAIZ, 'src/s/_redes.js'), 'w', encoding='utf-8').write(js)
    sobran = [f for f in [*os.listdir(dirr), *(c + '/' + n for c in ('yt', 'completo') for n in os.listdir(os.path.join(dirr, c)))] if '.' in f and f not in usados]
    if sobran:
        print('ya no se usan (puedes borrarlos de assets/redes):', ', '.join(sorted(sobran)))
    for orden in (['tools/armar_app.py', 's'], ['build.py']):
        subprocess.run([sys.executable, *orden], cwd=RAIZ, check=True, stdout=subprocess.DEVNULL)
    print(f'{len(reels)} reels y {sum(map(len, videos.values()))} videos. Página armada: sacha-zaizoo-3.html')


if __name__ == '__main__':
    main()
