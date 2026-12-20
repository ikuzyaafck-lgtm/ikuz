// depotNB — courier depot / warehouse hall (Nachbar Teil 2: "Ein Tag Probe", loading parcels, the boss at the scanner desk).
//  layer 0: back wall of the hall — corrugated blue-grey metal, high strip windows (daylight / dark at night), huge open roller door
//           (DOOR: bright yard outside), tall pallet racks full of brown parcels left + right, "PAKET-DEPOT" sign, clock, route board.
//  layer 1: concrete floor with yellow lane lines + hatching, conveyor belt across the left/middle (CONVEYOR; animate parcels on it
//           with conveyorParcels(c,t)), parcel stacks + roll cages, the scanner desk with a monitor (DESK — the boss stands left of it at BOSS,
//           characters drawn after the layer are always in front of the desk), 3 parked yellow cargo bikes with boxes on the right (BIKES), hanging hall lamps.
//  layer 2: blurred roll cage edge left + a parcel stack right.
// Exports: courierBike(c,x,y,s,t,o) — the courier cargo bike (side view, s 1 = for a 640-px rider; o {dir,col,box,basket,spin}),
//          parcel(c,x,y,w,h,rot,label) — a brown parcel (centre bottom), conveyorParcels(c,t,speed), depotLights(c,v,n).
// Camera: Z .82–1.8; at Z .82 fx 1150..1450, fy 760..860. Characters 640 px at FLOOR 1430. Day/night: lookBg + depotLights.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
const INK='#211424',{sin,cos,PI}=Math
export const FLOOR=1430
export const CONVEYOR={x0:120,x1:1320,y:1110,h:46}, DESK={x:2000,y:1240,w:420}, BOSS=[1700,1430], LOAD={x:1000,y:1430}
export const BIKES=[{x:1980,y:1440},{x:2300,y:1400}], DOOR={x:1150,y:300,w:620,h:780}, HLAMPS=[[500,220],[1300,180],[2100,220]]
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,w,col,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
// brown parcel, centre bottom (x,y)
export function parcel(c,x,y,w,h,rot=0,label=''){c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round';const lw=Math.max(2.5,w*.035)
 R(c,-w/2,-h,w,h,'#c8914e',lw,w*.04);R(c,-w/2,-h,w,h*.18,'#d8a462',0);c.lineWidth=lw;c.strokeStyle=INK;c.strokeRect(-w/2,-h,w,h*.18)
 c.fillStyle='#e8d0a0';c.fillRect(-w*.07,-h,w*.14,h);R(c,w*.12,-h*.62,w*.3,h*.26,'#fffaf0',Math.max(1.5,lw*.6),2)
 c.fillStyle=INK;for(let k=0;k<4;k++)c.fillRect(w*.15,-h*.58+k*h*.05,w*.22*(k%2?.6:1),Math.max(1,h*.02))
 if(label){c.font='900 '+Math.round(h*.16)+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#8a2a1a';c.fillText(label,-w*.25,-h*.45)}
 c.restore()}
// courier cargo bike (side view). (x,y) = ground point under the bottom bracket. Rider: stand him on the pedals at feet y-80*s
// (x + 0) and draw courierBike AFTER the rider (frame/wheels in front of the legs) — or use o.part 'back' / 'front' to split:
// part 'back' = rear box only (draw before the rider), part 'front' = wheels, frame, handlebar, basket front.
export function courierBike(c,x,y,s,t=0,o:any={}){const d=o.dir??1,col=o.col||'#f2c230',part=o.part||'all',spin=o.spin??0
 c.save();c.translate(x,y);c.scale(s*d,s);c.lineJoin='round';c.lineCap='round'
 const wheel=(wx)=>{O(c,wx,-108,108,108,'',14);O(c,wx,-108,96,96,'',0);c.lineWidth=5;c.strokeStyle='#3a3a44';O(c,wx,-108,92,92,'',0)
  c.save();c.translate(wx,-108);c.rotate(spin);c.strokeStyle='#9aa3ad';c.lineWidth=3;for(let k=0;k<8;k++){c.rotate(PI/4);c.beginPath();c.moveTo(0,0);c.lineTo(92,0);c.stroke()}c.restore()
  c.beginPath();c.arc(wx,-108,108,0,2*PI);c.lineWidth=16;c.strokeStyle='#1e1e26';c.stroke();c.lineWidth=4;c.strokeStyle=INK;c.stroke();O(c,wx,-108,14,14,'#c8ced6',4)}
 if(part==='back'||part==='all'){ // rear rack box
  R(c,-330,-330,200,170,'#2a4a8a',7,14);R(c,-318,-318,176,40,'#f2c230',0,8);c.font='900 30px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.save();c.scale(d,1);c.fillStyle='#fff';c.fillText('KURIER',d*-230,-245);c.restore();L(c,8,'#9aa3ad',-230,-160,-230,-120,-110,-108)}
 if(part==='front'||part==='all'){
  wheel(-220);wheel(230)
  // frame
  L(c,22,INK,-220,-108,-20,-100,-110,-300,-220,-108);L(c,22,INK,-20,-100,150,-300,-110,-300);L(c,22,INK,150,-300,230,-108)
  L(c,14,col,-220,-108,-20,-100,-110,-300,-220,-108);L(c,14,col,-20,-100,150,-300,-110,-300);L(c,14,col,150,-300,230,-108)
  L(c,10,INK,-120,-300,-128,-350);R(c,-185,-372,120,26,'#2a2a34',5,12)  // saddle
  L(c,10,INK,150,-300,162,-380,110,-392);O(c,104,-392,14,11,'#2a2a34',4)   // stem + grip
  // crank + pedals
  c.save();c.translate(-20,-100);O(c,0,0,26,26,'#c8ced6',5);c.rotate(spin*.6);L(c,8,INK,0,0,0,46);L(c,8,INK,0,0,0,-46);R(c,-22,40,44,12,'#2a2a34',3,4);R(c,-22,-52,44,12,'#2a2a34',3,4);c.restore()
  L(c,6,'#3a3a44',-20,-100,-220,-108)
  O(c,262,-330,16,14,'#fff6b0',4)}
 if(o.basket&&(part==='front'||part==='all')){ // front basket (front side only; put Wurst before calling with part 'front')
  R(c,190,-380,190,120,'#b07a3a',7,10);for(let k=1;k<5;k++)L(c,4,'#8a5a2a',190+k*38,-376,190+k*38,-264);for(let k=1;k<3;k++)L(c,4,'#8a5a2a',194,-380+k*40,376,-380+k*40)}
 c.restore()}
// parcels gliding along the conveyor (call inside v.mid, after the layer)
export function conveyorParcels(c,t,sp=160){const C=CONVEYOR,len=C.x1-C.x0
 for(let k=0;k<5;k++){const x=C.x0+((t*sp+k*len/5)%len);const w=90+((k*37)%3)*30,h=70+((k*53)%3)*22;parcel(c,x,C.y,w,h,0,'')}}
registerLoc('depotNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  // corrugated wall
  r(-320,-320,LW+640,LH+640,'#6f86a6',0)
  for(let x=-320;x<LW+320;x+=40){r(x,-320,20,1520,'#7c93b2',0);line('#5f7494',3,x,-320,x,1200)}
  r(-320,-320,LW+640,200,'#3a465c',0);for(let x=-300;x<LW+300;x+=220)line('#2a3448',18,x,-320,x+110,-120,x+220,-320)
  // strip windows
  for(let x=-280;x<LW+300;x+=300){r(x,-90,240,140,grad(0,-90,0,50,'#cfeaff','#9ccdf2'),5,4);line(INK,4,x+120,-90,x+120,50)}
  // roller door (open, bright yard)
  const D=DOOR;r(D.x-30,D.y-50,D.w+60,D.h+50,'#3a465c',7)
  r(D.x,D.y,D.w,D.h,grad(0,D.y,0,D.y+D.h,'#bfe4ff','#e6f4ff','#f6e8c8'),5)
  r(D.x,D.y+D.h-200,D.w,200,'#c8c0b0',0);for(let k=0;k<4;k++)r(D.x+40+k*150,D.y+D.h-330,110,200,['#e8d8b8','#f0c8a0','#d8e0e8','#f4e0b0'][k],4,4)
  o(D.x+520,D.y+120,60,60,'#ffffff',0);glow(D.x+D.w/2,D.y+D.h/2,560,'#ffffffaa')
  r(D.x-10,D.y-10,D.w+20,60,'#8a96aa',5);for(let k=0;k<3;k++)line('#6a768a',4,D.x,D.y+8+k*14,D.x+D.w,D.y+8+k*14)
  for(let x=D.x;x<D.x+D.w;x+=70){r(x,D.y+D.h-8,40,12,k2(x),0)}
  // pallet racks left + right
  for(const [x0,x1] of [[-320,1080],[1840,LW+320]]){
   for(let x=x0;x<=x1;x+=280)r(x,140,26,960,'#f28a2a',5)
   for(let y=300;y<1100;y+=240){r(x0,y,x1-x0,22,'#2f6ad8',5)
    for(let x=x0+40;x<x1-60;){const w=60+rnd()*90,h=60+rnd()*130;r(x,y-h,w,h,['#c8914e','#b88040','#d8a462','#c08848'][Math.floor(rnd()*4)],4,4);r(x+w*.4,y-h,w*.15,h,'#e8d0a066',0);x+=w+6+rnd()*20}}}
  // sign + clock + route board
  r(1180,262,560,104,'#f2c230',7,14);txt('PAKET-DEPOT',1460,316,62,'#2a4a8a',INK)
  o(940,40,56,56,'#ffffff',6);line(INK,6,940,40,940,4);line(INK,6,940,40,966,52)
 }
 if(j===1){
  // floor
  r(-320,1060,LW+640,540,grad(0,1060,0,1500,'#a8a49c','#8c8880'),6)
  for(let k=0;k<30;k++){o(-200+k*110,1120+(k*71)%360,40+(k*13)%40,8,'#00000010',0)}
  line('#ffd23a',14,-320,1200,LW+320,1200);line('#ffd23a',14,-320,1480,LW+320,1480)
  for(let x=1500;x<2600;x+=60)line('#ffd23a',8,x,1210,x+40,1250)
  r(-320,1050,LW+640,20,'#5f6a7a',4)
  // hall lamps
  for(const [x,y] of HLAMPS){line(INK,4,x,-320,x,y-40);p('#3a465c',6,x-110,y+20,x-60,y-40,x+60,y-40,x+110,y+20);o(x,y+20,110,16,'#fff6d0',5);glow(x,y+160,420,'#fff2c066')}
  // conveyor
  const C=CONVEYOR;for(let x=C.x0+60;x<C.x1;x+=260){r(x-12,C.y+C.h,24,FLOOR-110-C.y-C.h,'#5f6a7a',5);r(x-40,FLOOR-120,80,16,'#3a4250',4,4)}
  o((C.x0+C.x1)/2,FLOOR-100,(C.x1-C.x0)*.55,20,'rgba(0,0,0,.2)',0)
  r(C.x0-40,C.y,C.x1-C.x0+80,C.h,'#2a2e38',6,22);for(let x=C.x0;x<C.x1;x+=40)line('#3e4452',3,x,C.y+4,x,C.y+C.h-4)
  r(C.x0-40,C.y+C.h,C.x1-C.x0+80,22,'#f2c230',5,6);for(let x=C.x0;x<C.x1;x+=40)line(INK,6,x,C.y+C.h+4,x+20,C.y+C.h+18)
  r(C.x1+40,C.y-180,30,180+C.h,'#5f6a7a',5);r(C.x1+10,C.y-210,90,40,'#3a4250',5,6);o(C.x1+55,C.y-190,10,10,'#4fe08a',3)
  // roll cages with parcels (left back)
  for(const x of [-200,140]){r(x,860,260,250,'',5);for(let k=0;k<5;k++)line('#9aa3ad',4,x+k*52,860,x+k*52,1110);for(let k=0;k<4;k++)line('#9aa3ad',4,x,860+k*62,x+260,860+k*62)
   O2(c,x)}
  // parcel stacks
  const stack=(x,y,n)=>{for(let k=0;k<n;k++)P2(c,x+((k*31)%40)-20,y-k*92,170-(k%2)*30,92)}
  stack(1500,1300,3);stack(1660,1310,2);stack(380,1440,0)
  // scanner desk + monitor (boss stands behind at DESK.boss)
  const Dk=DESK;r(Dk.x-Dk.w/2,Dk.y-150,Dk.w,150+FLOOR-Dk.y-60,grad(0,Dk.y-150,0,FLOOR,'#4a5668','#323c4c'),7,10);r(Dk.x-Dk.w/2-20,Dk.y-170,Dk.w+40,30,'#d8dee6',6,8)
  r(Dk.x-Dk.w/2+30,Dk.y-110,Dk.w-60,60,'#f2c230',4,6);txt('ANNAHME',Dk.x,Dk.y-80,34,'#2a4a8a',0)
  r(Dk.x+40,Dk.y-330,170,120,'#1e2430',6,8);r(Dk.x+52,Dk.y-318,146,96,'#2f8ad8',0,4);r(Dk.x+70,Dk.y-300,60,10,'#ffffff',0);r(Dk.x+70,Dk.y-280,100,8,'#bfe4ff',0);r(Dk.x+70,Dk.y-262,80,8,'#bfe4ff',0)
  r(Dk.x+115,Dk.y-210,20,40,'#1e2430',4);r(Dk.x+80,Dk.y-176,90,10,'#1e2430',3)
  r(Dk.x-160,Dk.y-200,60,30,'#3a3a44',4,6);line(INK,5,Dk.x-130,Dk.y-200,Dk.x-110,Dk.y-240);P2(c,Dk.x-60,Dk.y-170,120,70)
  o(Dk.x,FLOOR-50,Dk.w*.6,20,'rgba(0,0,0,.22)',0)
  // parked cargo bikes (right) + big plant? no — fire extinguisher
  for(const B of BIKES){o(B.x,B.y-4,260,18,'rgba(0,0,0,.22)',0);courierBike(c,B.x,B.y,.82,0,{dir:-1,basket:true})}
  r(2480,1000,50,110,'#e5302a',5,14);r(2490,980,30,24,'#3a3a44',4,4)
  r(1380,860,220,150,'#ffffff',6,6);txt('TOUR 7',1490,895,32,'#e5302a',0);for(let k=0;k<3;k++)line('#8a8a9a',4,1400,930+k*24,1580-k*30,930+k*24)
 }
 if(j===2){
  r(-160,900,40,700,'#9aa3ad',6);r(-60,900,30,700,'#9aa3ad',6);for(let y=950;y<1600;y+=90)line('#9aa3ad',8,-160,y,-30,y)
  P2(c,2560,1560,260,160);P2(c,2600,1400,220,140)
 }
})
const k2=(x)=>(x/70)%2?'#ffd23a':'#2a2a34'
function P2(c,x,y,w,h){parcel(c,x,y,w,h)}
function O2(c,x){for(let k=0;k<3;k++)parcel(c,x+50+k*80,1104,70,80+(k%2)*40)}
// evening / night: hall lamps glow stronger, windows go dark (n = night amount)
export function depotLights(c,v,n){if(n<=0)return;v.mid(()=>{for(const [x,y] of HLAMPS)light(c,x,y+200,520,'#ffe6a0',.4*n)})}
