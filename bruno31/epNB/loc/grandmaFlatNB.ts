// grandmaFlatNB — the flat of Lena's MOTHER (where Lena stays after leaving Thomas): a cosy old-fashioned living room. Same flat
// style as flatNB_living (roomShell ceiling + wood floor, ink line weight 4–7, warm lamp passes). Kinds: grandmaKind(tod) =
// 'grandmaFlatNB:'+tod, tod 'day' | 'evening' | 'night' (only the view out of the window changes: a DIFFERENT street — red brick
// houses, church tower with clock, tram wires, a lime tree). Grade with lookBg/lookChars and add grandmaLights(c,a,t) in v.mid.
//  layer 0: the other street (grandmaSky) — only through the window.
//  layer 1: olive damask wallpaper over dark wood wainscot, glass cabinet (VITRINE x 60–460: plates, cups), CUCKOO clock (body +
//           weights baked; pendulum + bird = cuckooAnim(c,t,bird) in v.mid), sideboard (x 820–1260: doily, flower vase, old radio)
//           with FAMILY PHOTOS above (one shows little Lena), fern on a stand, round TEA TABLE with lace cloth (x 1260–1860) + two
//           chairs behind it, oriental rug, wingback ARMCHAIR (x 1880–2140), fringe floor lamp, window with LACE curtains + red
//           geraniums (x 2240–2540).
//  layer 2: blurred rubber-tree leaves bottom-left + blurred fern bottom-right (seen at Z ≥ 1).
// Props (call in v.mid): teaSet(c,t) = teapot + two cups on the table (TEAPOT, CUPS positions; teapot(c,x,y,s,t,steam) and
//  teacup(c,x,y,s,t,steam) for pouring/holding shots), cuckooAnim(c,t,bird 0..1).
// Two people AT THE TABLE: SEATS[0] (left) / SEATS[1] (right) behind the table, facing the camera: seated(c,seat,draw) calls
//  draw(c,x,yFeet,h) lowered to sitting height (h = 560*gmS(seat.y)), then call grandmaTable(c) to re-draw the table + cloth over
//  their legs (and teaSet after it). Armchair: seated(c,ARMSEAT,draw) then armchairOver(c).
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), gmS(y) depth scale (= lvS), TABLE {cx,cy,rx,ry,hem}, SEATS, ARMCHAIR, ARMSEAT,
//  CUCKOO (dial centre), VITRINE, WINDOWG, LAMPG (shade centre), STAND = standing spots [x,y] (front, h 560),
//  DOORG = room door at the left wall edge? — none: people enter from the left frame edge (x<0) at FLOOR.
// Camera limits: fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]. Whole room Z .78 fx 1300 fy 720–780; tea table two-shot
//  Z 1.3–1.5 fx 1560 fy 920–960; cuckoo clock Z 2 fx 650 fy 650; armchair + window Z 1.2 fx 2000–2100 fy 880.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
import {person,LENA} from '../chars'
import {TODS,TOD} from './flatNB_sky'
import {roomShell,CEIL,WALLBASE} from './flatNB_living'
export const FLOOR=1400
export const gmS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const TABLE={cx:1560,cy:1150,rx:300,ry:62,hem:1290}
export const SEATS=[{x:1440,y:1120},{x:1690,y:1120}]
export const ARMCHAIR={x0:1880,x1:2140,base:1170}, ARMSEAT={x:2010,y:1150}
export const CUCKOO=[650,560], VITRINE={x0:60,x1:460,top:380,base:1100}, WINDOWG={x0:2240,x1:2540,y0:420,y1:840}, LAMPG=[2195,700]
export const TEAPOT=[1540,1135], CUPS=[[1400,1168],[1700,1170]]
export const STAND=[[900,1400],[2300,1400],[560,1400]]
export const grandmaKind=(tod:TOD='day')=>'grandmaFlatNB:'+tod
// ---------- the other street (far layer)
function grandmaSky(c,P,tod:TOD){
 const {r,o,p,line,glow,grad,txt}=P;const N=tod==='night',E=tod==='evening'
 r(-40,-40,LW+80,LH+80,N?grad(0,0,0,1200,'#0b1230','#1b2856','#34406e'):E?grad(0,0,0,1200,'#2e2f6e','#8a4a7e','#f0886a','#ffc07a'):grad(0,0,0,1200,'#7cbcec','#b0d8f4','#eaf4fa'),0)
 if(N){for(let k=0;k<70;k++)o((k*397)%LW,(k*173)%600,2,2,'#fff6d8',0);glow(2350,300,240,'#dfe6ff55');o(2350,300,50,50,'#f6f0d6',4)}
 else if(!E){for(const [x,y,w] of [[2300,240,200],[1500,180,240]]){o(x,y,w,36,'#ffffffcc',0);o(x-w*.3,y-24,w*.45,32,'#ffffffdd',0)}}
 // church tower with clock
 const tc=N?'#3a3048':E?'#8a5a6a':'#c8a888';r(2330,140,170,1200,tc,5);p(N?'#2a2a44':'#4a7a6a',5,2320,140,2510,140,2415,-60);o(2415,260,46,46,N?'#ffe8a0':'#f8f2e4',4);line('#211424',4,2415,260,2415,228);line('#211424',4,2415,260,2438,268)
 for(const y of [380,520])r(2395,y,40,70,N?'#ffd77a':'#3a3048',4,20)
 // red brick houses with white windows
 let x=-60,i=0;while(x<LW+60){const w=420+(i*137)%160,top=380+(i*91)%140,col=N?['#4a2e3a','#3a2a40'][i%2]:E?['#9a4a4a','#8a5a5a'][i%2]:['#b8523a','#a8483a','#c8643e'][i%3]
  if(x<2300||x>2520){r(x,top,w,1300,col,5);for(let yy=top+20;yy<1400;yy+=28)line(N?'#3a2232':'#9a3e2c66',2,x,yy,x+w,yy)
   r(x-8,top-18,w+16,22,N?'#2a1e2a':'#e8e0d4',4)
   for(let a=0;a<3;a++)for(let b=0;b<5;b++){const wx=x+40+a*(w-80)/3+((w-80)/3-70)/2,wy=top+50+b*160,lit=N?((a+b+i)%3!==0):E?((a*2+b+i)%5===0):false
    r(wx,wy,70,100,lit?'#ffd77a':N?'#151a38':E?'#4a3a5e':'#8ab4d4',5,3);r(wx-6,wy-6,82,12,N?'#2a1e2a':'#f4efe6',3);line(N?'#2a1e2a':'#f4efe6',5,wx+35,wy,wx+35,wy+100)}}
  x+=w+8;i++}
 // tram wires + lime tree
 for(const y of [560,580])line('#211424',3,-40,y,LW+40,y+30);for(const xx of [400,1500])line('#3a3a46',8,xx,560,xx,1500)
 for(const [dx,dy,rr] of [[0,0,200],[-160,80,140],[160,90,150],[0,-120,150]])o(1000+dx,800+dy,rr,rr*.8,N?'#1e3a2a':E?'#4a6a44':'#4f9a54',5)
 r(980,900,40,700,'#5a4030',5)
}
// ---------- props
export function teapot(c,x,y,s=1,t=0,steam=1){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#211424'
 c.beginPath();c.moveTo(44,-40);c.quadraticCurveTo(90,-50,96,-86);c.lineTo(84,-88);c.quadraticCurveTo(76,-60,40,-58);c.fillStyle='#f6f2ea';c.fill();c.stroke()
 c.beginPath();c.moveTo(-46,-62);c.bezierCurveTo(-96,-70,-96,-18,-44,-24);c.lineWidth=9;c.stroke();c.lineWidth=5
 c.beginPath();c.ellipse(0,-42,56,44,0,0,7);c.fillStyle='#f6f2ea';c.fill();c.stroke()
 c.beginPath();c.ellipse(0,-84,30,8,0,0,7);c.fillStyle='#e8e2d6';c.fill();c.stroke();c.beginPath();c.ellipse(0,-96,9,8,0,0,7);c.fillStyle='#3e7ab0';c.fill();c.stroke()
 c.fillStyle='#3e7ab0';for(const [a,b] of [[-20,-46],[14,-36],[-4,-58],[26,-56]]){c.beginPath();c.ellipse(a,b,8,6,0,0,7);c.fill()}
 c.beginPath();c.moveTo(-50,-30);c.quadraticCurveTo(0,-18,50,-30);c.strokeStyle='#3e7ab0';c.lineWidth=4;c.stroke()
 if(steam>0)for(let k=0;k<4;k++){const u=((t*.5+k/4)%1);c.globalAlpha=steam*.5*Math.sin(u*Math.PI);c.beginPath();c.ellipse(96+Math.sin(t*2+k)*6,-96-u*70,8+u*14,7+u*12,0,0,7);c.fillStyle='#ffffff';c.fill()}
 c.restore()}
export function teacup(c,x,y,s=1,t=0,steam=1){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#211424'
 c.beginPath();c.ellipse(0,-4,40,9,0,0,7);c.fillStyle='#f6f2ea';c.fill();c.stroke()
 c.beginPath();c.arc(26,-20,9,-1.4,1.4);c.lineWidth=5;c.stroke();c.lineWidth=4
 c.beginPath();c.moveTo(-24,-34);c.quadraticCurveTo(-22,-8,0,-8);c.quadraticCurveTo(22,-8,24,-34);c.closePath();c.fillStyle='#f6f2ea';c.fill();c.stroke()
 c.beginPath();c.ellipse(0,-34,24,6,0,0,7);c.fillStyle='#b8682a';c.fill();c.stroke();c.beginPath();c.moveTo(-20,-22);c.lineTo(20,-22);c.strokeStyle='#3e7ab0';c.lineWidth=3;c.stroke()
 if(steam>0)for(let k=0;k<3;k++){const u=((t*.45+k/3)%1);c.globalAlpha=steam*.45*Math.sin(u*Math.PI);c.beginPath();c.ellipse(Math.sin(t*2+k)*5,-42-u*50,5+u*9,4+u*8,0,0,7);c.fillStyle='#ffffff';c.fill()}
 c.restore()}
export function teaSet(c,t=0,steam=1){teapot(c,TEAPOT[0],TEAPOT[1],.9,t,steam);CUPS.forEach(([x,y],k)=>teacup(c,x,y,.95,t+k*.4,steam*.8))}
// table with lace cloth + cake plate (baked in the layer; re-draw over seated people)
export function grandmaTable(c){const T=TABLE;c.save();c.lineJoin='round';c.strokeStyle='#211424'
 c.save();c.globalAlpha=.3;c.fillStyle='#2a1010';c.beginPath();c.ellipse(T.cx,T.hem+8,T.rx+40,24,0,0,7);c.fill();c.restore()
 // cloth skirt with scallops
 c.beginPath();c.moveTo(T.cx-T.rx,T.cy);c.lineTo(T.cx-T.rx-14,T.hem-10);for(let k=0;k<=12;k++){const x=T.cx-T.rx-14+(2*T.rx+28)*k/12;c.quadraticCurveTo(x-(2*T.rx+28)/24,T.hem+14,x,T.hem-4)}
 c.lineTo(T.cx+T.rx,T.cy);c.closePath();const g=c.createLinearGradient(T.cx-T.rx,0,T.cx+T.rx,0);g.addColorStop(0,'#e8e0d2');g.addColorStop(.5,'#fbf8f2');g.addColorStop(1,'#e0d8ca');c.fillStyle=g;c.fill();c.lineWidth=6;c.stroke()
 c.globalAlpha=.5;c.fillStyle='#d6ccb8';for(let k=0;k<12;k++){const x=T.cx-T.rx+10+k*(2*T.rx-20)/11;c.beginPath();c.arc(x,T.hem-22,7,0,7);c.fill();c.beginPath();c.arc(x,T.cy+70,5,0,7);c.fill()}c.globalAlpha=1
 c.lineWidth=3;c.strokeStyle='#cfc4ae';for(let k=1;k<6;k++){const x=T.cx-T.rx+k*T.rx/3;c.beginPath();c.moveTo(x,T.cy+20);c.lineTo(x+(x-T.cx)*.06,T.hem-20);c.stroke()}
 // table top (cloth over it) + doily + cake plate
 c.strokeStyle='#211424';c.beginPath();c.ellipse(T.cx,T.cy,T.rx,T.ry,0,0,7);c.fillStyle='#fbf8f2';c.fill();c.lineWidth=6;c.stroke()
 c.beginPath();c.ellipse(T.cx,T.cy,T.rx*.55,T.ry*.55,0,0,7);c.fillStyle='#f0e6d0';c.fill();c.lineWidth=3;c.stroke()
 c.beginPath();c.ellipse(1640,T.cy-6,62,15,0,0,7);c.fillStyle='#ffffff';c.fill();c.lineWidth=4;c.stroke()
 for(const dx of [-26,6]){c.beginPath();c.moveTo(1640+dx,T.cy-10);c.lineTo(1640+dx+30,T.cy-12);c.lineTo(1640+dx+14,T.cy-34);c.closePath();c.fillStyle='#e8c070';c.fill();c.stroke();c.fillStyle='#c4475a';c.fillRect(1640+dx+10,T.cy-30,8,6)}
 c.restore()}
// wingback armchair front (armrests + seat cushion front) — baked; re-draw over a person sitting in it
export function armchairOver(c){const A=ARMCHAIR;c.save();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.beginPath();c.roundRect(A.x0+30,A.base-150,A.x1-A.x0-60,70,14);c.fillStyle='#9a2a34';c.fill();c.stroke()
 c.beginPath();c.roundRect(A.x0+20,A.base-90,A.x1-A.x0-40,70,10);c.fillStyle='#8a222c';c.fill();c.stroke()
 for(const x of [A.x0,A.x1-56]){c.beginPath();c.roundRect(x,A.base-230,56,200,22);c.fillStyle='#a8323c';c.fill();c.stroke()}
 c.fillStyle='#3a2014';for(const x of [A.x0+30,A.x1-50]){c.beginPath();c.roundRect(x,A.base-22,20,24,4);c.fill();c.stroke()}
 c.restore()}
// draw(c,x,yFeet,h) lowered to sitting height (legs hidden by the table cloth / armchair front drawn after it)
export function seated(c,seat,draw){const h=560*gmS(seat.y);draw(c,seat.x,seat.y+h*.42,h)}
// cuckoo clock pendulum (+ bird popping out, bird 0..1)
export function cuckooAnim(c,t=0,bird=0){const [x,y]=CUCKOO,a=Math.sin(t*4.2)*.28;c.save();c.lineJoin='round';c.strokeStyle='#211424'
 c.save();c.translate(x,y+70);c.rotate(a);c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(0,150);c.strokeStyle='#c8a050';c.stroke();c.strokeStyle='#211424'
 c.beginPath();c.ellipse(0,160,18,22,0,0,7);c.fillStyle='#e0b55a';c.fill();c.lineWidth=4;c.stroke();c.restore()
 if(bird>0){const bx=x,by=y-96+0,dx=-22*bird;c.fillStyle='#2a1a14';c.fillRect(bx-16,by-16,32,32);c.lineWidth=4
  c.beginPath();c.ellipse(bx+dx,by,15,12,0,0,7);c.fillStyle='#e0a83a';c.fill();c.stroke()
  c.beginPath();c.moveTo(bx+dx-13,by-3);c.lineTo(bx+dx-28,by);c.lineTo(bx+dx-13,by+4);c.closePath();c.fillStyle='#e5302a';c.fill();c.stroke()
  c.beginPath();c.arc(bx+dx-5,by-4,2.5,0,7);c.fillStyle='#211424';c.fill()}
 c.restore()}
function photoFrame(P,x,y,w,h,col='#c9a04a',inner='#f6e6c6',oval=false){const {r,o}=P;if(oval){o(x+w/2,y+h/2,w/2,h/2,col,5);o(x+w/2,y+h/2,w/2-9,h/2-9,inner,3)}else{r(x,y,w,h,col,5,4);r(x+9,y+9,w-18,h-18,inner,3)}}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){grandmaSky(c,P,tod);return}
 if(j===1){
  roomShell(c,P,'#9a5a30','#7a4220')
  // olive damask wallpaper + dark wood wainscot
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL-44,'#a8ae74',0)
  for(let y=CEIL+70;y<820;y+=110)for(let x=-300+((y/110)%2)*60;x<LW+300;x+=120){P.p('#c0c488',0,x,y-34,x+22,y,x,y+34,x-22,y);o(x,y,7,7,'#d8c070',0)}
  for(let x=-300;x<LW+300;x+=120)line('#98a066',3,x+60,CEIL+10,x+60,820)
  r(-320,820,LW+640,WALLBASE-820,'#6a4028',5);for(let x=-280;x<LW+300;x+=180)r(x,850,150,190,'#7a4a2e',4,6);line('#c8a060',6,-320,824,LW+320,824)
  line('#f2e8d0',12,-320,CEIL+40,LW+320,CEIL+40)
  // glass cabinet (Vitrine)
  const V=VITRINE;r(V.x0,V.top,V.x1-V.x0,V.base-V.top,'#5a3420',7,6);r(V.x0-14,V.top-26,V.x1-V.x0+28,30,'#4a2a18',6,4)
  r(V.x0+20,V.top+20,V.x1-V.x0-40,470,'#cfe2e6',5,4);line('#5a3420',6,(V.x0+V.x1)/2,V.top+20,(V.x0+V.x1)/2,V.top+490)
  for(const y of [V.top+170,V.top+330]){r(V.x0+24,y,V.x1-V.x0-48,10,'#7a4a2e',3)}
  for(let k=0;k<4;k++){const xx=V.x0+70+k*90;o(xx,V.top+110,36,50,'#f8f4ec',4);o(xx,V.top+110,24,34,'',3,0,'#3e7ab0')}
  for(let k=0;k<6;k++){const xx=V.x0+50+k*60;r(xx-16,V.top+290,32,30,'#f8f4ec',4,4);line('#3e7ab0',3,xx-14,V.top+300,xx+14,V.top+300)}
  for(let k=0;k<3;k++){const xx=V.x0+90+k*110;o(xx,V.top+440,34,30,'#f8f4ec',4);o(xx,V.top+410,14,8,'#f8f4ec',3)}
  c.save();c.globalAlpha=.45;line('#ffffff',10,V.x0+60,V.top+200,V.x0+130,V.top+60);line('#ffffff',6,V.x0+240,V.top+300,V.x0+300,V.top+170);c.restore()
  r(V.x0+20,V.top+510,V.x1-V.x0-40,170,'#6a3e26',4,4);line('#211424',4,(V.x0+V.x1)/2,V.top+510,(V.x0+V.x1)/2,V.top+680);o((V.x0+V.x1)/2-16,V.top+590,7,7,'#e0b55a',3);o((V.x0+V.x1)/2+16,V.top+590,7,7,'#e0b55a',3)
  // cuckoo clock (body, roof, dial, carved leaves, chains + pine-cone weights)
  const [kx,ky]=CUCKOO
  for(const [dx,len] of [[-26,250],[26,200]]){line('#8a7a5a',3,kx+dx,ky+60,kx+dx,ky+len);P.o(kx+dx,ky+len+26,12,28,'#6a4a2a',4)}
  r(kx-70,ky-80,140,150,'#7a4a2a',6,6);p('#5a3418',6,kx-96,ky-74,kx,ky-150,kx+96,ky-74);r(kx-16,ky-112,32,32,'#3a2a20',4,3)
  for(const sd of [-1,1])for(let k=0;k<3;k++)o(kx+sd*(80+k*6),ky-40+k*36,18,10,'#4a7a3a',4,sd*.6)
  o(kx,ky-10,46,46,'#f8f2e4',5);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;o(kx+Math.cos(a)*36,ky-10+Math.sin(a)*36,2.5,2.5,'#211424',0)}
  line('#211424',5,kx,ky-10,kx+18,ky-26);line('#211424',4,kx,ky-10,kx,ky-38);r(kx-40,ky+40,80,22,'#5a3418',4,3)
  // sideboard + doily + vase + radio; family photos above
  r(820,900,440,190,'#7a4a2e',7,6);r(808,884,464,22,'#5a3420',6,4);for(const x of [850,1050])r(x,930,180,130,'',4,6);for(const x of [940,1140])o(x,996,7,7,'#e0b55a',3)
  r(840,1090,18,14,'#3a2014',3);r(1222,1090,18,14,'#3a2014',3)
  P.p('#fbf8f2',4,870,884,1010,884,1000,870,880,870);for(let k=0;k<8;k++)o(880+k*17,890,6,6,'#fbf8f2',2)
  P.p('#3e7ab0',5,905,880,945,880,955,820,940,800,910,800,895,820);for(const [dx,dy,col] of [[-30,-120,'#e5302a'],[10,-140,'#ffcf3f'],[40,-110,'#e5302a'],[-10,-100,'#f4f0ea']] as any[]){line('#2f6a34',4,925,800,925+dx,800+dy+20);o(925+dx,800+dy,16,16,col,4)}
  r(1080,800,150,84,'#a8682a',5,14);r(1094,814,70,56,'#e8d8b0',4,6);for(let k=0;k<4;k++)line('#7a4a2a',2,1100,822+k*12,1158,822+k*12);o(1196,828,12,12,'#e0b55a',4);o(1196,860,10,10,'#e0b55a',4)
  photoFrame(P,840,460,120,150,'#c9a04a','#d8c8a8',true);photoFrame(P,990,440,160,120,'#2a2a34','#cfe6ee');photoFrame(P,1180,470,90,120,'#c9a04a','#f0d8c0')
  photoFrame(P,860,640,110,90,'#e0b55a','#bfe0b0');photoFrame(P,1000,600,140,150,'#f8f2e8','#f4dcc8');photoFrame(P,1170,620,100,100,'#2a2a34','#e8d8c8',true)
  P.p('#7fbf8a',0,1000,550,1040,500,1080,530,1140,490,1140,550);o(1110,470,10,10,'#ffcf3f',0);o(900,535,24,30,'#a88a6a',0);o(900,505,14,14,'#c8a888',0)
  c.save();c.beginPath();c.rect(1009,609,122,132);c.clip();r(1009,609,122,132,grad(0,609,0,741,'#bfe0f2','#f6e6ee'),0);person(c,1070,741,120,.6,{face:'smile'},LENA.home);c.restore();r(1000,600,140,150,'',5,4)
  // fern on a stand
  r(1300,960,60,14,'#5a3420',4,3);line('#5a3420',8,1330,974,1330,1100);r(1306,1096,48,10,'#5a3420',4,3);P.p('#c8643e',5,1300,960,1360,960,1352,910,1308,910)
  for(const a of [-1.2,-.7,-.2,.3,.8,1.3]){const ex=1330+Math.sin(a)*110,ey=910-Math.cos(a)*70+(Math.abs(a)>1?60:0);line('#2f6a34',4,1330,912,ex,ey);for(let k=1;k<5;k++)o(1330+(ex-1330)*k/5,912+(ey-912)*k/5,12,6,'#4f9a54',3,a)}
  // oriental rug
  p('#9a2a34',6,1060,1180,2060,1180,2220,1400,900,1400);p('',4,1090,1196,2030,1196,2180,1384,940,1384);p('#1f4a6a',4,1300,1240,1820,1240,1880,1350,1240,1350);o(1560,1295,110,26,'#e0b55a',4)
  // two chairs behind the table (backs visible)
  for(const S of SEATS){const s=gmS(S.y);r(S.x-118*s,S.y-250*s,236*s,200*s,'#7a4a2e',6,26);r(S.x-96*s,S.y-228*s,192*s,150*s,'#9a6038',4,18);for(let k=0;k<4;k++)line('#5a3420',5,S.x-66*s+k*44*s,S.y-220*s,S.x-66*s+k*44*s,S.y-90*s)}
  grandmaTable(c)
  // wingback armchair
  const A=ARMCHAIR;r(A.x0+16,A.base-420,A.x1-A.x0-32,300,'#a8323c',6,40);for(const x of [A.x0+8,A.x1-70])r(x,A.base-400,62,180,'#9a2a34',6,26);for(let k=0;k<3;k++)o(A.x0+90+k*40,A.base-300,5,5,'#5a1418',0)
  P.p('#fbf8f2',4,A.x0+80,A.base-420,A.x1-80,A.base-420,A.x1-90,A.base-370,A.x0+90,A.base-370)
  armchairOver(c)
  // fringe floor lamp
  const [lx,ly]=LAMPG;o(lx,1176,50,12,'#3a2a20',5);line('#3a2a20',7,lx,1172,lx,ly+50);P.p('#f0c070',6,lx-70,ly+50,lx+70,ly+50,lx+44,ly-40,lx-44,ly-40);for(let x=lx-66;x<=lx+66;x+=12)line('#c8803a',3,x,ly+52,x,ly+70)
  // window (sky hole) with lace curtains + geraniums
  const Wn=WINDOWG;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',14,0,'#f8f2e4');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',5);line('#f8f2e4',12,(Wn.x0+Wn.x1)/2,Wn.y0,(Wn.x0+Wn.x1)/2,Wn.y1);line('#f8f2e4',12,Wn.x0,Wn.y0+150,Wn.x1,Wn.y0+150)
  // lace: translucent white panels with a hole pattern + scalloped valance
  c.save();c.globalAlpha=.55;for(const [a,b] of [[Wn.x0+6,Wn.x0+110],[Wn.x1-110,Wn.x1-6]]){P.p('#ffffff',0,a,Wn.y0+40,b,Wn.y0+40,b,Wn.y1,a,Wn.y1)}c.restore()
  c.save();c.globalAlpha=.6;for(const [a,b] of [[Wn.x0+6,Wn.x0+110],[Wn.x1-110,Wn.x1-6]])for(let y=Wn.y0+70;y<Wn.y1-10;y+=34)for(let x=a+14;x<b-8;x+=26)o(x+((y/34)%2)*12,y,6,6,'',2,0,'#d8d0c0');c.restore()
  r(Wn.x0-20,Wn.y0-10,Wn.x1-Wn.x0+40,50,'#fbf8f2',4);for(let x=Wn.x0-20;x<Wn.x1+20;x+=30)o(x+15,Wn.y0+40,15,10,'#fbf8f2',3)
  r(Wn.x0-30,Wn.y1,Wn.x1-Wn.x0+60,22,'#f8f2e4',5,4)
  for(const x of [Wn.x0+50,Wn.x0+150,Wn.x0+250]){P.p('#c8643e',5,x-30,Wn.y1-46,x+30,Wn.y1-46,x+22,Wn.y1,x-22,Wn.y1);for(const [dx,dy] of [[-20,-70],[0,-86],[20,-70],[-10,-60],[12,-58]])o(x+dx,Wn.y1+dy,10,10,'#e5302a',3);for(const dx of [-28,28])o(x+dx,Wn.y1-50,16,10,'#4f9a54',3)}
  r(Wn.x0+20,920,Wn.x1-Wn.x0-40,110,'#f2ece0',5,8);for(let x=Wn.x0+40;x<Wn.x1-30;x+=26)line('#cfc6b6',4,x,930,x,1020)
  c.save();c.globalAlpha=.25;r(-320,WALLBASE+2,LW+640,26,'#3a1a10',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(2px)'
  for(const [x,y,a] of [[-40,1400,-.4],[140,1480,.4],[-100,1260,-.9],[240,1380,.9]]){o(x,y,170,70,'#2a6a34',7,a);line('#1f4a26',4,x-140*Math.cos(a),y-140*Math.sin(a),x+140*Math.cos(a),y+140*Math.sin(a))}
  for(const a of [-1.4,-1,-.6,-.2]){const ex=2620+Math.sin(a)*300,ey=1520-Math.cos(a)*260;line('#2f6a34',8,2620,1520,ex,ey);for(let k=1;k<6;k++)o(2620+(ex-2620)*k/6,1520+(ey-1520)*k/6,26,12,'#3f8a4a',4,a)}
  c.restore()}
}
for(const tod of TODS)registerLoc(grandmaKind(tod),(c,j,P)=>build(c,j,P,tod))
// lamp light: a = 0..1 (fringe floor lamp + a warm spot over the table), t for a tiny flicker
export function grandmaLights(c,a=1,t=0){
 light(c,LAMPG[0],LAMPG[1]+30,560,'#ffb060',.55*a);light(c,LAMPG[0],LAMPG[1],120,'#fff1c8',.7*a)
 light(c,TABLE.cx,TABLE.cy-120,520,'#ffd08a',.3*a)
}
