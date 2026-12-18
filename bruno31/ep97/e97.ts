// 1997 long — TEST (16 s, 1920×1080): evening chase + hook quote → flash + white noise → black → wake-up in the 90s room.
// Characters: core/actors (bruno, wurst) only. Wide locations: ./locs (2600×1500 layers, 3-plane parallax).
import {bruno,wurst} from '../core/actors'
import {shadow,text} from '../core/style'
import {locs,LW,LH} from './locs'
const {sin,cos,PI,max,min,abs,floor}=Math, clamp=(a)=>max(0,min(1,a)), smooth=(a)=>clamp(a)**2*(3-2*clamp(a)), mix=(a,b,u)=>a+(b-a)*u
export const frames=Math.ceil(21.5*30)
const cache=new Map()
function layer(kind,j,blur){
 const key=kind+j+'-'+blur;let a=cache.get(key)
 if(!a){a=document.createElement('canvas');a.width=LW;a.height=LH;const x=a.getContext('2d')
  if(blur){x.filter='blur('+blur+'px)';x.drawImage(layer(kind,j,0),0,0)}else locs(x,kind,j)
  if(cache.size>=10)cache.delete(cache.keys().next().value);cache.set(key,a)}
 return a}
// camera: Z = zoom (1 → mid layer 2000 px of the 2600 visible), (fx,fy) = focus point in layer coords
const K=[0.88,1,1.22], P=[0.55,1,1.35]
function view(c,kind,Z,fx,fy,blur,W=1920,H=1080){
 const at=(j,fn)=>{const s=0.96*Z*K[j], px=LW/2+(fx-LW/2)*P[j], py=LH*.62+(fy-LH*.62)*P[j]
  c.save();c.translate(W/2-px*s,H/2-py*s);c.scale(s,s);fn();c.restore()}
 at(0,()=>c.drawImage(layer(kind,0,blur),0,0)); at(1,()=>c.drawImage(layer(kind,1,max(0,blur-3)),0,0))
 return {mid:(fn)=>at(1,fn), front:()=>at(2,()=>c.drawImage(layer(kind,2,blur+8),0,0))}}
// deterministic white-noise tiles
let noiseTiles=null
function noise(c,f,a){
 if(!noiseTiles){noiseTiles=[];let s=99;for(let k=0;k<6;k++){const n=document.createElement('canvas');n.width=480;n.height=270;const x=n.getContext('2d'),im=x.createImageData(480,270)
  for(let i=0;i<im.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);noiseTiles.push(n)}}
 c.save();c.globalAlpha=a;c.imageSmoothingEnabled=false;c.drawImage(noiseTiles[f%6],0,0,1920,1080);c.restore()}
function car(c,x,y,s,col,dir){
 c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 c.beginPath();c.roundRect(-190,-120,380,90,26);c.fillStyle=col;c.fill();c.stroke()
 c.beginPath();c.moveTo(-110,-118);c.lineTo(-60,-190);c.lineTo(80,-190);c.lineTo(130,-118);c.closePath();c.fillStyle=col;c.fill();c.stroke()
 c.beginPath();c.moveTo(-80,-122);c.lineTo(-48,-172);c.lineTo(66,-172);c.lineTo(100,-122);c.closePath();c.fillStyle='#9fdcff';c.fill();c.stroke()
 for(const w of [-110,110]){c.beginPath();c.arc(w,-30,42,0,2*PI);c.fillStyle='#2a2238';c.fill();c.stroke();c.beginPath();c.arc(w,-30,16,0,2*PI);c.fillStyle='#cfd3dc';c.fill()}
 c.beginPath();c.arc(185,-90,16,0,2*PI);c.fillStyle='#fff3b0';c.fill();c.stroke()
 const g=c.createRadialGradient(260,-90,0,260,-90,220);g.addColorStop(0,'#fff3b088');g.addColorStop(1,'#fff3b000');c.fillStyle=g;c.fillRect(40,-310,440,440)
 c.restore()}
function clock(c,x,y,s,ring,t){
 c.save();c.translate(x,y);c.rotate(ring?.12*sin(t*70):0);c.scale(s,s);c.lineWidth=7;c.strokeStyle='#211424'
 for(const b of [-1,1]){c.beginPath();c.arc(b*52,-92,30,PI,2*PI);c.fillStyle='#ffcf3f';c.fill();c.stroke()}
 for(const b of [-1,1]){c.beginPath();c.moveTo(b*40,52);c.lineTo(b*62,86);c.stroke()}
 c.beginPath();c.arc(0,-10,80,0,2*PI);c.fillStyle='#e53b3b';c.fill();c.stroke()
 c.beginPath();c.arc(0,-10,62,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.beginPath();c.moveTo(0,-10);c.lineTo(0,-56);c.moveTo(0,-10);c.lineTo(32,4);c.stroke()
 if(ring){c.lineWidth=8;for(const b of [-1,1])for(const k of [0,1]){c.beginPath();c.arc(0,-20,112+k*34,b<0?PI*.85:-PI*.15,b<0?PI*1.15:PI*.15);c.stroke()}}
 c.restore()}
function burst(c,x,y,s,word,age){
 if(age<0)return;const sc=s*(.4+.6*smooth(age/.1))*(1+.12*Math.exp(-age*6)*sin(age*24))
 c.save();c.translate(x,y);c.rotate(-.08);c.scale(sc,sc);c.beginPath()
 for(let i=0;i<24;i++){const a=i/24*2*PI,r=i%2?150:200;c.lineTo(r*cos(a)*1.5,r*sin(a)*.8)}
 c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle='#211424';c.stroke();text(c,word,0,4,86,'#e53b3b',14,'#211424',380);c.restore()}
function blanket(c,x0,x1,top){
 c.save();c.lineWidth=7;c.strokeStyle='#211424';c.beginPath();c.moveTo(x0,top+30);c.quadraticCurveTo(x0+40,top-10,x0+140,top);c.lineTo(x1-30,top+10);c.quadraticCurveTo(x1+10,top+20,x1,1080);c.lineTo(x0-10,1080);c.closePath()
 const g=c.createLinearGradient(0,top,0,1080);g.addColorStop(0,'#5fd0e6');g.addColorStop(1,'#2e94b8');c.fillStyle=g;c.fill();c.stroke()
 c.clip();for(let i=0;i<14;i++){const px=x0+60+i*80,py=top+40+(i%2)*40;c.beginPath();c.arc(px,py,16,0,2*PI);c.fillStyle=i%3?'#ffe14d':'#ff4f7a';c.fill()}
 c.restore()}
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
// evening grade variants (0 = approved test look); applied over the evening scene only
export function grade(c,g,k=1,W=1920,H=1080){
 if(!g)return
 const op=(mode,fill,a)=>{c.save();c.globalCompositeOperation=mode;c.globalAlpha=a*k;c.fillStyle=fill;c.fillRect(0,0,W,H);c.restore()}
 const lin=(stops)=>{const L=c.createLinearGradient(0,0,0,H);stops.forEach(([o,col])=>L.addColorStop(o,col));return L}
 const vig=(a,col='#1a0c22')=>{const R=c.createRadialGradient(W*.5,H*.55,H*.35,W*.5,H*.55,H*1.05);R.addColorStop(0,col+'00');R.addColorStop(1,col);op('multiply',R,a)}
 if(g===1){op('multiply',lin([[0,'#8e7aa6'],[.55,'#d9c3c6'],[1,'#b9a2b0']]),.55);vig(.55)}                       // Dämmerung: a touch darker, soft violet
 if(g===2){op('multiply',lin([[0,'#6f7fb8'],[1,'#a4abd0']]),.5);op('screen',lin([[0,'#00000000'],[.55,'#ff9a4a30'],[1,'#00000000']]),.6);vig(.6,'#0c1030')} // Blaue Stunde
 if(g===3){op('overlay','#5a6f86',.35);op('multiply',lin([[0,'#3b3a5a'],[.4,'#ffffff'],[1,'#5a4a5c']]),.45);op('soft-light','#ff8a3a',.25);vig(.5)} // Kino-Kontrast
 if(g===4){op('saturation','#7a7a7a',.28);op('multiply',lin([[0,'#5d6474'],[.5,'#c8c6c4'],[1,'#9c968e']]),.5);vig(.5,'#141418')}    // Vor dem Gewitter
 if(g===5){op('multiply',lin([[0,'#b0603e'],[.5,'#e8a070'],[1,'#a07060']]),.45);op('soft-light','#ffb060',.3);vig(.65,'#2a0c08')} // Spätes Gold
}
export function paint(c,t,wide,gr=0){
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
   const pose=t<8?'idle':t<9.2?'panic':t<11.3?'idle':t<12.4?'panic':t<13.7?'shrug':t<15.8?'point':'idle', face=t<7.4?'smile':t<8?'stunned':t<9.2?'panic':t<11.3?'curious':t<13.7?'shocked':t<15.8?'surprised':'think'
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
