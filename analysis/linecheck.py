import json, sys, subprocess, numpy as np, re, difflib
from faster_whisper import WhisperModel
wav, lay = sys.argv[1], sys.argv[2]
L = json.load(open(lay)); S, E = L["starts"], L["ends"]
script = [l["text"] for l in json.load(open("/home/user/project/video_90s/scripts/script_90s.json"))["lines"]]
NUM = {"neunzehnhundertsiebenundneunzig": "1997", "siebzehn": "17"}
def norm(w): w = re.sub(r"[^a-zäöüß0-9']", "", w.lower()); return NUM.get(w, w)
m = WhisperModel("small", compute_type="int8"); bad = 0
for i, (s, e) in enumerate(zip(S, E)):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, s - 0.05)), "-t", str(e - s + 0.08), "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    segs, _ = m.transcribe(a, language="de", word_timestamps=True, initial_prompt=None)
    hw = [(norm(w.word), w.probability) for sg in segs for w in sg.words if norm(w.word)]
    tg = [norm(w) for w in script[i].split() if norm(w)]
    sm = difflib.SequenceMatcher(None, tg, [h for h, _ in hw]); miss = []
    for op, a1, a2, b1, b2 in sm.get_opcodes():
        if op != "equal": miss.append((op, tg[a1:a2], [h for h, _ in hw[b1:b2]]))
    low = [(h, round(p, 2)) for h, p in hw if p < 0.4]
    ok = not miss and not low; bad += not ok
    print(i, "OK" if ok else "CHECK", miss, low)
print("RESULT", "PASS" if not bad else "FAIL")
