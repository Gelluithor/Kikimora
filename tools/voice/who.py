import numpy as np,soundfile as sf,scipy.signal as ss,onnxruntime as ort,kaldi_native_fbank as k,sys
S=ort.InferenceSession('spk/m.onnx')
def emb(f):
    x,sr=sf.read(f,dtype='float32'); x=x.mean(1) if x.ndim>1 else x; g=np.gcd(sr,16000); y=ss.resample_poly(x,16000//g,sr//g).astype(np.float32); y=y/np.abs(y).max()*.7
    o=k.FbankOptions(); o.frame_opts.dither=0; o.frame_opts.window_type='hamming'; o.mel_opts.num_bins=80; o.frame_opts.samp_freq=16000; q=k.OnlineFbank(o); q.accept_waveform(16000,(y*32768).tolist()); q.input_finished(); F=np.stack([q.get_frame(i) for i in range(q.num_frames_ready)]).astype(np.float32); F-=F.mean(0); e=S.run(None,{S.get_inputs()[0].name:F[None]})[0].reshape(-1); return e/np.linalg.norm(e)
if __name__=='__main__':
    r=emb(sys.argv[1]); [print(f,round(float(r@emb(f)),2)) for f in sys.argv[2:]]
