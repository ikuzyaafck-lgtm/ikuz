import {PerspectiveCamera, Vector3} from 'three'
import {bruno,wurst} from './actors'
import {felix,granny,extra} from './friends'
import {town} from './town'
import {interior} from './interior'
import words from './words.json'
import pauses from './pauses.json'
const {sin,cos,PI,abs,max,min}=Math, clamp=(a)=>max(0,min(1,a)),smooth=a=>clamp(a)**2*(3-2*clamp(a)),mix=(a,b,u)=>a+(b-a)*u
const cam=new PerspectiveCamera(2*Math.atan(960/1500)*180/PI,9/16,1,10000)
let cache=new Map(),scene=''
const stamp=t=>t+2+pauses.reduce((s,[x,d])=>s+(t>x?d:0),0)
let captions=[]
for(let w of words){let g=captions.at(-1); if(!g||g.id!==w.group){g={id:w.group,start:stamp(w.start),list:[]};captions.push(g)} g.end=stamp(w.end);g.list.push({...w,a:stamp(w.start),b:stamp(w.end)})}
function shape(c,x,y,w,h,r,col,stroke='#171221',size=7){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(size){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}}
function text(c,s,x,y,n,color='#fff',line=0,stroke='#130f1b',limit=990){
 c.save();c.font='900 '+n+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=line;c.strokeStyle=stroke
 if(line)c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.restore()}
function shadow(c,x,y,w){
 c.save();c.translate(x,y);c.scale(1,.17);let g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#1c1028a8');g.addColorStop(1,'#29153300');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore()}
function badge(c,x,y,n,s,age,t,ang=0){
 if(age<0)return
 c.save();c.translate(x,y+8*sin(t*4));c.rotate(ang+.022*sin(4*t))
 s*=min(1,age*16+.25)*(1+.22*Math.exp(-age*8)*sin(age*22));c.scale(s,s)
 c.shadowColor='#ff1d0d';c.shadowBlur=36;shape(c,-236,-71,472,142,24,'#ad0014','#300615',8);c.shadowBlur=0
 shape(c,-232,-71,464,130,21,'#ef1429','#410919',5)
 shape(c,-221,-60,442,108,15,'#ed1324','#ffae87',4)
 text(c,'LÜGE',n===null?0:-65,-2,92,'white',4,'#fff')
 if(n!==null){shape(c,85,-51,124,91,13,'#660c20','#ffba92',2);text(c,String(n),147,-1,76,'#fff37c',3,'#fff37c',109)}
 c.restore()
}
function subtitle(c,t){
 let g=captions.find((e,i)=>t>=e.start-.012 && t<min(captions[i+1]?.start-.012||90,e.end+.065));if(!g)return
 c.save();c.translate(540,1345);c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';c.font='900 77px Montserrat,sans-serif'
 let L=g.list,ws=L.map(w=>c.measureText(w.word).width),width=ws.reduce((a,b)=>a+b,0)+22*(L.length-1)
 let s=min(1,900/width)*(.966+.034*smooth((t-g.start+.02)/.08));c.scale(s,s)
 let x=-width/2
 L.forEach((w,i)=>{
 let lit=smooth((t-w.a+.036)/.064)*(1-smooth((t-(L[i+1]?.a||g.end+.05)+.036)/.064))
 c.shadowColor='rgba(0,0,0,.7)';c.shadowOffsetY=5;c.shadowBlur=6;c.lineWidth=15;c.strokeStyle='#120f1b';c.strokeText(w.word,x,0)
 c.shadowOffsetY=0;c.shadowBlur=24*lit;c.shadowColor='red';c.strokeStyle='rgba(255,24,16,'+lit+')';c.lineWidth=12;c.strokeText(w.word,x,0);c.strokeText(w.word,x,0)
 c.shadowBlur=0;c.fillStyle='#fff';c.strokeStyle='#fff';c.lineWidth=2;c.strokeText(w.word,x,0);c.fillText(w.word,x,0);x+=ws[i]+22})
 c.restore()}
function layer(c,kind,j,blur){
 const key=kind+j+'-'+blur;let a=cache.get(key)
 if(!a){
 a=document.createElement('canvas');a.width=1440;a.height=2240;let ctx=a.getContext('2d')
 if(blur){
 let raw=layer(null,kind,j,0);ctx.filter='blur('+blur+'px)';ctx.drawImage(raw,0,0)
 }else (['square','vet','berlin'].includes(kind)?town:interior)(ctx,kind,j)
 if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,a)}
 if(!c)return a;c.drawImage(a,-720,-1120)
}
export function paint(c,t,clean=false){
 c.save();c.lineJoin='round';c.lineCap='round';c.fillStyle='#ffc894';c.fillRect(0,0,1080,1920)
 let u=(a,b)=>smooth((t-a)/(b-a)),along=(a,b)=>clamp((t-a)/(b-a))
 let k='square',z=1,pan=0,py=0,b=3,roll=0
 function view(kind,start,end,scale,ds=0.1,dx=75,dy=35,blur=4){
 let p=along(start,end)-.5;k=kind;z=scale+p*ds;pan=dx*p;py=dy*p;b=blur}
 if(t<2){view('square',0,2,1.12,.24,100,45,0)}
 else if(t<7.28)view('square',2,7.28,1.24,-.26,-150,-110,7)
 else if(t<8.85)view('bed',7.28,8.85,1.2,.12,120,0,4)
 else if(t<12.5)view('square',8.85,12.5,1.18,.21,-100,85,5)
 else if(t<14.56)view('bed',12.5,14.56,1.35,.17,100,100,8)
 else if(t<16.25)view('bed',14.56,16.25,1.06,-.12,78,-44,0)
 else if(t<18.55)view('bed',16.25,18.55,1.18,.14,-110,30,4)
 else if(t<22.79)view('bed',18.55,22.79,1.31,.25,160,40,12)
 else if(t<24.75)view('bed',22.79,24.75,1.27,-.23,-105,80,7)
 else if(t<27)view('bakery',24.75,27,1.05,.08,110,80,0)
 else if(t<29.84)view('bakery',27,29.84,1.17,.23,120,0,5)
 else if(t<30.99)view('bakery',29.84,30.99,1.38,.22,-150,40,8)
 else if(t<34.05)view('bakery',30.99,34.05,1.18,.19,-130,50,3)
 else if(t<35.64)view('bakery',34.05,35.64,1.21,.1,95,50,5)
 else if(t<38.16)view('bakery',35.64,38.16,1.29,.21,-90,-66,7)
 else if(t<39.22)view('bakery',38.16,39.22,1.5,.15,90,120,12)
 else if(t<41.6)view('square',39.22,41.6,1.12,-.2,170,60,0)
 else if(t<43.89)view('square',41.6,43.89,1.23,.22,-140,-65,6)
 else if(t<47.57)view('berlin',43.89,47.57,1.12,-.16,125,-85,0)
 else if(t<50.37)view('square',47.57,50.37,1.24,.23,165,110,6)
 else if(t<53.99)view('hall',50.37,53.99,1.1,-.15,105,66,2)
 else if(t<57)view('vet',53.99,57,1.23,-.42,-144,-50,0)
 else if(t<58.99)view('vet',57,58.99,1.22,.13,110,50,5)
 else if(t<60.45)view('vet',58.99,60.45,1.26,.2,-90,100,9)
 else if(t<61.72)view('square',60.45,61.72,1.08,-.13,180,25,2)
 else if(t<65.18)view('square',61.72,65.18,1.21,.21,105,125,7)
 else if(t<68.53)view('square',65.18,68.53,1.26,-.19,-105,-50,6)
 else view('square',68.53,73.74,1.12,.14,95,35,5)
 cam.position.set(pan,py,1500/z);cam.updateMatrixWorld()
 function plane(depth,fn){
 let point=new Vector3(0,0,depth).project(cam);let q=1500/(cam.position.z-depth)
 c.save();c.translate(540+540*point.x,960-960*point.y);c.scale(q,q);fn();c.restore()}
 plane(-160,()=>{c.scale(1.09,1.08);layer(c,k,0,b)});plane(-65,()=>layer(c,k,1,b))
 let front=()=>plane(48,()=>layer(c,k,2,0))
 const B=(x,y,h,face,pose='idle',o={})=>{shadow(c,x,y,h*.29);bruno(c,x,y,h,t,{pose,face,...o})}
 const W=(x,y,h,face='happy',pose='idle',flip=false,tilt=0)=>{shadow(c,x,y,h*1.12);wurst(c,x,y,h,t,{pose,face,flip,tilt})}
 const sign=(x,y,n,s,a,ang=0)=>badge(c,x,y,n,s,t-a,t,ang)
 const pop=(x,y,a,s='+1')=>{let age=t-a;if(age>=0&&age<.8){c.save();c.globalAlpha=clamp((.8-age)*4);text(c,s,x,y-age*180,114,'#ffec36',15);c.restore()}}
 const crowd=(ct,red=false)=>{
 for(let i=0;i<ct;i++){let side=i%2?1:-1,h=330+100*Math.floor(i/2),x=540+side*(120+i*38)+55*sin(t*1.9+i),y=1250+i*65
 shadow(c,x,y,h*.27);extra(c,x,y,h,t+i,i)
 if(red)sign(x,y-h-57,i*3+2,.42,39.25+i*.16)}}
 function donut(x,y,r){
 c.save();c.translate(x,y);c.rotate(.15);for(let [f,w] of [['#291020',.85],['#efa24b',.72],['#ff82a4',.51]] as any){
 c.beginPath();c.arc(0,0,r*.68,0,PI*2);c.strokeStyle=f;c.lineWidth=r*w;c.stroke()}
 for(let i=0;i<17;i++){c.rotate(2.4);shape(c,r*(.5+.25*(i%2)),0,r*.08,r*.2,5,['#fff','#ea2','#503','#0ee'][i%4],'',0)}c.restore()}
 function water(phase){
 if(phase<=0)return
 for(let j=0;j<52;j++){
 let sx=sin(21*j),start=phase-(j%6)*.035;if(start<=0)continue
 let x=552+sx*(122+586*start),y=1240-(500+(j%8)*408)*start+2750*start*start
 c.save();c.translate(x,y);c.rotate(sx*.7);shape(c,-12,-30,18+j%6*5,42+j%6*8,18,j%3?'#57e5ff':'#e0fdff','#057eba',4);c.restore()}
}
 if(t<2){
 crowd(8);let f=u(0,1.88),h=395+865*f,x=510+65*sin(6*t)-80*f,y=1190+564*f
 B(x,y,h,'panic','run',{tilt:-.14+.055*sin(19*t)})
 W(x+h*.24,y+15,h*.183,'sulky','run')
 sign(x,y-h-122,10,.63+f*.79,-1,.095*sin(t*16));front()
 }else if(t<7.28){
 crowd(5);let q=u(2,5),h=1550-354*q,y=1900-205*q
 B(510+40*sin(t),y,h,t<3.6?'talk':t<5?'curious':'shocked',t<3.6?'wave':t<5?'point':'shrug',{tilt:.05*sin(t*4)})
 sign(540,335,null,1.53,4.97,-.06);front()
 }else if(t<8.85){
 B(525,1795,1250,t<7.95?'smile':'surprised','phone',{tilt:-.09});front()
 W(285,1610,235,'sleepy');text(c,'♪',926,790+29*sin(t*15),110,'#ffec42',12)
 }else if(t<12.5){
 crowd(5);let h=1110+225*along(8.85,12.5);shadow(c,510,1680,390);felix(c,502,1680,h,t,'phone');front()
 if(t>10.23){let a=u(10.23,10.43);c.save();c.translate(500,264);c.scale(a,a);shape(c,-247,-70,494,141,55,'#fff6de');text(c,'20 MIN.',0,7,87,'#24223d');c.restore()}
 }else if(t<16.25){
 let r=u(14.55,14.93);B(456+70*r,1950-217*r,1460-356*r,t<14.1?'talk':t<14.75?'shocked':'worried','phone',{tilt:-.052});front()
 sign(540,309,1,1.19,14.12,-.025);if(t>=14.56)W(278,1570,245,'sleepy')
 }else if(t<18.55){
 B(514,1820,1430,'proud','wave');front()
 }else if(t<22.79){
 let s=along(18.55,22.79),on=t>22.17
 c.save();c.translate(540,969);c.rotate(-.08+.12*s);c.scale(.93+.15*s,.93+.15*s)
 shape(c,-380,-660,760,1320,100,'#33344c','#110d21',16);shape(c,-349,-630,698,1260,74,'#fffaf1')
 shape(c,-114,-608,228,35,18,'#181725','',0)
 text(c,'AGB',0,-451,117,'#251d47')
 for(let j=0;j<8;j++)shape(c,-274,-345+j*51,j%3===2?390:554,18,8,'#bbbcca','',0)
 shape(c,-269,114,74,74,13,on?'#2ab47e':'white')
 if(on)text(c,'✓',-231,153,67,'#fff')
 text(c,'AGB gelesen',66,155,56,'#252239');shape(c,-262,274,524,105,50,'#1578ed');text(c,'Weiter',0,330,60)
 let p=u(20.35,22.15)-u(22.27,22.85)
 c.translate(155-385*p,805-627*p);c.rotate(-.44);shape(c,-69,0,138,652,69,'#ffd3ab','#15101e',9);c.restore()
 sign(540,270,2,1.25,22.28);pop(901,356,22.28)
 }else if(t<24.75){
 B(487,2050,1580,t<23.55?'stunned':'annoyed','phone',{tilt:-.035});front();sign(540,295,2,1.18,20)
 }else if(t<27){
 granny(c,775,1510,935,t,'smile');front();B(273+u(24.75,26.35)*52,1900,1140,'grin','hold');donut(596,1300,78)
 }else if(t<29.84){
 B(434,1850,1360,t<29.1?'talk':'worried','hold',{tilt:-.03});donut(825+12*sin(4*t),1065+37*sin(4*t),92);front();sign(523,321,3,1.18,29.1);pop(880,410,29.1)
 }else if(t<30.99){
 B(516,2450,2080,'surprised','idle',{tilt:-.073});text(c,'?!',835,344,155,'#ffdf17',18);front()
 }else if(t<34.05 || t>=35.64&&t<38.16){
 let near=t>35,h=near?1520:1180+160*along(30.99,34.05);granny(c,540,near?1970:1660+100*along(30.99,34.05),h,t,near&&t<37.13?'talk':'smile')
 front();sign(532,302,t<37.3?15:16,1.23,30.77,-.03);pop(908,433,37.29)
 if(t>37.3&&t<37.52){c.fillStyle='rgba(255,41,20,'+(.24*(1-u(37.3,37.52)))+')';c.fillRect(0,0,1080,1920)}
 }else if(t<35.64){
 B(411,1970,1510,'talk','point',{tilt:.05});front()
 c.save();c.translate(819,1152);c.rotate(-.16);c.beginPath();c.ellipse(0,0,155,95,0,0,2*PI);c.fillStyle='#ed9239';c.fill();c.strokeStyle='#321529';c.lineWidth=9;c.stroke()
 for(let n=-1;n<=1;n++){c.beginPath();c.ellipse(65*n,-13,15,51,.42,0,PI*2);c.fillStyle='#ffe2a1';c.fill()}c.restore()
 }else if(t<39.22){
 B(538,2460,2150,t<38.3?'stunned':t<38.9?'talk':'annoyed','idle',{tilt:-.026});front()
 }else if(t<41.6){
 crowd(6,true);B(482,1750,836,'surprised','walk');sign(517,786,5,.88,40.93);front()
 }else if(t<43.89||t>=47.57&&t<50.37){
 let eight=t>47;B(519,1860,1350+78*sin(t*2),eight?'panic':'shocked',eight?'panic':'shrug',{tilt:.056*sin(t*7)})
 sign(540,296,eight?8:5,1.3,eight?47.68:40,.035*sin(t*6))
 if(eight)pop(917,408,47.73,'+3');front()
 }else if(t<47.57){
 front();for(let i=0;i<15;i++)sign(150+((i*367)%820),258+(i*191)%894,i*41+8,.7+(i%3)*.17,44.38+i*.085,.15*sin(i))
 let light=u(44.83,45.64)*(1-u(46.8,47.7));c.fillStyle='rgba(255,9,0,'+light*.57+')';c.fillRect(0,0,1080,1920)
 sign(540,853,999,1.96,45.23,-.09)
 }else if(t<53.99){
 let dx=72*along(50.37,54);B(310+dx,1660,1130,t<53.52?'talk':'sly','leash',{leashTo:[685+dx,1535]});W(740+dx,1654,235,t<53.55?'happy':'listening','idle',true)
 sign(414,350,t<53.53?8:9,1.01,48);pop(764,405,53.53);front()
 }else if(t<57){
 let f=u(54,55.78);B(293+f*62,1660,995-90*f,'worried','leash',{leashTo:[658+80*f,1545]});W(730+f*62,1660,240,t<55.96?'happy':'sulky','idle',true,-.23*u(55.8,56.35))
 front();c.save();c.translate(-1190*f,0);shape(c,-60,-110,1080,2280,0,'#944628','#2b1221',16)
 for(let j=0;j<19;j++)for(let m=0;m<5;m++)shape(c,1016-261*m-(j%2)*111-242,j*112,246,101,9,j%3?'#d87a4c':'#eea669','#612215',5);c.restore()
 }else if(t<58.99){
 B(450,1830,1350,t<58.78?'talk':'scared','wave',{tilt:-.049});sign(523,320,t<58.8?9:10,1.28,56);pop(901,382,58.8)
 }else if(t<60.45){
 W(570,1265,463,'sulky','idle',true,-.15+u(59.18,60.09)*.28);text(c,'!!',368,435,165,'#fff325',13)
 }else if(t<61.72){
 let f=along(60.45,61.72),p=u(60.87,61.41)
 c.save();c.beginPath();c.rect(0,0,1080,1800-592*p);c.clip()
 c.translate(335+480*f-82*p,1550-354*p+546*p**5);c.rotate(-1.32*p)
 B(0,0,883-280*p,'panic','run');c.restore()
 if(p<.74)sign(372+390*f,425-110*p,10,.95,59)
 W(127+317*f,1630,254,'sulky',f<.69?'run':'idle');water(t-61.15);front()
 }else if(t<65.18){
 W(570,1235,440,t<63.78?'sly':'surprised','idle',true,.16*sin(4*t));sign(542,479,1,1.32,63.78,-.04);pop(902,567,63.8)
 }else if(t<68.53){
 B(512,1840,1380,t<66.6?'shocked':'panic',t<66.6?'point':'shrug',{tilt:.06*sin(t*5)});text(c,'?!',792,282+sin(t*5)*22,145,'#ffdc22',14)
 }else{
 let f=u(69.23,69.83)-u(70.29,70.78);B(317,1607,1080,t<70.45?'curious':'talk',t<70.45?'listen':'point',{listen:f})
 W(783,1615,277,t>69&&t<69.35?'bark':'happy',t>69&&t<69.35?'bark':'idle',true)
 if(t>=69.01&&t<69.55)text(c,'Wuff!',792,1151,106,'#fff',14)
 if(t>=72.46){c.fillStyle='rgba(16,6,20,'+(.56*u(72.46,72.6))+')';c.fillRect(0,0,1080,1920);sign(540,925,null,1.91,72.46,-.13)}
 }
 let vig=c.createRadialGradient(540,805,370,540,870,1160);vig.addColorStop(0,'#17051500');vig.addColorStop(1,'#180b284a');c.fillStyle=vig;c.fillRect(0,0,1080,1920)
 if(!clean)subtitle(c,t)
 for(let at of [2,7.28,24.75,39.22,50.37,61.72])if(abs(t-at)<.122){c.fillStyle='rgba(255,249,217,'+(1-abs(t-at)/.122)**2+')';c.fillRect(0,0,1080,1920)}
 if(t>73.22){c.fillStyle='rgba(0,0,0,'+u(73.22,73.68)+')';c.fillRect(0,0,1080,1920)}c.restore()
}
