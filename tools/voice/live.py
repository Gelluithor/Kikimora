# python live.py lines.json recording.wav out : a long recording by a living actor -> one clean file per line (out/NN-live.wav); lines.json = {"37":[from,to],...} in seconds, and if the microphone needs it "tone":{"60":-8,...} = dB at a frequency
import sys,json,os,numpy as np,soundfile as sf,scipy.signal as ss
C=json.load(open(sys.argv[1])); T=C.pop('tone',None); x,sr=sf.read(sys.argv[2],dtype='float32'); x=x.mean(1) if x.ndim>1 else x; O=sys.argv[3]; os.makedirs(O,exist_ok=True)
x=ss.sosfiltfilt(ss.butter(3,75,'hp',fs=sr,output='sos'),x); N=2048; H=512; f,t,Z=ss.stft(x,sr,nperseg=N,noverlap=N-H); P=np.abs(Z)**2
q=P.sum(0); quiet=q<np.percentile(q,12); noise=P[:,quiet].mean(1,keepdims=True) # the room itself, from the silences between the lines
S=ss.convolve2d(P,np.ones((3,5))/15,mode='same',boundary='symm'); g=np.sqrt(np.maximum(0,1-1.6*noise/np.maximum(S,1e-20))); g=np.maximum(g,.22) # at most 13 dB quieter: more would make the voice watery
g=ss.convolve2d(g,np.ones((3,3))/9,mode='same',boundary='symm'); _,y=ss.istft(Z*g,sr,nperseg=N,noverlap=N-H); y=y[:len(x)]
def bell(x,f0,db,Q): # one band of an equaliser
    A=10**(db/40); w=2*np.pi*f0/sr; a=np.sin(w)/(2*Q); return ss.filtfilt(*[np.array(v)/(1+a/A) for v in ([1+a*A,-2*np.cos(w),1-a*A],[1+a/A,-2*np.cos(w),1-a/A])],x)
def deess(x): # a phone close to the mouth hisses: whatever above 5 kHz sticks out from the voice under it is turned down
    lo=ss.sosfiltfilt(ss.butter(2,5000,'lp',fs=sr,output='sos'),x); hi=x-lo; env=lambda v,c:np.maximum(ss.sosfiltfilt(ss.butter(1,c,'lp',fs=sr,output='sos'),np.abs(v)),1e-6); r=env(lo,3); r=np.maximum(r,np.percentile(r,60)); return lo+hi*np.minimum(1,(.22*r/env(hi,40))**.8)
if T: # a curve of its own
    q=np.r_[0,np.geomspace(20,sr/2,400)]; k=sorted((float(a),b) for a,b in T.items()); g=np.interp(np.log(np.maximum(q,1)),np.log([a for a,_ in k]),[b for _,b in k]); g=np.convolve(np.pad(g,12,'edge'),np.hanning(25)/np.hanning(25).sum(),'valid'); y=ss.fftconvolve(y,ss.firwin2(4095,q,10**(g/20),fs=sr),'same')
else: y=bell(bell(bell(y,170,-1.5,.8),2700,3,.7),420,-1,1)
y=deess(y) # bell works twice (there and back), so these are half values
for i,(a,b) in C.items():
    s=y[int(a*sr):int(b*sr)].copy(); k=int(sr*.03); s[:k]*=np.linspace(0,1,k); s[-k:]*=np.linspace(1,0,k); sf.write(f'{O}/{int(i):02d}-live.wav',s/np.abs(s).max()*.7,sr)
