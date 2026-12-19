// stairsEU — stairwell landing in front of Bruno's flat (morning, overcast): teal tiles + mustard wall, stairs up left,
// window with grey sky, Bruno's blue flat door (centre right) with doorbell + name label, terracotta floor, doormat.
import {registerLoc,LW,LH} from '../kit'
// DOOR = door opening on layer 0 (draw the open state in the scene), BELL = doorbell button (layer 0), STWIN = window glass (layer 0), STLAMP = ceiling lamp
export const DOOR={x:1400,y:430,w:380,h:610},BELL=[1290,740],STWIN={x:180,y:300,w:420,h:460},STLAMP=[1100,140],FLOOR=1430
registerLoc('stairsEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#f4dc8c','#ead07a'),0)                                  // mustard wall
  r(-20,700,LW+40,360,'#5fb3a0',0);for(let x=-20;x<LW;x+=60)line('#4a9a88',3,x,700,x,1040);for(let y=700;y<1040;y+=60)line('#4a9a88',3,-20,y,LW,y)
  r(-20,686,LW+40,20,'#2f7f70',5)
  // window (overcast sky, houses opposite)
  r(STWIN.x-24,STWIN.y-24,STWIN.w+48,STWIN.h+48,'#fffaf0',7,6);r(STWIN.x,STWIN.y,STWIN.w,STWIN.h,grad(0,300,0,760,'#9fb4cc','#d6e0ea'),5)
  for(let k=0;k<3;k++){const x=STWIN.x+20+k*140;r(x,560-k*40,120,200+k*40,['#e8c4b0','#c8d0dc','#e0d0a0'][k],4);for(let m=0;m<2;m++)r(x+20+m*50,600-k*40,30,40,'#7f98b8',3)}
  o(STWIN.x+120,STWIN.y+90,90,26,'#eef2f6',0);o(STWIN.x+300,STWIN.y+60,110,30,'#eef2f6',0)
  line('#fffaf0',10,STWIN.x+STWIN.w/2,STWIN.y,STWIN.x+STWIN.w/2,STWIN.y+STWIN.h);r(STWIN.x-40,STWIN.y+STWIN.h+20,STWIN.w+80,24,'#fffaf0',6,4)
  r(STWIN.x+40,STWIN.y+STWIN.h-50,70,70,'#d8643a',5,6);o(STWIN.x+75,STWIN.y+STWIN.h-80,50,40,'#4f8a4c',5)
  // stairs going up to the left behind (steps + banister)
  for(let k=0;k<8;k++){const x=1180-k*110,y=1040-k*80;r(x-110,y-80,110,80,'#c9b28a',5)}
  for(let k=0;k<8;k++){const x=1130-k*110;line('#7a4a2a',8,x,1000-k*80,x,760-k*80)}
  line('#7a4a2a',16,1200,740,300,90)
  // flat door + frame
  r(DOOR.x-40,DOOR.y-40,DOOR.w+80,DOOR.h+40,'#fffaf0',7,6);r(DOOR.x,DOOR.y,DOOR.w,DOOR.h,'#2f5d9a',7,4)
  r(DOOR.x+40,DOOR.y+40,DOOR.w-80,250,'#3a6db0',5,6);r(DOOR.x+40,DOOR.y+320,DOOR.w-80,250,'#3a6db0',5,6)
  o(DOOR.x+DOOR.w-50,DOOR.y+330,18,18,'#ffcf3f',5);o(DOOR.x+DOOR.w/2,DOOR.y+170,10,10,'#211424',4)
  r(BELL[0]-50,BELL[1]-90,100,170,'#e8e2d8',5,8);r(BELL[0]-40,BELL[1]-70,80,34,'#fffaf0',3,4);txt('BRUNO',BELL[0],BELL[1]-53,18,'#211424',0);o(BELL[0],BELL[1]+20,20,20,'#ffcf3f',5)
  // ceiling lamp
  line('#211424',5,STLAMP[0],-20,STLAMP[0],100);o(STLAMP[0],140,120,40,'#fffaf0',6)
  // house rules + mailbox
  r(2160,380,260,320,'#fffaf0',6,6);txt('HAUSORDNUNG',2290,420,26,'#211424',0);for(let k=0;k<6;k++)line('#a8a0b0',6,2190,470+k*36,2390,470+k*36)
  r(2190,760,240,150,'#8a93a0',6,6);for(let k=0;k<2;k++)r(2210+k*110,790,90,30,'#5a6478',4,4)
  r(-20,1030,LW+40,30,'#8a6a4a',5)
 }
 if(j===1){
  r(-20,1050,LW+40,480,grad(0,1050,0,1520,'#c8704a','#a85a3a'),6)
  for(let x=-100;x<LW+200;x+=140)line('#8a442a66',3,x,1050,x-120,1520);for(let y=1100;y<1520;y+=80)line('#8a442a66',3,-20,y,LW,y)
  r(1440,1330,300,70,'#6a8a3c',6,10);txt('HALLO',1590,1366,34,'#e8f0c0',0)
  r(1150,1180,110,220,'#c84b3a',6,10);line('#211424',8,1180,1180,1170,1000);line('#2f5d9a',8,1220,1180,1240,1010);o(1170,995,26,14,'#211424',4)
  r(2050,1270,380,30,'#8a5a3a',6,6);r(2060,1300,20,100,'#8a5a3a',5);r(2400,1300,20,100,'#8a5a3a',5)
  o(2140,1255,50,20,'#e5302a',5);o(2260,1255,50,20,'#2fb8d0',5);o(2360,1255,40,18,'#ffcf3f',5)
  for(let k=0;k<4;k++)r(-20,1060+k*70,560-k*120,70,'#b39a72',5)
  line('#7a4a2a',14,600,1000,-20,1320);for(let k=0;k<5;k++)line('#7a4a2a',8,560-k*130,1020+k*66,560-k*130,1080+k*66)
 }
 if(j===2){o(LW+40,1470,280,200,'#3e6d3f',7);o(LW-60,1380,160,120,'#4f8a4c',6);r(-40,880,90,700,'#7a4a2a',7,10)}
})
