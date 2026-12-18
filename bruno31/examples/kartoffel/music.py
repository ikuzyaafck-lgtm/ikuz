# Requires pyfluidsynth, TimGM6mb.sf2, scipy, ffmpeg, numpy.
from pathlib import Path
import numpy as np, json, fluidsynth, subprocess
from scipy import signal
from scipy.io.wavfile import write
P=Path(__file__).resolve().parent
S=48000
rnd=np.random.default_rng(5171)
def I(t):return round(t*S)
def decode(ext,*args):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error',*args,'-i',str(P/ext),'-vn','-ac','1','-ar',str(S),'-f','f32le','-']),'<f4')
pauses=json.loads((P/'pauses.json').read_text())
def pos(t):return t+2+sum(d for a,d in pauses if a<t)
v=decode('Ben.mp3').copy()
for cut,d in reversed(pauses):
    k=I(cut);end=k+max(0,I(-d))
    v[k-144:k]*=np.linspace(1,0,144);v[end:end+144]*=np.linspace(0,1,144)
    v=np.concatenate([v[:k],np.zeros(max(0,I(d)),'f'),v[end:]])
N=I(59.8)
v=np.pad(v,(I(2),N-len(v)-I(2)))
def rms(x):return np.sqrt(np.mean(x*x))
def gain(x,d):return x*(10**(d/20)/max(1e-8,rms(x)))
def clock(t):return np.arange(I(t))/S
def band(x,lo,hi):return signal.sosfilt(signal.butter(3,[lo,hi],fs=S,btype='bandpass',output='sos'),x)
def put(buf,x,sec,pan=0):
    a=I(sec)
    y=x[:N-a]
    buf[a:a+len(y)]+=y[:,None]*np.sqrt([1-pan,1+pan])
events=[]
def note(t,k,d=.2,v=70,ch=0):
    events.extend([(I(t),1,ch,k,int(v)),(I(t+d),0,ch,k,0)])
def chord(t,keys,d,v,ch=0):
    for j,k in enumerate(keys):note(t+.009*j,k,d,v-j*2,ch)
for bar in range(32):
    start=bar*1.86
    root=[38,43,41,33,38,34,40,33][bar%8]
    notes=[root+24,root+27,root+31,root+34] if root in (38,43,40) else [root+24,root+28,root+31,root+34]
    if 38<start<42:continue
    for j in range(4):
        t=start+j*.465
        if j%2==0:note(t,root+(7 if j else 0),.32,84,1)
        else:chord(t,notes[:3],.127,53,3)
        if (j+bar)%3!=0:
            note(t+.03,notes[(bar+j*3)%4]+12,.22,67,0 if bar%4<2 else 3)
            if bar%3==0:note(t+.296,notes[(bar+j+2)%4]+12,.094,57,0)
        if 23<start<29 or 48<start<53:note(t,root+12,.4,58,2)
chord(58.8,[38,50,53,57,62,74],.52,71)
fs=fluidsynth.Synth(gain=.6,samplerate=float(S))
sf=fs.sfload('/usr/share/sounds/sf2/TimGM6mb.sf2')
for c,p in enumerate([0,32,44,45,56,71,11]):
    fs.program_select(c,sf,0,p)
    fs.cc(c,10,[57,63,73,74,60,55,68][c])
    fs.cc(c,91,36)
music=np.zeros((N,2),'f')
last=0
for s,on,ch,k,vel in sorted(events)+[(N,0,0,0,0)]:
    if s>last:music[last:s]=fs.get_samples(s-last).reshape(-1,2)/32768.
    if on:fs.noteon(ch,k,vel)
    else:fs.noteoff(ch,k)
    last=s
fs.delete()
x=np.arange(N)/S
level=np.interp(x,[0,1.8,2.1,38,39,42,43,58.8,59.78],[-23,-24,-34,-34,-40,-40,-34,-34,-98])
# Level independent of speech and inserted silences
env=np.sqrt(signal.fftconvolve(np.mean(music**2,axis=1),np.ones(S*2)/(S*2),'same').clip(1e-8))
music*=((10**(level/20))/np.maximum(env,.55*np.median(env)))[:,None]
fx=np.zeros_like(music)
def thump(t,db):
    a=clock(.5)
    y=np.sin(2*np.pi*(58*a+4.4*(1-np.exp(-42*a))))*np.exp(-13*a)
    y+=band(rnd.normal(size=len(a)),350,3500)*.35*np.exp(-75*a)
    put(fx,gain(y,db),t)
def noise(t,lo,hi):return band(rnd.normal(size=I(t)),lo,hi)
def coin(at,f,db,pan=0):
    a=clock(.42)
    y=sum(w*np.sin(2*np.pi*a*f*r)*np.exp(-a*s) for r,w,s in [(1,1,13),(2.47,.38,23),(3.8,.22,31),(1.016,.28,9)])
    y*=np.minimum(1,a*700)
    y+=noise(.42,3300,9700)*np.exp(-a*105)*.8
    put(fx,gain(y,db),at,pan)
thump(.48,-19);thump(pos(6.52),-26)
for t in [.9,1.09,1.29,1.48,1.67,pos(9.27),pos(12.37),pos(21.1),pos(28.8),pos(42.4),pos(50.77),55.76]:
    coin(t,1070,-29);coin(t+.075,1480,-32)
for t in [36.11,36.85,37.54]:thump(pos(t),-30)
for j in range(3):coin(pos(39.58)+j*.093,710+j*220,-35)
a=clock(.45);put(fx,gain(np.sin(6.28*2760*a+3*np.sin(81*a))*np.sin(7*a)**2,-38),pos(24.4))
put(fx,gain(noise(3.2,320,1250)*np.sin(clock(3.2)*.98)**2,-37),pos(26.65))
bark=decode('Wurst_Wuff.wav')[I(.1):]
put(fx,gain(bark,-20.3),55.29)
# Preserve original Ben vocal timbre. Moderate dynamic control and peak protection.
from scipy.ndimage import uniform_filter1d, maximum_filter1d
def smooth(a,t):return uniform_filter1d(uniform_filter1d(a,I(t)),I(t))
v=signal.sosfilt(signal.butter(2,56,'high',fs=S,output='sos'),v)
lvl=10*np.log10(1e-10+abs(smooth(v*v,.109)))
adjust=np.clip((-20-lvl)*.28,-2.5,2.5)*np.clip((lvl+51)/14,0,1)
v*=10**((smooth(adjust,.055)+4.95)/20)
out=music+fx+v[:,None]
lim=np.maximum(1,maximum_filter1d(abs(out).max(1),I(.022))/.735)
out/=smooth(lim,.009)[:,None]
print('peak',abs(out).max(),'rms',20*np.log10([rms(i) for i in [v,music,fx,out,out.mean(1)]]),'mono correlation',np.corrcoef(out.T)[0,1])
assert abs(out).max()<1
write(P/'mix.wav',S,(out*32767).astype('<i2'))
