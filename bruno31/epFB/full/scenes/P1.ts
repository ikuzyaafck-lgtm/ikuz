// epFB · P1 (0 → 60.1 s): HOOK final penalty 90+4' (4:4 blinking, heartbeat, Bruno limps, plate «AM ENDE…»)
// → sofa yesterday (living97) → FLASH «7 TAGE VORHER» → villa: wakes up, pool, trophies, 312 missed calls, call #313 TRAINER → phone
// into the pool → mirror shows Nr. 9 → billboard 10 m → calendar TRAINING 9:00 / FINALE → «Du kannst nicht Fußball spielen»
// → garden flashback with Papa (10 shots, 10 misses) → ball against the wall, back into his face → «DEIN KÖNNEN: 0 %».
// HUD is global (top-left kept free). Times follow the VO via T.w.
import {wurst} from '../../../core/actors'
import {shadow,text} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw,layer} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {brunoFit} from '../../../epMIL/outfit'
import {man,crowdP} from '../../../epMIL/people'
import {flash,shake} from '../../../epMIL/hud'
import {speed} from '../../../epMIL/props'
import {brunoKit,kitMan,KIT_KEEPER,KIT_HOME,KIT_AWAY,ball} from '../../fit'
import * as FS from '../../loc/finalStadiumFB'
import * as VL from '../../loc/villaFB'
import * as BB from '../../loc/billboardStreetFB'
import * as GA from '../../loc/gardenFB'
import {TV97} from '../../../ep97/loc/living97'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats
const B={
 t0:0, letzte:W('Letzte',1), dein:W('Dein',2.5), kaputt:W('kaputt',3), und:W('Und',4), sieben:W('sieben',4.4), wie:W('Wie',7),
 bleib:W('Und',9.4), denn:W('Denn',11), rechnet:T.we('rechnet',13),
 gestern:W('Gestern',14), sofa:W('Sofa',16), vorher:W('Sieben',17.5),
 wach:W('Du',19), villa:W('In',20), pool:W('Pool',21), pokale:W('Goldene',22), handy:W('Und',23.8), n312:W('312',24.3), verp:W('verpasste',25.5),
 spiegel:W('Im',27), nummer:W('Nummer',28.4), star:W('Der',29.5), fstar:W('Fußballstar',30), draussen:W('Draußen',31.5), zehn:W('Zehn',34), meter:W('Meter',34.5),
 kal:W('Im',35.5), training:W('Training',36), neun:W('Neun',37), finale7:W('Und',38.2), finale:W('Finale',39.5),
 problem:W('Das',40.6), kannst:W('Du',42.3), fussball:W('Fußball',42.9), letzte5:W('Das',44), fuenf:W('fünf',45), papa:W('Mit',47.2), garten:W('Garten',48),
 schuesse:W('Zehn',49), daneben:W('daneben',50.5), kickst:W('Du',51.7), wand:W('Wand',54), springt:W('springt',54.5), direkt:W('Direkt',55.5), gesicht:W('Gesicht',56.3),
 koennen:W('Dein',57.4), null:W('0%',58.3), t1:60.1}
// ---------------------------------------------------------------- small helpers (ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,Math.abs(a),Math.abs(b),0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
function sparkle(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();for(let i=0;i<8;i++){const r=i%2?10:40,an=i/8*2*PI;c.lineTo(cos(an)*r,sin(an)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
function stars(c,x,y,r,t,a=1){if(a<=0)return;for(let k=0;k<4;k++){const an=t*5+k*PI/2;c.save();c.globalAlpha=a;c.translate(x+cos(an)*r,y+sin(an)*r*.35);c.beginPath();for(let i=0;i<10;i++){const rr=i%2?7:17,q=i/10*2*PI-PI/2;c.lineTo(cos(q)*rr*r/90,sin(q)*rr*r/90)}c.closePath();c.fillStyle='#ffe14d';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}}
function rings(c,x,y,s,t,col='#ffcf3f'){c.save();c.lineCap='round';for(let k=0;k<3;k++){const u=((t*2+k/3)%1);c.globalAlpha=1-u;c.lineWidth=8*s;c.strokeStyle=col;for(const d of [-1,1]){c.beginPath();c.arc(x,y,(40+u*90)*s,d<0?PI*.75:-PI*.25,d<0?PI*1.25:PI*.25);c.stroke()}}c.restore()}
// pulsing dark-red heartbeat vignette (screen)
function heart(c,t,k=1){const hb=Math.max(0,sin(t*PI*2.4))**8;const g=c.createRadialGradient(960,540,280,960,540,1100);g.addColorStop(0,'rgba(60,0,10,0)');g.addColorStop(1,'rgba(60,0,10,'+((.4+.3*hb)*k)+')');c.fillStyle=g;c.fillRect(0,0,1920,1080)}
// people with long trousers (rule) — man() kinds
const TRS=['#2f3a52','#4a3a2a','#3a4a3a','#2a2a34','#5a4a6a']
const guy=(c,kind,x,y,h,t,o:any={},i=0)=>man(c,kind,x,y,h,t,{...o,trousers:{c:TRS[i%5],w:1.1}})
// white knee bandage on the right leg of a standing Bruno (layer coords: feet x,y,h)
function bandage(c,x,y,h,flip=false){const d=flip?-1:1,u=h/100;c.save();c.translate(x+d*7.5*u,y-11*u);c.rotate(.05*d);R(c,-5.6*u,-3*u,11.2*u,6*u,'#ffffff',Math.max(2,.9*u),2*u);L(c,'#d8dce6',Math.max(1.5,.5*u),-4.6*u,0,4.6*u,0);c.restore()}
// screen-space camera on ONE layer only (e.g. the villa garden/pool behind the glass)
function farCam(c,kind,j,Z,fx,fy){c.save();c.translate(960-fx*Z,540-fy*Z);c.scale(Z,Z);c.drawImage(layer(kind,j,0),0,0);return ()=>c.restore()}
// generic camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw,o:any={})=>S.push({t0,t1,draw,...o})

// ================================================================= HOOK: the final, 90+4', 4:4, penalty
const SP=FS.SPOT,GS=FS.fbS
const sbPop=(t)=>(t%1.3)            // scoreboard blinks
function keeper(c,t,dance=1,ox=0){const y=FS.GOAL.y,s=GS(y),sw=ox+sin(t*3.2)*70*dance;shadow(c,FS.GOAL.x+sw,y,150*s);kitMan(c,'astro',FS.GOAL.x+sw,y-Math.abs(sin(t*6.4))*14*dance,640*s,t,{pose:dance?'wave':'idle',face:'sly',flip:sw<0},KIT_KEEPER)}
// limp: feet x,y along the path, a hitch every step
function limper(c,x,y,h,t,o:any={}){const ph=sin(t*7),dip=Math.max(0,ph)*h*.025
 c.save();c.translate(x,y+dip);c.rotate(.06*Math.max(0,ph));shadow(c,0,-dip,h*.24);brunoKit(c,0,0,h,t,{pose:o.pose||'walk',face:o.face||'ouch',flip:o.flip});bandage(c,0,0,h,o.flip);c.restore()}
function stadiumMid(c,t,bx,by,o:any={}){FS.goalFB(c,0);keeper(c,t,o.dance??1)
 for(let i=0;i<3;i++){const x=[620,1960,2140][i],y=[1080,1060,1140][i],s=GS(y);shadow(c,x,y,150*s);kitMan(c,['kid','astro','operator'][i],x,y,640*s,t+i,{face:'worried',flip:i>0},i?KIT_AWAY:KIT_HOME)}
 ball(c,SP.x,SP.y-19,19,0)
 const s=GS(by);limper(c,bx,by,640*s,t,o)}
// quiet foreground crowd (screen space), Wurst on the barrier (scared)
function fgCrowd(c,t,dy){
 const row=(y0,h,n,off,i0)=>{for(let i=0;i<n;i++){const x=off+i*(1920+400)/n-200;shadow(c,x,y0+dy,h*.2);crowdP(c,x,y0+dy,h,t*.4+i*.3,i0+i,{pose:'idle',face:['scared','worried','surprised'][i%3]})}}
 row(1240,700,7,60,20)
 c.save();c.lineJoin='round';c.fillStyle='#1f56c8';c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.rect(-20,1060+dy,1960,40);c.fill();c.stroke()
 for(let k=0;k<12;k++){c.fillStyle=k%2?'#ffffff':'#1f56c8';c.fillRect(k*170,1068+dy,170,24)}c.restore()
 row(1700,900,5,-40,40)
 const wx=920;shadow(c,wx,1062+dy,90);wurst(c,wx,1062+dy,230,t,{pose:'idle',face:'scared'})}
// plate «AM ENDE: …»
function plate(c,t,t0){if(t<t0)return;const a=smooth((t-t0)/.25),k=.8+.2*smooth((t-t0)/.3)+.04*Math.exp(-(t-t0)*6)*sin((t-t0)*26)
 c.save();c.globalAlpha=a;c.translate(960,770);c.scale(k,k);c.rotate(-.015)
 R(c,-760,-150,1520,300,'rgba(12,10,30,.88)',10,40);c.beginPath();c.roundRect(-748,-138,1496,276,32);c.lineWidth=5;c.strokeStyle='#ffd23f';c.stroke()
 R(c,-260,-200,520,86,'#ff3b4a',8,26);text(c,'AM ENDE',0,-157,56,'#fff',10,INK,480)
 text(c,'DER WICHTIGSTE ELFMETER',0,-22,92,'#ffd23f',16,INK,1440);text(c,'DEINES LEBENS',0,84,92,'#ffffff',16,INK,1440);c.restore()}
// 1 · «Ein Elfmeter.» crane down onto the penalty: scoreboard 4:4 90+4' blinking, keeper dances, Bruno limps to the ball
add(0,B.letzte-.08,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.0,1300,520],[1.12,1320,850],u,'',()=>stadiumMid(c,t,mix(1480,1420,u),mix(1150,1120,u),{pose:'walk',face:'worried',flip:true}),
 {pre:(v)=>v.far(()=>FS.scoreboardFB(c,4,4,'90+4',sbPop(t))),post:(v)=>{FS.floodPass(c,v,1,t);heart(c,t,.8)}})},{zoom:1})
// 2 · «Letzte Sekunde.» scoreboard close-up, blinking
add(B.letzte-.08,B.dein-.1,(c,t,u)=>{cam(c,'finalStadiumFB',[1.75,1300,120],[1.95,1300,100],u,'',()=>{},{pre:(v)=>v.far(()=>{FS.scoreboardFB(c,4,4,'90+4',sbPop(t));light(c,FS.SB.x,FS.SB.y+100,500,'#9fd0ff',.25)}),post:(v)=>{FS.floodPass(c,v,1,t);heart(c,t,.9)}})
 kw(c,t,B.letzte,B.dein,'LETZTE SEKUNDE',960,880,120,'#ffd23f')})
// 3 · «Dein Bein ist kaputt.» medium on the limping Bruno, bandage, pain pulse
add(B.dein-.1,B.und-.12,(c,t,u)=>{const bx=mix(1470,1420,u),by=1120,s=GS(by)
 cam(c,'finalStadiumFB',[1.9,1430,975],[2.15,1420,985],u,'',()=>{FS.goalFB(c,0);keeper(c,t,.5);ball(c,SP.x,SP.y-19,19,0);limper(c,bx,by,640*s,t,{face:t<B.kaputt?'worried':'ouch',flip:true})
  // pain lines at the knee
  if(t>B.kaputt-.1){const k=(t-B.kaputt+.1)%.5/.5,kx=bx-7.5*6.4*s,ky=by-11*6.4*s;c.save();c.globalAlpha=1-k;for(let i=0;i<5;i++){const an=PI+(i-2)*.45;L(c,'#ff3b4a',4,kx+cos(an)*(20+k*30),ky+sin(an)*(20+k*30),kx+cos(an)*(36+k*30),ky+sin(an)*(36+k*30))}c.restore()}},
  {post:(v)=>{FS.floodPass(c,v,1,t);heart(c,t,1)}})
 kw(c,t,B.kaputt,B.und,'KAPUTT',560,760,130,'#ff5a50')})
// 4 · «vor sieben Tagen … nicht mal einen Ball treffen.» wide: keeper dances on the line, Bruno arrives at the ball
add(B.und-.12,B.wie-.1,(c,t,u)=>{cam(c,'finalStadiumFB',[1.18,1300,890],[1.3,1310,910],u,'',()=>stadiumMid(c,t,mix(1420,1380,u),mix(1120,1075,u),{flip:true,face:'scared',pose:u<.85?'walk':'idle'}),
 {pre:(v)=>v.far(()=>FS.scoreboardFB(c,4,4,'90+4',sbPop(t))),post:(v)=>{FS.floodPass(c,v,1,t);heart(c,t,.8)}})
 kw(c,t,B.sieben,B.wie-.1,'VOR 7 TAGEN',1360,250,120,'#ffffff')})
// 5 · «Wie zur Hölle bist du hier gelandet?» close-up face, slow push, heartbeat
add(B.wie-.1,B.bleib-.1,(c,t,u)=>{const bx=1380,by=1075,s=GS(by),h=640*s
 cam(c,'finalStadiumFB',[3.0,bx,by-h*.8],[3.4,bx,by-h*.8],u,'',()=>{FS.goalFB(c,0);keeper(c,t,.6,-230);c.save();c.translate(bx,by);shadow(c,0,0,h*.24);brunoKit(c,0,0,h,t,{pose:'idle',face:t<B.wie+.9?'scared':'worried',flip:true});c.restore()},
  {lin:1,blur:0,post:(v)=>{FS.floodPass(c,v,1,t);heart(c,t,1.2)}})
 // sweat drops (beside the face)
 for(let k=0;k<2;k++){const q=((t*1.1+k*.5)%1);O(c,1180-k*30,420+q*160,10,16,'#9fdcff',4)}
 kw(c,t,B.wie+.3,B.bleib-.1,'WIE?!',1530,300,170,'#ffd23f')})
// 6 · «Und bleib bis zum Schluss. Denn danach …» crane up over the silent crowd, plate «AM ENDE …»
add(B.bleib-.1,B.gestern-.1,(c,t,u)=>{cam(c,'finalStadiumFB',[.98,1300,880],[1.06,1300,620],u,'',()=>stadiumMid(c,t,1380,1075,{flip:true,face:'worried',pose:'idle'}),
 {pre:(v)=>v.far(()=>FS.scoreboardFB(c,4,4,'90+4',sbPop(t))),post:(v)=>{FS.floodPass(c,v,1,t);fgCrowd(c,t,mix(-40,420,E(u)))}})
 heart(c,t,.6);plate(c,t,B.denn)})

// ================================================================= YESTERDAY: the sofa (living97, evening)
function tvFootball(c,t,X,Y,w,h){c.save();c.beginPath();c.rect(X,Y,w,h);c.clip();R(c,X,Y,w,h,'#3fa84a',0)
 for(let k=0;k<6;k++)if(k%2)R(c,X+k*w/6,Y,w/6,h,'#4bb856',0);L(c,'#ffffff',3,X+w/2,Y,X+w/2,Y+h);O(c,X+w/2,Y+h/2,40,40,'',0);c.lineWidth=3;c.strokeStyle='#fff';c.stroke()
 for(let i=0;i<6;i++){const px=X+w*(.2+.12*i)+sin(t*2+i)*20,py=Y+h*(.35+.1*(i%3));O(c,px,py,6,6,i<3?'#ffffff':'#e5302a',2)}
 const bx=X+w*(.5+.3*sin(t*1.7)),by=Y+h*(.5+.25*sin(t*2.3));O(c,bx,by,4,4,'#fff',2)
 R(c,X+6,Y+6,70,22,'#000a',0);TX(c,'0:0',X+41,Y+17,16,'#fff',0)
 c.globalAlpha=.15;for(let y=Y;y<Y+h;y+=4)R(c,X,y,w,1.5,'#000',0);c.restore()}
function chipsBag(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.beginPath();c.moveTo(-40,-60);c.lineTo(40,-60);c.lineTo(48,50);c.lineTo(-48,50);c.closePath();c.fillStyle='#ffcf3f';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 R(c,-30,-20,60,36,'#e5302a',4,6);TX(c,'CHIPS',0,-2,15,'#fff',0);for(let k=0;k<3;k++)O(c,-18+k*18,-64,14,9,'#f2b640',3);c.restore()}
// seated in the living97 sofa (far layer coords): feet behind the seat cushion
function sofaSit(c,t,face,pose,x=1000){const h=430,fy=1030+.235*h
 c.save();c.beginPath();c.rect(-400,-400,3400,1400+40);c.clip();brunoFit(c,x,fy,h,t,{pose,face},'clean');c.restore()
 c.save();c.beginPath();c.roundRect(560,1030,920,150,26);c.fillStyle='#d97a36';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();L(c,INK,5,1020,1035,1020,1175);c.restore()}
add(B.gestern-.1,B.vorher,(c,t,u)=>{const munch=sin(t*9)>0
 cam(c,'living97',[1.05,1080,1000],[1.25,1180,990],u,'evening',()=>{tvFootball(c,t,TV97.x,TV97.y,TV97.w,TV97.h)},{pre:(v)=>v.far(()=>{
   sofaSit(c,t,t<B.sofa?(munch?'happy':'laugh'):'grin','idle',980)
   chipsBag(c,1140,1050,1.1,.1);for(let k=0;k<4;k++){const q=((t*1.6+k*.25)%1);O(c,1080+k*20,960+q*90,7,4,'#f2b640',2)}}),
  post:(v)=>{v.mid(()=>{light(c,TV97.x+TV97.w/2,TV97.y+TV97.h/2,420,'#9fd0ff',.25+.08*sin(t*13))})}})
 kw(c,t,B.gestern+.6,B.vorher,'GESTERN ABEND',1250,230,110,'#ffd23f')})
// ================================================================= FLASH «7 TAGE VORHER»
add(B.vorher,B.wach-.12,(c,t,u)=>{const k=t-B.vorher
 const g=c.createRadialGradient(960,540,50,960,540,1200);g.addColorStop(0,'#2a4ab0');g.addColorStop(1,'#0a0f30');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 c.save();c.translate(960,540);c.rotate(-k*1.5);for(let i=0;i<16;i++){c.rotate(PI/8);c.globalAlpha=.12;c.fillStyle='#ffffff';c.beginPath();c.moveTo(0,0);c.lineTo(1400,-120);c.lineTo(1400,120);c.closePath();c.fill()}c.restore()
 // clock spinning backwards
 c.save();c.translate(960,520);O(c,0,0,330,330,'#fffaf0',14);for(let i=0;i<12;i++){const a=i/12*2*PI;L(c,INK,8,cos(a)*280,sin(a)*280,cos(a)*310,sin(a)*310)}
 const a1=-k*14,a2=-k*1.2;L(c,INK,16,0,0,cos(a2-PI/2)*170,sin(a2-PI/2)*170);L(c,'#e5302a',10,0,0,cos(a1-PI/2)*260,sin(a1-PI/2)*260);O(c,0,0,20,20,INK,0);c.restore()
 const sc=.7+.3*smooth(k/.2)+.06*Math.exp(-k*7)*sin(k*30)
 c.save();c.translate(960,540);c.scale(sc,sc);c.rotate(-.04);text(c,'7 TAGE',0,-60,230,'#ffd23f',40,INK,1700);text(c,'VORHER',0,150,170,'#ffffff',32,INK,1700);c.restore()
 flash(c,k/.5)})

// ================================================================= VILLA (day, morning)
const VK=VL.villaKind('day')
const sofaWake=(c,t,face,pose='idle')=>{const [x,fy,h]=VL.SIT(1300);c.save();VL.sofaClip(c);brunoFit(c,x,fy,h,t,{pose,face},'clean');c.restore();VL.sofaFront(c)}
// 7 · «Du wachst auf.» close on the sofa: dizzy → eyes open
add(B.wach-.12,B.villa-.1,(c,t,u)=>{cam(c,VK,[2.3,1300,880],[2.1,1300,870],u,'gold',()=>{sofaWake(c,t,t<B.wach+.45?'dizzy':'surprised');VL.villaLights(c,'day',1,t)})
 if(t<B.wach+.45){c.save();c.globalAlpha=.6*(1-smooth((t-B.wach+.1)/.5));c.fillStyle='#000';c.fillRect(0,0,1920,1080);c.restore()}})
// 8 · «In einer Villa.» pull back to the whole room, he stands up and looks around
add(B.villa-.1,B.pool-.08,(c,t,u)=>{cam(c,VK,[1.35,1300,930],[.92,1300,780],u,'gold',()=>{sofaWake(c,t,'shocked',u<.5?'idle':'panic');for(let k=0;k<3;k++)sparkle(c,VL.GOLDBALL[0]+(k-1)*120,VL.GOLDBALL[1]+(k%2)*200,.7+.2*sin(t*9+k),.8);VL.villaLights(c,'day',1,t)})
 kw(c,t,B.villa+.2,B.pool-.08,'VILLA',1440,250,140,'#ffd23f')})
// pool (villa far layer only): flamingo float drifts; Bruno optional at the pool edge
function flamingo(c,x,y,s,t){c.save();c.translate(x,y+sin(t*2)*6);c.rotate(sin(t*1.3)*.06);c.scale(s,s);O(c,0,0,110,34,'#ff7aa8',7);O(c,0,-2,60,16,'#4fc0e6',4)
 L(c,INK,30,70,-10,96,-110,70,-150);L(c,'#ff7aa8',20,70,-10,96,-110,70,-150);O(c,62,-152,26,22,'#ff7aa8',6);c.beginPath();c.moveTo(40,-150);c.lineTo(18,-138);c.lineTo(42,-136);c.fillStyle='#211424';c.fill();c.restore()}
function poolShot(c,t,Z,fx,fy,bruno?){const end=farCam(c,VK,0,Z,fx,fy)
 c.save();c.beginPath();c.moveTo(640,935);c.lineTo(1960,935);c.lineTo(2100,1080);c.lineTo(500,1080);c.closePath();c.clip()
 c.globalAlpha=.5;for(let k=0;k<8;k++){const yy=945+k*18;c.beginPath();for(let xx=480;xx<2120;xx+=30)c.lineTo(xx,yy+4*sin(xx/41+t*3+k));c.lineWidth=3;c.strokeStyle='#ffffff';c.stroke()}c.restore()
 flamingo(c,1000+((t*40)%400),1010,.55,t)
 bruno&&bruno()
 end();lookChars(c,'gold')}
// 9 · «Pool.» the garden behind the glass: pool, palms, flamingo float
add(B.pool-.08,B.pokale-.1,(c,t,u)=>{poolShot(c,t,mix(1.25,1.35,u),mix(1150,1350,E(u)),980);kw(c,t,B.pool+.05,B.pokale-.1,'POOL',1300,260,130,'#5ad0ff')})
// 10 · «Goldene Pokale an der Wand.» trophies + jersey #9, Bruno points, sparkles
add(B.pokale-.1,B.handy-.1,(c,t,u)=>{cam(c,VK,[1.2,820,780],[1.3,760,760],u,'gold',()=>{const y=1270,h=560*VL.vlS(y);shadow(c,820,y,h*.26);brunoFit(c,820,y,h,t,{pose:'point',face:'happy',flip:true},'clean')
  for(let k=0;k<6;k++)sparkle(c,120+((k*97)%420),360+((k*233)%620),.6+.3*sin(t*8+k),.9*(.5+.5*sin(t*6+k*1.7)));VL.villaLights(c,'day',1,t)},{lin:1})
 kw(c,t,B.pokale+.2,B.handy-.1,'GOLD',1380,300,140,'#ffd23f')})
// 11 · «Und auf dem Handy 312 verpasste Anrufe.» Bruno with the phone, the lock screen big; the counter rolls up
add(B.handy-.1,B.verp+.35,(c,t,u)=>{const n=Math.round(312*clamp((t-B.handy-.2)/(B.n312+.4-B.handy-.2)))
 cam(c,VK,[1.45,1450,930],[1.6,1420,940],u,'gold',()=>{const y=1400,h=560;shadow(c,1150,y,h*.26);brunoFit(c,1150,y,h,t,{pose:'phone',face:n<300?'surprised':'shocked'},'clean');VL.villaLights(c,'day',1,t)},{lin:1})
 const k=smooth((t-B.handy)/.25);c.save();c.globalAlpha=k;VL.phoneCalls(c,1420,560,1.75*(.85+.15*k),t,Math.max(1,n));c.restore()
 if(t>B.n312+.4){const q=(t-B.n312-.4)%.5/.5;c.save();c.globalAlpha=1-q;O(c,1420,470,200+q*80,120+q*50,'',8);c.restore()}})
// 12 · call #313 «TRAINER» rings at the pool — he startles, the phone flies into the pool: SPLASH
const TRING=B.verp+.35,TDROP=TRING+.55,TSPL=TDROP+.4
add(TRING,B.spiegel+.3,(c,t,u)=>{const bx=1600,by=1180,h=470
 poolShot(c,t,mix(1.45,1.35,u),mix(1500,1450,u),mix(930,960,u),()=>{
  shadow(c,bx,by,h*.25);brunoFit(c,bx,by,h,t,{pose:t<TDROP?'phone':'panic',face:t<TDROP?'scared':'shocked'},'clean')
  const pk=clamp((t-TDROP)/(TSPL-TDROP)),px=mix(bx+.2*h,1350,pk),py=mix(by-.6*h,1010,pk)-sin(pk*PI)*160
  if(t>TDROP&&t<TSPL){c.save();c.translate(px,py);c.rotate(pk*8);R(c,-16,-30,32,60,'#14141c',4,6);R(c,-12,-26,24,50,'#e5302a',0,4);c.restore()}
  if(t>=TSPL){const q=t-TSPL;for(let i=0;i<14;i++){const a=-PI/2+(i-7)*.2,d=q*520,yy=1010+sin(a)*d+q*q*1600;if(yy<1015&&q<.7){c.save();c.globalAlpha=1-q/.7;O(c,1350+cos(a)*d*.6,yy,9,13,'#bff4ff',3);c.restore()}}
   for(let k=0;k<3;k++){const r=(q*1.6+k*.25)%1;c.save();c.globalAlpha=1-r;O(c,1350,1012,40+r*160,8+r*30,'',4);c.restore()}}})
 if(t<TDROP+.1){rings(c,1500,330,1.1,t,'#7cf03a')
  const a=smooth((t-TRING)/.15);c.save();c.globalAlpha=a;c.translate(560,200);c.rotate(-.03+.03*sin(t*40));R(c,-330,-90,660,180,'#fffaf0',8,40);O(c,-240,0,52,52,'#2fa84f',6);TX(c,'ANRUF #313',60,-40,40,'#7a7f86',0);TX(c,'TRAINER',60,22,76,INK,0);c.restore()}
 if(t>TSPL)kw(c,t,TSPL,B.spiegel+.3,'PLATSCH!',620,260,150,'#5ad0ff')})
// mirror prop (mid coords): standing mirror, the reflection shows Bruno as the star #9
function mirror(c,x,y,t,face,pose,zoom=1){const w=380,h=700
 R(c,x-w/2-26,y-h-26,w+52,h+52,'#c9a24a',10,30);R(c,x-w/2-26,y-h-26,w+52,h+52,'',0)
 c.save();c.beginPath();c.roundRect(x-w/2,y-h,w,h,20);c.clip()
 const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#cfe6f4');g.addColorStop(1,'#a8c8e0');c.fillStyle=g;c.fillRect(x-w/2,y-h,w,h)
 R(c,x-w/2,y-120,w,120,'#d8d0c4',0)
 brunoKit(c,x,y-20,560,t,{pose,face,flip:true})
 c.globalCompositeOperation='lighter';c.globalAlpha=.25;c.fillStyle='#ffffff';c.beginPath();c.moveTo(x-w/2,y-h);c.lineTo(x-w/2+120,y-h);c.lineTo(x-w/2+20,y);c.lineTo(x-w/2-100,y);c.closePath();c.fill();c.restore()
 c.beginPath();c.roundRect(x-w/2,y-h,w,h,20);c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 R(c,x-w/2-60,y+12,w+120,28,'#8a6a3a',6,10)}
const MX=1820,MY=1370
// 13 · «Im Spiegel die Nummer 9.» Bruno (hoodie) beside the mirror; in the mirror the star in the #9 kit
add(B.spiegel+.3,B.star-.1,(c,t,u)=>{cam(c,VK,[1.3,1650,1000],[1.42,1700,980],u,'gold',()=>{const y=1400,h=560;mirror(c,MX,MY,t,t<B.nummer?'surprised':'proud','idle')
  shadow(c,1420,y,h*.26);brunoFit(c,1420,y,h,t,{pose:t<B.nummer?'idle':'point',face:t<B.nummer?'curious':'shocked'},'clean');VL.villaLights(c,'day',1,t)},{lin:1})
 kw(c,t,B.nummer,B.star-.1,'NR. 9',960,230,150,'#5ad0ff')})
// 14 · «Der größte Fußballstar des Landes.» close on the mirror: the star poses, sparkles
add(B.star-.1,B.draussen-.1,(c,t,u)=>{cam(c,VK,[1.95,MX-80,1020],[2.15,MX-60,1000],u,'gold',()=>{mirror(c,MX,MY,t,'proud','point');for(let k=0;k<4;k++)sparkle(c,MX-140+k*90,MY-560+(k%2)*160,.7+.25*sin(t*10+k),.9)
  shadow(c,1420,1400,150);brunoFit(c,1420,1400,560,t,{pose:'idle',face:'happy'},'clean')},{lin:1})
 kw(c,t,B.fstar,B.draussen-.1,'FUSSBALLSTAR',960,940,130,'#ffd23f')})
// ================================================================= BILLBOARD STREET (day)
const BK=BB.billboardKind('day')
function street(c,t,bx,bpose,bface,flip=false,cb:any=null){BB.billboard(c,t,BB.STAR_BRUNO);BB.billboardLights(c,'day',1,t)
 // traffic + passers on the far sidewalk
 const PW=[['operator',900,-1],['astro',1650,1],['mum',1900,1]] as any
 PW.forEach(([k,x0,d],i)=>{const x=x0+d*(((t-31)*130+i*260)%1400),y=BB.WALK_FAR+6,h=560*BB.stS(y);if(x<-200||x>2800)return;shadow(c,x,y,h*.24);guy(c,k,x,y,h,t+i,{pose:'walk',flip:d<0},i)})
 const s=BB.stS(BB.WALK_FAR),h=560*s,by=BB.WALK_FAR+10;shadow(c,bx,by,h*.26);brunoFit(c,bx,by,h,t,{pose:bpose,face:bface,flip},'clean')
 BB.parkedCars(c);cb&&cb()
 // near-sidewalk passer (parallax foreground)
 const nx=2700-((t*200)%3200),ny=BB.WALK_NEAR,nh=560*BB.stS(ny);shadow(c,nx,ny,nh*.24);guy(c,'kid',nx,ny,nh,t,{pose:'walk',flip:true},3)}
// 15 · «Draußen hängt dein Gesicht auf einem Plakat.» street level → crane up to the billboard
add(B.draussen-.1,B.zehn-.1,(c,t,u)=>{const bx=mix(1000,1240,clamp(u*1.6))
 cam(c,BK,[1.35,1300,1010],[1.1,1300,560],u,'test',()=>street(c,t,bx,u<.6?'walk':'idle',u<.5?'neutral':'shocked'))
 kw(c,t,B.draussen+1.1,B.zehn-.1,'DEIN GESICHT!',960,940,120,'#ffd23f')})
// 16 · «Zehn Meter hoch.» wide: tiny Bruno under the giant face, a measuring arrow «10 METER»
add(B.zehn-.1,B.kal-.1,(c,t,u)=>{cam(c,BK,[.92,1300,800],[.98,1300,790],u,'test',()=>{street(c,t,1240,'point','shocked',false,()=>{const k=E(clamp((t-B.zehn)/.6)),x=2130,y0=1010,y1=mix(1010,190,k)
  L(c,INK,16,x,y0,x,y1);L(c,'#ffd23f',8,x,y0,x,y1);c.beginPath();c.moveTo(x-30,y1+40);c.lineTo(x,y1);c.lineTo(x+30,y1+40);c.lineWidth=8;c.strokeStyle=INK;c.stroke();L(c,INK,10,x-40,y0,x+40,y0)})})
 kw(c,t,B.zehn,B.kal-.1,'10 METER',1520,560,130,'#ffd23f')})
// ================================================================= CALENDAR
function cup(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);R(c,-70,-30,140,30,'#8a6a3a',6,6);R(c,-20,-90,40,60,'#ffcf3f',6,4);c.beginPath();c.moveTo(-90,-230);c.lineTo(90,-230);c.quadraticCurveTo(90,-90,0,-90);c.quadraticCurveTo(-90,-90,-90,-230);c.closePath();c.fillStyle='#ffd23f';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 O(c,-110,-180,30,40,'',8);O(c,110,-180,30,40,'',8);c.restore()}
function calendar(c,t){const pages=Math.floor(clamp((t-B.finale7-.1)/1.1)*6+.0001),flip=((t-B.finale7-.1)/1.1*6)%1,inFlip=t>B.finale7+.1&&t<B.finale7+1.2
 const days=['MONTAG','DIENSTAG','MITTWOCH','DONNERSTAG','FREITAG','SAMSTAG','SONNTAG'],d=Math.min(6,pages)
 c.save();c.translate(700,560);c.rotate(-.03)
 R(c,-380,-420,760,840,'#fffaf0',10,18);R(c,-380,-420,760,150,'#e5302a',10,18);for(let k=0;k<7;k++){O(c,-300+k*100,-420,16,16,'#c9ced9',5)}
 text(c,days[d],0,-345,74,'#ffffff',12,INK,700)
 if(d<6){const tr=clamp((t-B.training)/.35);if(tr>0){c.save();c.beginPath();c.rect(-330,-230,660*tr,150);c.clip();text(c,'TRAINING',0,-160,92,INK,0,INK,680);c.restore()}
  const nn=clamp((t-B.neun)/.25);if(nn>0){c.save();c.translate(0,40);c.scale(.6+.4*nn,.6+.4*nn);text(c,'9:00',0,0,150,'#1f56c8',18,INK,600);c.restore()
   const cc=clamp((t-B.neun-.15)/.4);c.beginPath();c.ellipse(0,40,240,110,-.05,-PI/2,-PI/2+cc*2*PI);c.lineWidth=12;c.strokeStyle='#e5302a';c.stroke()}
  text(c,String(d+1),0,260,120,'#c9ced9',0,INK,300)}
 else{text(c,'FINALE',0,-120,140,'#e5302a',22,INK,700);cup(c,0,250,1.3)}
 if(inFlip&&d<6){c.save();c.globalAlpha=1-flip;c.translate(0,-270);c.rotate(-flip*1.2);R(c,-380,0,760,690*(1-flip*.6),'#fffaf0',8,10);c.restore()}
 c.restore()}
// 17 · «Im Kalender steht Training. Neun Uhr. Und in sieben Tagen das Finale.» wall calendar insert over the villa, Bruno at the right
add(B.kal-.1,B.problem-.1,(c,t,u)=>{cam(c,VK,[1.3,1750,900],[1.4,1780,890],u,'gold',()=>{const y=1400,h=560;shadow(c,2250,y,h*.26);brunoFit(c,2250,y,h,t,{pose:t<B.finale7?'point':'panic',face:t<B.finale7?'think':'scared',flip:true},'clean');VL.villaLights(c,'day',1,t)},{blur:0,lin:1})
 c.save();c.globalAlpha=.35;c.fillStyle='#1a1028';c.fillRect(0,0,1920,1080);c.restore()
 const k=smooth((t-B.kal)/.25);c.save();c.globalAlpha=k;c.translate(0,(1-k)*80);calendar(c,t);c.restore()
 kw(c,t,B.finale-.1,B.problem-.1,'FINALE IN 7 TAGEN',1300,930,92,'#ffd23f')})
// ================================================================= «Das Problem? Du kannst nicht Fußball spielen.»
add(B.problem-.1,B.letzte5-.15,(c,t,u)=>{const tk=B.problem+.3,miss=B.kannst+.1
 cam(c,VK,[.95,1300,800],[1.05,1300,830],u,'gold',()=>{const x=1300,y=1360,h=560*VL.vlS(y)
  // keepy-up attempt: up once, then it drops beside him and rolls away
  let bx=x+.18*h,byy=y-30
  if(t>tk&&t<miss){const q=(t-tk)%(.8)/.8;byy=y-30-sin(q*PI)*h*.7;bx=x+.18*h}
  if(t>=miss){const q=t-miss;bx=x+.18*h+q*420;byy=y-30-Math.abs(sin(q*7))*80*Math.exp(-q*2)}
  shadow(c,bx,y,30);ball(c,bx,byy,30,t*6)
  shadow(c,x,y,h*.26);brunoFit(c,x,y,h,t,{pose:t<miss?'idle':'shrug',face:t<miss?'grin':'worried'},'clean');VL.villaLights(c,'day',1,t)})
 kw(c,t,B.problem+.4,B.kannst-.05,'DAS PROBLEM?',960,250,140,'#ffffff')
 kw(c,t,B.kannst,B.letzte5-.15,'DU KANNST NICHT',960,190,120,'#ffffff');kw(c,t,B.fussball,B.letzte5-.15,'FUSSBALL SPIELEN',960,330,140,'#ff5a50')},{hit:1})
// ================================================================= GARDEN FLASHBACK (5 years ago, Papa)
const GK=GA.gardenKind('day')
const DAD=[1300,1300],KID=[1560,1310]
const SH0=B.schuesse,SHD=(B.kickst-.35-SH0)/10
// miss targets (layer coords): over the hedge, into the washing line, the gnome, wide right…
const MISS=[[2500,700],[1650,620],[1050,1000],[2300,940],[1400,560],[2600,1050],[1900,500],[1200,760],[2450,560],[1700,980]]
function gardenPeople(c,t,o:any={}){const dh=560*GA.gaS(DAD[1]),kh=560*GA.gaS(KID[1])*.72
 shadow(c,DAD[0],DAD[1],dh*.26);guy(c,'operator',DAD[0],DAD[1],dh,t,{pose:o.dad||'wave',face:o.dface||'happy'},1)
 shadow(c,KID[0],KID[1],kh*.26);brunoFit(c,KID[0],KID[1],kh,t,{pose:o.kid||'idle',face:o.kface||'grin',flip:o.kflip},'clean')}
add(B.letzte5-.15,B.schuesse-.1,(c,t,u)=>{const a=smooth((t-B.letzte5+.15)/.6)
 cam(c,GK,[.92,1300,790],[1.2,1500,880],u,'gold',()=>{gardenPeople(c,t,{dad:t<B.papa?'idle':'wave',dface:'smile'});ball(c,KID[0]+90,KID[1]-22,22,0);GA.gardenLights(c,'day',1,t)})
 GA.oldPhoto(c,a,t);flash(c,(t-B.letzte5+.15)/.4)
 kw(c,t,B.fuenf-.1,B.papa+.2,'VOR 5 JAHREN',960,230,130,'#ffe9b0');kw(c,t,B.papa+.3,B.schuesse-.1,'PAPA',1500,240,130,'#ffe9b0')})
// 10 shots, 10 misses (counter)
add(B.schuesse-.1,B.kickst-.12,(c,t,u)=>{const i=Math.floor(clamp((t-SH0)/SHD/10)*10-1e-6),q=((t-SH0)/SHD)%1
 cam(c,GK,[1.38,1780,930],[1.45,1790,925],u,'gold',()=>{
  const kh=560*GA.gaS(KID[1])*.72,sx=KID[0]+.25*kh,sy=KID[1]-22
  // balls already lying around where they landed
  for(let k=0;k<Math.max(0,i);k++){const [mx,my]=MISS[k],ly=Math.min(1330,Math.max(1180,my+500));ball(c,Math.min(2500,mx),ly-18,18,k)}
  if(t>=SH0&&i>=0){const [mx,my]=MISS[i],k=E(q);ball(c,mix(sx,mx,k),mix(sy,my,k)-sin(k*PI)*180,mix(22,16,k),t*16);if(k<.9)speed(c,mix(sx,mx,k)-20,mix(sy,my,k)-sin(k*PI)*180,90,2,.4)}
  gardenPeople(c,t,{kid:q<.35?'run':'idle',kface:i>6?'sad':'worried',dad:i<4?'wave':'shrug',dface:i<4?'smile':i<8?'worried':'sad'})
  GA.gardenLights(c,'day',1,t)})
 GA.oldPhoto(c,1,t)
 const n=Math.max(1,Math.min(10,i+1)),b=1+.25*Math.exp(-q*6)
 if(t>=SH0){c.save();c.translate(1500,280);c.scale(b,b);text(c,n+' / 10',0,0,130,'#ffffff',24,INK,700);c.restore();c.save();c.translate(1500,420);c.rotate(-.05);text(c,'DANEBEN',0,0,100,'#ff5a50',20,INK,700);c.restore()}})
// ================================================================= VILLA: ball against the wall → into his face
const WALLP=[1975,760],TW=B.wand,TB=TW+.9,TF=B.gesicht+.05
add(B.kickst-.12,B.direkt-.1,(c,t,u)=>{cam(c,VK,[1.12,1600,925],[1.2,1640,935],u,'gold',()=>{const x=1450,y=1390,h=560,tk=B.kickst+.7
  let bx=x+.25*h,by=y-30,r=30
  if(t>tk&&t<TW){const q=E((t-tk)/(TW-tk));bx=mix(x+.25*h,WALLP[0],q);by=mix(y-30,WALLP[1],q)-sin(q*PI)*120;r=mix(30,16,q)}
  if(t>=TW){const q=clamp((t-TW)/(TB-TW));bx=mix(WALLP[0],1720,q);by=mix(WALLP[1],1180,q)-sin(q*PI)*60;r=mix(16,24,q)
   if(t>TB){const q2=t-TB;bx=1720-q2*200;by=1180-sin(clamp(q2/.8)*PI)*260;r=24+q2*8}}
  if(t>=TW&&t<TW+.4){const q=(t-TW)/.4;c.save();c.globalAlpha=1-q;for(let k=0;k<8;k++){const a=k/8*2*PI;L(c,'#fffaf0',6,WALLP[0]+cos(a)*(20+q*50),WALLP[1]+sin(a)*(20+q*50),WALLP[0]+cos(a)*(34+q*50),WALLP[1]+sin(a)*(34+q*50))}c.restore()}
  shadow(c,bx,Math.max(by+r,1180),r*1.2);ball(c,bx,by,r,t*12)
  shadow(c,x,y,h*.26);brunoFit(c,x,y,h,t,{pose:t<tk+.1&&t>tk-.4?'run':'idle',face:t<TW?'grin':t<TB?'proud':'surprised'},'clean');VL.villaLights(c,'day',1,t)})
 if(t>=TW)kw(c,t,TW,TW+.6,'BONG!',1500,300,110,'#ffffff')})
// close-up: the ball comes back straight into his face; BOING, he tips over
add(B.direkt-.1,B.koennen-.1,(c,t,u)=>{const x=1300,y=1400,h=560,fall=smooth((t-TF-.1)/.6)
 const [sx,sy]=t>TF&&t<TF+.35?shake(t,14*(1-(t-TF)/.35)):[0,0];c.save();c.translate(sx,sy)
 cam(c,VK,[mix(2.2,1.45,fall),mix(1300,1100,fall),mix(880,1080,fall)],[mix(2.4,1.5,fall),mix(1300,1100,fall),mix(900,1080,fall)],u,'gold',()=>{
  c.save();c.translate(x,y);c.rotate(-fall*1.35);shadow(c,0,0,h*.26*(1-fall*.5));brunoFit(c,0,0,h,t,{pose:fall>0?'panic':'idle',face:t<TF?'scared':'dizzy'},'clean');c.restore()
  if(t<TF){const q=clamp((t-B.direkt+.1)/(TF-B.direkt+.1));ball(c,mix(1700,x+40,q),mix(1000,y-.93*h,q)-sin(q*PI)*40,mix(24,46,q),t*14)}
  else{const q=t-TF;ball(c,x+60+q*500,y-.93*h-q*300+q*q*900,46,t*10)}
  if(t>TF)stars(c,x-fall*h*.5,y-.86*h+fall*h*.4,90,t,clamp((t-TF)*4))})
 c.restore()
 if(t>TF)kw(c,t,TF,TF+1,'BOING!',1450,280,150,'#ffd23f')},{hit:1})
// ================================================================= «Dein Können: 0 %»
add(B.koennen-.1,B.t1,(c,t,u)=>{const [sx,sy]=t>B.null&&t<B.null+.4?shake(t,16*(1-(t-B.null)/.4)):[0,0];c.save();c.translate(sx,sy)
 cam(c,VK,[1.35,1300,1040],[1.45,1300,1060],u,'gold',()=>{const x=1520,y=1390,h=560
  shadow(c,x-.45*h,y,h*.6);c.save();c.translate(x,y-.13*h);c.rotate(-1.45);brunoFit(c,0,0,h,t,{pose:'idle',face:'dizzy'},'clean');c.restore()
  stars(c,x-.86*h,y-.3*h,80,t,1);const rx=1900+((t-B.koennen)*60);ball(c,rx,y-10,26,(t-B.koennen)*2);VL.villaLights(c,'day',1,t)},{lin:1})
 c.restore()
 kw(c,t,B.koennen,B.t1+1,'DEIN KÖNNEN',1250,250,100,'#ffffff')
 if(t>B.null){const k=t-B.null,sc=.6+.4*smooth(k/.15)+.12*Math.exp(-k*6)*sin(k*30);c.save();c.translate(1250,450);c.scale(sc,sc);c.rotate(-.05);text(c,'0 %',0,0,260,'#ff3b4a',44,INK,1000);c.restore()}
 flash(c,(t-B.null)/.35)},{hit:1})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:0,t1:60.1,draw}
