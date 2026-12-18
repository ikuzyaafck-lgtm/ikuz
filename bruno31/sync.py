import json
caps={}
for l in open('lines'):
 if len(l.strip())==1:
    k=l.strip();caps[k]=[];continue
 a,m=l.strip().split(' ',1);m,b=m.rsplit(' ',1);a,b=float(a),float(b)
 if a>dict(S=55.96,G=59.3,K=61.9)[k]:a+=1.15;b+=1.15
 wt=lambda w:len(w)**.78 if w!='1.847' else 12
 d=(b-a)/sum(map(wt,m.replace('|',' ').split()))
 for s in m.split('|'):
    row=dict(start=a,list=[])
    for w in s.split():
        z=a+d*wt(w);row['list'].append(dict(a=a,b=z,word=w));a=z
    row['end']=a;caps[k].append(row)
json.dump(caps,open('caps.json','w'))
def ts(t):
 n=round(t*1000);return '00:%02d:%02d,%03d'%(n//60000,n//1000%60,n%1000)
for k,name in zip('SGK',['Schritte','Gefahr','Kartoffel']):
 with open(name+'_V2.srt','w') as f:
    for i,r in enumerate(caps[k]):print(i+1,ts(r['start'])+' --> '+ts(r['end']),' '.join(w['word'] for w in r['list']),'',sep='\n',file=f)
