"""Procedural beds for the Nachbar series + Fußball (numpy only, no samples); new vibes, not used in earlier episodes.
usage: python3 -I music4.py <outdir>  → pluck, courier, drama, epic, warm, heart (.wav, ~60–70 s, loop-friendly, stereo 44.1 kHz)
  pluck    74 bpm, D minor music-box/pluck motif + soft pad + low pulse (mystery, lonely: the series theme)
  courier 108 bpm, marimba riff, funky bass, claps, shaker (work, deliveries, training montage)
  drama    88 bpm, low pulsing strings, timpani hits, rising tension (Kralle, bad news)
  epic    100 bpm, big pad chords, toms, saw-brass stabs (championship / final)
  warm     84 bpm, guitar-like arpeggio in G major + soft pad (family, reconciliation)
  heart    60 bpm, heartbeat + dark drone + high glass tone (penalty, decisive seconds)
"""
import sys, os, numpy as np
sys.path.insert(0, '/home/user/bruno31/epMIL/audio')
from music3 import SR, t_, lp, hp, mtof, add, piano, pad, kick, snare, hat, clap, wood, bass, riser, master, rng
def pluck(m, d, damp=3.5):   # Karplus-Strong-ish
    f = mtof(m); n = int(d*SR); p = max(2, int(SR/f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .5*(buf[i % p]+buf[(i+1) % p])*(1-damp/1e4)
    return lp(out, 4500)*np.minimum(1, np.arange(n)/40)
def mbox(m, d): t = t_(d); f = mtof(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*6))*np.exp(-t*2.6)*(1-np.exp(-t*900))
def marimba(m, d=.6): t = t_(d); f = mtof(m); return (np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*4*f*t)*np.exp(-t*30))*np.exp(-t*7)*(1-np.exp(-t*900))
def tom(f0=110): t = t_(.5); return np.sin(2*np.pi*(f0+60*np.exp(-t*20))*t)*np.exp(-t*6)
def timp(f0=65): t = t_(1.6); return (np.sin(2*np.pi*f0*t)+.4*np.sin(2*np.pi*f0*1.5*t))*np.exp(-t*2.2)*(1-np.exp(-t*400))
def saw(ms, d, fc=1800):
    t = t_(d); x = np.zeros_like(t)
    for m in ms:
        f = mtof(m)
        for k in range(1, 9): x += np.sin(2*np.pi*f*k*t)/k*(1 if k % 2 else .7)
    e = np.minimum(1, t/.04)*np.exp(-t*1.5); return lp(x*e, fc)/len(ms)
def shaker(): t = t_(.08); return hp(rng.standard_normal(len(t)), 5000)*np.exp(-t*50)*np.minimum(1, t/.01)
def strings(ms, d, fc=1400):
    t = t_(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-.006, -.002, .002, .006): x += np.sin(2*np.pi*mtof(m)*(1+det)*t+rng.uniform(0, 6))+.3*np.sin(2*np.pi*2*mtof(m)*(1+det)*t)
    e = np.minimum(1, t/.25)*np.minimum(1, (d-t)/.3); return lp(x*e*(1+.1*np.sin(2*np.pi*5*t)), fc)/len(ms)/4
def beat_heart():
    t = t_(.5); thump = lambda: np.sin(2*np.pi*(45+30*np.exp(-t*25))*t)*np.exp(-t*12)
    return thump()

def s_pluck(out):
    b = 60/74; bars = 20; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]   # Dm Bb C A
    mot = [74, 72, 69, 72, 74, 77, 76, 72]
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]; I = min(1, bar/8)
        add(buf, pad([c-12 for c in ch]+[ch[2]], 4*b, 800), t0, .17)
        for s in range(4): add(buf, bass(ch[0]-12, b*.8), t0+s*b, .16*I)
        for s in range(4): add(buf, mbox(mot[(bar*4+s) % 8] if bar % 2 == 0 else ch[s % 3]+24, 1.5), t0+s*b+(.5*b if s == 3 else 0), .13, (s-1.5)*.3)
        if bar >= 8: add(buf, pluck(ch[1]+12, 2*b), t0+2*b, .2, -.2)
    master(buf, 'pluck', out)

def s_courier(out):
    b = 60/108; bars = 30; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [43, 43, 48, 50]   # G G C D
    riff = [0, 7, 12, 7, 10, 7, 12, 14]
    for bar in range(bars):
        t0 = bar*4*b; r = prog[bar % 4]; I = min(1, bar/4)
        for s in range(8): add(buf, marimba(r+24+riff[s]), t0+s*.5*b, .16, (s % 2-.5)*.5)
        for s, o in enumerate([0, 0, 12, 0, 7, 0, 10, 12]): add(buf, bass(r-12+o, .45*b), t0+s*.5*b, .32*I)
        add(buf, kick(), t0, .5*I); add(buf, kick(), t0+1.5*b, .4*I); add(buf, kick(), t0+2*b, .5*I)
        add(buf, clap(), t0+b, .3*I); add(buf, clap(), t0+3*b, .3*I)
        for s in range(16): add(buf, shaker(), t0+s*.25*b, .07 if s % 2 else .1, .4)
        if bar % 8 == 7: add(buf, riser(4*b), t0, .2)
    master(buf, 'courier', out)

def s_drama(out):
    b = 60/88; bars = 24; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[38, 50, 53, 57], [34, 46, 50, 53], [36, 48, 51, 55], [37, 49, 52, 56]]   # Dm Bb Cm C#dim-ish
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]; I = min(1, bar/12)
        for s in range(8): add(buf, strings([ch[1]], .5*b*.9, 900), t0+s*.5*b, .5+.3*I)
        add(buf, strings(ch[1:], 4*b, 700+900*I), t0, .55)
        add(buf, timp(mtof(ch[0])), t0, .45);
        if bar % 2 == 1: add(buf, timp(mtof(ch[0])), t0+3.5*b, .3)
        if bar >= 12:
            for s in range(4): add(buf, tom(90), t0+s*b, .15*I)
        if bar % 8 == 7: add(buf, riser(4*b), t0, .28)
    master(buf, 'drama', out)

def s_epic(out):
    b = 60/100; bars = 28; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [48, 55, 60, 64]]   # Dm Bb F C
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]; I = min(1, bar/10)
        add(buf, strings(ch, 4*b, 1600+1500*I), t0, .7)
        add(buf, saw(ch[1:], 1.2, 1400+1600*I), t0, .22*I); add(buf, saw(ch[1:], .6, 2000), t0+2.5*b, .15*I)
        add(buf, bass(ch[0]-12, 4*b), t0, .35)
        for s, g in ((0, .6), (1.5, .4), (2, .6), (3, .35), (3.5, .35)): add(buf, tom(80 if s < 2 else 120), t0+s*b, g*(.4+.6*I))
        add(buf, kick(), t0, .5*I); add(buf, snare(), t0+b, .2*I); add(buf, snare(), t0+3*b, .25*I)
        if bar % 4 == 3: add(buf, riser(4*b), t0, .25)
    master(buf, 'epic', out)

def s_warm(out):
    b = 60/84; bars = 22; buf = np.zeros((int(bars*4*b*SR)+SR, 2))
    prog = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]]   # G Em C D
    for bar in range(bars):
        t0 = bar*4*b; ch = prog[bar % 4]; I = min(1, bar/8)
        arp = [ch[0], ch[2], ch[3], ch[1]+12, ch[3], ch[2], ch[1]+12, ch[3]]
        for s, m in enumerate(arp): add(buf, pluck(m, 1.6, 2.5), t0+s*.5*b, .22, (s % 2-.5)*.4)
        add(buf, pad([ch[0]-12, ch[1], ch[2]], 4*b, 1600), t0, .12+.06*I)
        add(buf, bass(ch[0]-12, 2*b), t0, .3*I); add(buf, bass(ch[0]-12, 2*b), t0+2*b, .25*I)
        if bar >= 8:
            add(buf, lp(kick(), 2000), t0, .25); add(buf, lp(clap(), 3000), t0+2*b, .12)
    master(buf, 'warm', out)

def s_heart(out):
    d = 64; buf = np.zeros((int(d*SR)+SR, 2)); bt = 60/62
    for k in range(int(d/bt)):
        add(buf, beat_heart(), k*bt, .9); add(buf, beat_heart(), k*bt+.28, .55)
    t = t_(d); dr = (np.sin(2*np.pi*mtof(38)*t)+.5*np.sin(2*np.pi*mtof(45)*t*1.002))*(.6+.4*np.sin(2*np.pi*t/8))
    add(buf, lp(dr, 600), 0, .12)
    gl = np.sin(2*np.pi*mtof(93)*t)*(.5+.5*np.sin(2*np.pi*t/5.3)); add(buf, gl, 0, .015, .3)
    master(buf, 'heart', out)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    names = sys.argv[2:] or ['pluck', 'courier', 'drama', 'epic', 'warm', 'heart']
    for n in names: globals()['s_'+n](out)
