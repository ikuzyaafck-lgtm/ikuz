// kitchenEU — Bruno's modern kitchen in the morning: mint cabinets, wooden worktop, terracotta tile backsplash,
// window with morning sky (left), fridge (right), toaster + coffee machine. The table is drawn by the scene (it must cover Bruno's legs).
import {registerLoc,LW,LH} from '../kit'
// light sources / props for passes: window glass (layer 0), wall clock centre (layer 0, drawn by scene), toaster slot (layer 0), fridge (layer 0)
export const KWIN={x:300,y:250,w:560,h:470},KCLOCK=[1330,330],TOASTER=[1880,862],TABLE={x0:820,x1:1880,top:1170},FLOOR=1450
registerLoc('kitchenEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#fbe9d2','#f3d9bd'),0)                                  // warm cream wall
  // upper cabinets (mint) left + right of the clock
  for(let k=0;k<3;k++){r(960+(k>0?k*0+0:0)+k*0,0,0,0,'',0)}
  for(const [x,w] of [[930,300],[1500,300],[1820,260]]){r(x,120,w,300,'#8fd3b8',7,10);line('#211424',5,x+w/2,130,x+w/2,410);o(x+w/2-24,380,8,8,'#fffaf0',4);o(x+w/2+24,380,8,8,'#fffaf0',4)}
  // window (left) — morning sky, birch twigs, sill with herbs
  r(KWIN.x-24,KWIN.y-24,KWIN.w+48,KWIN.h+48,'#fffaf0',8,8);r(KWIN.x,KWIN.y,KWIN.w,KWIN.h,grad(0,KWIN.y,0,KWIN.y+KWIN.h,'#7cc4f2','#d8f0ff'),5)
  o(420,340,80,26,'#fff',0);o(720,300,60,20,'#fff',0)
  for(let k=0;k<4;k++)r(KWIN.x+20+k*135,KWIN.y+KWIN.h-150+(k%2)*40,110,150-(k%2)*40,['#f2c9a0','#cfd8f0','#e8b8c8','#d8e8c0'][k],4)
  line('#fffaf0',10,KWIN.x+KWIN.w/2,KWIN.y,KWIN.x+KWIN.w/2,KWIN.y+KWIN.h);line('#fffaf0',10,KWIN.x,KWIN.y+KWIN.h*.45,KWIN.x+KWIN.w,KWIN.y+KWIN.h*.45)
  r(KWIN.x-40,KWIN.y+KWIN.h+20,KWIN.w+80,26,'#fffaf0',6,6)
  for(let k=0;k<3;k++){r(KWIN.x+60+k*170,KWIN.y+KWIN.h-40,70,60,'#d8703a',5,6);o(KWIN.x+95+k*170,KWIN.y+KWIN.h-60,44,34,['#4f9a4c','#6ab55a','#3f8a46'][k],5)}
  // counter run with terracotta backsplash
  r(900,560,1300,370,'#e8875a',0);for(let y=560;y<930;y+=62)line('#c96a40',3,900,y,2200,y);for(let x=900;x<2200;x+=92)line('#c96a40',3,x,560,x,930)
  r(880,920,1340,40,'#c79a62',6,6)                                                              // worktop
  r(900,960,1300,100,'#8fd3b8',6)                                                               // lower cabinet tops (rest hidden by table)
  // coffee machine + kettle + toaster on the worktop
  r(1000,760,170,160,'#3a3a46',6,14);r(1030,790,110,50,'#211424',4,6);o(1085,815,14,14,'#ff6a3d',3);r(1050,870,70,50,'#fffaf0',5,6)
  p('#cfd8e6',6,1260,920,1280,820,1380,820,1400,920);line('#211424',8,1385,840,1420,860,1400,890)
  r(1800,840,170,80,'#e5302a',6,18);r(1830,830,40,14,'#211424',3,4);r(1890,830,40,14,'#211424',3,4)
  r(1560,800,160,120,'#fffaf0',6,10);for(let k=0;k<3;k++)o(1600+k*40,790,22,16,'#e8a85a',4)          // Brötchen basket
  // fridge (right)
  r(2260,240,300,820,'#e9eef4',7,18);line('#211424',6,2260,560,2560,560);r(2290,320,16,160,'#9aa3ad',4,6);r(2290,600,16,200,'#9aa3ad',4,6)
  for(let k=0;k<3;k++)r(2360+k*60,380+k*30,46,46,['#ffcf3f','#2fb8d0','#ff6a3d'][k],4,6)          // magnets
  // calendar left wall
  r(70,300,170,230,'#fffaf0',6,6);r(70,300,170,60,'#e5302a',6,6);for(let a=0;a<3;a++)for(let b=0;b<3;b++)r(90+a*50,380+b*45,36,32,'#e8e4f0',3,4)
  r(-20,1040,LW+40,24,'#c79a62',5)
 }
 if(j===1){
  r(-20,1050,LW+40,480,grad(0,1050,0,1520,'#d8c3a8','#bfa686'),6)                             // light oak floor
  for(let x=-200;x<LW;x+=170)line('#a0866655',3,x,1050,x-120,1520)
  r(-20,1056,LW+40,0,'',0)
  o(420,1380,240,50,'#6fbfa8',6)                                                                 // round mat
  // dog bowl with name
  o(560,1400,70,26,'#e5302a',6);o(560,1392,50,14,'#8a5a3a',3)
 }
 if(j===2){r(2480,1250,200,400,'#8fd3b8',7,10);o(-40,1480,220,160,'#4f8a4c',7)}
})
