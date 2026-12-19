// busEU — modern city bus inside: light-grey panels, LED strip ceiling, amber stop display, deep-blue seats with confetti
// pattern along the window wall, red-orange poles with STOP buttons, heater grill under the windows. Owner: agent 2.
// Windows are punched out of layer 0: draw outsideEU(c,t) in screen space BEFORE view2(). seatFront(c) covers seated legs.
import {registerLoc,pen,LW,LH} from '../kit'
export const BWIN=[[90,540],[720,540],[1350,540],[1980,540]] as any   // window x,width (y 300..800)
export const SEATS=[400,760,1300,1660,2200],POLES=[600,1480,2420],HEATER={y:1000,x0:40,x1:2560},FLOORB=1250
registerLoc('busEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,300,grad(0,0,0,280,'#eef0f4','#d6dae2'),6)
  r(-20,40,LW+40,26,'#ffffff',4);glow(LW/2,52,1400,'#ffffff66')                                     // LED strip
  r(980,110,640,110,'#1a1a22',7,12);txt('NÄCHSTER HALT: RATHAUS',1300,166,40,'#ffb22e','')        // stop display
  r(120,130,620,90,'#2fb8d0',5,10);txt('TICKET IN DER APP',430,176,36,'#fff','#1a5a6a')
  r(1860,130,620,90,'#ff7a5a',5,10);txt('BITTE HINTEN AUSSTEIGEN',2170,176,30,'#fff','#7a2a1a')
  r(-20,280,LW+40,720,grad(0,280,0,1000,'#e4e7ec','#c9ced8'),6)
  r(-20,1000,LW+40,250,grad(0,1000,0,1250,'#b9bfca','#a3aab6'),6)
  r(HEATER.x0,1010,HEATER.x1-HEATER.x0,40,'#8a93a0',5,8);for(let x=HEATER.x0+20;x<HEATER.x1;x+=30)line('#5a6370',4,x,1016,x,1044)
  r(-20,1250,LW+40,300,grad(0,1250,0,LH,'#5e6674','#4a5160'),6);for(let x=0;x<LW;x+=60)for(let y=1280;y<LH;y+=50)o(x+(y%100?30:0),y,5,3,'#ffd84a88',0)
  for(const [x,w] of BWIN)r(x-22,278,w+44,544,'#7a828e',7,24)
  c.save();c.globalCompositeOperation='destination-out';for(const [x,w] of BWIN){c.beginPath();c.roundRect(x,300,w,500,18);c.fill()}c.restore()
  for(const [x,w] of BWIN){c.lineWidth=7;c.strokeStyle='#211424';c.beginPath();c.roundRect(x,300,w,500,18);c.stroke();r(x,330,w,10,'#7a828e',3);p('#ffffff28',0,x+40,520,x+150,520,x+60,780,x-20,780)}
 }
 if(j===1){
  r(-20,1250,LW+40,300,'#00000000',0)
  // seats (backrests against the wall)
  SEATS.forEach((x)=>{r(x-150,820,300,280,grad(0,820,0,1100,'#2a4ab8','#1d3590'),7,30);for(let k=0;k<9;k++)o(x-120+(k*37)%240,860+(k*53)%200,9,9,['#ff7a5a','#ffcf3f','#2fd0e0'][k%3],0);r(x-110,800,220,40,'#8a93a0',6,14)})
  // poles + stop buttons + strap rail
  POLES.forEach((x)=>{r(x-15,-20,30,1290,'#ff5a3a',7,10);r(x-34,900,68,52,'#e5302a',6,12);txt('STOP',x,926,20,'#fff','')})
  r(-20,250,LW+40,20,'#bfc4cc',5,8);for(let x=160;x<LW;x+=240){line('#2a2238',6,x,270,x,360);o(x,392,28,32,'#ff5a3a',7)}
 }
 if(j===2){for(const x of [-40,LW+40])r(x-40,-20,80,1540,'#ff5a3a',8,12)}
})
// seat fronts (mid coords): cover passengers' legs
export function seatFront(c){const {r}=pen(c);SEATS.forEach((x)=>{r(x-150,1140,300,112,'#14286e',7,10);r(x-160,1095,320,60,'#1d3590',7,18);r(x-120,1236,240,14,'#5a6370',5)})}
// passing city, screen space (draw BEFORE view2 so it shows through the windows). sp = speed scale
export function outsideEU(c,t,sp=1,W=1920,H=1080){
 const {r,o,p,line,glow,grad}=pen(c)
 r(-5,-5,W+10,H+10,grad(0,0,0,H,'#4fb0f0','#b8e6ff','#fff0cc'),0)
 const scroll=(spd,per)=>((t*spd*sp)%per+per)%per
 for(let i=0;i<4;i++){const x=W+300-((i*640+scroll(25,2560))%2560),y=120+40*Math.sin(i*2.1);o(x,y,150,40,'#ffffffdd',0);o(x+60,y-22,80,36,'#fff',0)}
 const cols=['#f6d7b0','#b9d8ea','#e8c4d8','#cfe6c0','#f2e6a8','#d8c8f0']
 const b=scroll(260,3000)
 for(let i=0;i<10;i++){const x=W+300-((i*300+b)%3000),hh=420+((i*131)%260),ww=280;r(x,H*.78-hh,ww,hh,cols[i%6],5);for(let a=0;a<2;a++)for(let k=0;k<Math.floor((hh-80)/120);k++)r(x+50+a*110,H*.78-hh+40+k*120,70,80,'#6fa0d0',4,3)}
 r(-5,H*.78,W+10,H*.25,'#b6a8b4',0);r(-5,H*.86,W+10,H*.2,'#57506a',0)
 const d=scroll(1100,2200);for(let i=0;i<4;i++){const x=W+300-((i*550+d)%2200);r(x-12,H*.45,24,H*.45,'#3a4352',4);r(x-12,H*.45,90,20,'#3a4352',4,6);o(x+200,H*.6,120,110,'#3f9a4a',6);r(x+190,H*.66,20,H*.2,'#7a4a2a',4)}
}
