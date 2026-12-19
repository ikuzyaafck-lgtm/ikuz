# Short mix: new VO + tense bed (quiet, ducks under speech) + SFX of the long video remapped through the EDL
# + whoosh on every cut, pop on keywords, beeps on 5-4-3, click on the subscribe tap. Master −11.5 LUFS like the long.
import json, re, subprocess, sys, os, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, '/home/user/bruno31/ep97/audio'); import sfx97 as FX
SR = 48000; src = open(H + '/short.tsx').read()
VO = json.load(open(H + '/vo.json')); LS = {l['id']: l['s'] for l in VO['lines']}
R = re.findall(r"\['(s_\w+)',([\d.]+),([\d.]+),([\d.]+)", src.split('const R:any[][]=[')[1].split(']]')[0] + ']')
EDL = [[LS[l] + float(dt), float(ss), float(sp)] for l, dt, ss, sp in R]
KW = [LS[l] + float(a) for l, a in re.findall(r"\['(s_\w+)',([\d.]+),[\d.]+,'", src.split('const K0:any[]=[')[1].split(']]')[0])]
TW = {w['w']: w['s'] for w in next(l for l in VO['lines'] if l['id'] == 's_tanke')['words']}
DIG = [TW['Fünf.'], TW['Vier.'], TW['Drei.']]; KW += DIG
END = float(re.search(r'VO\.end\+([\d.]+)', src).group(1)) + VO['end']; N = int(END * SR) + SR
def load(f, ch=1):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    return y.reshape(-1, ch) if ch > 1 else y
def box(x, w): c = np.cumsum(np.r_[np.zeros(w // 2 + 1), x, np.zeros(w)]); return (c[w:w + len(x)] - c[:len(x)]) / w
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
out = np.zeros((N, 2), np.float32)
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0: return
    if x.ndim == 1: x = np.stack([x * np.sqrt(1 - pan), x * np.sqrt(1 + pan)], 1) * .7071
    a = max(0, -i); n = min(len(x) - a, N - i - a); out[i + a:i + a + n] += x[a:a + n] * g
vo = load(H + '/vo.wav'); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; act = np.abs(vo) > 1e-3; vo *= 10 ** ((-16 - rms_db(vo[act])) / 20); put(vo, 0)
y = load(H + '/music_short.wav', 2)
y = np.pad(y, ((0, max(0, N - len(y))), (0, 0)))[:N]
mus = y * 10 ** ((-23 - rms_db(y[int(2 * SR):int(44 * SR)])) / 20)   # building tense underscore, clearly audible (−23 dB), ducks under VO
env = box(box((np.abs(vo) > 3e-3).astype(np.float32), int(.05 * SR)), int(.3 * SR)); g = 1 - .3 * np.clip(env * 4, 0, 1)
t0c = EDL[-1][0]; a, b = int((t0c - .05) * SR), int((t0c + .5) * SR); g[a:b] *= np.linspace(1, .35, b - a); g[b:] *= .35   # cliffhanger: music drops at the freeze
fo = int((END - 1.2) * SR); g[fo:] *= np.linspace(1, 0, N - fo); out += mus * g[:, None]
C = json.load(open('/home/user/bruno31/epEU/audio/cues.json'))['cues']
C = [(c[0], c[1], c[2] if len(c) > 2 and isinstance(c[2], (int, float)) else 1, c[3] if len(c) > 3 and isinstance(c[3], (int, float)) else 0) for c in [c[:-1] for c in C]]
ev = []
for j, e in enumerate(EDL):
    s0, ss, sp = e[0], e[1], e[2]; s1 = EDL[j + 1][0] if j + 1 < len(EDL) else END
    if j: ev.append((s0 - .06, 'whoosh', .45, 0))
    if sp == 0: continue
    for t, k, gg, p in C:
        if ss <= t < ss + (s1 - s0) * sp and (sp <= 1.5 or k in ('alarm', 'ring_phone', 'pager', 'cash', 'beep', 'pop')): ev.append((s0 + (t - ss) / sp, k, gg, p))
for t in KW: ev.append((t, 'pop', .4, 0))
for t in DIG: ev.append((t, 'beep', .8, 0))
ev.append((t0c + 3.35, 'button', .9, 0)); ev += [(k * .45, 'beep', .55, 0) for k in range(5)] + [(0, 'alarm', .5, 0)]; ev.append((t0c + .02, 'thud', .7, 0))
cache, cnt = {}, {}
for t, k, gg, p in sorted(ev):
    n = cnt.get(k, 0); cnt[k] = n + 1; key = (k, n % 4)
    if key not in cache: cache[key] = FX.make(k, n % 4, '/home/user/bruno31/Wurst_Wuff.wav')
    put(cache[key], t, FX.GAIN.get(k, .1) * min(float(gg), 1.2) * .55, float(max(-1, min(1, p))))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-11.5:TP=-1.0:LRA=11', '-ar', str(SR), sys.argv[1]], input=(out * .5).astype(np.float32).tobytes(), check=True)
print('short mix', sys.argv[1], round(END, 2), 's,', len(ev), 'sfx,', len(EDL), 'clips')
