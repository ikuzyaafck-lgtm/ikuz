// fleaMIL — sunny weekend FLOHMARKT on an old town square. Far layer: blue sky, clouds, sun, gabled old-town houses (half-timbered,
// flower boxes), church tower with clock, round trees, a back row of small stalls. Mid layer: cobbles, two big plane trees framing the edges,
// bunting across the top, stall A (left: lamps, radios, clocks, bike), stall C (behind, under a parasol: teapots, frames, globe, typewriter),
// stall B (right: vinyl crates, books, toasters), boxes on the ground with handwritten € price tags, and ONE EMPTY TABLE in the front middle
// (REPAIR) where Bruno repairs the broken lamp. Colour key: sunny, multicolour awnings on blue sky, warm sandstone cobbles.
// Vendors stand behind a stall at STALLS[k].vendor (feet x,y,h), then fleaFront(c,k) hides their legs (inside v.mid).
// Bruno stands at REPAIR.hero behind the empty table → scene draws the lamp/tools on the table top → repairFront(c) covers his legs (draw it
// BEFORE the props on the table, AFTER Bruno).
import {registerLoc,pen,LW,LH} from '../kit'
const {sin,cos,PI,max}=Math
// stalls on the mid layer: x range, yF = floor line, s = scale (1 ≈ hero size), awning colours, wares, vendor = [x, feetY, h]
export const STALLS=[
 {x0:200,x1:860,yF:1290,s:.85,cols:['#e5302a','#fffaf0'],wares:'lamps',vendor:[420,1270,540]},
 {x0:1740,x1:2400,yF:1290,s:.85,cols:['#2f7fd8','#fffaf0'],wares:'vinyl',vendor:[2180,1270,540]},
 {x0:880,x1:1720,yF:1130,s:.62,cols:['#ffcf3f','#ff8a3a'],wares:'home',vendor:[1600,1116,400],parasol:1},
]
// REPAIR: the empty wooden work table in the front middle (mid): x range, front edge of the top y (surface y top-44..top), floor line; hero = Bruno's feet behind it (h 640); LAMPSPOT = where the broken lamp stands
export const REPAIR={x0:1040,x1:1560,top:1196,yF:1450,hero:[1300,1412,640]},LAMPSPOT=[1300,1176],FLOOR=1430
// far layer: church clock centre; mid layer: tree crowns (left/right), bunting y; free walking lane in front: y 1400–1440
export const CHURCHCLOCK=[1300,250],TREES=[[60,260],[2540,260]],BUNTING=[200,330]
const lw=(s)=>max(2.5,6*s)
// ---- wares (x,y = bottom centre on a table top; s = scale)
function tag(P,x,y,s,t){const {c,r,line}=P;c.save();c.translate(x,y);c.rotate(sin(x*7)*.2);line(P.INK,2*s+1,0,-44*s,0,-30*s);r(-30*s,-30*s,60*s,32*s,'#fffaf0',lw(s)*.6,4*s);c.font='800 '+Math.round(19*s)+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c0392b';c.fillText(t,0,-14*s);c.restore()}
function item(P,k,x,y,s){const {c,r,o,p,line,glow}=P,L=lw(s)
 if(k==='lamp'){r(x-30*s,y-14*s,60*s,14*s,'#c9a24a',L,4*s);line(P.INK,L*1.6,x,y-14*s,x,y-100*s);line('#c9a24a',L*.8,x,y-14*s,x,y-100*s);p(['#7cc55a','#ff7a9a','#ffcf3f','#6fc8e8'][Math.floor(x)%4],L,x-50*s,y-90*s,x+50*s,y-90*s,x+30*s,y-150*s,x-30*s,y-150*s)}
 if(k==='lamp2'){r(x-26*s,y-12*s,52*s,12*s,'#3a3a44',L,4*s);line('#3a3a44',L*1.4,x,y-12*s,x+30*s,y-90*s,x+10*s,y-130*s);p('#e5302a',L,x-20*s,y-110*s,x+40*s,y-150*s,x+56*s,y-118*s,x+16*s,y-96*s)}
 if(k==='radio'){r(x-60*s,y-80*s,120*s,80*s,'#c98c52',L,14*s);r(x-48*s,y-66*s,56*s,52*s,'#f1dcb2',L*.7,8*s);for(let i=0;i<4;i++)line('#a8683a',2*s+1,x-44*s,y-58*s+i*12*s,x+4*s,y-58*s+i*12*s);o(x+30*s,y-50*s,12*s,12*s,'#3a3a44',L*.7);o(x+30*s,y-20*s,8*s,8*s,'#3a3a44',L*.7);line(P.INK,3*s+1,x+40*s,y-80*s,x+70*s,y-130*s)}
 if(k==='clock'){r(x-36*s,y-16*s,72*s,16*s,'#7a4a2a',L,4*s);c.beginPath();c.moveTo(x-36*s,y-16*s);c.lineTo(x-36*s,y-56*s);c.arc(x,y-56*s,36*s,PI,0);c.lineTo(x+36*s,y-16*s);c.closePath();P.end('#a8683a',L);o(x,y-56*s,24*s,24*s,'#fffaf0',L*.7);line(P.INK,3*s+1,x,y-56*s,x,y-72*s);line(P.INK,3*s+1,x,y-56*s,x+12*s,y-50*s)}
 if(k==='alarm'){o(x,y-34*s,30*s,30*s,'#2fb8d0',L);o(x,y-34*s,21*s,21*s,'#fffaf0',L*.6);for(const b of [-1,1])o(x+b*22*s,y-62*s,11*s,9*s,'#c9a24a',L*.6);line(P.INK,3*s+1,x,y-34*s,x,y-48*s);line(P.INK,3*s+1,x,y-34*s,x+10*s,y-30*s)}
 if(k==='toaster'){r(x-50*s,y-66*s,100*s,66*s,'#d8dee6',L,18*s);r(x-34*s,y-72*s,26*s,10*s,P.INK,0,3*s);r(x+8*s,y-72*s,26*s,10*s,P.INK,0,3*s);r(x+46*s,y-46*s,14*s,10*s,'#3a3a44',L*.6,2*s);line('#ffffff99',5*s,x-36*s,y-52*s,x-36*s,y-14*s)}
 if(k==='toaster2'){r(x-46*s,y-62*s,92*s,62*s,'#ff8aa0',L,16*s);r(x-30*s,y-68*s,24*s,10*s,P.INK,0,3*s);r(x+6*s,y-68*s,24*s,10*s,P.INK,0,3*s)}
 if(k==='books'){const cl=['#c0392b','#2f7fd8','#3f8a5a','#ffcf3f','#8a4ac4','#e8a070'];for(let i=0;i<5;i++)r(x-44*s+(i%2)*6*s,y-(i+1)*18*s,88*s-(i%3)*10*s,18*s,cl[(i+Math.floor(x))%6],L*.6,3*s)}
 if(k==='booksUp'){const cl=['#c0392b','#2f7fd8','#3f8a5a','#ffcf3f','#8a4ac4','#e8a070','#5a3424'];for(let i=0;i<7;i++)r(x-63*s+i*18*s,y-(70+(i*13)%30)*s,17*s,(70+(i*13)%30)*s,cl[i],L*.6,2*s)}
 if(k==='vinyl'){r(x-70*s,y-70*s,140*s,70*s,'#c98c52',L,4*s);for(let i=0;i<6;i++){const col=['#2f7fd8','#e5302a','#ffcf3f','#211424','#7cc55a','#ff8a3a'][i];r(x-64*s+i*21*s,y-110*s+(i%2)*8*s,20*s,60*s,col,L*.5,2*s)}r(x-70*s,y-44*s,140*s,44*s,'#c98c52',L,4*s);txt2(P,'VINYL',x,y-22*s,18*s)}
 if(k==='record'){o(x,y-50*s,48*s,48*s,'#211424',L*.5);o(x,y-50*s,16*s,16*s,'#e5302a',0);o(x,y-50*s,3*s,3*s,'#fffaf0',0);r(x+10*s,y-100*s,96*s,96*s,'#ffcf3f',L*.7,3*s);o(x+58*s,y-52*s,26*s,26*s,'#e5302a',0)}
 if(k==='teapot'){o(x,y-36*s,40*s,34*s,'#7cc5c0',L);p('#7cc5c0',L*.8,x+34*s,y-40*s,x+66*s,y-64*s,x+60*s,y-70*s,x+30*s,y-52*s);c.beginPath();c.arc(x-40*s,y-38*s,16*s,PI/2,PI*1.5);c.lineWidth=L;c.strokeStyle=P.INK;c.stroke();o(x,y-70*s,18*s,7*s,'#7cc5c0',L*.7);o(x,y-80*s,6*s,6*s,'#fffaf0',L*.5);for(let i=0;i<3;i++)o(x-16*s+i*16*s,y-36*s,5*s,5*s,'#fffaf0',0)}
 if(k==='frame'){r(x-44*s,y-100*s,88*s,100*s,'#c9a24a',L,3*s);r(x-32*s,y-88*s,64*s,76*s,'#9ad0e8',L*.5);p('#4f8a4c',0,x-32*s,y-12*s,x-10*s,y-50*s,x+8*s,y-30*s,x+20*s,y-44*s,x+32*s,y-12*s);o(x+14*s,y-70*s,8*s,8*s,'#ffcf3f',0)}
 if(k==='globe'){r(x-26*s,y-12*s,52*s,12*s,'#7a4a2a',L,3*s);line('#c9a24a',L,x,y-12*s,x,y-30*s);o(x,y-74*s,42*s,42*s,'#6fb8e8',L);p('#7cc55a',0,x-26*s,y-96*s,x-4*s,y-104*s,x+6*s,y-80*s,x-14*s,y-60*s,x-30*s,y-70*s);p('#7cc55a',0,x+14*s,y-60*s,x+34*s,y-66*s,x+26*s,y-44*s);c.beginPath();c.arc(x,y-74*s,50*s,-2.2,1.2);c.lineWidth=L*.8;c.strokeStyle='#c9a24a';c.stroke()}
 if(k==='typewriter'){r(x-66*s,y-40*s,132*s,40*s,'#3f8a5a',L,8*s);r(x-50*s,y-64*s,100*s,26*s,'#3f8a5a',L,6*s);r(x-40*s,y-104*s,80*s,42*s,'#fffaf0',L*.6,2*s);for(let i=0;i<6;i++)o(x-50*s+i*20*s,y-16*s,7*s,5*s,'#fffaf0',L*.4);o(x-72*s,y-60*s,8*s,8*s,'#c9d0d8',L*.5)}
 if(k==='vase'){p('#e88a6a',L,x-16*s,y,x+16*s,y,x+30*s,y-40*s,x+12*s,y-80*s,x-12*s,y-80*s,x-30*s,y-40*s);for(let i=0;i<3;i++)line('#c0392b',3*s+1,x-20*s,y-30*s-i*12*s,x+20*s,y-30*s-i*12*s)}
 if(k==='cups'){for(let i=0;i<3;i++){r(x-50*s+i*36*s,y-30*s,30*s,30*s,['#fffaf0','#ffcf3f','#7cc5c0'][i],L*.6,5*s)}}
 if(k==='camera'){r(x-40*s,y-50*s,80*s,50*s,'#3a3a44',L,8*s);o(x,y-26*s,18*s,18*s,'#9ad0e8',L*.7);r(x-30*s,y-60*s,22*s,12*s,'#c9d0d8',L*.5,2*s)}
 if(k==='box'){r(x-70*s,y-80*s,140*s,80*s,'#d8a86a',L,4*s);p('#c8984a',L*.8,x-70*s,y-80*s,x-90*s,y-110*s,x-20*s,y-100*s);p('#c8984a',L*.8,x+70*s,y-80*s,x+92*s,y-108*s,x+24*s,y-98*s)}
}
function txt2(P,t,x,y,n){const {c}=P;c.font='900 '+Math.round(n)+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#211424';c.fillText(t,x,y)}
const WARES={
 lamps:{top:[['lamp',.12],['radio',.3],['clock',.46],['lamp2',.6],['alarm',.73],['camera',.88]],floor:[['box',.2],['books',.8]],tags:['5 €','8 €','3 €','12 €']},
 vinyl:{top:[['vinyl',.14],['record',.34],['booksUp',.55],['toaster',.73],['toaster2',.9]],floor:[['vinyl',.25],['books',.62]],tags:['2 €','1,50 €','4 €','7 €']},
 home:{top:[['teapot',.1],['frame',.26],['globe',.42],['typewriter',.62],['vase',.8],['cups',.93]],floor:[['box',.3],['box',.75]],tags:['6 €','10 €','2,50 €','15 €']},
}
// trestle table: top + cloth skirt (to the floor so vendors' legs are hidden) + wares + price tags
function stallTable(P,S,front){const {c,r,o,line}=P,s=S.s,top=S.yF-300*s,{x0,x1,yF}=S,W=x1-x0,L=lw(s),d=34*s
 const W2=WARES[S.wares]
 if(!front){W2.floor.forEach(([k,u])=>item(P,k,x0+u*W,yF+10*s,s*.9))}
 c.beginPath();c.moveTo(x0+12*s,top-d);c.lineTo(x1-12*s,top-d);c.lineTo(x1,top);c.lineTo(x0,top);c.closePath();P.end('#e8c48a',L)
 // cloth front with simple stripe/pattern
 c.save();c.beginPath();c.rect(x0-4,top,W+8,yF-top);c.clip();c.fillStyle=S.cols[0];c.fillRect(x0-4,top,W+8,yF-top);c.fillStyle='#ffffff33';for(let x=x0;x<x1;x+=60*s)c.fillRect(x,top,26*s,yF-top);c.fillStyle='#00000022';c.fillRect(x0-4,top+.6*(yF-top),W+8,yF-top);c.restore()
 r(x0-4,top,W+8,yF-top,'',L)
 W2.floor.forEach(([k,u],i)=>{if(i===0)item(P,k,x0+u*W,yF+12*s,s*.9)})
 W2.top.forEach(([k,u])=>item(P,k,x0+u*W,top-d*.4,s))
 W2.top.forEach(([k,u],i)=>{if(i<4)tag(P,x0+u*W+30*s,top+50*s,s,W2.tags[i])})
 o((x0+x1)/2,yF+6*s,W*.55,12*s,'#00000026',0)}
function awning(P,S){const {c,r,line,o,p}=P,s=S.s,{x0,x1,yF}=S,top=yF-660*s
 if(S.parasol){const cx=(x0+x1)/2+260*s;line('#7a4a2a',12*s,cx,yF-300*s,cx,top-40*s);const R=440*s,cols=[S.cols[0],S.cols[1]]
  const rim=(a)=>[cx+R*cos(a),top+40*s+R*.16*sin(a)];for(let i=0;i<8;i++){const a0=i*PI/8,a1=a0+PI/8,[ax,ay]=rim(a0),[bx,by]=rim(a1),[mx,my]=rim((a0+a1)/2);c.beginPath();c.moveTo(cx,top-150*s);c.lineTo(ax,ay);c.quadraticCurveTo(mx,my+34*s,bx,by);c.closePath();P.end(cols[i%2],lw(s))}
  o(cx,top-156*s,12*s,12*s,'#fffaf0',lw(s));return}
 for(const x of [x0+16*s,x1-16*s])r(x-9*s,top,18*s,yF-top-10,'#c9d0d8',lw(s)*.8)
 // slanted canopy + scalloped stripes
 const n=Math.round((x1-x0)/(70*s)),w=(x1-x0+60*s)/n
 for(let i=0;i<n;i++){const xa=x0-30*s+i*w;p(S.cols[i%2],lw(s),xa+18*s,top-70*s,xa+w+18*s,top-70*s,xa+w,top+40*s,xa,top+40*s)
  c.beginPath();c.moveTo(xa,top+40*s);c.lineTo(xa+w,top+40*s);c.quadraticCurveTo(xa+w/2,top+90*s,xa,top+40*s);P.end(S.cols[i%2],lw(s))}
 // hanging things from the awning bar: a lamp shade / a wind chime / a little sign
 line(P.INK,3*s+1,x0+W3(S)*.3,top+40*s,x0+W3(S)*.3,top+110*s);o(x0+W3(S)*.3,top+130*s,24*s,24*s,'#fffaf0',lw(s));line(P.INK,3*s+1,x0+W3(S)*.3,top+120*s,x0+W3(S)*.3,top+136*s)
 line(P.INK,3*s+1,x0+W3(S)*.72,top+40*s,x0+W3(S)*.72,top+90*s);P.r(x0+W3(S)*.72-70*s,top+90*s,140*s,50*s,'#fff6a8',lw(s)*.7,6*s);txt2(P,S.wares==='lamps'?'ALLES MUSS RAUS':'SCHNÄPPCHEN',x0+W3(S)*.72,top+116*s,15*s)}
const W3=(S)=>S.x1-S.x0
// vendors' legs + wares: call after drawing the vendor of stall k (mid layer)
export function fleaFront(c,k){const P=pen(c);stallTable(P,STALLS[k],1)}
// empty repair table in the front middle: plain wooden work table on legs. Draw after Bruno, before the props on top.
export function repairFront(c){const P=pen(c),{c:x,r,o,line}=P,{x0,x1,top,yF}=REPAIR,d=44
 o((x0+x1)/2,yF+2,(x1-x0)*.56,14,'#00000030',0)
 for(const lx of [x0+30,x1-60])r(lx,top+40,30,yF-top-40,'#8a5a32',6,4)
 line('#8a5a32',14,x0+45,yF-70,x1-45,yF-70);line(P.INK,4,x0+60,yF-78,x1-60,yF-78);line(P.INK,4,x0+60,yF-62,x1-60,yF-62)
 x.beginPath();x.moveTo(x0+14,top-d);x.lineTo(x1-14,top-d);x.lineTo(x1,top);x.lineTo(x0,top);x.closePath();P.end('#d9a066',6)
 for(let k=1;k<3;k++)line('#b97f4a',3,x0+20,top-d+k*d/3,x1-20,top-d+k*d/3)
 r(x0-6,top,x1-x0+12,44,'#b97f4a',6,4);for(let k=0;k<4;k++)line('#9a6a3a',3,x0+40+k*140,top+12,x0+110+k*140,top+14)}
function house(P,x,w,h,col,roof,seed){const {c,r,p,line,o}=P,y=880-h
 r(x,y,w,h,col,6);p(roof,6,x-16,y,x+w/2,y-w*.55,x+w+16,y)
 if(seed%3===0){line('#7a4a2a',8,x,y+h*.33,x+w,y+h*.33);line('#7a4a2a',8,x,y+h*.66,x+w,y+h*.66);for(let i=0;i<=3;i++)line('#7a4a2a',8,x+i*w/3,y,x+i*w/3,y+h*.66);line('#7a4a2a',6,x,y,x+w/3,y+h*.33);line('#7a4a2a',6,x+w,y,x+w*2/3,y+h*.33)}
 const nw=w>230?3:2;for(let a=0;a<nw;a++)for(let b=0;b<3;b++){if(b===2&&a===1)continue;const wx=x+(a+.5)*w/nw-24,wy=y+30+b*(h-60)/3;if(wy+70>870)continue;r(wx,wy,48,64,'#8fc8ec',5,4);line('#fffaf0',4,wx+24,wy+4,wx+24,wy+60);if(b===1){r(wx-6,wy+64,60,14,'#a8683a',4,3);for(let i=0;i<3;i++)o(wx+8+i*16,wy+60,9,8,['#e5302a','#ff7a9a','#ffcf3f'][i],3)}}
 o(x+w/2,y-w*.2,16,16,'#fff6d0',4)
 r(x+w/2-30,880-110,60,110,'#7a4a2a',5,4)}
registerLoc('fleaMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#3f94e0','#8ccaf4','#d6f0ff'),0)
  glow(2250,140,460,'#fff4c0cc');o(2250,140,70,70,'#fff6c8',0)
  for(let i=0;i<5;i++){const x=150+i*560,y=110+40*sin(i*2.3);o(x,y,120,38,'#fff',0);o(x+60,y-24,80,40,'#fff',0);o(x-50,y-10,60,28,'#fff',0)}
  // old-town houses + church tower
  const cols=['#f2c46a','#e88a6a','#8fc0d8','#f6e6c4','#b8d88a','#e8a0b0','#f2d29a']
  let x=-60,i=0;while(x<LW+40){const w=200+((i*67)%110),h=420+((i*97)%220);if(x>1160&&x<1440){x=1460;continue}house(P,x,w,h,cols[i%7],i%2?'#a8483a':'#5a6a7a',i);x+=w;i++}
  r(1180,160,240,720,'#e8d8b8',6);p('#5a7a8a',6,1160,170,1300,-60,1440,170);r(1160,160,280,26,'#a8483a',5)
  o(CHURCHCLOCK[0],CHURCHCLOCK[1],60,60,'#fffaf0',7);line(P.INK,6,1300,250,1300,212);line(P.INK,6,1300,250,1330,262);for(let k=0;k<12;k++){const a=k*PI/6;o(1300+48*cos(a),250+48*sin(a),3,3,P.INK,0)}
  c.beginPath();c.moveTo(1250,560);c.lineTo(1250,440);c.arc(1300,440,50,PI,0);c.lineTo(1350,560);c.closePath();P.end('#5a4a6a',6);r(1260,740,80,140,'#7a4a2a',6,4)
  // trees in front of the houses
  for(let k=0;k<9;k++){const tx=60+k*320+((k*41)%60);r(tx-14,760,28,130,'#7a5a3a',5);o(tx,720,90,80,k%2?'#4f9a4c':'#5aa856',6);o(tx-40,690,50,46,'#6ab85e',0);o(tx+30,680,40,36,'#7cc86a',0)}
  // ground: warm cobbles
  r(-20,880,LW+40,LH,grad(0,880,0,LH,'#d8c2a0','#e4cfaa'),0);r(-20,876,LW+40,10,'#a8906a',0)
  c.strokeStyle='#b8a07a99';c.lineWidth=3;c.beginPath();for(let y=896,k=0;y<LH;k++,y+=16+k*4)for(let x=-20+(k%2)*20;x<LW;x+=40+k*4){c.moveTo(x,y);c.quadraticCurveTo(x+(20+k*2),y-8,x+40+k*4,y)}c.stroke()
  // back row of small stalls with awnings (far) + bunting
  const BC=[['#e5302a','#fffaf0'],['#3f8a5a','#fffaf0'],['#ff8a3a','#ffcf3f'],['#8a4ac4','#fffaf0'],['#2f7fd8','#ffcf3f'],['#ff7a9a','#fffaf0'],['#e5302a','#ffcf3f'],['#3f8a5a','#ffcf3f']]
  const kinds=['lamps','vinyl','home']
  for(let k=0;k<8;k++){const x0=-40+k*335,S={x0,x1:x0+290,yF:1000,s:.42,cols:BC[k],wares:kinds[k%3]};awning(P,S);stallTable(P,S,0)}
 }
 if(j===1){
  r(-20,1010,LW+40,LH+40,grad(0,1010,0,1080,'#e0caa600','#e0caa6'),0);r(-20,1080,LW+40,LH,grad(0,1080,0,LH,'#e0caa6','#ecd8b4'),0)
  c.strokeStyle='#c0a8808a';c.lineWidth=4;c.beginPath();for(let y=1090,k=0;y<LH;k++,y+=28+k*6)for(let x=-40+(k%2)*35;x<LW+40;x+=70+k*5){c.moveTo(x,y);c.quadraticCurveTo(x+(35+k*2.5),y-12,x+70+k*5,y)}c.stroke()
  // sun patches + tree shadows on the cobbles
  for(const [x,y,a] of [[400,1400,260],[1300,1340,200],[2200,1400,260],[900,1200,160],[1800,1210,160]])o(x,y,a,28,'#00000014',0)
  // stalls (back C first, then A and B)
  for(const k of [2,0,1]){const S=STALLS[k];awning(P,S);stallTable(P,S,0)}
  // bike leaning against stall A
  bike(P,960,1400,.85)
  // boxes with stuff on the ground (front edges) + an A-frame sign
  item(P,'box',700,1420,.8);item(P,'booksUp',690,1372,.8);tag(P,760,1360,.8,'1 €')
  item(P,'box',1880,1420,.85);item(P,'vinyl',1880,1378,.7);tag(P,1960,1350,.8,'50 ct')
  p('#fffaf0',6,1590,1440,1618,1230,1702,1230,1730,1440);txt('FLOH-',1660,1284,28,'#e5302a','');txt('MARKT',1660,1322,28,'#e5302a','');txt('heute',1660,1366,24,'#211424','','700 ')
  repairFront(c)
  // big plane trees framing the left + right edges, with bunting between them
  for(const [tx] of TREES){r(tx-90,300,180,LH,P.grad(tx-90,0,tx+90,0,'#8a6a4a','#a8845a','#6a4e36'),7);for(let k=0;k<5;k++)o(tx-40+((k*37)%80),420+k*190,24,40,'#c8b090',0)
   o(tx,1440,140,24,'#00000030',0)}
  // bunting (two droopy strings)
  for(const [ya,sag,off] of [[BUNTING[0],140,0],[BUNTING[1],110,1]] as any){const n=26;let prev=null
   for(let i=0;i<=n;i++){const u=i/n,x=80+u*2440,y=ya+sag*4*u*(1-u);if(prev)line(P.INK,4,prev[0],prev[1],x,y);if(i<n&&prev){const xm=x,ym=y;p(['#e5302a','#ffcf3f','#2f7fd8','#3f8a5a','#ff7a9a','#ff8a3a'][(i+off*3)%6],4,xm-26,ym+2,xm+26,ym+6,xm,ym+60)}prev=[x,y]}}
  for(const [tx,ty] of TREES){for(const [dx,dy,rr,col] of [[-120,-60,220,'#3f8a46'],[120,-100,200,'#4f9a4c'],[0,80,230,'#4f9a4c'],[-60,-200,170,'#5aa856'],[90,120,150,'#3f8a46'],[0,-20,120,'#6ab85e']] as any)o(tx+dx,ty+dy,rr,rr*.8,col,7)
   for(let k=0;k<8;k++)o(tx-150+k*44,ty-140+((k*53)%260),26,20,'#7cc86a',0)}
 }
 if(j===2){
  // bottom-left: crate of vinyl, bottom-right: potted plant + lamp shades
  const P2=P;r(-60,1320,420,240,'#c98c52',7,6);for(let i=0;i<7;i++)r(-30+i*52,1250+(i%2)*14,46,90,['#2f7fd8','#e5302a','#ffcf3f','#211424','#7cc55a','#ff8a3a','#8a4ac4'][i],5,3);r(-60,1360,420,200,'#c98c52',7,6)
  r(2300,1340,260,220,'#d8703a',7,10);for(let k=0;k<5;k++)o(2430+(k-2)*60,1280-(k%2)*50,70,110,'#3f8a46',6,(k-2)*.35)
 }
})
function bike(P,x,y,s){const {c,o,line}=P,L=lw(s)
 for(const dx of [-110,110]){o(x+dx*s,y-60*s,58*s,58*s,'',L*1.3);o(x+dx*s,y-60*s,50*s,50*s,'',2);o(x+dx*s,y-60*s,8*s,8*s,'#3a3a44',3)}
 c.lineWidth=L*1.6;c.strokeStyle=P.INK;c.beginPath();c.moveTo(x-110*s,y-60*s);c.lineTo(x-20*s,y-60*s);c.lineTo(x+60*s,y-150*s);c.lineTo(x-50*s,y-150*s);c.closePath();c.moveTo(x-20*s,y-60*s);c.lineTo(x-60*s,y-170*s);c.moveTo(x+60*s,y-150*s);c.lineTo(x+110*s,y-60*s);c.moveTo(x+60*s,y-150*s);c.lineTo(x+70*s,y-190*s);c.stroke()
 c.lineWidth=L;c.strokeStyle='#3fa8a0';c.beginPath();c.moveTo(x-110*s,y-60*s);c.lineTo(x-20*s,y-60*s);c.lineTo(x+60*s,y-150*s);c.lineTo(x-50*s,y-150*s);c.closePath();c.moveTo(x-20*s,y-60*s);c.lineTo(x-60*s,y-170*s);c.moveTo(x+60*s,y-150*s);c.lineTo(x+110*s,y-60*s);c.stroke()
 line(P.INK,L*1.6,x+40*s,y-195*s,x+100*s,y-190*s);P.r(x-90*s,y-182*s,60*s,16*s,'#5a3424',L*.7,6*s);P.r(x+40*s,y-220*s,60*s,30*s,'#c98c52',L*.7,4*s)
 tag(P,x-40*s,y-110*s,s,'25 €')}
