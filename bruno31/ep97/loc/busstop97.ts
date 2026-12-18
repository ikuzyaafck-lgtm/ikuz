// busstop97 — sunny town street with a bus stop (day, teal sky / mint + salmon facades). Owner: agent 3.
// Shelter + sign pole are drawn by stop() inside v.mid (after the bus, before characters) so the bus passes BEHIND them.
import {registerLoc,pen,LW,LH,PI,sin,cos} from '../kit'
registerLoc('busstop97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1000,'#3fa9ee','#9fdcff','#fff0c4'),0)
  glow(2250,170,420,'#fff6c0dd');o(2250,170,90,90,'#fff8d0',0)
  for(let i=0;i<6;i++){const x=150+i*450,y=120+50*sin(i*2.1);o(x,y,150,42,'#ffffffcc',0);o(x+60,y-24,90,40,'#ffffffdd',0)}
  // facades: 90s town houses, shops on the ground floor
  const fac=['#8fd6b8','#ffb38f','#fff0c8','#9cc8f0','#f7c86a','#e9a0b8'],shop=[['PLATTEN','#7a3cc8'],['POMMES','#e53b3b'],['LOTTO','#2a8a5a'],['BÜCHER','#3a6fd0'],['FRISEUR','#e98a2a'],['BLUMEN','#d0407a']]
  for(let i=0;i<6;i++){
   const x=-30+i*445,w=430,h=720+((i*53)%3)*70,y=990-h
   r(x,y,w,h,fac[i],6);p(['#c45a4a','#9a4a5a','#b86a3a'][i%3],6,x-16,y,x+w/2,y-150,x+w+16,y)
   for(let a=0;a<3;a++)for(let b=0;b<Math.floor((h-330)/150);b++){const wx=x+50+a*130,wy=y+60+b*150;r(wx,wy,80,100,'#bfe8ff',5,4);line('#ffffffaa',5,wx+15,wy+80,wx+40,wy+15);r(wx-8,wy+100,96,12,'#ffffff',4,3)}
   const [nm,col]=shop[i]; r(x+20,880-90,w-40,200,'#5a4a6a',5,4); r(x+40,815,w-200,170,grad(0,815,0,985,'#bfe8ff','#7fb8e0'),5,4); r(x+w-140,830,90,160,'#8a5a3a',5,4)
   for(let k=0;k<6;k++)p(k%2?'#ffffff':col,4,x+10+k*(w-20)/6,750,x+10+(k+1)*(w-20)/6,750,x+10+(k+1)*(w-20)/6-8,800,x+18+k*(w-20)/6,800)
   r(x+60,700,w-120,52,col,5,8);txt(nm,x+w/2,727,38,'#fff')
  }
  for(let i=0;i<7;i++){const x=200+i*400;r(x-14,760,28,230,'#7a4a2a',5);o(x,700,110,100,i%2?'#4fae55':'#3f9a4a',6);o(x-40,660,60,55,'#6dc860',0)}
 }
 if(j===1){
  r(-20,985,LW+40,115,grad(0,985,0,1100,'#efd2b0','#d9b490'),6)
  for(let x=0;x<LW;x+=110)line('#00000022',3,x,990,x-30,1095)
  r(-20,1095,LW+40,300,grad(0,1095,0,1395,'#7a7f8f','#5f6474'),6)
  for(let x=40;x<LW;x+=260)r(x,1236,150,16,'#fff8e0',3,6)
  r(-20,1385,LW+40,22,'#cfc6c0',6)
  r(-20,1405,LW+40,120,grad(0,1405,0,1520,'#f2cfa8','#dcae88'),6)
  for(let x=0;x<LW;x+=130)line('#00000022',3,x,1410,x-40,1520)
  p('#fffef240',0,0,1405,LW,1405,LW,1520,0,1520)
 }
 if(j===2){
  for(const x of [-70,LW+70]){o(x,1440,330,230,'#3f8a43',7);for(let k=0;k<8;k++)o(x+220*cos(k)*.8,1330+110*sin(k*2),36,36,['#ff5f7a','#ffd34f','#fff'][k%3],4)}
 }
})
// shelter (left) + bus stop sign with the paper timetable (x≈1560). Call inside v.mid.
export function stop(c){
 const {r,o,p,line,txt,grad}=pen(c)
 // shelter
 r(260,880,40,530,'#3a5a6a',6);r(960,880,40,530,'#3a5a6a',6);r(230,850,800,50,'#2f8a7a',7,10)
 r(300,900,660,420,'#cdeeff55',5);line('#ffffffaa',8,340,1260,520,940);line('#ffffff77',6,600,1280,760,960)
 r(620,930,300,380,grad(0,930,0,1310,'#ff8a3d','#ffd34f'),6,6);txt('SOMMER',770,1020,52,'#fff');txt('97',770,1130,120,'#e53b3b','#fff')
 r(320,1270,560,30,'#8a5a3a',6,6);r(350,1300,20,90,'#3a5a6a',4);r(830,1300,20,90,'#3a5a6a',4)
 // sign pole
 r(1545,760,26,660,'#9aa3ad',6);o(1558,740,78,78,'#ffd400',7);o(1558,740,60,60,'#2e9a4a',5);txt('H',1558,742,82,'#ffd400','#211424')
 r(1600,960,190,250,'#fffaf0',6,4);r(1600,960,190,44,'#2e9a4a',5,4);txt('FAHRPLAN',1695,982,26,'#fff')
 for(let i=0;i<8;i++){line('#211424',3,1615,1025+i*22,1660,1025+i*22);for(let k=0;k<4;k++)line('#5a5a6a',3,1675+k*26,1025+i*22,1692+k*26,1025+i*22)}
}
// generic 90s city bus (cream + green band), x = front bumper, y = road contact, dir 1 = driving right
export function bus(c,x,y,s,dir,t){
 const {r,o,p,line,txt,grad}=pen(c)
 c.save();c.translate(x,y);c.scale(s*dir,s)
 const L=1300
 r(-L,-470,L,420,'#f4ebcf',7,30);r(-L,-230,L,70,'#2f8a5a',6)
 for(let i=0;i<5;i++)r(-L+120+i*215,-420,190,170,'#9fd3ef',6,10)
 r(-200,-430,150,370,'#7fb8d8',6,8);line('#211424',5,-125,-430,-125,-60)
 r(-40,-430,40,200,'#9fd3ef',6,10)
 r(-330,-460,260,44,'#2a2030',5,6);c.save();c.translate(-200,-438);c.scale(dir,1);txt('7 MARKT',0,0,28,'#ffb030','#2a2030');c.restore()
 o(-14,-120,16,16,'#fff3b0',5);r(-L-6,-150,24,40,'#e53b3b',5,4)
 for(const w of [-L+230,-330]){o(w,-50,70,70,'#2a2238',7);o(w,-50,28,28,'#cfd3dc',5)}
 c.restore()
}
