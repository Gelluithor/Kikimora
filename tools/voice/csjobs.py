# python csjobs.py seeds out.json [lines] : a Czech line takes the voice and the feeling from the English performance of the same line
import sys,json,os,numpy as np,soundfile as sf,scipy.signal as ss
C=json.load(open('cs.json')); E=json.load(open('en.json')); B=json.load(open('en-best.json')); REF=json.load(open('ref-en.json')); os.makedirs('feel',exist_ok=True); only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(C)); J=[]
assert [c['who'] for c in C]==[e['who'] for e in E]
for i in only:
    c=C[i]; w=f'feel/{i:02d}.wav'
    if not os.path.exists(w):
        x,sr=sf.read(B[str(i)]['f'],dtype='float32'); y,s2=sf.read(REF[c['who']],dtype='float32'); assert sr==s2
        g=lambda a:a/np.abs(a).max()*.6
        if len(x)/sr<7: x=np.concatenate([g(y),np.zeros(sr//3,np.float32),g(x)]) # a short line alone would not hold the voice
        sf.write(w,g(x),sr)
    for s in sys.argv[1].split(','): J.append(dict(id=f'{i:02d}-{s}',text=c['say'],ref=f'feel/{i:02d}.npy',seed=int(s)*100+i,temp=[1.2,1.5,1.35][int(s)%3]))
json.dump(sorted(J,key=lambda j:j['id'][3:]),open(sys.argv[2],'w'),ensure_ascii=False); print(len(J))
