# 15 s style test mix: quiet night underscore (louder only in the tense shots) + SFX on every action.
import sys, subprocess, numpy as np
sys.path.insert(0, '/home/user/bruno31/ep97/audio')
import sfx97
SR = 48000; D = 15.0; N = int(D * SR)
def load(f):
    y = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy(); return y
db = lambda x: 10 ** (x / 20)
m = load('audio/m_night.wav')[:N]; m = np.pad(m, ((0, N - len(m)), (0, 0)))
rms = np.sqrt(np.mean(m ** 2)) + 1e-9; m = m / rms
# music level curve: calm -32 dB, tense shots (shop countdown, phone, fight) -26 dB
t = np.arange(N) / SR
lvl = np.interp(t, [0, 5.0, 5.8, 10.4, 11.0, 12.6, 13.0, 14.2, 15], [-33, -33, -26, -26, -31, -31, -27, -27, -60])
out = m * db(lvl)[:, None]
WUFF = '/home/user/bruno31/Wurst_Wuff.wav'
def add(kind, at, g=1.0, pan=0.0, seed=0):
    x = sfx97.make(kind, seed, WUFF if kind == 'bark' else None).astype(np.float32) * sfx97.GAIN.get(kind, .1) * g * 1.8
    i = int(at * SR); n = min(len(x), N - i)
    if n <= 0: return
    out[i:i+n, 0] += x[:n] * (1 - max(0, pan)); out[i:i+n, 1] += x[:n] * (1 + min(0, pan))
for c in [3.8, 5.8, 8.4, 10.4, 12.8]: add('whoosh', c - .2, .9)
add('crowd', 0.1, .8); add('crowd', 1.6, .6, seed=1); add('ring_bell', 0.4, .3)
for k in range(10): add('step', 3.85 + k * .19, 1.2, seed=k)
add('door', 5.75, .8)
for k in range(5): add('beep', 5.8 + k * .6, 1.0 + k * .15, seed=k)
for k in range(4): add('click', 8.45 + k * .4, .8, seed=k)
add('static', 9.5, 1.0); add('alarm', 9.65, 1.0); add('thud', 9.65, 1.0)
add('pop', 10.6, .5); add('pop', 11.6, .5, seed=1)
add('bark', 12.9, .9); add('rustle', 13.0, 1.0); add('bark', 13.6, 1.0, seed=1)
add('crash', 13.85, .8); add('thud', 14.0, 1.0); add('boing', 14.2, .8); add('bark', 14.4, .7, seed=2)
pk = np.max(np.abs(out)); out = out / max(1, pk / .89)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-16:TP=-2','-ar','48000','audio/test_mix.wav'],input=out.astype(np.float32).tobytes(),check=True)
print('ok')
