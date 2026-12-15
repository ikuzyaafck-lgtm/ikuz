"""Procedural tense / building underscore for the "Was waere, wenn...?" shorts (numpy only, no samples).

Usage: python3 -I music2.py <out.wav> <PRESET> <DUR> <COLD> <END> [HITS]
  PRESET  cosmic | night | comedy_tense | retro90
  DUR     total length (s)
  COLD    end of the wordless cold open: drone + riser build into a hard hit exactly at COLD
  END     speech end: drums/pulse stop, a chord rings out, cosine fade to silence at DUR
  HITS    comma-separated seconds for extra impacts (optional)

After COLD the underscore is grid-locked to COLD (beat 0 = the hit) and keeps building:
layers enter as the intensity I = (t-COLD)/(END-COLD) rises, filters open, risers before
each 8-bar section. The master gets a dip at 1-4 kHz (room for the voice), a soft top
roll-off, a gentle look-ahead limiter and is normalised to -3 dBFS peak.
44.1 kHz, stereo, 16-bit.
"""
import os, sys, wave
import numpy as np

SR = 44100
if len(sys.argv) < 6:
    sys.exit(__doc__)
OUT, PRESET = sys.argv[1], sys.argv[2]
DUR, COLD, END = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
HITS = [float(x) for x in sys.argv[6].split(",") if x.strip()] if len(sys.argv) > 6 and sys.argv[6].strip() else []
N = int(round(SR * DUR))
rng = np.random.default_rng(sum(map(ord, PRESET)) + 11)  # deterministic per preset

note = lambda m: 440.0 * 2 ** ((np.asarray(m, float) - 69) / 12)


# ---------------------------------------------------------------- DSP helpers
def tarr(n): return np.arange(n) / SR

def _resp(n, fn):
    f = np.fft.rfftfreq(n, 1 / SR); return fn(f)

def fft_filter(x, fn):
    """zero-phase filtering with an arbitrary magnitude response fn(freq)"""
    n = len(x); m = 1 << int(np.ceil(np.log2(n + 2048)))
    X = np.fft.rfft(x, m); X *= _resp(m, fn)
    return np.fft.irfft(X, m)[:n]

def lp(x, fc, order=2): return fft_filter(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order)))
def hp(x, fc, order=2): return fft_filter(x, lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))
def bp(x, lo, hi): return fft_filter(x, lambda f: 1 / np.sqrt(1 + (f / hi) ** 4) / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 4))

def tvlp(x, fc_curve, grid=(150, 250, 400, 650, 1000, 1600, 2500, 4000)):
    """time-varying low-pass: crossfade between statically filtered copies (log-interp of cutoff)"""
    lg = np.log(np.array(grid, float)); c = np.clip(np.log(np.maximum(fc_curve, 1)), lg[0], lg[-1])
    pos = np.interp(c, lg, np.arange(len(grid))); y = np.zeros_like(x)
    for k, g in enumerate(grid):
        w = np.clip(1 - np.abs(pos - k), 0, 1)
        if w.max() > 0: y += lp(x, g, 2) * w
    return y

def env(n, a=0.002, d=0.2):
    t = tarr(n); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def asr(n, a, r):
    t = tarr(n); e = np.minimum(1, t / max(a, 1e-4)); rn = int(r * SR)
    if 0 < rn < n: e[-rn:] *= np.linspace(1, 0, rn) ** 1.5
    return e

def phase(f, n):
    if np.ndim(f) == 0: return f * tarr(n)
    return np.cumsum(f) / SR

def saw_ph(ph): return 2 * (ph % 1.0) - 1
def sqr_ph(ph, pw=0.5): return np.where(ph % 1.0 < pw, 1.0, -1.0)

def supersaw(freq, n, voices=5, det=0.007, vib=0.0, vibf=5.0):
    t = tarr(n); f0 = freq * (1 + vib * np.sin(2 * np.pi * vibf * t + rng.uniform(0, 6))) if vib else freq
    x = np.zeros(n)
    for k in range(voices):
        d = 1 + det * (k - (voices - 1) / 2) / max(1, (voices - 1) / 2)
        x += saw_ph(phase(f0 * d, n) + rng.uniform(0, 1))
    return x / voices

def noise(n): return rng.standard_normal(n)

def fm_bell(freq, dur, ratio=3.5, idx=2.5, d=1.8):
    n = int(dur * SR); t = tarr(n)
    mod = idx * np.exp(-t / (d * 0.5)) * np.sin(2 * np.pi * freq * ratio * t)
    x = np.sin(2 * np.pi * freq * t + mod) * np.exp(-t / d)
    x += 0.35 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t / (d * 0.4))
    return x * np.minimum(1, t / 0.003)

def pizz(freq, dur=0.35, bright=1.0):
    n = int(dur * SR); t = tarr(n); x = np.zeros(n)
    for h in range(1, 8):
        if freq * h > 5000: break
        x += np.sin(2 * np.pi * freq * h * t + rng.uniform(0, 6)) / h ** (1.3 / bright) * np.exp(-t * (9 + 7 * h))
    x += 0.15 * noise(n) * np.exp(-t * 400)  # finger
    return x * np.minimum(1, t / 0.0015)


# ---------------------------------------------------------------- drums / fx
def kick(f_end=48, f_hi=140, d=0.17, n_s=0.45):
    n = int(n_s * SR); t = tarr(n)
    f = f_end + f_hi * np.exp(-t * 32); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.001, d) + 0.25 * np.tanh(3 * np.sin(ph)) * env(n, 0.001, 0.025)

def snare(tone=185, d=0.09):
    n = int(0.35 * SR); t = tarr(n)
    nz = bp(noise(n), 900, 6000) * env(n, 0.001, d)
    return nz * 0.7 + np.sin(2 * np.pi * tone * t) * env(n, 0.001, 0.05) * 0.5

def hat(open_=False):
    n = int((0.3 if open_ else 0.07) * SR)
    return bp(noise(n), 6000, 9000) * env(n, 0.0005, 0.09 if open_ else 0.02) * 0.6

def clap():
    n = int(0.3 * SR); x = np.zeros(n); b = bp(noise(n), 900, 3500)
    for k, dt in enumerate((0, 0.011, 0.022)):
        i = int(dt * SR); x[i:] += b[: n - i] * env(n - i, 0.0005, 0.008 if k < 2 else 0.07)
    return x

def stomp():
    n = int(0.4 * SR); t = tarr(n)
    body = np.sin(2 * np.pi * (60 + 70 * np.exp(-t * 25)) * t) * env(n, 0.001, 0.11)
    return body + lp(noise(n), 400) * env(n, 0.001, 0.05) * 1.2

def tom(f=110):
    n = int(0.6 * SR); t = tarr(n)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 20))) / SR) * env(n, 0.001, 0.22) + lp(noise(n), 1200) * env(n, 0.001, 0.03) * 0.3

def tick(hi=True):
    n = int(0.05 * SR); t = tarr(n)
    x = bp(noise(n), 4000, 7000) * env(n, 0.0003, 0.004) * 0.6
    x += np.sin(2 * np.pi * (1100 if hi else 820) * t) * env(n, 0.0005, 0.008) * 0.5
    return x

def woodblock(f=900):
    n = int(0.12 * SR); t = tarr(n)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.7 * t)) * env(n, 0.0005, 0.025)

def crash(d=1.4):
    n = int(d * 2 * SR); return bp(noise(n), 3000, 9000) * env(n, 0.001, d * 0.45)

def riser(dur, f0=250, f1=5000, pitched=None):
    n = int(dur * SR); t = tarr(n); k = t / dur
    x = tvlp(noise(n), f0 * (f1 / f0) ** (k ** 1.5)) * k ** 2.2
    if pitched:
        fa, fb = pitched; f = fa * (fb / fa) ** (k ** 1.3)
        x += 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * k ** 1.5
    return x

def reverse_swell(sig):
    s = sig[::-1].copy(); n = len(s); return s * np.linspace(0, 1, n) ** 2

def impact(kind="deep"):
    n = int(2.4 * SR); t = tarr(n)
    f0 = {"deep": 38, "night": 32, "comedy": 55}[kind]
    boom = np.sin(2 * np.pi * np.cumsum(f0 + 90 * np.exp(-t * 9)) / SR) * np.exp(-t * 2.2)
    body = lp(noise(n), 900) * np.exp(-t * 9) * 0.6
    return np.tanh(1.5 * (boom + body)) * np.minimum(1, t / 0.001)


# ---------------------------------------------------------------- mixer
class Mix:
    def __init__(self):
        self.bus = {}; self.verb = np.zeros((2, N)); self.bg = {}; self.ramp_db = 6.0

    def build(self, t, bus):
        """global crescendo: bed starts ramp_db below full at COLD and reaches full level at END"""
        if bus in ("fx", "end") or t < COLD: return 1.0
        return 10 ** (-self.ramp_db * (1 - inten(t)) ** 1.3 / 20)

    def add(self, sig, t, pan=0.0, gain=1.0, bus="main", send=0.0):
        if bus not in self.bus: self.bus[bus] = np.zeros((2, N))
        i = int(round(t * SR)); j = min(N, i + len(sig))
        if i >= N or j <= i or i < 0: return
        gain = gain * self.bg.get(bus, 1.0) * self.build(t, bus)
        s = sig[: j - i] * gain; gl, gr = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        self.bus[bus][0, i:j] += s * gl; self.bus[bus][1, i:j] += s * gr
        if send: self.verb[0, i:j] += s * gl * send; self.verb[1, i:j] += s * gr * send

    def reverb(self, t60=2.8, tone=3500, pre=0.025):
        n = int((t60 + 0.3) * SR); t = tarr(n); out = np.zeros((2, N))
        for c in range(2):
            ir = noise(n) * np.exp(-t * 6.9 / t60); ir = lp(ir, tone); ir[: int(pre * SR)] = 0
            ir /= np.sqrt(np.sum(ir ** 2)); m = 1 << int(np.ceil(np.log2(N + n)))
            out[c] = np.fft.irfft(np.fft.rfft(self.verb[c], m) * np.fft.rfft(ir, m), m)[:N]
        return out * 0.9


def grid(bpm):
    B = 60.0 / bpm; beats = []
    b = 0
    while COLD + b * B < END - 1e-6:
        beats.append((b, COLD + b * B)); b += 1
    return B, beats

def inten(t): return float(np.clip((t - COLD) / max(1e-3, END - COLD), 0, 1))

def pump_curve(times, depth=0.45, rel=0.16):
    g = np.ones(N); L = int(0.5 * SR); e = 1 - depth * np.exp(-tarr(L) / rel)
    for t in times:
        i = int(t * SR); j = min(N, i + L)
        if i < N: g[i:j] = np.minimum(g[i:j], e[: j - i])
    return g

def curve(points):
    """piecewise-linear automation over the whole file from [(t, value), ...]"""
    ts, vs = zip(*points); return np.interp(tarr(N), ts, vs)


# ================================================================= presets
def cosmic(M):
    BPM = 120; B, beats = grid(BPM)
    M.bg = {"pad": 10 ** (10 / 20), "arp": 10 ** (12 / 20), "bass": 10 ** (-4 / 20), "drums": 10 ** (-3 / 20), "main": 10 ** (4 / 20)}
    # C minor, epic/dark: Cm  Ab  Fm  G   (one chord per bar)
    prog = [(36, [60, 63, 67, 72]), (32, [56, 60, 63, 68]), (29, [53, 56, 60, 65]), (31, [55, 59, 62, 67])]
    # --- cold open: drone + whoosh + pitch riser -> hit at COLD
    n = int((COLD + 0.1) * SR)
    dr = lp(supersaw(note(24), n, 5, 0.004) + 0.8 * np.sin(2 * np.pi * note(36) * tarr(n)), 260) * asr(n, COLD * 0.7, 0.1)
    M.add(dr, 0, 0, 0.17, "pad", 0.3)
    M.add(riser(COLD - 0.04, 200, 6000, pitched=(110, 880)), 0, 0, 0.28, "fx", 0.4)
    M.add(reverse_swell(crash(1.2)[: int((COLD - 0.04) * SR)]), 0, 0.2, 0.25, "fx", 0.3)
    kicks = []
    # --- big pad (whole notes, sidechained), opens with intensity
    for b, t in beats:
        if b % 4: continue
        root, ch = prog[(b // 4) % 4]; dur = 4 * B + 0.6; n = int(dur * SR)
        for m in ch[:3]:
            M.add(supersaw(note(m - 12), n, 7, 0.009) * asr(n, 0.35, 0.6), t, rng.uniform(-0.5, 0.5), 0.11, "pad", 0.6)
        # sub bass: pumping 8ths
        I = inten(t)
        for k in range(8):
            nn = int(B / 2 * 0.92 * SR); tt = tarr(nn)
            s = np.tanh(1.8 * np.sin(2 * np.pi * note(root) * tt)) * asr(nn, 0.004, 0.03)
            M.add(s, t + k * B / 2, 0, 0.30 + 0.12 * I, "bass")
        # "braam" low brass swell on section starts (every 8 bars) and at bar 0
        if (b // 4) % 8 == 0 or (b // 4) == 4:
            n2 = int(4 * B * SR); br = supersaw(note(root), n2, 5, 0.006) + 0.6 * supersaw(note(root + 7), n2, 3, 0.006)
            br = tvlp(br, 120 + 900 * np.minimum(1, tarr(n2) / 0.6) * np.exp(-tarr(n2) / 2.5)) * asr(n2, 0.05, 1.5)
            M.add(br, t, 0, 0.55, "main", 0.5)
    # --- 16th arpeggio (dark synth), ping-pong echo; enters at bar 1, filter rises with intensity
    for b, t in beats:
        I = inten(t)
        if b < 4: continue
        root, ch = prog[(b // 4) % 4]; pat = [0, 1, 2, 3, 2, 1, 2, 3]
        for k in range(4):
            idx = (b * 4 + k) % 8; m = ch[pat[idx]] - 12 + (12 if (b * 4 + k) % 16 >= 12 and I > 0.4 else 0)
            nn = int(B / 4 * 1.8 * SR)
            s = supersaw(note(m), nn, 3, 0.006) * env(nn, 0.002, 0.07 + 0.08 * I)
            pan = -0.4 + 0.8 * (k % 2)
            M.add(s, t + k * B / 4, pan, 0.13, "arp", 0.25)
            M.add(s, t + k * B / 4 + 3 * B / 4, -pan, 0.05, "arp", 0.25)
    # --- drums: kick enters ~15 %, hats ~30 %, snare/claps ~50 %, tom fills last 30 %
    for b, t in beats:
        I = inten(t); bar = b // 4
        if I > 0.12 or b % 4 == 0:
            M.add(kick(), t, 0, 0.85, "drums"); kicks.append(t)
        if I > 0.30:
            M.add(hat(), t + B / 2, 0.3, 0.45, "drums")
        if I > 0.55:
            for k in (1, 3):
                M.add(hat(), t + k * B / 4, -0.3, 0.2, "drums")
        if I > 0.45 and b % 2 == 1:
            M.add(snare(), t, 0.05, 0.45, "drums", 0.3)
        if I > 0.65 and b % 16 == 15:
            for k in range(4): M.add(tom(130 - 18 * k), t + k * B / 4, -0.4 + 0.27 * k, 0.5, "drums", 0.2)
    # risers into each 8-bar section
    for b, t in beats:
        if b > 0 and b % 32 == 28:
            M.add(riser(4 * B, 300, 5000), t, 0, 0.35, "fx", 0.3)
    M.auto = {
        "arp": curve([(0, 400), (COLD, 500), (COLD + 0.25 * (END - COLD), 900), (END, 2600), (DUR, 1200)]),
        "pad": curve([(0, 500), (COLD, 600), (END, 1400), (DUR, 700)]),
    }
    M.pump = {"pad": pump_curve(kicks, 0.5), "bass": pump_curve(kicks, 0.6, 0.12), "arp": pump_curve(kicks, 0.25)}
    M.hitkind = "deep"
    # COLD hit
    M.add(impact("deep"), COLD, 0, 1.0, "fx", 0.5)
    M.add(crash(1.8), COLD, 0, 0.35, "fx", 0.4)
    for m in prog[0][1][:3]:
        n3 = int(1.5 * SR); M.add(supersaw(note(m - 12), n3, 5) * env(n3, 0.003, 0.5), COLD, 0, 0.18, "main", 0.6)
    # ending chord (Cm add9 spread), ringing
    M.end_chord = [(36, "saw"), (48, "saw"), (55, "saw"), (63, "saw"), (62 + 12, "bell"), (67, "saw")]
    M.end_timbre = "pad"


def night(M):
    BPM = 100; B, beats = grid(BPM)
    M.ramp_db = 8.0
    M.bg = {"pad": 10 ** (8 / 20), "bass": 10 ** (7 / 20), "bell": 10 ** (8 / 20), "strings": 10 ** (14 / 20), "drums": 10 ** (-2 / 20)}
    # A minor, harmonic tension: Am  F  Dm  E
    prog = [(33, [57, 60, 64]), (29, [53, 57, 60]), (26, [50, 53, 57]), (28, [52, 56, 59])]
    # --- cold open: low drone, string-cluster swell, accelerating clock ticks, reverse bell -> hit
    n = int((COLD + 0.1) * SR)
    dr = lp(supersaw(note(21), n, 4, 0.003) + np.sin(2 * np.pi * note(33) * tarr(n)), 200) * asr(n, COLD * 0.6, 0.1)
    M.add(dr, 0, 0, 0.2, "pad", 0.3)
    for m, pn in ((57, -0.5), (58, 0.5), (64, 0)):
        tr = 0.6 + 0.4 * np.sin(2 * np.pi * 9 * tarr(n))
        s = lp(supersaw(note(m), n, 5, 0.005, vib=0.004), 1200) * tr * (tarr(n) / COLD) ** 2.5
        M.add(s, 0, pn, 0.05, "pad", 0.6)
    tt = 0.0; gap = 0.42
    while tt < COLD - 0.06:
        M.add(tick(int(tt / 0.01) % 2 == 0), tt, 0.3, 0.25 + 0.4 * tt / COLD, "drums", 0.2); tt += gap; gap = max(0.07, gap * 0.8)
    bl = fm_bell(note(76), 1.6, 3.5, 2.0, 0.8)
    M.add(reverse_swell(bl)[-int((COLD - 0.03) * SR):], 0, -0.2, 0.25, "fx", 0.7)
    M.add(riser(COLD - 0.04, 150, 3000), 0, 0, 0.2, "fx", 0.4)
    kicks = []
    # --- low string pads, whole bars, slow attack
    for b, t in beats:
        if b % 4: continue
        root, ch = prog[(b // 4) % 4]; dur = 4 * B + 0.8; n = int(dur * SR)
        for m in [root + 12] + [c - 12 for c in ch]:
            M.add(supersaw(note(m), n, 5, 0.005, vib=0.003, vibf=4.8) * asr(n, 0.9, 0.8), t, rng.uniform(-0.6, 0.6), 0.10, "pad", 0.55)
    # --- cello ostinato, root <-> minor 2nd, 8ths, 16ths in the last third
    for b, t in beats:
        I = inten(t); root, ch = prog[(b // 4) % 4]
        sub = 4 if I > 0.66 else 2
        for k in range(sub):
            m = root + 12 + (1 if (b * sub + k) % 2 else 0)
            nn = int(B / sub * 0.9 * SR)
            s = lp(supersaw(note(m), nn, 3, 0.004), 700 + 600 * I) * env(nn, 0.006, 0.09 + 0.05 * (sub == 2))
            M.add(s, t + k * B / sub, -0.15, 0.30 + 0.12 * I, "bass", 0.2)
    # --- ticking pulse (tick-tock on every beat; 8ths later), heartbeat kick
    for b, t in beats:
        I = inten(t)
        M.add(tick(b % 2 == 0), t, 0.35, 0.35, "drums", 0.15)
        if I > 0.45: M.add(tick(False), t + B / 2, -0.35, 0.18, "drums", 0.15)
        if I > 0.20 and b % 4 == 0:
            M.add(kick(40, 90, 0.2), t, 0, 0.8, "drums"); M.add(kick(40, 90, 0.16), t + 0.22, 0, 0.55, "drums"); kicks += [t]
        if I > 0.60 and b % 4 == 2:
            M.add(kick(40, 90, 0.2), t, 0, 0.7, "drums"); M.add(kick(40, 90, 0.16), t + 0.22, 0, 0.5, "drums"); kicks += [t]
        if I > 0.75 and b % 8 == 7:
            M.add(tom(80), t, -0.2, 0.55, "drums", 0.4); M.add(tom(70), t + B / 2, 0.2, 0.55, "drums", 0.4)
    # --- eerie bell every 2 bars (inharmonic FM, heavy reverb), high tremolo strings in the last 40 %
    for b, t in beats:
        I = inten(t); root, ch = prog[(b // 4) % 4]
        if b % 8 == 2:
            m = ch[2] + 12 if (b // 8) % 2 == 0 else ch[1] + 13  # second one is a "wrong" b9 -> eerie
            M.add(fm_bell(note(m), 3.0, 3.53, 2.2, 1.1), t, rng.uniform(-0.6, 0.6), 0.10, "bell", 0.9)
        if I > 0.6 and b % 4 == 0:
            n2 = int(4 * B * SR); tr = 0.55 + 0.45 * np.sin(2 * np.pi * 7.5 * tarr(n2))
            for m in (ch[0] + 12, ch[1] + 12):
                M.add(supersaw(note(m), n2, 4, 0.004, vib=0.003) * tr * asr(n2, 0.8, 0.5), t, rng.uniform(-0.7, 0.7), 0.05, "strings", 0.6)
    for b, t in beats:
        if b > 0 and b % 32 == 28: M.add(riser(4 * B, 150, 2500), t, 0, 0.3, "fx", 0.4)
    M.auto = {"pad": curve([(0, 350), (COLD, 450), (END, 1100), (DUR, 600)]),
              "strings": curve([(0, 900), (END, 1800), (DUR, 1000)]),
              "bell": curve([(0, 3200), (DUR, 3200)])}
    M.pump = {"pad": pump_curve(kicks, 0.25, 0.3)}
    M.hitkind = "night"
    M.add(impact("night"), COLD, 0, 1.0, "fx", 0.6)
    M.add(fm_bell(note(69), 3.0, 3.53, 2.5, 1.2), COLD, 0.2, 0.18, "bell", 0.9)
    n3 = int(2.0 * SR)
    for m in (33, 45, 52, 60):
        M.add(supersaw(note(m), n3, 5, 0.006) * env(n3, 0.004, 0.6), COLD, rng.uniform(-0.4, 0.4), 0.14, "pad", 0.5)
    M.end_chord = [(33, "saw"), (45, "saw"), (52, "saw"), (60, "saw"), (71, "bell"), (76, "bell")]  # Am(add9)
    M.end_timbre = "pad"


def comedy_tense(M):
    BPM = 128; B, beats = grid(BPM)
    M.ramp_db = 8.0
    M.bg = {"pizz": 10 ** (3 / 20), "drums": 10 ** (-2 / 20)}
    # G minor sneak; the ostinato climbs a semitone every 2 bars (countdown escalation)
    sneak = [43, None, 50, None, 43, 46, 47, 48]  # G . D . G Bb B C  (8ths)
    # --- cold open: accelerating snare roll + chromatic pizz run + riser -> stomp/crash/orchestra hit
    tt, gap = 0.0, 0.16
    while tt < COLD - 0.05:
        g = 0.03 + 0.45 * (tt / COLD) ** 2.5
        M.add(snare(240, 0.05), tt, rng.uniform(-0.2, 0.2), g, "drums", 0.15); tt += gap; gap = max(0.035, gap * 0.9)
    steps = 16; st = (COLD - 0.1) / steps
    for k in range(steps):
        M.add(pizz(note(55 + k)), 0.05 + k * st, -0.4 + 0.8 * (k % 2), 0.08 + 0.3 * (k / steps) ** 1.5, "pizz", 0.2)
    n = int((COLD + 0.1) * SR)
    M.add(lp(np.sin(2 * np.pi * note(31) * tarr(n)) + 0.4 * sqr_ph(phase(note(31), n)), 300) * asr(n, COLD * 0.6, 0.1), 0, 0, 0.35, "bass")
    M.add(riser(COLD - 0.05, 300, 4500), 0, 0, 0.3, "fx", 0.3)
    kicks = []
    # --- pizzicato sneak ostinato (+ octave doubling later), transposed +1 every 2 bars (max +5)
    for b, t in beats:
        I = inten(t); bar = b // 4; tr = min(5, bar // 2) if I < 0.95 else 5
        for k in range(2):
            m = sneak[(b % 4) * 2 + k]
            if m is None: continue
            M.add(pizz(note(m + 12 + tr), 0.3), t + k * B / 2, -0.25, 0.45, "pizz", 0.2)
            if I > 0.35: M.add(pizz(note(m + 24 + tr), 0.25, 1.2), t + k * B / 2 + 0.004, 0.35, 0.22, "pizz", 0.25)
        # tuba-ish staccato oom on 1 and 3
        if b % 2 == 0:
            root = 31 + tr + (7 if b % 4 == 2 else 0); nn = int(B * 0.45 * SR)
            s = lp(sqr_ph(phase(note(root), nn), 0.4) + 0.5 * saw_ph(phase(note(root), nn)), 380) * asr(nn, 0.01, 0.06)
            M.add(s, t, 0, 0.32 + 0.1 * I, "bass")
    # --- stomp-stomp-clap, then 8th stomps, then countdown woodblock 16ths + snare roll crescendo
    for b, t in beats:
        I = inten(t)
        if I > 0.12 or b % 4 == 0:
            if b % 4 in (0, 1, 2) or I > 0.5:
                M.add(stomp(), t, 0, 0.9, "drums", 0.15); kicks.append(t)
        if I > 0.12 and b % 4 in (1, 3):
            M.add(clap(), t + (0 if b % 4 == 3 else B / 2), 0.1, 0.35, "drums", 0.3)
        if I > 0.30:
            M.add(woodblock(950 if b % 2 == 0 else 720), t + B / 2, 0.45, 0.22, "drums", 0.1)
        if I > 0.72:  # countdown: 16th woodblocks rising in pitch towards END
            for k in range(4):
                M.add(woodblock(800 + 700 * I + 40 * k), t + k * B / 4, -0.4, 0.12 + 0.12 * I, "drums", 0.1)
        if I > 0.85:
            for k in range(4): M.add(snare(240, 0.04), t + k * B / 4, 0.1, 0.08 + 0.35 * (I - 0.85) / 0.15, "drums", 0.2)
    # a little humour: slide-whistle up at the halfway section, a "bwomp" pitch-drop at 3/4
    for b, t in beats:
        if b % 4 == 0 and abs(inten(t) - 0.5) < 2 * B / max(1e-3, END - COLD) and not getattr(M, "_sw", 0):
            M._sw = 1; n2 = int(0.6 * SR); f = 500 * (1500 / 500) ** (tarr(n2) / 0.6) * (1 + 0.01 * np.sin(2 * np.pi * 6 * tarr(n2)))
            M.add(np.sin(2 * np.pi * np.cumsum(f) / SR) * asr(n2, 0.05, 0.1), t - 0.6, 0.3, 0.10, "fx", 0.3)
        if b % 4 == 0 and abs(inten(t) - 0.75) < 2 * B / max(1e-3, END - COLD) and not getattr(M, "_bw", 0):
            M._bw = 1; n2 = int(0.5 * SR); f = note(38) * 2 ** (-tarr(n2) / 0.5 * 0.5)
            M.add(lp(sqr_ph(np.cumsum(f) / SR, 0.3), 500) * asr(n2, 0.01, 0.15), t - 0.5, -0.2, 0.25, "bass")
    M.auto = {"pizz": curve([(0, 1500), (COLD, 1500), (END, 3200), (DUR, 2000)])}
    M.pump = {"pizz": pump_curve(kicks, 0.15)}
    M.hitkind = "comedy"
    M.add(impact("comedy"), COLD, 0, 0.8, "fx", 0.4); M.add(stomp(), COLD, 0, 1.0, "drums", 0.3)
    M.add(clap(), COLD, 0, 0.4, "drums", 0.4); M.add(crash(1.2), COLD, 0, 0.3, "fx", 0.3)
    for m in (43, 50, 55, 58, 62):
        M.add(pizz(note(m), 0.6), COLD + 0.004 * (m - 43), rng.uniform(-0.5, 0.5), 0.35, "pizz", 0.3)
    M.end_chord = [(31, "tuba"), (55, "pizzroll"), (58, "pizzroll"), (62, "pizzroll"), (65, "pizzroll"), (69, "bell")]  # Gm9-ish
    M.end_timbre = "pizz"


def retro90(M):
    """90s synth-pop / eurodance tension (A minor, 124 bpm): drum-machine four-on-the-floor, square-wave arpeggio,
    detuned saw stabs, offbeat bass; builds to END (cliffhanger cut), then a short tape-stop."""
    BPM = 124; B, beats = grid(BPM)
    M.ramp_db = 7.0
    M.bg = {"pizz": 10 ** (1 / 20), "drums": 10 ** (-1 / 20)}
    prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]  # Am F C G
    # cold open: alarm-clock-ish square bleeps accelerating + riser into the hit
    tt, gap = 0.0, 0.22
    while tt < COLD - 0.05:
        n = int(0.06 * SR); g = 0.05 + 0.25 * (tt / COLD) ** 2
        M.add(lp(sqr_ph(phase(note(84), n), 0.5), 5000) * asr(n, 0.002, 0.02), tt, 0.3 * ((tt * 10) % 2 - 1), g, "pizz", 0.2); tt += gap; gap = max(0.05, gap * 0.88)
    M.add(riser(COLD - 0.05, 300, 5000), 0, 0, 0.3, "fx", 0.3)
    kicks = []
    for b, t in beats:
        I = inten(t); bar = b // 4; root, chord = prog[bar % 4]
        # drums: kick builds in (half-time first), clap 2/4, offbeat open hats, 16th hats late
        if b % 2 == 0 or I > 0.18:
            M.add(kick(50, 150, 0.2, 0.3), t, 0, 0.85, "drums", 0.05); kicks.append(t)
        if b % 4 in (1, 3) and I > 0.08: M.add(clap(), t, 0.05, 0.35, "drums", 0.25)
        if I > 0.1: M.add(hat(True), t + B / 2, 0.3, 0.13 + 0.06 * I, "drums", 0.05)
        if I > 0.6:
            for k in (1, 3): M.add(hat(False), t + k * B / 4, -0.3, 0.07 + 0.08 * I, "drums", 0.05)
        # offbeat octave bass
        for k, oc in ((0.5, 0), (0.75, 12)):
            nn = int(B * 0.22 * SR)
            sb = lp(saw_ph(phase(note(root - 12 + oc), nn)) + 0.6 * sqr_ph(phase(note(root - 12 + oc), nn), 0.3), 520 + 500 * I) * asr(nn, 0.004, 0.05)
            M.add(sb, t + k * B, 0, 0.3 + 0.1 * I, "bass")
        # square-wave 16th arpeggio (Game-handheld flavour), opens up with intensity
        if I > 0.05:
            for k in range(4):
                m = chord[(b * 4 + k) % 3] + (12 if (k == 3 and I > 0.5) else 0); nn = int(B / 4 * 0.8 * SR)
                M.add(lp(sqr_ph(phase(note(m + 12), nn), 0.25), 2200 + 3000 * I) * asr(nn, 0.002, 0.03), t + k * B / 4, -0.35 + 0.7 * (k % 2), 0.10 + 0.07 * I, "pizz", 0.25)
        # detuned saw stabs on the offbeats (eurodance), only in the second half
        if I > 0.45 and b % 2 == 1:
            nn = int(B * 0.35 * SR)
            st = sum(lp(supersaw(note(m), nn, 5, 0.009), 2600) for m in chord) * asr(nn, 0.003, 0.08)
            M.add(st, t + B / 2, 0, 0.07 + 0.06 * I, "pizz", 0.35)
        # tension: rising noise sweep over the last 4 bars
    M.add(riser(min(6.0, END - COLD - 0.5), 400, 7000), END - min(6.0, END - COLD - 0.5), 0, 0.28, "fx", 0.3)
    M.auto = {"pizz": curve([(0, 1800), (COLD, 1800), (END, 6000), (DUR, 2200)])}
    M.pump = {"pizz": pump_curve(kicks, 0.35)}
    M.hitkind = "deep"
    M.add(impact("deep"), COLD, 0, 0.7, "fx", 0.4); M.add(crash(1.4), COLD, 0, 0.3, "fx", 0.3)
    M.end_chord = [(33, "tuba"), (57, "saw"), (60, "saw"), (64, "saw"), (69, "bell"), (76, "bell")]  # Am(add9)-ish, rings under the outro

# ================================================================= render
M = Mix(); M.auto = {}; M.pump = {}

def nostalgia(M):
    """warm 90s nostalgia (F major, 88 bpm): electric-piano chords (soft FM), round sine bass, lazy drum machine,
    music-box bell melody later; gentle, never sad; builds slightly to END then rings out."""
    BPM = 88; B, beats = grid(BPM)
    M.ramp_db = 4.0
    M.bg = {"pizz": 10 ** (0 / 20), "drums": 10 ** (-4 / 20)}
    prog = [(41, [53, 57, 60, 64]), (40, [52, 55, 59, 62]), (38, [50, 53, 57, 60]), (36, [48, 52, 55, 59])]  # Fmaj7 Em7 Dm7 Cmaj7
    mel = [72, None, 74, 76, None, 74, 72, None, 69, None, 67, 69, None, None, 72, None]
    n = int(max(0.3, COLD) * SR)
    M.add(riser(max(0.3, COLD) - 0.05, 200, 2500), 0, 0, 0.15, "fx", 0.4)
    kicks = []
    for b, t in beats:
        I = inten(t); bar = b // 4; root, chord = prog[bar % 4]
        if b % 4 == 0:  # EP chord, held for the bar
            for j, m in enumerate(chord):
                M.add(fm_bell(note(m), B * 4, 1.0, 0.9 + 0.4 * I, B * 2.5), t + 0.012 * j, -0.3 + 0.2 * j, 0.06, "pizz", 0.5)
            nn = int(B * 3.6 * SR)
            M.add(np.sin(2 * np.pi * note(root - 12) * tarr(nn)) * asr(nn, 0.01, 0.4), t, 0, 0.32, "bass")
        if b % 4 == 2:
            nn = int(B * 1.6 * SR); M.add(np.sin(2 * np.pi * note(root - 5) * tarr(nn)) * asr(nn, 0.01, 0.3), t, 0, 0.22, "bass")
        if I > 0.05:
            if b % 4 in (0,) or (b % 4 == 2 and bar % 2): M.add(kick(52, 120, 0.22, 0.2), t, 0, 0.55, "drums", 0.05); kicks.append(t)
            if b % 4 in (1, 3): M.add(snare(200, 0.07), t, 0.05, 0.16, "drums", 0.35)
            M.add(hat(False), t + B / 2, 0.25, 0.06, "drums", 0.1)
        if I > 0.35:
            m = mel[(b * 2) % 16]
            if m: M.add(fm_bell(note(m), 1.6, 3.5, 1.2, 0.9), t, 0.3, 0.05 + 0.03 * I, "pizz", 0.7)
            m2 = mel[(b * 2 + 1) % 16]
            if m2: M.add(fm_bell(note(m2), 1.2, 3.5, 1.2, 0.7), t + B / 2, -0.3, 0.04 + 0.03 * I, "pizz", 0.7)
    M.auto = {"pizz": curve([(0, 2400), (END, 4200), (DUR, 2000)])}
    M.pump = {"pizz": pump_curve(kicks, 0.12)}
    M.hitkind = "deep"
    M.end_chord = [(41, "tuba"), (65, "bell"), (69, "bell"), (72, "bell"), (76, "bell")]

{"nostalgia": nostalgia, "cosmic": cosmic, "night": night, "comedy_tense": comedy_tense, "retro90": retro90}.get(PRESET, lambda m: sys.exit("unknown preset " + PRESET))(M)

# extra impacts (with a short reverse swell into each)
for h in HITS:
    if 0 < h < DUR:
        M.add(impact(M.hitkind), h, 0, 0.8, "fx", 0.5)
        sw = reverse_swell(crash(0.8)[: int(0.5 * SR)]); M.add(sw, h - 0.5, 0, 0.18, "fx", 0.3)
        if M.hitkind == "comedy": M.add(stomp(), h, 0, 0.8, "drums", 0.2)

# ringing end chord at END (drums already stopped: all grids end at END)
rd = DUR - END + 0.3
for m, kind in M.end_chord:
    n = int(rd * SR)
    if kind == "saw":
        s = lp(supersaw(note(m), n, 5, 0.006, vib=0.002), 1100) * asr(n, 0.04, 0.2) * np.exp(-tarr(n) / max(1.5, rd))
        M.add(s, END, rng.uniform(-0.5, 0.5), 0.14, "end", 0.6)
    elif kind == "bell":
        M.add(fm_bell(note(m), rd, 3.5, 1.5, rd * 0.5), END, rng.uniform(-0.5, 0.5), 0.07, "end", 0.8)
    elif kind == "tuba":
        s = lp(sqr_ph(phase(note(m), n), 0.4), 350) * asr(n, 0.02, 0.2) * np.exp(-tarr(n) / max(1.0, rd * 0.6))
        M.add(s, END, 0, 0.30, "end", 0.3)
    elif kind == "pizzroll":  # tremolo pizz roll that rings out
        k = 0
        while k * 0.07 < rd - 0.3:
            M.add(pizz(note(m), 0.3) * np.exp(-k * 0.07 / max(0.8, rd * 0.45)), END + k * 0.07 + 0.01 * (m % 3), rng.uniform(-0.5, 0.5), 0.12, "end", 0.4); k += 1
M.add(impact(M.hitkind) * 0.5, END, 0, 0.5, "end", 0.5)

# bus processing: automation filters, pumping, then sum
mix = np.zeros((2, N))
for name, x in M.bus.items():
    if name in M.auto:
        x = np.stack([tvlp(x[0], M.auto[name]), tvlp(x[1], M.auto[name])])
    if name in M.pump: x = x * M.pump[name][None, :]
    if os.environ.get("MUSIC2_DEBUG"):
        seg = x[:, int((COLD + .5) * SR): int(END * SR)]
        print(f"  bus {name:8s} rms {20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12):6.1f} dB")
    mix += x
mix += M.reverb(3.2 if PRESET != "comedy_tense" else 1.6, 3000 if PRESET == "night" else 4000)

# "suck-back": 70 ms dip right before the cold-open hit so the hit at COLD lands hard
duck = np.ones(N); a, b = int((COLD - 0.07) * SR), int(COLD * SR)
duck[a:b] = np.linspace(1, 0.2, b - a) ** 1.5
mix *= duck[None, :]
if os.environ.get("MUSIC2_DEBUG"):
    bed = sum(x for k, x in M.bus.items() if k not in ("fx", "end")); L4 = (END - COLD) / 4
    print("  bed quarters dB", [round(20 * np.log10(np.sqrt(np.mean(bed[:, int((COLD + .3 + i * L4) * SR): int((COLD + (i + 1) * L4) * SR)] ** 2))), 1) for i in range(4)])

# master EQ: HP 30 Hz, dip ~5 dB at 1-4 kHz (voice pocket), soft top roll-off (no harsh highs)
def master_eq(f):
    f = np.maximum(f, 1e-3)
    hpf = 1 / np.sqrt(1 + (32 / f) ** 4) * (1 - 0.3 / (1 + (f / 70) ** 2))  # HP + ~-3 dB low shelf (sub mud)
    dip = 1 - 0.44 * np.exp(-0.5 * (np.log2(f / 2000) / 0.85) ** 2)
    top = 1 / np.sqrt(1 + (f / 7500) ** 4)
    return hpf * dip * top
mix = np.stack([fft_filter(mix[0], master_eq), fft_filter(mix[1], master_eq)])

# gentle look-ahead limiter: keeps impacts ~6 dB above the bed instead of crushing the bed
blk = 256; nb = int(np.ceil(N / blk)); pad = np.zeros((2, nb * blk)); pad[:, :N] = mix
pk = np.abs(pad).reshape(2, nb, blk).max(axis=(0, 2))
body = np.percentile(pk[int(COLD * SR / blk): int(END * SR / blk)], 95) if END > COLD + 1 else pk.max()
thr = body * 2.0
gb = np.minimum(1, thr / np.maximum(pk, 1e-9))
gb = np.min(np.stack([np.roll(gb, s) for s in range(-3, 4)]), axis=0)
for _ in range(2): gb = np.convolve(gb, np.ones(5) / 5, "same")
g = np.interp(np.arange(N), np.arange(nb) * blk + blk / 2, gb)
mix *= g[None, :]

# normalise to -3 dBFS peak, then cosine fade END -> DUR (final 2 % is silent tail)
mix *= 10 ** (-3 / 20) / (np.max(np.abs(mix)) + 1e-12)
i0 = int(END * SR); fade = np.ones(N); k = np.arange(N - i0) / max(1, N - i0)
fade[i0:] = 0.5 * (1 + np.cos(np.pi * np.minimum(1, k * 1.02)))
mix *= fade[None, :]
fi = int(0.004 * SR); mix[:, :fi] *= np.linspace(0, 1, fi)[None, :]

pcm = np.clip(np.round(mix.T * 32767), -32768, 32767).astype("<i2")
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"{OUT}: {PRESET} {N / SR:.2f}s peak {20 * np.log10(np.max(np.abs(mix))):.2f} dBFS")
