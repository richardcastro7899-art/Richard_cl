"""Convierte cada foto en una copia impresa: papel crema, ojal de laton y sombra.
Uso: python3 marcos.py <carpeta_fotos> <mundo.json> <salida>"""
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src, mundo, out = sys.argv[1:4]
M = json.load(open(mundo)); K = 1.12; mk = M['marco']; PAD = 90
os.makedirs(out, exist_ok=True); rng = np.random.default_rng(4)
for f in M['fotos']:
    w, h = f['foto']; W = w + 2*mk['lado']; H = h + mk['arriba'] + mk['abajo']
    s = lambda v: int(round(v*K))
    im = Image.open(f"{src}/{f['id']}.jpg").convert('RGB')
    r = max(s(w)/im.width, s(h)/im.height)
    im = im.resize((round(im.width*r), round(im.height*r)), Image.LANCZOS)
    x0 = (im.width-s(w))//2; y0 = (im.height-s(h))//2
    im = im.crop((x0, y0, x0+s(w), y0+s(h)))
    # gradacion comun muy suave: calidez y negros de papel
    a = np.asarray(im).astype(np.float32)/255
    a = a*np.array([1.02, 1.0, .965], np.float32); a = .018+a*.975
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
    # papel
    g = rng.normal(0, 1, (s(H), s(W))).astype(np.float32)
    g2 = np.asarray(Image.fromarray(np.clip(128+g*40, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)/40-3.2
    yy, xx = np.mgrid[0:s(H), 0:s(W)]
    luz = 1.0-.045*(xx/s(W))-.03*(yy/s(H))
    p = np.array([253, 246, 231], np.float32)[None, None]*(luz[..., None])+(g2*3.2)[..., None]
    papel = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8))
    papel.paste(im, (s(mk['lado']), s(mk['arriba'])))
    d = ImageDraw.Draw(papel, 'RGBA')
    d.rectangle([s(mk['lado'])-1, s(mk['arriba'])-1, s(mk['lado'])+s(w), s(mk['arriba'])+s(h)], outline=(70, 50, 30, 70))
    m = Image.new('L', (s(W)*2, s(H)*2), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, s(W)*2-1, s(H)*2-1], 14, fill=255)
    m = m.resize((s(W), s(H)), Image.LANCZOS)
    P = s(PAD); C = Image.new('RGBA', (s(W)+2*P, s(H)+2*P), (0, 0, 0, 0))
    base = Image.new('L', C.size, 0); base.paste(m, (P, P))
    amb = ImageChops.offset(base, s(14), s(30)).filter(ImageFilter.GaussianBlur(s(26))).point(lambda v: int(v*.62))
    con = ImageChops.offset(base, s(3), s(7)).filter(ImageFilter.GaussianBlur(s(6))).point(lambda v: int(v*.45))
    som = ImageChops.lighter(amb, con)
    C = Image.merge('RGBA', [Image.new('L', C.size, 6), Image.new('L', C.size, 8), Image.new('L', C.size, 4), som])
    papel = papel.convert('RGBA'); papel.putalpha(m); C.alpha_composite(papel, (P, P))
    C.save(f"{out}/foto-{f['id']:02d}.webp", quality=93, method=5)
    print(f['id'], C.size)
