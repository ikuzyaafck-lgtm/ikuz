# Final mix for a long episode (Nachbar e1–e3, Fußball): VO (−16 dB RMS, mono centre) + music beds from <EP>/audio/music_plan.json
# [[t, bed|null, dB], ...] (bed −35 dB base, ducked under the voice, swell to −17 dB in the 1-s pauses after the 3 questions)
# + SFX cues of <EP>/scenes/*.cues.json + fade-out after the last word. Master loudnorm −11.5 LUFS.
# usage: python3 -I mixLong.py <EP dir> <out.wav>
import json, subprocess, sys, os, glob, wave, numpy as np
sys.path.insert(0, '/home/user/bruno31/ep97/audio'); import sfx97 as FX
EP, OUTF = sys.argv[1], sys.argv[2]
SR = 48000; VO = json.load(open(EP + '/audio/vo_final.json')); END = VO['end']; N = int(END * SR) + SR
BEDS = ['/home/user/bruno31/epNB/audio/music', '/home/user/bruno31/epMIL/audio/music', '/home/user/bruno31/epEU/audio/music']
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
vo = load(EP + '/audio/vo.wav')[:N]; vo = np.pad(vo, (0, N-len(vo))); act = np.abs(vo) > 1e-3; vo *= 10**((-16-rms_db(vo[act]))/20); put(vo, 0)
def bedfile(k):
    for d in BEDS:
        if os.path.exists(f'{d}/{k}.wav'): return f'{d}/{k}.wav'
    raise SystemExit('no bed ' + k)
cache = {}
def looped(name, total):
    if name in cache: return cache[name]
    y = load(bedfile(name), 2); y = y[int(.1*SR):]; xf = 2*SR; res = y[:-xf].copy()
    while len(res) < total*SR + SR:
        w = np.linspace(0,1,xf)[:,None]; res = np.concatenate([res[:-xf], res[-xf:]*(1-w)+y[:xf]*w, y[xf:-xf]])
    res = res[:int(total*SR)+SR]; res *= 10**((-35-rms_db(res))/20); cache[name] = res; return res
plan = json.load(open(EP + '/audio/music_plan.json'))
XF = int(1.5*SR); mus = np.zeros((N,2), np.float32)
for j,(t0,k,db) in enumerate(plan):
    t1 = plan[j+1][0] if j+1 < len(plan) else END
    if k is None: continue
    B = looped(k, END+2)
    a, b = max(0,int(t0*SR)-XF//2), min(N,int(t1*SR)+XF//2)
    e = np.ones(b-a, np.float32); n = min(XF, len(e)//2); e[:n] = np.linspace(0,1,n); e[-n:] *= np.linspace(1,0,n)
    off = a   # beds run in timeline time (continuity when the same bed comes back)
    mus[a:b] += B[off:off+(b-a)]*(e*10**(db/20))[:,None]
gain = np.ones(N, np.float32)
for q in VO['questions']:
    a, b = int(q*SR), int((q+1.3)*SR); gain[a:b] = 1 + 3.0*np.sin(np.linspace(0, np.pi, b-a))**.5
env = box(box((np.abs(vo) > 3e-3).astype(np.float32), int(.05*SR)), int(.3*SR)); gain *= 1 - .2*np.clip(env*4, 0, 1)
last = max(s['e'] for s in VO['segs']); fa = int((last+.6)*SR); fo = int(2.2*SR); gain[fa:fa+fo] *= np.linspace(1,0,len(gain[fa:fa+fo])); gain[fa+fo:] = 0
mo = mus*gain[:,None]; w = int(.5*SR); p = np.sqrt(box((mo**2).mean(1), w))+1e-9; cap = np.full(N, 10**(-28/20), np.float32)
for q in VO['questions']: cap[int((q-.1)*SR):int((q+1.1)*SR)] = 10**(-17/20)
g2 = box(np.minimum(1, cap/p), w); mo *= g2[:,None]; out += mo
cues = []
for f in sorted(glob.glob(EP + '/scenes/*.cues.json')): cues += json.load(open(f))
fx = {}
for c in cues:
    t, k = c[0], c[1]; g = c[2] if len(c) > 2 else 1
    if k not in fx: fx[k] = FX.make(k).astype(np.float32)
    put(fx[k], t, FX.GAIN.get(k, .1)*g)
y = np.clip(out, -1, 1); raw = OUTF.replace('.wav','_raw.wav')
wv = wave.open(raw,'wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((y*32767).astype(np.int16).tobytes()); wv.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af','loudnorm=I=-11.5:TP=-1:LRA=11','-ar','48000',OUTF],check=True)
print('mixed', len(cues), 'cues, END', END)
