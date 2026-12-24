# python judge.py cs|en folder : measures every new take, keeps results in <folder>.json
import sys,json,os,glob,re
from num2words import num2words
from ears import hear,wer
from who import emb
lang,d=sys.argv[1:3]; L=json.load(open(lang+'.json')); REF=json.load(open(f'ref-{lang}.json')); RE={w:emb(f) for w,f in REF.items()}; P=d+'-takes.json'; H=json.load(open(P)) if os.path.exists(P) else {}
def words(s):
    s=re.sub(r'\b(1140|1 na 40)\b','41',s); s=re.sub(r'(\d+)(st|nd|rd|th)\b',r'\1',s)
    def one(m):
        n=int(m[0]); return ' '+(num2words(n,lang=lang,to='year') if 1900<n<2000 and lang=='en' else num2words(n//100,lang=lang)+' set '+num2words(n%100,lang=lang) if 1900<n<2000 else num2words(n,lang=lang))+' '
    return re.sub(r'\d+',one,s).replace('-',' ')
n=0
for f in sorted(glob.glob(d+'/*.wav')):
    if f in H: continue
    l=L[int(os.path.basename(f)[:2])]; o=hear(f,lang,l['say']); o['wrong']=round(min(wer(words(t),words(o['heard'])) for t in (l['say'],l['text'])),3); o['sim']=round(float(RE[l['who']]@emb(f)),2); o['i']=int(os.path.basename(f)[:2]); o['who']=l['who']; o['mood']=l['mood']; H[f]=o; n+=1
    if n%20==0: json.dump(H,open(P,'w'),ensure_ascii=False)
json.dump(H,open(P,'w'),ensure_ascii=False)
def score(o): c=o['cps']; return 14*o['wrong']-.8*o['mos']-1.5*min(o['sim'],.75)-1*o['lang']-.05*min(o['span'],11)+.25*max(0,6.5-c)+.25*max(0,c-15)
B={}
for o in H.values():
    o['s']=round(score(o),2); b=B.get(o['i'])
    if b is None or o['s']<b['s']: B[o['i']]=o
json.dump(B,open(d+'-best.json','w'),ensure_ascii=False)
for w in 'ktn':
    r=[o for o in B.values() if o['who']==w]
    if r: print(w,len(r),{q:round(sum(o[q] for o in r)/len(r),2) for q in ['mos','lang','wrong','span','cps','sim']})
for i in sorted(B):
    o=B[i]
    if o['wrong']>.03 or o['mos']<3 or o['sim']<.5: print(i,o['mood'],{k:o[k] for k in ['f','wrong','mos','sim','lang','secs']},'|',L[i]['say'],'|',o['heard'])
