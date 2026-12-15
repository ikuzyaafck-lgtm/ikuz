"""Pick best Ben v3 take per line (whisper), tighten silences, fit lines into the fixed shot slots, write vo.wav + vo.json."""
import json, subprocess, numpy as np, re, difflib, sys
from faster_whisper import WhisperModel
D = "ben90"; SR = 48000
script = [l["text"] for l in json.load(open("/home/user/project/video_90s/scripts/script_90s.json"))["lines"]]
STARTS = [2.0, 6.46, 13.861, 18.276, 27.394, 32.595, 37.054, 43.9]
ENDS = [6.36, 13.76, 18.18, 27.29, 32.5, 36.95, 40.3, 48.2]     # latest allowed speech end per line (next line / bark ritual / fade)
NUM = {"neunzehnhundertsiebenundneunzig": "1997", "siebzehn": "17"}
def norm(w): w = re.sub(r"[^a-zäöüß0-9']", "", w.lower()); return NUM.get(w, w)
def load(f, sr):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
m = WhisperModel("small", compute_type="int8")
def words_of(a16):
    segs, _ = m.transcribe(a16, language="de", word_timestamps=True)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
def tighten(x, maxgap=float(__import__("os").environ.get("MAXGAP", 0.22)), keep=float(__import__("os").environ.get("KEEP", 0.16))):
    """shrink silences longer than maxgap to keep; returns y and a time map function"""
    hop = int(0.01 * SR); n = len(x) // hop
    rms = np.array([np.sqrt((x[i*hop:(i+1)*hop] ** 2).mean()) + 1e-9 for i in range(n)])
    db = 20 * np.log10(rms); thr = db.max() - float(__import__('os').environ.get('THR', 48))
    sil = db < thr; segs = []; i = 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            if (j - i) * 0.01 > maxgap and i > 0 and j < n: segs.append((i * 0.01, j * 0.01))
            i = j
        else: i += 1
    # trim lead/trail silence
    nz = np.where(~sil)[0]; t0 = max(0, nz[0] * 0.01 - 0.03); t1 = min(len(x) / SR, (nz[-1] + 1) * 0.01 + 0.08)
    pieces = []; cuts = []; t = t0
    for a, b in segs:
        a2 = a + keep / 2; b2 = b - keep / 2
        pieces.append(x[int(t*SR):int(a2*SR)]); cuts.append((a2, b2)); t = b2
    pieces.append(x[int(t*SR):int(t1*SR)])
    # crossfade-free joins at silence: fine
    y = np.concatenate(pieces)
    def tm(tt):
        r = tt - t0
        for a2, b2 in cuts:
            if tt >= b2: r -= (b2 - a2)
            elif tt > a2: r -= (tt - a2)
        return max(0.0, r)
    return y, tm
total = np.zeros(int(49 * SR), np.float32); WORDS = []; report = []
G = 0.12; RING_END = 40.85; RIT = 43.9
picked = []
for li, line in enumerate(script):
    target = [norm(w) for w in line.split() if norm(w)]
    cands = []
    import os
    for k in [k for k in range(1, 13) if os.path.exists(f"{D}/L{li}_t{k}.mp3")]:
        f = f"{D}/L{li}_t{k}.mp3"; a16 = load(f, 16000); ws = words_of(a16)
        got = [norm(w) for w, _, _ in ws if norm(w)]
        sc = difflib.SequenceMatcher(None, target, got).ratio()
        yy, tm = tighten(load(f, SR))
        y16 = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "16000", "-f", "f32le", "-"],
                            input=yy.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
        segs, _ = m.transcribe(y16, language="de", word_timestamps=True)
        tw = [(w.word.strip(), w.probability) for sg in segs for w in sg.words]
        sc2 = difflib.SequenceMatcher(None, target, [norm(w) for w, _ in tw if norm(w)]).ratio()
        minp = min([p for w, p in tw if norm(w)] or [0])
        cands.append((min(sc, sc2), k, ws, len(yy) / SR, yy, tm, minp))
    top = max(c[0] for c in cands); ok = [c for c in cands if c[0] >= top - 0.03]
    FORCE = dict(x.split(":") for x in os.environ.get("FORCE", "").split(",") if x)
    if str(li) in FORCE: ok = [c for c in cands if c[1] == int(FORCE[str(li)])]
    clear = [c for c in ok if c[6] >= 0.6] or sorted(ok, key=lambda c: -c[6])[:1]
    picked.append(min(clear, key=lambda c: (c[3], -c[0])))     # shortest among the clean, clearly spoken takes
need = sum(c[3] for c in picked[:7]) + 6 * G; T = max(1.0, need / (RING_END - 2.0))
print("need %.2f avail %.2f tempo %.3f" % (need, RING_END - 2.0, T))
t = 2.0; starts = []
for li, (sc, k, ws, dur, y, tm, minp) in enumerate(picked):
    tempo = T if li < 7 else 1.0
    if tempo > 1.0001:
        y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={tempo:.4f}", "-f", "f32le", "-"],
                          input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
    st = t if li < 7 else RIT; starts.append(st)
    s0 = int(st * SR); total[s0:s0 + len(y)] += y[:len(total) - s0]; t = st + len(y) / SR + G
    line = script[li]; disp = line.split(); dn = [norm(w) for w in disp]; wn = [norm(w) for w, _, _ in ws]
    sm = difflib.SequenceMatcher(None, dn, wn); mp = {}
    for a, b, size in sm.get_matching_blocks():
        for q in range(size): mp[a + q] = b + q
    prev_e = 0.0
    for di, dw in enumerate(disp):
        if not norm(dw): continue
        if di in mp: _, s1, e1 = ws[mp[di]]; s1, e1 = tm(s1) / tempo, tm(e1) / tempo
        else: s1, e1 = prev_e + 0.02, prev_e + 0.25
        for word, digit in NUM.items(): dw = re.sub(word, digit, dw, flags=re.I)
        WORDS.append({"w": dw, "s": round(st + s1, 3), "e": round(st + max(e1, s1 + 0.08), 3), "line": li}); prev_e = e1
    report.append((li, k, round(sc, 2), round(minp, 2), round(st, 2), round(st + len(y) / SR, 2)))
for i in range(1, len(WORDS)):
    if WORDS[i]["s"] < WORDS[i-1]["s"]: WORDS[i]["s"] = WORDS[i-1]["e"]; WORDS[i]["e"] = max(WORDS[i]["e"], WORDS[i]["s"] + 0.08)
pk = np.abs(total).max(); total = total / pk * 0.89 if pk > 0.89 else total
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", sys.argv[1]], input=total.tobytes(), check=True)
json.dump({"source": "tts/ben90 (Ben eleven_v3, shortest clean take per line, tightened, sequential layout)", "words": [{k: v for k, v in w.items() if k != "line"} for w in WORDS], "shots": []},
          open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
json.dump({"starts": starts, "ends": [r[-1] for r in report], "words": WORDS}, open(sys.argv[2] + ".layout.json", "w"), ensure_ascii=False, indent=1)
print("line take score start end"); [print(r) for r in report]
