import {interior} from './core/interior'
import {outdoor} from './core/outdoor'
import {town} from './core/town'
import {city} from './core/city'
import {cafe} from './core/cafe'
import {fair} from './core/fair'
import {PerspectiveCamera, Vector3} from 'three'
import {bruno,wurst} from './Kactors'
import {felix,granny,extra} from './Kfriends'
const {sin,cos,PI,abs,max,min}=Math, clamp=(a)=>max(0,min(1,a)),smooth=a=>clamp(a)**2*(3-2*clamp(a)),mix=(a,b,u)=>a+(b-a)*u
const cam=new PerspectiveCamera(2*Math.atan(960/1500)*180/PI,9/16,1,10000)
let cache=new Map(),scene=''
function shape(c,x,y,w,h,r,col,stroke='#171221',size=7){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(size){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}}
function text(c,s,x,y,n,color='#fff',line=0,stroke='#130f1b',limit=990){
 c.save();c.font='900 '+n+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=line;c.strokeStyle=stroke
 if(line)c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.restore()}
function shadow(c,x,y,w){
 c.save();c.translate(x,y);c.scale(1,.17);let g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#1c1028a8');g.addColorStop(1,'#29153300');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore()}
function layer(c,kind,j,blur){
 const key=kind+j+'-'+blur;let a=cache.get(key)
 if(!a){
 a=document.createElement('canvas');a.width=1440;a.height=2240;let ctx=a.getContext('2d')
 if(blur){
 let raw=layer(null,kind,j,0);ctx.filter='blur('+blur+'px)';ctx.drawImage(raw,0,0)
 }else if(['vault','autobahn','hills','lake'].includes(kind))land(c,ctx,kind,j);else (kind==='arena'||kind==='gaming'||kind==='oma'?room:kind==='autobahn'||kind==='park'||kind==='lake'?outdoor:kind==='hall'||kind==='bed'?interior:kind==='square'?town:kind==='hills'?cafe:city)(ctx,kind,j)
 if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,a)}
 if(!c)return a;c.drawImage(a,-720,-1120)
}
import {boss,athlete,oma,washer,rich} from './core/special'
function orb(c,x,y,r,color,w=0,k='#1e1522'){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffb05400');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function oval(c,x,y,w,h,col,l=6){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=col;c.fill();if(l){c.lineWidth=l;c.strokeStyle='#171221';c.stroke()}}
function line(c,x,y,X,Y,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function land(dummy,c,k,j){
 if(j===2)return
 if(k==='vault'){
 if(!j){shape(c,-1,-1,1442,2242,0,'#2b2e48');for(let i=0;i<9;i++)for(let m=0;m<14;m++){let x=i*177,y=m*167;shape(c,x,y,168,158,12,'#475976');shape(c,x+39,y+30,91,36,9,'#cfd9ef');orb(c,x+81,y+111,16,'#ffb638',5)}}
 else{for(let [s,col] of [[636,'#5977a4'],[578,'#233a56'],[521,'#749ec4'],[470,'#465978'],[452,'#1c1c3e']])orb(c,718,963,s,col,13)
 for(let i=0;i<18;i++)orb(c,718+606*cos(i*PI/9),963+606*sin(i*PI/9),17,'#e1f3fe',4)
 shape(c,-60,1490,1560,840,0,'#4e5576')
 for(let j=0;j<5;j++)for(let i=-1;i<10;i++){let x=i*170+72*(j%2),y=1451+102*j;shape(c,x,y,162,94,15,'#e79011');shape(c,x+10,y-7,146,40,12,'#ffdf40');line(c,x+55,y+59,x+111,y+59,'#ae501e',8)}
 glow(c,282,1509,642,'#ffc12588')}
 return}
 let lake=k==='lake',road=k==='autobahn'
 if(j===0){
 let g=c.createLinearGradient(0,0,0,1180)
 g.addColorStop(0,lake?'#141044':road?'#328ace':'#573070')
 g.addColorStop(.68,lake?'#3d4d95':road?'#a1f0fc':'#f96057');g.addColorStop(1,lake?'#ff8b67':'#ffce87')
 shape(c,-2,-2,1445,2245,0,g)
 orb(c,946,535,lake?133:178,lake?'#fffbd9':'#ffefa6')
 glow(c,949,536,480,'#ffdf816d')
 if(lake)for(let i=0;i<128;i++)orb(c,68+i*237%1336,135+i*316%751,1+i%4,'#ffffe8')
 else for(let j=0;j<3;j++)for(let m=0;m<6;m++)oval(c,140+470*j+74*m,640-64*j,115,31+27*sin(m), '#fff4e6',0)
 for(let i=-1;i<12;i++){
 let h=420+201*sin(i*5),x=129*i
 if(road){oval(c,x,1380,385,370+h*.43,i%2?'#709aac':'#6aa89a',4)}
 else{c.beginPath();c.moveTo(x-371,1327);c.lineTo(x,1120-h);c.lineTo(x+439,1327);c.closePath();c.fillStyle=i%2?'#454174':'#644175';c.fill()}
 }
 shape(c,0,1192,1440,1117,0,lake?'#214a74':'#ffa55a');return}
 if(road){
 shape(c,-50,1110,1600,1300,1,'#91bd47','#568141',3)
 for(let side of [-1,1])for(let i=0;i<9;i++){
 let x=720+side*(137+i*82),y=1122+i*23,h=144+i*34+61*sin(i*7+side)
 line(c,x,y,x,y-h*.85,'#543029',13+i*2)
 for(let q=0;q<3;q++){let v=y-h*(.13+q*.22),w=h*(.28-q*.047);c.beginPath();c.moveTo(x-w,v);c.lineTo(x,v-h*.43);c.lineTo(x+w,v);c.closePath();c.fillStyle=['#125242','#197656','#379350'][q];c.fill();c.strokeStyle='#17322f';c.lineWidth=5;c.stroke()}}
 c.beginPath();c.moveTo(682,1105);c.lineTo(758,1105);c.lineTo(2360,2240);c.lineTo(-922,2240);c.closePath();c.fillStyle='#565674';c.fill()
 for(let s of [-1,1])line(c,720+s*46,1110,720+s*1440,2240,'#fdfde4',14)
 for(let i=0;i<5;i++){let d=2**i*29;line(c,720,1105+d,720,1105+1.42*d,'#fffce7',3+.036*d)}
 for(let side of [-1,1])for(let d of [60,131,256,445]){let x=720+side*(90+d*1.35),y=1105+d;shape(c,x,y-46-d*.2,13+d*.04,46+d*.2,4,'#fff9e0','#18182a',3);shape(c,x,y-38-d*.2,13+d*.04,12+d*.04,2,'#262638','#18182a',1)}
 }else{
 for(let i=-1;i<16;i++){let h=113+143*abs(sin(i*3.88)),x=95*i
 shape(c,x,1234-h,95,h,5,'#352545')
 for(let m=0;m<6;m++)shape(c,x+14+m%3*24,1255-h+36*Math.floor(m/3),12,20,1,'#ffcf68','#000',0)}
 if(lake){
 for(let i=0;i<75;i++){let x=1451*i%1417,y=1250+i*83%580;line(c,x,y,x+69,y,i%3?'#2877a0':'#ffab69',5)}
 for(let i=0;i<10;i++)shape(c,-10,1664+73*i,1490,75,0,'#875042')
 for(let x of [240,1200]){shape(c,x,1501,84,301,7,'#523340');oval(c,x+42,1504,42,19,'#ffbf6c')}
 for(let i=0;i<16;i++){let x=i*103,y=300+137*sin(i*PI/15);line(c,x,y,x+104,300+137*sin((i+1)*PI/15),'#2b1938',8);orb(c,x,y+34,22,'#fff78e',4);glow(c,x,y+34,130,'#ff8530ab')}
 }else for(let i=0;i<18;i++)orb(c,i*90,1480+80*sin(i),213,'#174856',7)
 }
}

function room(c,k,j){
 if(k!=='arena'){
 interior(c,'hall',j)
 if(j===1){
 if(k==='gaming'){
 shape(c,200,257,1050,760,51,'#17172b')
 let g=c.createLinearGradient(0,355,0,995);g.addColorStop(0,'#1c185b');g.addColorStop(1,'#be4d9d')
 shape(c,218,276,1014,722,48,g)
 for(let i=0;i<70;i++)orb(c,260+((i*177)%921),330+(i*83)%571,i%4,'#ffe9be')
 glow(c,746,606,378,'#ff497d88');orb(c,699,655,226,'#ff926b')
 for(let i=0;i<21;i++)shape(c,226+i*47,980-(i*87)%211,48,16+(i*87)%211,1,'#292367','#282567',0)
 text(c,'LEVEL  99',725,462,115,'#50ffe5',12)
 for(let i of [118,1198]){shape(c,i,1090,180,420,21,'#2b2746');for(let y of [1190,1380])orb(c,i+90,y,68,'#382675',12,'#54e1e4')}
 shape(c,195,1390,1068,273,94,'#1b235b');shape(c,189,1313,1076,211,91,'#5757bf')
 }else{
 shape(c,110,120,1250,1360,22,'#f6ba8e')
 for(let i=0;i<30;i++)line(c,135+i*41,130,135+i*41,1470,'#e99d73',10)
 for(let i of [267,1170]){shape(c,i-105,414,246,513,7,'#723d37');shape(c,i-80,444,196,451,4,'#ffe3bd');for(let m=0;m<5;m++){line(c,i,810,i+50*sin(m*4),591+m*19,'#638344',10);orb(c,i+50*sin(m*4),591+m*19,28,'#dd4753')}}
 oval(c,709,1798,667,197,'#84304c',13);oval(c,709,1798,610,157,'#d5705d',11)
 }}
 return}
 if(j!==0)return
 let g=c.createLinearGradient(0,0,0,1150);g.addColorStop(0,'#13214b');g.addColorStop(1,'#5d97c5')
 shape(c,0,0,1440,2240,0,g)
 for(let x of [310,1130]){line(c,x,323,x,690,'#231834',38);shape(c,x-176,250,352,178,15,'#14223e')
 for(let n=0;n<18;n++)orb(c,x-138+n%6*55,288+Math.floor(n/6)*51,20,'#fffada')
 glow(c,x,305,470,'#fff8dfde')}
 for(let r=0;r<12;r++){
 let y=595+46*r
 shape(c,0,y,1440,59,1,r%2?'#682533':'#8c474e')
 for(let i=0;i<41;i++){
 let x=i*36+r%2*18
 orb(c,x,y,15,['#ffbd91','#ae7055','#ffe1b5'][(r+i*5)%3],4);shape(c,x-16,y+12,32,28,8,['#eee8df','#ea3d22','#221b3a','#f6af18','#2188ce'][(r*7+i*i+i*r)%5],'#25182b',3)}}
 shape(c,0,1100,1440,107,3,'#151931');text(c,'HEIMSPIEL     •     HEIMSPIEL',723,1156,69,'#ffe344',0,'',1360)
 for(let i=0;i<13;i++)shape(c,0,1207+90*i,1440,92,0,i%2?'#61b94d':'#4aa851','#fff',0)
 oval(c,720,1610,517,130,'#ffffff00',13);line(c,720,1211,720,2240,'#fffde4',13);line(c,0,1952,1440,1952,'white',14)
}
export function fee(c,x,y,n,size=1,age=1){
 if(age<0)return
 let val=typeof n==='string'?n:(n>0?'−':'')+String(n).replace(/(\d)(\d{3})$/,'$1.$2')+' €'
 let a=max(150,val.length*33+44)
 c.save();c.translate(x,y+5*sin(age*5));let f=size*(.1+.9*smooth(age/.114))*(1+.21*Math.exp(-age*5)*sin(age*22));c.scale(f,f)
 c.shadowColor=n===0?'#64ffd0':'#ff2821';c.shadowBlur=22
 shape(c,-a,-89,2*a,178,49,'#260f29','#190d16',10);c.shadowBlur=0
 shape(c,-a+7,-81,2*a-14,154,40,n===0?'#00755a':'#d7122c',n===0?'#5effa7':'#ff9983',7)
 text(c,val,0,0,107,'#fff',3,'#301324',2*a-40);c.restore()}
export function spud(c,x,y,s,r){
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)
 oval(c,0,0,114,80,'#cd762d',9);oval(c,-5,-9,106,65,'#ffbf57',0);oval(c,-35,-42,40,9,'#ffe8a3',0)
 for(let i=0;i<8;i++)oval(c,82*sin(i*8),38*cos(i*4),7,5,'#99532b',0)
 c.restore()}
function brick(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 shape(c,-122,-86,244,86,8,'#c8172c')
 shape(c,-122,-114,244,48,9,'#ff5050')
 for(let i of [-85,-28,28,85]){shape(c,i-21,-121,42,29,6,'#ef1b14','#240f18',4);oval(c,i,-120,21,9,'#ff8366',4)}
 c.restore()}
function zap(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 for(let i=0;i<12;i++){c.rotate(PI/6);line(c,66,0,i%2?124:179,0,'#4e1b21',21);line(c,66,0,i%2?124:179,0,'#ffdf35',12)}c.restore()}
function auto(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 shadow(c,0,0,517)
 for(let i of [-1,1])shape(c,i*312-69,-249,138,251,45,'#13122a')
 shape(c,-337,-515,674,385,141,'#346fcc')
 shape(c,-291,-480,582,271,111,'#162b4c');shape(c,-270,-464,540,184,96,'#526b90')
 for(let i of [-1,1]){oval(c,i*164,-320,68,85,'#1b2342');shape(c,i*395-51,-328,102,58,25,'#2965c2')}
 shape(c,-417,-327,834,245,80,'#2865bb')
 for(let i of [-1,1]){shape(c,i*290-105,-295,210,68,19,'#900e33');line(c,i*290-81,-277,i*290+85,-277,'#ff4749',16);shape(c,i*278-72,-123,144,43,22,'#10172b')}
 orb(c,0,-280,30,'white',7);orb(c,0,-280,19,'#116bb3')
 shape(c,-152,-230,304,80,7,'white');text(c,'M • BMW 1',0,-185,49,'#131625');c.restore()}
const shots=[
[0,'gaming',1.31,.24,75,8],[.74,'gaming',1.31,-.27,-130,6],[2,'vault',1.08,.14,150,0],[4.34,'vault',1.3,.19,-107,3],[5.3,'oma',1.3,-.24,180,4],[6.26,'bed',1.12,-.17,136,1],[7.46,'bed',1.34,.12,90,7],[8.65,'bed',1.18,.21,-111,3],[11.68,'bed',1.42,.15,143,8],[13.46,'bed',1.16,.22,90,2],[14.2,'autobahn',1.06,.08,83,0],[17.18,'autobahn',1.2,.15,-123,4],[19.17,'autobahn',1.41,.2,100,5],[20.79,'autobahn',1.22,.19,-85,4],[23.25,'arena',1.12,-.18,102,0],[25.56,'arena',1.25,.25,145,5],[27.28,'arena',1.16,-.19,66,0],[30.13,'gaming',1.08,.13,-95,1],[33.28,'gaming',1.23,.12,125,4],[35.97,'gaming',1.11,.16,-88,2],[38.58,'gaming',1.29,.19,-86,9],[42.05,'gaming',1.15,.18,99,4],[43.28,'oma',1.13,-.17,-98,1],[46.81,'oma',1.11,.18,121,2],[49.72,'hills',1.38,-.55,107,0],[52.3,'lake',1.1,.14,111,2],[55.24,'lake',1.1,-.12,-90,2],[59.81,'lake']] as any
const points=[
 [0,0],[.74,.74],[2.98,2],[5.25,4.34],[7.64,5.3],[11.46,6.26],[12.68,7.46],[13.17,7.99],[13.97,8.65],[16,10.55],[17.04,11.68],[18.88,13.46],[19.9,14.2],[21.24,15.4],[22.87,17.18],[24.46,18.93],[24.91,19.17],[26.52,20.79],[27.36,21.88],[28.68,23.25],[29.99,24.26],[30.98,25.56],[32.54,27.28],[34.36,29.11],[35.42,30.13],[37.75,31.99],[38.74,33.28],[40.6,35.37],[41.27,35.97],[42.15,36.83],[42.93,37.51],[44.22,38.58],[45.66,39.99],[47.87,42.05],[49.49,43.28],[53.19,46.81],[56.16,49.72],[57.38,50.96],[58.78,52.3],[61.05,54.55],[61.74,55.24],[61.81,55.39],[61.91,55.76],[61.99,56.35],[62.08,56.45],[63.2,57.16],[63.85,57.88],[66.5,59.79]]
export function draw(c,raw){
 const idx=max(1,points.findIndex(e=>e[0]>raw)),[m,M]=points[idx-1],[n,N]=points[idx]
 let t=raw>=66.5?59.79:mix(M,N,(raw-m)/(n-m))

 const u=(a,b)=>smooth((t-a)/(b-a)),r=(a,b)=>clamp((t-a)/(b-a))
 let j=shots.findIndex(v=>v[0]>t)-1,[a,k,z,d,x,b]=shots[j],end=shots[j+1][0],p=r(a,end),q=p-.5
 let zoom=z+d*q,pan=x*q,py=50*q
 c.save();c.lineJoin='round';c.lineCap='round';c.fillStyle='#2e2f45';c.fillRect(0,0,1080,1920)
 cam.position.set(pan,py,1500/zoom);cam.updateMatrixWorld()
 function plane(depth,fn){
 let point=new Vector3(0,0,depth).project(cam);let factor=1500/(cam.position.z-depth)
 c.save();c.translate(540+540*point.x,960-960*point.y);c.scale(factor,factor);fn();c.restore()}
 plane(-185,()=>{c.scale(1.13,1.13);layer(c,k,0,b)})
 plane(-80,()=>layer(c,k,1,b))
 let front=()=>plane(48,()=>layer(c,k,2,0))
 let sunset=['hills','lake','gaming'].includes(k)
 const halo=(x,y,h)=>{c.save();c.globalCompositeOperation='screen';glow(c,x-h*.18,y-h*.78,h*.47,sunset?'#ff962e64':'#fffcc94c');c.restore()}
 function B(x,y,h,face,pose='idle',o={}){
 shadow(c,x,y,.3*h);halo(x,y,h);bruno(c,x,y,h,t,{pose,face,...o})}
 function W(x,y,h,face='happy',pose='idle',flip=false){shadow(c,x,y,h);wurst(c,x,y,h,t,{face,pose,flip})}
 function F(x,y,h,e='smile'){shadow(c,x,y,.3*h);halo(x,y,h);felix(c,x,y,h,t,e)}
 c.save();let sc=1+.065*q;c.translate(540-28*q,940);c.scale(sc,sc);c.translate(-540,-940)
 function shoe(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);shape(c,-79,-1340,159,1225,44,'#ffd3ab','#151225',19)
 shape(c,-163,-232,469,202,99,'#ec241c','#171324',22);shape(c,-180,-69,508,70,25,'#fffceb','#140f1b',16)
 for(let i=0;i<3;i++)line(c,51+50*i,-214,38+50*i,-174,'white',17)
 c.restore()}
 function wheel(){
 shape(c,-180,1430,1480,648,119,'#232338')
 orb(c,540,1490,318,'#42374a',25);orb(c,540,1490,243,'#232338',13)
 for(let x of [-1,1])line(c,540+x*271,1445,540,1515,'#666271',79)
 orb(c,540,1511,107,'#191a2d',10);text(c,'?',540,1516,129,'#ffd91e')
 for(let x of [-1,1])orb(c,540+x*242,1344,69,'#ffd2a4',11)}
 if(t<.74){
 let h=u(.03,.46);shadow(c,571,1335,395);brick(c,571,1397,1.84);shoe(280+175*h,333+h*828,1.28)
 if(t>.44)zap(c,540,1152,u(.44,.55)*1.61)
 }else if(t<2){
 let h=1800+138*p
 let bleep=max(...[.86,1.15,1.55].map(a=>1-smooth(abs(raw-a)/.153)))
 B(540,2370,h,bleep>.17?'shocked':'ouch','panic')
 let my=2370-.68*h
 if(bleep>.04){
 c.save();c.translate(540,my);c.rotate(-.083);let s=.78+.22*bleep;c.scale(s,s)
 shape(c,-210,-75,420,150,15,'#151326');text(c,'#@!%*',0,4,91,'#ffec35',2,'#ffde4f');c.restore()}
 fee(c,540,313,1+Math.round(46*u(.83,1.57)),1.24,raw-.76)
 }else if(t<4.34){
 let x=540,h=1220+85*p; B(x,1734,h,t<2.88?'surprised':'worried','shrug')
 for(let i=0;i<8;i++){let f=(i*.349+raw*.54)%1,xx=x+(i%2?1:-1)*(320+155*f),yy=112+f*1608
 c.save();c.translate(xx,yy);c.scale(.37+.63*abs(sin(raw*4+i)),1)
 orb(c,0,0,75,'#ffbf1b',7);orb(c,0,0,58,'#ffdc2f',5,'#c7811d');text(c,'€',0,4,75,'#ad500d',2);c.restore()}
 fee(c,540,273,'−??? €',1.1,t-2.25)
 }else if(t<5.3){
 let x=540,y=2110,h=1540+127*p
 B(x,y,h,'shocked','cover')
 for(let side of [-1,1]){
 let a=smooth(p*3.1),bx=x+side*h*.098,by=y-h*.59,ex=x+side*(317-93*a),ey=by+255-104*a
 let hx=x+side*(421-369*a),hy=y-h*(.42+.26*a)
 for(let w of [86,65]){let ink=w>70?'#100e16':'#ec2026';line(c,bx,by,ex,ey,ink,w);line(c,ex,ey,hx,hy,ink,w)}
 orb(c,hx,hy,65,'#ffd3ab',10)}
 fee(c,540,318,1,1.25,raw-6.02)
 }else if(t<6.26){
 c.save();let s=.9+.27*p;c.translate(540,1090);c.scale(s,s);c.translate(-540,-1090)
 granny(c,548,1729,1194,t,'smile')
 shape(c,221,749,655,134,25,'#181029');text(c,'WER?',548,819,112,'#ffd321')
 shape(c,111,1305,861,305,16,'#e1a94e');line(c,540,1307,540,1598,'#784122',8)
 for(let i of [172,880]){line(c,i,1308,i,1600,'#ffdb93',58)}
 fee(c,540,382,'−?.??? €',1.02,t-5.3);c.restore()

 }else if(t<7.46){
 B(515,2362-266*u(6.32,7.2),1610,t<6.68?'smile':'aah','shrug',{tilt:-.14+.15*p});front()
 }else if(t<8.65){
 shape(c,806,318,451,1116,26,'#904932','#200f27',16)
 shape(c,762,180,505,556,53,'#e7a74f','#230f25',17)
 let h=u(7.46,7.99)-.51*u(8.13,8.52);shoe(36+377*h,1375,1.22)
 if(t>7.93)zap(c,802,1269,1.2*sin(PI*u(7.93,8.65)))
 }else if(t<11.68){
 let hop=abs(sin(t*9))
 B(495+80*sin(t*4),1702-hop*110,1110,'ouch','panic',{tilt:.13*sin(t*6)})
 fee(c,540,284,1+Math.floor(6*u(8.71,10.55)),1.25,t-8.67)
 }else if(t<13.46||t>=38.58&&t<42.05){
 let app=t>30
 c.translate(540,950);c.rotate(-.07+.13*p)
 shape(c,-408,-697,816,1394,115,'#292632','#171120',16)
 shape(c,-380,-660,760,1320,97,app?'#182748':'#fff8e4')
 shape(c,-113,-628,226,42,21,'#060917')
 text(c,app?'SYSTEM':'MEIN KONTO',0,-442,83,app?'#7cedff':'#38304a')
 if(!app){
 fee(c,0,-184,7,1.22)
 for(let i=0;i<4;i++){line(c,-302,19+i*94,307,19+i*94,'#deb797',5);text(c,'Fluch',-182,68+i*94,47,'#473247');text(c,'−1,00 €',182,68+i*94,48,'#d01d36')}
 }else{
 let h=u(38.77,39.99)
 text(c,'UPDATE',0,-229,117,'#fff')
 shape(c,-313,-94,626,70,35,'#0d1127');shape(c,-307,-88,57+551*h,58,27,'#58efb9')
 text(c,Math.floor(h*100)+' %',0,72,65,'#8effd3')
 if(h>=1){text(c,'KONTEXT',0,222,79,'white');text(c,'ERKANNT',0,316,78,'#ffc540')}
 }
 }else if(t<14.2){
 B(521,2195,1670,'stunned','idle');fee(c,528,314,8,1.18,t-13.46)
 }else if(t<17.18||t>=19.17&&t<20.79){
 if(t<17.18){
 let h=u(14.86,16.33);for(let i=0;i<5;i++){let f=((raw*1.52+i*.2)%1)**2; for(let side of [-1,1])line(c,540+side*380*f,887+1090*f,540+side*442*f,887+1268*f,'#fff8c0',2+21*f)}
 auto(c,1370-837*h,1625-306*h,1.36-.58*h)
 shape(c,-90,1620,1260,470,240,'#c32427')
 shape(c,42,1488,364,118,60,'#2d2541')
 }else{
 auto(c,560,1625,1.21+.25*p)
 let x=916-195*p;for(let i=0;i<3;i++){let a=raw*4+i*.5;line(c,850+i*22,1130-46*sin(a),886+i*27,1042-66*sin(a),'#ffd647',15)}
 orb(c,859,1262,123+11*sin(t*15),'#ffffff00',14,'#ffd435')
 text(c,'?!',x,610,231,'#ffec36',21)
 }
 }else if(t<23.25){
 for(let i of [0,1])line(c,i?1030:50,-40,i?1123:-43,1610,'#2a233e',108)
 B(540,2073,1523,t<18.84?'smile':t<19.17?'annoyed':'panic',t<19?'idle':'panic',{tilt:.027*sin(t*16)})
 wheel()
 fee(c,540,321,Math.floor(86*u(20.8,21.88)),1.19,t-20.8)
 }else if(t<27.28){
 let h=t<25.56?868+69*p:1412+100*p,x=t<25.56?531+61*q:520,y=t<25.56?1595:1838
 if(t<25.56){extra(c,106+70*p,1389,498,t,1);extra(c,896-83*p,1481,548,t,2)}
 extra(c,x,y,h,t,3)
 shape(c,x-.148*h,y-.55*h,.296*h,.294*h,21,'#ffde20')
 shape(c,x+.052*h,y-.493*h,h*.072,h*.073,5,'#232132')
 let a1=.81*u(24.26,25.39)
 line(c,x+109,y-.51*h,x+205+170*a1,y-.26*h-362*a1,'#151326',65)
 line(c,x+109,y-.51*h,x+205+170*a1,y-.26*h-362*a1,'#ffdfb4',48)
 if(t>=24.2){let z=y-.616*h;line(c,x,z,x-108,z+45,'#241738',41);orb(c,x-114,z+45,37,'#38394e',6);if(t<25.42)zap(c,x-134,z+43,.48)}
 let bx=241+125*p,by=1586-144*sin(PI*p)
 orb(c,bx,by,118,'#fff',8);for(let m=0;m<5;m++){let a=m*PI*.4+t*4;orb(c,bx+83*sin(a),by+83*cos(a),27,'#211934')}orb(c,bx,by,34,'#251d31')
 if(t>=25.56)text(c,'ELFMETER!',540,257,131,'#ffdd2b',18)
 }else if(t<30.13){
 for(let i=0;i<15;i++){
 let row=Math.floor(i/5),x=114+i%5*209+row*9,y=918+418*row-48*abs(sin(9*t+i))
 extra(c,x,y,582+row*52,t,i)
 fee(c,x,y-642-row*52,7+i*13,.43,t-27.34-i*.079)}
 if(t>29.11){c.rotate(-.06);text(c,'PLEITE!',479,1137,195,'#ffe733',25)}
 }else if(t<35.97){
 if(t<33.28){
 B(211,1652,917,'curious','point')
 F(751-96*p,1685,1097,'smile')
 let v=u(31.99,32.33);glow(c,668,341,324,'#ffce32aa')
 if(v){zap(c,668,341,v);orb(c,668,341,79*v,'#ffed59',7);shape(c,629,403,78,59,15,'#87809b')}
 }else{
 F(462,1940,1588,'talk');spud(c,817,1171-144*u(34.56,35.6),1.42,.34*sin(t*4))}
 brick(c,757,1735,.94)
 }else if(t<38.58){
 let n=t<36.83?0:t<37.51?1:2
 c.translate(540,915);let h=1+.135*n+.05*sin(17*t);c.scale(h,h);c.translate(-540,-915)
 F(519,1780-76*abs(sin(t*8)),1310,'ride')
 for(let i=0;i<=n;i++)spud(c,262+272*i,447+68*sin(t*8+i),1.1,t*3+i)
 brick(c,575,1761,1.24)
 }else if(t<43.28){
 F(512,1949,1435,'shock');fee(c,540,292,3,1.29,t-42.08)
 for(let i=0;i<3;i++)spud(c,166+378*i,1269+1092*u(42.12+i*.07,43.16),.73,i+t*4)
 }else if(t<46.81){
 granny(c,530,1710,1130+116*p,t,'smile');fee(c,540,307,0,1.22,t-43.98)
 }else if(t<49.72){
 c.save();c.translate(787,1704);c.rotate(.06+.096*u(48.5,49.68))
 shape(c,-224,-1232,448,1232,12,'#8a482f')
 shape(c,-194,-1194,385,1152,9,'#ffcb83')
 for(let i=0;i<4;i++)line(c,-188,-1002+218*i,178,-1002+218*i,'#934320',21)
 c.rotate(.33*u(48.4,49.64));shape(c,-226,-1220,214,1193,12,'#dc8851');orb(c,-51,-637,24,'#ffe139',6);c.restore()
 granny(c,286,1662,1116,t,t<48.55?'idle':'shock')
 shape(c,38,1462,928,278,12,'#d09556');shape(c,107,1524,330,147,10,'#1357a4');oval(c,272,1598,141,60,'#ffd32a',0);text(c,'IKEA',272,1603,76,'#1357a4')
 for(let i=0;i<5;i++){line(c,573+i*64,1540,566+i*64,1624,'#291c2a',15);line(c,552+i*64,1541,594+i*64,1541,'#251b34',20)}
 }else if(t<52.3){
 let h=u(49.72,52.3);c.translate(540,1100);c.scale(1.26-.52*h,1.26-.52*h);c.translate(-540,-1100)
 shape(c,100,863,880,906,8,'#ffcc8a')
 c.beginPath();c.moveTo(-44,903);c.lineTo(540,456);c.lineTo(1124,903);c.closePath();c.fillStyle='#af3e28';c.fill();c.strokeStyle='#241630';c.lineWidth=20;c.stroke()
 for(let x of [165,681]){shape(c,x,1007,237,366,14,'#663343');shape(c,x+20,1027,197,326,0,'#ffed88');line(c,x+118,1030,x+118,1348,'#632638',17)}
 shape(c,405,1200,270,564,16,'#753c28');orb(c,625,1483,21,'#efba41')
 for(let i=0;i<8;i++){let f=(i*.215+t*1.1)%1;text(c,['#','!','*','%'][i%4],530+f*468*sin(i*7),1197-f*821,59+60*f,'#ffdc2f',12)}
 fee(c,540,573,Math.round(1847*u(49.76,50.96)),1.17,t-49.72)
 }else if(t<55.24){
 B(529,1730,1185+72*p,t<54.55?'curious':'sly',t<54.55?'shrug':'point');fee(c,540,303,'−??? €',1.14)
 }else{
 let l=u(55.57,56.35)*(1-u(57.16,57.88))
 B(278,1688,1077,t<55.78?'smile':t<57.32?'shocked':'laugh','listen',{listen:l*.76})
 let bark=t<55.72
 W(745,1688-58*sin(PI*u(55.28,55.76)),313,bark?'bark':'sulky',bark?'bark':'idle',true)
 if(bark)text(c,'Wuff!',731,1091,121,'#ffe034',16)
 fee(c,804,684,1,.95,t-55.76)
 }
 c.restore();front()
 c.save();c.globalCompositeOperation='screen'
 glow(c,140+85*sin(t*.71),244,sunset?695:605,sunset?'#ffa23d44':'#fff5b74c')
 for(let m=0;m<21;m++){let xx=(m*457+65*sin(1.7*m+t*.76)+1300)%1260-95,yy=1910-(m*337+t*25)%1910
 orb(c,xx,yy,1.5+m%4,'#fff0bb66')}
 c.restore()
 let v=c.createRadialGradient(515,852,413,540,910,1150);v.addColorStop(0,'#1d0a2600');v.addColorStop(1,'#150c315b');c.fillStyle=v;c.fillRect(0,0,1080,1920)
 for(let at of [2,5.3,6.26,14.2,23.25,30.13,43.28,49.72])if(abs(t-at)<.087){c.fillStyle='rgba(255,249,217,'+(1-abs(t-at)/.087)**2+')';c.fillRect(0,0,1080,1920)}
 c.restore()
}
