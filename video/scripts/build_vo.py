"""Build src/shared/vo.json (words + shots) from an aligned VO.
Usage: python3 -I build_vo.py <align.json> <synth.json|-> <script.json> <out vo.json> [duration=22]"""
import sys, json
al = json.load(open(sys.argv[1])); syn = json.load(open(sys.argv[2])) if sys.argv[2] != "-" else None
S = json.load(open(sys.argv[3]))["lines"]; D = float(sys.argv[5]) if len(sys.argv) > 5 else 22.0
SET = {"airfield": "airfield", "blitz": "blitz", "press": "press", "kitchen": "kitchen", "kitchen2": "kitchen", "radar": "radar", "radar2": "radar", "finale": "finale"}
words = al["words"]
starts = syn["line_starts"] if syn else [sp[0] for sp in al["line_spans"]]
# first word of each line starts at the real audio onset of that line
for li, st in enumerate(starts):
    lw = [w for w in words if w["line"] == li]
    if lw and lw[0]["s"] > st + 0.05: lw[0]["s"] = round(st + 0.03, 3)
shots = []
for i, l in enumerate(S):
    a = 0.0 if i == 0 else round(starts[i] - 0.05, 3)
    b = D if i == len(S) - 1 else round(starts[i + 1] - 0.05, 3)
    shots.append({"id": l["shot"], "set": l.get("set") or SET.get(l["shot"]) or l["shot"].rstrip("0123456789"), "from": a, "to": b, "transition": l["transition"]})
json.dump({"source": al.get("source"), "words": [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in words], "shots": shots}, open(sys.argv[4], "w"), indent=1, ensure_ascii=False)
for s in shots: print(s)
