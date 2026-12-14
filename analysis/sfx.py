"""Procedural sound effects track (no third-party samples). Only a few events per video.
Usage: python3 -I sfx.py <out.wav> <duration_s> <events.json>
events: [["boom", t, gain], ["whoosh", t, gain, dur], ["glass", t, gain], ["wind", t0, gain, dur], ["water", t0, gain, dur],
         ["stretch", t, gain, dur], ["pop", t, gain], ["slowdown", t, gain, dur], ["tick", t0, gain, dur, rate], ["rumble", t, gain, dur],
         ["phonering", t, gain, dur], ["pager", t, gain, beeps], ["file", t, gain, "path.wav"]]
"""
import sys, json, wave, numpy as np
SR = 44100
out, DUR, ev = sys.argv[1], float(sys.argv[2]), json.load(open(sys.argv[3]))
N = int(SR * (DUR + 0.5)); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def lp(x, a):  # one-pole low-pass, a in (0,1): smaller = darker
    y = np.empty_like(x); acc = 0.0
    for k in range(len(x)): acc += a * (x[k] - acc); y[k] = acc
    return y

def fade(n, a, r):  # attack / release envelope in seconds
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def boom(d=1.6):
    n = int(d * SR); t = np.arange(n) / SR
    f = 30 + 70 * np.exp(-t * 6); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    return s + lp(rng.standard_normal(n), 0.02) * np.exp(-t * 4) * 2.5

def whoosh(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    env = np.sin(np.pi * np.minimum(1, t / d)) ** 2
    a = 0.02 + 0.25 * np.sin(np.pi * t / d) ** 2  # sweep brightness up then down
    y = np.empty(n); acc = 0.0
    for k in range(n): acc += a[k] * (x[k] - acc); y[k] = acc
    return y * env * 2.2

def glass():
    n = int(1.2 * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for k in range(26):
        f = 2500 + rng.random() * 5000; t0 = rng.random() * 0.35; d = np.clip(t - t0, 0, None)
        s += np.sin(2 * np.pi * f * d) * np.exp(-d * (18 + rng.random() * 25)) * (d > 0) * (0.25 + rng.random() * 0.5)
    hp = rng.standard_normal(n); hp = hp - lp(hp, 0.3)
    return s * 0.5 + hp * np.exp(-t * 14) * 0.8

def wind(d):
    n = int(d * SR); x = rng.standard_normal(n); t = np.arange(n) / SR
    a = 0.04 + 0.03 * np.sin(2 * np.pi * 0.4 * t) + 0.02 * np.sin(2 * np.pi * 1.3 * t + 1)
    y = np.empty(n); acc = 0.0
    for k in range(n): acc += a[k] * (x[k] - acc); y[k] = acc
    return y * 3 * fade(n, 0.6, 0.8)

def water(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp(rng.standard_normal(n), 0.03) * 3 + lp(rng.standard_normal(n), 0.15) * 0.6) * fade(n, 0.3, 0.6) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t))

def stretch(d=1.2):  # rubbery rising "boing" stretch
    n = int(d * SR); t = np.arange(n) / SR
    f = 110 * (1 + 2.5 * (t / d) ** 1.5) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * fade(n, 0.05, 0.3) * 0.5

def pop():
    n = int(0.18 * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 18) + 200
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)

def slowdown(d=2.5):  # tone sliding down and stretching, like time slowing
    n = int(d * SR); t = np.arange(n) / SR
    f = 520 * np.exp(-t * 1.0) + 60
    ph = 2 * np.pi * np.cumsum(f) / SR
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * (8 * np.exp(-t * 1.2) + 0.5) * t)
    return (np.sin(ph) + 0.3 * np.sin(1.5 * ph)) * trem * fade(n, 0.1, 0.9) * 0.45

def tick():
    n = int(0.05 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 3200 * t) * 0.6 + rng.standard_normal(n) * 0.3) * np.exp(-t * 160)

def phonering(d=1.2):  # old electro-mechanical phone bell: two bells hammered ~20 Hz, bursts of ~1 s
    n = int(d * SR); t = np.arange(n) / SR
    bell = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1180, 1), (1260, 0.8), (2410, 0.35), (3550, 0.15)))
    ham = (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 20 * t)))
    return bell * ham * fade(n, 0.01, 0.12) * 0.35
def pager(n_beeps=3):  # short square beeps, 2.9 kHz
    out = np.zeros(int((n_beeps * 0.16 + 0.1) * SR))
    for k in range(n_beeps):
        m = int(0.09 * SR); t = np.arange(m) / SR
        out[int(k * 0.16 * SR): int(k * 0.16 * SR) + m] += np.sign(np.sin(2 * np.pi * 2900 * t)) * fade(m, 0.003, 0.01) * 0.25
    return lp(out, 0.55)
def wav_file(path):  # mono wav (e.g. analysis/bark.py output), resampled to SR
    import subprocess
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    return x.astype(np.float64)

def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp(rng.standard_normal(n), 0.008) * 6 + np.sin(2 * np.pi * 38 * t) * 0.5) * fade(n, 0.5, 1.0)

for e in ev:
    k, t, g = e[0], e[1], e[2]
    if k == "boom": add(boom(), t, g)
    elif k == "whoosh": add(whoosh(e[3] if len(e) > 3 else 0.9), t, g, 0.3)
    elif k == "glass": add(glass(), t, g, 0.4)
    elif k == "wind": add(wind(e[3]), t, g)
    elif k == "water": add(water(e[3]), t, g)
    elif k == "stretch": add(stretch(e[3] if len(e) > 3 else 1.2), t, g)
    elif k == "pop": add(pop(), t, g, 0.2)
    elif k == "slowdown": add(slowdown(e[3] if len(e) > 3 else 2.5), t, g)
    elif k == "tick":
        d, rate = e[3], e[4]; x = 0.0
        while x < d: add(tick(), t + x, g, -0.4 if rate < 1 else 0.4); x += 1 / rate
    elif k == "rumble": add(rumble(e[3]), t, g)
    elif k == "phonering": add(phonering(e[3] if len(e) > 3 else 1.2), t, g, 0.15)
    elif k == "pager": add(pager(int(e[3]) if len(e) > 3 else 3), t, g, -0.2)
    elif k == "file": add(wav_file(e[3]), t, g)

mix = np.stack([L, R], 1); mix /= np.max(np.abs(mix)) + 1e-9; mix *= 0.85
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(out)
