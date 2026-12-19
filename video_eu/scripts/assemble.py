"""Long 1997: pick best Ben v3 take per line (whisper on tightened audio), sequential layout.
Writes public/vo.wav, src/shared/vo.json (words, global s), vo/layout.json (starts/ends/take per line).
env: FORCE="id:take,..."  THR MAXGAP KEEP"""
import json, subprocess, numpy as np, re, difflib, os, glob
from faster_whisper import WhisperModel
SR = 48000
L = json.load(open("scripts/lines_de.json"))
NUM = {}
def norm(w): w = re.sub(r"[^a-zäöüß0-9']", "", w.lower()); return NUM.get(w, w)
def plain(t): return re.sub(r"\s+", " ", re.sub(r"\[[^]]*\]", "", t)).strip()
def load(f, sr): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
def rs16(y): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "16000", "-f", "f32le", "-"], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
m = WhisperModel("small", compute_type="int8")
def tr(a16):
    segs, _ = m.transcribe(a16, language="de", word_timestamps=True)
    return [(w.word.strip(), w.start, w.end, w.probability) for s in segs for w in s.words]
THR = float(os.environ.get("THR", 48))
SENT_MIN, SENT_MAX, INNER = 0.35, 0.6, 0.12   # pauses only between sentences; inside a sentence max 0.12 s
def tighten(x):
    ws = tr(rs16(x)); ends = [(e, w) for w, s0, e, p in ws]
    hop = int(0.01 * SR); n = len(x) // hop
    db = 20 * np.log10(np.array([np.sqrt((x[i*hop:(i+1)*hop] ** 2).mean()) + 1e-9 for i in range(n)])); sil = db < db.max() - THR
    segs = []; i = 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            if (j - i) * 0.01 > 0.12 and i > 0 and j < n: segs.append((i * 0.01, j * 0.01))
            i = j
        else: i += 1
    nz = np.where(~sil)[0]; t0 = max(0, nz[0] * 0.01 - 0.03); t1 = min(len(x) / SR, (nz[-1] + 1) * 0.01 + 0.1)
    pieces, t = [], t0
    for a, b in segs:
        prev = [w for e, w in ends if e <= a + 0.25]
        sent = bool(prev) and re.search(r"[.!?…:]$", prev[-1]) is not None
        keep = min(max(b - a, SENT_MIN), SENT_MAX) if sent else min(b - a, INNER)
        if keep >= b - a: continue
        a2, b2 = a + keep / 2, b - keep / 2; pieces.append(x[int(t*SR):int(a2*SR)]); t = b2
    pieces.append(x[int(t*SR):int(t1*SR)])
    return np.concatenate(pieces)
import pickle
CF = "vo/.cache_assemble.pkl"; CACHE = pickle.load(open(CF, "rb")) if os.path.exists(CF) else {}
def cached(f):
    key = (f, os.path.getmtime(f), THR, SENT_MIN, SENT_MAX, INNER)
    if key not in CACHE:
        y = tighten(load(f, SR)); CACHE[key] = (y, tr(rs16(y)))
    return CACHE[key]
FORCE = dict(x.split(":") for x in os.environ.get("FORCE", "").split(",") if x)
picked = []
for i, (lid, st, txt) in enumerate(L):
    target = [norm(w) for w in plain(txt).split() if norm(w)]; cands = []
    for f in sorted(glob.glob(f"vo/*_{lid}_t*.mp3")):
        k = int(re.search(r"_t(\d+)\.mp3", f).group(1))
        if lid in FORCE and k != int(FORCE[lid]): continue
        y, ws = cached(f)
        got = [norm(w) for w, *_ in ws if norm(w)]
        sc = difflib.SequenceMatcher(None, target, got).ratio(); minp = min([p for w, *_, p in ws if norm(w)] or [0])
        cands.append(dict(k=k, sc=sc, minp=minp, y=y, ws=ws, dur=len(y) / SR))
    top = max(c["sc"] for c in cands); ok = [c for c in cands if c["sc"] >= top - 0.02]
    clear = [c for c in ok if c["minp"] >= 0.5] or sorted(ok, key=lambda c: -c["minp"])[:1]
    picked.append(min(clear, key=lambda c: (-c["sc"], c["dur"])))
pickle.dump(CACHE, open(CF, "wb"))
# extra wordless time BEFORE these lines: 3 TAGE VORHER card, Bruno's 0.4 s shock, fight, 5000 silence, night montage
EXTRA = {"wake": 1.4, "chase": 0.6, "gotit": 2.6, "after": 4.0, "night2": 0.8, "cashier": 0.6, "felixend": 1.0}
G, SCENE, QP = 0.5, float(os.environ.get("SCENE", 2.6)), 2.2
t = 0.0; starts, ends, out = [], [], []; WORDS = []
for i, ((lid, st, txt), c) in enumerate(zip(L, picked)):
    t += EXTRA.get(lid, 0)                  # wordless beats before a line
    starts.append(round(t, 3)); out.append((t, c["y"]))
    disp = plain(txt).split(); dn = [norm(w) for w in disp]; wn = [norm(w) for w, *_ in c["ws"]]
    mp = {}
    for a, b, size in difflib.SequenceMatcher(None, dn, wn).get_matching_blocks():
        for q in range(size): mp[a + q] = b + q
    pe = 0.0
    for di, dw in enumerate(disp):
        if not norm(dw): continue
        if di in mp: _, s1, e1, _p = c["ws"][mp[di]]
        else: s1, e1 = pe + 0.02, pe + 0.25
        for w, d in NUM.items(): dw = re.sub(w, d, dw, flags=re.I)
        WORDS.append({"w": dw, "s": round(t + s1, 3), "e": round(t + max(e1, s1 + 0.08), 3), "line": lid}); pe = e1
    t += c["dur"]; ends.append(round(t, 3))
    nxt = L[i + 1] if i + 1 < len(L) else None
    t += (QP if lid.startswith("q") else 0) + (SCENE if nxt and nxt[1] != st else G)
total_len = t + 3.2
total = np.zeros(int(total_len * SR) + SR, np.float32)
def lnorm(y, target=-20.0):   # same loudness for every line (speech frames only), so the voice never sounds nearer/farther
    hop = int(.02 * SR); fr = np.array([np.sqrt((y[i:i+hop] ** 2).mean() + 1e-12) for i in range(0, len(y) - hop, hop)])
    act = fr[fr > fr.max() * .1]; r = np.sqrt((act ** 2).mean()) if len(act) else 1
    return y * (10 ** (target / 20) / r)
for st, y in out: y = lnorm(y); s0 = int(st * SR); total[s0:s0 + len(y)] += y
pk = np.abs(total).max(); total = total / pk * 0.89 if pk > 0.89 else total
os.makedirs("public", exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "public/vo.wav"], input=total.tobytes(), check=True)
json.dump({"source": "Ben eleven_v3, best take per line, tightened, sequential", "words": [{k: v for k, v in w.items() if k != "line"} | {"line": w["line"]} for w in WORDS]}, open("src/shared/vo.json", "w"), ensure_ascii=False, indent=0)
json.dump({"starts": starts, "ends": ends, "end": round(total_len, 3), "takes": {l[0]: c["k"] for l, c in zip(L, picked)}}, open("vo/layout.json", "w"), indent=1)
for (lid, *_), c, s, e in zip(L, picked, starts, ends): print(f"{lid:11s} t{c['k']} sc={c['sc']:.2f} minp={c['minp']:.2f} {s:7.2f}-{e:7.2f}")
print("TOTAL", round(total_len, 1))
