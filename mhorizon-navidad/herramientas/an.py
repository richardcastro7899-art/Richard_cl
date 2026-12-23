import wave,sys
import numpy as np
from PIL import Image,ImageDraw
def load(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()
def flux(y,sr,n=1024,h=256):
    fr=np.lib.stride_tricks.sliding_window_view(y,n)[::h]*np.hanning(n)
    S=np.log1p(100*np.abs(np.fft.rfft(fr))); d=np.maximum(0,np.diff(S,axis=0)).sum(1); return d,sr/h,S
if __name__=='__main__':
  for f in sys.argv[1:]:
    y,sr=load(f); h=sr//2
    print(f,len(y)/sr)
    n=len(y)//sr
    r=[20*np.log10(np.sqrt(np.mean(y[i*sr:(i+1)*sr]**2))+1e-6) for i in range(n)]
    print(' '.join(f'{i}:{v:.0f}' for i,v in enumerate(r)))
    d,fr,S=flux(y,sr)
    # tempo local por autocorrelacion ventana 8 s
    W=int(8*fr); out=[]
    for s in range(0,len(d)-W,int(4*fr)):
        x=d[s:s+W]-d[s:s+W].mean(); ac=np.correlate(x,x,'full')[W-1:]
        lags=np.arange(int(fr*60/220),int(fr*60/50)); l=lags[np.argmax(ac[lags])]; out.append((round(s/fr),round(60*fr/l)))
    print(out)
