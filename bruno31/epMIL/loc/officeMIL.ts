// officeMIL — luxury penthouse boardroom on the top floor of a glass tower at golden sunset (hook + finale: the 50-million deal).
//  layer 0: floor-to-ceiling window wall, panoramic skyline (purple haze towers + navy towers with lit windows), low gold sun, clouds.
//  layer 1: dark polished marble floor with sunset reflections + navy/gold rug, wood pillars at both edges (also hide the far layer edges
//           at Z 0.8), brass pendant lamps, cognac leather chairs, long walnut table with contract + gold pen + 2 champagne flutes +
//           ice bucket, big screen "50.000.000 €" with tower render (left), glass skyscraper model on a plinth (right), monstera plants.
//  layer 2: blurred plant leaves bottom-left, side table with champagne bottle bottom-right.
// Colour key: gold sunset + deep navy + warm walnut. Handshake: two characters at x≈1050 / x≈1550 on FLOOR, contract visible between them.
import {registerLoc,LW,LH} from '../kit'
const INKC='#211424'
// FLOOR = feet line of standing characters (layer 1). SUN = sun disc centre (layer 0, add light(...) passes here).
export const FLOOR=1430,SUN=[1900,640]
// TABLE: walnut top (layer 1) — back edge y0, front edge y1, x range; CONTRACT = paper centre on the table, PEN = pen tip,
// GLASSES = champagne flutes [x,y-of-rim]; BUCKET = ice bucket with bottle
export const TABLE={x0:640,x1:1960,y0:1092,y1:1180},CONTRACT=[1300,1140],PEN=[1380,1146],GLASSES=[[1140,1030],[1460,1030]],BUCKET=[1760,1080]
// SCREEN = big display panel (layer 1), MODEL = glass tower model (top/base), LAMPS = pendant lamp shades [x,y]
export const SCREEN={x:300,y:420,w:540,h:330},MODEL={x:2110,top:560,base:1000},LAMPS=[[1000,520],[1300,470],[1600,520]]
registerLoc('officeMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  // sunset sky
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1050,'#232a66','#5a3f8e','#c0558a','#ff8a5a','#ffc25a','#ffe9a0'),0)
  glow(SUN[0],SUN[1],760,'#ffd27acc');glow(SUN[0],SUN[1],300,'#fff3c8ff')
  o(SUN[0],SUN[1],118,118,'#fff4c4',0)
  for(const [x,y,w] of [[380,300,260],[900,220,200],[1500,330,300],[2300,260,240],[1150,470,180],[2050,520,220],[600,560,160]]){
   o(x,y,w,26,'#ff9fa6aa',0);o(x-w*.3,y-18,w*.45,22,'#ffc0b4aa',0);o(x+w*.35,y-10,w*.35,18,'#ffd6c0aa',0)}
  // far haze skyline
  for(let x=-40;x<LW+40;){const w=70+rnd()*110,h=180+rnd()*260;r(x,1000-h,w,h+60,'#8a62a8',3);if(rnd()<.3)line('#8a62a8',6,x+w/2,1000-h,x+w/2,1000-h-60);x+=w+10}
  r(-20,930,LW+40,140,'#9a6ab0aa',0)
  // near towers (navy) with lit windows, gap around the sun
  rnd();const tow=[[-40,180,520],[160,150,380],[330,210,600],[560,140,450],[720,230,690],[980,170,520],[1170,130,400],[1330,200,560],[2120,190,620],[2330,150,440],[2500,180,540]]
  for(const [x,w,h] of tow){const y=1050-h
   r(x,y,w,h+20,grad(x,0,x+w,0,'#2b2f63','#1c2148'),5)
   r(x,y,w*.28,h+20,'#ff9a5a33',0)                                           // warm rim light from the sun side
   for(let a=0;a<Math.floor(w/34)-1;a++)for(let b=0;b<Math.floor(h/46)-1;b++)if(rnd()<.42)r(x+20+a*34,y+26+b*46,16,22,rnd()<.5?'#ffd77a':'#ffb45a',0)
   if(w>200){r(x+w*.3,y-40,w*.4,40,'#232856',5);line(INKC,5,x+w/2,y-40,x+w/2,y-130);o(x+w/2,y-132,7,7,'#ff5a5a',3)}}
  // TV tower in the gap
  line('#1c2148',16,1640,1050,1640,640);o(1640,640,52,30,'#232856',5);line('#1c2148',8,1640,610,1640,470);o(1640,470,6,6,'#ff5a5a',3)
  // river glint at the horizon
  r(1450,1010,650,40,'#ffd98a',0);for(let k=0;k<7;k++)r(1500+k*85,1018+(k%2)*10,50,5,'#fff6d0',0)
  // glass reflections (diagonal streaks)
  c.save();c.globalAlpha=.10;for(let k=0;k<9;k++)p('#ffffff',0,k*330-200,0,k*330-40,0,k*330-440,1050,k*330-600,1050);c.restore()
  // window frames: ceiling band, mullions, rail, sill
  r(-20,-20,LW+40,110,'#141832',6);for(let x=120;x<LW;x+=330){o(x,70,46,10,'#fff4d0',3);glow(x,92,120,'#ffe6a888')}
  r(-20,82,LW+40,14,'#c99a3a',4)
  for(let x=-80;x<LW+80;x+=430){r(x-14,90,28,960,'#1b1f3a',5);line('#e0b55a',3,x+8,96,x+8,1040)}
  r(-20,900,LW+40,14,'#1b1f3a',4);line('#e0b55a',3,-20,904,LW+20,904)
  r(-20,1000,LW+40,60,'#3a2216',6);line('#c99a3a',4,-20,1004,LW+20,1004)
 }
 if(j===1){
  // polished dark marble floor with sunset reflection
  r(-20,1040,LW+40,480,grad(0,1040,0,1500,'#3a2c54','#1e1834','#151228'),6)
  c.save();c.globalAlpha=.55;r(-20,1044,LW+40,220,grad(0,1044,0,1264,'#ff9a5a','#ff9a5a00'),0);c.restore()
  c.save();c.globalAlpha=.5;o(1860,1150,140,60,'#fff0b0',0);r(1820,1060,80,360,grad(0,1060,0,1420,'#ffe6a0','#ffe6a000'),0);c.restore()
  c.save();c.globalAlpha=.35;for(let x=-80;x<LW+80;x+=430)r(x-12,1046,24,260,grad(0,1046,0,1300,'#0c0a1a','#0c0a1a00'),0);c.restore()
  for(let x=-600;x<LW+600;x+=260)line('#ffffff14',3,x+260*0,1045,(x-1300)*1.5+1300,1500)
  for(const y of [1110,1200,1320,1470])line('#ffffff12',3,-20,y,LW+20,y)
  c.save();c.globalAlpha=.18;c.strokeStyle='#e8dcff';c.lineWidth=3;for(let k=0;k<10;k++){const x=100+k*260,y=1080+(k*97)%300;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+60,y+30,x+80,y-20,x+170,y+25);c.stroke()}c.restore()
  // rug under the table (characters stand on it)
  p('#1d2a5c',6,420,1250,2180,1250,2300,1490,300,1490);p('',4,470,1272,2130,1272,2240,1470,360,1470);line('#d8a84a',4,470,1272,2130,1272,2240,1470,360,1470,470,1272)
  for(let k=0;k<6;k++){const x=640+k*270;line('#d8a84a55',3,x,1290,x-30+((x-1300)*.08),1450)}
  // side pillars (walnut + gold trim) — cover the far layer edges at Z 0.8
  for(const x0 of [-60,2380]){r(x0,-30,300,1110,grad(x0,0,x0+300,0,'#4a2a1a','#6a3c22','#3a2014'),7);for(let y=60;y<1040;y+=120)line('#2a160e',4,x0+20,y,x0+280,y)
   r(x0,1000,300,60,'#2a160e',6);line('#e0b55a',5,x0+(x0<0?296:4),-30,x0+(x0<0?296:4),1060)
   c.save();c.globalAlpha=.25;r(x0,1060,300,160,grad(0,1060,0,1220,'#6a3c22','#6a3c2200'),0);c.restore()}
  o(2380+150,320,46,46,'#fff4d0',5);glow(2530,330,200,'#ffd78a99');o(90,320,46,46,'#fff4d0',5);glow(90,330,200,'#ffd78a99')   // wall sconces
  // big screen on a stand (left)
  const S=SCREEN;r(S.x+S.w/2-18,S.y+S.h,36,1240-S.y-S.h,'#2a2a3a',5);r(S.x+S.w/2-120,1230,240,22,'#2a2a3a',5,8);o(S.x+S.w/2,1262,150,14,'rgba(0,0,0,.35)',0)
  r(S.x-16,S.y-16,S.w+32,S.h+32,'#14141e',7,12);r(S.x,S.y,S.w,S.h,grad(S.x,S.y,S.x,S.y+S.h,'#0e1a46','#253a8a','#3a2a6a'),0,4)
  for(let k=0;k<6;k++)line('#3a5ab055',2,S.x,S.y+60+k*50,S.x+S.w,S.y+60+k*50)
  // tower render on screen
  p('#9fe0ff',4,S.x+90,S.y+S.h-30,S.x+110,S.y+70,S.x+150,S.y+40,S.x+170,S.y+S.h-30);for(let k=0;k<8;k++)line('#ffffff88',2,S.x+100,S.y+90+k*28,S.x+165,S.y+90+k*28)
  line('#ffffff',3,S.x+150,S.y+40,S.x+150,S.y+16);glow(S.x+130,S.y+180,140,'#9fe0ff66')
  r(S.x+60,S.y+S.h-34,140,8,'#7a8ad0',0)
  txt('PROJEKT SKYTOWER',S.x+360,S.y+70,26,'#9fe0ff',0)
  txt('50.000.000 €',S.x+360,S.y+160,58,'#ffd24a','#14141e')
  r(S.x+210,S.y+215,300,10,'#3a5ab0',0,4);r(S.x+210,S.y+215,285,10,'#4fe08a',0,4);txt('Finanzierung 100 %',S.x+360,S.y+250,22,'#ffffff',0,'700 ')
  txt('Unterschrift: HEUTE',S.x+360,S.y+295,24,'#ff9a5a',0,'800 ')
  // pendant lamps (brass domes) — above head height
  for(const [x,y] of LAMPS){line('#211424',4,x,-20,x,y-40);glow(x,y+120,320,'#ffe0a066')
   p('#d8a03a',6,x-80,y+30,x-60,y-20,x-30,y-46,x+30,y-46,x+60,y-20,x+80,y+30);o(x,y+30,80,14,'#fff6d0',5);r(x-30,y-50,60,10,'#b07a20',4,4)}
  // leather chairs behind the table
  for(const x of [820,1060,1540,1780]){r(x-80,880,160,250,grad(x-80,0,x+80,0,'#a8502c','#7a3a1e'),7,40);for(let k=0;k<3;k++)line('#5a2a14',4,x-50,940+k*55,x+50,940+k*55);line('#e0b55a',3,x-60,900,x+60,900)}
  // table: walnut top with gloss + gold front edge, pedestal bases
  const T=TABLE
  for(const x of [840,1760]){r(x-60,1200,120,120,'#2a160e',6,10);r(x-110,1310,220,24,'#1a0c08',5,8);o(x,1338,150,16,'rgba(0,0,0,.4)',0)}
  p('#5a2e1a',7,T.x0+60,T.y0,T.x1-60,T.y0,T.x1,T.y1,T.x0,T.y1)
  c.save();c.globalAlpha=.35;p('#ffb86a',0,T.x0+240,T.y0+6,T.x0+700,T.y0+6,T.x0+660,T.y1-6,T.x0+180,T.y1-6);p('#ffe0a0',0,T.x1-500,T.y0+6,T.x1-300,T.y0+6,T.x1-320,T.y1-6,T.x1-540,T.y1-6);c.restore()
  r(T.x0,T.y1,T.x1-T.x0,42,grad(0,T.y1,0,T.y1+42,'#3a1c10','#2a140a'),7,6);line('#e0b55a',4,T.x0+8,T.y1+6,T.x1-8,T.y1+6)
  // on the table: folder + nameplate (left), contract + pen, flutes, ice bucket with bottle, small plant
  p('#14182e',5,880,1124,1040,1124,1050,1160,870,1160);p('#e0b55a',4,1060,1128,1110,1128,1114,1150,1056,1150)
  c.save();c.translate(CONTRACT[0],CONTRACT[1]);c.rotate(-.04);r(-95,-30,190,62,'#fffaf0',5,3);r(-89,-24,178,50,'',0);txt('VERTRAG',0,-15,17,'#211424',0);for(let k=0;k<3;k++)line('#8a8a9a',2,-75,0+k*7,75-k*14,0+k*7);line('#211424',2,15,24,80,24);txt('x',8,20,12,'#211424',0);c.restore()
  line('#211424',9,PEN[0]-60,PEN[1]-10,PEN[0],PEN[1]);line('#e0b55a',4,PEN[0]-58,PEN[1]-10,PEN[0]-40,PEN[1]-7)
  for(const [x,y] of GLASSES){p('#fff2b866',4,x-16,y,x+16,y,x+10,y+60,x-10,y+60);c.save();c.globalAlpha=.85;p('#ffd65a',0,x-13,y+14,x+13,y+14,x+9,y+56,x-9,y+56);c.restore()
   for(let k=0;k<4;k++)o(x-4+(k%2)*8,y+22+k*9,2.5,2.5,'#fffbe0',0);line('#211424',4,x,y+60,x,y+86);o(x,y+88,16,5,'#fff2b8',4);line('#ffffff',3,x-8,y+6,x-6,y+40)}
  const B=BUCKET;p('#cfd6e0',6,B[0]-44,B[1],B[0]+44,B[1],B[0]+34,B[1]+62,B[0]-34,B[1]+62);r(B[0]-48,B[1]-6,96,12,'#e9eef4',5,6)
  r(B[0]-14,B[1]-110,28,110,'#1f4a2e',5,8);r(B[0]-9,B[1]-150,18,44,'#1f4a2e',5,4);r(B[0]-10,B[1]-158,20,18,'#e0b55a',4,4);r(B[0]-14,B[1]-70,28,30,'#f4e6c0',3,2)
  for(let k=0;k<4;k++)o(B[0]-30+k*20,B[1]-4,10,7,'#e8f6ff',3)
  r(1590,1100,50,24,'#e9eef0',4,6);o(1615,1086,30,20,'#4f9a56',4);o(1600,1078,14,12,'#5aac60',3)
  // glass tower model on a plinth (right)
  const M=MODEL;r(M.x-110,M.base,220,300,grad(M.x-110,0,M.x+110,0,'#f4f0ea','#d8d2c8'),7,6);r(M.x-120,M.base-18,240,26,'#e9e2d6',6,4);o(M.x,1312,150,16,'rgba(0,0,0,.4)',0)
  r(M.x-50,M.base+160,100,40,'#e0b55a',4,4);txt('SKYTOWER',M.x,M.base+180,13,'#211424',0)
  r(M.x-90,M.base-40,180,24,'#cfd6dc',5,4);for(let k=0;k<5;k++)o(M.x-70+k*35,M.base-46,10,9,'#5aac60',3)
  glow(M.x,M.top+200,260,'#bfefff66')
  p('#a8e6ffbb',6,M.x-46,M.base-40,M.x-38,M.top+90,M.x-12,M.top+20,M.x+12,M.top+20,M.x+38,M.top+90,M.x+46,M.base-40)
  for(let k=0;k<14;k++){const y=M.top+60+k*27;line('#ffffffaa',2,M.x-40,y,M.x+40,y)}line('#ffffff',4,M.x-18,M.top+40,M.x-26,M.base-50);line('#5a8ab0',3,M.x,M.top+20,M.x,M.base-40)
  line('#211424',4,M.x,M.top+20,M.x,M.top-30);o(M.x,M.top-32,5,5,'#ff5a5a',3)
  // monstera plants in gold-rimmed pots
  for(const [x,s] of [[220,1],[2420,1.05]]){r(x-70*s,1150,140*s,160,'#f4f0ea',7,14);line('#e0b55a',6,x-66*s,1166,x+66*s,1166);o(x,1316,110,14,'rgba(0,0,0,.4)',0)
   for(const [dx,dy,a] of [[-90,-200,-.6],[80,-230,.5],[-30,-320,-.2],[110,-110,.9],[-120,-90,-1],[20,-150,.1]]){line('#2f6a34',6,x,1150,x+dx*s*.8,1150+dy*s*.8)
    o(x+dx*s,1150+dy*s,62*s,34*s,'#3f9a4c',6,a);line('#2f7a3a',3,x+dx*s-40*Math.cos(a),1150+dy*s-40*Math.sin(a),x+dx*s+40*Math.cos(a),1150+dy*s+40*Math.sin(a))}}
 }
 if(j===2){
  for(const [x,y,a] of [[-40,1420,-.5],[90,1480,.3],[-80,1300,-.9],[160,1400,.8]])o(x,y,170,70,'#2f7a3a',7,a)
  r(2300,1330,360,40,'#5a2e1a',7,8);r(2340,1370,40,200,'#2a160e',6);r(2380,1180,40,150,'#1f4a2e',6,8);r(2386,1130,28,60,'#1f4a2e',5,4);r(2384,1124,32,18,'#e0b55a',4,4)
  p('#fff2b866',5,2470,1240,2500,1240,2494,1320,2476,1320)
 }
})
