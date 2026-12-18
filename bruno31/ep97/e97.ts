// 1997 long — TEST/intro (0–21.5 s): evening chase + hook → flash + white noise → black → wake-up in the 90s room.
import {bruno,wurst} from '../core/actors'
import {shadow,text} from '../core/style'
import {LW,LH,sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,layer,view,noise,car,clock,burst,blanket,grade} from './kit'
export const frames=Math.ceil(21.5*30)
// shot list: [start, kind, Z0, Z1, fx0, fx1, fy, blur]
const SH=[[0,'eveningroad',.95,1.05,150,200,1050,3],[2.0,'eveningroad',1.7,1.8,250,300,1440,8],[3.6,'eveningroad',2.0,2.15,-20,20,1010,9],
 [5.0,'eveningroad',1.0,.94,150,250,1060,3],[6.1,'flash'],[6.6,'black'],[7.2,'room97',1.15,1.3,860,880,900,4],[11.3,'room97',2.3,2.45,900,910,800,10],
 [13.7,'room97',1.75,1.85,980,1020,900,8],[15.8,'room97',2.25,2.4,880,890,810,10],[18.4,'pager'],[21.5,'end']] as any
function pager(c,t){
 const W=1920,H=1080,u=smooth((t-18.4)/.5),beep=t>19.85&&(t*3.4%1)<.6
 c.save();c.filter='blur(14px)';c.drawImage(layer('room97',0,0),-700,-150,LW*1.25,LH*1.25);c.restore()
 c.fillStyle='rgba(40,20,40,.25)';c.fillRect(0,0,W,H)
 c.save();c.translate(W*.47+30*sin(t*1.3),H*.5+(1-u)*600+8*sin(t*2));c.scale(1.45,1.45);c.rotate(-.1+.02*sin(t*1.7));c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#211424'
 if(beep)c.translate(6*sin(t*90),0)
 // sleeve + hand (Bruno's colours from core/b.ts: shirt #e0302a, skin #f4d0ae)
 c.beginPath();c.moveTo(-760,520);c.lineTo(-300,140);c.lineTo(-170,300);c.lineTo(-560,700);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
 c.beginPath();c.ellipse(-150,150,190,150,-.5,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()
 // pager
 c.beginPath();c.roundRect(-230,-150,460,250,44);c.fillStyle='#2e3038';c.fill();c.stroke()
 c.beginPath();c.roundRect(-180,-110,300,130,18);c.fillStyle=beep?'#c8ec7a':'#8fa070';c.fill();c.lineWidth=9;c.stroke()
 if(beep){c.fillStyle='#1d2a12';c.font='900 64px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('0815',-30,-44)}
 for(const k of [0,1])[[160,-60],[160,30]].forEach(([x,y],i)=>{if(k)return;c.beginPath();c.arc(x,y,24,0,2*PI);c.fillStyle=i?'#e5484d':'#5f6370';c.fill();c.stroke()})
 // thumb over the pager
 c.lineWidth=12;c.beginPath();c.ellipse(-210,40,62,105,.5,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()
 if(beep){c.lineWidth=10;for(const k of [0,1]){c.beginPath();c.arc(0,-30,300+k*60,-.5,.5);c.stroke();c.beginPath();c.arc(0,-30,300+k*60,PI-.5,PI+.5);c.stroke()}}
 c.restore()
 if(beep&&t<21)burst(c,W*.8,H*.18,.6,'PIEP!',t-19.85)
}
export function paint(c,t,wide,gr=1){   // grade 1 "Dämmerung" chosen by the user for all evening scenes
 const W=1920,H=1080,f=floor(t*30+.01)
 c.save();c.fillStyle='#000';c.fillRect(0,0,W,H)
 let j=SH.findIndex(s=>s[0]>t)-1;if(j<0)j=SH.length-2
 const [a,kind,Z0,Z1,fx0,fx1,fy,bl]=SH[j],b=SH[j+1][0],u=clamp((t-a)/(b-a)),e=smooth(u)
 if(kind==='eveningroad'){
  const shake=(t<6.1)?3*sin(t*41):0
  const v=view(c,kind,mix(Z0,Z1,e),700+t*125+mix(fx0,fx1,e)+shake,fy+shake*.6,bl)
  grade(c,gr,.85)   // background takes the grade, characters only the light pass below
  v.mid(()=>{
   // cars: far lane (→) and near lane (←)
   car(c,((t*900)%3600)-400,1185,.62,'#3a7bd5',1); car(c,((t*1100+1700)%3600)-400,1185,.62,'#ffcf3f',1)
   car(c,LW+400-((t*1300+600)%3800),1330,.8,'#e5484d',-1)
   const bx=700+t*125, wx=bx+260
   shadow(c,wx,1468,110); wurst(c,wx,1468,170,t,{pose:'run',face:(t>2.55&&t<3.4)?'bark':'scared',flip:(t>2.5&&t<3.45)})
   shadow(c,bx,1470,150); bruno(c,bx,1470,640,t,{pose:'run',face:t>3.6&&t<5?'scared':'panic',flip:t>3.9&&t<4.6})
   if(t>2.55&&t<3.4)burst(c,wx-180,1170,.42,'WUFF!',t-2.55)
  })
  v.front()
  // evening warmth + vignette
  const g=c.createRadialGradient(W*.5,H*.45,300,W*.5,H*.5,1100);g.addColorStop(0,'#ff9a5a00');g.addColorStop(1,'#2a103a88');c.fillStyle=g;c.fillRect(0,0,W,H)
  grade(c,gr,.3)
  const fl=clamp((t-5.85)/.25);if(fl>0){c.fillStyle='rgba(255,255,255,'+fl+')';c.fillRect(0,0,W,H)}
 }
 if(kind==='pager')pager(c,t)
 if(kind==='flash'){const k=(t-6.1)/.5;c.fillStyle='#fff';c.fillRect(0,0,W,H);noise(c,f,.25+.6*k);c.fillStyle='rgba(0,0,0,'+smooth(k)+')';c.fillRect(0,0,W,H)}
 if(kind==='room97'){
  const v=view(c,kind,mix(Z0,Z1,e),mix(fx0,fx1,e),fy,bl)
  v.mid(()=>{
   const up=smooth((t-8.0)/.35), ring=t>7.35&&t<8.1
   clock(c,170,930,.55,ring,t); if(ring)burst(c,300,720,.42,'RIIING!',t-7.35)
   // pager on the nightstand: beeps after the jolt
   const pb=t>9.0&&(t*4%1)<.55;c.save();c.lineWidth=6;c.strokeStyle='#211424';c.beginPath();c.roundRect(60,915,70,34,8);c.fillStyle='#2e3038';c.fill();c.stroke();c.beginPath();c.roundRect(68,921,40,20,4);c.fillStyle=pb?'#b8e070':'#7f9068';c.fill();c.restore()
   // Wurst pops out of the duvet
   const wp=smooth((t-14.4)/.3), wb=t>14.85&&t<15.6; wurst(c,1150,1075-75*wp,190,t,{pose:wb?'bark':'idle',face:wb?'bark':t>15.6?'happy':'surprised',flip:true}); if(wb)burst(c,1330,800,.3,'WUFF!',t-14.85)
   // Bruno: lying → jolts up to sitting; legs hidden under the duvet (clip above the mattress)
   const h=560, ang=mix(-PI/2+.06,-.05,up)
   c.save();c.beginPath();c.rect(-200,0,LW,1062);c.clip()
   c.translate(860,1000);c.rotate(ang);
   const pose=t<8?'idle':t<9.2?'panic':t<11.3?'idle':t<12.4?'panic':t<13.7?'shrug':t<15.8?'point':'idle', face=t<7.4?'smile':t<8?'shocked':t<9.2?'panic':t<11.3?'curious':t<13.7?'shocked':t<15.8?'surprised':'think'
   bruno(c,0,.3*h,h,t,{pose,face,flip:(t>9.4&&t<10.3)})
   c.restore()
   blanket(c,mix(900,830,up),1340,mix(935,960,up))
  })
  if(t>=12.4)v.front()
  const fi=clamp((t-7.2)/.5);if(fi<1){c.fillStyle='rgba(0,0,0,'+(1-fi)+')';c.fillRect(0,0,W,H)}
  if(t>11.38&&t<13.7)text(c,'1997',W*.74,H*.36,230*(.8+.2*smooth((t-11.38)/.18)),'#fff',30,'#130f1b')
 }
 const fo=clamp((t-20.6)/.9);if(fo>0){c.fillStyle='rgba(0,0,0,'+fo+')';c.fillRect(0,0,W,H)}
 c.restore()
}
