"""Edita el villancico a la duracion del video y exporta los tiempos de compas.
Entrada: "We Wish You.mp3" (Kevin MacLeod, incompetech.com, CC BY 4.0) en WAV 44.1 kHz estereo, y beats.npy.
Uso: python3 musica.py <entrada.wav> <beats.npy> <salida.wav> <tiempos.json>"""
import sys, wave, json, numpy as np
f, bt, out, js = sys.argv[1:5]
w = wave.open(f); sr = w.getframerate()
y = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float64)/32768
b = np.load(bt)
PRE = .6                      # silencio inicial con entrada suave
INI = 24.88                   # arranque justo antes de la frase tranquila (anacrusa)
SAL, ENT = 73.25, 100.235     # empalme entre estribillo y estrofa, antes de la anacrusa
FIN = 128.35                  # el acorde final suena en 127.0
c = lambda a, z: y[int(a*sr):int(z*sr)].copy()
n = int(.03*sr); A = c(INI, SAL+.03); B = c(ENT, FIN)
r = np.linspace(0, 1, n)[:, None]; m = np.concatenate([A[:-n], A[-n:]*np.cos(r*np.pi/2)+B[:n]*np.sin(r*np.pi/2), B[n:]])
k = int(.05*sr); m[:k] *= np.linspace(0, 1, k)[:, None]
# la introduccion es muy baja (-31 dB): se levanta de forma gradual hasta la entrada fuerte
t = np.arange(len(m))/sr; drop = b[96]-INI
g = np.interp(t, [0, drop*.55, drop-1.2, drop-.05, drop+.05], [2.35, 2.1, 1.75, 1.35, 1.0]); m *= g[:, None]
# cola: reverberacion sintetica sobre el acorde final para que no corte en seco
cola = int(4.9*sr); m = np.concatenate([m, np.zeros((cola, 2))]); tf = 127.0-ENT+SAL-INI
src = m.copy(); src[:int((tf-.05)*sr)] = 0
rng = np.random.default_rng(1); L = int(4.6*sr); tt = np.arange(L)/sr
ir = rng.normal(size=(L, 2))*np.exp(-tt*1.15)[:, None]; F = np.fft.rfftfreq(L, 1/sr)
ir = np.fft.irfft(np.fft.rfft(ir, axis=0)*(1/(1+(F/3200)**2))[:, None]*(F/(F+120))[:, None], L, axis=0); ir[:int(.012*sr)] = 0; ir /= np.sqrt((ir**2).sum(0))
N = len(src)+L; wet = np.fft.irfft(np.fft.rfft(src, N, axis=0)*np.fft.rfft(ir, N, axis=0), N, axis=0)[:len(m)]
# el original termina en 128.7 casi a cero; se apaga en paralelo con la cola
fo = np.interp(np.arange(len(m))/sr, [tf+.55, tf+1.3], [1, 0]); m = m*fo[:, None]+wet*.8
m = np.concatenate([np.zeros((int(PRE*sr), 2)), m])
m *= .84/np.abs(m).max()
o = wave.open(out, 'w'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(m, -1, 1)*32767).astype(np.int16).tobytes()); o.close()
v = lambda i: float(b[i]-INI+PRE if i <= 168 else b[i]-ENT+SAL-INI+PRE)
T = {'compas': {str(i): round(v(i), 3) for i in list(range(49, 169, 3))+list(range(241, 312, 3))}, 'acordeFinal': round(tf+PRE, 3), 'duracion': round(len(m)/sr, 3)}
json.dump(T, open(js, 'w'), indent=1); print(T['acordeFinal'], T['duracion'], [T['compas'][k] for k in ('49','64','76','88','97','169' if '169' in T['compas'] else '166','241','265','289')])
