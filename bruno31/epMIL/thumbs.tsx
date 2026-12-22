// 3 thumbnails (1920×1080) for «Gestern Millionär – heute obdachlos» — approved style: fat italic gradient text with black outline,
// big expressive Bruno, pink hand-note with arrow, premise riddle. Core characters + episode locations only.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow} from '../core/style'
import {PI,view2,tod,light,darkness} from './kit'
import {phoneUI,INK} from '../epEU/ui'
import {brunoFit} from './outfit'
import {boss} from './people'
import './loc/officeMIL'
import './loc/bridgeMIL'
import './loc/terraceMIL'
const F='Montserrat, sans-serif'
// heavy italic quote line: drop shadow + thick ink outline
function quote(c,s,x,y,n,col,align:CanvasTextAlign='left',rot=-.035){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.2,1,0,0);c.scale(.9,1)
 c.font='900 '+n+'px '+F;c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round'
 c.fillStyle='#0b0710';c.lineWidth=n*.34;c.strokeStyle='#0b0710';c.strokeText(s,n*.05,n*.07);c.fillText(s,n*.05,n*.07)
 c.lineWidth=n*.26;c.strokeStyle='#120c18';c.strokeText(s,0,0)
 const g=c.createLinearGradient(0,-n*.8,0,0);g.addColorStop(0,col==='o'?'#ffb13a':'#ffffff');g.addColorStop(1,col==='o'?'#ff6a00':'#e9e9ef');c.fillStyle=g;c.fillText(s,0,0);c.restore()}
// pink hand note + curved arrow from (x,y) to (ax,ay)
function note(c,lines:string[],x,y,n,ax,ay,bend=1,rot=-.08,arrow=true){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.18,1,0,0)
 c.font='900 '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 lines.forEach((s,i)=>{const yy=i*n*1.05;c.lineWidth=n*.26;c.strokeStyle='#1a0716';c.strokeText(s,0,yy);c.fillStyle='#ff2fb4';c.fillText(s,0,yy)})
 c.restore();if(!arrow)return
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
function clipSide(c,left,fn){c.save();c.beginPath();if(left){c.moveTo(0,0);c.lineTo(1060,0);c.lineTo(860,1080);c.lineTo(0,1080)}else{c.moveTo(1060,0);c.lineTo(1920,0);c.lineTo(1920,1080);c.lineTo(860,1080)}c.closePath();c.clip();fn();c.restore()}
function phoneM(c,x,y,s,rot,amt,badge,bcol='#ff3b5c',head='KONTO'){c.save();c.translate(x,y);c.rotate(rot);const w=300*s/250*1.0,h=560*s/250
 c.beginPath();c.roundRect(-w/2-14,-h/2-14,w+28,h+28,42);c.fillStyle='#16161e';c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke()
 const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#1b2c4a');g.addColorStop(1,'#0e1626');c.beginPath();c.roundRect(-w/2,-h/2,w,h,30);c.fillStyle=g;c.fill()
 c.textAlign='center';c.textBaseline='middle';c.font='800 '+(30*s/250)+'px '+F;c.fillStyle='#9fb6d8';c.fillText(head,0,-h*.3)
 let n=80*s/250;c.font='900 '+n+'px '+F;while(c.measureText(amt).width>w*.9){n*=.94;c.font='900 '+n+'px '+F}
 c.lineWidth=n*.16;c.strokeStyle=INK;c.strokeText(amt,0,-h*.08);c.fillStyle='#ffffff';c.fillText(amt,0,-h*.08)
 c.font='900 '+(40*s/250)+'px '+F;const bw=c.measureText(badge).width+50*s/250;c.beginPath();c.roundRect(-bw/2,h*.16-32*s/250,bw,64*s/250,32*s/250);c.fillStyle=bcol;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.fillStyle='#fff';c.fillText(badge,0,h*.16+2)
 c.restore()}

// thumb-only fixes (v2): red hoodie arm left visible under the suit in 'wave' → navy; extra grime for the homeless Bruno; saturation boost
function suitFixed(c){const o=document.createElement('canvas');o.width=1920;o.height=1080;const q=o.getContext('2d',{willReadFrequently:true})!
 brunoFit(q,520,1700,1500,.3,{pose:'wave',face:'smug',bow:true,plain:true},'suit',0)
 const x0=650,y0=560,im=q.getImageData(x0,y0,400,300),d=im.data  // raised arm only (tie and cap are outside this box)
 for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const R=d[i],G=d[i+1],B=d[i+2];if(R>110&&R>G*1.8&&R>B*1.6){const L=(R+G+B)/312;d[i]=39*L*1.55;d[i+1]=53*L*1.55;d[i+2]=90*L*1.55}}
 q.putImageData(im,x0,y0)
 // v4: suit without buttons/pocket square/long tie (outfit options), plus a bit of neck and a red bow tie
 q.save();q.lineJoin='round';q.lineWidth=9;q.strokeStyle='#211424'
 q.beginPath();q.rect(491,736,62,58);q.fillStyle='#f2c9a4';q.fill()            // neck
 q.beginPath();q.moveTo(491,744);q.lineTo(491,792);q.moveTo(553,744);q.lineTo(553,792);q.stroke()
 q.save();q.beginPath();q.rect(486,700,72,80);q.clip();q.beginPath();q.arc(535,484,266,.3,PI-.3);q.fillStyle='#f6d2b0';q.fill();q.stroke();q.restore() // chin contour over the neck
 q.fillStyle='#f4f4f8';for(const sd of [-1,1]){q.beginPath();q.moveTo(522,800);q.lineTo(522+sd*52,772);q.lineTo(522+sd*44,818);q.closePath();q.fill();q.stroke()} // collar
 q.fillStyle='#d81e2a';for(const sd of [-1,1]){q.beginPath();q.moveTo(522,804);q.lineTo(522+sd*58,780);q.lineTo(522+sd*58,830);q.closePath();q.fill();q.stroke()} // bow
 q.beginPath();q.roundRect(507,790,30,28,7);q.fillStyle='#b5121e';q.fill();q.stroke()
 q.restore();c.drawImage(o,0,0)}
function dirtier(c,mk,fcx,fcy,fr){const o=document.createElement('canvas');o.width=1920;o.height=1080;const q=o.getContext('2d')!
 mk()(q);q.save();q.globalCompositeOperation='source-atop'
 q.beginPath();q.rect(0,0,1920,1080);q.arc(fcx,fcy,fr,0,2*PI,true);q.clip('evenodd')  // never touch the face/cap
 q.fillStyle='rgba(74,52,30,.28)';q.fillRect(0,0,1920,1080)
 let r=29;const R=()=>{r=(r*16807)%2147483647;return r/2147483647}
 for(let n=0;n<140;n++){const x=1000+R()*920,y=640+R()*440,rr=6+R()*26;q.fillStyle=['rgba(70,46,26,.55)','rgba(40,30,22,.5)','rgba(110,82,48,.45)'][n%3];q.beginPath();q.ellipse(x,y,rr*1.5,rr,R()*3,0,2*PI);q.fill()}
 for(let n=0;n<26;n++){const x=1050+R()*860,y=680+R()*400;q.strokeStyle='rgba(50,34,22,.5)';q.lineWidth=5+R()*6;q.lineCap='round';q.beginPath();q.moveTo(x,y);q.lineTo(x+(R()-.5)*60,y+20+R()*50);q.stroke()}
 q.restore();c.drawImage(o,0,0)}
function saturate(c,k){const o=document.createElement('canvas');o.width=1920;o.height=1080;const q=o.getContext('2d')!;q.drawImage(c.canvas,0,0)
 c.save();c.filter='saturate('+k+') contrast(1.06)';c.drawImage(o,0,0);c.restore()}
const DRAW=[
 (c)=>{ // 1: split — yesterday suit in the gold office | today dirty under the bridge
  clipSide(c,true,()=>{softBg(c,'officeMIL',1.2,1200,820,1.0,[[700,400,900,'#ffcf5a',.55]]);suitFixed(c)})
  clipSide(c,false,()=>{softBg(c,'bridgeMIL',1.3,1350,880,1.5,[[1500,300,800,'#7fb0ff',.35]]);dirtier(c,()=>(cc)=>brunoFit(cc,1380,1720,1500,.3,{pose:'shrug',face:'scared'},'dirty',1),1400,575,265)})
  c.save();c.lineWidth=26;c.strokeStyle=INK;c.beginPath();c.moveTo(1060,0);c.lineTo(860,1080);c.stroke();c.lineWidth=10;c.strokeStyle='#fff';c.stroke();c.restore()
  fat(c,'GESTERN',40,120,118,'y');fat(c,'MILLIONÄR.',50,250,128,'g')
  fat(c,'HEUTE',1170,120,118,'w');fat(c,'OBDACHLOS.',1110,250,128,'r')
  note(c,['50 TAGE FÜR','1 MILLION?!'],960,925,80,0,0,0,-.04,false)
  vign(c,.5);saturate(c,1.35)},
 (c)=>{ // 2: the note — 50 days or forever
  softBg(c,'bridgeMIL',1.35,1250,900,1.6,[[1300,500,900,'#ffb04a',.35],[400,200,700,'#7fb0ff',.3]])
  brunoFit(c,620,1800,1650,.3,{pose:'phone',face:'scared'},'dirty',1)
  phoneM(c,1270,640,260,.1,'0,00 €','TAG 1 / 50');light(c,1270,640,520,'#2f7bff',.45)
  fat(c,'50 TAGE.',60,170,150,'y');fat(c,'1.000.000 €.',80,330,140,'g')
  note(c,['SONST FÜR','IMMER SO!'],1640,170,60,1420,450,.6,.06)
  vign(c,.6)},
 (c)=>{ // 3: last day, one second left — Wurst & Felix
  softBg(c,'bridgeMIL',1.3,1350,880,1.7,[[1250,560,900,'#ff2a3a',.45],[1500,120,800,'#fff1c4',.25]])
  felix(c,1660,1700,1250,.3,'shock')
  brunoFit(c,620,1900,1650,.3,{pose:'phone',face:'worried'},'dirty',1)
  phoneM(c,1260,560,250,.12,'999.000 €','23:59 UHR');light(c,1260,560,520,'#2f7bff',.45)
  fat(c,'TAG 50.',60,175,160,'r');fat(c,'FEHLT 1.000 €.',80,340,140,'y')
  note(c,['SCHAFFT',"ER'S?!"],1700,150,62,1420,420,.6,.05)
  vign(c,.55)},
]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);DRAW[f](c)},[f]);return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ThumbsMIL" component={V} durationInFrames={3} fps={30} width={1920} height={1080}/>)
