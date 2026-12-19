# Final mix «1 € pro Sekunde»: VO + quiet music beds (louder only in the tense moments) + procedural SFX cues.
# Lessons from 1997: bed −35 dB (VO −16), tense −29 dB, question swell ≤ +3 dB, music ducks 2 dB under speech,
# fade starts only after the LAST word (+0.6 s) — the last sentence is never cut.
# usage: python3 -I mixEU.py <out.wav>   (reads ../timeline.json, cues.json, music/*.wav, video_eu/public/vo.wav)
import json, subprocess, sys, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, '/home/user/bruno31/ep97/audio')
import sfx97 as FX
SR = 48000
TL = json.load(open(HERE + '/../timeline.json')); CUES = json.load(open(HERE + '/cues.json'))
L = {l['id']: l for l in TL['lines']}; END = TL['end']; N = int(END * SR) + SR
def load(f, ch=1):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    return y.reshape(-1, ch) if ch > 1 else y
def box(x, w):
    c = np.cumsum(np.r_[np.zeros(w // 2 + 1), x, np.zeros(w)]); return (c[w:w + len(x)] - c[:len(x)]) / w
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
out = np.zeros((N, 2), np.float32)
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0: return
    if x.ndim == 1: x = np.stack([x * np.sqrt(1 - pan), x * np.sqrt(1 + pan)], 1) * .7071
    a = max(0, -i); n = min(len(x) - a, N - i - a); out[i + a:i + a + n] += x[a:a + n] * g
vo = load('/home/user/project/video_eu/public/vo.wav')[:N]; vo = np.pad(vo, (0, N - len(vo)))
act = np.abs(vo) > 1e-3; vo *= 10 ** ((-16 - rms_db(vo[act])) / 20); put(vo, 0, 1.0)
def looped(name, total):
    y = load(f'{HERE}/music/{name}.wav', 2); y = y[int(.6 * SR):]
    xf = 2 * SR; res = y[:-xf].copy()
    while len(res) < total * SR + SR:
        w = np.linspace(0, 1, xf)[:, None]; res = np.concatenate([res[:-xf], res[-xf:] * (1 - w) + y[:xf] * w, y[xf:-xf]])
    return res[:int(total * SR) + SR]
B = {k: looped(k, END + 2) for k in ('cosmic', 'retro90', 'night', 'comedy_tense')}
for k in B: B[k] *= 10 ** ((-35 - rms_db(B[k])) / 20)          # every bed at −35 dB; per-section level below
S = {s['id']: s for s in CUES['segs']}; sb = lambda i: S[i]['t0']
s_, e_ = lambda i: L[i]['s'], lambda i: L[i]['e']
TENSE = 6.0   # dB above the bed for tense sections (→ −29 dB)
plan = [(0, 'comedy_tense', TENSE), (e_('hook') + .2, None, 0), (s_('wake') - 1.2, 'cosmic', 0), (sb('C'), 'retro90', 0),
        (s_('frozen') - .3, 'comedy_tense', TENSE), (e_('kiosk') + .3, 'retro90', 0), (sb('H'), 'night', 1), (sb('I'), 'retro90', 0),
        (s_('delay') - .3, 'comedy_tense', 3), (s_('arrive') - .3, 'comedy_tense', TENSE), (e_('till') + .5, 'retro90', 0),
        (sb('O'), 'cosmic', 0), (sb('P'), 'night', 1), (s_('night3') - .3, 'comedy_tense', TENSE - 2), (s_('prove'), 'night', 1),
        (s_('grab') - .2, 'comedy_tense', TENSE), (s_('after') - 4.0, 'night', TENSE), (s_('cashier') - .3, 'night', 1), (s_('felixend') - 1.0, 'cosmic', 2)]
XF = int(1.5 * SR); mus = np.zeros((N, 2), np.float32)
for j, (t0, k, db) in enumerate(plan):
    t1 = plan[j + 1][0] if j + 1 < len(plan) else END
    if k is None: continue
    a, b = max(0, int(t0 * SR) - XF // 2), min(N, int(t1 * SR) + XF // 2)
    e = np.ones(b - a, np.float32); n = min(XF, len(e) // 2); e[:n] = np.linspace(0, 1, n); e[-n:] = np.linspace(1, 0, n)
    mus[a:b] += B[k][a:b] * (e * 10 ** (db / 20))[:, None]
gain = np.ones(N, np.float32)
for q in ('q1', 'q2'):
    a, b = int(e_(q) * SR), int((e_(q) + 2.0) * SR); gain[a:b] = 1 + .4 * np.sin(np.linspace(0, np.pi, b - a))
k = int(.05 * SR); env = box(box((np.abs(vo) > 3e-3).astype(np.float32), k), int(.3 * SR))
gain *= 1 - .2 * np.clip(env * 4, 0, 1)                                             # −2 dB duck under speech
last = max(l['e'] for l in TL['lines']); fa = int((last + .6) * SR); fo = int(2.4 * SR)
gain[fa:fa + fo] *= np.linspace(1, 0, len(gain[fa:fa + fo])); gain[fa + fo:] = 0
mo = mus * gain[:, None]
# peak guard: music never above −28 dB in any 0.5 s window (smooth gain)
w = int(.5 * SR); p = np.sqrt(box((mo ** 2).mean(1), w)) + 1e-9
g2 = np.minimum(1, 10 ** (-28 / 20) / p); g2 = box(g2, w); mo *= g2[:, None]
out += mo; win = SR
peaks = [rms_db(mo[i:i + win]) for i in range(int(10 * SR), N - win, win)]
print('music rms dB: median %.1f  loudest 1-s %.1f' % (np.median(peaks), max(peaks)), '| vo active', round(rms_db(vo[act]), 1))
cues = [(c[0], c[1], c[2] if len(c) > 2 and isinstance(c[2], (int, float)) else 1, c[3] if len(c) > 3 and isinstance(c[3], (int, float)) else 0) for c in [c[:-1] for c in CUES['cues']] if isinstance(c[0], (int, float))]
cache, cnt = {}, {}
for t, kk, gg, p in cues:
    n = cnt.get(kk, 0); cnt[kk] = n + 1; key = (kk, n % 4)
    if key not in cache: cache[key] = FX.make(kk, n % 4, '/home/user/bruno31/Wurst_Wuff.wav')
    put(cache[key], t, FX.GAIN.get(kk, .1) * min(float(gg), 1.2) * .55, float(max(-1, min(1, p))))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-11.5:TP=-1.0:LRA=11', '-ar', str(SR), sys.argv[1]], input=(out * .5).astype(np.float32).tobytes(), check=True)
# master: 1.5 dB louder than 1997 (−13 → −11.5 LUFS, ≈ +20 %), voice/music/sfx raised equally
print('mixed', sys.argv[1], len(cues), 'cues', round(END, 1), 's; last word ends', round(last, 2), '→ music silent from', round(last + 3.0, 2))
