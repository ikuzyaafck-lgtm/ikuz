import {city} from './core/city'
import {cafe} from './core/cafe'
import {fair} from './core/fair'
import {PerspectiveCamera, Vector3} from 'three'
import {bruno,wurst} from './core/actors'
import {felix,granny,extra} from './core/friends'
import {oma} from './core/special'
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
 }else if(['pier','cable','board','roof'].includes(kind))newWorld(ctx,kind,j);else (['cycle','glass','backerei'].includes(kind)?city:['lane','cafe'].includes(kind)?cafe:fair)(ctx,kind,j)
 if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,a)}
 if(!c)return a;c.drawImage(a,-720,-1120)
}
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
function newWorld(c,k,j){
 c.save();c.lineJoin='round';c.lineCap='round'
 const ink='#1d1830',night=k==='roof',board=k==='board',cable=k==='cable'
 function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function poly(f,w,...v){c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}}
 if(board){
 if(!j){
 shape(c,-50,-50,1540,2340,8,'#492135')
 for(let i=0;i<60;i++)for(let m=0;m<35;m++)orb(c,19+42*m,39*i,3,'#fec67965')
 for(let i=0;i<19;i++){let x=i%2?1245:205,y=(i*347)%2240;c.save();c.translate(x,y);c.rotate(.65*sin(i));shape(c,-129,-154,258,308,4,'#ffecce');shape(c,-110,-141,220,203,2,'#64517b');for(let m=0;m<5;m++)line(c,-99,91+m*9,67,91+m*9,ink,3);orb(c,3,-125,15,'#ed4d48',5);c.restore()}
 for(let i=0;i<17;i++)line(c,184+97*sin(i),i*142,1264+100*sin(i*7),2071-i*95,'#d34250',6)
 c.fillStyle='#180d28b6';c.fillRect(0,0,1440,2240);glow(c,745,937,885,'#ff874586')
 }
 c.restore();return}
 if(!j){
 shape(c,0,0,1440,2240,0,night?grad(0,1250,'#181b50','#632d7b','#f4666a','#ffc878'):cable?grad(0,1210,'#d25f70','#ffb46f','#fffad5'):grad(0,1074,'#328cd3','#4ed4ef','#ffe9b0'))
 let X=night?408:1036
 glow(c,X,566,460,'#ffffbca0');orb(c,X,566,132,'#fff6b8')
 for(let i=0;i<70;i++)if(night)orb(c,i*259%1440,i*331%743,2+i%4,'#fff4d6')
 else if(i<11)for(let l=0;l<4;l++)oval(c,i*253%1440+52*l,i*259%724+84,80,40+29*sin(l),'#fffce7c9',0)
 for(let row=0;row<2;row++)for(let i=0;i<15;i++){
 let x=i*109,y=1138-(night||cable?560:260)*abs(cos(i*537+row*2))+row*173
 shape(c,x,y,120,1430-y,10,row?'#5c526b':'#756893')
 for(let w=0;w<3;w++)for(let z=y+25;z<1372;z+=52)shape(c,x+w*35+15,z,19,29,1,cos(z*2+i*w)>.12?'#ffc972':'#323354',ink,0)}
 if(!night&&!cable){
 shape(c,0,1144,1440,1096,0,grad(1144,805,'#2079b7','#3db6c6','#aedbce'))
 for(let i=0;i<300;i++){let x=i*181%1440,y=1162+i*31%960;line(c,x,y,x+56*cos(i),y,'#e0ffff77',5)}
 } }
 if(j===1){
 if(cable){
 for(let dy of [0,95])line(c,-30,195+dy,1510,479+dy,ink,19)
 for(let x of [324,1194]){let y=213+x*.184;line(c,x,y,x,y+210,ink,23);shape(c,x-159,y+154,318,262,76,'#e62c36')
 for(let i of [-1,0,1])shape(c,x+i*93-42,y+180,84,143,23,'#72bedd')
 line(c,x-116,y+353,x+116,y+353,'#ffcc7b',12)}
 }else if(!night){
 poly('#ffefc2',10,170,1210,295,583,447,583,574,1210)
 for(let z=0;z<3;z++){let y=603+203*z,d=z*40;poly('#e94c40',5,288-d,y,450+d,y,471+d,y+99,268-d,y+99)}
 shape(c,245,449,244,154,8,'#f8bc54');shape(c,187,571,366,52,5,'#73354b')
 poly('#cb2634',8,190,453,368,311,554,453);line(c,369,320,369,182,ink,8);poly('#ef3647',5,371,190,506,222,371,254)
 orb(c,371,512,44,'#fff9b8',6);glow(c,371,512,173,'#fff8b6aa')
 for(let x of [936,1199]){poly('#faf1cf',5,x,1216,x,841,x+118,1216);poly('#ff9466',6,x-126,1216,x-16,979,x-16,1216);poly('#143962',5,x-176,1229,x+141,1229,x+106,1281,x-138,1281)}
 }
 shape(c,0,1520,1440,720,3,night?'#635077':'#cb855f')
 for(let i=0;i<19;i++)line(c,27+i*81,1520,(i-9)*207+720,2240,ink,7)
 for(let x=0;x<1540;x+=154){line(c,x,1224,x,1516,ink,22);line(c,x,1224,x,1516,'#ab6854',11)}
 for(let y of [1220,1451]){line(c,0,y,1440,y,ink,39);line(c,0,y,1440,y,'#f7be76',26)}
 if(night)for(let i=0;i<24;i++){let x=i*67;line(c,x,80,x,302+80*sin(i*.36),ink,4);orb(c,x,322+80*sin(i*.36),20,'#fff5b2',3);glow(c,x,322+80*sin(i*.36),90,'#ffd265aa')}
 }
 c.restore()
}
const shots=[
[0,'glass',1.22,.21,105,6],[1.68,'roof',1.21,.19,-83,3],[3.32,'roof',1.12,-.17,66,2],[5.98,'arcade',1.07,.12,115,1],
[8.47,'arcade',1.26,.15,-85,4],[10.48,'cycle',1.09,.12,100,1],[12.79,'cycle',1.18,-.21,-175,3],[15.44,'fair',1.09,.16,99,0],[17.78,'fair',1.32,.21,131,5],
[19.57,'pier',1.05,.09,124,0],[22.07,'pier',1.24,.17,-103,5],[23.97,'pier',1.46,.21,130,9],
[25.83,'glass',1.05,.09,-119,0],[29.21,'glass',1.21,.19,80,3],[31.66,'pier',1.11,-.16,128,1],
[33.38,'cable',1.12,-.19,145,1],[35.33,'lane',1.09,.14,90,0],[37.85,'cafe',1.1,.15,-102,1],[40.38,'cafe',1.2,.1,125,4],[42.24,'cafe',1.39,.14,120,9],
[43.55,'cafe',1.33,.12,-86,7],[44.7,'cafe',1.13,-.17,110,2],[46.65,'cafe',1.25,.25,140,6],
[50.22,'board',1.1,.15,-90,1],[55.83,'roof',1.13,.14,142,3],[59.04,'roof',1.08,-.09,-96,2],[70,'roof']] as any
export function draw(c,t){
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
 let sunset=['lane','cafe','roof','board'].includes(k)
 const halo=(x,y,h)=>{c.save();c.globalCompositeOperation='screen';glow(c,x-h*.18,y-h*.78,h*.47,sunset?'#ff962e64':'#fffcc94c');c.restore()}
 function B(x,y,h,face,pose='idle',o={}){
 shadow(c,x,y,.3*h);halo(x,y,h);bruno(c,x,y,h,t,{pose,face,...o})}
 function W(x,y,h,face='happy',pose='idle',flip=false){shadow(c,x,y,h);wurst(c,x,y,h,t,{face,pose,flip})}
 function F(x,y,h,e='smile'){shadow(c,x,y,.3*h);halo(x,y,h);felix(c,x,y,h,t,e)}
 function P(x,y,h,tag=0,flip=false,shock=false){shadow(c,x,y,h*196);bird(c,x,y,h,t,tag,flip,shock)}
 c.save();let sc=1+.065*q;c.translate(540-28*q,940);c.scale(sc,sc);c.translate(-540,-940)
 if(t<1.68){
 let h=1210+480*u(.12,1.58);B(516,1702+(h-1210)*.81,h,t<.31?'worried':'shocked','idle',{tilt:-.047})
 c.fillStyle='#73bdea22';c.fillRect(0,0,1080,1920)
 line(c,1140,281,812,1593,'#ffffff8d',41);line(c,1162,363,834,1675,'#ffffffbd',15)
 sign(c,523,264,'???',1.33,t+.09)
 }else if(t<3.32){
 glow(c,540,799,720,'#ff453943')
 c.save();c.filter='brightness(0.06)';F(532,2040,1580+164*p,'idle');c.restore()
 text(c,'?',531,786,320,'#fffada',20);sign(c,540,282,'GEFAHR',1.13)
 }else if(t<5.98){
 B(442,1792,1468,'worried','phone')
 let y=200+74*u(3.32,3.8);shape(c,120,y,818,198,62,'#effff4');orb(c,237,y+98,63,'#0c846c');text(c,'?',236,y+100,86)
 text(c,'Heute, 08:15',640,y+69,67,'#124f42');text(c,'Sprachanruf',638,y+137,49,'#345466')
 for(let i=0;i<3;i++){c.beginPath();c.arc(913,733,59+i*39,-1,.3);c.lineWidth=9;c.strokeStyle='#fffdba';if(t*5%3>=i)c.stroke()}
 }else if(t<10.48){
 for(let i=0;i<4;i++){let x=[128,316,752,946][i]+48*q,h=548+i%2*130;extra(c,x,1460,h,t,i);sign(c,x,1190-h-i%2*34,['KAFFEE','BIENEN','CHEF','MONTAG'][i],.4,t-6.49-i*.64)}
 let z=t<8.47?710+340*p:1180+142*p
 B(535,1710,z,t<8.14?'grin':t<9.36?'curious':'shocked',t<8.47?'walk':'point')
 if(t>=8.47)cup(c,535+.33*z,1710-.59*z,1.31,-.1+.14*sin(t*4))
 }else if(t<15.44){
 let X=t<12.79?230+305*u(10.48,12.1):128-275*u(14.24,15.42),Y=1430
 c.save();c.translate(X,Y)
 extra(c,0,20,882,t,3)
 for(let i of [-1,1]){c.save();c.translate(i*248,0);c.rotate(t<12.79?t*3:-t);orb(c,0,0,162,'#ffffff32',24);for(let j=0;j<12;j++){c.rotate(PI/6);line(c,0,0,0,155,'#363642',4)}c.restore()}
 for(let [x,y,a,b] of [[-248,0,-94,-260],[-94,-260,0,0],[0,0,-248,0],[0,0,183,-250],[-94,-260,183,-250],[248,0,160,-350],[160,-350,238,-350]]){line(c,x,y,a,b,'#1c1424',31);line(c,x,y,a,b,'#ffb71c',17)}
 orb(c,0,0,38,'#283344',7);sign(c,0,-997,'AUTO',.95,t>12.79?-1:t-11.93);c.restore()
 if(t>12.67){
 let x=1440-853*u(12.67,13.36)+86*u(14.43,15.43)
 c.save();c.translate(x,0)
 shape(c,-320,705,687,712,189,'#ec442a');shape(c,-285,746,614,449,138,'#91dbe9')
 extra(c,0,1480,727,t,4)
 for(let i of [-1,1])shape(c,i*288-66,1300,132,339,52,'#20202d')
 shape(c,-405,1130,810,391,125,'#ef4226');shape(c,-183,1312,366,108,33,'#20243a')
 for(let i of [-1,1]){orb(c,i*285,1276,67,'#fff7ac',10);glow(c,i*285,1276,146,'#ffef9399')}
 sign(c,-72,536,'RADFAHRER',.93,t-14.17);c.restore()}
 }else if(t<19.57){
 let x=t<17.78?500+55*q:335,h=t<17.78?961+105*p:1250
 shadow(c,x,1680,368);oma(c,x,1680,h,.28+.045*sin(t*5))
 sign(c,x,1480-h,'ACHTERBAHN',t<17.78?1:.75,t-16.79)
 let s=u(17.84,18.48)
 if(s){c.translate(679,1080+580*(1-s));c.rotate(-.21+.04*sin(t*4));c.scale(s,s);shape(c,-291,-151,582,302,23,'#ffd04c');shape(c,-272,-132,544,264,17,'#fff1c6','#b33325',5);text(c,'ZAHNBRECHER',0,-76,54,'#bd1525');text(c,'1 × FAHRT',0,-4,75,'#1c1732');for(let i=-19;i<=19;i++)line(c,i*11,54,i*11,103,'#18122c',3+(i*i)%6)}
 }else if(t<23.97){
 let x=t<22.07?675-130*p:491
 F(x,1640,t<22.07?883+90*p:1090,t<23.31?'smile':'shock')
 sign(c,x,425,'TAUBE',1.14,t-23.11)
 for(let i=0;i<9;i++)orb(c,655+210*sin(i*8),1220+(i*73+325*t)%453,10,'#ffc554',3)
 P(858-136*p,1644-36*abs(sin(t*6)),.98)
 }else if(t<25.83){
 P(588,1400,2.7+.31*p,0,t<24.34)
 }else if(t<31.66){
 let x=670-135*u(27.27,29.4),s=1015+203*u(27.27,29.4)
 B(x,1734,s,t<27.27?'laugh':t<30.52?'curious':'stunned',t<27.27?'walk':'idle',{flip:true,tilt:.09*sin(t*10)*(1-u(26.56,27.54))})
 c.fillStyle='#73bdea2c';c.fillRect(0,0,1080,1920)
 line(c,1140,281,812,1593,'#ffffff5d',41);line(c,1162,363,834,1675,'#ffffff4d',15)
 B(128-594*u(27.44,29.58),2358,1716,'laugh','idle',{tilt:-.04})
 sign(c,x,329,t<30.51?'???':'FELIX',1.22,t<30.51?t-29.14:t-30.5)
 }else if(t<33.38){
 F(846-105*p,1640,900,'smile')
 B(362-72*p,1710,1150,'scared','panic',{tilt:-.08})
 let v=u(31.86,33.36);cup(c,612-278*v,972-642*sin(PI*v)+881*v,1.26,v*11)
 sign(c,349-106*p,391,'FELIX',.86)
 }else if(t<35.33){
 F(794-254*p,1385-19*abs(sin(t*8)),650,'talk')
 P(1047-229*p,1564-48*abs(sin(t*8)),.88)
 B(505-473*p,1716,1068+212*p,'worried','walk',{flip:true,tilt:-.16})
 }else if(t<37.85){
 B(336+65*p,1750,1180,'think','phone')
 let y=327-32*p
 shape(c,147,y,802,228,59,'#effff4');text(c,'FELIX',546,y+65,54,'#00876f');text(c,'Kaffee?',535,y+152,75,'#262438')
 }else if(t<42.24){
 B(229,1760,1130,t<41?'worried':'shocked','idle',{tilt:.045*sin(3*t)})
 F(855,1750,1110,'talk')
 table(c)
 if(t<40.38){shape(c,234,281,655,170,57,'#fff3ca');text(c,'Keine Tauben!',559,374,69,'#1b2437')}
 c.save();c.beginPath();c.rect(-100,0,1300,1280);c.clip()
 if(t>40.51)P(534,1240+(1-u(40.51,41.18))*556,1.02)
 c.restore()
 }else if(t<43.55){
 table(c);P(566,1324,2.77+.12*p,u(42.32,42.69))
 }else if(t<44.7){
 B(506,2200,1890,'shocked','point',{tilt:-.04})
 }else if(t<46.65){
 B(296,1662,1134,'curious','point')
 W(780,1630,313,'listening','idle',true);sign(c,777,1040,'???',.84,t-45.24)
 }else if(t<50.22){
 let y=1256+151*u(46.7,48.25)
 table(c);P(560,y,2.34,1,false,t>49.23)
 sign(c,546,414,t<49.2?'???':'BRUNO',1.33,t<49.2?t-47.98:t-49.2)
 }else if(t<55.83){
 let pos=[[538,444],[851,1110],[224,1110]],labels=['DU','FELIX','GÜNTHER']
 for(let i=0;i<3;i++){
 let [x,y]=pos[i]
 c.save();c.translate(x,y);c.rotate(.086*sin(i*3+2))
 shape(c,-193,-201,386,463,12,'#fff9e8','#21142d',9)
 shape(c,-176,-181,352,351,3,['#e7af52','#3aabb0','#b886da'][i])
 c.save();c.beginPath();c.rect(-174,-178,348,344);c.clip()
 if(i===0)B(0,579,736,'shocked')
 if(i===1)F(0,537,683,'shock')
 if(i===2)P(19,125,.86)
 c.restore()
 text(c,labels[i],0,214,56,'#28172d')
 orb(c,0,-184,18,'#ff4a42',4)
 c.restore()}
 for(let i=0;i<3;i++){
 let [x,y]=pos[(i+1)%3],[X,Y]=pos[i],s=u([50.36,52.51,54.1][i],[51.41,53.35,55.05][i])
 if(s){let L=Math.hypot(X-x,Y-y),inset=i===1?184:246,len=(L-inset*2)*s
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));c.translate(inset,0)
 c.shadowColor='#ff2822';c.shadowBlur=23
 line(c,0,0,len,0,'#ff2839',42)
 line(c,len,0,len-47,-39,'#ff2839',42);line(c,len,0,len-47,39,'#ff2839',42)
 c.shadowBlur=0;line(c,0,0,len,0,'#ffd072',11);line(c,len,0,len-47,-39,'#ffd072',11);line(c,len,0,len-47,39,'#ffd072',11);c.restore()}
 }
 }else if(t<59.04){
 B(527,1783,1250+95*p,t<57.81?'curious':'grin',t<57.81?'shrug':'wave')
 sign(c,544,280,'???',1.18,t-55.92)
 }else{
 let l=u(59.3,59.51)*(1-u(59.73,60.33))
 B(269,1714,1064,t<60.31?'curious':'laugh','listen',{listen:l*.76})
 let bark=t>=59.17&&t<59.39
 W(769,1683-43*sin(PI*u(59.17,59.38)),321,bark?'bark':t>61.63?'sulky':'listening',bark?'bark':'idle',true)
 if(bark)text(c,'Wuff!',780,1136,101,'#ffe450',15)
 sign(c,732,856,'TIERARZT',.75,t-61.64)
 }
 c.restore();front()
 c.save();c.globalCompositeOperation='screen'
 glow(c,140+85*sin(t*.71),244,sunset?695:605,sunset?'#ffa23d44':'#fff5b74c')
 for(let m=0;m<21;m++){let xx=(m*457+65*sin(1.7*m+t*.76)+1300)%1260-95,yy=1910-(m*337+t*25)%1910
 orb(c,xx,yy,1.5+m%4,'#fff0bb66')}
 c.restore()
 let v=c.createRadialGradient(515,852,413,540,910,1150);v.addColorStop(0,'#1d0a2600');v.addColorStop(1,'#150c315b');c.fillStyle=v;c.fillRect(0,0,1080,1920)
 for(let at of [5.98,15.44,25.83,33.38,50.22,55.83])if(abs(t-at)<.122){c.fillStyle='rgba(255,249,217,'+(1-abs(t-at)/.122)**2+')';c.fillRect(0,0,1080,1920)}
 c.restore()
}
