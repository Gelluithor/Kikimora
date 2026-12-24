# python codec.py enc a.wav b.wav -> a.npy ; python codec.py dec folder -> every .npy without .wav becomes .wav
import sys,glob,os,time,numpy as np,mlx.core as mx,soundfile as sf
from mlx_audio.codec import MossAudioTokenizer
c=MossAudioTokenizer.from_pretrained('mlx-community/MOSS-Audio-Tokenizer-v2-bf16'); t=time.time(); mx.set_cache_limit(300<<20)
if sys.argv[1]=='enc':
    for f in sys.argv[2:]: a=np.array(c.encode_audio(f,num_quantizers=12)); np.save(f[:-4]+'.npy',a.astype(np.int16)); print(f,a.shape,flush=True)
else:
    for f in sorted(glob.glob(sys.argv[2]+'/*.npy')):
        w=f[:-4]+'.wav'
        if os.path.exists(w): continue
        x=np.array(c.decode_audio_codes(np.load(f).astype(np.int32),num_quantizers=12),dtype=np.float32); x=x.mean(1) if x.ndim>1 else x; sf.write(w,x,48000); mx.clear_cache()
    print('decoded at',round(time.time()-t))
