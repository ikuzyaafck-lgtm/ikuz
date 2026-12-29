// epNB/e3 · P5 (199.6 → 286.5 s): «Nachbarn gegen Kralle». Next morning in the stairwell: Kralle at Herr Vogel's door → Thomas hides behind
// the corner, but Wurst sits in the middle of the stairs right in front of Kralle — he pets her and leaves (retention 8) → Thomas knocks
// at Vogel's → «Er erpresst Sie auch?» → Frau Becker opens upstairs → «70.000 zurückgezahlt» / «betrunken unterschrieben» → Vogel's study:
// glasses up, «ANWALT», «Die Wohnung gehört deiner Frau», «KEINE BANK», «ILLEGAL» → police station: messages, receipts, the video of
// Kralle counting 70.000 → «Den kennen wir schon lange» → «DONNERSTAG»: Kralle at the flat door, Thomas calm → night dress rehearsal in
// Lenas Küche: Wurst tastes, falls on her back paws up, gets up and begs, «10/10» (retention 9), licks the plate shiny → «70 %» →
// QUESTION 3 (2-line text, picture keeps moving through the music pause 285.25–286.25). HUD is global (top-left kept free).
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {person,THOMAS,LENA} from '../../chars'
import {VOGEL,BECKER,COP,kralle} from '../../cast'
import {kwI,vignette,steam} from '../../t1/nb1kit'
import {kwPill,sparkle,ringWaves,fat} from '../../t2/props_n2'
import * as ST from '../../loc/stairsNB'
import * as VO from '../../loc/vogelFlatNB'
import * as PO from '../../loc/policeNB'
import * as DO from '../../loc/doorNB'
import * as KI from '../../loc/studioKitchenNB'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final timeline seconds, from the VO words)
const B={t0:199.6,
 unten:W('Unten',201),vor:W('Vor',203),du1:W('Du',204.5),ecke:W('Ecke',205.5),ksieht:W('Kralle',206.5),geht:W('geht',207.7),
 klopf:W('Du',208.4),er1:W('Er',210),herr:W('Herr',211.4),ja:W('Ja',213),oben:W('Oben',214.6),frau:W('Frau',216.4),was:W('Was',217.3),
 ich70:W('Ich',218.9),n70:W('70',219),und1:W('Und',220.9),wohn1:W('Wohnung',222),bei:W('Du',223.2),ersagt:W('Er',225),betr:W('betrunken',226),
 brille:W('Herr',227.7),anwalt:W('Anwalt',230.2),er2:W('Er',229.9),mom:W('Moment',231.2),gehoert:W('Die',232),hat:W('Hat',233.9),nein:W('Nein',235.4),
 dann:W('Dann',236.2),bank:W('Und',237.8),keine:W('keine',238.3),verleiht:W('Er',239.3),vertrag:W('Vertrag',240.3),das:W('Das',241.1),illegal:W('illegal',241.4),
 wenn:W('Wenn',242.3),wache:W('Polizeiwache',244),ihr:W('Ihr',245.5),fb:W('Frau',246.8),nachr:W('Nachrichten',248),hv:W('Herr',249.5),quitt:W('Quittungen',250),
 video:W('Und',251),n70b:W('70',252.8),nickt:W('Der',254.7),kennen:W('Den',256),danke:W('Danke',257.5),wir:W('Wir',258.1),
 donn:W('Donnerstag',259.3),kr2:W('Kralle',260.2),sehe:W('Ich',262.3),hast:W('Hast',264.1),morgen:W('Morgen',265.7),sagst:W('Du',267.6),
 nacht:W('In',270),probe:W('Generalprobe',271.2),lena:W('Lena',272.3),serv:W('Du',273.6),wurst:W('Wurst',275),sie:W('Sie',276.8),leckt:W('leckt',277.4),
 p70:W('70',280.9),q:W('Was',282.4),t1:286.5}
const QP=T.questions[2]   // 285.25: music pause start (1 s)
// ---------------------------------------------------------------- small drawing helpers (episode-only)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,mw?:number,it=false)=>{c.save();c.font=(it?'900 italic ':'900 ')+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y,mw)}c.fillStyle=f;c.fillText(s,x,y,mw);c.restore()}
// screen-space speech bubble beside a head (never over faces)
function bubble(c,x,y,s,n,a,tail=-1,col='#fffaf0',fg=INK){if(a<=0)return;c.save();c.globalAlpha=clamp(a*3);const k=.6+.4*E(a*2);c.translate(x,y);c.scale(k,k);c.font='900 '+n+'px '+F;const w=c.measureText(s).width+n*1.2,h=n*1.6
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,h/2);c.moveTo(tail*w*.25,h/2-4);c.lineTo(tail*w*.42,h/2+n*.8);c.lineTo(tail*w*.05,h/2-4);c.fillStyle=col;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(-w/2+3,-h/2+3,w-6,h-6,h/2);c.fillStyle=col;c.fill();TX(c,s,0,3,n,fg,0);c.restore()}
function heart(c,x,y,s,u){if(u<0||u>1)return;c.save();c.globalAlpha=u<.75?1:(1-u)/.25;c.translate(x,y-u*90*s);const k=s*(.6+.4*sin(Math.min(1,u*3)*PI/2))*(1+.08*sin(u*30));c.scale(k,k)
 c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-70,-20,-40,-70,0,-38);c.bezierCurveTo(40,-70,70,-20,0,30);c.fillStyle='#ff3b5c';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();O(c,-24,-30,10,6,'#ffb0c0',0);c.restore()}
function sweat(c,x,y,s,t){c.save();for(let k=0;k<3;k++){const u=((t*1.6+k/3)%1);c.globalAlpha=1-u;c.beginPath();const px=x+(k-1)*s*30,py=y+u*s*70;c.moveTo(px,py-s*16);c.quadraticCurveTo(px+s*10,py,px,py+s*6);c.quadraticCurveTo(px-s*10,py,px,py-s*16);c.fillStyle='#bfefff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}c.restore()}
function shakeOn(c,t,amp){if(amp<=0)return;const s=1+amp/300;c.translate(960,540);c.scale(s,s);c.translate(-960+sin(t*53)*amp,-540+cos(t*47)*amp)}
const hit=(t,t0,d=.4,a=14)=>{const k=t-t0;return k>0&&k<d?a*(1-k/d):0}
// red rubber stamp text (rotated), pops in at t0
function stamp(c,t,t0,t1,s,x,y,n){if(t<t0||t>t1)return;const k=t-t0,sc=k<.14?2.2-1.2*E(k/.14):1,a=clamp(k/.08)*(1-clamp((t-t1+.2)/.2));c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(-.12);c.scale(sc,sc)
 c.font='900 '+n+'px '+F;const w=c.measureText(s).width+n*.9;c.lineJoin='round';c.fillStyle='rgba(255,250,240,.92)';c.beginPath();c.roundRect(-w/2,-n*.75,w,n*1.5,n*.2);c.fill()
 c.lineWidth=n*.12;c.strokeStyle='#d0142a';c.stroke();c.beginPath();c.roundRect(-w/2+n*.14,-n*.61,w-n*.28,n*1.22,n*.14);c.lineWidth=n*.05;c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d0142a';c.fillText(s,0,n*.05);c.restore()}
// a paper slip / document (local coords centred), rot, title + 2 lines
function paper(c,x,y,s,rot,title,l1,l2?,col='#fffaf0'){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-110,-140,220,280,col,6,6);TX(c,title,0,-102,30,INK,0,196)
 L(c,'#c8c0b0',4,-80,-70,80,-70);TX(c,l1,0,-20,36,'#2f8a5a',0,196);if(l2)TX(c,l2,0,40,24,INK,0,196);for(let i=0;i<2;i++)L(c,'#c8c0b0',4,-80,82+i*22,40-i*30,82+i*22);c.restore()}
// classic bank building icon (local), for «keine Bank» — crossed out
function bankIcon(c,x,y,s,u){if(u<=0)return;c.save();c.translate(x,y);c.scale(s*E(u/.4),s*E(u/.4));c.lineJoin='round'
 c.beginPath();c.moveTo(-130,-60);c.lineTo(0,-130);c.lineTo(130,-60);c.closePath();c.fillStyle='#e8e0c8';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();TX(c,'€',0,-82,40,'#2f8a5a',0)
 R(c,-120,-60,240,22,'#d8ceb0',6);for(let i=0;i<4;i++)R(c,-100+i*58,-38,28,110,'#f2ead4',5);R(c,-135,72,270,26,'#d8ceb0',6)
 const k=clamp((u-.45)/.25);if(k>0){c.lineCap='round';c.strokeStyle='#e5302a';c.lineWidth=22;c.beginPath();c.moveTo(-150,-140);c.lineTo(-150+300*k,-140+250*k);c.stroke()
  const k2=clamp((u-.65)/.25);if(k2>0){c.beginPath();c.moveTo(150,-140);c.lineTo(150-300*k2,-140+250*k2);c.stroke()}}c.restore()}
// screen-space phone (portrait) with Kralle's messages; u = age in seconds
function phoneMsgs(c,t,u,x,y,s){if(u<0)return;const k=E(u/.3);c.save();c.translate(x,y+(1-k)*500);c.scale(s,s);c.rotate(-.05);c.globalAlpha=k
 R(c,-200,-360,400,720,'#1a1a24',10,54);R(c,-178,-330,356,660,'#f4f1ea',5,34);R(c,-178,-330,356,90,'#3a2a2a',0,30);c.fillStyle='#3a2a2a';c.fillRect(-178,-280,356,40)
 O(c,-120,-285,30,30,'#c0262e',4);TX(c,'K',-120,-283,34,'#ffd23a',0);TX(c,'Kralle',20,-284,40,'#ffffff',0)
 const M=['Zahl endlich!','Sonst ist die','Wohnung weg.','Freitag. 13 Uhr.']
 const box=[[-150,-200,280,70,0],[-150,-110,300,130,1],[-150,40,300,70,3]]
 box.forEach(([bx,by,bw,bh,i],j)=>{const a=clamp((u-.35-j*.4)/.2);if(a<=0)return;c.save();c.globalAlpha=k*a;R(c,bx,by,bw,bh,'#ffffff',5,18)
  if(i===1){TX(c,M[1],bx+bw/2,by+40,30,INK,0,bw-20);TX(c,M[2],bx+bw/2,by+90,30,'#c4001a',0,bw-20)}else TX(c,M[i as number],bx+bw/2,by+bh/2+2,30,i===3?'#c4001a':INK,0,bw-20);c.restore()})
 const a2=clamp((u-1.7)/.2);if(a2>0){c.globalAlpha=k*a2;R(c,-150,140,300,70,'#ffe0e0',5,18);TX(c,'😡😡😡',0,177,34,INK,0)}
 c.restore()}
// screen-space phone (landscape) playing the video: Kralle counts the 70.000 at a table; u = age in seconds
function phoneVideo(c,t,u,x,y,s,cnt){if(u<0)return;const k=E(u/.3);c.save();c.translate(x,y+(1-k)*420);c.scale(s,s);c.rotate(.03);c.globalAlpha=k
 R(c,-380,-220,760,440,'#1a1a24',10,50);c.save();c.beginPath();c.roundRect(-345,-190,690,380,24);c.clip()
 const g=c.createLinearGradient(0,-190,0,190);g.addColorStop(0,'#6a4a3a');g.addColorStop(1,'#3a2a24');c.fillStyle=g;c.fillRect(-345,-190,690,380)
 light(c,-60,-120,300,'#ffd890',.5);kralle(c,-60,250,430,t,{pose:'idle',face:'smug'})
 R(c,-345,90,690,110,'#5a3a24',6);for(let i=0;i<7;i++){const by=86-i*14-(i===6?Math.abs(sin(t*9))*16:0);R(c,30+(i%2)*8,by-14,150,22,'#7fbf6a',4,4);TX(c,'€',105+(i%2)*8,by-3,16,'#2f6a2a',0)}
 c.fillStyle='rgba(255,0,0,.9)';if(sin(t*6)>0){O(c,-300,-150,12,12,'#ff2a2a',0)}TX(c,'REC',-250,-150,26,'#ffffff',0)
 TX(c,cnt,200,-130,54,'#7cf03a',INK,260,true);c.restore()
 R(c,-345,150,690,40,'rgba(0,0,0,.55)',0);c.restore()}
// thick police file «KRALLE» (local, sits on the counter)
function fileStack(c,x,y,s,u){if(u<=0)return;const d=(1-E(u/.25))*-260;c.save();c.translate(x,y+d);c.scale(s,s);for(let i=0;i<6;i++)R(c,-150+(i%2)*6,-24-i*26,300,26,i%2?'#e8c87a':'#d8b062',5,4)
 R(c,-155,-200,310,46,'#c0262e',6,6);TX(c,'AKTE KRALLE',0,-176,28,'#fffaf0',0,290);c.restore()}
// the plate (+ food) seen from the side; shine 0..1 = licked clean
function plate(c,x,y,s,food=1,shine=0,t=0){c.save();c.translate(x,y);c.scale(s,s);O(c,0,0,110,26,'#f6f6f2',6);O(c,0,-4,72,14,'#e6e6e0',3)
 if(food>0){c.save();c.globalAlpha=1;O(c,-14,-16,52*food,20*food,'#a8542a',5);O(c,24,-20,26*food,13*food,'#4aa84a',4);O(c,-30,-30,16*food,9*food,'#e5302a',3);c.restore()}
 if(shine>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=shine;O(c,0,-4,100,22,'rgba(255,255,255,.55)',0);c.restore();c.save();c.globalAlpha=shine;L(c,'#ffffff',6,-60,-8,-20,-16);c.restore()}
 c.restore()}
// score card «10/10» on a little stick (screen or layer coords)
function card(c,x,y,s,u,txt='10/10'){if(u<=0)return;const k=E(u/.2),b=1+.12*Math.exp(-u*7)*sin(u*30);c.save();c.translate(x,y);c.scale(s*k*b,s*k*b);c.rotate(.06*sin(u*5))
 L(c,INK,14,0,60,0,190);L(c,'#c8873a',8,0,60,0,190);R(c,-120,-80,240,150,'#fffaf0',8,14);TX(c,txt,0,-4,78,'#e5302a',0,220,true);c.restore()}
// corner pillar of the upper landing wall (layer-1 coords of stairsNB): Thomas hides behind it
function pillar(c){R(c,1716,90,96,474,'#efe3c4',6);R(c,1716,380,96,184,'#3f8a5c',6);L(c,'#d8c8a8',8,1724,96,1724,374);L(c,'#2f6a46',6,1724,386,1724,556)}
// door «3» on the upper landing opening INTO the flat (hinge left); Frau Becker peeks out (adapted from e2·P5)
function door3(c,t,op,face){if(op<=0)return;const D=ST.DOORS[3],w=D.x1-D.x0,lw=w*(1-.78*op),gx=D.x0+lw
 R(c,D.x0,D.top,w,D.base-D.top,'#3a281e',6);c.save();c.beginPath();c.rect(gx,D.top,D.x1-gx,D.base-D.top);c.clip()
 R(c,D.x0,D.top,w,D.base-D.top,'#c9b98e',0);for(let x=D.x0;x<D.x1;x+=60)R(c,x,D.top,30,D.base-D.top,'#d2c398',0);light(c,(gx+D.x1)/2,D.top+150,260,'#ffe6a0',.5)
 shadow(c,D.x1-50,D.base,80);person(c,D.x1-40+(1-op)*120,D.base,390,t+1,{pose:'idle',face,flip:true},BECKER);c.restore()
 c.beginPath();c.moveTo(D.x0,D.top);c.lineTo(gx,D.top+22*op);c.lineTo(gx,D.base-10*op);c.lineTo(D.x0,D.base);c.closePath();const g=c.createLinearGradient(D.x0,0,gx,0);g.addColorStop(0,'#7a4a2a');g.addColorStop(1,'#5a3418')
 c.fillStyle=g;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();R(c,D.x0+lw*.15,D.top+50,lw*.7,140,'',4,6);R(c,D.x0+lw*.15,D.top+230,lw*.7,180,'',4,6)}
// ---------------------------------------------------------------- characters (core models via chars/cast only)
function thomas(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,THOMAS.t3)}
function P(c,Lk,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,Lk)}
function dog(c,x,y,h,t,o){shadow(c,x,y,h*.5);wurst(c,x,y,h,t,o)}
// Wurst rotated about her middle (a = PI → on her back, paws up); y = floor
function dogRot(c,x,y,h,t,a,o){shadow(c,x,y,h*.55);c.save();c.translate(x,y-h/2+(a/PI)*h*.18);c.rotate(a);wurst(c,0,h/2,h,t,o);c.restore()}
// ---------------------------------------------------------------- camera
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=o.lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// ================================================================= A · STAIRWELL (morning)
const SH=560*ST.stS(1130),SWH=SH*.28           // people / Wurst on the stairs + landing
// walking path on the stairs: k = step index (fractional), 12.4+ = landing
const stairXY=(k)=>k>=12.4?[ST.STAIRS.x1+40+(k-12.4)*80,ST.LANDING]:ST.stairPt(Math.max(0,Math.min(12,k)))
// Kralle's walk in the stairwell: from Vogel's side (left floor) up to step 3, stops before Wurst (step 6), pets her, turns and goes
const WK=6                                       // Wurst's step
function kralleSt(t){const a=B.du1+.5,b=B.ksieht-.1,g=B.geht+.05
 if(t<a)return {k:-2,pose:'idle',flip:true,face:'smug'}
 if(t<b){const u=clamp((t-a)/(b-a-.25));return {k:mix(-2.4,3.6,E(u)),pose:u<1?'walk':'idle',flip:true,face:u<1?'smug':'surprised'}}
 if(t<g)return {k:3.6,pose:'point',flip:false,face:'happy'}
 const u=clamp((t-g)/1.2);return {k:mix(3.6,-3,E(u)),pose:'walk',flip:false,face:'smile'}}
function drawKralleSt(c,t){const s=kralleSt(t);let x,y;if(s.k<0){x=ST.STAIRS.x0+s.k*120;y=ST.STAIRS.y0+20}else{[x,y]=ST.stairPt(s.k)}
 const bob=s.pose==='walk'?Math.abs(sin(t*9))*6:0;kralle(c,x,y-bob,SH,t,{pose:s.pose,face:s.face,flip:s.flip})}
function wurstSt(c,t,face='happy'){const [x,y]=ST.stairPt(WK);const pet=t>B.ksieht-.1&&t<B.geht+.05;dog(c,x,y+(pet?Math.abs(sin(t*10))*3:0),SWH,t,{pose:'idle',face:pet?'happy':face,flip:true})}
// 1 · «Am nächsten Morgen im Treppenhaus.» wide; door «3» opens, Thomas + Wurst come down the first steps
add(B.t0,B.unten-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[.84,1500,700],[.9,1420,760],u,'inside',()=>{ST.stairsLights(c,1,1)
  const k=12.9-clamp((t-B.t0-.3)/1.6)*3.2,[x,y]=stairXY(k),bob=k<12.4?Math.abs(sin(t*9))*6:0
  const [wx,wy]=stairXY(k+1.4);dog(c,wx,wy,SWH,t,{pose:'walk',face:'happy',flip:true})
  thomas(c,x,y-bob,SH,t,{pose:'walk',face:'smile',flip:true})}))
// 2 · «Unten steht Kralle.» Vogel's door: Kralle hammers on it
const KRD=[1600,1330],KRDH=560*VO.vS(1330)
function vogelDoor(c,t,a,b,u,o:any={}){const k=o.lin?clamp(u):E(u),v=view2(c,VO.vogelDoorKind('day'),mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,'inside')
 const op=o.open||0;if(op>0)v.mid(()=>{const px=VO.peekX(Math.min(op,.74)),py=1074;const tr=o.tremble?sin(t*55)*3:0;person(c,px+tr,py,560*VO.vS(py),t,{pose:'idle',face:o.vface||'scared',flip:true},VOGEL)})
 VO.vogelDoorFront(c,v,'day',op);v.mid(()=>{o.mid&&o.mid();VO.vogelDoorLights(c,1,.4)});v.front();lookChars(c,'inside');o.post&&o.post(v);return v}
add(B.unten-.05,B.vor-.05,(c,t,u)=>vogelDoor(c,t,[.95,1350,820],[1.05,1400,840],u,{mid:()=>{
  const knock=sin(t*14)>.2;kralle(c,KRD[0],KRD[1],KRDH,t,{pose:knock?'point':'idle',face:'annoyed',flip:true})
  for(let i=0;i<3;i++)ringWaves(c,1400,760,.9,((t-B.unten)%0.5)/.4-i*.0)}}))
// 3 · «Vor der Tür von Herrn Vogel.» closer on the plate «Dr. H. VOGEL» + Kralle's fist
add(B.vor-.05,B.du1-.05,(c,t,u)=>vogelDoor(c,t,[1.55,1450,840],[1.7,1480,830],u,{lin:1,mid:()=>{
  kralle(c,KRD[0],KRD[1],KRDH,t,{pose:sin(t*14)>.2?'point':'idle',face:'annoyed',flip:true});ringWaves(c,1380,780,.9,((t-B.vor)%0.5)/.4)}}))
// 4 · «Du versteckst dich hinter der Ecke.» landing: Thomas jumps back behind the wall corner, Wurst stays on the stairs
add(B.du1-.05,B.ecke+.35,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.5,1600,470],[1.62,1640,450],u,'inside',()=>{ST.stairsLights(c,1,1)
  wurstSt(c,t,'curious')
  const h=clamp((t-B.du1-.1)/.35),x=mix(1640,1800,E(h)),hid=h>=1;thomas(c,x,ST.LANDING,SH,t,{pose:hid?'idle':'panic',face:hid?'scared':'surprised',flip:false})
  pillar(c);if(hid)sweat(c,1830,ST.LANDING-SH*.95,.8,t)},{post:()=>kwPill(c,t,B.ecke-.2,B.ecke+.35,'PSST!',1100,860,64,'#2f6ad8')}))
// 5 · Kralle comes UP the stairs … and stops: Wurst sits right in front of him (tension)
add(B.ecke+.35,B.ksieht+.25,(c,t,u)=>cam(c,ST.stairsKind('day'),[.98,1350,640],[1.08,1380,620],u,'inside',()=>{ST.stairsLights(c,1,1)
  wurstSt(c,t,'neutral');drawKralleSt(c,t);thomas(c,1800,ST.LANDING,SH,t,{pose:'idle',face:'scared',flip:false});pillar(c)},{post:(v)=>{
  if(t>B.ksieht-.25){const [tx,ty,s]=v.tr(1);bubble(c,tx+960*s,ty+520*s,'?!',60,(t-B.ksieht+.25)/.3,1,'#ffd23a')}}}))
// 6 · «Kralle sieht dich nicht …» — closer: he pets her (hearts) … «… und geht.»
add(B.ksieht+.25,B.klopf-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.45,1200,740],[1.38,1240,720],u,'inside',()=>{ST.stairsLights(c,1,1)
  wurstSt(c,t);drawKralleSt(c,t)
  const [hx,hy]=ST.stairPt(WK);for(let i=0;i<3;i++)heart(c,hx-20+i*40,hy-SWH-30,.55,(t-B.ksieht-.35-i*.3)/1.1)
  thomas(c,1800,ST.LANDING,SH,t,{pose:'idle',face:t>B.geht?'surprised':'scared',flip:false});pillar(c)}))
// ================================================================= B · VOGEL'S DOOR
const TH=[VO.HALL_SPOT[0],VO.HALL_SPOT[1]]
// 7 · «Du klopfst bei Herrn Vogel.» wide: Thomas knocks, the door opens a crack
add(B.klopf-.05,B.er1-.05,(c,t,u)=>{const op=.35*E((t-B.klopf-1)/.5);vogelDoor(c,t,[.92,1250,820],[.98,1200,830],u,{open:op,vface:'scared',mid:()=>{
  const k=clamp((t-B.klopf)/.6);thomas(c,mix(560,880,E(k)),1400,560,t,{pose:k<1?'walk':(t<B.klopf+1?'point':'idle'),face:'neutral',flip:true});dog(c,mix(380,640,E(k)),1400,157,t,{pose:k<1?'walk':'idle',face:'curious',flip:true})
  if(t>B.klopf+.5&&t<B.klopf+1.1)for(let i=0;i<2;i++)ringWaves(c,1150,760,.8,(t-B.klopf-.5-i*.25)/.35)}})})
// 8 · «Er erpresst Sie auch?» medium on the gap: Vogel peeks, Thomas asks
add(B.er1-.05,B.herr-.05,(c,t,u)=>vogelDoor(c,t,[1.35,1150,860],[1.42,1170,850],u,{open:.35+.2*E((t-B.er1)/.6),vface:'worried',mid:()=>{
  thomas(c,880,1400,560,t,{pose:'shrug',face:sin(t*11)>-.2?'talk':'curious',flip:true})}}))
// 9 · «Herr Vogel zittert. Ja. Ich hab Angst.» close on the peeking Vogel, trembling
add(B.herr-.05,B.oben-.05,(c,t,u)=>{c.save();shakeOn(c,t,1.2);vogelDoor(c,t,[2.0,1290,830],[2.2,1290,820],u,{open:.62,tremble:1,vface:t<B.ja?'scared':'worried',lin:1});c.restore()
 sweat(c,1380,420,1.2,t)})
// 10 · «Oben geht eine Tür auf. Frau Becker.» stairwell: door «3» swings open, Becker looks down
add(B.oben-.05,B.was-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.05,1500,560],[1.2,1800,480],u,'inside',()=>{ST.stairsLights(c,1,1)
  const op=E((t-B.oben-.2)/.7);door3(c,t,op,op<.8?'curious':'worried')},{post:()=>kwPill(c,t,B.frau,B.was-.05,'FRAU BECKER',1250,880,58,'#8a7ab8')}))
// 11 · «Was will der von Ihnen?» she comes down the stairs (camera follows)
add(B.was-.05,B.ich70-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.25,1720,520],[1.3,1560,600],u,'inside',()=>{ST.stairsLights(c,1,1)
  const k=12.9-clamp((t-B.was)/1.4)*5,[x,y]=stairXY(k),bob=Math.abs(sin(t*9))*5;P(c,BECKER,x,y-bob,SH*.97,t,{pose:k>8?'walk':'point',face:'worried',flip:false})},{post:()=>{}}))
// 12 · Vogel (door wide open now): «Ich hab ihm 70.000 zurückgezahlt.» — number big
const trio=(t,o:any={})=>()=>{P(c0,BECKER,470,1400,545,t+1,{pose:o.bpose||'idle',face:o.bface||'worried',flip:true});thomas(c0,880,1400,560,t,{pose:o.tpose||'idle',face:o.tface||'neutral',flip:true});dog(c0,680,1410,157,t,{pose:'idle',face:o.wface||'listening',flip:true})}
let c0:any=null
add(B.ich70-.05,B.und1-.05,(c,t,u)=>{c.save();shakeOn(c,t,hit(t,B.n70,.35,10));vogelDoor(c,t,[1.45,1230,860],[1.55,1240,850],u,{open:.74,vface:'sad',mid:trio(t,{tface:'surprised',bface:'surprised'})});c.restore()
 kwI(c,t,B.n70,B.und1+.3,'70.000 €',1500,300,150,'#eaffb0','#22b14c')})
// 13 · «Und jetzt droht er mir mit meiner Wohnung.» wide trio, Becker shocked
add(B.und1-.05,B.bei-.05,(c,t,u)=>vogelDoor(c,t,[.95,1100,830],[1.02,1120,830],u,{open:.74,vface:'sad',mid:trio(t,{bface:t>B.wohn1?'shocked':'worried',bpose:t>B.wohn1?'panic':'idle',tface:'worried'}),
  post:()=>kwPill(c,t,B.wohn1-.1,B.bei-.05,'DIE WOHNUNG?',1350,300,64)}))
// 14 · Thomas: «Bei mir genauso. Er sagt, ich hätte sie ihm betrunken unterschrieben.» medium on Thomas, then a close
add(B.bei-.05,B.ersagt-.05,(c,t,u)=>vogelDoor(c,t,[1.5,950,880],[1.6,960,870],u,{open:.74,vface:'curious',mid:trio(t,{tpose:'shrug',tface:sin(t*11)>-.2?'talk':'sad',bface:'surprised'}),
  post:()=>kwPill(c,t,B.bei+.4,B.ersagt-.05,'BEI MIR AUCH',1000,150,60,'#2f6ad8')}))
add(B.ersagt-.05,B.brille-.05,(c,t,u)=>{vogelDoor(c,t,[1.9,880,800],[2.05,880,790],u,{open:.74,lin:1,mid:trio(t,{tpose:'idle',tface:t<B.betr?'annoyed':'sad'})})
 kwPill(c,t,B.betr-.05,B.brille-.05,'BETRUNKEN?',900,170,72,'#e5302a')})
// ================================================================= C · VOGEL'S STUDY (the lawyer)
const [DX,DY,DH]=VO.deskSeat() as number[],[AX,AY,AH]=VO.armchairSeat() as number[]
function study(c,t,a,b,u,o:any={}){return cam(c,VO.vogelRoomKind('day'),a,b,u,'inside',()=>{
  const vt=o.vtr?sin(t*40)*2:0;person(c,DX+vt,DY,DH,t,{pose:o.vpose||'idle',face:o.vface||'neutral'},VOGEL);VO.deskFrontV(c,t)
  person(c,AX,AY,AH,t+1,{pose:o.bpose||'idle',face:o.bface||'curious',flip:false},BECKER);VO.armchairFront(c)
  if(!o.noT)thomas(c,640+(o.shake?sin(t*14)*6:0),1400,560,t+2,{pose:o.tpose||'idle',face:o.tface||'curious',flip:true});dog(c,860,1420,157,t,{pose:o.wpose||'idle',face:o.wface||'listening',flip:true})
  o.mid&&o.mid();VO.vogelLights(c,1,1)},{lin:o.lin,post:o.post})}
// 15 · «Herr Vogel schiebt seine Brille hoch.» close: arm up, glint on the glasses
const GL=[DX,DY-DH*.79]
add(B.brille-.05,B.er2-.05,(c,t,u)=>study(c,t,[2.1,1240,860],[2.3,1240,830],u,{lin:1,vpose:t>B.brille+.6&&t<B.brille+1.5?'wave':'idle',vface:'think',mid:()=>{
  if(t>B.brille+1.2)sparkle(c,GL[0]+DH*.2,GL[1]-10,22,(t-B.brille-1.2)/.8)}}))
// 16 · «Er war früher Anwalt.» wide over the diplomas → ANWALT
add(B.er2-.05,B.mom-.05,(c,t,u)=>{c.save();shakeOn(c,t,hit(t,B.anwalt,.35,12));study(c,t,[1.15,1300,700],[1.0,1300,800],u,{vface:'proud'});c.restore()
 kwI(c,t,B.anwalt-.05,B.mom+.1,'ANWALT',1300,250,170,'#ffe07a','#ff9a00')})
// 17 · «Moment. Die Wohnung gehört deiner Frau. Hat sie etwas unterschrieben?» desk medium, Vogel points
add(B.mom-.05,B.nein-.05,(c,t,u)=>study(c,t,[1.45,1150,880],[1.5,1130,870],u,{vpose:t<B.hat?'point':'shrug',vface:t<B.hat?'talk':'curious',tface:'curious',
  post:()=>{kwPill(c,t,B.mom,B.gehoert,'MOMENT.',1400,300,64,'#ffd23a',INK);if(t>B.gehoert){const a=clamp((t-B.gehoert)/.3);c.save();c.globalAlpha=a;paper(c,1560,350,1.05,.06,'WOHNUNG','LENA','Eigentümerin');c.restore()}
   kwPill(c,t,B.hat,B.nein-.05,'UNTERSCHRIFT?',1350,820,56,'#2f6ad8')}}))
// 18 · «Nein.» close on Thomas, shaking his head
add(B.nein-.05,B.dann-.05,(c,t,u)=>study(c,t,[2.2,700,920],[2.3,690,910],u,{lin:1,tface:'neutral',tpose:'idle',shake:1, post:()=>kwPill(c,t,B.nein,B.dann,'NEIN.',1250,380,80,'#e5302a')}))
// 19 · «Dann kann er sie gar nicht nehmen.» wide, everybody relieved, Wurst wags
add(B.dann-.05,B.bank-.05,(c,t,u)=>study(c,t,[.95,1350,830],[1.02,1300,840],u,{vpose:'shrug',vface:'smug',bface:'happy',tface:'happy',wface:'happy',tpose:'wave'}))
// 20 · «Und er ist keine Bank. Er verleiht Geld ohne Vertrag.» Vogel at the desk; bank icon crossed out, VERTRAG crossed out
add(B.bank-.05,B.das-.05,(c,t,u)=>study(c,t,[1.35,1050,840],[1.42,1080,830],u,{vpose:'point',vface:sin(t*11)>-.2?'talk':'annoyed',tface:'surprised',
  post:()=>{const ub=(t-B.bank)/.9;if(t<B.verleiht+.2){bankIcon(c,1550,420,1.2,ub);TX(c,'KEINE BANK',1550,610,56,'#ffffff',INK,560,true)}
   if(t>B.verleiht){const a=clamp((t-B.verleiht)/.3);c.save();c.globalAlpha=a;paper(c,1550,420,1.1,-.05,'VERTRAG','—','');const k=clamp((t-B.vertrag)/.3);if(k>0){L(c,'#e5302a',20,1430,280,1430+240*k,280+300*k)}c.restore()
    TX(c,'KEIN VERTRAG',1550,640,56,'#ffffff',INK,560,true)}}}))
// 21 · «Das ist illegal.» stamp hit
add(B.das-.05,B.wenn-.05,(c,t,u)=>{c.save();shakeOn(c,t,hit(t,B.illegal,.4,16));study(c,t,[1.6,1240,850],[1.7,1240,840],u,{vpose:'point',vface:'annoyed',lin:1,noT:1});c.restore()
 stamp(c,t,B.illegal-.05,B.wenn+.1,'ILLEGAL',1360,300,130)})
// 22 · «Wenn wir drei zur Polizei gehen …» the three determined, Becker gets up
add(B.wenn-.05,B.wache-.05,(c,t,u)=>study(c,t,[1.0,1350,820],[.95,1300,800],u,{vpose:'point',vface:'proud',bface:'proud',tface:'proud',tpose:'point',wface:'proud'}))
// ================================================================= D · POLICE STATION
const [OX,OY]=PO.OFFICER,OH=560*PO.pS(OY),CZ=PO.CITIZENS
function police(c,t,a,b,u,o:any={}){return cam(c,PO.policeKind('day'),a,b,u,'inside',()=>{PO.policeClock(c,10,15)
  const nod=o.nod?Math.max(0,sin((t-o.nod)*9))*7*(t>o.nod&&t<o.nod+1.4?1:0):0
  person(c,OX,OY+nod,OH,t,{pose:o.cpose||'idle',face:o.cface||'neutral'},COP);o.file&&o.file();PO.counterFront(c,t)
  const [o2x,o2y]=PO.OFFICER2;person(c,o2x,o2y,560*PO.pS(o2y),t+1,{pose:'phone',face:'neutral'},COP);PO.deskFrontP(c,t)
  if(!o.noC){P(c,BECKER,CZ[0][0],CZ[0][1],545,t+3,{pose:o.bpose||'idle',face:o.bface||'worried',flip:true})
  P(c,VOGEL,CZ[1][0],CZ[1][1],550,t+4,{pose:o.vpose||'idle',face:o.vface||'neutral',flip:true})
  thomas(c,CZ[2][0],CZ[2][1],560,t+5,{pose:o.tpose||'idle',face:o.tface||'neutral',flip:true});dog(c,1080,1420,157,t,{pose:'idle',face:o.wface||'listening',flip:true})}
  o.mid&&o.mid();PO.policeLights(c,1,1)},{lin:o.lin,post:o.post})}
// 23 · «… Polizeiwache.» wide, the three come in through the door → line up at the counter
add(B.wache-.05,B.ihr-.05,(c,t,u)=>police(c,t,[.92,1250,830],[.98,1300,850],u,{cface:'curious',post:()=>kwPill(c,t,B.wache,B.ihr+.2,'POLIZEIWACHE',1250,140,62,'#2c4f86')}))
// 24 · «Ihr drei erzählt alles.» counter two-shot, everybody talks
add(B.ihr-.05,B.fb-.05,(c,t,u)=>police(c,t,[1.3,1150,900],[1.36,1200,910],u,{bface:sin(t*9)>0?'talk':'worried',vface:sin(t*8+1)>0?'talk':'neutral',tface:sin(t*10+2)>0?'talk':'neutral',bpose:'point',tpose:'shrug',cface:'think'}))
// 25 · «Frau Becker zeigt die Nachrichten von Kralle.» phone insert left of her
add(B.fb-.05,B.hv-.05,(c,t,u)=>police(c,t,[1.5,900,900],[1.55,940,900],u,{bpose:'phone',bface:'worried',cface:'curious',post:()=>phoneMsgs(c,t,t-B.fb-.3,1440,560,1.0)}))
// 26 · «Herr Vogel, die Quittungen.» receipts fan out on the counter
add(B.hv-.05,B.video-.05,(c,t,u)=>police(c,t,[1.4,1120,900],[1.46,1140,890],u,{vpose:'point',vface:'talk',cface:'surprised',
  post:()=>{for(let i=0;i<3;i++){const a=clamp((t-B.quitt+.25-i*.22)/.25);if(a>0){c.save();c.globalAlpha=a;paper(c,1250+i*170,330+i*14,.95,-.12+i*.12,'QUITTUNG','70.000 €','erhalten: K.');c.restore()}}}}))
// 27 · «Und du das Video, auf dem Kralle die 70.000 nachzählt.» phone video insert, counter runs up
add(B.video-.05,B.nickt-.05,(c,t,u)=>police(c,t,[1.45,1380,900],[1.5,1400,890],u,{tpose:'phone',tface:'proud',cface:t>B.n70b?'shocked':'curious',
  post:()=>{const n=Math.round(70000*E((t-B.video-.6)/(B.n70b+.6-B.video-.6))/1000)*1000;phoneVideo(c,t,t-B.video-.2,1300,380,.95,n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €')}}))
// 28 · «Der Polizist nickt.» close on the officer, nod
add(B.nickt-.05,B.kennen-.05,(c,t,u)=>police(c,t,[2.0,1560,860],[2.1,1560,850],u,{lin:1,nod:B.nickt+.5,cface:'neutral',noC:1}))
// 29 · «Den kennen wir schon lange.» the thick file KRALLE thumps onto the counter
add(B.kennen-.05,B.danke-.05,(c,t,u)=>{c.save();shakeOn(c,t,hit(t,B.kennen+.45,.3,9));police(c,t,[1.5,1450,880],[1.55,1460,870],u,{cface:'smug',cpose:'point',tface:'surprised',vface:'surprised',
  file:()=>fileStack(c,1830,975,.9,(t-B.kennen-.2))});c.restore()})
// 30 · «Danke. Wir kümmern uns darum.» wide, relief
add(B.danke-.05,B.donn-.05,(c,t,u)=>police(c,t,[1.05,1250,850],[.96,1300,830],u,{cface:'smile',cpose:'wave',bface:'happy',vface:'smile',tface:'happy',wface:'happy',
  file:()=>fileStack(c,1830,975,.9,9)}))
// ================================================================= E · THURSDAY: Kralle at the flat door (doorNB)
const KX=DO.VIS_X,KY=DO.VIS_Y,KH=800
function doorShot(c,t,a,b,u,o:any={}){const k=o.lin?clamp(u):E(u),op=o.op??1
 const v=view2(c,'doorNB',mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,'inside')
 v.far(()=>{if(op>0)kralle(c,KX,KY,KH,t,{pose:o.kpose||'idle',face:o.kface||'smug',flip:true})})
 DO.doorFront(c,v)
 v.mid(()=>{DO.doorLeaf(c,op);const [tx,ty]=DO.SPOTS.thomas;if(!o.noT)thomas(c,tx,ty,640,t,{pose:o.tpose||'idle',face:o.tface||'neutral',flip:true})
  const [wx,wy]=DO.SPOTS.wurst;dog(c,wx,wy,180,t,{pose:o.wpose||'idle',face:o.wface||'sulky',flip:true})})
 v.front();lookChars(c,'inside');DO.doorLights(c,v,0,op);o.post&&o.post(v);return v}
// 31 · «Donnerstag. Kralle steht wieder vor der Tür.» door swings open
add(B.donn-.05,B.sehe-.05,(c,t,u)=>doorShot(c,t,[.9,1250,840],[1.0,1290,820],u,{op:E((t-B.kr2+.2)/.6),tface:t>B.kr2+.3?'annoyed':'neutral',wface:t>B.kr2+.3?'bark':'neutral',wpose:t>B.kr2+.3&&t<B.kr2+1.2?'bark':'idle',
  post:()=>kwPill(c,t,B.donn,B.sehe-.05,'DONNERSTAG',1300,150,70,'#ffd23a',INK)}))
// 32 · «Ich seh, du arbeitest nicht mehr. Hast wohl aufgegeben, was?» close on Kralle, smug
add(B.sehe-.05,B.morgen-.05,(c,t,u)=>doorShot(c,t,[1.75,1310,780],[1.9,1310,770],u,{lin:1,noT:1,kpose:t>B.hast?'shrug':'point',kface:sin(t*10)>-.2?'smug':'talk'}))
// 33 · «Morgen ist die Wohnung meine.» low push-in, he points into the flat
add(B.morgen-.05,B.sagst-.05,(c,t,u)=>{doorShot(c,t,[1.3,1250,850],[1.45,1280,830],u,{kpose:'point',kface:'sly',tface:'neutral'});kwPill(c,t,B.morgen+.1,B.sagst-.05,'MORGEN',1560,260,70,'#e5302a')})
// 34 · Thomas, calm: «Wir sehen uns morgen.» close, a little smile
add(B.sagst-.05,B.nacht-.05,(c,t,u)=>doorShot(c,t,[1.85,760,920],[2.0,760,930],u,{lin:1,tface:t>B.sagst+1.3?'smile':'neutral',wface:'proud'}))
// ================================================================= F · NIGHT: DRESS REHEARSAL (studioKitchenNB)
const [LX,LY]=KI.LENA_SPOT,LH=640*KI.kS(LY),FL=1420,FH=640*KI.kS(FL),WH=FH*.28,PX=1300,TBY=1300,TBH=640*KI.kS(1300),TBX=1720
// Thomas carries the plate from the stove to the floor in front of the island
const servX=(t)=>mix(1250,1600,E((t-B.serv)/1.0))
// Wurst gag phases
const BITE=B.wurst+.35,FALL=B.wurst+.7,UP=FALL+.8,BEG=UP+.2,LICK=B.leckt+.6
function kitchen(c,t,a,b,u,o:any={}){return cam(c,'studioKitchenNB',a,b,u,'inside',()=>{
  KI.stoveFlames(c,t,1);KI.kitchenSteam(c,t,1)
  P(c,LENA.chef,LX,LY,LH,t,{pose:o.lpose||'point',face:o.lface||'happy',flip:o.lflip??true})
  o.mid&&o.mid()},{lin:o.lin,post:o.post,pre:(v)=>{v.far(()=>KI.kitchenLights(c,.9))}})}
// 35 · «In der Nacht. Generalprobe.» wide, push-in, flames + steam
add(B.nacht-.05,B.lena-.05,(c,t,u)=>{kitchen(c,t,[.9,1300,840],[1.0,1250,860],u,{lface:'think',mid:()=>{thomas(c,1600,FL,FH,t,{pose:'idle',face:'smile',flip:false});dog(c,1880,FL+10,WH,t,{pose:'idle',face:'curious',flip:false})},
  post:()=>{kwPill(c,t,B.probe,B.lena,'GENERALPROBE',1250,880,64,'#ffd23a',INK)}})})
// 36 · «Lena kocht ihr Hauptgericht.» medium at the stove, she tosses the pan
add(B.lena-.05,B.serv-.05,(c,t,u)=>kitchen(c,t,[1.5,820,880],[1.6,840,870],u,{lface:sin(t*4)>0?'proud':'happy',lpose:sin(t*6)>0?'point':'wave',mid:()=>{steam(c,790,950,60,t,1);light(c,700,950,220,'#ffb040',.25+.1*sin(t*13))}}))
// 37 · «Du servierst.» Thomas carries the plate, sets it down for Wurst
add(B.serv-.05,B.wurst-.05,(c,t,u)=>kitchen(c,t,[1.05,1350,950],[1.12,1400,960],u,{lface:'proud',lpose:'idle',mid:()=>{
  const x=servX(t),down=t>B.serv+1.0;thomas(c,x,FL,FH,t,{pose:down?'idle':'walk',face:'proud',flip:true})
  if(!down)plate(c,x+FH*.16,FL-FH*.5,.9,1,0,t);else plate(c,PX,FL+6,.9,1,0,t);steam(c,down?PX:x+FH*.16,down?FL-20:FL-FH*.5-20,26,t,.8)
  const wk=clamp((t-B.serv-.4)/1.0);dog(c,mix(1950,PX+120,E(wk)),FL+10,WH,t,{pose:wk<1?'run':'idle',face:'happy',flip:false})}}))
// 38 · «Wurst darf probieren.» → bite, falls on her back, paws up … pause … gets up, begs, 10/10
function dogGag(c,t){const x=PX-100
 if(t<FALL){const b=t>BITE;dog(c,x,FL+10,WH,t,{pose:'idle',face:b?'happy':'curious',flip:false});if(b&&t<FALL)bubble0(c,t)}
 else if(t<UP){const a=PI*E((t-FALL)/.22);dogRot(c,x,FL+10,WH,t,a,{pose:'idle',face:t<FALL+.3?'surprised':'dizzy',flip:false})}
 else{const a=PI*(1-E((t-UP)/.2));if(a>.01)dogRot(c,x,FL+10,WH,t,a,{pose:'idle',face:'happy',flip:false});else{const hop=t>BEG?Math.abs(sin((t-BEG)*9))*16:0;dog(c,x,FL+10-hop,WH,t,{pose:t>BEG?'bark':'idle',face:t>BEG?'happy':'surprised',flip:false})}}}
function bubble0(c,t){}
add(B.wurst-.05,LICK,(c,t,u)=>kitchen(c,t,[1.45,1430,1130],[1.52,1420,1140],u,{lin:1,lpose:'idle',lface:t>FALL+.2&&t<UP?'shocked':'happy',mid:()=>{
  thomas(c,TBX,TBY,TBH,t+1,{pose:t>BEG?'wave':'idle',face:t>FALL+.2&&t<UP?'scared':(t>BEG?'laugh':'smile'),flip:false})
  plate(c,PX,FL+6,.9,t<BITE?1:.75,0,t);dogGag(c,t)},post:(v)=>{const [tx,ty,s]=v.tr(1)
  if(t>FALL+.35&&t<UP)bubble(c,tx+(PX-100)*s+120,ty+(FL-WH)*s-60,'…',60,(t-FALL-.35)/.3,-1)
  if(t>BEG){card(c,tx+(TBX+TBH*.5)*s,ty+(TBY-TBH*.62)*s,.9,t-BEG);if(t>BEG+.1)bubble(c,tx+(PX-100)*s-150,ty+(FL-WH)*s-80,'WAU!',54,(t-BEG-.1)/.3,1,'#ffd23a')}}}))
// 39 · «Sie leckt den Teller so sauber …» close on the floor: licking, the plate starts to SHINE
add(LICK,B.p70-.05,(c,t,u)=>kitchen(c,t,[2.3,1400,1220],[2.45,1390,1230],u,{lin:1,lpose:'idle',mid:()=>{
  const sh=E((t-B.leckt-.5)/2.2),lick=Math.abs(sin(t*10));plate(c,PX,FL+6,.9,Math.max(0,.6-sh*.8),sh,t)
  dog(c,PX-100,FL+10+lick*4,WH,t,{pose:'idle',face:'happy',flip:false})
  if(sh>.3){for(let i=0;i<3;i++)sparkle(c,PX-150+i*45,FL+14,34,((t-B.leckt-1.2)*.9+i*.33)%1)}},post:(v)=>{
  kwPill(c,t,B.leckt+1.8,B.p70-.05,'BLITZSAUBER!',1300,240,64,'#2f6ad8')}}))
// 40 · «70 Prozent.» wide; Lena laughs, high-five, hit
add(B.p70-.05,B.q-.05,(c,t,u)=>{c.save();shakeOn(c,t,hit(t,B.p70,.35,12));kitchen(c,t,[1.05,1450,950],[.98,1400,930],u,{lpose:'wave',lface:'laugh',lflip:false,mid:()=>{
  thomas(c,1600,FL,FH,t,{pose:'wave',face:'laugh',flip:true});plate(c,PX,FL+6,.9,0,1,t);dog(c,PX-100,FL+10-Math.abs(sin(t*8))*10,WH,t,{pose:'bark',face:'happy',flip:false})
  heart(c,(LX+1600)/2,LY-LH*1.05,.9,(t-B.p70-.1)/1.3)}});c.restore()
 kwI(c,t,B.p70,B.q+.1,'70 %',1300,280,190,'#eaffb0','#22b14c')})
// ================================================================= G · QUESTION 3 (big 2-line text over a slow push-in; music pause keeps moving)
add(B.q-.05,B.t1+.01,(c,t,u)=>{kitchen(c,t,[1.0,1150,860],[1.35,950,880],u,{lin:1,lpose:'point',lface:'think',mid:()=>{
  thomas(c,1600,FL,FH,t,{pose:'idle',face:'think',flip:true});dog(c,PX-100,FL+10,WH,t,{pose:'idle',face:'sleepy',flip:false})}})
 c.save();c.globalAlpha=.45*E((t-B.q)/.4);c.fillStyle='#0a0614';c.fillRect(0,0,1920,1080);c.restore();vignette(c,.6)
 const a=E((t-B.q)/.35),a2=E((t-B.q-.55)/.35),f=1+.02*(t-B.q)
 fat(c,'Was würdest du kochen,',960,450,104,'#ffffff',a,(.9+.1*a)*f);fat(c,'wenn alles auf dem Spiel steht?',960,600,96,'#ffd23a',a2,(.9+.1*a2)*f)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){c0=c;let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();c.fillStyle='#1a1018';c.fillRect(0,0,1920,1080);s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:199.6,t1:286.5,draw}
