// shopNB — small neighbourhood supermarket (Nachbar series: «Sicherheitsdienst!» search in Teil 1, the job refusal in Teil 2,
// the dog-food shelf). No brands: products are colourful generic packs. Kind 'shopNB' (always lit inside; use look 'inside' or 'test').
//  layer 0: back wall of shelves full of colourful products, aisle signs (OBST · BACKWAREN · GETRÄNKE · TIERFUTTER), ceiling with
//           fluorescent tubes.
//  layer 1: light ceiling band + tubes (covers the far layer at wide Z), side walls, light grey tile floor in perspective, two gondola
//           end-caps with «ANGEBOT» signs, fruit & veg crates, CASH DESK on the left (conveyor, register, candy rack, lit «KASSE 1»
//           sign), SECURITY corner on the right (door «PERSONAL», CCTV camera, monitor desk, «VIDEOÜBERWACHT» sign), exit
//           security gates, shopping baskets stack.
//  layer 2: blurred shopping trolley at the bottom-right, blurred product crate bottom-left.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), shS(y) depth scale, CASHIER [x,y] (stand her there, then call kasseFront(c) so the
// counter covers her legs), KASSE {x0,x1,top}, SEC = security corner spot [x,y], GATES x list, AISLE spots for customers (y 1150–1250).
// Camera limits: fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]. Wide Z .78 fx 1300 fy 720–780; cash desk Z 1.2 fx 850–1000;
// security corner Z 1.2–1.4 fx 1700–1850.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
export const FLOOR=1400, WALLBASE=1060
export const shS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const KASSE={x0:120,x1:820,top:1190,front:1370}, CASHIER=[470,1290], SEC=[2050,1300], GATES=[1040,1200], AISLE=[[1250,1160],[1500,1180],[1700,1150],[1350,1250]]
export const TUBES=[[500,250],[1300,250],[2100,250]]
const PC=['#e5302a','#ffcf3f','#3e7ab0','#4fa05a','#f4f0ea','#e07a3a','#8a5aa8','#2a9d8f','#c4475a','#ffe88a']
function packs(P,x0,x1,base,h,rnd){const {r,o}=P;let x=x0;while(x<x1-30){const k=Math.floor(rnd()*4),col=PC[Math.floor(rnd()*PC.length)]
 if(k===0){const w=50+rnd()*20,hh=h*(.7+rnd()*.3);r(x,base-hh,w,hh,col,4,3);r(x+8,base-hh+hh*.35,w-16,hh*.25,'#fff8e6',0,2);x+=w+4}
 else if(k===1){const w=34;r(x,base-h*.55,w,h*.55,col,4,8);r(x,base-h*.55+8,w,10,'#ffffffaa',0);x+=w+3}
 else if(k===2){const w=28;P.p(col,4,x+8,base-h,x+20,base-h,x+20,base-h*.75,x+28,base-h*.6,x+28,base,x,base,x,base-h*.6,x+8,base-h*.75);x+=w+4}
 else{const w=60;o(x+w/2,base-h*.3,w/2,h*.3,col,4);x+=w+4}}}
registerLoc('shopNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P;let s=77;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){
  r(-40,-40,LW+80,LH+80,'#eef0ea',0);r(-40,-40,LW+80,330,'#f8f8f4',0)
  for(let x=-40;x<LW+40;x+=600){r(x,300,560,800,'#d8dcd8',5,4);for(let k=0;k<5;k++){const y=430+k*140;r(x+10,y,540,14,'#9aa3ad',4);packs(P,x+20,x+540,y,100,rnd)}r(x+10,1090,540,20,'#7a828a',4)}
  const SG=[['OBST','#4fa05a'],['BACKWAREN','#e0a83a'],['GETRÄNKE','#3e7ab0'],['TIERFUTTER','#e5302a'],['KÜHLWAREN','#2a9d8f']]
  SG.forEach(([tx,col],k)=>{const x=240+k*600;line('#9aa3ad',4,x-80,150,x-80,240);line('#9aa3ad',4,x+80,150,x+80,240);r(x-150,230,300,60,col,5,8);txt(tx,x,260,30,'#fff','#211424')})
  r(-40,1100,LW+80,400,'#c8ccc8',0)
 }
 if(j===1){
  // ceiling band + tubes (covers the far layer at the top)
  r(0,0,LW,190,'#f4f4ef',0);for(let x=0;x<LW;x+=130)line('#dcdcd4',3,x,0,x,190);line('#c8c8c0',5,0,190,LW,190)
  for(const [x,y] of TUBES){r(x-260,y-80,520,26,'#ffffff',5,12);glow(x,y-60,300,'#f4fbff88')}
  // side wall columns
  r(-10,190,290,WALLBASE-190,'#dfe2dc',5);r(LW-280,190,290,WALLBASE-190,'#dfe2dc',5);for(const x of [130,LW-140]){r(x-70,300,140,200,'#ffffff',4,8);txt(x<1000?'FRISCH':'DANKE!',x,400,26,'#4fa05a',0)}
  // floor tiles
  const VPX=1300,VPY=650,kk=(LH-VPY)/(WALLBASE-VPY);r(0,WALLBASE,LW,LH-WALLBASE,grad(0,WALLBASE,0,LH,'#d4d6d0','#eceee8'),0)
  for(let x=-2000;x<LW+2000;x+=110)line('#b8bab455',3,x,WALLBASE,VPX+(x-VPX)*kk,LH)
  for(const y of [1080,1110,1150,1200,1265,1345,1440])line('#b8bab455',3,0,y,LW,y)
  c.save();c.globalAlpha=.35;for(const [x] of TUBES)p('#ffffff',0,x-120,1080,x+120,1080,x+260,1500,x-260,1500);c.restore()
  // gondola end-caps (mid)
  for(const [x,col] of [[1300,'#e5302a'],[1720,'#3e7ab0']]){r(x-150,720,300,400,'#e4e6e0',6,6);for(let k=0;k<3;k++){const y=830+k*100;r(x-140,y,280,10,'#9aa3ad',3);packs(P,x-130,x+140,y,80,rnd)}
   r(x-150,1100,300,30,'#7a828a',5);r(x-130,610,260,90,col,6,10);txt('ANGEBOT',x,642,34,'#fff','#211424');txt('-30 %',x,682,26,'#ffcf3f',0)}
  // fruit & veg crates
  for(const [x,col] of [[1980,'#e5302a'],[2180,'#e07a3a'],[2380,'#ffcf3f']]){p('#c48a52',5,x-90,1000,x+90,1000,x+80,1110,x-80,1110);for(let a=0;a<6;a++)for(let b=0;b<2;b++)o(x-60+a*24,990-b*18,14,13,col,3);line('#8a5a2a',4,x-80,1040,x+80,1040)}
  // security corner: door PERSONAL, CCTV, monitor desk, sign
  r(2080,560,250,500,'#9aa3ad',6,4);r(2110,600,190,120,'#cfe6f0',4,4);txt('PERSONAL',2205,760,26,'#211424',0);o(2290,840,10,10,'#211424',3)
  r(1890,470,160,90,'#ffffff',5,6);txt('VIDEO-',1970,500,22,'#e5302a',0);txt('ÜBERWACHT',1970,530,20,'#211424',0)
  line('#2a2a34',8,2420,330,2470,360);r(2380,360,110,50,'#e4e6ea',5,10);o(2392,386,16,16,'#211424',4);o(2392,386,6,6,'#e5302a',0)
  r(2340,900,220,24,'#5a6470',5,4);line('#3a4450',8,2370,924,2370,1080);line('#3a4450',8,2530,924,2530,1080);r(2370,800,150,100,'#2a2a34',5,6);r(2382,812,126,76,'#7f8a94',0,4);for(let k=0;k<3;k++)line('#a8b2bc',3,2390,830+k*20,2500,830+k*20)
  // exit gates (security sensors)
  for(const x of [940,1080,1220]){r(x-14,900,28,200,'#c9ced6',5,10);r(x-10,920,20,40,'#3e7ab0',0,6)}
  // baskets stack
  for(let k=0;k<4;k++)p('#e5302a',5,60+k*4,1090-k*18,200+k*4,1090-k*18,190+k*4,1150-k*18,70+k*4,1150-k*18)
  // CASH DESK (back part: conveyor top, register, candy rack, lit sign)
  const K=KASSE;line('#9aa3ad',8,820,190,820,700);r(740,640,160,70,'#ffcf3f',6,10);txt('KASSE 1',820,675,26,'#211424',0);glow(820,675,160,'#fff2a066')
  r(K.x0+10,K.top-330,150,300,'#e4e6e0',5,6);for(let k=0;k<6;k++){const y=K.top-300+k*46;packs(P,K.x0+20,K.x0+150,y+30,30,rnd)}
 }
 if(j===2){c.save();c.filter='blur(2px)'
  c.lineWidth=10;c.strokeStyle='#9aa3ad';c.beginPath();c.moveTo(2300,1240);c.lineTo(2700,1240);c.lineTo(2660,1480);c.lineTo(2340,1480);c.closePath();c.stroke()
  for(let x=2320;x<2690;x+=40){c.beginPath();c.moveTo(x,1240);c.lineTo(x+(x<2500?10:-10),1480);c.stroke()}line('#211424',12,2700,1240,2760,1160)
  p('#c48a52',8,-40,1400,260,1400,240,1600,-20,1600);for(let a=0;a<5;a++)o(10+a*50,1390,24,22,'#4fa05a',4)
  c.restore()}
})
// counter front of the cash desk — draw AFTER the cashier so it covers her legs (layer-1 coords, inside v.mid)
export function kasseFront(c){const K=KASSE;c.save();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.beginPath();c.moveTo(K.x0,K.top+60);c.lineTo(K.x1,K.top+60);c.lineTo(K.x1+40,K.front);c.lineTo(K.x0-40,K.front);c.closePath();c.fillStyle='#3e5a7a';c.fill();c.stroke()
 c.beginPath();c.rect(K.x0-10,K.top+20,K.x1-K.x0+20,50);c.fillStyle='#2a2a34';c.fill();c.stroke()
 for(let x=K.x0;x<K.x1;x+=40){c.beginPath();c.moveTo(x,K.top+24);c.lineTo(x,K.top+66);c.strokeStyle='#4a4a54';c.lineWidth=3;c.stroke()}
 c.strokeStyle='#211424';c.lineWidth=6;c.beginPath();c.rect(K.x1-200,K.top-70,150,90);c.fillStyle='#e4e6ea';c.fill();c.stroke();c.beginPath();c.rect(K.x1-185,K.top-58,120,50);c.fillStyle='#2a9d8f';c.fill();c.stroke()
 c.beginPath();c.rect(K.x0+40,K.top+100,K.x1-K.x0-80,40);c.fillStyle='#ffcf3f';c.fill();c.stroke();c.restore()}
export function shopLights(c,a=1){for(const [x,y] of TUBES)light(c,x,y+80,700,'#f4fbff',.18*a)}
