# measures recordings: what is heard, how Czech/English it sounds, melody, naturalness. python ears.py lang files...
import sys,json,re,numpy as np,soundfile as sf,scipy.signal as ss,mlx_whisper,parselmouth,mlx.core as mx,glob,difflib,unicodedata
from mlx_whisper.load_models import load_model
from mlx_whisper.audio import log_mel_spectrogram,pad_or_trim
W='mlx-community/whisper-large-v3-turbo-q4'
from mlx_whisper.transcribe import ModelHolder
model=ModelHolder.get_model(W,mx.float16)
try:
    import onnxruntime as ort; O=ort.InferenceSession(glob.glob('utmos/*.onnx')[0]); IN=[i.name for i in O.get_inputs()]
except Exception as e: O=None
def norm(s): return re.sub(r'[^\w ]','',unicodedata.normalize('NFC',s.lower())).split()
def wer(a,b):
    a,b=''.join(norm(a)),''.join(norm(b)); d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/max(1,len(a))
def hear(f,lang,text=None):
    x,sr=sf.read(f,dtype='float32'); x=x.mean(1) if x.ndim>1 else x; g=np.gcd(sr,16000); y=ss.resample_poly(x,16000//g,sr//g).astype(np.float32); y=y/max(1e-6,np.abs(y).max())*.8
    mel=log_mel_spectrogram(pad_or_trim(mx.array(y)),n_mels=model.dims.n_mels).astype(mx.float16); _,p=model.detect_language(mel); r=mlx_whisper.transcribe(y,path_or_hf_repo=W,language=lang,temperature=0.,condition_on_previous_text=False)
    q=parselmouth.Sound(y.astype(np.float64),16000).to_pitch(.01,60,400).selected_array['frequency']; q=q[q>0]; st=12*np.log2(q/np.median(q)) if len(q)>10 else np.zeros(9)
    o=dict(f=f,secs=round(len(y)/16000,2),lang=round(float(p[lang]),2),f0=round(float(np.median(q)) if len(q) else 0),span=round(float(np.percentile(st,90)-np.percentile(st,10)),1),heard=r['text'].strip(),lp=round(float(np.mean([s['avg_logprob'] for s in r['segments']] or [-9])),2))
    if O is not None: v=O.run(None,{IN[0]:y[None]} if len(IN)==1 else {IN[0]:y[None],IN[1]:np.array([16000],dtype=np.int64)}); o['mos']=round(float(np.mean(v[0])),2)
    if text: o['wrong']=round(wer(text,o['heard']),3); o['cps']=round(len(''.join(norm(text)))/o['secs'],1)
    return o
if __name__=='__main__':
    for f in sys.argv[2:]: o=hear(f,sys.argv[1]); print({k:v for k,v in o.items()},flush=True)
