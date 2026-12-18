// Segment N (imbiss): fries red-white + glass cola, pocket money, Bruno looks for a QR code, the man stares. Owner: agent 3.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,burst,kw} from '../kit'
import '../loc/imbiss97'
import {counter,TOP} from '../loc/imbiss97'
import {pick,cam,insertBG,arm,palm,thumb,INK} from './kit3'
export const lines=["imbiss"]
const ID='imbiss'
const B=()=>({s:T.s(ID),ab:T.w(ID,'Ab'),pom:T.w(ID,'Pommes',2),rot:T.w(ID,'rot'),cola:T.w(ID,'Cola'),geld:T.w(ID,'Taschengeld'),ueb:T.w(ID,'übrig'),du:T.w(ID,'suchst'),qr:T.w(ID,'QR'),mann:T.w(ID,'Mann'),mond:T.w(ID,'Mond'),e:T.e(ID)})
const MX=1650   // man behind the counter
function food(c,t,b){
 const R=(x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);c.fillStyle=f;c.fill();c.lineWidth=l;c.strokeStyle=INK;c.stroke()}
 const a=smooth((t-b.pom)/.3);if(a>0){c.save();c.translate(1380,TOP);c.scale(a,a)
  R(-90,-40,180,40,'#fffaf0',6,6);for(let i=0;i<9;i++)R(-80+i*18,-90+(i%3)*12,14,60,'#ffcf3f',3,3)
  c.beginPath();c.ellipse(-30,-80,38,16,0,0,2*PI);c.fillStyle='#e53b3b';c.fill();c.lineWidth=4;c.stroke();c.beginPath();c.ellipse(32,-82,36,15,0,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke();c.restore()}
 const k=smooth((t-b.cola)/.35);if(k>0){const x=mix(MX,1560,k);R(x-20,TOP-150,40,150,'#4a2016',6,12);R(x-10,TOP-190,20,44,'#4a2016',5,5);R(x-12,TOP-200,24,14,'#e53b3b',4,4);R(x-20,TOP-110,40,40,'#fffaf0',4,3)}
}
function coins(c,t,b){
 insertBG(c,'imbiss97',-200,-50)
 arm(c,-200,1300,760,760,260);palm(c,900,640,330,-.15)
 const C=[[790,560,110,'#e8c860','5'],[1040,580,95,'#cfd3dc','2'],[900,740,80,'#cfd3dc','1'],[1100,760,62,'#d9a060','50']]
 C.forEach(([x,y,r,f,s]:any,i)=>{const a=smooth((t-b.geld-.15-i*.25)/.2);if(a<=0)return;c.save();c.translate(x,y);c.scale(a,a);c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle=f;c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(0,0,r*.78,0,2*PI);c.lineWidth=4;c.stroke()
  c.font='900 '+r*.8+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#5a4020';c.fillText(s,0,4);c.restore()})
 thumb(c,560,620,.9,1.5)
}
function moon(c,x,y,age){if(age<0)return;const s=min(1,age/.15)*(1+.15*Math.exp(-age*6)*sin(age*25))
 c.save();c.translate(x,y);c.scale(s,s);c.save();c.beginPath();c.rect(-200,-200,400,400);c.arc(34,-22,58,0,2*PI);c.clip('evenodd');c.beginPath();c.arc(0,0,70,0,2*PI);c.fillStyle='#fff2a0';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()
 c.save();c.beginPath();c.arc(0,0,70,0,2*PI);c.clip();c.beginPath();c.arc(34,-22,58,0,2*PI);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()
 for(let k=0;k<3;k++){const a=k*2.1+age*2;c.beginPath();c.arc(110*cos(a),90*sin(a),8,0,2*PI);c.fillStyle='#fff';c.fill();c.stroke()}c.restore()}
export function draw(c,t,S){
 const b=B(),W=1920,H=1080
 const SH=[[S.t0,'imbiss97',1.1,1.15,950,1150,900,3],[b.pom,'imbiss97',1.75,1.85,1420,1450,880,8],[b.geld,'coins'],[b.du,'imbiss97',1.3,1.38,1400,1480,880,5],
  [b.mann,'imbiss97',2.3,2.45,MX+210,MX+200,800,11],[b.mond+.9,'imbiss97',1.2,1.25,1450,1420,880,4]] as any
 const P=pick(t,SH,S.t1),s=P.s
 if(s[1]==='coins'){coins(c,t,b)}
 else{
  const v=cam(c,s,P.e)
  v.mid(()=>{
   extra(c,MX,1255,560,t*.3,2)
   counter(c);food(c,t,b)
   const h=600,arrive=min(b.ab+.9,b.pom-.1)
   let x=mix(300,1250,smooth((t-S.t0)/max(.5,arrive-S.t0))),pose='walk',face='curious',flip=false,tilt=0
   if(t>=arrive){pose='idle';face='smile'}
   if(t>=b.pom&&t<b.geld){pose='point';face='grin'}
   if(t>=b.du){const z=t-b.du;pose='point';face='curious';flip=sin(z*2.6)<0;tilt=.06*sin(z*2.6)}
   if(t>=b.mann){pose='idle';face='surprised';flip=false}
   if(t>=b.mond){face='worried'}
   shadow(c,x,1385,150);bruno(c,x,1385,h,t,{pose,face,flip,tilt})
   const wx=t<arrive?x-240:mix(x-240,430,smooth((t-arrive)/1.1)),sniff=t<b.ab+1.5
   shadow(c,wx,1390,100);wurst(c,wx,1390,180,t,{flip:t>=arrive&&t<arrive+1.1,pose:t<arrive+1.1?'walk':'idle',face:sniff?'listening':t>b.pom?'happy':'neutral'})
  })
  v.front()
  if(s[1]==='imbiss97'&&t>=b.mann)moon(c,W*.66,H*.2,t-b.mond)
 }
 kw(c,t,b.rot,b.cola+.6,'ROT-WEISS',W*.5,H*.15,140)
 kw(c,t,b.geld,b.ueb-.1,'TASCHENGELD',W*.5,H*.14,130)
 kw(c,t,b.ueb,b.du-.1,'1 DM ÜBRIG',W*.5,H*.14,140)
 kw(c,t,b.qr,b.mann-.1,'QR-CODE?',W*.3,H*.18,140)
}
export const sfx=():any[]=>{const b=B(),t0=b.s-2.2,o:any[]=[]
 for(let i=0;i<7;i++)o.push([t0+.2+i*.42,'step',.45,-.4+i*.1])
 o.push([b.s+.4,'chew',.3],[b.pom,'whoosh',.4],[b.pom+.05,'pop',.6],[b.rot,'pop',.5],[b.cola,'paper',.3],[b.cola+.1,'fizz',.7],[b.geld,'whoosh',.5])
 for(let i=0;i<4;i++)o.push([b.geld+.15+i*.25,'coin',.7])
 o.push([b.ueb,'cash',.6],[b.du,'whoosh',.4],[b.qr,'pop',.6],[b.mann,'whoosh',.5],[b.mond,'sparkle',.7],[b.mond+.9,'whoosh',.3])
 return o}
