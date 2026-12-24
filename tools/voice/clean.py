# python clean.py lines.json recording.wav out : a second, stricter way than live.py, for a voice that is heard bare (the narrator): smacks and mouse clicks out, silence between words really silent, no hiss on top
# "join":{"62":{"cut":s,"parts":[[from,to,gain,speed],...],"to":s}} in lines.json mends a word the recording lost, out of the same person's other words
import sys,json,os,numpy as np,soundfile as sf,scipy.signal as ss
C=json.load(open(sys.argv[1])); J=C.pop('join',{}); C.pop('tone',None); x,sr=sf.read(sys.argv[2],dtype='float64'); x=x.mean(1) if x.ndim>1 else x; O=sys.argv[3]; os.makedirs(O,exist_ok=True)
F=lambda t,f,v,n=4:ss.sosfiltfilt(ss.butter(n,f,t,fs=sr,output='sos'),v); db=lambda v:20*np.log10(np.maximum(v,1e-9)); W=sr//1000
rms=lambda v,w:np.sqrt(np.maximum(np.convolve(v*v,np.ones(w)/w,'same'),0))[W//2::W] # one value for every millisecond
def fill(y,a,b,n=36,c=900): # what was there before the click, guessed from the sound on both sides
    l,r=y[a-c:a],y[b:b+c]; m=b-a
    def ahead(s):
        w=s*np.hanning(2*len(s))[:len(s)]; k=np.correlate(w,w,'full')[len(w)-1:len(w)+n]; k[0]=k[0]*1.0005+1e-14; from scipy.linalg import solve_toeplitz; p=solve_toeplitz(k[:n],k[1:n+1]); h=list(s[-n:])
        for _ in range(m): h.append(float(np.dot(p,h[-1:-n-1:-1])))
        return np.array(h[n:])
    t=(np.arange(m)+.5)/m; y[a:b]=ahead(l)*np.cos(t*np.pi/2)**2+ahead(r[::-1])[::-1]*np.sin(t*np.pi/2)**2
x=F('hp',75,x,3); n1=0
H=db(rms(F('hp',2500,x),W)); V=db(rms(F('bp',[110,1500],x),W*12)); speech=np.percentile(V,90); T=len(V); bg=ss.medfilt(H,61); i=40
while i<T-60:
    if H[i]<bg[i]+13: i+=1; continue
    j=i
    while j<T-60 and H[j]>bg[j]+7: j+=1
    before,after=V[max(0,i-32):i-12],V[j+12:j+32]; quiet=speech-26
    if j-i<=12 and before.max()<quiet and after.max()<quiet: fill(x,(i-1)*W,(j+1)*W); n1+=1                 # alone in a pause; inside a word they stay, mending them there hurts the voice
    i=j+1
# the room: a smooth gain (decision-directed), so that nothing twitters
N=2048; h=512; f,t,Z=ss.stft(x,sr,nperseg=N,noverlap=N-h); P=np.abs(Z)**2; q=P.sum(0); noise=np.median(P[:,q<np.percentile(q,15)],1)*1.6; g=np.ones_like(P); xi=np.ones(P.shape[0])
for k in range(P.shape[1]):
    ga=P[:,k]/noise; xi=.96*xi+.04*np.maximum(ga-1,0) if k and P[:,k].sum()<4*noise.sum() else .55*xi+.45*np.maximum(ga-1,0); w=np.maximum(xi/(1+xi),.3); g[:,k]=w; xi=w*w*ga
g=ss.convolve2d(g,np.ones((3,3))/9,mode='same',boundary='symm'); _,y=ss.istft(Z*g,sr,nperseg=N,noverlap=N-h); y=y[:len(x)]
# between the words: only what lasts opens the door
V=db(rms(F('bp',[110,1500],y),W*12)); U=db(rms(F('hp',3000,y),W*12)); on=(V>speech-34)|(U>speech-40)
def runs(m,v): e=np.flatnonzero(np.diff(np.r_[0,m==v,0])); return e.reshape(-1,2)
for a,b in runs(on,True):
    if b-a<28: on[a:b]=False
for a,b in runs(on,False):
    if b-a<130: on[a:b]=True
G=np.zeros(len(on))
for a,b in runs(on,True): G[max(0,a-35):b+70]=1
G=np.convolve(np.pad(G,30,'edge'),np.hanning(61)/np.hanning(61).sum(),'valid'); y=y*np.interp(np.arange(len(y)),np.arange(len(G))*W+W/2,.004+.996*G)
def bell(v,f0,d,Q): A=10**(d/40); w=2*np.pi*f0/sr; a=np.sin(w)/(2*Q); return ss.filtfilt([1+a*A,-2*np.cos(w),1-a*A],[1+a/A,-2*np.cos(w),1-a/A],v)
y=bell(bell(bell(y,170,-1.5,.8),2700,2.2,.7),420,-1,1); lo=F('lp',4500,y,2); hi=y-lo; env=lambda v,c:np.maximum(F('lp',c,np.abs(v),1),1e-7); r=env(lo,3); r=np.maximum(r,np.percentile(r,60)); y=lo+hi*np.minimum(1,(.24*r/env(hi,40))**.85); y=F('lp',9500,y,2) # hissing s, and the air above the voice
for i,(a,b) in C.items():
    s=y[int(a*sr):int(b*sr)].copy()
    if i in J:
        o=J[i]; s=y[int(a*sr):int(o['cut']*sr)].copy(); fd=int(sr*.012)
        for p,q_,gain,sp in o['parts']:
            z=y[int(p*sr):int(q_*sr)]; z=np.interp(np.arange(0,len(z)-1,sp),np.arange(len(z)),z)*gain; k=np.sin(np.linspace(0,np.pi/2,fd)); best=max(range(0,int(sr*.008)),key=lambda d:np.dot(s[-fd:],z[d:d+fd])/(np.linalg.norm(z[d:d+fd])+1e-9)); z=z[best:]; s=np.r_[s[:-fd],s[-fd:]*k[::-1]**2+z[:fd]*k**2,z[fd:]]
        s=np.r_[s,y[int(o['to']*sr):int(b*sr)]]
    k=int(sr*.03); s[:k]*=np.linspace(0,1,k); s[-k:]*=np.linspace(1,0,k); sf.write(f'{O}/{int(i):02d}-live.wav',s/np.abs(s).max()*.7,sr)
print('clicks removed in pauses',n1)
