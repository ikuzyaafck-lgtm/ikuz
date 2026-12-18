// Segment L (bus): walkman + self-recorded radio tape, fast-forward guessing, warble, pencil rescue, window view, Q2. Owner: agent 3.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,clamp,smooth,mix,burst,kw,qcard,layer,LW,LH} from '../kit'
import '../loc/bus97'
import {outside,benchFront,WIN} from '../loc/bus97'
import {pick,cam,handPt,walkman,pencilCas,insertBG,arm,palm,thumb,finger,bigWalkman,holdHand,glitch,SLEEVE,SKIN,INK} from './kit3'
export const lines=["walkman","skip","window","q2"]
const w=(id,x,n=1)=>T.w(id,x,n)
const B=()=>({s:T.s('walkman'),eine:w('walkman','Eine'),sass:w('walkman','saßt'),taste:w('walkman','Aufnahmetaste'),mod:w('walkman','Moderator'),we:T.e('walkman'),
 sk:T.s('skip'),vor:w('skip','Vorspulen'),rat:w('skip','raten'),bat:w('skip','Batterien'),lei:w('skip','leiert'),band:w('skip','Band'),haengt:w('skip','hängt'),blei:w('skip','Bleistift'),kennst:w('skip','kennst'),ske:T.e('skip'),
 wi:T.s('window'),was:w('window','Was'),das:w('window','Das'),hand:w('window','Hand'),leer:w('window','leer'),wie:T.e('window'),q:T.s('q2'),qe:T.e('q2')})
// seated passengers (legs hidden by the bench front)
function passengers(c,t){[[420,0],[980,4],[2050,3],[2350,1]].forEach(([x,i])=>{shadow(c,x,1240,90);extra(c,x,1238,540,t*.3,i)});benchFront(c)}
// radio flashback (dreamy frame): finger over REC, moderator talks over the song
function radio(c,t,b,z=1,zx=0,zy=0){
 c.fillStyle='#2a1a3a';c.fillRect(0,0,1920,1080)
 c.save();c.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,r=1+.03*sin(a*9+t*2);c.lineTo(960+820*r*cos(a),540+450*r*sin(a))}c.closePath();c.fillStyle='#ffe0b0';c.fill();c.lineWidth=14;c.strokeStyle='#fff';c.stroke();c.clip()
 const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#ffcf9a');g.addColorStop(1,'#e8a070');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 c.translate(960+zx,560+zy);c.scale(z,z);c.lineJoin='round';const R=(x,y,ww,hh,f,l=10,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,ww,hh,d);else c.rect(x,y,ww,hh);c.fillStyle=f;c.fill();c.lineWidth=l;c.strokeStyle=INK;c.stroke()}
 const talk=t>b.mod,pulse=talk?1+.06*abs(sin(t*18)):1+.02*sin(t*8)
 R(-640,-300,1280,560,'#cfd3dc',12,50);R(-560,-380,1120,90,'#9aa3ad',10,20)
 for(const s of [-1,1]){c.save();c.translate(s*400,20);c.scale(pulse,pulse);c.beginPath();c.arc(0,0,170,0,2*PI);c.fillStyle='#2a2238';c.fill();c.lineWidth=12;c.stroke();c.beginPath();c.arc(0,0,60,0,2*PI);c.fillStyle='#5f6370';c.fill();c.stroke();c.restore()}
 R(-180,-200,360,240,'#2a2238',10,16);R(-150,-170,300,120,'#fffaf0',8,10);c.beginPath();c.arc(-70,-110,22,0,2*PI);c.arc(70,-110,22,0,2*PI);c.fillStyle='#5a3a2a';c.fill()
 // tuner scale
 R(-560,-360,1120,50,'#fff2b0',6,10);c.fillStyle='#e53b3b';c.fillRect(-60+30*sin(t*.4),-358,10,46)
 // keys; REC goes down on 'Aufnahmetaste'
 const rec=t>b.taste+.2;['#5f6370','#5f6370','#5f6370','#e53b3b'].forEach((f,i)=>R(-170+i*90,90+(rec&&i===3?18:0),70,70-(rec&&i===3?18:0),f,8,10))
 if(rec){c.beginPath();c.arc(150,60,14,0,2*PI);c.fillStyle='#ff3030';c.fill()}
 // finger hovering over REC (trembles while waiting), presses down
 const press=smooth((t-b.taste)/.2),hov=t<b.taste?10*sin(t*9):0
 arm(c,600,620,175,340-press*40,170);finger(c,135,300+hov+press*30-60,-.12,1.15)
 c.restore()
 if(talk){burst(c,560,300,.95,'BLA BLA',t-b.mod);burst(c,1420,260,.7,'BLA!',t-b.mod-.5)}
 // dream vignette
 c.fillStyle='rgba(255,220,180,.12)';c.fillRect(0,0,1920,1080)
}
function walkIns(c,t,b,mode){
 bgBus(c,t);insertBG(c,'bus97',-300,-100)
 let spin=t*2.2,o:any={}
 if(mode==='ff'){spin=t*16;o.ff=1}
 if(mode==='wob'){spin=t*1.2+.6*sin(t*3);o.wob=1;o.bat=1}
 if(mode==='stuck'){const k=clamp((t-b.haengt)/.4);spin=b.haengt*1.2+k*.1;o.wob=1-k}
 if(mode==='play'){o.play=t>b.rat}
 c.save();c.translate(0,20*sin(t*1.1))
 holdHand(c,990,600,1.5)
 bigWalkman(c,960,600,1.45,spin,o)
 thumb(c,450,850,.4,1.6)
 c.restore()
 if(mode==='ff'){c.save();c.globalAlpha=.6;c.strokeStyle='#fff';c.lineWidth=10;for(let k=0;k<5;k++){const y=200+k*170,x=((t*2600+k*500)%2400)-300;c.beginPath();c.moveTo(x,y);c.lineTo(x+260,y);c.stroke()}c.restore()}
 if(mode==='wob'){c.save();c.font='900 120px Montserrat, sans-serif';c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=12;for(let k=0;k<3;k++){const x=1500+k*120,y=300+60*sin(t*2+k)+k*40;c.save();c.translate(x,y);c.rotate(.4*sin(t*3+k));c.scale(1+.2*sin(t*4+k),1-.2*sin(t*4+k));c.strokeText('♪',0,0);c.fillText('♪',0,0);c.restore()}c.restore()}
}
function pencilIns(c,t,b){
 bgBus(c,t);insertBG(c,'bus97',-300,-100)
 c.save();c.translate(960,600);c.scale(1.25,1.25);c.lineJoin='round'
 const R=(x,y,ww,hh,f,l=10,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,ww,hh,d);else c.rect(x,y,ww,hh);c.fillStyle=f;c.fill();c.lineWidth=l;c.strokeStyle=INK;c.stroke()}
 arm(c,-900,620,-420,260,230);palm(c,-400,250,150,-.3)
 R(-420,-260,840,520,'#fffaf0',12,24);R(-390,-230,780,110,'#ff4f7a',8,14)
 c.font='900 60px "Comic Sans MS", Montserrat, sans-serif';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText('MIX 97 ♥',0,-175)
 R(-260,-80,520,170,'#3b2a2a',8,60)
 const a=(t-b.blei)*7
 for(const [cx,r] of [[-130,70],[130,50]]){c.beginPath();c.arc(cx,5,r,0,2*PI);c.fillStyle='#5a3a2a';c.fill();c.stroke();c.beginPath();c.arc(cx,5,44,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke()
  c.save();c.translate(cx,5);c.rotate(cx<0?a:a*.8);c.lineWidth=10;for(let k=0;k<6;k++){c.rotate(PI/3);c.beginPath();c.moveTo(0,-18);c.lineTo(0,-36);c.stroke()}c.restore()}
 thumb(c,-330,200,.3,1.4)
 // pencil in the left hub, its end circles ("diese Bewegung")
 if(t>b.blei-.15){const k=smooth((t-b.blei+.15)/.3),ex=-130+170*cos(a),ey=5-260+60*sin(a)
  c.save();c.globalAlpha=k;c.lineCap='round';c.lineWidth=58;c.strokeStyle=INK;c.beginPath();c.moveTo(-130,5);c.lineTo(ex,ey);c.stroke();c.lineWidth=40;c.strokeStyle='#ffcf3f';c.stroke()
  c.lineWidth=40;c.strokeStyle='#ff8fa0';c.beginPath();const ux=(ex+130),uy=(ey-5),L=Math.hypot(ux,uy);c.moveTo(ex-ux/L*30,ey-uy/L*30);c.lineTo(ex,ey);c.stroke()
  arm(c,ex+500,ey-600,ex+40,ey-40,170);palm(c,ex+20,ey-30,105,.6);c.restore()}
 c.restore()
}
function pocketIns(c,t,b){
 bgBus(c,t);insertBG(c,'bus97',200,-200)
 c.save();c.lineJoin='round';const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#ffd84a');g.addColorStop(1,'#f0b820');c.fillStyle=g;c.fillRect(260,-20,1400,1120)
 c.lineWidth=12;c.strokeStyle=INK;c.strokeRect(260,-20,1400,1120)
 c.fillStyle=SLEEVE;c.fillRect(260,-20,1400,170);c.strokeRect(260,-20,1400,170)
 // pocket: stitched patch + dark opening
 c.setLineDash([24,18]);c.lineWidth=6;c.strokeStyle='#a07010';c.strokeRect(620,240,680,700);c.setLineDash([]);c.strokeStyle=INK
 c.beginPath();c.ellipse(960,300,270,46,0,0,2*PI);c.fillStyle='#4a3410';c.fill();c.lineWidth=12;c.stroke()
 const into=smooth((t-b.hand)/.5),out=smooth((t-b.leer+.35)/.35)
 if(out>0){// lining pulled out: white, empty
  c.beginPath();c.moveTo(780,300);c.quadraticCurveTo(960,300+260*out,1140,300);c.closePath();c.fillStyle='#fffaf0';c.fill();c.stroke()
  for(let k=0;k<5;k++){const a=k*1.3+t,r=60+(t-b.leer)*120;c.beginPath();c.arc(960+r*cos(a),420*out+80+r*.4*sin(a),12,0,2*PI);c.fillStyle='rgba(200,190,170,.7)';c.fill()}}
 // hand going in (clipped below the pocket line) then out
 const hy=mix(-80,330,into)-out*420
 c.save();c.beginPath();c.rect(0,-50,1920,350+(out>0?2000:0));c.clip()
 arm(c,1180,-300,980,hy,190);palm(c,960,hy+40,130,.2);c.restore()
 c.restore()
}
function bgBus(c,t){c.save();c.filter='blur(14px)';outside(c,t,.6);c.restore()}
export function draw(c,t,S){
 const b=B(),W=1920,H=1080
 const SH=[[S.t0,'bus97',1.1,1.14,1250,1350,880,3],[b.s+.6,'bus97',1.9,2.0,1480,1460,950,9],[b.eine,'walk'],[b.sass,'radio'],[w('walkman','Lied'),'radio2'],[b.mod,'radio3'],
  [b.sk,'bus97',1.55,1.65,1350,1420,920,6],[b.vor,'ff'],[b.bat,'wob'],[b.band,'stuck'],[b.blei,'pencil'],[b.kennst,'bus97',1.9,2.0,1430,1450,950,9],
  [b.wi,'bus97',1.3,1.4,1500,1650,900,5],[b.was,'pov'],[b.das,'bus97',1.9,2.05,1700,1690,950,9],[b.hand,'pocket'],[b.wie+.4,'bus97',1.1,1.28,1300,1420,880,3]] as any
 const P=pick(t,SH,S.t1),s=P.s,k=s[1]
 if(k==='walk')walkIns(c,t,b,t>b.rat?'play':'play')
 else if(k==='radio')radio(c,t,b,mix(1,1.08,P.e))
 else if(k==='radio2')radio(c,t,b,mix(1.5,1.6,P.e),-150,-360)
 else if(k==='radio3')radio(c,t,b,mix(.95,1,P.e))
 else if(k==='ff')walkIns(c,t,b,t<b.rat?'ff':'play')
 else if(k==='wob')walkIns(c,t,b,'wob')
 else if(k==='stuck')walkIns(c,t,b,'stuck')
 else if(k==='pencil')pencilIns(c,t,b)
 else if(k==='pocket')pocketIns(c,t,b)
 else if(k==='pov'){outside(c,t,.45);c.save();c.lineJoin='round';c.lineWidth=60;c.strokeStyle='#8f8a80';c.beginPath();c.roundRect(90,60,1740,960,60);c.stroke();c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.roundRect(60,30,1800,1020,70);c.stroke();c.beginPath();c.roundRect(120,90,1680,900,40);c.stroke()
  c.fillStyle='#d8d0bc';c.fillRect(0,0,1920,30);c.fillRect(0,1050,1920,30);c.fillRect(0,0,60,1080);c.fillRect(1860,0,60,1080);c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(300,90);c.lineTo(620,90);c.lineTo(380,990);c.lineTo(60,990);c.fill();c.restore()}
 else{
  // bus: outside scrolls behind the window holes, cabin sways a little
  const calm=t>b.wi&&t<b.was?.5:1
  outside(c,t,calm)
  const v=cam(c,s,P.e,6*sin(t*1.7),5*sin(t*2.3)+3*sin(t*7.1))
  v.mid(()=>{
   passengers(c,t)
   const h=600,arrive=b.s-.1
   let x=mix(300,1480,smooth((t-S.t0)/max(.5,arrive-S.t0))),pose='walk',face='smile',flip=false
   if(t>=arrive){pose='point';face='grin'}
   if(t>=b.sk){pose='point';face='think'}
   if(t>=b.kennst){pose='point';face='smug'}
   if(t>=b.wi){x=1580;pose='idle';face='smile';flip=false}
   if(t>=b.das){pose='point';face='grin'}
   if(t>=b.wie){pose='shrug';face='annoyed'}
   if(t>=b.q){pose='point';face='smile'}
   // Wurst trots in, then hops onto the bench between the passengers (behind Bruno → drawn first once up)
   const hop=smooth((t-arrive+.2)/.35),wx=t<arrive-.2?x-260:mix(x-260,1170,hop),wy=mix(1366,1126,hop)-90*sin(PI*clamp((t-arrive+.2)/.35)),wpose=t<arrive-.2?'walk':'idle'
   const W_=()=>{if(hop<1)shadow(c,wx,1366,100);else shadow(c,wx,1128,80);wurst(c,wx,wy,180,t,{pose:wpose,face:t>b.wi&&t<b.das?'sleepy':t>b.wie&&t<b.q?'sulky':'happy'})}
   if(hop>=.5)W_()
   shadow(c,x,1360,150);bruno(c,x,1360,h,t,{pose,face,flip})
   const hp=handPt(x,1360,h,flip)
   if(pose==='point'&&(t<b.wi||t>=b.q)){if(t>=b.kennst&&t<b.wi)pencilCas(c,hp[0]+10,hp[1]-6,1.3,t);else walkman(c,hp[0]+8,hp[1]-4,1.2,-.1)}
   if(hop<.5)W_()
  })
  v.front()
  // warm sun shafts in the calm window moment
  if(t>b.wi&&t<b.das){const a=smooth((t-b.wi)/.8)*.35;c.save();c.globalAlpha=a;c.fillStyle='#fff3c0';c.beginPath();c.moveTo(500,0);c.lineTo(900,0);c.lineTo(1500,1080);c.lineTo(900,1080);c.fill();c.restore()}
 }
 kw(c,t,w('walkman','Walkman'),b.eine-.1,'WALKMAN',W*.5,H*.16,140)
 kw(c,t,w('skip','Nächster'),b.vor-.1,'NÄCHSTER SONG?',W*.5,H*.16,130)
 kw(c,t,b.lei,b.band-.05,'LEIERT',W*.27,H*.16,150)
 if(t>b.haengt&&t<b.blei)burst(c,W*.78,H*.2,.5,'KLEMMT!',t-b.haengt)
 kw(c,t,b.leer,b.leer+1.4,'LEER.',W*.5,H*.18,170)
 qcard(c,t,b.q,b.qe+2.2,'Welches Lied hast du damals','aus dem Radio aufgenommen?')
}
export const sfx=():any[]=>{const b=B(),t0=b.s-2.2,o:any[]=[[t0,'bus',.4,0],[t0+.3,'engine',.3]]
 for(let i=0;i<5;i++)o.push([t0+.2+i*.42,'step',.45,-.3+i*.12])
 o.push([b.s+.6,'whoosh',.4],[b.eine,'whoosh',.5],[b.eine+.3,'tape_click',.8],[w('walkman','Walkman'),'pop',.5],[b.sass,'whoosh',.6],[b.sass+.1,'radio',.5],[b.taste+.15,'button',.9],[b.mod,'radio',.8],[w('walkman','Lied'),'whoosh',.3],[b.mod+.1,'pop',.6])
 o.push([b.sk,'whoosh',.5],[w('skip','Nächster'),'pop',.5],[b.vor,'tape_click',.9],[b.vor+.1,'tape_wind',.8],[b.rat,'tape_click',.8],[b.bat,'whoosh',.4],[b.bat+.1,'tape_warble',.8],[b.lei,'pop',.5],[b.haengt,'thud',.6],[b.haengt+.05,'pop',.5],[b.blei,'whoosh',.5],[b.blei+.2,'tape_wind',.6],[b.kennst,'whoosh',.4])
 o.push([b.wi,'whoosh',.4],[b.was,'whoosh',.5],[b.was+.2,'sparkle',.5],[b.das,'whoosh',.4],[b.hand,'whoosh',.4],[b.hand+.2,'rustle',.8],[b.leer,'rustle',.6],[b.leer+.05,'pop',.6],[b.wie+.4,'whoosh',.4],[b.q,'pop',.6])
 return o}
