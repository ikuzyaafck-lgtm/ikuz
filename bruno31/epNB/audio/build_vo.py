# Build the final VO track of one episode: Ben's file + Lena's lines inserted after their anchor phrases + 1 s music pause
# after each of the 3 viewer questions. Word times from faster-whisper (asr.py). Output: <ep>/audio/vo.wav + vo_final.json
# usage: python3 -I build_vo.py EP   (EP = T1 | T2 | T3 | FB)
import sys, json, re, subprocess, difflib, numpy as np
EP = sys.argv[1]; H = '/home/user/bruno31/epNB/audio'; P = '/home/user/bruno31/SCENARIOS/PAKET'
OUTD = {'T1': '/home/user/bruno31/epNB/e1/audio', 'T2': '/home/user/bruno31/epNB/e2/audio', 'T3': '/home/user/bruno31/epNB/e3/audio', 'FB': '/home/user/bruno31/epFB/full/audio'}[EP]
BENTXT = {'T1': 'VO_2_Nachbar_Teil1_THOMAS_BEN.txt', 'T2': 'VO_3_Nachbar_Teil2_THOMAS_BEN.txt', 'T3': 'VO_4_Nachbar_Teil3_THOMAS_BEN.txt', 'FB': 'VO_1_Fussball_BEN.txt'}[EP]
LENATXT = {'T1': 'VO_2_Nachbar_Teil1_LENA.txt', 'T2': 'VO_3_Nachbar_Teil2_LENA.txt', 'T3': 'VO_4_Nachbar_Teil3_LENA.txt'}.get(EP)
QUESTIONS = {'T1': ['Was würdest du tun, wenn du in einem fremden Leben aufwachst – und alle dich hassen?', 'Hättest du ihm geglaubt – nach allem, was passiert ist?', 'Kein Kühlschrank. Kein Geld. Keine Frau. Wo fängst du an?'],
             'T2': ['Würdest du ganz unten anfangen – für jemanden, der dich verlassen hat?', 'Wie oft würdest du jemandem eine zweite Chance geben?', 'Was würdest du jetzt tun?'],
             'T3': ['Würdest du alles, was du hast, in den Traum eines anderen stecken?', 'Hättest du an ihrer Stelle noch einmal vertraut?', 'Was würdest du kochen, wenn alles auf dem Spiel steht?'],
             'FB': ['Würdest du die Wahrheit sagen – oder spielen, als ob nichts wäre?', 'Hättest du nach so einem Tag noch an dich geglaubt?', 'Würdest du gegen den Willen deines Trainers aufs Feld laufen?']}[EP]
SR = 48000; QPAUSE = 1.0; LPAD = 0.18
import os; os.makedirs(OUTD, exist_ok=True)
norm = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower().replace('kasino', 'casino'))
def words_of(text): return [norm(x) for x in re.sub(r'\[[^\]]*\]', ' ', text).split() if norm(x)]
def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def asr_words(f): return [w for s in json.load(open(f))['segs'] for w in s['w'] if norm(w[2])]
def find_end(W, phrase, start_idx):
    """index of the last ASR word of `phrase` (searching from start_idx, monotonic)"""
    pw = words_of(phrase); n = len(pw); best = (-1, None)
    hay = [norm(w[2]) for w in W]
    for i in range(start_idx, len(W)):
        seg = hay[i:i + n + 2]
        r = difflib.SequenceMatcher(None, pw, seg).ratio()
        if r > best[0] + 1e-9: best = (r, i)
        if r > .97: break
    r, i = best
    seg = hay[i:i + n + 2]; sm = difflib.SequenceMatcher(None, pw, seg)
    blocks = [b for b in sm.get_matching_blocks() if b.size]
    last = max((b.b + b.size - 1 for b in blocks), default=n - 1)
    lastA = max((b.a + b.size - 1 for b in blocks), default=n - 1)
    j = i + last
    for _ in range(4 if lastA < n - 1 else 0):   # anchor ends mid-sentence in the ASR (numbers as digits etc.): extend to the end of the sentence
        if re.search(r'[.!?…]$', W[j][2]) or j + 1 >= len(W): break
        j += 1
    return j, r
ben = load(f'{H}/src/{EP}_ben.mp3'); BW = asr_words(f'{H}/asr/{EP}_ben.json')
inserts = []   # (cut time in ben audio, kind, payload)
ptr = 0; report = []
# Lena lines
lena_clips = []
if LENATXT:
    raw = open(f'{P}/{LENATXT}').read()
    items = re.findall(r'L(\d+)\s+\(после фразы Бена: «(.*?)»\)\s*\n>> (.*)', raw)
    lena = load(f'{H}/src/{EP}_lena.mp3'); LW = asr_words(f'{H}/asr/{EP}_lena.json')
    # split Lena's words into the expected lines: sequence alignment on the concatenated word lists
    exp = [(k, words_of(line)) for k, _, line in items]; flat = []; owner = []
    for j, (_, ws) in enumerate(exp): flat += ws; owner += [j] * len(ws)
    hay = [norm(w[2]) for w in LW]; sm = difflib.SequenceMatcher(None, flat, hay, autojunk=False)
    wline = [None] * len(LW)
    for b in sm.get_matching_blocks():
        for q in range(b.size): wline[b.b + q] = owner[b.a + q]
    for i in range(len(LW)):   # fill unmatched words from neighbours
        if wline[i] is None: wline[i] = wline[i - 1] if i and wline[i - 1] is not None else next((x for x in wline[i:] if x is not None), 0)
    bounds = []
    for j in range(len(exp)):
        ix = [i for i in range(len(LW)) if wline[i] == j]
        if not ix: raise SystemExit(f'Lena line {j+1} not found')
        bounds.append((LW[ix[0]][0], LW[ix[-1]][1], [LW[i] for i in ix]))
    for j, (s, e, ws) in enumerate(bounds):
        a = s - .12 if j == 0 else (bounds[j - 1][1] + s) / 2
        b = e + .25 if j == len(bounds) - 1 else (e + bounds[j + 1][0]) / 2
        a = max(0, a); clip = lena[int(a * SR):int(b * SR)].copy()
        f = int(.012 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
        lena_clips.append((clip, [[w[0] - a, w[1] - a, w[2]] for w in ws], items[j][2]))
    bentxt = re.sub(r'\[[^\]]*\]\s*', '', open(f'{P}/{BENTXT}').read())
    def full_anchor(a):   # Lena files have some anchors cut at 80 chars: complete them to the end of the sentence from the Ben text
        a2 = a.rstrip()
        if re.search(r'[.!?…]$', a2): return a2
        k = bentxt.find(a2)
        if k < 0: return a2
        m = re.search(r'[.!?…]', bentxt[k + len(a2):]); return bentxt[k:k + len(a2) + (m.end() if m else 0)]
    for j, (k, anchor, line) in enumerate(items):
        anchor = full_anchor(anchor)
        if EP == 'T2' and k == '03': anchor = 'Und am Herd steht ihr Mann und kocht. Nüchtern.'
        i, r = find_end(BW, anchor, ptr); ptr = i + 1
        report.append(f'L{k} after «{anchor[-40:]}» → ben word {i} «{BW[i][2]}» @ {BW[i][1]:.2f}s  match {r:.2f}')
        nxt = BW[i + 1][0] if i + 1 < len(BW) else BW[i][1] + .4
        inserts.append(((BW[i][1] + nxt) / 2, 'lena', j))
ptr = 0
qs = []
for q in QUESTIONS:
    i, r = find_end(BW, q, ptr); ptr = i + 1
    report.append(f'Q «{q[:50]}» → word {i} «{BW[i][2]}» @ {BW[i][1]:.2f}s match {r:.2f}')
    nxt = BW[i + 1][0] if i + 1 < len(BW) else BW[i][1] + .4
    inserts.append((min(BW[i][1] + .35, (BW[i][1] + nxt) / 2), 'q', None))
inserts.sort(key=lambda x: x[0])
# assemble
out = []; segs = []; t = 0.0; prev = 0.0; shift = 0.0; questions = []; lena_marks = []
def ben_words(a, b, off):
    return [[round(w[0] - a + off, 3), round(w[1] - a + off, 3), w[2]] for w in BW if w[0] >= a - 1e-6 and w[0] < b]
cur = 0.0; T = 0.0; allw = []
for (tc, kind, payload) in inserts + [(len(ben) / SR, 'end', None)]:
    piece = ben[int(cur * SR):int(tc * SR)]; out.append(piece); allw += [w + ['ben'] for w in ben_words(cur, tc, T)]; T += len(piece) / SR; cur = tc
    if kind == 'q':
        questions.append(round(T, 3)); out.append(np.zeros(int(QPAUSE * SR), np.float32)); T += QPAUSE
    elif kind == 'lena':
        clip, ws, line = lena_clips[payload]; pad = np.zeros(int(LPAD * SR), np.float32)
        out += [pad, clip, pad]; s0 = T + LPAD
        allw += [[round(w[0] + s0, 3), round(w[1] + s0, 3), w[2], 'lena'] for w in ws]
        lena_marks.append({'i': payload + 1, 's': round(s0, 3), 'e': round(s0 + len(clip) / SR, 3), 'text': re.sub(r'\[[^\]]*\]\s*', '', line)})
        T += len(clip) / SR + 2 * LPAD
vo = np.concatenate(out).astype(np.float32)
import wave
pcm = (np.clip(vo, -1, 1) * 32767).astype(np.int16)
with wave.open(f'{OUTD}/vo.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
# segments = sentences (split ASR words on . ! ? and on speaker change) for SRT and T.ts
sents = []; curw = []
for w in sorted(allw, key=lambda x: x[0]):
    if curw and (w[3] != curw[-1][3]): sents.append(curw); curw = []
    curw.append(w)
    if re.search(r'[.!?…]$', w[2]): sents.append(curw); curw = []
if curw: sents.append(curw)
segs = [{'s': s[0][0], 'e': s[-1][1], 'who': s[0][3], 'text': ' '.join(x[2] for x in s), 'w': [x[:3] for x in s]} for s in sents]
json.dump({'end': round(T + 2.5, 3), 'questions': questions, 'lena': lena_marks, 'segs': segs}, open(f'{OUTD}/vo_final.json', 'w'), ensure_ascii=False)
open(f'{OUTD}/transcript.txt', 'w').write('\n'.join(f"{s['s']:7.2f} {s['e']:7.2f} {'LENA ' if s['who']=='lena' else ''}{s['text']}" for s in segs))
print('\n'.join(report)); print(EP, 'final', round(T, 2), 's; questions', questions, '; lena', len(lena_marks))
