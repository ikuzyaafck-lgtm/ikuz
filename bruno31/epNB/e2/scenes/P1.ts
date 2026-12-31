// epNB/e2 · P1 (0 → 50.1 s): HOOK rainy evening city — Thomas (courier, t2) on the bike, phone: photo of the new fridge
// «Liebling, schau!» → «NACHRICHT NICHT ZUGESTELLT» → «Du wurdest blockiert» / BLOCKIERT → the phone slips into a puddle, slow-motion
// splash → white FLASH + static «WAS BISHER GESCHAH» (4 sepia images, Thomas t1: angry neighbours in the stairwell, empty fridge corner,
// Lena leaves with the suitcase, Wurst comes to him) → flash back → BATHROOM: mirror, stubble/eye-rings/greasy hair labels + fly,
// «So stellt mich keiner ein.» → foam can, foam beard, razor «ganz langsam» → a foam blob drops on Wurst's nose, she sneezes, foam
// splatters the mirror «HATSCHI!» → hoodie into the washing machine, clean T-shirt grabbed from the basket, Wurst on the mat watching →
// pull back: THOMAS.t2 in front of the mirror, sparkle «NEUER MANN» → BEDROOM: drawer, big diploma «DIPLOM-INGENIEUR · THOMAS», the
// wedding photo slips out and falls, he freezes → «Okay, dann such ich mir Arbeit.» «ARBEIT!». HUD global (lead), top-left kept free.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {rain} from '../../../epMIL/props'
import {crowdP} from '../../../epMIL/people'
import {THOMAS,LENA,person} from '../../chars'
import {MEYER,BECKER,VOGEL,castP} from '../../cast'
import * as BA from '../../loc/bathNB'
import * as CI from '../../loc/cityRainNB'
import * as KI from '../../loc/flatNB_kitchen'
import * as ST from '../../loc/stairsNB'
import * as BD from '../../loc/bedroomNB'
import * as LV from '../../loc/flatNB_living'
import {riderThomas,kwPill,foam,sparkle} from '../../t2/props_n2'
import {kwI,guy,sitting,vignette,tint} from '../../t1/nb1kit'
const INK='#211424',F='Montserrat, sans-serif',E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 fahrrad:W('Du',1), handy:W('Auf',2.5), foto:W('Das',4), darunter:W('Und',6), nachricht:W('Nachricht',7), du:W('Du',9), blk:W('blockiert',9),
 was:W('Was',10.5), bist:W('bist',12), schlimm:W('schlimmste',13), alles:W('Alles',15), frau:W('Die',16.5), nur:W('Nur',18), wurst:W('Wurst',19),
 bad:W('Badezimmer',20), schaust:W('schaust',21), bart:W('Bartstoppeln',23), augen:W('Augenringe',24), fett:W('fettige',25), so:W('So',26),
 schaum:W('Rasierschaum',28), rasierer:W('Rasierer',29), ganz:W('Ganz',30), kampf:W('kämpfst',32)-.16, wasch:W('wäschst',33)-.12,
 shirt:W('ziehst',34)-.12, wurst2:W('Wurst',36), im:W('Im',39), anderer:W('anderer',40), schub:W('In',42), diplom:W('Diplom',43),
 ing:W('Ingenieur',45), er:W('Er',46), klug:W('klug',46.5), okay:W('Okay',47.5), arbeit:W('Arbeit',49), t1:50.1}
const SPLASH=10.3, SNEEZE=B.kampf-.22
// ---------------------------------------------------------------- helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK,wt='900')=>{c.save();c.font=wt+' '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
type Cam=[number,number,number]
function cam(c,kind,a:Cam,b:Cam,u,L,mid,post?,pre?,blur=0,front=true){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),blur);lookBg(c,L);pre&&pre(v);v.mid(()=>mid(v));if(front)v.front();lookChars(c,L);post&&post(v);return v}
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// screen static (white noise) a 0..1
function staticNoise(c,t,a){if(a<=0)return;c.save();let s=Math.floor(t*30)*7919+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647}
 c.globalAlpha=a*.85;c.fillStyle='#d8d8de';c.fillRect(0,0,1920,1080);for(let i=0;i<2600;i++){const g=Math.floor(rnd()*255);c.fillStyle='rgb('+g+','+g+','+g+')';c.fillRect(rnd()*1920,rnd()*1080,6+rnd()*18,3+rnd()*5)}
 c.globalAlpha=a*.4;for(let y=0;y<1080;y+=6){c.fillStyle=(y/6)%2?'#000':'#fff';c.fillRect(0,y,1920,2)}c.restore()}

// ================================================================ props (episode-only)
// new fridge (photo motif): silver double-door with a red bow «NEU!»
function fridgePic(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 const g=c.createLinearGradient(-70,0,70,0);g.addColorStop(0,'#cfd6de');g.addColorStop(.5,'#f4f8fb');g.addColorStop(1,'#b8c2cc')
 R(c,-70,-120,140,240,g,5,14);c.beginPath();c.moveTo(-70,-40);c.lineTo(70,-40);c.lineWidth=4;c.strokeStyle=INK;c.stroke()
 R(c,48,-100,8,44,'#8a96a2',3,3);R(c,48,-24,8,70,'#8a96a2',3,3);c.save();c.globalAlpha=.5;R(c,-50,-110,14,220,'#ffffff',0);c.restore()
 R(c,-74,-12,148,22,'#e5302a',4,4);O(c,-14,-2,18,12,'#e5302a',4);O(c,14,-2,18,12,'#e5302a',4);O(c,0,-2,8,8,'#c4001a',3)
 c.save();c.rotate(-.12);R(c,-36,40,72,30,'#ffd23a',4,8);TX(c,'NEU!',0,56,20,INK,0);c.restore()
 for(const k of [-1,1]){const a=(k<0?PI*1.25:-PI*.25);c.save();c.translate(k*96,-96);c.beginPath();for(let i=0;i<8;i++){const rr=i%2?5:13;c.lineTo(cos(i*PI/4)*rr,sin(i*PI/4)*rr)}c.closePath();c.fillStyle='#fff6b0';c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.restore()}
 c.restore()}
// big phone (screen coords): chat with Lena: fridge photo + «Liebling, schau!»; ust = s since «nicht zugestellt», ublk = s since «blockiert»
function phoneBig(c,t,x,y,s,rot,ust,ublk,glow=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.save();c.globalAlpha=.35;O(c,14,24,250,400,'#000',0);c.restore()
 R(c,-220,-400,440,800,'#16161e',10,60);R(c,-198,-372,396,744,'#f4f1ea',5,40);O(c,0,-386,40,7,'#2a2a34',0)
 c.save();c.beginPath();c.roundRect(-198,-372,396,744,40);c.clip()
 R(c,-198,-372,396,108,'#2f6ad8',0);O(c,-130,-312,30,30,'#c4475a',4);TX(c,'Lena ❤',20,-312,40,'#ffffff',0)
 // my bubble: photo
 R(c,-40,-238,220,300,'#c8f0b0',5,22);R(c,-24,-222,188,268,'#e8eef4',4,14);fridgePic(c,70,-88,.95)
 R(c,-90,80,270,80,'#c8f0b0',5,22);TX(c,'Liebling, schau!',45,120,32,INK,0)
 // ticks / status
 if(ust<0){TX(c,'✓',150,180,26,'#7a8a9a',0)}
 else{const a=E(ust/.2),b=1+.12*Math.exp(-ust*7)*sin(ust*28);c.save();c.globalAlpha=a;c.translate(0,214);c.scale(b,b);R(c,-180,-34,360,68,'#ffe0e0',4,16);TX(c,'⚠ NACHRICHT NICHT',0,-10,24,'#c4001a',0);TX(c,'ZUGESTELLT',0,16,24,'#c4001a',0);c.restore()}
 if(ublk>0){const a=E(ublk/.18);c.save();c.globalAlpha=a;R(c,-198,262,396,110,'#c4001a',0);TX(c,'Du wurdest',0,292,30,'#ffffff',0);TX(c,'blockiert.',0,334,34,'#ffffff',0);c.restore()}
 // rain drops on the glass
 c.globalAlpha=.55;for(let k=0;k<14;k++){const px=-180+((k*97)%360),py=-340+((k*173+t*60*(k%3+1))%700);O(c,px,py,7+(k%3)*3,9+(k%3)*4,'rgba(220,235,255,.7)',2)}
 c.restore()
 c.restore()
 if(glow>0)light(c,x,y,520*s,'#a8c8ff',.25*glow)}
// puddle with reflections (layer coords), wob = ripple 0..1
function puddle(c,x,y,w,t){c.save();O(c,x,y,w,w*.2,'#3a4a78',5);O(c,x-w*.15,y-w*.03,w*.7,w*.12,'#5a6ea8',0)
 c.globalAlpha=.6;O(c,x+w*.3,y-w*.05,w*.25,w*.04,'#ffd890',0);c.globalAlpha=.5;c.strokeStyle='#dfeaff';c.lineWidth=3
 for(let k=0;k<5;k++){const u=((t*1.3+k*.37)%1),px=x+((k*.618)%1-.5)*w*1.4,py=y+((k*.37)%1-.5)*w*.25;c.globalAlpha=.6*(1-u);c.beginPath();c.ellipse(px,py,10+u*50,3+u*10,0,0,7);c.stroke()}c.restore()}
// slow-motion splash crown + droplets (layer coords), u 0..1
function splash(c,x,y,s,u){if(u<0||u>1)return;c.save();c.lineJoin='round'
 c.globalAlpha=1-u*.7;for(let k=0;k<13;k++){const a=-PI+k/12*PI,v=(.6+(k%3)*.25)*s,px=x+cos(a)*v*(60+u*240),py=y-sin(-a)*0-(sin(u*PI)*(140+(k%4)*60)*v)*Math.abs(sin(a)*.6+.5)+u*u*90*s
  O(c,px,py,(10+(k%3)*5)*s*(1-u*.4),(14+(k%3)*6)*s*(1-u*.4),'#cfe6ff',3)}
 c.globalAlpha=(1-u)*.9;c.beginPath();c.moveTo(x-120*s*(.5+u),y);c.quadraticCurveTo(x-80*s,y-(170*sin(u*PI))*s,x-30*s,y-60*s*sin(u*PI));c.lineTo(x+30*s,y-60*s*sin(u*PI));c.quadraticCurveTo(x+80*s,y-(170*sin(u*PI))*s,x+120*s*(.5+u),y);c.closePath();c.fillStyle='rgba(200,225,255,.75)';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()
 for(let k=0;k<3;k++){c.globalAlpha=(1-u)*(1-k*.25);c.beginPath();c.ellipse(x,y,(80+u*360+k*50)*s,(16+u*60+k*10)*s,0,0,7);c.lineWidth=5;c.strokeStyle='#dfeaff';c.stroke()}
 c.restore()}
// small falling phone (layer/screen coords) — screen glows red «BLOCKIERT»
function phoneSmall(c,x,y,s,rot,glow=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-40,-75,80,150,'#16161e',5,14);R(c,-32,-64,64,128,glow>0?'#c4001a':'#1a1a28',3,8);if(glow>0){light(c,0,0,140,'#ff4a4a',.4*glow)}c.restore()}
// foam beard on Thomas's lower face (soft white, NO outline lines on the face): u growth 0..1, cut = part shaved off (from his right)
const BEARD=[[0,.612,.05],[-.042,.622,.042],[.042,.622,.042],[-.078,.64,.036],[.078,.64,.036],[-.095,.665,.03],[.095,.665,.03],[-.06,.6,.03],[.06,.6,.03]]
function foamBeard(c,x,y,h,u,cut=0,t=0){if(u<=0)return;c.save();BEARD.forEach(([dx,f,r],i)=>{if((dx+.1)/.2<cut)return;const k=E(u*1.6-i*.07);if(k<=0)return
  c.fillStyle='#ffffff';c.globalAlpha=.97;c.beginPath();c.ellipse(x+dx*h,y-f*h,r*h*k*(1+.03*sin(t*5+i)),r*h*.8*k,0,0,7);c.fill()
  c.fillStyle='#e6eef4';c.globalAlpha=.9;c.beginPath();c.ellipse(x+dx*h+r*h*.25,y-f*h+r*h*.3,r*h*.5*k,r*h*.3*k,0,0,7);c.fill()});c.restore()}
// hand point of core pose 'phone' (the held phone sits there): we put the can / razor over it
const HAND=(x,y,h,d=1)=>[x+.33*h*d,y-.64*h]
function can(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';const g=c.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#4f9ae8');g.addColorStop(1,'#2f6ac8')
 R(c,-28,-80,56,150,g,5,10);R(c,-20,-108,40,30,'#e8eef4',4,8);R(c,-6,-122,18,16,'#e8eef4',4,3);R(c,-24,-40,48,40,'#ffffff',3,4);O(c,0,-20,10,8,'#4f9ae8',0);c.restore()}
function razor(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 R(c,-36,-62,72,128,'#3a4a7a',6,16);R(c,-16,-118,32,60,'#e5302a',5,6);R(c,-62,-154,124,42,'#e8eef4',5,8);R(c,-54,-146,108,10,'#9aa3ad',0);R(c,-54,-130,108,6,'#9aa3ad',0)
 c.save();c.globalAlpha=.35;R(c,-26,-50,14,100,'#ffffff',0);c.restore();c.restore()}
// little fly circling the greasy hair (layer coords)
function fly(c,x,y,t,s=1){const a=t*7,px=x+cos(a)*110*s,py=y+sin(a*1.3)*40*s;c.save();c.globalAlpha=.75;for(const sd of [-1,1])O(c,px+sd*9*s,py-10*s+sin(t*90)*3,10*s,6*s,'#e8f4ff',2);c.globalAlpha=1;O(c,px,py,9*s,7*s,'#1a1a24',2);c.restore()
 c.save();c.globalAlpha=.35;c.strokeStyle=INK;c.lineWidth=3*s;c.setLineDash([8*s,10*s]);c.beginPath();for(let k=1;k<12;k++){const aa=a-k*.12;c.lineTo(x+cos(aa)*110*s,y+sin(aa*1.3)*40*s)}c.stroke();c.restore()}
// label pill with a short pointer line (screen coords); the pointer ends before the face
function label(c,t,t0,s,x,y,tx,ty,col='#ffd23a'){if(t<t0)return;const u=t-t0,a=E(u/.15),b=1+.15*Math.exp(-u*7)*sin(u*26)
 c.save();c.globalAlpha=a;c.lineCap='round';c.strokeStyle=INK;c.lineWidth=12;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,tx,E(u/.25)),mix(y,ty,E(u/.25)));c.stroke();c.strokeStyle='#ffffff';c.lineWidth=6;c.stroke()
 O(c,mix(x,tx,E(u/.25)),mix(y,ty,E(u/.25)),10,10,'#ffffff',4)
 c.translate(x,y);c.scale(b,b);c.rotate(-.03);c.font='900 italic 58px '+F;const w=c.measureText(s).width+60;R(c,-w/2,-44,w,88,col,7,30);TX(c,s,0,2,58,INK,0,'900 italic');c.restore()}
// clean white T-shirt (layer coords)
function tshirt(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.moveTo(-40,-80);c.quadraticCurveTo(0,-60,40,-80);c.lineTo(100,-50);c.lineTo(80,-10);c.lineTo(55,-20);c.lineTo(55,80);c.lineTo(-55,80);c.lineTo(-55,-20);c.lineTo(-80,-10);c.lineTo(-100,-50);c.closePath();c.fillStyle='#ffffff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.moveTo(-40,-80);c.quadraticCurveTo(0,-40,40,-80);c.lineWidth=4;c.stroke();c.restore()}
// stained mustard hoodie (blob) for the washing machine
function hoodieBlob(c,x,y,s,rot,clean=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.moveTo(-60,-30);c.quadraticCurveTo(-10,-70,50,-40);c.quadraticCurveTo(80,0,40,40);c.quadraticCurveTo(-20,60,-60,30);c.quadraticCurveTo(-90,0,-60,-30);c.closePath();c.fillStyle='#8c6a36';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.moveTo(50,-40);c.lineTo(100,-60);c.lineTo(104,-40);c.lineTo(70,-10);c.closePath();c.fillStyle='#72552a';c.fill();c.stroke()
 c.globalAlpha=1-clean;for(const [dx,dy,r] of [[-30,-10,12],[10,10,9],[30,-20,8],[-10,25,7]])O(c,dx,dy,r,r*.8,'#4a3a1a',0);c.restore()}
// washing machine drum overlay (bath layer coords: porthole at 2320,1220), u0 = s since the door shut
function drum(c,t,u0,hoodie=1){const x=2320,y=1220;c.save();O(c,x,y,92,92,'#2a3a4a',0)
 c.save();c.beginPath();c.arc(x,y,88,0,7);c.clip();const sp=u0>0?u0*6:0
 if(hoodie){hoodieBlob(c,x+cos(sp)*20,y+30+sin(sp)*14,.75,sp,clamp(u0/4))}
 const wl=y+10+6*sin(t*5);c.globalAlpha=.75;c.fillStyle='#8ec8e8';c.fillRect(x-100,wl,200,100)
 for(let k=0;k<9;k++){const a=sp*.7+k/9*2*PI;O(c,x+cos(a)*58,y+sin(a)*58,10+(k%3)*5,9+(k%3)*4,'#ffffff',0)}
 c.globalAlpha=.4;O(c,x-30,y-36,34,20,'#ffffff',0);c.restore()
 c.beginPath();c.arc(x,y,92,0,7);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()}
// wedding photo in a white frame (layer or screen coords): tiny Thomas (t3 white shirt) + Lena (red dress) + heart — drawn with person()
function weddingPhoto(c,x,y,s,rot,t){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.save();c.globalAlpha=.3;O(c,10,14,120,96,'#000',0);c.restore()
 R(c,-120,-95,240,190,'#fbf8f2',6,6);c.save();c.beginPath();c.rect(-100,-75,200,150);c.clip()
 const g=c.createLinearGradient(0,-75,0,75);g.addColorStop(0,'#bfe0f4');g.addColorStop(1,'#f4e6c8');c.fillStyle=g;c.fillRect(-100,-75,200,150);O(c,0,90,140,40,'#9ad07a',0)
 person(c,-36,78,140,t,{pose:'idle',face:'happy'},THOMAS.t3);person(c,36,78,132,t,{pose:'idle',face:'happy',flip:true},LENA.dress)
 c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(-26,-48,-16,-70,0,-58);c.bezierCurveTo(16,-70,26,-48,0,-30);c.fillStyle='#e5302a';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()
 c.restore();R(c,-100,-75,200,150,'',4);c.restore()}
// diploma (screen coords)
function diploma(c,x,y,s,rot,t,shine=-1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.save();c.globalAlpha=.35;O(c,20,30,430,300,'#000',0);c.restore()
 R(c,-420,-290,840,580,'#f8f0d8',8,10);R(c,-390,-260,780,520,'',4,6);c.save();c.strokeStyle='#c8a050';c.lineWidth=3;c.beginPath();c.roundRect(-372,-242,744,484,4);c.stroke();c.restore()
 TX(c,'URKUNDE',0,-190,40,'#8a6a2a',0,'800');TX(c,'DIPLOM-',0,-100,96,'#1e3a6a',0);TX(c,'INGENIEUR',0,-4,96,'#1e3a6a',0)
 R(c,-200,48,400,6,'#c8a050',0);TX(c,'THOMAS',0,110,84,'#c4001a',0)
 for(const k of [-1,1]){R(c,k*250-70,200,140,4,'#8a8a8a',0)}
 // gold seal
 c.save();c.translate(300,170);for(let i=0;i<16;i++){c.rotate(PI/8);R(c,-8,-70,16,22,'#e0b030',0)}O(c,0,0,62,62,'#ffd23a',5);O(c,0,0,44,44,'#e0b030',3);TX(c,'★',0,2,44,'#fff6b0',0);c.restore()
 R(c,280,220,26,90,'#c4001a',4);R(c,316,220,26,80,'#c4001a',4)
 if(shine>=0&&shine<1){c.save();c.beginPath();c.rect(-420,-290,840,580);c.clip();c.globalAlpha=.55*(1-shine);const xx=-600+shine*1300;c.beginPath();c.moveTo(xx,-300);c.lineTo(xx+120,-300);c.lineTo(xx-80,300);c.lineTo(xx-200,300);c.closePath();c.fillStyle='#ffffff';c.fill();c.restore()}
 c.restore()}
// open drawer of the left night stand (bedroom layer coords), k 0..1 pulled out
const NS=BD.NIGHTSTANDS[0]
function drawer(c,k){if(k<=0)return;const x0=NS.x0+10,x1=NS.x1-10,y0=NS.top+40,d=k*70
 c.save();c.lineJoin='round';R(c,x0-4,y0+d-30,x1-x0+8,30,'#3a2414',4);R(c,x0-6,y0+d,x1-x0+12,48,'#8a5a32',5,4);O(c,(x0+x1)/2,y0+d+24,10,7,'#e0b55a',3)
 R(c,x0+20,y0+d-26,x1-x0-40,12,'#f8f0d8',3,2);c.restore()}

// ================================================================ 1 · HOOK — rain, city, bike, phone, BLOCKIERT, puddle
const CITYPRE=(c,v)=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8a96c8';c.globalAlpha=.55;c.fillRect(0,0,1920,1080);c.restore();CI.cityWindows(c,v,.75)}
function city(c,t,a:Cam,b:Cam,u,mid,blur=0){const v=cam(c,'cityRainNB',a,b,u,'evening',mid,null,(v)=>CITYPRE(c,v),blur);CI.cityLights(c,v,.75,t);CI.cityRain(c,v,t,1);rain(c,t,1);vignette(c,.35);return v}
const PED=(c,t)=>{for(const [X,y0,i] of [[-920,1000,2],[-880,1100,5],[930,1040,7],[-860,1240,3]]){const y=y0+((t*14)%200),[x,,s]=CI.cityAt(X,y);shadow(c,x,y,70*s);guyCrowd(c,x,y,640*s,t+i,i,X>0)}}
const guyCrowd=(c,x,y,h,t,i,flip)=>crowdP(c,x,y,h,t,i,{pose:'walk',flip})
const riderY=(t)=>mix(980,1340,E(t/4.2))
// 1a · 0–fahrrad: wide rainy street, rider far on the bike lane approaching
add(0,B.fahrrad,(c,t,u)=>{city(c,t,[.9,1400,840],[.98,1440,860],u,(v)=>{PED(c,t);const y=riderY(t),[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s*.95,t,THOMAS.t2,{face:'smile',wface:'happy'})})
 kwI(c,t,.05,B.fahrrad,'REGEN.',960,240,110,'#ffffff','#cfe0ff')})
// 1b · fahrrad–handy: medium, the camera follows the rider (courier jacket, Wurst in the basket)
add(B.fahrrad,B.handy,(c,t,u)=>{const y=riderY(t),[x]=CI.cityAt(CI.BIKE_X,y);city(c,t,[1.15,x-60,y-330],[1.25,x-40,y-330],u,(v)=>{PED(c,t);const [x2,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x2,y,s*.95,t,THOMAS.t2,{face:'happy',wface:'happy'})})})
// 1c · handy–foto: closer: he takes out the phone (pose phone), screen glow on the jacket
add(B.handy,B.foto,(c,t,u)=>{city(c,t,[1.65,1720,950],[1.8,1740,940],u,(v)=>{const y=1340,[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s*.95,t,THOMAS.t2,{pose:'phone',face:'happy',wface:'happy'})
  const [hx,hy]=HAND(x-10*s*.95,y-92*s*.95,640*s*.95);light(c,hx,hy,160,'#a8c8ff',.5)})})
// 1d · foto–darunter: big phone: photo of the NEW fridge, «Liebling, schau!»
function phoneShot(c,t,u,ust,ublk,slip=0){city(c,t,[1.4,1500,900],[1.5,1520,910],u,()=>{},6)
 c.save();c.fillStyle='rgba(10,8,30,.35)';c.fillRect(0,0,1920,1080);c.restore()
 const k=E((t-B.foto)/.3),bob=6*sin(t*9),ss=E(slip/.6)
 phoneBig(c,t,1060+ss*80,560+(1-k)*600+bob+ss*ss*900,.98,-.04+ss*.6,ust,ublk)}
add(B.foto,B.darunter,(c,t,u)=>{phoneShot(c,t,u,-1,-1)
 kwI(c,t,W('Kühlschrank',5),B.darunter,'NEUER KÜHLSCHRANK!',960,960,74,'#ffffff','#cfe9ff')})
// 1e · darunter–nachricht: reaction close: proud grin, waiting for her answer
add(B.darunter,B.nachricht-.1,(c,t,u)=>{city(c,t,[2.0,1640,800],[2.15,1630,790],u,(v)=>{const y=1340,[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s*.95,t,THOMAS.t2,{pose:'phone',face:'grin',wface:'happy'})
  const [hx,hy]=HAND(x-10*s*.95,y-92*s*.95,640*s*.95);light(c,hx,hy,160,'#a8c8ff',.5)})})
// 1f · nachricht–9.72: phone: «NACHRICHT NICHT ZUGESTELLT» → «Du wurdest blockiert.» + BLOCKIERT; the phone starts to slip
const SLIP=B.blk+.4
add(B.nachricht-.1,SLIP+.18,(c,t,u)=>{const [sx,sy]=t>B.blk?shake(t,14*Math.exp(-(t-B.blk)*4)):[0,0];c.save();c.translate(sx,sy)
 phoneShot(c,t,u,t-B.nachricht,t-B.du,Math.max(0,t-SLIP));c.restore()
 if(t>B.blk){flash(c,(t-B.blk)/.3);kwPill(c,t,B.blk,SLIP+.3,'BLOCKIERT',960,250,120,'#e5302a','#ffffff')}})
// 1g · slip–was: LOW over the puddle, slow motion: phone falls, splash, red glow drowns
const PX=1380,PY=1320
add(SLIP+.18,B.was,(c,t,u)=>{const v=city(c,t,[1.75,1450,1130],[1.85,1430,1140],u,()=>{
  puddle(c,PX,PY,330,t)
  const fu=clamp((t-SLIP-.18)/(SPLASH-SLIP-.18)),py=mix(820,PY-10,fu*fu)
  if(t<SPLASH)phoneSmall(c,PX-40+fu*30,py,1.15,1.2+fu*2.2,1)
  else{c.save();c.globalAlpha=.8;O(c,PX-10,PY,70,14,'#2a3460',0);c.restore();const g=clamp(1-(t-SPLASH)/.5);light(c,PX,PY,200,'#ff4a4a',.45*g*(.7+.3*sin(t*40)))}
  splash(c,PX,PY,1.5,(t-SPLASH)/.62)})
 kwPill(c,t,B.blk,SLIP+.3,'BLOCKIERT',960,250,120,'#e5302a','#ffffff')})

// ================================================================ 2 · WAS BISHER GESCHAH — 4 sepia recap images (Thomas t1)
function oldFilm(c,t){c.save();c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.globalAlpha=.6;c.fillRect(0,0,1920,1080);c.restore()
 tint(c,'#f0d2a0',.45);vignette(c,.55,'#1a0e06')
 c.save();let s=Math.floor(t*24)*104729+7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};c.globalAlpha=.18;for(let i=0;i<260;i++){c.fillStyle=rnd()<.5?'#000':'#fff';c.fillRect(rnd()*1920,rnd()*1080,2+rnd()*3,2+rnd()*3)}
 c.globalAlpha=.25;c.fillStyle='#000';c.fillRect(rnd()*1920,0,2,1080);c.restore()
 // small tag bottom-right
 c.save();c.translate(1620,1000);c.rotate(-.02);R(c,-230,-36,460,72,'rgba(20,12,6,.75)',5,20);TX(c,'⟲ WAS BISHER GESCHAH',0,2,32,'#ffe2a0',0);c.restore()}
// R1 · stairwell: the neighbours point at Thomas — «der schlimmste Nachbar im Haus»
const stH=(y)=>560*ST.stS(y)
add(B.was,B.alles,(c,t,u)=>{cam(c,ST.stairsKind('night'),[.95,1220,800],[1.08,1180,820],u,'inside',()=>{
  castP(c,1880,1215,stH(1215),t,{pose:'point',face:'annoyed',flip:true},VOGEL)
  castP(c,1560,1300,stH(1300),t+.5,{pose:'point',face:'annoyed',flip:true},MEYER)
  castP(c,1260,1370,stH(1370),t+1,{pose:t>B.schlimm?'point':'idle',face:'annoyed',flip:true},BECKER)
  guy(c,680,1150,stH(1150),t,{pose:'shrug',face:'worried'},THOMAS.t1)},(v)=>{v.mid(()=>ST.stairsLights(c,1,0))})
 oldFilm(c,t)
 kwI(c,t,B.was,B.schlimm-.15,'WAS BISHER GESCHAH',960,230,120,'#ffffff','#ffe2a0')
 kwI(c,t,B.schlimm,B.alles,'DER SCHLIMMSTE NACHBAR',960,230,100,'#ffb0a0','#ff5a4a')})
// R2 · the EMPTY FRIDGE CORNER (dangling plug) — «Alles verspielt.»
add(B.alles,B.frau,(c,t,u)=>{cam(c,KI.kitchenKind('messy','night'),[1.35,820,860],[1.5,800,880],u,'evening',()=>{KI.kitchenLights(c,'messy',.8,t)
  guy(c,860,1360,560*KI.ksS(1360),t,{pose:'shrug',face:'sad',flip:true},THOMAS.t1)})
 oldFilm(c,t);kwI(c,t,B.alles,B.frau,'ALLES VERSPIELT',960,230,110,'#ffffff','#ffe2a0')})
// R3 · bedroom: Lena leaves with the suitcase — «Die Frau ist weg.»
add(B.frau,B.nur,(c,t,u)=>{cam(c,BD.bedroomKind('night'),[1.12,980,870],[1.2,900,870],u,'evening',()=>{BD.bedroomLights(c,.8,t)
  const k=E((t-B.frau)/1.3),lx=mix(720,300,k),ly=mix(1250,1140,k),h=560*BD.bdS(ly)
  BD.suitcaseB(c,lx-h*.26,ly+4,h/560*1.05,'#c4475a');guy(c,lx,ly,h,t,{pose:'walk',face:'sad',flip:true},LENA.home)
  guy(c,1300,1390,560*BD.bdS(1390),t,{pose:'idle',face:'sad'},THOMAS.t1)})
 oldFilm(c,t);kwI(c,t,B.frau+.3,B.nur,'DIE FRAU IST WEG',960,230,110,'#ffffff','#ffe2a0')})
// R4 · living room: Thomas on the floor, Wurst trots to him, a little heart — «Nur eine glaubt dir. Wurst.»
function heart(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-56,-6,-36,-52,0,-26);c.bezierCurveTo(36,-52,56,-6,0,30);c.fillStyle='#e5302a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
add(B.nur,B.bad,(c,t,u)=>{cam(c,LV.livingKind('night'),[1.25,1500,930],[1.42,1520,960],u,'evening',()=>{LV.livingLights(c,.8,t,.6)
  const h=560*LV.lvS(1330);sitting(c,1380,1330,h,t,{pose:'idle',face:t>B.wurst?'happy':'sad'},THOMAS.t1,1)
  const k=E((t-B.nur)/1.3),wx=mix(2000,1640,k),wy=1340,arr=k>=1;DOG()&&shadow(c,wx,wy,.27*560*.6);wurst(c,wx,wy-(arr?Math.abs(sin(t*6))*8:0),.27*560,t,{pose:arr?'idle':'walk',face:arr?'happy':'neutral',flip:true})
  if(t>B.wurst){const hu=t-B.wurst;c.save();c.globalAlpha=E(hu/.2);heart(c,1560,1080-hu*60,1.1+.1*sin(t*8));c.restore()}})
 oldFilm(c,t);kwI(c,t,B.nur,B.wurst-.1,'NUR EINE GLAUBT DIR',960,230,100,'#ffffff','#ffe2a0');kwI(c,t,B.wurst,B.bad,'WURST.',960,230,140,'#ffd34a','#ff9a00')})

// ================================================================ 3 · BATHROOM — new man
function bath(c,t,a:Cam,b:Cam,u,mid,post?,front=true){return cam(c,'bathNB',a,b,u,'inside',mid,post,null,0,front)}
const TH=BA.SPOT,TH_H=640,WH=180
// foam state helpers
const beardU=(t)=>t<B.schaum+.25?0:clamp((t-B.schaum-.25)/.6)
const beardCut=(t)=>t<B.ganz?0:t<B.kampf?.25*E((t-B.ganz)/1.2):.25+.45*E((t-B.kampf-.2)/1.0)
// Wurst position over time in the bathroom
function wurstBath(t){if(t<B.bad+.3)return [700,1430,'walk',false]
 if(t<B.schaust+.8){const k=E((t-B.bad-.3)/(B.schaust+.8-B.bad-.3));return [mix(700,BA.MAT.x,k),mix(1430,BA.MAT.y,k),k<1?'walk':'idle',true]}
 if(t<B.so+1.0)return [BA.MAT.x,BA.MAT.y,'idle',true]
 if(t<B.schaum){const k=E((t-B.so-1.0)/(B.schaum-B.so-1.0));return [mix(BA.MAT.x,1500,k),mix(BA.MAT.y,1430,k),k<1?'walk':'idle',true]}
 if(t<SNEEZE+.9)return [1500,1430,'idle',true]
 if(t<B.wasch+.4){const k=E((t-SNEEZE-.9)/(B.wasch+.4-SNEEZE-.9));return [mix(1500,BA.MAT.x,k),mix(1430,BA.MAT.y,k),k<1?'walk':'idle',false]}
 return [BA.MAT.x,BA.MAT.y-6,'idle',true]}
const NOSE=(x,y)=>[x-.97*WH,y-.6*WH]
const DRIP0=B.ganz+.2,DRIP1=DRIP0+.5
const SPLATS=[[1050,560],[1090,800],[1390,520],[1400,760],[1060,900],[1395,905],[1150,470],[1320,455],[1010,680]]
function splats(c,t){if(t<SNEEZE)return;SPLATS.forEach(([x,y],i)=>{const u=clamp((t-SNEEZE-.12-i*.02)/.32);if(u<1)return;O(c,x,y,26+(i%3)*10,20+(i%2)*8,'#ffffff',4);O(c,x+8,y+22,8,14,'#ffffff',3)})}
function sneezeFly(c,t){const u=t-SNEEZE;if(u<0||u>.6)return;const [nx,ny]=NOSE(1500,1430);SPLATS.forEach(([x,y],i)=>{const k=clamp((u-i*.02)/.32);if(k>=1||k<=0)return;O(c,mix(nx,x,k),mix(ny,y,k)-sin(k*PI)*120,16,13,'#ffffff',3)})
 c.save();c.globalAlpha=1-u/.6;c.strokeStyle='#ffffff';c.lineWidth=8;c.lineCap='round';for(let i=0;i<7;i++){const a=-PI*.9+i*.2;c.beginPath();c.moveTo(nx+cos(a)*40,ny+sin(a)*40);c.lineTo(nx+cos(a)*(70+u*120),ny+sin(a)*(70+u*120));c.stroke()}c.restore()}
// Thomas t1 at the mirror with can / razor (layer coords)
function thomasMirror(c,t,face,pose='idle',prop:string|null=null){shadow(c,TH.x,TH.y,150);person(c,TH.x,TH.y,TH_H,t,{pose,face},THOMAS.t1)
 foamBeard(c,TH.x,TH.y,TH_H,beardU(t),beardCut(t),t)
 if(prop){const [hx,hy]=HAND(TH.x,TH.y,TH_H);if(prop==='can'){can(c,hx,hy+10,1.15);foam(c,hx-50,hy-90,.55,(t-B.schaum)/.35,t)}else razor(c,hx,hy,1,-.22+.12*sin(Math.max(0,t-B.ganz)*2.2))}}
function wurstAt(c,t){const [wx,wy,pose,flip]=wurstBath(t) as any;shadow(c,wx,wy,WH*.6)
 const sn=t-SNEEZE,jolt=sn>-.35&&sn<0?-6*sin(-sn*30):sn>0&&sn<.3?14*sin(sn/.3*PI):0
 let face='listening';if(t>DRIP1&&t<SNEEZE)face='surprised';if(sn>0&&sn<.5)face='dizzy';else if(sn>.5&&t<B.wasch)face='happy'
 c.save();c.translate(wx,wy);c.rotate(sn>0&&sn<.3?-.08*sin(sn/.3*PI):0);wurst(c,0,jolt,WH,t,{pose,face:face as any,flip});c.restore()
 // foam on her nose between the drip and the sneeze
 if(t>DRIP1&&t<SNEEZE+.05&&wx===1500){const [nx,ny]=NOSE(wx,wy);O(c,nx+6,ny-4,22,16,'#ffffff',3)}}
// B1 · bad–bart: wide: Thomas walks in to the mirror, Wurst trots after him to the mat
add(B.bad,B.bart,(c,t,u)=>{bath(c,t,[.9,1300,800],[1.0,1280,830],u,()=>{
  const k=E((t-B.bad)/(B.schaust+.3-B.bad)),x=mix(600,TH.x,k);shadow(c,x,TH.y,150);person(c,x,TH.y,TH_H,t,{pose:k<1?'walk':'idle',face:k<1?'neutral':'curious'},THOMAS.t1)
  wurstAt(c,t)})
 kwI(c,t,B.bad,B.schaust,'BADEZIMMER',1150,250,96,'#ffffff','#cfefff')})
// B2 · bart–so: CLOSE on the face: labels STOPPELN · AUGENRINGE · FETTIG, a fly circles the hair
add(B.bart,B.so,(c,t,u)=>{bath(c,t,[1.85,1220,880],[2.0,1220,870],u,()=>{thomasMirror(c,t,t<B.augen?'worried':t<B.fett?'sad':'ouch')
  if(t>B.fett)fly(c,TH.x,TH.y-TH_H*1.0,t,1)})
 label(c,t,B.bart,'STOPPELN',430,860,760,820);label(c,t,B.augen,'AUGENRINGE',1520,330,1190,600,'#9ad0ff');label(c,t,B.fett,'FETTIG',560,300,800,470,'#b8e86a')})
// B3 · so–schaum: medium: «So stellt mich keiner ein.» — shrug; Wurst comes over and sits at his feet
add(B.so,B.schaum,(c,t,u)=>{bath(c,t,[1.3,1350,960],[1.4,1340,980],u,()=>{thomasMirror(c,t,t<W('stellt',26)?'sad':'annoyed',t>W('keiner',27)?'shrug':'idle');wurstAt(c,t)})
 kwI(c,t,W('stellt',26)-.2,B.schaum,'SO STELLT MICH KEINER EIN.',1160,190,64,'#ffffff','#ffe2c0')})
// B4 · schaum–kampf: can «psscht», foam beard; razor «ganz langsam»; a foam blob drops onto Wurst's nose → she sneezes (retention 2)
add(B.schaum,B.kampf,(c,t,u)=>{bath(c,t,[1.35,1330,1010],[1.55,1350,1040],u,()=>{splats(c,t)
  const prop=t<B.rasierer?'can':'razor';thomasMirror(c,t,t<B.rasierer?'curious':t<DRIP1?'think':t<SNEEZE?'surprised':'shocked','phone',prop)
  wurstAt(c,t)
  const du=clamp((t-DRIP0)/(DRIP1-DRIP0));if(t>DRIP0&&t<DRIP1){const [nx,ny]=NOSE(1500,1430);O(c,mix(1282,nx+6,du),mix(1020,ny-6,du*du),18,14,'#ffffff',3)}
  sneezeFly(c,t)})
 if(t>SNEEZE)kwI(c,t,SNEEZE,B.kampf+.5,'HATSCHI!',1560,330,120,'#ffffff','#cfefff')
 else kwI(c,t,B.ganz,SNEEZE,'GANZ LANGSAM …',1200,200,76,'#ffffff','#ffe2c0')})
// B5 · kampf–wasch: other angle: foam splats all over the mirror, Thomas keeps fighting with the razor, Wurst licks her nose
add(B.kampf,B.wasch,(c,t,u)=>{const [sx,sy]=shake(t,6*Math.exp(-(t-B.kampf)*5));c.save();c.translate(sx,sy)
 bath(c,t,[1.18,1250,900],[1.25,1270,910],u,()=>{splats(c,t);thomasMirror(c,t,'annoyed','phone','razor');wurstAt(c,t)})
 c.restore();kwI(c,t,B.kampf-.2,B.kampf+.6,'HATSCHI!',1560,330,120,'#ffffff','#cfefff')})
// B6 · wasch–shirt: the hoodie flies into the washing machine, door shuts, drum spins with suds
const DOOR_SHUT=B.wasch+.42
add(B.wasch,B.shirt,(c,t,u)=>{bath(c,t,[1.6,1960,1120],[1.68,1970,1130],u,()=>{
  const fu=clamp((t-B.wasch)/.4);if(t<DOOR_SHUT){O(c,2320,1220,92,92,'#2a3a4a',7);hoodieBlob(c,mix(1700,2320,fu),mix(950,1210,fu)-sin(fu*PI)*160,.9,fu*5)}
  else drum(c,t,t-DOOR_SHUT)
  const dop=1-E((t-DOOR_SHUT+.15)/.15);if(dop>0){c.save();c.translate(2320-92,1220);c.scale(1,1);O(c,-dop*90,0,Math.max(6,(1-dop)*92+10),92,'#e0e6ea',6);c.restore()}
  wurstAt(c,t)},null,false)
 kwI(c,t,B.wasch+.5,B.shirt,'WASCHEN!',1180,280,96,'#ffffff','#cfefff')})
// B7 · shirt–wurst2: a CLEAN white T-shirt is grabbed out of the basket (flies up out of frame), Wurst's eyes follow
add(B.shirt,B.wurst2,(c,t,u)=>{bath(c,t,[1.42,1840,1060],[1.5,1850,1040],u,()=>{drum(c,t,t-DOOR_SHUT)
  const k=clamp((t-B.shirt-.3)/1.3);tshirt(c,mix(2560,2050,k),mix(1150,640,k*k)+(k<=0?6*sin(t*20):0),1.05,-k*.5)
  if(k>0)sparkle(c,mix(2560,2050,k),mix(1150,640,k*k),120,clamp(k*1.2));wurstAt(c,t)},null,false)
 kwI(c,t,W('sauberes',34.5),B.wurst2,'SAUBER!',1180,280,96,'#ffffff','#cfefff')})
// B8 · wurst2–im: low on Wurst on the bath mat, watching (head tilts), drum spinning behind
add(B.wurst2,B.im,(c,t,u)=>{bath(c,t,[1.85,1900,1160],[2.0,1890,1170],u,()=>{drum(c,t,t-DOOR_SHUT)
  const wx=BA.MAT.x,wy=BA.MAT.y-6,tl=.1*sin(t*1.8);shadow(c,wx,wy,WH*.6);c.save();c.translate(wx,wy);c.rotate(tl*.4);wurst(c,0,0,WH,t,{pose:'idle',face:1?'listening':'curious' as any,flip:true});c.restore()},null,false)})
// B9 · im–schub: pull back: THOMAS.t2 in front of the mirror, sparkle — «NEUER MANN»
add(B.im,B.schub,(c,t,u)=>{bath(c,t,[1.75,1650,1100],[1.0,1320,860],clamp(u*1.3),()=>{drum(c,t,t-DOOR_SHUT)
  shadow(c,TH.x,TH.y,150);person(c,TH.x,TH.y,TH_H,t,{pose:t>B.anderer?'wave':'idle',face:t>B.anderer?'grin':'proud'},THOMAS.t2)
  sparkle(c,TH.x-20,TH.y-560,260,(t-B.im-.7)/.8);sparkle(c,TH.x+40,TH.y-420,200,(t-B.anderer)/.8)
  const wx=BA.MAT.x,wy=BA.MAT.y-6;DOG()&&shadow(c,wx,wy,WH*.6);wurst(c,wx,wy-(t>B.anderer?Math.abs(sin(t*7))*10:0),WH,t,{pose:'idle',face:t>B.anderer?'happy':'surprised',flip:true})},null,u>.6)
 if(t>B.anderer){flash(c,(t-B.anderer)/.35);kwI(c,t,B.anderer,B.schub,'NEUER MANN',1000,320,150,'#ffd34a','#ff9a00')}})

// ================================================================ 4 · BEDROOM — drawer, diploma, wedding photo, «Arbeit!»
const TB=[800,1250],TBH=560*BD.bdS(1250)
function bed(c,t,a:Cam,b:Cam,u,mid,blur=0){return cam(c,BD.bedroomKind('day'),a,b,u,'fresh',mid,null,null,blur)}
// D1 · schub–diplom: the drawer of the night stand slides open, Thomas looks in
add(B.schub,B.diplom-.05,(c,t,u)=>{bed(c,t,[1.2,1060,880],[1.32,1040,900],u,()=>{drawer(c,E((t-B.schub-.3)/.4))
  guy(c,TB[0],TB[1],TBH,t,{pose:t>B.schub+.5?'point':'idle',face:t>B.schub+.6?'curious':'neutral'},THOMAS.t2)})})
// D2 · diplom–er: big insert: the diploma rises out of the drawer «DIPLOM-INGENIEUR · THOMAS», shine on «Ingenieur»
function diplomaShot(c,t,u,photoU=-1){bed(c,t,[1.5,1100,960],[1.6,1090,960],u,()=>{drawer(c,1)},8)
 c.save();c.fillStyle='rgba(20,10,20,.3)';c.fillRect(0,0,1920,1080);c.restore()
 const k=E((t-B.diplom)/.4),sc=.95+.05*clamp((t-B.diplom)/4)
 // photo slipping out from behind the diploma and falling
 if(photoU>=0&&photoU<1.6){const sl=E(photoU/.35),fu=Math.max(0,photoU-.35),px=1150+sl*330+fu*80+sin(fu*7)*40,py=600+fu*fu*700;weddingPhoto(c,px,py,1.25,.05+sl*.15+fu*1.4+.3*sin(fu*8),t)}
 diploma(c,960,560+(1-k)*700+4*sin(t*1.7),sc,-.03,t,(t-B.ing)/.7)
 if(photoU>=0&&photoU<.25){}}
add(B.diplom-.05,B.er,(c,t,u)=>{diplomaShot(c,t,u)})
// D3 · er–okay: retention 3 — the WEDDING PHOTO slips out of the diploma and falls («Er war mal klug.»)
add(B.er,B.klug+.55,(c,t,u)=>{diplomaShot(c,t,.6+u*.4,(t-B.er-.1)/.9)})
// D4 · klug–t1: Thomas freezes over the photo on the floor → «Okay, dann such ich mir Arbeit.» → ARBEIT!
add(B.klug+.55,B.t1+.01,(c,t,u)=>{bed(c,t,[1.55,880,990],[1.75,860,960],u,()=>{drawer(c,1)
  weddingPhoto(c,TB[0]+230,TB[1]+8,.62,.2,t)
  const ok=t>B.okay+.2;guy(c,TB[0],TB[1],TBH,t,{pose:t>B.arbeit?'point':'idle',face:ok?(t>B.arbeit?'proud':'think'):(t<B.klug+1.1?'shocked':'sad')},THOMAS.t2)
  if(!ok){c.save();c.globalAlpha=.6;c.strokeStyle='#9ad0ff';c.lineWidth=5;c.lineCap='round';for(let k=0;k<3;k++){const ang=-PI/2+(k-1)*.5;c.beginPath();c.moveTo(TB[0]+cos(ang)*TBH*.25,TB[1]-TBH*.98+sin(ang)*TBH*.15);c.lineTo(TB[0]+cos(ang)*TBH*.33,TB[1]-TBH*.98+sin(ang)*TBH*.22);c.stroke()}c.restore()}})
 if(t<B.okay)c.save(),c.fillStyle='rgba(10,10,30,.18)',c.fillRect(0,0,1920,1080),c.restore()
 kwI(c,t,B.arbeit,B.t1+.3,'ARBEIT!',1320,300,150,'#ffd34a','#ff9a00')})

export const part={t0:0,t1:B.t1,draw(c,t){
 let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const sh=S[i],u=(sh.t1-sh.t0)>0?(t-sh.t0)/(sh.t1-sh.t0):0
 c.save();sh.draw(c,t,clamp(u));c.restore()
 // white FLASH + short white noise into the recap, quick white flashes between the recap images, flash back into the present
 if(t>=B.was-.05&&t<B.was+.45){staticNoise(c,t,1-clamp((t-B.was-.1)/.35));flash(c,(t-B.was+.05)/.4)}
 for(const tc of [B.alles,B.frau,B.nur])flash(c,(t-tc+.03)/.22)
 if(t>=B.bad-.05&&t<B.bad+.35){staticNoise(c,t,.6*(1-clamp((t-B.bad)/.25)));flash(c,(t-B.bad+.05)/.35)}
}}
export const BEATS=B
export function SHEET(c,f){part.draw(c,f)}
