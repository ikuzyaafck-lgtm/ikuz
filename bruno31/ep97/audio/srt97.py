# SRT from the word timeline: cues = sentences (split further at ~84 chars), 2 lines max, German text as spoken.
import json, re, sys, textwrap
TL = json.load(open(sys.argv[1])); out = []
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)) % 1000:03d}"
for l in TL['lines']:
    cur = []
    for w in l['words']:
        cur.append(w)
        txt = ' '.join(x['w'] for x in cur)
        if re.search(r'[.!?…:]["“”]?$', w['w']) or len(txt) > 80:
            out.append((cur[0]['s'], cur[-1]['e'], txt)); cur = []
    if cur: out.append((cur[0]['s'], cur[-1]['e'], ' '.join(x['w'] for x in cur)))
with open(sys.argv[2], 'w') as f:
    for i, (a, b, t) in enumerate(out):
        nb = out[i + 1][0] if i + 1 < len(out) else b + 2
        b2 = min(max(b + .25, a + 1.0), nb - .05)
        f.write(f"{i+1}\n{ts(a)} --> {ts(b2)}\n" + '\n'.join(textwrap.wrap(t, 42)[:3]) + "\n\n")
print(len(out), 'cues')
