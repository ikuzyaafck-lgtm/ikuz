import {city} from './city'
import {cafe} from './cafe'
import {fair} from './fair'
import {PerspectiveCamera, Vector3} from 'three'
import {bruno,wurst} from './actors'
import {felix,granny,extra} from './friends'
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
function subtitle(c,t){
 let g=captions.find((e,i)=>t>=e.start-.012 && t<min(captions[i+1]?.start-.012||90,e.end+.065));if(!g)return
 c.save();c.translate(540,t>54.8||t>=44.12&&t<46.09?1235:1430);c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';c.font='900 77px Montserrat,sans-serif'
 let L=g.list,ws=L.map(w=>c.measureText(w.word).width),width=ws.reduce((a,b)=>a+b,0)+22*(L.length-1)
 let s=min(1,900/width)*(.966+.034*smooth((t-g.start+.02)/.08));c.scale(s,s)
 let x=-width/2
 L.forEach((w,i)=>{
 let lit=smooth((t-w.a+.036)/.064)*(1-smooth((t-(L[i+1]?.a||g.end+.05)+.036)/.064))
 c.shadowColor='rgba(0,0,0,.7)';c.shadowOffsetY=5;c.shadowBlur=6;c.lineWidth=15;c.strokeStyle='#120f1b';c.strokeText(w.word,x,0)
 c.shadowOffsetY=0;c.shadowBlur=24*lit;c.shadowColor='red';c.strokeStyle='rgba(255,24,16,'+lit+')';c.lineWidth=12;c.strokeText(w.word,x,0);c.strokeText(w.word,x,0)
 c.shadowBlur=0;c.fillStyle="rgb(255,"+Math.round(255-204*lit)+","+Math.round(255-217*lit)+")";c.strokeStyle=c.fillStyle;c.lineWidth=7;c.strokeStyle="#170f1b";c.strokeText(w.word,x,0);c.strokeStyle=c.fillStyle;c.lineWidth=2;c.strokeText(w.word,x,0);c.fillText(w.word,x,0);x+=ws[i]+22})
 c.restore()}
function layer(c,kind,j,blur){
 const key=kind+j+'-'+blur;let a=cache.get(key)
 if(!a){
 a=document.createElement('canvas');a.width=1440;a.height=2240;let ctx=a.getContext('2d')
 if(blur){
 let raw=layer(null,kind,j,0);ctx.filter='blur('+blur+'px)';ctx.drawImage(raw,0,0)
 }else (['cycle','glass','backerei'].includes(kind)?city:['lane','cafe'].includes(kind)?cafe:fair)(ctx,kind,j)
 if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,a)}
 if(!c)return a;c.drawImage(a,-720,-1120)
}
import {boss,athlete,oma,washer,rich} from './special'
function orb(c,x,y,r,color,w=0,k='#1e1522'){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffb05400');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function oval(c,x,y,w,h,col,l=6){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=col;c.fill();if(l){c.lineWidth=l;c.strokeStyle='#171221';c.stroke()}}
function line(c,x,y,X,Y,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
export function sign(c,x,y,s,w,age=2){
 if(age<0)return
 c.save();c.translate(x,y+7*sin(age*4));let r=w*(.1+.9*smooth(age/.14))*(1+.21*sin(age*21)*Math.exp(-age*5));c.scale(r,r)
 let a=max(160,s.length*36+40)
 c.shadowColor='#ff2828';c.shadowBlur=28;shape(c,-a,-78,2*a,156,35,'#c80b25','#411224',10);c.shadowBlur=0
 shape(c,0-23,54,46,46,12,'#d50c24','#511224',0)
 shape(c,-a+9,-70,2*a-18,140,26,'#e01226','#ff8a71',5)
 text(c,s,0,4,94,'white',5,'#8e0b26',2*a-44);c.restore()}
export function bird(c,x,y,s,t,tag=0,flip=false,shock=false){
 c.save();c.translate(x,y);c.scale(flip?-s:s,s)
 for(let i of [-1,1]){line(c,i*52,-49,i*52,-10,'#19152d',21);line(c,i*52,-49,i*52,-10,'#ef726a',11);oval(c,i*52-8,-10,32,10,'#fb8775',5)}
 c.translate(0,4*sin(4*t));c.rotate(.028*sin(t*4))
 c.save();c.translate(92,-92);c.rotate(-.43+.08*sin(4*t));shape(c,0,-12,146,42,21,'#46507b');c.restore()
 oval(c,0,-116,161,110,'#8993bf',7);oval(c,-26,-108,113,82,'#c1d0e7',0)
 oval(c,80,-125,92,60,'#56628b');for(let i=0;i<2;i++)line(c,82+28*i,-97,103+28*i,-148,'#20223c',11)
 c.translate(-43,-232+6*sin(5*t));c.rotate(.06*sin(3*t))
 oval(c,0,30,111,105,'#693e92');oval(c,0,15,111,92,'#219992',0);oval(c,0,-12,115,91,'#596287')
 oval(c,-24,-39,78,43,'#737fa7',0)
 for(let i of [-1,1]){
 let a=i*41-20
 oval(c,a,-12,39,shock?49:38,'#fffdf3',5);orb(c,a-9+7*sin(2*t),-8,shock?5:10,'#19142b')
 if(!shock)line(c,a-36,-34+13*i,a+36,-34-13*i,'#171221',12)}
 c.beginPath();c.moveTo(-26,12);c.lineTo(-91,37);c.lineTo(-22,53);c.lineTo(3,29);c.closePath();c.fillStyle='#ffae28';c.fill();c.strokeStyle='#171221';c.lineWidth=6;c.stroke()
 if(tag){c.scale(tag,tag);shape(c,-109,75,218,58,14,'#ffc636');text(c,'GÜNTHER',0,107,39,'#22132b',0,'',199)}
 c.restore()}
function cup(c,x,y,s=1,angle=0){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle)
 oval(c,52,-43,32,25,'#fff6dc');shape(c,-55,-95,110,95,24,'#fff7e2');oval(c,0,-91,55,14,'#64332a');orb(c,0,-45,16,'#ed5a44');c.restore()}
function table(c){
 shape(c,470,1300,140,660,20,'#5d3440')
 oval(c,540,1312,695,200,'#743932',12);oval(c,540,1260,695,202,'#cc7440',12);oval(c,540,1255,662,181,'#f3ab60',4)
 for(let x of [147,925]){oval(c,x,1282,114,37,'#fff6cb');cup(c,x,1281,1.26)}
 for(let i=1;i<11;i++)orb(c,310+i*38,1320+44*sin(i*7),6+i%3,'#ffde8d',3)}
const shots=[
[0,'cafe',1.22,-.4,64,5],[2,'backerei',1.05,.09,105,0],[4.55,'backerei',1.32,.19,-130,6],[7.12,'cycle',1.09,.12,100,1],[9.4,'cycle',1.18,-.21,-175,3],[11.83,'fair',1.09,.16,99,0],[14.45,'fair',1.32,.21,131,5],[16.29,'plaza',1.05,.09,124,0],[18.97,'plaza',1.24,.17,-103,5],[21.21,'plaza',1.46,.21,130,10],[23.16,'glass',1.05,.09,-119,0],[26.88,'glass',1.21,.19,80,3],[29.7,'glass',1.11,-.16,128,1],[32,'arcade',1.12,-.19,145,1],[34.42,'lane',1.09,.14,90,0],[36.83,'cafe',1.1,.15,-102,1],[38.96,'cafe',1.2,.1,125,4],[41.72,'cafe',1.39,.14,120,9],[42.86,'cafe',1.33,.12,-86,7],[44.12,'cafe',1.13,-.17,110,2],[46.09,'cafe',1.25,.25,140,6],[49.94,'cafe',1.1,-.15,-100,1],[51.45,'lane',1.13,.14,142,3],[54.8,'lane',1.08,-.09,-96,2],[59.81,'lane']] as any
export function paint(c,t,clean=false){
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
 let sunset=['lane','cafe'].includes(k)
 const halo=(x,y,h)=>{c.save();c.globalCompositeOperation='screen';glow(c,x-h*.18,y-h*.78,h*.47,sunset?'#ff962e64':'#fffcc94c');c.restore()}
 function B(x,y,h,face,pose='idle',o={}){
 shadow(c,x,y,.3*h);halo(x,y,h);bruno(c,x,y,h,t,{pose,face,...o})}
 function W(x,y,h,face='happy',pose='idle',flip=false){shadow(c,x,y,h);wurst(c,x,y,h,t,{face,pose,flip})}
 function F(x,y,h,e='smile'){shadow(c,x,y,.3*h);halo(x,y,h);felix(c,x,y,h,t,e)}
 function P(x,y,h,tag=0,flip=false,shock=false){shadow(c,x,y,h*196);bird(c,x,y,h,t,tag,flip,shock)}
 c.save();let sc=1+.065*q;c.translate(540-28*q,940);c.scale(sc,sc);c.translate(-540,-940)
 if(t<.87){
 let s=1-.69*u(.25,.87)
 c.translate(540,860);c.scale(s,s);orb(c,0,0,4300,'#616d95');orb(c,0,0,1008,'#fffceb',80)
 orb(c,0,0,695,'#e18925',47);orb(c,0,0,592,'#171627')
 c.save();c.beginPath();c.arc(0,0,584,0,7);c.clip();B(0,1470+120*p,1940,'shocked','panic');c.restore()
 orb(c,-332,-382,120,'#ffffffc0');orb(c,-165,-483,43,'white')
 line(c,-1030,-900,880,-527,'#151326',165)
 }else if(t<2||t>=36.83&&t<41.72||t>=49.94&&t<51.45){
 let reveal=t>=49.94, intro=t<2
 B(229,1760,1130,intro?'scared':t<39.91?'worried':'shocked',reveal?'shrug':'idle',{tilt:.045*sin(3*t)})
 F(855,1750,1110,intro||reveal?'shock':'talk')
 table(c)
 let h=intro||reveal?1:1-u(39.35,40.13)
 c.save();c.beginPath();c.rect(-100,0,1300,1280);c.clip()
 let x=532+52*u(50.4,51.25)
 if(h<1||intro||reveal)P(x,1240+(intro||reveal?0:h*530),1.02,reveal?1:0,false,reveal)
 c.restore()
 if(reveal)sign(c,x,699,'BRUNO',.66)
 if(intro){let X=-170+1450*r(.86,2);c.translate(X,1540-80*abs(sin(t*10)));c.rotate(t*8);for(let n=0;n<11;n++){c.rotate(.86);oval(c,0,0,96,44,'#ffd56b09',4)}}
 }else if(t<7.12){
 for(let i=0;i<4;i++){let x=[135,316,752,946][i]+48*q,h=548+i%2*130;extra(c,x,1460,h,t,i);sign(c,x,1190-h-i%2*34,['KAFFEE','BIENEN','CHEF','MONTAG'][i],.4,t-3.68-i*.48)}
 let z=t<4.55?710+340*p:1180+142*p
 B(535,1710,z,t<4.33?'grin':t<5.68?'curious':'shocked',t<4.55?'walk':'point')
 if(t>=4.55)cup(c,535+.33*z,1710-.59*z,1.31,-.1+.14*sin(t*4))
 }else if(t<11.83){
 let X=t<9.4?230+305*u(7.1,8.92):128-275*u(10.73,11.74),Y=1430
 c.save();c.translate(X,Y)
 extra(c,0,20,882,t,3)
 for(let i of [-1,1]){c.save();c.translate(i*248,0);c.rotate(t<9.4?t*3:-t);orb(c,0,0,162,'#ffffff32',24);for(let j=0;j<12;j++){c.rotate(PI/6);line(c,0,0,0,155,'#363642',4)}c.restore()}
 for(let [x,y,a,b] of [[-248,0,-94,-260],[-94,-260,0,0],[0,0,-248,0],[0,0,183,-250],[-94,-260,183,-250],[248,0,160,-350],[160,-350,238,-350]]){line(c,x,y,a,b,'#1c1424',31);line(c,x,y,a,b,'#ffb71c',17)}
 orb(c,0,0,38,'#283344',7);sign(c,0,-997,'AUTO',.95,t>9.4?-1:t-8.51);c.restore()
 if(t>9.14){
 let x=1440-853*u(9.14,9.94)+86*u(10.94,11.82)
 c.save();c.translate(x,0)
 shape(c,-320,705,687,712,189,'#ec442a');shape(c,-285,746,614,449,138,'#91dbe9')
 extra(c,0,1480,727,t,4)
 for(let i of [-1,1])shape(c,i*288-66,1300,132,339,52,'#20202d')
 shape(c,-405,1130,810,391,125,'#ef4226');shape(c,-183,1312,366,108,33,'#20243a')
 for(let i of [-1,1]){orb(c,i*285,1276,67,'#fff7ac',10);glow(c,i*285,1276,146,'#ffef9399')}
 sign(c,-72,536,'RADFAHRER',.93,t-10.86);c.restore()}
 }else if(t<16.29){
 let x=t<14.45?500+55*q:335,h=t<14.45?961+105*p:1250
 shadow(c,x,1680,368);oma(c,x,1680,h,.28+.045*sin(t*5))
 sign(c,x,1480-h,'ACHTERBAHN',t<14.45?1:.75,t-13.41)
 let s=u(14.55,15.48)
 if(s){c.translate(679,1080+580*(1-s));c.rotate(-.21+.04*sin(t*4));c.scale(s,s);shape(c,-291,-151,582,302,23,'#ffd04c');shape(c,-272,-132,544,264,17,'#fff1c6','#b33325',5);text(c,'ZAHNBRECHER',0,-76,54,'#bd1525');text(c,'1 × FAHRT',0,-4,75,'#1c1732');for(let i=-19;i<=19;i++)line(c,i*11,54,i*11,103,'#18122c',3+(i*i)%6)}
 }else if(t<21.21){
 let x=t<18.97?675-130*p:491
 F(x,1640,t<18.97?883+90*p:1090,t<20.44?'smile':'shock')
 sign(c,x,425,'TAUBE',1.14,t-20.28)
 for(let i=0;i<9;i++)orb(c,655+210*sin(i*8),1220+(i*73+325*t)%453,10,'#ffc554',3)
 for(let i=0;i<4;i++)P(92+294*i+40*sin(i+t*2),1689+52*sin(i*4),i===2?.99:.53,0,i<2)
 }else if(t<23.16){
 P(588,1550,3.05+.31*p,0,t<21.68)
 }else if(t<29.7){
 let x=670-135*u(25.24,27.23),s=1015+203*u(25.24,27.23)
 B(x,1734,s,t<25.38?'laugh':t<28.48?'curious':'stunned',t<25.38?'walk':'idle',{flip:true,tilt:.09*sin(t*10)*(1-u(24.6,25.58))})
 c.fillStyle='#73bdea2c';c.fillRect(0,0,1080,1920)
 line(c,1140,281,812,1593,'#ffffff5d',41);line(c,1162,363,834,1675,'#ffffff4d',15)
 B(128-594*u(25.34,27.48),2358,1716,'laugh','idle',{tilt:-.04})
 sign(c,x,359,'FELIX',1.22,t-28.68)
 }else if(t<32){
 F(846-105*p,1640,900,'smile')
 B(389-214*u(30.1,31.54),1710,1150,'scared','panic',{tilt:-.12})
 let v=u(30,31.93);cup(c,612-278*v,972-642*sin(PI*v)+881*v,1.26,v*11)
 sign(c,349-106*p,391,'FELIX',.86)
 }else if(t<34.42){
 F(913-305*p,1385,644,'talk')
 B(699-615*p,1716,1068+212*p,'worried','walk',{flip:true,tilt:-.16})
 }else if(t<36.83){
 B(336+65*p,1750,1180,'think','phone')
 let y=327-32*p
 shape(c,147,y,802,228,59,'#effff4');text(c,'FELIX',546,y+65,54,'#00876f');text(c,'Kaffee? ☕',535,y+152,75,'#262438')
 }else if(t<42.86){
 table(c);P(566,1324,2.77+.12*p,u(41.8,41.98))
 }else if(t<44.12){
 B(506,2200,1890,'shocked','point',{tilt:-.04})
 }else if(t<46.09){
 B(296,1662,1134,'curious','point')
 W(780,1630,313,'listening','idle',true);sign(c,777,1040,'???',.84,t-44.76)
 }else if(t<49.94){
 let y=1286+187*u(46.43,48.02)
 table(c);P(560,y,2.43,1,false,t>49.53)
 sign(c,546,411,'BRUNO',1.4,t-49.53)
 }else if(t<54.8){
 B(527,1783,1250+95*p,t<53.35?'curious':'grin',t<53.35?'shrug':'wave')
 sign(c,544,280,'???',1.18,t-51.49)
 }else{
 let l=u(55.06,55.76)*(1-u(56.24,56.94))
 B(269,1714,1064,t<56.8?'curious':'laugh','listen',{listen:l*.76})
 let bark=t<55.32
 W(769,1683-43*sin(PI*u(54.9,55.3)),321,bark?'bark':t>57.83?'sulky':'listening',bark?'bark':'idle',true)
 if(bark)text(c,'Wuff!',780,1136,101,'#ffe450',15)
 sign(c,732,1010,'TIERARZT',.75,t-57.96)
 }
 c.restore();front()
 c.save();c.globalCompositeOperation='screen'
 glow(c,140+85*sin(t*.71),244,sunset?695:605,sunset?'#ffa23d44':'#fff5b74c')
 for(let m=0;m<21;m++){let xx=(m*457+65*sin(1.7*m+t*.76)+1300)%1260-95,yy=1910-(m*337+t*25)%1910
 orb(c,xx,yy,1.5+m%4,'#fff0bb66')}
 c.restore()
 let v=c.createRadialGradient(515,852,413,540,910,1150);v.addColorStop(0,'#1d0a2600');v.addColorStop(1,'#150c315b');c.fillStyle=v;c.fillRect(0,0,1080,1920)
 if(!clean)subtitle(c,t)
 for(let at of [2,13.4,21.96,35.19,48.83,56.92,63.22,69.03,80.83])if(abs(t-at)<.122){c.fillStyle='rgba(255,249,217,'+(1-abs(t-at)/.122)**2+')';c.fillRect(0,0,1080,1920)}
 if(t>59.09){c.fillStyle='rgba(0,0,0,'+u(59.09,59.75)+')';c.fillRect(0,0,1080,1920)}c.restore()
}
