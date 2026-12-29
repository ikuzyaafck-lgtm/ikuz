// epFB · P4 (138.2 → 208.3 s): «Tag 4» Bolzplatz (yard97): Felix brings you, kids play, Lenni (10) nutmegs you, kids laugh,
// «wie meine Oma», tips (Ecke / Augen zu), sports-fact card, two goals → 41 % → «Tag 5» drill montage on trainingFB (58 → 70 → 90 %)
// → evening test match in the floodlit stadium (stadiumNightFB): TV cameras + fans, «alles weg», HOLZBEINE, Fehlpass ×2, Ballverlust,
// coach screams → bench (60 %, BANK) → night on the villa stairs (villaFrontFB, new): Wurst brings the ball again and again until you
// laugh → QUESTION 2 «Hättest du nach so einem Tag noch an dich geglaubt?» + music pause (picture keeps moving).
// HUD is global (top-left kept free). All times follow the VO via T.w.
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow,text} from '../../../core/style'
import {T} from '../T'
import {view2,light,cone,smooth,clamp,mix,sin,cos,PI,kw,qcard,darkness} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {man,crowdP as crowdP0} from '../../../epMIL/people'
import {brunoFit} from '../../../epMIL/outfit'
import {flash,shake} from '../../../epMIL/hud'
import {speed} from '../../../epMIL/props'
import {withSpec} from '../../../epNB/chars'
import {brunoKit,kitMan,KIT_HOME,KIT_AWAY,KIT_KEEPER,KIT_COACH,whistle,ball} from '../../fit'
import {LAMPS,YLAMP} from '../../../ep97/loc/yard97'
import '../../../ep97/loc/yard97'
import * as TR from '../../loc/trainingFB'
import * as SN from '../../loc/stadiumNightFB'
import * as VF from '../loc/villaFrontFB'
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n), WE=(s,a,n=1)=>T.we(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:138.2, tag4:W('Tag',138), suchst:W('suchst',139), bolz:W('Einen',141.3), kickt:W('Da',143.5), lenny:W('Lenny',145), zehn:W('Zehn',145.5),
 schaut:W('Er',147), sagt:W('sagt',148), oma:W('Oma',149), zeigt:W('Dann',150.2), ball1:W('Schau',151.5), ecke:W('Schau',152.9),
 ecke2:W('Ecke',153.3), wenn:W('Und',154), gucken:W('gucken',154.5), augen:W('Augen',155.8), viele:W('Viele',156.8), wer:W('Wer',158.4),
 verk:W('verkrampft',161), koerper:W('Der',162), schiesst:W('schießt',165), tor:W('Tor',165.8), noch:W('noch',166.6), koennen:W('Können',167.7),
 p41:W('41',168), tag5:W('Tag',169.9), morgen:W('Am',171), p58:W('58',173.5), p70:W('70',174.4), p90:W('90',175),
 abend:W('Am',176.5), test:W('Testspiel',177), kam:W('Kameras',178.5), fans:W('Fans',179.5), alle:W('Alle',180.5), ploetz:W('Und',182.3),
 weg:W('weg',183.5), beine:W('Deine',184.3), holz:W('Holz',185), fp1:W('Fehlpass',186), fp2:W('Fehlpass',186.8), verl:W('Ballverlust',187.9),
 trainer:W('Der',188.9), schreit:W('schreit',189.2), finale:W('Im',190), bank:W('Bank',191.2), p60:W('60',192), bank2:W('Bank',193.3),
 nacht:W('In',194.4), wurst:W('Wurst',197.4), weg2:W('schiebst',199.4), wieder:W('Sie',200.5), wieder2:W('Und',202), lachen:W('lachen',203.3),
 q:W('Hättest',204.5), qe:WE('geglaubt',206), t1:208.3}
// ---------------------------------------------------------------- props (episode-only)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
// coach: kitMan 'officer' without beret + moustache (grey hair), whistle on the chest
function coach(c,x,y,h,t,o:any={}){withSpec('officer',{hat:'none',moustache:false},()=>kitMan(c,'officer',x,y,h,t,o,KIT_COACH));whistle(c,x,y-h*.54,h/400)}
// kids (core 'kid' kind, runtime colour patches), always long trousers
const KIDS=[{},{hair:'#5a3a22',shirt:'#e0632a',shirtDark:'#b84a1e'},{hair:'#2a2020',shirt:'#2f7de1',shirtDark:'#2462b8',skin:'#d9a77e'},{hair:'#c4602a',shirt:'#d94a8a',shirtDark:'#b0386e'},{hair:'#3a2a1e',shirt:'#f2c230',shirtDark:'#c99a18'}]
const KTR=['#3a4a68','#4a3a2a','#2a3550','#3a3a44','#4a5a3a']
function kid(c,i,x,y,h,t,o:any={}){withSpec('kid',KIDS[i%5],()=>man(c,'kid',x,y,h,t,{...o,trousers:{c:KTR[i%5]}}))}
const lenni=(c,x,y,h,t,o:any={})=>kid(c,0,x,y,h,t,o)
// wooden legs overlay (comic «Holzbeine»): two planks over the shins of a standing brunoKit (x,y feet, h)
function woodLegs(c,x,y,h,a=1){if(a<=0)return;c.save();c.globalAlpha=a;for(const s of [-1,1]){const lx=x+s*h*.06,w=h*.065
 R(c,lx-w/2,y-h*.205,w,h*.17,'#b07a42',Math.max(3,h*.008),h*.01);for(let k=0;k<3;k++)L(c,'#7a4e26',Math.max(2,h*.004),lx-w*.3+k*w*.3,y-h*.2,lx-w*.25+k*w*.3,y-h*.05)
 O(c,lx+w*.1,y-h*.12,w*.14,w*.1,'#7a4e26',0)}c.restore()}
// TV camera on a tripod (s 1 ≈ 300 px tall), REC light blinks
function tvCam(c,x,y,s,t,flip=false){c.save();c.translate(x,y);c.scale(flip?-s:s,s);c.lineJoin='round'
 L(c,INK,14,0,-170,-70,0);L(c,INK,14,0,-170,70,0);L(c,INK,14,0,-170,0,0);L(c,'#5a6274',8,0,-170,-70,0);L(c,'#5a6274',8,0,-170,70,0);L(c,'#5a6274',8,0,-170,0,0)
 R(c,-90,-270,200,100,'#2a2d38',7,14);R(c,110,-252,70,64,'#1a1c24',6,8);O(c,186,-220,16,30,'#7fb8ff',5);R(c,-60,-300,90,30,'#3a3e4a',5,6)
 R(c,-70,-250,90,30,'#ffffff',4,4);c.save();c.translate(-25,-235);c.scale(flip?-1:1,1);c.font='900 20px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1f56c8';c.fillText('TV',0,0);c.restore()
 if(sin(t*6)>0){O(c,70,-250,9,9,'#ff3b30',3);c.globalCompositeOperation='lighter';O(c,70,-250,20,20,'rgba(255,60,40,.35)',0)}
 c.restore()}
// dugout (stadium bench with a plexi roof): front panel hides the legs of seated people
function dugoutBack(c,x,y,w,s){c.save();c.translate(x,y);c.scale(s,s);R(c,-w/2,-560,w,560,'#1a2240',7,20);R(c,-w/2+20,-540,w-40,200,'rgba(180,210,255,.25)',5,14)
 R(c,-w/2+30,-250,w-60,40,'#1f56c8',5,6);c.restore()}
function dugoutFront(c,x,y,w,s){c.save();c.translate(x,y);c.scale(s,s);R(c,-w/2,-210,w,210,'#1f56c8',7,10);R(c,-w/2,-210,w,30,'#f4f6fb',5,6)
 c.font='900 italic 64px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff';c.lineWidth=10;c.strokeStyle=INK;c.strokeText('FC BLITZ',0,-90);c.fillText('FC BLITZ',0,-90);c.restore()}
// Bruno sitting on a stair tread (front view): clean outfit torso (clipped at the hip) + bent legs going down to the next step
function brunoSit(c,x,y,h,t,o:any={},drop=.19,dir=1){
 const lw=Math.max(3,h*.01),fy=y+h*drop
 shadow(c,x+dir*h*.18,fy,h*.3)
 const hip=[x+dir*h*.02,y-h*.06],leg=(k,f,w)=>{c.save();c.lineCap='round';c.lineJoin='round'
   L(c,INK,h*.07+lw*2,k[0],k[1],f[0],f[1]-h*.03);L(c,'#f4d0ae',h*.07,k[0],k[1],f[0],f[1]-h*.03)                       // shin
   c.beginPath();c.moveTo(hip[0],hip[1]);c.lineTo(k[0],k[1]);c.lineWidth=w+lw*2;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle='#ffc81e';c.stroke() // thigh in the wide shorts
   c.beginPath();c.ellipse(f[0]+dir*h*.03,f[1]-h*.02,h*.065,h*.032,0,0,7);c.fillStyle='#e0302a';c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()
   c.beginPath();c.ellipse(f[0]+dir*h*.03,f[1]-h*.004,h*.065,h*.012,0,0,7);c.fillStyle='#f4f6fb';c.fill();c.stroke();c.restore()}
 leg([x+dir*h*.25,y-h*.1],[x+dir*h*.33,fy-h*.005],h*.13)                                                                         // far leg
 c.save();c.beginPath();c.rect(x-h,y-h*2,h*2,h*2-h*.03);c.clip();brunoFit(c,x,y+h*.21,h,t,o,'clean');c.restore()
 leg([x+dir*h*.2,y-h*.13],[x+dir*h*.25,fy],h*.14)}                                                                               // near leg (knee up)
function sparkle(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();for(let i=0;i<8;i++){const r=i%2?10:40,an=i/8*2*PI;c.lineTo(cos(an)*r,sin(an)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
// screen-space big words
function bigT(c,s,x,y,n,col='#fff',rot=-.04,a=1,sc=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc)
 c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=n*.22;c.strokeStyle='#0b0710';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function pop(c,t,t0,t1,s,x,y,n,col='#ffd23f',rot=-.05){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),sc=.6+.4*smooth((t-t0)/.16)+.1*Math.exp(-(t-t0)*7)*sin((t-t0)*28)
 bigT(c,s,x,y,n,col,rot,a,sc)}
// stamp (red, rotated, slams in)
function stamp(c,t,t0,t1,s,x,y,n,rot=-.12){if(t<t0||t>t1)return;const u=(t-t0),a=smooth(u/.08)*(1-smooth((t-t1+.2)/.2)),sc=1+1.4*(1-smooth(u/.14))
 c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.font='900 '+n+'px '+F;const w=c.measureText(s).width
 R(c,-w/2-40,-n*.72,w+80,n*1.44,'rgba(255,255,255,.9)',0,18);c.lineWidth=12;c.strokeStyle='#e3262f';c.beginPath();c.roundRect(-w/2-40,-n*.72,w+80,n*1.44,18);c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e3262f';c.fillText(s,0,n*.04);c.restore()}
// speech bubble (screen space) pointing to (px,py)
function bubble(c,t,t0,t1,s,x,y,n,px,py){if(t<t0||t>t1)return;const a=smooth((t-t0)/.15)*(1-smooth((t-t1+.2)/.2)),k=.8+.2*smooth((t-t0)/.2)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(k,k);c.font='900 '+n+'px '+F;const w=c.measureText(s).width+70,h=n*1.6
 c.beginPath();c.moveTo(-w*.1,h/2-4);c.lineTo((px-x)/k,(py-y)/k);c.lineTo(w*.12,h/2-4);c.closePath();c.fillStyle='#fffaf0';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 R(c,-w/2,-h/2,w,h,'#fffaf0',8,h/2);c.beginPath();c.moveTo(-w*.1+4,h/2-8);c.lineTo(w*.12-4,h/2-8);c.lineWidth=12;c.strokeStyle='#fffaf0';c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText(s,0,4);c.restore()}
// fact card (sports fact, 2 lines + tag)
function factCard(c,t,t0,t1,tag,l1,l2,x=1300,y=300){if(t<t0||t>t1)return;const a=smooth((t-t0)/.25)*(1-smooth((t-t1+.3)/.3)),dy=(1-smooth((t-t0)/.3))*60
 c.save();c.globalAlpha=a;c.translate(x,y+dy);c.rotate(-.02);R(c,-560,-150,1120,300,'#fffaf0',10,34);R(c,-560,-210,420,80,'#1f56c8',8,22)
 text(c,tag,-350,-170,40,'#fff',0,INK,380);text(c,l1,0,-50,74,INK,0,INK,1040);text(c,l2,0,60,74,'#e3262f',0,INK,1040);c.restore()}
// question card in the upper part (faces stay visible below it); two big lines
function qbox(c,t,t0,t1,l1,l2){if(t<t0||t>t1)return;const a=smooth((t-t0)/.3)*(1-smooth((t-t1+.3)/.3)),y=260-(1-smooth((t-t0)/.35))*60
 c.save();c.globalAlpha=a;c.translate(1210,y);c.rotate(-.012);R(c,-690,-150,1380,300,'#fffaf0',10,36);R(c,-690,-215,300,84,'#FF6B62',8,24);text(c,'FRAGE',-540,-173,48,'#fff',9,INK,260)
 text(c,l1,0,-52,80,INK,0,INK,1300);text(c,l2,0,62,80,INK,0,INK,1300);c.restore()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// ================================================================= BOLZPLATZ (yard97)
const yS=(y)=>.55+(y-1150)/270*.45, yh=(y)=>640*yS(y)
function lamps(c,a){if(a<=0)return;for(const x of LAMPS){light(c,x,YLAMP+12,160,'#ffd890',a);cone(c,x,YLAMP+30,1440,220,'#ffd890',a*.35)}}
// kids playing in the back of the pitch (looped run, a ball between them)
function kidsPlay(c,t,n=3,watch=0){for(let i=0;i<n;i++){const ph=t*.7+i*2.1,y=1175+(i%2)*35,x=watch?[1700,1880,2060][i]:1500+260*sin(ph)+i*190,h=yh(y)*.72
  shadow(c,x,y,h*.22);kid(c,i+1,x,y,h,t+i,{pose:watch?(watch>1?'panic':'idle'):'run',face:watch>1?'laugh':watch?'curious':'happy',flip:watch?true:cos(ph)<0})}
 if(!watch){const bx=1650+300*sin(t*1.3),by=1200;ball(c,bx,by-14,14,t*9)}}
// 1 · Tag 4: crane down over the courtyard, Bruno (hoodie, incognito) + Felix walk in on the footpath, kids play behind the fence
add(B.t0,B.bolz-.1,(c,t,u)=>cam(c,'yard97',[.92,1300,760],[1.0,1150,960],u,'gold',()=>{
  kidsPlay(c,t)
  const bx=mix(720,1120,u),by=1440,bh=640*1.02;shadow(c,bx-230,by,130);felix(c,bx-230,by,bh*.97,t,'talk')
  shadow(c,bx,by,150);brunoFit(c,bx,by,bh,t,{pose:'walk',face:t<B.suchst+1?'worried':'curious',flip:false},'clean')},
 {post:()=>pop(c,t,B.tag4,B.tag4+1.6,'TAG 4',1250,250,170,'#ffffff')}))
// 2 · the old Bolzplatz: wide pan along the fence, kids play, Bruno stops at the side line
add(B.bolz-.1,B.kickt-.1,(c,t,u)=>cam(c,'yard97',[1.05,1050,1000],[1.12,1500,1020],u,'gold',()=>{
  kidsPlay(c,t)
  const by=1400,bh=yh(by);shadow(c,820,by,140);felix(c,820,by,bh*.97,t,'smile');shadow(c,1000,by,150);brunoFit(c,1000,by,bh,t,{pose:'idle',face:'curious'},'clean')}))
// 3 · Lenni (10) juggles the ball, name label
const LX=1560,LY=1330
add(B.kickt-.1,B.schaut-.05,(c,t,u)=>cam(c,'yard97',[1.25,1500,1040],[1.45,1520,1080],u,'gold',()=>{
  kidsPlay(c,t,2)
  const h=yh(LY)*.72,jy=Math.abs(sin((t-B.kickt)*PI*2.2));shadow(c,LX,LY,h*.25);lenni(c,LX,LY,h,t,{pose:'idle',face:'smug'})
  const bx=LX+h*.16,by=LY-h*.05-jy*h*.38;shadow(c,bx,LY,30);ball(c,bx,by,h*.06,t*6)
  const bh=yh(1420);shadow(c,1080,1420,150);brunoFit(c,1080,1420,bh,t,{pose:'idle',face:'curious'},'clean')},
 {post:()=>{if(t>B.lenny-.1)bubbleLabel(c,t,B.lenny-.1,B.schaut-.05)}}))
function bubbleLabel(c,t,t0,t1){const a=smooth((t-t0)/.15)*(1-smooth((t-t1+.2)/.2));if(a<=0)return;const k=.7+.3*smooth((t-t0)/.2)
 c.save();c.globalAlpha=a;c.translate(1440,250);c.scale(k,k);c.rotate(-.03);R(c,-260,-70,520,140,'#fffaf0',8,30);text(c,'LENNI',0,-8,84,INK,0,INK,480)
 if(t>B.zehn-.05){R(c,140,-110,190,80,'#ffd23f',7,20);text(c,'10 J.',235,-70,48,INK,0,INK,170)}c.restore()}
// 4 · nutmeg: Lenni dribbles at you, ball through your legs, you spin; kids + Felix laugh; «wie meine Oma»
const NUT=B.schaut+.35
add(B.schaut-.05,B.zeigt-.05,(c,t,u)=>{const sh=t>NUT+.5&&t<NUT+.9?shake(t,8):[0,0];c.save();c.translate(sh[0],sh[1])
 cam(c,'yard97',[1.2,1350,1060],[1.3,1300,1060],u,'gold',()=>{
  const lau=t>NUT+.55
  kidsPlay(c,t,3,lau?2:1)
  const by=1350,bh=yh(by),bx=1250,lh=bh*.72
  // Lenni runs right→left around Bruno (behind him), the ball rolls between his legs
  const k=clamp((t-B.schaut+.05)/1.3),lx=k<1?mix(1900,980,k):980,ly=k<1?by-40*sin(k*PI):by
  const bk=clamp((t-NUT)/.6),bl=bk<=0?[mix(1820,1330,clamp((t-B.schaut+.05)/.4)),by]:[mix(1330,880,bk),by]
  shadow(c,lx,ly,lh*.22);lenni(c,lx,ly,lh,t,{pose:k<1?'run':'idle',face:k<1?'grin':'smug',flip:k<1})
  if(bk>0&&bk<1){shadow(c,bl[0],bl[1],26);ball(c,bl[0],bl[1]-bh*.04,bh*.04,-t*14)}
  const spin=t>NUT+.15&&t<NUT+.55;shadow(c,bx,by,150);brunoFit(c,bx,by,bh,t,{pose:spin?'panic':'idle',face:t<NUT?'smug':t<NUT+.9?'shocked':'sad',flip:spin?Math.floor(t*10)%2===0:true},'clean')
  if(bk<=0||bk>=1){const p=bk<=0?bl:[880,by];shadow(c,p[0],p[1],26);ball(c,p[0],p[1]-bh*.04,bh*.04,0)}
  shadow(c,660,1430,130);felix(c,660,1430,yh(1430)*.97,t,lau?'smile':'talk')},
 {post:(v)=>{if(t>NUT+.4&&t<NUT+1.1)pop(c,t,NUT+.4,NUT+1.1,'TUNNEL!',1350,300,120,'#ffd23f')
   const [tx,ty,s]=v.tr(1);bubble(c,t,B.sagt+.3,B.zeigt-.1,'Du spielst wie meine Oma!',1000,180,60,tx+980*s,ty+(1350-yh(1350)*.72*.95)*s)}})
 c.restore()})
// 5 · Lenni shows it: «Schau nicht auf den Ball. Schau auf die Ecke.» – the corner of the left mini goal lights up
add(B.zeigt-.05,B.wenn-.1,(c,t,u)=>cam(c,'yard97',[1.3,1180,1060],[1.38,1120,1070],u,'gold',(v)=>{
  // mini goal left (posts x 700–840, y 1150–1300 baked); target ring in the top corner
  const ring=t>B.ecke2-.25,cx=730,cy=1180
  if(ring){const p=(t*1.6)%1;c.save();c.globalAlpha=1-p;O(c,cx,cy,30+p*50,30+p*50,'',0);c.lineWidth=8;c.strokeStyle='#ffd23f';c.stroke();c.restore();light(c,cx,cy,120,'#fff2a0',.8)}
  const by=1370,bh=yh(by);shadow(c,1250,by,150);brunoFit(c,1250,by,bh,t,{pose:'idle',face:ring?'surprised':'think',flip:true},'clean')
  shadow(c,1150,by+20,26);ball(c,1150,by+20-bh*.04,bh*.04,0)
  const lh=bh*.72;shadow(c,1520,1390,lh*.22);lenni(c,1520,1390,lh,t,{pose:t<B.ecke?'idle':'point',face:'talk',flip:true})},
 {post:()=>{stamp(c,t,B.ball1+.1,B.ecke-.05,'NICHT AUF DEN BALL',1000,930,64,-.04);pop(c,t,B.ecke2-.2,B.wenn,'AUF DIE ECKE!',1000,930,110,'#ffd23f')}}))
// 6 · «Und wenn alle gucken, mach kurz die Augen zu.» – kids gather and stare; Bruno closes his eyes (think), lamps flicker on
add(B.wenn-.1,B.viele-.1,(c,t,u)=>cam(c,'yard97',[1.15,1500,1020],[1.6,1350,1000],u,'gold',()=>{
  for(let i=0;i<4;i++){const x=1850+i*150,y=1240+(i%2)*40,h=yh(y)*.72;shadow(c,x,y,h*.22);kid(c,i,x,y,h,t+i,{pose:'idle',face:'curious',flip:true})}
  const by=1380,bh=yh(by);shadow(c,1330,by,150);brunoFit(c,1330,by,bh,t,{pose:'idle',face:t>B.augen-.1?'think':'worried'},'clean')
  shadow(c,1250,by+10,26);ball(c,1250+bh*.12,by+10-bh*.04,bh*.04,0);lamps(c,t>B.augen?clamp((t-B.augen)/.2)*(sin(t*60)>-.3?1:.4)*.8:0)},
 {post:()=>pop(c,t,B.augen-.1,B.viele,'AUGEN ZU',1300,240,130,'#ffffff')}))
// 7 · sports fact card over a slow push (dusk, lamps on); 2nd angle low from the side at «Der Körper…»
add(B.viele-.1,B.koerper-.05,(c,t,u)=>cam(c,'yard97',[1.0,1300,1000],[1.1,1250,1010],u,'gold',()=>{
  kidsPlay(c,t,3)
  const by=1400,bh=yh(by);shadow(c,1000,by,150);brunoFit(c,1000,by,bh,t,{pose:'idle',face:'think',tilt:.02*sin(t*2)},'clean')
  const lh=bh*.72;shadow(c,1260,by,lh*.22);lenni(c,1260,by,lh,t,{pose:'idle',face:'talk',flip:true});lamps(c,.8)},
 {post:()=>{factCard(c,t,B.wer-.1,B.koerper,'SPORT-FAKT','Wer unter Druck zu viel denkt,','VERKRAMPFT.',1300,250)
   if(t<B.wer-.1)pop(c,t,B.viele,B.wer-.1,'VIELE SPORTLER KENNEN DAS',1250,260,70,'#ffffff')}}))
add(B.koerper-.05,B.schiesst-.15,(c,t,u)=>cam(c,'yard97',[1.25,1500,1010],[1.32,1560,1020],u,'gold',()=>{
  const by=1390,bh=yh(by);shadow(c,1900,by,150);brunoFit(c,1900,by,bh,t,{pose:'idle',face:'proud',flip:true},'clean')
  shadow(c,1800,by+10,26);ball(c,1800,by+10-bh*.04,bh*.04,0);lamps(c,.8)},
 {post:()=>factCard(c,t,B.koerper,B.schiesst,'SPORT-FAKT','Der Körper kann mehr,','als der Kopf ihm zutraut.',640,300)}))
// 8 · you shoot into the left mini goal: TOR! – and another one; kids cheer, Felix jumps
const SH1=B.schiesst+.25,SH2=B.noch+.1
add(B.schiesst-.15,B.koennen-.05,(c,t,u)=>{const g1=t-SH1-.35,g2=t-SH2-.35,sh=(g1>0&&g1<.3)||(g2>0&&g2<.3)?shake(t,7):[0,0];c.save();c.translate(sh[0],sh[1])
 cam(c,'yard97',[1.15,1180,1060],[1.25,1120,1070],u,'gold',()=>{
  const GX=770,GY=1200
  for(const [ts,gy] of [[SH1,1220],[SH2,1180]] as any){const f=clamp((t-ts)/.35);if(t>ts){const x=mix(1080,GX,f),y=mix(1370,gy,f)-sin(f*PI)*80;ball(c,x,y,mix(24,16,f),t*14);if(f<1)speed(c,x+150,y-20,120,2,.5)}}
  if((g1>0&&g1<.4)||(g2>0&&g2<.4))light(c,GX,GY,180,'#fff2a0',.8)
  for(let i=0;i<3;i++){const x=1420+i*120,y=1250+(i%2)*40,h=yh(y)*.72,j=t>SH1+.35?Math.abs(sin(t*8+i))*h*.1:0;shadow(c,x,y,h*.22);kid(c,i,x,y-j,h,t+i,{pose:t>SH1+.35?'panic':'idle',face:t>SH1+.35?'happy':'curious',flip:true})}
  const by=1390,bh=yh(by),kick=(t>SH1-.15&&t<SH1+.2)||(t>SH2-.15&&t<SH2+.2);shadow(c,1170,by,150);brunoFit(c,1170,by,bh,t,{pose:kick?'run':t>SH1+.4?'wave':'idle',face:t>SH1+.35?'laugh':'think',flip:true},'clean')
  if(t<SH1||(t>SH1+.5&&t<SH2)){shadow(c,1080,by-10,26);ball(c,1080,1370,24,0)}
  const fj=t>SH1+.35?Math.abs(sin(t*7))*40:0;shadow(c,1760,1430,130);felix(c,1760,1430-fj,yh(1430)*.97,t,t>SH1+.35?'smile':'talk')},
 {post:()=>{pop(c,t,SH1+.35,SH1+1.0,'TOR!',820,930,190,'#ffd23f');pop(c,t,SH2+.35,B.koennen,'NOCH EINS!',820,930,130,'#ffffff')}})
 c.restore()})
// 9 · Dein Können 41 % – crane up, lamps on, Lenni high five (wave), sparkles
add(B.koennen-.05,B.tag5-.05,(c,t,u)=>cam(c,'yard97',[1.25,1450,1060],[1.0,1350,860],u,'gold',()=>{
  kidsPlay(c,t,3)
  const by=1390,bh=yh(by);shadow(c,1300,by,150);brunoFit(c,1300,by,bh,t,{pose:'wave',face:'proud'},'clean')
  const lh=bh*.72;shadow(c,1560,by,lh*.22);lenni(c,1560,by,lh,t,{pose:'wave',face:'happy',flip:true});lamps(c,.85)
  for(let k=0;k<5;k++)sparkle(c,1300+cos(t*2+k*1.3)*220,by-bh*.6+sin(t*2.4+k)*150,.6+.3*sin(t*5+k),clamp((t-B.p41)*3))},
 {post:()=>pop(c,t,B.p41-.05,B.tag5,'41 %',1350,280,200,'#7cf03a')}))
// ================================================================= TAG 5 · drill montage (trainingFB, morning)
const TS=(y)=>640*TR.trainS(y)
function ladder(c,x0,x1,y){const s=TR.trainS(y);for(let k=0;k<=10;k++){const x=mix(x0,x1,k/10);L(c,'#ffd23f',8*s+2,x,y-40*s,x-10*s,y+40*s)}L(c,'#ffd23f',6*s+2,x0,y-40*s,x1,y-40*s);L(c,'#ffd23f',6*s+2,x0-10*s,y+40*s,x1-10*s,y+40*s)}
function cone2(c,x,y){const s=TR.trainS(y);c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-40,0);c.lineTo(40,0);c.lineTo(10,-96);c.lineTo(-10,-96);c.closePath();c.fillStyle='#ff7a1a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();R(c,-26,-56,52,14,'#ffffff',0);c.restore()}
function coachBack(c,t,face='neutral'){const [x,y]=TR.COACH,s=TR.trainS(y);shadow(c,x,y,150*s);coach(c,x,y,640*s,t,{pose:'idle',face,flip:true})}
// 10 · ladder drill, fast feet
add(B.tag5-.05,B.morgen+1.0,(c,t,u)=>cam(c,'trainingFB',[1.05,1150,960],[1.15,1350,980],u,'fresh',()=>{
  coachBack(c,t,'curious');const y=1250,s=TR.trainS(y);ladder(c,900,1750,y);const x=mix(880,1720,clamp(u*1.1))
  shadow(c,x,y,150*s);brunoKit(c,x,y,640*s,t*1.6,{pose:'run',face:'grin'});speed(c,x-120*s,y-300*s,180,3,.45)},
 {post:()=>pop(c,t,B.tag5,B.tag5+1.4,'TAG 5',1300,250,170,'#ffffff')}))
// 11 · slalom dribble through the cones
add(B.morgen+1.0,B.p58-.55,(c,t,u)=>cam(c,'trainingFB',[1.3,1250,1000],[1.25,1450,1000],u,'fresh',()=>{
  const y=1250;for(let k=0;k<6;k++)cone2(c,950+k*160,y-30);const x=mix(900,1800,u),yy=y+50*sin(u*PI*6),s=TR.trainS(yy)
  shadow(c,x,yy,150*s);brunoKit(c,x,yy,640*s,t*1.4,{pose:'run',face:'grin'});ball(c,x+120*s,yy-30*s,30*s,t*14)}))
// 12 · juggling (keepy-uppy) → 58 %
add(B.p58-.55,B.p70-.05,(c,t,u)=>cam(c,'trainingFB',[1.5,1300,1020],[1.6,1300,1030],u,'fresh',()=>{
  coachBack(c,t,'surprised');const x=1300,y=1260,s=TR.trainS(y),h=640*s,jy=Math.abs(sin((t-B.p58)*PI*2.6));shadow(c,x,y,150*s);brunoKit(c,x,y,h,t,{pose:'idle',face:'proud'})
  shadow(c,x+h*.16,y,26*s);ball(c,x+h*.16,y-h*.08-jy*h*.45,h*.05,t*7)},
 {post:()=>pop(c,t,B.p58,B.p70,'58 %',1450,260,190,'#7cf03a')}))
// 13 · shot into the mini goal → 70 %
add(B.p70-.05,B.p90-.05,(c,t,u)=>cam(c,'trainingFB',[1.1,1650,980],[1.2,1740,990],u,'fresh',()=>{
  const [gx,gy]=TR.MINIGOAL[1],f=clamp((t-B.p70)/.35);const bx=mix(1550,gx,f),by=mix(1230,gy-60*TR.trainS(gy),f)-sin(f*PI)*60;ball(c,bx,by,mix(28,16,f),t*14);if(f<1&&f>0)speed(c,bx-30,by,140,2,.5)
  if(f>=1)light(c,gx,gy-60,160,'#fff2a0',.7)
  const y=1270,s=TR.trainS(y);shadow(c,1440,y,150*s);brunoKit(c,1440,y,640*s,t,{pose:t<B.p70+.2?'run':'wave',face:'grin'})},
 {post:()=>pop(c,t,B.p70,B.p90,'70 %',1100,260,190,'#7cf03a')}))
// 14 · volley into the top corner target, coach looks at his stopwatch → 90 %
add(B.p90-.05,B.abend-.05,(c,t,u)=>cam(c,'trainingFB',[1.15,1350,970],[1.0,1300,920],u,'fresh',()=>{
  coachBack(c,t,t>B.p90+.4?'surprised':'neutral')
  const tx=1700,ty=820,f=clamp((t-B.p90-.05)/.4)
  c.save();L(c,INK,10,tx-140,ty-150,tx-140,1080);L(c,INK,10,tx+140,ty-150,tx+140,1080);R(c,tx-150,ty-160,300,30,'#1f56c8',6,6);O(c,tx,ty,70,70,'',0);c.lineWidth=16;c.strokeStyle='#ffd23f';c.stroke();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()
  if(f>0){const x=mix(1300,tx,f),y=mix(1100,ty,f)-sin(f*PI)*120;ball(c,x,y,mix(30,20,f),t*14);if(f<1)speed(c,x-30,y,140,2,.5)}
  if(f>=1){light(c,tx,ty,220,'#fff2a0',.9*Math.exp(-(t-B.p90-.45)*2));for(let k=0;k<6;k++)sparkle(c,tx+cos(k)*120,ty+sin(k)*120,.7,Math.exp(-(t-B.p90-.45)*1.5))}
  const y=1260,s=TR.trainS(y);shadow(c,1200,y,150*s);brunoKit(c,1200,y,640*s,t,{pose:t<B.p90+.1?'run':'wave',face:t<B.p90+.4?'think':'laugh'})},
 {post:()=>pop(c,t,B.p90,B.abend+.1,'90 %',1100,250,200,'#ffc21a')}))
// ================================================================= TESTSPIEL (stadiumNightFB, floodlit evening)
const fS=(y)=>SN.fbS(y),fh=(y)=>640*fS(y)
function players(c,t,bx,by,o:any={}){
 kitMan(c,'astro',1300,890,fh(890),t,{pose:'idle',face:'neutral'},KIT_KEEPER)
 const H=[[900,1000,'astro2'],[1700,980,'operator'],[2050,1080,'drafter2']],A=[[1100,960,'newsboy'],[1500,1040,'kid'],[1950,960,'astro'],[700,1100,'operator']]
 H.forEach(([x,y,k],i)=>{const xx=(x as number)+40*sin(t*.9+i);shadow(c,xx,y,150*fS(y));withSpec(k,k==='astro2'?{hat:'none',hairStyle:'short'}:{hat:'none'},()=>kitMan(c,k,xx,y as number,fh(y),t+i,{pose:o.run?'run':'idle',face:'neutral',flip:i%2===1},KIT_HOME))})
 A.forEach(([x,y,k],i)=>{const xx=(x as number)+50*sin(t*1.1+i*2);shadow(c,xx,y,150*fS(y));withSpec(k,k==='newsboy'?{hat:'none',hairStyle:'short'}:{hat:'none'},()=>kitMan(c,k,xx,y as number,fh(y),t+i*.7,{pose:o.run?'run':'idle',face:o.laugh?'laugh':'smug',flip:i%2===0},KIT_AWAY))})}
function fanRow(c,t,y0,h,n,dy=0){for(let i=0;i<n;i++){const x=-80+i*(2760)/n,jy=-Math.abs(sin(t*6+i*1.3))*h*.04;crowdP(c,x,y0+dy+jy,h,t+i*.3,i+3,{pose:i%3?'panic':'idle',face:i%2?'happy':'grin'})}}
// 15 · Am Abend Testspiel: crane down from the floodlights over the pitch
add(B.abend-.05,B.kam-.05,(c,t,u)=>cam(c,'stadiumNightFB',[1.05,1300,560],[.9,1300,860],u,'inside',(v)=>{
  SN.goalFB(c,0);players(c,t,0,0,{run:1})
  const bx=mix(1100,1400,u),by=1180;shadow(c,bx,by,150*fS(by));brunoKit(c,bx,by,fh(by),t,{pose:'run',face:'grin'});ball(c,bx+120*fS(by),by-30*fS(by),34*fS(by),t*14)},
 {post:(v)=>{SN.floodPass(c,v,1,t);pop(c,t,B.test-.1,B.kam,'TESTSPIEL',1250,250,140,'#ffffff')}}))
// 16 · Kameras, Fans: TV cameras on the sideline (foreground), fans with scarves behind the boards
add(B.kam-.05,B.alle-.05,(c,t,u)=>cam(c,'stadiumNightFB',[1.2,1100,1050],[1.3,1450,1070],u,'inside',(v)=>{
  SN.goalFB(c,0);players(c,t,0,0)
  const by=1150;shadow(c,1300,by,150*fS(by));brunoKit(c,1300,by,fh(by),t,{pose:'idle',face:'neutral'})
  for(const [x,y,fl] of [[700,1400,false],[1900,1420,true],[2350,1350,true]] as any){const s=fS(y);shadow(c,x,y,160*s);tvCam(c,x,y,s*1.1,t+x,fl);shadow(c,x+(fl?150:-150)*s,y,140*s);man(c,'operator',x+(fl?150:-150)*s,y,fh(y),t,{pose:'idle',face:'neutral',flip:fl,trousers:{c:'#2a2a34'}})}},
 {post:(v)=>{SN.floodPass(c,v,1,t);fanRow(c,t,1280,560,8,mix(60,0,E(u)));pop(c,t,B.kam,B.fans,'KAMERAS',1300,240,120,'#ffffff');pop(c,t,B.fans,B.alle,'FANS',1300,240,140,'#ffd23f')}}))
// 17 · Alle schauen nur auf dich: push in on Bruno, camera flashes, lens glints all around
add(B.alle-.05,B.ploetz-.05,(c,t,u)=>cam(c,'stadiumNightFB',[1.3,1300,1000],[1.75,1300,960],u,'inside',(v)=>{
  SN.goalFB(c,0);const by=1150;shadow(c,1300,by,150*fS(by));brunoKit(c,1300,by,fh(by),t,{pose:'idle',face:u<.5?'neutral':'worried'})},
 {post:(v)=>{SN.floodPass(c,v,1,t)
   for(let k=0;k<16;k++){const ph=(t*2.1+k*.29)%1;if(ph<.12){const x=200+((k*397)%1520),y=650+((k*211)%380);light(c,x,y,150,'#ffffff',1-ph/.12)}}
   pop(c,t,B.alle+.3,B.ploetz,'ALLE AUGEN AUF DICH',1250,200,80,'#ffffff')}}))
// 18 · Und plötzlich ist alles weg: close-up, world fades to dark, only Bruno, heartbeat vignette
add(B.ploetz-.05,B.beine-.05,(c,t,u)=>{const k=clamp((t-B.weg+.3)/.6)
 cam(c,'stadiumNightFB',[2.0,1300,900],[2.2,1300,895],u,'inside',(v)=>{const by=1150;brunoKit(c,1300,by,fh(by),t,{pose:'idle',face:k>.2?'scared':'worried'})},
 {post:(v)=>{SN.floodPass(c,v,1-k*.7,t);darkness(c,.85*k,[[960,500,520,1]]);const hb=Math.max(0,sin((t-B.ploetz)*PI*2.4))**6
   const R2=c.createRadialGradient(960,540,300,960,540,1100);R2.addColorStop(0,'rgba(0,0,0,0)');R2.addColorStop(1,'rgba(40,0,10,'+(.3+.35*hb)*k+')');c.fillStyle=R2;c.fillRect(0,0,1920,1080)
   pop(c,t,B.weg-.1,B.beine,'ALLES WEG',1300,880,110,'#ffffff')}})})
// 19 · Deine Beine sind aus Holz: comic stiff walk (rocking on wooden legs), HOLZBEINE
add(B.beine-.05,B.fp1-.1,(c,t,u)=>cam(c,'stadiumNightFB',[1.35,1250,960],[1.4,1400,960],u,'inside',(v)=>{
  SN.goalFB(c,0)
  for(let i=0;i<2;i++){const x=[1700,900][i],y=[1040,1000][i];shadow(c,x,y,150*fS(y));withSpec('newsboy',{hat:'none',hairStyle:'short'},()=>kitMan(c,'newsboy',x,y,fh(y),t+i,{pose:'idle',face:'laugh',flip:i===0},KIT_AWAY))}
  const by=1160,h=fh(by),st=(t-B.beine)*2.4,step=Math.floor(st),ph=st-step,bx=1150+(step+smooth(ph))*55,side=step%2?1:-1,rot=side*.1*sin(ph*PI)
  shadow(c,bx,by,150*fS(by));c.save();c.translate(bx+side*h*.06,by);c.rotate(rot);c.translate(-side*h*.06,0)
  brunoKit(c,0,0,h,t,{pose:'idle',face:'scared'});woodLegs(c,0,0,h,clamp((t-B.holz+.3)/.2));c.restore()},
 {post:(v)=>{SN.floodPass(c,v,1,t);pop(c,t,B.holz-.1,B.fp1-.1,'HOLZBEINE',1000,900,150,'#c98a4a')}}))
// 20 · Fehlpass, Fehlpass, Ballverlust: wide, three quick mistakes
add(B.fp1-.1,B.trainer-.05,(c,t,u)=>cam(c,'stadiumNightFB',[1.05,1300,940],[1.1,1350,950],u,'inside',(v)=>{
  SN.goalFB(c,0);players(c,t,0,0,{laugh:1})
  const by=1180,bh=fh(by),bx=1250
  // pass 1 → red player at 1500/1040; pass 2 → out to the boards; then a red player steals it
  const p1=clamp((t-B.fp1)/.45),p2=clamp((t-B.fp2)/.45)
  if(t<B.fp2){const x=mix(bx+bh*.2,1500,p1),y=mix(by-20,1040-10,p1);ball(c,x,y-sin(p1*PI)*30,mix(30,20,p1),t*12)}
  else if(t<B.verl){const x=mix(bx+bh*.2,2200,p2),y=mix(by-20,900,p2)-sin(p2*PI)*90;ball(c,x,y,mix(30,14,p2),t*12)}
  const sk=clamp((t-B.verl+.15)/.7),rx=mix(bx+bh*.6,bx-bh*.9,sk),ry=by+20
  if(t>B.verl-.3){shadow(c,rx,ry,150*fS(ry));withSpec('drafter2',{hat:'none'},()=>kitMan(c,'drafter2',rx,ry,fh(ry),t,{pose:'run',face:'grin',flip:true},KIT_AWAY));ball(c,rx-fh(ry)*.2,ry-20,24,-t*12)}
  shadow(c,bx,by,150*fS(by));brunoKit(c,bx,by,bh,t,{pose:t<B.fp2+.2?'idle':t<B.verl?'shrug':'panic',face:t<B.verl?'worried':'shocked'})},
 {post:(v)=>{SN.floodPass(c,v,1,t);stamp(c,t,B.fp1+.05,B.fp2-.05,'FEHLPASS',1100,900,90,-.1);stamp(c,t,B.fp2+.05,B.verl-.05,'FEHLPASS',900,920,90,.08);stamp(c,t,B.verl+.1,B.trainer,'BALLVERLUST',1000,900,90,-.06)}}))
// 21 · Der Trainer schreit: coach at the sideline, close-medium, shouting + pointing
add(B.trainer-.05,B.finale-.05,(c,t,u)=>{const sh=t>B.schreit?shake(t,6):[0,0];c.save();c.translate(sh[0],sh[1])
 cam(c,'stadiumNightFB',[1.9,1500,1060],[2.05,1480,1050],u,'inside',(v)=>{const y=1320;shadow(c,1500,y,150*fS(y));coach(c,1500,y,fh(y),t,{pose:'point',face:t>B.schreit-.1?'aah':'annoyed',flip:true})},
 {post:(v)=>{SN.floodPass(c,v,1,t);pop(c,t,B.schreit,B.finale,'BRUNO!!',1150,230,140,'#ff4a4a')}});c.restore()})
// 22 · Im Finale sitzt du auf der Bank: dugout, Bruno sits, coach points to the bench → 60 % → BANK
add(B.finale-.05,B.nacht-.05,(c,t,u)=>cam(c,'stadiumNightFB',[1.2,1300,1060],[1.55,1180,1040],u,'inside',(v)=>{
  SN.goalFB(c,0);const dy=1330,ds=fS(dy),dx=1150,w=900
  dugoutBack(c,dx,dy,w,ds)
  const sitY=dy-210*ds,h=fh(dy)*.98,sin1=clamp((t-B.finale-.3)/.5),bx=mix(300,dx-80*ds,sin1)
  if(sin1<1){shadow(c,bx,dy+30,150*ds);brunoKit(c,bx,dy+30,h,t,{pose:'walk',face:'sad'})}
  else{c.save();c.beginPath();c.rect(-400,-400,4000,sitY+400+5);c.clip();brunoKit(c,bx,sitY+h*.27,h,t,{pose:'idle',face:t>B.bank2?'sad':'worried'});c.restore()}
  for(let i=0;i<2;i++){const x=dx+(i?240:-300)*ds;c.save();c.beginPath();c.rect(-400,-400,4000,sitY+400+5);c.clip();withSpec(['astro','operator'][i],{hat:'none'},()=>kitMan(c,['astro','operator'][i],x,sitY+h*.27,h,t+i,{pose:'idle',face:'neutral',flip:i===1},KIT_HOME));c.restore()}
  dugoutFront(c,dx,dy,w,ds)
  const cy=1420;shadow(c,1720,cy,150*fS(cy));coach(c,1720,cy,fh(cy),t,{pose:'point',face:t<B.p60?'talk':'annoyed',flip:true})},
 {post:(v)=>{SN.floodPass(c,v,1,t);pop(c,t,B.p60-.05,B.bank2,'60 %',960,930,190,'#ff4a4a');stamp(c,t,B.bank2,B.nacht,'BANK',960,920,150,-.1)}}))
// ================================================================= NIGHT · villa stairs (villaFrontFB)
const ST3=VF.STEP(3),SY=ST3.top-4,SX=1180,SH=430
const NL='inside'
function stairsScene(c,t,v,o:any={}){
 const face=o.face||'sad'
 brunoSit(c,SX,SY,SH,t,{pose:o.pose||'idle',face,flip:o.flip})
 VF.villaFrontLights(c,1,t)}
// Wurst path: from the right (forecourt) up to step 1 in front of Bruno, ball in her mouth
const WSTEP=VF.STEP(2),WY=WSTEP.top+24,WH=150
function wurstBall(c,t,x,y,carry,o:any={}){const flip=!!o.flip,dir=flip?-1:1;shadow(c,x,y,70);wurst(c,x,y,WH,t,{pose:o.pose||'idle',face:o.face||'happy',flip,tilt:o.tilt||0})
 if(carry)ball(c,x+dir*WH*1.02,y-WH*.32,WH*.2,0)}
// 23 · wide: night, the villa, you alone on the stairs; slow push
add(B.nacht-.05,B.wurst-.05,(c,t,u)=>cam(c,'villaFrontFB',[.92,1300,800],[1.15,1250,900],u,NL,(v)=>stairsScene(c,t,v,{face:'sad'}),
 {post:()=>{if(t<B.nacht+1.2)pop(c,t,B.nacht,B.nacht+1.2,'NACHT',1500,250,120,'#ffffff')}}))
// 24-27 · medium on the stairs: Wurst brings the ball, you push it away, she brings it again… until you laugh
const DROP1=B.wurst+.9,PUSH=B.weg2+.2,BACK=B.wieder+.1,DROP2=B.wieder+.9,NUDGE=B.wieder2+.1
add(B.wurst-.05,B.q-.1,(c,t,u)=>{const late=t>B.wieder2-.05
 cam(c,'villaFrontFB',late?[1.5,1260,1000]:[1.4,1300,1000],late?[1.62,1250,995]:[1.5,1260,1010],late?(t-B.wieder2)/(B.q-B.wieder2):(t-B.wurst)/(B.wieder2-B.wurst),NL,(v)=>{
  // ball position + Wurst state
  let wx,wy=WY,carry=false,pose='idle',flip=true,face='happy',tilt=0,bl:any=null
  const FX=SX+SH*.45
  if(t<DROP1){const k=clamp((t-B.wurst+.05)/.9);wx=mix(2000,FX+110,k);wy=mix(1360,WY,k);carry=true;pose=k<1?'walk':'idle'}
  else if(t<PUSH){wx=FX+110;bl=[FX,WY-14];tilt=sin(t*8)*.04}
  else if(t<BACK){const k=clamp((t-PUSH)/.9);bl=[mix(FX,1700,k),mix(WY-14,1350,k)];wx=FX+110+k*40;face=t<PUSH+.4?'surprised':'happy';pose='idle';flip=false}
  else if(t<DROP2){const k=clamp((t-BACK)/.3),k2=clamp((t-BACK-.35)/.45);if(k2<=0){wx=mix(FX+150,1700,k);wy=mix(WY,1350,k);bl=[1700,1336];pose='run';flip=false}else{wx=mix(1700,FX+110,k2);wy=mix(1350,WY,k2);carry=true;pose='run'}}
  else{wx=FX+110;bl=[FX+(t>NUDGE?8*Math.max(0,sin((t-NUDGE)*9)):0),WY-14];tilt=t>NUDGE?-.12*Math.max(0,sin((t-NUDGE)*9)):0;face=t>B.lachen?'proud':'happy';if(t>NUDGE+.25&&t<NUDGE+.6){face='bark';pose='bark'}}
  const bruF=t<PUSH-.1?(t>DROP1?'think':'sad'):t<PUSH+.4?'annoyed':t<B.lachen?'sad':'laugh'
  brunoSit(c,SX,SY,SH,t,{pose:t>PUSH-.1&&t<PUSH+.4?'point':t>B.lachen?'wave':'idle',face:bruF})
  if(bl){shadow(c,bl[0],bl[1]+14,30);ball(c,bl[0],bl[1],WH*.2,bl[0]*.03)}
  wurstBall(c,t,wx,wy,carry,{pose,flip,face,tilt})
  VF.villaFrontLights(c,1,t)
  if(t>B.lachen)for(let k=0;k<3;k++){const p=((t-B.lachen)*.8+k/3)%1;c.save();c.globalAlpha=1-p;text(c,'♥',SX+SH*.3+k*60,SY-SH*.75-p*90,40,'#ff6a8a',6,INK,100);c.restore()}})})
// 28 · QUESTION 2 over a slow push-in (Wurst keeps nudging, stars twinkle) + music pause → keeps moving to t1
add(B.q-.1,B.t1,(c,t,u)=>cam(c,'villaFrontFB',[1.2,1300,810],[1.3,1290,818],u,NL,(v)=>{
  brunoSit(c,SX,SY,SH,t,{pose:'idle',face:t<B.qe?'think':'smile'})
  const nud=Math.max(0,sin((t-B.q)*4));shadow(c,SX+SH*.45,WY,30);ball(c,SX+SH*.45+nud*6,WY-14,WH*.2,0);wurstBall(c,t,SX+SH*.45+110,WY,false,{flip:true,face:'happy',tilt:-.1*nud})
  VF.villaFrontLights(c,1,t)},
 {post:()=>qbox(c,t,B.q,B.t1+.5,'Hättest du nach so einem Tag','noch an dich geglaubt?')}))
// ---------------------------------------------------------------- part
export const part={t0:B.t0,t1:B.t1,draw(c,t){
 let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();c.fillStyle='#000';c.fillRect(0,0,1920,1080);s.draw(c,t,u);c.restore()
 // tiny white flash on the big location changes
 for(const tc of [B.tag5-.05,B.abend-.05,B.nacht-.05])if(t>=tc&&t<tc+.12){c.save();c.globalAlpha=.35*(1-(t-tc)/.12);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
}}
export const CUTS=S.map(s=>s.t0)
