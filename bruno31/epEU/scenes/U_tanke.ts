// Segment U (tanke): night petrol station. Bruno storms in → empty till, saleswoman smoking outside (knocks, she doesn't hear)
// → 5-4-3-2-1 on his face/phone → 5.000 + LIMIT, silence → "Nein." → app updates → counter turns red, −1, −2, −3 … → cashier comes in,
// "Na, mein Lieber …" → "Nichts mehr." → he walks out. Also exports the inside/exterior shot helpers used by A_hook (flash-forward).
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,layer,kw,burst,noise,view2,tod,light,cone,darkness} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,chatUI,phoneInsert,hud,eur,INK} from '../ui'
import {TWIN,TDOOR,PANELS,TCOUNTER,TTERM,TTILL,TFLOOR,SHOPG,EDOOR,CANOPY,PUMPS,PYLON,EFLOOR} from '../loc/tankeEU'
export const lines=["station","count","after","cashier"]
const H=660,KB=H/1156
// phone position in Bruno's hand ('phone' pose) relative to his feet
export const phonePt=(x,y,h=H,flip=false)=>[x+(flip?-1:1)*382*h/1156,y-760*h/1156]
// ---------- inside the shop at night: ceiling LEDs carry the light, dark glass front. mid(v) draws characters (layer-1 coords).
export function shopIn(c,t,Z,fx,fy,mid,o:any={}){
 const v=view2(c,'tankeEU',Z,fx,fy,o.blur||0)
 tod(c,.95)
 if(o.outside)v.far(()=>{c.save();c.beginPath();c.rect(TWIN.x,TWIN.y,TWIN.w,TWIN.h);c.clip();o.outside(c);c.fillStyle='rgba(10,16,40,.45)';c.fillRect(TWIN.x,TWIN.y,TWIN.w,TWIN.h);c.restore()})
 v.far(()=>{light(c,TWIN.x+TWIN.w/2,TWIN.y+96,520,'#fff3c0',.22);for(let k=0;k<5;k++)light(c,TWIN.x+85+k*180,TWIN.y+380-(k%2)*50,60,'#ffc870',k%2?.5:0)})
 v.mid(()=>mid(v))
 v.front();tod(c,.95,.35)
 const fl=o.flicker?(.55+.45*abs(sin(t*37)*sin(t*13))):1
 v.far(()=>{for(const [x,y] of PANELS){light(c,x,y+20,560,'#eafff6',.22*fl);light(c,x,y,160,'#ffffff',.35*fl)}})
 const [tx,ty,s]=v.tr(1)
 darkness(c,.42,[[tx+1700*s,ty+700*s,1300*s,1],[tx+600*s,ty+700*s,900*s,.8]],'#040818')
 if(o.glow)for(const [x,y,col,a] of o.glow)light(c,tx+x*s,ty+y*s,(o.gr||420)*s,col,a)
 return v}
// counter front redrawn over people standing BEHIND it (layer-1 coords)
export function counterOver(c){c.save();c.beginPath();c.rect(TCOUNTER.x0-30,TCOUNTER.top-30,TCOUNTER.x1-TCOUNTER.x0+60,400);c.clip();c.drawImage(layer('tankeEU',1,0),0,0);c.restore()}
// terminal screen (layer-1 coords); state: '' idle, 'ABGELEHNT' red
export function termScreen(c,s,t){const [x,y]=TTERM;c.save();c.beginPath();c.roundRect(x-32,y-46,64,52,6);c.fillStyle=s?'#ff2a3a':'#9ff0c8';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()
 if(s){c.fillStyle='#fff';c.font='900 11px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y-20);light(c,x,y-20,140,'#ff2a3a',.6)}else light(c,x,y-20,90,'#9ff0c8',.35);c.restore()}
// saleswoman smoking (far layer, inside the window) — ember + smoke puffs
function smoker(c,t,puff=0){const x=TWIN.x+560,y=TWIN.y+TWIN.h-10,h=420;shadow(c,x,y,60);extra(c,x,y,h,t,0)
 const ex=x-h*.19,ey=y-h*.31,e=.6+.4*sin(t*3);light(c,ex,ey,40,'#ff7a2a',e);c.beginPath();c.arc(ex,ey,6,0,2*PI);c.fillStyle='#ffb060';c.fill()
 for(let k=0;k<4;k++){const a=((t*.35+k*.25)%1),r=14+a*50+(puff?puff*40:0);c.save();c.globalAlpha=(1-a)*.45;c.beginPath();c.arc(ex-20-a*110+12*sin(t+k),ey-20-a*150,r,0,2*PI);c.fillStyle='#cfd6e6';c.fill();c.restore()}}
// ---------- exterior at night
function shopOut(c,t,Z,fx,fy,mid){
 const v=view2(c,'tankeExtEU',Z,fx,fy)
 lookBg(c,'night')
 v.far(()=>{for(const R of [SHOPG,EDOOR,{x:1340,y:420,w:1060,h:120},PYLON]){c.save();c.beginPath();c.rect(R.x,R.y,R.w,R.h);c.clip();c.globalAlpha=.92;c.drawImage(layer('tankeExtEU',0,0),0,0);c.restore()}
  light(c,SHOPG.x+SHOPG.w/2,SHOPG.y+SHOPG.h/2,700,'#d8fff0',.35);light(c,1870,482,600,'#3affd0',.25);light(c,PYLON.x+PYLON.w/2,PYLON.y+150,300,'#3affd0',.35)})
 v.mid(()=>{c.save();c.beginPath();c.rect(-40,130,1340,140);c.clip();c.globalAlpha=.85;c.drawImage(layer('tankeExtEU',1,0),0,0);c.restore()
  for(const [x,y] of CANOPY){cone(c,x,y-20,EFLOOR,260,'#fff2d0',.35);light(c,x,y-26,180,'#fffbe0',.7)}
  light(c,SHOPG.x+SHOPG.w/2,EFLOOR,700,'#bfffe8',.18)
  mid(v)})
 v.front();lookChars(c,'night')
 v.mid(()=>{for(const x of PUMPS)light(c,x,1085,90,'#7fe0c8',.6)})
 return v}
const beats=()=>{const s=(w,n=1)=>T.w('station',w,n),k=(w)=>T.w('count',w),a=(w,n=1)=>T.w('after',w,n),ca=(w,n=1)=>T.w('cashier',w,n)
 const lim=k('Eins')+.75
 return {du:s('Du'),st:s('stürzt'),rein:s('rein'),nie:s('niemand'),da:s('da'),ver:s('Verkäuferin'),drau:s('draußen'),rau:s('Rauchpause'),
  f5:k('Fünf'),f4:k('Vier'),f3:k('Drei'),f2:k('Zwei'),f1:k('Eins'),lim,
  a0:T.s('after'),nein:a('Nein'),dann:a('Dann'),akt:a('aktualisiert'),app:a('App'),zahl:a('Zahl'),lauf:a('läuft'),nur2:a('Nur',2),and:a('andere'),
  c0:T.s('cashier'),na:ca('Na'),was:ca('was'),nichts:ca('Nichts'),mehr:ca('mehr')}}
// balance: one € per second until 5.000 at the countdown, 0 after the update, then −1 €/s from "andere"
function bal(t,B){if(t<B.f5)return 4995-Math.ceil(B.f5-t);if(t<B.lim){const w=[B.f5,B.f4,B.f3,B.f2,B.f1];let i=0;w.forEach((x,j)=>{if(t>=x)i=j});return 4995+i}return 5000}
export function draw(c,t,S){
 const B=beats(),t0=S.t0
 const cuts=[t0,B.du-.12,B.ver-.15,B.f5-.12,B.f2-.08,B.lim+1.3,B.a0-.12,B.dann-.2,B.zahl-.25,B.and-.08,B.c0-.1,B.na-.15,B.nichts-.1]
 let i=0;cuts.forEach((x,j)=>{if(t>=x)i=j});const u=(t-cuts[i])/((cuts[i+1]||S.t1)-cuts[i])
 const left=max(0,5000-bal(t,B)),hudL='NOCH 00:'+String(left).padStart(2,'0'),gone=t>=B.lim
 // ---- 1: exterior, Bruno sprints across the forecourt to the door
 if(i===0){const bx=mix(-150,EDOOR.x+90,clamp((t-t0)/(B.du-.2-t0))),run=bx<EDOOR.x+80
  shopOut(c,t,mix(.92,1.0,smooth(u)),mix(1050,1600,smooth(u)),870,()=>{
   if(run){shadow(c,bx,EFLOOR,110);bruno(c,bx,EFLOOR,H,t,{pose:'run',face:'scared'})}
   const [px,py]=phonePt(bx,EFLOOR);light(c,bx+60,EFLOOR-330,260,'#3a6cff',.25)})
  if(!run)burst(c,1500,360,.4,'RUMMS!',t-(B.du-.35))
  hud(c,hudL,left<=10,600,130)}
 // ---- 2: inside wide — bursts in, nobody at the till, looks around
 if(i===1){const arr=B.rein+.5,bx=t<B.st?TDOOR.x+150:mix(TDOOR.x+150,1760,smooth((t-B.st)/(arr-B.st))),mv=t>B.st&&t<arr
  const look=t>B.nie&&t<B.da+.6?(floor((t-B.nie)*2.6)%2===1):false
  shopIn(c,t,mix(1.12,1.22,smooth(u)),mix(1350,1650,smooth(u)),930,()=>{termScreen(c,'',t)
   if(t>=B.st-.1){shadow(c,bx,TFLOOR,110);bruno(c,bx,TFLOOR,H,t,{pose:mv?'run':'idle',face:t<B.nie?'scared':t<B.da?'curious':'shocked',flip:mv?false:look})}},{glow:[[TTILL[0],TTILL[1]-20,'#8cd0ff',.25]]})
  if(t>B.st-.15&&t<B.st+.3){c.save();c.globalAlpha=(B.st+.3-t)*1.2;c.fillStyle='#bfe8ff';c.fillRect(0,0,1920,1080);c.restore()}
  if(t>B.da)kw(c,t,B.da,cuts[2]-.05,'NIEMAND',1400,250,110,'#fff')
  hud(c,hudL,left<=10)}
 // ---- 3: at the glass front — she smokes outside, Bruno knocks, she doesn't hear
 if(i===2){const kn=B.drau+.2,knock=t>kn&&t<kn+1.1,puff=t>B.rau?clamp((t-B.rau)/.6):0
  shopIn(c,t,mix(1.55,1.62,smooth(u)),mix(640,700,smooth(u)),900,()=>{const bx=940,jig=knock?8*sin(t*40):0
   shadow(c,bx,TFLOOR,110);bruno(c,bx+jig,TFLOOR,H,t,{pose:knock?'point':'idle',face:knock?'annoyed':'worried',flip:true})},{outside:(c)=>smoker(c,t,puff)})
  if(knock)burst(c,900,560,.36,'KLOPF!',t-kn)
  hud(c,hudL,left<=10)}
 // ---- 4: count — full focus on his face (close), numbers 5…3 big
 if(i===3){shopIn(c,t,mix(2.2,2.5,smooth(u)),1760,mix(900,890,u),()=>{const sh=2*sin(t*50);shadow(c,1760,TFLOOR,110);bruno(c,1760+sh,TFLOOR,H,t,{pose:'phone',face:t<B.f3?'scared':'shocked'})},{glow:[[1760+382*KB,TFLOOR-760*KB,'#1f5bff',.55]],gr:300})
  for(const [w,n] of [[B.f5,5],[B.f4,4],[B.f3,3]])if(t>=w)kw(c,t,w,w+.7,String(n),330,520,420,'#ff3b4a')
  hud(c,hudL,true)}
 // ---- 5: phone close-up — 4.998, 4.999 → 5.000, LIMIT
 if(i===4){const val=eur(bal(t,B)),sh=gone&&t<B.lim+.4?10*sin(t*80):0
  c.save();c.translate(sh,0);phoneInsert(c,t,'tankeEU',.72,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,val,0,gone?'LIMIT!':hudL),'#1f5bff');c.restore()
  for(const [w,n] of [[B.f2,2],[B.f1,1]])if(t>=w&&t<B.lim)kw(c,t,w,min(w+.75,B.lim),String(n),1520,520,400,'#ff3b4a')
  if(gone){light(c,960,540,1100,'#ffffff',.5*(1-clamp((t-B.lim)/.5)));kw(c,t,B.lim,cuts[5]-.05,'5.000 €',1540,300,120,'#fff')}}
 // ---- 6: silence — Bruno frozen at the counter, the ceiling light buzzes
 if(i===5){const [px,py]=phonePt(1760,TFLOOR)
  shopIn(c,t,mix(1.35,1.5,smooth(u)),1650,880,()=>{termScreen(c,'',t);shadow(c,1760,TFLOOR,110);bruno(c,1760,TFLOOR,H,B.lim,{pose:'phone',face:'shocked'})},{flicker:1,glow:[[px,py,'#1f5bff',.6]],gr:380})}
 // ---- 7: chat — "Nein."
 if(i===6){const msgs=[{s:'Regel 2: Wenn du 5000 Sekunden lang nichts kaufst …',t0:0},{s:'… passiert etwas.',t0:0},{s:'Und was passiert dann???',t0:0,me:true},{s:'Nein.',t0:B.nein}]
  const z=1+.08*smooth((t-B.nein)/.8);c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540)
  phoneInsert(c,t,'tankeEU',.72,(c,x,y,w,r)=>chatUI(c,x,y,w,r,msgs,t),'#1f5bff');c.restore()
  if(t>B.a0)burst(c,1520,260,.5,'BZZ!',t-B.a0)}
 // ---- 8: app updates (progress bar) → 0 €
 if(i===7){const p=clamp((t-B.akt)/(B.app+.3-B.akt)),done=p>=1
  phoneInsert(c,t,'tankeEU',.72,(c,x,y,w,r)=>{phoneUI(c,x,y,w,r,done?eur(0):eur(5000),0,'');if(!done)upd(c,x,y,w,r,p,t)},'#1f5bff')}
 // ---- 9: Bruno watches, hoping — the number starts to run
 if(i===8){const [px,py]=phonePt(1760,TFLOOR)
  shopIn(c,t,mix(1.9,2.1,smooth(u)),1760,820,()=>{shadow(c,1760,TFLOOR,110);bruno(c,1760,TFLOOR,H,t,{pose:'phone',face:t<B.lauf?'worried':'curious'})},{glow:[[px,py,'#1f5bff',.7]],gr:340})}
 // ---- 10: phone red, −1, −2, −3 …
 if(i===9){const n=-1-floor(max(0,t-B.and)),sh=t<B.and+.35?12*sin(t*90):0
  c.save();c.translate(sh,0);phoneInsert(c,t,'tankeEU',.72,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(n),1,''),'#ff2040');c.restore()
  if(t<B.and+.45){c.save();c.globalAlpha=(B.and+.45-t)*1.4;c.fillStyle='#ff2040';c.fillRect(0,0,1920,1080);c.restore()}
  kw(c,t,B.and+.1,cuts[10],'−1 € / s',1540,300,120,'#ff3b4a')}
 // ---- 11: cashier comes in and walks behind the counter
 if(i===10){const wx=mix(TDOOR.x+150,1990,smooth(clamp((t-B.c0-.1)/1.8))),wk=t<B.c0+1.9,[px,py]=phonePt(1700,TFLOOR)
  shopIn(c,t,mix(1.1,1.18,smooth(u)),mix(1500,1650,smooth(u)),930,()=>{termScreen(c,'',t)
   shadow(c,wx,TFLOOR-110,70);extra(c,wx,TFLOOR-110,H*.92,t,0);counterOver(c);termScreen(c,'',t)
   shadow(c,1700,TFLOOR,110);bruno(c,1700,TFLOOR,H,t,{pose:'phone',face:'shocked'})},{glow:[[px,py,'#ff2040',.6]],gr:340})
  if(t<B.c0+.4){c.save();c.globalAlpha=.25*(1-(t-B.c0)/.4);c.fillStyle='#bfe8ff';c.fillRect(0,0,1920,1080);c.restore()}
  hud(c,eur(-1-floor(max(0,t-B.and))),true)}
 // ---- 12: "Na, mein Lieber, was darf's sein?" — two-shot over the counter
 if(i===11){const [px,py]=phonePt(1700,TFLOOR)
  shopIn(c,t,mix(1.7,1.8,smooth(u)),1850,850,()=>{shadow(c,1990,TFLOOR-110,70);extra(c,1990,TFLOOR-110,H*.92,t,0);counterOver(c);termScreen(c,'',t)
   shadow(c,1700,TFLOOR,110);bruno(c,1700,TFLOOR,H,t,{pose:'phone',face:t<B.was?'shocked':'worried'})},{glow:[[px,py,'#ff2040',.55]],gr:320})}
 // ---- 13: "Nichts mehr." — he turns and walks out
 if(i===12){const go=B.mehr+.35,bx=t<go?1700:mix(1700,TDOOR.x+150,clamp((t-go)/1.6)),wk=t>go&&bx>TDOOR.x+160,[px,py]=phonePt(bx,TFLOOR,H,true)
  shopIn(c,t,mix(1.25,1.32,smooth(u)),mix(1700,1450,smooth(u)),900,()=>{shadow(c,1990,TFLOOR-110,70);extra(c,1990,TFLOOR-110,H*.92,t,0);counterOver(c);termScreen(c,'',t)
   shadow(c,bx,TFLOOR,110);bruno(c,bx,TFLOOR,H,t,{pose:wk?'walk':'idle',face:'worried',flip:t>=go})},{glow:[[px,py,'#ff2040',.35]],gr:300})
  hud(c,eur(-1-floor(max(0,t-B.and))),true)}
 // cut flash
 const sc=t-cuts[i];if(i>0&&sc<.1){c.save();c.globalAlpha=(.1-sc)/.1*.35;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
// update overlay on the bank app: "AKTUALISIERE …" + progress bar (same app look)
export function upd(c,x,y,w,r,p,t){const h=w*2.05;c.save();c.translate(x,y);c.rotate(r);c.fillStyle='rgba(16,40,150,.96)';c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.12);c.fill()
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 '+(w*.075)+'px Montserrat, sans-serif';c.fillText('AKTUALISIERE …',0,-h*.04)
 c.beginPath();c.roundRect(-w*.36,h*.04,w*.72,w*.07,w*.035);c.fillStyle='#ffffff33';c.fill();c.beginPath();c.roundRect(-w*.36,h*.04,w*.72*max(.04,p),w*.07,w*.035);c.fillStyle='#ffffff';c.fill()
 c.save();c.translate(0,-h*.16);c.rotate(t*6);c.lineWidth=w*.025;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,w*.07,0,PI*1.4);c.stroke();c.restore();c.restore()}
export const sfx=()=>{const B=beats(),o:any[]=[]
 const S0=B.du-2.6;for(let k=0;k<9;k++)o.push([S0+k*.27,'step',.5,-.6+k*.12])
 o.push([B.du-.35,'thud',.8],[B.st,'door',.9],[B.st+.05,'ring_bell',.6],[B.st+.1,'whoosh',.5])
 for(let k=0;k<4;k++)o.push([B.st+.15+k*.2,'step',.5])
 o.push([B.ver-.15,'whoosh',.3]);for(let k=0;k<3;k++)o.push([B.drau+.25+k*.3,'thud',.7,-.4])
 o.push([B.rau,'fizz',.25,-.5])
 for(const w of [B.f5,B.f4,B.f3,B.f2,B.f1])o.push([w,'click',.7])
 o.push([B.f2-.08,'whoosh',.4],[B.lim,'beep',.9],[B.lim+.05,'alarm',.35],[B.lim+1.3,'static',.25],[B.lim+2.4,'static',.2])
 o.push([B.a0,'pager',.8],[B.nein,'pop',.9],[B.dann-.2,'whoosh',.3],[B.akt,'modem',.25],[B.app+.3,'beep',.6])
 for(let k=0;k<3;k++)o.push([B.lauf+k,'click',.5])
 o.push([B.and,'beep',.8],[B.and+.05,'whoosh',.5]);for(let k=1;k<9;k++)o.push([B.and+k,'click',.4])
 o.push([B.c0+.1,'door',.8],[B.c0+.12,'ring_bell',.6]);for(let k=0;k<6;k++)o.push([B.c0+.3+k*.3,'step',.4,.3])
 const go=B.mehr+.35;for(let k=0;k<5;k++)o.push([go+.1+k*.32,'step',.45,-.2]);o.push([go+1.5,'door',.7],[go+1.55,'ring_bell',.5])
 return o}
