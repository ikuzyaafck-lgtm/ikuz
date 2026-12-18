# vo/layout.json + src/shared/vo.json -> bruno31/ep97/timeline.json  (lines with global start/end and word times)
import json
L=json.load(open('scripts/lines_de.json')); lay=json.load(open('vo/layout.json')); W=json.load(open('src/shared/vo.json'))['words']
out={'end':lay['end'],'lines':[]}
for (lid,st,txt),s,e in zip(L,lay['starts'],lay['ends']):
    out['lines'].append({'id':lid,'set':st,'s':s,'e':e,'words':[{'w':w['w'],'s':w['s'],'e':w['e']} for w in W if w['line']==lid]})
json.dump(out,open('/home/user/bruno31/ep97/timeline.json','w'),ensure_ascii=False,indent=0)
print('timeline',len(out['lines']),'lines, end',out['end'])
