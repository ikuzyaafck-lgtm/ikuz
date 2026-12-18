# Test mix for T97: VO (Ben v3) + procedural music + synthesized SFX (+ CC0 Wurst_Wuff.wav). numpy only, deterministic.
import subprocess, sys, numpy as np
SR=48000; DUR=21.5; N=int(SR*DUR)
AU=sys.argv[1]; VO='/home/user/project/video_97/vo/'; OUT=sys.argv[2]
def load(f,ch=1):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    return y.reshape(-1,ch) if ch>1 else y
def db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
L=np.zeros((N,2)); rng=np.random.default_rng(97)
def put(x,t,g=1.0,pan=0.0):
    i=int(t*SR); x=np.asarray(x); 
    if x.ndim==1: x=np.stack([x*np.sqrt((1-pan)/2)*1.414,x*np.sqrt((1+pan)/2)*1.414],1)
    n=min(len(x),N-i); L[i:i+n]+=x[:n]*g
def env(n,a=.005,r=.05):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR); e[:na]=np.linspace(0,1,na); e[-nr:]*=np.linspace(1,0,nr); return e
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X/=np.sqrt(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*= (f/fc)**2/np.sqrt(1+(f/fc)**4); return np.fft.irfft(X,len(x))
tt=lambda d: np.arange(int(d*SR))/SR
# --- voice
vo=np.zeros(N)
for f,t in [('00_hook_t1.mp3',0.0),('00_intro_t1.mp3',8.0)]:
    y=load(VO+f); i=int(t*SR); vo[i:i+len(y)]+=y[:N-i]
vo*=10**((-16-db(vo[np.abs(vo)>1e-3]))/20)
put(vo,0,1.0)
# --- music: chase (tense) 0-6.6, main theme from 7.2, both quiet; main a bit quieter than chase
ch=load(AU+'/chase.wav',2); mn=load(AU+'/main.wav',2)
ch*=10**((-29-db(ch))/20); mn*=10**((-33-db(mn))/20)
fo=np.ones(len(ch)); k=int(.5*SR); fo[-k:]=np.linspace(1,0,k); ch*=fo[:,None]
put(ch,0); put(mn,7.2)
# --- SFX
def whoosh(d,f0,f1,g=.25):
    n=int(d*SR); x=rng.standard_normal(n); x=lp(x,f1); x=hp(x,f0); e=np.sin(np.linspace(0,np.pi,n))**2; return x*e*g/np.max(np.abs(x))
def car(d=1.4):
    n=int(d*SR); t=tt(d); x=lp(rng.standard_normal(n),900)*.6+.3*np.sin(2*np.pi*(70+30*t)*t)
    e=np.exp(-((t-d/2)/(d/4))**2); return x*e/np.max(np.abs(x*e))*.22
for t,p in [(0.3,.6),(1.4,-.5),(2.35,.7),(4.1,-.4),(5.2,.5)]: put(car(),t,1,p)
for k in range(int(6.0/0.2)):   # light running steps
    s=k*0.2; n=int(.05*SR); x=lp(rng.standard_normal(n),1800)*np.exp(-np.arange(n)/SR*90); put(x*.12,s,1,.1 if k%2 else -.1)
wuff=load('/home/user/bruno31/Wurst_Wuff.wav'); wuff/=np.max(np.abs(wuff))
put(wuff*.45,2.55,1,.2); put(wuff*.4,14.85,1,.15)
# flash: impact + white noise burst 6.1-6.6
n=int(.7*SR); t=tt(.7); boom=np.sin(2*np.pi*(90*np.exp(-t*6)+38)*t)*np.exp(-t*7)*.55; put(boom,6.05)
wn=rng.standard_normal(int(.55*SR)); e=env(len(wn),.01,.12); put(wn*e*.16,6.1)
put(whoosh(.55,300,6000,.18),5.55)
# alarm bell 7.35-8.1 (two tones, 22 Hz hammer)
t=tt(.75); bell=(np.sin(2*np.pi*2350*t)+.7*np.sin(2*np.pi*3170*t))*(0.5+0.5*np.sign(np.sin(2*np.pi*22*t)))*env(len(t),.003,.04)
put(lp(bell,6000)*.09,7.35,1,-.35)
put(whoosh(.35,200,3000,.16),7.95)                      # jolt up
put(whoosh(.4,500,8000,.13),11.2); t=tt(.25); put(np.sin(2*np.pi*120*t)*np.exp(-t*18)*.3,11.38)   # 1997 pop
t=tt(.3); put(np.sin(2*np.pi*(260+500*t)*t)*np.exp(-t*9)*.18,14.4)   # Wurst pops up (boing)
for s in [13.7,15.8]: put(whoosh(.3,400,5000,.07),s-.15)  # cuts
put(whoosh(.5,250,4000,.14),18.35)                     # pager slides in
k=0
while True:                                            # pager beeps, synced to frames: (t*3.4%1)<.6
    s=(np.ceil(19.85*3.4)+k)/3.4; k+=1
    if s>20.95: break
    d=.6/3.4; t=tt(d); b=np.sign(np.sin(2*np.pi*3000*t))*.5+np.sin(2*np.pi*3000*t)*.5
    put(lp(b,7000)*env(len(t),.003,.01)*.07,s,1,.1)
# fade out last 0.9 s
f=np.ones(N); a=int(20.6*SR); f[a:]=np.linspace(1,0,N-a); L*=f[:,None]
y=(L*32767*0.5).clip(-32768,32767).astype('<i2')  # headroom; loudness set by ffmpeg
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-',OUT],input=y.tobytes(),check=True)
print('ok',OUT)
