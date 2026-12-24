"""Medallon con foto para el centro de la estrella: aro dorado biselado y el gorro saliendo del aro.
Uso: python3 estrella_foto.py <foto.jpg> <salida.webp>
CENTRO, RADIO y GORRO estan medidos sobre la foto original de 1200x1600."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src, out = sys.argv[1:3]
CENTRO = (530, 655); RADIO = 372          # circulo de la foto que se ve dentro del aro
GORRO = [(420,125),(437,140),(480,148),(520,155),(560,165),(590,175),(627,193),(630,199),(627,215),(624,245),(623,265),(625,286),(639,298),
         (652,311),(662,330),(668,350),(669,358),(666,368),(660,379),(668,397),(656,401),(560,398),(480,400),(410,409),(370,411),(357,407),
         (350,395),(351,380),(354,362),(354,350),(360,330),(373,305),(383,275),(393,245),(403,212),(404,195),(401,178),(395,163),(397,150),(406,138)]
N = 1400; C = N//2; U = 800              # U = radio de la estrella en pixeles de esta imagen
A = .53*U; B = .605*U                    # radio de la foto y del aro
k = A/RADIO
im = Image.open(src).convert('RGB')
im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS)
ox, oy = C-CENTRO[0]*k, C-CENTRO[1]*k
a = np.asarray(im).astype(np.float32)/255
a = .018+a*np.array([1.02, 1.0, .965], np.float32)*.975     # misma gradacion que el resto de las copias
foto = Image.new('RGB', (N, N)); foto.paste(Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)), (round(ox), round(oy)))
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); d = np.hypot(xx-C+.5, yy-C+.5); an = np.arctan2(yy-C, xx-C)
borde = lambda r: np.clip(r-d+.5, 0, 1)
L = lambda m: Image.fromarray((np.clip(m, 0, 1)*255).astype(np.uint8))
R = Image.new('RGBA', (N, N), (0, 0, 0, 0))
def capa(rgb, m):
    c = rgb.convert('RGBA') if isinstance(rgb, Image.Image) else Image.new('RGBA', (N, N), rgb+(255,)); c.putalpha(m); R.alpha_composite(c)
# sombra del aro sobre la estrella
capa((44, 20, 4), ImageChops.offset(L(borde(B)*.75), 6, 16).filter(ImageFilter.GaussianBlur(15)))
# aro: bisel con luz desde arriba a la izquierda
u = np.clip((d-A)/(B-A), 0, 1); luz = np.cos(an+2.2)
perfil = np.cos(u*np.pi)*-1                                # -1 dentro, 1 fuera
v = .50+.52*luz*np.sign(perfil)*np.abs(perfil)**.45+.30*np.exp(-((u-.5)/.07)**2)+.07*np.cos(3*an+.6)
v = np.clip(v, 0, 1)[..., None]
osc, med, cla = [np.array(c, np.float32) for c in ((112, 58, 12), (226, 160, 62), (255, 240, 196))]
oro = np.where(v < .55, osc+(med-osc)*(v/.55), med+(cla-med)*((v-.55)/.45))
capa(Image.fromarray(np.clip(oro, 0, 255).astype(np.uint8)), L(borde(B)))
capa((74, 36, 8), L(np.clip(1-np.abs(d-B+1.5)/2.2, 0, 1)*.55))
capa(foto, L(borde(A)))
capa((40, 18, 4), L(np.clip(1-(A-d)/26, 0, 1)**2*borde(A)*(.62-.25*luz)))     # el aro proyecta sombra en la foto
# gorro por delante del aro
g = Image.new('L', (N*2, N*2), 0); ImageDraw.Draw(g).polygon([((ox+x*k)*2, (oy+y*k)*2) for x, y in GORRO], fill=255)
g = g.filter(ImageFilter.GaussianBlur(2.2)).resize((N, N), Image.LANCZOS)
sale = L(np.clip((yy < C-A*.55).astype(np.float32), 0, 1))
fuera = ImageChops.multiply(ImageChops.offset(g, 7, 13).filter(ImageFilter.GaussianBlur(10)), L((d > A-2)*.6)); capa((36, 12, 2), ImageChops.multiply(fuera, sale))
capa(foto, ImageChops.multiply(g, sale))
R.save(out, quality=94, method=5); print(out, R.size, 'mitad en radios de estrella:', C/U)
