# Requires pyfluidsynth, TimGM6mb.sf2, scipy, ffmpeg, numpy.
from pathlib import Path
import numpy as np, json, fluidsynth, subprocess
from scipy import signal
from scipy.io.wavfile import write
P=Path(__file__).resolve().parent
S=48000
rnd=np.random.default_rng(413)
def I(t):return round(t*S)
def decode(ext,*args):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error',*args,'-i',str(next((P.parent/'upload').glob('*.'+ext))),'-vn','-ac','1','-ar',str(S),'-f','f32le','-']),'<f4')
pauses=json.loads((P/'pauses.json').read_text())
def pos(t):return round(t+2+sum(p for a,p in pauses if a<t),5)
v=decode('mp3').copy()
for cut,length in reversed(pauses):
    k=I(cut)
    v[k-144:k]*=np.linspace(1,0,144)
    v[k:k+144]*=np.linspace(0,1,144)
    v=np.concatenate([v[:k],np.zeros(I(length),'f'),v[k:]])
N=int(np.ceil((len(v)/S+3.5)*30))*1600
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
# Prologue. D minor flat nine, piano and tremolo strings.
chord(.01,[26,38,53,57,63],1.7,99)
chord(.03,[50,57,63],1.65,68,2)
for j,k in enumerate([77,76,74,73,70,69,67,65,64,62,61,57]):
    note(.12+j*.132,k,.17,69+j*3)
# Contrabass and piano, lilting syncopation. Original eight-bar theme.
changes=[(38,[53,57,64],[74,77,76,74,69]),(43,[53,59,64],[71,74,79,76,74]),
 (36,[52,55,62],[67,72,76,74,72]),(41,[52,57,60],[69,72,77,76,72]),
 (34,[50,57,60],[74,77,81,79,77]),(43,[53,58,62],[74,70,67,69,70]),
 (33,[52,55,61],[73,76,79,77,76]),(33,[55,58,61],[73,70,69,67,64])]
def bar(t,j,length=2):
    root,voicing,mel=changes[j%8]
    beat=length/4
    for b in [0,2]:
        note(t+b*beat,root+(7 if b else 0),.32,80,1)
        note(t+b*beat,root+12+(7 if b else 0),.22,54,0)
    for b in [1,3]:chord(t+b*beat,voicing,.14,60 if b==1 else 52,0)
    pattern=[0,.61,1.56,2,3.55] if j%2==0 else [0,1,1.58,2,2.56]
    for m,(b,key) in enumerate(zip(pattern,mel)):
        if j in [3,10,11,15,19,23,24] and m>=3:continue
        if j in [8,9,16,17,20,21] and m==1:continue
        note(t+b*beat+rnd.uniform(.003,.019),key,.31 if m in [0,3] else .13,[67,52,61,68,55][m],3 if j in [6,7,10,11,18,19] else 0)
for j in range(25):bar(2.04+2.06*j,j,2.06)
# The vet appears, arco strings. The chase answers in sixteenths.
for j in range(3):
    start=53.58+2.29*j
    chord(start,[38+j,50+j,57+j,65+j],2.20,52+j*5,2)
    for i in range(8):
        note(start+i*.286, [50,57,62,65,64,62,57,53][i]+j,.21,61+i*2)
        if i%2==0:note(start+i*.286,38+j,.16,70,1)
for j in range(24):
    start=60.52+j*.113
    note(start,[74,73,74,77,76,74,73,69][j%8]+j//8,.095,74)
    if j%2==0:note(start,38+j//4,.11,90,1)
    if j%4==0:chord(start,[50+j//4,57+j//4],.24,74,2)
for j in range(4):bar(63.26+2.16*j,[0,1,6,7][j],2.16)
chord(71.93,[38,50,53,57,64,74],1.48,78)
note(72.19,86,.61,66)
fs=fluidsynth.Synth(gain=.6,samplerate=float(S))
sf=fs.sfload('/usr/share/sounds/sf2/TimGM6mb.sf2')
for c,p in enumerate([0,45,44,12]):
    fs.program_select(c,sf,0,p)
    fs.cc(c,10,[62,55,73,75][c])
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
level=np.interp(x,[0,1.6,2.,53.4,53.8,60.3,60.6,63.15,63.4,72.25,73.64],[-23,-24,-35,-35,-35,-35,-31,-31,-35,-35,-92])
# Level independent of speech and inserted silences
env=np.sqrt(signal.fftconvolve(np.mean(music**2,axis=1),np.ones(S*2)/(S*2),'same').clip(1e-8))
music*=((10**(level/20))/np.maximum(env,.55*np.median(env)))[:,None]
fx=np.zeros_like(music)
def thump(t,db):
    a=clock(.5)
    y=np.sin(2*np.pi*(58*a+4.4*(1-np.exp(-42*a))))*np.exp(-13*a)
    y+=band(rnd.normal(size=len(a)),350,3500)*.35*np.exp(-75*a)
    put(fx,gain(y,db),t)
thump(.012,-22)
thump(1.71,-27)
a=clock(.61)
put(fx,gain(band(rnd.normal(size=len(a)),400,6700)*np.interp(a,[0,.36,.38,.61],[0,.4,1,0])**2,-27),1.37)
for j,t in enumerate(json.loads((P/'dings.json').read_text())):
    at={33.91:pos(33.8)+.13,40.96:pos(40.94)+.02}.get(t,pos(t))
    print('sign',at)
    a=clock(.42)
    f=[830,880,830,880,1046,880,830,880,830,830,1046,1174][j]
    y=sum(w*np.sin(2*np.pi*a*f*r)*np.exp(-a*s) for r,w,s in [(1,1,11),(2.35,.27,20),(3.8,.12,31)])
    y*=np.minimum(1,a*500)
    y+=.8*np.exp(-a*58)*np.sin(2*np.pi*(440*a+3*(1-np.exp(-90*a))))
    put(fx,gain(y,-32 if j not in [4,11] else -28),at,.14*(-1)**j)
# User's original chirp plus rough voiced onset, falling pitch and room reflections.
chirp=decode('mp4','-ss','41.35','-t','0.19')
chirp=band(chirp,625,2200)*np.interp(np.arange(len(chirp))/S,[0,.01,.115,.19],[0,1,.6,0])
a=clock(.42)
bark_variant=2
f=np.interp(a,[0,.02,.055,.095,.15,.23,.42],[240,435,485,366,270,211,182])*(.75+.085*bark_variant)
f+=gain(band(rnd.normal(size=len(a)),35,190),29)
phase=np.cumsum(f*2*np.pi/S)
y=sum(np.sin(phase*h+.37*h)*np.exp(-h*.17) for h in range(1,14))
y+=.8*sum(np.sin(phase*h*.47)*np.exp(-h*.28) for h in range(1,12))+rnd.normal(size=len(a))*(.32+.17*bark_variant)
y=band(y,300,4500)+band(y,730,1280)*1.8+band(y,1700,2900)*.8
y*=np.interp(a,[0,.01,.033,.081,.156,.23,.31,.42],[0,.3,1,.78,.32,.11,.015,0])
y=gain(np.tanh(y),-21)
y[:len(chirp)]+=gain(chirp,-29)
for offset,amp in [(0,1),(.046,.13),(.092,.06),(.16,.035)]:put(fx,y*amp,69.03+offset)
voice=gain(v,-19)
mix=music+fx+voice[:,None]
mix*=min(1.08,.88/abs(mix).max())
print('duration',N/S,'peak',abs(mix).max(),'dB RMS',20*np.log10([rms(i) for i in [voice,music,fx,mix]]))
write(P/'mix.wav',S,(mix*32767).astype('<i2'))
