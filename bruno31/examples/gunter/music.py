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
def pos(t):return round(t+2+sum(p for a,p in pauses if a<t),5)
v=decode('Ben.mp3').copy()
for cut,length in reversed(pauses):
    k=I(cut)
    v[k-144:k]*=np.linspace(1,0,144)
    v[k:k+144]*=np.linspace(0,1,144)
    v=np.concatenate([v[:k],np.zeros(I(length),'f'),v[k:]])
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
# Günters Geheimnis, original cue in D minor. GM guitar, upright,
# tremolo strings, pizzicato, trumpet, clarinet, vibraphone.
def showdown(t,v):
    chord(t,[38,45,50,53,57],1.46,v,0)
    note(t,38,1.58,v,1)
    for i,(p,d) in enumerate([(69,.36),(70,.14),(69,.57),(64,.16),(62,.31)]):
        a=t+[.09,.49,.665,1.25,1.45][i]
        note(a,p,d,v-18,4)
        note(a,p+12,d,v-20,0)
showdown(.01,93)
# bass, voicing, tune
changes=[
 (38,[53,57,62],[74,69,65,69,72,74]),
 (43,[53,58,62],[67,70,74,77,74,70]),
 (33,[52,55,61],[73,76,79,76,73,69]),
 (38,[53,57,62],[69,74,77,76,74,69]),
 (34,[53,58,62],[70,74,77,79,77,74]),
 (41,[53,57,60],[72,69,65,69,72,77]),
 (36,[52,55,58],[67,70,72,76,74,72]),
 (40,[52,56,62],[68,71,74,77,74,71])]
def theme(a,z,seq,mode=0):
    b=(z-a)/len(seq)/4
    for j,k in enumerate(seq):
        r,c,m=changes[k]
        t=a+j*b*4
        for i in [0,2]:
            note(t+i*b,r+int(i/2)*7,.37,83,1)
            note(t+i*b,r+12,.13,66,3)
            chord(t+(i+1)*b,c,.134,64 if not i else 54,3)
        if mode==2:
            chord(t,c,3.8*b,37,2)
            for i in range(4):note(t+b*(i+.54),m[i],.14,64,3)
            continue
        rhythm=[[0,.60,1,2,2.58,3],[0,1,1.56,2,3,3.56],[0,.54,1,1.56,2,3.56]][j%3]
        for h,(p,d) in enumerate(zip(m,rhythm)):
            if (j%2 and h in (0,5)) or (mode==1 and h in (1,3)):continue
            lead=5 if j%4==2 and mode==0 else (6 if mode else 3)
            note(t+b*d+rnd.uniform(.003,.018),p,.14 if h%2 else .215,[80,58,74,63,75,67][h]-(16 if lead==5 else 0),lead)
            if h in (0,4):note(t+b*d,p-12,.11,59,0)
theme(2.07,11.83,[0,1,2,3,2])
theme(11.83,16.22,[4,5])
theme(16.22,20.72,[1,2],1)
theme(21.33,26.8,[0,7,2])
for t in [26.8,27.55,28.27]:
    chord(t,[45,55,58,61],.36,55,2)
    note(t,45,.28,80,3)
chord(28.84,[38,45,51,57,62],1.12,71,2)
chord(28.84,[38,45,51,57,62],.51,78,0)
note(30.11,65,.4,62,5)
note(30.53,64,.28,54,5)
theme(31.48,34.49,[0,2],2)
theme(34.49,41.53,[5,6,4,2],1)
chord(41.8,[38,50,53,57,62],.31,85,3)
theme(42.97,48.09,[0,1,2],2)
showdown(48.42,78)
chord(50.25,[38,45,51,57,62],.62,74,0)
chord(50.25,[38,45,51,57,62],.61,64,2)
theme(51.5,58.56,[0,1,4,2])
chord(58.56,[38,45,53,57,62,65],.54,87,3)
chord(58.56,[38,45,53],.6,80,0)
note(58.78,74,.25,82,6)
fs=fluidsynth.Synth(gain=.6,samplerate=float(S))
sf=fs.sfload('/usr/share/sounds/sf2/TimGM6mb.sf2')
for c,p in enumerate([25,32,44,45,56,71,11]):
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
level=np.interp(x,[0,1.65,2.04,26.65,28.83,29.4,30.1,47.73,48.4,50.05,50.34,50.92,51.57,58.65,59.,59.72],[-22,-23,-34,-34,-33,-31,-34,-34,-37,-37,-29,-30,-34,-34,-38,-98])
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
thump(.012,-25)
a=clock(.47)
put(fx,gain(noise(.47,390,5400)*np.sin(np.pi*a/.47)**3,-28),1.586)
coin(8.99,1244,-36,-.19)
coin(9.095,1568,-36,-.19)
thump(28.85,-31)
thump(50.25,-29)
# Dove coo. Breath noise, fast syllable onset, descending vibrato tail.
def coo(t,db,pan):
    for delay,dur,f in [(0,.12,488),(.123,.36,442),(.516,.14,403)]:
        a=clock(dur)
        u=a/dur
        pitch=f*np.interp(u,[0,.15,.25,.68,1],[.82,.97,1,.95,.79])*(1+.012*np.sin(2*np.pi*24*a))
        ph=2*np.pi*np.cumsum(pitch)/S
        y=(np.sin(ph)+.12*np.sin(2*ph)+.037*noise(dur,510,1900))*(1+.19*np.sin(2*np.pi*29*a))*np.sin(np.pi*u)**.77
        put(fx,gain(y,db-(3 if delay>.5 else 0)),t+delay,pan)
coo(22.664,-34,.15)
coo(42.412,-33,-.14)
coo(47.836,-36,.12)
bark=decode('Wurst_Wuff.wav')[I(.1):]
put(fx,gain(bark,-20.3),54.91)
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
