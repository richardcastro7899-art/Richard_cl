"""Une los mosaicos horneados del arbol, coloca las luces y genera las versiones apagada y encendida.
Uso: python3 componer_arbol.py <carpeta_bake> <mundo.json> <salida_escena> <luces.json>"""
import sys, json, numpy as np
from PIL import Image, ImageFilter
bk, mundo, out, luces = sys.argv[1:5]
M = json.load(open(mundo)); X0, Y0, K = -3900, -1400, .6; W, H = 4680, 4740
def une(n):
    s = Image.new('RGBA', (W, H))
    for i in (0, 1):
        for j in (0, 1): s.paste(Image.open(f'{bk}/t_{n}_{i}{j}.png').convert('RGBA'), (i*2340, j*2370))
    return s
B, L = une('base'), une('lit'); al = B.getchannel('A'); A = np.asarray(al)
rng = np.random.default_rng(11); a = M['arbol']
def rad(y): t = np.clip((y-a['punta'])/(a['base']-a['punta']), 0, 1); return a['radioPunta']+(a['radioBase']-a['radioPunta'])*t**.92
P = []; intento = 0
while len(P) < 640 and intento < 60000:
    intento += 1; y = rng.uniform(a['punta']+120, a['base']-150)
    if rng.random() > rad(y)/a['radioBase']+.05: continue
    x = rng.uniform(-1, 1)*rad(y)*.97
    if A[int((y-Y0)*K), int((x-X0)*K)] < 200: continue
    if any((x-p[0])**2+(y-p[1])**2 < 165**2 for p in P): continue
    P.append((x, y))
json.dump([[round(x), round(y), round(float(rng.uniform(.65, 1.15)), 2), round(float(rng.random()), 3)] for x, y in P], open(luces, 'w'))
# mascara de iluminacion a 1/8 de resolucion
q = 8; m = np.zeros((H//q+1, W//q+1), np.float32); yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]].astype(np.float32)
for x, y in P:
    cx, cy = (x-X0)*K/q, (y-Y0)*K/q; x1, x2, y1, y2 = [int(v) for v in (max(0, cx-26), cx+27, max(0, cy-26), cy+27)]
    d2 = (xx[y1:y2, x1:x2]-cx)**2+(yy[y1:y2, x1:x2]-cy)**2; m[y1:y2, x1:x2] += np.exp(-d2/(2*3.6**2))*1.0+np.exp(-d2/(2*9**2))*.24
m = np.asarray(Image.fromarray(np.clip(m*110, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32)/110
b = np.asarray(B.convert('RGB')).astype(np.float32)/255; l = np.asarray(L.convert('RGB')).astype(np.float32)/255
esf = np.clip((l[..., 0]-l[..., 1])*2.2, 0, 1)[..., None]           # esferas y regalos: conservan mas brillo
off = b*.92+l*(.05+.10*esf)
on = b*.80+l*np.array([1.02, .74, .50], np.float32)*(.045+.66*np.clip(m, 0, 1.4)[..., None])+l*.30*esf
def guarda(x, n):
    i = Image.fromarray((np.clip(x, 0, 1)*255).astype(np.uint8)); r = i.copy(); r.putalpha(al)
    r.save(f'{out}/{n}.webp', quality=88, method=4); r.resize((W//3, H//3), Image.LANCZOS).save(f'{out}/{n}-lejos.webp', quality=92, method=4)
guarda(off, 'arbol-apagado'); guarda(on, 'arbol-encendido')
for k in ('rama0', 'rama1', 'rama2', 'rama3'):
    i = Image.open(f'{bk}/sp_{k}.png').convert('RGBA'); r, g, bb, aa = i.split(); f = lambda c, v: c.point(lambda z: min(255, int(z*v)))
    Image.merge('RGBA', (f(r, .92), f(g, .80), f(bb, .70), aa)).save(f'{out}/{k}.webp', quality=92)
for k in range(5): Image.open(f'{bk}/sp_esfera{k}.png').resize((420, 420), Image.LANCZOS).save(f'{out}/esfera{k}.webp', quality=93)
Image.open(f'{bk}/sp_estrella.png').save(f'{out}/estrella.webp', quality=94)
print(len(P))
