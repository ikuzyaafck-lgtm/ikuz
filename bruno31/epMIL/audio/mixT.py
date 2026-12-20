# trailer mix: VO snippets from the full take + tense bed + SFX; loudnorm -11.5 LUFS
import sys, subprocess, numpy as np
sys.path.insert(0, '/home/user/bruno31/ep97/audio'); import sfx97 as FX
SR = 48000; DUR = 15.6; N = int(DUR * SR)
def load(f, ch=1):
    y = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    return y.reshape(-1, ch) if ch > 1 else y
out = np.zeros((N, 2), np.float32)
def put(x, t, g=1.0):
    i = int(t * SR)
    if x.ndim == 1: x = np.stack([x, x], 1) * .7071
    n = min(len(x), N - i)
    if n > 0: out[i:i + n] += x[:n] * g
vo = load('vo_raw.wav'); vod = np.zeros(N, np.float32)
CL = [(0.0,0.0,1.86),(2.0,1.86,4.32),(4.7,41.2,43.2),(6.45,66.95,68.8),(8.35,81.25,83.35),(10.55,99.58,100.85),(12.1,131.5,132.85),(13.5,274.75,275.45),(14.1,277.85,279.4)]
for t, a, b in CL:
    seg = vo[int(a*SR):int(b*SR)].copy(); f = int(.02*SR); seg[:f] *= np.linspace(0,1,f); seg[-f:] *= np.linspace(1,0,f)
    i = int(t*SR); n = min(len(seg), N-i); vod[i:i+n] += seg[:n]
act = np.abs(vod) > 1e-3; vod *= 10 ** ((-16 - 20*np.log10(np.sqrt(np.mean(vod[act]**2)))) / 20); put(vod, 0)
mus = load('music_trailer.wav', 2)[:N]; mus = np.pad(mus, ((0, N-len(mus)), (0,0)))
mus *= 10 ** ((-23 - 20*np.log10(np.sqrt(np.mean(mus[SR:]**2)))) / 20)
def box(x, w): c = np.cumsum(np.r_[np.zeros(w//2+1), x, np.zeros(w)]); return (c[w:w+len(x)] - c[:len(x)]) / w
env = box(box((np.abs(vod) > 3e-3).astype(np.float32), int(.05*SR)), int(.3*SR)); g = 1 - .35*np.clip(env*4, 0, 1)
fo = int((DUR-.6)*SR); g[fo:] *= np.linspace(1, 0, N-fo); out += mus * g[:, None]
ev = [(1.9,'static',1.6),(1.88,'whoosh',1)] + [(t-.05,'whoosh',.8) for t in (4.55,6.35,8.2,9.35,10.4,12.0,13.4,14.45)]
ev += [(5.1,'coin',1),(5.85,'coin',1),(5.12,'pop',.8),(5.87,'pop',.8),(7.15,'sparkle',1.2),(7.2,'cash',1),(8.5,'slurp',1),(9.6,'water',.6),
       (10.4,'crowd',1.4),(11.0,'crowd',1.2),(12.25,'crash',1.3),(12.95,'crash',1.1),(12.6,'thud',.8),(13.4,'engine',1.2),(14.1,'brakes',1.3),(14.75,'bark',.8),(15.05,'bark',.7),(1.3,'click',.5)]
for t, k, gg in ev:
    x = FX.make(k).astype(np.float32); put(x, t, FX.GAIN.get(k, .1) * gg)
rn = np.random.default_rng(3).standard_normal(int(1.5*SR)).astype(np.float32)
rn = np.convolve(rn, np.ones(6)/6, 'same') * .05; rn *= np.r_[np.linspace(0,1,int(.15*SR)), np.ones(len(rn)-int(.3*SR)), np.linspace(1,0,int(.15*SR))]; put(rn, 12.0)
import wave
y = np.clip(out, -1, 1); w = wave.open('trailer_mix_raw.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','trailer_mix_raw.wav','-af','loudnorm=I=-11.5:TP=-1:LRA=11','-ar','48000','trailer_mix.wav'],check=True)
print('ok')
