# The Czech voices: Pocket TTS with the Czech model (CC BY 4.0). DUB=<work folder> python tools/dubcs.py <folder for takes> <seeds> [line|line]
# The lines come from LIST=list.json node tools/dub.mjs x cs; tools/dubpack.mjs packs the result.
import json, sys, glob, hashlib, time, os, numpy as np, torch, scipy.signal as ss, scipy.io.wavfile as wf
from pocket_tts import TTSModel
SP=os.environ['DUB']+'/'; torch.set_num_threads(2); out=sys.argv[1]; seeds=[int(x) for x in sys.argv[2].split(',')]; only=sys.argv[3].split('|') if len(sys.argv)>3 else None
os.makedirs(out,exist_ok=True)
m=TTSModel.load_model(config=glob.glob(SP+'pk/hf/hub/models--vvo*/snapshots/*/')[0]+'czech.yaml',temp=.6,sampler_decode_steps=4)
H=json.load(open(SP+'z3/dub/heard-cs.json')); P={}
for f in glob.glob(SP+'z3/dub/takes-cs/*.json'):
    q=json.load(open(f)); h=H.get(f[-17:-5])
    if h and h['wrong']<.03 and q['secs']>5: P.setdefault(q['who'],[]).append((q['mood'],abs(q['secs']-11),f[:-5]))
REL={'afraid':['afraid','urgent','uneasy'],'urgent':['urgent','afraid'],'hush':['hush','guilt'],'broken':['broken','guilt','sad'],'sad':['sad','guilt'],'guilt':['guilt','broken'],'firm':['guilt','work'],'awe':['work'],'uneasy':['uneasy','work'],'work':['work','uneasy'],'grave':['grave','tale'],'tale':['tale','grave'],'warm':['warm','tale'],'cold':['cold']}
S={}
def state(who,mood):
    f=SP+'z3/dub/takes-cs/'+{'k':'e51e0ff12653','n':'eb68507b0ce0','t':'a0ef4c30c561'}[who] # one sample for a person: with one for each mood he turned into somebody else
    if f not in S:
        x=np.fromfile(f+'.f32',dtype=np.float32); x=x/np.abs(x).max()*.7; w=SP+f'pk/prompt{sys.argv[2]}.wav'; wf.write(w,44100,(x*32767).astype(np.int16)); S[f]=m.get_state_for_audio_prompt(w)
    return S[f]
import re
def trim(a):
    k=np.where(np.abs(a)>.005)[0]
    if len(k)<4000: return np.zeros(9000,np.float32)
    a=a[max(0,k[0]-3500):k[-1]+5000].copy(); f=500; a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); return a
# how each mood is played: speed, pitch, length of the pauses, how freely the model may act
MOODS={'work':(1.0,1.0,1.0,.5),'uneasy':(.98,1.0,1.25,.6),'afraid':(1.06,1.035,1.1,.8),'urgent':(1.12,1.045,.55,.75),'hush':(.92,.98,1.5,.55),'sad':(.9,.97,1.6,.65),'guilt':(.91,.965,1.7,.65),'broken':(.86,.955,2.0,.75),'awe':(.95,1.02,1.4,.65),'cold':(.95,.97,1.35,.4),'tale':(.97,1.0,1.3,.55),'grave':(.92,.97,1.6,.55),'warm':(.97,1.015,1.3,.65),'firm':(.93,.975,1.6,.5)}
def stretch(x,r): # WSOLA: r>1 = faster, the pitch stays
    if abs(r-1)<.005: return x
    W,Hs,S=1764,882,500; w=np.hanning(W).astype(np.float32); n=int(len(x)/r); o=np.zeros(n+W*2,np.float32); q=np.zeros(n+W*2,np.float32); x=np.concatenate([np.zeros(S,np.float32),x,np.zeros(W*3,np.float32)]); pos=S; k=0
    while k<n:
        o[k:k+W]+=x[pos:pos+W]*w; q[k:k+W]+=w; k+=Hs; nxt=x[pos+Hs:pos+Hs+W]; c=int(k*r)+S; a,b=max(0,c-S),min(len(x)-W,c+S)
        if b<=a or len(nxt)<W: break
        pos=a+int(np.argmax(ss.fftconvolve(x[a:b+W],nxt[::-1],'valid')))
    return (o/np.maximum(q,.05))[:n]
def play(a,mood):
    sp,pi,_,_=MOODS[mood]; b=ss.resample(a,int(len(a)/pi)).astype(np.float32); return stretch(b,sp/pi)
def speak(l,t,sd): # sentence by sentence; one that comes out too short or too long has lost or added words and is said again
    parts=[]
    for w in re.split(r'(?<=[.!?…])\s+',t):
        if w=='...':
            if parts: parts[-1][1]=.75
            continue
        if parts and len(parts[-1][0])<7 and parts[-1][1]<.5: parts[-1][0]+=' '+w
        else: parts.append([w,.32])
    o=[]; m.temp=MOODS[l['mood']][3]; pz=MOODS[l['mood']][2]
    for n,(w,p) in enumerate(parts):
        best=None; c=len(re.sub(r'\W','',w))
        for k in range(10):
            torch.manual_seed(sd*1000+n*50+k); a=trim(ss.resample_poly(m.generate_audio(state(l['who'],l['mood']),w).numpy().astype(np.float32),147,80).astype(np.float32)); r=c/(len(a)/44100-.2); e=max(0,9.5-r,r-16.5) if c>12 else max(0,5-r,r-16)
            if best is None or e<best[0]: best=(e,a,r)
            if e==0: break
        if best[0]>1: print('   ? ',round(best[2],1),w[:60],flush=True)
        o+=[play(best[1],l['mood']),np.zeros(int(44100*p*pz),np.float32)]
    return np.concatenate(o[:-1])
t0=time.time(); tot=0
for sd in seeds:
    for l in json.load(open(SP+'pk/list.json')):
        if only and not any(l['text'].startswith(o) for o in only): continue
        i=hashlib.md5(f"{l['who']}|{l['text']}|{l['mood']}|{sd}".encode()).hexdigest()[:12]
        if os.path.exists(f'{out}/{i}.json'): continue
        t=l['say'].strip(); a=speak(l,t,sd); a.astype('<f4').tofile(f'{out}/{i}.f32')
        json.dump(dict(who=l['who'],key=l['key'],text=l['text'],said=[['cs',t]],mood=l['mood'],seed=sd,secs=round(len(a)/44100,2)),open(f'{out}/{i}.json','w'),ensure_ascii=False); tot+=len(a)/44100
        print(l['who'],l['mood'],round(len(a)/44100,1),'s  at',round(time.time()-t0),t[:50],flush=True)
print('DONE',round(tot))
