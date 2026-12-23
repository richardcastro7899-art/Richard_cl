import sys; sys.path.insert(0,'..')
import numpy as np
from an import load,flux
y,sr=load('We_Wish_You.wav')
d,fr,S=flux(y,sr,1024,128)
d=d-np.convolve(d,np.ones(int(fr*0.5))/int(fr*.5),'same'); d=np.maximum(d,0); d/=d.std()
# DP con tempo guia variable
tg=np.interp(np.arange(len(d))/fr,[0,8,12,16,20,24,28,32,36,40,44,60,130],[115,113,118,120,123,124,128,136,144,155,160,161,161])
C=np.zeros(len(d)); B=-np.ones(len(d),int); a=60
for i in range(len(d)):
    p=60*fr/tg[i]; lo=int(i-1.35*p); hi=int(i-0.7*p)
    if hi<=0: C[i]=d[i]; continue
    j=np.arange(max(0,lo),hi); s=C[j]-a*np.log((i-j)/p)**2
    k=np.argmax(s); C[i]=d[i]+s[k]; B[i]=j[k]
end=int(128.6*fr); i=np.argmax(C[end-int(fr):end])+end-int(fr); b=[]
while i>=0: b.append(i); i=B[i]
b=np.array(b[::-1])/fr+ (512/sr)
np.save('beats.npy',b)
print(len(b)); print(np.round(b,2).tolist())
