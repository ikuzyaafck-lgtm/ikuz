// trainingFB — FC BLITZ training ground by day (bright, fresh). Layer 0 = sky + clouds, hills, poplar/round trees, the clubhouse
// (right: white/blue building, big "FC BLITZ" sign + crest, terrace with umbrellas), flag pole, a tall green ball-stop net along the back.
// Layer 1 = deep training pitch (mowing stripes, side line, centre-circle piece), back fence with ad tarp (y 860–905), slalom cones,
// two small mini goals, a ball net bag full of balls, a bench with jackets + water bottles, ladder drill on the grass.
// Layer 2 = blurred net post + cone at the bottom corners.
// Depth: trainS(y)=(y-TVP)/(TFLOOR-TVP) → h = 640*trainS(y). Free action zone (keep props out): x 850–1850, y 1050–1430.
// Anchors: COACH spot (back, pointing): [x,y]; KICK spot (Bruno + ball): [x,y]; MINIGOAL positions; NETBAG; BENCH.
// Camera: Z .8–1.8, fx 900–1700, fy 820–1000. Wide Z .85 shows the clubhouse sign + whole pitch.
import {registerLoc,LW,LH} from '../../epMIL/kit'
export const TVP=640,TFLOOR=1430
export const trainS=(y:number)=>Math.max(.05,(y-TVP)/(TFLOOR-TVP))
export const COACH=[1880,1000],KICK=[1250,1250],MINIGOAL=[[520,1010],[2150,1080]],NETBAG=[640,1290],BENCH=[300,960]
const INK='#211424'
registerLoc('trainingFB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const S=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 if(j===0){
  r(-320,-320,LW+640,LH+640,grad(0,-300,0,950,'#2a66d0','#5aa0ee','#b8e4ff','#eef9ff'),0)
  glow(300,80,380,'#fff8d8cc');o(300,80,64,64,'#fff6cc',0)
  for(let i=0;i<8;i++){const x=-200+i*430,y=120+60*Math.sin(i*1.7);o(x,y,160,44,'#ffffff',0);o(x+60,y-26,96,44,'#ffffff',0);o(x-56,y+6,80,30,'#f2f8ff',0)}
  // hills
  c.beginPath();c.moveTo(-320,820);for(let x=-320;x<=LW+320;x+=40)c.lineTo(x,700-50*Math.sin(x/380)-30*Math.sin(x/170));c.lineTo(LW+320,1100);c.lineTo(-320,1100);c.closePath();c.fillStyle='#8fcf7a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  // trees row
  for(let i=0;i<22;i++){const x=-300+i*150+(i%3)*20,h=180+(i*53)%120
   if(i%3===0){r(x-8,880-h*.4,16,h*.4,'#7a5236',4);o(x,880-h*.62,44,h*.42,'#3f9a4a',5)}else{r(x-10,880-h*.35,20,h*.35,'#7a5236',4);o(x,880-h*.55,h*.32,h*.3,i%2?'#4fae52':'#3c9446',5);o(x-h*.15,880-h*.5,h*.2,h*.18,'#5cbd5c',0)}}
  // clubhouse (right)
  r(1760,560,760,360,'#f4f6fb',7,6);r(1740,520,800,60,'#1f56c8',7,8);r(1760,820,760,100,'#e2e7f0',6)
  for(let k=0;k<6;k++)r(1790+k*120,640,90,110,'#9ed6f6',5,6)
  r(2080,780,120,140,'#1f56c8',6,6);o(2185,850,6,6,'#ffd23f',0)
  r(1830,380,520,130,'#ffffff',8,14);txt('FC BLITZ',2090,445,92,'#1f56c8',INK)
  o(1760,440,62,62,'#1f56c8',7);p('#ffd23f',4,1768,398,1740,446,1762,446,1748,486,1786,430,1764,430,1778,398)        // crest with lightning bolt
  for(const ux of [1840,2380]){line('#3a4352',6,ux,860,ux,760);p('#ffd23f',5,ux-80,770,ux+80,770,ux,720)}
  line('#c9ccd6',8,2600,920,2600,360);o(2600,356,10,10,'#ffd23f',4);r(2600,370,170,100,'#1f56c8',5);r(2600,405,170,30,'#ffffff',0)
  // ball-stop net along the back
  for(let x=-300;x<LW+300;x+=320)line('#3a4352',10,x,560,x,920)
  c.save();c.globalAlpha=.35;for(let x=-300;x<LW+300;x+=26)line('#1a3a22',2,x,570,x,920);for(let y=570;y<920;y+=26)line('#1a3a22',2,-300,y,LW+300,y);c.restore()
  line('#3a4352',8,-300,570,LW+300,570)
  r(-320,900,LW+640,600,'#4fb04e',0)
 }
 if(j===1){
  r(-320,880,LW+640,LH,'#52bb52',0)
  for(let k=0;k<16;k++){const s0=.3+k*.1,y0=TVP+(TFLOOR-TVP)*s0,y1=TVP+(TFLOOR-TVP)*(s0+.1);if(k%2)r(-320,y0,LW+640,y1-y0,'#5ec85c',0)}
  // white side line + centre circle piece
  const W2=(y)=>Math.max(3,10*trainS(y))
  c.lineWidth=W2(960);c.strokeStyle='#f4f8f0';c.beginPath();c.moveTo(-320,960);c.lineTo(LW+320,960);c.stroke()
  c.beginPath();c.ellipse(1300,1180,900,190,0,Math.PI*1.08,Math.PI*1.92);c.lineWidth=W2(1100);c.stroke()
  // back fence with tarp
  r(-320,860,LW+640,46,'#1f56c8',5);for(let x=-300;x<LW+300;x+=420){r(x,866,300,34,'#ffffff',3,4);txt('FC BLITZ',x+150,884,24,'#1f56c8',0)}
  // bench with jackets + bottles (back left)
  S(BENCH[0],BENCH[1],trainS(BENCH[1]),()=>{r(-260,-120,520,26,'#b07a48',6,4);r(-240,-94,20,94,'#6a4a30',5);r(220,-94,20,94,'#6a4a30',5)
   r(-200,-170,120,52,'#1f56c8',5,10);r(-60,-160,100,42,'#26324f',5,10);for(let k=0;k<4;k++){r(80+k*36,-176,24,56,k%2?'#4fd1ff':'#ffd23f',4,6)}})
  // ladder drill
  S(1000,980,trainS(980),()=>{for(let k=0;k<9;k++)r(-460+k*110,-8,8,60,'#ffd23f',2);line('#ffd23f',6,-470,-8,450,-8);line('#ffd23f',6,-470,52,450,52)})
  // slalom cones (right of the action zone, receding)
  const cone=(x,y)=>S(x,y,trainS(y),()=>{p('#ff7a1a',5,-40,0,40,0,10,-96,-10,-96);r(-26,-56,52,14,'#ffffff',0);r(-52,-8,104,12,'#ff7a1a',4,4)})
  for(let k=0;k<6;k++)cone(1950+k*90,1000+k*55);cone(700,1000);cone(900,1030);cone(1700,1010)
  // mini goals
  for(const [gx,gy] of MINIGOAL)S(gx,gy,trainS(gy),()=>{c.save();c.globalAlpha=.5;for(let k=0;k<=12;k++)line('#ffffff',2,-200+k*33,-150,-180+k*30,-20);for(let k=0;k<=5;k++)line('#ffffff',2,-200,-150+k*26,200,-150+k*26);c.restore()
   c.beginPath();c.moveTo(-200,0);c.lineTo(-200,-150);c.lineTo(200,-150);c.lineTo(200,0);c.lineWidth=18;c.strokeStyle=INK;c.stroke();c.lineWidth=11;c.strokeStyle='#ffffff';c.stroke()})
  // ball net bag
  S(NETBAG[0],NETBAG[1],trainS(NETBAG[1]),()=>{for(let k=0;k<7;k++){const bx=-90+(k%4)*60+(k>3?30:0),by=-40-(k>3?60:0);o(bx,by,34,34,'#ffffff',5);o(bx,by,11,11,'#22202a',0)}
   c.save();c.globalAlpha=.6;for(let k=0;k<8;k++)line('#3a2a1a',3,-130+k*35,-130,-120+k*32,0);c.restore();line('#3a2a1a',5,-120,-130,0,-170,120,-130)})
  // grass tufts
  for(let k=0;k<70;k++){const y=900+rnd()*600,x=-300+rnd()*3200,s=trainS(y);line('#3e9c42',3,x,y,x-6*s,y-14*s);line('#3e9c42',3,x+6*s,y,x+8*s,y-12*s)}
 }
 if(j===2){r(-60,700,40,820,'#3a4352',6);c.save();c.globalAlpha=.3;for(let y=720;y<1520;y+=30)line('#1a3a22',3,-300,y,-20,y);c.restore()
  S(2500,1520,1.4,()=>{p('#ff7a1a',6,-40,0,40,0,10,-96,-10,-96);r(-26,-56,52,14,'#ffffff',0)})}
})
