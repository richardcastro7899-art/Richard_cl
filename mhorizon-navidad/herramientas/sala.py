"""Prepara la sala (Poly Haven, CC0): version nitida y version con desenfoque de lente real (disco en luz lineal)."""
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]
im = Image.open(src).convert('RGB'); W = im.width; H = int(W*9/16); y = 60
im = im.crop((0, y, W, y+H))
def grad(a):  # sombras mas profundas, calidez
    a = np.clip(a, 0, 1); a = a**1.12; return np.clip(a*np.array([1.06, .98, .86]), 0, 1)
n = im.resize((3840, 2160), Image.LANCZOS); a = grad(np.asarray(n).astype(np.float32)/255)
Image.fromarray((a*255).astype(np.uint8)).save(f'{out}/sala.jpg', quality=90)
b = np.asarray(im.resize((2112, 1188), Image.LANCZOS)).astype(np.float32)/255
lin = b**2.2; lum = lin.max(2, keepdims=True); lin = lin*(1+9*np.clip((lum-.42)/.58, 0, 1)**2)
def disco(R):
    yy, xx = np.mgrid[-R-2:R+3, -R-2:R+3]; d = np.hypot(xx, yy); k = np.clip(R+.5-d, 0, 1)*(.82+.18*(d/R)**4); return k/k.sum()
def conv(x, k):
    p = k.shape[0]//2; X = np.pad(x, ((p, p), (p, p), (0, 0)), 'reflect'); h, w = X.shape[:2]
    Kf = np.fft.rfft2(k, (h, w)); o = np.stack([np.fft.irfft2(np.fft.rfft2(X[..., c])*Kf, (h, w)) for c in range(3)], 2)
    return o[2*p:2*p+x.shape[0], 2*p:2*p+x.shape[1]]
for R, nom in ((15, 'sala-suave'), (34, 'sala-bokeh')):
    o = grad(np.clip(conv(lin, disco(R)), 0, None)**(1/2.2)); Image.fromarray((np.clip(o, 0, 1)*255).astype(np.uint8)).save(f'{out}/{nom}.jpg', quality=92)
