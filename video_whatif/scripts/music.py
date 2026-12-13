"""Procedural dynamic music bed (no third-party samples -> no licensing issues).
Usage: python3 -I music.py <out.wav> [duration_s] [twist_s]
124 BPM, D minor. Structure keyed to the script: hook hit at 0, build, groove,
a 1-beat drop-out right before the twist, full hit on the twist, final sting.
"""
import sys, numpy as np, wave

SR = 44100
out = sys.argv[1]; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 22.0; TWIST = float(sys.argv[3]) if len(sys.argv) > 3 else 16.4
# END = speech end: after it the drums stop, a chord rings out and everything fades smoothly (no abrupt ending)
END = float(sys.argv[4]) if len(sys.argv) > 4 else DUR - 0.5
HITS = [float(x) for x in sys.argv[5].split(",")] if len(sys.argv) > 5 else []
BPM = 124; B = 60 / BPM; N = int(SR * (DUR + 0.6))
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.exp(-t / d); return e

def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 50 + 120 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.001, 0.16) * 1.0 + np.tanh(np.sin(ph) * 3) * env(n, 0.001, 0.03) * 0.3

def snare():
    n = int(0.3 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n); noise = np.convolve(noise, [1, -0.6], "same")
    return noise * env(n, 0.001, 0.07) * 0.45 + np.sin(2 * np.pi * 190 * t) * env(n, 0.001, 0.05) * 0.4

def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR)
    x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(4) / 4, "same")
    return x * env(n, 0.0005, 0.08 if open_ else 0.018) * 0.22

def saw(freq, dur, cutoff=1800, a=0.005, d=0.25, det=0.004):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(2 * ((t * freq * (1 + k * det)) % 1) - 1 for k in (-1, 0, 1)) / 3
    # one-pole low-pass with decaying cutoff for a "pluck"
    y = np.zeros(n); c = cutoff * np.exp(-t * 6) + 200; al = 1 - np.exp(-2 * np.pi * c / SR); acc = 0.0
    for i in range(n): acc += al[i] * (x[i] - acc); y[i] = acc
    return y * env(n, a, d)

def sub(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.tanh(np.sin(2 * np.pi * freq * t) * 1.6) * env(n, 0.005, dur * 0.8)

def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); k = (t / dur) ** 2
    y = np.zeros(n); acc = 0.0; al = 0.02 + 0.5 * k
    for i in range(n): acc += al[i] * (x[i] - acc); y[i] = acc
    return y * k * 0.5

def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 8)) * t) * np.exp(-t * 2.5)
    return boom * 0.9 + rng.standard_normal(n) * np.exp(-t * 12) * 0.25

note = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [(50, [62, 65, 69]), (46, [58, 62, 65]), (48, [60, 64, 67]), (45, [57, 61, 64])]  # Dm Bb C A
beats = int(DUR / B) + 2
for b in range(beats):
    t = b * B; bar = b // 4; root, chord = prog[bar % 4]
    in_drop = TWIST - B <= t < TWIST
    intro = t < 2.3
    if t >= END: break
    if not in_drop:
        if not intro or b % 4 == 0: add(kick(), t, 0, 0.9)
        if not intro and b % 2 == 1: add(snare(), t, 0.05, 0.8)
        if t >= 5.0:
            for k in range(2): add(hat(open_=(k == 1 and b % 4 == 3)), t + k * B / 2, 0.3 if k else -0.3, 1.0)
        if t >= 8.0:
            for k in range(4): add(hat(), t + k * B / 4 + 0.01, 0.4, 0.5)
        # bass on 8ths
        for k in range(2): add(sub(note(root - 12), B / 2 * 0.95), t + k * B / 2, 0, 0.55 if not intro else 0.3)
        # plucked arp on 16ths after the hook
        if t >= 2.3:
            for k in range(4):
                m = chord[(b * 4 + k) % 3] + (12 if (b * 4 + k) % 8 >= 6 else 0)
                add(saw(note(m), B / 4 * 1.6, cutoff=2600 if t > 8 else 1500), t + k * B / 4, -0.35 + 0.7 * (k % 2), 0.16)
# hits
add(impact(), 0.0, 0, 0.9)
add(riser(2.0), 8.0 - 2.0, 0, 0.6)
add(impact(), 8.0, 0, 0.6)
add(riser(TWIST - B - (TWIST - B - 1.6)), TWIST - B - 1.6, 0, 0.7)
add(impact(), TWIST, 0, 1.0)
for h in HITS: add(impact(), h, 0, 0.75)
# soft ending: one ringing chord at the speech end, no final hit
for m in prog[0][1]: add(saw(note(m), DUR - END + 0.6, 1100, 0.02, 1.2), END, 0, 0.16)

mix = np.stack([L, R], 1)
mix /= np.max(np.abs(mix)) + 1e-9; mix *= 0.89
i0 = int(END * SR); g = np.ones(len(mix)); k = np.arange(len(mix) - i0) / max(1, len(mix) - i0); g[i0:] = 0.5 * (1 + np.cos(np.pi * np.minimum(1, k * 1.05)))
mix *= g[:, None]
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(out, f"{len(mix)/SR:.2f}s")
