// epFB/full · P5 (208.3 → 285.5 s): Tag 6 blind training (eyes closed, juggling, shot into the top corner, team claps, coach silent,
// 95 %) → Tag 7 FINALE (stadium crane) → team bus through the fans (flags, scarves, hands on the windows) → locker room: Jonas #7
// «WIR MACHEN DIE FERTIG!», Bruno in the corner thinks «Bank», the coach: «Du spielst.» → NUMMER 9 → tunnel walk-out (50.000,
// camera flashes) → legs of cotton → 50.000 whistles → minute 1: pass to the opponent → 0:1 → coach shouts → minute 20: board «9» →
// the bench → 0:2, 0:3 → Wurst sad in the stand → half time: coach yells → 50': «LASS MICH REIN!» – «NEIN.» → 60': 0:4
// → QUESTION 3 «Würdest du gegen den Willen deines Trainers aufs Feld laufen?» (+ music pause, picture keeps moving).
// HUD (skill/day/score/bench) is drawn by the lead from P5.hud.json; top-left corner kept free.
import {wurst} from '../../../core/actors'
import {shadow,text} from '../../../core/style'
import * as B0 from '../../../core/b'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw,pen} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {crowdP as crowdP0} from '../../../epMIL/people'
import {flash,shake} from '../../../epMIL/hud'
import {speed} from '../../../epMIL/props'
import {brunoKit,kitMan,KIT_HOME,KIT_AWAY,KIT_COACH,whistle,ball} from '../../fit'
import * as TR from '../../loc/trainingFB'
import * as LK from '../../loc/lockerFB'
import * as FS from '../../loc/finalStadiumFB'
import * as TP from '../../loc/tunnelPressFB'
import {seatFront} from '../../../epEU/loc/busEU'
const INK='#211424',F='Montserrat, sans-serif',W=1920,H=1080
const E=(u)=>smooth(u)
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
const w=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds, from vo_final.json)
const B={t0:208.3,tag6:w('Tag',208),augen:w('machst',210.4),hoert:w('hörst',211.8),einh:w('Einhaken',213.5),noch:w('Noch',214.5),
 schuss:w('Schuss',215.5),winkel:w('Winkel',216.5),mann:w('Mannschaft',217.4),trainer:w('Trainer',218.6),nichts:w('nichts',220),
 p95:w('95',221.5),tag7:w('Tag',222.4),finale:w('Finale',223.5),bus:w('Mannschaftsbus',224.5),scheiben:w('Scheiben',226.5),singen:w('singen',227),
 kabine:w('Kabine',228.5),jonas:w('Jonas',229.3),wir:w('Wir',231),alle:w('alle',232.6),ecke:w('Ecke',234.8),sicher:w('sicher',236),
 bank:w('Bank',238),dann:w('Dann',238.7),spielst:w('spielst',240.7),position:w('Position',241.9),nummer:w('Nummer',242.3),neun:w('9',243),
 tunnel:w('Tunnel',244),k50:w('50',244.8),kameras:w('Kameras',246.4),beine:w('Beine',248.5),watte:w('Watte',250),bei:w('Bei',250.7),
 pfeifen:w('pfeifen',252),p50:w('50',253.9),nur:w('Nur',255.6),eins:w('1',256.7),pass:w('Pass',257),gegner:w('Gegner',258.2),
 z01:w('0',259),schreit:w('schreit',260.5),m20:w('20',261.7),minute20:w('Minute',263),sitzt:w('sitzt',264.2),z02:w('0',265.5),z03:w('0',266.7),
 trib:w('Tribüne',268),wurstW:w('Wurst',268.9),pause:w('Pause',270.5),dachte:w('dachte',272),witze:w('Witze',273),m50:w('50',274),
 sagst:w('sagst',275.5),lass:w('lass',276.2),nein:w('Nein',277.1),setz:w('setz',277.8),m60:w('60',278.7),z04:w('0',280),
 q:w('Würdest',281.3),qe:T.we('laufen',283.6),t1:285.5}
// ---------------------------------------------------------------- characters (wrappers only; core untouched)
// player/coach: runtime-only SPECS patch: no hats, no moustache, no bun (restored right after the draw)
function pl(c,kind,x,y,h,t,o:any={},K:any=KIT_HOME,num=''){
 const SP:any=(B0 as any).SPECS[kind],bak={hat:SP.hat,moustache:SP.moustache,hairStyle:SP.hairStyle,glasses:SP.glasses}
 SP.hat='none';SP.moustache=false;if(SP.hairStyle==='bun')SP.hairStyle='short'
 try{kitMan(c,kind,x,y,h,t,o,K)}finally{Object.assign(SP,bak)}
 if(num){const u=h/100;c.save();c.font='900 italic '+(15*u)+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=2.2*u;c.strokeStyle='#0d1a3a'
  c.strokeText(num,x,y-h*.43);c.fillStyle=K===KIT_AWAY?'#ffffff':'#1f56c8';c.fillText(num,x,y-h*.43);c.restore()}}
const coach=(c,x,y,h,t,o:any={})=>{pl(c,'officer',x,y,h,t,o,KIT_COACH);whistle(c,x,y-h*.54,h/400)}
const TEAM=['astro','drafter2','kid','newsboy','operator','astro2']
// ---------------------------------------------------------------- small props / UI
const R=(c,x,y,w2,h2,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w2,h2,d);else c.rect(x,y,w2,h2);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
function pop(c,t,t0,t1,s,x,y,n,col,rot=-.04){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),sc=.6+.4*smooth((t-t0)/.16)+.1*Math.exp(-(t-t0)*7)*sin((t-t0)*28)
 c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.22;c.strokeStyle='#0b0710';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
// speech bubble (screen space), tail to (tx,ty)
function bubble(c,t,t0,t1,s,x,y,n,tx,ty,col=INK,bg='#fffaf0'){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),k=.7+.3*smooth((t-t0)/.15)+.05*Math.exp(-(t-t0)*8)*sin((t-t0)*30)
 c.save();c.globalAlpha=a;c.font='900 italic '+n+'px '+F;const lines=s.split('\n'),wd=Math.max(...lines.map(l=>c.measureText(l).width))+n*1.1,ht=lines.length*n*1.12+n*.7
 c.translate(x,y);c.scale(k,k);c.lineJoin='round'
 c.beginPath();c.moveTo(-n*.5,ht/2-8);c.lineTo((tx-x)/k,(ty-y)/k);c.lineTo(n*.5,ht/2-8);c.closePath();c.fillStyle=bg;c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke()
 R(c,-wd/2,-ht/2,wd,ht,bg,9,ht*.3);c.beginPath();c.moveTo(-n*.5+5,ht/2-12);c.lineTo((tx-x)/k*.4,(ty-y)/k*.4+ht*.3);c.lineTo(n*.5-5,ht/2-12);c.fillStyle=bg;c.fill()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;lines.forEach((l,i)=>c.fillText(l,0,(i-(lines.length-1)/2)*n*1.12+n*.04));c.restore()}
// flag on a pole (layer/screen coords): base (x,y), pole length L, cloth colours, waving with t
function flag(c,x,y,L,t,cols=['#1f56c8','#ffffff'],ph=0){c.save();c.lineJoin='round';c.lineCap='round'
 c.beginPath();c.moveTo(x,y);c.lineTo(x+L*.08,y-L);c.lineWidth=Math.max(4,L*.03);c.strokeStyle=INK;c.stroke()
 const tx=x+L*.08,ty=y-L,fw=L*.6,fh=L*.36,n=8
 const pt=(u,v)=>[tx+u*fw,ty+v*fh+sin(t*7+ph-u*4)*fh*.18*u]
 c.beginPath();for(let i=0;i<=n;i++){const [a,b]=pt(i/n,0);c.lineTo(a,b)}for(let i=n;i>=0;i--){const [a,b]=pt(i/n,1);c.lineTo(a,b)}c.closePath();c.fillStyle=cols[0];c.fill();c.lineWidth=Math.max(3,L*.02);c.strokeStyle=INK;c.stroke()
 c.save();c.clip();c.beginPath();for(let i=0;i<=n;i++){const [a,b]=pt(i/n,.36);c.lineTo(a,b)}for(let i=n;i>=0;i--){const [a,b]=pt(i/n,.64);c.lineTo(a,b)}c.closePath();c.fillStyle=cols[1];c.fill();c.restore();c.restore()}
// scarf held up with both hands above the head (x centre, y = hand height, width wd)
function scarf(c,x,y,wd,t,ph=0,cols=['#1f56c8','#ffffff']){c.save();c.lineJoin='round';const n=8,hh=wd*.13
 const pt=(u)=>[x-wd/2+u*wd,y+sin(t*6+ph+u*3)*hh*.25]
 c.beginPath();for(let i=0;i<=n;i++){const [a,b]=pt(i/n);c.lineTo(a,b-hh/2)}for(let i=n;i>=0;i--){const [a,b]=pt(i/n);c.lineTo(a,b+hh/2)}c.closePath();c.fillStyle=cols[0];c.fill();c.lineWidth=Math.max(3,wd*.012);c.strokeStyle=INK;c.stroke()
 c.save();c.clip();for(let i=0;i<n;i+=2){const [a]=pt(i/n);c.fillStyle=cols[1];c.fillRect(a,y-hh*2,wd/n,hh*4)}c.restore()
 for(const s of [-1,1]){const [a,b]=pt(s<0?0:1);for(let k=0;k<4;k++){c.beginPath();c.moveTo(a+s*4,b-hh*.3+k*hh*.2);c.lineTo(a+s*hh*.8,b-hh*.3+k*hh*.2+hh*.4);c.lineWidth=3;c.strokeStyle=cols[k%2];c.stroke()}}c.restore()}
// sound rings (screen/layer)
function rings(c,x,y,s,t,col='#ffffff',a=1){c.save();c.lineCap='round';for(let k=0;k<3;k++){const u=((t*1.6+k/3)%1);c.globalAlpha=(1-u)*a;c.lineWidth=7*s;c.strokeStyle=col;c.beginPath();c.ellipse(x,y,(50+u*190)*s,(18+u*70)*s,0,0,2*PI);c.stroke()}c.restore()}
// whistle "noise" marks (screen): little whistle + zig-zags
function whistleNoise(c,x,y,s,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a;whistle(c,x,y,s*1.4);c.lineCap='round';c.lineWidth=6*s;c.strokeStyle='#ff4a4a'
 for(let k=0;k<3;k++){const u=((t*2.2+k/3)%1),d=40*s+u*90*s;c.globalAlpha=a*(1-u);c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+30*s+d+i*10*s,y-30*s-k*24*s+(i%2?-8:8)*s-u*40*s);c.stroke()}c.restore()}
// stopwatch (coach hand prop)
function stopwatch(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);O(c,0,0,34,34,'#d8dde6',6);O(c,0,0,25,25,'#ffffff',3);R(c,-8,-50,16,14,'#d8dde6',4);c.rotate(t*6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-20);c.lineWidth=4;c.strokeStyle='#e3262f';c.stroke();c.restore()}
// cotton puffs around the knees (legs of cotton)
function cotton(c,x,y,h,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a;for(let k=0;k<7;k++){const an=k/7*2*PI+t*1.2,px=x+cos(an)*h*.16,py=y-h*.16+sin(an)*h*.05
 for(const [dx,dy,r] of [[0,0,1],[-.6,.2,.7],[.6,.25,.75]])O(c,px+dx*h*.035,py+dy*h*.03,r*h*.035,r*h*.03,'#ffffff',3)}c.restore()}
// substitution board (held at chest height): red OUT 9, green IN 14
function subBoard(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);R(c,-150,-110,300,220,'#1a1a22',8,16)
 c.font='900 96px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ff3030';c.fillText('9',-62,-6);c.fillStyle='#38e060';c.fillText('14',64,-6)
 c.font='900 28px '+F;c.fillStyle='#ff6060';c.fillText('▼',-62,72);c.fillStyle='#60ff80';c.fillText('▲',64,72);R(c,-14,110,28,110,'#3a3a44',6);c.restore()}
// a hand pressed on the bus window (fan outside) — screen coords
function palm(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.fillStyle='#f2c8a6';c.strokeStyle=INK;c.lineWidth=5
 O(c,0,0,46,54,'#f2c8a6',5);for(let k=0;k<4;k++){c.save();c.translate(-30+k*20,-50);c.rotate(-.15+k*.1);O(c,0,-22,10,28,'#f2c8a6',5);c.restore()}c.save();c.translate(44,0);c.rotate(.8);O(c,0,-18,10,24,'#f2c8a6',5);c.restore()
 c.restore()}
// dugout (mid layer of finalStadiumFB): x0..x1 at feet line y, s depth scale. back(): wall + seats; front(): low front + plexi roof
const DUG={x0:-60,x1:1180,y:1400}
function dugBack(c){const s=FS.fbS(DUG.y),h=640*s,{x0,x1,y}=DUG;c.save();c.lineJoin='round'
 R(c,x0,y-h*1.12,x1-x0,h*.95,'#14224a',8,0);c.fillStyle='#1f56c8';c.fillRect(x0+8,y-h*.36,x1-x0-16,h*.06)
 c.font='900 '+(h*.12)+'px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff55';c.fillText('FC BLITZ',(x0+x1)/2,y-h*.88)
 for(let xx=x0+90;xx<x1-60;xx+=h*.34){R(c,xx-h*.13,y-h*.72,h*.26,h*.3,'#2a64d8',5,14)}
 c.restore()}
function dugFront(c){const s=FS.fbS(DUG.y),h=640*s,{x0,x1,y}=DUG;c.save();c.lineJoin='round'
 R(c,x0,y-h*.44,x1-x0,h*.44,'#1b2f66',8,0);c.fillStyle='#ffffff';c.fillRect(x0+8,y-h*.36,x1-x0-16,h*.05)
 c.font='900 '+(h*.1)+'px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd23f';c.fillText('BLITZ · BLITZ · BLITZ',(x0+x1)/2,y-h*.17)
 // plexi roof
 c.beginPath();c.moveTo(x0,y-h*1.12);c.quadraticCurveTo((x0+x1)/2,y-h*1.42,x1,y-h*1.12);c.lineTo(x1,y-h*1.05);c.quadraticCurveTo((x0+x1)/2,y-h*1.32,x0,y-h*1.05);c.closePath()
 c.fillStyle='#d8ecff99';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 for(const xx of [x0+10,x1-10]){R(c,xx-8,y-h*1.12,16,h*.7,'#8a93a6',5)}
 c.restore()}
const dugClip=(c)=>{const h=640*FS.fbS(DUG.y);c.beginPath();c.rect(-500,-500,4000,DUG.y-h*.42+500);c.clip()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,L,mid,o:any={}){const k=o.lin?clamp(u):E(u),Z=mix(a[0],b[0],k),fx=lim(mix(a[1],b[1],k),1000/Z,2600-1000/Z),fy=lim(mix(a[2],b[2],k),562/Z,1500-562/Z),v=view2(c,kind,Z,fx,fy,o.blur||0);lookBg(c,L);o.far&&v.far(()=>o.far(v));v.mid(()=>mid(v));if(!o.noFront)v.front();lookChars(c,L);o.post&&o.post(v);return v}
const lim=(x,a,b)=>Math.max(a,Math.min(b,x))
const toScr=(v,j,x,y)=>{const [tx,ty,s]=v.tr(j);return [tx+x*s,ty+y*s,s]}
const S:any[]=[]
const add=(t0,t1,draw,shk?)=>S.push({t0,t1,draw,shk})
// stadium screen-space foreground fans (row) — mood 'cheer' | 'sad'
function fgFans(c,t,y0,h,n,off,i0,mood){for(let i=0;i<n;i++){const x=off+i*(W+400)/n-200,jy=mood==='cheer'?-Math.abs(sin(t*7+i*1.3))*h*.05:sin(t*1.5+i)*h*.006
 shadow(c,x,y0,h*.2);crowdP(c,x,y0+jy,h,t*(mood==='sad'?.5:1)+i*.3,i0+i,{pose:mood==='cheer'?'panic':'idle',face:mood==='cheer'?(i%3?'laugh':'happy'):(i%2?'sad':'worried')})}}
// ================================================================= TAG 6 · TRAINING
const KX=1250,KY=1250
// training background team (jogging lane in the back)
function joggers(c,t,n=4){for(let i=0;i<n;i++){const y=1010+(i%2)*30,x=300+((t-200)*230+i*330)%1300;const s=TR.trainS(y);shadow(c,x,y,150*s);pl(c,TEAM[i],x,y,640*s,t+i,{pose:'run',face:'smile'})}}
// 1 · «Tag 6. Letztes Training.» — wide crane over the training ground
add(B.t0,B.augen-.1,(c,t,u)=>{cam(c,'trainingFB',[.88,1300,840],[1.0,1280,930],u,'fresh',()=>{joggers(c,t)
  const [cx,cy]=TR.COACH,cs=TR.trainS(cy);shadow(c,cx,cy,150*cs);coach(c,cx,cy,640*cs,t,{face:'neutral',flip:true})
  const s=TR.trainS(KY);shadow(c,KX,KY,150*s);brunoKit(c,KX,KY,640*s,t,{pose:'idle',face:'proud'});shadow(c,KX+150*s,KY,40*s);ball(c,KX+150*s,KY-32*s,32*s,0)})
 pop(c,t,B.tag6,B.augen-.1,'TAG 6',1250,250,190,'#ffd23f')})
// 2 · «Du machst die Augen zu. Du hörst nur noch den Ball.» — push-in, eyes closed, world darkens, ball sound rings
add(B.augen-.1,B.einh-.1,(c,t,u)=>{const s=TR.trainS(KY),h=640*s
 const v=cam(c,'trainingFB',[1.45,KX+60,KY-h*.55],[1.9,KX+60,KY-h*.6],u,'fresh',()=>{
  const [cx,cy]=TR.COACH,cs=TR.trainS(cy);shadow(c,cx,cy,150*cs);coach(c,cx,cy,640*cs,t,{face:'neutral',flip:true})
  shadow(c,KX,KY,150*s);brunoKit(c,KX,KY,h,t,{pose:'idle',face:'smile'})
  const bx=KX+mix(260,150,E(clamp((t-B.hoert)/.8)))*s;shadow(c,bx,KY,40*s);ball(c,bx,KY-32*s,32*s,-(t-B.hoert)*3)},{lin:1})
 const dk=smooth((t-B.augen-.2)/.8);c.save();const g=c.createRadialGradient(1000,560,200,1000,560,1100);g.addColorStop(0,'rgba(8,10,30,'+.15*dk+')');g.addColorStop(1,'rgba(8,10,30,'+.8*dk+')');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()
 if(t>B.hoert){const bx=KX+mix(260,150,E(clamp((t-B.hoert)/.8)))*s,[px,py,sc]=toScr(v,1,bx,KY-32*s);rings(c,px,py,sc*1.4,t,'#bfe8ff',smooth((t-B.hoert)/.3))}})
// 3 · «Einhaken. Noch einer.» — juggling blind (ball bounces foot → knee), eyes still closed
add(B.einh-.1,B.schuss-.15,(c,t,u)=>{const s=TR.trainS(KY),h=640*s
 cam(c,'trainingFB',[1.3,KX-120,KY-h*.45],[1.4,KX+40,KY-h*.5],u,'fresh',()=>{joggers(c,t,2)
  shadow(c,KX,KY,150*s);brunoKit(c,KX,KY,h,t,{pose:'idle',face:'smile'})
  const ph=((t-B.einh)*2.6)%1,by=KY-h*(.06+.32*sin(ph*PI)),bx=KX+h*.17+sin(ph*PI)*h*.02;shadow(c,bx,KY,40*s*(1-.5*sin(ph*PI)));ball(c,bx,by,32*s,t*5)
  if(t>B.noch)pop(c,t,B.noch,B.schuss-.15,'×2',bx+h*.35,by-h*.25,90,'#ffffff')})})
// 4 · «Schuss oben in den Winkel.» — kick, ball flies into the top corner of the mini goal, net bulges
const KT=B.schuss+.15
add(B.schuss-.15,B.mann-.1,(c,t,u)=>{const s=TR.trainS(KY),h=640*s,[gx,gy]=TR.MINIGOAL[1],gs=TR.trainS(gy)
 cam(c,'trainingFB',[1.15,1450,1040],[1.2,1700,1030],u,'fresh',()=>{
  const fly=clamp((t-KT)/.55),tx=gx+150*gs,ty=gy-130*gs
  const bx=mix(KX+150*s,tx,fly),by=mix(KY-32*s,ty,fly)-sin(fly*PI)*120,r=mix(32*s,26*gs,fly)
  if(fly>=1){ball(c,tx+8,ty+6,26*gs,0)}
  // bulge marks on the mini-goal net
  if(fly>=1){const k=Math.exp(-(t-KT-.55)*5);c.save();c.globalAlpha=.8*k;c.strokeStyle='#ffffff';c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.arc(tx,ty,(20+i*18)*gs*2*(1+k*.3),0,2*PI);c.stroke()}c.restore()}
  shadow(c,KX,KY,150*s);brunoKit(c,KX,KY,h,t,{pose:t<KT+.1&&t>KT-.25?'run':'idle',face:t<KT+.6?'smile':'grin'})
  if(fly<1){shadow(c,bx,KY,40*s*(1-fly));ball(c,bx,by,r,t*14);if(fly>0)speed(c,bx-r*3,by,140,2,.6)}})
 pop(c,t,KT+.55,B.mann-.1,'WINKEL!',1350,250,150,'#ffd23f')})
// 5 · «Die Mannschaft klatscht.» — team cheers around him, he opens his eyes
add(B.mann-.1,B.trainer-.05,(c,t,u)=>{const s=TR.trainS(KY),h=640*s
 cam(c,'trainingFB',[1.0,1250,960],[1.08,1290,980],u,'fresh',()=>{
  const P=[[820,1110],[1000,1060],[1520,1070],[1700,1120],[640,1200],[1880,1220]]
  P.slice(0,4).forEach(([x,y],i)=>{const q=TR.trainS(y),j=Math.abs(sin(t*7+i))*18*q;shadow(c,x,y,150*q);pl(c,TEAM[i],x,y-j,640*q,t+i*.4,{pose:'panic',face:i%2?'laugh':'happy',flip:x>KX})})
  shadow(c,KX,KY,150*s);brunoKit(c,KX,KY,h,t,{pose:'wave',face:t<B.mann+.4?'smile':'grin'})
  P.slice(4).forEach(([x,y],i)=>{const q=TR.trainS(y),j=Math.abs(sin(t*7+i*2))*18*q;shadow(c,x,y,150*q);pl(c,TEAM[i+4],x,y-j,640*q,t+i*.7,{pose:'panic',face:'laugh',flip:x>KX})})})})
// 6 · «Der Trainer sagt gar nichts.» — coach close, silent, stopwatch; «95 %» hit
add(B.trainer-.05,B.tag7-.1,(c,t,u)=>{const cx=1620,cy=1120,cs=TR.trainS(cy),ch=640*cs
 const v=cam(c,'trainingFB',[1.45,cx-260,cy-ch*.6],[1.6,cx-230,cy-ch*.62],u,'fresh',()=>{
  shadow(c,cx,cy,150*cs);coach(c,cx,cy,ch,t,{face:t<B.p95-.2?'neutral':'annoyed',flip:true})
  stopwatch(c,cx-ch*.26,cy-ch*.36,cs*1.4,t)
  shadow(c,1180,1330,150*TR.trainS(1330));brunoKit(c,1180,1330,640*TR.trainS(1330),t,{pose:'idle',face:t<B.p95?'curious':'grin'})},{lin:1})
 const [hx,hy]=toScr(v,1,cx,cy-ch*.98);bubble(c,t,B.trainer+.6,B.p95-.1,'…',hx+260,hy-40,90,hx+70,hy+30)
 flash(c,(t-B.p95)/.4);pop(c,t,B.p95,B.tag7-.1,'95 %',1240,300,230,'#7cf03a')})
// ================================================================= TAG 7 · FINALE
// 7 · «Tag 7. Finale.» — crane down over the packed final stadium (day), flags waving in the front row
add(B.tag7-.1,B.bus-.1,(c,t,u)=>{cam(c,'finalStadiumDayFB',[1.05,1300,420],[.92,1300,780],u,'gold',()=>{
  FS.goalFB(c,0)},{far:()=>FS.scoreboardFB(c,0,0,'FINALE')})
 for(let i=0;i<6;i++)flag(c,140+i*340,1180-30*sin(i*2),420,t,i%2?['#ffffff','#1f56c8']:['#1f56c8','#ffffff'],i)
 for(let k=0;k<50;k++){const x=(k*331+((t*50*(k%5+2))|0))%W,y=((k*197)+t*200*(1+k%3))%H;c.save();c.fillStyle=['#1f56c8','#ffffff','#ffd23f'][k%3];c.translate(x,y);c.rotate(t*5+k);c.fillRect(-7,-4,14,8);c.restore()}
 pop(c,t,B.tag7,B.finale-.1,'TAG 7',1250,260,200,'#ffd23f');pop(c,t,B.finale,B.bus-.1,'FINALE!',1200,260,210,'#ff5a50')})
// 8 · «Im Mannschaftsbus schlagen Fans gegen die Scheiben und singen deinen Namen.»
function fansOutside(c,t){const {r,o,grad}=pen(c)
 r(-5,-5,W+10,H+10,grad(0,0,0,H,'#ff9a5a','#ffd08a','#fff0cc'),0)
 // far stadium silhouette
 c.fillStyle='#c46a5a';c.beginPath();c.ellipse(1300-((t*30)%400),560,900,150,0,PI,2*PI);c.fill()
 r(-5,H*.62,W+10,H*.5,'#7a6a7a',0)
 const sc=((t*160)%2400+2400)%2400
 for(let i=0;i<12;i++){const x=W+300-((i*220+sc)%2640),y=H*.86+(i%2)*40,h=760+(i%3)*40,jy=-Math.abs(sin(t*6+i))*30
  crowdP(c,x,y+jy,h,t+i*.3,i*5+3,{pose:'panic',face:i%3?'laugh':'happy'})
  if(i%3===0)flag(c,x+h*.12,y+jy-h*.78,480,t,i%2?['#ffffff','#1f56c8']:['#1f56c8','#ffffff'],i)
  else if(i%3===1)scarf(c,x,y+jy-h*1.02,h*.5,t,i)}}
add(B.bus-.1,B.kabine-.1,(c,t,u)=>{const sway=sin(t*1.7)
 fansOutside(c,t)
 const v=view2(c,'busEU',mix(1.0,1.1,E(u)),1300+sway*12,mix(820,860,u)+sway*5);lookBg(c,'gold')
 v.far(()=>{const {r,txt}=pen(c);r(980,110,640,110,'#1a1a22',7,12);txt('FINALE · STADION',1300,166,44,'#ffb22e','')
  r(120,130,620,90,'#1f56c8',5,10);txt('FC BLITZ',430,176,48,'#fff',INK);r(1860,130,620,90,'#ffffff',5,10);txt('UNSER STOLZ',2170,176,40,'#1f56c8','')})
 v.mid(()=>{const {r}=pen(c);for(const x of [600,1480,2420])r(x-15,-20,30,290,'#ff5a3a',7,0);c.lineWidth=7;c.strokeStyle=INK;for(const x of [600,1480,2420]){c.beginPath();c.moveTo(x-15,-20);c.lineTo(x-15,270);c.moveTo(x+15,-20);c.lineTo(x+15,270);c.stroke()}
  r(-20,250,2640,20,'#bfc4cc',5,8)
  const BY=1250;[[760,0],[1660,2],[2200,4],[400,5]].forEach(([x,i])=>{shadow(c,x,BY-10,80);pl(c,TEAM[i],x,BY-8,560,t*.6+i,{face:t>B.singen?'laugh':'happy',pose:t>B.singen&&i%2===0?'wave':'idle'})})
  shadow(c,1300,BY-10,90);brunoKit(c,1300,BY,600,t,{pose:'idle',face:t<B.scheiben?'surprised':t<B.singen?'worried':'grin'})
  c.save();seatFront(c);c.restore()})
 v.front();lookChars(c,'gold')
 // hands slapping the glass
 const hits=[B.scheiben-.3,B.scheiben,B.scheiben+.35,B.scheiben+.7,B.singen+.4,B.singen+.8]
 hits.forEach((ht,i)=>{const a=t<ht?0:Math.exp(-(t-ht)*1.4);palm(c,[300,820,1450,560,1660,1100][i],[420,380,450,520,360,470][i],1.1+.2*(i%2),a*(1+.25*Math.exp(-(t-ht)*14)))})
 pop(c,t,B.singen,B.kabine-.1,'BRUNO! BRUNO!',1250,260,130,'#ffd23f')},
 (t)=>{let a=0;for(const ht of [B.scheiben-.3,B.scheiben,B.scheiben+.35,B.scheiben+.7])if(t>ht&&t<ht+.15)a=8;return a})
// ================================================================= KABINE
function lockerTeam(c,t,mood,skipJonas=false,jx=1300){const pos=[[820,1230],[1060,1300],[1560,1300],[1800,1230],[2040,1290]]
 pos.forEach(([x,y],i)=>{const s=LK.lockS(y),j=mood==='cheer'?Math.abs(sin(t*7+i))*20*s:0;shadow(c,x,y,150*s);pl(c,TEAM[i+1],x,y-j,640*s,t+i*.4,{pose:mood==='cheer'?'panic':'idle',face:mood==='cheer'?(i%2?'laugh':'grin'):'curious',flip:x>jx})})
 if(!skipJonas){const y=1380,s=LK.lockS(y);shadow(c,jx,y,150*s);pl(c,'astro',jx,y,640*s,t,{pose:'panic',face:'laugh'},KIT_HOME,'7')}}
function sitBruno(c,t,face){c.save();LK.sitClip(c);brunoKit(c,470,LK.SIT.y,LK.SIT.h,t,{pose:'idle',face});c.restore();LK.benchFront(c,250,700)}
// 9 · «In der Kabine brüllt Jonas, die Nummer 7.»
add(B.kabine-.1,B.wir-.1,(c,t,u)=>{cam(c,'lockerFB',[.92,1300,900],[1.02,1330,930],u,'',()=>{sitBruno(c,t,'worried');lockerTeam(c,t,'idle')})
 pop(c,t,B.jonas+.2,B.wir-.1,'JONAS · NR. 7',1300,250,110,'#ffffff')})
// 10 · «Wir machen die fertig!» — Jonas close, shouting
add(B.wir-.1,B.alle-.1,(c,t,u)=>{const y=1380,s=LK.lockS(y),h=640*s
 const v=cam(c,'lockerFB',[1.8,1300,y-h*.7],[2.0,1300,y-h*.72],u,'',()=>{lockerTeam(c,t,'idle')},{lin:1})
 const [hx,hy]=toScr(v,1,1300,y-h)
 pop(c,t,B.wir,B.alle-.1,'WIR MACHEN DIE FERTIG!',960,170,110,'#ffffff',-.03)},(t)=>t>B.wir&&t<B.wir+.9?5:0)
// 11 · «Und alle brüllen mit.» — whole team jumps
add(B.alle-.1,B.ecke-.6,(c,t,u)=>{cam(c,'lockerFB',[1.0,1350,920],[.92,1300,900],u,'',()=>{sitBruno(c,t,'scared');lockerTeam(c,t,'cheer')})},(t)=>3)
// 12 · «Du sitzt in der Ecke. Du bist dir sicher. Du sitzt heute auf der Bank.» — push in on Bruno, thought bubble: bench
add(B.ecke-.6,B.dann-.1,(c,t,u)=>{const v=cam(c,'lockerFB',[1.3,760,850],[1.75,620,860],u,'',()=>{sitBruno(c,t,t<B.sicher?'worried':'sad');lockerTeam(c,t,'cheer',false,1300)},{lin:1})
 const a=clamp((t-B.sicher+.1)/.3);if(a>0){const [hx,hy]=toScr(v,1,470,LK.SIT.y-LK.SIT.h*1.05),k=.7+.3*E(a);c.save();c.globalAlpha=a;c.translate(hx+430,hy-90);c.scale(k,k)
  for(let i=0;i<9;i++){const an=i/9*2*PI;O(c,cos(an)*190,sin(an)*95,110,80,'#fffaf0',6)}O(c,0,0,220,120,'#fffaf0',0)
  O(c,-220,150,30,24,'#fffaf0',5);O(c,-300,210,16,13,'#fffaf0',4)
  // tiny bench icon
  R(c,-150,-30,300,30,'#c8874e',5,6);R(c,-130,0,20,60,'#8a5a34',4);R(c,110,0,20,60,'#8a5a34',4);c.font='900 80px '+F;c.textAlign='center';c.fillStyle=INK;c.fillText('BANK',0,-62);c.restore()}})
// 13 · «Dann steht der Trainer vor dir. Du spielst.» — coach walks in, points at him
add(B.dann-.1,B.position-.1,(c,t,u)=>{const cy=1300,cs=LK.lockS(cy),k=E(clamp((t-B.dann)/1.1)),cx=mix(1400,820,k)
 const v=cam(c,'lockerFB',[1.25,900,880],[1.35,820,880],u,'',()=>{sitBruno(c,t,t<B.spielst?'worried':'surprised')
  shadow(c,cx,cy,150*cs);coach(c,cx,cy,640*cs,t,{pose:k<1?'walk':t>B.spielst-.2?'point':'idle',face:t>B.spielst-.2?'talk':'neutral',flip:true})})
 const [hx,hy]=toScr(v,1,cx,cy-640*cs*1.02);bubble(c,t,B.spielst,B.position-.1,'DU SPIELST.',hx+200,Math.max(170,hy-60),80,hx+40,hy+20)})
// 14 · «Deine Position: Nummer 9.» — push to Bruno, NUMMER 9
add(B.position-.1,B.tunnel-.05,(c,t,u)=>{const v=cam(c,'lockerFB',[1.35,800,880],[2.0,520,830],u,'',()=>{sitBruno(c,t,t<B.nummer?'surprised':'shocked')
  light(c,LK.NINE.x,LK.NINE.y,300,'#ffe9a0',.4+.2*sin(t*6))
  const cy=1300,cs=LK.lockS(cy);shadow(c,820,cy,150*cs);coach(c,820,cy,640*cs,t,{pose:'point',face:'neutral',flip:true})},{lin:1})
 flash(c,(t-B.nummer)/.4);pop(c,t,B.nummer,B.tunnel-.05,'NUMMER 9',1200,250,190,'#ffd23f')})
// ================================================================= TUNNEL
const TK=['operator','newsboy','drafter2','astro','kid','astro2']
function tunnelRows(c,t){for(let k=5;k>=0;k--){for(const [L,K,fl] of [[TP.LINE_HOME,KIT_HOME,false],[TP.LINE_AWAY,KIT_AWAY,true]] as any){const [x,y,h]=L[k];shadow(c,x,y,h*.24);pl(c,TK[k],x,y,h,t+k,{face:'neutral',flip:fl},K)}}}
// 15 · «Der Tunnel. 50.000 Menschen.» — Bruno walks between the rows towards the light
add(B.tunnel-.05,B.kameras-.1,(c,t,u)=>{cam(c,TP.tunnelKind('evening'),[.92,1300,820],[1.15,1300,850],u,'inside',()=>{tunnelRows(c,t)
  const by=mix(1420,1250,u),h=640*TP.tunS(by);shadow(c,1300,by,h*.24);brunoKit(c,1300,by,h,t,{pose:'walk',face:'worried'});TP.tunnelFlashes(c,t);TP.tunnelGlow(c,1,t)})
 pop(c,t,B.k50,B.kameras-.1,'50.000',1300,250,220,'#ffd23f')})
// 16 · «Kameras von überall.» — at the exit, flashes everywhere
add(B.kameras-.1,B.beine-.05,(c,t,u)=>{cam(c,TP.tunnelKind('evening'),[1.7,1300,760],[1.9,1300,740],u,'inside',()=>{
  const by=mix(1000,960,u),h=640*TP.tunS(by);shadow(c,1300,by,h*.24);brunoKit(c,1300,by,h,t,{pose:'walk',face:'scared'})
  TP.tunnelFlashes(c,t*2.3);TP.tunnelFlashes(c,t*1.7+.5);TP.tunnelGlow(c,1,t)},{lin:1})
 for(let k=0;k<6;k++){const ph=((t*1.9+k*.37)%1);if(ph<.12){const q=1-ph/.12;light(c,[220,1700,380,1560,860,1100][k],[700,320,300,820,180,880][k],260,'#ffffff',q*.9)}}})
// 17 · «Und deine Beine sind wieder aus Watte.» — close: wobbly knees, cotton
add(B.beine-.05,B.bei-.1,(c,t,u)=>{const by=1100,h=640*TP.tunS(by)
 const v=cam(c,TP.tunnelKind('evening'),[1.6,1300,by-h*.45],[1.75,1300,by-h*.42],u,'inside',()=>{
  shadow(c,1300,by,h*.24);c.save();c.translate(1300,by);c.rotate(sin(t*9)*.05);brunoKit(c,0,0,h,t,{pose:'idle',face:'scared'});c.restore()
  cotton(c,1300,by,h,t,smooth((t-B.beine-.2)/.4));TP.tunnelGlow(c,.6,t)},{lin:1})
 pop(c,t,B.watte,B.bei-.1,'WATTE',1500,260,150,'#ffffff')})
// ================================================================= THE MATCH
const STAND_L=[[560,300],[300,330],[180,520],[420,500],[660,430]]  // screen-space whistle spots over the red away block (wide shot)
// 18 · «Bei jeder Ballberührung pfeifen die gegnerischen Fans.» — Bruno with the ball, each touch → whistles from the red block
add(B.bei-.1,B.p50-.1,(c,t,u)=>{const by=1080,s=FS.fbS(by),h=640*s,bx=mix(1150,1500,u)
 cam(c,'finalStadiumFB',[1.02,1080,720],[1.08,1200,760],u,'',()=>{FS.goalFB(c,0)
  for(let i=0;i<3;i++){const ox=bx+260+i*170-u*80,oy=by-60+i*50,os=FS.fbS(oy);shadow(c,ox,oy,150*os);pl(c,TK[i],ox,oy,640*os,t+i,{pose:'run',face:'grin',flip:true},KIT_AWAY)}
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,h,t,{pose:'run',face:t<B.pfeifen?'worried':'scared'});const tt=(t*2.2)%1;ball(c,bx+120*s+sin(tt*PI)*30*s,by-34*s,34*s,t*12)},
  {far:()=>FS.scoreboardFB(c,0,0,1),post:(v)=>FS.floodPass(c,v,1,t)})
 STAND_L.forEach(([x,y],i)=>whistleNoise(c,x,y,2,t+i*.3,t>B.pfeifen-.2?1:smooth((t-B.bei-i*.15)/.2)))})
// 19 · «50.000 Pfiffe. Nur für dich.» — crane up to the red block, whistles everywhere
add(B.p50-.1,B.eins-.1,(c,t,u)=>{cam(c,'finalStadiumFB',[1.25,820,620],[1.45,760,560],u,'',()=>{
  },{far:()=>FS.scoreboardFB(c,0,0,1),post:(v)=>FS.floodPass(c,v,1,t),lin:1})
 for(let i=0;i<9;i++)whistleNoise(c,120+(i%5)*200+(i>4?100:0),330+(i>4?260:0)+sin(i*2)*40,1.8,t+i*.21,1)
 pop(c,t,B.p50,B.eins-.1,'50.000 PFIFFE',1000,880,150,'#ff4a4a')},(t)=>2)
// 20 · «1. Minute: Pass direkt zum Gegner.»
const PK=B.pass+.15
add(B.eins-.1,B.z01-.15,(c,t,u)=>{const by=1120,s=FS.fbS(by),bx=1200
 cam(c,'finalStadiumFB',[1.0,1250,820],[1.08,1300,840],u,'',()=>{FS.goalFB(c,0)
  const f=clamp((t-PK)/.7),rx=mix(1600,1660,f),ry=1040,rs=FS.fbS(ry)
  shadow(c,rx,ry,150*rs);pl(c,'newsboy',rx,ry,640*rs,t,{pose:f>=1?'run':'idle',face:f>.6?'grin':'neutral',flip:true},KIT_AWAY,'4')
  const tx=1900,ty=1060,ts=FS.fbS(ty);shadow(c,tx+60,ty,150*ts);pl(c,'astro',tx+60,ty,640*ts,t,{pose:'wave',face:t<PK+.4?'smile':'shocked',flip:true},KIT_HOME)
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:t<PK&&t>PK-.25?'run':'idle',face:t<PK+.3?'worried':'shocked'})
  const g=f<1?[mix(bx+130*s,rx-100*rs,f),mix(by-34*s,ry-30*rs,f)]:[rx-100*rs+(t-PK-.7)*300,ry-30*rs];shadow(c,g[0],mix(by,ry,f),40*s);ball(c,g[0],g[1],mix(34*s,30*rs,f),t*10)},
  {far:()=>FS.scoreboardFB(c,0,0,1),post:(v)=>FS.floodPass(c,v,1,t)})
 pop(c,t,B.eins,B.gegner-.1,"1. MINUTE",1250,250,120,'#ffffff')})
// 21 · «0 zu 1.» — goal: red striker scores, net bulges, scoreboard flashes, big 0:1
add(B.z01-.15,B.schreit-.1,(c,t,u)=>{const gt=B.z01-.1
 cam(c,'finalStadiumFB',[1.02,1300,700],[.96,1300,720],u,'',()=>{
  const f=clamp((t-(gt-.4))/.4);if(f<1){const x=mix(1500,1120,f),y=mix(1030,780,f);ball(c,x,y,mix(30,14,f),t*14);speed(c,x+50,y,120,2,.5)}else ball(c,1120,782,14,0)
  FS.goalFB(c,t>gt?Math.exp(-(t-gt)*4):0,1120,780)
  const kx=1300+smooth((t-gt+.4)/.3)*-140,ky=882;c.save();c.translate(kx,ky);c.rotate(-smooth((t-gt+.3)/.3)*1.1);pl(c,'kid',0,0,640*FS.fbS(ky),t,{pose:'panic',face:'shocked'},{shirt:'#38d16a',dark:'#1f9a4a',pants:'#1b1b22'});c.restore()
  for(let i=0;i<3;i++){const x=1560+i*200,y=1000+i*40,q=FS.fbS(y),j=t>gt?Math.abs(sin(t*8+i))*30*q:0;shadow(c,x,y,150*q);pl(c,TK[i+2],x,y-j,640*q,t+i,{pose:t>gt?'panic':'run',face:'laugh',flip:true},KIT_AWAY)}},
  {far:()=>FS.scoreboardFB(c,0,t>gt?1:0,2,t-gt),post:(v)=>FS.floodPass(c,v,1,t)})
 flash(c,(t-gt)/.5);pop(c,t,B.z01,B.schreit-.1,'0:1',620,600,280,'#ff3b4a')},(t)=>t>B.z01-.1&&t<B.z01+.5?7:0)
// 22 · «Der Trainer schreit.» — coach at the sideline, yelling
add(B.schreit-.1,B.m20-.1,(c,t,u)=>{const cy=1380,cs=FS.fbS(cy),ch=640*cs,cx=1000
 cam(c,'finalStadiumFB',[1.6,cx+120,cy-ch*.7],[1.75,cx+120,cy-ch*.72],u,'',()=>{shadow(c,cx,cy,150*cs);coach(c,cx,cy,ch,t,{pose:'point',face:'shocked'})},{post:(v)=>FS.floodPass(c,v,1,t),lin:1})
 for(let k=0;k<4;k++){const ph=((t*2.4+k*.25)%1);c.save();c.globalAlpha=1-ph;c.lineWidth=10;c.lineCap='round';c.strokeStyle='#ffffff';c.beginPath();c.arc(1250,420,120+ph*260,-.5,.5);c.stroke();c.restore()}},(t)=>4)
// 23 · «20. Minute.» — the fourth official lifts the board: 9 OUT; Bruno walks off
add(B.m20-.1,B.sitzt-.1,(c,t,u)=>{cam(c,'finalStadiumFB',[1.05,1250,860],[1.12,1180,880],u,'',()=>{
  const oy=1180,os=FS.fbS(oy),oh=640*os;shadow(c,700,oy,150*os);pl(c,'operator',700,oy,oh,t,{pose:'idle',face:'neutral'},{shirt:'#2a2a30',dark:'#18181e',pants:'#2a2a30'})
  const lift=E(clamp((t-B.m20)/.4));subBoard(c,700,oy-oh*mix(.25,.42,lift),os*1.1,t)
  const k=clamp((t-B.minute20)/1.2),bx=mix(1450,1000,k),by=mix(1060,1240,k),s=FS.fbS(by);shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:k>0&&k<1?'walk':'idle',face:t<B.m20+.4?'worried':'sad',flip:true})},
  {far:()=>FS.scoreboardFB(c,0,1,20),post:(v)=>FS.floodPass(c,v,1,t)})
 pop(c,t,B.m20,B.sitzt-.1,"20'",1300,260,170,'#ffffff')})
// dugout shot builder
function dugShot(c,t,u,a,b,o:any={}){return cam(c,'finalStadiumFB',a,b,u,'',()=>{dugBack(c)
  const s=FS.fbS(DUG.y),h=640*s,y=DUG.y-h*.08
  c.save();dugClip(c)
  for(const [x,i] of [[130,0],[340,2],[900,4],[1100,5]] as any)pl(c,TEAM[i],x,y,h,t+i,{face:o.mate||'worried',flip:x>600})
  if(!o.standing)brunoKit(c,580,y,h,t,{pose:'idle',face:o.face||'sad'})
  c.restore();dugFront(c)
  if(o.standing){const sy=DUG.y+60,ss=FS.fbS(sy);shadow(c,640,sy,150*ss);brunoKit(c,640,sy,640*ss,t,{pose:'point',face:o.face||'aah',flip:true})}
  const cy=DUG.y+120,cs=FS.fbS(cy),cx=o.cx??1300;shadow(c,cx,cy,150*cs);coach(c,cx,cy,640*cs,t,{pose:o.cpose||'idle',face:o.cface||'annoyed',flip:true})
  o.extra&&o.extra()},{post:(v)=>FS.floodPass(c,v,1,t),far:o.far,lin:o.lin,noFront:1})}
// 24 · «Du sitzt auf der Bank.»
add(B.sitzt-.1,B.z02-.15,(c,t,u)=>{dugShot(c,t,u,[1.05,900,1000],[1.15,820,1010],{far:()=>FS.scoreboardFB(c,0,1,22)})
 pop(c,t,B.sitzt+.3,B.z02-.15,'BANK',1300,250,170,'#ff3b4a')})
// 25 · «0 zu 2. 0 zu 3.» — scoreboard close, two hits
add(B.z02-.15,B.trib-.1,(c,t,u)=>{const n=t<B.z02?1:t<B.z03?2:3,last=n===3?t-B.z03:n===2?t-B.z02:9
 cam(c,'finalStadiumFB',[1.55,1300,520],[1.65,1300,500],u,'',()=>{},{far:()=>FS.scoreboardFB(c,0,n,n===2?31:42,last),post:(v)=>FS.floodPass(c,v,1,t),lin:1})
 flash(c,(t-B.z02)/.35);flash(c,(t-B.z03)/.35)
 pop(c,t,B.z02,B.z03-.05,'0:2',560,800,230,'#ff3b4a',-.06);pop(c,t,B.z03,B.trib-.1,'0:3',1400,820,250,'#ff3b4a',.05)},(t)=>(t>B.z02&&t<B.z02+.4)||(t>B.z03&&t<B.z03+.4)?8:0)
// 26 · «Auf der Tribüne lässt Wurst die Ohren hängen.» — Wurst on the barrier between sad fans
add(B.trib-.1,B.pause-.1,(c,t,u)=>{const dy=mix(40,-20,E(u))
 cam(c,'finalStadiumFB',[1.1,1300,700],[1.15,1300,720],u,'',()=>{},{far:()=>FS.scoreboardFB(c,0,3,43),post:(v)=>FS.floodPass(c,v,1,t)})
 fgFans(c,t,1240+dy,700,7,60,20,'sad')
 c.save();c.lineJoin='round';c.fillStyle='#1f56c8';c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.rect(-20,1050+dy,W+40,40);c.fill();c.stroke();for(let k=0;k<12;k++){c.fillStyle=k%2?'#ffffff':'#1f56c8';c.fillRect(k*170,1058+dy,170,24)}c.restore()
 const wx=960,wy=1052+dy;shadow(c,wx,wy,90);c.save();c.translate(wx,wy);c.rotate(.04*sin(t*1.3));wurst(c,0,0,240,t,{pose:'idle',face:'sulky'});c.restore()
 // tiny club scarf flag next to her (prop)
 flag(c,wx+260,wy,300,t*.4,['#1f56c8','#ffffff'],1)
 for(const [x,i] of [[160,0],[1760,1]] as any){shadow(c,x,1700+dy,170);crowdP(c,x,1700+dy,880,t*.5+i,40+i*3,{pose:'idle',face:i?'sad':'worried'})}})
// 27 · «In der Pause brüllt der Trainer: Ich dachte, du machst im Training Witze.» — locker room, half time
add(B.pause-.1,B.m50-.1,(c,t,u)=>{const cy=1280,cs=LK.lockS(cy),ch=640*cs,cx=900
 const v=cam(c,'lockerFB',[1.1,900,880],[1.5,760,860],u,'',()=>{sitBruno(c,t,t<B.dachte?'worried':'scared')
  lockerTeam(c,t,'idle',true,cx)
  shadow(c,cx,cy,150*cs);coach(c,cx,cy,ch,t,{pose:'point',face:'shocked',flip:true})},{lin:1})
 pop(c,t,B.pause,B.dachte-.05,'HALBZEIT',1300,250,150,'#ffffff')
 const [hx,hy]=toScr(v,1,cx,cy-ch*1.02);bubble(c,t,B.dachte,B.m50-.1,'WITZE?!',Math.min(1600,hx+300),Math.max(200,hy-40),110,hx+60,hy+20,'#e3262f')},(t)=>t>B.dachte?4:0)
// 28 · «50. Minute. Du sagst: Lass mich rein. – Nein, setz dich.»
add(B.m50-.1,B.m60-.1,(c,t,u)=>{const up=t>B.sagst-.2&&t<B.setz+.15
 const v=dugShot(c,t,u,[1.2,800,980],[1.3,860,990],{standing:up,face:up?(t<B.nein?'aah':'shocked'):'sad',cx:1150,cpose:t>B.nein-.1?'point':'idle',cface:t>B.nein-.1?'shocked':'annoyed',far:()=>FS.scoreboardFB(c,0,3,50),lin:1})
 pop(c,t,B.m50,B.sagst-.2,"50'",1300,250,170,'#ffffff')
 const sy=DUG.y+60,ss=FS.fbS(sy),[bx,by]=toScr(v,1,640,sy-640*ss*1.02);bubble(c,t,B.lass-.15,B.nein,'LASS MICH REIN!',Math.max(560,bx-60),Math.max(190,by-90),84,bx,by)
 const cy=DUG.y+120,cs=FS.fbS(cy),[cx2,cy2]=toScr(v,1,1150,cy-640*cs*1.02);bubble(c,t,B.nein,B.m60-.1,'NEIN.\nSETZ DICH.',Math.min(1640,cx2+220),Math.max(200,cy2-60),84,cx2+40,cy2+10,'#e3262f')})
// 29 · «60. Minute. 0 zu 4.» — scoreboard 60', 0:4 big red, shake
add(B.m60-.1,B.q-.1,(c,t,u)=>{const n=t<B.z04?3:4
 cam(c,'finalStadiumFB',[1.35,1300,560],[1.6,1300,520],u,'',()=>{},{far:()=>FS.scoreboardFB(c,0,n,60,n===4?t-B.z04:9),post:(v)=>FS.floodPass(c,v,1,t),lin:1})
 if(t>B.z04){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.45*smooth((t-B.z04)/.2);c.fillStyle='#ff6a6a';c.fillRect(0,0,W,H);c.restore()}
 flash(c,(t-B.z04)/.4);pop(c,t,B.m60,B.z04-.05,"60'",1300,880,170,'#ffffff');pop(c,t,B.z04,B.q-.1,'0:4',960,830,300,'#ff3b4a')},(t)=>t>B.z04&&t<B.z04+.6?10:0)
// 30 · QUESTION 3 — slow push-in on Bruno on the bench, staring at the pitch; 2-line text; music pause → picture keeps moving
function qtext(c,t,t0,t1){if(t<t0||t>t1)return;const a=smooth((t-t0)/.3)*(1-smooth((t-t1+.15)/.15)),y=860+(1-smooth((t-t0)/.35))*60
 c.save();c.globalAlpha=a;c.translate(960,y);c.rotate(-.012);R(c,-800,-130,1600,260,'#fffaf0',10,40);R(c,-800,-195,300,84,'#FF6B62',8,24);text(c,'FRAGE 3',-650,-153,48,'#fff',9,INK,260)
 text(c,'Würdest du gegen den Willen',0,-50,86,INK,0,INK,1520);text(c,'deines Trainers aufs Feld laufen?',0,56,86,INK,0,INK,1520);c.restore()}
add(B.q-.1,B.t1,(c,t,u)=>{const s=FS.fbS(DUG.y),h=640*s
 dugShot(c,t,u,[1.2,720,DUG.y-h*.72],[1.55,640,DUG.y-h*.74],{face:t<B.q+1.6?'sad':'think',mate:'sad',cx:1250,cface:'annoyed',far:()=>FS.scoreboardFB(c,0,4,61),lin:1})
 const g=c.createRadialGradient(960,420,300,960,540,1100);g.addColorStop(0,'#00000000');g.addColorStop(1,'#000000aa');c.fillStyle=g;c.fillRect(0,0,W,H)
 qtext(c,t,B.q+.05,B.t1+.3)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();const a=s.shk?s.shk(t):0;if(a){const [dx,dy]=shake(t,a);c.translate(dx,dy);c.translate(-a*1.5,-a*1.5);c.scale(1+a*.003,1+a*.003)}
 s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}}
export const part={t0:208.3,t1:285.5,draw}
