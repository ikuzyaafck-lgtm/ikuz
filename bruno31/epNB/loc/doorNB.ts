// doorNB — the flat's front door seen from INSIDE the hallway (Nachbar: visitors at the door — Kralle in Teil 2, Lena with her suitcase,
// police in Teil 3). The door really opens and the visitor stands in the stairwell light.
//  layer 0 (far) = the STAIRWELL behind the door: green lower panel, cream wall, staircase railing going up, ceiling globe lamp,
//                  the neighbour's door "14" across, mail box. Only visible through the open doorway.
//  layer 1 (mid) = the hallway: warm wallpaper wall WITH A HOLE where the doorway is (DOOR), door frame, coat rack with colourful
//                  jackets + shoes, oval mirror, chest of drawers with key bowl + plant, intercom/bell box (BELL), runner rug, wood floor.
//  layer 2 = blurred door-frame edge of the living room (left) + umbrella stand (right).
// ORDER for a visitor: v = view2(...); lookBg; v.far(() => visitor at feet VIS_Y in FAR coords, h ≈ 700 (looks ≈ 620));
//   doorFront(c,v) (re-draws the hallway layer over him, so the frame clips him); v.mid(() => doorLeaf(c,open));
//   v.mid(() => hallway characters at FLOOR); v.front(); lookChars; doorLights(c,v,n,open).
// doorLeaf(c,open): open 0 = closed, 1 = wide open (swings INTO the hallway towards the camera, hinge on the left).
// Camera: Z .82–2.0; at Z .82 fx 1150..1450, fy 760..860; close on the visitor: Z 1.7–2.0, fx DOOR centre, fy 760.
import {registerLoc,LW,LH,light,layer} from '../../epMIL/kit'
const INK='#211424',{sin,cos,PI}=Math
export const FLOOR=1430
export const DOOR={x0:1120,x1:1500,top:400,bottom:1230}, BELL=[1600,760], VIS_X=1310, VIS_Y=1270
export const SPOTS={thomas:[820,1440],wurst:[1020,1440]}
registerLoc('doorNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  // stairwell
  r(-320,-320,LW+640,LH+640,'#f0e6c8',0)
  r(-320,820,LW+640,700,'#4f8a6a',0);r(-320,810,LW+640,20,'#3a6a50',0)
  for(let x=-300;x<LW+300;x+=200)line('#457a5e',3,x,830,x,1500)
  r(-320,1250,LW+640,300,'#8a8a84',0);for(let x=-300;x<LW+300;x+=120)line('#7a7a74',3,x,1250,x,1520)
  // staircase going up to the right with railing
  for(let k=0;k<9;k++){const x=1500+k*90,y=1250-k*60;r(x,y,LW,24,'#b8b4aa',4);r(x,y+24,LW,36,'#9a968c',0)}
  line('#5a3a20',12,1360,930,2300,330);for(let k=0;k<11;k++){const x=1380+k*90;line('#3a3a3a',5,x,930-(x-1360)*.64,x,1250-(x-1400)*.66)}
  // neighbour door across (left part)
  r(700,380,380,880,'#8a5a30',7,4);r(740,430,300,330,'#7a4a24',5,4);r(740,800,300,380,'#7a4a24',5,4);o(1040,830,12,12,'#e0b55a',4);r(840,320,100,44,'#fffaf0',4,4);txt('14',890,342,30,INK,0)
  r(1160,520,140,90,'#c8ccd4',5,6);line(INK,4,1180,560,1280,560)   // mail box
  // ceiling globe lamp
  line(INK,4,1300,-320,1300,120);o(1300,170,70,64,'#fff8e0',6);glow(1300,200,700,'#fff0c0aa')
 }
 if(j===1){
  const D=DOOR
  // wall with doorway hole (even-odd)
  c.save();c.beginPath();c.rect(-320,-320,LW+640,1540);c.rect(D.x0,D.top,D.x1-D.x0,D.bottom-D.top)
  c.fillStyle='#e8c890';c.fill('evenodd');c.clip('evenodd')
  for(let x=-300;x<LW+300;x+=110){r(x,-320,50,1540,'#e2bd80',0);for(let y=-260;y<1200;y+=120)o(x+80,y+((x/110)%2)*60,7,7,'#c8904a',0)}
  r(-320,1000,LW+640,220,'#b07a48',5);for(let x=-280;x<LW+300;x+=260)r(x,1030,200,150,'#a06a3a',4,6)
  r(-320,-320,LW+640,100,'#f4ecd8',0);line('#b89060',8,-320,-220,LW+320,-220)
  c.restore()
  // door frame + threshold
  r(D.x0-40,D.top-40,40,D.bottom-D.top+60,'#f4efe6',6);r(D.x1,D.top-40,40,D.bottom-D.top+60,'#f4efe6',6);r(D.x0-40,D.top-40,D.x1-D.x0+80,40,'#f4efe6',6)
  r(D.x0-10,D.bottom-10,D.x1-D.x0+20,24,'#b08a5a',5)
  // floor (warm wood) + runner rug
  r(-320,1210,LW+640,400,grad(0,1210,0,1500,'#b07440','#8a5428'),6)
  for(let x=-300;x<LW+300;x+=150)line('#7a4a22',3,1300+(x-1300)*.55,1214,x,1500)
  p('#c4475a',6,D.x0+20,D.bottom+6,D.x1-20,D.bottom+6,D.x1+260,1500,D.x0-260,1500);p('',4,D.x0+40,D.bottom+20,D.x1-40,D.bottom+20,D.x1+200,1490,D.x0-200,1490)
  for(let k=0;k<4;k++){const y=1270+k*60;line('#ffd08a',4,1310-150-k*40,y,1310+150+k*40,y)}
  // coat rack with jackets (left)
  r(260,440,560,30,'#6a3c1c',6,8);for(let k=0;k<5;k++){const x=300+k*110;o(x,470,10,10,'#e0b55a',4)
   const col=['#2f6ad8','#e5302a','#f2c230','#4fae50','#7a4ad8'][k];p(col,6,x-50,480,x+50,480,x+64,820,x-64,820);line(INK,4,x,490,x,800);r(x-40,480,80,40,col,5,10)}
  // shoes + shoe rack
  r(260,1150,560,90,'#8a5a30',6,6);line(INK,4,270,1190,810,1190);for(let k=0;k<6;k++){o(310+k*90,1180,36,14,['#3a3a44','#e5302a','#ffffff','#4f7ac8','#3a3a44','#ffd84a'][k],4)}
  // oval mirror + chest of drawers (right)
  o(1900,620,130,190,'#c99a3a',7);o(1900,620,104,164,grad(0,460,0,780,'#e8f2f4','#c8dce0'),4);c.save();c.globalAlpha=.4;line('#ffffff',14,1850,520,1940,700);c.restore()
  r(1740,920,340,300,grad(0,920,0,1220,'#8a5a30','#6a3c1c'),7,8);for(let k=0;k<3;k++){r(1760,950+k*88,300,74,'#7a4a24',5,6);o(1910,987+k*88,10,8,'#e0b55a',3)}
  o(1830,910,50,16,'#4fb0b8',5);r(1800,880,16,26,'#e0b55a',3,3);r(1990,840,70,80,'#e8743a',5,8);o(2025,820,50,40,'#4fae50',5)
  // intercom + bell box
  r(BELL[0]-40,BELL[1]-70,80,140,'#f4f2ec',5,10);for(let k=0;k<3;k++)line('#8a8a94',4,BELL[0]-22,BELL[1]-44+k*14,BELL[0]+22,BELL[1]-44+k*14);o(BELL[0],BELL[1]+30,16,16,'#e0b55a',4)
  r(D.x0-120,700,50,70,'#f4f2ec',4,8);o(D.x0-95,735,10,10,'#d8d2c8',3)   // light switch
  // framed photo (Lena + Thomas: only colours) + leash hook
  r(2240,420,200,160,'#3a2010',6,4);r(2256,436,168,128,'#e8dcc0',3);o(2310,500,22,26,'#d8a888',3);o(2370,500,22,26,'#d8a888',3)
  line(INK,5,2300,900,2300,880);o(2300,880,10,10,'#e0b55a',3);c.beginPath();c.moveTo(2300,890);c.quadraticCurveTo(2260,1000,2330,1060);c.lineWidth=6;c.strokeStyle='#e5302a';c.stroke()
  // ceiling lamp glow
  glow(800,-100,500,'#fff2c066')
 }
 if(j===2){
  r(-140,-300,220,1900,grad(-140,0,80,0,'#f4efe6','#d8d0c4'),8);line('#c8c0b4',5,40,-300,40,1600)
  r(2440,1300,140,300,'#2f4a8a',7,20);line('#e5302a',14,2480,1300,2470,1080);line('#3a3a44',12,2540,1300,2560,1100)
 }
})
// re-draw the hallway layer over the far layer content (visitor) so the door frame clips it
export function doorFront(c,v){v.mid(()=>c.drawImage(layer('doorNB',1,0),0,0))}
export function doorLeaf(c,open){const D=DOOR,W=D.x1-D.x0,th=Math.min(1,Math.max(0,open))*1.75,xf=D.x0+W*cos(th)-.45*W*sin(th),grow=.16*W*sin(th)
 if(open<=0){c.save();c.lineJoin='round';c.beginPath();c.rect(D.x0,D.top,W,D.bottom-D.top);c.fillStyle='#7a4a24';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
  for(const [y,h] of [[D.top+50,300],[D.top+400,360]]){c.beginPath();c.roundRect(D.x0+40,y,W-80,h,8);c.fillStyle='#8a5a30';c.fill();c.lineWidth=5;c.stroke()}
  c.beginPath();c.arc(D.x1-50,D.top+440,16,0,7);c.fillStyle='#e0b55a';c.fill();c.lineWidth=4;c.stroke();c.beginPath();c.arc(D.x0+W/2,D.top+250,10,0,7);c.fillStyle='#c8ccd4';c.fill();c.stroke();c.restore();return}
 c.save();c.lineJoin='round';const pts=[[D.x0,D.top],[xf,D.top-grow],[xf,D.bottom+grow],[D.x0,D.bottom]]
 c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const q of pts.slice(1))c.lineTo(q[0],q[1]);c.closePath();const g=c.createLinearGradient(D.x0,0,xf,0);g.addColorStop(0,'#6a3c1c');g.addColorStop(1,'#8a5a30');c.fillStyle=g;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 const L=(a,b)=>[D.x0+(xf-D.x0)*a,b]
 for(const [y0,y1] of [[.08,.42],[.5,.92]]){const q=[[D.x0+(xf-D.x0)*.12,D.top+(D.bottom-D.top)*y0-grow*.12],[D.x0+(xf-D.x0)*.88,D.top+(D.bottom-D.top)*y0-grow*.88*(1-2*y0)],[D.x0+(xf-D.x0)*.88,D.top+(D.bottom-D.top)*y1+grow*.88*(2*y1-1)],[D.x0+(xf-D.x0)*.12,D.top+(D.bottom-D.top)*y1+grow*.12*(2*y1-1)]]
  c.beginPath();c.moveTo(q[0][0],q[0][1]);for(const z of q.slice(1))c.lineTo(z[0],z[1]);c.closePath();c.fillStyle='#7a4a24';c.fill();c.lineWidth=5;c.stroke()}
 c.beginPath();c.arc(D.x0+(xf-D.x0)*.86,D.top+440,14,0,7);c.fillStyle='#e0b55a';c.fill();c.lineWidth=4;c.stroke();c.restore()}
// stairwell light spilling into the hallway when the door is open + lamp glow (n = night amount)
export function doorLights(c,v,n,open){v.mid(()=>{if(open>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3*Math.min(1,open*2);const D=DOOR
 const g=c.createLinearGradient(0,D.bottom,0,1500);g.addColorStop(0,'#fff0c0');g.addColorStop(1,'#fff0c000');c.fillStyle=g;c.beginPath();c.moveTo(D.x0,D.bottom);c.lineTo(D.x1,D.bottom);c.lineTo(D.x1+260,1500);c.lineTo(D.x0-200,1500);c.closePath();c.fill();c.restore()}
 if(n>0)light(c,800,0,600,'#ffe0a0',.3*n)})}
