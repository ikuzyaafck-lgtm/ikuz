# Final mix epMIL: VO (−16) + music beds per section (bed −35 dB, tense −29 dB, swell after the 3 questions) + SFX cues of P1..P5
# + silence at the black after 3-2-1. Master loudnorm −11.5 LUFS. usage: python3 -I mixMIL.py out.wav
import json, subprocess, sys, os, glob, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, '/home/user/bruno31/ep97/audio'); import sfx97 as FX
SR = 48000; VO = json.load(open(H + '/vo_final.json')); END = VO['end']; N = int(END * SR) + SR
def load(f, ch=1):
    y = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    return y.reshape(-1, ch) if ch > 1 else y
def box(x, w): c = np.cumsum(np.r_[np.zeros(w//2+1), x, np.zeros(w)]); return (c[w:w+len(x)] - c[:len(x)]) / w
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
out = np.zeros((N, 2), np.float32)
def put(x, t, g=1.0, pan=0.0):
    i = int(t*SR)
    if i >= N or i + len(x) <= 0: return
    if x.ndim == 1: x = np.stack([x*np.sqrt(1-pan), x*np.sqrt(1+pan)], 1)*.7071
    a = max(0, -i); n = min(len(x)-a, N-i-a); out[i+a:i+a+n] += x[a:a+n]*g
vo = load(H + '/vo.wav')[:N]; vo = np.pad(vo, (0, N-len(vo))); act = np.abs(vo) > 1e-3; vo *= 10**((-16-rms_db(vo[act]))/20); put(vo, 0)
MD = H + '/music'   # new beds from music3.py (lofi/hope/clock/rainpiano)
def looped(name, total):
    y = load(f'{MD}/{name}.wav', 2); y = y[int(.1*SR):]; xf = 2*SR; res = y[:-xf].copy()
    while len(res) < total*SR + SR:
        w = np.linspace(0,1,xf)[:,None]; res = np.concatenate([res[:-xf], res[-xf:]*(1-w)+y[:xf]*w, y[xf:-xf]])
    return res[:int(total*SR)+SR]
B = {k: looped(k, END+2) for k in ('lofi','hope','clock','rainpiano')}
for k in B: B[k] *= 10**((-35-rms_db(B[k]))/20)
T6 = 6.0
plan = [(0,'clock',T6),(7.0,'hope',1),(15.0,'rainpiano',1),(43.5,'hope',0),(56.3,'lofi',0),(102.0,'lofi',2),(122.06,'lofi',0),
        (129.0,'clock',T6),(156.0,'rainpiano',0),(170.0,'hope',3),(203.0,'clock',T6-2),(240.0,'clock',T6),
        (267.85,None,0),(268.6,'rainpiano',0),(300.0,'hope',3)]
XF = int(1.5*SR); mus = np.zeros((N,2), np.float32)
for j,(t0,k,db) in enumerate(plan):
    t1 = plan[j+1][0] if j+1 < len(plan) else END
    if k is None: continue
    xf = XF if t0 != 268.6 else int(.4*SR)
    a, b = max(0,int(t0*SR)-xf//2), min(N,int(t1*SR)+XF//2)
    e = np.ones(b-a, np.float32); n = min(xf, len(e)//2); e[:n] = np.linspace(0,1,n)
    m = min(XF, len(e)//2); e[-m:] *= np.linspace(1,0,m)
    mus[a:b] += B[k][a:b]*(e*10**(db/20))[:,None]
gain = np.ones(N, np.float32)
for q in VO['questions']:
    a, b = int(q*SR), int((q+1.3)*SR); gain[a:b] = 1 + 3.0*np.sin(np.linspace(0, np.pi, b-a))**.5
env = box(box((np.abs(vo) > 3e-3).astype(np.float32), int(.05*SR)), int(.3*SR)); gain *= 1 - .2*np.clip(env*4, 0, 1)
bl0, bl1 = int(267.85*SR), int(268.5*SR); gain[bl0:bl1] = 0
last = max(s['e'] for s in VO['segs']); fa = int((last+.6)*SR); fo = int(2.4*SR); gain[fa:fa+fo] *= np.linspace(1,0,len(gain[fa:fa+fo])); gain[fa+fo:] = 0
mo = mus*gain[:,None]; w = int(.5*SR); p = np.sqrt(box((mo**2).mean(1), w))+1e-9; cap = np.full(N, 10**(-28/20), np.float32)
for q in VO['questions']: cap[int((q-.1)*SR):int((q+1.1)*SR)] = 10**(-17/20)   # the 1-s music moment after each question is clearly audible
g2 = box(np.minimum(1, cap/p), w); mo *= g2[:,None]; out += mo
cues = []
for f in sorted(glob.glob(H + '/../scenes/P*.cues.json')): cues += json.load(open(f))
cache = {}
for c in cues:
    t, k = c[0], c[1]; g = c[2] if len(c) > 2 else 1
    if 267.85 <= t < 268.5: continue
    if k not in cache: cache[k] = FX.make(k).astype(np.float32)
    put(cache[k], t, FX.GAIN.get(k, .1)*g)
import wave
y = np.clip(out, -1, 1); raw = sys.argv[1].replace('.wav','_raw.wav')
wv = wave.open(raw,'wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((y*32767).astype(np.int16).tobytes()); wv.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af','loudnorm=I=-11.5:TP=-1:LRA=11','-ar','48000',sys.argv[1]],check=True)
print('mixed', len(cues), 'cues, END', END)
