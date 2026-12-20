// 3 thumbnails (1920×1080) for "1 € pro Sekunde" — style: big first-person quote (white line + orange line, heavy italic,
// thick black outline, ends with a period), big expressive Bruno, a reacting second character, pink hand-note with arrow,
// warm/neon cinematic light. Core characters + episode locations only.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow} from '../core/style'
import {PI,view2,tod,light,darkness} from './kit'
import {phoneUI,INK} from './ui'
import './loc/tankeEU'
import './loc/hallEU'
import './loc/felixEU'
const F='Montserrat, sans-serif'
// heavy italic quote line: drop shadow + thick ink outline
function quote(c,s,x,y,n,col,align:CanvasTextAlign='left',rot=-.035){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.2,1,0,0);c.scale(.9,1)
 c.font='900 '+n+'px '+F;c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round'
 c.fillStyle='#0b0710';c.lineWidth=n*.34;c.strokeStyle='#0b0710';c.strokeText(s,n*.05,n*.07);c.fillText(s,n*.05,n*.07)
 c.lineWidth=n*.26;c.strokeStyle='#120c18';c.strokeText(s,0,0)
 const g=c.createLinearGradient(0,-n*.8,0,0);g.addColorStop(0,col==='o'?'#ffb13a':'#ffffff');g.addColorStop(1,col==='o'?'#ff6a00':'#e9e9ef');c.fillStyle=g;c.fillText(s,0,0);c.restore()}
// pink hand note + curved arrow from (x,y) to (ax,ay)
function note(c,lines:string[],x,y,n,ax,ay,bend=1,rot=-.08){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.18,1,0,0)
 c.font='900 '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 lines.forEach((s,i)=>{const yy=i*n*1.05;c.lineWidth=n*.26;c.strokeStyle='#1a0716';c.strokeText(s,0,yy);c.fillStyle='#ff2fb4';c.fillText(s,0,yy)})
 c.restore()
 const sx=x+(ax>x?60:-60)*(lines.length>1?1:1),sy=y+lines.length*n*.9,mx=(sx+ax)/2+bend*120,my=(sy+ay)/2-bend*40
 const ang=Math.atan2(ay-my,ax-mx)
 for(const [w,col] of [[22,'#1a0716'],[10,'#ff2fb4']] as const){c.save();c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col
  c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(mx,my,ax,ay);c.stroke()
  c.beginPath();c.moveTo(ax-48*Math.cos(ang-.5),ay-48*Math.sin(ang-.5));c.lineTo(ax,ay);c.lineTo(ax-48*Math.cos(ang+.5),ay-48*Math.sin(ang+.5));c.stroke();c.restore()}}
// neon money tag
function neon(c,s,x,y,n,col='#3dff6e',rot=-.04){c.save();c.translate(x,y);c.rotate(rot);c.font='900 '+n+'px '+F;const w=c.measureText(s).width+n*.9,h=n*1.35
 c.shadowColor=col;c.shadowBlur=60;c.lineWidth=n*.12;c.strokeStyle=col;c.beginPath();c.roundRect(-w/2,-h/2,w,h,h*.3);c.fillStyle='#06140acc';c.fill();c.stroke();c.stroke()
 c.shadowBlur=30;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=n*.16;c.strokeStyle='#04130a';c.strokeText(s,0,n*.05);c.fillStyle=col;c.fillText(s,0,n*.05);c.fillStyle='#eafff0';c.globalAlpha=.5;c.fillText(s,0,n*.05);c.restore()}
function lines(c,x,y,r0,r1,n,col='#fff',a0=0,a1=2*PI){c.save();c.lineCap='round';for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1);c.lineWidth=16;c.strokeStyle=INK;c.beginPath();c.moveTo(x+r0*Math.cos(a),y+r0*Math.sin(a));c.lineTo(x+r1*Math.cos(a),y+r1*Math.sin(a));c.stroke();c.lineWidth=8;c.strokeStyle=col;c.stroke()}c.restore()}
function sweat(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,-40);c.quadraticCurveTo(28,0,0,26);c.quadraticCurveTo(-28,0,0,-40);c.fillStyle='#7fd4ff';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()}
function bokeh(c,cols){c.save();c.globalCompositeOperation='lighter';let r=7;const R=()=>{r=(r*16807)%2147483647;return r/2147483647}
 for(let i=0;i<26;i++){const x=R()*1920,y=R()*700,rad=20+R()*55;c.globalAlpha=.12+R()*.18;c.fillStyle=cols[i%cols.length];c.beginPath();c.arc(x,y,rad,0,2*PI);c.fill()}c.restore()}
function vign(c,a=.65){const g=c.createRadialGradient(960,560,450,960,560,1200);g.addColorStop(0,'#00000000');g.addColorStop(1,'rgba(8,4,16,'+a+')');c.fillStyle=g;c.fillRect(0,0,1920,1080)}
function phoneMouth(c,x,y,s){c.save();c.translate(x,y);c.rotate(-.15);c.beginPath();c.roundRect(-40*s,-16*s,80*s,32*s,6*s);c.fillStyle='#14141c';c.fill();c.lineWidth=5*s;c.strokeStyle=INK;c.stroke();c.fillStyle='#2f7bff';c.fillRect(-32*s,-10*s,64*s,20*s);c.restore();light(c,x,y,110*s,'#2f7bff',.7)}

// pencil/marker quote: colour fill + pencil hatching inside the letters + wobbly double ink outline
function pencil(c,s,x,y,n,col,dark,rot=-.035,seed=3){let r=seed;const R=()=>{r=(r*16807)%2147483647;return r/2147483647-.5}
 const o=document.createElement('canvas');o.width=1920;o.height=1080;const q=o.getContext('2d')!
 const set=(k)=>{k.setTransform(1,0,0,1,0,0);k.translate(x,y);k.rotate(rot);k.transform(1,0,-.12,1,0,0);k.font='900 '+n+'px '+F;k.textAlign='left';k.textBaseline='alphabetic';k.lineJoin='round';k.lineCap='round'}
 set(q);q.fillStyle=col;q.fillText(s,0,0)
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.strokeStyle=dark;q.globalAlpha=.2;q.lineWidth=2.5
 for(let k=-1200;k<2200;k+=11){q.beginPath();q.moveTo(k,0);q.lineTo(k+700,1080);q.stroke()}
 q.globalAlpha=.12;q.fillStyle='#ffffff';set(q);q.fillText(s,-n*.02,-n*.05);q.globalCompositeOperation='source-over'
 c.save();set(c);c.fillStyle='#0b0710';c.lineWidth=n*.3;c.strokeStyle='#0b0710';c.strokeText(s,n*.06,n*.08);c.fillText(s,n*.06,n*.08);c.lineWidth=n*.22;c.strokeStyle='#ffffff';c.strokeText(s,0,0);c.restore()
 c.save();set(c);c.lineWidth=n*.1;c.strokeStyle='#120c18';c.strokeText(s,0,0);c.restore()
 c.drawImage(o,0,0)
 c.save();set(c);c.lineWidth=3.2;c.strokeStyle='#120c18';for(let k=0;k<2;k++){c.save();c.translate(R()*7,R()*7);c.strokeText(s,0,0);c.restore()}c.restore()}
const COL={c:['#c8fbff','#3fe3ff','#0a9bd6'],w:['#ffffff','#eef0ff','#c9cde8'],y:['#fff37a','#ffc21a','#ff9a00'],g:['#d8ff5a','#7cf03a','#22b14c'],r:['#ff8a6a','#ff3b3b','#d4001f']}
function fat(c,s,x,y,n,k,rot=-.035){const g0=COL[k];c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.2,1,0,0);c.scale(.92,1)
 c.font='900 '+n+'px '+F;c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round'
 c.fillStyle='#0b0710';c.strokeStyle='#0b0710';c.lineWidth=n*.4;c.strokeText(s,n*.06,n*.09);c.fillText(s,n*.06,n*.09)
 c.lineWidth=n*.3;c.strokeStyle='#120c18';c.strokeText(s,0,0)
 const g=c.createLinearGradient(0,-n*.75,0,0);g.addColorStop(0,g0[0]);g.addColorStop(.5,g0[1]);g.addColorStop(1,g0[2])
 c.fillStyle=g;c.strokeStyle=g;c.lineWidth=n*.07;c.strokeText(s,0,0);c.fillText(s,0,0)
 c.globalAlpha=.35;c.fillStyle='#ffffff';c.save();c.beginPath();c.rect(-50,-n*.78,4000,n*.2);c.clip();c.fillText(s,0,0);c.restore();c.restore()}
function softBg(c,kind,Z,fx,fy,v,glows){view2(c,kind,Z,fx,fy,26);tod(c,v);for(const [x,y,r,col,a] of glows)light(c,x,y,r,col,a)}
const DRAW=[
 (c)=>{ // 1: the premise as a paradox
  softBg(c,'felixEU',1.2,1500,800,1.6,[[1350,520,1000,'#3a7bff',.55],[300,200,700,'#ffb04a',.25]])
  bruno(c,640,1800,1650,.3,{pose:'phone',face:'worried'})
  phoneUI(c,1260,620,270,.1,'4.998 €');light(c,1260,620,560,'#2f7bff',.5)
  fat(c,'ICH DARF NICHT',60,170,130,'y')
  fat(c,'REICH WERDEN.',80,330,150,'g')
  note(c,['BEI 5.000 €','PASSIERT WAS…'],1640,170,58,1410,470,.6,.06)
  vign(c,.6)},
 (c)=>{ // 2: one euro before the limit
  softBg(c,'tankeEU',1.3,1900,900,1.5,[[1250,560,900,'#ff2a3a',.45],[1500,120,800,'#fff1c4',.3]])
  bruno(c,640,1780,1650,.3,{pose:'phone',face:'scared'})
  phoneUI(c,1250,610,270,.12,'4.999 €',0,'NOCH 00:01');light(c,1250,610,560,'#2f7bff',.45)
  fat(c,'STOPP!',70,185,185,'r')
  fat(c,'NUR NOCH 1 €.',90,350,160,'y')
  note(c,['BLOSS','NICHT 5.000!'],1640,170,62,1410,460,.6,.06)
  vign(c,.6)},
 (c)=>{ // 3: the rule — smug Bruno, Felix can't believe it
  softBg(c,'felixEU',1.25,1500,860,1.1,[[1150,560,900,'#ffcf5a',.5],[1600,300,700,'#ff7ad0',.25]])
  felix(c,1600,1700,1300,.3,'shock')
  bruno(c,640,1800,1650,.3,{pose:'phone',face:'smug'})
  phoneUI(c,1200,640,250,-.1,'+1 €');light(c,1200,640,520,'#2f7bff',.45)
  fat(c,'JEDE SEKUNDE',60,170,132,'y')
  fat(c,'1 € GESCHENKT.',80,325,142,'g')
  note(c,['ABER NIE','ÜBER 5.000!'],1660,170,60,1360,450,.6,.05)
  vign(c,.55)},
]
// v4: thumb-3 scene + thumb-1 mystery text + note over the phone
for(const face of ['sly','worried'])DRAW.push((c)=>{
  softBg(c,'felixEU',1.25,1500,860,1.1,[[1150,560,900,'#ffcf5a',.5],[1600,300,700,'#ff7ad0',.25]])
  felix(c,1600,1700,1300,.3,'shock')
  bruno(c,640,1800,1650,.3,{pose:'phone',face})
  phoneUI(c,1200,660,250,-.1,'4.997 €');light(c,1200,660,520,'#2f7bff',.45)
  fat(c,'ICH DARF NICHT',60,170,130,'y');fat(c,'REICH WERDEN.',80,330,150,'g')
  note(c,['ÜBER 5.000 €','BIN ICH ERLEDIGT!'],1560,170,54,1300,420,-.4,.05)
  vign(c,.55)})

// vertical cover for the Short (1080×1920): same approved look (thumb v4) rearranged for 9:16
function cover2(c){const W=1080,H=1920
 view2(c,'tankeEU',1.55,2050,950,14,W,H);tod(c,1.7,1,W,H)
 light(c,540,760,900,'#ff1f3f',.55);light(c,820,1500,700,'#3fe3ff',.35)
 // giant glowing 3 behind Bruno
 c.save();c.translate(760,830);c.font='900 760px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff1f3f';c.shadowBlur=90
 c.lineJoin='round';c.lineWidth=40;c.strokeStyle='#2a0006';c.strokeText('3',0,0);c.fillStyle='#ff2a40';c.fillText('3',0,0);c.shadowBlur=0;c.globalAlpha=.35;c.fillStyle='#fff';c.fillText('3',-12,-14);c.restore()
 // empty till on the right: dark terminal + 'KASSE' sign glow
 c.save();c.lineWidth=10;c.strokeStyle='#120c18';c.beginPath();c.roundRect(700,1520,420,420,20);c.fillStyle='#1e6f78';c.fill();c.stroke();c.beginPath();c.roundRect(760,1380,190,150,14);c.fillStyle='#1b1b24';c.fill();c.stroke();c.fillStyle='#9fffe0';c.fillRect(780,1400,150,70);c.restore()
 shadow(c,300,1890,220);bruno(c,300,1890,1080,.25,{pose:'run',face:'scared'})
 for(let k=0;k<4;k++){c.save();c.globalAlpha=.7-k*.13;c.lineWidth=12;c.lineCap='round';c.strokeStyle='#fff';c.beginPath();c.moveTo(80-k*10,1100+k*90);c.lineTo(-60,1100+k*90);c.stroke();c.restore()}
 fat(c,'KEINER',70,240,200,'w');fat(c,'AN DER KASSE?!',45,410,118,'c')
 note(c,['DIE VERKÄUFERIN','RAUCHT DRAUSSEN…'],780,1180,46,900,1390,.3,.04)
 const g=c.createRadialGradient(540,960,600,540,960,1400);g.addColorStop(0,'#00000000');g.addColorStop(1,'rgba(4,6,20,.65)');c.fillStyle=g;c.fillRect(0,0,W,H)}
// cover3: reference style — huge scared Bruno close-up, clear story: 4.999 €, 1 second, till empty (sign), cashier smoking outside
function cover3(c){const W=1080,H=1920,T=.3
 view2(c,'tankeEU',1.35,1700,820,7,W,H);tod(c,.55,1,W,H);light(c,800,700,700,'#ffb347',.35)
 // glass door, outside: sunset + cashier smoking
 const dx=600,dy=520,dw=440,dh=600
 c.save();c.beginPath();c.rect(dx,dy,dw,dh);c.clip()
 const sk=c.createLinearGradient(0,dy,0,dy+dh);sk.addColorStop(0,'#ff7a2a');sk.addColorStop(.6,'#ffc04d');sk.addColorStop(1,'#8a5a4a');c.fillStyle=sk;c.fillRect(dx,dy,dw,dh)
 c.fillStyle='#5b4a52';c.fillRect(dx,dy+dh-110,dw,110)
 shadow(c,840,dy+dh-40,120);extra(c,820,dy+dh-40,500,T,2)
 // cigarette in hand-height + smoke
 c.save();c.lineCap='round';c.lineWidth=12;c.strokeStyle='#1a0716';c.beginPath();c.moveTo(888,dy+dh-290);c.lineTo(938,dy+dh-308);c.stroke();c.lineWidth=6;c.strokeStyle='#fff';c.stroke();c.fillStyle='#ff5a1f';c.beginPath();c.arc(940,dy+dh-309,7,0,7);c.fill();c.restore()
 for(const [x,y,r] of [[948,dy+dh-345,14],[958,dy+dh-380,19],[946,dy+dh-422,24],[962,dy+dh-472,29]]){c.save();c.globalAlpha=.8;c.fillStyle='#c9c4cf';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()}
 c.globalAlpha=.25;c.fillStyle='#fff';c.beginPath();c.moveTo(dx+40,dy);c.lineTo(dx+130,dy);c.lineTo(dx+10,dy+260);c.lineTo(dx,dy+200);c.fill();c.restore()
 c.save();c.lineWidth=26;c.strokeStyle='#2a2f3a';c.strokeRect(dx,dy,dw,dh);c.lineWidth=8;c.strokeStyle='#120c18';c.strokeRect(dx-13,dy-13,dw+26,dh+26);c.strokeRect(dx+13,dy+13,dw-26,dh-26);c.restore()
 // counter + till + cardboard sign
 c.save();c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#120c18'
 c.beginPath();c.rect(380,1230,760,700);c.fillStyle='#d8433a';c.fill();c.stroke();c.beginPath();c.rect(360,1190,780,60);c.fillStyle='#f2efe9';c.fill();c.stroke()
 c.beginPath();c.roundRect(900,1040,150,150,12);c.fillStyle='#2b2d38';c.fill();c.stroke();c.beginPath();c.rect(915,1060,120,70);c.fillStyle='#7dffd8';c.fill();c.stroke()
 c.translate(850,1150);c.rotate(-.05);c.beginPath();c.rect(-210,-115,420,230);c.fillStyle='#d9a866';c.fill();c.stroke()
 c.font='900 60px '+F;c.textAlign='center';c.fillStyle='#1a0716';c.fillText('BIN GLEICH',0,-18);c.fillText('ZURÜCK!',0,60);c.restore()
 // huge Bruno close-up + Wurst + phone
 bruno(c,220,2850,2150,T,{pose:'idle',face:'scared'})
 wurst(c,1060,1905,330,T,{face:'scared',flip:true})
 phoneUI(c,590,1570,240,.14,'4.999 €',1,'NOCH 00:01');light(c,590,1570,420,'#ff3b3b',.35)
 // action marks
 for(const [a,l] of [[-.5,70],[-.15,85],[.2,70]]){c.save();c.translate(560,1250);c.rotate(a);c.lineCap='round';c.lineWidth=22;c.strokeStyle='#120c18';c.beginPath();c.moveTo(0,-40);c.lineTo(0,-40-l);c.stroke();c.lineWidth=10;c.strokeStyle='#ffd21a';c.stroke();c.restore()}
 fat(c,'4.999 €',60,300,250,'y',-.02);fat(c,'NOCH 1 SEKUNDE!',60,470,112,'r',-.02)}
function cover(c){const W=1080,H=1920
 view2(c,'tankeEU',2.1,1900,800,26,W,H);tod(c,1.5,1,W,H);light(c,600,1100,900,'#2f7bff',.45);light(c,540,300,800,'#ff3b4a',.3)
 bruno(c,430,2350,1900,.3,{pose:'idle',face:'scared'})
 phoneUI(c,840,1090,300,.12,'4.999 €',0,'NOCH 00:01');light(c,840,1090,600,'#2f7bff',.5)
 fat(c,'NOCH 3',70,250,190,'r');fat(c,'SEKUNDEN.',60,440,165,'y')
 note(c,['ÜBER 5.000 €','BIN ICH ERLEDIGT!'],700,600,56,850,760,.4,.04)
 const g=c.createRadialGradient(540,960,600,540,960,1400);g.addColorStop(0,'#00000000');g.addColorStop(1,'rgba(8,4,16,.6)');c.fillStyle=g;c.fillRect(0,0,W,H)}
const VC=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1080,1920);[cover,cover2,cover3][f](c)},[f]);return <canvas ref={r} width={1080} height={1920}/>}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);DRAW[f](c)},[f]);return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><><Composition id="ThumbsEU" component={V} durationInFrames={5} fps={30} width={1920} height={1080}/><Composition id="CoverEU" component={VC} durationInFrames={3} fps={30} width={1080} height={1920}/></>)
