// bus97 — inside a 90s city bus: side wall with a row of windows (cut out → see-through), longitudinal bench,
// yellow poles, hand straps. Teal/orange key. The moving view outside is outside() (screen space, draw BEFORE view()).
// benchFront() covers seated passengers' legs (call in v.mid after the passengers). Owner: agent 3.
import {registerLoc,pen,LW,LH,PI,sin,cos,floor} from '../kit'
export const WIN=[[120,560],[700,560],[1280,560],[1860,560]] as any  // window x, width (y 360..860)
registerLoc('bus97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,380,grad(0,0,0,360,'#e8e2d2','#cfc6b4'),6)
  for(let x=200;x<LW;x+=600){r(x,40,360,40,'#fffbe8',5,14);glow(x+180,70,260,'#fff6d088')}
  r(-20,250,LW+40,90,'#ff8a3d',6);for(let i=0;i<5;i++){const x=60+i*520;r(x,262,440,66,['#fffaf0','#3ad0ff','#ffe14d','#fffaf0','#ff4f7a'][i],5,6)}
  txt('FAHRSCHEIN BEIM FAHRER',280,295,26,'#211424','');txt('SOMMERFEST 97',800,295,32,'#fff');txt('JUGENDKARTE 9 DM',1320,295,26,'#211424','');txt('NICHT RAUCHEN',2360,295,26,'#211424','')
  r(-20,340,LW+40,560,grad(0,340,0,900,'#d8d0bc','#bfb49c'),6)
  r(-20,880,LW+40,360,grad(0,880,0,1240,'#2aa39a','#1d7f7a'),6)
  for(let x=0;x<LW;x+=90)line('#ffffff22',4,x,900,x,1230)
  r(-20,1230,LW+40,300,grad(0,1230,0,LH,'#6d6a78','#55525e'),6)
  for(let x=0;x<LW;x+=40)line('#00000030',3,x,1240,x-60,LH)
  // windows: frame then punch holes
  for(const [x,w] of WIN){r(x-24,336,w+48,548,'#8f8a80',7,26)}
  c.save();c.globalCompositeOperation='destination-out';for(const [x,w] of WIN){c.beginPath();c.roundRect(x,360,w,500,18);c.fill()}c.restore()
  for(const [x,w] of WIN){c.lineWidth=7;c.strokeStyle='#211424';c.beginPath();c.roundRect(x,360,w,500,18);c.stroke();r(x,560,w,14,'#8f8a80',5);p('#ffffff30',0,x+40,600,x+140,600,x+60,840,x-20+40,840)}
 }
 if(j===1){
  // bench along the wall (back + seat), seated passengers go on it
  r(60,930,2480,200,grad(0,930,0,1130,'#ff7a3a','#e0562a'),7,22)
  for(let i=0;i<40;i++){const x=90+i*62;o(x,990+(i%2)*60,10,10,'#ffe14d',0);r(x+20,1010+(i%3)*30,18,8,'#3ad0ff',0)}
  r(40,1110,2520,50,'#c04a22',7,16)
  // poles + straps
  for(const x of [600,1250,1900]){r(x-16,-20,32,1520,'#ffcf3f',7,10);r(x-30,1100,60,44,'#e53b3b',6,10);txt('STOP',x,1122,18,'#fff','')}
  r(-20,520,LW+40,22,'#bfbfc8',6,8)
  for(let x=120;x<LW;x+=210){line('#2a2238',6,x,540,x,640);o(x,670,30,34,'#fffaf0',7)}
 }
 if(j===2){
  for(const x of [-40,LW+40]){r(x-40,-20,80,1540,'#ffcf3f',8,12)}
 }
})
// bench front panel (covers legs of seated passengers)
export function benchFront(c){const {r,line}=pen(c);r(40,1130,2520,150,'#b9471f',7,12);for(let x=80;x<2540;x+=120)line('#00000030',4,x,1150,x,1270)}
// passing landscape, screen space. sp = px/s scroll speed scale, t global time
export function outside(c,t,sp=1,W=1920,H=1080){
 const {r,o,p,line,glow,grad}=pen(c)
 r(-5,-5,W+10,H+10,grad(0,0,0,H,'#3fa9ee','#a9e3ff','#fff1c4'),0)
 glow(W*.8,H*.2,360,'#fff6c0cc');o(W*.8,H*.2,70,70,'#fff8d0',0)
 const scroll=(spd,per)=>((t*spd*sp)%per+per)%per
 // clouds
 for(let i=0;i<5;i++){const x=W+300-((i*520+scroll(20,2600))%2600),y=150+50*sin(i*3);o(x,y,140,40,'#ffffffdd',0);o(x+60,y-22,80,36,'#ffffff',0)}
 // far hills
 const a=scroll(60,1600);for(let i=-1;i<4;i++){const x=i*800-a%800;o(x+400,H*.62,520,170,i%2?'#7cc46a':'#6ab85e',5)}
 // fields
 r(-5,H*.6,W+10,H*.45,grad(0,H*.6,0,H,'#9fd66a','#5fae4a'),0)
 for(let k=0;k<6;k++)line('#ffe58a88',10,0,H*.66+k*60,W,H*.66+k*60)
 // town / farm houses (mid)
 const b=scroll(320,3200)
 for(let i=0;i<8;i++){const x=W+200-((i*400+b)%3200)+200,y=H*.64,hh=120+40*(i%3),ww=150+30*(i%2);r(x,y-hh,ww,hh,['#ffb38f','#fff0c8','#8fd6b8','#f7c86a'][i%4],5);p(['#c45a4a','#9a4a5a'][i%2],5,x-12,y-hh,x+ww/2,y-hh-70,x+ww+12,y-hh);r(x+30,y-hh+30,36,40,'#9fdcff',4);if(i%3===1){r(x+ww+20,y-200,14,200,'#7a4a2a',4);o(x+ww+27,y-210,60,60,'#4fae55',5)}}
 // near: trees + fence posts (fast)
 const d=scroll(1500,2400)
 for(let i=0;i<4;i++){const x=W+300-((i*600+d)%2400);r(x-16,H*.5,32,H*.6,'#7a4a2a',5);o(x,H*.45,150,140,'#3f9a4a',6);o(x-50,H*.4,80,70,'#5fbf55',0)}
 const e=scroll(2200,240);for(let x=-e;x<W+240;x+=240)r(x,H*.82,22,160,'#c9a070',4,4)
 line('#c9a070',10,-10,H*.86,W+10,H*.86)
}
