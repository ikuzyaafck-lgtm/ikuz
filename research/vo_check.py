"""VO quality gate: speech recognition (faster-whisper, German) on the finished VO, diffed against the script.
Catches swallowed/mumbled words and numbers, clipped endings, and stutter-like repeats in the script itself.
Usage: python3 -I vo_check.py <vo.wav> <script.json> [model=medium]
Exit code 0 = OK, 1 = problems found (do NOT continue to music/render until fixed or consciously accepted)."""
import sys, json, re, subprocess, difflib, numpy as np
wav, script = sys.argv[1], sys.argv[2]
MODEL = sys.argv[3] if len(sys.argv) > 3 else "medium"
_E = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn",
      "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
_Z = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]
def de_int(n, unit=False):
    if n < 20: return "ein" if (n == 1 and unit) else _E[n]
    if n < 100:
        e, z = n % 10, _Z[n // 10]
        return z if e == 0 else ("ein" if e == 1 else _E[e]) + "und" + z
    if n < 1000:
        h, r = divmod(n, 100)
        return ("" if h == 1 else _E[h]) + "hundert" + (de_int(r) if r else "")
    if n < 1000000:
        t, r = divmod(n, 1000)
        return de_int(t, unit=True) + "tausend" + (de_int(r) if r else "")
    return str(n)
def de_num(tok):
    """digits -> German words; 1100-1999 read as a year (neunzehnhundert...)"""
    if "," in tok: a, b = tok.split(","); return de_num(a) + "komma" + "".join(_E[int(c)] for c in b)
    n = int(tok)
    if 1100 <= n <= 1999: return de_int(n // 100) + "hundert" + (de_int(n % 100) if n % 100 else "")
    return de_int(n)
NUMWORDS = {de_int(i) for i in range(0, 2101)} | {de_num(str(y)) for y in range(1100, 2000)} | {"hundert", "tausend", "ein", "eine"}
UNITS = {"cm": "zentimeter", "km": "kilometer", "m": "meter", "h": "stunden", "°c": "grad", "°": "grad"}
def norm(text):
    t = text.lower()
    for k, v in UNITS.items(): t = re.sub(r"(?<=[\d\s])" + re.escape(k) + r"\b", " " + v, t)
    t = t.replace("–", " ").replace("…", " ").replace("-", " ")
    t = re.sub(r"(\d)[.,](\d)", r"\1,\2", t)
    t = re.sub(r"['’]s\b", " es", t)
    toks = re.findall(r"[a-zäöüß]+|\d+(?:,\d+)?", t)
    # compare numbers as spoken German words on both sides (script may use digits or words)
    return [de_num(w) if w[0].isdigit() else w for w in toks]
lines = [l["text"] for l in json.load(open(script))["lines"]]
problems = []
# 1. script-level: stutter-like repeats ("Tagsüber über", "die die")
for li, l in enumerate(lines):
    ws = re.findall(r"[A-Za-zÄÖÜäöüß]+", l)
    for a, b in zip(ws, ws[1:]):
        if len(b) >= 3 and (a.lower() == b.lower() or a.lower().endswith(b.lower())):
            problems.append(f"SCRIPT line {li}: '{a} {b}' sounds like a stutter -> rephrase")
# 2. recognition
from faster_whisper import WhisperModel
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                 capture_output=True, check=True).stdout, np.float32)
m = WhisperModel(MODEL, device="cpu", compute_type="int8")
segs, _ = m.transcribe(x, language="de", beam_size=5, word_timestamps=True, initial_prompt=None, condition_on_previous_text=False)
words = [w for s_ in segs for w in (s_.words or [])]
full = re.sub(r"\b(1[0-9])[.,](\d\d)\b", r"\1\2", "".join(w.word for w in words))
heard = norm(full)
# token times: proportional mapping (good enough to locate a problem)
times = [words[min(len(words) - 1, int(i * len(words) / max(1, len(heard))))].start for i in range(len(heard))] if words else []
# confidence: mumbled/swallowed words get low probability even when recognition guesses them right
for w in words:
    wt = w.word.strip(); num = any(ch.isdigit() for ch in wt)
    if wt[:1] in ".,": continue  # fragment of a number split by the recogniser
    if (num and w.probability < 0.75) or w.probability < 0.5:
        problems.append(f"{'NUMBER' if num else 'WORD'} UNCLEAR at ~{w.start:.2f}s: '{wt}' confidence {w.probability:.2f} -> re-voice")
    elif w.probability < 0.7:
        problems.append(f"warn: '{wt}' at ~{w.start:.2f}s confidence {w.probability:.2f}")
want = norm(" ".join(lines))
sm = difflib.SequenceMatcher(a=want, b=heard, autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal": continue
    exp, got = " ".join(want[i1:i2]), " ".join(heard[j1:j2])
    t = times[j1] if j1 < len(times) else (times[-1] if times else 0)
    has_num = any(w in NUMWORDS for w in want[i1:i2] + heard[j1:j2])
    tag = "NUMBER" if has_num else "WORD"
    problems.append(f"{tag} at ~{t:.2f}s: expected '{exp}' heard '{got}'")
ratio = sm.ratio()
print(f"match {ratio:.3f}  ({len(want)} words expected, {len(heard)} heard)")
for p in problems: print(" -", p)
# numbers must match exactly; up to 2 minor word mismatches are tolerated (recognition noise), anything else fails
hard = [p for p in problems if not p.startswith("warn")]
bad = [p for p in hard if p.startswith(("NUMBER", "SCRIPT")) or "UNCLEAR" in p] or (hard if len(hard) > 2 else [])
print("RESULT:", "FAIL" if bad else "OK")
sys.exit(1 if bad else 0)
