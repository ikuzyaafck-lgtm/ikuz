# Requires pyfluidsynth, TimGM6mb.sf2, scipy, ffmpeg, numpy.
from pathlib import Path
import numpy as np, json, fluidsynth, subprocess
from scipy import signal
from scipy.io.wavfile import write
P=Path(__file__).resolve().parent
S=48000
rnd=np.random.default_rng(2811)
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
N=I(88.5)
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
# The Dachshund Rag. Two-beat stride piano above a plucked bass.
chord(.01,[29,41,48,56,62],1.61,101)
chord(.02,[41,48,56],1.56,68,2)
for k,pitch in enumerate([65,68,72,76,77,76,72,68,66,69,72,75,78,81,84]):
    note(.052+.114*k,pitch,.119,74+k)
    if k%2==0:note(.045+.114*k,41+(k//4),.15,94,1)
chord(1.79,[36,48,58,64,67],.115,103)
# Each chord has its own right-hand response.
changes=[
(41,[53,57,64],[69,72,74,72,69,65]),
(38,[54,60,65],[69,66,69,72,74,72]),
(31,[53,58,62],[70,74,77,76,74,70]),
(36,[52,58,62],[67,64,67,70,72,70]),
(41,[53,57,60],[69,72,77,81,79,77]),
(34,[53,58,62],[74,77,79,77,74,70]),
(31,[53,59,62],[71,74,77,76,74,71]),
(36,[52,55,58],[67,70,72,76,74,72]),
(38,[53,57,60],[69,65,69,72,77,76]),
(33,[52,55,61],[69,67,64,61,64,67]),
(41,[53,57,62],[69,72,77,74,72,69])]
def bar(t,length,j,n,mode='theme'):
    b=length*.25
    root,voicing,mel=changes[j]
    v=82 if mode!='quiet' else 68
    for i in [0,2]:
        key=root+(7 if i else 0)
        note(t+i*b,key,.38,v,1)
        note(t+i*b,key+12,.16,54,0)
    for i in [1,3]:
        chord(t+i*b,voicing,.133 if i==1 else .185,59 if i==1 else 51)
    if n%4==2:
        note(t+3.62*b,root+6,.135,55,1)
    rhythm=[[0,.64,1,1.64,2,3.54],[0,1,1.65,2,2.65,3],[0,.65,1,2,2.67,3.65]][n%3]
    for i,(pt,key) in enumerate(zip(rhythm,mel)):
        if mode=='quiet' and i not in (0,3):continue
        if n%4==3 and i>3:continue
        if n%4==1 and i==0:continue
        c=3 if mode=='answer' else 0
        note(t+pt*b+rnd.uniform(.003,.019),key,.13 if i%2 else .21,[74,56,68,58,68,62][i],c)
        if i==2 and mode=='theme' and n%4==0:note(t+pt*b-.049,key-1,.044,43)
def phrase(start,end,order,modes):
    length=(end-start)/len(order)
    for n,j in enumerate(order):bar(start+n*length,length,j,n,modes[n%len(modes)])
T,A,Q='theme','answer','quiet'
phrase(2.04,33.94,[0,1,2,3,4,5,6,7,0,1,2,3,8,9,8,7],[T,T,A,Q,T,T,T,Q])
phrase(34.84,42.33,[4,5,6,7],[Q,A,T,T])
phrase(42.33,48.94,[2,3,10],[Q,Q,A])
phrase(48.94,56.9,[0,1,2,7],[T,T,A,Q])
phrase(56.9,69.11,[4,5,0,1,2,7],[Q,A,T,T,A,Q])
phrase(69.11,87.11,[10,5,0,1,2,3,0,6,7],[Q,T,T,T,A,Q,T,T,T])
chord(56.9,[41,53,57,60,65],.45,88,4)
for i,p in enumerate([65,69,72,77,81,84]):note(56.91+i*.073,p,.23,91,0)
chord(69.11,[41,53,57,62,65],.36,88,4)
chord(69.46,[48,57,65,69,72,77],.44,79)
chord(87.11,[29,41,53,57,60,65,69],1.02,84)
note(87.36,77,.61,74)
fs=fluidsynth.Synth(gain=.6,samplerate=float(S))
sf=fs.sfload('/usr/share/sounds/sf2/TimGM6mb.sf2')
for c,p in enumerate([0,32,44,45,61]):
    fs.program_select(c,sf,0,p)
    fs.cc(c,10,[62,63,73,74,60][c])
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
level=np.interp(x,[0,1.67,2.,55.85,56.68,57.1,57.8,68.6,69.11,69.65,70.15,87.14,87.58,88.43],[-21,-22,-33,-33,-28,-28,-33,-33,-28,-28,-33,-33,-35,-98])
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
thump(.012,-23)
a=clock(.48)
put(fx,gain(noise(.48,380,6100)*np.sin(np.pi*a/.48)**3,-28),1.52)
for t in [.3,.68,1.06,1.44]:coin(t,1050+t*200,-33)
for t in [7.95,10.18,51.58,56.99]:
    coin(t,1046,-32,-.1)
    coin(t+.092,1568,-31,.12)
# Washer drum and clattering metal.
a=clock(2.45)
phase=2*np.pi*(6*a+.79*a*a)
y=(np.sin(phase*10)+.7*np.sin(phase*20)+noise(2.45,230,1020))*(.58+.42*np.cos(phase))
put(fx,gain(y*np.interp(a,[0,.33,1.93,2.4,2.45],[0,.5,1,1,0]),-36),31.45)
thump(33.9,-22)
for j,sec in enumerate([33.90,33.99,34.13,34.30,34.39]):
    a=clock(.45)
    ring=sum(np.sin(2*np.pi*a*f)*np.exp(-a*(10+i*3)) for i,f in enumerate([198,381,613,1300,2200]))
    y=ring*.22+noise(.45,330,5900)*np.exp(-31*a)
    put(fx,gain(y,-28-j*2.35),sec,rnd.uniform(-.28,.28))
# Passing empty train, two wheel pairs per carriage and a two-tone whistle.
a=clock(6.61)
en=np.interp(a,[0,.5,2.1,3.7,5.1,6.61],[0,.15,.57,1,.65,0])**1.5
y=noise(6.61,80,480)+noise(6.61,560,4000)*.087
y=gain(y*en,-35)
for ch,pan in enumerate([-.48,.48]):
    fx[I(42.33):I(48.94),ch]+=y*(1+pan*np.tanh(a-3.7))
for t in np.arange(.24,6.31,.53):
    for delay in [0,.084]:
        a=clock(.19)
        y=(noise(.19,240,1600)+.3*np.sin(2*np.pi*211*a))*np.exp(-33*a)
        put(fx,gain(y,-38+20*np.log10(.06+en[I(t)])),42.33+t+delay)
a=clock(.84)
y=sum(np.sin(2*np.pi*np.cumsum(f*(1-.056*a))/S) for f in [392,494])
put(fx,gain(y*np.sin(np.pi*a/.84)**1.4,-38),45.79)
coin(69.13,1318,-33)
coin(69.38,1046,-33)
bark=decode('Wurst_Wuff.wav')
put(fx,gain(bark,-20.3),80.99)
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
