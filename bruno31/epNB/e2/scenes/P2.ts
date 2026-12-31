// epNB/e2 · P2 (50.1 → 81.0 s): job hunt. Supermarket around the corner (shopNB): «Du? Niemals.» → the long street to the second
// shop (longStreetNB) → FRISCHMARKT from outside (e2/loc/storefrontNB): «Wir haben von dir gehört.», the glass door slides shut,
// the «AUSHILFE GESUCHT» poster disappears → courier depot at the edge of town (depotNB): the boss stares «wie einen Unfall»,
// «Bitte bezahlen Sie mich jeden Tag» (empty pockets), «Ein Tag Probe», «1 PAKET WEG = RAUS» → QUESTION 1 over a slow push-in on
// Thomas in front of a parcel mountain (+1 s music pause, picture keeps moving). HUD is global (top-left kept free). Times via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {man} from '../../../epMIL/people'
import {shake} from '../../../epMIL/hud'
import {person,THOMAS} from '../../chars'
import {sideP,customer,kwI,pockets,vignette} from '../../t1/nb1kit'
import {kwPill,fat} from '../../t2/props_n2'
import * as SH from '../../loc/shopNB'
import * as LS from '../../loc/longStreetNB'
import * as DE from '../../loc/depotNB'
import * as SF from '../loc/storefrontNB'
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n), WE=(s,a,n=1)=>T.we(s,a,n)
const INK='#211424'
// ---------------------------------------------------------------- beats (final seconds)
const B={t0:50.1,kasse:W('Kasse',51.5),du:W('Du',52.9),niemals:W('Niemals',54),zweiter:W('Zweiter',55),weiter:W('Weiter',55.8),
 wir:W('Wir',56.7),gehoert:W('gehört',57.2),tuer:W('Tür',58.3),zu:W('zu',58.8),irgend:W('Irgendwas',59.6),leben:W('Leben',60.5),
 kurier:W('Kurierdienst',62),chef:W('Chef',63.9),unfall:W('Unfall',65),bitte:W('Bitte',66),geld:W('Geld',68.3),
 sagt:W('sagt',69.6),probe:W('Probe',70.5),dann:W('Dann',71.6),noch:W('noch',72.7),verl:W('Verlierst',73.6),paket:W('Paket',74.5),
 raus:W('raus',75.9),q:W('Würdest',76.5),q2:W('Für',78.4),qe:WE('hat',79.5),t1:81.0}
// ---------------------------------------------------------------- helpers
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=o.lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const TH=(c,x,y,h,t,o)=>{shadow(c,x,y,h*.27);person(c,x,y,h,t,o,THOMAS.t2)}
const WU=(c,x,y,h,t,o)=>{DOG()&&shadow(c,x,y,h*.45);wurst(c,x,y,h,t,o)}
// shopNB cashier (same as Teil 1: teal shirt), FRISCHMARKT manager (green polo), depot boss (grey shirt), couriers (yellow jackets)
const cashier=(c,x,y,h,t,o)=>sideP(c,'mum',x,y,h,t,o,{shirt:'#2a9d8f',shirtDark:'#1f7a70',pants:'#22222a'},'#22222a')
const manager=(c,x,y,h,t,o)=>sideP(c,'operator',x,y,h,t,o,{shirt:'#2f8a4a',shirtDark:'#246e3a',pants:'#2a2a36',hair:'#3a2a1e'},'#2a2a36')
const boss=(c,x,y,h,t,o)=>sideP(c,'drafter2',x,y,h,t,o,{shirt:'#6a7480',shirtDark:'#525a66',pants:'#2a2a36'},'#2a2a36')
const COURIER=(kind)=>({kind,patch:{shirt:'#f2c230',shirtDark:'#d9a91c',pants:'#1e1e24'},trousers:{c:'#1e1e24',w:1.15,flare:.85}})
const CO1=COURIER('operator'),CO2=COURIER('newsboy')
const dpS=(y)=>.62+.38*clamp((y-1150)/(1430-1150))
// warning triangle (the boss looks at you "like an accident")
function warnSign(c,x,y,s,a){if(a<=0)return;const b=1+.25*Math.exp(-a*6)*sin(a*30);c.save();c.globalAlpha=clamp(a*4);c.translate(x,y);c.scale(s*b,s*b);c.rotate(.06*sin(a*9))
 c.beginPath();c.moveTo(0,-110);c.lineTo(100,60);c.lineTo(-100,60);c.closePath();c.fillStyle='#ffd23a';c.fill();c.lineWidth=12;c.lineJoin='round';c.strokeStyle='#e5302a';c.stroke();c.lineWidth=4;c.strokeStyle=INK;c.stroke()
 c.font='900 96px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText('!',0,10);c.restore()}
// a moth flutters out of the empty pocket
function moth(c,x,y,s,u){if(u<0||u>1)return;const px=x+u*160*s+sin(u*14)*30*s,py=y-u*260*s,f=sin(u*60)
 c.save();c.globalAlpha=1-u*.6;c.translate(px,py);c.scale(s,s);for(const d of [-1,1]){c.beginPath();c.ellipse(d*16,0,18,12*(.4+.6*Math.abs(f)),d*.5,0,7);c.fillStyle='#d8ccb4';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
 c.beginPath();c.ellipse(0,0,5,12,0,0,7);c.fillStyle='#6a5a4a';c.fill();c.stroke();c.restore()}
// parcel mountain (layer-1 depot coords), centre x, base y
function parcelMountain(c,x,y,t){const rows=[[7,150],[6,140],[5,130],[4,124],[3,116],[2,110]]
 let yy=y;rows.forEach(([n,w],r)=>{const tot=n*w*.92;for(let k=0;k<n;k++){const px=x-tot/2+w*.46+k*w*.92+((k*37+r*11)%20)-10,h=w*.66+((k*13+r*7)%3)*8
  DE.parcel(c,px,yy,w,h,((k*29+r*17)%7-3)*.012)}yy-=w*.62})}
// question text (two lines, bottom third, over his legs — face stays free)
function question(c,t){if(t<B.q-.05||t>B.t1)return;const a=E((t-B.q+.05)/.3)
 c.save();c.globalAlpha=a*.62;const g=c.createLinearGradient(0,720,0,1080);g.addColorStop(0,'#07040c00');g.addColorStop(1,'#07040c');c.fillStyle=g;c.fillRect(0,720,1920,360);c.restore()
 const p1=E((t-B.q)/.25),p2=E((t-B.q2)/.25)
 fat(c,'Würdest du ganz unten anfangen –',960,872,76,'#ffffff',p1,.85+.15*p1)
 if(t>B.q2-.05)fat(c,'für jemanden, der dich verlassen hat?',960,978,76,'#ffd23a',p2,.85+.15*p2)}
// ================================================================= SUPERMARKT UM DIE ECKE (shopNB)
const cs=SH.shS(SH.CASHIER[1])
function shopPeople(c,t,o:any={}){
 const AIS=o.stare!==undefined?[[1500,1180,1,'neutral'],[1250,1160,0,'curious']]:[[1500,1180,1,'neutral'],[1250,1160,0,'curious'],[1760,1150,1,'neutral']]
 AIS.forEach(([x,y,f,fc]:any,i)=>{const s=SH.shS(y),dx=i===0?mix(0,-160,clamp((t-50.1)/5)):0;customer(c,x+dx,y,560*s,t,i+2,{face:o.stare&&i<2?'surprised':fc,flip:!!f,pose:i===0?'walk':undefined})})
 cashier(c,SH.CASHIER[0],SH.CASHIER[1],560*cs,t,{pose:o.cpose||'idle',face:o.cface||'neutral',flip:o.cflip??false})
 SH.kasseFront(c)
 // scanner items sliding on the belt
 const K=SH.KASSE;for(let k=0;k<3;k++){const u=((t*.45+k/3)%1),x=mix(K.x0+60,K.x1-260,u);c.save();c.beginPath();c.rect(x-24,K.top+2-40,48,40);c.fillStyle=['#e5302a','#ffcf3f','#3e7ab0'][k];c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.restore()}}
// 1 · wide: Thomas (shaved, clean jacket) walks in through the gates towards KASSE 1
add(B.t0,52.3,(c,t,u)=>cam(c,'shopNB',[.8,1320,760],[.9,1180,800],u,'inside',()=>{
  shopPeople(c,t)
  const x=mix(1750,1080,clamp((t-50.1)/2.0)),walk=t<52.1;TH(c,x,1380,560,t,{pose:walk?'walk':'idle',face:'curious',flip:true})
  SH.shopLights(c)}))
// 2 · cash desk two-shot: he asks — cashier looks up: «Du?»
add(52.3,54.15,(c,t,u)=>cam(c,'shopNB',[1.15,900,1000],[1.28,860,990],u,'inside',()=>{
  const up=t>B.du-.1;shopPeople(c,t,{stare:up,cface:up?(t>B.du+.5?'annoyed':'surprised'):'neutral',cpose:up&&t>B.du+.4?'point':'idle'})
  TH(c,1030,1385,560,t,{pose:t<B.du?'shrug':'idle',face:t<B.du?'smile':'worried',flip:true})
  SH.shopLights(c)}))
// 3 · close on the cashier: «Niemals.» + big NIEMALS, shake
add(54.15,55.15,(c,t,u)=>{const hit=t-B.niemals,[sx,sy]=hit>0&&hit<.4?shake(t,16*(1-hit/.4)):[0,0];c.save();c.translate(sx,sy)
 cam(c,'shopNB',[1.85,560,860],[1.98,540,850],u,'inside',()=>{shopPeople(c,t,{stare:true,cface:'annoyed',cpose:t>B.niemals?'point':'idle',cflip:false});SH.shopLights(c)})
 c.restore();kwI(c,t,B.niemals,55.15,'NIEMALS!',1240,860,150,'#ff6b5a','#e5302a')})
// ================================================================= ZWEITER LADEN, WEITER WEG (longStreetNB)
// 4 · tiny Thomas + Wurst on the long street towards the «2 KM · FRISCHMARKT» sign
add(55.15,56.85,(c,t,u)=>{c.fillStyle=LS.lsSkyTop('day');c.fillRect(0,0,1920,1080)
 cam(c,LS.longStreetKind('day'),[.95,1320,870],[1.2,1500,960],u,'fresh',()=>{
  const [ox,oy,oh]=LS.walkPos(mix(.62,.7,u),-1.08);customer(c,ox,oy,oh,t+2,3,{face:'neutral',flip:true,pose:'walk'});LS.lsOver(c,LS.walkD(mix(.62,.7,u)),-1,'day')
  const wu=mix(.86,.95,u),[x,y,h]=LS.walkPos(wu);TH(c,x,y,h*1.0,t,{pose:'walk',face:'think'})
  const [wx,wy,wh]=LS.walkPos(wu+.01,.9);WU(c,wx,wy,wh*.28,t,{pose:'walk',face:'happy'})
  LS.lsOver(c,LS.walkD(wu),1,'day')})
 kwPill(c,t,B.zweiter+.05,56.8,'LADEN NR. 2',1380,250,56,'#2f8a4a')})
// ================================================================= FRISCHMARKT VON AUSSEN (storefrontNB)
const DOORC=(t)=>E(clamp((t-B.tuer-.05)/.35))
function storeShot(c,t,a,b,u,o:any={}){const cl=DOORC(t)
 return cam(c,'storefrontNB',a,b,u,'fresh',()=>{
  // two customers peek through the window (gossip)
  c.save();c.beginPath();c.rect(SF.W1.x0,SF.W1.y0,SF.W1.x1-SF.W1.x0,SF.W1.y1-SF.W1.y0);c.clip()
  SF.PEEK.forEach(([x,y],i)=>customer(c,x+(i?-1:1)*12*sin(t*1.3+i),y,560*.7,t+i,i===0?1:4,{face:t>B.wir?'curious':'neutral',flip:i===1}));c.restore()
  SF.windowGlass(c,1);SF.helpPoster(c,o.drop||0)
  // manager in the doorway (steps back when the door shuts)
  const [mx,my]=SF.DOORWAY,back=E(clamp((t-B.tuer-.1)/.5));c.save();c.globalAlpha=1-back*.55
  manager(c,mx+back*40,my-back*14,560*SF.sfS(my)*(1-back*.08),t,{pose:t>B.wir&&t<B.tuer?'point':'idle',face:t>B.wir?'smug':'neutral',flip:true});c.restore()
  SF.storeDoors(c,cl)
  if(cl>=1){const sw=sin((t-B.tuer-.4)*9)*.12*Math.exp(-(t-B.tuer-.4)*2.5);c.save();c.translate(SF.DOOR.x0+250,SF.DOOR.top+120);c.rotate(sw);c.lineWidth=3;c.strokeStyle=INK;c.beginPath();c.moveTo(-50,0);c.lineTo(0,-50);c.lineTo(50,0);c.stroke()
   c.beginPath();c.roundRect(-150,0,300,70,10);c.fillStyle='#e5302a';c.fill();c.lineWidth=5;c.stroke();c.font='900 30px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('GESCHLOSSEN',0,36);c.restore()}
  const [tx,ty]=SF.THOMAS,th=560*SF.sfS(ty)
  TH(c,tx,ty,th,t,{pose:o.tpose?o.tpose(t):'idle',face:o.tface?o.tface(t):'worried',flip:o.tflip??false})
  const [wx,wy]=SF.WURST;WU(c,wx,wy,th*.28,t,{pose:o.wbark&&t>o.wbark&&t<o.wbark+.8?'bark':'idle',face:o.wbark&&t>o.wbark&&t<o.wbark+.8?'bark':(o.wface||'listening'),flip:true})
  SF.storeLights(c)})}
// 5 · wide: manager in the door «Wir haben von dir gehört.» — the ladies behind the glass stare
add(56.85,58.3,(c,t,u)=>storeShot(c,t,[.92,1300,850],[1.02,1260,880],u,{tpose:(t)=>t<B.wir+.3?'shrug':'idle',tface:(t)=>t<B.wir?'smile':'worried'}))
// 6 · closer: «Und die Tür geht zu.» — glass leaves slam, shake, sign swings, Wurst barks
add(58.3,59.8,(c,t,u)=>{const hit=t-B.tuer-.4,[sx,sy]=hit>0&&hit<.35?shake(t,12*(1-hit/.35)):[0,0];c.save();c.translate(sx,sy)
 storeShot(c,t,[1.3,1300,1000],[1.42,1290,1010],u,{tface:(t)=>t>B.tuer+.35?'shocked':'worried',wbark:B.tuer+.6});c.restore()})
// 7 · «Irgendwas stimmt mit diesem Leben nicht.» — he turns to us; behind him the «AUSHILFE GESUCHT» poster is pulled away
add(59.8,62.0,(c,t,u)=>storeShot(c,t,[1.42,1250,1010],[1.58,1240,1040],u,{drop:clamp((t-60.5)/.7),tpose:(t)=>t>B.leben-.2?'shrug':'idle',
  tface:(t)=>t<B.leben-.2?'think':'sad',wface:'sleepy'}))
// ================================================================= KURIERDIENST AM STADTRAND (depotNB)
function depotBase(c,t,o:any={}){
 DE.conveyorParcels(c,t)
 // two couriers load their bikes at the back right
 for(const [x,y,L,i] of (o.none?[]:o.two?[[2120,1260,CO1,0],[2300,1300,CO2,1]]:[[2120,1260,CO1,0]]) as any[]){const s=dpS(y);shadow(c,x,y,130*s);person(c,x,y,610*s,t+i,{pose:'idle',face:o.stare?'curious':'neutral',flip:true},L)
  const lift=.5+.5*sin(t*2.2+i*2);DE.parcel(c,x-80*s,y-(180+lift*80)*s,120*s,90*s,.05*sin(t*3+i))}}
// 8 · wide establishing: Thomas walks in from the bright yard, hall busy
add(62.0,64.0,(c,t,u)=>{c.fillStyle='#6f86a6';c.fillRect(0,0,1920,1080);cam(c,'depotNB',[.86,1300,820],[.94,1340,850],u,'inside',()=>{
  depotBase(c,t,{two:true})
  const k=clamp((t-62)/1.9),y=mix(1170,1400,k),s=dpS(y),x=mix(1460,1280,k);TH(c,x,y,640*s,t,{pose:'walk',face:'curious'})
  WU(c,x+150*s,y+10,180*s,t,{pose:'walk',face:'happy',flip:false})
  shadow(c,DE.BOSS[0],DE.BOSS[1],150);boss(c,DE.BOSS[0],DE.BOSS[1],650,t,{face:'neutral',flip:true})})})
// boss + Thomas two-shot geometry
const TX=1280,TY=1440,BX=DE.BOSS[0],BY=DE.BOSS[1]
function twoShot(c,t,o:any={}){depotBase(c,t,{stare:o.stare,none:o.noCo})
 DE.parcel(c,1880,DE.DESK.y-170,150,110,0,'')
 shadow(c,BX,BY,150);boss(c,BX,BY,650,t,{pose:o.bpose||'idle',face:o.bface||'neutral',flip:o.bflip??true})
 TH(c,TX,TY,640,t,{pose:o.tpose||'idle',face:o.tface||'worried'})
 WU(c,TX-210,TY,180,t,{pose:o.wpose||'idle',face:o.wface||'listening'})
 o.extra&&o.extra()}
// 9 · «Der Chef schaut dich an wie einen Unfall.» — tyre screech, warning sign pops next to Thomas
add(64.0,66.15,(c,t,u)=>cam(c,'depotNB',[1.2,1520,1000],[1.3,1560,1010],u,'inside',()=>twoShot(c,t,{
  bface:t<B.unfall-.6?'neutral':t<B.unfall+.4?'shocked':'worried',tface:'smile',stare:t>B.unfall-.5,
  extra:()=>warnSign(c,TX-330,TY-470,.9,(t-B.unfall+.3)/1.4)})))
// 10 · Thomas pleads: «Bitte bezahlen Sie mich jeden Tag. Ich brauche das Geld wirklich.» — empty pockets, a moth flies out
add(66.15,69.6,(c,t,u)=>cam(c,'depotNB',[1.3,1380,1010],[1.4,1360,1020],u,'inside',()=>{twoShot(c,t,{noCo:true,bface:'annoyed',
  tpose:t<B.geld-.1?'idle':'shrug',tface:t<B.geld-.1?'worried':'sad',wface:t>B.geld?'sad':'listening'})
  pockets(c,TX,TY,640,clamp((t-B.geld+.1)/.2));moth(c,TX+70,TY-230,1,(t-B.geld-.2)/1.3)}))
// 11 · «Ein Tag Probe. Dann sehen wir.» — boss raises the finger, «1 TAG PROBE»
add(69.6,72.6,(c,t,u)=>{cam(c,'depotNB',[1.12,1480,990],[1.2,1440,1000],u,'inside',()=>twoShot(c,t,{
  bpose:t<B.dann?'point':'shrug',bface:t<B.dann?'annoyed':'think',tface:t>B.probe?'happy':'worried',wpose:t>B.probe+.3&&t<B.probe+1.1?'bark':'idle',wface:t>B.probe+.3&&t<B.probe+1.1?'bark':'happy'}))
 kwPill(c,t,B.probe,72.5,'1 TAG PROBE',1180,250,70,'#2a4a8a')})
// 12 · close on the boss: «Und noch was: Verlierst du ein einziges Paket – bist du raus.» → 1 PAKET WEG = RAUS
add(72.6,76.6,(c,t,u)=>{const hit=t-B.paket-.3,[sx,sy]=hit>0&&hit<.4?shake(t,14*(1-hit/.4)):[0,0];c.save();c.translate(sx,sy)
 cam(c,'depotNB',[1.75,1950,900],[1.95,1960,890],u,'inside',()=>{twoShot(c,t,{bpose:t>B.verl?'point':'idle',bflip:!(t>B.raus-.1),bface:t<B.verl?'neutral':'annoyed',tface:'scared'})
  if(t>B.verl-.2)light(c,1880,DE.DESK.y-230,180,'#fff2b0',.6*E(clamp((t-B.verl+.2)/.3)))},{post:()=>vignette(c,.35*E(clamp((t-B.noch)/.6)))})
 c.restore()
 kwI(c,t,B.paket+.3,76.6,'1 PAKET WEG = RAUS',960,930,118,'#ffffff','#ffd23a')})
// ================================================================= FRAGE 1 (76.7 → 81.0, music pause 80.06–81.06)
add(76.6,B.t1,(c,t,u)=>{cam(c,'depotNB',[1.0,1300,940],[1.32,1290,1000],u,'inside',()=>{
  depotBase(c,t,{none:true});parcelMountain(c,1300,1180,t)
  TH(c,1300,1440,640,t,{pose:'idle',face:t<79?'think':'sad'})
  WU(c,1520,1440,180,t,{pose:'idle',face:t<78.8?'listening':'sad',flip:true})},{lin:true,post:()=>vignette(c,.3)})
 question(c,t)})
// ---------------------------------------------------------------- part
export const part={t0:B.t0,t1:B.t1,draw(c,t){let s=S[0];for(const q of S)if(t>=q.t0)s=q;const u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()}}
export const BEATS=B
