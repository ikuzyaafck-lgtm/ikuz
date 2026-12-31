# SRT with the EXACT script text (Ben + Lena files from SCENARIOS/PAKET), timed by aligning the script words to the
# ASR word times in <EP>/audio/vo_final.json. Cues = script sentences (long ones split at words, ≤ 78 chars, 2 lines ≤ 42).
# usage: python3 -I srt_script.py T1|T2|T3|FB <out.srt>
import sys, json, re, difflib
EP, OUT = sys.argv[1], sys.argv[2]; P = '/home/user/bruno31/SCENARIOS/PAKET'
D = {'T1': 'epNB/e1', 'T2': 'epNB/e2', 'T3': 'epNB/e3', 'FB': 'epFB/full'}[EP]
BENTXT = {'T1': 'VO_2_Nachbar_Teil1_THOMAS_BEN.txt', 'T2': 'VO_3_Nachbar_Teil2_THOMAS_BEN.txt', 'T3': 'VO_4_Nachbar_Teil3_THOMAS_BEN.txt', 'FB': 'VO_1_Fussball_BEN_V2.txt'}[EP]
LENATXT = {'T1': 'VO_2_Nachbar_Teil1_LENA.txt', 'T2': 'VO_3_Nachbar_Teil2_LENA.txt', 'T3': 'VO_4_Nachbar_Teil3_LENA.txt'}.get(EP)
NUM = {'null':'0','eins':'1','zwei':'2','drei':'3','vier':'4','fünf':'5','sechs':'6','sieben':'7','acht':'8','neun':'9','zehn':'10','elf':'11','zwölf':'12','dreizehn':'13','zwanzig':'20','dreißig':'30','vierzig':'40','fünfzig':'50','hundert':'100','tausend':'1000'}
norm = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower().replace('kasino', 'casino'))
d = json.load(open(f'/home/user/bruno31/{D}/audio/vo_final.json'))
def script_tokens(text):
    text = re.sub(r'\[[^\]]*\]', ' ', text); return [t for t in text.split() if norm(t)]
def align(tokens, W):
    """time for every script token from ASR words W=[[s,e,word]] (unmatched: interpolated)"""
    a = [norm(t) for t in tokens]; b = [norm(w[2]) for w in W]; tm = [None] * len(tokens)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for q in range(blk.size): tm[blk.a + q] = (W[blk.b + q][0], W[blk.b + q][1])
    # unmatched runs: spread between neighbours
    i = 0
    while i < len(tm):
        if tm[i] is None:
            j = i
            while j < len(tm) and tm[j] is None: j += 1
            s = tm[i - 1][1] if i else (W[0][0] if W else 0); e = tm[j][0] if j < len(tm) else (W[-1][1] if W else s + .5)
            n = j - i; step = max(e - s, .05 * n) / n
            for k in range(n): tm[i + k] = (s + k * step, s + (k + 1) * step)
            i = j
        else: i += 1
    return tm
ben_W = [w for s in d['segs'] if s['who'] == 'ben' for w in s['w']]
ben_tok = script_tokens(open(f'{P}/{BENTXT}').read())
items = []   # (token, start, end)
for t, (s, e) in zip(ben_tok, align(ben_tok, ben_W)): items.append((t, s, e))
if LENATXT:
    raw = open(f'{P}/{LENATXT}').read(); lines = re.findall(r'L\d+\s+\(после фразы Бена:.*?\)\s*\n>> (.*)', raw)
    lsegs = [s for s in d['segs'] if s['who'] == 'lena']
    lena_tok = []
    for ln in lines: lena_tok += script_tokens(ln)
    lw = [w for s in lsegs for w in s['w']]
    for t, (s, e) in zip(lena_tok, align(lena_tok, lw)): items.append((t, s, e, 'L'))
items.sort(key=lambda x: x[1])
# sentences
cues, cur = [], []
for it in items:
    if cur and (len(it) == 4) != (len(cur[-1]) == 4): cues.append(cur); cur = []   # speaker change
    cur.append(it)
    txt = ' '.join(x[0] for x in cur)
    if re.search(r'[.!?…]["»“]?$', it[0]) or len(txt) > 70: cues.append(cur); cur = []
if cur: cues.append(cur)
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02}:{m:02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}'
out = []
for i, c in enumerate(cues):
    txt = ' '.join(x[0] for x in c)
    if len(txt) > 42: k = txt.rfind(' ', 0, len(txt) // 2 + 8); txt = txt[:k] + '\n' + txt[k + 1:]
    a = c[0][1]; b = max(c[-1][2] + .3, a + .9)
    if i + 1 < len(cues): b = min(b, cues[i + 1][0][1] - .02)
    out.append(f'{i+1}\n{ts(a)} --> {ts(b)}\n{txt}\n')
open(OUT, 'w').write('\n'.join(out)); print(len(out), 'cues', 'ben tokens', len(ben_tok), 'asr', len(ben_W))
