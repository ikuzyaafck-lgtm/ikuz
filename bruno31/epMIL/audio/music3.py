"""New procedural beds for epMIL (numpy only, no samples) — a different vibe from the cosmic/retro90/night/comedy_tense beds.
usage: python3 -I music3.py <outdir>   → lofi.wav, hope.wav, clock.wav, rainpiano.wav (≈64 s each, loop-friendly, stereo 44.1 kHz)
  lofi       82 bpm, warm Rhodes maj7/9 chords, swung soft boom-bap, sub bass, vinyl crackle (relaxed everyday)
  hope       96 bpm, bright piano arpeggios I–V–vi–IV, soft pad, light claps (rise / happy end)
  clock      120 bpm, tick-tock woodblocks, pulsing low bass, minor string pad, risers (tense, time running out)
  rainpiano  68 bpm, sparse sad piano + airy pad, no drums (rain, lonely)
"""
import sys, os, wave, numpy as np
SR = 44100; rng = np.random.default_rng(7)
def t_(d): return np.arange(int(d*SR))/SR
def fft_f(x, fn):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(X*fn(f), len(x))
def lp(x, fc, o=2): return fft_f(x, lambda f: 1/np.sqrt(1+(f/fc)**(2*o)))
def hp(x, fc, o=2): return fft_f(x, lambda f: 1/np.sqrt(1+(fc/np.maximum(f,1e-3))**(2*o)))
def mtof(m): return 440*2**((m-69)/12)
def add(buf, x, t, g=1.0, pan=0.0):
    i = int(t*SR); n = min(len(x), len(buf)-i)
    if n <= 0: return
    buf[i:i+n, 0] += x[:n]*g*np.sqrt(.5-pan*.5)*1.414; buf[i:i+n, 1] += x[:n]*g*np.sqrt(.5+pan*.5)*1.414
def rhodes(m, d):
    t = t_(d); f = mtof(m); e = np.exp(-t*2.2)*(1-np.exp(-t*300))
    x = np.sin(2*np.pi*f*t + .6*np.exp(-t*6)*np.sin(2*np.pi*f*t)) + .25*np.sin(2*np.pi*2*f*t)*np.exp(-t*5)
    return x*e*(1+.18*np.sin(2*np.pi*4.5*t))
def piano(m, d, bright=1.0):
    t = t_(d); f = mtof(m); x = np.zeros_like(t)
    for k, a in enumerate([1, .55, .32, .2, .12, .07]):
        x += a*np.sin(2*np.pi*f*(k+1)*(1+.0004*k*k)*t)*np.exp(-t*(1.6+k*1.3*bright))
    return x*(1-np.exp(-t*600))
def pad(ms, d, bright=1200):
    t = t_(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-.004, 0, .004): x += np.sin(2*np.pi*mtof(m)*(1+det)*t + rng.uniform(0, 6))
    e = np.minimum(1, t/1.2)*np.minimum(1, (d-t)/1.2); return lp(x*e, bright)/len(ms)
def kick(): t = t_(.35); return np.sin(2*np.pi*(50+90*np.exp(-t*30))*t)*np.exp(-t*9)
def snare(): t = t_(.25); return hp(rng.standard_normal(len(t)), 1200)*np.exp(-t*18)*.6 + np.sin(2*np.pi*190*t)*np.exp(-t*25)*.4
def hat(): t = t_(.06); return hp(rng.standard_normal(len(t)), 7000)*np.exp(-t*70)
def clap(): t = t_(.2); n = hp(rng.standard_normal(len(t)), 900); e = sum(np.exp(-np.maximum(0, t-k*.011)*60)*(t >= k*.011) for k in range(3)); return n*e*.5
def wood(f): t = t_(.12); return np.sin(2*np.pi*f*t)*np.exp(-t*45)
def bass(m, d): t = t_(d); f = mtof(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(2*np.pi*2*f*t))*np.minimum(1, t/.01)*np.exp(-t*1.2)
def riser(d): t = t_(d); return hp(rng.standard_normal(len(t)), 500)*(t/d)**2*.4
def crackle(n):
    x = lp(rng.standard_normal(n), 3000)*.015; idx = rng.integers(0, n, n//1800); x[idx] += rng.uniform(-.5, .5, len(idx)); return x
def master(buf, name, out):
    for ch in range(2): buf[:, ch] = lp(buf[:, ch], 11000)
    buf /= np.max(np.abs(buf))+1e-9; buf *= 10**(-3/20)
    f = int(.05*SR); buf[:f] *= np.linspace(0, 1, f)[:, None]; buf[-f:] *= np.linspace(1, 0, f)[:, None]
    w = wave.open(os.path.join(out, name+'.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf*32767).astype(np.int16).tobytes()); w.close(); print(name, round(len(buf)/SR, 1), 's')

def lofi(out):
    bpm = 82; b = 60/bpm; bars = 22; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[60, 64, 67, 71, 74], [57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [55, 59, 62, 65, 69]]   # Cmaj9 Am9 Fmaj9 G9
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]
        for k, m in enumerate(ch): add(buf, rhodes(m, 4*b), t0+k*.012, .16, (k-2)*.15)
        add(buf, rhodes(ch[2]+12, 1.2), t0+2.5*b, .07, .3)
        add(buf, bass(ch[0]-24, 2*b), t0, .5); add(buf, bass(ch[0]-24, b), t0+2.5*b, .4)
        for s in range(8):
            sw = .09*b if s % 2 else 0
            add(buf, hat(), t0+s*.5*b+sw, .12 if s % 2 else .18, .3)
        add(buf, kick(), t0, .7); add(buf, kick(), t0+2.5*b, .55); add(buf, snare(), t0+b, .35); add(buf, snare(), t0+3*b, .35)
    buf[:, 0] += crackle(len(buf)); buf[:, 1] += crackle(len(buf))
    buf = np.stack([lp(buf[:, 0], 5200), lp(buf[:, 1], 5200)], 1); master(buf, 'lofi', out)

def hope(out):
    bpm = 96; b = 60/bpm; bars = 26; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62]]   # D A Bm G
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]; I = min(1, bar/12)
        arp = [ch[0], ch[1], ch[2], ch[1]+12, ch[2]+12, ch[1]+12, ch[2], ch[1]]
        for s, m in enumerate(arp): add(buf, piano(m, 1.4), t0+s*.5*b, .16, (s % 2-.5)*.4)
        add(buf, piano(ch[0]-12, 3), t0, .22); add(buf, pad([ch[0], ch[1], ch[2], ch[0]+12], 4*b, 2500), t0, .1+.08*I)
        if bar >= 4:
            add(buf, kick(), t0, .35*I); add(buf, kick(), t0+2*b, .3*I); add(buf, lp(clap(),4000), t0+b, .2*I); add(buf, lp(clap(),4000), t0+3*b, .2*I)
            for s in range(8): add(buf, hat(), t0+s*.5*b, .045*I, -.3)
        if bar % 8 == 7: add(buf, riser(4*b), t0, .25)
    master(buf, 'hope', out)

def clock(out):
    bpm = 120; b = 60/bpm; bars = 32; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[45, 57, 60, 64], [41, 53, 57, 60], [38, 50, 53, 57], [40, 52, 56, 59]]   # Am F Dm E
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]; I = min(1, bar/16)
        for s in range(4): add(buf, wood(1900 if s % 2 == 0 else 1400), t0+s*b, .35, -.4 if s % 2 == 0 else .4)
        for s in range(8): add(buf, bass(ch[0]-12, .5*b*.9), t0+s*.5*b, .35+.15*I)
        add(buf, pad(ch[1:], 4*b, 900+1200*I), t0, .22)
        if bar >= 8:
            add(buf, kick(), t0, .5*I); add(buf, kick(), t0+2*b, .5*I)
            for s in range(16): add(buf, hat(), t0+s*.25*b, .05*I, .2)
        if bar % 8 == 7: add(buf, riser(4*b), t0, .3)
    master(buf, 'clock', out)

def rainpiano(out):
    bpm = 68; b = 60/bpm; bars = 18; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
    mel = [76, 74, 72, 71, 72, 69, 67, 69]
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]
        add(buf, pad([c-12 for c in ch]+[ch[0]], 4*b, 900), t0, .18)
        add(buf, piano(ch[0]-12, 4), t0, .2)
        for s, m in enumerate(ch): add(buf, piano(m, 3, .7), t0+(s+1)*b*.66, .1, (s-1)*.3)
        add(buf, piano(mel[bar % 8], 3, .6), t0+2*b, .14, .2)
    n = lp(rng.standard_normal(len(buf)), 2500)*.007; buf[:, 0] += n; buf[:, 1] += np.roll(n, 999)
    master(buf, 'rainpiano', out)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for f in (lofi, hope, clock, rainpiano): f(out)
