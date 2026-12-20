// stairsNB — stairwell of an old German apartment house (Altbau «Haus 12»), the Nachbar series: neighbours meet here, Thomas carries
// the rubbish down, later the police/neighbour-row scenes. Kinds: stairsKind(tod) = 'stairsNB:'+tod ('day' | 'evening' | 'night':
// only the sky behind the staircase window changes; light the scene with stairsLights(c,a,flick) inside v.mid + lookBg/lookChars).
//  layer 0: houses across the street (flatNB_sky) behind the staircase window.
//  layer 1: cream walls with a GREEN DADO (follows the stairs up), ground floor (x 0–850): brass MAILBOXES (x 90–510) + notice
//           board «HAUSORDNUNG», flat door «1» (x 560–800, mat, shoes), parked bike; wooden STAIRS rising from x 850 (y 1080) to the
//           upper landing (x 1750, y 560) with banister + balusters; under the landing flat door «2» (x 2050–2290); upper landing
//           doors «3» and «4»; staircase window (x 1130–1390, y 130–480); hanging globe lamp LAMP (flickers in the scene);
//           red/beige checker floor tiles in perspective, radiator, plant.
//  layer 2: blurred dark newel post + handrail at the right edge, blurred bin bottom-left.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), stS(y) depth scale (≈.74 at the wall), LAMP globe centre, WINDOWS, DOORS
// {n:{x0,x1,top,base}}, MAIL (mailbox block), STAIRS {x0,y0,x1,y1} (stair nosing line: a person on step k stands at
// stairPt(k) with h 560*stS(1130)), LANDING y.
// Camera limits: fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]. Wide Z .78 fx 1300 fy 720–780; ground floor Z 1.1–1.3
// fx 900–1300 fy 850–950; mailboxes Z 1.4 fx 720 fy 850.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1080, LANDING=560
export const stS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const LAMP=[640,330], WINDOWS={x0:1130,x1:1390,y0:130,y1:480}, MAIL={x0:90,x1:510,y0:620,y1:860}
export const STAIRS={x0:850,y0:1080,x1:1750,y1:LANDING,n:13}
export const stairPt=(k:number)=>[STAIRS.x0+(STAIRS.x1-STAIRS.x0)*(k+.5)/STAIRS.n,STAIRS.y0-(STAIRS.y0-STAIRS.y1)*(k+1)/STAIRS.n]
export const DOORS:any={1:{x0:560,x1:800,top:590,base:1080},2:{x0:2050,x1:2290,top:640,base:1080},3:{x0:1870,x1:2080,top:110,base:LANDING},4:{x0:2290,x1:2500,top:110,base:LANDING}}
export const stairsKind=(tod:TOD='night')=>'stairsNB:'+tod
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  // walls: cream + green dado (ground floor, along the stairs, upper landing)
  r(0,0,LW,WALLBASE,'#efe2c0',0);for(let y=40;y<WALLBASE;y+=70)line('#e6d6b0',3,0,y,LW,y)
  const DADO='#3f7a5a',DADOL='#4f8a68',dh=260
  p(DADO,0,0,WALLBASE-dh,STAIRS.x0,WALLBASE-dh,STAIRS.x1,LANDING-dh,LW,LANDING-dh,LW,LANDING,STAIRS.x1,LANDING,STAIRS.x0,WALLBASE,0,WALLBASE)
  p(DADO,0,STAIRS.x1,LANDING+40,LW,LANDING+40,LW,WALLBASE,STAIRS.x1,WALLBASE)
  line('#2a5a40',8,0,WALLBASE-dh,STAIRS.x0,WALLBASE-dh,STAIRS.x1,LANDING-dh,LW,LANDING-dh);line(DADOL,4,0,WALLBASE-dh+8,STAIRS.x0,WALLBASE-dh+8,STAIRS.x1,LANDING-dh+8,LW,LANDING-dh+8)
  line('#2a5a40',6,STAIRS.x1,LANDING+40,LW,LANDING+40)
  // ceiling band
  r(0,0,LW,40,'#f6ecd6',5)
  // staircase window (hole to the sky)
  const Wn=WINDOWS;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',14,8,'#f8f2e4');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',5,8);line('#f8f2e4',10,(Wn.x0+Wn.x1)/2,Wn.y0,(Wn.x0+Wn.x1)/2,Wn.y1);line('#f8f2e4',10,Wn.x0,Wn.y0+120,Wn.x1,Wn.y0+120)
  r(Wn.x0-24,Wn.y1,Wn.x1-Wn.x0+48,20,'#f8f2e4',5,4);p('#e07a4a',4,Wn.x0+40,Wn.y1-40,Wn.x0+80,Wn.y1-40,Wn.x0+74,Wn.y1,Wn.x0+46,Wn.y1);for(let a=0;a<4;a++)o(Wn.x0+48+a*10,Wn.y1-56-(a%2)*14,8,14,'#4fa05a',3)
  // floor: checker tiles in perspective
  const VPX=1300,VPY=700,kk=(LH-VPY)/(WALLBASE-VPY)
  r(0,WALLBASE,LW,LH-WALLBASE,'#e8d4b4',0)
  const rows=[1080,1120,1170,1232,1310,1400,1500];for(let i=0;i+1<rows.length;i++){const y0=rows[i],y1=rows[i+1],f0=(y0-VPY)/(WALLBASE-VPY),f1=(y1-VPY)/(WALLBASE-VPY)
   for(let k=-30;k<30;k++){if((k+i)%2)continue;const xa=VPX+(k*90-VPX+VPX)*f0-0,xb=VPX+((k+1)*90)*f0,xc=VPX+((k+1)*90)*f1,xd=VPX+(k*90)*f1;p('#b8503a',0,VPX+(k*90)*f0,y0,xb,y0,xc,y1,xd,y1)}}
  for(const y of rows)line('#8a3a2a55',2,0,y,LW,y)
  // mailboxes + notice board
  const Mb=MAIL;r(Mb.x0,Mb.y0,Mb.x1-Mb.x0,Mb.y1-Mb.y0,'#b08a3a',6,6);for(let a=0;a<4;a++)for(let b=0;b<3;b++){const x=Mb.x0+14+a*100,y=Mb.y0+14+b*76;r(x,y,88,64,'#d8b45a',4,4);r(x+14,y+12,60,8,'#211424',0,3);r(x+20,y+30,48,16,'#fff8e6',3,2);o(x+76,y+52,4,4,'#211424',0)}
  r(Mb.x0+40,Mb.y1,30,220,'#8a6a2a',4);r(Mb.x1-70,Mb.y1,30,220,'#8a6a2a',4)
  r(150,380,300,200,'#c8a06a',6,6);r(166,396,268,168,'#e8d2a8',3,4);txt('HAUSORDNUNG',300,420,22,'#211424',0)
  for(const [x,y,w,h,col] of [[180,440,110,90,'#fff8e6'],[310,446,100,70,'#ffe88a'],[300,520,120,36,'#cfe6ff']]){r(x as number,y as number,w as number,h as number,col as string,3,2);o((x as number)+(w as number)/2,(y as number)+6,5,5,'#e5302a',0)}
  for(let k=0;k<4;k++)line('#8a8a9a',2,192,466+k*14,272,466+k*14)
  // flat doors (with numbers + mats)
  for(const n of [1,2,3,4]){const D=DOORS[n];r(D.x0-22,D.top-22,D.x1-D.x0+44,D.base-D.top+22,'#f6eedc',5);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,grad(D.x0,0,D.x1,0,'#7a4a2a','#8e5a34','#6a3e22'),6)
   r(D.x0+26,D.top+34,D.x1-D.x0-52,(D.base-D.top)*.34,'',4,6);r(D.x0+26,D.top+(D.base-D.top)*.46,D.x1-D.x0-52,(D.base-D.top)*.44,'',4,6)
   o(D.x1-34,D.top+(D.base-D.top)*.5,11,11,'#e0b55a',3);r((D.x0+D.x1)/2-30,D.top-62,60,40,'#f8f2e4',4,6);txt(String(n),(D.x0+D.x1)/2,D.top-42,30,'#211424',0)
   r(D.x0-20,D.base-6,D.x1-D.x0+40,26,'#7a5a3a',4,6)}
  o(640,1072,26,9,'#3e7ab0',4);o(700,1074,26,9,'#3e7ab0',4)
  // parked bike under the notice board? (left of door 1, against the dado)
  c.save();c.lineWidth=7;c.strokeStyle='#211424';for(const x of [120,420]){c.beginPath();c.arc(x,1000,78,0,7);c.stroke()}c.strokeStyle='#e5302a';c.lineWidth=9;c.beginPath();c.moveTo(120,1000);c.lineTo(250,1000);c.lineTo(330,880);c.lineTo(200,880);c.lineTo(120,1000);c.moveTo(250,1000);c.lineTo(190,860);c.moveTo(330,880);c.lineTo(420,1000);c.moveTo(330,880);c.lineTo(320,840);c.stroke()
  c.strokeStyle='#211424';c.lineWidth=8;c.beginPath();c.moveTo(300,840);c.lineTo(350,836);c.stroke();r(170,846,50,14,'#211424',0,6);c.restore()
  // landing slab + soffit under it
  r(STAIRS.x1-20,LANDING,LW-STAIRS.x1+20,44,'#d8c8a8',5);r(STAIRS.x1-20,LANDING+44,LW-STAIRS.x1+20,12,'#b8a888',0)
  // stairs: underside, stringer, steps
  const S=STAIRS,n=S.n,dx=(S.x1-S.x0)/n,dy=(S.y0-S.y1)/n
  p('#cbb894',5,S.x0+dx*2,S.y0,S.x1,S.y1+44,S.x1,S.y1+120,S.x0+dx*3.4,S.y0)
  c.beginPath();c.moveTo(S.x0,S.y0);for(let k=0;k<n;k++){const x=S.x0+k*dx,y=S.y0-(k+1)*dy;c.lineTo(x,y);c.lineTo(x+dx,y)}c.lineTo(S.x1,S.y1+44);c.lineTo(S.x0+dx*2,S.y0);c.closePath();c.fillStyle='#9a6038';c.fill();c.lineWidth=6;c.strokeStyle='#211424';c.stroke()
  for(let k=0;k<n;k++){const x=S.x0+k*dx,y=S.y0-(k+1)*dy;r(x-4,y-6,dx+8,12,'#c48a52',4,3)}
  p('#7a4a2a',5,S.x0,S.y0,S.x0+dx*2,S.y0,S.x1,S.y1+44,S.x1,S.y1+70,S.x0+dx*1.6,S.y0+14)
  // banister: handrail + balusters
  const HR=170;for(let k=0;k<n;k++){const x=S.x0+(k+.5)*dx,y=S.y0-(k+1)*dy;line('#5a3418',6,x,y-6,x,y-HR+dy*.5)}
  line('#211424',22,S.x0-10,S.y0-HR+10,S.x1,S.y1-HR);line('#8a5432',14,S.x0-10,S.y0-HR+10,S.x1,S.y1-HR)
  r(S.x0-34,S.y0-HR-30,52,HR+30,'#6a3e22',6,6);o(S.x0-8,S.y0-HR-38,30,16,'#8a5432',5)
  // upper landing railing
  for(let x=S.x1+40;x<LW;x+=60)line('#5a3418',6,x,LANDING-4,x,LANDING-150);line('#211424',20,S.x1,LANDING-150,LW,LANDING-150);line('#8a5432',12,S.x1,LANDING-150,LW,LANDING-150)
  // radiator + plant
  r(1280,960,220,100,'#f2ece0',5,8);for(let x=1296;x<1490;x+=24)line('#cfc6b6',4,x,970,x,1050)
  p('#e07a4a',5,2380,1020,2470,1020,2456,1090,2394,1090);for(const [dx2,dy2,a] of [[-50,-60,-.6],[40,-80,.5],[0,-110,0],[-60,-20,-1],[60,-30,1]])o(2425+dx2,1020+dy2,40,18,'#4fa05a',4,a)
  // hanging globe lamp
  line('#211424',4,LAMP[0],40,LAMP[0],LAMP[1]-46);o(LAMP[0],LAMP[1],50,46,'#fff2cc',5);r(LAMP[0]-16,LAMP[1]-56,32,14,'#8a8a9a',3,4)
  c.save();c.globalAlpha=.25;r(0,WALLBASE+2,LW,24,'#3a1a10',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(2px)'
  r(2470,860,110,700,'#4a2a16',8,10);o(2525,850,70,30,'#6a3e22',7);line('#211424',30,2525,900,2700,780);line('#6a3e22',20,2525,900,2700,780)
  r(-20,1330,200,260,'#5a6a7a',8,12);r(-30,1310,220,40,'#4a5a6a',7,8)
  c.restore()}
}
for(const tod of TODS)registerLoc(stairsKind(tod),(c,j,P)=>build(c,j,P,tod))
// lamp light: a = 0..1 strength (pass a flicker value for the night scene), day = daylight from the window
export function stairsLights(c,a=1,day=0){
 light(c,LAMP[0],LAMP[1]+20,640,'#ffd890',.5*a);light(c,LAMP[0],LAMP[1],120,'#fff6d8',.8*a)
 if(day>0){light(c,(WINDOWS.x0+WINDOWS.x1)/2,WINDOWS.y1+200,700,'#fff4d8',.35*day)}
}
// flicker helper for the ceiling lamp: returns 0..1 (mostly on, short dropouts)
export const flick=(t:number)=>{const k=Math.floor(t*14),h=Math.sin(k*12.9898)*43758.5453,f=h-Math.floor(h);return f<.18?.08:f<.28?.55:1}
