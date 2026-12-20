// parkMIL — city park on a bright afternoon (P3: Wurst eats something poisonous). Saturated ART greens, warm side light.
//  layer 0: sky with clouds, distant city roofs + TV tower, big round tree crowns (back row), a hill.
//  layer 1: lawn, curving gravel path (PATH) from the front-left to the back-right, pond (POND) with reeds, little jetty and
//           ducks, two benches (BENCHES), litter bins (one overflowing), lamp posts, flower bed, a park sign "STADTPARK",
//           a "Hunde an die Leine" sign, the suspicious spot in the grass (SPOT: crumpled wrapper + small purple lump the
//           scene can draw/hide itself) — the scene draws the poisonous bite itself.
//  layer 2: blurred bush bottom-left, tulips bottom-right.
// Camera: at Z .8 use fx 1150..1450, fy 780..880; at Z 1 fx 1000..1600. Characters 640 px at FLOOR 1430.
import {registerLoc,LW,LH,INK} from '../kit'
export const FLOOR=1430
export const POND={x:1900,y:1160,a:520,b:110}
export const BENCHES=[[620,1170],[1240,1120]]       // bench centre bottom (layer 1), benches ≈ 300 wide
export const SPOT=[1420,1360]                        // where Wurst finds the poisonous thing (draw it in the scene)
export const DUCKS=[[1720,1170],[1980,1150],[2150,1190]]
registerLoc('parkMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const tree=(x,y,s,col)=>{r(x-18*s,y-260*s,36*s,260*s,'#8a5a3a',6);o(x,y-330*s,150*s,120*s,col,6);o(x-90*s,y-280*s,90*s,80*s,col,6);o(x+95*s,y-290*s,95*s,80*s,col,6);o(x-40*s,y-380*s,60*s,40*s,'#ffffff22',0)}
 if(j===0){
  r(-300,-300,LW+600,LH+600,grad(0,-300,0,1000,'#3f9ef0','#86cdf8','#dff3ff'),0)
  glow(2300,180,500,'#fff6c8cc');o(2300,180,70,70,'#fffbe0',0)
  for(const [x,y,s] of [[200,250,1],[800,170,.8],[1400,300,.9],[1950,200,.7]]){o(x,y,170*s,46*s,'#ffffff',0);o(x+60*s,y-28*s,90*s,48*s,'#ffffff',0);o(x-70*s,y-10*s,70*s,36*s,'#ffffff',0)}
  // TV tower + roofs
  r(1150,250,40,560,'#c9cfe0',5);o(1170,420,70,40,'#e5e9f2',5);r(1166,140,8,110,'#c9cfe0',3);o(1170,140,6,6,'#ff4a4a',0)
  for(let k=0;k<22;k++){const x=-300+k*150,h=140+(k*71)%160;r(x,860-h,140,h,['#d2c6e6','#c6d8ea','#e6d2c6'][k%3],0);if(k%3===0)p('#b8705a',0,x,860-h,x+70,860-h-60,x+140,860-h)}
  o(1300,1060,1900,320,'#6cc05a',6)
  for(let k=0;k<16;k++)tree(-200+k*190,900+(k%2)*20,.75+(k%3)*.12,['#3f9a4a','#4fae50','#358a44'][k%3])
 }
 if(j===1){
  r(-300,960,LW+600,600,grad(0,960,0,1500,'#7cd062','#5cb84c','#4aa040'),6)
  for(let k=0;k<160;k++){const x=rnd()*(LW+400)-200,y=980+rnd()*520;line('#3f8a3a',3,x,y,x-6,y-16);line('#3f8a3a',3,x+6,y,x+8,y-14)}
  // pond
  o(POND.x,POND.y,POND.a+20,POND.b+16,'#8a7a5a',6);o(POND.x,POND.y,POND.a,POND.b,grad(0,POND.y-POND.b,0,POND.y+POND.b,'#7fd8e8','#3aa8c8'),5)
  for(let k=0;k<7;k++)line('#ffffffaa',4,POND.x-380+k*120,POND.y-50+(k%3)*36,POND.x-320+k*120,POND.y-50+(k%3)*36)
  for(let k=0;k<12;k++){const x=POND.x-520+k*22;line('#4f8a3c',5,x,POND.y+20,x-6,POND.y-60-(k%3)*20);if(k%3===0)o(x-6,POND.y-60-(k%3)*20,5,12,'#7a4a2a',3)}
  r(POND.x+300,POND.y-30,240,22,'#a8784a',5,3);for(const dx of [320,400,480,520])line('#7a5a3a',8,POND.x+dx,POND.y-10,POND.x+dx,POND.y+40)
  for(const [dx,dy] of DUCKS){o(dx,dy,34,18,'#fffaf0',5);o(dx+26,dy-22,14,13,'#2f8a4a',4);p('#ffb020',3,dx+38,dy-24,dx+56,dy-20,dx+38,dy-16);o(dx-10,dy-4,16,8,'#e8e2d4',0)}
  // path (curving gravel)
  c.beginPath();c.moveTo(-300,1500);c.bezierCurveTo(500,1350,900,1200,1250,1110);c.bezierCurveTo(1500,1050,1350,1010,1500,990);c.lineTo(1580,990);c.bezierCurveTo(1520,1030,1700,1070,1450,1140)
  c.bezierCurveTo(1150,1230,950,1400,900,1560);c.lineTo(-300,1560);c.closePath();c.fillStyle='#e8d6a8';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  for(let k=0;k<60;k++){const x=rnd()*1400-100,y=1150+rnd()*350;o(x,y,4,3,'#c8b484',0)}
  // benches
  for(const [bx,by] of BENCHES){r(bx-150,by-120,300,26,'#c8743a',5,4);r(bx-150,by-86,300,26,'#c8743a',5,4);r(bx-150,by-52,300,20,'#b0622e',5,3);r(bx-130,by-40,16,40,'#3a3f58',4);r(bx+114,by-40,16,40,'#3a3f58',4);o(bx,by+4,170,10,'rgba(0,0,0,.18)',0)}
  // bins
  const bin=(x,y,full)=>{r(x-34,y-96,68,96,'#2f8a4a',5,8);r(x-40,y-104,80,14,'#256e3a',4,4);if(full){o(x-10,y-112,18,12,'#f2ead8',3);r(x+6,y-128,20,26,'#e5302a',3,4);o(x+30,y-98,10,8,'#ffcf3f',3)}}
  bin(880,1200,true);bin(1560,1060,false)
  // lamp posts
  for(const lx of [380,1680]){const by=lx<1000?1300:1050;r(lx-9,by-420,18,420,'#3a3f58',4,4);o(lx,by-440,26,30,'#fff3c4',5);p('#3a3f58',4,lx-28,by-460,lx,by-490,lx+28,by-460)}
  // flower bed + signs
  o(2350,1380,260,60,'#8a5a3a',6);for(let k=0;k<16;k++){const x=2140+k*28,y=1360+(k%3)*12;line('#3f8a3a',4,x,y,x,y-40);o(x,y-46,12,12,['#ff5a7a','#ffcf3f','#ffffff','#c45bff'][k%4],3)}
  r(140,1000,16,200,'#7a5a3a',4);r(20,930,260,90,'#2f6a3a',6,8);txt('STADTPARK',150,975,40,'#ffffff',INK)
  r(2470,1040,12,200,'#7a5a3a',4);r(2380,960,200,100,'#fffaf0',5,8);txt('Hunde',2480,990,30,INK,0);txt('an die Leine!',2480,1030,22,'#e5302a',0)
  // the suspicious spot: crumpled wrapper in the grass
  c.save();c.translate(SPOT[0]+70,SPOT[1]+6);c.rotate(.3);p('#d8d8e8',4,-26,-10,10,-22,30,-4,16,14,-20,12);c.restore()
 }
 if(j===2){
  o(-60,1500,320,200,'#2f7a3a',8);o(160,1540,200,140,'#3a8a44',8)
  for(let k=0;k<8;k++){const x=2300+k*50;line('#3f8a3a',8,x,1600,x+5,1460);o(x+5,1440,20,28,k%2?'#ff5a7a':'#ffcf3f',6)}
 }
})
