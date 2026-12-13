"""Sonido del cierre AMUREK, sintetizado y sincronizado con los tiempos de src/Composition.tsx.

Todo sale de aquí (sin muestras de terceros): la chispa, el pulso, el polvo de puntos,
el cierre del isotipo, la cámara que se aleja, las reglas de puntos, las letras y el
acorde final en La mayor con el punto. Uso: python3 -I herramientas/sonido.py
"""
import math
import os
import wave

import numpy as np

SR = 48000
FPS = 30
DUR = 240 / FPS
N = int(SR * DUR)
rng = np.random.default_rng(7)

T = dict(enciende=4, pulso=10, suelta=16, cierra=66, macizo=84, aleja=88, quieta=124,
         reglas=100, etiquetas=132, sale=126, llega=156, frase=162, pie=178)

L = np.zeros(N)
R = np.zeros(N)
LW = np.zeros(N)  # envíos a la reverberación
RW = np.zeros(N)


def seg(f):
    return f / FPS


def poner(sig, t, pan=0.0, gain=1.0, wet=0.3):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    a = (pan + 1) * math.pi / 4
    gl, gr = math.cos(a), math.sin(a)
    L[i:i + len(sig)] += sig * gl
    R[i:i + len(sig)] += sig * gr
    LW[i:i + len(sig)] += sig * gl * wet
    RW[i:i + len(sig)] += sig * gr * wet


def tiempo(d):
    return np.arange(int(d * SR)) / SR


def env(t, ataque, caida):
    return np.minimum(1, t / max(ataque, 1e-4)) * np.exp(-t / caida)


def lp(x, fc):
    """Paso bajo de un polo; fc puede ser un arreglo (filtro que barre)."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    a = 1 - np.exp(-2 * math.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def campana(f0, d, parciales=((1, 1), (2.0, 0.35), (3.01, 0.12), (4.2, 0.06)), caida=1.2, ataque=0.004):
    t = tiempo(d)
    s = sum(a * np.sin(2 * math.pi * f0 * m * t) * np.exp(-t / (caida / m ** 0.7)) for m, a in parciales)
    return s * np.minimum(1, t / ataque)


def ease_curva(x):
    """cubic-bezier(.16,.84,.2,1), la curva de la marca."""
    x1, y1, x2, y2 = 0.16, 0.84, 0.2, 1.0
    out = []
    for xv in np.atleast_1d(x):
        lo, hi = 0.0, 1.0
        for _ in range(40):
            u = (lo + hi) / 2
            bx = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3
            lo, hi = (u, hi) if bx < xv else (lo, u)
        out.append(3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3)
    return np.array(out)


# La chispa se enciende: un destello agudo y un golpe suave abajo.
t = tiempo(0.6)
chispa = np.sin(2 * math.pi * (1760 * t + 900 * (1 - np.exp(-t / 0.05)) * 0.05)) * env(t, 0.002, 0.16)
poner(chispa, seg(T["enciende"]), gain=0.16, wet=0.55)
t = tiempo(0.5)
poner(np.sin(2 * math.pi * 58 * t) * env(t, 0.003, 0.12), seg(T["enciende"]), gain=0.35, wet=0.1)

# El pulso: una onda grave que baja y aire que se abre.
t = tiempo(1.6)
fr = 38 + 60 * np.exp(-t / 0.18)
pulso = np.sin(2 * math.pi * np.cumsum(fr) / SR) * env(t, 0.006, 0.45)
poner(pulso, seg(T["pulso"]), gain=0.26, wet=0.15)
aire = lp(rng.standard_normal(len(t)), 900 * np.exp(-t / 0.5) + 150) * env(t, 0.05, 0.35)
poner(aire, seg(T["pulso"]), pan=-0.1, gain=0.2, wet=0.4)

# El polvo: cada punto que llega a su lugar es un grano mínimo, agudo y repartido en el espacio.
for i in range(320):
    u = math.sqrt(rng.random())
    t0 = T["suelta"] + u * 22 + rng.random() * 8 + 8
    f0 = rng.uniform(2600, 7200)
    tg = tiempo(0.03)
    g = np.sin(2 * math.pi * f0 * tg) * env(tg, 0.0008, 0.006)
    poner(g, seg(t0), pan=rng.uniform(-0.7, 0.7), gain=rng.uniform(0.012, 0.03), wet=0.5)

# La trama se cierra: un ascenso de aire que termina en un golpe seco y la nota La.
d = seg(T["macizo"] - T["cierra"])
t = tiempo(d)
sube = lp(rng.standard_normal(len(t)), 500 + 4500 * (t / d) ** 2) * (t / d) ** 2.2
poner(sube, seg(T["cierra"]), gain=0.11, wet=0.35)
t = tiempo(0.4)
poner(np.sin(2 * math.pi * 92 * t) * env(t, 0.002, 0.07), seg(T["macizo"]), gain=0.28, wet=0.1)
poner(campana(220, 2.5, caida=0.9), seg(T["macizo"]), gain=0.11, wet=0.5)

# La cámara se aleja: un soplo que baja y se abre a los lados.
d = seg(T["quieta"] - T["aleja"]) + 0.5
t = tiempo(d)
for pan, sem in ((-0.6, 1), (0.6, 2)):
    rr = np.random.default_rng(sem)
    s = lp(rr.standard_normal(len(t)), 2600 * np.exp(-t / 0.5) + 250)
    s *= np.sin(np.pi * np.minimum(1, t / d)) ** 1.5
    poner(s, seg(T["aleja"]), pan=pan, gain=0.1, wet=0.4)

# El fondo: un acorde quieto en La que entra con la lámina y se apaga al final.
t = tiempo(DUR - seg(T["aleja"]))
pad = np.zeros(len(t))
for fq, a in ((110, 1), (164.81, 0.7), (220, 0.55), (277.18, 0.35), (329.63, 0.25)):
    for det in (-0.6, 0.6):
        pad += a * np.sin(2 * math.pi * (fq + det) * t + rng.random() * 6)
pad = lp(pad, 900)
forma = np.minimum(1, t / 1.6) * np.clip((DUR - seg(T["aleja"]) - t) / 1.0, 0, 1)
poner(pad * forma, seg(T["aleja"]), gain=0.022, wet=0.25)

# Las reglas: una fila de puntos que se dibuja, un tic por punto, de lado a lado.
for (a, b, izq) in ((T["reglas"], T["reglas"] + 40, True), (T["reglas"] + 8, T["reglas"] + 48, False)):
    for j in range(36):
        x = j / 35
        # momento en que el frente pasa por x, con la curva de la marca
        lo, hi = 0.0, 1.0
        for _ in range(30):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if ease_curva(mid)[0] < x else (lo, mid)
        tt = a + lo * (b - a)
        tg = tiempo(0.02)
        g = np.sin(2 * math.pi * 5200 * tg) * env(tg, 0.0005, 0.003)
        poner(g, seg(tt), pan=(x * 1.6 - 0.8) * (1 if izq else -1), gain=0.012, wet=0.3)

# Etiquetas y pie: un tic seco cada uno.
for f0, pan in ((T["etiquetas"], -0.5), (T["etiquetas"] + 6, 0.5), (T["pie"], -0.5), (T["pie"] + 6, 0.5)):
    tg = tiempo(0.08)
    poner(np.sin(2 * math.pi * 1900 * tg) * env(tg, 0.001, 0.012), seg(f0), pan=pan, gain=0.05, wet=0.35)

# La chispa viaja: un roce que sube, y cada letra suena al escribirse.
d = seg(T["llega"] - T["sale"])
t = tiempo(d)
roce = lp(rng.standard_normal(len(t)), 600 + 3000 * ease_curva(np.linspace(0, 1, 200)).repeat(len(t) // 200 + 1)[: len(t)])
roce *= np.sin(np.pi * t / d) ** 2
poner(roce, seg(T["sale"]), pan=0.2, gain=0.07, wet=0.4)
x_a, x_p = 130.575, 744.3
for xl, nota, pan in ((200.07, 440.0, -0.45), (441.14, 554.37, -0.1), (526.4, 659.26, 0.2), (620.0, 739.99, 0.45)):
    frac = (xl - x_a) / (x_p - x_a)
    lo, hi = 0.0, 1.0
    for _ in range(30):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if ease_curva(mid)[0] < frac else (lo, mid)
    tt = T["sale"] + lo * (T["llega"] - T["sale"])
    poner(campana(nota, 1.6, caida=0.45), seg(tt), pan=pan, gain=0.07, wet=0.5)

# El punto final: el acorde de la marca (La mayor con novena) y un golpe grave.
for fq, a in ((110, 0.5), (220, 0.6), (329.63, 0.45), (440, 0.5), (554.37, 0.35), (659.26, 0.3), (987.77, 0.18)):
    poner(campana(fq, 4.5, caida=1.6, ataque=0.003), seg(T["llega"]), pan=rng.uniform(-0.3, 0.3), gain=0.07 * a, wet=0.55)
t = tiempo(0.9)
poner(np.sin(2 * math.pi * (50 + 40 * np.exp(-t / 0.04)) * t) * env(t, 0.002, 0.22), seg(T["llega"]), gain=0.5, wet=0.1)
t = tiempo(0.6)
brillo = np.sin(2 * math.pi * 3520 * t) * env(t, 0.001, 0.09)
poner(brillo, seg(T["llega"]), pan=0.3, gain=0.05, wet=0.7)

# La frase: un roce mínimo por palabra.
for i in range(5):
    tg = tiempo(0.12)
    s = lp(rng.standard_normal(len(tg)), 2200) * env(tg, 0.01, 0.03)
    poner(s, seg(T["frase"] + i * 3 + 2), pan=-0.4 + i * 0.2, gain=0.05, wet=0.3)

# Reverberación: una sala corta y oscura, igual a los dos lados pero no idéntica.
def ir(sem):
    r = np.random.default_rng(sem)
    t = tiempo(2.6)
    x = r.standard_normal(len(t)) * np.exp(-t / 0.55)
    x = lp(x, 5200 * np.exp(-t / 0.9) + 600)
    return x / np.sqrt(np.sum(x ** 2))


def conv(x, h):
    n = len(x) + len(h)
    m = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)
    return y[: len(x)]


L += conv(LW, ir(11)) * 1.2
R += conv(RW, ir(12)) * 1.2

# Salida: sin cortes, con techo suave a -1 dB.
fin = np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1)
mix = np.stack([L, R], 1) * fin[:, None]
mix = np.tanh(mix * 1.4) / 1.4
mix *= 10 ** (-1 / 20) / np.max(np.abs(mix))
pcm = (mix * 32767).astype("<i2")
out = os.path.join(os.path.dirname(__file__), "..", "public", "sonido", "cierre.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("listo", out, round(DUR, 2), "s")
