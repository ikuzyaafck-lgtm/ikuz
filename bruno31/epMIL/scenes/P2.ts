// epMIL · P2 (56.3 → 122.06 s): Flohmarkt (lamp 2→20 €, bike 10→80 €) → Tag 5 → evening under the bridge, "200 JAHRE"
// → Suppenküche (Felix, «Ich baue ein Imperium» – «Mit Suppe?») → Currywurst idea → stadium queue at ONE Imbiss → old cart
// painted WURST, Wurst on top, people love her → Tag 15 → Fußgängerzone (zoneMIL): 1 → 3 → 8 carts (map) → Tag 30
// → investor call → Stadtfest dream (20 Stände) → Tag 40 Millionär? → «Würdest du alles riskieren?» (+1 s music pause).
// Money HUD is global (top-left kept free). Times follow the VO via T.w.
import {wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {T} from '../T'
import {view2,light,cone,smooth,clamp,mix,sin,cos,PI,kw} from '../kit'
import {lookBg,lookChars,nightAmt} from '../look'
import {brunoFit} from '../outfit'
import {crowdP as crowdP0} from '../people'
// people.ts man() kinds draw their shins with an undefined skin colour → they inherit the current fillStyle; set a neutral trouser tone first
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
import {plus,lampProp,bowl,wurstCart} from '../props'
import * as BR from '../loc/bridgeMIL'
import * as ST from '../loc/stadiumMIL'
import * as FE from '../loc/festMIL'
import * as FL from '../loc/fleaMIL'
import * as SO from '../loc/soupMIL'
import * as ZO from '../loc/zoneMIL'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:56.3, kaufen:W('Kaufen',58), rep:W('reparieren',58.8), verk:W('verkaufen',59.8),
 lampe:W('Eine',60.5), zwei:W('2',61.9), verk2:W('verkauft',62.5), zwanzig:W('20',63),
 rad:W('Ein',64), zehn:W('10',65), verk3:W('verkauft',66), achtzig:W('80',66.5),
 tag5:W('Tag',67.5), tag7:W('Tag',70), rech:W('rechnest',73), tempo:W('Tempo',74), j200:W('200',75), neu:W('Neues',77),
 sk:W('In',78.4), typ:W('Typ',79.5), kumpel:W('Das',82), sagst:W('sagst',84.5), imp:W('Imperium',86), felixF:W('Felix',87), suppe:W('Suppe',88),
 nein:W('Nein',89), curry:W('Currywurst',90), vor:W('Vor',91.5), tausende:W('tausende',92), nur:W('nur',94.4),
 kaufst:W('kaufst',96), nennst:W('nennst',97), wurstW:W('Wurst',97.9), sitzt:W('sitzt',99), leute:W('Leute',100.5),
 tag15:W('Tag',102), aus:W('Aus',104.5), drei:W('3',105.5), aus2:W('aus',106.3), acht:W('8',107),
 tag30:W('Tag',108), dann:W('Dann',111), fest:W('Stadtfest',113), st20:W('20',114), party:W('Party',115.5),
 wenn:W('Wenn',116.8), m40:W('40',118), mio:W('Millionär',118.5), q:W('Würdest',119.5), qe:T.we('riskieren',120),
 t1:122.06}
// ---------------------------------------------------------------- small props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// gold € coin; spin = angle (scaleX = cos)
function coin(c,x,y,r,spin=0){c.save();c.translate(x,y);c.scale(Math.max(.08,Math.abs(cos(spin))),1);O(c,0,0,r,r,'#ffcf3f',Math.max(3,r*.14));O(c,0,0,r*.72,r*.72,'#ffe07a',Math.max(2,r*.08));TX(c,'€',0,r*.05,r*1.0,'#c08a10',0);c.restore()}
// banknote
function note(c,x,y,s,val='20',rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-70,-36,140,72,val==='50'?'#ff9a6a':val==='10'?'#ff8a8a':'#7fc8ff',5,6);O(c,0,0,22,22,'#ffffff88',3);TX(c,val,-40,0,26,'#fff',INK);TX(c,'€',42,0,26,'#fff',INK);c.restore()}
// swinging price tag on a string
function ptag(c,x,y,s,txt,sw=0,col='#fffaf0'){c.save();c.translate(x,y);c.rotate(sw);L(c,INK,3*s,0,0,0,40*s);c.translate(0,40*s);c.beginPath();c.moveTo(-50*s,10*s);c.lineTo(-30*s,-10*s);c.lineTo(50*s,-10*s);c.lineTo(50*s,40*s);c.lineTo(-30*s,40*s);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=4*s;c.strokeStyle=INK;c.stroke();TX(c,txt,8*s,15*s,30*s,'#e5302a',0);c.restore()}
// broken lamp: shade tilted + dangling cable (on=0)
function brokenLamp(c,x,y,h,k=1){c.save();c.translate(x,y);c.rotate(-.18*k);lampProp(c,0,0,h,0);c.restore()
 L(c,INK,4,x+h*.1,y-h*.05,x+h*.3,y+h*.05,x+h*.25,y+h*.18);if(k>0){c.save();c.globalAlpha=k;L(c,'#5a4a3a',3,x-h*.12,y-h*.78,x-h*.05,y-h*.72,x-h*.1,y-h*.66);c.restore()}}
function screwdriver(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-14,-150,28,90,'#e5302a',5,10);R(c,-10,-150,8,90,'#ff7a6a',0);L(c,'#9aa3ad',10,0,-60,0,0);L(c,INK,3,-5,-60,-5,0);c.restore()}
function sparks(c,x,y,s,t,a=1){if(a<=0)return;c.save();c.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const u=((t*3+k*.137)%1),an=-PI/2+(k-5)*.32+sin(k*7)*.2,d=u*90*s
  c.globalAlpha=a*(1-u);L(c,k%2?'#fff3a0':'#ffb030',5*s,x+cos(an)*d,y+sin(an)*d+u*u*60*s,x+cos(an)*(d+18*s),y+sin(an)*(d+18*s)+u*u*60*s)}
 light(c,x,y,80*s,'#fff2b0',a*(.5+.5*sin(t*40)));c.restore()}
function sparkle(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();for(let i=0;i<8;i++){const r=i%2?10:40,an=i/8*2*PI;c.lineTo(cos(an)*r,sin(an)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
// bicycle: shine 0 rusty (brown frame, rust spots, flat tyre) .. 1 shiny red; centre bottom (x,y), s 1 ≈ 360 px long
function bike(c,x,y,s,shine,t=0){c.save();c.translate(x,y);c.scale(s,s)
 const frame=shine<.5?'#8a5a3a':'#e5302a',wr=70
 for(const wx of [-120,120]){O(c,wx,-wr,wr,shine<.5&&wx>0?wr*.92:wr,'',12);O(c,wx,-wr,wr-8,wr-8,'',0);for(let k=0;k<8;k++){const a=k/8*PI+t*(shine>.5?0:0);L(c,'#9aa3ad',2,wx+cos(a)*(wr-10),-wr+sin(a)*(wr-10),wx-cos(a)*(wr-10),-wr-sin(a)*(wr-10))}O(c,wx,-wr,10,10,'#9aa3ad',4)}
 L(c,INK,16,-120,-wr,-20,-wr,40,-170,-60,-170,-120,-wr);L(c,INK,16,-20,-wr,-60,-170);L(c,INK,16,40,-170,120,-wr)
 L(c,frame,9,-120,-wr,-20,-wr,40,-170,-60,-170,-120,-wr);L(c,frame,9,-20,-wr,-60,-170);L(c,frame,9,40,-170,120,-wr)
 L(c,INK,8,40,-170,30,-210);L(c,INK,8,10,-214,60,-206);R(c,-90,-196,60,16,'#2a2a34',4,6);L(c,INK,6,-60,-170,-60,-186)
 if(shine<.5){for(const [a,b] of [[-80,-110],[10,-140],[60,-120],[-40,-170]]){O(c,a,b,10,7,'#b8642a',0)}c.save();c.globalAlpha=.5;O(c,-60,-90,40,10,'#6a8a3a',0);c.restore()}
 else{c.save();c.globalAlpha=.8;L(c,'#ffffffcc',3,-110,-78,-30,-78);L(c,'#ffffffcc',3,-50,-160,20,-160);c.restore();R(c,-150,-176,46,12,'#fff',3,4)}
 c.restore()}
// rusty old food cart (bought), letters 0..1 = "WURST" being painted on its side
function oldCart(c,x,y,s,letters=0,t=0){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 O(c,-180,-40,44,44,'#2a2a34',7);O(c,180,-40,44,44,'#2a2a34',7);O(c,-180,-40,16,16,'#7a7f86',5);O(c,180,-40,16,16,'#7a7f86',5)
 R(c,-270,-300,540,240,'#9aa09a',8,18);for(const [a,b,r2] of [[-225,-95,26],[150,-280,18],[225,-150,30],[-110,-282,14],[60,-85,20],[-20,-130,12]])O(c,a,b,r2,r2*.55,'#b8642a',0)
 L(c,'#6a706a',5,-250,-200,250,-200);R(c,-240,-280,480,70,'#c9ccc6',6,10)
 // dents
 L(c,INK,4,-240,-180,-226,-166,-240,-150);L(c,INK,4,190,-90,214,-84)
 R(c,-262,-362,12,64,'#7a7f86',5);R(c,250,-362,12,64,'#7a7f86',5);c.beginPath();c.moveTo(-290,-362);c.lineTo(290,-362);c.lineTo(270,-410);c.lineTo(-250,-420);c.closePath();c.fillStyle='#8a8f8a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 if(letters>0){const s2='WURST',n=Math.min(5,letters*5);c.save();c.font='900 italic 64px '+F;c.textBaseline='middle';c.textAlign='left';let xx=-150
  for(let i=0;i<5;i++){const a=clamp(n-i);if(a<=0)break;c.save();c.beginPath();c.rect(xx-6,-300,64*a+6,140);c.clip();c.lineWidth=10;c.strokeStyle=INK;c.strokeText(s2[i],xx,-245);c.fillStyle='#e5302a';c.fillText(s2[i],xx,-245);c.restore()
   if(a>=1)for(let d=0;d<2;d++){const u=clamp((t*1.3+i*.3+d*.5)%1);O(c,xx+16+d*22,-205+u*40,5,9,'#e5302a',0)}
   xx+=c.measureText(s2[i]).width+4}c.restore()}
 c.restore()}
function brush(c,x,y,s,rot=.5){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-10,-170,20,120,'#c08a4e',5,6);R(c,-18,-60,36,30,'#9aa3ad',5,4);c.beginPath();c.moveTo(-18,-30);c.lineTo(18,-30);c.lineTo(10,10);c.lineTo(-10,10);c.closePath();c.fillStyle='#e5302a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
// the one existing Imbiss booth at the stadium (small, overwhelmed)
function imbiss(c,x,y,s,t,empty=0){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 R(c,-230,-480,460,480,'#e9e1cf',8,8);R(c,-200,-330,400,150,'#3a2a3a',6,6);R(c,-250,-560,500,90,'#2f7de1',8,10);TX(c,'IMBISS',0,-515,62,'#fff',INK)
 R(c,-250,-190,500,40,'#c9a070',6,6);for(let k=0;k<3;k++)R(c,-170+k*120,-232,80,40,'#fffaf0',4,6)
 R(c,120,-440,90,70,'#fffaf0',4,4);TX(c,empty?'GESCHL.':'3,50 €',165,-405,empty?16:20,'#e5302a',0)
 if(!empty){c.globalAlpha=.5;for(let k=0;k<3;k++){const u=((t*.6+k/3)%1);O(c,-40+k*40,-340-u*200,20+u*30,16+u*24,'#f2eef0',0)}}
 c.restore()}
function heart(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-60,-10,-40,-60,0,-30);c.bezierCurveTo(40,-60,60,-10,0,30);c.fillStyle='#ff4f7a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
function bulb(c,x,y,s,a){if(a<=0)return;c.save();c.globalAlpha=a;light(c,x,y,160*s,'#fff2a0',a);c.translate(x,y);c.scale(s,s);O(c,0,0,46,50,'#fff27a',6);R(c,-22,40,44,30,'#9aa3ad',5,4);for(let k=0;k<7;k++){const an=-PI/2+(k-3)*.45;L(c,'#ffcf3f',7,cos(an)*70,sin(an)*70,cos(an)*100,sin(an)*100)}c.restore()}
function curryTray(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-150,-40);c.lineTo(150,-40);c.lineTo(120,20);c.lineTo(-120,20);c.closePath();c.fillStyle='#fffaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 for(let k=0;k<6;k++)O(c,-100+k*40,-50,22,14,'#c4561e',4);c.beginPath();c.moveTo(-120,-60);for(let k=0;k<=12;k++)c.lineTo(-120+k*20,-66+6*sin(k*2.1));c.lineTo(120,-44);c.lineTo(-120,-44);c.closePath();c.fillStyle='#e5302a';c.fill();c.lineWidth=4;c.stroke()
 for(let k=0;k<12;k++)O(c,-100+((k*37)%200),-60+(k%3)*6,3,3,'#ffcf3f',0);L(c,'#9aa3ad',6,110,-50,150,-120);for(const d of [-8,0,8])L(c,'#9aa3ad',3,150+d,-120,154+d,-140)
 c.globalAlpha=.5;for(let k=0;k<3;k++){const u=((t*.6+k/3)%1);O(c,-40+k*40,-90-u*120,14+u*20,10+u*16,'#ffffff',0)}c.restore()}
function thought(c,x,y,w,h,a,fn){if(a<=0)return;const k=.6+.4*E(a);c.save();c.globalAlpha=clamp(a*2);c.translate(x,y);c.scale(k,k)
 for(let i=0;i<9;i++){const an=i/9*2*PI;O(c,cos(an)*w*.42,sin(an)*h*.38,w*.22,h*.24,'#fffaf0',6)}O(c,0,0,w*.46,h*.42,'#fffaf0',0)
 O(c,-w*.38,h*.62,26,22,'#fffaf0',5);O(c,-w*.5,h*.82,14,12,'#fffaf0',4);fn&&fn();c.restore()}
// phone call bubble
function callBubble(c,x,y,a,t){if(a<=0)return;c.save();c.globalAlpha=clamp(a*2);c.translate(x,y);const k=.7+.3*E(a)+.03*sin(t*18);c.scale(k,k)
 R(c,-260,-90,520,180,'#fffaf0',8,40);c.beginPath();c.moveTo(200,80);c.lineTo(260,140);c.lineTo(140,88);c.fillStyle='#fffaf0';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 O(c,-170,0,52,52,'#2fa84f',6);c.save();c.translate(-170,0);c.rotate(-.6);R(c,-12,-30,24,60,'#fff',0,10);c.restore()
 TX(c,'ANRUF',60,-38,40,'#7a7f86',0);TX(c,'INVESTOR',60,22,62,INK,0);c.restore()}
function rings(c,x,y,s,t){c.save();c.lineCap='round';for(let k=0;k<3;k++){const u=((t*2+k/3)%1);c.globalAlpha=1-u;c.lineWidth=8*s;c.strokeStyle='#ffcf3f';for(const d of [-1,1]){c.beginPath();c.arc(x,y,(40+u*90)*s,d<0?PI*.75:-PI*.25,d<0?PI*1.25:PI*.25);c.stroke()}}c.restore()}
// city map with up to 8 pins (screen space)
const PINS=[[620,560,'ZENTRUM'],[880,420,'BÜROS'],[1180,640,'BAHNHOF'],[1420,380,'STADION'],[760,780,'MARKT'],[1330,820,'PARK'],[1040,300,'UNI'],[1540,640,'HAFEN']]
function cityMap(c,t,n,k){c.save();c.translate(960,560);c.rotate(-.025);c.scale(k,k);c.translate(-960,-560)
 R(c,300,150,1320,820,'#f4ecd6',10,14);c.save();c.beginPath();c.rect(300,150,1320,820);c.clip()
 c.lineWidth=60;c.strokeStyle='#7cc6e8';c.beginPath();c.moveTo(250,900);c.bezierCurveTo(700,700,900,1000,1250,720);c.bezierCurveTo(1500,520,1600,700,1700,560);c.stroke()
 O(c,1330,860,160,70,'#a8dc8a',5);O(c,1420,370,120,70,'#e3262f',6);O(c,1420,370,80,40,'#6ac46a',4)
 for(let k2=0;k2<14;k2++){L(c,'#ffffff',22,300,190+k2*60,1620,170+k2*62);}for(let k2=0;k2<14;k2++)L(c,'#ffffff',18,320+k2*100,150,300+k2*104,970)
 for(let k2=0;k2<10;k2++)R(c,360+((k2*263)%1180),210+((k2*157)%680),70,50,'#e8d8b8',3,4)
 c.restore();R(c,300,150,1320,820,'',10,14)
 PINS.forEach(([x,y,lab],i)=>{const a=clamp(n-i);if(a<=0)return;const b=1+.4*Math.exp(-a*8)*sin(a*30)
  c.save();c.translate(x as number,y as number);c.scale(b*E(Math.min(1,a*3)),b*E(Math.min(1,a*3)));O(c,0,8,26,8,'#00000033',0)
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-40,-50,-40,-100,0,-100);c.bezierCurveTo(40,-100,40,-50,0,0);c.fillStyle='#e5302a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  O(c,0,-68,20,20,'#ffcf3f',4);TX(c,String(i+1),0,-67,24,INK,0);R(c,-80,14,160,40,'#fffaf0',4,8);TX(c,lab as string,0,34,22,INK,0);c.restore()})
 c.restore()}
// cardboard calculation (screen space insert): p 0..1 writing progress
function cardboard(c,t,p,big){c.save();c.translate(960,560);c.rotate(-.04);R(c,-700,-400,1400,800,'#c99a5c',12,10)
 c.save();c.globalAlpha=.35;for(let k=0;k<9;k++)L(c,'#a06a34',4,-680,-360+k*90,680,-350+k*92);c.restore();L(c,'#a06a34',6,-700,-40,700,-60)
 const lines=[['TAG 1:   10 €',-250],['TAG 5:   1.000 €',-140],['TAG 7:   1.200 €',-30],['ZIEL:  1.000.000 €',110]]
 c.font='700 italic 84px '+F;c.textAlign='left';c.textBaseline='middle'
 lines.forEach(([s,y],i)=>{const a=clamp(p*4.2-i);if(a<=0)return;c.save();const w=c.measureText(s as string).width;c.beginPath();c.rect(-560,(y as number)-60,w*a+10,120);c.clip();c.fillStyle='#211424';c.fillText(s as string,-560,y as number);c.restore()
  if(a<1){const px=-560+w*a,py=(y as number)+10;c.save();c.translate(px,py);c.rotate(.6);R(c,-14,-180,28,170,'#2a2a34',5,8);R(c,-14,-200,28,30,'#2f7de1',5,6);c.restore()}})
 if(big>0){c.save();c.globalAlpha=clamp(big*3);L(c,'#e5302a',10,-600,180,600,180);c.font='900 italic 110px '+F;c.fillStyle='#e5302a';c.textAlign='center';c.fillText('= ???',0,280);c.restore()}
 c.restore()}
// dreamy cloud border (imagination)
function dream(c,a,t){if(a<=0)return;c.save();c.globalAlpha=a;const g=c.createRadialGradient(960,540,380,960,540,1150);g.addColorStop(0,'#ffffff00');g.addColorStop(.7,'#ffffffaa');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 for(let i=0;i<26;i++){const an=i/26*2*PI+t*.05,x=960+cos(an)*1050,y=540+sin(an)*640;O(c,x,y,190+30*sin(i*2.7),150,'#ffffff',0)}c.restore()}
// question card (bottom third, so Bruno's face stays visible)
function qbox(c,t,t0,t1){if(t<t0||t>t1)return;const a=smooth((t-t0)/.3)*(1-smooth((t-t1+.3)/.3)),y=900+(1-smooth((t-t0)/.35))*80
 c.save();c.globalAlpha=a;c.translate(960,y);c.rotate(-.012);R(c,-720,-95,1440,190,'#fffaf0',10,36);R(c,-720,-160,300,84,'#FF6B62',8,24);text(c,'FRAGE',-570,-118,48,'#fff',9,INK,260)
 text(c,'Würdest du alles riskieren?',0,6,92,INK,0,INK,1360);c.restore()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// passers-by (flea front lane / zone): i indexes chosen from the man() kinds (they walk)
const WALKERS=[1,2,4,6,8,9,11,13,14,16]
function passer(c,x,y,h,t,i,flip){shadow(c,x,y,h*.22);crowdP(c,x,y,h,t,i,{flip,pose:'walk'})}
// flea vendors
function vendors(c,t,skip=-1){FL.STALLS.forEach((S2,k)=>{const [x,y,h]=S2.vendor;if(k!==skip){shadow(c,x,y,h*.25);crowdP(c,x,y,h,t+k,[3,15,20][k],{face:k===2?'smile':undefined})}FL.fleaFront(c,k)})}
const FIT='dirty',G=.8
// ================================================================= FLOHMARKT
// 1 · wide crane over the flea market, Bruno small walking in with Wurst at the back row, passers in the front lane
add(B.t0,B.kaufen-.15,(c,t,u)=>cam(c,'fleaMIL',[.84,1300,660],[.95,1250,800],u,'gold',()=>{
  vendors(c,t)
  const bx=mix(700,1060,u),by=1150,bh=640*.62;shadow(c,bx,by,bh*.24);brunoFit(c,bx,by,bh,t,{pose:'walk',face:'curious'},FIT,G)
  shadow(c,bx-130,by,50);wurst(c,bx-130,by,180*.62,t,{pose:'walk',face:'happy'})
  passer(c,mix(-100,900,u),1445,580,t,WALKERS[0],false);passer(c,mix(2700,1700,u),1455,600,t+.4,WALKERS[1],true)}))
// 2 · Kaufen · Reparieren · Verkaufen — lateral pan over stall A → repair table → stall B
add(B.kaufen-.15,B.lampe-.05,(c,t,u)=>{cam(c,'fleaMIL',[1.12,900,980],[1.12,1700,980],u,'gold',()=>{
  vendors(c,t)
  const [hx,hy,hh]=FL.REPAIR.hero;shadow(c,hx,hy,150);brunoFit(c,hx,hy,hh,t,{pose:'point',face:'think'},FIT,G);FL.repairFront(c)
  brokenLamp(c,FL.LAMPSPOT[0]-160,FL.LAMPSPOT[1],170,1);screwdriver(c,FL.LAMPSPOT[0]+40,FL.LAMPSPOT[1]-10,.9,-.9+.15*sin(t*14))
  shadow(c,640,1430,120);crowdP(c,640,1430,600,t,22,{face:'curious'})
  passer(c,mix(2900,1900,u),1455,600,t,WALKERS[2],true)},{lin:1})
  kw(c,t,B.kaufen,B.lampe+.1,'KAUFEN',1520,250,100,'#ffcf3f');kw(c,t,B.rep,B.lampe+.1,'REPARIEREN',1520,380,100,'#7cf03a');kw(c,t,B.verk,B.lampe+.1,'VERKAUFEN',1520,510,100,'#5ad0ff')})
// 3 · stall A: the broken lamp, price tag 2 €, coin flies to the vendor
add(B.lampe-.05,B.verk2-.25,(c,t,u)=>{const tc=B.zwei+.05
 cam(c,'fleaMIL',[1.45,700,1000],[1.7,700,990],u,'gold',()=>{
  vendors(c,t,0);const [vx,vy,vh]=FL.STALLS[0].vendor;shadow(c,vx,vy,120);crowdP(c,vx,vy,vh,t,3,{face:'smile'});FL.fleaFront(c,0)
  brokenLamp(c,560,1040,170,1);ptag(c,640,900,1.1,'2 €',.15*sin(t*3))
  const bx=900;shadow(c,bx,1430,150);brunoFit(c,bx,1430,640,t,{pose:'point',face:t<tc?'curious':'grin',flip:true},FIT,G)
  const k=clamp((t-tc)/.45);if(k>0&&k<1)coin(c,mix(820,vx+40,k),mix(1000,880,k)-sin(k*PI)*160,26,t*20)
  if(t>tc+.45)plus(c,vx,820,48,(t-tc-.45)/.8,'2 €','#ffcf3f')})})
// 4 · insert: screwdriver + sparks → the lamp lights up
add(B.verk2-.25,B.zwanzig-.05,(c,t,u)=>{const on=t>B.verk2+.35?1:0
 cam(c,'fleaMIL',[2.4,1240,1020],[2.7,1250,1030],u,'gold',()=>{
  const [hx,hy,hh]=FL.REPAIR.hero;brunoFit(c,hx,hy,hh,t,{pose:'idle',face:on?'happy':'think'},FIT,G);FL.repairFront(c)
  if(on){c.save();c.translate(FL.LAMPSPOT[0]-120,FL.LAMPSPOT[1]);lampProp(c,0,0,190,.85+.15*sin(t*25));c.restore()}else brokenLamp(c,FL.LAMPSPOT[0]-120,FL.LAMPSPOT[1],190,1)
  const sx=FL.LAMPSPOT[0]-60,sy=FL.LAMPSPOT[1]-110;screwdriver(c,sx+30,sy+10,1,-1.1+.25*sin(t*22));sparks(c,sx,sy,1,t,on?0:1)
  if(on)for(let k=0;k<3;k++)sparkle(c,FL.LAMPSPOT[0]-120+(k-1)*120,FL.LAMPSPOT[1]-260+(k%2)*50,.8,clamp(1-(t-B.verk2-.35)*1.5))})})
// 5 · buyer pays 20 €, +18 €
add(B.zwanzig-.05,B.rad-.05,(c,t,u)=>{
 cam(c,'fleaMIL',[1.35,1150,1000],[1.25,1200,980],u,'gold',()=>{
  vendors(c,t);const [hx,hy,hh]=FL.REPAIR.hero;shadow(c,hx,hy,150);brunoFit(c,hx,hy,hh,t,{pose:'wave',face:'grin'},FIT,G);FL.repairFront(c)
  c.save();c.translate(FL.LAMPSPOT[0]-170,FL.LAMPSPOT[1]);lampProp(c,0,0,170,.9);c.restore()
  shadow(c,820,1440,130);crowdP(c,820,1440,600,t,8,{face:'happy'});note(c,960,1030+8*sin(t*6),1.1,'20',-.2)
})
 plus(c,1420,640,64,(t-B.zwanzig-.25)/.9,'+18 €');kw(c,t,B.zwanzig,B.rad+.05,'2 € → 20 €',1250,200,120,'#7cf03a')})
// 6 · the old bike: rusty → a rag wipe → shiny
add(B.rad-.05,B.verk3-.1,(c,t,u)=>{const wp=clamp((t-(B.zehn+.15))/.6)
 cam(c,'fleaMIL',[1.35,1700,1080],[1.6,1740,1110],u,'gold',()=>{
  vendors(c,t);const bx=1880,by=1440
  c.save();c.beginPath();c.rect(bx-260+520*wp,by-300,800,320);c.clip();bike(c,bx,by,1.1,0,t);c.restore()
  if(wp>0){c.save();c.beginPath();c.rect(bx-260,by-300,520*wp,320);c.clip();bike(c,bx,by,1.1,1,t);c.restore()}
  if(wp>0&&wp<1){const rx=bx-260+520*wp;R(c,rx-40,by-230+30*sin(t*30),80,60,'#5ad0ff',5,14);sparkle(c,rx-60,by-150,.9,1)}
  if(wp>=1)for(let k=0;k<3;k++)sparkle(c,bx-140+k*130,by-260+(k%2)*80,.7+.2*sin(t*12+k),.9)
  ptag(c,bx+60,by-250,1,wp<1?'10 €':'80 €',.2*sin(t*3),wp<1?'#fffaf0':'#ffe07a')
  shadow(c,1500,1430,150);brunoFit(c,1500,1430,640,t,{pose:'point',face:wp<1?'think':'proud'},FIT,G)
  shadow(c,1300,1440,70);wurst(c,1300,1440,180,t,{face:'happy'})})})
// 7 · sold: buyer pushes the shiny bike away, Bruno waves the cash, wider
add(B.verk3-.1,B.tag5-.4,(c,t,u)=>{const k=clamp((t-B.achtzig)/1.2)
 cam(c,'fleaMIL',[1.25,1700,1060],[1.0,1500,900],u,'gold',()=>{
  vendors(c,t);const bx=mix(1880,2300,k);bike(c,bx,1440,1.1,1,t);shadow(c,bx+170,1440,110);crowdP(c,bx+170,1440,600,t,11,{face:'happy',flip:true})
  shadow(c,1600,1430,150);brunoFit(c,1600,1430,640,t,{pose:'wave',face:'laugh'},FIT,G);note(c,1740,640+12*sin(t*13),1.3,'50',.3);note(c,1790,670+12*sin(t*13+1),1.3,'20',-.1);note(c,1720,700+12*sin(t*13+2),1.3,'10',.1)
  shadow(c,1400,1440,70);wurst(c,1400,1440,180,t,{pose:'bark',face:'bark'})
})
 plus(c,1500,480,64,(t-B.achtzig-.1)/.9,'+70 €');kw(c,t,B.verk3+.3,B.tag5-.3,'10 € → 80 €',1000,200,120,'#7cf03a')})
// 8 · TAG 5: 1.000 € — very wide, Bruno small jumping with Wurst barking
add(B.tag5-.4,B.tag7-.2,(c,t,u)=>{
 cam(c,'fleaMIL',[.84,1300,820],[.9,1300,700],u,'gold',()=>{
  vendors(c,t);const bx=1250,by=1170,bh=640*.62,j=Math.abs(sin((t-B.tag5)*7))*40*(t>B.tag5?1:0)
  shadow(c,bx,by,bh*.24);brunoFit(c,bx,by-j,bh,t,{pose:'wave',face:'laugh'},FIT,G)
  shadow(c,bx+130,by,50);wurst(c,bx+130,by-Math.abs(sin((t-B.tag5)*9))*18,180*.62,t,{pose:'bark',face:'bark'})
  passer(c,mix(-100,800,u),1445,580,t,WALKERS[3],false);passer(c,mix(2700,1900,u),1450,600,t,WALKERS[4],true)})
 kw(c,t,B.tag5,B.tag7-.2,'TAG 5: 1.000 €',1100,300,130,'#ffcf3f')})
// ================================================================= EVENING UNDER THE BRIDGE
// 9 · bridge wide, evening, Bruno tiny in the arch with a candle — push in
add(B.tag7-.2,B.rech-.15,(c,t,u)=>{
 cam(c,'bridgeWideMIL',[.86,1300,800],[1.25,1780,1020],u,'evening',()=>{
  const x=BR.BEDW.x+60,y=BR.BEDW.y;shadow(c,x,y,40);brunoFit(c,x,y,200,t,{pose:'idle',face:'worried'},FIT,G);wurst(c,x-70,y,58,t,{face:'sleepy'})
  light(c,x+60,y-20,60,'#ffb050',.8+.2*sin(t*17))},{pre:(v)=>v.mid(()=>{for(const [x,y] of BR.WLAMPS)light(c,x,y,170,'#ffe6a0',.7);for(const [x,y] of BR.DECKLAMPS)light(c,x,y,90,'#ffe6a0',.7)})})
 kw(c,t,B.tag7,B.rech-.2,'TAG 7: 1.200 €',960,250,120,'#ffcf3f')})
// 10 · insert: Bruno writes on the cardboard (marker)
add(B.rech-.15,B.j200-.5,(c,t,u)=>{view2(c,'bridgeMIL',1.6,1300,1100,12);lookBg(c,'evening');c.fillStyle='rgba(20,12,40,.35)';c.fillRect(0,0,1920,1080)
 const s=1+.06*u;c.save();c.translate(960,540);c.scale(s,s);c.translate(-960,-540);cardboard(c,t,clamp((t-B.rech+.1)/1.5),0);c.restore();light(c,1500,200,600,'#ffb050',.25)})
// 11 · extreme close-up: worried face → «200 JAHRE»
add(B.j200-.5,B.neu-.15,(c,t,u)=>{
 cam(c,'bridgeMIL',[2.55,1250,900],[2.95,1250,880],u,'evening',()=>{brunoFit(c,1250,1430,640,t,{pose:'idle',face:t<B.j200+.4?'worried':'shocked'},FIT,G)},{pre:(v)=>v.mid(()=>light(c,BR.LAMP[0],BR.LAMP[1],400,'#ffe6a0',.6))})
 kw(c,t,B.j200,B.neu-.1,'200 JAHRE',1540,250,120,'#ff5a50')})
// 12 · pull out: Bruno gets up from the cardboard → idea bulb
add(B.neu-.15,B.sk-.05,(c,t,u)=>{
 cam(c,'bridgeMIL',[1.5,1250,1050],[1.0,1300,900],u,'evening',()=>{
  shadow(c,1250,1430,150);brunoFit(c,1250,1430,640,t,{pose:u>.45?'point':'idle',face:u>.45?'sly':'think'},FIT,G)
  shadow(c,1460,1430,70);wurst(c,1460,1430,180,t,{face:u>.45?'surprised':'sleepy'})
  bulb(c,1250,580,.9,clamp((u-.45)*4))},{pre:(v)=>v.mid(()=>light(c,BR.LAMP[0],BR.LAMP[1],420,'#ffe6a0',.7))})})
// ================================================================= SUPPENKÜCHE
const seatFill=(c,k,t,skip=-1)=>{SO.SEATS[k].forEach(([x,y,h],i)=>{if(i!==skip)crowdP(c,x,y,h,t*.3+i+k,i*5+k*7+30)})}
// 13 · wide hall, everybody eats; Bruno tiny at a far table
add(B.sk-.05,B.typ-.2,(c,t,u)=>{const [hx]=SO.SEATS[2][1];const v=view2(c,'soupMIL',mix(.84,1.0,E(u)),mix(1300,Math.max(1010,1300+(hx-1300)*.55),E(u)),mix(760,820,E(u)));lookBg(c,'inside')
 v.far(()=>{for(const r of [0,1,2]){seatFill(c,r,t,r===2?1:-1);if(r===2){const [x,y,h]=SO.SEATS[2][1];brunoFit(c,x,y,h,t,{pose:'idle',face:'happy'},FIT,G)}SO.soupFront(c,r)}
  for(let k=0;k<SO.SEATS[2].length;k+=2){const [x,y,h]=SO.SEATS[2][k];bowl(c,x,SO.tableTop(SO.ROWS[2])+6,h*.25,t)}})
 v.mid(()=>{seatFill(c,3,t);SO.soupFront(c,3);seatFill(c,4,t);SO.soupFront(c,4);const [fx,fy,fh]=SO.FELIX;felix(c,fx,fy,fh,t,'smile');SO.counterFront(c);SO.potSteam(c,t)})
 v.front();lookChars(c,'inside')})
// 14 · Felix ladles soup into Bruno's plate (close)
function ladle(c,x,y,s,tilt){c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);L(c,INK,16,0,0,0,-230);L(c,'#c9ccd6',10,0,0,0,-230);c.beginPath();c.arc(0,20,46,0,PI);c.fillStyle='#c9ccd6';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();O(c,0,22,40,10,'#e39a3a',0);c.restore()}
add(B.typ-.2,B.kumpel-.1,(c,t,u)=>{const p=((t-B.typ)%1.2)/1.2
 cam(c,'soupMIL',[1.75,2020,950],[1.6,1960,930],u,'inside',()=>{
  const [fx,fy,fh]=SO.FELIX;felix(c,fx,fy,fh,t,'smile');SO.counterFront(c);SO.potSteam(c,t)
  const bx=1560;shadow(c,bx,SO.WALK,150);brunoFit(c,bx,SO.WALK,620,t,{pose:'point',face:'happy',flip:false},FIT,G)
  const lx=mix(1920,1790,smooth(p*2))+(p>.5?0:0),ly=1010-sin(clamp(p*2)*PI)*90;ladle(c,lx,ly,1,p>.5?-.9:-.1)
  bowl(c,1760,1100,150,t);if(p>.5&&p<.8){for(let k=0;k<4;k++)O(c,1770,1040+((t*3+k*.25)%1)*50,8,10,'#e39a3a',3)}})})
// 15 · «dein neuer bester Kumpel Felix» — two-shot, slow arc
add(B.kumpel-.1,B.sagst-.3,(c,t,u)=>{
 cam(c,'soupMIL',[1.35,1700,900],[1.5,1840,930],u,'inside',()=>{
  const [fx,fy,fh]=SO.FELIX;felix(c,fx,fy,fh,t,t<B.kumpel+.8?'smile':'talk');SO.counterFront(c);SO.potSteam(c,t)
  const bx=1560;shadow(c,bx,SO.WALK,150);brunoFit(c,bx,SO.WALK,620,t,{pose:'idle',face:'smile'},FIT,G);bowl(c,1740,1080,140,t)
  heart(c,fx+60,560-((t*.8)%1)*80,1,clamp(1-((t*.8)%1)))})
 kw(c,t,B.kumpel+.6,B.sagst-.3,'FELIX',1300,270,150,'#40e0d0')})
// 16 · «Ich baue ein Imperium» — Bruno at the hero table, big gesture, push in
add(B.sagst-.3,B.felixF-.1,(c,t,u)=>{const up=t>W('baue',85)-.2
 const v=view2(c,'soupMIL',mix(1.35,1.85,E(u)),mix(900,800,E(u)),mix(1000,960,E(u)));lookBg(c,'inside')
 v.mid(()=>{seatFill(c,3,t);SO.soupFront(c,3);seatFill(c,4,t,1);const [x,y,h]=SO.HERO;brunoFit(c,x,y,h,t,{pose:up?'wave':'idle',face:up?'proud':'talk'},FIT,G);SO.soupFront(c,4);bowl(c,SO.BOWL_HERO[0]+40,SO.BOWL_HERO[1]-40,120,t)})
 v.front();lookChars(c,'inside');if(up)light(c,960,300,700,'#ffd24a',.25)
 kw(c,t,B.imp,B.felixF-.1,'IMPERIUM',1250,170,150,'#ffcf3f')})
// 17 · «Mit Suppe?» — Felix close, confused, big "?"
add(B.felixF-.1,B.nein-.05,(c,t,u)=>{
 cam(c,'soupMIL',[1.9,2060,880],[2.2,2100,860],u,'inside',()=>{const [fx,fy,fh]=SO.FELIX;felix(c,fx,fy,fh,t,'talk');SO.counterFront(c);SO.potSteam(c,t)
  ladle(c,fx-150,1000,1,-.3+.1*sin(t*3))})
 const a=clamp((t-B.felixF-.5)/.25);if(a>0){c.save();c.translate(1480,330);c.rotate(.15*sin(t*4));c.scale(.6+.4*E(a),.6+.4*E(a));text(c,'?',0,0,260,'#40e0d0',40,INK,400);c.restore()}})
// 18 · «Nein. Mit Currywurst.» — Bruno grins, thought bubble with a Currywurst
add(B.nein-.05,B.vor-.1,(c,t,u)=>{
 const v=view2(c,'soupMIL',mix(1.9,2.05,E(u)),mix(860,830,E(u)),mix(900,890,E(u)));lookBg(c,'inside')
 v.mid(()=>{seatFill(c,4,t,1);const [x,y,h]=SO.HERO;brunoFit(c,x,y,h,t,{pose:'point',face:t<B.curry?'sly':'grin'},FIT,G);SO.soupFront(c,4)})
 v.front();lookChars(c,'inside')
 thought(c,1400,470,600,400,(t-B.curry+.3)/.4,()=>curryTray(c,0,50,1.7,t))
 kw(c,t,B.curry,B.vor-.1,'CURRYWURST',1400,150,120,'#ff8a2a')})
// ================================================================= STADION
const QP:number[][]=(()=>{const out:number[][]=[];const Q=ST.QUEUE;let d=40
 for(let i=0;i+1<Q.length;i++){const [a,b]=Q[i],[c2,e]=Q[i+1],Ln=Math.hypot(c2-a,e-b);while(d<Ln){const k=d/Ln,y=b+(e-b)*k;out.push([a+(c2-a)*k+((out.length*37)%23-11)*ST.stadiumS(y),y+((out.length*53)%17-8)*ST.stadiumS(y)]);d+=150*ST.stadiumS(y)}d-=Ln}
 return out.sort((p,q)=>p[1]-q[1])})()
// queue people: front ones grumble/look at the watch; idx offset → different faces
const queue=(c,t,cond,face?)=>QP.forEach(([x,y],i)=>{const s=ST.stadiumS(y);if(cond(y)){shadow(c,x,y,60*s);crowdP(c,x,y,600*s,t+i*.37,i*5+7,face?{face}:{})}})
const OLDI={x:2180,y:1050,s:ST.stadiumS(1050)}
// 19 · stadium wide crane down: thousands in the queue to ONE Imbiss
add(B.vor-.1,B.nur-.45,(c,t,u)=>{
 cam(c,'stadiumMIL',[.84,1300,660],[.86,1300,770],u,'gold',()=>{const C=ST.CART
  queue(c,t,(y)=>y<C.y);shadow(c,C.x,C.y,170*C.s);imbiss(c,C.x,C.y,C.s,t);crowdP(c,C.x+30*C.s,C.y-170*C.s,560*C.s,t,9,{face:'worried'});imbiss(c,C.x,C.y,C.s,t)
  queue(c,t,(y)=>y>=C.y)},{pre:(v)=>{}})
 kw(c,t,B.tausende,B.nur-.45,'TAUSENDE',960,300,140,'#fff')})
// 20 · push in: the one Imbiss, sweating cook, «NUR 1 IMBISS»
function imbissCook(c,t,x,y,s,face='worried'){shadow(c,x,y,170*s);c.save();imbiss(c,x,y,s,t);c.restore()
 // the cook stands in the serving hatch: drawn clipped to the hatch rect
 c.save();c.beginPath();c.rect(x-200*s,y-330*s,400*s,150*s);c.clip();crowdP(c,x,y+150*s,600*s,t,9,{face});c.restore()}
add(B.nur-.45,B.kaufst-.15,(c,t,u)=>{
 cam(c,'stadiumMIL',[1.35,1450,980],[1.85,1600,960],u,'gold',()=>{const C=ST.CART
  queue(c,t,(y)=>y<C.y,'annoyed');imbissCook(c,t,C.x,C.y,C.s);queue(c,t,(y)=>y>=C.y,'annoyed')
  for(let k=0;k<3;k++){const p=((t*.9+k/3)%1);O(c,C.x+40*C.s+k*20,C.y-300*C.s+p*80,6,9,'#9fdcff',3)}})
 kw(c,t,B.nur,B.kaufst-.15,'NUR 1 IMBISS',1150,280,130,'#ffcf3f')})
// 21 · Bruno buys an old rusty cart (cash) — front plaza
add(B.kaufst-.15,B.nennst+.05,(c,t,u)=>{const tc=B.kaufst+.25
 cam(c,'stadiumMIL',[1.3,820,1110],[1.45,880,1125],u,'gold',()=>{
  queue(c,t,()=>true);shadow(c,760,1420,200);oldCart(c,760,1420,.95,0,t)
  shadow(c,330,1430,140);crowdP(c,330,1430,600,t,26,{face:'sly'})
  shadow(c,1220,1430,150);brunoFit(c,1220,1430,640,t,{pose:'point',face:'grin',flip:true},FIT,.6)
  const k=clamp((t-tc)/.5);if(k<1)note(c,mix(1100,420,k),mix(1040,1020,k)-sin(k*PI)*50,1.3,'50',k*6);else plus(c,330,700,56,(t-tc-.5)/.9,'−300 €','#ff5a50')})})
// 22 · insert: painting «WURST» on the old cart
add(B.nennst+.05,B.sitzt-.1,(c,t,u)=>{const p=clamp((t-B.nennst-.25)/(B.wurstW+.6-B.nennst-.25))
 cam(c,'stadiumMIL',[2.4,760,1140],[2.55,800,1150],u,'gold',()=>{oldCart(c,760,1420,.95,p,t)
  let n=Math.min(5,p*5);const bx=760+(-150+n*66)*.95,by=1420-245*.95;if(p<1)brush(c,bx,by+10*sin(t*20),1,.5);else brush(c,bx+60,by-40,1,.9)})})
// 23 · the shiny WURST cart: Wurst jumps on top
add(B.sitzt-.1,B.leute-.1,(c,t,u)=>{const C=ST.CART,s=C.s,k=clamp((t-B.sitzt+.05)/.6)
 cam(c,'stadiumMIL',[1.55,1600,960],[1.85,1620,930],u,'gold',()=>{
  queue(c,t,(y)=>y<C.y);shadow(c,C.x,C.y-6,170*s);wurstCart(c,C.x,C.y,s*1.05,t)
  shadow(c,C.x+360*s,C.y+10,150*s);brunoFit(c,C.x+360*s,C.y+10,640*s,t,{pose:'point',face:'grin'},FIT,.6)
  const wx=mix(C.x+250*s,C.x-60*s,k),wy=mix(C.y,C.y-445*s,smooth(k))-sin(k*PI)*160*s;wurst(c,wx,wy,180*s,t,{pose:k<1?'run':'idle',face:k<1?'happy':'proud',flip:true})
  if(k>=1)for(let i=0;i<3;i++)sparkle(c,C.x-60*s+(i-1)*70*s,C.y-560*s-(i%2)*30*s,.5,clamp(1-(t-B.sitzt-.55)))
  queue(c,t,(y)=>y>=C.y)})})
// 24 · people love her: phones up, flashes, hearts
const PH=[1,2,4,6,8,9,11]
add(B.leute-.1,B.tag15-.1,(c,t,u)=>{const C=ST.CART,s=C.s
 cam(c,'stadiumMIL',[1.75,1640,930],[1.45,1640,950],u,'gold',()=>{
  queue(c,t,(y)=>y<C.y-30);shadow(c,C.x,C.y-6,170*s);wurstCart(c,C.x,C.y,s*1.05,t);wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:t>B.leute+.6?'bark':'happy',flip:true})
  shadow(c,C.x+360*s,C.y+10,150*s);brunoFit(c,C.x+360*s,C.y+10,640*s,t,{pose:'wave',face:'laugh'},FIT,.6)
  const fans=[[C.x-480*s,C.y+60*s],[C.x-660*s,C.y+130*s],[C.x-840*s,C.y+40*s],[C.x+640*s,C.y+70*s],[C.x+820*s,C.y+140*s]]
  fans.sort((a,b)=>a[1]-b[1]).forEach(([x,y],i)=>{shadow(c,x,y,60*s);crowdP(c,x,y,600*s*1.05,t+i,PH[i],{pose:'phone',face:['happy','grin','laugh','smile','happy'][i],flip:x>C.x})
   const ff=((t*1.3+i*.29)%1);if(ff<.12){const px=x+(x>C.x?-1:1)*225*s,py=y-470*s;light(c,px,py,140*s,'#ffffff',1-ff/.12)}})
  for(let i=0;i<5;i++){const p=((t*.5+i/5)%1);heart(c,C.x-200*s+i*100*s,C.y-600*s-p*250*s,.6,clamp(1-p)*clamp(p*5))}})})
// 25 · TAG 15: 5.000 € — wide: the queue now at the WURST cart, the old Imbiss empty
add(B.tag15-.1,B.aus-.1,(c,t,u)=>{
 cam(c,'stadiumMIL',[.86,1350,770],[1.0,1500,840],u,'gold',()=>{const C=ST.CART,s=C.s
  shadow(c,OLDI.x,OLDI.y,170*OLDI.s);imbiss(c,OLDI.x,OLDI.y,OLDI.s,t,1);shadow(c,OLDI.x+300*OLDI.s,OLDI.y,60*OLDI.s);crowdP(c,OLDI.x+300*OLDI.s,OLDI.y,600*OLDI.s,t,9,{face:'sad'})
  queue(c,t,(y)=>y<C.y);shadow(c,C.x,C.y-6,170*s);wurstCart(c,C.x,C.y,s*1.05,t);wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:'happy',flip:true})
  shadow(c,C.x+360*s,C.y+10,150*s);brunoFit(c,C.x+360*s,C.y+10,640*s,t,{pose:'wave',face:'grin'},FIT,.6);queue(c,t,(y)=>y>=C.y)})
 kw(c,t,B.tag15,B.aus-.15,'TAG 15: 5.000 €',1100,300,130,'#ffcf3f')})
// ================================================================= FUSSGÄNGERZONE (Bruno 'clean' from here)
// cart + staff + queue at a zone spot; pop = 0..1 appear bounce
function zoneCart(c,t,C,i,pop=1,queueN=3,bruno=0){if(pop<=0)return;const s=C.s,b=pop<1?E(pop)*(1+.25*sin(pop*PI)):1
 c.save();c.translate(C.x,C.y);c.scale(b,b);c.translate(-C.x,-C.y)
 shadow(c,C.x+300*s,C.y,130*s);if(!bruno)crowdP(c,C.x+300*s,C.y,600*s,t+i,[13,18,24][i%3],{face:'happy'})
 shadow(c,C.x,C.y-6,170*s);wurstCart(c,C.x,C.y,s*1.05,t)
 for(let q=0;q<queueN;q++){const x=C.x-(470+q*170)*s,y=C.y+(q%2)*14*s;shadow(c,x,y,60*s);crowdP(c,x,y,600*s,t+q,i*11+q*3+40,{flip:false})}
 c.restore()}
// 26 · «Aus einem Wagen werden 3» — zone day, carts 2 + 3 pop in
add(B.aus-.1,B.aus2-.1,(c,t,u)=>{
 cam(c,'zoneMIL',[.88,1300,780],[.98,1250,820],u,'test',()=>{ZO.fountainWater(c,t)
  zoneCart(c,t,ZO.ZCART[1],1,clamp((t-B.drei)/.35),3);zoneCart(c,t,ZO.ZCART[2],2,clamp((t-B.drei-.18)/.35),3)
  const C=ZO.ZCART[0],s=C.s;zoneCart(c,t,C,0,1,4,1);wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:'happy',flip:true})
  shadow(c,C.x+330*s,C.y,150*s);brunoFit(c,C.x+330*s,C.y,640*s,t,{pose:t>B.drei?'wave':'idle',face:'grin'},'clean')
  passer(c,mix(-100,700,u),1450,600,t,WALKERS[5],false)})
 kw(c,t,B.drei,B.aus2-.1,'1 → 3',1300,260,150,'#ffcf3f')})
// 27 · «aus 3 werden 8» — city map, 8 pins
add(B.aus2-.1,B.tag30-.1,(c,t,u)=>{c.fillStyle='#2a4a7a';c.fillRect(0,0,1920,1080);const g=c.createRadialGradient(960,540,200,960,540,1100);g.addColorStop(0,'#3f6fb0');g.addColorStop(1,'#1a2a50');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 const n=t<B.acht-.2?3*clamp((t-B.aus2+.2)/.2):3+5*clamp((t-B.acht+.25)/.6)
 cityMap(c,t,n,1+.08*E(u));kw(c,t,B.acht,B.tag30-.1,'8 WAGEN',960,140,120,'#ffcf3f')})
// 28 · TAG 30: 180.000 € — close on proud Bruno → pull out wide over the zone (Bruno ≈15 %)
add(B.tag30-.1,B.dann-.1,(c,t,u)=>{const C=ZO.ZCART[0],s=C.s
 cam(c,'zoneMIL',[2.1,C.x+30*s,C.y-460*s],[.86,1300,790],u,'gold',()=>{ZO.fountainWater(c,t)
  zoneCart(c,t,ZO.ZCART[1],1,1,3);zoneCart(c,t,ZO.ZCART[2],2,1,3)
  zoneCart(c,t,C,0,1,5,1);wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:'proud',flip:true})
  shadow(c,C.x+330*s,C.y,150*s);brunoFit(c,C.x+330*s,C.y,640*s,t,{pose:'idle',face:'proud'},'clean')
  passer(c,mix(2800,1900,u),1450,600,t,WALKERS[6],true);passer(c,mix(-200,600,u),1430,590,t+.3,WALKERS[7],false)
  for(let i=0;i<4;i++){const x=mix(300+i*500,600+i*480,u),y=1040;shadow(c,x,y,60*ZO.zoneS(y));crowdP(c,x,y,640*ZO.zoneS(y),t+i,50+i*7,{pose:'walk',flip:i%2===1})}},{lin:0})
 kw(c,t,B.tag30,B.dann-.15,'TAG 30: 180.000 €',940,225,110,'#7cf03a')})
// ================================================================= INVESTOR + STADTFEST DREAM
// 29 · phone rings: close-up, Bruno answers
add(B.dann-.1,B.fest-.5,(c,t,u)=>{const C=ZO.ZCART[0],s=C.s,bx=C.x+330*s
 cam(c,'zoneMIL',[2.35,bx-60,C.y-470*s],[2.6,bx-40,C.y-480*s],u,'gold',()=>{zoneCart(c,t,C,0,1,0,1);brunoFit(c,bx,C.y,640*s,t,{pose:'phone',face:t<B.dann+.6?'surprised':'talk'},'clean')
  rings(c,bx+382*640*s/1156,C.y-760*640*s/1156,1,t)},{blur:0})
 callBubble(c,520,330,(t-B.dann-.1)/.4,t)})
// 30 · imagination: the Stadtfest square, 20 tents pop up
const EXTRA=[[430,940],[660,955],[1760,950],[2000,960],[150,1140],[1000,1120],[1600,1120],[2450,1140],[100,1350],[2500,1350],[380,1250],[2220,1250]]
const TT=[...FE.TENTS.map(T2=>[T2.x,T2.y,T2.col]),...EXTRA.map(([x,y],i)=>[x,y,['#ff8a2a','#2fa84f','#ffffff','#c45bff','#2f7de1','#e5302a'][i%6]])]
const TORD=TT.map((tt,i)=>i).sort((a,b)=>(TT[a][1] as number)-(TT[b][1] as number))
add(B.fest-.5,B.wenn-.1,(c,t,u)=>{
 cam(c,'festMIL',[.86,1300,820],[1.0,1300,760],u,'gold',()=>{
  TORD.forEach((i,k)=>{const [x,y,col]=TT[i] as any,s=FE.festS(y),p=clamp((t-(B.fest-.2)-k*.09)/.3);if(p<=0)return
   const b=E(p)*(1+.2*sin(p*PI));c.save();c.translate(x,y);c.scale(b,b);c.translate(-x,-y);FE.stall(c,x,y,1100*s*.9,1000*s*.5,col,i);FE.tent(c,x,y,1100*s,1000*s,col,0,{flap:.5+.5*sin(t*3+i)});c.restore()})
  for(const [x,y] of FE.FLIGHTS)light(c,x,y,120,'#fff6c0',.5+.3*sin(t*4+x))})
 dream(c,.85,t)
 kw(c,t,B.st20,B.wenn-.1,'20 STÄNDE',960,250,140,'#ff5a50');kw(c,t,B.party,B.wenn-.1,'GRÖSSTE PARTY DER STADT',960,860,80,'#ffcf3f')})
// 31 · «Tag 40 Millionär» — Bruno on the phone, dreamy, arc around
add(B.wenn-.1,B.q-.1,(c,t,u)=>{const C=ZO.ZCART[0],s=C.s,bx=C.x+330*s
 cam(c,'zoneMIL',[1.5,bx-380,C.y-330*s],[1.7,bx-250,C.y-380*s],u,{a:'gold',b:'evening',u:u*.6},()=>{ZO.fountainWater(c,t);zoneCart(c,t,ZO.ZCART[2],2,1,3)
  zoneCart(c,t,C,0,1,0,1);wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:'listening',flip:true});brunoFit(c,bx,C.y,640*s,t,{pose:'phone',face:t<B.m40?'talk':'proud'},'clean')})
 for(let i=0;i<8;i++){const x=140+i*230;if(x>1100&&x<1600)continue;const p=((t*.35+i*.37)%1);coin(c,x,-80+p*1250,36,t*6+i)}
 kw(c,t,B.m40,B.q-.1,'TAG 40: MILLIONÄR?',640,900,105,'#ffcf3f')})
// 32 · «Würdest du alles riskieren?» — slow push-in, coin flip, question card, 1 s music pause
add(B.q-.1,B.t1,(c,t,u)=>{const C=ZO.ZCART[0],s=C.s,bx=C.x+330*s
 cam(c,'zoneMIL',[2.2,bx+40,C.y-.8*640*s+60],[2.9,bx+40,C.y-.8*640*s+60],u,'evening',()=>{zoneCart(c,t,C,0,1,0,1);brunoFit(c,bx,C.y,640*s,t,{pose:'idle',face:'think'},'clean')},{lin:1})
 const g=c.createRadialGradient(960,480,300,960,540,1100);g.addColorStop(0,'#00000000');g.addColorStop(1,'#000000aa');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 const k=((t-B.q)%1.3)/1.3;coin(c,1500,620-sin(k*PI)*380,70,t*14);light(c,1500,620-sin(k*PI)*380,150,'#ffe07a',.45)
 qbox(c,t,B.q+.05,B.t1+.5)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:56.3,t1:122.06,draw}
