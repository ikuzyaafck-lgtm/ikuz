import {PerspectiveCamera, Vector3} from 'three'
import {bruno,wurst} from './core/actors'
import {felix,granny,extra} from './core/friends'
import {town} from './core/town'
import {interior} from './core/interior'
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
 }else if(['sky','wc','deck','race'].includes(kind))art(ctx,kind,j);else (['square','vet','berlin'].includes(kind)?town:['bed','hall'].includes(kind)?interior:['river','road','park','night'].includes(kind)?outdoor:['shop','street'].includes(kind)?shop:sets)(ctx,kind,j)
 if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,a)}
 if(!c)return a;c.drawImage(a,-720,-1120)
}
import {outdoor} from './core/outdoor'
import {sets} from './core/sets'
import {shop} from './core/shop'
import {boss,athlete,oma,washer,rich} from './core/special'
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

[0,'sky',1.22,-.22,127,4],[3.18,'sky',1.13,.14,-122,3],[4.72,'night',1.06,.08,134,0],[6.36,'deck',1.29,.29,-92,5],[8.02,'sky',1.18,.16,-111,3],
[11.23,'wc',1.08,.14,130,0],[13.46,'wc',1.18,-.21,-158,2],[15.55,'deck',1.16,.19,-171,2],[17.71,'road',1.14,-.2,110,1],
[20.12,'laundry',1.26,-.26,-128,5],[21.4,'laundry',1.07,.08,92,0],[23.43,'laundry',1.19,.25,139,3],[25.18,'laundry',1.43,.2,91,9],[26.45,'laundry',1.09,-.18,-89,0],
[28.23,'berlin',1.15,.22,144,0],[30.22,'road',1.16,.27,-70,0],[31.81,'race',1.11,-.16,-98,1],
[34.79,'park',1.11,.16,-120,2],[37.36,'park',1.24,.17,100,6],[38.58,'park',1.34,.21,-100,8],
[39.92,'sky',1.12,-.16,128,4],[42.08,'park',1.25,.18,-130,8],[43.86,'park',1.23,-.33,128,3],[45.55,'park',1.12,.14,-122,1],
[48.73,'street',1.43,-.65,50,0],[50.43,'shop',1.09,.12,-63,0],[52.3,'deck',1.17,.15,130,5],[54.1,'street',1.1,.17,-107,2],
[55.81,'street',1.06,.08,64,2],[56.83,'street',1.14,-.14,-83,3],[58.11,'street',1.11,.15,92,1],[61,'street']] as any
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
 let h=op?650+403*p:893,x=514+sin(7*t)*36,y=op?1460+288*p:1785
 let fall=0
 c.save();c.translate(x,y);c.rotate(-fall*.68);c.scale(1+fall*.84,1+fall*.84)
 B(0,0,h,op?'panic':'grin','run',{tilt:-.14});c.restore()
 if(fall<.3)count(x,y-h-133,op?Math.floor(t*4)-17:11812+Math.floor(t*5),h/1340)}

 if(j===0||j===26){
 let begin=j===0,age=t-(begin?1.52:52.77)
 c.save();c.translate(540,916);c.rotate(-.07+.15*p)
 let scale=1.07+.045*sin(t*4)
 c.scale(scale,scale)
 shape(c,-386,-684,772,1368,93,'#182033','#090918',16);shape(c,-352,-651,704,1302,62,'#fffef1')
 shape(c,-120,-628,240,40,18,'#161d32','',0)
 text(c,'HEUTE',0,-486,69,'#212238')
 c.lineWidth=44;c.strokeStyle='#e2e8ea';c.beginPath();c.arc(0,-133,221,0,PI*2);c.stroke()
 c.strokeStyle='#11b572';c.beginPath();c.arc(0,-133,221,-PI/2,-PI/2+PI*(.9+.9*smooth(p*3)));c.stroke()
 text(c,'SCHRITTE',0,-207,45,'#353456');text(c,begin?format(8431+Math.floor(6*smooth(p*3))):'???',0,-106,102,'#0e382e')
 if(age>0)cash(c,0,232,begin?'8.437 €':'??? €',1.17,age)
 else text(c,'↓',0,228,131,'#178660')
 c.restore();if(begin&&age>0){for(let i=0;i<16;i++){let f=(i*.27+t*.67)%1,x=540+sin(7*i)*501,y=f*2070-60;if(abs(x-540)<356)continue;orb(c,x,y,43,'#ffb826',6);text(c,'€',x,y,48,'#fff1c8',5,'#c36f16')}}
 }else if(j===1){
 B(383,1794,1329,'shocked','phone',{tilt:.04*sin(t*9)});count(515,302,8437,1.07)
 }else if(j===2||j===14){runners(j===2);front()}
 else if(j===3){
 B(541,1670,2731,'grin','walk')
 count(550,446,1,1.32,6.42);tick(644,1200,6.71);tick(383,1141,7.23)
 }else if(j===4||j===20){
 let reveal=j===20,xx=233+275*smooth(p*2.35)
 R(xx,1368,418,p<.46?'walk':'idle')
 count(540,532,reveal?80000:'??? €',1.42,reveal?40.1:8.42)
 for(let i=0;i<15;i++){let f=(t*.68+i*.137)%1;let x=540+440*sin(i*9),y=1410-f*730
 if(y>826&&abs(x-540)<344)continue;c.save();c.translate(x,y);let a=abs(sin(t*4+i));c.scale(a,a);text(c,'✦',0,0,73,'#ffd833',5,'#a55620');c.restore()}
 }else if(j===5||j===6){
 let back=j===6,x=back?859-644*p:215+644*p,steps=(back?8:0)+min(8,Math.floor(11*p))
 B(x,1675,990,'grin','walk',{flip:back});count(max(210,min(865,x)),529,steps,.88)
 shape(c,402,245,276,121,18,'#0c5475');text(c,'WC',541,312,87)
 W(530,1830,193,'listening','idle',back)
 }else if(j===7){
 let xx=311+221*p;B(xx,1650,1064,'talk','phone');W(xx+272,1660,185,'happy','walk')
 count(xx+50,416,4201+Math.floor(p*9),.91);front()
 }else if(j===8){
 let h=584+650*p;shadow(c,510,1330+p*351,280);boss(c,500+45*sin(5*t),1330+p*351,h,t,'run')
 count(531,1190+p*334-h,5401+Math.floor(p*20),1.02);front()
 }else if(j>=9&&j<=13){
 let broken=max(0,t-27.23),shake=j===10?u(22.6,23.41):j>10&&t<27.23?1:0
 let w=j===12?961:601,y=j===12?1934:1641
 if(j===9){F(490,1860,1440,p<.52?'talk':'smile');text(c,'FELIX',531,290,117,'#ffdf45',15)}
 else{
 let bob=sin(t*48)*18*shake
 c.save();c.translate((j===12?540:677)+bob,y);c.rotate(.018*shake*sin(41*t))
 if(j!==12)felix(c,-w*.76,-w*.03,1010,t,broken?'shock':'talk')
 
 washer(c,0,0,w,t,broken);c.restore()
 {
 let v=u(21.54,22.72),mx=j===12?540+bob:412+223*v+bob,my=j===12?898:1060-202*sin(v*PI)-70*v
 if(j===12){c.save();c.translate(mx,my);c.scale(1.48,1.48);c.translate(-mx,-my)}
 if(t<22.66){
 c.beginPath();c.moveTo(309,1096);c.lineTo(mx-27,my+31);c.strokeStyle='#130f1b';c.lineWidth=57;c.stroke();c.strokeStyle='#08afa8';c.lineWidth=43;c.stroke()
 orb(c,mx-27,my+31,32,'#ffd3b4',5)}
 
 c.save();c.translate(mx,my);c.rotate(.2+.02*sin(t*45)+1.37*v)
 shape(c,-59,-105,118,210,17,'#17192a');shape(c,-48,-90,96,180,13,'#43bbcd')
 text(c,'0 €',0,0,44,'#fff',3)
 c.restore();if(j===12)c.restore()}
 if(j===11) {shape(c,316,138,448,111,42,'#191a32');text(c,'40 MIN.',540,185,82,'#ffdf58')}
 if(j===12||j===13&&t<27.23)count(526,553,'0,00 €',1.43,25.18)
 if(broken){cash(c,540,295,'−649 €',1.14,broken,true);text(c,'REPARATUR',541,155,78,'#ffdf34',14)}
 }
 front()

 }else if(j===15){front()}
 else if(j===16){
 let f=u(31.99,34.38)
 athlete(c,773-39*p,1506,777,t);oma(c,206+135*f,1166+621*f,420+603*f,t)
 count(321,584,4197+Math.floor(p*24),.83);front()
 }else if(j===17||j===18){
 let h=j===17?990:1250,x=510
 c.save();c.beginPath();c.rect(0,0,1080,1295);c.clip();B(x,1595,h,j===17?'proud':p<.52?'ouch':'grin',j===17?'idle':'shrug',{tilt:-.04});c.restore()
 shape(c,x-103,1208,206,98,9,'#ffcf13','#151225',7);for(let dir of [-1,1]){c.save();c.translate(x+dir*56,1250);c.rotate(dir*(-.23+.065*sin(t*6+dir)));shape(c,-22,0,44,279,14,'#ffd4aa','#1c1118',7);shape(c,-50,233,126,69,32,'#df2128','#170e1a',7);shape(c,-51,283,130,22,10,'#fff','#160f1e',6);c.restore()}
 for(let side of [-1,1])for(let i=0;i<10;i++){let v=(i/10+t*.81)%1;orb(c,x+side*87+sin(i+5*t)*34,1623-v*287,13+32*v,'rgba(255,255,255,'+.32*(1-v)+')')}
 count(540,j===17?434:242,Math.floor(19972+28*u(35.21,36.03)),1.19,35.27);front()
 }else if(j===19){
 B(518,2270,1950,'stunned','idle',{tilt:.05*sin(t*4)});text(c,'?',872,443,212,'#ffd12a',17)
 }else if(j===21){
 B(498,1840,1460,'shocked','shrug');text(c,'?!',811,290,139,'#ffe433',17)
 }else if(j===22){
 W(545,1193,410,'proud','walk')
 for(let n=0;n<4;n++){if(t<43.91+n*.3)continue;let x=279+n*172;orb(c,x,1310,55,'#1c203c',6);text(c,''+(n+1),x,1310,66,'#ffde40')}
 }else if(j===23){
 let xx=98+593*p;W(xx,1586,276,'happy','run')
 for(let i=0;i<5;i++){let f=u(45.85+i*.23,47.75+i*.13)
 pigeon(c,344+i*135+173*f,1412+42*i-(710+i*100)*f,.88+i*.1,t+i,f)}
 count(max(318,xx),939,79732+Math.floor(p*268),.98);front()
 }else if(j===24){
 front();if(p<.74){let away=u(48.73,49.94);B(209-501*away,1910,1530,'surprised','point');F(942+492*away,1940,1410,'shock')}
 }else if(j===25){
 F(820,1514,765,'smile');R(335,1284,267,'idle');front()
 }else if(j===27){
 B(325,1655,1020,'talk','point');F(788,1640,856,'shock');count(498,379,'??? €',1.09,54.16);front()
 }else{
 let f=.78*(u(55.88,56.04)-u(56.2,56.78))
 B(266,1650,965,t<56.8?'curious':'talk',t<56.8?'listen':'point',{listen:f})
 let bark=t>=55.84&&t<55.95
 c.save();c.translate(1430,0);c.scale(-1,1);R(678,1633-29*(bark?abs(sin(t*22)):0),244,bark?'bark':'idle');c.restore()
 if(bark)text(c,'Wuff!',770,1158,114,'white',15)
 if(t>57.39){let s=u(57.39,57.62);c.save();c.translate(540,385);c.scale(s,s)
 shape(c,-382,-92,764,184,80,t<58.39?'#ee172c':'#106647','white',7);text(c,t<58.39?'ABONNIEREN':'ABONNIERT ✓',0,6,92,'white',0,'',688);c.restore()
 if(t>57.95&&t<58.79){let yy=479+62*cos((t-57.95)*7);orb(c,797,yy,47,'#c57b43',8);for(let n=0;n<3;n++)orb(c,752+45*n,yy-48+abs(n-1)*11,19,'#ffbf7d',5)}}
 }
 c.save();c.globalCompositeOperation='screen'
 glow(c,140+85*sin(t*.71),244,sunset?695:605,sunset?'#ffa23d44':'#fff5b74c')
 for(let m=0;m<21;m++){let xx=(m*457+65*sin(1.7*m+t*.76)+1300)%1260-95,yy=1910-(m*337+t*25)%1910
 orb(c,xx,yy,1.5+m%4,'#fff0bb66')}
 c.restore()
 let v=c.createRadialGradient(515,852,413,540,910,1150);v.addColorStop(0,'#1d0a2600');v.addColorStop(1,'#150c315b');c.fillStyle=v;c.fillRect(0,0,1080,1920)
 for(let at of [4.72,11.23,20.12,28.23,34.79,39.92,48.73,52.3])if(abs(t-at)<.122){c.fillStyle='rgba(255,249,217,'+(1-abs(t-at)/.122)**2+')';c.fillRect(0,0,1080,1920)}
 c.restore()
}
function art(c,k,j){
 c.save();c.lineJoin='round';c.lineCap='round'
 const line=(x,y,a,b,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 const grad=(Y,...colors)=>{let g=c.createLinearGradient(0,0,0,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 if(k==='deck'||k==='race'){
 let race=k==='race'
 outdoor(c,race?'road':'river',j)
 if(j===0){
 for(let n=0;n<3;n++){
 c.save();c.translate([390,918,659][n],[502,375,597][n])
 let s=[1.11,.63,.37][n];c.scale(s,s)
 for(let d of [-1,1])line(d*63,76,d*24,168,7,'#34253d')
 shape(c,-30,155,60,44,10,'#c18343')
 orb(c,0,0,109,['#e33132','#008bc9','#7b61d5'][n],6)
 c.scale(.64,1);orb(c,0,0,109,'#ffe45a',6);c.scale(.48,1);orb(c,0,0,109,['#e33132','#008bc9','#7b61d5'][n],6)
 c.restore()}
 }
 if(j===1&&race){
 for(let i of [172,1190]){shape(c,i,455,71,855,13,'#ed4a2d');for(let n=0;n<5;n++)shape(c,i,489+n*151,71,47,0,'#fff')}
 shape(c,120,326,1195,213,23,'#0e334b')
 for(let x=0;x<26;x++)for(let y of [0,1])shape(c,135+45*x,330+150*y,45,45,0,(x+y)%2?'#211d36':'#fff',undefined,0)
 text(c,'ALPENMARATHON',720,431,89,'#ffec93',3)
 for(let i=0;i<15;i++)for(let j of [0,1])shape(c,-12+i*99,1804+j*53,99,53,0,(i+j)%2?'#211d36':'#fff',undefined,0)
 }
 }else if(k==='wc'){
 if(!j){
 shape(c,-60,-5,1600,2300,0,'#235679')
 for(let y=0;y<14;y++)for(let x=0;x<14;x++)shape(c,x*111,y*118,107,114,11,['#89dbda','#74cccd','#58bdc5'][(x+y*5+x*y)%3],'#a2edfc',3)
 shape(c,-12,1496,1570,800,0,'#f8deb1')
 for(let x=-15;x<16;x++)line(720+x*138,1496,720+x*333,2300,4,'#af7954')
 for(let i=0;i<8;i++)line(0,1496+i*52+i*i*10,1470,1496+i*52+i*i*10,4,'#af7954')}
 if(j===1){
 shape(c,847,284,512,1234,17,'#513745')
 shape(c,883,316,441,1202,13,'#bb5d32')
 shape(c,913,344,379,1138,12,'#db7840')
 orb(c,1100,652,118,'#fff8cb',9);text(c,'WC',1102,661,91,'#123b61')
 orb(c,957,1093,34,'#fcd438',9)
 shape(c,111,276,497,681,116,'#ffdbab');shape(c,139,313,442,597,100,grad(940,'#4694aa','#d9f9ff'))
 line(c,183,764,428,365,31,'#ffffffaa');line(c,233,764,478,365,12,'#ffffffaa')
 shape(c,196,1050,262,466,67,'#dcdbe2')
 shape(c,249,870,97,208,37,'#a4b8c2')
 shape(c,66,1014,574,184,80,'#fdfdff')
 shape(c,472,922,90,92,16,'#f85e68')
 for(let i=0;i<9;i++)orb(c,519+48*sin(6.7*i),850+36*cos(i*4),40,'#60a338',4)}
 }else{
 if(!j){
 shape(c,-10,-10,1500,2260,0,grad(1450,'#252459','#76578e','#ff8a59','#ffe082'))
 for(let i=0;i<63;i++)orb(c,1440*abs(sin(i*77)),1000*abs(cos(i*2)),1+i%4,'#fffbd1')
 glow(c,1012,653,543,'#ffd537ee');orb(c,1012,653,154,'#fff3ad')
 for(let n=0;n<2;n++)for(let i=0;i<14;i++){
 let x=i*122-56,y=1170+148*n-388*abs(sin(99*i+153*n))
 shape(c,x+49,y-74,8,90,0,'#322742');orb(c,x+52,y-72,6,'#ff5850')
 shape(c,x,y,124,1592-y,6,n?'#33254d':'#715379')
 for(let j=0;j<17;j++)for(let a=0;a<3;a++)if(sin(j*11+i*3+a*5)>-.22)shape(c,x+13+a*36,y+19+j*37,23,19,3,(a+j)%3?'#ffc270':'#e597ab','#170e29',2)
 }}
 if(j===1){
 for(let i=0;i<10;i++){let x=i*153;shape(c,x,1155,150,460,0,'#53b8b557','#35273e',9);line(c,x+37,1497,x+114,1251,12,'#ffdfb755')}
 shape(c,-10,1512,1500,740,1,grad(2250,'#ffc399','#966080','#30274b'))
 for(let i=-9;i<10;i++)line(720+174*i,1512,720+i*408,2250,7,'#301d37')
 for(let i=0;i<9;i++)line(0,1512+54*i+11*i*i,1440,1512+54*i+11*i*i,7,'#301d37')
 for(let i=0;i<28;i++){
 let x=i*56,y=124+195*sin(x/453);line(c,x,y,x+56,124+195*sin((x+56)/453),8,'#2d1734');line(c,x,y,x,y+51,6,'#241228')
 orb(c,x,y+60,14,'#fff1c8',3);glow(c,x,y+60,69,'#fff499ae')}
 }
 }
 c.restore()
}
