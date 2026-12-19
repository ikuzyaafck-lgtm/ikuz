// kioskEU — street corner kiosk: dark-green booth with a red/yellow KIOSK board, striped awning, sales window with shelves
// (drinks, snacks, cans), newspaper rack, drinks crates; ochre/brick houses behind, bus stop sign left. Owner: agent 2.
// The sales window is cut out of the booth (layer 1): draw the vendor with kioskInside(c,t,...) in v.mid BEFORE nothing else —
// simplest: call kioskInside(c,t,vendorFn) inside v.mid first, then characters. LEDGE = counter top (mid coords).
import {registerLoc,pen,LW,LH} from '../kit'
export const KWIN={x:1120,y:740,w:640,h:330},LEDGE=1070,KGROUND=1450,STOPSIGN=[560,1400]
registerLoc('kioskEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#5ab4ee','#c4ecff','#fff3d4'),0)
  glow(400,160,360,'#fff8c8cc');for(let i=0;i<4;i++){const x=500+i*620,y=170+30*Math.sin(i*2);o(x,y,140,40,'#fff',0);o(x+60,y-22,80,36,'#fff',0)}
  const H=[[-80,700,'#d9a05a'],[400,560,'#c4574a'],[1980,640,'#e8c470'],[2380,760,'#c4574a']]
  H.forEach(([x,h,col]:any)=>{const w=460,y=1040-h;r(x,y,w,h,col,6);r(x-12,y-24,w+24,30,'#5a4650',6,4)
   for(let a=0;a<3;a++)for(let b=0;b<Math.floor((h-220)/160);b++){const wx=x+50+a*135,wy=y+60+b*160;r(wx,wy,90,110,'#7fb0d8',5,4);r(wx-6,wy+108,102,12,'#fffaf0',4)}})
  // trees between
  for(const x of [960,1800]){r(x-14,700,28,340,'#7a4a2a',5);o(x,640,170,150,'#4f9a4c',6);o(x-60,600,90,80,'#5fb55a',0)}
  r(-20,1030,LW+40,24,'#8a7a8c',5)
 }
 if(j===1){
  r(-20,1050,LW+40,500,grad(0,1050,0,1500,'#d8ccc0','#c2b4a8'),6)
  for(let y=1080;y<LH;y+=56)for(let x=((y/56)%2)*40;x<LW;x+=80)r(x,y,72,48,'#00000000',2,10,'#9a8a8a66')
  // bus stop sign (left)
  r(STOPSIGN[0]-10,820,20,580,'#8a93a0',5);o(STOPSIGN[0],820,70,70,'#ffd84a',7);txt('H',STOPSIGN[0],824,80,'#2a8a4a','')
  // booth
  r(1000,560,880,840,'#2a6a4a',8,10);r(980,1380,920,40,'#1c4a34',6,6)
  r(960,440,960,140,'#e5302a',8,10);txt('KIOSK',1440,512,104,'#ffd84a','#7a1a10')
  for(let k=0;k<8;k++)p(k%2?'#ffffff':'#ffd84a',5,1000+k*110,600,1110+k*110,600,1130+k*110,700,1020+k*110,700)
  // sales window: shelves inside (cut-out is drawn opaque here; the vendor is drawn over by the scene, then the shelves front)
  r(KWIN.x-20,KWIN.y-20,KWIN.w+40,KWIN.h+40,'#1c4a34',7,8)
  r(KWIN.x,KWIN.y,KWIN.w,KWIN.h,'#f4e8c8',5)
  // posters on the booth
  r(1030,780,60,240,'#ffd84a',5,6);txt('EIS',1060,900,30,'#e5302a','');r(1790,780,60,240,'#2fb8d0',5,6);txt('SNACKS',1820,900,18,'#fff','',)
  // ledge
  r(KWIN.x-40,LEDGE,KWIN.w+80,34,'#c9a070',7,6)
  // newspaper rack + drinks crates
  r(2000,1060,240,330,'#8a93a0',7,8);for(let k=0;k<3;k++){r(2020,1080+k*100,200,80,['#fffaf0','#ffe9a8','#fffaf0'][k],5,4);line('#211424',4,2040,1110+k*100,2200,1110+k*100);txt(['ZEITUNG','RÄTSEL','ZEITUNG'][k],2120,1140+k*100,22,'#211424','')}
  for(let k=0;k<3;k++){r(780,1260-k*90,180,90,['#e5302a','#2fb8d0','#ffcf3f'][k],6,6);for(let m=0;m<4;m++)o(810+m*40,1240-k*90,12,22,'#4a8a3a',3)}
  o(2400,1390,70,20,'#3a3a44',5);r(2340,1200,120,200,'#4a5160',6,10)   // bin
 }
 if(j===2){o(-60,1470,280,210,'#3e6d3f',7);o(LW+20,1470,260,200,'#3f7a46',7);o(LW-80,1380,140,110,'#4f8a4c',6)}
})
// shelves inside the window (mid coords) — draw AFTER the vendor so goods sit in front of her lower body
export function kioskShelves(c){const {r,o}=pen(c);const {x,y,w,h}=KWIN
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 for(const sy of [y+90,y+190]){r(x,sy,w,14,'#a07a4a',4);for(let k=0;k<12;k++){const bx=x+20+k*52;if(k%4===3)r(bx,sy-50,40,50,['#ff7a5a','#ffcf3f'][k%2],4,4);else{r(bx+8,sy-70,24,70,['#4fd17a','#2f7bff','#e5302a','#ffcf3f'][k%4],4,6);r(bx+13,sy-82,14,14,'#cfd3dc',3)}}}
 r(x,y+h-50,w,50,'#c9a070',5)
 c.restore()}
// dog food can (x,y = bottom centre, s=1 ≈ 120 px tall)
export function dogCan(c,x,y,s,rot=0){const {r,o,txt}=pen(c);c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s)
 r(-60,-120,120,120,'#cfd3dc',6,10);r(-60,-100,120,80,'#ff8a2a',5,0);o(-4,-66,26,16,'#8a4a2a',4);o(20,-76,10,12,'#8a4a2a',4);r(-36,-62,60,10,'#8a4a2a',0,4)
 txt('HUNDE',0,-92,18,'#fff','#7a2a00');txt('FUTTER',0,-34,18,'#fff','#7a2a00');o(0,-120,60,10,'#e8ecf0',5);c.restore()}
