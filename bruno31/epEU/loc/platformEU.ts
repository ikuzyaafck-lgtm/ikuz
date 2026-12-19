// platformEU — regional railway platform (overcast morning / reused gold in the city): grey sky, distant town, canopy with
// green steel beams, departure board 'GLEIS 2', track on layer 0 (train drawn with v.far(()=>trainCar(...))), concrete platform
// with tactile edge line, bench, red ticket machine, pillars. Layer 0 = sky/track/board, 1 = platform, 2 = pillar edge.
import {registerLoc,LW,LH} from '../kit'
import {text} from '../../core/style'
export const BOARD={x:1640,y:380,w:760,h:220},TRACK=1078,PLAMPS=[[700,330],[1500,330],[2300,330]],EDGE=1110
const INK='#211424'
// train car on layer 0: x0..x1, bottom y = TRACK, door at dx (layer x) opening 0..1
export function trainCar(c,x0,x1,dx,open=0,lit=0,inside:any=null){
 const y1=TRACK-14,y0=y1-860;c.save();c.lineJoin='round';c.lineWidth=8;c.strokeStyle=INK
 c.beginPath();c.roundRect(x0,y0,x1-x0,y1-y0,60);c.fillStyle='#eef0f2';c.fill();c.stroke()
 c.fillStyle='#2a8a7a';c.fillRect(x0+6,y1-150,x1-x0-12,70);c.fillStyle='#ffcf3f';c.fillRect(x0+6,y1-80,x1-x0-12,20)
 c.fillStyle='#5a6070';c.fillRect(x0+6,y0+20,x1-x0-12,16)
 for(let x=x0+60;x<x1-200;x+=300){if(Math.abs(x+120-dx)<300)continue;c.beginPath();c.roundRect(x,y0+110,240,300,24);c.fillStyle=lit?'#ffe3a0':'#2c3e5c';c.fill();c.stroke()
  c.fillStyle='#ffffff33';c.beginPath();c.moveTo(x+20,y0+390);c.lineTo(x+110,y0+130);c.lineTo(x+160,y0+130);c.lineTo(x+70,y0+390);c.fill()}
 // door
 const dw=150,dh=700,dy=y1-dh-20
 c.fillStyle='#4a5468';c.fillRect(dx-dw,dy,dw*2,dh);c.fillStyle='#2a3040';c.fillRect(dx-dw,dy,dw*2,dh*.25)
 if(inside){c.save();c.beginPath();c.rect(dx-dw,dy,dw*2,dh);c.clip();inside(dx,dy+dh,dw,dh);c.restore()}
 for(const s of [-1,1]){const ox=s*open*dw*.95;c.beginPath();c.rect(dx+(s<0?-dw:0)+ox,dy,dw,dh);c.fillStyle='#ffcf3f';c.fill();c.stroke()
  c.beginPath();c.roundRect(dx+(s<0?-dw:0)+ox+22,dy+40,dw-44,300,12);c.fillStyle='#2c3e5c';c.fill();c.stroke()}
 c.beginPath();c.rect(dx-dw,dy,dw*2,dh);c.stroke()
 c.beginPath();c.arc(dx+dw+40,dy+330,18,0,2*Math.PI);c.fillStyle=open>0?'#4fd17a':'#e5302a';c.fill();c.stroke()
 for(const x of [x0+160,x1-160]){c.beginPath();c.roundRect(x-110,y1-10,220,40,16);c.fillStyle='#3a3f4a';c.fill();c.stroke()}
 c.restore()}
registerLoc('platformEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1000,'#9fb0c6','#c9d3de','#e4e6e8'),0)
  for(let i=0;i<6;i++){const x=150+i*470,y=260+30*Math.sin(i*2.1);o(x,y,230,60,'#e6eaef',0);o(x+90,y-40,130,60,'#eef1f4',0)}
  // distant town (no names): roofs, a tower, trees
  const cols=['#c8b8a8','#b8c4cc','#d0c0b0','#c0c8b8']
  for(let i=0;i<12;i++){const x=-60+i*230,h=180+((i*73)%130),y=960-h;r(x,y,200,h,cols[i%4],5);p('#a05a4a',5,x-10,y,x+100,y-70,x+210,y);for(let k=0;k<2;k++)r(x+40+k*80,y+40,40,50,'#8fa4bc',3)}
  r(1260,520,110,440,'#c0b4a8',5);p('#6a7a6a',5,1240,520,1315,380,1390,520)
  for(let i=0;i<16;i++)o(i*170,960,110,70,i%2?'#6a8a5a':'#5a7a52',5)
  // opposite platform + track bed
  r(-20,960,LW+40,50,'#a8a8a0',5);r(-20,1010,LW+40,90,'#8a7a6a',5)
  for(let x=-20;x<LW;x+=70)r(x,1040,40,40,'#6a5a4a',3)
  line('#c8ccd4',10,-20,1052,LW,1052);line('#c8ccd4',10,-20,1074,LW,1074)
  // canopy (roof) with green beams
  r(-20,-20,LW+40,250,'#6f8a6a',7);for(let x=0;x<LW;x+=200)p('#52704e',5,x,230,x+100,120,x+200,230)
  r(-20,220,LW+40,40,'#3e5a3c',6)
  PLAMPS.forEach(([x,y])=>{line('#3a4352',6,x,260,x,y-20);r(x-70,y-20,140,24,'#3a4352',5,8);r(x-50,y+4,100,10,'#fff6d8',3,4)})
  // departure board
  line('#3a4352',8,BOARD.x+120,260,BOARD.x+120,BOARD.y);line('#3a4352',8,BOARD.x+BOARD.w-120,260,BOARD.x+BOARD.w-120,BOARD.y)
  r(BOARD.x,BOARD.y,BOARD.w,BOARD.h,'#1d3a8a',8,14);r(BOARD.x+20,BOARD.y+20,170,BOARD.h-40,'#ffffff',5,10);txt('2',BOARD.x+105,BOARD.y+BOARD.h/2+4,120,'#1d3a8a',0)
  txt('GLEIS',BOARD.x+105,BOARD.y+48,26,'#1d3a8a',0)
  r(-20,1000,LW+40,0,'',0)
 }
 if(j===1){
  r(-20,EDGE,LW+40,420,grad(0,EDGE,0,1520,'#c4c6cc','#a8aab2'),6)                              // concrete
  r(-20,EDGE-6,LW+40,36,'#e8e8ea',6);r(-20,EDGE+40,LW+40,26,'#ffd23f',5)                          // edge + tactile line
  for(let x=0;x<LW;x+=40)o(x+20,EDGE+53,7,7,'#e0b020',0)
  for(let x=-200;x<LW+200;x+=220)line('#8a8c9466',3,x,EDGE+70,x-140,1520)
  // pillars (go up out of frame)
  for(const x of [380,1300,2240]){r(x-40,-20,80,EDGE+50,'#4f6a4c',7);r(x-60,EDGE+20,120,40,'#3e5a3c',6,6)}
  // clock on the middle pillar
  o(1300,700,80,80,'#fffaf0',8);line(INK,8,1300,700,1300,645);line(INK,8,1300,700,1340,715)
  // bench
  r(500,1250,420,30,'#c84b3a',6,8);r(500,1180,420,30,'#c84b3a',6,8);r(530,1280,24,110,'#3a4352',5);r(866,1280,24,110,'#3a4352',5)
  // ticket machine
  r(1900,1060,190,330,'#e5302a',7,14);r(1925,1090,140,110,'#2c3e5c',5,8);r(1945,1230,100,20,'#211424',4,4);r(1935,1280,120,60,'#fffaf0',5,6);txt('TICKETS',1995,1310,22,'#211424',0)
  // bin + small sign 'BAHNSTEIG'
  r(1060,1280,90,120,'#3a4352',6,10);r(1050,1270,110,20,'#5a6478',5,6)
  r(2420,1100,24,300,'#3a4352',5);r(2330,1040,210,80,'#1d3a8a',6,8);txt('AUSGANG',2435,1080,30,'#fff',0)
 }
 if(j===2){r(LW-120,-40,180,1600,'#4f6a4c',8);r(-80,1380,520,200,'#9a9ca4',7,20)}
})
