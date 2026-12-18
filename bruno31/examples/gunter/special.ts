import {wurst} from './actors'
type C=CanvasRenderingContext2D
const {cos,sin,PI,max,min}=Math,ink='#09070d',gold='#ffd423',cream='#fff9e8',white='#ffffff'
function pens(c:C){
 c.lineCap=c.lineJoin='round'
 function fill(f:string,w:number,col:string){if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
 function oval(x:number,y:number,r:number,s:number,f:string,w=3.6,col=ink){c.beginPath();c.ellipse(x,y,r,s,0,0,2*PI);fill(f,w,col)}
 function box(x:number,y:number,a:number,b:number,r:number,f:string,w=3.6,col=ink){c.beginPath();c.roundRect(x,y,a,b,r);fill(f,w,col)}
 function path(pts:number[],f='',w=3.6,col=ink){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(f)c.closePath();fill(f,w,col)}
 function limb(pts:number[],f:string,w:number){path(pts,'',w+7);path(pts,'',w,f)}
 return {oval,box,path,limb}
}
function runner(c:C,x:number,y:number,h:number,t:number,kind:string,phone=false){
 const B=kind==='boss',O=kind==='oma',A=kind==='athlete',ph=t*(O?13:B?14:18),s=sin(ph),v=cos(ph)
 const skin=O?'#ffd4ae':B?'#f7be95':'#995333',shirt=O?'#ab4589':B?'#223054':'#fe4a28',pants=O?'#5e2763':B?'#243253':'#143569',hair=O?'#f2ebdf':B?'#553021':'#281922'
 const hop=phone?0:O?26*max(0,s):13*s*s;
 c.save();c.translate(x,y);c.scale(h/430,h/430);c.translate(0,-430-hop);
 const {oval:o,box:b,path:p,limb:l}=pens(c)
 for(const i of [-1,1]){
  const stride=phone?0:i*s,raise=phone?0:max(0,i*v)
  const kx=i*23+stride*30+(phone?0:15),ky=365-18*raise
  const fx=i*29+stride*52-raise*53,fy=411-raise*44-Math.abs(stride)*9
  l([i*21,303,kx,ky,fx,fy],B?pants:skin,B?26:17)
  if(A)l([i*21,303,kx,ky-18],pants,32)
  c.save();c.translate(fx,fy);c.rotate(-.27*stride+.55*raise)
  b(-14,-7,44,21,9,B?'#311d22':O?'#632749':'#72f4d0')
  b(-14,8,45,7,3,B?'#8f5d44':cream,2.7)
  p([4,-5,1,1,9,0,12,-5],'',2,cream);c.restore()
 }
 c.translate(0,314);c.rotate(phone?.015*sin(t*4):(O?.09:.14)+.04*s);c.translate(0,-314)
 if(O){
  p([-42,189,43,189,79,353,34,364,-34,364,-77,350],pants)
  for(const a of [-45,-22,0,22,45])p([a,314,a*1.35,350],'',3,'#893978')
 }
 b(-54,166,108,149,20,shirt)
 if(B){
  p([-36,176,35,176,0,272],cream)
  p([-18,181,18,181,8,205,20,247,0,275,-13,252,-7,205],'#ed3038')
  p([-39,176,-47,214,-31,214,-41,227,0,287,40,227,30,214,44,214,40,176,0,270],'#3e4c70',2.8)
  for(const yy of [290,305])o(0,yy,3,3,gold,1.8)
  p([23,238,44,238],'',4,cream)
 }
 if(A){
  p([-45,180,-33,185,-20,207,0,213,20,207,33,185,45,180],'',6,white)
  b(-42,221,84,61,5,white,2.5)
  for(const xx of [-24,0,24])p([xx-9,233,xx+9,233,xx-5,269],'',6)
  b(-51,298,102,18,5,pants,3)
 }
 if(O){
  p([-48,178,-37,212,0,237,39,212,46,178],cream,2.5)
  for(let n=0;n<9;n++)o(-36+9*n,200+14*sin(n*PI/8),5,5,white,1.7)
  for(const yy of [248,272,296])o(0,yy,5,5,gold,2)
  p([-51,284,-32,282,-30,300,-51,302],pants,2.5)
 }
 for(const i of [-1,1]){
  const main=i===1
  const hx=O?i*(97+6*v):phone?(main?76:-73):i*(103+18*i*s)
  const hy=O?265-16*s:phone?(main?133:292):B&&!main?278+17*s:208-53*s*i
  if(O){
   c.save();c.translate(hx,hy);c.rotate(i*.10-.19*v-.13)
   const end=152+hop+9*s
   for(const a of [-1,1])l([a*21,-67,a*19,3,0,62],'#ffbd55',8)
   l([0,61,0,end],'#ceced0',10);b(-10,end-4,20,14,4,'#423144',3)
   b(-34,-80,68,17,7,'#99492b');l([-19,0,19,0],'#8a4524',8)
   c.restore()
  }
  l([i*43,194,i*77,240,hx,hy],A?skin:shirt,A?18:20)
  if(A)l([i*43,194,i*60,218],shirt,23)
  if(B&&!main){
   c.save();c.translate(hx,hy);c.rotate(phone?0:.22*s+.13)
   b(-18,-1,36,26,6,'#653229');b(-9,6,18,18,3,'#cf9b65',2.5)
   b(-62,16,124,80,10,'#7c3d29');b(-62,16,124,39,9,'#b55b32')
   p([-54,24,51,24],'',3,'#e6965c')
   for(const xx of [-36,36])b(xx-7,47,14,18,3,gold,2.6)
   c.restore()
  }
  o(hx,hy,13,13,skin)
 }
 c.translate(0,108);c.rotate(.06*v-(phone?.15:.07));c.translate(0,-108)
 if(O){o(-25,32,31,29,hair);p([-40,21,-45,31,-43,39],'',3,'#aca1a0')}
 for(const i of [-1,1]){o(i*72,120,14,18,skin);if(O)o(i*79,139,7,8,gold,2.4)}
 o(0,103,75,78,skin)
 if(A){
  for(let j=0;j<10;j++){let a=PI+j*PI/9;o(65*cos(a),76+51*sin(a),17,18,hair,2.8)}
  o(0,53,64,33,hair,0);b(-74,63,148,19,8,cream);p([-68,71,68,71],'',4,'#ff5531')
 }else if(B){
  p([-72,105,-82,57,-67,58,-70,19,-37,25,-40,4,0,18,48,13,72,37,77,78,67,103,56,60,29,52,5,67,-46,71,-57,101],hair)
  p([-52,40,-23,48,13,40],'',5,'#915439')
 }else{
  o(0,58,72,44,hair);o(-36,64,41,40,hair);o(35,63,39,38,hair)
  o(-4,53,42,27,hair,0)
  p([-55,76,-34,62,-24,45,22,32],'',3,'#afa6a9')
 }
 for(const i of [-1,1]){
  if(O)o(27*i,119,24,21,'#fff2e1',3.3)
  if((t+.56)%3.17<.085)p([i*17,115,i*25,109,i*35,115],'',4)
  else{o(27*i+4,114,7.4,11,ink,0);o(i*27+6,110,2.8,3,white,0)}
  p([i*12,98,i*39,O?96:88],'',5)
  if(O)o(i*48,143,10,5,'#ee9189',0)
 }
 if(O){p([-4,114,0,111,4,114],'',3);p([-14,148,-1,154,12,153,22,144],'',4)}
 else if(B){
  o(6,154,11,6+(phone?4*sin(27*t):3),'#9d2532',3)
  p([4,132,19,131,36,142,38,137,40,148,15,144,3,140,-9,145,-31,147,-35,137,-27,141,-12,132],hair,2.7)
 }else p([-13,144,28,139,21,154,6,157,-7,154],white,3)
 if(phone){
  c.save();c.translate(78,116);c.rotate(-.24);b(-16,-42,33,82,6,'#394565')
  o(-6,-30,5,5,'#8bd4ff',2);o(3,25,14,14,skin);c.restore()
 }else if(!O){
  const u=(t*2)%1;c.save();c.translate(-79-23*u,78+37*u);c.globalAlpha*=1-u*u
  p([5,-8,6,4,1,10,-6,8,-8,2],'#80e5ff',2);c.restore()
 }
 c.restore()
}
export function boss(c:C,x:number,y:number,h:number,t:number,pose='run'){runner(c,x,y,h,t,'boss',pose==='phone')}
export function oma(c:C,x:number,y:number,h:number,t:number){runner(c,x,y,h,t,'oma')}
export function athlete(c:C,x:number,y:number,h:number,t:number){runner(c,x,y,h,t,'athlete')}
export function washer(c:C,x:number,y:number,h:number,t:number,broken=0){
 c.save();c.translate(x,y);c.scale(h/400,h/400)
 const {oval:o,box:b,path:p}=pens(c)
 const q=broken>0?Math.exp(-broken*3):1
 c.translate(5*q*sin(54*t),-400-3*q*Math.abs(cos(44*t)))
 c.rotate(.012*q*sin(37*t))
 for(const i of [-1,1])b(i*149-26,376,52,22,6,'#28303f',5)
 b(-198,2,396,386,14,'#cad9e8',5)
 b(-197,2,382,378,13,'#fffefa',4)
 b(-197,5,383,82,10,'#eef5ff')
 b(-179,19,122,50,5,'#dae9fa',3)
 b(-166,27,96,12,5,'#78849f',2)
 o(0,43,32,32,'#8094a6');o(-2,41,26,26,white,2.7)
 p([0,24,0,38],'',6)
 b(54,16,115,53,6,'#192740',3)
 const led=broken>0?'#ff3d38':'#4de5fc'
 for(const [j,z] of [...(broken>0?'Err':'030')].entries()){
  const dx=68+j*29
  for(const a of z==='E'?[0,1,2,3,5]:z==='r'?[1,5]:z==='3'?[0,1,2,4,6]:[0,2,3,4,5,6]){
   if(a<3)b(dx,24+16*a,20,4,1,led,0)
   else b(dx+(a%2?0:16),28+(a>4?16:0),4,12,1,led,0)
  }
 }
 o(155,43,6,6,led,1)
 o(0,224,127,127,'#c7d7e9',5);o(0,220,117,117,'#f8fffe',4);o(0,221,104,104,'#51677e',4)
 o(0,221,93,93,'#193d60',5)
 c.save();c.translate(0,221);c.beginPath();c.arc(0,0,91,0,2*PI);c.clip()
 c.save();c.rotate(broken>0?8*(t-broken)+2*(1-q):8*t)
 for(let n=0;n<6;n++){
  c.rotate(PI/3);o(0,66,54,30,['#30dbd9','#f66d55','#ffdc3f'][n%3],3,'#102941')
  p([-20,52,-7,63,12,57],'',4,'rgba(255,255,255,.5)')
 }
 c.restore()
 o(-8,97,145,65,'rgba(68,176,255,.66)',0)
 for(let n=0;n<12;n++)o(-86+n*15,33+7*sin(t*7+n*.5),14,11,'#ccf6ff',1,'#77c1d6')
 p([-81,-19,-54,-70,-27,-81,30,-82,-70,18],'rgba(255,255,255,.32)',0)
 p([-59,34,44,-75,59,-69,-49,48],'rgba(255,255,255,.24)',0)
 c.restore()
 b(99,197,17,48,6,'#8e9ba8',3)
 b(114,326,50,34,7,'#e3eff7',2)
 if(broken>0){
  const u=min(1,broken*5)
  p([-50,144,-27,175,-45,227,-7,215,-20,241,50,311,-3,247,11,214,44,185,18,184,39,148],'',4)
  for(let n=0;n<48;n++){
   const age=broken-n*.017
   if(age<=0)continue
   const a=age%.94,dx=sin(n*8.6),vx=dx*(175+190*cos(n*.8)),vy=-180-133*cos(n*2.35)
   const xx=vx*a,yy=225+vy*a+521*a*a
   if(yy>416)continue
   const z=(12+13*(1+sin(n*2.71)))*min(1,a*16)*u
   o(xx,yy,z,z,'#cdf6ff',2.8,'#258ab3');o(xx-z*.23,yy-z*.28,z*.63,z*.58,white,0)
  }
  for(let i=0;i<18;i++){
   const r=(24+9*cos(i*7+t*6))*u
   o(cos(i*2.4)*r*1.65,218+sin(i*2.4)*r*1.4,r,r,i%2?white:'#cff9ff',0)
  }
 }
 c.restore()
}
export function rich(c:C,x:number,y:number,h:number,t:number,pose='idle'){
 const bark=pose==='bark',walk=pose==='walk'
 wurst(c,x,y,h,t,{pose,face:bark?'bark':'sly'})
 const k=h/.714,ph=11*t
 c.save();c.translate(x,y);c.scale(k/1000,-k/1000)
 const {oval:o,box:b,path:p}=pens(c)
 if(walk)c.translate(0,6*sin(ph)**2)
 c.translate(360,310);c.rotate(.038*sin(4.5*t)+(bark?.19+.12*max(0,sin(24*t)):0))
 for(let i=0;i<14;i++){
  const a=i/13
  c.save();c.translate(-14+184*a,20-132*sin(a*PI*.72));c.rotate(i*.82)
  o(0,0,16,12,'#ffc01b',5);o(0,0,7,5,'#946005',0);c.restore()
 }
 c.save();c.translate(116+6*sin(8*t),-146);c.scale(1,-1)
 o(0,0,51,51,'#f2a109',8);o(0,0,41,41,gold,5,'#fff4a8')
 p([18,-20,4,-28,-14,-21,-19,0,-12,20,6,27,20,19],'',8,'#9b5210')
 for(const yy of [-6,6])p([-27,yy,7,yy],'',7,'#9b5210')
 c.restore()
 c.translate(202,145);c.rotate(.12)
 p([-100,19,133,19],'',18);p([-100,19,133,19],'',8,gold)
 for(const i of [1,0]){
  c.save();c.translate(i*96,i*5);if(i)c.scale(.86,.86)
  b(-53,-49,106,98,35,'#17192d',18);b(-53,-49,106,98,35,'#17192d',9,gold)
  p([-39,-10,-14,31,2,31,-31,-24],'#7285a5',0)
  p([-15,-31,17,29],'',6,'#e7faff');c.restore()
 }
 const a=7+22*max(0,sin(6*t))**12
 c.translate(129,33);p([-a,0,-5,4,0,a,5,4,a,0,5,-4,0,-a,-5,-4],white,0)
 c.restore()
}
