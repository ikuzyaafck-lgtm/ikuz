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
function subtitle(c,t){
 let g=captions.find((e,i)=>t>=e.start-.012 && t<min(captions[i+1]?.start-.012||90,e.end+.065));if(!g)return
 c.save();c.translate(540,t>68.9&&t<71.65?1510:t>4.3&&t<6.1?1490:1345);c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';c.font='900 77px Montserrat,sans-serif'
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
 }else (['square','vet','berlin'].includes(kind)?town:['bed','hall'].includes(kind)?interior:['river','road','park','night'].includes(kind)?outdoor:['shop','street'].includes(kind)?shop:sets)(ctx,kind,j)
 if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,a)}
 if(!c)return a;c.drawImage(a,-720,-1120)
}
import {outdoor} from './outdoor'
import {sets} from './sets'
import {shop} from './shop'
import {boss,athlete,oma,washer,rich} from './special'
function orb(c,x,y,r,color,w=0,k='#1e1522'){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffb05400');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
const format=n=>(''+Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')
export function cash(c,x,y,v,s=1,age=1,red=false){
 if(age<0)return
 let val=typeof v==='string'?v:format(v)+' €',w=max(338,val.length*58+140)
 c.save();c.translate(x,y);let sc=s*(.38+.62*smooth(age/.088))*(1+.16*Math.exp(-age*7)*sin(20*age));c.scale(sc,sc)
 let col=red?'#ff3e42':'#65ff85'
 c.shadowColor=red?'red':'#06ec80';c.shadowBlur=23
 shape(c,-w/2,-72,w,151,40,'#15162c','#14132a',9);c.shadowBlur=0
 shape(c,-w/2+5,-68,w-10,134,34,red?'#670e21':'#053831',col,6)
 orb(c,-w/2+79,0,49,'#ffb411',5,'#c6640d');orb(c,-w/2+79,0,37,'#ffda38',4,'#fff291')
 text(c,'€',-w/2+78,4,58,'#9b4800');text(c,val,62,5,92,col,2,col,w-182);c.restore()}
function pigeon(c,x,y,s,t,fly){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(-fly*.28)
 for(let i of [-1,1])shape(c,i*15,21,9,38,5,'#ff9933','#271934',4)
 shape(c,-93,-6,84,21,7,'#48506a');orb(c,0,0,46,'#808ca5',6);orb(c,36,-32,31,'#28636e',4)
 shape(c,66,-34,27,12,6,'#ff9933','#171827',3);orb(c,46,-41,10,'white');orb(c,50,-42,5,'black')
 c.rotate(fly*(sin(t*22)*1.5+.45));shape(c,-70,-28,83,44,21,'#485572','#171827',4);c.restore()}
const shots=[
[0,'night',1.1,.18,108,0],[2,'bed',1.17,-.23,-135,4],[4.3,'bed',1.36,.21,130,9],
[6.1,'hall',1.05,.07,105,1],[8.18,'hall',1.13,-.09,-150,3],[10.49,'hall',1.27,.18,105,7],
[13.4,'river',1.12,-.15,148,1],[16.65,'office',1.19,.18,-108,4],[18.88,'road',1.14,-.2,110,1],
[21.96,'laundry',1.26,-.26,-128,5],[24.6,'laundry',1.07,.08,92,0],[27.58,'laundry',1.17,.23,80,2],[30.07,'laundry',1.43,.2,91,9],[32.31,'laundry',1.09,-.18,-89,0],
[35.19,'square',1.15,.22,144,0],[37.64,'road',1.07,-.12,-110,0],[40.16,'gym',1.13,.14,155,1],
[42.26,'train',1.32,-.47,55,0],[46.74,'train',1.12,.15,-85,2],
[48.83,'park',1.11,.16,-120,2],[51.67,'park',1.24,.17,100,6],[54.86,'park',1.34,.21,-100,8],
[56.18,'park',1.12,-.16,128,5],[59.19,'park',1.25,.18,-130,8],[61.57,'park',1.23,-.33,128,3],[63.22,'park',1.12,.14,-122,1],
[66.22,'street',1.51,-.85,50,0],[69.03,'shop',1.09,.12,-63,0],[71.65,'shop',1.23,.23,124,5],
[72.92,'river',1.12,-.14,-122,3],[75.17,'river',1.17,.15,130,10],[78.35,'street',1.1,.17,-107,2],
[80.83,'street',1.06,.08,64,2],[82.55,'street',1.14,-.14,-83,3],[85.51,'street',1.11,.15,92,1],[88.51,'street']] as any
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
 let sunset=['street','park','night','shop'].includes(k)
 const halo=(x,y,h)=>{c.save();c.globalCompositeOperation='screen';glow(c,x-h*.18,y-h*.78,h*.47,sunset?'#ff962e64':'#fffcc94c');c.restore()}
 function B(x,y,h,face,pose='idle',o={}){
 shadow(c,x,y,.3*h);halo(x,y,h);bruno(c,x,y,h,t,{pose,face,...o})}
 function W(x,y,h,face='happy',pose='idle',flip=false){shadow(c,x,y,h);wurst(c,x,y,h,t,{face,pose,flip})}
 function F(x,y,h,pose){shadow(c,x,y,h*.36);felix(c,x,y,h,t,pose)}
 function R(x,y,h,pose='idle'){shadow(c,x,y,h*1.1);rich(c,x,y,h,t,pose)}
 function count(x,y,n,s=1,at=-9){cash(c,x,y+6*sin(5*t),n,s,t-at)}
 function tick(x,y,at,n=1){let e=t-at;if(e<0||e>.56)return;c.save();c.globalAlpha=clamp((.56-e)*5);text(c,'+'+n+' €',x,y-e*315,88,'#9dff70',13);c.restore()}
 function runners(op){
 for(let i=0;i<8;i++){
 let h=305+32*i,xx=540+(i%2?1:-1)*(110+35*i)+sin(i+t*4)*18,yy=1110+i*70
 shadow(c,xx,yy,.3*h);extra(c,xx,yy,h,t*2,i);count(xx,yy-h-53,86+i*71+Math.floor(t*5),.35)}
 oma(c,185,1550,680,t);count(194,739,Math.floor(t*6)+293,.61)
 F(856,1540,716,'run');count(862,735,Math.floor(t*5)+40,.59)
 let h=op?470+744*u(0,1.85):893,x=514+sin(7*t)*36,y=op?1150+610*p:1785
 let fall=op?u(1.62,2):0
 c.save();c.translate(x,y);c.rotate(-fall*.68);c.scale(1+fall*.84,1+fall*.84)
 B(0,0,h,op?'panic':'grin','run',{tilt:-.14});c.restore()
 if(fall<.3)count(x,y-h-133,11812+Math.floor(t*5),h/1340)}
 if(j===0||j===14){runners(j===0);front()}
 else if(j===1){
 B(516,1790-210*u(2.4,3.54),1235,t<2.88?'smile':'surprised','shrug');front();W(792,1706,227,'sleepy','idle',true)
 }else if(j===2){
 let h=2860,xx=493+80*p
 c.save();c.translate(0,-100);B(xx,1610,h,'surprised','walk');c.restore()
 count(539,364,t<5.24?1:2,1.12,4.52);tick(756,1035,4.52);tick(343,1000,5.24)
 }else if(j===3||j===4){
 let back=j===4,x=back?859-644*p:215+644*p,steps=back?9+min(7,Math.floor(11*p)):2+min(6,Math.floor(10*p))
 B(x,1675,990,'grin','walk',{flip:back});count(max(210,min(865,x)),529,steps,.88)
 shape(c,402,245,276,121,18,'#0c5475');text(c,'WC',541,312,87)
 W(530,1830,193,'listening','idle',back)
 }else if(j===5){
 B(421+80*sin(p*PI),1830,1430,'smug','point');W(821,1640,188,'listening','idle',true)
 count(541,265,16+Math.floor(5*p),1)
 }else if(j===6){
 let xx=311+221*p;B(xx,1650,1064,'talk','phone');W(xx+272,1660,185,'happy','walk')
 count(xx+50,416,4201+Math.floor(p*9),.91);front()
 }else if(j===7){
 boss(c,519,1790,1450,t,'phone');front()
 }else if(j===8){
 let h=584+650*p;shadow(c,510,1330+p*351,280);boss(c,500+45*sin(5*t),1330+p*351,h,t,'run')
 count(531,1190+p*334-h,5401+Math.floor(p*20),1.02);front()
 }else if(j>=9&&j<=13){
 let broken=max(0,t-33.78),shake=j===10?u(24.6,26.8):j>10&&t<33.78?1:0
 let w=j===9||j===12?956:766,y=j===9||j===12?2176:1810
 if(j===9){F(490,1860,1440,p<.52?'talk':'smile');text(c,'FELIX',531,290,117,'#ffdf45',15)}
 else{
 let bob=sin(t*48)*18*shake
 c.save();c.translate(540+bob,y);c.rotate(.018*shake*sin(41*t))
 felix(c,0,-w*.82-abs(bob),j===12?1030:827,t,broken?'shock':'ride')
 washer(c,0,0,w,t,broken);c.restore()
 if(j!==12){for(let side of [-1,1]){
 c.save();c.translate(540+bob+side*87,y-w+12);c.rotate(-side*(.35+.46*sin(t*39)*shake))
 shape(c,-17,0,34,132,15,'#ffd1a4','#120c20',6)
 shape(c,-38,105,80,54,23,'#fffdf3','#120c20',7);c.restore()}}
 if(j===11) {shape(c,316,138,448,111,42,'#191a32');text(c,'40 MIN.',540,185,82,'#ffdf58')}
 if(j===12||j===13&&t<33.78)count(526,1079,'0,00 €',1.43,30.08)
 if(broken){cash(c,540,295,'−649 €',1.14,broken,true);text(c,'REPARATUR',541,155,78,'#ffdf34',14)}
 }
 front()
 }else if(j===15){
 let f=u(37.72,39.92)
 athlete(c,776-39*p,1540,823,t);oma(c,186+134*f,1150+621*f,420+590*f,t)
 count(321,587,4197+Math.floor(p*24),.83);front()
 }else if(j===16){
 for(let i=0;i<5;i++){let xx=98+i*226,h=449+sin(i*.79)*220,y=1280+100*sin(i*.79)
 extra(c,xx,y,h,t*2,i);count(xx,y-h-58,140+i*612+Math.floor(t*4),.45)}
 F(337,1810,916,'run');athlete(c,775,1803,936,t);front()
 }else if(j===17||j===18){
 front();if(j===18)text(c,"0 Fahrgäste",540,410,96,"#fff",14)
 }else if(j===19||j===20){
 let h=j===19?990:1250,x=510
 c.save();c.beginPath();c.rect(0,0,1080,1295);c.clip();B(x,1595,h,j===19?'proud':p<.52?'ouch':'grin',j===19?'idle':'shrug',{tilt:-.04});c.restore()
 shape(c,x-103,1208,206,98,9,'#ffcf13','#151225',7);for(let dir of [-1,1]){c.save();c.translate(x+dir*56,1250);c.rotate(dir*(-.23+.065*sin(t*6+dir)));shape(c,-22,0,44,279,14,'#ffd4aa','#1c1118',7);shape(c,-50,233,126,69,32,'#df2128','#170e1a',7);shape(c,-51,283,130,22,10,'#fff','#160f1e',6);c.restore()}
 for(let side of [-1,1])for(let i=0;i<10;i++){let v=(i/10+t*.81)%1;orb(c,x+side*87+sin(i+5*t)*34,1623-v*287,13+32*v,'rgba(255,255,255,'+.32*(1-v)+')')}
 count(540,j===19?434:242,20000,1.19,49.39);front()
 }else if(j===21){
 B(518,2270,1950,'stunned','idle',{tilt:.05*sin(t*4)});text(c,'?',872,443,212,'#ffd12a',17)
 }else if(j===22){
 let x=135+422*u(56.18,57.39);R(x,1220,406,p<.44?'walk':'idle');count(540,553,80000,1.47,56.92)
 }else if(j===23){
 B(498,1840,1460,'shocked','shrug');text(c,'?!',811,290,139,'#ffe433',17)
 }else if(j===24){
 W(545,1193,410,'proud','walk')
 for(let n=0;n<4;n++){let x=279+n*172;orb(c,x,1512,55,'#1c203c',6);text(c,''+(n+1),x,1515,66,'#ffde40')}
 }else if(j===25){
 let xx=98+593*p;W(xx,1586,276,'happy','run')
 for(let i=0;i<5;i++){let f=u(63.25+i*.23,65.48+i*.13)
 pigeon(c,344+i*135+173*f,1412+42*i-(710+i*100)*f,.88+i*.1,t+i,f)}
 count(max(318,xx),939,79732+Math.floor(p*268),.98);front()
 }else if(j===26){
 front();if(p<.74){let away=u(66.22,68.21);B(209-501*away,1910,1530,'surprised','point');F(942+492*away,1940,1410,'shock')}
 }else if(j===27){
 F(820,1514,765,'smile');R(335,1284,267,'idle');front()
 }else if(j===28){
 B(472,1900,1500,'talk','point',{tilt:-.04})
 }else if(j===29){
 B(386,1688,1138,'curious','phone');count(475,391,'??? €',1.09,73.43);front()
 }else if(j===30){
 c.save();c.translate(540,943);c.rotate(-.08+.15*p)
 shape(c,-386,-668,772,1336,93,'#182033','#090918',16);shape(c,-352,-631,704,1262,62,'#fffef1')
 shape(c,-120,-610,240,40,18,'#161d32','',0)
 text(c,'HEUTE',0,-470,69,'#212238')
 c.lineWidth=39;c.strokeStyle='#e2e8ea';c.beginPath();c.arc(0,-133,221,0,PI*2);c.stroke()
 c.strokeStyle='#11b572';c.beginPath();c.arc(0,-133,221,-PI/2,-PI/2+PI*1.74*u(75.16,76.78));c.stroke()
 text(c,'SCHRITTE',0,-207,45,'#353456');text(c,format(8214*u(75.16,76.78)),0,-106,102,'#0e382e')
 cash(c,0,250,format(8214*u(75.16,76.78))+' €',1.1,p);c.restore()
 }else if(j===31){
 B(325,1655,1020,'talk','point');F(788,1640,856,'shock');count(498,379,'??? €',1.09,78.47);front()
 }else{
 let f=u(81.25,81.89)-u(82.54,83.06)
 B(300,1650,965,t<82.59?'curious':'talk',t<82.59?'listen':'point',{listen:f})
 let bark=t>=81.1&&t<81.82
 c.save();c.translate(1430,0);c.scale(-1,1);R(715,1633-29*(bark?abs(sin(t*22)):0),244,bark?'bark':'idle');c.restore()
 if(bark)text(c,'Wuff!',770,1158,114,'white',15)
 if(t>85.75){let s=u(85.75,86.02);c.save();c.translate(540,385);c.scale(s,s)
 shape(c,-382,-92,764,184,80,t<87.02?'#ee172c':'#106647','white',7);text(c,t<87.02?'ABONNIEREN':'ABONNIERT ✓',0,6,92,'white',0,'',688);c.restore()
 if(t>86.58&&t<87.42){let yy=479+62*cos((t-86.58)*7);orb(c,797,yy,47,'#c57b43',8);for(let n=0;n<3;n++)orb(c,752+45*n,yy-48+abs(n-1)*11,19,'#ffbf7d',5)}}
 }
 c.save();c.globalCompositeOperation='screen'
 glow(c,140+85*sin(t*.71),244,sunset?695:605,sunset?'#ffa23d44':'#fff5b74c')
 for(let m=0;m<21;m++){let xx=(m*457+65*sin(1.7*m+t*.76)+1300)%1260-95,yy=1910-(m*337+t*25)%1910
 orb(c,xx,yy,1.5+m%4,'#fff0bb66')}
 c.restore()
 let v=c.createRadialGradient(515,852,413,540,910,1150);v.addColorStop(0,'#1d0a2600');v.addColorStop(1,'#150c315b');c.fillStyle=v;c.fillRect(0,0,1080,1920)
 if(!clean)subtitle(c,t)
 for(let at of [2,13.4,21.96,35.19,48.83,56.92,63.22,69.03,80.83])if(abs(t-at)<.122){c.fillStyle='rgba(255,249,217,'+(1-abs(t-at)/.122)**2+')';c.fillRect(0,0,1080,1920)}
 if(t>87.72){c.fillStyle='rgba(0,0,0,'+u(87.72,88.45)+')';c.fillRect(0,0,1080,1920)}c.restore()
}
