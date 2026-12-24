# python entakes.py seeds(1,2,3) : every English line, directed, in the chosen voices
import sys; A=sys.argv[:]; sys.argv=['x','none']
exec(open('en.py').read())
import json,re; os.makedirs('en',exist_ok=True); REF=json.load(open('ref-en.json')); E=json.load(open('en.json'))
R=[('Anežka Vránová','Anezhka Vrahnovah'),('Jan Kolář','Yahn Kollarsh'),('Hloohov','Hlookhov')]
for s in A[1].split(','):
    for i,l in enumerate(E):
        f=f'en/{i:02d}-{s}.wav'
        if os.path.exists(f) or (len(A)>2 and str(i) not in A[2].split(',')): continue
        t=l['say']
        for a,b in R: t=t.replace(a,b)
        t=re.sub(r'\s*\.\.\.\s+(?=[A-Z])',' ... ',t); go(f,t,int(s)*100+i,instruct=style(l),ref_audio=REF[l['who']],inference_timesteps=20)
