// runstreet97 — sunny shopping street for the run across town: candy-coloured shop fronts with striped awnings,
// wide sidewalk (feet y ~1400–1460), lamp posts and bollards. Run direction: left → right.
import {registerLoc,LW,LH} from '../kit'
registerLoc('runstreet97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#4aa8f0','#9ad8ff','#e8f7ff'),0)
  for(let i=0;i<6;i++){const x=150+i*480;o(x,160,150,46,'#ffffffdd',0);o(x+70,135,90,40,'#ffffffdd',0)}
  const cols=['#7fd6c2','#ff9fb6','#ffd85a','#8fb8ff','#ffb07a','#c8a6ff'],names=['EIS','SCHUHE','BLUMEN','OBST','FRISEUR','BÜCHER']
  for(let i=0;i<9;i++){const x=-40+i*300,w=290,h=640+60*(i%3),y=1060-h,col=cols[i%6]
   r(x,y,w,h,col,7);r(x-6,y-26,w+12,30,'#fff3e0',6)
   for(let a=0;a<3;a++)for(let b=0;b<2;b++)r(x+28+a*86,y+40+b*130,60,90,'#fff8d8',5,6)
   r(x+20,y+h-330,w-40,46,'#fff8e8',6,8);txt(names[i%6],x+w/2,y+h-307,36,'#211424','')
   for(let k=0;k<6;k++)p(k%2?'#ffffff':['#e5484d','#2f9e8f','#3a7bd5'][i%3],5,x+10+k*45,y+h-280,x+55+k*45,y+h-280,x+55+k*45,y+h-220,x+10+k*45,y+h-200)
   r(x+30,y+h-200,140,170,grad(0,y+h-200,0,y+h,'#bfe8ff','#6fa8d0'),6,6);r(x+190,y+h-190,70,190,'#7a4a2a',6,6)}
  r(-20,1050,LW+40,LH,grad(0,1050,0,LH,'#d8c0a8','#bfa48c'),5)
 }
 if(j===1){
  r(-20,1060,LW+40,480,grad(0,1060,0,1520,'#f0d2b0','#dcb08a'),6)
  for(let x=0;x<LW+200;x+=130)line('#a0785a44',3,x,1065,x-60,1520)
  for(let y of [1140,1240,1360])line('#a0785a44',3,-20,y,LW+20,y)
  for(let i=0;i<4;i++){const x=320+i*650;r(x-12,560,24,560,'#2d3a4a',6);r(x-50,520,100,56,'#2d3a4a',6,12);o(x,580,34,20,'#fff4c0',5)}
  for(let i=0;i<3;i++){const x=650+i*650;r(x-60,1010,120,110,'#5aa35a',6,10);o(x,960,120,110,'#5fb85a',7);o(x-40,920,50,50,'#7ad06a',0)}
  for(let i=0;i<8;i++)r(120+i*330,1080,26,60,'#ffcf3f',5,8)
 }
 if(j===2){
  for(const x of [-40,LW-60]){r(x,1100,100,500,'#e5484d',7,20);o(x+50,1100,60,28,'#ff7a6e',6)}
 }
})
