// Segment S (fountain): 17 Uhr am Brunnen — nobody comes, the clock jumps, the phone hood rings → split screen with Felix
// at the OTHER fountain (station). Warm late afternoon, no grade.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow} from '../../core/style'
import {sin,cos,PI,clamp,smooth,mix,layer,kw,burst,LW,LH} from '../kit'
import {shot,cam,hands,handset,cord} from '../loc/fountain97'
import '../loc/fountain97';import '../loc/station97'
export const lines=["fountain"]
const BX=2150, BY=1430, BH=640, WH=185   // phone hood x, floor line, Bruno/Wurst height
const W=(w,n=1)=>T.w('fountain',w,n)
function beats(S){
 const a=T.s('fountain'),s17=W('17'),nie=W('Niemand'),f5=W('Fünf'),z10=W('Zehn'),und=W('Und'),kl=W('klingelt'),fx=W('Felix'),bh=W('Bahnhof')
 return {a,s17,nie,f5,z10,und,kl,fx,bh,
  SH:[[S.t0,'fountain97',1.0,1.1,1250,1450,900,900,3],[s17-.12,'fountain97',2.35,2.5,610,620,600,590,7],[nie-.15,'fountain97',1.5,1.6,1640,1700,1070,1060,6],
   [f5-.15,'fountain97',2.6,2.7,600,605,560,555,8],[z10+.75,'wrist'],[kl-.25,'fountain97',1.3,1.4,1840,1920,1000,990,4],[fx-.15,'split']]}}
// minutes after 17:00 shown on the street clock
const mins=(t,B)=>t<B.s17?-1:t<B.f5?0:t<B.z10?5*smooth((t-B.f5)/.25):5+5*smooth((t-B.z10)/.25)
// Bruno's x: walks in, waits, then steps over to the phone hood after it rings
const bx=(t,B)=>t<B.kl+.6?mix(1080,1780,smooth((t-B.a+1.9)/2.3)):mix(1780,1975,smooth((t-B.kl-.6)/.8))
function water(c,t){for(let i=0;i<14;i++){const s=i%2?1:-1,u=(t*.9+i*.137)%1,px=1300+s*(150+140*u),py=840+120*u*u*2.6-60*u;c.fillStyle='#e8fbff';c.beginPath();c.arc(px,py,7,0,7);c.fill()}}
function booth(c,t,B,lifted){   // ringing hood + receiver on its hook (when not lifted)
 const ring=t>B.kl&&t<B.fx-.4&&(t-B.kl)%1<.75
 if(ring){c.save();c.strokeStyle='#211424';c.lineWidth=7;for(const k of [0,1]){c.beginPath();c.arc(BX,960,180+k*40,-.6,.6);c.stroke();c.beginPath();c.arc(BX,960,180+k*40,PI-.6,PI+.6);c.stroke()}c.restore()}
 if(!lifted)handset(c,BX-78+(ring?4*sin(t*80):0),985,.62,0,'#3a3d48')
}
function fountainScene(c,t,B){
 const lifted=t>B.fx-.45, x=bx(t,B), walking=t<B.a+.4||(t>B.kl+.6&&t<B.kl+1.4)
 const face=t<B.s17?'smile':t<B.nie?'neutral':t<B.kl?'worried':'surprised'
 water(c,t)
 hands(c,600,520,110,mins(t,B))
 booth(c,t,B,lifted)
 // Wurst: trots in, then lies bored (sleepy) until the phone rings
 const wx=Math.min(x-340,1460), bored=t>B.nie+.6&&t<B.kl+.2
 shadow(c,wx,BY+8,90);wurst(c,wx,BY+8,WH,t,{pose:walking&&t<B.a+.4?'walk':t>B.kl&&t<B.kl+.9?'bark':'idle',face:bored?'sleepy':t>B.kl&&t<B.kl+.9?'surprised':'happy'})
 if(bored){c.save();c.fillStyle='#fff';c.strokeStyle='#211424';c.lineWidth=5;c.font='900 40px Montserrat, sans-serif';for(let k=0;k<3;k++){const u=((t-B.nie)*.6+k/3)%1;c.globalAlpha=1-u;c.strokeText('z',wx+110+40*u,BY-170-90*u-k*10);c.fillText('z',wx+110+40*u,BY-170-90*u-k*10)}c.restore()}
 shadow(c,x,BY,150)
 const pose=walking?'walk':t>B.nie+.2&&t<B.f5?'shrug':'idle'
 bruno(c,x,BY,BH,t,{pose,face,flip:t>B.nie&&t<B.nie+.5})
 if(t>B.kl&&t<B.fx-.3&&(t-B.kl)%1<.75)burst(c,BX+40,640,.5,'RIIING!',(t-B.kl)%1)
}
function wrist(c,t,B){   // insert: Bruno checks his bare wrist — no watch, no phone
 const u=smooth((t-B.z10-.75)/.3)
 c.save();c.filter='blur(16px)';c.drawImage(layer('fountain97',0,0),-500,-300,LW*1.2,LH*1.2);c.restore()
 c.fillStyle='rgba(255,170,90,.18)';c.fillRect(0,0,1920,1080)
 c.save();c.translate(960,560+(1-u)*500);c.rotate(-.18+.03*sin(t*2));c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#211424'
 c.beginPath();c.moveTo(-1100,260);c.lineTo(-260,-40);c.lineTo(-200,200);c.lineTo(-1000,520);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()   // sleeve
 c.beginPath();c.roundRect(-290,-80,130,300,40);c.fillStyle='#b82220';c.fill();c.stroke()                                                      // cuff
 c.beginPath();c.moveTo(-170,-40);c.lineTo(200,-50);c.lineTo(200,170);c.lineTo(-170,190);c.closePath();c.fillStyle='#f4d0ae';c.fill();c.stroke()      // bare wrist
 c.beginPath();c.roundRect(170,-110,230,280,70);c.fillStyle='#f4d0ae';c.fill();c.stroke()                                                       // fist
 c.lineWidth=8;for(let k=0;k<3;k++){c.beginPath();c.arc(380,-50+k*70,34,-1.2,1.2);c.stroke()}
 c.save();c.setLineDash([22,18]);c.lineWidth=8;c.strokeStyle='#c98a6a';c.beginPath();c.roundRect(-40,-60,130,240,30);c.stroke();c.restore()     // where a watch would be
 c.restore()
 const q=t-B.z10-1.0;if(q>0){c.save();c.globalAlpha=smooth(q/.2);c.font='900 220px Montserrat, sans-serif';c.textAlign='center';c.lineWidth=26;c.strokeStyle='#211424';c.strokeText('?',1000,330+8*sin(t*5));c.fillStyle='#ffd21e';c.fillText('?',1000,330+8*sin(t*5));c.restore()}
}
function split(c,t,B){
 const u=smooth((t-B.fx+.15)/.35), shock=t>B.bh, mid=mix(1920,960,u)
 // left: Bruno at the hood, receiver on his right ear, cord to the hood
 c.save();c.beginPath();c.rect(0,0,mid,1080);c.clip();c.translate(-(1920-mid)/2,0)
 const v=cam(c,[0,'fountain97',1.9,2.0,2000,2005,1020,1010,6],smooth((t-B.fx)/4))
 v.mid(()=>{const x=1975;water(c,t);booth(c,t,B,true);shadow(c,x,BY,150)
  bruno(c,x,BY,BH,t,{pose:'idle',face:shock?(t>B.bh+.7?'stunned':'shocked'):'surprised'})
  const ex=x+.19*BH,ey=BY-.74*BH;cord(c,BX-60,1010,ex+10,ey+90);handset(c,ex,ey,.62,.08,'#3a3d48')})
 v.front();c.restore()
 // right: Felix at the station fountain with the other phone
 c.save();c.beginPath();c.rect(mid,0,1920-mid,1080);c.clip();c.translate(mid,0)
 const v2=cam(c,[0,'station97',1.9,2.0,1500,1510,1020,1010,6],smooth((t-B.fx)/4),960,1080)
 v2.mid(()=>{const x=1440,h=615,px=1660
  c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424';c.fillStyle='#8c93a8';c.fillRect(px-14,800,28,640);c.strokeRect(px-14,800,28,640)
  c.beginPath();c.moveTo(px-150,860);c.lineTo(px-130,770);c.lineTo(px+130,770);c.lineTo(px+150,860);c.closePath();c.fillStyle='#d9488f';c.fill();c.stroke()
  c.beginPath();c.roundRect(px-55,930,110,150,12);c.fillStyle='#d8dbe4';c.fill();c.stroke();c.restore()
  shadow(c,x,BY,140);felix(c,x,BY,h,t,shock?'shock':'talk')
  const ex=x+.2*h,ey=BY-.66*h;cord(c,px-40,1000,ex+12,ey+80,10);handset(c,ex,ey,.58,.1,'#d9488f')})
 v2.front();c.restore()
 c.save();c.lineWidth=14;c.strokeStyle='#211424';c.beginPath();c.moveTo(mid,0);c.lineTo(mid,1080);c.stroke();c.restore()
 kw(c,t,B.bh,B.bh+2.2,'BAHNHOF?!',960,960,130,'#ffd21e')
}
export function draw(c,t,S){
 const B=beats(S),{s,u}=shot(B.SH,t)
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 if(s[1]==='wrist')wrist(c,t,B)
 else if(s[1]==='split')split(c,t,B)
 else{const v=cam(c,s,u);v.mid(()=>fountainScene(c,t,B));v.front()}
 kw(c,t,B.s17,B.s17+1.9,'17:00',1450,560,170,'#fff')
 kw(c,t,B.z10,B.z10+.7,'17:10',1450,560,170,'#ffd21e')
 // warm late-afternoon light wash
 const g=c.createRadialGradient(300,250,100,300,250,1500);g.addColorStop(0,'#ffcf8a33');g.addColorStop(1,'#ff9a5a00');c.fillStyle=g;c.fillRect(0,0,1920,1080)
}
export const sfx=():any[]=>{
 const S={t0:T.s('fountain')-2.2},B=beats(S),o:any[]=[]
 for(let k=0;k<6;k++)o.push([B.a-1.9+k*.4,'step',.35,-.2])
 for(const sh of B.SH.slice(1))o.push([sh[0],'whoosh',.4])
 o.push([B.s17,'click',.6],[B.s17,'pop',.5],[B.f5,'click',.6],[B.z10,'click',.6],[B.z10,'pop',.5],[B.nie+.6,'rustle',.3])
 o.push([B.kl,'ring_phone',.8,.3],[B.kl+.3,'bark',.5,0])
 for(let k=0;k<2;k++)o.push([B.kl+.7+k*.4,'step',.35])
 o.push([B.fx-.45,'click',.6,.3],[B.bh,'pop',.6],[B.bh+.05,'boing',.4])
 return o}
