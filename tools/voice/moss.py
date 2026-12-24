# speaks into codes: python moss.py jobs.json out ; a job is {id,text,ref(npy or null),lang,seed,instruction,temp}
import sys,json,os,time,numpy as np,mlx.core as mx
from mlx_audio.tts import load
from mlx_audio.tts.models.moss_tts.moss_tts import Model
class Got(Exception): pass
def keep(self,outputs,*,source=None):
    s,g=outputs[0]; a=np.array(g[:,1:]); a=a[~np.all(a==self.config.audio_pad_code,axis=1)]; self.got=a; raise Got()
Model._decode_generated_audio=keep
m=load(os.environ.get('M','mlx-community/MOSS-TTS-Local-Transformer-v1.5-4bit'),lazy=True); mx.set_cache_limit(400<<20); out=sys.argv[2]; os.makedirs(out,exist_ok=True); t=time.time(); J=json.load(open(sys.argv[1])); n=0
for j in J:
    f=f"{out}/{j['id']}.npy"
    if os.path.exists(f): continue
    mx.random.seed(j['seed']); r=j.get('ref'); T=j['text']
    try: next(m.generate(text=T,language=j.get('lang','Czech'),instruction=j.get('instruction'),prompt_audio_codes=mx.array(np.load(r).astype(np.int32)) if r else None,audio_temperature=j.get('temp',1.7),max_tokens=int(60+len(T)*1.9)))
    except Got: pass
    np.save(f,m.got.astype(np.int16)); n+=len(m.got)/12.5; mx.clear_cache(); print(j['id'],round(len(m.got)/12.5,1),'s  total',round(n),'at',round(time.time()-t),flush=True)
