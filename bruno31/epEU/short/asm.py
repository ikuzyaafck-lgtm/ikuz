# Short VO: trim edge silence + shrink long inner pauses, same loudness per line, gaps between lines, whisper words.
# usage: python3 -I asm.py  (in epEU/short) → vo.wav, vo.json {lines:[{id,s,e,text,words:[{w,s,e}]}], end}
import json, subprocess, glob, re, numpy as np
from faster_whisper import WhisperModel
SR = 44100; GAP = {'s_wake': .25, 'default': .12, 's_cta': .35}
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def trim(x, thr=38, inner=.22):
    hop = int(.01 * SR); n = len(x) // hop
    db = 20 * np.log10(np.array([np.sqrt((x[i*hop:(i+1)*hop] ** 2).mean()) + 1e-9 for i in range(n)])); sil = db < db.max() - thr
    nz = np.where(~sil)[0]; a, b = max(0, nz[0] - 3), min(n, nz[-1] + 8)
    out, i = [], a; j = a
    while j < b:
        if sil[j]:
            k = j
            while k < b and sil[k]: k += 1
            if (k - j) * .01 > inner: out.append(x[i*hop:(j + int(inner*50))*hop]); i = k - int(inner*50)
            j = k
        else: j += 1
    out.append(x[i*hop:b*hop]); return np.concatenate(out)
def lnorm(y, target=-20.0):
    hop = int(.02 * SR); fr = np.array([np.sqrt((y[i:i+hop] ** 2).mean() + 1e-12) for i in range(0, len(y) - hop, hop)])
    act = fr[fr > fr.max() * .1]; return y * (10 ** (target / 20) / np.sqrt((act ** 2).mean()))
L = json.load(open('lines.json')); m = WhisperModel('small', compute_type='int8')
pieces, meta, t = [], [], 0.0
for lid, _, text in L:
    f = sorted(glob.glob(f'vo/*_{lid}_t*.mp3'))[-1]; y = lnorm(trim(load(f)))
    if pieces: g = GAP.get(lid, GAP['default']); pieces.append(np.zeros(int(g * SR), np.float32)); t += g
    pieces.append(y); meta.append({'id': lid, 's': round(t, 3), 'e': round(t + len(y) / SR, 3), 'text': re.sub(r'\[[^]]*\]\s*', '', text), 'take': f}); t += len(y) / SR
tot = np.concatenate(pieces); pk = np.abs(tot).max(); tot = tot / pk * .89 if pk > .89 else tot
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', 'vo.wav'], input=tot.astype(np.float32).tobytes(), check=True)
a16 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'vo.wav', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
segs, _ = m.transcribe(a16, language='de', word_timestamps=True, initial_prompt=' '.join(x['text'] for x in meta))
W = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
for l in meta: l['words'] = [w for w in W if l['s'] - .05 <= (w['s'] + w['e']) / 2 <= l['e'] + .05]
json.dump({'end': round(t, 3), 'lines': meta}, open('vo.json', 'w'), indent=1, ensure_ascii=False)
for l in meta: print(f"{l['id']:9s} {l['s']:6.2f}-{l['e']:6.2f} | {l['text']}\n          → {' '.join(w['w'] for w in l['words'])}")
print('TOTAL', round(t, 2))
