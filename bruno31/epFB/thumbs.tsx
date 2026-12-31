// epFB — 5 thumbnails (1920×1080) for «VERLETZT IN DER LETZTEN MINUTE – UND DU MUSST DEN ELFMETER SCHIESSEN!»
// Style after Kuzya's YouTube references: one big emotional face, 1–3 huge CAPS words with fat outline, saturated colours,
// one clear object (ball / knee / goal), ✓ / ✗ marks, number badge. Core characters through brunoKit/kitMan only.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {wurst} from '../core/actors'
import {shadow} from '../core/style'
import {view2,light,PI,sin,cos} from '../epMIL/kit'
import {crowdP} from '../epMIL/people'
import {brunoKit,kitMan,KIT_KEEPER,KIT_HOME,KIT_COACH,ball,whistle} from './fit'
import * as SN from './loc/stadiumNightFB'
import * as FS from './loc/finalStadiumFB'
const F='Montserrat, sans-serif',INK='#211424',W=1920,H=1080
const COL={w:['#ffffff','#f2f2f8','#c9cde8'],y:['#fff37a','#ffc21a','#ff9a00'],g:['#d8ff5a','#7cf03a','#22b14c'],r:['#ff8a6a','#ff3b3b','#d4001f'],c:['#c8fbff','#3fe3ff','#0a9bd6']}
// fat italic CAPS with black outline + gradient + gloss
function fat(c,s,x,y,n,k,rot=-.035,align:CanvasTextAlign='left'){const g0=COL[k];c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.2,1,0,0);c.scale(.92,1)
 c.font='900 '+n+'px '+F;c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round'
 c.fillStyle='#0b0710';c.strokeStyle='#0b0710';c.lineWidth=n*.4;c.strokeText(s,n*.06,n*.09);c.fillText(s,n*.06,n*.09)
 c.lineWidth=n*.3;c.strokeStyle='#120c18';c.strokeText(s,0,0)
 const g=c.createLinearGradient(0,-n*.75,0,0);g.addColorStop(0,g0[0]);g.addColorStop(.5,g0[1]);g.addColorStop(1,g0[2])
 c.fillStyle=g;c.fillText(s,0,0);c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.rect(-3000,-n*.78,6000,n*.2);c.clip();c.fillText(s,0,0);c.restore()}
// red/yellow pill badge
function badge(c,s,x,y,n,bg='#e8132b',fg='#fff',rot=-.04){c.save();c.translate(x,y);c.rotate(rot);c.font='900 '+n+'px '+F;const w=c.measureText(s).width+n*1.1,h=n*1.45
 c.beginPath();c.roundRect(-w/2+8,-h/2+10,w,h,h*.3);c.fillStyle='#0b0710';c.fill()
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,h*.3);c.fillStyle=bg;c.fill();c.lineWidth=n*.12;c.strokeStyle='#0b0710';c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(s,0,n*.05);c.restore()}
// curved arrow
function arrow(c,sx,sy,ax,ay,bend=1,col='#ffd23f'){const mx=(sx+ax)/2+bend*140,my=(sy+ay)/2-bend*60,ang=Math.atan2(ay-my,ax-mx)
 for(const [w,cc] of [[30,'#0b0710'],[14,col]] as const){c.save();c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=cc
  c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(mx,my,ax,ay);c.stroke()
  c.beginPath();c.moveTo(ax-60*Math.cos(ang-.5),ay-60*Math.sin(ang-.5));c.lineTo(ax,ay);c.lineTo(ax-60*Math.cos(ang+.5),ay-60*Math.sin(ang+.5));c.stroke();c.restore()}}
function check(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.lineJoin='round'
 for(const [w,cc] of [[70,'#0b0710'],[44,'#36e05a']] as const){c.lineWidth=w;c.strokeStyle=cc;c.beginPath();c.moveTo(-90,0);c.lineTo(-25,70);c.lineTo(110,-110);c.stroke()}c.restore()}
function cross(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round'
 for(const [w,cc] of [[70,'#0b0710'],[44,'#ff2b2b']] as const){c.lineWidth=w;c.strokeStyle=cc;c.beginPath();c.moveTo(-85,-85);c.lineTo(85,85);c.moveTo(85,-85);c.lineTo(-85,85);c.stroke()}c.restore()}
// pain burst at a point
function pain(c,x,y,s){c.save();light(c,x,y,200*s,'#ff3a2a',.85);c.lineCap='round'
 for(let k=0;k<10;k++){const an=k/10*2*PI+.2,r0=55*s,r1=(k%2?130:165)*s
  for(const [w,cc] of [[20*s,'#0b0710'],[10*s,'#ff2b2b']] as const){c.lineWidth=w;c.strokeStyle=cc;c.beginPath();c.moveTo(x+cos(an)*r0,y+sin(an)*r0);c.lineTo(x+cos(an)*r1,y+sin(an)*r1);c.stroke()}}c.restore()}
function bandage(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.roundRect(-48,-30,96,60,16);c.fillStyle='#f6f1e6';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.strokeStyle='#d9cfbd';c.lineWidth=4;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(-44,k*14);c.lineTo(44,k*14+6);c.stroke()}
 c.fillStyle='#e8132b';c.fillRect(-9,-22,18,44);c.fillRect(-22,-9,44,18);c.restore()}
function sweat(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,-40);c.quadraticCurveTo(28,0,0,26);c.quadraticCurveTo(-28,0,0,-40);c.fillStyle='#7fd4ff';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()}
function vign(c,a=.6,col='8,4,16'){const g=c.createRadialGradient(960,560,420,960,560,1200);g.addColorStop(0,'#00000000');g.addColorStop(1,'rgba('+col+','+a+')');c.fillStyle=g;c.fillRect(0,0,W,H)}
function saturate(c,k){const o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d')!.drawImage(c.canvas,0,0);c.save();c.filter='saturate('+k+') contrast(1.08)';c.drawImage(o,0,0);c.restore()}
// stadium background: final, night, scoreboard 4:4 90+4
let NOBOARD=false
function stadium(c,Z,fx,fy,goal=false,keeper:any=null,blur=0){const v=view2(c,'finalStadiumFB',Z,fx,fy,blur)
 if(!NOBOARD)v.far(()=>FS.scoreboardFB(c,4,4,'90+4',9))
 v.mid(()=>{if(goal)SN.goalFB(c,0);if(keeper){const y=890,h=640*SN.fbS(y);shadow(c,1300,y,h*.24);keeperG(c,1300,y,h,.4,keeper)}})
 v.front();SN.floodPass(c,v,1,0);return v}
function keeperG(c,x,y,h,t,o){const o2=document.createElement('canvas');o2.width=W;o2.height=H;const q=o2.getContext('2d',{willReadFrequently:true})!
 q.setTransform(c.getTransform());kitMan(q,'drafter2',x,y,h,t,o,KIT_KEEPER);q.setTransform(1,0,0,1,0,0)
 const m=c.getTransform(),sx=m.a*x+m.e,sy=m.d*y+m.f,sh=h*m.d,top=Math.max(0,Math.floor(sy-sh*.66)),bot=Math.min(H,Math.ceil(sy-sh*.1)),x0=Math.max(0,Math.floor(sx-sh*.8)),x1=Math.min(W,Math.ceil(sx+sh*.8))
 const im=q.getImageData(x0,top,x1-x0,bot-top),d=im.data
 for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const R=d[i],G=d[i+1],Bb=d[i+2];if(R>190&&G>130&&Bb>90&&R>Bb+35&&R>G){const L=(R+G+Bb)/600;d[i]=255*L;d[i+1]=120*L;d[i+2]=20*L}}
 q.putImageData(im,x0,top);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(o2,0,0);c.restore()}
// big keeper in screen space: arms wide (shrug), serious face, gloves on the outermost hand pixels
function keeperBig(c,x,y,h,pose,face='annoyed'){const o2=document.createElement('canvas');o2.width=W;o2.height=H;const q=o2.getContext('2d',{willReadFrequently:true})!
 shadow(q,x,y,h*.24);kitMan(q,'drafter2',x,y,h,.4,{pose,face},KIT_KEEPER)
 const y0=Math.floor(y-h*.8),y1=Math.floor(y-h*.3),im=q.getImageData(0,y0,W,y1-y0).data;let L=[W,0],R=[0,0]
 for(let yy=0;yy<y1-y0;yy++)for(let xx=0;xx<W;xx++){if(im[(yy*W+xx)*4+3]>200){if(xx<L[0])L=[xx,yy+y0];if(xx>R[0])R=[xx,yy+y0]}}
 c.drawImage(o2,0,0)
 for(const [gx,gy,d] of [[L[0],L[1],-1],[R[0],R[1],1]] as const){c.save();c.translate(gx-d*h*.035,gy);c.lineJoin='round'
  c.beginPath();c.roundRect(-h*.05,-h*.06,h*.1,h*.12,h*.03);c.fillStyle='#f4f4f4';c.fill();c.lineWidth=h*.012;c.strokeStyle=INK;c.stroke()
  c.fillStyle='#ff7a1a';c.fillRect(-h*.05,h*.02,h*.1,h*.035);c.strokeRect(-h*.05,h*.02,h*.1,h*.035)
  for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(k*h*.025,-h*.06);c.lineTo(k*h*.025,-h*.02);c.lineWidth=h*.006;c.stroke()}c.restore()}}
const B=(c,x,y,h,o)=>{shadow(c,x,y,h*.26);brunoKit(c,x,y,h,.3,o)}

// knee zoom circle (thumb ref: zoom insets): Bruno drawn big inside a clipped circle, knee at the centre
function zoomKnee(c,x,y,r,lx,ly){ c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();const g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,'#3fae4a');g.addColorStop(1,'#2a8a3a');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 const h=2300;brunoKit(c,x-h*.035,y+h*.093,h,.3,{pose:'idle',face:'scared'});pain(c,x+20,y,.9);bandage(c,x+20,y,2.2,.15);c.restore()
 c.save();c.lineWidth=26;c.strokeStyle='#0b0710';c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke();c.lineWidth=12;c.strokeStyle='#ffffff';c.stroke();c.restore()}
// giant LED scoreboard (screen space)
function bigBoard(c,x,y,w){const h=w*.42;c.save();c.lineJoin='round';c.beginPath();c.roundRect(x-w/2+10,y+14,w,h,30);c.fillStyle='#0b0710';c.fill()
 c.beginPath();c.roundRect(x-w/2,y,w,h,30);c.fillStyle='#10131f';c.fill();c.lineWidth=14;c.strokeStyle='#0b0710';c.stroke()
 c.font='900 '+(w*.07)+'px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#9fc3ff';c.fillText('BLITZ',x-w*.3,y+h*.2);c.fillStyle='#ff6a6a';c.fillText('ADLER',x+w*.3,y+h*.2)
 c.shadowColor='#ffd23f';c.shadowBlur=40;c.font='900 '+(w*.24)+'px '+F;c.fillStyle='#ffd23f';c.fillText('4:4',x,y+h*.52);c.shadowColor='#ff3b3b';c.font='900 '+(w*.09)+'px '+F;c.fillStyle='#ff5a4a';c.fillText("90+4'",x,y+h*.85);c.restore()}
// crutch from the armpit (ax,ay) to the floor (fx,fy)
function crutch(c,ax,ay,fx,fy,s){const an=Math.atan2(fy-ay,fx-ax),L=Math.hypot(fx-ax,fy-ay);c.save();c.translate(ax,ay);c.rotate(an-PI/2);c.lineJoin='round'
 const R2=(x,y,w,h,f,r=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();c.lineWidth=7*s;c.strokeStyle=INK;c.stroke()}
 R2(-14*s,10*s,10*s,L*.75,'#c9ced9');R2(4*s,10*s,10*s,L*.75,'#c9ced9');R2(-6*s,L*.7,12*s,L*.3,'#aeb4c2');R2(-30*s,-6*s,60*s,22*s,'#3a4152',10);R2(-20*s,L*.42,40*s,14*s,'#3a4152',6);R2(-11*s,L-12*s,22*s,22*s,'#22232a',8);c.restore()}
// speech bubble (white, ink), tail to (tx,ty)
function shout(c,s,x,y,n,tx,ty,col='#e8132b'){c.save();c.font='900 italic '+n+'px '+F;const w=c.measureText(s).width+n*1.0,h=n*1.5;c.lineJoin='round'
 c.beginPath();c.moveTo(x-n*.5,y+h/2-6);c.lineTo(tx,ty);c.lineTo(x+n*.5,y+h/2-6);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=12;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.45);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(x-n*.5+8,y+h/2-14);c.lineTo(tx,ty);c.lineTo(x+n*.5-8,y+h/2-14);c.fill()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y+n*.04);c.restore()}
// glowing ECG line across the frame
function ecg(c,y,a=1){c.save();c.globalAlpha=a;c.lineJoin='round';c.lineCap='round';const P:number[][]=[];for(let x=-20;x<=W+20;x+=8){const u=((x+120)%640)/640;let d=0;if(u>.40&&u<.44)d=-.3;else if(u>.44&&u<.47)d=1;else if(u>.47&&u<.5)d=-.55;else if(u>.56&&u<.62)d=.18*sin((u-.56)/.06*PI);P.push([x,y-d*170])}
 for(const [w,cc,b] of [[26,'#0b0710',0],[12,'#ff3b4a',30],[4,'#ffd0d4',0]] as const){c.shadowColor='#ff3b4a';c.shadowBlur=b;c.lineWidth=w;c.strokeStyle=cc;c.beginPath();P.forEach(([x,yy],i)=>i?c.lineTo(x,yy):c.moveTo(x,yy));c.stroke()}c.restore()}
const NEW=[
 (c)=>{ // 6 · v2: big scared face, zoom circle on the knee (red glow, bolder ring), keeper in the goal, rim light
  NOBOARD=true;const v=stadium(c,1.5,1300,820,true,null,4);NOBOARD=false;const [tx,ty,sc]=v.tr(1),gy=890;keeperBig(c,tx+1300*sc,ty+gy*sc,640*SN.fbS(gy)*sc,'shrug')
  ball(c,tx+SN.SPOT.x*sc,ty+(SN.SPOT.y-14)*sc,16*sc,.3)
  light(c,480,600,900,'#ffd9a0',.4);light(c,140,500,500,'#9fd0ff',.35)
  B(c,470,1900,1650,{pose:'idle',face:'scared'});sweat(c,215,420,1.2);sweat(c,745,330,1.05)
  light(c,1470,600,420,'#ff2a2a',.55)
  zoomKnee(c,1470,600,280,0,0)
  badge(c,'AUTSCH!',1690,330,52,'#e8132b','#fff',.06)
  fat(c,"90+4'",870,170,150,'y',-.03)
  fat(c,'KNIE KAPUTT!',1010,1040,130,'w',-.03)
  vign(c,.55);saturate(c,1.3)},
 (c)=>{ // 7 · giant scoreboard 4:4 · 90+4, Bruno small and alone limping to the spot
  const v=stadium(c,1.25,1300,820,true,null,2);const [tx,ty,sc]=v.tr(1),gy=890;keeperBig(c,tx+1300*sc,ty+gy*sc,640*SN.fbS(gy)*sc,'shrug')
  bigBoard(c,960,40,760)
  light(c,820,780,500,'#fff1c0',.4)
  c.save();c.translate(760,1050);c.rotate(.07);B(c,0,0,640,{pose:'walk',face:'scared'});c.restore();bandage(c,800,990,.7,.2);pain(c,800,990,.6)
  ball(c,1130,1000,40,.3)
  fat(c,'DU SCHIESST.',1480,1000,120,'w',-.03,'center')
  vign(c,.5);saturate(c,1.3)},
 (c)=>{ // 8 · on crutches to the penalty spot
  const v=stadium(c,1.5,1300,820,true,null,1);const [tx,ty,sc]=v.tr(1),gy=890;keeperBig(c,tx+1300*sc,ty+gy*sc,640*SN.fbS(gy)*sc,'shrug')
  light(c,560,700,700,'#ffe6a8',.35)
  const bx=560,by=1050,h=960;crutch(c,bx+h*.2,by-h*.6,bx+h*.36,by,1.3)
  c.save();c.translate(bx,by);c.rotate(.05);B(c,0,0,h,{pose:'idle',face:'scared'});c.restore()
  crutch(c,bx-h*.2,by-h*.6,bx-h*.34,by,1.3)
  bandage(c,bx+50,by-90,1.0,.2);sweat(c,440,330,1.1);sweat(c,760,345,.95)
  ball(c,1030,880,50,.4)
  fat(c,'ELFMETER',1000,200,130,'w',-.03);fat(c,'MIT KRÜCKEN?!',960,350,108,'y',-.03)
  vign(c,.5);saturate(c,1.3)},
 (c)=>{ // 9 · the coach screams NEIN!, Bruno takes the ball anyway
  stadium(c,1.4,1300,820,true,null,3)
  light(c,1200,600,700,'#ffe6a8',.4)
  shadow(c,380,1150,120);kitMan(c,'officer',380,1150,1050,.3,{pose:'point',face:'annoyed'},KIT_COACH);whistle(c,380,1150-1050*.54,1050/400)
  B(c,1250,1100,960,{pose:'idle',face:'scared',flip:true});ball(c,1500,1060,62,.2)
  bandage(c,1235,1010,1.0,-.15)
  shout(c,'NEIN!',520,170,110,440,400)
  fat(c,'TROTZDEM!',1100,165,135,'y',-.03)
  vign(c,.5);saturate(c,1.3)},
 (c)=>{ // 10 · v3: heartbeat — dark red; Bruno left of centre, the keeper waiting in the goal on the right, ECG, ball in front
  NOBOARD=true;const v=stadium(c,1.4,1020,860,true,null,4);NOBOARD=false;const [tx,ty,sc]=v.tr(1),gy=890,kx=tx+1300*sc,ky=ty+gy*sc
  c.save();c.globalCompositeOperation='multiply';c.fillStyle='#7a2a38';c.fillRect(0,0,W,H);c.restore()
  light(c,kx,ky-200,360,'#ffffff',.22);keeperBig(c,kx,ky,640*SN.fbS(gy)*sc,'shrug')
  ecg(c,700,.95)
  light(c,700,560,700,'#ffd9a0',.38);light(c,260,600,420,'#ff3b4a',.45);light(c,1140,600,420,'#ff3b4a',.45)
  B(c,700,1900,1650,{pose:'idle',face:'scared'});sweat(c,965,330,1.2);sweat(c,445,420,1)
  ball(c,1330,960,90,.2);light(c,1330,960,230,'#ffffff',.25)
  fat(c,'LETZTER SCHUSS.',960,180,140,'w',-.03,'center')
  vign(c,.7,'40,0,8');saturate(c,1.2)},
]
let KP='shrug'
const DRAW=[
 (c)=>{ // 1 · KNIE KAPUTT — v4: Bruno full body (bandage + feet visible), limping, tilted, scared; keeper ON the goal line, arms wide, gloves
  const v=stadium(c,1.5,1300,820,true,null,1)
  const [tx,ty,sc]=v.tr(1),gy=890;keeperBig(c,tx+1300*sc,ty+gy*sc,640*SN.fbS(gy)*sc,'shrug')
  light(c,560,700,700,'#ffe6a8',.35)
  c.save();c.translate(560,1035);c.rotate(.07);B(c,0,0,950,{pose:'walk',face:'scared'});c.restore()
  pain(c,620,946,.9);bandage(c,620,946,1.0,.2);sweat(c,440,330,1.1);sweat(c,760,345,.95)
  ball(c,965,860,48,.4);light(c,965,860,170,'#ffffff',.35)
  fat(c,"90+4'",1380,190,140,'y')
  fat(c,'KNIE KAPUTT!',960,1035,128,'w',-.03)
  badge(c,'UND DU SCHIESST?!',1560,820,58,'#ffd23f','#0b0710',-.03)
  vign(c,.5);saturate(c,1.3)},
 (c)=>{ // 2 · ELFMETER?! — big scared face left, laughing keeper in the goal right
  stadium(c,1.35,1300,860,true,{pose:'wave',face:'laugh'},2)
  light(c,500,600,800,'#ffd9a0',.35)
  B(c,470,1900,1650,{pose:'idle',face:'scared'})
  sweat(c,260,250,1.5);sweat(c,700,300,1.1)
  fat(c,'ELFMETER?!',820,210,180,'w',-.03)
  badge(c,'MIT KAPUTTEM KNIE',1360,800,66)
  ball(c,1300,960,60,.2)
  vign(c,.6);saturate(c,1.3)},
 (c)=>{ // 3 · 1 SCHUSS — ✓ TOR = SIEG / ✗ KEIN TOR, Bruno in the middle
  stadium(c,1.15,1300,840,true,null,3)
  c.save();c.globalAlpha=.25;c.fillStyle='#36e05a';c.fillRect(0,0,W/2,H);c.fillStyle='#ff2b2b';c.fillRect(W/2,0,W/2,H);c.restore()
  light(c,960,650,700,'#fff1c0',.4)
  B(c,960,1760,1500,{pose:'idle',face:'worried'})
  check(c,260,560,1.3);cross(c,1660,560,1.2)
  fat(c,'TOR',150,860,150,'g',-.03);fat(c,'KEIN TOR',1380,860,120,'r',-.03)
  fat(c,'1 SCHUSS.',960,190,170,'y',-.03,'center')
  sweat(c,1150,330,1.2)
  vign(c,.5);saturate(c,1.3)},
 (c)=>{ // 4 · ALLE LACHEN — the stand laughs and points, Bruno alone with the bandage
  stadium(c,1.5,1300,780,false,null,4)
  for(let i=0;i<9;i++){const x=-60+i*250,y=1250+(i%2)*40;crowdP(c,x,y,700,.2+i*.3,i,{pose:'point',face:i%2?'laugh':'grin',flip:x>960})}
  light(c,960,600,600,'#fff1c0',.45)
  B(c,960,1180,920,{pose:'idle',face:'stunned'})
  bandage(c,995,1085,1.0,-.1)
  fat(c,'ALLE LACHEN.',960,200,170,'w',-.03,'center')
  badge(c,'NOCH…',1560,380,80,'#ffd23f','#0b0710',-.03)
  vign(c,.55);saturate(c,1.3)},
 (c)=>{ // 5 · ICH SCHIESSE! — Bruno points at the ball, determined; Wurst on the field barks
  stadium(c,1.2,1300,820,true,{pose:'idle',face:'smug'},2)
  light(c,700,600,800,'#ffd36a',.5)
  B(c,620,1650,1400,{pose:'point',face:'proud'})
  ball(c,1230,900,90,.3);light(c,1230,900,230,'#ffffff',.4)
  shadow(c,1640,1040,60);wurst(c,1640,1040,230,.4,{pose:'bark',flip:true})
  fat(c,'ICH',1060,230,180,'y');fat(c,'SCHIESSE!',1060,420,170,'y')
  badge(c,'90+4 · 4:4',1500,560,60,'#1f56c8')
  vign(c,.5);saturate(c,1.3)},
];DRAW.push(...NEW)

// ---- 31.12: 10 variants of the red heartbeat thumb (#10) with extra text + click hook
function redBase(c,kp='shrug',face='scared'){NOBOARD=true;const v=stadium(c,1.4,1020,860,true,null,4);NOBOARD=false;const [tx,ty,sc]=v.tr(1),gy=890,kx=tx+1300*sc,ky=ty+gy*sc
 c.save();c.globalCompositeOperation='multiply';c.fillStyle='#7a2a38';c.fillRect(0,0,W,H);c.restore()
 light(c,kx,ky-200,360,'#ffffff',.22);keeperBig(c,kx,ky,640*SN.fbS(gy)*sc,kp)
 ecg(c,700,.95)
 light(c,700,560,700,'#ffd9a0',.38);light(c,260,600,420,'#ff3b4a',.45);light(c,1140,600,420,'#ff3b4a',.45)
 B(c,700,1900,1650,{pose:'idle',face});sweat(c,965,330,1.2);sweat(c,445,420,1)
 ball(c,1330,960,90,.2);light(c,1330,960,230,'#ffffff',.25)}
const redEnd=(c)=>{vign(c,.7,'40,0,8');saturate(c,1.2)}
const RED=[
 (c)=>{redBase(c);fat(c,'LETZTER SCHUSS.',960,180,140,'w',-.03,'center');badge(c,'MIT KAPUTTEM KNIE?!',1480,430,62,'#ffd23f','#0b0710',-.04);redEnd(c)},
 (c)=>{redBase(c);fat(c,'TRIFFT ER?',960,190,170,'y',-.03,'center');badge(c,'4:4 · 90+4\'',1500,440,66,'#e8132b');redEnd(c)},
 (c)=>{redBase(c);fat(c,'90+4\'',1500,260,190,'y',-.04,'center');fat(c,'ER MUSS SCHIESSEN.',960,1000,110,'w',-.02,'center');redEnd(c)},
 (c)=>{redBase(c);fat(c,'1 SCHUSS.',1430,230,160,'w',-.04,'center');check(c,1260,470,.75);cross(c,1620,470,.75);fat(c,'ALLES ODER NICHTS',960,1010,100,'y',-.02,'center');redEnd(c)},
 (c)=>{redBase(c);fat(c,'KEINER',1450,200,150,'w',-.04,'center');fat(c,'GLAUBT AN IHN',1450,360,105,'r',-.04,'center');badge(c,'BIS ZUM SCHLUSS!',1450,520,56,'#ffd23f','#0b0710',-.04);redEnd(c)},
 (c)=>{redBase(c);fat(c,'50.000 SCHAUEN ZU',960,180,125,'w',-.03,'center');badge(c,'…UND ER IST VERLETZT',1470,430,58,'#e8132b');redEnd(c)},
 (c)=>{redBase(c);fat(c,'SEIN HERZ RAST…',960,180,135,'r',-.03,'center');badge(c,'PULS 180',1480,430,74,'#e8132b');redEnd(c)},
 (c)=>{redBase(c);fat(c,'TOR',1220,240,170,'g',-.05,'center');fat(c,'ODER',1430,390,90,'w',-.05,'center');fat(c,'BLAMAGE?',1390,540,140,'r',-.05,'center');redEnd(c)},
 (c)=>{redBase(c);fat(c,'LETZTER SCHUSS.',960,180,140,'w',-.03,'center');fat(c,'DAS ENDE IST VERRÜCKT!',960,1010,100,'y',-.02,'center');redEnd(c)},
 (c)=>{redBase(c,'shrug','worried');fat(c,'WAS WÄRE, WENN…',960,170,120,'y',-.03,'center');fat(c,'DU DEN LETZTEN',1380,360,84,'w',-.04,'center');fat(c,'ELFMETER SCHIESST?',1360,480,84,'w',-.04,'center');redEnd(c)},
]

// 31.12 v2 of «50.000 SCHAUEN ZU»: text BEHIND Bruno (he overlaps it a bit), serious bigger keeper, badge low-right
function red50(c,kp,kface,kk,layout){NOBOARD=true;const v=stadium(c,1.4,1020,860,true,null,4);NOBOARD=false;const [tx,ty,sc]=v.tr(1),gy=890,kx=tx+1300*sc,ky=ty+gy*sc
 c.save();c.globalCompositeOperation='multiply';c.fillStyle='#7a2a38';c.fillRect(0,0,W,H);c.restore()
 light(c,kx,ky-260,420,'#ffffff',.3);keeperBig(c,kx,ky,640*SN.fbS(gy)*sc*kk,kp,kface)
 ecg(c,700,.95)
 light(c,700,560,700,'#ffd9a0',.38);light(c,260,600,420,'#ff3b4a',.45)
 if(layout===0){fat(c,'50.000',650,200,220,'y',-.04,'center');fat(c,'SCHAUEN ZU',690,335,118,'w',-.04,'center')}
 else {fat(c,'50.000 SCHAUEN ZU',880,320,150,'w',-.03,'center')}
 B(c,700,1900,1650,{pose:'idle',face:'scared'});sweat(c,985,470,1.2);sweat(c,430,480,1)
 ball(c,1330,960,90,.2);light(c,1330,960,230,'#ffffff',.25)
 badge(c,'…UND ER IST VERLETZT',1520,800,60,'#e8132b','#fff',-.04)
 vign(c,.7,'40,0,8');saturate(c,1.2)}
RED.push((c)=>red50(c,'shrug','angry',1.6,0),(c)=>red50(c,'shrug','angry',1.6,1))
const V=()=>{const f0=useCurrentFrame(),f=f0,r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,W,H);(f>=100?RED[f-100]:DRAW[f])(c)},[f]);return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><Composition id="ThumbsFB" component={V} durationInFrames={112} fps={30} width={W} height={H}/>)
