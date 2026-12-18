// schoolyard97 — sunny school yard: red-brick school, big clock, chestnut tree, asphalt with chalk hopscotch. (segment Q)
import {registerLoc,LW,LH} from '../kit'
registerLoc('schoolyard97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#3e9cf0','#9fdcff','#fff0c4'),0)
  for(let i=0;i<5;i++){const x=200+i*560,y=110+40*Math.sin(i*2.1);o(x,y,140,44,'#ffffffdd',0);o(x+70,y-26,90,40,'#ffffffdd',0)}
  glow(2350,160,420,'#fff2b0aa');o(2350,160,90,90,'#fff4c2',0)
  // school building
  r(300,300,2000,800,'#c4543c',8,6);p('#7a3a3a',8,260,300,1300,120,2340,300)
  for(let y=330;y<1100;y+=40)line('#a03f2e55',3,300,y,2300,y)
  for(let fl=0;fl<2;fl++)for(let i=0;i<8;i++){const x=380+i*240,y=380+fl*300;if(i===3||i===4)continue
   r(x,y,160,200,grad(0,y,0,y+200,'#bfe8ff','#6fb6e8'),6,4);line('#fff',6,x+80,y,x+80,y+200);r(x-10,y+196,180,18,'#e8e0d0',5)
   for(let k=0;k<3;k++)o(x+30+k*50,y+175,14,12,['#ff6f6f','#ffe14d','#7cdd59'][(i+k+fl)%3],3)}            // paper cutouts on the sills
  o(1300,440,95,95,'#fffaf0',8);line('#211424',8,1300,440,1300,375);line('#211424',8,1300,440,1350,460)   // clock
  r(1170,640,260,460,'#6b3b2a',7,8);r(1195,665,95,410,'#8fd0ff',5);r(1310,665,95,410,'#8fd0ff',5)
  r(1080,560,440,60,'#2f5fa8',6,8);txt('SCHULE',1300,592,44,'#fff')
  r(-20,1060,LW+40,40,'#8a8a96',5)                                                    // wall base
  // asphalt
  r(-20,1100,LW+40,500,grad(0,1100,0,LH,'#8d8a9a','#a6a2b0'),6)
  // chalk hopscotch + sun drawing
  c.save();c.globalAlpha=.85
  for(let i=0;i<5;i++){P.r(1580+i*130,1180,120,90,'',6,0,'#ffffff');P.txt(''+(i+1),1640+i*130,1225,40,'#fff',0)}
  P.o(560,1230,70,40,'',6,0,'#ffe14d');for(let k=0;k<8;k++){const a=k*Math.PI/4;line('#ffe14d',6,560+90*Math.cos(a),1230+50*Math.sin(a),560+130*Math.cos(a),1230+72*Math.sin(a))}
  c.restore()
 }
 if(j===1){
  r(-20,1420,LW+40,120,'#a6a2b0',0)                                       // floor continues under the near edge (wide shots)
  // chestnut tree left, bench, bike rack right, basketball hoop
  r(160,600,90,720,'#7a4a2a',7,20);for(const [x,y,a] of [[200,520,260],[60,620,180],[360,620,190],[210,380,200]])o(x,y,a,a*.8,'#3f8a43',7)
  for(let i=0;i<9;i++)o(60+i*45,600+60*Math.sin(i*1.9),16,14,'#ffe9a0',3)
  r(380,1180,520,34,'#c77a3d',6,8);r(380,1230,520,30,'#c77a3d',6,8);r(420,1260,24,80,'#3a3a46',5);r(840,1260,24,80,'#3a3a46',5)
  r(2280,640,30,700,'#3a3a46',6);r(2180,600,230,150,'#fff',7,6);r(2240,660,100,60,'',5);o(2240,780,70,16,'',6,0,'#e5484d')
  r(1900,1330,380,16,'#3a3a46',5);for(let i=0;i<5;i++){c.beginPath();c.arc(1940+i*72,1330,30,Math.PI,0);P.end('',9,'#5f6370')}
 }
 if(j===2){
  o(-60,1440,300,220,'#4f9b49',7);o(LW+40,1460,320,220,'#3f8a43',7)
  for(let j2=0;j2<6;j2++)o(-40+120*Math.cos(j2),1330+60*Math.sin(j2*2),30,30,['#ff5f7a','#ffd34f','#fff'][j2%3],4)
 }
})
