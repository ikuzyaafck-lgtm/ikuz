// fountain97 — old town square, warm late afternoon (17 Uhr): Fachwerk gables, fountain (centre x 1300),
// phone hood (x 2150), street clock on a post (face centre 600,520 r 110 — hands drawn by the scene).
import {registerLoc,LW,LH} from '../kit'
export const FOUNTAIN={fx:1300,clock:[600,520,110],booth:2150}
registerLoc('fountain97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P,S=Math.sin
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1100,'#e9875a','#f7a865','#ffd08a','#ffe3a8'),0)
  glow(380,640,620,'#fff0b0cc');o(380,640,110,110,'#fff4c8',0)
  for(let i=0;i<6;i++){const x=200+i*430,y=170+50*S(i*2.1);o(x,y,170,44,'#ffd9b0aa',0);o(x+80,y-24,100,40,'#ffe8c8aa',0)}
  // church / town hall tower (no clock)
  r(1980,180,220,860,'#d98a5e',7);p('#3f8f7f',7,1960,190,2090,-40,2220,190);line('#211424',5,2090,-40,2090,-110);o(2090,-112,16,16,'#ffcf3f',4)
  for(let k=0;k<3;k++){r(2050,300+k*220,80,120,'#5b3550',6,40);glow(2090,360+k*220,70,'#ffcf7a30')}
  // Fachwerk gables
  const cols=['#f2c27a','#e98b6f','#f6e2b8','#d9a1c4','#9fcfb0','#f0a860']
  for(let i=0;i<12;i++){
   const x=-60+i*225,w=215,h=420+110*((i*53)%4)/3,y=1060-h
   if(x>1880&&x<2260)continue
   r(x,y,w,h,cols[i%6],6);p(['#b3523f','#8e4a3c','#a8583a'][i%3],6,x-16,y,x+w/2,y-150,x+w+16,y)
   for(let b=0;b<3;b++)line('#6b3a2a',7,x,y+b*h/3,x+w,y+b*h/3)
   line('#6b3a2a',6,x+w/2,y,x+w/2,y+h);line('#6b3a2a',5,x+6,y+h/3,x+w/2,y+2*h/3);line('#6b3a2a',5,x+w-6,y+h/3,x+w/2,y+2*h/3)
   for(let a=0;a<2;a++)for(let b=0;b<Math.floor(h/150);b++){const wx=x+30+a*(w/2),wy=y+30+b*140;r(wx,wy,w/2-60,74,grad(wx,wy,wx+60,wy+74,'#ffe9a8','#f9a75a'),5,4);line('#ffffffaa',3,wx+10,wy+60,wx+40,wy+10)}
   r(x+w/2-35,y+h-120,70,120,'#7a3f2e',5,30)
  }
  // low sun haze over the street
  r(-20,860,LW+40,240,grad(0,860,0,1100,'#ffc98000','#ffc98066'),0)
  r(-20,1050,LW+40,LH,grad(0,1050,0,LH,'#e0a46e','#c98858'),5)
 }
 if(j===1){
  r(-20,1060,LW+40,480,grad(0,1060,0,1520,'#efc08a','#d9955f','#c27a4c'),6)
  for(let row=0;row<14;row++){const y=1080+row*row*2.3+row*12,n=60;for(let i=0;i<n;i++){const x=(i+(row%2)*.5)*LW/n*1.02-20;o(x,y,14+row*1.6,5+row*.8,'#b8764a55',0)}}
  // long late-afternoon shadows (sun from the left)
  p('#9a5a4655',0,1300,1290,2200,1320,2350,1380,1400,1360)
  p('#9a5a4655',0,600,1380,1500,1420,1560,1440,640,1405)
  // fountain: round basin, column, bowl, little fish on top
  o(1300,1300,520,95,'#b98a6a',7);r(780,1180,1040,120,'#d8b48c',7);o(1300,1180,520,88,'#e9caa2',7);o(1300,1185,470,70,grad(0,1120,0,1250,'#58b8d8','#2f86b8'),6)
  for(let i=0;i<9;i++)line('#ffffff88',4,900+i*90,1180+8*S(i),950+i*90,1184+8*S(i))
  for(let k=0;k<6;k++)line('#a77856',4,840+k*190,1200,840+k*190,1290)
  r(1255,820,90,370,'#d8b48c',7,10);o(1300,830,190,40,'#e9caa2',7);o(1300,826,160,26,'#58b8d8',5)
  r(1278,700,44,130,'#d8b48c',6,8);p('#ffb14d',6,1300,560,1360,640,1300,700,1240,640);o(1300,620,10,10,'#211424',0)
  for(const s of [-1,1]){line('#9fe0ff',10,1300+s*150,840,1300+s*240,960,1300+s*290,1170);line('#e8fbff',4,1300+s*150,840,1300+s*240,960,1300+s*290,1170)}
  // street clock post (face drawn here, hands by the scene)
  r(588,520,24,880,'#3a4a5a',6);r(560,1360,80,40,'#3a4a5a',6,8);o(600,520,128,128,'#3a4a5a',7);o(600,520,110,110,'#fffaf0',6)
  for(let k=0;k<12;k++){const a=k*Math.PI/6;line('#211424',k%3?4:8,600+Math.cos(a)*88,520+Math.sin(a)*88,600+Math.cos(a)*102,520+Math.sin(a)*102)}
  o(600,372,22,22,'#ffcf3f',5)
  // phone hood: post, yellow hood, phone unit (receiver drawn by the scene when lifted)
  const bx=2150;r(bx-16,780,32,620,'#5b5f6b',6);r(bx-70,1370,140,30,'#5b5f6b',6,8)
  p('#ffd21e',7,bx-170,820,bx-150,720,bx+150,720,bx+170,820);r(bx-170,820,340,40,'#f2b400',7,8);txt('TELEFON',bx,770,40,'#211424','')
  r(bx-60,900,120,170,'#ffd21e',6,12);r(bx-46,960,92,90,'#3a3d48',5,6);for(let k=0;k<9;k++)r(bx-36+(k%3)*28,968+Math.floor(k/3)*26,18,18,'#e9e9ef',2,3)
  // bench + flower tubs
  r(180,1250,330,24,'#a5592f',6,6);r(180,1200,330,24,'#a5592f',6,6);for(const x of [200,470])r(x,1270,20,90,'#3a4a5a',5)
  for(const x of [880,1740]){r(x-80,1330,160,90,'#c46a3c',7,8);for(let k=0;k<7;k++)o(x-60+k*20,1318-12*S(k*2),26,22,['#ff5f7a','#ffd34f','#fff','#ff8a3d'][k%4],4)}
 }
 if(j===2){
  r(-30,400,40,1200,'#2d3a4a',7);r(-90,360,150,60,'#2d3a4a',7,12);o(-15,430,40,26,'#fff0b0',5)
  o(-80,1460,300,200,'#3e7d48',7);for(let k=0;k<8;k++)o(-80+220*Math.cos(k)*.8,1360+100*Math.sin(k*2),36,36,['#ff5f7a','#ffd34f','#fff'][k%3],4)
  o(LW+60,1440,330,240,'#467f44',7);for(let k=0;k<8;k++)o(LW+40+240*Math.cos(k*1.3)*.8,1330+110*Math.sin(k),34,34,['#ffd34f','#ff8a3d','#fff'][k%3],4)
 }
})
// ---- small helpers shared by segments S/U/V (agent 5): shot picker, clock hands, receiver, cord, wide burst
import {view,mix,clamp,smooth} from '../kit'
import {text} from '../../core/style'
export function shot(SH,t){let j=0;for(let i=0;i<SH.length;i++)if(t>=SH[i][0])j=i;const s=SH[j],b=SH[j+1]?SH[j+1][0]:s[0]+6;return {s,j,u:smooth(clamp((t-s[0])/Math.max(.01,b-s[0]))),age:t-s[0]}}
export function cam(c,s,u,W=1920,H=1080){return view(c,s[1],mix(s[2],s[3],u),mix(s[4],s[5],u),mix(s[6],s[7],u),s[8],W,H)}
export function hands(c,x,y,R,min){const A=Math.PI*2,h=((17+min/60)%12)/12*A-Math.PI/2,m=(((min%60)+60)%60)/60*A-Math.PI/2
 c.save();c.lineCap='round';c.strokeStyle='#211424';c.lineWidth=R*.11;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(h)*R*.5,y+Math.sin(h)*R*.5);c.stroke()
 c.lineWidth=R*.07;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(m)*R*.8,y+Math.sin(m)*R*.8);c.stroke();c.beginPath();c.arc(x,y,R*.08,0,7);c.fillStyle='#e53b3b';c.fill();c.restore()}
export function handset(c,x,y,s,rot,col='#3a3d48'){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 c.beginPath();c.roundRect(-16,-80,32,160,14);c.fillStyle=col;c.fill();c.stroke()
 for(const k of [-1,1]){c.beginPath();c.ellipse(14,k*78,24,34,0,0,7);c.fillStyle=col;c.fill();c.stroke()}c.restore()}
export function cord(c,x0,y0,x1,y1,n=14){c.save();c.lineWidth=5;c.strokeStyle='#211424';c.beginPath();c.moveTo(x0,y0);const sag=60
 for(let i=1;i<=n*16;i++){const u=i/(n*16),px=mix(x0,x1,u),py=mix(y0,y1,u)+sag*Math.sin(u*Math.PI),k=Math.sin(u*n*Math.PI*2)*7;c.lineTo(px+k,py+k*.3)}c.stroke();c.restore()}
export function wburst(c,x,y,s,word,age,sx=1.8){if(age<0)return;const sc=s*(.4+.6*smooth(age/.1))*(1+.12*Math.exp(-age*6)*Math.sin(age*24))
 c.save();c.translate(x,y);c.rotate(-.05);c.scale(sc,sc);c.beginPath();for(let i=0;i<32;i++){const a=i/32*2*Math.PI,r=i%2?150:195;c.lineTo(r*Math.cos(a)*1.5*sx,r*Math.sin(a)*.8)}
 c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle='#211424';c.stroke();text(c,word,0,4,86,'#e53b3b',14,'#211424',380*sx);c.restore()}
