// epNB/e1 · P2 (61.7 → 138.7 s), NIGHT: messy kitchen (slow pan, wobbling dish tower, rubbish up to the ceiling) → dark window:
// Thomas + his reflection, the reflection blinks HALF A SECOND LATER (retention 4), «WER BIN ICH? / WAS IST HIER PASSIERT?» →
// insert: letter «THOMAS» → wedding photo on the wall (Lena laughing in white + happy shaved Thomas) → «DAS BIST DU.» hit →
// bedroom: Lena asleep → kitchen: «dann fang ich mit dem Müll an» → stairwell at night: 4 rubbish bags, flickering lamp, Frau Meier
// (shared cast MEYER) with her little dog comes down; on «Guten Abend» the lamp dies, only the dog's eyes glow (retention 5);
// «Du lächelst? Hast du wieder getrunken?…», she leaves → ground-floor door: Felix shakes his head, door shut → «MINUS 110 %» →
// QUESTION 1 (push-in, 1-s music pause 137.55–138.55 keeps moving). HUD top-left is global (lead). Times follow the VO via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,smooth,clamp,mix,sin,cos,PI,light,darkness} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {shake} from '../../../epMIL/hud'
import {bottle} from '../../../epMIL/props'
import {person,THOMAS,LENA,Look} from '../../chars'
import {MEYER,castP} from '../../cast'
import * as KI from '../../loc/flatNB_kitchen'
import * as ST from '../../loc/stairsNB'
import * as BR from '../../loc/bedroomNB'
import {kwI,guy,bag,vignette,tint} from '../../t1/nb1kit'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:61.7, flaschen:W('Flaschen',63), geschirr:W('Geschirr',65), muell:W('Müll',66), fenster:W('Im',68.3),
 fremder:W('fremder',71), unterhemd:W('Unterhemd',72), bart:W('Bartstoppeln',74), wer:W('Wer',77), was:W('Was',78.3),
 brief:W('Auf',79.8), thomas:W('Thomas',81.5), wand:W('An',82.6), frau:W('Die',84.8), lachend:W('lachend',86), daneben:W('Daneben',87.8),
 erkennst:W('Du',90.8), dasbist:W('Das',92.5), schlaf:W('Aus',94.2), schlaeft:W('Sie',96.7), denkst:W('Und',97.6), muell2:W('Müll',100),
 schleppst:W('Du',101), vier:W('vier',101.4), licht:W('Das',103.8), oben:W('Von',105), meier:W('Frau',108.2), laechelst:W('Du',109.5),
 guten:W('Guten',110.6), zuckt:W('Sie',111.7), du2:W('Du',112.9), getrunken:W('getrunken',114), du3:W('Du',115.4), weg:W('Und',117.7),
 unten:W('Unten',119), typ:W('Ein',120.9), felixW:W('Felix',122.5), er:W('Er',124.4), schuettelt:W('schüttelt',125), macht:W('macht',126.3), zu:W('zu',127.1),
 stehst:W('Du',128.1), minus:W('Minus',130.5), q:W('Was',132.5), qe:T.we('hassen',136.5), t1:138.7}
export const BEATS=B
// ---------------------------------------------------------------- helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const TX=(c,s,x,y,n,f,k=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.2;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
type Cam=[number,number,number]
// soft white flash (peak a), u 0..1
const soft=(c,u,a)=>{if(u<0||u>1)return;c.save();c.globalAlpha=a*(u<.15?u/.15:1-(u-.15)/.85);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
function cam(c,kind,a:Cam,b:Cam,u,L,mid,post?,lin=false){const k=lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,L);v.mid(()=>mid(v));v.front();lookChars(c,L);if(post)post(v);return v}
const NIGHT=(c)=>tint(c,'#5a64a0',.28)            // indoor night: cool ambience, lamps carry the warmth (as in the teaser)
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// blink control: core people blink when (t+0.9)%3.29<.095 → clock that blinks exactly at time b (and every 3.29 s after)
const blinkClock=(t,b)=>t-b+2.392+3.29*40
// closed eyes for sleeping (permanent blink window, slight breathing)
const sleepClock=(t)=>2.395+.035*(1+sin(t*1.7))
// ---------------------------------------------------------------- kitchen props (episode-only)
// rubbish mountain up to the ceiling (right of the window, x 2290–2600)
const PILE:number[][]=(()=>{const o:number[][]=[];const rows=[[4,1250],[4,1070],[3,890],[3,710],[2,540],[2,380]];rows.forEach(([n,y],r)=>{for(let i=0;i<n;i++){const x=2330+(4-n)*45+i*90+((r*37+i*53)%30)-15;o.push([x,y-224*.95,.95-(r%2)*.05,((r*7+i*3)%5-2)*.08])}});return o})()
function rubbishPile(c,t,drop=-1){
 c.save();c.globalAlpha=.35;O(c,2440,1255,260,30,'#1a0e14',0);c.restore()
 PILE.forEach(([x,y,s,rr],i)=>{if(i===PILE.length-1&&drop>=0)return;bag(c,x,y,s,t,rr+.015*sin(t*1.3+i))})
 for(let k=0;k<3;k++){c.save();c.translate(2210-k*12,1255-k*26);c.rotate(-.04+k*.03);R(c,-110,-24,220,26,k%2?'#d8b47a':'#c8a06a',5,4);c.restore()}
 bottle(c,2120,1262,70,1.45,'#4f8a4a');bottle(c,2275,1250,74,0,'#7a4a2a')
 if(drop>=0){const [x,y,s]=PILE[PILE.length-1],u=clamp(drop),yy=mix(y,1250-224*s*.9,u*u),rr=u*1.4;bag(c,x-u*200,yy,s,t,rr)}}
// tottering tower of dirty plates on the worktop next to the sink
function plateTower(c,x,y,t,wob=0){for(let k=0;k<14;k++){const sx=x+sin(t*3+k*.6)*k*1.6*wob+((k*37)%9-4),yy=y-k*17
  O(c,sx,yy,78,14,k%3?'#f4f0e6':'#e8e2d4',5);c.save();c.globalAlpha=.55;O(c,sx+((k*23)%30)-15,yy-3,16,5,k%2?'#a8742a':'#7a8a3a',0);c.restore()}}
function fly(c,x,y,t){const a=t*7,px=x+cos(a)*60,py=y+sin(a*1.3)*30;O(c,px,py,7,6,'#151018',0);c.save();c.globalAlpha=.6;O(c,px-5,py-6,6,4,'#dfe8ff',2);O(c,px+5,py-6,6,4,'#dfe8ff',2);c.restore()}
// wedding photo in a golden frame on the wall above the mug shelf (layer-1 coords, centre WP)
export const WP={x:1585,y:410,w:262,h:206}
const BRIDE:Look={kind:'astro2',patch:{hair:'#4a2a1a',skin:'#f4d2b4',shirt:'#fbfaf6',shirtDark:'#e6e2da',pants:'#fbfaf6',shoes:'#f0ece4'},skirt:{c:'#fbfaf6',len:420}}
function weddingPhoto(c,t){const {x,y,w,h}=WP
 c.save();c.globalAlpha=.3;R(c,x-w/2+10,y-h/2+14,w,h,'#2a1a14',0);c.restore()
 R(c,x-w/2-16,y-h/2-16,w+32,h+32,'#c8962e',7,6);R(c,x-w/2-6,y-h/2-6,w+12,h+12,'#e8c060',4,3)
 c.save();c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip()
 const g=c.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,'#9fd4f4');g.addColorStop(.62,'#d8f0ff');g.addColorStop(.63,'#7cc06a');g.addColorStop(1,'#5aa04a');c.fillStyle=g;c.fillRect(x-w/2,y-h/2,w,h)
 c.lineWidth=14;c.strokeStyle='#f4f0f4';c.beginPath();c.arc(x,y+h*.2,w*.4,PI,0);c.stroke();for(let k=0;k<11;k++){const a=PI+k/10*PI;O(c,x+cos(a)*w*.4,y+h*.2+sin(a)*w*.4,9,9,k%2?'#ff8fb0':'#ffd0e0',2)}
 const ph=h*.86,fy=y+h/2+4
 person(c,x-w*.17,fy,ph,1.2,{pose:'wave',face:'laugh'},BRIDE)
 person(c,x+w*.17,fy,ph,1.9,{pose:'idle',face:'smile',flip:true},THOMAS.t3)
 c.restore();c.save();c.globalAlpha=.22;c.fillStyle='#fff';c.beginPath();c.moveTo(x-w/2,y-h/2);c.lineTo(x-w/2+90,y-h/2);c.lineTo(x-w/2,y-h/2+90);c.fill();c.restore()}
// window pane (visible glass between the red curtains) and the kitchen pendant shade (left out of the reflection)
const PANE={x0:1898,x1:2140,y0:434,y1:826}
function paneClip(c){c.beginPath();c.rect(PANE.x0,PANE.y0,PANE.x1-PANE.x0,PANE.y1-PANE.y0);c.moveTo(2040,636);c.lineTo(2003,708);c.lineTo(2181,708);c.lineTo(2146,636);c.closePath();c.clip('evenodd')}
// the dark window: darken the glass, then the mirrored, darker, see-through reflection of Thomas (blinks 0.5 s later)
const BLINK=74.75
function reflection(c,t,rx,ry,rh,face,flipReal){
 c.save();paneClip(c);c.fillStyle='rgba(6,8,24,.62)';c.fillRect(PANE.x0,PANE.y0,PANE.x1-PANE.x0,PANE.y1-PANE.y0)
 c.globalAlpha=.62;c.filter='brightness(.62) saturate(.55) contrast(1.05)';person(c,rx,ry,rh,blinkClock(t,BLINK+.5),{pose:'idle',face,flip:!flipReal},THOMAS.t1);c.filter='none'
 c.globalAlpha=.25;c.fillStyle='#8ea0ff';c.beginPath();c.moveTo(PANE.x0+20,PANE.y0);c.lineTo(PANE.x0+70,PANE.y0);c.lineTo(PANE.x0+10,PANE.y0+160);c.lineTo(PANE.x0-40,PANE.y0+160);c.fill();c.restore()}
// envelope insert (screen space)
function envelope(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 c.save();c.globalAlpha=.35;R(c,-410,-235,840,500,'#000',0,20);c.restore()
 R(c,-420,-250,840,500,'#f6eedc',10,14);c.beginPath();c.moveTo(-420,-250);c.lineTo(0,40);c.lineTo(420,-250);c.lineWidth=6;c.strokeStyle='#c8b894';c.stroke()
 R(c,250,-210,120,140,'#e5302a',6,4);R(c,270,-190,80,100,'#ffb0a0',0);c.save();c.globalAlpha=.5;O(c,-250,150,60,26,'#a8742a',0);O(c,180,190,30,14,'#7a5a2a',0);c.restore()
 c.save();c.rotate(-.04);c.font='900 italic 170px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1e2a6a';c.fillText('THOMAS',-10,90);c.restore()
 c.beginPath();c.moveTo(-300,175);c.quadraticCurveTo(0,195,300,165);c.lineWidth=8;c.strokeStyle='#1e2a6a';c.stroke();c.restore()}
// ---------------------------------------------------------------- stairwell helpers
const SN=ST.stairsKind('night')
const DOGH=(h)=>h*.28*.7                                     // small dog = core wurst at 0.7 × the usual knee height
const dogEye=(x,y,h,flip)=>[x+(flip?-1:1)*h*.62,y-h*.78]     // ⚑ tuned on stills
function thomasBags(c,x,y,h,t,o,sw=0){guy(c,x,y,h,t,o,THOMAS.t1)
 const s=h/560*.82;for(const [dx,k] of [[-.2,0],[.2,1]]){const o2=(k?1:-1)*h*.1;bag(c,x+dx*h+o2,y-h*.44,s*.85,t,(k?1:-1)*.22+.04*sin(t*3+k)+sw);bag(c,x+dx*h,y-h*.40,s,t,(k?-1:1)*.04+.05*sin(t*3.4+k)+sw)}}
function bagsFloor(c,x,y,s,t){for(const [dx,dy,r] of [[-110,-8,-.12],[-30,6,.06],[50,-4,-.05],[125,8,.1]]){bag(c,x+dx*s,y+dy*s-215*s,s,t,r)}}
const lampA=(t)=>t>=B.guten&&t<B.zuckt-.05?0:(t>=B.zuckt-.05&&t<B.zuckt+.35?(Math.floor(t*20)%2?1:.15):ST.flick(t))
function stairsPost(c,v,t){const fl=lampA(t);NIGHT(c);const [lx,ly,ls]=v.tr(1);const L=[lx+ST.LAMP[0]*ls,ly+ST.LAMP[1]*ls]
 darkness(c,fl<=0?.97:.55+.3*(1-fl),fl<=0?[]:[[L[0],L[1]+300*ls,1100*ls,.85*fl],[L[0]+700*ls,L[1]+900*ls,700*ls,.5]],'#0a0c22');if(fl>0)v.mid(()=>ST.stairsLights(c,fl,0));vignette(c,.5)}
function door1(c,op,t){if(op<=0)return;const D=ST.DOORS[1],w=D.x1-D.x0
 R(c,D.x0+8,D.top+8,w-16,D.base-D.top-8,'#3a2418',0);light(c,(D.x0+D.x1)/2,D.top+200,260,'#ffb050',.55*op)
 const lw=w*(1-.78*op);c.beginPath();c.moveTo(D.x0+8,D.top+8);c.lineTo(D.x0+8+lw,D.top+8+30*op);c.lineTo(D.x0+8+lw,D.base-20*op);c.lineTo(D.x0+8,D.base);c.closePath();c.fillStyle='#7a4a2a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
function felixShake(c,x,y,h,t,shk,pose){c.save();c.translate(x,y);c.rotate(shk*.06*sin(t*22));c.translate(-x,-y);felix(c,x,y,h,t,pose);c.restore()}
function qcard(c,t,t0,t1){if(t<t0||t>t1)return;const a=E((t-t0)/.3)*(1-E((t-t1+.3)/.3)),y=250-(1-E((t-t0)/.35))*60
 c.save();c.globalAlpha=a;c.translate(1190,y);c.rotate(-.012);c.save();c.globalAlpha=a*.35;R(c,-690,-125,1400,270,'#000',0,36);c.restore();R(c,-700,-135,1400,270,'#fffaf0',10,36);R(c,-700,-200,290,80,'#FF6B62',8,24);TX(c,'FRAGE',-555,-160,46,'#fff',INK)
 TX(c,'Was würdest du tun?',0,-40,104,INK,'')
 TX(c,'Fremdes Leben – und alle hassen dich.',0,72,64,'#c4001a','');c.restore()}

// ================================================================= KITCHEN
const KN=KI.kitchenKind('messy','night')
const kpost=(v,t)=>(c)=>{NIGHT(c);v.mid(()=>{KI.kitchenLights(c,'messy',1,t)});vignette(c,.55)}
const kitchenSet=(c,t,o:any={})=>{weddingPhoto(c,t);rubbishPile(c,t,o.drop??-1);if(o.tower!==false)plateTower(c,1450,846,t,o.wob||0)}
// 1 · wide slow pan: Thomas comes in from the hallway door, kicks an empty bottle → it rolls across the floor
add(B.t0,B.geschirr-.35,(c,t,u)=>{const v=cam(c,KN,[.95,1080,790],[.98,1500,800],u,'evening',()=>{
  kitchenSet(c,t,{wob:.3})
  const k=E((t-B.t0)/1.9),tx=mix(170,960,k),ty=mix(1120,1330,k),h=560*KI.ksS(ty)
  const bt=t-B.flaschen;const bx=bt<0?tx+90:tx+90+bt*260,br=bt<0?1.5:1.5+bt*5
  bottle(c,Math.min(bx,1800),ty+6,62,br,'#4f8a4a')
  guy(c,tx,ty,h,t,{pose:k<1?'walk':'idle',face:t>B.flaschen?'shocked':'worried'},THOMAS.t1)})
 kpost(v,t)(c)})
// 2 · close: the dish tower at the sink wobbles, a fly circles; Thomas (lower left) recoils
add(B.geschirr-.35,B.muell-.3,(c,t,u)=>{const v=cam(c,KN,[1.45,1420,880],[1.6,1480,860],u,'evening',()=>{
  kitchenSet(c,t,{wob:1.6});fly(c,1460,600,t);fly(c,1580,700,t+1.3)
  guy(c,1150,1400,560,t,{pose:'idle',face:'aah',flip:false},THOMAS.t1)})
 kpost(v,t)(c)})
// 3 · crane up the rubbish mountain to the ceiling; Thomas looks up
add(B.muell-.3,B.fenster-.15,(c,t,u)=>{const v=cam(c,KN,[1.3,1830,1060],[1.3,1830,620],u,'evening',()=>{
  kitchenSet(c,t);guy(c,1780,1400,560,t,{pose:'idle',face:'shocked',flip:true},THOMAS.t1)})
 kpost(v,t)(c)})
// 4 · Thomas walks to the dark window: reflection appears (medium)
const RX=1995,RY=935,RH=420
add(B.fenster-.15,B.unterhemd-.2,(c,t,u)=>{const v=cam(c,KN,[1.25,1700,850],[1.5,1820,800],u,'evening',()=>{
  kitchenSet(c,t)
  const k=E((t-B.fenster)/1.6),tx=mix(1450,1735,k)
  reflection(c,t,RX,RY,RH*mix(.8,1,k),'curious',true)
  guy(c,tx,1400,560,blinkClock(t,BLINK),{pose:k<1?'walk':'idle',face:'curious',flip:true},THOMAS.t1)})
 kpost(v,t)(c)})
// 5 · close two-shot: stains, stubble — Thomas blinks, the reflection blinks HALF A SECOND LATER
add(B.unterhemd-.2,B.wer-.15,(c,t,u)=>{const v=cam(c,KN,[1.8,1870,765],[2.02,1890,748],u,'evening',()=>{
  kitchenSet(c,t,{tower:false});reflection(c,t,RX,RY,RH,'worried',true)
  guy(c,1735,1400,560,blinkClock(t,BLINK),{pose:'idle',face:'worried',flip:true},THOMAS.t1)})
 kpost(v,t)(c)})
// 6 · «WER BIN ICH? / WAS IST HIER PASSIERT?» — slow pull back, shocked; reflection lags
add(B.wer-.15,B.brief-.1,(c,t,u)=>{const v=cam(c,KN,[1.75,1840,820],[1.55,1800,840],u,'evening',()=>{
  kitchenSet(c,t,{tower:false});reflection(c,t,RX,RY,RH,'shocked',true)
  guy(c,1735,1400,560,blinkClock(t,BLINK),{pose:t>B.was?'shrug':'idle',face:'shocked',flip:true},THOMAS.t1)})
 kpost(v,t)(c)
 kwI(c,t,B.wer,B.brief-.05,'WER BIN ICH?',660,290,112,'#ffffff','#cfe0ff');kwI(c,t,B.was,B.brief-.05,'WAS IST HIER PASSIERT?',700,430,80,'#ffd34a','#ff9a00')})
// 7 · insert: the letter «THOMAS» lifted from the table (kitchen blurred behind)
add(B.brief-.1,B.wand-.15,(c,t,u)=>{const v=view2(c,KN,mix(2.3,2.45,u),2060,1120,10);lookBg(c,'evening');NIGHT(c);v.mid(()=>KI.kitchenLights(c,'messy',1,t));vignette(c,.6)
 const k=E((t-B.brief)/.7);envelope(c,960,mix(1350,540,k),mix(.9,1.12,E(u)),mix(.25,-.04,k)+.01*sin(t*2))
 if(t>B.thomas){c.save();c.globalAlpha=.25*(1-clamp((t-B.thomas)/.4));c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}})
// 8 · wedding photo on the wall: frame (medium) → push in on the laughing bride
add(B.wand-.15,B.daneben-.1,(c,t,u)=>{const k=E(u)*.85+.15*clamp(u)
 const v=view2(c,KN,mix(1.9,3.3,k),mix(1560,WP.x-WP.w*.17,k),mix(560,WP.y+10,k));lookBg(c,'evening')
 v.mid(()=>{kitchenSet(c,t,{tower:false})});v.front();lookChars(c,'evening');NIGHT(c);v.mid(()=>{KI.kitchenLights(c,'messy',1,t);light(c,WP.x,WP.y,260,'#ffe0a0',.25)});vignette(c,.5)})
// 9 · pan to the happy man in the photo
add(B.daneben-.1,B.erkennst-.1,(c,t,u)=>{const v=view2(c,KN,mix(3.3,3.5,E(u)),mix(WP.x-WP.w*.05,WP.x+WP.w*.17,E(u)),WP.y+5);lookBg(c,'evening')
 v.mid(()=>{kitchenSet(c,t,{tower:false})});v.front();lookChars(c,'evening');NIGHT(c);v.mid(()=>{light(c,WP.x,WP.y,260,'#ffe0a0',.25)});vignette(c,.5)})
// 10 · Thomas under the photo, push in → «DAS BIST DU.» hit (shake)
add(B.erkennst-.1,B.schlaf-.15,(c,t,u)=>{const hit=t-B.dasbist,[sx,sy]=hit>0&&hit<.4?shake(t,14*(1-hit/.4)):[0,0]
 c.save();c.translate(sx,sy);const v=cam(c,KN,[1.35,1640,640],[1.5,1700,630],u,'evening',()=>{
  kitchenSet(c,t,{tower:false});guy(c,1880,1190,560*KI.ksS(1190),t,{pose:hit>0?'idle':'point',face:hit>0?'shocked':'curious',flip:true},THOMAS.t1)})
 kpost(v,t)(c);c.restore()
 kwI(c,t,B.dasbist,B.schlaf-.1,'DAS BIST DU.',620,820,130,'#ffffff','#ffd34a');soft(c,(t-B.dasbist)/.35,.45)})
// ================================================================= BEDROOM
const BN=BR.bedroomKind('night')
const bpost=(v,t)=>(c)=>{NIGHT(c);v.mid(()=>BR.bedroomLights(c,.45,t,0,1));vignette(c,.6)}
function zzz(c,x,y,t){for(let k=0;k<3;k++){const p=((t*.45+k/3)%1);c.save();c.globalAlpha=sin(p*PI)*.9;TX(c,'Z',x+p*60+k*6,y-p*140,34+k*10,'#ffffff');c.restore()}}
// 11 · bedroom wide, dim: Lena asleep, Thomas peeks in at the door
add(B.schlaf-.15,B.schlaeft-.1,(c,t,u)=>{cam(c,BN,[.92,1100,800],[1.0,1120,820],u,'evening',()=>{
  BR.inBed(c,BR.BED_HEAD2[0],LENA.home,sleepClock(t),{face:'neutral',flip:true})
  const [dx,dy]=BR.DOORB.stand,s=BR.bdS(dy),pk=E((t-B.schlaf)/.6);c.save();c.beginPath();c.rect(BR.DOORB.x0-200,0,BR.DOORB.x1+200,2000);c.clip()
  guy(c,mix(40,dx+40,pk),dy,560*s,t,{pose:'idle',face:'curious',flip:true},THOMAS.t1);c.restore()},(v)=>bpost(v,t)(c))})
// 12 · close: Lena sleeping, «Sie schläft.»
add(B.schlaeft-.1,B.denkst-.1,(c,t,u)=>{cam(c,BN,[1.9,1640,950],[2.1,1660,930],u,'evening',()=>{
  BR.inBed(c,BR.BED_HEAD2[0],LENA.home,sleepClock(t),{face:'neutral',flip:true});zzz(c,BR.BED_HEAD2[0]+90,BR.BED_HEAD2[1]-120,t)},(v)=>bpost(v,t)(c))})
// ================================================================= KITCHEN: decision
// 13 · «okay, dann fang ich mit dem Müll an»: Thomas thinks, then points at the mountain; the top bag tumbles down
add(B.denkst-.1,B.schleppst-.1,(c,t,u)=>{const v=cam(c,KN,[1.12,1500,820],[1.25,1640,860],u,'evening',()=>{
  const pt=t>B.muell2-.3;kitchenSet(c,t,{tower:false,drop:t>B.muell2?(t-B.muell2)/.45:-1})
  guy(c,1640,1400,560,t,{pose:pt?'point':'idle',face:pt?'proud':'think',flip:false},THOMAS.t1)})
 kpost(v,t)(c)})
// ================================================================= STAIRWELL
const FLOORY=1250,TXF=1500
const tS=ST.stS(FLOORY),TH=560*tS
// 14 · wide: Thomas drags 4 full bags down the stairs, the lamp flickers
add(B.schleppst-.1,B.licht-.1,(c,t,u)=>{cam(c,SN,[.86,1250,760],[.92,1150,800],u,'evening',()=>{
  const k=clamp((t-B.schleppst)/2.6),kk=mix(10,0,k),i=Math.floor(kk),f=kk-i,a=ST.stairPt(i),b=ST.stairPt(i+1)
  let x=mix(a[0],b[0],f),y=mix(a[1],b[1],f)-sin(f*PI)*6
  thomasBags(c,x,y,560*ST.stS(1130),t,{pose:'walk',face:'worried',flip:true},.06*sin(t*9))},(v)=>stairsPost(c,v,t))
 kwI(c,t,B.vier,B.licht-.15,'4 MÜLLSÄCKE',760,930,110,'#ffffff','#cfe0ff')})
// 15 · close on the flickering globe lamp (moth)
add(B.licht-.1,B.oben-.1,(c,t,u)=>{cam(c,SN,[2.0,700,470],[2.2,660,420],u,'evening',()=>{
  c.save();c.globalAlpha=.8;O(c,ST.LAMP[0]+80+cos(t*9)*40,ST.LAMP[1]+20+sin(t*11)*25,7,5,'#151018',0);c.restore()},(v)=>stairsPost(c,v,t))})
// Frau Meier walk-down path: step 12 → step 4 (stops); dog one step lower beside her
const MS=4
function meierPos(t){const k=E((t-B.oben)/3.0),kk=mix(12,MS,k),i=Math.floor(kk),f=kk-i,a=ST.stairPt(Math.min(12,i)),b=ST.stairPt(Math.min(12,i+1));return [mix(a[0],b[0],f),mix(a[1],b[1],f),k]}
const MH=560*ST.stS(1130)
function meierScene(c,t,o:any){const [mx,my,k]=meierPos(t),walk=k<1
 const rec=t>B.zuckt?E((t-B.zuckt)/.25):0,leave=o.leave||0
 const d1=ST.stairPt(Math.max(0,MS-1)),dh=DOGH(MH);let dx=walk?mx-80:d1[0]-20,dy=walk?my+40:d1[1]
 if(leave>0){dx=mix(dx,dx-1500,leave);dy=mix(dy,1300,leave)}
 const bark=t>B.zuckt&&t<B.zuckt+.9
 shadow(c,dx,dy,dh*.6);wurst(c,dx,dy,dh*.9,t,{pose:leave>0?'run':walk?'walk':bark?'bark':'idle',face:bark?'bark':'neutral',flip:walk||leave>0,outfit:'meyer_dog',other:true}) // V2: her OWN dog, not Wurst
 let x=mx-rec*40,y=my;if(leave>0){x=mix(mx,mx-1500,leave);y=mix(my,1310,leave)}
 castP(c,x,y,MH,t,{pose:leave>0?'walk':walk?'walk':rec&&t<B.du2?'panic':o.pose||'idle',face:o.face||(rec?'shocked':'neutral'),flip:walk||leave>0,tilt:rec&&t<B.du2?-.1:0},MEYER)
 return {dx,dy,dh}}
// 16 · wide: Frau Meier comes down with her little dog; Thomas waits at the bottom with the bags
add(B.oben-.1,B.laechelst-.1,(c,t,u)=>{cam(c,SN,[.9,1250,770],[1.05,1200,800],u,'evening',()=>{
  meierScene(c,t,{});bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:'idle',face:'curious',flip:true},THOMAS.t1)},(v)=>stairsPost(c,v,t))
 kwI(c,t,B.meier+.05,B.laechelst-.1,'FRAU MEIER',560,960,96,'#ffffff','#d8f0c0')})
// 17 · «Du lächelst.» medium on Thomas grinning; 18 · «Guten Abend!» the lamp dies: only the little dog's eyes glow
add(B.laechelst-.1,B.zuckt-.05,(c,t,u)=>{let eye:any=null
 const v=cam(c,SN,[1.3,1330,860],[1.42,1340,850],u,'evening',()=>{
  const d=meierScene(c,t,{face:'neutral'});eye=dogEye(d.dx,d.dy,d.dh,false)
  bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:t>B.guten?'wave':'idle',face:'grin',flip:true},THOMAS.t1)},(v)=>stairsPost(c,v,t))
 if(lampA(t)<=0){const [lx,ly,ls]=v.tr(1),ex=lx+eye[0]*ls,ey=ly+eye[1]*ls,bl=((t-B.guten)%1.1)<.08?.2:1
  for(const dd of [-1,1]){light(c,ex+dd*7*ls,ey,24*ls,'#d8ff60',.95*bl);O(c,ex+dd*7*ls,ey,3.4*ls,3.8*ls,'#f6ffc0',0)}
  kwI(c,t,B.guten,B.zuckt,'Guten Abend!',1250,300,90,'#ffffff','#ffe9a0')}})
// 19 · she recoils (lamp sputters back), the dog barks — two-shot
add(B.zuckt-.05,B.du3-.1,(c,t,u)=>{cam(c,SN,[1.2,1330,850],[1.28,1350,840],u,'evening',()=>{
  meierScene(c,t,{pose:t>B.du2?'point':undefined,face:t>B.du2?'annoyed':undefined});bagsFloor(c,TXF+190,FLOORY+10,.8,t)
  guy(c,TXF,FLOORY,TH,t,{pose:'idle',face:t>B.getrunken?'worried':'surprised',flip:true},THOMAS.t1)},(v)=>stairsPost(c,v,t))
 kwI(c,t,B.getrunken,B.du3-.1,'GETRUNKEN?',1450,250,120,'#ffffff','#ff9a8a')})
// 20 · close on Frau Meier: «Du lächelst doch nur, wenn du betrunken bist.»
add(B.du3-.1,B.weg-.1,(c,t,u)=>{const [mx,my]=meierPos(t);cam(c,SN,[2.0,mx-30,my-MH*.62],[2.15,mx-10,my-MH*.6],u,'evening',()=>{
  meierScene(c,t,{pose:'point',face:'annoyed'})},(v)=>stairsPost(c,v,t))})
// 21 · «Und weg ist sie.» she hurries past and out, the dog runs after her
add(B.weg-.1,B.unten-.1,(c,t,u)=>{cam(c,SN,[1.15,1100,860],[1.1,1050,880],u,'evening',()=>{
  bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:'idle',face:'worried',flip:true},THOMAS.t1)
  meierScene(c,t,{leave:E((t-B.weg)/1.3),face:'annoyed'})},(v)=>stairsPost(c,v,t))})
// 22 · ground-floor door «1» opens: Felix (turquoise beanie) looks out — push in
const FX=(ST.DOORS[1].x0+ST.DOORS[1].x1)/2,FY=ST.DOORS[1].base+6,FH=560*ST.stS(FY)
const dopen=(t)=>t<B.unten?0:t<B.macht+.2?E((t-B.unten)/.6):1-E((t-B.macht-.2)/.55)
const felixIn=(c,t,shk,pose)=>{const op=dopen(t);door1(c,op,t);if(op>.25){const D=ST.DOORS[1];c.save();c.beginPath();c.rect(D.x0+8,D.top-200,D.x1-D.x0-16,D.base-D.top+260);c.clip();felixShake(c,FX,FY,FH,t,shk,pose);c.restore()}}
add(B.unten-.1,B.er-.1,(c,t,u)=>{cam(c,SN,[1.15,980,870],[1.3,1050,860],u,'evening',()=>{
  felixIn(c,t,0,t>B.felixW?'smile':'talk')
  bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:'idle',face:'surprised',flip:true},THOMAS.t1)},(v)=>stairsPost(c,v,t))
 kwI(c,t,B.felixW,B.er-.1,'FELIX',1350,330,120,'#5ff0e0','#2ab0a0')})
// 23 · Felix shakes his head and shuts the door (SFX door)
add(B.er-.1,B.stehst-.1,(c,t,u)=>{cam(c,SN,[1.3,1100,870],[1.25,1120,880],u,'evening',()=>{
  felixIn(c,t,t>B.schuettelt&&t<B.macht?1:0,t>B.er+.2?'shock':'talk')
  bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:'idle',face:'worried',flip:true},THOMAS.t1)},(v)=>stairsPost(c,v,t))})
// 24 · Thomas alone with the bags: wide → push in, «MINUS 110 %» hit (shake + flash)
add(B.stehst-.1,B.q-.1,(c,t,u)=>{const hit=t-B.minus,[sx,sy]=hit>0&&hit<.5?shake(t,16*(1-hit/.5)):[0,0];c.save();c.translate(sx,sy)
 cam(c,SN,[.92,1200,800],[1.22,TXF,860],u,'evening',()=>{
  bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:hit>0?'shrug':'idle',face:hit>0?'shocked':'worried',flip:Math.floor(t/1.4)%2===0},THOMAS.t1)},(v)=>stairsPost(c,v,t))
 c.restore();soft(c,hit/.4,.5);kwI(c,t,B.minus,B.q-.1,'MINUS 110 %',1180,300,150,'#ff8a7a','#c4001a')})
// 25 · QUESTION 1: slow push-in on the stairwell, the lamp flickers; keeps moving through the 1-s pause
add(B.q-.1,B.t1+.01,(c,t,u)=>{cam(c,SN,[1.0,1300,800],[1.32,1430,820],u,'evening',()=>{
  bagsFloor(c,TXF+190,FLOORY+10,.8,t);guy(c,TXF,FLOORY,TH,t,{pose:'idle',face:t<135.5?'worried':'think',flip:t>135},THOMAS.t1)},(v)=>stairsPost(c,v,t),true)
 qcard(c,t,B.q,B.t1+.4)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.2*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:61.7,t1:138.7,draw}
