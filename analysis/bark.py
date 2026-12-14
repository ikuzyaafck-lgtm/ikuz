#!/usr/bin/env python3
"""Procedural, cute small-dog bark generator for WURST (the dachshund sidekick).

    python3 -I analysis/bark.py <out_dir> [variant ...] [--seed N]
    python3 -I analysis/bark.py out wuff wuff_wuff small_whine sleepy_snore

Writes 48 kHz mono 16-bit WAVs named bark_<variant>.wav. Same seed -> bit-identical file.
Variants:
  wuff          one short punchy bark (~0.28 s)
  wuff_wuff     two barks, the second a bit higher (~0.55 s)
  small_whine   a short pleading whine (~0.7 s)
  sleepy_snore  two cute snore cycles with a little whistle on the exhale (~2.4 s)

How a bark is built (source-filter, like a tiny voice):
  - glottal source: band-limited pulse train (sum of harmonics with 1/k^1.2 roll-off) whose pitch
    jumps up fast at the onset then falls ("wo-UFF" contour), plus a breathy noise component
  - jitter/shimmer (seeded) so it sounds organic, not synthetic
  - vocal tract: 3 formant resonators (2nd-order band-pass) gliding from an open "a" to a rounded
    "u/f" — that glide is what makes it read as "wuff" rather than "beep"
  - a noisy "ff" tail, a sharp attack, fast exponential decay; light saturation for punch
  - normalised to -1 dBFS peak (mixing level is decided in post: sfx amix 0.32, PLAYBOOK §18)
"""
import sys, os
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
from scipy.io import wavfile

SR = 48000


def resonator(x, f, bw):
    """time-varying 2-pole resonator (f, bw arrays or scalars, Hz), unity-ish peak gain"""
    n = len(x)
    f = np.broadcast_to(np.asarray(f, float), (n,)); bw = np.broadcast_to(np.asarray(bw, float), (n,))
    r = np.exp(-np.pi * bw / SR); th = 2 * np.pi * f / SR
    a1 = -2 * r * np.cos(th); a2 = r * r; g = (1 - r) * np.sqrt(1 - 2 * r * np.cos(2 * th) + r * r)
    y = np.zeros(n); y1 = y2 = 0.0
    for i in range(n):  # short signals: a plain loop is fine
        v = g[i] * x[i] - a1[i] * y1 - a2[i] * y2
        y2 = y1; y1 = v; y[i] = v
    return y


def glottal(f0, rng, breath=0.18, jitter=0.012, shimmer=0.08):
    """band-limited pulse train following the pitch contour f0 (array, Hz)"""
    n = len(f0)
    jit = 1 + jitter * np.convolve(rng.standard_normal(n), np.ones(240) / 240, "same") * 8
    ph = np.cumsum(f0 * jit) / SR * 2 * np.pi
    src = np.zeros(n)
    for k in range(1, 40):
        fk = f0 * k
        amp = np.where(fk < SR * 0.45, 1.0 / k ** 1.2, 0.0)
        src += amp * np.sin(k * ph)
    shim = 1 + shimmer * np.convolve(rng.standard_normal(n), np.ones(480) / 480, "same") * 10
    noise = rng.standard_normal(n)
    return src * shim + breath * noise * np.abs(np.sin(ph / 2))


def env_adsr(n, att, dec_tau, hold=0.0):
    t = np.arange(n) / SR
    a = np.clip(t / att, 0, 1) ** 0.7
    d = np.exp(-np.clip(t - att - hold, 0, None) / dec_tau)
    return a * d


def one_bark(rng, pitch=1.0, dur=0.26, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    # pitch: starts ~620 Hz, jumps to ~980 Hz in 25 ms, falls to ~560 Hz ("wo-UFF")
    base = pitch * (1 + rng.uniform(-0.03, 0.03))
    f0 = base * (680 + 380 * np.clip(t / 0.022, 0, 1) - 470 * np.clip((t - 0.022) / (dur * 0.7), 0, 1) ** 0.7)
    src = glottal(f0, rng, breath=0.08)
    # formant glide: open "a" (F1 1100, F2 1900, F3 3300) -> rounded "u" (F1 600, F2 1100, F3 2800)
    g = np.clip((u - 0.15) / 0.5, 0, 1)
    F1 = (1150 - 550 * g) * pitch ** 0.5 * bright; F2 = (1950 - 850 * g) * pitch ** 0.5 * bright; F3 = 3300 - 500 * g
    v = 1.0 * resonator(src, F1, 180) + 0.7 * resonator(src, F2, 220) + 0.35 * resonator(src, F3, 320)
    v *= env_adsr(n, 0.005, 0.042, hold=0.03)
    # "ff" tail: breathy high noise that fades in as the voice dies
    hiss = rng.standard_normal(n)
    hiss = sosfilt(butter(2, [2500, 9000], "bandpass", fs=SR, output="sos"), hiss)
    hiss *= np.clip((u - 0.22) / 0.12, 0, 1) * np.exp(-np.clip(u - 0.34, 0, None) * 14) * 0.07
    # tiny click at the onset (mouth opening) for punch
    click = np.zeros(n); m = int(0.004 * SR); click[:m] = rng.standard_normal(m) * np.hanning(2 * m)[m:] * 0.5
    y = v / (np.max(np.abs(v)) + 1e-9) + hiss + click
    y = np.tanh(y * 1.4) / np.tanh(1.4)
    y = sosfilt(butter(2, 7500, "lowpass", fs=SR, output="sos"), y)  # rounder, cuter top end
    f = int(0.02 * SR); y[-f:] *= np.linspace(1, 0, f) ** 2  # never end on a click
    return y


def whine(rng, dur=0.7):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    f0 = 900 + 380 * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) ** 1.5 - 250 * u + 25 * np.sin(2 * np.pi * 7 * t)  # rise-fall + wobble
    src = glottal(f0, rng, breath=0.35, jitter=0.02)
    v = resonator(src, 1400 + 300 * np.sin(np.pi * u), 300) + 0.6 * resonator(src, 2600, 400) + 0.3 * resonator(src, 4200, 600)
    e = np.clip(t / 0.06, 0, 1) * np.clip((dur - t) / 0.18, 0, 1) ** 1.5
    nasal = sosfilt(butter(2, 300, "highpass", fs=SR, output="sos"), v)
    y = nasal * e
    return y / (np.max(np.abs(y)) + 1e-9) * 0.8


def snore_cycle(rng, dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    out = np.zeros(n)
    # inhale: low rattly flutter (~28 Hz flaps modulating filtered noise + a 90 Hz buzz)
    ni = int(0.55 * n); ti = t[:ni]; ui = ti / ti[-1]
    flutter = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 28 * ti)) * 0.8
    noise = sosfilt(butter(2, [80, 900], "bandpass", fs=SR, output="sos"), rng.standard_normal(ni))
    buzz = glottal(np.full(ni, 95.0), rng, breath=0.5)
    buzz = resonator(buzz, 450, 200)
    inh = (noise * 1.2 + buzz / (np.max(np.abs(buzz)) + 1e-9) * 0.6) * flutter * np.sin(np.pi * ui) ** 1.2
    out[:ni] += inh / (np.max(np.abs(inh)) + 1e-9)
    # exhale: soft "pfff" + a cute little whistle that slides down
    ne = n - ni; te = np.arange(ne) / SR; ue = te / te[-1]
    pf = sosfilt(butter(2, [700, 3000], "bandpass", fs=SR, output="sos"), rng.standard_normal(ne)) * np.sin(np.pi * ue) ** 1.5 * 0.2
    wf = 1700 - 500 * ue
    whistle = np.sin(2 * np.pi * np.cumsum(wf) / SR) * np.sin(np.pi * np.clip(ue * 1.3, 0, 1)) ** 2 * 0.3
    out[ni:] += pf + whistle
    return out * 0.8


def place(buf, x, at):
    i = int(at * SR); buf[i:i + len(x)] += x[: max(0, len(buf) - i)]


def make(variant, seed=7):
    rng = np.random.default_rng(seed)
    if variant == "wuff":
        out = np.zeros(int(0.27 * SR)); place(out, one_bark(rng, 1.0, 0.24), 0.005)
    elif variant == "wuff_wuff":
        out = np.zeros(int(0.5 * SR)); place(out, one_bark(rng, 1.0, 0.2), 0.005); place(out, one_bark(rng, 1.12, 0.24, 1.05) * 0.95, 0.23)
    elif variant == "small_whine":
        out = np.zeros(int(0.75 * SR)); place(out, whine(rng), 0.01)
    elif variant == "sleepy_snore":
        out = np.zeros(int(2.5 * SR)); place(out, snore_cycle(rng), 0.02); place(out, snore_cycle(rng, 1.25) * 0.9, 1.22)
    else:
        raise SystemExit(f"unknown variant {variant}")
    # gentle low cut (no rumble) + room-less dry; fades at both ends; normalise to -1 dBFS
    out = sosfilt(butter(2, 120, "highpass", fs=SR, output="sos"), out)
    f = int(0.004 * SR); out[:f] *= np.linspace(0, 1, f); out[-f * 4:] *= np.linspace(1, 0, f * 4)
    out = out / (np.max(np.abs(out)) + 1e-9) * 10 ** (-1 / 20)
    return out


if __name__ == "__main__":
    args = sys.argv[1:]
    seed = 7
    if "--seed" in args: i = args.index("--seed"); seed = int(args[i + 1]); del args[i:i + 2]
    if not args: raise SystemExit(__doc__)
    out_dir, variants = args[0], args[1:] or ["wuff", "wuff_wuff", "small_whine", "sleepy_snore"]
    os.makedirs(out_dir, exist_ok=True)
    for v in variants:
        y = make(v, seed)
        p = os.path.join(out_dir, f"bark_{v}.wav")
        wavfile.write(p, SR, (y * 32767).astype(np.int16))
        print(p, f"{len(y) / SR:.2f}s")
