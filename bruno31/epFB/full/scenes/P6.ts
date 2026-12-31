// epFB/full · P6 (285.5 → 361.6 s): FINALE, the climax. Bruno gets up from the bench, Jonas lies to the ref («Wechsel – der Trainer
// will das so»), the coach screams behind him → AURA (stadium silent, glow) → 1:4, 2:4 (Wurst jumps on her seat) → Kneipe: fans jump,
// beer flies → 3:4 → 85' 4:4 (stadium explodes) → Lenni in the stand in a #9 shirt → 89' solo run, foul from behind (slow-mo, knee)
// → 11 Meter, ref «LETZTE AKTION», Tor = Sieg / kein Tor = unentschieden → stretcher, Jonas takes the ball → «STOPP! ICH SCHIESSE!»
// → limp to the spot, heartbeat, keeper dances, «lacht ganz Deutschland» → eyes closed, 2 s silence, slow run-up → TOR! 5:4 → the team
// throws him into the air → Goldene-Löwen scout: «Dreifaches Gehalt» – «Erst muss ich operiert werden.»
// Locations: finalStadiumFB (night), sportsBarFB:night. HUD (score/bench/skill) is global → P6.hud.json. Times follow the VO via T.w.
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow} from '../../../core/style'
import * as Bc from '../../../core/b'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {man,crowdP as crowdP0} from '../../../epMIL/people'
import {flash,shake} from '../../../epMIL/hud'
import {speed} from '../../../epMIL/props'
import {brunoKit,kitMan,KIT_HOME,KIT_AWAY,KIT_KEEPER,KIT_COACH,whistle,ball} from '../../fit'
import * as SN from '../../loc/stadiumNightFB'
import * as FS from '../../loc/finalStadiumFB'
import * as SB from '../../loc/sportsBarFB'
import * as LW from '../../loc/loewenFB'
import * as HO from '../../loc/hospitalFB'
const W=1920,H=1080,INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const w=(s,a,n=1)=>T.w(s,a,n)
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
// ---------------------------------------------------------------- beats (final seconds)
const B={t0:285.5,
 auf:w('stehst',285.4),jonas:w('Jonas',286.4),wechsel:w('Wechsel',287.6),will:w('Trainer',288.5),hinter:w('Hinter',289.8),aber:w('Aber',291.5),feld:w('Feld',292.4),
 augen:w('Augen',293.8),leise:w('Stadion',294.8),nur:w('Nur',297),ballW:w('Ball',298.2),ecke:w('Ecke',299),
 g1:w('1',300),g2:w('2',301),wurstW:w('Wurst',302.3),kneipe:w('In',304),springen:w('springen',305.5),g3:w('3',308),
 m85:w('85',309),g4:w('4',310.7),trib:w('Auf',312),lenny:w('Lenny',312.8),trikot:w('Trikot',313.5),nr9:w('9',314.6),
 m89:w('89',315.4),laeufst:w('läufst',317),um:w('umgetreten',319),knie:w('Knie',320.4),kommst:w('kommst',321.4),elf:w('11',322.3),
 schiri:w('Schiri',323.6),letzte:w('letzte',324.3),torIhr:w('Tor',325.7),kein:w('Kein',327),sani:w('Sanitäter',329),jonas2:w('Jonas',331),
 und:w('Und',332.5),stopp:w('stopp',333),ich:w('Ich',333.9),humpel:w('humpelst',335),herz:w('Herz',336.4),wenn:w('Wenn',338.4),lacht:w('lacht',339.6),
 augen2:w('Augen',341.2),ecke2:w('Ecke',342.3),tor5:w('Tor',343),fuenf:w('5',343.4),mann:w('Mannschaft',345),tut:w('tut',347.4),lachst:w('lachst',349),
 mannA:w('Mann',350.4),scout:w('Scout',352.2),groesste:w('größte',354),sagt:w('dreifaches',356),unter:w('Unterschreib',357.5),dusagst:w('sagst',358.6),
 operiert:w('operiert',360.2),t1:361.6}
// goals (ball in the net) + match minute
const GOALS=[B.g1,B.g2,B.g3,B.g4,B.tor5]
const nGoals=(t)=>{let n=0;for(const g of GOALS)if(t>=g-.02)n++;return n}
const lastGoal=(t)=>{let l=-99;for(const g of GOALS)if(t>=g-.02)l=g;return t-l}
const minute=(t):any=>t<B.g1?61:t<B.g2?63:t<B.g3-.6?Math.round(mix(66,78,clamp((t-B.g2)/(B.g3-.6-B.g2)))):t<B.m85?78:t<B.m89?(t<B.m85+.3?84:85+Math.floor(clamp((t-B.m85-1)/4)*3)):t<B.elf?89:'90+4'
const board=(v,t)=>v.far(()=>FS.scoreboardFB(c0,nGoals(t),4,minute(t),lastGoal(t)))
let c0:any=null
// ---------------------------------------------------------------- characters (episode wrappers; core untouched)
const pS=(y)=>640*SN.fbS(y)
// kitMan with NO hat / bun / moustache (runtime-only SPECS patch, restored after the draw)
function kp(c,kind,x,y,h,t,o:any={},K:any=KIT_HOME,num=''){const SP:any=(Bc as any).SPECS[kind],bak=[SP.hat,SP.moustache,SP.hairStyle]
 SP.hat='none';SP.moustache=false;if(SP.hairStyle==='bun'||SP.hairStyle==='bob'&&kind!=='kid')SP.hairStyle='short'
 try{kitMan(c,kind,x,y,h,t,{...o,num},K)}finally{SP.hat=bak[0];SP.moustache=bak[1];SP.hairStyle=bak[2]}}
// shirt number on the chest (body only, far below the face)
function chestNum(c,x,y,h,num,col,tilt=0){c.save();c.translate(x,y-h*.37);c.rotate(tilt*.5);c.font='900 italic '+(h*(num==='9'&&col==='#1f56c8'&&h<700&&h>500?.15:.11))+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=h*.016;c.strokeStyle='#0d1a3a';c.strokeText(num,0,0);c.fillStyle=col;c.fillText(num,0,0);c.restore()}
const st=(c,x,y,h,k=.24)=>shadow(c,x,y,h*k)
const bk=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);brunoKit(c,x,y,h,t,o)}
const REF={shirt:'#1d1d26',dark:'#0f0f16',pants:'#1d1d26'}, MEDIC={shirt:'#ff7a1a',dark:'#d9561a',pants:'#ff7a1a'}
const MED_TR={c:'#e0601a'}
const TEAM=['operator','drafter2','newsboy','keeper','astro2'], OPP=['operator','astro','newsboy','drafter2','keeper']
const JONAS='astro'
function jonas(c,x,y,h,t,o:any={}){st(c,x,y,h);kp(c,JONAS,x,y,h,t,o,KIT_HOME,'7')}
function coach(c,x,y,h,t,o:any={}){st(c,x,y,h);kitMan(c,'officer',x,y,h,t,o,KIT_COACH);whistle(c,x,y-h*.54,h/400)}
function ref(c,x,y,h,t,o:any={}){st(c,x,y,h);kp(c,'operator',x,y,h,t,o,REF);whistle(c,x,y-h*.54,h/400)}
function medic(c,x,y,h,t,o:any={},i=0){st(c,x,y,h);kp(c,i?'astro2':'newsboy',x,y,h,t,{...o,trousers:MED_TR},MEDIC);c.save();c.translate(x,y-h*.4);c.fillStyle='#fff';c.fillRect(-h*.035,-h*.012,h*.07,h*.024);c.fillRect(-h*.012,-h*.035,h*.024,h*.07);c.restore()}
function scout(c,x,y,h,t,o:any={}){st(c,x,y,h);man(c,'rival',x,y,h,t,o);LW.lionLogo(c,x+(o.flip?-1:1)*h*.07,y-h*.47,h*.028)}
function keeperM(c,x,y,h,t,o:any={}){st(c,x,y,h);kp(c,'drafter2',x,y,h,t,o,KIT_KEEPER,'1')}
function opp(c,i,x,y,h,t,o:any={}){st(c,x,y,h);kp(c,OPP[i%OPP.length],x,y,h,t,o,KIT_AWAY)}
function mate(c,i,x,y,h,t,o:any={}){st(c,x,y,h);kp(c,TEAM[i%TEAM.length],x,y,h,t,o,KIT_HOME,['10','4','11','23','8','6'][i%6])}
// rotated draw around the feet point (falls, lying, thrown)
function rot(c,x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
// ---------------------------------------------------------------- props + fx
const R=(c,x,y,w2,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w2,h,d);else c.rect(x,y,w2,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const TX=(c,s,x,y,n,f,k=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
function bigT(c,s,x,y,n,col='#fff',rot2=-.04,a=1,sc=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot2);c.scale(sc,sc)
 c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.22;c.strokeStyle='#0b0710';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function pop(c,t,t0,t1,s,x,y,n,col='#ffd23f',r2=-.05){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),sc=.6+.4*smooth((t-t0)/.16)+.12*Math.exp(-(t-t0)*7)*sin((t-t0)*28)
 bigT(c,s,x,y,n,col,r2,a,sc)}
// speech card (white rounded box, ink outline, tail towards (tx,ty))
function say(c,t,t0,t1,s,x,y,n,tx,ty,col='#211424'){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),k=.8+.2*smooth((t-t0)/.15)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(k,k);c.font='900 '+n+'px '+F;const bw=c.measureText(s).width+n*1.2,bh=n*1.6
 c.lineJoin='round';c.beginPath();c.moveTo(-n*.4,bh/2-4);c.lineTo((tx-x)/k,(ty-y)/k);c.lineTo(n*.5,bh/2-4);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,bh*.4);c.fill();c.stroke();c.beginPath();c.roundRect(-bw/2+5,-bh/2+5,bw-10,bh-10,bh*.35);c.fill()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,n*.04);c.restore()}
const toScr=(v,x,y)=>{const [tx,ty,s]=v.tr(1);return [tx+x*s,ty+y*s,s]}
// dugout (layer coords): back (wall + seats + roof) and front (low wall «FC BLITZ» + plexi edge)
function dugBack(c,x0,x1,y,h){R(c,x0,y-1.25*h,x1-x0,1.25*h,'#16244e',6);R(c,x0+10,y-1.2*h,x1-x0-20,.5*h,'#1d3166',0)
 for(let x=x0+30;x<x1-40;x+=h*.34)R(c,x,y-.62*h,h*.28,.3*h,'#1f56c8',5,10)}
function dugFront(c,x0,x1,y,h){c.save();c.globalAlpha=.28;R(c,x0-20,y-1.42*h,x1-x0+40,.2*h,'#bfe6ff',0,30);c.restore();R(c,x0-20,y-1.44*h,x1-x0+40,.06*h,'#c9ced9',5,10)
 R(c,x0-30,y-.34*h,x1-x0+60,.36*h,'#1f56c8',6,6);TX(c,'FC BLITZ',(x0+x1)/2,y-.16*h,.18*h,'#ffffff',INK)}
// substitution board held up by the 4th official (layer coords)
function subBoard(c,x,y,s,t,on){c.save();c.translate(x,y);c.scale(s,s);R(c,-150,-110,300,220,'#14141c',8,14);R(c,-28,100,56,120,'#2a2a34',6,8)
 const bl=sin(t*12)>-.4||!on;c.font='900 italic 96px '+F;c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=bl?'#3cff6a':'#1a5a2a';c.fillText('9',-62,-30);c.fillStyle='#ff4a4a';c.fillText('14',62,-30);c.font='900 40px '+F;c.fillStyle='#3cff6a';c.fillText('IN',-62,58);c.fillStyle='#ff4a4a';c.fillText('OUT',62,58);c.restore()}
// beer glass (screen/mid coords) + spill
function beer(c,x,y,s,a=0,spill=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.moveTo(-26,-70);c.lineTo(26,-70);c.lineTo(20,20);c.lineTo(-20,20);c.closePath();c.fillStyle='#f6b62c';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.ellipse(0,-72,30,14,0,0,7);c.fillStyle='#fffaf0';c.fill();c.stroke();c.fillStyle='#ffffff88';c.fillRect(-16,-58,6,64);c.restore()
 if(spill>0){c.save();for(let k=0;k<9;k++){const u=spill,an=a-PI/2+(k-4)*.25,d=(30+k*9)*u*s*2;c.globalAlpha=Math.max(0,1-u*.9);c.beginPath();c.ellipse(x+cos(an)*d,y+sin(an)*d-40*s+u*u*90*s,7*s,10*s,an,0,7);c.fillStyle=k%3?'#ffc93c':'#fff6d8';c.fill()}c.restore()}}
// confetti (screen space)
function confetti(c,t,a=1,n=70){if(a<=0)return;for(let k=0;k<n;k++){const x=(k*331+((t*60*(k%5+2))|0))%W,y=((k*197)+t*260*(1+k%3))%(H+40)-20;c.save();c.globalAlpha=.85*a;c.fillStyle=['#1f56c8','#ffffff','#ffd23f'][k%3];c.translate(x,y);c.rotate(t*5+k);c.fillRect(-8,-4,16,8);c.restore()}}
function fireworks(c,t,a=1){if(a<=0)return;for(let i=0;i<6;i++){const tt=(t+i*.37)%1.15,x=200+i*440,y=150-tt*90;if(tt<.95)for(let k=0;k<16;k++){const an=k/16*2*PI,d=tt*240;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-tt/.95)*a;c.fillStyle=['#ffd23f','#9fe2ff','#ffffff','#5a8cff'][i%4];c.beginPath();c.arc(x+cos(an)*d,y+sin(an)*d,7,0,7);c.fill();c.restore()}}}
// silence look: everything sinks into dark blue + desaturates (screen space, a 0..1)
function quiet(c,a){if(a<=0)return;c.save();c.globalCompositeOperation='saturation';c.globalAlpha=a*.85;c.fillStyle='#808080';c.fillRect(0,0,W,H)
 c.globalCompositeOperation='multiply';c.globalAlpha=a*.75;c.fillStyle='#283060';c.fillRect(0,0,W,H);c.restore()}
// aura around a point (screen space): glow + light rays + rising sparks
function aura(c,x,y,r,t,a){if(a<=0)return;c.save();light(c,x,y,r*1.5,'#ffe7a0',.3*a);light(c,x,y,r*.8,'#9fe2ff',.2*a)
 c.globalCompositeOperation='lighter';for(let k=0;k<14;k++){const an=k/14*2*PI+t*.25;c.globalAlpha=a*.12;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(an-.05)*r*2.4,y+sin(an-.05)*r*2.4);c.lineTo(x+cos(an+.05)*r*2.4,y+sin(an+.05)*r*2.4);c.closePath();c.fillStyle='#fff3c0';c.fill()}
 for(let k=0;k<26;k++){const u=(t*.4+k*.137)%1,px=x+sin(k*2.7)*r*.9,py=y+r*.8-u*r*2.2;c.globalAlpha=a*(1-u)*.9;c.beginPath();c.arc(px,py,4+(k%3)*2,0,7);c.fillStyle=k%2?'#ffe58a':'#bff2ff';c.fill()}c.restore()}
// light cone from above (spotlight) on a screen point
function spot(c,x,y,w2,a){if(a<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a*.28;const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,'#fff6d800');g.addColorStop(1,'#fff6d8');c.fillStyle=g
 c.beginPath();c.moveTo(x-40,0);c.lineTo(x+40,0);c.lineTo(x+w2,y);c.lineTo(x-w2,y);c.closePath();c.fill();c.globalAlpha=a*.5;c.beginPath();c.ellipse(x,y,w2,w2*.18,0,0,7);c.fill();c.restore()}
// heartbeat red vignette; returns the pulse 0..1 (two beats per cycle, ~78 bpm)
const BEAT=.77
const hbeat=(t,t0)=>{const p=((t-t0)%BEAT+BEAT)%BEAT;return Math.exp(-p*14)+.6*Math.exp(-Math.max(0,p-.18)*14)*(p>.18?1:0)}
function vign(c,col,a){if(a<=0)return;const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*1.05);g.addColorStop(0,col+'00');g.addColorStop(1,col);c.save();c.globalAlpha=a;c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
function pain(c,x,y,s,t,a){if(a<=0)return;c.save();c.globalAlpha=a;for(let k=0;k<8;k++){const an=k/8*2*PI+.3,r0=40*s,r1=(90+20*sin(t*20+k))*s;c.beginPath();c.moveTo(x+cos(an)*r0,y+sin(an)*r0);c.lineTo(x+cos(an)*r1,y+sin(an)*r1);c.lineWidth=10*s;c.strokeStyle='#ff3b30';c.lineCap='round';c.stroke()}
 light(c,x,y,120*s,'#ff4a3a',.7*a);c.restore()}
// ice pack on the knee
function icePack(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.roundRect(-34,-22,68,44,16);c.fillStyle='#7fd3ff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffffffaa';c.fillRect(-20,-12,14,8);c.restore()}
// screen-space front stand rows (fans standing, feet below the frame)
function fans(c,t,y0,h,n,off,i0,mood='cheer',skip:number[]=[],K:any=null){for(let i=0;i<n;i++){if(skip.includes(i))continue;const x=off+i*(W+400)/n-200,jy=mood==='cheer'?-Math.abs(sin(t*7+i*1.3))*h*.05:0
 const o={pose:mood==='cheer'?(i%3?'panic':'wave'):mood==='laugh'?(i%2?'point':'panic'):'idle',face:mood==='cheer'?(i%3?'laugh':'happy'):mood==='laugh'?(i%2?'laugh':'grin'):mood==='tense'?['worried','scared','surprised'][i%3]:'curious',flip:i%2===1}
 if(K)kp(c,['operator','drafter2','newsboy','mum','kid','drafter'][(i+i0)%6],x,y0+jy,h,t+i*.3,o,K);else crowdP(c,x,y0+jy,h,t+i*.3,i0+i,o)}}
function barrier(c,y,col='#1f56c8'){c.save();c.lineJoin='round';c.fillStyle=col;c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.rect(-20,y,W+40,46);c.fill();c.stroke()
 for(let k=0;k<12;k++){c.fillStyle=k%2?'#ffffff':col;c.fillRect(k*170,y+8,170,28)}c.restore()}
function seat(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);R(c,-90,-150,180,110,'#1f56c8',7,24);R(c,-100,-50,200,40,'#2a62d6',7,12);R(c,-16,-10,32,200,'#3a4152',6,0);c.restore()}
// ---------------------------------------------------------------- shots
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
function cam(c,kind,a,b,u,o:any={}){const k=o.lin?clamp(u):E(u);return view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0)}
// stadium shot: v.far → scoreboard (+fireworks), mid fn, front, floodlights
function stad(c,t,a,b,u,mid,o:any={}){const v=cam(c,'finalStadiumFB',a,b,u,o);board(v,t);if(o.fw)v.far(()=>fireworks(c,t,o.fw));v.mid(()=>mid(v));v.front();SN.floodPass(c,v,1,t);return v}
// ball flight helper (layer coords)
function flight(c,t,tk,tg,x0,y0,gx,gy,r0,r1,arc=60,spin=14){const f=clamp((t-tk)/(tg-tk));const x=mix(x0,gx,f),y=mix(y0,gy,f)-sin(f*PI)*arc,r=mix(r0,r1,f);ball(c,x,y,r,t*spin);if(f>0&&f<1)speed(c,x+r*3*(x0>gx?1:-1),y,140*r/26,2,.55);return f}

// 1 · the bench: Bruno stands up (sits behind the dugout front wall, rises, steps out); Felix sits next to him; coach in front
const DUG={x0:140,x1:1060,y:1330}
add(B.t0,B.jonas-.15,(c,t,u)=>{const v=stad(c,t,[1.02,1000,930],[1.08,1060,930],u,(v)=>{
  for(let i=0;i<5;i++){const x=900+i*330+sin(t*.8+i)*60,y=960+(i%2)*40,h=pS(y);if(i%2)opp(c,i,x,y,h,t+i,{pose:'run',face:'grin',flip:i%3===0});else mate(c,i,x,y,h,t+i,{pose:'walk',face:'sad'})}
  const h=pS(DUG.y);dugBack(c,DUG.x0,DUG.x1,DUG.y,h)
  const rise=E((t-B.auf-.05)/.5),step=clamp((t-B.auf-.6)/.9)
  c.save();c.beginPath();c.rect(DUG.x0-100,0,DUG.x1-DUG.x0+200,DUG.y-.02*h);c.clip()
  kp(c,'drafter2',300,DUG.y+.24*h,h,t,{face:'sad'},KIT_HOME,'')
  felix(c,520,DUG.y+.24*h,h*.97,t,t<B.auf+.3?'smile':'shock','12')
  const bx=mix(780,1260,E(step)),by=DUG.y+.24*h*(1-rise)
  if(step<.45)brunoKit(c,bx,by,h,t,{pose:step>0?'walk':'idle',face:rise<1?'think':'proud'})
  c.restore()
  dugFront(c,DUG.x0,DUG.x1,DUG.y,h)
  if(step>=.45)bk(c,bx,DUG.y,h,t,{pose:'walk',face:'proud'})
  const cy=1400,ch=pS(cy);coach(c,1560,cy,ch,t,{pose:'point',face:'talk'})})
},)
// 2 · sideline: Jonas calls the ref, the 4th official lifts the board «IN 9», Bruno jogs on the spot behind it
add(B.jonas-.15,B.will-.1,(c,t,u)=>{stad(c,t,[1.0,1250,960],[1.08,1180,980],u,(v)=>{
  const ry=1020,rh=pS(ry);ref(c,1560,ry,rh,t,{pose:t<B.wechsel?'idle':'point',face:t<B.wechsel?'curious':'neutral',flip:true})
  const jy=1080,jh=pS(jy);jonas(c,1260,jy,jh,t,{pose:t<B.wechsel+.4?'wave':'point',face:'talk'})
  const bx=620,by=1260,bh=pS(by),hop=Math.abs(sin(t*7))*bh*.04;st(c,bx,by,bh);brunoKit(c,bx,by-hop,bh,t,{pose:'run',face:'grin'})
  const oy=1300,oh=pS(oy),up=E((t-B.wechsel+.25)/.3);kp(c,'astro2',860,oy,oh,t,{pose:'idle',face:'neutral',flip:true},{shirt:'#ffd23f',dark:'#e0a800',pants:'#1d1d26'});st(c,860,oy,oh)
  subBoard(c,860+oh*.18,oy-oh*mix(.55,1.05,up),oh/560,t,up>.9)})
 say(c,t,B.wechsel-.05,B.will,'WECHSEL!',1180,300,84,1120,470)
})
// 3 · Jonas, sly: «Der Trainer will das so» (thumb to the bench) — ref shrugs and nods
add(B.will-.1,B.hinter-.1,(c,t,u)=>{stad(c,t,[1.75,1300,880],[1.85,1330,880],u,(v)=>{
  const ry=1040,rh=pS(ry);ref(c,1620,ry,rh,t,{pose:t<B.will+.6?'idle':'shrug',face:t<B.will+.6?'curious':'neutral',flip:true})
  const jy=1120,jh=pS(jy);jonas(c,1180,jy,jh,t,{pose:'point',face:t<B.will+.5?'talk':'sly',flip:true})})
 say(c,t,B.will,B.hinter-.1,'DER TRAINER WILL DAS SO!',760,250,56,900,420)
},)
// 4 · the coach screams (close, shake), Bruno runs past behind him onto the pitch
add(B.hinter-.1,B.aber-.05,(c,t,u)=>{const [sx,sy]=t>B.hinter+.4?shake(t,8):[0,0];c.save();c.translate(sx,sy)
 stad(c,t,[1.6,900,1000],[1.7,880,1010],u,(v)=>{
  const bx=mix(380,1400,clamp((t-B.hinter)/1.7)),by=1080,bh=pS(by);bk(c,bx,by,bh,t,{pose:'run',face:'grin'})
  const cy=1250,ch=pS(cy);coach(c,760,cy,ch,t,{pose:t<B.hinter+.4?'point':'panic',face:t<B.hinter+.3?'shocked':'aah'})})
 c.restore()
 say(c,t,B.hinter+.35,B.aber,'BRUNO! ZURÜCK!',1250,230,72,930,330,'#e3262f')
},)
// 5 · low tracking: Bruno sprints onto the pitch, crowd jumps up
add(B.aber-.05,B.augen-.35,(c,t,u)=>{stad(c,t,[1.15,900,1000],[1.2,1250,980],u,(v)=>{
  for(let i=0;i<3;i++){const x=1500+i*260,y=960+i*30,h=pS(y);opp(c,i,x,y,h,t+i,{pose:'idle',face:i%2?'surprised':'scared',flip:true})}
  const bx=mix(700,1320,E(u)),by=1150,bh=pS(by);bk(c,bx,by,bh,t,{pose:'run',face:'proud'});ball(c,bx+bh*.26,by-bh*.05,bh*.06,t*12)})
 speed(c,700,560,260,3,.35)
 fans(c,t,1500,820,7,40,20,'cheer')
},)
// 6 · AURA close-up: eyes closed, the stadium goes quiet, glow grows
add(B.augen-.35,B.nur-.1,(c,t,u)=>{const q=E((t-B.leise)/1.6)
 const v=stad(c,t,[2.3,1300,880],[2.75,1300,860],u,(v)=>{const by=1100,bh=pS(by);bk(c,1300,by,bh,t,{pose:'idle',face:t<B.augen+.1?'think':'smile'})},{lin:1})
 quiet(c,q);const [ax,ay]=toScr(v,1300,1100-pS(1100)*.55);aura(c,ax,ay,330,t,clamp((t-B.augen)/1.5))
},)
// 7 · «Nur du» — high wide, all dark, a single light cone on Bruno
add(B.nur-.1,B.ballW-.1,(c,t,u)=>{const v=stad(c,t,[1.0,1300,760],[1.06,1300,800],u,(v)=>{
  SN.goalFB(c,0);keeperM(c,1300,890,pS(890),t,{pose:'idle',face:'neutral'})
  for(let i=0;i<4;i++){const x=[700,950,1650,1900][i],y=1000+(i%2)*60;opp(c,i,x,y,pS(y),t+i,{pose:'idle',face:'neutral',flip:i<2})}
  bk(c,1300,1180,pS(1180),t,{pose:'idle',face:'smile'})})
 quiet(c,1);const [x,y,s]=toScr(v,1300,1180);spot(c,x,y,190,1);aura(c,x,y-pS(1180)*s*.5,200,t,.8)
},)
// 8 · «Der Ball» — low and close: the ball glows at his boots
add(B.ballW-.1,B.ecke-.1,(c,t,u)=>{const v=stad(c,t,[2.5,1330,1180],[2.6,1350,1185],u,(v)=>{const by=1250,bh=pS(by);bk(c,1260,by,bh,t,{pose:'idle',face:'smile'});ball(c,1260+bh*.22,by-bh*.07,bh*.07,0)},{lin:1})
 quiet(c,1);const bh=pS(1250),[x,y]=toScr(v,1260+bh*.22,1250-bh*.07);aura(c,x,y,150,t,.9)
},)
// 9 · «Die Ecke» — the top corner lights up as a target; kick, 1:4 (sound back, flash)
const K1=B.g1-.45
add(B.ecke-.1,B.g1+.75,(c,t,u)=>{const v=stad(c,t,[1.02,1300,880],[1.12,1260,860],u,(v)=>{
  const gx=1060,gy=730,f=t<K1?0:clamp((t-K1)/(B.g1-K1))
  if(f>.6)flight(c,t,K1,B.g1,SN.SPOT.x+40,1130,gx,gy,30,14,40)
  SN.goalFB(c,t>B.g1?Math.exp(-(t-B.g1)*5):0,gx,gy)
  const dv=E((t-K1-.05)/.3);rot(c,1300+dv*150,890,dv*1.1,()=>keeperM(c,0,0,pS(890),t,{pose:dv>0?'panic':'idle',face:dv>0?'shocked':'neutral'}))
  for(let i=0;i<2;i++){const x=1000+i*620,y=1010;opp(c,i,x,y,pS(y),t+i,{pose:'idle',face:t>B.g1?'shocked':'neutral',flip:i===1})}
  const bx=mix(1460,1390,clamp((t-K1+.5)/.5)),by=1180,bh=pS(by);bk(c,bx,by,bh,t,{pose:t<K1-.5?'idle':t<B.g1?'run':'wave',face:t<K1?'smile':t<B.g1?'aah':'laugh'})
  if(f<=.6)flight(c,t,K1,B.g1,bx-bh*.2,by-bh*.07,gx,gy,bh*.07,14,40)})
 const q=t<B.g1?1:1-clamp((t-B.g1)/.25);quiet(c,q)
 if(t<K1){const [x,y]=toScr(v,1060,730);c.save();const p=.5+.5*sin(t*9);c.lineWidth=10;c.strokeStyle='#ffd23f';c.globalAlpha=.9;c.beginPath();c.arc(x,y,60+12*p,0,7);c.stroke();c.beginPath();c.arc(x,y,24,0,7);c.stroke();c.restore();light(c,x,y,160,'#ffe58a',.7)}
 flash(c,(t-B.g1)/.4);pop(c,t,B.g1,B.g1+.9,'1:4',1300,300,190)
},)
// 10 · second goal, other angle (low, from the left): volley into the right corner → 2:4
const K2=B.g2-.4
add(B.g1+.75,B.wurstW-.1,(c,t,u)=>{const v=stad(c,t,[1.3,1000,980],[1.4,1080,970],u,(v)=>{
  const gx=1540,gy=745,f=clamp((t-K2)/(B.g2-K2))
  if(f>.5)flight(c,t,K2,B.g2,700,1020,gx,gy,24,14,30)
  SN.goalFB(c,t>B.g2?Math.exp(-(t-B.g2)*5):0,gx,gy)
  const dv=E((t-K2)/.3);rot(c,1300-dv*120,890,-dv*1.1,()=>keeperM(c,0,0,pS(890),t,{pose:dv>0?'panic':'idle',face:dv>0?'shocked':'neutral',flip:true}))
  opp(c,2,1000,960,pS(960),t,{pose:'run',face:'aah'})
  const bx=mix(520,660,clamp((t-B.g1-.75)/.5)),by=1060,bh=pS(by);bk(c,bx,by,bh,t,{pose:t<K2?'run':'wave',face:t<B.g2?'aah':'laugh',flip:false})
  if(f<=.5)flight(c,t,K2,B.g2,bx+bh*.2,by-bh*.12,gx,gy,bh*.07,14,30)
  mate(c,0,520,1250,pS(1250),t,{pose:t<B.g2?'run':'panic',face:'happy'})})
 flash(c,(t-B.g2)/.4);pop(c,t,B.g2,B.wurstW-.1,'2:4',1300,300,190)
},)
// 11 · the stand: Wurst jumps on her seat between cheering fans
add(B.wurstW-.1,B.kneipe-.1,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.25,1300,560],[1.18,1300,600],u);board(v,t);v.mid(()=>{});v.front();SN.floodPass(c,v,1,t)
 fans(c,t,1260,640,6,0,30,'cheer',[2,3])
 barrier(c,1000)
 const wx=960,sy=1150;seat(c,wx,sy,1.1);const jump=Math.abs(sin((t-B.wurstW)*7.5)),wy=sy-150*1.1-jump*170;shadow(c,wx,sy-150*1.1,110*(1-jump*.5))
 wurst(c,wx,wy,250,t,{pose:'run',face:'happy',outfit:'kit'})
 fans(c,t,1560,880,5,-100,50,'cheer',[2,3])
 confetti(c,t,.7,30)
},)
// 12 · Kneipe at the other end of town: tense → at «springen» everybody jumps, beer flies
const beers=[[980,1000],[1440,980],[1760,1010],[2120,1020],[1240,1120]]
add(B.kneipe-.1,B.springen+1.0,(c,t,u)=>{const L='inside',jump=t>B.springen-.1
 const v=cam(c,SB.sportsBarKind('night'),[.92,1300,820],[1.0,1400,800],u);lookBg(c,L)
 v.mid(()=>{SB.tvScreen(c,t,{score:jump?'2:4':'1:4',min:"66'",tor:jump});const [kx,ky]=SB.BARKEEP;kitMan(c,'drafter',kx,ky,560*SB.pS(ky),t,{face:jump?'happy':'curious',pose:jump?'panic':'idle'},{shirt:'#f4f6fb',dark:'#c8ccd6',pants:'#2a2a34'});SB.barFront(c)
  SB.fansFB(c,t,{mood:jump?'cheer':'tense'})
  if(jump)beers.forEach(([x,y],i)=>{const k=clamp((t-B.springen-i*.06)/.9),yy=y-560*SB.pS(y)*.9-sin(k*PI)*260;beer(c,x+(i%2?1:-1)*k*90,yy,.9,(i%2?1:-1)*k*2.4,k)})
  SB.barLights(c,1,t)})
 v.front();lookChars(c,L)
},)
// 13 · TV close + fans' arms: beer rain, scarf swinging
add(B.springen+1.0,B.g3-.3,(c,t,u)=>{const L='inside',v=cam(c,SB.sportsBarKind('night'),[1.35,1700,760],[1.45,1760,740],u);lookBg(c,L)
 v.mid(()=>{SB.tvScreen(c,t,{score:'2:4',min:"67'",tor:true});SB.fansFB(c,t,{mood:'cheer'})
  beers.forEach(([x,y],i)=>{const k=((t-B.springen-1+i*.21)%1.1)/1.1,yy=y-560*SB.pS(y)*.95-sin(k*PI)*220;beer(c,x+300+(i%2?1:-1)*k*80,yy,1,(i%2?1:-1)*k*3,k)});SB.barLights(c,1,t)})
 v.front();lookChars(c,L)
},)
// 14 · 3:4 — dribble past a sliding defender, shot into the near corner
const K3=B.g3-.3
add(B.g3-.3,B.m85-.1,(c,t,u)=>{const v=stad(c,t,[1.15,1350,900],[1.22,1300,890],u,(v)=>{
  const gx=1080,gy=760,f=clamp((t-K3)/(B.g3-K3))
  if(f>.6)flight(c,t,K3,B.g3,1500,1030,gx,gy,24,14,20)
  SN.goalFB(c,t>B.g3?Math.exp(-(t-B.g3)*5):0,gx,gy)
  const dv=E((t-K3)/.25);rot(c,1300+dv*120,890,dv*1.1,()=>keeperM(c,0,0,pS(890),t,{pose:'panic',face:'shocked'}))
  const sl=E((t-K3+.3)/.4);rot(c,mix(1800,1560,sl),1080,-sl*1.3,()=>{st(c,0,0,pS(1080));kp(c,OPP[1],0,0,pS(1080),t,{pose:'panic',face:'aah',flip:true},KIT_AWAY)})
  const bx=mix(1720,1600,clamp((t-K3+.3)/.5)),by=1060,bh=pS(by);bk(c,bx,by,bh,t,{pose:t<B.g3?'run':'wave',face:t<B.g3?'grin':'laugh',flip:true})
  if(f<=.6)flight(c,t,K3,B.g3,bx-bh*.22,by-bh*.07,gx,gy,bh*.07,14,20)})
 flash(c,(t-B.g3)/.4);pop(c,t,B.g3,B.m85-.1,'3:4',1300,300,190)
},)
// 15 · «85. Minute» — the scoreboard close: the minute ticks, the crowd chants
add(B.m85-.1,B.g4-.55,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.9,1300,560],[2.05,1300,540],u);board(v,t);v.mid(()=>{});v.front();SN.floodPass(c,v,1,t)
 fans(c,t,1500,760,6,20,60,'tense')
 pop(c,t,B.m85,B.g4-.55,"85'",1560,420,170,'#9fe8ff')
},)
// 16 · 4:4 — Bruno heads/volleys it in, the stadium EXPLODES (crane over the crowd, confetti, fireworks)
const K4=B.g4-.35
add(B.g4-.55,B.trib-.1,(c,t,u)=>{const [sx,sy]=t>B.g4?shake(t,10*Math.exp(-(t-B.g4)*2)):[0,0];c.save();c.translate(sx,sy)
 const v=stad(c,t,[1.05,1260,800],[.95,1300,700],u,(v)=>{
  const gx=1520,gy=720,f=clamp((t-K4)/(B.g4-K4))
  if(f>.6)flight(c,t,K4,B.g4,1250,1000,gx,gy,24,14,50)
  SN.goalFB(c,t>B.g4?Math.exp(-(t-B.g4)*4):0,gx,gy)
  const dv=E((t-K4)/.3);rot(c,1300-dv*120,890,-dv*1.1,()=>keeperM(c,0,0,pS(890),t,{pose:'panic',face:'shocked',flip:true}))
  const by=1010,bh=pS(by),bx=1220,j=t<K4?0:Math.sin(clamp((t-K4+.2)/.6)*PI)*bh*.25;st(c,bx,by,bh);brunoKit(c,bx,by-j,bh,t,{pose:t<B.g4?'run':'wave',face:t<B.g4?'aah':'laugh'})
  if(f<=.6)flight(c,t,K4,B.g4,bx+bh*.1,by-j-bh*.9,gx,gy,bh*.07,14,10)
  for(let i=0;i<2;i++)opp(c,i+2,1000+i*500,1060,pS(1060),t+i,{pose:'idle',face:'shocked',flip:i===0})},{fw:t>B.g4?1:0})
 c.restore()
 fans(c,t,mix(1600,1480,E(u)),760,7,40,80,t>B.g4?'cheer':'tense')
 flash(c,(t-B.g4)/.5);confetti(c,t,t>B.g4?1:0);pop(c,t,B.g4,B.trib-.1,'4:4!',960,560,230)
},)
// 17 · Lenni in the stand: he stands on his seat in a #9 shirt, cheering; slow push-in
add(B.trib-.1,B.m89-.1,(c,t,u)=>{const k=E(u),z=mix(1,1.35,k)
 const v=cam(c,'finalStadiumFB',[1.2,1300,540],[1.3,1300,520],u);board(v,t);v.mid(()=>{});v.front();SN.floodPass(c,v,1,t)
 c.save();c.translate(960,700);c.scale(z,z);c.translate(-960,-700+k*40)
 fans(c,t,1330,760,6,-20,90,'cheer',[2,3])
 const lx=960,ly=1090,lh=600,jy=Math.abs(sin(t*6.5))*30;seat(c,lx,ly+40,.9);shadow(c,lx,ly,120)
 kp(c,'kid',lx,ly-jy,lh,t,{pose:t<B.trikot?'wave':'panic',face:t<B.lenny?'happy':'laugh'},KIT_HOME,'9')
 c.restore()
 confetti(c,t,.5,24)
 pop(c,t,B.nr9,B.m89-.1,'NR. 9',1500,330,150,'#ffffff')
 if(t>B.lenny-.1&&t<B.trikot+.4){bigT(c,'LENNI',440,880,96,'#ffd23f',-.05,smooth((t-B.lenny+.1)/.15))}
},)
// 18 · «89. Minute» — Bruno picks up the ball in midfield (scoreboard 89')
add(B.m89-.1,B.laeufst-.1,(c,t,u)=>{stad(c,t,[1.1,1300,760],[1.15,1320,820],u,(v)=>{
  for(let i=0;i<3;i++){const x=800+i*450,y=990+(i%2)*40;opp(c,i,x,y,pS(y),t+i,{pose:'run',face:'aah',flip:i!==1})}
  const bx=mix(1100,1300,E(u)),by=1180,bh=pS(by);bk(c,bx,by,bh,t,{pose:'run',face:'proud'});ball(c,bx+bh*.24,by-bh*.05,bh*.065,t*10)})
 pop(c,t,B.m89,B.laeufst-.1,"89'",560,820,170,'#9fe8ff')
},)
// 19 · alone towards the goal: tracking side-on, a defender sprints after him from behind
add(B.laeufst-.1,B.um-.35,(c,t,u)=>{const bx=mix(800,1500,u)
 stad(c,t,[1.35,bx+60,980],[1.35,bx+160,970],u,(v)=>{
  const by=1120,bh=pS(by);const dx=bx-mix(520,260,u);opp(c,0,dx,by-30,pS(by-30),t,{pose:'run',face:'aah'})
  bk(c,bx,by,bh,t,{pose:'run',face:'proud'});ball(c,bx+bh*.25,by-bh*.05,bh*.065,t*12)},{lin:1})
 speed(c,760,520,240,3,.3)
},)
// 20 · SLOW-MO foul: the slide tackle from behind, the knee, he spins and goes down (ouch)
const SLO=(t,t0,f)=>t0+(t-t0)*f
add(B.um-.35,B.knie-.1,(c,t,u)=>{const ts=SLO(t,B.um-.35,.35),hit=B.um-.05,fall=E((t-hit)/1.0)
 const v=stad(c,ts,[1.7,1320,960],[1.85,1340,975],u,(v)=>{
  const by=1120,bh=pS(by),bx=1380
  const sl=E((t-(B.um-.35))/.4);rot(c,mix(1000,1260,sl),by,-1.25*sl,()=>{st(c,0,0,bh);kp(c,OPP[0],0,0,bh,ts,{pose:'panic',face:'aah'},KIT_AWAY)})
  st(c,bx,by,bh*(1+fall*.5));rot(c,bx,by,fall*1.35,()=>brunoKit(c,0,0,bh,ts,{pose:t<hit?'run':'panic',face:t<hit?'proud':'ouch'}))
  ball(c,bx+bh*.3+fall*bh*.6,by-bh*.05-sin(fall*PI)*bh*.2,bh*.065,ts*8)})
 const bh=pS(1120),[kx,ky]=toScr(v,1380+bh*.05,1120-bh*.2);pain(c,kx,ky,1,t,t>hit?1-clamp((t-hit-.8)/.4):0)
 if(t>hit&&t<hit+.15)flash(c,(t-hit)/.15)
 vign(c,'#300008',.45)
},)
// 21 · «Dein Knie» — close on him lying on the grass, pain flash at the knee
add(B.knie-.1,B.kommst-.1,(c,t,u)=>{const v=stad(c,t,[2.2,1540,1200],[2.3,1540,1210],u,(v)=>{const by=1250,bh=pS(by);shadow(c,1300,by,bh*.6);rot(c,1300,by,1.5,()=>brunoKit(c,0,0,bh,t,{pose:'panic',face:'ouch'}))},{lin:1})
 const bh=pS(1250),[kx,ky]=toScr(v,1300+bh*.2,1250-bh*.02);pain(c,kx,ky,1.3,t,1)
 vign(c,'#400010',.5+.2*sin(t*12))
},)
// 22 · «Du kommst nicht mehr hoch» — wide: he lies there, teammates run in, ref whistles
add(B.kommst-.1,B.elf-.1,(c,t,u)=>{stad(c,t,[1.15,1300,900],[1.2,1300,920],u,(v)=>{
  const by=1150,bh=pS(by);shadow(c,1300,by,bh*.6);rot(c,1300,by,1.5,()=>brunoKit(c,0,0,bh,t,{pose:'idle',face:'ouch'}))
  for(let i=0;i<3;i++){const k=E((t-B.kommst-i*.1)/.8),x=mix(i===1?2100:500+i*200,i===1?1650:950+i*120,k),y=1080+i*30;mate(c,i,x,y,pS(y),t+i,{pose:k<1?'run':'idle',face:'shocked',flip:i===1})}
  ref(c,mix(1900,1720,E(u)),1020,pS(1020),t,{pose:'run',face:'surprised',flip:true})})
},)
// 23 · «11 Meter» — ref points to the spot, whistle; ELFMETER!
add(B.elf-.1,B.schiri-.1,(c,t,u)=>{stad(c,t,[1.05,1300,900],[1.12,1300,920],u,(v)=>{SN.goalFB(c,0);keeperM(c,1300,890,pS(890),t,{pose:'idle',face:'shocked'})
  ref(c,1560,1100,pS(1100),t,{pose:'point',face:'talk',flip:true})
  for(let i=0;i<2;i++)opp(c,i,1000+i*120,1040+i*40,pS(1040),t+i,{pose:'panic',face:'aah',flip:false})
  ball(c,SN.SPOT.x,SN.SPOT.y-12,12,0)})
 const [x,y]=[960+(SN.SPOT.x-1300)*1.05,540+(SN.SPOT.y-910)*1.05];light(c,x,y,120,'#ffffff',.5+.3*sin(t*10))
 pop(c,t,B.elf,B.schiri-.1,'ELFMETER!',1150,330,160)
},)
// 24 · ref close: one finger up — «LETZTE AKTION»
add(B.schiri-.1,B.torIhr-.1,(c,t,u)=>{stad(c,t,[2.0,1300,880],[2.15,1300,870],u,(v)=>{const by=1100,bh=pS(by);ref(c,1260,by,bh,t,{pose:t<B.letzte?'idle':'point',face:'talk'})})
 say(c,t,B.letzte-.05,B.torIhr,'LETZTE AKTION!',1350,250,78,1170,420)
},)
// 25 · the rules over the wide box: TOR = SIEG / KEIN TOR = UNENTSCHIEDEN; the red block whistles
add(B.torIhr-.1,B.sani-.1,(c,t,u)=>{stad(c,t,[1.0,1200,700],[1.04,1300,720],u,(v)=>{SN.goalFB(c,0);keeperM(c,1300,890,pS(890),t,{pose:'idle',face:'scared'})
  ball(c,SN.SPOT.x,SN.SPOT.y-12,12,0)
  for(let i=0;i<4;i++){const x=900+i*240,y=1250;(i%2?opp:mate)(c,i,x,y,pS(y),t+i,{pose:'idle',face:i%2?'annoyed':'worried',flip:i>1})}})
 const a1=smooth((t-B.torIhr)/.15),a2=smooth((t-B.kein)/.15)
 c.save();c.globalAlpha=.55*Math.max(a1,a2);c.fillStyle='#070a1c';c.fillRect(0,0,W,H);c.restore()
 pop(c,t,B.torIhr,B.sani-.1,'TOR = SIEG',960,330,130,'#7cf03a',-.03)
 pop(c,t,B.kein,B.sani-.1,'KEIN TOR = UNENTSCHIEDEN',960,480,96,'#ffffff',-.03)
},)
// 26 · the medics carry him off on a stretcher
add(B.sani-.1,B.jonas2-.1,(c,t,u)=>{const x=mix(1500,900,u)
 stad(c,t,[1.2,1300,960],[1.25,1100,960],u,(v)=>{const y=1150,s=pS(y)/560
  medic(c,x-.55*560*s*1.0,y+10,pS(y+10),t,{pose:'walk',face:'neutral',flip:true},0)
  HO.onStretcher(c,x,y,s,t,{face:'ouch'})
  medic(c,x+.55*560*s*1.0,y+10,pS(y+10),t,{pose:'walk',face:'worried',flip:true},1)
  jonas(c,1700,1020,pS(1020),t,{pose:'idle',face:'worried',flip:true})},{lin:1})
},)
// 27 · Jonas takes the ball (holds it at his chest) and walks to the spot
add(B.jonas2-.1,B.und-.1,(c,t,u)=>{stad(c,t,[1.6,1350,940],[1.7,1350,930],u,(v)=>{const y=1100,h=pS(y),x=mix(1500,1400,u)
  jonas(c,x,y,h,t,{pose:'walk',face:'proud',flip:true});ball(c,x-h*.05,y-h*.42,h*.075,0)})
},)
// 28 · «STOPP! ICH SCHIESSE!» — Bruno shoots up beside the stretcher, shake; medics + Jonas freeze
add(B.und-.1,B.humpel-.1,(c,t,u)=>{const up=E((t-B.stopp+.25)/.3),[sx,sy]=t>B.stopp?shake(t,12*Math.exp(-(t-B.stopp)*2)):[0,0]
 c.save();c.translate(sx,sy)
 stad(c,t,[1.45,1050,880],[1.55,1080,880],u,(v)=>{const y=1180,s=pS(y)/560
  jonas(c,1600,1060,pS(1060),t,{pose:'idle',face:t<B.stopp?'proud':'shocked',flip:true});ball(c,1600-pS(1060)*.05,1060-pS(1060)*.42,pS(1060)*.075,0)
  medic(c,620,y+10,pS(y+10),t,{pose:'idle',face:t<B.stopp?'neutral':'shocked'},0)
  HO.stretcher(c,900,y,s)
  if(up<.05)HO.onStretcher(c,900,y,s,t,{face:'ouch'})
  medic(c,1180+E(up)*300,y+10,pS(y+10),t,{pose:'idle',face:t<B.stopp?'worried':'surprised',flip:true},1)
  if(up>=.05){const bh=pS(y+60);bk(c,1220,y+60+(1-up)*bh*.5,bh,t,{pose:'point',face:'aah',flip:true})}})
 c.restore()
 pop(c,t,B.stopp,B.humpel-.1,'STOPP!',960,190,200,'#ff4a3a')
 pop(c,t,B.ich,B.humpel-.1,'ICH SCHIESSE!',1340,380,120,'#ffd23f')
},)
// 29 · he limps to the spot (uneven bob + tilt); the keeper starts dancing on his line
const limp=(t)=>{const p=(t*2.2)%1;return {bob:p<.5?0:sin((p-.5)*2*PI)*.06,tilt:p<.5?.04:-.12*sin((p-.5)*2*PI)}}
add(B.humpel-.1,B.herz-.1,(c,t,u)=>{stad(c,t,[1.0,1350,880],[1.08,1330,890],u,(v)=>{SN.goalFB(c,0)
  keeperM(c,1300+sin(t*5)*90,890,pS(890),t,{pose:'panic',face:'sly',flip:sin(t*5)<0})
  ball(c,SN.SPOT.x,SN.SPOT.y-14,14,0)
  const k=clamp(u),x=mix(1800,SN.SPOT.x+120,k),y=mix(1280,SN.SPOT.y+40,k),h=pS(y),L=limp(t);st(c,x,y,h);brunoKit(c,x,y-L.bob*h,h,t,{pose:'walk',face:'ouch',flip:true,tilt:L.tilt})
  jonas(c,1000,1150,pS(1150),t,{pose:'idle',face:'worried'})})
},)
// 30 · heartbeat: close on Bruno at the spot, the dancing keeper blurred behind, red pulse
add(B.herz-.1,B.wenn-.1,(c,t,u)=>{const hb=hbeat(t,B.herz),z=1+.025*hb
 c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540)
 stad(c,t,[2.1,1330,870],[2.4,1330,880],u,(v)=>{keeperM(c,1300+sin(t*5)*110,890,pS(890),t,{pose:'panic',face:'sly',flip:sin(t*5)<0});SN.goalFB(c,0)
  const by=1110,bh=pS(by);bk(c,1440,by,bh,t,{pose:'idle',face:'worried'})},{lin:1})
 c.restore();vign(c,'#5a0010',.35+.5*hb)
},)
// 31 · «…lacht ganz Deutschland» — the red away block laughs and points
add(B.wenn-.1,B.augen2-.1,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.3,850,560],[1.38,800,560],u);board(v,t);v.mid(()=>{});v.front();SN.floodPass(c,v,1,t)
 fans(c,t,1320,700,6,-20,100,'laugh',[],KIT_AWAY)
 fans(c,t,1620,900,5,-80,110,'laugh',[],KIT_AWAY)
 vign(c,'#5a0010',.3+.4*hbeat(t,B.herz))
 pop(c,t,B.lacht,B.augen2-.1,'GANZ DEUTSCHLAND LACHT?',960,480,92,'#ffffff')
},)
// 32 · «Augen zu» — eyes closed, total silence (no crowd, no music), aura again
add(B.augen2-.1,B.augen2+.55,(c,t,u)=>{const v=stad(c,t,[2.6,1330,860],[2.9,1330,855],u,(v)=>{const by=1110,bh=pS(by);bk(c,1380,by,bh,t,{pose:'idle',face:'smile'})},{lin:1})
 quiet(c,1);const [x,y]=toScr(v,1380,1110-pS(1110)*.55);aura(c,x,y-60,300,t,.7)
},)
// 33 · SLOW-MO run-up, the keeper dances and dives the wrong way, the ball into the corner — TOR! 5:4
const K5=B.tor5-.42
add(B.augen2+.55,B.mann-.1,(c,t,u)=>{const slow=t<B.tor5,ts=slow?SLO(t,B.augen2+.55,.4):SLO(B.tor5,B.augen2+.55,.4)+(t-B.tor5)
 const [sx,sy]=t>B.tor5?shake(t,12*Math.exp(-(t-B.tor5)*2)):[0,0];c.save();c.translate(sx,sy)
 const v=stad(c,t,[1.05,1300,880],[1.12,1290,860],u,(v)=>{
  const gx=1070,gy=730,f=clamp((t-K5)/(B.tor5-K5))
  if(f>.6)flight(c,t,K5,B.tor5,SN.SPOT.x,SN.SPOT.y-26,gx,gy,26,14,40)
  SN.goalFB(c,t>B.tor5?Math.exp(-(t-B.tor5)*4):0,gx,gy)
  const dv=E((t-K5+.05)/.35),kx=1300+(t<K5?sin(ts*5)*150:dv*150);rot(c,kx,890,dv*1.15,()=>keeperM(c,0,0,pS(890),ts,{pose:'panic',face:dv>0?'shocked':'sly',flip:sin(ts*5)<0}))
  if(f<=.6)flight(c,t,K5,B.tor5,SN.SPOT.x,SN.SPOT.y-26,gx,gy,26,14,40)
  const rk=clamp((t-(B.augen2+.55))/(K5-(B.augen2+.55))),ck=E((t-B.tor5-.1)/.6),bx=mix(1560,SN.SPOT.x+90,rk)+ck*300,by=mix(1160,SN.SPOT.y+8,rk)+ck*160,bh=pS(by),L=limp(ts)
  st(c,bx,by,bh);brunoKit(c,bx,by-(t<K5?L.bob*bh:0),bh,ts,{pose:t<K5+.1?'run':'wave',face:t<B.tor5?'smile':'laugh',flip:t<K5+.1,tilt:t<K5?L.tilt:0})},{fw:t>B.tor5?1:0})
 c.restore()
 if(slow){quiet(c,1);vign(c,'#000000',.5)}
 flash(c,(t-B.tor5)/.5);confetti(c,t,t>B.tor5?1:0)
 pop(c,t,B.tor5,B.mann-.1,'TOR!',960,320,300,'#ffd23f',-.06)
 pop(c,t,B.fuenf,B.mann-.1,'5:4',560,680,200,'#ffffff')
},)
// 34–35 · the team throws him into the air (wide → closer), «es tut höllisch weh» (ouch) … and he laughs anyway; fireworks
function toss(c,t,u,a,b,o:any={}){stad(c,t,a,b,u,(v)=>{const cx=1300,cy=1150,h=pS(cy)
  const ph=((t-B.mann+.3)%1.25)/1.25,air=sin(ph*PI),fy=cy-h*1.05-air*h*(o.amp??.75)
  shadow(c,cx,cy+10,h*(.4-air*.15));for(let i=0;i<6;i++){const x=cx-h*.75+i*h*.3,y=cy+(i%2?30:-10),hh=pS(y);if(i%2===0)mate(c,i,x,y,hh,t+i,{pose:'panic',face:'laugh',flip:i>2})}
  for(let i=0;i<6;i++){const x=cx-h*.75+i*h*.3,y=cy+(i%2?30:-10),hh=pS(y);if(i%2===1){if(i===3)jonas(c,x,y,hh,t,{pose:'panic',face:'laugh'});else mate(c,i,x,y,hh,t+i,{pose:'panic',face:'laugh',flip:i>2})}}
  rot(c,cx,fy,-1.4+sin(t*3)*.2,()=>brunoKit(c,0,h*.4,h,t,{pose:'panic',face:o.face(t)}))
  if(o.felix){const fy2=1180,fh=pS(fy2);st(c,830,fy2,fh);felix(c,830,fy2,fh*.97,t,'smile','12');const wy=1110,wj=Math.abs(sin(t*8))*pS(wy)*.12;shadow(c,1830,wy,pS(wy)*.25);wurst(c,1830,wy-wj,pS(wy)*.28,t,{pose:'run',face:'happy',outfit:'kit'})}},{fw:1})
 confetti(c,t,1)}
add(B.mann-.1,B.tut-.1,(c,t,u)=>{toss(c,t,u,[1.0,1300,820],[1.08,1300,860],{face:()=> 'laugh'})},)
add(B.tut-.1,B.mannA-.1,(c,t,u)=>{toss(c,t,u,[1.45,1300,780],[1.55,1300,760],{face:(t)=>t<B.lachst?'ouch':'laugh',felix:1,amp:.45})
 if(t<B.lachst)pop(c,t,B.tut+.1,B.lachst,'AUA!',1500,330,140,'#ff4a3a')},)
// 36 · after the match: a man in a suit comes over — the Goldene-Löwen scout (lion badge); Felix holds Bruno up, Wurst is there
const SC={bx:1150,by:1220}
function afterMatch(c,t,u,a,b,o:any={}){return stad(c,t,a,b,u,(v)=>{
  o.pre&&o.pre();const sy=1000;HO.stretcher(c,600,sy,pS(sy)/560);medic(c,380,sy+10,pS(sy+10),t,{pose:'idle',face:'neutral'},0);medic(c,820,sy+10,pS(sy+10),t,{pose:'idle',face:'curious',flip:true},1)
  const {bx,by}=SC,bh=pS(by);st(c,bx-bh*.45,by,bh);felix(c,bx-bh*.45,by,bh*.97,t,o.felixP||'smile','12')
  bk(c,bx,by,bh,t,{pose:o.bp||'idle',face:o.bf||'laugh',flip:o.bflip});icePack(c,bx+bh*.06,by-bh*.17,bh/420)
  const wy=by+40,wh=pS(wy)*.28;shadow(c,bx+bh*.4,wy,wh*.9);wurst(c,bx+bh*.4,wy,wh,t,{pose:o.wp||'idle',face:o.wf||'happy',flip:true,outfit:'kit'})
  const sk=clamp(o.sk??1),sx=mix(2050,bx+bh*.95,E(sk)),sh=pS(by-10);scout(c,sx,by-10,sh,t,{pose:sk<1?'walk':(o.sp||'idle'),face:o.sf||'smug',flip:true})
  o.extra&&o.extra(sx,by-10,sh)})}
add(B.mannA-.1,B.groesste-.1,(c,t,u)=>{const v=afterMatch(c,t,u,[1.12,1350,960],[1.2,1450,960],{sk:(t-B.mannA)/1.6,bf:t<B.scout?'laugh':'surprised',felixP:t<B.scout?'smile':'shock'})
 if(t>B.scout-.05){const a=smooth((t-B.scout)/.2),sc=.7+.3*smooth((t-B.scout)/.25);c.save();c.globalAlpha=a;c.translate(1320,260);c.scale(sc,sc);LW.lionLogo(c,-330,0,80);c.restore()
  pop(c,t,B.scout,B.groesste-.1,'GOLDENE LÖWEN',1400,260,96,'#ffd23f',-.03)}
 confetti(c,t,.5,30)},)
// 37 · scout close: «der größte Verein des Landes»
add(B.groesste-.1,B.sagt-.35,(c,t,u)=>{afterMatch(c,t,u,[2.0,1900,900],[2.1,1880,890],{sf:'smug',sp:'idle'},)
 pop(c,t,B.groesste,B.sagt-.35,'GRÖSSTER VEREIN',1000,300,110,'#ffd23f',-.03)},)
// 38 · «dreifaches Gehalt» — the contract comes out; coins rain; «Unterschreib.»
add(B.sagt-.35,B.dusagst-.1,(c,t,u)=>{const v=afterMatch(c,t,u,[1.3,1420,900],[1.36,1440,900],{sf:t<B.unter?'talk':'smug',sp:'point',bf:'surprised',wf:'surprised',
  pre:()=>{if(t>B.sagt+.2)for(let i=0;i<14;i++){const x=500+i*170,p=((t-B.sagt)*.5+i*.29)%1,yy=500+p*700;c.save();c.translate(x,yy);c.scale(Math.max(.1,Math.abs(cos(t*6+i))),1);c.beginPath();c.arc(0,0,30,0,7);c.fillStyle='#ffcf3f';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();TX(c,'€',0,2,30,'#c08a10',0);c.restore()}},
  extra:(sx,sy,sh)=>LW.contract(c,sx-sh*.32,sy-sh*.5,sh/520,{rot:-.15+sin(t*2)*.04})})
 const sh=pS(SC.by-10),[mx,my]=toScr(v,SC.bx+pS(SC.by)*.95,SC.by-10-sh*.78)
 pop(c,t,B.sagt+.1,B.dusagst-.1,'3× GEHALT',960,140,140,'#ffd23f')
 say(c,t,B.unter,B.dusagst,'UNTERSCHREIB!',mx+330,my-150,60,mx+60,my-20)},)
// 39 · «Erst muss ich operiert werden» — Bruno points at his iced knee, grins; Wurst barks at the contract; the blue light starts
add(B.dusagst-.1,B.t1,(c,t,u)=>{const v=afterMatch(c,t,u,[1.4,1350,920],[1.5,1330,930],{bp:'point',bf:t<B.operiert?'talk':'grin',bflip:false,sf:t<B.operiert?'smug':'shocked',sp:'idle',felixP:t>B.operiert+.3?'smile':'talk',
  wp:t>B.dusagst+.4&&t<B.dusagst+1.4?'bark':'idle',wf:t>B.dusagst+.4&&t<B.dusagst+1.4?'bark':'happy',
  extra:(sx,sy,sh)=>LW.contract(c,sx-sh*.32,sy-sh*.5,sh/520,{rot:-.15})})
 const [mx,my]=toScr(v,SC.bx,SC.by-pS(SC.by)*.8);say(c,t,B.dusagst+.05,B.t1+.3,'ERST MUSS ICH OPERIERT WERDEN!',Math.max(620,mx+80),my-190,58,mx+20,my-40)
 if(t>B.t1-.4){const k=(t-(B.t1-.4))/.4,on=sin(t*40)>0;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35*k*(on?1:.3);c.fillStyle='#2a6aff';c.fillRect(0,0,W,H);c.restore()}},)
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){c0=c;let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}}
export const part={t0:285.5,t1:361.6,draw}
// ================================================================ V2 (Kuzya 2026-12-31): new penalty ONE-SHOT + «Bleib dran» cheer insert
// Called from full.tsx with V2 time t (the V1 shots are not drawn there). τ = t − 341.15.
// Beats (τ): L1 «Fünfzigtausend Menschen… ganz still» 1.0–5.1 · L2 «Nur du, der Ball und dein kaputtes Knie» 6.8–10.1 · «Augen zu» 11.38
// · «Die Ecke» 12.46 · run 12.75 → kick 13.9 → ball in the top corner (Tor) 14.84.
// 1 face close-up (fear, eyes open, heartbeat) → 2 pull back: Bruno right at the run-up, goal + keeper left → 3 low down to the ball
// → 4 he runs TOWARDS the lens and kicks right in front of it → 5 the camera flies after the ball into the top corner.
const OS={bx:1640,by:1075,kx:1352,ky:1052,ball:[1300,1011],corner:[1075,738],kick:13.9,goal:14.84}
const lerpZ=(a,b,k)=>Math.exp(mix(Math.log(a),Math.log(b),k))
export function oneShot(c,t){c0=c;const tau=t-341.15,bh=pS(OS.by),head=[OS.bx,OS.by-bh*.83]
 const hb=hbeat(tau,0)
 // camera keys
 let Z,fx,fy,bl
 const k2=E(clamp((tau-5.6)/2.2)),k3=E(clamp((tau-7.8)/2.4)),k4=E(clamp((tau-12.75)/1.15)),k5=clamp((tau-OS.kick)/(OS.goal-OS.kick))
 Z=lerpZ(6.2+tau*.1,1.15,k2);fx=mix(head[0],1450,k2);fy=mix(head[1],930,k2);bl=8*(1-k2)
 if(tau>7.8){Z=lerpZ(1.15,2.6,k3);fx=mix(1450,1460,k3);fy=mix(930,1000,k3)}
 if(tau>12.75){Z=lerpZ(2.6,3.5,k4);fx=mix(1460,1330,k4);fy=mix(1000,1015,k4)}
 const bf=k5<=0?OS.ball:[mix(OS.ball[0],OS.corner[0],E(k5)),mix(OS.ball[1],OS.corner[1],k5)-sin(k5*PI)*40]
 if(tau>OS.kick){const f=E(clamp(k5*1.25));Z=lerpZ(3.5,4.4,f);fx=mix(1330,bf[0]+40,f);fy=mix(1015,bf[1]+20,f)}
 Z*=1+.018*hb*(tau<11)
 const v=cam(c,'finalStadiumFB',[Z,fx,fy],[Z,fx,fy],0,{blur:bl});v.far(()=>FS.scoreboardFB(c0,4,4,'90+4',99));v.mid(()=>{
  // keeper on the line: dances, then dives the WRONG way (to his left = screen right)
  const dv=E((tau-OS.kick-.05)/.35),kx=1300+(tau<OS.kick?sin(tau*4.5)*60:dv*150)
  rot(c,kx,890,dv*1.15,()=>keeperM(c,0,0,pS(890),t,{pose:tau<OS.kick-1.5?'idle':'panic',face:dv>0?'shocked':'sly',flip:sin(tau*4.5)<0}))
  // goal net (bulges when the ball hits the top corner)
  SN.goalFB(c,tau>OS.goal?Math.exp(-(tau-OS.goal)*4):0,OS.corner[0],OS.corner[1])
  // ball: on the spot, then into the top corner
  const r=k5>0?mix(24,13,k5):24;st(c,bf[0],k5>0?mix(OS.ball[1]+24,890,k5):OS.ball[1]+24,r*1.7,.6);ball(c,bf[0],bf[1],r,k5>0?t*16:0)
  if(k5>0&&k5<1)speed(c,bf[0]+r*3,bf[1]+r*.8,90,2,.5)
  // Bruno: stands at the run-up (scared → eyes closed), limps/runs at the ball, kicks
  const run=clamp((tau-12.75)/(OS.kick-12.75)),L=limp(tau),x=mix(OS.bx,OS.kx,run),y=mix(OS.by,OS.ky+18,run)
  const face=tau<11.3?(tau<6?'scared':'worried'):tau<12.6?'smile':tau<OS.kick+.2?'proud':'surprised'
  const pose=run>0&&run<1?'run':tau>OS.kick?'point':'idle'
  const off=E(clamp(k5*1.7)),xo=x+off*520,yo=y+off*380                    // camera flies past him (foreground parallax)
  st(c,xo,yo,bh*(1+off*.6));brunoKit(c,xo,yo-(run>0&&run<1?L.bob*bh:0),bh*(1+run*.04+off*.6),t,{pose,face,flip:true,tilt:run>0&&run<1?L.tilt:(tau<11?.02*sin(tau*1.3):0)})
  if(tau>9.5&&tau<10.6)pain(c,x-bh*.05,y-bh*.25,bh/600,t,.8*Math.sin(clamp((tau-9.5)/1.1)*PI))
 })
 v.front();SN.floodPass(c,v,1,t)
 // stadium goes silent on «ganz still» and stays silent until the goal; heartbeat vignette
 quiet(c,clamp((tau-4.4)/.9)*(.6-.3*clamp((tau-12.6)/1.2)))
 vign(c,'#5a0010',(.35+.45*hb)*(1-clamp((tau-11.2)/.6))+.25*clamp((tau-12.6)/.4)*(1-clamp((tau-OS.kick)/.4)))
 if(tau>11.3&&tau<12.75){const [x,y]=toScr(v,OS.bx,OS.by-bh*.55);aura(c,x,y-40,260*v.tr(1)[2]/2.6,t,.65*smooth((tau-11.3)/.3))}
 if(tau<5.6&&tau>.6){c.save();c.globalAlpha=.5*smooth((tau-.6)/.4)*(1-smooth((tau-5.2)/.4));const [x,y]=toScr(v,head[0]+bh*.2,head[1]-bh*.02);c.fillStyle='#bfe6ff';c.beginPath();c.ellipse(x,y+(tau%1.6)*30,14,22,0,0,7);c.fill();c.restore()}
 pop(c,tau,1.0,4.3,'50.000',960,180,150,'#ffffff')
 pop(c,tau,8.0,9.7,'DER BALL',960,170,120,'#ffd23f')
 pop(c,tau,9.7,10.9,'DEIN KNIE',960,170,120,'#ff5a4a')
 flash(c,(tau-OS.goal)/.4)}
export function cheer(c,t){c0=c;const tau=t-357.75,cx=1300,cy=1150,h=pS(cy)
 stad(c,t,[1.75,1300,930],[1.95,1300,950],clamp(tau/4.13),(v)=>{
  for(let i=0;i<6;i++){const side=i%2?1:-1,k=E(clamp((tau-.1*i)/1.4)),x=cx+side*mix(900,h*(.55+.25*(i>>1)),k),y=cy+(i>>1)*24-20,hh=pS(y)
   mate(c,i,x,y-Math.abs(sin(t*7+i))*hh*.06*k,hh,t+i,{pose:k<1?'run':'panic',face:'laugh',flip:side>0})}
  const j=Math.abs(sin(tau*5.2))*h*.12;st(c,cx,cy,h*(1-j/h));brunoKit(c,cx,cy-j,h,t,{pose:'wave',face:'laugh'})
  const wy=cy+40,wj=Math.abs(sin(t*8))*pS(wy)*.12;shadow(c,cx+h*.45,wy,pS(wy)*.25);wurst(c,cx+h*.45,wy-wj,pS(wy)*.28,t,{pose:'run',face:'happy',outfit:'kit'})},{fw:1})
 confetti(c,t,1)
 pop(c,tau,.4,2.2,'BLEIB DRAN!',960,150,160,'#ffd23f')
 pop(c,tau,2.2,4.13,'DAS WAR NOCH NICHT ALLES!',960,150,104,'#ffffff')}
