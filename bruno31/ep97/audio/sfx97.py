# Procedural SFX library for the 1997 long video (numpy only, deterministic, 48 kHz mono).
# make(type, seed) -> float32 array, peak ~1. Types = the vocabulary in BRIEF_SCENES.md rule 10.
import numpy as np
SR = 48000
WUFF = None
def _t(d): return np.arange(int(d * SR)) / SR
def _env(n, a=.005, r=.05):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def _lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X /= np.sqrt(1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def _hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); r = f / fc; X *= r ** 2 / np.sqrt(1 + r ** 4); return np.fft.irfft(X, len(x))
def _bp(x, lo, hi): return _hp(_lp(x, hi), lo)
def _n(x): m = np.max(np.abs(x)) + 1e-9; return (x / m).astype(np.float32)
def _sq(f, t): return np.sign(np.sin(2 * np.pi * f * t))
def _cat(*xs): return np.concatenate(xs)

def make(kind, seed=0, wuff_path=None):
    g = np.random.default_rng(abs(hash(kind)) % 9999 + seed * 101)
    N = lambda d: g.standard_normal(int(d * SR))
    if kind == 'whoosh':
        d = .45; x = _bp(N(d), 300, 5000); return _n(x * np.sin(np.linspace(0, np.pi, len(x))) ** 2)
    if kind == 'pop':
        t = _t(.12); return _n(np.sin(2 * np.pi * (900 - 5000 * t) * t) * np.exp(-t * 40))
    if kind == 'boing':
        t = _t(.45); return _n(np.sin(2 * np.pi * (180 + 90 * np.sin(t * 40) * np.exp(-t * 5)) * t) * np.exp(-t * 6))
    if kind == 'bark':
        global WUFF
        if WUFF is None and wuff_path:
            import subprocess
            WUFF = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wuff_path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
        if WUFF is not None:
            r = 1 + .06 * ((seed % 5) - 2); idx = np.arange(0, len(WUFF) - 1, r).astype(int); return _n(WUFF[idx])
        t = _t(.25); return _n(_bp(N(.25), 300, 2000) * np.exp(-t * 14))
    if kind in ('ring_phone',):
        t = _t(1.2); b = (np.sin(2 * np.pi * 1100 * t) + np.sin(2 * np.pi * 1400 * t)) * (np.sin(2 * np.pi * 20 * t) > 0)
        b *= (t % .6 < .45); return _n(_lp(b, 5000) * _env(len(t), .005, .05))
    if kind in ('ring_bell', 'alarm'):
        t = _t(.9 if kind == 'alarm' else .7); b = (np.sin(2 * np.pi * 2350 * t) + .7 * np.sin(2 * np.pi * 3170 * t)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 22 * t)))
        if kind == 'ring_bell': b = np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 4) + .5 * np.sin(2 * np.pi * 2637 * t) * np.exp(-t * 6)
        return _n(_lp(b, 6000) * _env(len(t), .003, .05))
    if kind == 'beep':
        t = _t(.16); return _n(np.sin(2 * np.pi * 1800 * t) * _env(len(t), .004, .02))
    if kind == 'pager':
        t = _t(.6); b = (.5 * _sq(3000, t) + .5 * np.sin(2 * np.pi * 3000 * t)) * ((t % .2) < .12); return _n(_lp(b, 7000) * _env(len(t), .003, .01))
    if kind in ('click', 'button', 'tv_click', 'tape_click'):
        d = {'click': .04, 'button': .07, 'tv_click': .12, 'tape_click': .1}[kind]; t = _t(d)
        x = _bp(N(d), 1500 if kind != 'tape_click' else 600, 9000) * np.exp(-t * (120 if kind == 'click' else 60))
        if kind == 'button': x += .5 * np.sin(2 * np.pi * 220 * t) * np.exp(-t * 60)
        if kind == 'tape_click': x = _cat(x, np.zeros(int(.05 * SR)), .7 * x)
        return _n(x)
    if kind == 'cash':
        t = _t(.7); b = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2093, 5), (2637, 6), (3136, 7)]); clk = _bp(N(.7), 2000, 8000) * np.exp(-t * 60)
        return _n(b * (t > .08) + clk)
    if kind == 'coin':
        t = _t(.5); return _n(sum(np.sin(2 * np.pi * f * t) for f in (3800, 5200, 6900)) * np.exp(-t * 9) + _bp(N(.5), 3000, 9000) * np.exp(-t * 80))
    if kind in ('paper', 'rustle'):
        d = .5 if kind == 'paper' else .8; x = _bp(N(d), 1500, 9000); am = np.abs(_lp(N(d), 30)); return _n(x * am * _env(len(x), .02, .1))
    if kind in ('water', 'splash'):
        d = 1.0 if kind == 'water' else .6; t = _t(d); x = _bp(N(d), 400, 6000)
        bub = sum(np.sin(2 * np.pi * (500 + 900 * g.random() + 3000 * (t - s)) * (t - s)) * np.exp(-(t - s) * 40) * (t > s) for s in g.random(14) * d)
        x = x * (.3 if kind == 'water' else np.exp(-t * 6)) + .4 * bub; return _n(x * _env(len(t), .01, .15))
    if kind == 'hairdryer':
        t = _t(2.0); x = _bp(N(2.0), 200, 4000) + .4 * _sq(180, t) * .2 + .3 * np.sin(2 * np.pi * 360 * t); return _n(x * _env(len(t), .15, .3))
    if kind in ('thud', 'crash'):
        d = .5 if kind == 'thud' else 1.0; t = _t(d); x = np.sin(2 * np.pi * (110 * np.exp(-t * 8) + 45) * t) * np.exp(-t * 9)
        if kind == 'crash': x = .6 * x + _bp(N(d), 1000, 9000) * np.exp(-t * 4) + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 7) for f in (1800, 2700, 4100)) * .3
        return _n(x)
    if kind == 'static':
        d = .7; x = N(d); x *= (g.random(len(x)) < .4); return _n(_bp(x, 800, 9000) * _env(len(x), .01, .1))
    if kind == 'modem':
        t = _t(2.4); x = np.zeros(len(t))
        x += np.sin(2 * np.pi * 1300 * t) * (t < .5) + np.sin(2 * np.pi * (2100 + 300 * np.sin(t * 30)) * t) * ((t > .5) & (t < 1.1))
        x += _bp(N(2.4), 1000, 3500) * ((t > 1.1) & (t < 1.7)) * 1.4 + (_sq(1650, t) * .5 + _bp(N(2.4), 2000, 6000)) * (t > 1.7)
        return _n(_lp(x, 6500) * _env(len(t), .01, .1))
    if kind in ('tape_wind',):
        t = _t(1.2); return _n(_bp(N(1.2), 1500, 6000) * (.6 + .4 * np.sin(2 * np.pi * 14 * t)) + .3 * np.sin(2 * np.pi * (400 + 800 * t) * t) * _env(len(t), .05, .1))
    if kind == 'tape_warble':
        t = _t(1.6); f = 440 * (1 + .04 * np.sin(2 * np.pi * 3 * t) - .12 * t); ph = 2 * np.pi * np.cumsum(f) / SR
        return _n((np.sin(ph) + .5 * np.sin(2 * ph * 1.26)) * _env(len(t), .05, .2))
    if kind in ('camera', 'shutter'):
        t = _t(.18); x = _bp(N(.18), 2000, 9000) * (np.exp(-t * 90) + .7 * np.exp(-np.maximum(0, t - .07) * 90) * (t > .07))
        if kind == 'camera': x = _cat(x, .4 * _bp(N(.35), 800, 3000) * np.linspace(1, 0, int(.35 * SR)))   # wind-on
        return _n(x)
    if kind == 'step':
        t = _t(.07); return _n(_lp(N(.07), 1600) * np.exp(-t * 80))
    if kind in ('crowd', 'kids'):
        d = 2.5; t = _t(d); x = np.zeros(len(t))
        for i in range(16):
            s, L = g.random() * (d - .5), .2 + .3 * g.random(); f0 = (160 if kind == 'crowd' else 340) * (1 + .5 * g.random()); m = (t > s) & (t < s + L); tt = t[m] - s
            x[m] += np.sin(2 * np.pi * f0 * (1 + .1 * np.sin(tt * 9)) * tt) * np.sin(np.pi * tt / L) * (.5 + .5 * np.sin(2 * np.pi * 7 * tt))
        return _n(_lp(x, 2500) + .1 * _bp(N(d), 300, 3000))
    if kind in ('bus', 'engine'):
        d = 3.0 if kind == 'bus' else 2.0; t = _t(d); x = .6 * _sq(42, t) + .5 * np.sin(2 * np.pi * 84 * t) + _lp(N(d), 400)
        if kind == 'bus': x += .5 * _bp(N(d), 2500, 6000) * np.exp(-((t - .3) / .25) ** 2)   # air brake hiss
        return _n(_lp(x, 900) * _env(len(t), .3, .6))
    if kind == 'brakes':
        t = _t(1.0); return _n(np.sin(2 * np.pi * (2600 - 300 * t) * t) * _env(len(t), .05, .3) * .6 + _bp(N(1.0), 3000, 8000) * .4)
    if kind == 'door':
        t = _t(.6); return _n(np.sin(2 * np.pi * (300 + 200 * np.sin(t * 9)) * t) * .3 * (t < .4) + np.sin(2 * np.pi * 80 * t) * np.exp(-np.maximum(0, t - .4) * 25) * (t > .4))
    if kind in ('slurp',):
        t = _t(.6); return _n(_bp(N(.6), 300, 2500) * (.5 + .5 * np.sin(2 * np.pi * 9 * t)) * _env(len(t), .05, .1))
    if kind == 'chew':
        t = _t(.8); return _n(_bp(N(.8), 500, 4000) * (np.sin(2 * np.pi * 4 * t) > .6))
    if kind == 'sparkle':
        t = _t(.6); return _n(sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - s) * 12) * (t > s) for f, s in [(2637, 0), (3136, .06), (3951, .12), (5274, .18)]))
    if kind == 'radio':
        t = _t(1.5); v = sum(np.sin(2 * np.pi * f * (1 + .05 * np.sin(t * 6)) * t) for f in (180, 230, 310)) * (np.sin(2 * np.pi * 5 * t) > -.2)
        return _n(_bp(v + .3 * N(1.5), 400, 3000) * _env(len(t), .02, .1))
    if kind == 'fizz':
        t = _t(1.0); return _n(_bp(N(1.0), 3000, 10000) * (g.random(len(t)) < .3) * np.exp(-t * 2))
    if kind == 'printer':
        t = _t(1.6); x = _bp(N(1.6), 1500, 5000) * (np.sin(2 * np.pi * 26 * t) > 0) + .4 * np.sin(2 * np.pi * (900 + 400 * _sq(3, t)) * t); return _n(x * _env(len(t), .02, .1))
    if kind == 'ball':
        t = _t(.25); return _n(np.sin(2 * np.pi * 140 * t) * np.exp(-t * 30) + _lp(N(.25), 2000) * np.exp(-t * 60))
    if kind == 'whistle':
        t = _t(.7); return _n(np.sin(2 * np.pi * (2900 + 60 * np.sin(2 * np.pi * 35 * t)) * t) * _env(len(t), .02, .1))
    if kind == 'bike_bell':
        t = _t(.6); return _n((np.sin(2 * np.pi * 3300 * t) + .6 * np.sin(2 * np.pi * 4950 * t)) * (np.exp(-t * 7) + np.exp(-np.maximum(0, t - .15) * 7) * (t > .15)))
    if kind == 'train':
        t = _t(3.0); return _n(_lp(N(3.0), 700) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 1.6 * t))) * _env(len(t), .5, .8))
    # unknown type -> soft pop
    t = _t(.1); return _n(np.sin(2 * np.pi * 700 * t) * np.exp(-t * 40))

GAIN = {'whoosh': .12, 'pop': .14, 'boing': .16, 'bark': .42, 'ring_phone': .16, 'ring_bell': .12, 'alarm': .1, 'beep': .08, 'pager': .08,
        'click': .12, 'button': .16, 'tv_click': .12, 'tape_click': .14, 'cash': .14, 'coin': .12, 'paper': .14, 'rustle': .12, 'water': .1,
        'splash': .16, 'hairdryer': .1, 'thud': .3, 'crash': .22, 'static': .08, 'modem': .09, 'tape_wind': .1, 'tape_warble': .1, 'camera': .16,
        'shutter': .16, 'step': .08, 'crowd': .06, 'kids': .06, 'bus': .14, 'engine': .12, 'brakes': .07, 'door': .16, 'slurp': .1, 'chew': .1,
        'sparkle': .07, 'radio': .08, 'fizz': .08, 'printer': .09, 'ball': .2, 'whistle': .06, 'bike_bell': .08, 'train': .12}
