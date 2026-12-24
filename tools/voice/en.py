import sys,json,os,time,hashlib,numpy as np,mlx.core as mx,soundfile as sf
from mlx_audio.tts import load
from direct import *
a=sys.argv; mode=a[1]; m=load('mlx-community/VoxCPM2-8bit'); t0=time.time(); mx.set_cache_limit(400<<20)
def go(f,text,seed,**k):
    mx.random.seed(seed); r=next(m.generate(text=text,**k)); x=np.array(r.audio,dtype=np.float32).reshape(-1); sf.write(f,x,r.sample_rate); mx.clear_cache(); print(f,round(len(x)/r.sample_rate,1),'s at',round(time.time()-t0),flush=True)
if mode=='cast': # auditions: who shall play it
    os.makedirs('cast',exist_ok=True); T={'k':"I had a boy in that school. He sat by the door. He never asked me anything either. I have had a lot of nights to think about it.",'t':"Good evening. There is a form on the desk. It is a very short form. As you wish. It is your new year.",'n':"In the square forty figures turn round, one after another, and for the first time in ten years look in the right direction."}
    for w in a[2]:
        for s in range(int(a[3]),int(a[4])): go(f'cast/{w}{s}.wav',T[w],s,instruct=WHO[w],inference_timesteps=16)
