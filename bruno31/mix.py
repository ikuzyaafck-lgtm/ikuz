# 48 kHz voice + original scores and sound design. numpy, scipy, ffmpeg, libfluidsynth3, TimGM6mb.
from pathlib import Path
import numpy as np,subprocess,sys,ctypes as ct
from scipy import signal
from scipy.io.wavfile import write
from scipy.ndimage import uniform_filter1d, maximum_filter1d
P=Path(__file__).resolve().parent
S=48000
rnd=np.random.default_rng(5171)
def I(t):return round(t*S)
def decode(ext):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(P/ext),'-vn','-ac','1','-ar',str(S),'-f','f32le','-']),'<f4').copy()
def synth(prog):
 lib=ct.CDLL('libfluidsynth.so.3')
 pt=ct.c_void_p
 lib.new_fluid_settings.restype=pt
 settings=pt(lib.new_fluid_settings())
 lib.fluid_settings_setnum(settings,b'synth.sample-rate',ct.c_double(S))
 lib.fluid_settings_setnum(settings,b'synth.gain',ct.c_double(.58))
 lib.new_fluid_synth.restype=pt
 fs=pt(lib.new_fluid_synth(settings))
 sf=lib.fluid_synth_sfload(fs,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)
 assert sf>=0
 for i,j in enumerate(prog):
  lib.fluid_synth_program_select(fs,i,sf,0,j)
  lib.fluid_synth_cc(fs,i,10,[54,64,69,75,60,55,68][i])
  lib.fluid_synth_cc(fs,i,91,36)
 music=np.zeros((N,2),'f')
 cursor=0
 for at,on,ch,key,vel in sorted(events)+[(N,0,0,0,0)]:
  if at>N:break
  if at>cursor:
   buf=pt(music.ctypes.data+cursor*8)
   lib.fluid_synth_write_float(fs,at-cursor,buf,0,2,buf,1,2)
  if on:lib.fluid_synth_noteon(fs,ch,key,vel)
  else:lib.fluid_synth_noteoff(fs,ch,key)
  cursor=at
 lib.delete_fluid_synth(fs);lib.delete_fluid_settings(settings)
 return music
def rms(x):return np.sqrt(np.mean(x*x))
def gain(x,d):return x*(10**(d/20)/max(1e-8,rms(x)))
def clock(t):return np.arange(I(t))/S
def band(x,lo,hi):return signal.sosfilt(signal.butter(3,[lo,hi],fs=S,btype='bandpass',output='sos'),x)
def put(buf,x,sec,pan=0):
    a=I(sec)
    y=x[:N-a]
    buf[a:a+len(y)]+=y[:,None]*np.sqrt([1-pan,1+pan])
def note(t,k,d=.2,v=70,ch=0):
    events.extend([(I(t),1,ch,k,int(v)),(I(t+d),0,ch,k,0)])
def chord(t,keys,d,v,ch=0):
    for j,k in enumerate(keys):note(t+.009*j,k,d,v-j*2,ch)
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
def coo(t,db,pan):
    for delay,dur,f in [(0,.12,488),(.123,.36,442),(.516,.14,403)]:
        a=clock(dur)
        u=a/dur
        pitch=f*np.interp(u,[0,.15,.25,.68,1],[.82,.97,1,.95,.79])*(1+.012*np.sin(2*np.pi*24*a))
        ph=2*np.pi*np.cumsum(pitch)/S
        y=(np.sin(ph)+.12*np.sin(2*ph)+.037*noise(dur,510,1900))*(1+.19*np.sin(2*np.pi*29*a))*np.sin(np.pi*u)**.77
        put(fx,gain(y,db-(3 if delay>.5 else 0)),t+delay,pan)
def smooth(a,t):return uniform_filter1d(uniform_filter1d(a,I(t)),I(t))
def theme(a,b,roots,feel=0):
 beat=(b-a)/len(roots)/4
 for n,r in enumerate(roots):
  at=a+n*beat*4
  major=r in [34,36,41,43,33,40]
  m=[r+24,r+27+int(major),r+31,r+34,r+36,r+38]
  for step in (0,2):
   note(at+step*beat,r+int(step==2)*7,.37,88,1)
   if feel!=2:chord(at+(step+1)*beat,m[:3],beat*.31,59,3)
  if feel:
   chord(at,m[:3],beat*3.86,40 if feel==1 else 48,2)
  ids=[[2,3,4,0,2,1],[1,2,0,1,3,4],[4,2,1,2,3,1],[2,4,5,4,2,1]][(n+idx)%4]
  for j,u in enumerate([0,.57,1,1.58,2.01,3]):
   if feel==2 and j%2 or j==3 and n%2==0:continue
   ch=(6 if feel==2 else (0 if (n+idx)%3 else 3))
   note(at+beat*u,m[ids[j]],.15 if feel<2 else .29,[76,62,68,57,79,69][j],ch)
   if not j%2 and feel!=2:note(at+beat*u,m[ids[j]]+12,.12,52,5)
def score(k):
 if k=='S':
  theme(0,8.05,[38,43,36,41],1)
  theme(8.05,11.31,[34,33],2)
  theme(11.31,23.1,[38,41,43,33,34,36,33])
  theme(23.1,27.23,[40,33],2)
  theme(28.21,38.52,[38,43,34,33,38,33],1)
  theme(38.52,40.13,[33],2)
  theme(40.13,52.4,[38,43,36,41,34,33,38])
  theme(52.4,60.21,[43,36,34,33])
  chord(60.23,[38,50,53,57,62],.46,85)
  return [0,32,44,45,56,11,25]
 if k=='G':
  theme(0,6.32,[45,41,40],2)
  theme(6.32,17.92,[45,38,41,40,45,40])
  theme(17.92,25.85,[41,38,45,40],1)
  theme(25.85,33.41,[45,41,38,40],2)
  theme(33.41,40.5,[45,41,38,40])
  theme(40.5,50.31,[45,38,41,40,40],2)
  chord(50.31,[33,40,45,48,52],1.45,88)
  theme(52.45,55.94,[41,40],1)
  theme(55.94,63.26,[45,41,38,40])
  chord(63.26,[45,48,52,57,64],.45,81)
  return [25,32,44,45,56,8,0]
 theme(0,7.76,[38,34,43,33],1)
 theme(7.76,11.47,[34,33],2)
 theme(11.47,20,[38,34,41,33,38])
 theme(20,28.8,[38,41,34,40,33],1)
 theme(28.8,35.42,[38,34,33,33],2)
 theme(35.42,44.31,[41,43,36,40,33])
 theme(44.31,47.94,[38,33],2)
 theme(49.48,56.21,[41,43,38,33])
 theme(56.21,58.8,[38,33],1)
 theme(58.8,66.4,[38,43,34,33])
 chord(66.42,[38,50,53,57,62],.47,85)
 return [11,33,44,45,56,0,25]
def sweep(t,d=.28,db=-30,lo=210,hi=4000,pan=0):
 a=clock(d);put(fx,gain(noise(d,lo,hi)*np.sin(np.pi*a/d)**2,db),t,pan)
def tone(at,f,d,db=-30,end=None,pan=0):
 a=clock(d);u=a/d
 y=np.sin(2*np.pi*a*(f+.5*((end or f)-f)*u))*np.minimum(1,np.minimum(u*20,(1-u)*20))
 put(fx,gain(y,db),at,pan)
def flaps(t):
 for j in range(6):sweep(t+j*.115,.105,-31-j,280,2700,j*.14-.35)
def till(t,db=-29):
 coin(t,1002,db);coin(t+.084,1510,db-2)
def strike(t):
 thump(t,-27);sweep(t,.073,-28,600,6000)
def shower(t):
 for j in range(13):coin(t+j*.069,900+rnd.integers(670),-36-j*.33,rnd.uniform(-.42,.42))
def effects(k):
 if k=='S':
  sweep(.02,.23,-32);till(1.55)
  for t in (5.2,6.1,7.23,12.52,14.49):thump(t-.05,-33);coin(t,1380,-30)
  for i in range(4):coin(8.48+i*.082,1160+i*230,-35)
  sweep(17.72,.38,-31,95,1670)
  strike(22.72)
  a=clock(4.06)
  y=(.43*noise(4.06,180,1170)+np.sin(2*np.pi*(78*a+6*a*a)))*(.4+.4*np.cos(2*np.pi*(4*a+a*a)))*np.sin(a*.773)
  put(fx,gain(y,-31),23.1)
  for j in range(10):sweep(25.24+j*.184,.073,-36+j*.63,620,2850)
  strike(27.23)
  for j in range(5):coin(27.255+j*.047,593-j*65,-34)
  shower(28.5);sweep(33.18,.49,-27,220,3260)
  till(36.2);thump(38.58,-32);till(40.12,-26);flaps(47.15);coin(50.52,1244,-28);coin(50.73,989,-29)
 elif k=='K':
  strike(.44)
  for t in (.86,1.15,1.55):tone(t,1040,.127,-25)
  till(6.1);thump(7.72,-29);strike(13.16)
  for t in (13.35,13.61,14.02):tone(t,980,.084,-32)
  till(16);coin(18.93,1460,-28)
  sweep(20.95,.59,-29,87,1450)
  for n in [373,456]:tone(21.22,n,.18,-35,n*.89)
  for t in (26,26.36):sweep(t,.04,-28,1300,4220)
  till(26.9);a=clock(.39)
  put(fx,gain(np.sin(2*np.pi*2450*a+3*np.sin(87*a))*np.sin(8*a)**2,-35),29.99)
  sweep(30.2,4.52,-38,220,1154);sweep(32.65,.71,-28,335,1330)
  shower(33.6);coin(37.75,1740,-30)
  for t in (40.59,41.39,42.18,42.98):tone(t,618,.114,-31,180);thump(t,-34)
  for j in range(3):tone(44.33+j*.099,622+j*144,.084,-31)
  till(47.96)
  for j in range(4):strike(54.45+j*.234)
  for j in range(4):tone(55.37+j*.182,1040,.106,-32)
  shower(56.25);till(62.53)
 else:
  thump(.012,-28);sweep(2.84,.49,-30)
  for t in (3.25,4.01,5.08,5.39):thump(t,-35)
  for i,t in enumerate([0,1.68,3.32,6.49,11.93,14.17,16.79,23.11,30.51,35.33,42.55,45.24,49.2,50.36,52.51,54.1,55.92,62.79]):
   tone(t,742,.086,-31,423);coin(t+.041,942+i*31,-35)
  sweep(11.72,.41,-32,280,4200);sweep(14.55,.41,-32,110,1100)
  sweep(16.46,.65,-33,320,3940)
  flaps(20.13);coo(23.19,-30,.2)
  sweep(28.97,.41,-31);thump(30.51,-27)
  flaps(34.15);coin(36.64,1445,-33)
  coo(40.96,-30,-.25);flaps(42.97);thump(44.4,-32)
  for t in (46.65,47.31,47.88,48.48,48.88,49.26):thump(t,-34)
  sweep(49.61,.62,-30);thump(50.37,-26);coo(51.76,-31,.12)
for idx,(k,cut,frames) in enumerate([('S',55.96,1840),('G',59.30,1930),('K',61.90,2023)]):
 if len(sys.argv)>1 and k not in sys.argv:continue
 N=frames*1600
 v=decode(next((P/'upload').glob('*16_0%d_*'%(idx+7))))
 i=I(cut)
 v[i-144:i]*=np.linspace(1,0,144);v[i:i+144]*=np.linspace(0,1,144)
 v=np.concatenate([v[:i],np.zeros(I(1.15),'f'),v[i:]])
 v=np.pad(v,(0,N-len(v)))
 events=[]
 music=synth(score(k))
 x=clock(frames/30)
 level=np.interp(x,[0,.2,frames/30-.91,frames/30-.13],[-33,-32.8,-32.8,-92])
 env=np.sqrt(signal.fftconvolve(np.mean(music**2,axis=1),np.ones(S*2)/(S*2),'same').clip(1e-8))
 music*=((10**(level/20))/np.maximum(env,.58*np.median(env)))[:,None]
 fx=np.zeros_like(music)
 effects(k)
 bark=decode('Wurst_Wuff.wav')[I(.1):]
 put(fx,gain(bark,-20.3),{'S':55.91,'G':59.40,'K':61.91}[k])
 v=signal.sosfilt(signal.butter(2,56,'high',fs=S,output='sos'),v)
 lvl=10*np.log10(1e-10+abs(smooth(v*v,.109)))
 adjust=np.clip((-20-lvl)*.28,-2.5,2.5)*np.clip((lvl+51)/14,0,1)
 v=gain(v*10**(smooth(adjust,.055)/20),-16)
 out=music+fx+v[:,None]
 lim=np.maximum(1,maximum_filter1d(abs(out).max(1),I(.022))/.735)
 out/=smooth(lim,.009)[:,None]
 print(k,'peak',abs(out).max(),'rms',20*np.log10([rms(i) for i in [v,music,fx,out,out.mean(1)]]),'mono correlation',np.corrcoef(out.T)[0,1],flush=True)
 assert abs(out).max()<1
 write(P/(k+'.wav'),S,(out*32767).astype('<i2'))
