"""Pick the cleanest take per script line and splice them (cuts fall in the pauses between lines).
Usage: python3 -I best_lines.py <script.json> <out_prefix> <takeprefix> [takeprefix...]
Each take needs <prefix>.mp3 + <prefix>_align.json (from el_vo.py, SAME script text). Writes <out>.wav + <out>_align.json."""
import sys, json, re, subprocess, numpy as np
sys.path.insert(0, "/home/user/tts")
script, out, takes = sys.argv[1], sys.argv[2], sys.argv[3:]
lines = [l["text"] for l in json.load(open(script))["lines"]]
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cpu", compute_type="int8")
SR = 44100
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
import importlib.util; spec = importlib.util.spec_from_file_location("vc", "/home/user/tts/vo_check_lib.py")
def norm(t):
    t = t.lower(); t = re.sub(r"\b(1[0-9])[.,](\d\d)\b", r"\1\2", t); t = re.sub(r"['’]s\b", " es", t)
    t = t.replace("–", " ").replace("…", " ").replace("-", " ")
    return re.findall(r"[a-zäöüß]+|\d+", t)
from vo_check_lib import de_num
def nn(toks): return [de_num(w) if w[0].isdigit() else w for w in toks]
import difflib
data = {}
for tp in takes:
    al = json.load(open(tp + "_align.json")); x = load(tp + ".mp3"); spans = al["line_spans"]
    for i, (a, b) in enumerate(spans):
        a0, b0 = max(0, a - 0.05), b + 0.25
        seg = x[int(a0 * SR):int(b0 * SR)]
        seg16 = np.interp(np.arange(0, len(seg), SR / 16000), np.arange(len(seg)), seg).astype(np.float32)
        ss, _ = m.transcribe(seg16, language="de", beam_size=5, word_timestamps=True, condition_on_previous_text=False)
        ws = [w for s_ in ss for w in (s_.words or []) if w.word.strip()[:1] not in ".,"]
        heard = nn(norm("".join(w.word for w in ws))); want = nn(norm(lines[i]))
        ratio = difflib.SequenceMatcher(a=want, b=heard, autojunk=False).ratio()
        minp = min([w.probability for w in ws] or [0])
        score = ratio * 2 + minp
        data.setdefault(i, []).append((score, ratio, minp, tp, a, b, [(w.word.strip(), round(w.probability, 2)) for w in ws if w.probability < 0.6]))
pieces, words, t0, spans_out = [], [], 0.0, []
for i in range(len(lines)):
    best = max(data[i], key=lambda r: r[0])
    for r in sorted(data[i], key=lambda r: -r[0]): print(f"line {i} {r[3]:>10} match {r[1]:.3f} min {r[2]:.2f} weak {r[6]}")
    score, ratio, minp, tp, a, b, _ = best
    print(f"  -> line {i}: {tp}")
    x = load(tp + ".mp3"); a0 = max(0, a - 0.04); b0 = b + 0.12
    seg = x[int(a0 * SR):int(b0 * SR)].copy(); f = int(0.006 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    al = json.load(open(tp + "_align.json"))
    for w in al["words"]:
        if w["line"] == i: words.append({**w, "s": round(w["s"] - a0 + t0, 3), "e": round(w["e"] - a0 + t0, 3)})
    spans_out.append([round(a - a0 + t0, 3), round(b - a0 + t0, 3)])
    pieces.append(seg); pieces.append(np.zeros(int(0.30 * SR), np.float32)); t0 += len(seg) / SR + 0.30
y = np.concatenate(pieces)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-q:a", "0", out + ".mp3"], input=y.tobytes(), check=True)
json.dump({"source": out + ".mp3", "words": words, "line_spans": spans_out}, open(out + "_align.json", "w"), ensure_ascii=False, indent=1)
print("wrote", out + ".mp3", round(t0, 2), "s")
