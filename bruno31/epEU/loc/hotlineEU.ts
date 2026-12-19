// hotlineEU — bank call centre at night: cool grey-blue cubicles, panorama window with night towers, wall clock at 3:10,
// one desk lit by a desk lamp and a monitor (agent sits behind the desk; the scene draws her + headset + monitor content).
import {registerLoc,LW,LH} from '../kit'
// HMON (layer 1) monitor screen rect (3/4 turned to camera), HLAMPD (layer 1) desk-lamp head, HDESK top y, OWIN (layer 0) window
export const HMON={x:1560,y:760,w:330,h:210},HLAMPD=[950,780],HDESK=1080,OWIN={x:200,y:180,w:2200,h:560}
registerLoc('hotlineEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#8aa0c0','#6a7fa0'),0)
  r(OWIN.x-20,OWIN.y-20,OWIN.w+40,OWIN.h+40,'#c8d4e4',8,6);r(OWIN.x,OWIN.y,OWIN.w,OWIN.h,grad(0,OWIN.y,0,OWIN.y+OWIN.h,'#2a3a7a','#4a5aa0'),5)
  for(let k=0;k<11;k++){const x=OWIN.x+30+k*200,h=160+(k*97)%300;r(x,OWIN.y+OWIN.h-h,150,h,['#3a3f6a','#4a4a7a','#35406a'][k%3],4)
   for(let a=0;a<3;a++)for(let b=0;b<Math.floor(h/60)-1;b++)if((a*5+b*3+k)%4===0)r(x+20+a*42,OWIN.y+OWIN.h-h+24+b*60,24,30,'#ffd27a',0)}
  for(let k=1;k<5;k++)line('#c8d4e4',10,OWIN.x+k*OWIN.w/5,OWIN.y,OWIN.x+k*OWIN.w/5,OWIN.y+OWIN.h)
  // wall clock 3:10 + sign
  o(2470,170,70,70,'#ffffff',7);line('#211424',8,2470,170,2470,125);line('#211424',8,2470,170,2512,160)
  r(900,40,800,100,'#2b3a8a',6,12);txt('KUNDENSERVICE',1300,92,56,'#ffffff','#14183a')
  r(-20,800,LW+40,240,'#7b8db0',6);r(-20,1010,LW+40,34,'#5a6a88',5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,grad(0,1040,0,1520,'#5a6680','#465068'),6);for(let x=0;x<LW;x+=160)for(let y=1060;y<1520;y+=160)r(x,y,150,150,'#ffffff08',0)
  // cubicle partitions (left + right of the lit desk)
  r(100,760,640,420,'#6f7f9a',7,8);r(100,740,640,30,'#9aa8c0',6,6);r(2060,760,640,420,'#6f7f9a',7,8);r(2060,740,640,30,'#9aa8c0',6,6)
  r(160,700,200,60,'#14141c',6,6);r(2200,700,200,60,'#14141c',6,6)
  // the desk (agent sits behind it), monitor turned 3/4 to camera, desk lamp, mug, plant, papers
  r(760,HDESK,1340,50,'#c9b48a',7,6);r(800,HDESK+50,1260,330,'#a8946e',7,6);line('#211424',5,1430,HDESK+60,1430,HDESK+370)
  p('#14141c',7,HMON.x-20,HMON.y-20,HMON.x+HMON.w+30,HMON.y-40,HMON.x+HMON.w+30,HMON.y+HMON.h+40,HMON.x-20,HMON.y+HMON.h+20);r(HMON.x+140,HMON.y+HMON.h+30,40,90,'#14141c',5)
  r(HMON.x,HMON.y,HMON.w,HMON.h,'#cfe0f0',4,4)
  line('#211424',9,HLAMPD[0]-80,HDESK,HLAMPD[0]-60,HLAMPD[1]+60,HLAMPD[0],HLAMPD[1]);p('#e5302a',6,HLAMPD[0]-50,HLAMPD[1]-30,HLAMPD[0]+70,HLAMPD[1]-50,HLAMPD[0]+60,HLAMPD[1]+30);r(HLAMPD[0]-120,HDESK-12,90,14,'#211424',4,4)
  r(1150,HDESK-70,70,70,'#ffffff',6,8);r(1215,HDESK-55,26,36,'',5,10)
  r(1950,HDESK-120,80,120,'#e5302a',6,6);o(1990,HDESK-150,70,50,'#4fd17a',6)
  r(1300,HDESK-14,200,14,'#ffffff',4,2)
 }
 if(j===2){r(-60,1400,560,200,'#465068',7,10);o(LW+20,1420,260,180,'#3e6d3f',7)}
})
