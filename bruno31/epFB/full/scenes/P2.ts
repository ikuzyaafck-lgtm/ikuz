// epFB long · P2 (60.1 → 97.0 s): TAG 1 training ground (trainingFB): pass through the legs → second ball, Bruno lies on the grass,
// the ball hits the post and flies into the coach's tablet, the whistle drops (retention 4) → excuse cards with a «ding» each
// (MUSKELKATER! · NEUE SCHUHE! · ALLERGISCH GEGEN RASEN! + sneeze, retention 5) → the coach roars (close-up, shake, whistle)
// → locker room / kit man corner (lockerFB): «Dein bester Kumpel Felix», long look, «Du kannst nicht spielen, oder?», nod,
// «Ich sag's keinem … In sechs Tagen.» (6 TAGE) → QUESTION 1 (big 2-line text over a slow push-in, music pause 95.65–96.65 keeps moving).
// HUD (top-left) is global; kept free. Times follow the VO via T.w.
import {felix} from '../../../core/friends'
import {shadow,text} from '../../../core/style'
import * as B from '../../../core/b'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {shake} from '../../../epMIL/hud'
import {speed} from '../../../epMIL/props'
import {brunoKit,kitMan,KIT_HOME,KIT_COACH,whistle,ball} from '../../fit'
import * as TR from '../../loc/trainingFB'
import * as LK from '../../loc/lockerFB'
const INK='#211424',F='Montserrat, sans-serif',W=1920,H=1080
const E=(u)=>smooth(u)
const w=(s,a,n=1)=>T.w(s,a,n),we=(s,a,n=1)=>T.we(s,a,n)
// ---------------------------------------------------------------- beats
const BT={
 t0:60.1, gel:w('Das',61), pass:w('Pass',62.5), beine:w('Beine',63.5), zweit:w('zweiten',64.5), liegst:w('liegst',65), rasen1:w('Rasen',65.5),
 musk:w('Muskelkater',66.5), neue:w('neue',68.4), schuhe:w('Schuhe',69), dann:w('Und',70), allerg:w('allergisch',70.5), rasen2:w('Rasen',71.5),
 trainer:w('Der',72.6), bruellt:w('brüllt',73), was:w('Was',73.9), bist:w('Bist',75), faul:w('faul',76),
 kabine:w('In',77), kumpel:w('Dein',79), felix:w('Felix',79.8), schaut:w('Er',80.9), fragt:w('Dann',82), du1:w('Du',83.9), oder:w('oder',84.9),
 nix:w('Du',85.6), solft:w('Felix',86.5), sag:w('Ich',87.8), aber:w('Aber',89.3), lernen:w('lernen',90), sechs:w('sechs',91),
 q:w('Würdest',92.2), q2:w('Oder',93.8), qe:we('wäre',94.8), mp:T.questions[0], t1:97.0}
// ---------------------------------------------------------------- props (episode part only, ink outline)
const R=(c,x,y,ww,hh,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,ww,hh,d);else c.rect(x,y,ww,hh);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,lw,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=lw;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
function bigT(c,s,x,y,n,col='#fff',rot=-.04,a=1,sc=1,max=1800){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc)
 c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.22;c.strokeStyle='#0b0710';c.strokeText(s,0,0,max);c.fillStyle=col;c.fillText(s,0,0,max);c.restore()}
// players without hats / buns / moustaches (runtime-only SPECS patch, core untouched) in the FC Blitz kit; num = small chest number
function player(c,kind,x,y,h,t,o:any={},K:any=KIT_HOME,num=''){
 const SP:any=(B as any).SPECS[kind],bak=[SP.hat,SP.moustache,SP.hairStyle];SP.hat='none';SP.moustache=false;if(SP.hairStyle==='bun')SP.hairStyle='short'
 try{kitMan(c,kind,x,y,h,t,o,K)}finally{SP.hat=bak[0];SP.moustache=bak[1];SP.hairStyle=bak[2]}
 if(num){c.save();c.font='900 italic '+(h*.1)+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=h*.012;c.strokeStyle='#0d1a3a';c.strokeText(num,x,y-h*.43);c.fillStyle='#1f56c8';c.fillText(num,x,y-h*.43);c.restore()}}
// coach tablet: s = scale, rot, crack 0/1
function tablet(c,x,y,s,rot=0,crack=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 R(c,-60,-80,120,160,'#2a2a34',6,14);R(c,-48,-66,96,132,crack?'#5d6c86':'#7fd0ff',3,6)
 if(!crack){L(c,'#ffffff',5,-36,40,-12,10,10,24,34,-30);for(let k=0;k<3;k++)R(c,-36+k*26,-56,18,30,k===1?'#ffd23f':'#1f56c8',0)}
 else{for(const [a,b] of [[-40,-50],[30,-60],[42,30],[-30,56],[-46,6]])L(c,'#ffffff',4,0,0,a*.5,b*.5,a,b);O(c,0,0,8,8,'#ffffff',0)}
 c.restore()}
// whistle that has dropped out of the mouth: hangs on its cord, swinging (drop 0..1 from just under the chin to the chest)
function coachWhistle(c,x,y,h,drop,t,td){const yy=y-h*mix(.565,.5,E(drop)),sw=drop<1?0:.35*Math.exp(-(t-td)*2.5)*sin((t-td)*12)
 c.save();c.translate(x,yy);c.rotate(sw);whistle(c,0,0,h/640*1.6);c.restore()}
// excuse card (screen space): white card, ink outline, pops in with a little ring burst («ding»)
function card(c,t,t0,s1,s2,x,y,rot,col='#e3262f'){if(t<t0)return;const k=t-t0,sc=.5+.5*smooth(k/.14)+.12*Math.exp(-k*7)*sin(k*30)
 c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.lineJoin='round'
 c.font='900 italic 84px '+F;const tw=Math.max(c.measureText(s1).width,s2?c.measureText(s2).width:0),cw=tw+90,ch=s2?230:140
 R(c,-cw/2+10,-ch/2+12,cw,ch,'rgba(11,7,16,.35)',0,26);R(c,-cw/2,-ch/2,cw,ch,'#fffaf0',10,26)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
 if(s2){c.fillText(s1,0,-46);c.fillText(s2,0,50)}else c.fillText(s1,0,4)
 c.restore()
 if(k<.5){c.save();c.translate(x+(rot>0?1:-1)*20,y);c.strokeStyle='#ffd23f';c.lineCap='round';for(let i=0;i<10;i++){const a=i/10*2*PI,r0=160+k*400,r1=r0+40;c.globalAlpha=1-k/.5;c.lineWidth=10;c.beginPath();c.moveTo(cos(a)*r0*1.6,sin(a)*r0*.6);c.lineTo(cos(a)*r1*1.6,sin(a)*r1*.6);c.stroke()}c.restore()}}
// shout waves next to a head (screen/layer space)
function shoutWaves(c,x,y,s,t,dir=1){c.save();c.lineCap='round';c.strokeStyle='#fff';for(let k=0;k<3;k++){const u=(t*3+k/3)%1;c.globalAlpha=(1-u)*.9;c.lineWidth=9*s;c.beginPath();c.arc(x,y,(40+u*120)*s,dir>0?-.6:PI-.6,dir>0?.6:PI+.6);c.stroke()}c.restore()}
// sneeze spray + flying grass bits
function sneeze(c,x,y,s,u){if(u<0||u>1)return;c.save();for(let k=0;k<16;k++){const a=-.5+(k%8)*.13,d=u*(200+(k*37)%160)*s
 c.globalAlpha=1-u;if(k%2)O(c,x+cos(a)*d,y+sin(a)*d+u*u*90*s,7*s,5*s,'#bfefff',2*s);else{c.save();c.translate(x+cos(a)*d*1.1,y+sin(a)*d+u*u*140*s);c.rotate(k+u*8);R(c,-3*s,-12*s,6*s,24*s,'#3e9c42',0);c.restore()}}c.restore()}
// kit man corner (lockerFB mid layer): metal shelf with ball crates, folded shirts, cone stack + ball cart
function kitCorner(c,t){c.save();c.lineJoin='round'
 const x0=2060,y0=1150
 R(c,x0,y0-600,420,600,'',0);for(const xx of [x0,x0+410])R(c,xx,y0-600,14,600,'#8a93a6',5)
 for(let k=0;k<4;k++){const yy=y0-560+k*150;R(c,x0-6,yy+100,432,16,'#aab2c2',5)
  if(k===0)for(let i=0;i<5;i++){R(c,x0+20+i*78,yy+40,68,60,i%2?'#1f56c8':'#f4f6fb',4,6);L(c,i%2?'#ffffff':'#1f56c8',4,x0+26+i*78,yy+70,x0+82+i*78,yy+70)}
  if(k===1)for(let i=0;i<6;i++)ball(c,x0+50+i*64,yy+72,30,i)
  if(k===2){for(let i=0;i<4;i++)R(c,x0+30+i*95,yy+30-((i%2)*16),80,70+((i%2)*16),['#ff7a1a','#ffd23f','#26324f','#ff7a1a'][i],4,6)}
  if(k===3)for(let i=0;i<3;i++){c.beginPath();c.moveTo(x0+60+i*120,yy+100);c.lineTo(x0+20+i*120,yy+100);c.lineTo(x0+40+i*120,yy+20);c.lineTo(x0+80+i*120,yy+20);c.lineTo(x0+100+i*120,yy+100);c.closePath();c.fillStyle='#ff7a1a';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}}
 // ball cart (front of the shelf)
 const cx=2250,cy=1330,s=LK.lockS(cy)*.9;c.translate(cx,cy);c.scale(s,s)
 for(const ww of [-130,130]){O(c,ww,-26,26,26,'#2a2238',7)}
 for(let k=0;k<9;k++){const bx=-140+(k%5)*70+(k>4?35:0),by=-190-(k>4?60:0);ball(c,bx,by,40,k)}
 R(c,-180,-200,360,150,'rgba(31,86,200,.9)',7);for(let k=1;k<6;k++)L(c,INK,4,-180+k*60,-200,-180+k*60,-50)
 c.font='900 40px '+F;c.textAlign='center';c.fillStyle='#fff';c.fillText('BLITZ',0,-110)
 c.restore()}
// a shirt Felix folds (held in front of his belly; fold 0..1 animates)
function shirtFold(c,x,y,s,f){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';const sx=1-.45*f
 c.beginPath();c.moveTo(-70*sx,-50);c.lineTo(-30,-60);c.quadraticCurveTo(0,-44,30,-60);c.lineTo(70*sx,-50);c.lineTo(80*sx,-10);c.lineTo(48,-4);c.lineTo(46,60);c.lineTo(-46,60);c.lineTo(-48,-4);c.lineTo(-80*sx,-10);c.closePath()
 c.fillStyle='#f4f6fb';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();R(c,-46,44,92,12,'#1f56c8',0)
 c.font='900 italic 52px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1f56c8';c.fillText('9',0,12);c.restore()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LKk,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LKk);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LKk);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
const sh=(c,t,a)=>{const [x,y]=shake(t,a);c.translate(960,540);c.scale(1+a/400,1+a/400);c.translate(-960+x,-540+y)}
// ---------------------------------------------------------------- shared training pieces
const tS=TR.trainS
const TEAM=[['astro',800,1020],['operator',1020,1000],['drafter2',1560,1010],['newsboy',1720,1040]]
function team(c,t,mode,o:any={}){TEAM.forEach(([k,x0,y],i)=>{const s=tS(y as number),h=640*s
 let x=x0 as number,pose='idle',face='smile',jy=0,flip=i%2===1
 if(mode==='jog'){x=((x0 as number)+(t-60)*120*(i%2?-1:1)+2600)%1300+600;pose='run';flip=i%2===1}
 if(mode==='laugh'){pose=i%2?'point':'panic';face='laugh';jy=Math.abs(sin(t*8+i*1.7))*12*s;flip=(x0 as number)>1300}
 shadow(c,x,y as number,150*s);player(c,k,x,(y as number)-jy,h,t+i*.4,{pose,face,flip},KIT_HOME)})}
const COACH_XY=TR.COACH
function coach(c,t,x,y,o:any={}){const s=tS(y),h=640*s;shadow(c,x,y,150*s)
 kitMan(c,'officer',x,y,h,t,{pose:o.pose||'idle',face:o.face||'annoyed',flip:o.flip??true},KIT_COACH)
 const td=o.td??-1e9;coachWhistle(c,x,y,h,t<td?0:clamp((t-td)/.2),t,td+.2)
 if(o.tab!==undefined&&o.tab<=0)tablet(c,x-h*.2,y-h*.36,h/640*.9,-.15,0)
 return h}
// flying tablet after the hit (layer coords): k = seconds since impact
function tabletFly(c,x,y,h,k){if(k<0)return;const s=h/640*.9;tablet(c,x-h*.2-k*260*s*2,y-h*.36-sin(clamp(k/.7)*PI)*220*s*2+k*k*80,s,-.15-k*7,1)}
// ================================================================= TAG 1 · TRAINING GROUND
// 1 · wide crane: training ground, teammates jogging, Bruno trots in, coach with tablet. «TAG 1»
add(BT.t0,BT.pass-.55,(c,t,u)=>{cam(c,'trainingFB',[.93,1300,780],[1.0,1300,880],u,'fresh',()=>{
  coach(c,t,COACH_XY[0],COACH_XY[1],{tab:0,face:'neutral'})
  team(c,t,'jog')
  const by=1180,s=tS(by),bx=mix(820,1150,clamp(u*1.1));shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:u<.9?'run':'idle',face:'grin'})})
 kw(c,t,BT.t0+.05,BT.pass-.6,'TAG 1',760,330,190,'#ffd23f')})
// 2 · medium: Jonas (7) passes, the ball rolls through Bruno's legs, teammates laugh
add(BT.pass-.55,BT.zweit-.1,(c,t,u)=>{const kick=BT.pass-.2,thr=BT.beine
 cam(c,'trainingFB',[1.18,1330,960],[1.3,1250,975],u,'fresh',()=>{
  team(c,t,t>thr+.1?'laugh':'idle')
  const jx=1880,jy=1230,js=tS(jy);shadow(c,jx,jy,150*js);player(c,'astro',jx,jy,640*js,t,{pose:t<kick+.15&&t>kick-.35?'run':'idle',face:t>thr+.1?'laugh':'smile',flip:true},KIT_HOME,'7')
  const bx=1180,by=1250,s=tS(by),h=640*s
  // ball: from Jonas' foot to Bruno (passes between the feet at thr) and on to the left
  const bk=t<kick?0:(t-kick)/(thr-kick),bX=t<kick?jx-90*js:bk<=1?mix(jx-90*js,bx,bk):bx-(t-thr)*620,bY=by+6
  shadow(c,bX,bY,44*s);ball(c,bX,bY-30*s,30*s,-(t-kick)*10)
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,h,t,{pose:t<thr?'idle':'panic',face:t<thr-.6?'grin':t<thr?'surprised':'shocked'})
  if(t>thr&&t<thr+.5)speed(c,bX+110,bY-34*s,160,2,.5)})})
// 3 · wide: the second ball — Bruno swings, slips and LIES on the grass; the ball hits the post and flies off to the coach
const TK2=BT.zweit+.35,TFALL=BT.liegst-.05,TPOST=TFALL+.45,THIT=TPOST+.32
add(BT.zweit-.1,TPOST+.22,(c,t,u)=>{
 cam(c,'trainingFB',[1.05,1560,900],[1.12,1620,915],u,'fresh',()=>{
  team(c,t,t>TFALL+.2?'laugh':'idle')
  const [gx,gy]=TR.MINIGOAL[1],gs=tS(gy),px=gx-200*gs,py=gy-110*gs
  coach(c,t,COACH_XY[0],COACH_XY[1],{tab:0,face:t>TPOST?'surprised':'annoyed'})
  const bx=1380,by=1210,s=tS(by),h=640*s
  // ball: rolls in from the left → kicked → post
  const sx=880,sy=1230
  let X,Y,r=30*s
  if(t<TK2){const k=clamp((t-(BT.zweit-.1))/(TK2-BT.zweit+.1));X=mix(sx,bx+60*s,k);Y=mix(sy,by,k)-r}
  else{const k=clamp((t-TK2)/(TPOST-TK2));X=mix(bx+60*s,px,k);Y=mix(by-r,py,k)-sin(k*PI)*120;r=mix(30*s,24*gs,k)}
  if(t>TPOST){const k=(t-TPOST)/.32;X=mix(px,COACH_XY[0]-60,k);Y=mix(py,COACH_XY[1]-110,k)-sin(k*PI)*90;r=24*gs}
  if(t<TK2)shadow(c,X,Y+r,44*s)
  const fall=smooth((t-TFALL)/.3)
  shadow(c,bx,by,150*s*(1+fall*.7))
  c.save();c.translate(bx,by);c.rotate(-fall*1.45);c.translate(0,fall*h*.04)
  brunoKit(c,0,0,h,t,{pose:t<TK2-.25?'idle':t<TFALL+.1?'run':'panic',face:fall>.3?'dizzy':t<TK2?'think':'aah'});c.restore()
  ball(c,X,Y,r,t*12);if(t>TK2&&t<TPOST)speed(c,X-40,Y,130,2,.45)
  if(t>TPOST&&t<TPOST+.2){c.save();c.strokeStyle='#fff';c.lineWidth=6;for(let k=0;k<6;k++){const a=k/6*2*PI;L(c,'#ffffff',6,px+cos(a)*20,py+sin(a)*20,px+cos(a)*46,py+sin(a)*46)}c.restore()}
  if(fall>.8&&t<TFALL+1.2){const k=(t-TFALL-.25)/.9;for(let i=0;i<5;i++){c.save();c.globalAlpha=clamp(1-k);c.fillStyle='#ffe14d';const a=i*1.26+t*4;c.beginPath();c.arc(bx-h*.62+cos(a)*60*s,by-h*.1+sin(a)*20*s,9*s,0,7);c.fill();c.restore()}}})})
// 3b · close on the coach: ball smashes the tablet out of his hand, the whistle drops out of his mouth
add(TPOST+.22,BT.musk-.05,(c,t,u)=>{const [x,y]=COACH_XY,k=t-THIT
 c.save();if(k>0&&k<.5)sh(c,t,14*(1-k/.5))
 cam(c,'trainingFB',[2.05,1870,860],[2.2,1870,850],u,'fresh',()=>{
  const h=coach(c,t,x,y,{tab:k,face:k<0?'annoyed':'shocked',td:THIT+.05})
  if(k<0){const q=clamp((t-TPOST-.22)/(THIT-TPOST-.22)),bX=mix(1610,x-h*.2,q),bY=mix(780,y-h*.36,q);ball(c,bX,bY,15,t*14);speed(c,bX-26,bY,90,2,.5)}
  else{tabletFly(c,x,y,h,k);ball(c,x-h*.2-k*360,y-h*.36+k*k*400-k*120,15,t*10)
   if(k<.25)for(let i=0;i<8;i++){const a=i/8*2*PI;L(c,'#ffd23f',5,x-h*.2+cos(a)*22,y-h*.36+sin(a)*22,x-h*.2+cos(a)*52,y-h*.36+sin(a)*52)}}})
 c.restore()
 if(k>0)kw(c,t,THIT+.02,BT.musk-.05,'KRACK!',520,760,130,'#ff5a50')})
// ================================================================= EXCUSES (cards accumulate on the right, ding each)
const CARDS=[[BT.musk+.35,'MUSKELKATER!','',1440,330,.05],[BT.neue+.25,'NEUE SCHUHE!','',1420,560,-.05],[BT.allerg-.05,'ALLERGISCH','GEGEN RASEN!',1420,830,.04]]
function cards(c,t){for(const [t0,a,b,x,y,r] of CARDS as any)card(c,t,t0,a,b,x,y,r)}
// 4a · Bruno still lying, holds his thigh: «MUSKELKATER!»
add(BT.musk-.05,BT.neue-.2,(c,t,u)=>{
 cam(c,'trainingFB',[1.55,1250,1050],[1.65,1230,1060],u,'fresh',()=>{
  team(c,t,'laugh')
  const bx=1380,by=1210,s=tS(by),h=640*s;shadow(c,bx-h*.45,by+4,h*.6)
  c.save();c.translate(bx,by);c.rotate(-1.45+.05*sin(t*5));c.translate(0,h*.04);brunoKit(c,0,0,h,t,{pose:'panic',face:t<BT.musk+.2?'ouch':'talk'});c.restore()})
 cards(c,t)})
// 4b · Bruno back on his feet, points at his boots: «NEUE SCHUHE!» (boots sparkle)
add(BT.neue-.2,BT.dann-.1,(c,t,u)=>{
 cam(c,'trainingFB',[1.4,1330,1060],[1.3,1320,1040],u,'fresh',()=>{
  team(c,t,'laugh')
  const bx=1100,by=1250,s=tS(by),h=640*s;shadow(c,bx,by,150*s);brunoKit(c,bx,by,h,t,{pose:'point',face:'talk',flip:true})
  for(let k=0;k<3;k++){const p=((t*1.6+k/3)%1);c.save();c.globalAlpha=1-p;c.translate(bx-60*s+k*60*s,by-30*s-p*60*s);c.scale(.6*s+.4*s*sin(p*PI),.6*s+.4*s*sin(p*PI));c.beginPath();for(let i=0;i<8;i++){const r=i%2?10:36,a=i/8*2*PI;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}})
 cards(c,t)})
// 4c · «ich bin allergisch gegen Rasen» — closer, Bruno sneezes, grass flies, teammates crack up
const TSN=BT.rasen2+.45
add(BT.dann-.1,BT.trainer-.1,(c,t,u)=>{
 cam(c,'trainingFB',[1.75,1310,1020],[1.95,1290,1010],u,'fresh',()=>{
  team(c,t,'laugh')
  const bx=1100,by=1250,s=tS(by),h=640*s,jerk=t>TSN&&t<TSN+.3?sin((t-TSN)/.3*PI)*.08:0
  shadow(c,bx,by,150*s);c.save();c.translate(bx,by);c.rotate(jerk);brunoKit(c,0,0,h,t,{pose:t>TSN-.6&&t<TSN+.4?'panic':'shrug',face:t<TSN-.6?'talk':t<TSN?'aah':t<TSN+.5?'achoo':'smug'});c.restore()
  sneeze(c,bx+.16*h,by-.72*h,s*1.2,(t-TSN)/.8)})
 cards(c,t)})
// ================================================================= THE COACH ROARS
// 5a · the coach storms over, blows the whistle; Bruno small in front
add(BT.trainer-.1,BT.was-.08,(c,t,u)=>{
 cam(c,'trainingFB',[1.2,1500,950],[1.35,1560,960],u,'fresh',()=>{
  team(c,t,'idle')
  const k=clamp((t-BT.trainer)/1.0),x=mix(1880,1640,k),y=mix(1000,1130,k)
  const h=coach(c,t,x,y,{pose:k<1?'walk':'point',face:'annoyed'})
  if(t>BT.bruellt-.1)shoutWaves(c,x-h*.2,y-h*.82,h/400,t,-1)
  const bx=1180,by=1250,s=tS(by);shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:'idle',face:'scared'})})})
// 5b · close-up: «Was ist los mit dir? Bist du krank oder nur faul?» — shake, shout waves, keyword
add(BT.was-.08,BT.kabine-.15,(c,t,u)=>{const a=(t<BT.was+.4||(t>BT.bist&&t<BT.bist+.5)||(t>BT.faul&&t<BT.faul+.6))?9:3
 c.save();sh(c,t,a)
 cam(c,'trainingFB',[2.5,1640,880],[2.85,1650,870],u,'fresh',()=>{
  const x=1640,y=1130,h=coach(c,t,x,y,{pose:'point',face:(t>BT.faul+.6)?'annoyed':'aah'})
  shoutWaves(c,x-h*.2,y-h*.82,h/330,t,-1);shoutWaves(c,x+h*.2,y-h*.82,h/330,t+.15,1)},{lin:1})
 c.restore()
 const g=c.createRadialGradient(960,480,300,960,540,1100);g.addColorStop(0,'#00000000');g.addColorStop(1,'#5a0010aa');c.fillStyle=g;c.fillRect(0,0,W,H)
 kw(c,t,BT.bist,BT.kabine-.15,'KRANK ODER FAUL?',960,950,120,'#ff5a50')})
// ================================================================= LOCKER ROOM · KIT MAN CORNER
const FX=1960,FY=1230,FH=620*LK.lockS(FY),BX=1560,BY=1250,BH=640*LK.lockS(BY)
function felixFold(c,t,mode='idle'){shadow(c,FX,FY,140*LK.lockS(FY));felix(c,FX,FY,FH,t,mode)}
const lamp=(c,t)=>{for(const [lx,ly] of LK.LAMPS)light(c,lx+18*sin(t*1.3),ly+60,300,'#ffd89a',.12)}
// 6 · wide: Bruno enters (door), Felix among balls + shirts, folding the No. 9 shirt
add(BT.kabine-.15,BT.kumpel-.12,(c,t,u)=>{
 cam(c,'lockerFB',[.9,1300,860],[1.02,1460,900],u,'inside',()=>{lamp(c,t);kitCorner(c,t)
  felixFold(c,t,'idle');shirtFold(c,FX+FH*.02,FY-FH*.36,FH/640*1.1,.5+.5*sin(t*3))
  const k=clamp((t-BT.kabine-.1)/1.6),bx=mix(500,BX-80,k),by=mix(1200,BY,k),s=LK.lockS(by);shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:k<1?'walk':'idle',face:'sad'})})})
// 7 · «Dein bester Kumpel Felix» — Felix medium, smiles, shirt folded; FELIX keyword
add(BT.kumpel-.12,BT.schaut-.1,(c,t,u)=>{
 cam(c,'lockerFB',[1.6,1900,990],[1.72,1930,980],u,'inside',()=>{lamp(c,t);kitCorner(c,t)
  felixFold(c,t,'smile');shirtFold(c,FX+FH*.02,FY-FH*.36,FH/640*1.1,clamp((t-BT.kumpel)/.8))})
 kw(c,t,BT.felix-.05,BT.schaut-.1,'FELIX',560,330,170,'#40e0d0')})
// 8 · two-shot, very slow push: the long look («Er schaut dich lange an. Dann fragt er leise.»)
add(BT.schaut-.1,BT.du1-.1,(c,t,u)=>{
 cam(c,'lockerFB',[1.3,1760,960],[1.55,1760,950],u,'inside',()=>{lamp(c,t);kitCorner(c,t)
  felixFold(c,t,'idle');shirtFold(c,FX+FH*.02,FY-FH*.36,FH/640*1.1,1)
  shadow(c,BX,BY,150*LK.lockS(BY));brunoKit(c,BX,BY,BH,t,{pose:'idle',face:t<BT.fragt?'worried':'scared'})
  const rk=((t-BT.schaut)*.25)%1,rx=mix(1300,1450,rk);ball(c,rx,1370-30,30,rk*6)},{lin:1})})
// 9 · Felix close: «Du kannst nicht spielen, oder?»
add(BT.du1-.1,BT.nix-.1,(c,t,u)=>{
 cam(c,'lockerFB',[2.2,1960,880],[2.35,1960,870],u,'inside',()=>{lamp(c,t);kitCorner(c,t);felixFold(c,t,t<BT.oder+.4?'talk':'idle');shirtFold(c,FX+FH*.02,FY-FH*.36,FH/640*1.1,1)},{lin:1})})
// 10 · Bruno close: he nods (twice)
add(BT.nix-.1,BT.solft-.1,(c,t,u)=>{const nd=Math.max(0,sin((t-BT.nix)*PI*4))*(t>BT.nix&&t<BT.nix+.5?1:0)
 cam(c,'lockerFB',[2.25,1560,880],[2.4,1560,875],u,'inside',()=>{lamp(c,t)
  brunoKit(c,BX,BY+nd*14,BH,t,{pose:'idle',face:'sad'})},{lin:1})})
// 11 · two-shot: Felix smiles «Ich sag's keinem.»
add(BT.solft-.1,BT.aber-.1,(c,t,u)=>{
 cam(c,'lockerFB',[1.5,1750,950],[1.62,1790,940],u,'inside',()=>{lamp(c,t);kitCorner(c,t)
  felixFold(c,t,t<BT.sag?'smile':'talk');shirtFold(c,FX+FH*.02,FY-FH*.36,FH/640*1.1,1)
  shadow(c,BX,BY,150*LK.lockS(BY));brunoKit(c,BX,BY,BH,t,{pose:'idle',face:t<BT.sag+.5?'surprised':'smile'})})})
// 12 · «Aber dann musst du es lernen. In sechs Tagen.» — Felix tosses Bruno a ball, Bruno catches it → 6 TAGE (hit)
const TTOSS=BT.aber+.1,TCATCH=TTOSS+.6
add(BT.aber-.1,BT.q-.1,(c,t,u)=>{const hk=t-BT.sechs
 c.save();if(hk>0&&hk<.4)sh(c,t,10*(1-hk/.4))
 cam(c,'lockerFB',[1.3,1760,940],[1.45,1720,900],u,'inside',()=>{lamp(c,t);kitCorner(c,t)
  felixFold(c,t,t<TTOSS+.2?'talk':t<BT.sechs?'smile':'talk')
  shadow(c,BX,BY,150*LK.lockS(BY));brunoKit(c,BX,BY,BH,t,{pose:t<TCATCH?'idle':'wave',face:t<TCATCH?'surprised':hk>0?'shocked':'grin'})
  const k=clamp((t-TTOSS)/(TCATCH-TTOSS)),hx=BX+BH*.3,hy=BY-BH*.62
  const X=t<TTOSS?FX-FH*.15:k<1?mix(FX-FH*.15,hx,k):hx,Y=t<TTOSS?FY-FH*.4:k<1?mix(FY-FH*.4,hy,k)-sin(k*PI)*160:hy+3*sin(t*4)
  ball(c,X,Y,32,t<TCATCH?t*9:0)})
 c.restore();if(hk>0&&hk<.35){c.save();c.globalAlpha=.4*(1-hk/.35);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}
 if(hk>0){const a=smooth(hk/.15),sc=.6+.4*smooth(hk/.18)+.1*Math.exp(-hk*7)*sin(hk*28);bigT(c,'6 TAGE',1000,165,190,'#ffd23f',-.05,a,sc)}})
// ================================================================= QUESTION 1 (+ music pause)
add(BT.q-.1,BT.t1,(c,t,u)=>{
 cam(c,'lockerFB',[1.8,1690,990],[2.15,1720,960],u,'inside',()=>{lamp(c,t);kitCorner(c,t)
  felixFold(c,t,t<BT.q2?'smile':'idle')
  shadow(c,BX,BY,150*LK.lockS(BY));brunoKit(c,BX,BY,BH,t,{pose:'idle',face:t<BT.q2?'think':'worried'});const rk=(t-BT.q)*.18;ball(c,BX+BH*.22+rk*120,BY-22,30,rk*4)},{lin:1})
 const g=c.createRadialGradient(960,400,300,960,540,1150);g.addColorStop(0,'#00000000');g.addColorStop(1,'#000000b0');c.fillStyle=g;c.fillRect(0,0,W,H)
 // dust motes in the lamp light (moving through the music pause)
 c.save();for(let k=0;k<24;k++){const x=(k*277+t*30*(k%3+1))%W,y=(k*131+t*18*(k%4+1))%H;c.globalAlpha=.35+.25*sin(t*2+k);c.fillStyle='#ffe9b0';c.beginPath();c.arc(x,y,3+(k%3),0,7);c.fill()}c.restore()
 const qa=(t0)=>smooth((t-t0)/.3)*(1-smooth((t-(BT.t1-.35))/.3))
 c.save();c.globalAlpha=Math.min(.55,qa(BT.q-.05)*.55);const gb=c.createLinearGradient(0,620,0,1080);gb.addColorStop(0,'#0b071000');gb.addColorStop(1,'#0b0710');c.fillStyle=gb;c.fillRect(0,620,W,460);c.restore()
 const s1=1+.05*Math.exp(-(t-BT.q)*6)*sin((t-BT.q)*26),s2=1+.05*Math.exp(-(t-BT.q2)*6)*sin((t-BT.q2)*26)
 bigT(c,'Würdest du die Wahrheit sagen –',960,800,92,'#ffffff',-.02,qa(BT.q-.05),s1,1760)
 bigT(c,'oder spielen, als ob nichts wäre?',960,935,92,'#ffd23f',-.02,qa(BT.q2-.05),s2,1760)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}}
export const part={t0:60.1,t1:97.0,draw}
