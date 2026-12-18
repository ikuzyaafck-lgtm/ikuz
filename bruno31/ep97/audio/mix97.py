# Final mix for the 1997 long video: VO (Ben v3 layout) + music bed with crossfades + procedural SFX cues.
# usage: python3 -I mix97.py <out.wav>     (reads ../timeline.json, cues.json, music/*.wav, /home/user/project/video_97/public/vo.wav)
import json, subprocess, sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx97 as FX
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(HERE + '/../timeline.json')); CUES = json.load(open(HERE + '/cues.json'))
L = {l['id']: l for l in TL['lines']}; END = TL['end']; N = int(END * SR) + SR
def load(f, ch=1):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    return y.reshape(-1, ch) if ch > 1 else y
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
out = np.zeros((N, 2), np.float32)
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0: return
    if x.ndim == 1: x = np.stack([x * np.sqrt(1 - pan) , x * np.sqrt(1 + pan)], 1) * .7071
    a = max(0, -i); n = min(len(x) - a, N - i - a); out[i + a:i + a + n] += x[a:a + n] * g
# ---------- VO
vo = load('/home/user/project/video_97/public/vo.wav')[:N]
act = np.abs(vo) > 1e-3; vo *= 10 ** ((-16 - rms_db(vo[act])) / 20); put(vo, 0, 1.0)
# ---------- music: looped beds (2 s crossfade loop), section map, 1.5 s crossfades between sections
def looped(name, total):
    y = load(f'{HERE}/music/{name}.wav', 2); y = y[int(.6 * SR):]           # skip cold-open hit
    xf = 2 * SR; seg = y[:-xf]; o = [seg[:xf] * 0]
    res = seg.copy()
    while len(res) < total * SR + SR:
        w = np.linspace(0, 1, xf)[:, None]
        tail = res[-xf:] * (1 - w) + y[:xf] * w
        res = np.concatenate([res[:-xf], tail, y[xf:-xf]])
    return res[:int(total * SR) + SR]
lv = {'nostalgia': -33, 'retro90': -33.5, 'night': -31, 'comedy_tense': -30.5}
B = {}
for k in lv:
    y = looped(k, END + 2); B[k] = y * 10 ** ((lv[k] - rms_db(y)) / 20)
S = {s['id']: s for s in CUES['segs']}
def sb(i): return S[i]['t0']
plan = [(7.2, 'nostalgia'), (L['alarm']['s'] - .6, 'comedy_tense'), (L['alarm']['e'] + .6, 'nostalgia'),
        (sb('G'), 'retro90'), (L['map']['s'] - .5, 'comedy_tense'), (L['map']['e'] + .4, 'retro90'),
        (sb('K'), 'nostalgia'), (sb('O'), 'retro90'), (L['bandsalat']['s'] - .4, 'comedy_tense'), (L['bandsalat']['e'] + .5, 'retro90'),
        (L['bait_abo']['s'] - .3, 'night'), (L['run']['s'] - .8, 'comedy_tense'), (L['station']['s'] - .3, 'nostalgia')]
env = {k: np.zeros(N, np.float32) for k in B}
XF = int(1.5 * SR)
for j, (t0, k) in enumerate(plan):
    t1 = plan[j + 1][0] if j + 1 < len(plan) else END
    a, b = int(t0 * SR), int(t1 * SR); e = env[k]
    e[a:b] = 1
    e[max(0, a - XF // 2):a + XF // 2] = np.maximum(e[max(0, a - XF // 2):a + XF // 2], np.linspace(0, 1, len(e[max(0, a - XF // 2):a + XF // 2])))
    if j + 1 < len(plan): e[b - XF // 2:b + XF // 2] = np.minimum(1, np.linspace(1, 0, XF))
gain = np.ones(N, np.float32)
for q in ('q1', 'q2', 'q3'):                                     # 2 s of music after each question: gentle swell
    a, b = int(L[q]['e'] * SR), int((L[q]['e'] + 2.2) * SR); gain[a:b] = 1 + .6 * np.sin(np.linspace(0, np.pi, b - a))
run_a, run_b = int((L['run']['s'] - .8) * SR), int(L['station']['s'] * SR); gain[run_a:run_b] *= 1.35   # the run is a bit louder
fo = int(1.6 * SR); gain[N - SR - fo:N - SR] *= np.linspace(1, 0, fo); gain[N - SR:] = 0
for k in B: out[:] += B[k][:N] * (env[k] * gain)[:, None]
print('music-only rms dB', round(rms_db(out[int(30*SR):int(600*SR)] - (np.stack([vo,vo],1)*.7071)[int(30*SR):int(600*SR)]),1), 'vo active', round(rms_db(vo[act]),1))
# intro: chase bed 0-6.6 (tense), lifted from the approved test mix
nt = B['night'][:int(6.6 * SR)].copy(); f = np.ones(len(nt)); f[-int(.5 * SR):] = np.linspace(1, 0, int(.5 * SR)); put(nt * 10 ** (2 / 20) * f[:, None], 0)
# ---------- SFX: intro (as in the approved test) + scene cues
intro = [(0.3, 'engine', .5, .6), (1.4, 'engine', .5, -.5), (2.35, 'engine', .6, .7), (4.1, 'engine', .5, -.4), (5.2, 'engine', .5, .5),
         (2.55, 'bark', 1, .2), (5.55, 'whoosh', 1.4, 0), (6.05, 'thud', 1.6, 0), (7.35, 'alarm', 1, -.35), (7.95, 'whoosh', 1.2, 0),
         (11.2, 'whoosh', 1, 0), (11.38, 'pop', 1, 0), (14.4, 'boing', 1, 0), (14.85, 'bark', .9, .15), (18.35, 'whoosh', 1.1, 0)]
intro += [(k * .2, 'step', .8, .1 if k % 2 else -.1) for k in range(30)]
pb = np.ceil(19.85 * 3.4)
intro += [((pb + k) / 3.4, 'pager', .9, .1) for k in range(4)]
g = np.random.default_rng(97); wn = g.standard_normal(int(.55 * SR)).astype(np.float32); wn *= np.r_[np.linspace(0, 1, 480), np.ones(len(wn) - 480 - 5760), np.linspace(1, 0, 5760)]
put(wn * .16, 6.1)
cues = [(t, k, gg, p) for t, k, gg, p in intro] + [(c[0], c[1], c[2] if len(c) > 2 and isinstance(c[2], (int, float)) else 1, c[3] if len(c) > 3 and isinstance(c[3], (int, float)) else 0) for c in [c[:-1] for c in CUES['cues']] if isinstance(c[0], (int, float))]
SFXG = .55
cache = {}; cnt = {}
for t, k, gg, p in cues:
    n = cnt.get(k, 0); cnt[k] = n + 1; key = (k, n % 4)
    if key not in cache: cache[key] = FX.make(k, n % 4, '/home/user/bruno31/Wurst_Wuff.wav')
    put(cache[key], t, FX.GAIN.get(k, .1) * min(float(gg), 1.2) * SFXG, float(max(-1, min(1, p))))
y = (out * 0.5)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-13:TP=-2:LRA=11', '-ar', str(SR), sys.argv[1]], input=y.astype(np.float32).tobytes(), check=True)
print('mixed', sys.argv[1], len(cues), 'cues', round(END, 1), 's')
