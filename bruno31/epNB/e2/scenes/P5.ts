// epNB/e2 · P5 (173.8 → 242.6 s): «Der Schrank». One floor up Frau Meyer + Frau Becker try to move a huge old wardrobe
// → «Nur… den Thomas» (thought cloud: the OLD Thomas) → «Kein Geschrei / kein Bier / kein Klopfen» → «Nein! Das schaffen wir allein.»
// → they pull, it wobbles and CRASHES (dust, shake, silence, an old ball + a hat roll out — retention 9) → ceiling dust in Thomas' flat
// → stairs, knock → whispering behind the door, «Verschwinde!» → «Ich will helfen» → the door opens slowly → Thomas lifts (effort, then
// easy), carries, Wurst barks the commands → «Was ist mit dir passiert?» (sepia flashback «VOR EINER WOCHE») → «ein besserer Mensch»
// → «Vertrauen? 0 % … 20 %». HUD is global (top-left kept free). Times follow the VO via T.w.
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {bottle} from '../../../epMIL/props'
import {person,THOMAS} from '../../chars'
import {MEYER,BECKER} from '../../cast'
import {kwI,vignette,tint} from '../../t1/nb1kit'
import {kwPill,sparkle,ringWaves} from '../../t2/props_n2'
import * as NF from '../../loc/neighbourFlatNB'
import * as ST from '../../loc/stairsNB'
import * as LV from '../../loc/flatNB_living'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats
const B={
 t0:173.8, frau:W('Frau',175), stoehnt:W('stöhnt',179), nie:W('nie',181), haus:W('Im',182), nur:W('Nur',184), denT:W('Thomas',185),
 fm:W('Frau',186), den:W('Den',186.9), schreit:W('schreit',188), betr:W('betrunken',190), klopft:W('klopft',191), viel:W('Vielleicht',192.8),
 kurz:W('Kurze',194.5), dann:W('Dann',195.3), nein:W('Nein',197.5), allein:W('allein',198.9), ziehen:W('Sie',199.7), wack:W('wackelt',201),
 kracht:W('kracht',202), unten:W('Unten',203.6), gehst:W('Du',205.3), klopfst:W('klopfst',206), hinter:W('Hinter',207), ohnein:W('Oh',208.7),
 versch:W('Verschwinde',211), sagst:W('Du',212.4), helfen:W('helfen',215.6), schrank2:W('Der',216.5), schauen:W('Die',218.4), ganz:W('Ganz',220),
 hebst:W('Du',221.7), traegst:W('trägst',223.5), stellst:W('stellst',224.8), wurstW:W('Wurst',226), bellend:W('bellend',227.5),
 fb:W('Frau',229.2), vor:W('Vor',231.9), manch:W('Manchmal',234.6), vert:W('Vertrauen',238.9), null:W('Null',239.9), zw:W('20',241),
 t1:242.6}
const IMPACT=B.kracht+.25, FALL0=IMPACT-.32
// ---------------------------------------------------------------- props (episode-only)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k=INK)=>{c.save();c.font='900 '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// old brown leather football, centre (x,y), radius r, roll angle a
function oldBall(c,x,y,r,a){shadow(c,x,y+r,r*.9);c.save();c.translate(x,y);c.rotate(a);O(c,0,0,r,r,'#9a5a2a',5);L(c,'#5a3014',4,-r*.9,-r*.2,r*.9,-r*.2);L(c,'#5a3014',4,-r*.9,r*.25,r*.9,r*.25)
 L(c,'#5a3014',4,-r*.15,-r*.95,-r*.15,r*.95);L(c,'#e8d2a0',3,-r*.05,-r*.6,r*.15,-r*.5,-r*.05,-r*.4,r*.15,-r*.3);O(c,-r*.35,-r*.45,r*.18,r*.12,'#c07a40',0);c.restore()}
// old grey felt hat; (x,y) brim centre on the floor, rot = rolling angle, flat 0..1 (1 = lying flat on the brim)
function oldHat(c,x,y,s,rot,flat=0){c.save();c.translate(x,y);c.rotate(rot*(1-flat));c.scale(s,s*(1-.45*flat));O(c,0,0,90,26,'#6a6a72',5);c.beginPath();c.moveTo(-55,-4);c.quadraticCurveTo(-60,-90,0,-92);c.quadraticCurveTo(60,-90,55,-4);c.closePath()
 c.fillStyle='#7a7a84';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();R(c,-56,-30,112,22,'#3a2a2a',4,4);L(c,'#5a5a62',4,-10,-88,0,-66,10,-88);c.restore()}
// sweat drops beside a head
function sweat(c,x,y,s,t){c.save();for(let k=0;k<3;k++){const u=((t*1.6+k/3)%1);c.globalAlpha=1-u;c.beginPath();const px=x+(k-1)*s*30,py=y+u*s*70;c.moveTo(px,py-s*16);c.quadraticCurveTo(px+s*10,py,px,py+s*6);c.quadraticCurveTo(px-s*10,py,px,py-s*16);c.fillStyle='#bfefff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}c.restore()}
// screen-space speech bubble with short text (never over faces: place it beside the head)
function bubble(c,x,y,s,n,a,tail=-1,col='#fffaf0',fg=INK){if(a<=0)return;c.save();c.globalAlpha=clamp(a*3);const k=.6+.4*E(a*2);c.translate(x,y);c.scale(k,k);c.font='900 '+n+'px '+F;const w=c.measureText(s).width+n*1.2,h=n*1.6
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,h/2);c.moveTo(tail*w*.25,h/2-4);c.lineTo(tail*w*.42,h/2+n*.8);c.lineTo(tail*w*.05,h/2-4);c.fillStyle=col;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(-w/2+3,-h/2+3,w-6,h-6,h/2);c.fillStyle=col;c.fill();TX(c,s,0,3,n,fg,0);c.restore()}
// thought cloud (screen space) with a drawing callback in local coords
function thought(c,x,y,w,h,a,fn){if(a<=0)return;const k=.6+.4*E(a);c.save();c.globalAlpha=clamp(a*2);c.translate(x,y);c.scale(k,k)
 for(let i=0;i<10;i++){const an=i/10*2*PI;O(c,cos(an)*w*.42,sin(an)*h*.38,w*.2,h*.22,'#fffaf0',6)}O(c,0,0,w*.47,h*.42,'#fffaf0',0)
 O(c,-w*.4,h*.6,24,20,'#fffaf0',5);O(c,-w*.5,h*.78,13,11,'#fffaf0',4);fn&&fn();c.restore()}
// door «3» on the upper landing opening INTO the flat (hinge left); ladies peek through the gap; op 0..1
function door3(c,t,op,peek){if(op<=0)return;const D=ST.DOORS[3],w=D.x1-D.x0,lw=w*(1-.78*op),gx=D.x0+lw
 R(c,D.x0,D.top,w,D.base-D.top,'#3a281e',6);c.save();c.beginPath();c.rect(gx,D.top,D.x1-gx,D.base-D.top);c.clip()
 R(c,D.x0,D.top,w,D.base-D.top,'#c9b98e',0);for(let x=D.x0;x<D.x1;x+=60)R(c,x,D.top,30,D.base-D.top,'#d2c398',0);light(c,(gx+D.x1)/2,D.top+150,260,'#ffe6a0',.5)
 if(peek>0){const h=400;shadow(c,D.x1-40,D.base,80);person(c,D.x1-20+(1-peek)*120,D.base,h*.97,t+1,{pose:'idle',face:op<.7?'curious':'surprised',flip:true},BECKER)
  shadow(c,gx+70,D.base,80);person(c,gx+80+(1-peek)*90,D.base,h,t,{pose:'idle',face:op<.7?'worried':'surprised',flip:true},MEYER)}
 c.restore()
 c.beginPath();c.moveTo(D.x0,D.top);c.lineTo(gx,D.top+22*op);c.lineTo(gx,D.base-10*op);c.lineTo(D.x0,D.base);c.closePath();const g=c.createLinearGradient(D.x0,0,gx,0);g.addColorStop(0,'#7a4a2a');g.addColorStop(1,'#5a3418')
 c.fillStyle=g;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();R(c,D.x0+lw*.15,D.top+50,lw*.7,140,'',4,6);R(c,D.x0+lw*.15,D.top+230,lw*.7,180,'',4,6)}
// ---------------------------------------------------------------- characters
const LH=600
function lady(c,L,x,y,t,o,h=LH){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,L)}
function thomas(c,x,y,t,o,h=640,look=THOMAS.t2){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,look)}
function dog(c,x,y,h,t,o){shadow(c,x,y,h*.5);wurst(c,x,y,h,t,o)}
// wardrobe (draw with its own shadow); state before the crash
const WX=1200
function wr(c,x,ang,piv='l',lift=0){shadow(c,x,NF.WR.y,300);NF.wardrobe(c,x,NF.WR.y-lift,1,ang,piv)}
// wobble before the fall: ang with pivot 'r' (tilts towards the ladies), then the fall to the left (pivot 'l')
const wob=(t)=>t<B.wack?0:t<FALL0?.07*sin((t-B.wack)*15)*clamp((t-B.wack)/.25):0
const fallA=(t)=>t<FALL0?0:-PI/2*Math.min(1,((t-FALL0)/.32)**2)
function wardrobeState(c,t){if(t<FALL0){const a=wob(t);if(a>0)wr(c,WX,a,'r');else wr(c,WX,a,'l')}else{const b=t-IMPACT,bo=b>0&&b<.25?.035*sin(b/.25*PI):0;wr(c,WX,fallA(t)+bo,'l')}}
// ball + hat after the crash (layer-1 coords)
const BALL0=IMPACT+.55,HAT0=IMPACT+.8
function crashProps(c,t){const ub=clamp((t-BALL0)/1.6),uh=clamp((t-HAT0)/1.3)
 if(t>BALL0){const k=1-(1-ub)**2,x=mix(620,1750,k),y=1470-Math.abs(sin(k*PI*2.5))*60*(1-k);oldBall(c,x,y-34,34,k*14)}
 if(t>HAT0){const k=1-(1-uh)**2,x=mix(520,300,k),fl=clamp((uh-.7)/.3);oldHat(c,x,1468,.9,sin(uh*14)*.35*(1-uh),fl)}}
// ---------------------------------------------------------------- camera
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=o.lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
function shakeOn(c,t,amp){if(amp<=0)return;const s=1+amp/300;c.translate(960,540);c.scale(s,s);c.translate(-960+sin(t*53)*amp,-540+cos(t*47)*amp)}
const flatLights=(v,n=.6)=>NF.neighbourLights(c0,v,n)
let c0:any=null
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// ================================================================= 1 · stairwell: crane up to the upper landing door «3»
add(B.t0,B.frau-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.0,1250,900],[1.12,1620,560],u,'inside',()=>{
  ST.stairsLights(c,1,1)},{post:()=>{kwPill(c,t,B.t0+.25,B.frau,'1 STOCK HÖHER',1240,880,56,'#ffd23a',INK)}}))
// 2 · ladies' flat: tilt UP along the huge wardrobe; the ladies push in vain (it trembles)
add(B.frau-.05,B.stoehnt-.1,(c,t,u)=>cam(c,'neighbourFlatNB',[1.12,1380,1000],[1.0,1350,760],u,'inside',(v)=>{
  const push=sin(t*9)>0?.006:0;wr(c,WX,push,'r')
  lady(c,BECKER,1560,1430,t+1,{pose:'point',face:'worried',flip:true});lady(c,MEYER,1820,1440,t,{pose:'point',face:'worried',flip:true})},{pre:(v)=>flatLights(v,.4)}))
// 3 · Becker groans: «Das schaffen wir nie.» — medium two-shot, sweat
add(B.stoehnt-.1,B.haus-.1,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.45,1690,1020],[1.52,1710,1000],u,'inside',(v)=>{
  wr(c,WX,t<B.nie?.008*sin(t*30):0,'r')
  const tired=t>B.nie-.3;lady(c,BECKER,1560,1430,t+1,{pose:tired?'shrug':'point',face:tired?'sad':'aah',flip:true});lady(c,MEYER,1820,1440,t,{pose:'idle',face:'worried',flip:true})
  sweat(c,1640,880,1.1,t)},{pre:(v)=>flatLights(v,.4)})})
// 4 · «Im ganzen Haus gibt's keinen Mann mehr.» — wider, both shrug
add(B.haus-.1,B.nur-.1,(c,t,u)=>cam(c,'neighbourFlatNB',[1.02,1460,880],[1.08,1500,900],u,'inside',(v)=>{
  wr(c,WX,0,'l');lady(c,BECKER,1560,1430,t+1,{pose:'shrug',face:'sad',flip:true});lady(c,MEYER,1820,1440,t,{pose:'shrug',face:'sad',flip:true})},{pre:(v)=>flatLights(v,.4)}))
// 5 · «Nur… den Thomas.» — push-in, thought cloud: the OLD Thomas (Teil-1 look, shouting with a bottle)
add(B.nur-.1,B.fm-.05,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.2,1660,960],[1.38,1680,980],u,'inside',(v)=>{
  wr(c,WX,0,'l');lady(c,BECKER,1560,1430,t+1,{pose:'idle',face:'think',flip:true});lady(c,MEYER,1820,1440,t,{pose:'idle',face:t<B.denT?'think':'scared',flip:true})},{pre:(v)=>flatLights(v,.4)})
 thought(c,1560,290,560,380,(t-B.nur-.05)/.35,()=>{c.save();c.beginPath();c.ellipse(0,0,250,165,0,0,2*PI);c.clip();c.fillStyle='#d8c8a8';c.fillRect(-300,-200,600,400)
  person(c,0,190,330,t,{pose:'point',face:'annoyed'},THOMAS.t1);c.save();c.translate(-118,40);bottle(c,0,0,70,-.5+.2*sin(t*8));c.restore();c.restore()})})
// 6 · Frau Meyer: «Den? Aber er schreit nicht mehr.» — close on Meyer
add(B.fm-.05,B.betr-.55,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.6,1860,1010],[1.7,1840,990],u,'inside',(v)=>{
  wr(c,WX,0,'l');lady(c,BECKER,1560,1430,t+1,{pose:'idle',face:'worried',flip:true});lady(c,MEYER,1820,1440,t,{pose:t<B.schreit?'shrug':'point',face:t<B.den+.4?'surprised':'think',flip:true})},{pre:(v)=>flatLights(v,.4)})
 kwPill(c,t,B.schreit,B.betr-.5,'KEIN GESCHREI',1450,330,58,'#2fa84f')})
// 7 · «nicht mehr betrunken … klopft nicht mehr nachts … Vielleicht hat er sich geändert?» — two-shot, the list grows
add(B.betr-.55,B.kurz-.05,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.25,1640,960],[1.18,1620,940],u,'inside',(v)=>{
  wr(c,WX,0,'l');lady(c,BECKER,1560,1430,t+1,{pose:'idle',face:t<B.viel?'think':'curious',flip:true});lady(c,MEYER,1820,1440,t,{pose:t<B.viel?'point':'shrug',face:t<B.viel?'talk':'curious',flip:true})},{pre:(v)=>flatLights(v,.4)})
 const items=[['KEIN GESCHREI',B.betr-.55],['KEIN BIER',B.betr],['KEIN KLOPFEN',B.klopft]]
 items.forEach(([s,t0],i)=>kwPill(c,t,t0 as number,B.kurz,s as string,1560,300+i*120,52,'#2fa84f'))
 if(t>B.viel)kwPill(c,t,B.viel,B.kurz,'GEÄNDERT?',1560,680,64,'#ffd23a',INK)})
// 8 · «Kurze Pause.» — they look at each other, slow push-in
add(B.kurz-.05,B.nein-.08,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.3,1700,980],[1.55,1700,1000],u,'inside',(v)=>{
  wr(c,WX,0,'l');const look=t>B.kurz+.3;lady(c,BECKER,1560,1430,t+1,{pose:'idle',face:'think',flip:!look});lady(c,MEYER,1820,1440,t,{pose:'idle',face:'think',flip:true})},{pre:(v)=>flatLights(v,.4),lin:1})
 bubble(c,1180,330,'…',70,(t-B.kurz-.2)/.4,1)})
// 9 · both at once: «NEIN! Das schaffen wir allein.»
add(B.nein-.08,B.ziehen-.05,(c,t,u)=>{c.save();shakeOn(c,t,clamp(1-(t-B.nein)/.4)*10)
 cam(c,'neighbourFlatNB',[1.5,1700,1000],[1.36,1690,980],u,'inside',(v)=>{
  wr(c,WX,0,'l');const det=t>B.allein-.3;lady(c,BECKER,1560,1430,t+1,{pose:det?'point':'panic',face:'annoyed',flip:true});lady(c,MEYER,1820,1440,t,{pose:det?'wave':'panic',face:det?'proud':'annoyed',flip:true})},{pre:(v)=>flatLights(v,.4)})
 c.restore();kwI(c,t,B.nein,B.ziehen,'NEIN!',560,320,150,'#ff5a50','#c4001a')})
// 10 · they pull → it wobbles → CRASH (dust, shake, «KRACH!»)
add(B.ziehen-.05,IMPACT+.5,(c,t,u)=>{const hit=t-IMPACT,amp=hit>0&&hit<.45?18*(1-hit/.45):0;c.save();shakeOn(c,t,amp)
 cam(c,'neighbourFlatNB',[.92,1300,840],[.98,1320,850],u,'inside',(v)=>{
  wardrobeState(c,t);NF.wardrobeFallDust(c,WX-700,NF.WR.y,1,hit/.9)
  const scared=t>B.wack+.1,back=E((t-B.wack-.1)/.3)*90,pull=t<B.wack?14*sin(t*12):0
  lady(c,BECKER,1560+back+pull,1430,t+1,{pose:scared?'panic':'point',face:scared?'scared':'aah',flip:true});lady(c,MEYER,1780+back*1.2+pull,1440,t,{pose:scared?'panic':'point',face:scared?'shocked':'aah',flip:true})},{pre:(v)=>flatLights(v,.4)})
 c.restore();kwPill(c,t,IMPACT,IMPACT+.5,'KRACH!',1250,300,90,'#ffd23a','#e5302a')})
// 11 · silence: dust settles, low angle — an old ball and a hat roll out of the wardrobe
add(IMPACT+.5,B.unten-.05,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.3,1000,1080],[1.38,1080,1080],u,'inside',(v)=>{
  wardrobeState(c,t);NF.wardrobeFallDust(c,WX-700,NF.WR.y,1,.55+(t-IMPACT-.5)*.25)
  lady(c,BECKER,1650,1430,t+1,{pose:'idle',face:'shocked',flip:true});lady(c,MEYER,1870,1440,t,{pose:'idle',face:'scared',flip:true});crashProps(c,t)},{pre:(v)=>flatLights(v,.4),lin:1})
 kwPill(c,t,IMPACT+.5,IMPACT+.75,'KRACH!',1250,300,90,'#ffd23a','#e5302a')})
// 12 · downstairs: Thomas' flat, dust trickles from the ceiling, the lamp light jitters, Wurst barks
add(B.unten-.05,B.gehst-.05,(c,t,u)=>{const k=t-B.unten,amp=k<.3?7*(1-k/.3):0;c.save();shakeOn(c,t,amp)
 cam(c,LV.livingKind('day'),[.98,1480,830],[1.06,1500,850],u,'inside',(v)=>{
  LV.livingLights(c,.5+.3*(k<.6?sin(k*60)*.5+.5:1),t)
  thomas(c,1600,1400,t,{pose:k<.5?'idle':'shrug',face:k<.3?'surprised':'curious'},560)
  dog(c,1340,1400,157,t,{pose:'bark',face:'bark',flip:true})
  for(let i=0;i<26;i++){const ph=(i*.137)%1,x=1380+((i*97)%520),y=LV.CEIL+((k*.9+ph)%1)*1050*clamp(k*3);if(k<0)break;c.save();c.globalAlpha=.75*(1-clamp((y-LV.CEIL)/1100));O(c,x,y,10+(i%3)*4,8+(i%2)*4,i%2?'#d8ccb8':'#c4b49a',0);c.restore()}
  for(let i=0;i<4;i++){const u2=clamp(k*1.3-i*.12);if(u2>0){c.save();c.globalAlpha=(1-u2)*.7;O(c,1450+i*110,LV.CEIL+40+u2*140,60*(1+u2),24*(1+u2),'#e0d4c0',0);c.restore()}}
  L(c,INK,4,1500,LV.CEIL+6,1540,LV.CEIL+30,1520,LV.CEIL+56,1580,LV.CEIL+80)},{})
 c.restore();bubble(c,1180,420,'WAU!',54,(t-B.unten-.25)/.3,1,'#ffd23a')})
// 13 · stairwell: up the stairs (Wurst behind), knock-knock at door «3»
const H2=560*ST.stS(1130),WH2=H2*.28
add(B.gehst-.05,B.hinter-.05,(c,t,u)=>{cam(c,ST.stairsKind('day'),[1.0,1300,800],[1.08,1640,600],u,'inside',()=>{ST.stairsLights(c,1,1)
  const k=clamp((t-B.gehst)/.95)*12.4,at=k>=12.4
  const [sx,sy]=at?[1790,ST.LANDING]:ST.stairPt(Math.min(12,k)),bob=at?0:Math.abs(sin(k*PI))*8
  thomas(c,sx,sy-bob,t,{pose:at?(t>B.klopft-.2?'point':'idle'):'walk',face:at?'neutral':'smile'},H2)
  const kd=Math.max(0,k-2.2),[dx,dy]=kd>=11?[1690,ST.LANDING]:ST.stairPt(Math.min(12,kd));dog(c,dx,dy,WH2,t,{pose:kd>=11?'idle':'run',face:'happy'})
  for(let i=0;i<3;i++)ringWaves(c,1900,330,.9,(t-B.klopft+.15-i*.22)/.4)})})
// 14 · behind the door: the ladies whisper by the fallen wardrobe — «Oh nein. Der beschwert sich jetzt wieder.»
add(B.hinter-.05,B.versch-.1,(c,t,u)=>{cam(c,'neighbourFlatNB',[1.3,1640,990],[1.4,1700,1000],u,'inside',(v)=>{
  wr(c,WX,-PI/2,'l');crashProps(c,99)
  lady(c,BECKER,1560,1430,t+1,{pose:'idle',face:t<B.ohnein?'worried':'scared'});lady(c,MEYER,1840,1440,t,{pose:t>B.versch-.6?'point':'idle',face:t>B.versch-.6?'annoyed':'worried'})},{pre:(v)=>flatLights(v,.4)})
 bubble(c,1350,330,'pssst…',50,(t-B.hinter-.2)/.3,-1)})
// 15 · landing: «VERSCHWINDE!» bursts through the door, Thomas leans back
add(B.versch-.1,B.sagst-.05,(c,t,u)=>{const amp=clamp(1-(t-B.versch)/.4)*12;c.save();shakeOn(c,t,amp)
 cam(c,ST.stairsKind('day'),[1.7,1930,420],[1.6,1920,430],u,'inside',()=>{ST.stairsLights(c,1,1)
  thomas(c,1775-E((t-B.versch)/.25)*30,ST.LANDING,t,{pose:'panic',face:'surprised',flip:true},H2);dog(c,1625,ST.LANDING,WH2,t,{pose:'idle',face:'scared'})})
 c.restore();kwI(c,t,B.versch,B.sagst,'VERSCHWINDE!',1160,880,110,'#ff5a50','#c4001a')})
// 16 · Thomas calm at the door: «Ich will mich nicht beschweren. Ich will helfen.» — close, slow push-in
add(B.sagst-.05,B.schrank2-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.85,1830,400],[2.05,1820,390],u,'inside',()=>{ST.stairsLights(c,1,1)
  const talk=t>B.sagst+1.4;thomas(c,1775,ST.LANDING,t,{pose:t>B.helfen-.1?'shrug':'idle',face:talk?(sin(t*11)>0?'talk':'smile'):'smile',flip:true},H2)
  dog(c,1625,ST.LANDING,WH2,t,{pose:'idle',face:'listening'})},{lin:1}))
// 17 · «Der Schrank ist zu schwer für euch.» — wider on the landing, he points at the door
add(B.schrank2-.05,B.schauen-.05,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.4,1900,500],[1.46,1930,480],u,'inside',()=>{ST.stairsLights(c,1,1)
  thomas(c,1770,ST.LANDING,t,{pose:'point',face:sin(t*11)>0?'talk':'smile'},H2);dog(c,1625,ST.LANDING,WH2,t,{pose:'idle',face:'happy'})}))
// 18 · inside: the two look at each other
add(B.schauen-.05,B.ganz-.05,(c,t,u)=>cam(c,'neighbourFlatNB',[1.55,1720,1000],[1.62,1710,990],u,'inside',(v)=>{
  wr(c,WX,-PI/2,'l');crashProps(c,99);const k=t>B.schauen+.5
  lady(c,BECKER,1580,1430,t+1,{pose:'idle',face:k?'think':'surprised'});lady(c,MEYER,1840,1440,t,{pose:'idle',face:k?'think':'surprised',flip:true})},{pre:(v)=>flatLights(v,.4),lin:1}))
// 19 · landing: very slowly the door opens, the ladies peek out
add(B.ganz-.05,B.hebst-.02,(c,t,u)=>cam(c,ST.stairsKind('day'),[1.5,1900,470],[1.62,1920,450],u,'inside',()=>{ST.stairsLights(c,1,1)
  const op=E((t-B.ganz-.1)/1.5);door3(c,t,op,op)
  thomas(c,1775,ST.LANDING,t,{pose:op>.6?'wave':'idle',face:'smile',flip:true},H2);dog(c,1625,ST.LANDING,WH2,t,{pose:'idle',face:'happy'})},{lin:1}))
// 20 · Thomas lifts the wardrobe (big effort … then easy), carries it to its place and sets it down; Wurst runs after him
const TGT=1600
function liftState(t){if(t<B.traegst){const e=clamp((t-B.hebst-.15)/(B.traegst-B.hebst-.2)),k=e<.7?e/.7*.35:.35+(e-.7)/.3*.65;return {x:WX,ang:-PI/2*(1-k)+(e<.7?.012*sin(t*40):0),lift:0,phase:0}}
 const c2=clamp((t-B.traegst)/(B.stellst+.2-B.traegst));return {x:mix(WX,TGT,E(c2)),ang:0,lift:c2<1?20+6*sin(c2*PI*6):0,phase:c2<1?1:2}}
add(B.hebst-.02,B.wurstW-.05,(c,t,u)=>{const S2=liftState(t),set=t-(B.stellst+.2),amp=set>0&&set<.25?6*(1-set/.25):0;c.save();shakeOn(c,t,amp)
 cam(c,'neighbourFlatNB',[.9,1320,840],[.96,1360,850],u,'inside',(v)=>{
  crashProps(c,99)
  if(S2.phase===0){wr(c,S2.x,S2.ang,'l');thomas(c,820,1450,t,{pose:'wave',face:S2.ang<-.9?'aah':'grin'});if(S2.ang<-.6)sweat(c,900,800,1,t)}
  else{wr(c,S2.x,S2.lift?.02*sin(t*9):0,'l',S2.lift);thomas(c,S2.x-235-120,1450,t,{pose:S2.phase===1?'wave':'idle',face:'grin'})}
  if(set>0)NF.wardrobeFallDust(c,S2.x,NF.WR.y,.35,set/.6)
  const wk=clamp((t-B.hebst-.8)/2.6);if(wk>0){const wx=mix(-100,S2.x-560,E(wk));dog(c,wx,1460,180,t,{pose:wk<1?'run':'bark',face:wk<1?'happy':'bark'})}
  lady(c,BECKER,1990,1430,t+1,{pose:'idle',face:S2.phase===0?'surprised':'shocked',flip:true});lady(c,MEYER,2240,1440,t,{pose:'idle',face:'surprised',flip:true})},{pre:(v)=>flatLights(v,.4)})
 c.restore();if(S2.phase===0&&t>B.hebst+.4)kwI(c,t,B.hebst+.4,B.traegst,'HAU RUCK!',1250,300,100,'#ffd23a')})
// 21 · Wurst gives the commands barking; Thomas nudges the wardrobe left / right
const BARKS=[0,.62,1.25,1.95,2.55].map(d=>B.wurstW+.25+d)
const nudge=(t)=>{let x=0;BARKS.forEach((b,i)=>{if(t>b+.15)x=[-28,22,-12,8,0][i]});return x}
add(B.wurstW-.05,B.fb-.05,(c,t,u)=>cam(c,'neighbourFlatNB',[1.35,1380,1060],[1.3,1430,1050],u,'inside',(v)=>{
  const x=TGT+nudge(t);wr(c,x,0,'l');thomas(c,x-235-120,1450,t,{pose:'wave',face:'grin'})
  const b=BARKS.some(b2=>t>b2&&t<b2+.3);dog(c,1000,1460,180,t,{pose:b?'bark':'idle',face:b?'bark':'proud'})
  },{pre:(v)=>flatLights(v,.4),post:(v)=>{
  BARKS.forEach((b2,i)=>{const a=(t-b2)/.5;if(a>0&&a<1){const [tx,ty,s]=v.tr(1);bubble(c,tx+(1000+40)*s+(i%2)*90,ty+1160*s-(i%2)*40,i%2?'WUFF!':'WAU!',64,a,-1,'#ffd23a')}})}}))
// 22 · Frau Becker: «Was ist mit dir passiert?»
add(B.fb-.05,B.vor-.05,(c,t,u)=>cam(c,'neighbourFlatNB',[1.08,1520,955],[1.16,1560,960],u,'inside',(v)=>{
  wr(c,TGT,0,'l');crashProps(c,99);thomas(c,1180,1450,t,{pose:'idle',face:'smile'})
  dog(c,1000,1460,180,t,{pose:'idle',face:'happy'})
  lady(c,BECKER,1990-E((t-B.fb)/.8)*60,1430,t+1,{pose:t>B.fb+.8?'point':'walk',face:'curious',flip:true});lady(c,MEYER,2240,1440,t,{pose:'idle',face:'curious',flip:true})},{pre:(v)=>flatLights(v,.4)}))
// 23 · flashback «VOR EINER WOCHE»: the old Thomas shouting in the stairwell at night, sepia
add(B.vor-.05,B.manch-.05,(c,t,u)=>{cam(c,ST.stairsKind('night'),[.98,1150,900],[1.05,1200,900],u,'inside',()=>{ST.stairsLights(c,ST.flick(t),0)
  thomas(c,1000,1400,t,{pose:'point',face:'annoyed'},560,THOMAS.t1);c.save();c.translate(870,1170);bottle(c,0,0,90,-.4+.25*sin(t*7));c.restore()
  lady(c,MEYER,690,1082,t,{pose:'idle',face:'scared',flip:true},414)})
 tint(c,'#c8a878',.45,'color');tint(c,'#5a4030',.25);vignette(c,.8)
 kwPill(c,t,B.vor,B.manch,'VOR EINER WOCHE',1240,300,60)})
// 24 · «Manchmal wacht man auf und entscheidet sich, ein besserer Mensch zu sein.» — close on Thomas, warm light, push-in
add(B.manch-.05,B.vert-.05,(c,t,u)=>cam(c,'neighbourFlatNB',[1.75,1240,930],[1.95,1220,900],u,'inside',(v)=>{
  wr(c,TGT,0,'l');thomas(c,1180,1450,t,{pose:'idle',face:sin(t*10)>-.2?'smile':'talk'});dog(c,1000,1460,180,t,{pose:'idle',face:'proud'})
  light(c,1180,880,420,'#ffd890',.35)},{pre:(v)=>flatLights(v,.4),lin:1}))
// 25 · «Vertrauen? Null Prozent. Dann 20.» — wide, the ladies smile, big numbers
add(B.vert-.05,B.t1,(c,t,u)=>{const hit=t-B.zw,amp=hit>0&&hit<.35?12*(1-hit/.35):0;c.save();shakeOn(c,t,amp)
 cam(c,'neighbourFlatNB',[1.0,1500,925],[.92,1450,885],u,'inside',(v)=>{
  wr(c,TGT,0,'l');crashProps(c,99);thomas(c,1180,1450,t,{pose:t>B.zw?'wave':'idle',face:t>B.zw?'grin':'smile'})
  dog(c,1000,1460,180,t,{pose:t>B.zw&&t<B.zw+.5?'bark':'idle',face:'happy'})
  lady(c,BECKER,1930,1430,t+1,{pose:'idle',face:t<B.zw?'think':'smile',flip:true});lady(c,MEYER,2240,1440,t,{pose:t>B.zw?'wave':'idle',face:t<B.zw?'neutral':'happy',flip:true})
  if(t>B.zw)sparkle(c,1180,780,260,(t-B.zw)/.8)},{pre:(v)=>flatLights(v,.4)})
 c.restore()
 kwI(c,t,B.vert,B.null-.05,'VERTRAUEN?',1100,300,110,'#ffffff')
 kwI(c,t,B.null,B.zw-.05,'0 %',1100,300,170,'#ff8a7a','#c4001a')
 kwI(c,t,B.zw,B.t1+.3,'20 %',1100,300,190,'#eaffb0','#22b14c')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){c0=c;let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();c.fillStyle='#1a1018';c.fillRect(0,0,1920,1080);s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:173.8,t1:242.6,draw}
