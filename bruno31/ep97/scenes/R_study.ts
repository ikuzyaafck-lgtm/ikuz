// Segment R (study): lines pc, modem — owner agent 4
// walk into dad's study → "Jetzt wird gezockt!" → insert: power button → wait (clock spins, boot screen crawls) → Wurst asleep (Zzz) →
// modem screech insert → Wurst howls along → page loads strip by strip → JEDE MINUTE KOSTET → mum lifts the receiver → TÜÜT, offline.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,floor,clamp,smooth,mix,view,layer,burst,kw,pen,INK,LW,cta} from '../kit'
import '../loc/study97'
export const lines=["pc","modem"]
const LOC='study97',W=1920,H=1080,SX=1685,SY=745,SW=290,SHh=250
function times(S){const w=(id,x,n=1)=>T.w(id,x,n)
 return {t0:S.t0,p:T.s('pc'),je:w('pc','Jetzt'),kn:w('pc','Knopf'),wa1:w('pc','wartest',1),wa2:w('pc','wartest',2),ho:w('pc','Hochfahren'),ws:w('pc','Wurst'),ei:w('pc','schläft'),pe:T.e('pc'),
  m0:T.s('modem'),mo:w('modem','Modem'),he:w('modem','Wurst'),se:w('modem','Seite'),jm:w('modem','Jede'),be:w('modem','besetzt'),ma:w('modem','Mama'),hr:w('modem','Hörer'),
  in:w('modem','Internet'),vo:w('modem','vorbei'),me:T.e('modem'),t1:S.t1,
  ab:T.has('bait_abo')?T.s('bait_abo'):1e9,ap:T.has('bait_abo')?T.w('bait_abo','abonnier'):1e9,ae:T.has('bait_abo')?T.e('bait_abo'):1e9}}
function shots(k){return [[k.t0,'wide',1.0,1.07,1300,1400,980,3],[k.kn-.1,'button'],[k.wa1-.1,'boot',1.65,1.8,1540,1560,960,8],[k.ws-.1,'sleep',2.1,2.25,1020,1040,1250,10],
 [k.m0-.1,'modem'],[k.he-.1,'howl',1.55,1.65,1180,1220,1130,7],[k.se-.1,'page',2.9,3.05,1830,1830,870,10],[k.jm-.1,'cost',1.6,1.7,1520,1560,960,8],
 [k.ma-.1,'mum'],[k.in-.1,'drop',1.7,1.85,1560,1580,960,8],...(k.ab<1e8?[[k.ab-.1,'abo',1.35,1.45,1350,1400,1000,6]]:[]),[k.t1+1,'end']] as any}
function hand(c,x,y,ang,s,finger=false){c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.moveTo(-120,700);c.lineTo(-95,70);c.lineTo(95,70);c.lineTo(120,700);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
 if(finger){c.beginPath();c.ellipse(-10,-130,36,90,0,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()}
 c.beginPath();c.ellipse(0,0,115,100,0,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke();c.restore()}
function insertBg(c){c.drawImage(layer(LOC,0,18),-500,-260,LW*1.1,1500*1.1);c.fillStyle='rgba(50,30,20,.3)';c.fillRect(0,0,W,H)}
// monitor contents in mid-layer coords
function screen(c,t,k){const P=pen(c);c.save();c.beginPath();c.roundRect(SX-15,SY-15,SW+30,SHh+30,24);c.clip()
 if(t>=k.wa1-.4&&t<k.m0){const n=floor((t-k.wa1+.4)*2.2);c.fillStyle='#0a0a12';c.fillRect(SX-20,SY-20,SW+40,SHh+40)
  const L=['BIOS 1.0  RAM 8 MB','Speichertest… OK','C:\\> START','Bitte warten…'];c.font='600 20px monospace';c.textAlign='left';c.fillStyle='#c8c8d0'
  L.slice(0,min(4,n)).forEach((s,i)=>c.fillText(s,SX+8,SY+20+i*30));if(n>4){const pr=clamp((t-k.wa1-1.5)/max(1,k.m0-k.wa1-1.5));P.r(SX+20,SY+180,SW-40,30,'',3,0,'#c8c8d0');c.fillStyle='#4f6dff';c.fillRect(SX+24,SY+184,(SW-48)*pr*pr,22)}}
 if(t>=k.m0&&t<k.se){c.fillStyle='#3a7a8a';c.fillRect(SX-20,SY-20,SW+40,SHh+40);P.r(SX+40,SY+60,SW-80,130,'#c8c8d0',4,0);c.font='700 20px sans-serif';c.textAlign='center';c.fillStyle='#211424';c.fillText('Verbinde…',SX+SW/2,SY+100);P.r(SX+70,SY+130,(SW-140)*((t*.7)%1),18,'#4f6dff',0)}
 if(t>=k.se&&t<k.in+.15){c.fillStyle='#d8d8d8';c.fillRect(SX-20,SY-20,SW+40,SHh+40)
  const lo=clamp((t-k.se)/max(2,k.in-k.se)),rows=floor(lo*12)
  c.save();c.beginPath();c.rect(SX-20,SY-20,SW+40,25+rows*22);c.clip()
  c.fillStyle='#ffe14d';c.fillRect(SX-20,SY-20,SW+40,SHh+40);c.font='900 22px sans-serif';c.textAlign='center';c.fillStyle='#e5484d';c.fillText('WILLKOMMEN!',SX+SW/2,SY+15)
  ;['#e5484d','#ff8a3d','#ffe14d','#7cdd59','#3ad0ff','#c33ad2'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(SX+i*SW/6,SY+32,SW/6,10)})
  P.o(SX+70,SY+100,40,40,'#3ad0ff',4);P.txt('★',SX+70,SY+100,50,'#fff',0);c.font='600 16px sans-serif';c.fillStyle='#211424';c.textAlign='left';c.fillText('Meine Seite über',SX+125,SY+85);c.fillText('Dackel & Musik',SX+125,SY+107)
  for(let i=0;i<8;i++){c.fillStyle=i%2?'#211424':'#ffcf3f';c.fillRect(SX+i*SW/8,SY+150,SW/8,22)};c.fillStyle='#211424';c.fillText('Baustelle!',SX+100,SY+195);c.fillText('Besucher: 000017',SX+70,SY+225)
  c.restore()}
 if(t>=k.in+.15){c.fillStyle='#1a2a6a';c.fillRect(SX-20,SY-20,SW+40,SHh+40);c.font='900 26px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('VERBINDUNG',SX+SW/2,SY+100);c.fillText('GETRENNT',SX+SW/2,SY+135)}
 P.p('#ffffff18',0,SX,SY,SX+120,SY,SX,SY+120);c.restore()}
function wallClock(c,t,k){if(t<k.wa1-.1||t>k.ws)return;const P=pen(c),sp=(t-k.wa1)*(2+(t-k.wa1)*2);c.save();c.translate(230,230);P.o(0,0,130,130,'#fffaf0',10);P.o(0,0,10,10,INK,0)
 for(let i=0;i<12;i++)P.line(INK,6,100*cos(i*PI/6),100*sin(i*PI/6),115*cos(i*PI/6),115*sin(i*PI/6));P.line(INK,10,0,0,60*sin(sp*.3),-60*cos(sp*.3));P.line('#e5484d',7,0,0,95*sin(sp*3.6),-95*cos(sp*3.6));c.restore()}
// mum's hallway panel (left half in the split)
function mumPanel(c,t,k){const P=pen(c),up=smooth((t-k.hr)/.4);c.save();c.beginPath();c.rect(0,0,W/2-6,H);c.clip()
 c.fillStyle='#f6c6d8';c.fillRect(0,0,W/2,H);for(let y=40;y<H;y+=120)for(let x=(y/120%2)*60;x<W/2;x+=120)P.o(x,y,16,16,'#e87aa0',0);c.fillStyle='#8a5a32';c.fillRect(0,860,W/2,220)
 P.r(560,760,300,40,'#9b5a2e',6,8);P.r(590,800,30,260,'#7a3f22',5);P.r(800,800,30,260,'#7a3f22',5);P.r(620,700,170,64,'#e5484d',6,14)
 const mx=430,my=1060,h=640;shadow(c,mx,my,120);extra(c,mx,my,h,t*.2,0)
 const rx=mix(700,mx+95,up),ry=mix(700,my-h*.78,up);c.save();c.strokeStyle=INK;c.lineWidth=5;c.beginPath();for(let i=0;i<=30;i++){const a=i/30;c.lineTo(mix(700,rx,a)+10*sin(a*40),mix(740,ry+40,a)+30*sin(a*PI))}c.stroke();c.restore()
 c.save();c.translate(rx,ry);c.rotate(mix(0,-1.2,up));P.r(-80,-22,160,44,'#e5484d',6,20);c.restore();c.restore()}
export function draw(c,t,S){
 const k=times(S),SH=shots(k)
 let j=SH.findIndex(s=>s[0]>t)-1;if(j<0)j=0;if(j>SH.length-2)j=SH.length-2
 const [a,name,Z0,Z1,fx0,fx1,fy,bl]=SH[j],b=SH[j+1][0],u=clamp((t-a)/max(.1,b-a)),e=smooth(u)
 c.save();c.fillStyle='#000';c.fillRect(0,0,W,H)
 if(name==='button'){insertBg(c);const P=pen(c),pr=t>k.kn+.25&&t<k.kn+.6
  c.save();c.translate(W/2-120,H/2+40);c.scale(1.6,1.6);P.r(-200,-300,400,600,'#e6dcc4',10,20);P.r(-150,-250,300,50,'#211424',6,4);P.r(-150,-170,300,50,'#cfc4a8',6,4)
  P.o(0,60,pr?62:70,pr?62:70,'#d8ccb0',9);P.o(-120,200,16,16,t>k.kn+.3?'#3ec43e':'#3a5a3a',5);if(t>k.kn+.3)P.glow(-120,200,60,'#7cff7a88');P.txt('POWER',0,150,26,'#8a7a60',0);c.restore()
  const push=t<k.kn+.25?smooth((t-a)/max(.3,k.kn+.25-a)):t<k.kn+.6?1:1-smooth((t-k.kn-.6)/.4);hand(c,W/2-120+mix(520,130,push),H/2+140+mix(260,140,push),-.25,1,true)
  burst(c,W*.8,H*.2,.45,'KLICK!',t-k.kn-.3)}
 if(name==='modem'){insertBg(c);const P=pen(c),sh=t>k.mo-.1?5*sin(t*80):0
  c.save();c.translate(W/2+sh,H/2+100);c.scale(2.2,2.2);P.r(-300,-90,600,180,'#2e3038',10,18);P.r(-300,40,600,50,'#3a3c46',8,0);P.txt('MODEM 28.8',-150,-40,30,'#c8c8d0',0)
  for(let i=0;i<6;i++){const on=sin(t*(9+i*3)+i)>0;P.o(40+i*42,-40,12,12,on?['#e5484d','#7cff7a','#ffcf3f'][i%3]:'#4a4a52',4)}c.restore()
  burst(c,W*.5,H*.22,.7,'PIIIEP-KRRRZ',t-k.mo)}
 if(name==='mum'){mumPanel(c,t,k);c.save();c.beginPath();c.rect(W/2+6,0,W/2,H);c.clip();c.translate(W/4,0)
  const v=view(c,LOC,1.6,1500,980,8);v.mid(()=>{screen(c,t,k);shadow(c,1270,1450,150);bruno(c,1270,1450,620,t,{face:t>k.hr?'worried':'smile'});shadow(c,1000,1458,100);wurst(c,1000,1458,180,t,{face:'neutral'})});v.front();c.restore()
  c.fillStyle=INK;c.fillRect(W/2-8,0,16,H)}
 if(!['button','modem','mum'].includes(name)){
  const v=view(c,LOC,mix(Z0,Z1,e),mix(fx0,fx1,e),fy,bl)
  v.mid(()=>{screen(c,t,k)
   if(name==='wide'){const wu=clamp((t-k.t0)/max(.8,k.p+.6-k.t0)),x=mix(300,1270,smooth(wu)),wk=wu<1,ex=t>k.je&&t<k.kn
    shadow(c,x-280,1458,100);wurst(c,x-280,1458,180,t,{pose:wk?'walk':'idle',face:ex?'happy':'neutral'});shadow(c,x,1450,150);bruno(c,x,1450,620,t,{pose:wk?'walk':ex?'wave':'idle',face:ex?'grin':'smile'})}
   if(name==='boot'){shadow(c,1270,1450,150);bruno(c,1270,1450,620,t,{face:t>k.ho?'stunned':t>k.wa2?'annoyed':'neutral'});shadow(c,1000,1458,100);wurst(c,1000,1458,180,t,{face:t>k.wa2?'sleepy':'neutral'})}
   if(name==='sleep'){shadow(c,1030,1458,110);wurst(c,1030,1458,190,t,{face:'sleepy'});shadow(c,1450,1450,150);bruno(c,1450,1450,620,t,{face:'neutral'})}
   if(name==='howl'){shadow(c,1080,1458,110);wurst(c,1080,1458,190,t,{pose:'bark',face:'bark',tilt:-.35});shadow(c,1450,1450,150);bruno(c,1450,1450,620,t,{face:'ouch'})}
   if(name==='page'){}
   if(name==='cost'){shadow(c,1270,1450,150);bruno(c,1270,1450,620,t,{face:t>k.be?'worried':'surprised'});const P=pen(c)
    if(t>k.be){const s=sin(t*30)>0;P.o(2300,900,30,30,s?'#ffcf3f':'#8a6a2a',4)}}
   if(name==='abo'){const pt=t>k.ap-.1;shadow(c,1270,1450,150);bruno(c,1270,1450,620,t,{pose:pt?'point':'idle',face:pt?'grin':'smile'});shadow(c,1000,1458,100);wurst(c,1000,1458,180,t,{pose:pt&&t<k.ap+.8?'bark':'idle',face:pt&&t<k.ap+.8?'bark':'happy'})}
   if(name==='drop'){shadow(c,1270,1450,150);bruno(c,1270,1450,620,t,{pose:t>k.vo?'shrug':'idle',face:t>k.vo?'annoyed':'stunned'});shadow(c,1000,1458,100);wurst(c,1000,1458,180,t,{face:'surprised'})}
  })
  v.front()
  if(name==='boot'){wallClock(c,t,k);kw(c,t,k.wa1,k.ws-.2,'…',1450,170,170)}
  if(name==='sleep')burst(c,W*.72,H*.24,.5,'Zzz',t-k.ei)
  if(name==='howl')burst(c,W*.3,H*.2,.5,'AUUUH!',t-k.he-.15)
  if(name==='cost')kw(c,t,k.jm,k.ma-.15,'JEDE MINUTE KOSTET',W/2,140,110,'#ffe14d')
  if(name==='abo')cta(c,t,k.ab,k.ap,k.ae+.4,'abo',1420,230,1)
  if(name==='drop')burst(c,W*.78,H*.2,.5,'TÜÜT',t-k.in)
 }
 const fi=clamp((t-k.t0)/.35);if(fi<1){c.fillStyle='rgba(0,0,0,'+(1-fi)+')';c.fillRect(0,0,W,H)}
 c.restore()
}
export const sfx=():any[]=>{
 const k=times({t0:T.s('pc')-2.2,t1:(T.has('bait_abo')?T.e('bait_abo'):T.e('modem'))+1}),o:any[]=[]
 o.push([k.t0+.1,'door',.5]);for(let i=0;i<6;i++)o.push([k.t0+.3+i*.4,'step',.22,-.3+.1*i])
 for(const s of shots(k).slice(1,-1))o.push([s[0],'whoosh',.28])
 o.push([k.je,'pop',.3],[k.kn+.3,'button',.55],[k.kn+.35,'beep',.4])
 for(let i=0;i<6;i++)o.push([k.wa1+i*.5,'click',.18]);o.push([k.wa1,'pop',.35],[k.ei,'pop',.35],[k.ei+.2,'sparkle',.2])
 o.push([k.mo-.1,'modem',.6],[k.he,'bark',.5],[k.he+.5,'bark',.35],[k.se,'beep',.25],[k.jm,'pop',.45],[k.jm+.2,'coin',.4],[k.be,'ring_phone',.25])
 o.push([k.hr,'click',.45],[k.in,'beep',.55],[k.in+.4,'beep',.45],[k.vo,'boing',.35])
 if(k.ab<1e8)o.push([k.ab,'pop',.45],[k.ap,'button',.55],[k.ap,'sparkle',.45],[k.ap+.05,'bark',.35])
 return o
}
