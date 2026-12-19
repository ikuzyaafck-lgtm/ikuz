// hallEU — Bruno's flat, hallway at night: mustard wallpaper with green wainscot, front door (left), coat hooks with jackets,
// mirror, sideboard with key bowl, Wurst's basket + bowl (right), one warm pendant lamp. Bruno's own jacket is drawn by the scene.
import {registerLoc,LW,LH} from '../kit'
// DOOR (layer 0) door leaf rect, HLAMP (layer 0) bulb, HOOKX/HOOKY (layer 0) Bruno's free hook, BASKET/BOWL (layer 1)
export const DOOR={x:280,y:300,w:400,h:740},HLAMP=[1350,250],HOOK=[1500,520],BASKET=[2230,1400],BOWL=[1960,1420],HFLOOR=1440
registerLoc('hallEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#f0c766','#d9a84a'),0)
  for(let x=0;x<LW;x+=110){line('#c48a3a55',8,x,0,x,700);for(let y=60;y<700;y+=140)o(x+55,y,10,16,'#fff4d055',0)}
  r(-20,700,LW+40,340,'#4f8a6a',6);for(let x=0;x<LW;x+=170)r(x+20,740,130,250,'#5f9a7a',4,6);r(-20,690,LW+40,24,'#fff4d0',5)
  // front door with frame, peephole, handle, name plate
  r(DOOR.x-40,DOOR.y-40,DOOR.w+80,DOOR.h+40,'#fff4d0',7,4);r(DOOR.x,DOOR.y,DOOR.w,DOOR.h,'#b0482e',7,4)
  r(DOOR.x+50,DOOR.y+60,DOOR.w-100,280,'#a03c26',5,6);r(DOOR.x+50,DOOR.y+400,DOOR.w-100,280,'#a03c26',5,6)
  o(DOOR.x+DOOR.w/2,DOOR.y+30,12,12,'#d8d0c0',4);r(DOOR.x+DOOR.w-80,DOOR.y+380,50,22,'#ffcf3f',5,8);o(DOOR.x+DOOR.w-60,DOOR.y+420,14,14,'#ffcf3f',4)
  // coat rail + hooks + jackets (yellow raincoat, blue jacket); hook HOOK left free for the scene
  r(800,480,900,34,'#7a4a2a',6,6)
  for(const x of [900,1150,1500])o(x,530,12,12,'#d8d0c0',4)
  p('#ffcf3f',6,860,530,940,530,990,800,960,830,840,830,810,800);line('#211424',4,900,540,900,820)
  p('#2f5bff',6,1110,530,1190,530,1240,760,1200,790,1100,790,1060,760);o(1150,560,30,16,'#2448c8',4)
  // mirror + sideboard
  r(1760,250,300,380,'#d8d0c0',8,150);r(1790,280,240,320,grad(1790,280,2030,600,'#cfeaf5','#8fbfd8'),5,120);line('#ffffff88',10,1840,360,1900,300)
  // pendant lamp
  line('#211424',5,HLAMP[0],-20,HLAMP[0],HLAMP[1]-60);p('#2a8a6a',6,HLAMP[0]-90,HLAMP[1],HLAMP[0]+90,HLAMP[1],HLAMP[0]+40,HLAMP[1]-70,HLAMP[0]-40,HLAMP[1]-70);o(HLAMP[0],HLAMP[1]+8,30,18,'#fff3b0',5)
  // framed photo
  r(2200,300,260,200,'#7a4a2a',7,6);r(2220,320,220,160,'#8fd0ff',4,4);o(2290,420,40,46,'#c47a3a',4);o(2370,400,46,52,'#e5302a',4)
  r(-20,1010,LW+40,34,'#3a6a52',5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,grad(0,1040,0,1520,'#c08a5a','#a06e44'),6);for(let x=-100;x<LW;x+=120)line('#00000018',3,x,1040,x-70,1520)
  r(500,1150,1500,240,'#b8304a',7,14);r(540,1180,1420,180,'#d84a5a',0,10);for(let k=0;k<10;k++)o(620+k*140,1270,30,30,'#ffcf3f',4)      // runner rug
  // shoe rack + sideboard with key bowl
  r(740,1180,260,140,'#7a4a2a',7,6);line('#211424',5,740,1250,1000,1250);for(let k=0;k<3;k++){o(790+k*80,1235,34,14,['#e5302a','#2fb8d0','#ffffff'][k],4);o(790+k*80,1305,34,14,['#211424','#ffcf3f','#e5302a'][k],4)}
  r(1720,960,420,40,'#7a4a2a',7,6);r(1740,1000,380,260,'#8a5a3a',7,6);line('#211424',5,1930,1000,1930,1260);o(1880,1130,10,10,'#ffcf3f',3);o(1980,1130,10,10,'#ffcf3f',3)
  o(1830,945,60,22,'#2fb8d0',5);o(2000,940,20,30,'#4fd17a',5)
  // Wurst's basket + bowl
  o(BASKET[0],BASKET[1]-40,210,80,'#c47a3a',7);o(BASKET[0],BASKET[1]-50,170,56,'#e8708a',5);o(BOWL[0],BOWL[1]-14,70,24,'#2f5bff',6);o(BOWL[0],BOWL[1]-24,52,12,'#1a2a6a',3)
 }
 if(j===2){o(LW+40,1450,320,200,'#3e6d3f',7);r(-120,1350,360,240,'#7a4a2a',7,12)}
})
