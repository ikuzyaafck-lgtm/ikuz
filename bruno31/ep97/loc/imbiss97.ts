// imbiss97 — "Pommesbude": red/white tiles, yellow menu board with DM prices, fryer + hood, glass cola bottles.
// The counter front is counter() (call in v.mid AFTER the man behind it, BEFORE Bruno). Red/yellow key. Owner: agent 3.
import {registerLoc,pen,LW,LH,PI,sin,cos} from '../kit'
export const TOP=990   // counter top y
registerLoc('imbiss97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,'#fff6ea',0)
  for(let y=0;y<1200;y+=70)for(let x=0,k=0;x<LW;x+=70,k++)r(x,y,70,70,((x/70+y/70)%2)?'#fff6ea':'#ffe0d0',2,0,'#e8c8b8')
  r(-20,0,LW+40,140,'#e53b3b',6);for(let x=0;x<LW;x+=120)p('#fff',0,x,140,x+60,140,x+30,180)
  txt('IMBISS ZUR ECKE',1300,70,70,'#ffe14d')
  // menu board
  r(560,300,1000,520,'#ffcf3f',8,16);r(590,330,940,460,'#2a2238',6,10)
  const M=[['POMMES','2,00'],['POMMES ROT-WEISS','2,50'],['CURRYWURST','3,50'],['FRIKADELLE','2,80'],['COLA','1,50']]
  M.forEach(([a,b],i)=>{c.font='900 46px Montserrat, sans-serif';c.textAlign='left';c.fillStyle='#fffaf0';c.fillText(a,630,390+i*85);c.textAlign='right';c.fillStyle='#ffe14d';c.fillText(b+' DM',1490,390+i*85)})
  // hood + fryer (right)
  p('#c9ccd4',7,1700,260,2300,260,2380,470,1620,470);r(1660,470,680,24,'#a8acb6',5)
  r(1720,780,560,220,'#c9ccd4',7,10);for(let k=0;k<2;k++){r(1770+k*260,740,200,60,'#8a8e98',6,6);r(1800+k*260,650,140,100,'#ffd34f',5,6);for(let i=0;i<6;i++)r(1810+k*260+i*22,610-(i%2)*20,14,80,'#ffcf3f',3,3)}
  glow(2000,700,260,'#ffb05455');for(let i=0;i<3;i++)line('#ffffff88',6,1850+i*120,560,1870+i*120,470)
  // shelf with glass bottles (left)
  r(150,560,330,22,'#9b5a2e',6,6);for(let i=0;i<6;i++){const x=175+i*52;r(x,440,34,120,'#4a2016',5,10);r(x+8,410,18,36,'#4a2016',4,4);r(x+6,400,22,14,'#e53b3b',4,3);r(x,480,34,30,'#fffaf0',3,2)}
  r(150,330,330,22,'#9b5a2e',6,6);for(let i=0;i<4;i++){o(205+i*76,290,30,40,i%2?'#e53b3b':'#fffaf0',5)}
  r(-20,1180,LW+40,340,grad(0,1180,0,LH,'#b8402e','#8e2e22'),6)
  for(let x=-20,i=0;x<LW;x+=120,i++)for(let y=1180,k=0;y<LH;y+=80,k++)if((i+k)%2)r(x,y,120,80,'#d8d0c4',0)
  glow(1300,120,500,'#fff2c055')
 }
 if(j===1){
  // standing table (left edge) with ketchup/mayo bottles
  r(110,1060,260,30,'#c9ccd4',6,10);r(225,1090,30,300,'#8a8e98',6);r(160,1380,160,20,'#8a8e98',5,6)
  r(150,960,46,100,'#e53b3b',5,12);r(210,960,46,100,'#fffaf0',5,12)
 }
 if(j===2){
  for(const x of [-60,LW+60]){r(x-30,-20,60,700,'#2a2238',6);o(x,720,170,90,'#e53b3b',8);glow(x,760,300,'#fff2c088')}
 }
})
// counter front (x 560..2460); top at TOP
export function counter(c){
 const {r,p,line,txt,grad}=pen(c)
 r(540,TOP,1940,40,'#c9ccd4',7,8)
 r(570,TOP+40,1880,230,grad(0,TOP,0,TOP+270,'#ffd34f','#f0a020'),7,6)
 for(let x=600;x<2440;x+=150)r(x,TOP+65,70,180,'#e53b3b',0)
 r(1900,TOP+80,420,110,'#fffaf0',6,10);txt('POMMES',2110,TOP+135,60,'#e53b3b','')
}
