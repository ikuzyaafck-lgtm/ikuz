// epNB/e2 · P3 (81.0 → 145.2 s): «Tag 1–5» courier montage → used fridge up to the 3rd floor → «BLOCKIERT» → floor next to the
// fridge with Wurst → 6:00 alarm, he gets up anyway. Thomas = THOMAS.t2 everywhere. Money HUD is global (P3.hud.json); the top-left
// corner (x<480, y<220) is kept free. Times follow the VO via T.w.
// Locations: cityRainNB (rain / gold / evening), stairsNB (day), longStreetNB (day, + front-garden hedge prop), depotNB, bridgeMIL,
// houseFacadeNB (evening), flatNB_kitchen (clean, night), bedroomNB (day).
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {man,crowdP as crowdP0} from '../../../epMIL/people'
import {rain,plus} from '../../../epMIL/props'
import {shake} from '../../../epMIL/hud'
import {person,THOMAS,Look} from '../../chars'
import {castP,BECKER} from '../../cast'
import {kwI,sitting,vignette,tint} from '../../t1/nb1kit'
import {riderThomas,kwPill,sparkle,ringWaves} from '../../t2/props_n2'
import * as CI from '../../loc/cityRainNB'
import * as ST from '../../loc/stairsNB'
import * as LS from '../../loc/longStreetNB'
import * as DE from '../../loc/depotNB'
import * as BR from '../../../epMIL/loc/bridgeMIL'
import * as FA from '../../loc/houseFacadeNB'
import * as KI from '../../loc/flatNB_kitchen'
import * as BD from '../../loc/bedroomNB'
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
const INK='#211424',F='Montserrat, sans-serif',TH=THOMAS.t2
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats
const B={
 t0:81.0, regen:W('Regen',82), treppen:W('Treppen',83), pakete:W('Pakete',83.5), hund:W('Ein',85.5), vorg:W('Vorgarten',86.5),
 abend:W('Am',88), h100:W('100',88.3), bar:W('Bar',89.5), tag2:W('Tag',90.5), z200:W('200',91.5), wurstK:W('Wurst',92.5), mit:W('mit',94),
 tag3:W('Tag',94.5), kuriere:W('Die',95.5), winken:W('winken',96.3), hallo:W('Hallo',97.2), dame:W('Eine',98.3), kuchen:W('Kuchen',99.8),
 fuer:W('Für',100.5), begeis:W('Wurst',102.2), abends:W('Abends',103.8), aber:W('Aber',105.6), bier:W('Bier',107.8),
 tag4:W('Tag',108.4), z400:W('400',109.5), chef:W('Der',110.8), liefer:W('Du',112.5), tag5:W('Tag',114.7), z500:W('500',115.5),
 und:W('Und',116.9), schlepp:W('Du',119.2), stock:W('Stock',121.5), allein:W('Allein',122.2), stufe:W('Stufe',123.1), dann:W('Dann',124.7),
 foto:W('Foto',125.3), lieb:W('Liebling',126.3), pling:W('Pling',129), nachr:W('Nachricht',129.7), blk:W('blockiert',131.9),
 sitzt:W('Du',133), legt:W('Wurst',135), viel:W('Vielleicht',138.3), viel2:W('Vielleicht',139.9), morgen:W('Am',141.5), uhr6:W('6',143.7), auf:W('auf',144.2),
 t1:145.2}
// ---------------------------------------------------------------- small props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.2;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// banknote (100 = green, 50 = orange, 20 = blue)
function note(c,x,y,s,val='100',rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-80,-40,160,80,val==='100'?'#8fd48a':val==='50'?'#ff9a6a':'#7fc8ff',5,6);O(c,0,0,24,24,'#ffffff88',3);TX(c,val,-44,0,28,'#fff',INK);TX(c,'€',48,0,28,'#fff',INK);c.restore()}
// used fridge (cream retro, a dent, a sticker), centre bottom (x,y), s 1 = 600 px tall, rot around the bottom centre
function usedFridge(c,x,y,s,rot=0,o:any={}){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 R(c,-170,-600,340,600,'#efe6cc',8,34);R(c,-170,-600,340,210,'#f6eed8',8,34);L(c,INK,7,-170,-390,170,-390)
 R(c,118,-560,20,120,'#c8c0a8',5,8);R(c,118,-350,20,150,'#c8c0a8',5,8)
 c.save();c.globalAlpha=.35;L(c,'#ffffff',10,-140,-570,-140,-420);L(c,'#ffffff',10,-140,-360,-140,-60);c.restore()
 O(c,-60,-250,34,22,'#e2d6b4',0);L(c,'#b8aa88',4,-90,-262,-40,-236)                     // dent
 R(c,-110,-520,90,60,'#ffcf3f',4,6);TX(c,'GEBR.',-65,-490,20,INK,0)                    // sticker
 R(c,-160,-14,320,14,'#8a8270',5,4)
 if(o.tag){c.save();c.translate(150,-430);c.rotate(.12+.05*sin((o.t||0)*3));L(c,INK,3,0,0,0,40);R(c,-60,40,120,60,'#fffaf0',4,8);TX(c,o.tag,0,70,30,'#e5302a',0);c.restore()}
 if(o.straps){L(c,'#3a3a44',14,-150,-470,150,-470);L(c,'#3a3a44',14,-150,-170,150,-170)}
 c.restore()}
// speech bubble (screen or layer space), a 0..1
function bubble(c,x,y,s,a,lines:string[],n=54,tail=1,col='#fffaf0',tc=INK){if(a<=0)return;const k=.7+.3*E(a)+.04*Math.exp(-a*6)*sin(a*30)
 c.save();c.globalAlpha=clamp(a*2);c.translate(x,y);c.scale(s*k,s*k);c.font='900 italic '+n+'px '+F;let w=0;for(const l of lines)w=Math.max(w,c.measureText(l).width);w+=n*1.2;const h=lines.length*n*1.15+n*.8
 R(c,-w/2,-h/2,w,h,col,7,h*.35);c.beginPath();c.moveTo(tail*w*.18,h/2-4);c.lineTo(tail*w*.3,h/2+n*.9);c.lineTo(tail*w*.02,h/2-4);c.fillStyle=col;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.fillRect(tail*w*.02+(tail>0?2:-60),h/2-14,58,12)
 lines.forEach((l,i)=>{c.textAlign='center';c.textBaseline='middle';c.fillStyle=tc;c.fillText(l,0,(i-(lines.length-1)/2)*n*1.15)});c.restore()}
// tiny yellow rain hood on Wurst's head (drawn on top of her; ears/face stay free): (x,y) = top of the head, s = Wurst h/180
function rainHood(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-46,10);c.quadraticCurveTo(-50,-46,0,-52);c.quadraticCurveTo(50,-46,46,10);c.quadraticCurveTo(0,-14,-46,10);c.fillStyle='#ffd23a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 L(c,'#f0b000',4,-30,-30,30,-30);c.restore()}
// slice of cake on a plate, (x,y) plate centre
function cake(c,x,y,s,bite=0){c.save();c.translate(x,y);c.scale(s,s);O(c,0,6,70,16,'#ffffff',5)
 c.beginPath();c.moveTo(-50,0);c.lineTo(40-bite*50,0);c.lineTo(40-bite*50,-50);c.lineTo(-50,-50);c.closePath();c.fillStyle='#f6d9a0';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 R(c,-50,-62,90-bite*50,16,'#ff8fb0',5,6);L(c,'#c4561e',6,-50,-25,40-bite*50,-25);O(c,-20,-72,12,12,'#e5302a',4);c.restore()}
// hearts
function heart(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-60,-10,-40,-60,0,-30);c.bezierCurveTo(40,-60,60,-10,0,30);c.fillStyle='#ff4f7a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
function sweat(c,x,y,s,t){c.save();for(let k=0;k<3;k++){const u=((t*1.6+k/3)%1);c.globalAlpha=1-u;O(c,x+(k-1)*40*s,y+u*60*s,8*s,12*s,'#bfefff',3)}c.restore()}
// hedge strip in longStreet perspective from depth d0 to d1 at lateral X, height H (camera-height units); shake 0..1
function hedge(c,X,d0,d1,H,t,shk=0){const n=10;c.save();c.lineJoin='round'
 for(let i=n-1;i>=0;i--){const da=d0+(d1-d0)*i/n,db=d0+(d1-d0)*(i+1)/n,[xa,ya]=LS.lsP(X,da),[xb,yb]=LS.lsP(X,db),[,ta]=LS.lsP(X,da,H),[,tb]=LS.lsP(X,db,H),k=LS.FL/da
  const j=shk*4*sin(t*40+i)
  c.beginPath();c.moveTo(xa,ya);c.lineTo(xb,yb);c.lineTo(xb,tb+j);c.lineTo(xa,ta+j);c.closePath();c.fillStyle=i%2?'#3f8a3a':'#479a44';c.fill();c.lineWidth=Math.max(1.5,k*.008);c.strokeStyle=INK;c.stroke()
  for(let q=0;q<3;q++)O(c,xa+(xb-xa)*(q+.5)/3,ta+(tb-ta)*(q+.5)/3+j,k*.05,k*.03,'#5ab052',Math.max(1.5,k*.006))}
 c.restore()}
// the big dog behind the hedge: only ears + tail are visible above it (silhouette), (x,y) = top of the hedge at the dog, s ≈ hedge scale
function hedgeDog(c,x,y,s,t,bark){const hop=Math.abs(sin(t*11))*22*s;c.save();c.translate(x,y-hop);c.fillStyle='#6a4a36';c.strokeStyle=INK;c.lineWidth=Math.max(2,4*s)
 for(const sd of [-1,1]){c.beginPath();c.moveTo(sd*24*s,20*s);c.lineTo(sd*34*s,-46*s+(bark?-6*s:0));c.lineTo(sd*6*s,4*s);c.closePath();c.fill();c.stroke()}
 c.beginPath();c.ellipse(0,26*s,40*s,24*s,0,PI,2*PI);c.fill();c.stroke()
 // tail far behind, wagging furiously
 c.save();c.translate(150*s,24*s+hop);c.rotate(-.6+.45*sin(t*24));c.beginPath();c.moveTo(-8*s,0);c.quadraticCurveTo(10*s,-50*s,30*s,-80*s);c.lineWidth=16*s;c.strokeStyle=INK;c.stroke();c.lineWidth=10*s;c.strokeStyle='#6a4a36';c.stroke();c.restore()
 c.restore()}
// kiosk with beer (layer space): (x,y) front bottom centre, s scale
function kiosk(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 R(c,-260,-520,520,520,'#3a6a8a',8,8);R(c,-280,-600,560,90,'#e5302a',8,10);TX(c,'KIOSK',0,-555,60,'#fff',INK)
 R(c,-220,-470,440,250,'#1e2a3a',6,6);light(c,0,-350,260,'#ffd890',.5)
 for(let r2=0;r2<2;r2++)for(let k=0;k<7;k++){const bx=-190+k*62,by=-300-r2*110;R(c,bx,by-80,30,80,'#5a8a3a',3,8);R(c,bx+6,by-104,18,26,'#5a8a3a',3,4);R(c,bx+2,by-56,26,24,'#f2e2b0',2,3)}
 R(c,-250,-220,500,40,'#c8b090',6,4)
 // neon BIER sign, flickers
 const on=sin(t*9)>-.7?1:.3;c.save();c.globalAlpha=on;R(c,-150,-200,300,90,'#2a1424',6,16);TX(c,'BIER',0,-155,60,'#ffd23a','#c46a00');light(c,0,-155,220,'#ffcf3f',.5*on);c.restore()
 // crates
 for(const [cx,cy] of [[-330,0],[-330,-110],[330,0]]){R(c,cx-80,cy-110,160,110,'#e5a020',6,6);for(let k=0;k<4;k++)O(c,cx-55+k*36,cy-112,14,8,'#5a8a3a',3)}
 c.restore()}
// thought bubble with a crossed-out beer bottle
function noBeer(c,x,y,s,a){if(a<=0)return;const k=.6+.4*E(a);c.save();c.globalAlpha=clamp(a*2);c.translate(x,y);c.scale(s*k,s*k)
 for(let i=0;i<8;i++){const an=i/8*2*PI;O(c,cos(an)*70,sin(an)*56,50,44,'#fffaf0',6)}O(c,0,0,96,80,'#fffaf0',0)
 O(c,-90,98,18,15,'#fffaf0',5);O(c,-112,128,10,9,'#fffaf0',4)
 R(c,-18,-40,36,80,'#5a8a3a',4,10);R(c,-9,-66,18,30,'#5a8a3a',4,4);R(c,-16,-12,32,24,'#f2e2b0',3,3)
 L(c,'#e5302a',14,-60,-60,60,60);L(c,'#e5302a',14,60,-60,-60,60);c.restore()}
// depot tally board (layer space): bars per courier, Thomas' bar grows to `k`
function tally(c,x,y,s,k,t){c.save();c.translate(x,y);c.scale(s,s);L(c,INK,10,-200,0,-200,-640);L(c,INK,10,200,0,200,-640);R(c,-260,-700,520,420,'#fbfbf6',8,10)
 TX(c,'LIEFERUNGEN',0,-660,34,INK,0);const rows=[['MIKE',.42],['ALI',.5],['THOMAS',k]]
 rows.forEach(([n,v],i)=>{const yy=-590+i*95;TX(c,n as string,-160,yy+20,26,INK,0);R(c,-90,yy,320*(v as number),44,i===2?'#2fa84f':'#9aa3ad',4,6)})
 if(k>.8){c.save();c.translate(170,-330);c.rotate(-.2+.05*sin(t*6));R(c,-70,-28,140,56,'#ffd23a',5,26);TX(c,'PLATZ 1',0,0,26,INK,0);c.restore()}
 c.restore()}
// phone with the chat to Lena: fridge photo, «Liebling, schau! Ein neuer Kühlschrank.» (msg 0..1), «Pling!» → red block (blk s since)
function phone(c,t,x,y,s,show,msg,blk){if(show<=0)return;const k=E(show/.3)
 c.save();c.translate(x,y+(1-k)*600);c.scale(s,s);c.rotate(-.035);c.globalAlpha=clamp(show/.2)
 R(c,-230,-420,460,840,'#1a1a24',10,60);R(c,-206,-388,412,776,'#f4f1ea',5,38)
 R(c,-206,-388,412,100,'#2f6ad8',0,36);c.fillStyle='#2f6ad8';c.fillRect(-206,-330,412,42)
 O(c,-140,-334,32,32,'#c4475a',4);TX(c,'Lena',10,-334,40,'#ffffff',0)
 // photo bubble (right): the used fridge in the kitchen corner
 R(c,-20,-260,206,230,'#c8f0b0',5,20);R(c,4,-246,158,200,'#efe2c6',4,10);usedFridge(c,83,-56,.29,0)
 if(msg>0){c.save();c.globalAlpha=clamp(msg*3);R(c,-150,-10,336,128,'#c8f0b0',5,20);TX(c,'Liebling, schau!',18,26,30,INK,0);const n=Math.min(1,msg*1.5);c.save();c.beginPath();c.rect(-140,56,320*n,50);c.clip();TX(c,'Ein neuer Kühlschrank.',18,82,25,INK,0);c.restore();c.restore()}
 if(blk>0){const a=E(blk/.2),b=1+.15*Math.exp(-blk*8)*sin(blk*30);c.save();c.globalAlpha=a;c.translate(0,250);c.scale(b,b)
  R(c,-190,-80,380,160,'#ffe0e0',6,22);TX(c,'⚠ NACHRICHT NICHT',0,-42,27,'#c4001a',0);TX(c,'ZUGESTELLT',0,-6,27,'#c4001a',0);TX(c,'BLOCKIERT',0,44,44,'#c4001a',0);c.restore()}
 c.restore()}
// big alarm clock «6:00» (screen space), ring 0..1
function alarmClock(c,x,y,s,t,ring){c.save();c.translate(x,y);if(ring>0)c.rotate(.06*sin(t*60)*ring);c.scale(s,s);c.lineJoin='round'
 for(const sd of [-1,1]){O(c,sd*150,-250,70,56,'#e5302a',8)}L(c,INK,12,-110,-210,-150,-160);L(c,INK,12,110,-210,150,-160)
 R(c,-260,-200,520,330,'#e5302a',10,60);R(c,-210,-150,420,220,'#140c14',8,24)
 TX(c,'6:00',0,-38,150,'#ff5040','#140c14','900 ');c.save();c.globalCompositeOperation='lighter';light(c,0,-40,200,'#ff4030',.35);c.restore()
 L(c,INK,12,-180,130,-220,190);L(c,INK,12,180,130,220,190);c.restore()
 if(ring>0)for(const sd of [-1,1])ringWaves(c,x+sd*250*s,y-260*s,1.4*s,((t*2.2)%1))}
// ---------------------------------------------------------------- people
const COURIER=(kind,shirt,dark)=>({kind,patch:{shirt,shirtDark:dark,pants:'#1e1e24'},trousers:{c:'#1e1e24',w:1.15,flare:.85}})
const CO1=COURIER('operator','#f2c230','#d9a91c'),CO2=COURIER('newsboy','#f2c230','#d9a91c')
// the old lady with the cake (a stranger on the route: white bun, beige cardigan, long plum skirt)
const DAME:Look={kind:'mum',patch:{hair:'#f2eee8',shirt:'#d8c49a',shirtDark:'#bba67a',pants:'#7a4a6a',shoes:'#4a2e22',glasses:true},skirt:{c:'#7a4a6a',len:300}}
const SELLER:Look={kind:'drafter',patch:{hair:'#5a3a24',shirt:'#5a7a5a',shirtDark:'#46624a',pants:'#3a3a44',shoes:'#2a1a14'},trousers:{c:'#3a3a44',w:1.15,flare:.85}}
const boss=(c,x,y,h,t,o)=>{shadow(c,x,y,h*.24);man(c,'drafter2',x,y,h,t,{...o,trousers:{c:'#2a2a36',w:1.15,flare:.85}} as any)}
const tho=(c,x,y,h,t,o)=>{shadow(c,x,y,h*.24);person(c,x,y,h,t,o,TH)}
const dog=(c,x,y,h,t,o)=>{if(!DOG())return;DOG()&&shadow(c,x,y,h*.5);wurst(c,x,y,h,t,o)}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// ================================================================= TAG 1
// 1 · rain, wide street: Thomas on the bike comes towards us through the downpour (no Wurst yet)
add(B.t0,B.treppen-.15,(c,t,u)=>{const v=cam(c,'cityRainNB',[.9,1400,840],[1.05,1480,880],u,'overcast',(v)=>{
   for(const [X,y0,i] of [[-920,1010,2],[930,1050,7],[-880,1120,5]]){const y=y0+(t-B.t0)*10,[x,,s]=CI.cityAt(X,y);shadow(c,x,y,70*s);crowdP(c,x,y,640*s,t+i,i,{pose:'walk',flip:X>0})}
   const y=mix(1060,1300,u),[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s*.95,t,TH,{face:'worried',wurst:false})},{pre:()=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8a96c8';c.globalAlpha=.5;c.fillRect(0,0,1920,1080);c.restore()}})
 CI.cityRain(c,v,t,1);rain(c,t,1.2)
 kwI(c,t,B.t0+.05,B.regen-.1,'TAG 1',1100,300,170,'#ffffff','#ffe9a0');kwI(c,t,B.regen,B.treppen,'REGEN',1150,300,140,'#cfe3ff','#7fb0ff')})
// 2 · stairwell: a parcel tower bigger than him, step by step up
add(B.treppen-.15,B.hund-.1,(c,t,u)=>{const k=mix(1.5,8.5,u),i=Math.floor(k),f=k-i,[x0,y0]=ST.stairPt(i),[x1,y1]=ST.stairPt(i+1),x=mix(x0,x1,f),y=mix(y0,y1,E(f*1.4)),h=560*ST.stS(1130)
 cam(c,ST.stairsKind('day'),[1.0,1250,860],[1.1,1350,780],u,'inside',()=>{ST.stairsLights(c,.8,1)
  tho(c,x,y,h,t,{pose:'walk',face:'ouch'})
  const sw=.04*sin(t*7),ox=x+h*.3;DE.parcel(c,ox,y-h*.3,h*.5,h*.3,sw);DE.parcel(c,ox-4,y-h*.6,h*.44,h*.3,-sw);DE.parcel(c,ox+8,y-h*.88,h*.4,h*.28,sw*1.5);DE.parcel(c,ox+4,y-h*1.12,h*.3,h*.24,-sw*2)
  sweat(c,x-h*.2,y-h*.9,1,t)})
 kwI(c,t,B.treppen,B.pakete-.05,'TREPPEN',1250,880,120,'#ffffff');kwI(c,t,B.pakete+.6,B.hund-.1,'SCHWERER ALS DU',1150,900,96,'#ffd34a','#ff9a00')})
// 3 · front garden: he runs out of the gate down the sidewalk, a BIG dog behind the hedge chases him (only ears + tail visible)
add(B.hund-.1,B.abend-.1,(c,t,u)=>{const uu=mix(.88,.99,u),[x,y,h]=LS.walkPos(uu,.62),d=LS.walkD(uu)
 cam(c,LS.longStreetKind('day'),[1.3,1560,1000],[1.45,1700,1090],u,'gold',()=>{
  hedge(c,1.22,.9,7,.24,t,.6)
  const dd=Math.max(.95,d-.12),[hx,hy]=LS.lsP(1.25,dd,.24),k=LS.FL/dd/400
  // V2 (Kuzya 31.12): Wurst herself runs along the hedges and hops over the low one — fully visible (no giant tail)
  const [gx,gy]=LS.lsP(1.2,dd),wh=h*(d/dd)*.5,hop=Math.abs(sin(t*8.5))*wh*.75
  hedge(c,1.18,.9,7,.18,t,0)
  shadow(c,gx,gy,wh*.5*(1-hop/wh*.5));wurst(c,gx,gy-hop,wh,t,{pose:'run',face:'bark',flip:true,other:true})
  shadow(c,x,y,h*.24);person(c,x,y,h,t,{pose:'run',face:'scared',flip:true},TH);DE.parcel(c,x-h*.02,y-h*.38,h*.32,h*.24,.1*sin(t*12))
  LS.lsOver(c,d,1,'day')
  // barks
  bubble(c,hx+60*k,hy-110*k,Math.min(1.2,k*.8),((t-B.hund)%0.55)/.25,['WAU!'],70,-1,'#fff36a')})
 kwI(c,t,B.vorg-.1,B.abend-.1,'LAUF!',620,330,130,'#ffffff','#ffd34a')})
// 4 · evening depot: the boss counts 100 € cash into his hand
add(B.abend-.1,B.tag2-.1,(c,t,u)=>{cam(c,'depotNB',[1.05,1520,900],[1.15,1560,900],u,'evening',(v)=>{DE.conveyorParcels(c,t,60)
  boss(c,1350,1430,650,t,{pose:'point',face:'neutral'});tho(c,1780,1440,640,t,{pose:'idle',face:t>B.h100+.3?'happy':'curious',flip:true})
  const p=E((t-B.h100)/.4);note(c,mix(1450,1700,p),mix(980,1080,p)-sin(p*PI)*80,1,'100',mix(-.4,.1,p))
  if(t>B.h100+.4)sparkle(c,1700,1050,120,(t-B.h100-.4)/.6)},{post:(v)=>DE.depotLights(c,v,.8)})
 kwI(c,t,B.h100,B.tag2,'100 €',1400,300,180,'#7cf03a','#22b14c');kwI(c,t,B.bar,B.tag2,'BAR AUF DIE HAND',1400,470,70,'#ffffff')})
// ================================================================= TAG 2
// 5 · gold street, very wide: he flies along the bike lane, +100 € → 200
add(B.tag2-.1,B.wurstK-.15,(c,t,u)=>{cam(c,'cityRainNB',[.88,1300,800],[.96,1360,830],u,'gold',()=>{
  for(const [X,y,i] of [[-900,1060,4],[-940,1180,6],[930,1100,1]]){const [x,,s]=CI.cityAt(X,y+(t-B.tag2)*12);shadow(c,x,y,110*s);crowdP(c,x,y+(t-B.tag2)*12,640*s,t+i,i,{pose:'walk'})}
  const y=mix(960,1180,u),[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s,t,TH,{face:'grin',wurst:false})
  plus(c,x,y-640*s-30,70,(t-B.z200+.1)/1.1,'+100 €')})
 kwI(c,t,B.tag2,B.wurstK,'TAG 2',1250,260,150,'#ffffff','#ffe9a0');kwI(c,t,B.z200,B.wurstK,'200 €',1250,420,130,'#7cf03a','#22b14c')})
// 6 · riverside under the bridge: Wurst in the basket; a parcel jumps out at a bump, nearly into the river → Wurst catches it with her teeth
const BUMP=W('jetzt',93),JUMP=BUMP+.2,CATCH=BUMP+.6
add(B.wurstK-.15,B.tag3-.05,(c,t,u)=>{const rx=t<BUMP?mix(1350,1720,clamp((t-B.wurstK+.15)/(BUMP-B.wurstK+.15))):mix(1720,1800,E((t-BUMP)/.6)),ry=BR.FLOOR,s=.92
 const sh=t>BUMP&&t<BUMP+.25?shake(t,10):[0,0];c.save();c.translate(sh[0],sh[1])
 cam(c,'bridgeMIL',[1.12,1750,1000],[1.2,1720,980],u,'test',()=>{
  planter(c,960,1520,t)
  // parcel: rear box → arc back over the railing (x 1450, y 1000) → teeters → caught
  const pp=clamp((t-BUMP)/.45),px0=rx-230*s,py0=ry-340*s
  let px=mix(px0,1460,pp),py=mix(py0,1010,pp)-sin(pp*PI)*180,pr=pp*2.4
  const inMouth=t>CATCH
  riderThomas(c,rx,ry,s,t,TH,{face:t<BUMP?'grin':t<CATCH+.2?'shocked':'laugh',wurst:t<JUMP,wface:t<BUMP?'happy':'surprised',spin:rx*.02})
  if(t>BUMP&&!inMouth){if(pp>=1){pr=2.4+.25*sin(t*30);py=1010}DE.parcel(c,px,py,120,90,pr)}
  if(t>=JUMP){const q=clamp((t-JUMP)/.4),wx0=rx+285*s,wy0=ry-318*s,wx=mix(wx0,1500,E(q)),wy=mix(wy0,1040,q)-sin(q*PI)*160
   if(inMouth){const g=clamp((t-CATCH)/.5),lx=mix(1500,rx+470,E(g)),ly=mix(1040,ry,E(g))-sin(g*PI)*60;dog(c,lx,ly,170,t,{pose:g<1?'run':'idle',face:'proud',flip:true});DE.parcel(c,lx-80,ly-60,100,76,.3)}
   else wurst(c,wx,wy,170,t,{pose:'run',face:'bark',flip:true})}})
 c.restore()
 if(t>CATCH)sparkle(c,960,500,200,(t-CATCH)/.7)
 kwI(c,t,CATCH+.05,B.tag3,'GERETTET!',1350,230,130,'#7cf03a','#22b14c')})
// ================================================================= TAG 3
// 7 · depot morning: late — the boss taps his watch: +100 € then «−20 € STRAFE», Thomas groans
const PAY3=B.tag3+.2,FINE=B.tag3+.8
add(B.tag3-.05,B.winken-.25,(c,t,u)=>{cam(c,'depotNB',[.95,1400,880],[1.02,1430,880],u,'fresh',(v)=>{DE.conveyorParcels(c,t,140)
  boss(c,1180,1430,650,t,{pose:'point',face:t>FINE-.1?'annoyed':'neutral'})
  // wall clock prop next to the boss: 8:07
  c.save();c.translate(920,560);O(c,0,0,90,90,'#fffaf0',8);L(c,INK,10,0,0,0,-62);L(c,INK,8,0,0,26,18);TX(c,'8:07',0,130,40,'#e5302a');c.restore()
  tho(c,1600,1440,640,t,{pose:t>FINE?'shrug':'idle',face:t>FINE?'ouch':'smile',flip:true});dog(c,1830,1440,180,t,{face:t>FINE?'sulky':'happy',flip:true})
  plus(c,1600,820,70,(t-PAY3)/1.0,'+100 €')},{post:(v)=>DE.depotLights(c,v,.5)})
 kwI(c,t,B.tag3,FINE-.05,'TAG 3',1250,250,150,'#ffffff','#ffe9a0')
 kwPill(c,t,FINE,B.winken,'−20 € STRAFE',1250,300,80);kwI(c,t,FINE+.2,B.winken,'ZU SPÄT',1250,470,70,'#ffb0a0','#ff3b3b')})
// 8 · rainy street: couriers on the sidewalk wave «Hallo, Wurst!» — Wurst in the basket with a tiny yellow rain hood
add(B.winken-.25,B.dame-.1,(c,t,u)=>{const v=cam(c,'cityRainNB',[1.25,1640,960],[1.35,1700,980],u,'overcast',()=>{
  for(const [X,y,i] of [[1080,1250,0],[1200,1330,1]]){const [x,,s2]=CI.cityAt(X,y);shadow(c,x,y,110*s2);person(c,x,y,640*s2,t+i,{pose:'wave',face:'laugh',flip:true},i?CO1:CO2)}
  const y=mix(1160,1330,u),[x,,s]=CI.cityAt(CI.BIKE_X-170,y);riderThomas(c,x,y,s,t,TH,{face:'grin',pose:t>B.hallo+.2?'wave':'idle',wface:'happy'})
  rainHood(c,x+380*s,y-318*s-100*s+3*sin(t*9)*s*.5,s*.8,t)},{pre:()=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8a96c8';c.globalAlpha=.45;c.fillRect(0,0,1920,1080);c.restore()}})
 CI.cityRain(c,v,t,1);rain(c,t,1)
 bubble(c,1500,300,1,(t-B.hallo+.1)/.3,['Hallo, Wurst!'],80,1)})
// 9 · sidewalk, sunny: an old lady at her door takes the parcel and gives a slice of cake
add(B.dame-.1,B.fuer-.1,(c,t,u)=>{cam(c,'cityRainNB',[1.35,1700,1000],[1.45,1740,1010],u,'gold',()=>{
  const [lx,ly,ls]=CI.cityAt(1000,1330),[tx,ty,ts]=CI.cityAt(560,1360)
  castP(c,lx,ly,600*ls,t,{pose:t>B.kuchen-.3?'point':'idle',face:'smile',flip:true},DAME)
  courierParked(c,tx-260*ts,ty,ts*.8,t)
  tho(c,tx,ty,640*ts,t,{pose:'idle',face:t>B.kuchen?'surprised':'smile'})
  const g=E((t-B.kuchen+.4)/.5);if(t<B.kuchen-.2)DE.parcel(c,mix(tx+80*ts,lx-60*ls,E((t-B.dame)/.8)),ly-260*ls,120*ts,90*ts,0)
  cake(c,mix(lx-90*ls,tx+110*ts,g),mix(ly-300*ls,ty-300*ts,g),1.1*ts,0)})
 kwI(c,t,B.kuchen,B.fuer,'KUCHEN!',1250,250,120,'#ff8fb0','#e5306a')})
// 10 · «Für den Hund» — she bends to Wurst on the ground, Thomas laughs, +20 € Trinkgeld
const TIP=B.fuer+1.0
add(B.fuer-.1,B.begeis-.1,(c,t,u)=>{cam(c,'cityRainNB',[1.6,1800,1110],[1.7,1790,1120],u,'gold',()=>{
  const [lx,ly,ls]=CI.cityAt(880,1340),[tx,ty,ts]=CI.cityAt(520,1380),[wx,wy]=CI.cityAt(720,1400)
  tho(c,tx,ty,640*ts,t,{pose:t>TIP?'wave':'idle',face:'laugh'})
  castP(c,lx,ly,600*ls,t,{pose:'idle',face:'happy',flip:true},DAME)
  dog(c,wx,wy,180*ts,t,{face:'surprised',flip:true});cake(c,wx-110*ts,wy+4,1.0*ts,0)
  plus(c,tx,ty-700*ts,64,(t-TIP)/1.1,'+20 € TRINKGELD')})
 bubble(c,1600,560,.85,(t-B.fuer)/.3,['Für den Hund!'],76,-1)})
// 11 · close-up Wurst eats the cake, hearts (delight peak)
add(B.begeis-.1,B.abends-.1,(c,t,u)=>{cam(c,'cityRainNB',[2.6,1780,1240],[2.9,1780,1250],u,'gold',()=>{
  const [wx,wy]=CI.cityAt(720,1400);const bite=clamp((t-B.begeis)/1.2)
  dog(c,wx,wy,180*1.13,t,{face:'happy',flip:true});cake(c,wx-150,wy+6,1.1,bite)
  for(let k=0;k<4;k++){const q=((t-B.begeis)*.9+k*.27)%1;heart(c,wx-40+k*40-k*k*6,wy-200-q*160,.5+.2*k%2,(1-q)*clamp((t-B.begeis)*3))}},{blur:0})
 kwI(c,t,B.begeis+.3,B.abends,'BEGEISTERT',1150,240,110,'#ff8fb0','#e5306a')})
// 12 · evening: he pushes the bike, limping (legs hurt), Wurst trots beside him
add(B.abends-.1,B.aber-.1,(c,t,u)=>{const v=cam(c,'cityRainNB',[1.05,1450,880],[1.15,1500,900],u,'evening',()=>{
  const y=mix(1180,1300,u)+6*Math.abs(sin(t*4)),[x,,s]=CI.cityAt(780,y)
  courierParked(c,x-280*s,y,s*.85,t)
  c.save();c.translate(x,y);c.rotate(.05*sin(t*4));c.translate(-x,-y);tho(c,x,y,640*s,t,{pose:'walk',face:'ouch'});c.restore()
  dog(c,x+170*s,y+10,180*s,t,{pose:'walk',face:'listening'});sweat(c,x-80*s,y-560*s,s,t)},{pre:(v)=>CI.cityWindows(c,v,.6)})
 CI.cityLights(c,v,.6,t)
 kwI(c,t,B.abends+.6,B.aber,'AUA!',1300,300,130,'#ffb0a0','#ff3b3b')})
// 13 · kiosk with beer: he passes, thought bubble — beer crossed out, proud
add(B.aber-.1,B.tag4-.1,(c,t,u)=>{const v=cam(c,'cityRainNB',[1.25,1640,960],[1.32,1560,960],u,'evening',()=>{
  const [kx,ky,ks]=CI.cityAt(1150,1170);kiosk(c,kx,ky,ks*.95,t)
  const xx=mix(260,-80,u),[x,y,s]=CI.cityAt(xx,1400)
  tho(c,x,y,640*s,t,{pose:'walk',face:t<B.bier-.2?'think':'proud',flip:true});dog(c,x-170*s,y+8,180*s,t,{pose:'walk',face:'happy',flip:true})
  noBeer(c,x+200*s,y-780*s,s,(t-B.aber-.6)/.4)},{pre:(v)=>CI.cityWindows(c,v,.6)})
 CI.cityLights(c,v,.6,t)
 kwI(c,t,B.bier,B.tag4,'0 × BIER',1250,250,130,'#ffd34a','#ff9a00')})
// ================================================================= TAG 4 / TAG 5
// 14 · fresh morning, wide long street: tiny rider with Wurst, +100 € → 400
add(B.tag4-.1,B.chef-.1,(c,t,u)=>{cam(c,LS.longStreetKind('day'),[.95,1300,860],[1.05,1330,880],u,'fresh',()=>{
  const uu=mix(.55,.85,u),[x,y,h]=LS.walkPos(uu,.35),d=LS.walkD(uu);riderThomas(c,x,y,h/640,t,TH,{face:'grin',wface:'happy'});LS.lsOver(c,d,0,'day')})
 kwI(c,t,B.tag4,B.chef,'TAG 4',1300,260,150,'#ffffff','#ffe9a0');kwI(c,t,B.z400,B.chef,'400 €',1300,420,130,'#7cf03a','#22b14c')})
// 15 · depot: tally board — Thomas' bar shoots past the others, the boss scratches his head (listen pose = hand at the head)
add(B.chef-.1,B.tag5-.1,(c,t,u)=>{const k=mix(.3,1,E((t-B.liefer)/1.2))
 cam(c,'depotNB',[.98,1320,840],[1.06,1300,840],u,'test',(v)=>{DE.conveyorParcels(c,t,200)
  tally(c,900,1400,.95,k,t)
  boss(c,1420,1430,650,t,{pose:t<B.liefer?'shrug':'idle',face:t<B.liefer?'think':'surprised',flip:true})
  for(let q=0;q<3;q++){const a=clamp((t-B.chef-q*.25)*3)*(t<B.liefer+.3?1:0);if(a>0)TX(c,'?',1330+q*90,700-q*40+6*sin(t*5+q),90,'#ffd23a')}
  // Thomas carries a huge stack past at the back
  const xx=mix(1650,1900,u);tho(c,xx,1440,640,t,{pose:'walk',face:'grin'});for(let q=0;q<4;q++)DE.parcel(c,xx+200,1440-200-q*95,150-q*12,90,.03*sin(t*8+q))
  for(const [x,i] of [[620,0]]){shadow(c,x,1420,130);person(c,x,1420,610,t+i,{pose:'idle',face:'surprised'},CO1)}},{post:(v)=>DE.depotLights(c,v,.4)})
 kwI(c,t,B.liefer+.2,B.tag5,'MEHR ALS ALLE',1300,250,110,'#ffd34a','#ff9a00')})
// 16 · Tag 5 evening: 500 € fanned out in his hands, the boss nods
add(B.tag5-.1,B.und-.1,(c,t,u)=>{cam(c,'depotNB',[1.1,1560,880],[1.18,1580,880],u,'evening',()=>{
  boss(c,1340,1430,650,t,{pose:'idle',face:'smile'});tho(c,1740,1440,640,t,{pose:'idle',face:t>B.z500?'proud':'happy',flip:true})
  const n=clamp((t-B.z500+.3)*6);for(let q=0;q<5;q++){if(q>=n*5)break;note(c,1880+q*36,1130-q*14,.9,'100',-.5+q*.22)}
  if(t>B.z500)sparkle(c,1950,1100,160,(t-B.z500)/.7)},{post:(v)=>DE.depotLights(c,v,.8)})
 kwI(c,t,B.tag5,B.z500-.1,'TAG 5',1100,260,150,'#ffffff','#ffe9a0');kwI(c,t,B.z500,B.und,'500 €',1100,280,190,'#7cf03a','#22b14c')})
// 17 · in front of Haus 12, dusk: the used fridge on the sidewalk, price tag 500 € — he pays it all (KONTO → 0)
const PAY=W('damit',118)
add(B.und-.1,B.schlepp-.1,(c,t,u)=>{const v=cam(c,FA.facadeKind('evening'),[2.2,1360,1060],[2.35,1330,1060],u,'evening',()=>{
  const y=FA.LANE_FAR+20,h=560*FA.fcS(y)
  usedFridge(c,1300,y,h/600*.92,0,{tag:t<PAY+.2?'500 €':'VERKAUFT',t})
  shadow(c,1170,y+6,h*.24);person(c,1170,y+6,h,t,{pose:t<PAY?'point':'idle',face:t<PAY?'neutral':'happy',flip:false},SELLER)
  tho(c,1440,y+10,h,t,{pose:t<PAY?'idle':'wave',face:t<PAY?'think':'grin',flip:true});dog(c,1530,y+14,h*.28,t,{face:'curious',flip:true})
  const p=E((t-PAY)/.4);if(t>PAY-.1)for(let q=0;q<5;q++)note(c,mix(1400,1200,p)+q*8,y-h*.5-q*6-sin(p*PI)*40,.32,'100',-.3+q*.15)},{post:()=>FA.facadeLights(c,'evening',.7,t)})
 kwI(c,t,B.und+.2,PAY,'GEBRAUCHT',1250,250,110,'#ffffff');kwPill(c,t,PAY,B.schlepp,'500 € → 0 €',1250,280,80,'#2fa84f')})
// ================================================================= THE FRIDGE
// fridge-on-the-back helper: (x,y) his feet, h his height
function carrier(c,x,y,h,t,face,tilt=-.22,dir=1){usedFridge(c,x-dir*h*.06,y-h*.16,h/600*.9,tilt*dir,{straps:true});tho(c,x,y,h,t,{pose:'walk',face,flip:dir<0})
 L(c,'#3a3a44',h*.025,x-h*.12,y-h*.62,x-h*.14,y-h*.45);L(c,'#3a3a44',h*.025,x+h*.12,y-h*.62,x+h*.14,y-h*.45)}
// 18 · stairwell wide: the fridge on his back, step by step (Wurst pushes from below)
const STUCK=B.allein-.15
add(B.schlepp-.1,STUCK,(c,t,u)=>{const k=mix(.5,6.5,u),i=Math.floor(k),f=k-i,[x0,y0]=ST.stairPt(i),[x1,y1]=ST.stairPt(i+1),x=mix(x0,x1,f),y=mix(y0,y1,E(f*1.3)),h=560*ST.stS(1130)
 cam(c,ST.stairsKind('evening'),[.95,1300,760],[1.05,1350,740],u,'inside',()=>{ST.stairsLights(c,ST.flick(t)*.3+.7,0)
  const [wx0,wy0]=ST.stairPt(Math.max(0,i-1)),[wx1,wy1]=ST.stairPt(i);dog(c,mix(wx0,wx1,f)-40,mix(wy0,wy1,f),h*.28,t,{pose:'walk',face:'proud'})
  carrier(c,x,y,h,t,'ouch');sweat(c,x-h*.2,y-h*1.05,1,t)})
 kwI(c,t,B.stock-.2,STUCK,'3. STOCK',1300,880,140,'#ffffff','#ffe9a0')})
// 19 · the turn of the stairs: STUCK — he and Wurst pull, the neighbour opens door 3 … and slams it shut. «Allein.»
const DOPEN=STUCK+.35,DSLAM=B.stufe+.15,FREE=B.stufe+.6
add(STUCK,B.dann-.1,(c,t,u)=>{const h=560*ST.stS(1130),[lx,ly]=ST.stairPt(11.4),jerk=t<FREE?.03*sin(t*26):0
 const sh=(t>DSLAM&&t<DSLAM+.25)?shake(t,8):[0,0];c.save();c.translate(sh[0],sh[1])
 cam(c,ST.stairsKind('evening'),[1.4,1820,480],[1.5,1850,470],u,'inside',()=>{ST.stairsLights(c,.9,0)
  // neighbour in door 3 (the door leaf swings open, then slams)
  const D=ST.DOORS[4],op=t<DOPEN?0:t<DSLAM?E((t-DOPEN)/.25):1-E((t-DSLAM)/.12)
  if(op>0){R(c,D.x0,D.top,D.x1-D.x0,D.base-D.top,'#2a1a14',6);c.save();c.beginPath();c.rect(D.x0,D.top,D.x1-D.x0,D.base-D.top);c.clip();castP(c,(D.x0+D.x1)/2,D.base,h*.98,t,{pose:'idle',face:'annoyed',flip:true},BECKER);c.restore()
   R(c,D.x1-8,D.top,-(D.x1-D.x0)*(1-op*.8),D.base-D.top,'#8a5a3a',6)}
  const fx=lx+(t<FREE?0:E((t-FREE)/.6)*120),fy=ly-(t<FREE?0:E((t-FREE)/.6)*40)
  usedFridge(c,fx-30,fy,h/600*.9,-.5+jerk,{straps:true})
  const px=lx+190,[,py]=ST.stairPt(12.4);tho(c,px+(t<FREE?jerk*200:0),py,h,t,{pose:t<FREE?'panic':'idle',face:t<FREE?'ouch':'proud',flip:true})
  // Wurst pulls the strap with her teeth
  const wx=px+170,wy=py;L(c,'#3a3a44',10,fx+40,fy-h*.4,wx-60,wy-h*.14);dog(c,wx+(t<FREE?6*sin(t*26):0),wy,h*.28,t,{pose:t<FREE?'walk':'idle',face:t<FREE?'sulky':'happy',flip:false})
  if(t>FREE)sparkle(c,fx,fy-h*.6,140,(t-FREE)/.6)})
 c.restore()
 kwI(c,t,B.allein,DSLAM,'ALLEIN.',1100,900,120,'#ffffff');kwPill(c,t,DSLAM,FREE+.2,'KNALL!',1300,250,70,'#ffd23a','#e5302a');kwI(c,t,B.stufe+.4,B.dann,'STUFE FÜR STUFE',1100,900,96,'#ffd34a','#ff9a00')})
// 20 · kitchen: the fridge in its corner, he takes a photo (flash), proud
add(B.dann-.1,B.lieb-.2,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.0,1000,880],[1.1,920,900],u,'inside',()=>{KI.kitchenLights(c,'clean',.9,t)
  usedFridge(c,KI.FRIDGE.cx,KI.FRIDGE.base+30,1.0,0);tho(c,1050,1380,600,t,{pose:'phone',face:'proud',flip:true});dog(c,820,1400,170,t,{face:'happy'})
  if(t>B.foto)light(c,980,960,500,'#ffffff',clamp(1-(t-B.foto)/.35)*1.2)})
 if(t>B.foto&&t<B.foto+.15){c.save();c.globalAlpha=.6*(1-(t-B.foto)/.15);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 kwI(c,t,B.foto+.15,B.lieb,'KLICK!',1400,280,110,'#ffffff')})
// 21 · phone close-up: «Liebling, schau! Ein neuer Kühlschrank.» → Pling! → NICHT ZUGESTELLT · BLOCKIERT (big hit)
add(B.lieb-.2,B.sitzt-.1,(c,t,u)=>{const v=cam(c,KI.kitchenKind('clean','night'),[1.6,900,820],[1.75,900,820],u,'inside',()=>{KI.kitchenLights(c,'clean',.7,t)},{blur:6})
 tint(c,'#3a3050',.35)
 const blk=t-B.nachr,sh=blk>0&&blk<.35?shake(t,12*(1-blk/.35)):[0,0];c.save();c.translate(sh[0],sh[1])
 phone(c,t,960,560,1.18,t-(B.lieb-.2),(t-B.lieb)/1.6,blk)
 if(t>B.pling-.05&&t<B.nachr+.2)bubble(c,1400,250,1,(t-B.pling+.05)/.2,['Pling!'],80,-1,'#fff36a')
 c.restore()
 if(blk>0)tint(c,'#ff0000',.12*Math.exp(-blk*3),'source-over')
 kwPill(c,t,B.blk-.3,B.sitzt-.1,'BLOCKIERT',1480,820,90)})
// 22 · kitchen floor: he sits next to the fridge, Wurst lies down with him, paw on his hand
const LIE=B.legt+.5
add(B.sitzt-.1,B.viel-.1,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.1,950,980],[1.22,920,1020],u,'inside',()=>{KI.kitchenLights(c,'clean',.6,t)
  usedFridge(c,KI.FRIDGE.cx,KI.FRIDGE.base+30,1.0,0)
  const sx=760,sy=1340,h=600;sitting(c,sx,sy,h,t,{pose:'idle',face:'sad'},TH,1)
  // Wurst walks in from the right and lies down (legs hidden = lying), paw on his hand
  const q=E((t-B.legt)/.6),wx=mix(1350,sx+h*.62,q),wh=170
  if(t<LIE)dog(c,wx,sy+10,wh,t,{pose:q<1?'walk':'idle',face:'sulky',flip:true})
  else{shadow(c,wx,sy+10,wh*.6);c.save();c.beginPath();c.rect(wx-300,sy-400,600,400+wh*.02);c.clip();wurst(c,wx,sy+wh*.16,wh,t,{face:'sleepy',flip:true});c.restore()
   const pw=E((t-LIE-.3)/.4);if(pw>0){c.save();c.globalAlpha=pw;O(c,sx+h*.33,sy-h*.06,20,13,'#8a4a22',4);c.restore()}}
  if(t>LIE+.6)heart(c,sx+h*.45,sy-h*.55-(t-LIE)*20,.5,clamp((t-LIE-.6)*2)*.9)})
 tint(c,'#2a2a5a',.3);vignette(c,.45)})
// 23 · slow push-in: alone in the dark kitchen. «Vielleicht glaubt ihr niemand mehr.»
add(B.viel-.1,B.morgen-.1,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.45,900,1040],[1.7,880,1060],u,'inside',()=>{KI.kitchenLights(c,'clean',.45,t)
  usedFridge(c,KI.FRIDGE.cx,KI.FRIDGE.base+30,1.0,0);const sx=760,sy=1340,h=600;sitting(c,sx,sy,h,t,{pose:'idle',face:t<B.viel2?'sad':'think'},TH,1)
  shadow(c,sx+h*.62,sy+10,170*.6);c.save();c.beginPath();c.rect(sx,sy-400,900,400+3);c.clip();wurst(c,sx+h*.62,sy+170*.16,170,t,{face:'sleepy',flip:true});c.restore()
  O(c,sx+h*.33,sy-h*.06,20,13,'#8a4a22',4)},{lin:1})
 tint(c,'#2a2a5a',.35);vignette(c,.7)
 kwI(c,t,B.viel2+.3,B.morgen-.1,'NIEMAND MEHR?',1300,250,100,'#cfd8ff','#8a9ad8')})
// 24 · next morning: the big alarm clock «6:00» rings
add(B.morgen-.1,B.uhr6-.6,(c,t,u)=>{cam(c,BD.bedroomKind('day'),[1.5,1300,920],[1.6,1300,930],u,'fresh',()=>{BD.inBed(c,BD.BED_HEAD[0],TH,t,{face:'sad'},0)},{blur:7})
 const sc=.9+.12*E(u);alarmClock(c,960,600,sc*1.5,t,1)})
// 25 · bedroom: he sits up, then stands — courier jacket on, Wurst jumps up. «trotzdem»
const UP=B.uhr6
add(B.uhr6-.6,B.t1,(c,t,u)=>{cam(c,BD.bedroomKind('day'),[.92,1400,840],[1.0,1300,850],u,'fresh',()=>{BD.bedroomLights(c,.4,t)
  if(t<UP)BD.inBed(c,BD.BED_HEAD[0],TH,t,{face:'ouch'},E((t-UP+.6)/.5))
  else{const p=E((t-UP)/.4);BD.bedBlanket(c,24);tho(c,mix(1250,1000,p),1390,560,t,{pose:'idle',face:'proud'})}
  dog(c,1700,1400,160,t,{pose:t>UP?'bark':'idle',face:t>UP?'bark':'sleepy',flip:true})})
 kwI(c,t,B.morgen+.2,B.t1,'6:00 UHR',1300,250,120,'#ffffff','#ffe9a0');kwI(c,t,UP+.3,B.t1,'TROTZDEM.',1300,420,110,'#ffd34a','#ff9a00')})
// big flower planter (hides the old cardboard bed + bottles of bridgeMIL), (x,y) front bottom centre
function planter(c,x,y,t){c.save();R(c,x-560,y-300,1120,300,'#b8743a',8,10);R(c,x-560,y-300,1120,40,'#cf8a4a',6,8)
 for(let k=0;k<11;k++){const bx=x-520+k*104;O(c,bx,y-330+8*sin(k*2.1),70,58,k%2?'#4fa05a':'#3f8a4a',6)}
 for(let k=0;k<9;k++){const bx=x-470+k*118;O(c,bx,y-372+10*sin(k*1.7),16,16,['#ff5a7a','#ffd23a','#ffffff'][k%3],4)}c.restore()}
// parked courier bike (for walking/standing shots)
function courierParked(c,x,y,s,t){shadow(c,x,y,300*s);DE.courierBike(c,x,y,s,t,{dir:1,basket:true})}
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:81.0,t1:145.2,draw}
