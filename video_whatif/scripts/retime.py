"""Cut pauses out of the VO and remap every timing. Usage: retime.py (edits public/vo.wav, vo.json, sfx_earth.json in place)."""
import json, wave, numpy as np
CUTS = [(1.68, 1.92), (2.99, 3.13), (28.78, 28.91)]  # original-time ranges removed
def f(t):
    d = 0.0
    for a, b in CUTS:
        if t >= b: d += b - a
        elif t > a: d += t - a
    return round(t - d, 3)
w = wave.open("out/v1_backup/vo.wav"); p = w.getparams(); sr = p.framerate; ch = p.nchannels
x = np.frombuffer(w.readframes(p.nframes), np.int16).reshape(-1, ch).astype(np.float32)
keep, prev, fd = [], 0, int(0.01 * sr)
for a, b in CUTS:
    seg = x[prev:int(a * sr)].copy(); seg[-fd:] *= np.linspace(1, 0, fd)[:, None]
    if prev: seg[:fd] *= np.linspace(0, 1, fd)[:, None]
    keep.append(seg); prev = int(b * sr)
seg = x[prev:].copy(); seg[:fd] *= np.linspace(0, 1, fd)[:, None]; keep.append(seg)
y = np.concatenate(keep).clip(-32768, 32767).astype(np.int16)
o = wave.open("public/vo.wav", "wb"); o.setparams(p); o.writeframes(y.tobytes()); o.close()
v = json.load(open("out/v1_backup/vo.json"))
for wd in v["words"]: wd["s"], wd["e"] = f(wd["s"]), f(wd["e"])
for s in v["shots"]: s["from"], s["to"] = f(s["from"]), f(s["to"])
json.dump(v, open("src/shared/vo.json", "w"), indent=1, ensure_ascii=False)
ev = json.load(open("out/v1_backup/sfx_earth.json"))
for e in ev: e[1] = f(e[1])
json.dump(ev, open("scripts/sfx_earth.json", "w"))
print("vo", len(y) / sr, "noch", v["words"][-1], [(s["id"], s["from"]) for s in v["shots"]], ev, "music args twist", f(23.0), "end", f(29.6), "hits", f(9.87), f(19.5))
