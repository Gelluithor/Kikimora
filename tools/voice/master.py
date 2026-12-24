# python master.py cs|en : the chosen takes -> clean, even recordings in the form tools/dubpack.mjs reads
import sys,json,os,hashlib,numpy as np,soundfile as sf,scipy.signal as ss
g=sys.argv[1]; L=json.load(open(g+'.json')); B=json.load(open(f'{g}-best.json')); P=json.load(open('picks.json')).get(g,{}) if os.path.exists('picks.json') else {}; T=json.load(open(f'{g}-takes.json')); B.update({i:T[f] for i,f in P.items()}) # picks.json = chosen by hand
D=f'pack/z3/dub/takes-{g}'; os.makedirs(D,exist_ok=True); H={}
for f in os.listdir(D): os.remove(D+'/'+f)
SR=44100; tot=0
for i,l in enumerate(L):
    o=B[str(i)]; x,sr=sf.read(o['f'],dtype='float32'); x=x.mean(1) if x.ndim>1 else x; q=np.gcd(sr,SR); x=ss.resample_poly(x,SR//q,sr//q)
    x=ss.sosfiltfilt(ss.butter(2,65,'hp',fs=SR,output='sos'),x); x=x/np.abs(x).max()
    W=441; n=len(x)//W; e=np.sqrt((x[:n*W].reshape(n,W)**2).mean(1)+1e-12); e=np.convolve(e,np.ones(5)/5,'same'); hot=e>max(.008,np.percentile(e,95)*.035); k=np.where(hot)[0]; a,b=max(0,k[0]-6),min(n,k[-1]+18)
    keep=np.ones(n,bool); keep[:a]=0; keep[b:]=0; j=a # a pause longer than 1.1 s reads as a dropout on the radio
    while j<b:
        if hot[j]: j+=1; continue
        m=j
        while m<b and not hot[m]: m+=1
        if m-j>110 and m<b: keep[j+50:m-50]=0
        j=m
    seg=[]; j=0
    while j<n:
        if not keep[j]: j+=1; continue
        m=j
        while m<n and keep[m]: m+=1
        s=x[j*W:m*W].copy(); f=400; s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); seg.append(s); j=m
    y=np.concatenate(seg)
    lv=ss.sosfiltfilt(ss.butter(1,6,'lp',fs=SR,output='sos'),np.abs(y)); lv=np.maximum(lv,1e-4); r=np.percentile(lv,85); y=y*np.minimum(1.6,np.maximum(.55,(r/np.maximum(lv,r*.12))**.3)) # gentle levelling, whispers stay audible
    y=(y/np.abs(y).max()*.9).astype('<f4'); id=hashlib.md5((g+l['key']).encode()).hexdigest()[:12]; y.tofile(f'{D}/{id}.f32'); json.dump(dict(who=l['who'],key=l['key'],text=l['text'],mood=l['mood'],seed=1,secs=round(len(y)/SR,2)),open(f'{D}/{id}.json','w'),ensure_ascii=False); H[id]=dict(key=l['key'],text=l['text'],heard=o['heard'],wrong=o['wrong'],cps=o['cps'],span=o['span'],secs=len(y)/SR); tot+=len(y)/SR
json.dump(H,open(f'pack/z3/dub/heard-{g}.json','w'),ensure_ascii=False); print(g,len(H),round(tot),'s')
