# SRT from <EP>/audio/vo_final.json sentences (max 2 lines × 42 chars, long sentences split at words). usage: python3 -I srt.py <EP> <out.srt>
import json, sys, re
d = json.load(open(sys.argv[1] + '/audio/vo_final.json'))
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02}:{m:02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}'
cues = []
for s in d['segs']:
    ws = s['w']; cur = []
    for w in ws:
        cur.append(w)
        if len(' '.join(x[2] for x in cur)) > 78: cues.append(cur[:-1]); cur = [w]
    if cur: cues.append(cur)
out = []
for i, c in enumerate(cues):
    txt = ' '.join(x[2] for x in c).replace(' ,', ','); txt = re.sub(r'(\d) \.(\d)', r'\1.\2', txt)
    if len(txt) > 42:
        k = txt.rfind(' ', 0, len(txt) // 2 + 8); txt = txt[:k] + '\n' + txt[k + 1:]
    a = c[0][0]; b = max(c[-1][1] + .25, a + .8)
    if i + 1 < len(cues): b = min(b, cues[i + 1][0][0] - .02)
    out.append(f'{i+1}\n{ts(a)} --> {ts(b)}\n{txt}\n')
open(sys.argv[2], 'w').write('\n'.join(out)); print(len(out), 'cues')
