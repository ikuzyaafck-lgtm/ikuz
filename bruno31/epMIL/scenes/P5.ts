// P5 — finale (268.3 → 347.05): wakes under the bridge in his suit → taxi + deal partner → handshake call-back → stands up, dust →
// Felix hug → Wurst licks → phone 1.000.031 € → deal with soup kitchen (towerMIL vision) → "Ich?" + bark → terraceMIL sunset moral + CTA → black.
import {wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw,cta,layer,LW,LH} from '../kit'
import {lookBg,lookChars} from '../look'
import {brunoFit} from '../outfit'
import {crowdP,boss} from '../people'
import {handsInsert,bottle,taxi,dust,drool,speed} from '../props'
import * as BR from '../loc/bridgeMIL'
import * as TR from '../loc/terraceMIL'
import '../loc/officeMIL'
const INK='#211424'
const E=(u)=>smooth(u)
const W=(w,a,n=1)=>T.w(w,a,n)
// ---- beats (final timeline seconds)
const A={t0:268.3,unter:W('Unter',269),aber:W('Aber',270.5),anzug:W('Anzug',271),taxi:W('Taxi',272.5),mann:W('Mann',274),zerk:W('Zerknittert',275),
 herr:W('Herr',277),tage:W('50',278),ich:W('Ich',280.5),er:W('Er',282),genau:W('Genau',284),stehst:W('stehst',285),klopf:W('Klopfst',286),
 siehst:W('Und',288),felix:W('Felix',289),nimmst:W('nimmst',291),held:W('Held',292),wurst:W('Wurst',294),springt:W('springt',294.5),legt:W('legt',295.5),
 derMann:W('Der',297.5),vibr:W('vibriert',300),vorb:W('Vorbestellungen',302),mio:W('Million',303),gesch:W('geschafft',306),mit:W('Mit',307),
 legst:W('legst',309.5),darf:W('Darf',311),kumpel:W('Kumpel',313),fragt:W('fragt',314),also:W('Also',316),ja:W('Ja',318),hoch:W('Hochhaus',319),
 suppe:W('Suppenküche',321),fuer:W('Für',322.5),partner:W('Partner',324.5),zeigt:W('zeigt',325.5),ichF:W('Ich',327),wurst2:W('Wurst',328.5),
 mill:W('50',330),erst:W('erst',332.5),alles:W('Alles',336),aufg:W('aufgegeben',337.5),haett:W('hättest',339),schreib:W('Schreib',341),abo:W('abonniere',342.5),t1:347.05}
// ---- helpers
function cam(c,kind,a,b,u,L,mid,blur=0){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),blur);lookBg(c,L);v.mid(()=>mid(v));v.front();lookChars(c,L);return v}
// Bruno pivoting around his feet (ang -PI/2 = lying on his back, head to the left)
function lie(c,x,y,h,t,o,k,ang=-PI/2){c.save();c.translate(x,y);c.rotate(ang);brunoFit(c,0,0,h,t,o,'suit',k);c.restore()}
const LY=BR.FLOOR-120                       // y of lying Bruno's feet on the bare floor (body centred on it)
const BEDF=[BR.BED.x+330,BR.BED.y-48]           // feet of lying Bruno on the cardboard bed
function sweat(c,x,y,s,t){c.save();for(let k=0;k<3;k++){const u=((t*1.3+k/3)%1);c.globalAlpha=1-u;c.beginPath();const xx=x+k*s*.5,yy=y+u*s*1.2;c.moveTo(xx,yy-s*.35);c.quadraticCurveTo(xx+s*.22,yy,xx,yy+s*.12);c.quadraticCurveTo(xx-s*.22,yy,xx,yy-s*.35);c.fillStyle='#9fdcff';c.fill();c.lineWidth=s*.06;c.strokeStyle=INK;c.stroke()}c.restore()}
function qmarks(c,x,y,s,t){for(let k=0;k<3;k++){const a=t*2+k*2.1;text(c,'?',x+k*s*.9+sin(a)*s*.15,y-k*s*.5+cos(a*1.3)*s*.12,s*(1-k*.18),'#fff',s*.18,INK)}}
function hearts(c,x,y,s,t,t0){for(let k=0;k<6;k++){const u=((t-t0)*.6+k/6)%1;if(t<t0)return;const xx=x+sin(k*2.3+t*2)*s*1.4,yy=y-u*s*3;c.save();c.globalAlpha=1-u;c.translate(xx,yy);c.scale(s/60*(.6+u*.5),s/60*(.6+u*.5))
 c.beginPath();c.moveTo(0,18);c.bezierCurveTo(-40,-8,-22,-38,0,-18);c.bezierCurveTo(22,-38,40,-8,0,18);c.fillStyle='#ff4a6a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}}
function confetti(c,t,t0){if(t<t0)return;const u=t-t0;const COL=['#ffd24a','#ff4a6a','#4fd0ff','#7cf03a','#ff8a2a','#b06aff']
 for(let k=0;k<90;k++){const x=(k*211.3)%1920+sin(u*2+k)*40,y=-60+((u*(260+(k*37)%200))+(k*97)%500)-200;if(y>1100||y<-60)continue
  c.save();c.translate(x,y);c.rotate(u*4+k);c.scale(1,cos(u*6+k));c.fillStyle=COL[k%6];c.fillRect(-12,-7,24,14);c.restore()}}
// dust specks sitting on a sleeve region (screen space), deterministic
function specks(c,x0,y0,w,h,n,a=1){c.save();c.globalAlpha=a;for(let k=0;k<n;k++){const x=x0+((k*137.7)%w),y=y0+((k*71.3)%h);c.fillStyle=k%3?'rgba(186,170,146,.75)':'rgba(140,124,104,.7)';c.beginPath();c.ellipse(x,y,6+(k%4)*3,4+(k%3)*2,k,0,2*PI);c.fill()}c.restore()}
// navy suit arm (sleeve + white cuff + hand) — screen-space insert prop like handsInsert
function suitArm(c,x,y,rot,s,dustA,t){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 const R=(x,y,w,h,f,l,d)=>{c.beginPath();c.roundRect(x,y,w,h,d);c.fillStyle=f;c.fill();c.lineWidth=l;c.strokeStyle=INK;c.stroke()}
 R(-1300,-110,1080,220,'#27355a',9,40);for(let k=0;k<4;k++){c.beginPath();c.moveTo(-900+k*170,-100);c.quadraticCurveTo(-860+k*170,-20,-920+k*170,90);c.lineWidth=5;c.strokeStyle='#1b2643';c.stroke()}
 R(-260,-104,70,208,'#f4f4f8',8,14)
 c.beginPath();c.moveTo(-200,-80);c.quadraticCurveTo(-60,-110,40,-70);c.quadraticCurveTo(120,-50,150,-20);c.quadraticCurveTo(170,10,120,20);c.lineTo(40,10)
 c.quadraticCurveTo(70,60,30,90);c.quadraticCurveTo(-60,110,-200,85);c.closePath();c.fillStyle='#f4d0ae';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 if(dustA>0)specks(c,-1250,-95,1000,190,40,dustA)
 c.restore()}
function phoneScreen(c,x,y,w,rot,t){const h=w*2.05;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-w/2-18,-h/2-18,w+36,h+36,w*.16);c.fillStyle='#14141c';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.12);c.clip()
 const ok=t>=A.mio,g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,ok?'#3ad06a':'#ff9a2a');g.addColorStop(1,ok?'#0e7a3a':'#c44a10');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h)
 c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-w/2,-h/2,w,h*.14)
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 '+(w*.085)+'px Montserrat, sans-serif';c.fillText('BRUNOS SOSSE',0,-h*.43)
 c.font='800 '+(w*.075)+'px Montserrat, sans-serif';c.fillText('VORBESTELLUNGEN',0,-h*.25)
 const pop=ok?1+.25*Math.exp(-(t-A.mio)*6)*Math.abs(sin((t-A.mio)*16)):1
 c.save();c.translate(0,-h*.1);c.scale(pop,pop);c.font='900 '+(w*.15)+'px Montserrat, sans-serif';c.lineWidth=w*.03;c.strokeStyle='#0b0710';const val=ok?'1.000.031 €':'999.000 €';c.strokeText(val,0,0,w*.94);c.fillText(val,0,0,w*.94);c.restore()
 if(!ok){c.font='700 '+(w*.06)+'px Montserrat, sans-serif';c.fillText('Zahlung wird bearbeitet …',0,h*.06,w*.9);c.save();c.translate(0,h*.2);c.rotate(t*8);c.lineWidth=w*.03;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,w*.08,0,4.5);c.stroke();c.restore()}
 else{c.beginPath();c.arc(0,h*.14,w*.13,0,2*PI);c.fillStyle='#fff';c.fill();c.lineWidth=w*.035;c.strokeStyle='#18a04a';c.beginPath();c.moveTo(-w*.06,h*.14);c.lineTo(-w*.01,h*.14+w*.05);c.lineTo(w*.07,h*.14-w*.05);c.stroke()
  c.fillStyle='#fff';c.font='800 '+(w*.065)+'px Montserrat, sans-serif';c.fillText('Zahlung erfolgreich',0,h*.3,w*.9)}
 c.restore();c.restore()}
// ---- shots
type Shot={t:number,wipe?:boolean,d:(c:any,t:number,u:number)=>void}
const S:Shot[]=[]
const add=(t,d,wipe=false)=>S.push({t,d,wipe})
// 1 · black → eyes open: extreme close-up of Bruno's face lying under the bridge
add(A.t0,(c,t,u)=>{const k=E((t-A.t0)/2.6),[fx,fy]=BEDF
 const v=view2(c,'bridgeMIL',mix(3.1,2.75,k),mix(1000,1030,k),mix(1255,1250,k));lookBg(c,'fresh')
 v.mid(()=>lie(c,fx,fy,600,t,{pose:'idle',face:t<A.unter?'neutral':'surprised'},1));v.front();lookChars(c,'fresh')
 // eyelids (black, elliptic opening): closed → half → blink → open
 const tt=t-A.t0,e=tt<.15?0:tt<.45?(tt-.15)/.3*.45:tt<.6?.45-(tt-.45)/.15*.4:tt<1.05?.05+(tt-.6)/.45*.95:1
 if(e<1){c.save();c.beginPath();c.rect(-10,-10,1940,1100);c.ellipse(960,540,1250,Math.max(1,640*E(e)),0,0,2*PI);c.fillStyle='#000';c.fill('evenodd');c.restore()}})
// 2 · camera slides down the body: the suit (dusty, crumpled)
add(A.aber-.05,(c,t,u)=>{const [fx,fy]=BEDF;cam(c,'bridgeMIL',[2.4,1050,1230],[1.75,1330,1230],u,'fresh',()=>{
 shadow(c,fx-300,fy+40,330);lie(c,fx,fy,600,t,{pose:'idle',face:'surprised'},1)
 dust(c,fx-330,fy-120,90,((t-A.aber)%.8)/.8);dust(c,fx-200,fy-110,70,((t-A.aber-.4)%.8)/.8)})})
// 3 · insert: he looks at his sleeve — navy, white cuff, dust trickles
add(A.anzug-.15,(c,t,u)=>{view2(c,'bridgeMIL',1.8,1300,1000,14);lookBg(c,'fresh');c.fillStyle='rgba(20,10,30,.2)';c.fillRect(0,0,1920,1080)
 const sh=6*sin(t*25)*clamp(1-u);suitArm(c,700+sh+u*40,760-u*70,-.32,1,1,t)
 for(let k=0;k<12;k++){const v=((t*1.1+k/12)%1);c.globalAlpha=1-v;c.fillStyle='#c9b89c';c.beginPath();c.ellipse(300+k*55+sin(k)*20,700+v*380+k*6,7,5,0,0,2*PI);c.fill()}c.globalAlpha=1})
// 4 · WIDE: bridge, road, river — Bruno small on the sidewalk, the taxi arrives and stops, the partner climbs out
add(A.taxi-.15,(c,t,u)=>{const t0=A.taxi-.15,k=E(clamp((t-t0)/.95)),tx=mix(2950,BR.TAXI.x,k)
 cam(c,'bridgeWideMIL',[1.1,1750,1000],[.95,1480,900],clamp((t-t0)/1.4),'fresh',()=>{
  shadow(c,1820,BR.WFLOOR,170);lie(c,1980,BR.WFLOOR-45,320,t,{pose:'idle',face:t>A.taxi+.4?'surprised':'neutral'},1)
  const bt=t-A.mann+.1;if(bt>0){const up=E(clamp(bt/.45)),wx=mix(1200,1600,E(clamp((bt-.5)/1.2)))
   shadow(c,wx,BR.WFLOOR,60);boss(c,wx,BR.WFLOOR+(1-up)*110,250,t,{pose:bt>.5&&bt<1.7?'walk':'idle',face:'worried',tilt:-.06})}
  taxi(c,tx,BR.TAXI.y,BR.TAXI.s,-1,-(1-k)*3,k>.85?1:0)
  if(k<.95)speed(c,tx+340,BR.TAXI.y-200,180*(1-k),3,.6)})})
// 5 · medium close: the partner — crumpled, tired, worried (sweat drops)
add(A.zerk-.1,(c,t,u)=>{cam(c,'bridgeMIL',[1.75,1930,950],[2.0,1960,930],u,'fresh',()=>{
 shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:'idle',face:t<A.herr-.4?'worried':'surprised',flip:true,tilt:-.07+.02*sin(t*2)})
 sweat(c,2150,820,60,t)})})
// 6 · over lying Bruno: "Herr Bruno! 50 Tage …"
add(A.herr-.1,(c,t,u)=>{const [fx,fy]=BEDF;cam(c,'bridgeMIL',[1.2,1500,1060],[1.38,1560,1040],u,'fresh',()=>{
 shadow(c,fx-300,fy+40,330);lie(c,fx,fy,600,t,{pose:'idle',face:'surprised'},1)
 shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:t>A.tage?'point':'idle',face:'talk',flip:true,tilt:-.05})})
 kw(c,t,A.tage,A.ich-.15,'50 TAGE!',1250,250,150,'#ffd24a')})
// 7 · close partner "Ich habe Sie überall gesucht."
add(A.ich-.1,(c,t,u)=>{cam(c,'bridgeMIL',[2.1,1990,930],[2.25,1970,920],u,'fresh',()=>{
 shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:'shrug',face:'talk',flip:true,tilt:-.04});sweat(c,2150,820,60,t)})})
// 8 · handshake call-back: hand reaches out like in the hook, Bruno's sleeve dusty; "Genau wie damals" ghost of the office
add(A.er-.1,(c,t,u)=>{view2(c,'bridgeMIL',1.9,1500,1000,10);lookBg(c,'fresh')
 const gh=clamp((t-A.genau)/.25)*(1-clamp((t-A.genau-.7)/.4));if(gh>0){c.save();c.globalAlpha=gh*.55;view2(c,'officeMIL',1.9,1300,1000,10);c.restore()}
 c.fillStyle='rgba(20,10,30,.22)';c.fillRect(0,0,1920,1080)
 const g=E(clamp((t-A.er)/1.2))*.45;handsInsert(c,g,t);const gap=520*(1-g)+10
 specks(c,960-gap/2-1250,540+6*sin(t*3+1)-95,1000,190,46)
 if(gh>0){c.save();c.globalAlpha=gh*.25;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}})
// 9 · he stands up (≈70 % of the frame), partner next to him
add(A.stehst-.15,(c,t,u)=>{const k=E(clamp((t-A.stehst+.05)/.6)),[fx,fy]=BEDF
 cam(c,'bridgeMIL',[1.35,1640,990],[1.5,1660,970],u,'fresh',()=>{
  shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:'idle',face:'surprised',flip:true,tilt:-.04})
  shadow(c,mix(fx-300,1500,k),BR.FLOOR,150);lie(c,mix(fx,1500,k),mix(fy,BR.FLOOR,k),600+k*40,t,{pose:'idle',face:k<1?'surprised':'smile'},1,mix(-PI/2,0,k))
  if(k>.8)dust(c,1500,BR.FLOOR-340,140,((t-A.stehst-.6)%.6)/.6)})})
// 10 · detail: dust puffs fly off the jacket (still a bit dirty)
add(A.klopf-.1,(c,t,u)=>{const kd=mix(1,.45,clamp((t-A.klopf)/1.3))
 cam(c,'bridgeMIL',[2.3,1500,1010],[2.5,1520,1020],u,'fresh',()=>{
  shadow(c,1500,BR.FLOOR,150);brunoFit(c,1500,BR.FLOOR,640,t,{pose:'idle',face:'smile',tilt:.03*sin(t*14)},'suit',kd)
  for(const [o,dx,dy] of [[0,-60,-330],[.3,70,-260],[.6,-30,-200],[.9,50,-380]]){const v=((t-A.klopf-o)%1.2)/.7;if(t-A.klopf-o>0)dust(c,1500+dx,BR.FLOOR+dy,130,v)}})})
// 11 · "Und dann siehst du ihn": Bruno turns, curious → surprised
add(A.siehst-.1,(c,t,u)=>{cam(c,'bridgeMIL',[1.55,1560,960],[1.75,1530,940],u,'fresh',()=>{
 shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:'idle',face:'curious',flip:true})
 shadow(c,1500,BR.FLOOR,150);brunoFit(c,1500,BR.FLOOR,640,t,{pose:'idle',face:t<A.felix-.5?'curious':'surprised',flip:true},'suit',.45)})})
// 12 · WIDE: Felix runs in from far away along the sidewalk
add(A.felix-.1,(c,t,u)=>{const fxp=mix(250,1580,E(clamp((t-A.felix)/1.5)))
 cam(c,'bridgeWideMIL',[1.12,1250,1000],[1.25,1520,1040],u,'fresh',()=>{
  shadow(c,2000,BR.WFLOOR,60);boss(c,2000,BR.WFLOOR,250,t,{pose:'idle',face:'surprised',flip:true})
  shadow(c,1760,BR.WFLOOR,60);brunoFit(c,1760,BR.WFLOOR,250,t,{pose:'wave',face:'happy',flip:true},'suit',.45)
  shadow(c,fxp,BR.WFLOOR,55);felix(c,fxp,BR.WFLOOR,240,t,fxp<1570?'run':'smile');if(fxp<1500)speed(c,fxp-40,BR.WFLOOR-170,120,3,.5)})})
// 13 · the hug (overlapping, both laughing, hearts)
add(A.nimmst-.12,(c,t,u)=>{const b=Math.abs(sin((t-A.nimmst)*5))*12
 cam(c,'bridgeMIL',[1.5,1560,1000],[1.65,1580,990],u,'fresh',()=>{
  shadow(c,2050,BR.FLOOR,150);boss(c,2050,BR.FLOOR,640,t,{pose:'idle',face:'surprised',flip:true})
  shadow(c,1500,BR.FLOOR,180);brunoFit(c,1500,BR.FLOOR-b,640,t,{pose:'wave',face:'laugh'},'suit',.45)
  felix(c,1640,BR.FLOOR-b*.6,600,t,'smile');hearts(c,1560,640,60,t,A.nimmst+.3)})
 kw(c,t,A.held,A.held+1.2,'DU HELD!',520,230,140,'#7cf03a')})
// 14 · Wurst runs in, jumps — Bruno falls on his back
add(A.wurst-.3,(c,t,u)=>{const t0=A.wurst-.3,jt=A.springt,fall=E(clamp((t-jt-.2)/.45))
 cam(c,'bridgeMIL',[1.2,1450,1020],[1.3,1350,1050],u,'fresh',()=>{
  shadow(c,2100,BR.FLOOR,150);boss(c,2100,BR.FLOOR,640,t,{pose:'idle',face:'shocked',flip:true})
  shadow(c,1800,BR.FLOOR,150);felix(c,1800,BR.FLOOR,600,t,t>jt?'shock':'smile')
  shadow(c,mix(1500,1200,fall),BR.FLOOR,150+fall*120);lie(c,1500,BR.FLOOR-120*fall,640,t,{pose:'idle',face:fall>0?'laugh':'surprised'},.45,mix(0,-PI/2,fall))
  // wurst: run from the left, leap arc onto his chest
  let wx,wy,pose='run';if(t<jt){wx=mix(200,1050,clamp((t-t0)/(jt-t0)));wy=BR.FLOOR}
  else{const j=clamp((t-jt)/.55);wx=mix(1050,1180,j);wy=mix(BR.FLOOR,LY-35,j)-sin(j*PI)*330;pose=j<1?'run':'idle'}
  if(t<jt)shadow(c,wx,BR.FLOOR,70);wurst(c,wx,wy,180,t,{pose,face:'happy',tilt:t>jt&&t<jt+.4?.3:0})})})
// 15 · close: Wurst on his chest licking his face, drool flying, Bruno laughing
add(A.legt-.2,(c,t,u)=>{cam(c,'bridgeMIL',[1.9,1120,1220],[2.15,1060,1240],u,'fresh',()=>{
 shadow(c,1200,BR.FLOOR,330);lie(c,1500,LY,640,t,{pose:'idle',face:'laugh'},.45)
 const lk=sin(t*14)*16;wurst(c,1130+lk,LY-35,180,t,{face:'happy',flip:true,tilt:-.25+.15*sin(t*14)})
 drool(c,1000+lk,LY-110,200,(t*1.2)%1);drool(c,1030+lk,LY-90,160,(t*1.2+.5)%1)
 c.save();c.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const a=(t*3+k)%1;c.globalAlpha=(1-a)*.8;c.fillStyle='#e8fbff';c.beginPath();c.arc(990+sin(k*2.4)*90*a*2,LY-170-a*120,8,0,2*PI);c.fill()}c.restore()})})
// 16 · wipe → the partner's totally confused face
add(A.derMann-.15,(c,t,u)=>{cam(c,'bridgeMIL',[2.4,1980,920],[2.6,1975,905],u,'fresh',()=>{
 shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:'shrug',face:t<A.derMann+.9?'surprised':'think',flip:true,tilt:.1*sin(t*1.5)})})
 qmarks(c,1300,330,110,t)},true)
// 17 · pocket vibrates (Bruno still lying with Wurst) — push in to the pocket
add(A.vibr-.75,(c,t,u)=>{const vb=t>A.vibr-.1?1:0
 cam(c,'bridgeMIL',[1.5,1250,1180],[2.3,1320,1250],u,'fresh',()=>{
  shadow(c,1200,BR.FLOOR,330);const jx=vb*3*sin(t*90);lie(c,1500+jx,LY,640,t,{pose:'idle',face:vb?'surprised':'laugh'},.45)
  wurst(c,1120,LY-35,180,t,{face:vb?'surprised':'happy',flip:true})
  if(vb){const px=1500-.32*640,py=LY-60;c.save();c.strokeStyle='#fff';c.lineWidth=7;c.lineCap='round';for(const s of [-1,1])for(let k=0;k<3;k++){const r=40+k*22+((t*6)%1)*10;c.globalAlpha=.9-k*.25;c.beginPath();c.arc(px,py,r,s>0?-.7:PI-.7,s>0?.7:PI+.7);c.stroke()}c.restore();light(c,px,py,90,'#9fe0ff',.5)}})})
// 18 · phone close-up: 999.000 → 1.000.031 € — confetti, GESCHAFFT, +31 €
add(A.vorb-.25,(c,t,u)=>{c.save();c.filter='blur(14px)';c.drawImage(layer('bridgeMIL',0,0),-500,-260,LW*1.2,LH*1.2);c.restore();c.fillStyle='rgba(10,8,30,.25)';c.fillRect(0,0,1920,1080)
 const sh=t<A.mio?4*sin(t*70):0,py=540+10*sin(t*2)
 suitArm(c,720+sh,830,-1.0,1.05,.5,t)
 phoneScreen(c,760+sh,py+10,400,-.05+.01*sin(t*1.3),t)
 c.beginPath();c.ellipse(600,720,70,120,.5,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke()   // thumb
 confetti(c,t,A.mio)
 if(t>A.mio){light(c,760,500,700,'#7cf03a',.25*clamp(1-(t-A.mio)/1.5)+.08)}
 kw(c,t,A.gesch,A.mit-.1,'GESCHAFFT!',1370,400,130,'#ffd24a')
 kw(c,t,A.mit,A.legst-.1,'+31 €',1370,580,230,'#7cf03a')})
// 19 · three-shot: arm around Felix — "Mein bester Kumpel." (partner listens, Wurst at the feet)
add(A.legst-.1,(c,t,u)=>{cam(c,'bridgeMIL',[1.05,1420,960],[1.15,1520,960],u,'fresh',()=>{
 shadow(c,2050,BR.FLOOR,150);boss(c,2050,BR.FLOOR,640,t,{pose:'idle',face:'curious',flip:true})
 shadow(c,1340,BR.FLOOR,150);brunoFit(c,1340,BR.FLOOR,640,t,{pose:'idle',face:t<A.kumpel?'talk':'proud',flip:true,tilt:-.07},'suit',.45)
 shadow(c,1200,BR.FLOOR,150);felix(c,1200,BR.FLOOR,600,t,t>A.darf?'smile':'talk')
 shadow(c,1660,BR.FLOOR,70);wurst(c,1660,BR.FLOOR,180,t,{face:'happy',flip:true})})
 kw(c,t,A.kumpel,A.fragt-.1,'BESTER KUMPEL',1500,250,120,'#ffd24a')})
// 20 · the partner asks carefully: "Also … machen wir den Deal?" — hand out
add(A.fragt-.1,(c,t,u)=>{cam(c,'bridgeMIL',[1.6,1900,980],[1.85,1880,960],u,'fresh',()=>{
 shadow(c,1450,BR.FLOOR,150);brunoFit(c,1450,BR.FLOOR,640,t,{pose:'idle',face:'think'},'suit',.45)
 shadow(c,1960,BR.FLOOR,150);boss(c,1960,BR.FLOOR,640,t,{pose:t>A.also?'point':'idle',face:t>A.also?'talk':'worried',flip:true,tilt:-.03});sweat(c,2150,820,55,t)})})
// 21 · "Ja." — the handshake completes this time (+ sparkle)
add(A.ja-.15,(c,t,u)=>{view2(c,'bridgeMIL',1.9,1500,1000,10);lookBg(c,'fresh');c.fillStyle='rgba(20,10,30,.18)';c.fillRect(0,0,1920,1080)
 const g=.45+.55*E(clamp((t-A.ja)/.35)),gap=520*(1-g)+10;handsInsert(c,g,t);specks(c,960-gap/2-1250,540+6*sin(t*3+1)-95,1000,190,30,.6)
 kw(c,t,A.ja+.3,A.suppe-1.1,'DEAL!',960,250,180,'#ffd24a')})
// 22 · vision: the glass tower — "SUPPENKÜCHE – FÜR ALLE" on the ground floor, people from the bridge go in
add(A.suppe-1.0,(c,t,u)=>{const t0=A.suppe-1.0,on=E(clamp((t-A.suppe)/.35))
 cam(c,'towerMIL',[.86,1300,820],[1.12,1300,1000],u,'gold',()=>{
  const Sg=TR.SIGN;c.save();c.globalAlpha=.25+.75*on;text(c,'SUPPENKÜCHE – FÜR ALLE',Sg.x,Sg.y+4,74,on>0?'#ffd24a':'#8a8a9a',on>0?12:0,'#130f1b',Sg.w-70);c.restore()
  if(on>0)light(c,Sg.x,Sg.y,700,'#ffd24a',.35*on)
  ;[1,2,4,6,8,9,11].forEach((i,n)=>{const x=-250+(t-t0)*420-n*240;if(x>-220&&x<1150){shadow(c,x,TR.TFLOOR-n*4,60);crowdP(c,x,TR.TFLOOR-n*4,560,t+n,i,{pose:'walk',flip:false})}})
  shadow(c,1720,TR.TFLOOR,150);felix(c,1720,TR.TFLOOR,600,t,'smile')})
 // dreamy vision frame
 c.save();const R=c.createRadialGradient(960,540,420,960,540,1150);R.addColorStop(0,'rgba(255,255,255,0)');R.addColorStop(1,'rgba(255,250,235,.85)');c.fillStyle=R;c.fillRect(0,0,1920,1080);c.restore()
 kw(c,t,A.fuer,A.partner-.6,'FÜR ALLE VON DER BRÜCKE',960,980,80,'#fff')})
// 23 · "Und Felix wird mein Partner." — Bruno points at Felix
add(A.partner-.6,(c,t,u)=>{cam(c,'bridgeMIL',[1.3,1400,1000],[1.42,1380,990],u,'fresh',()=>{
 shadow(c,1200,BR.FLOOR,150);felix(c,1200,BR.FLOOR,600,t,'smile')
 shadow(c,1560,BR.FLOOR,150);brunoFit(c,1560,BR.FLOOR,640,t,{pose:'point',face:'grin',flip:true},'suit',.45)
 shadow(c,1800,BR.FLOOR,70);wurst(c,1800,BR.FLOOR,180,t,{face:'happy',flip:true})})
 kw(c,t,A.partner,A.zeigt-.1,'PARTNER',1350,240,150,'#7cf03a')})
// 24 · Felix close: points at himself — "Ich?"
add(A.zeigt-.1,(c,t,u)=>{cam(c,'bridgeMIL',[2.1,1220,960],[2.35,1215,940],u,'fresh',()=>{
 shadow(c,1200,BR.FLOOR,150);felix(c,1200+(t>A.ichF?4*sin(t*50)*clamp(1-(t-A.ichF)*2):0),BR.FLOOR,600,t,t>A.zeigt+.2?'shock':'smile')})
 kw(c,t,A.ichF,A.wurst2-.15,'ICH?',1450,330,200,'#fff')})
// 25 · Wurst barks
add(A.wurst2-.1,(c,t,u)=>{cam(c,'bridgeMIL',[2.6,1640,1300],[2.9,1650,1300],u,'fresh',()=>{
 shadow(c,1650,BR.FLOOR,80);wurst(c,1650,BR.FLOOR,180,t,{pose:t>A.wurst2+.55?'bark':'idle',face:t>A.wurst2+.55?'bark':'happy',flip:true})})
 kw(c,t,A.wurst2+.6,A.mill-.15,'WUFF!',1350,330,170,'#ffd24a')})
// 26 · terrace at sunset — wide establishing, the trio at the glass rail, city far below
const trio=(c,t,o:any={})=>{shadow(c,1050,TR.FLOOR,150);felix(c,1050,TR.FLOOR,600,t,'smile')
 shadow(c,1340,TR.FLOOR,150);brunoFit(c,1340,TR.FLOOR,640,t,{pose:o.pose||'idle',face:o.face||'smile',flip:o.flip},'suit',0)
 const wx=o.wx||1660;shadow(c,wx,TR.FLOOR,70);wurst(c,wx,TR.FLOOR,180,t,{face:o.wface||'happy',flip:true})}
const sunPass=(c)=>{light(c,1500,420,900,'#ffb04a',.22)}
add(A.mill-.1,(c,t,u)=>{cam(c,'terraceMIL',[.86,1240,850],[.98,1360,880],u,'evening',()=>trio(c,t));sunPass(c)
 kw(c,t,A.mill,A.erst-.15,'50 MILLIONEN',960,230,140,'#ffd24a')})
// 27 · through the glass: the old bridge far below
add(A.erst-.1,(c,t,u)=>{const s=mix(1.7,2.2,E(u)),B=TR.BRIDGEF,cx=B.x+40*(1-u),cy=B.y-60
 c.save();c.translate(960-cx*s,560-cy*s);c.scale(s,s);c.drawImage(layer('terraceMIL',0,0),0,0);c.restore();lookBg(c,'evening')
 const p=.5+.5*sin(t*4);light(c,960,560+60*s,300,'#ffe6a0',.25+.2*p)
 // steel rail top in the blurred foreground (we look down over it)
 c.save();c.filter='blur(6px)';c.fillStyle='#9aa3b8';c.fillRect(-20,905,1960,60);c.fillStyle='#e8ecf2';c.fillRect(-20,905,1960,16);c.fillStyle='rgba(191,232,255,.25)';c.fillRect(-20,965,1960,140);c.restore()})
// 28 · Bruno spots an empty bottle on the deck, picks it up, smiles
add(A.alles-.1,(c,t,u)=>{const t0=A.alles-.1,up=E(clamp((t-t0-1.1)/.6)),k=640/1156,hx=1340+383*k,hy=TR.FLOOR-683*k
 cam(c,'terraceMIL',[1.45,1380,1060],[1.6,1420,1060],u,'evening',()=>{
  trio(c,t,{wx:1800,pose:up>0?'point':'idle',face:t<t0+1.1?'curious':up<1?'surprised':'smile'})
  bottle(c,mix(TR.BOTTLE[0],hx,up),mix(TR.BOTTLE[1],hy+60,up),110,mix(-1.4,0,up))})
 sunPass(c)})
// 29 · epic slow pull-back + CTA (comment, ABONNIEREN pressed) → fade to black
add(A.haett-.6,(c,t,u)=>{const t0=A.haett-.6,k=clamp((t-t0)/(A.t1-1.2-t0))
 cam(c,'terraceMIL',[1.4,1360,960],[.82,1300,850],k,'evening',()=>trio(c,t,{pose:t>A.abo-.2&&t<A.abo+1.6?'point':'idle',face:t>A.abo?'grin':'smile',wface:t>A.abo+.3&&t<A.abo+.9?'bark':'happy'}))
 sunPass(c)
 kw(c,t,A.haett-.3,A.schreib-.1,'UND DU?',1420,250,150,'#fff')
 cta(c,t,A.schreib,A.schreib+.6,A.abo-.45,'comment',1420,250,.9)
 cta(c,t,A.abo-.4,A.abo+.75,A.t1-1.0,'abo',1420,250,.95)
 const f=clamp((t-(A.t1-1.6))/1.5);if(f>0){c.fillStyle='rgba(0,0,0,'+f+')';c.fillRect(0,0,1920,1080)}})
// ---- dispatcher (wipe transitions where marked)
function shotAt(t){let i=0;S.forEach((s,j)=>{if(t>=s.t)i=j});return i}
function run(c,i,t){const s=S[i],e=S[i+1]?S[i+1].t:A.t1;c.save();s.d(c,t,clamp((t-s.t)/(e-s.t)));c.restore()}
export function draw(c,t){
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 const i=shotAt(t),s=S[i],w=.35
 if(s.wipe&&i>0&&t<s.t+w){run(c,i-1,t);const x=-300+(2400)*E((t-s.t)/w);c.save();c.beginPath();c.moveTo(-10,-10);c.lineTo(x+300,-10);c.lineTo(x,1090);c.lineTo(-10,1090);c.closePath();c.clip();run(c,i,t);c.restore()
  c.save();c.strokeStyle='#fff';c.lineWidth=18;c.beginPath();c.moveTo(x+300,-10);c.lineTo(x,1090);c.stroke();c.restore()}
 else run(c,i,t)
 const sc=t-s.t;if(i>0&&!s.wipe&&sc<.08){c.save();c.globalAlpha=(.08-sc)/.08*.3;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
}
export const part={t0:268.3,t1:347.05,draw}
export const SHOT_TIMES=S.map(s=>s.t)
export const BEATS=A
