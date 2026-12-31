// epNB/e3 · P1 (0 → 46.2 s): HOOK in the championship hall (spots switch on «Flutlicht», wide stage, host opens the envelope,
// Lena nervous at station 8) → a man in a leather jacket stands up in the audience: camera on Kralle's gold chain, he walks up the
// aisle to the stage, row after row turns around; plate «AM ENDE: WER BEKOMMT DIE 100.000 €?» → white flash + static «WAS BISHER
// GESCHAH» (4 sepia images: Thomas t2 changed at the wardrobe, Lena back at the kitchen table, Kralle in the door + «200.000 €» /
// «BIS FREITAG», facade of Haus 12 «WOHNUNG WEG») → flash back into the present: kitchen (clean, evening): Lena sits down opposite,
// pushes the note over «Ich helfe dir. Ein letztes Mal.» → the shopping list unrolls to the floor and beyond, Thomas gulps → list
// insert, icons pop: Messer · Pfannen · Töpfe · Gewürze → «Du kochst?» → «Ich hatte ein Restaurant…» → cold flashback: «RESTAURANT
// LENA ★» shutter comes down, «GESCHLOSSEN» → kitchen: «Jetzt verstehst du, warum sie so geworden ist.» HUD global (lead).
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {man,crowdP} from '../../../epMIL/people'
import {THOMAS,LENA,person,withSpec} from '../../chars'
import {kralle} from '../../cast'
import * as HA from '../../loc/hallNB'
import * as KI from '../../loc/flatNB_kitchen'
import * as BD from '../../loc/bedroomNB'
import * as DO from '../../loc/doorNB'
import * as FA from '../../loc/houseFacadeNB'
import * as CI from '../../loc/cityRainNB'
import {kwPill,sparkle} from '../../t2/props_n2'
import {kwI,guy,sideP,vignette,tint} from '../../t1/nb1kit'
const INK='#211424',F='Montserrat, sans-serif',E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 eine:W('Eine',1), der:W('Der',3), oeffnet:W('öffnet',3), und:W('Und',5), geht:W('geht',6), da:W('Da',7), leder:W('Lederjacke',8), auf:W('auf',9),
 geht2:W('geht',10), was:W('Was',12), du:W('Du',13.5), du2:W('Du',15), lena:W('Und',16.5), doch:W('Doch',18), zwei:W('200',19.5), bis:W('Bis',21),
 sonst:W('Sonst',22), weg:W('weg',23), setzt:W('Lena',23.6), schiebt:W('Sie',26), ich:W('Ich',27.5), letztes:W('Ein',28.8), kauf:W('Kauf',30.5),
 liste:W('Liste',31), messer:W('Messer',32.5), pfannen:W('Pfannen',33.5), toepfe:W('Töpfe',34), gew:W('Gewürze',35), kochst:W('Du',35.8),
 hatte:W('Ich',37), rest:W('Restaurant',37.5), mit:W('Mit',39), wer:W('Wer',40.5), casino:W('Casino',42), jetzt:W('Jetzt',43.8), t1:46.2}
const SHUT=B.wer+.35,STAMP=B.casino+.1
// ---------------------------------------------------------------- helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const PG=(c,f,l,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK,wt='900',mw?:number)=>{c.save();c.font=wt+' '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y,mw)}c.fillStyle=f;c.fillText(s,x,y,mw);c.restore()}
type Cam=[number,number,number]
function cam(c,kind,a:Cam,b:Cam,u,Lk,mid,post?,pre?,blur=0){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),blur);lookBg(c,Lk);pre&&pre(v);v.mid(()=>mid(v));v.front();lookChars(c,Lk);post&&post(v);return v}
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const talk=(t,a,b)=>t>a&&t<b&&1?'talk':null
// white noise
function staticNoise(c,t,a){if(a<=0)return;c.save();let s=Math.floor(t*30)*7919+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647}
 c.globalAlpha=a*.85;c.fillStyle='#d8d8de';c.fillRect(0,0,1920,1080);for(let i=0;i<2600;i++){const g=Math.floor(rnd()*255);c.fillStyle='rgb('+g+','+g+','+g+')';c.fillRect(rnd()*1920,rnd()*1080,6+rnd()*18,3+rnd()*5)}
 c.globalAlpha=a*.4;for(let y=0;y<1080;y+=6){c.fillStyle=(y/6)%2?'#000':'#fff';c.fillRect(0,y,1920,2)}c.restore()}
// sepia recap grade + tag bottom-right
function oldFilm(c,t){c.save();c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.globalAlpha=.6;c.fillRect(0,0,1920,1080);c.restore()
 tint(c,'#f0d2a0',.45);vignette(c,.55,'#1a0e06')
 c.save();let s=Math.floor(t*24)*104729+7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};c.globalAlpha=.18;for(let i=0;i<260;i++){c.fillStyle=rnd()<.5?'#000':'#fff';c.fillRect(rnd()*1920,rnd()*1080,2+rnd()*3,2+rnd()*3)}
 c.globalAlpha=.25;c.fillStyle='#000';c.fillRect(rnd()*1920,0,2,1080);c.restore()
 c.save();c.translate(1620,1010);c.rotate(-.02);R(c,-230,-36,460,72,'rgba(20,12,6,.75)',5,20);TX(c,'⟲ WAS BISHER GESCHAH',0,2,32,'#ffe2a0',0);c.restore()}
// cold, desaturated flashback grade
function cold(c,t){c.save();c.globalCompositeOperation='saturation';c.globalAlpha=.75;c.fillStyle='#808080';c.fillRect(0,0,1920,1080)
 c.globalCompositeOperation='multiply';c.globalAlpha=.5;c.fillStyle='#8fa6cc';c.fillRect(0,0,1920,1080)
 c.globalCompositeOperation='source-over';c.globalAlpha=.05+.04*sin(t*61);c.fillStyle='#ffffff';c.fillRect(0,0,1920,1080)
 c.globalAlpha=.25;for(let k=0;k<3;k++){const x=((t*977+k*613)%1920);c.fillStyle='#ffffff';c.fillRect(x,0,2,1080)}c.restore();vignette(c,.65,'#05070f')
 c.save();c.translate(1640,1010);R(c,-200,-34,400,68,'rgba(6,10,24,.75)',5,20);TX(c,'⟲ FRÜHER',0,2,32,'#cfe0ff',0);c.restore()}
// two-line plate (screen space)
function plate2(c,t,t0,t1,l1,l2,y=930){if(t<t0||t>t1)return;const a=E((t-t0)/.2)*(1-E((t-t1+.25)/.25)),b=1+.08*Math.exp(-(t-t0)*7)*sin((t-t0)*26)
 c.save();c.globalAlpha=a;c.translate(960,y);c.scale(b,b);c.font='900 italic 66px '+F;const w=Math.max(c.measureText(l2).width+90,600)
 R(c,-w/2,-92,w,170,'rgba(16,10,28,.86)',7,30);c.beginPath();c.roundRect(-w/2+7,-85,w-14,156,24);c.lineWidth=3;c.strokeStyle='#ffd84a';c.stroke()
 TX(c,l1,0,-46,40,'#ffd84a',0,'900 italic');TX(c,l2,0,20,66,'#ffffff','#130f1b','900 italic');c.restore()}

// ================================================================ people (core models only)
const TR=(col)=>({c:col,w:1.15,flare:.85})
const COOK=(kind,hair,skin?)=>({kind,patch:{hair,shirt:'#f6f4ee',shirtDark:'#dedad0',pants:'#22222a',shoes:'#1e1e1e',...(skin?{skin}:{})},buttons:'#2a2a30',toque:true,trousers:{c:'#22222a',w:1.12,flare:.8}})
const COOKS=[COOK('mum','#c8a040'),COOK('astro2','#2a2020'),COOK('keeper','#a84a2a'),COOK('mum','#3a2a20','#e8c09a'),COOK('astro2','#b8642d'),COOK('keeper','#e0c070'),COOK('mum','#6a3a22'),COOK('astro2','#5a3a22','#f4d2b4'),null,COOK('keeper','#2a2020','#e0b890')]
function lena(c,x,y,h,t,o,Lk='chef'){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,(LENA as any)[Lk])}
function host(c,x,y,h,t,o){shadow(c,x,y,h*.24);withSpec('official',{hat:'none',shirt:'#f4e8c8',shirtDark:'#dccca8',pants:'#e4d8bc'},()=>man(c,'official',x,y,h,t,{...o,trousers:TR('#d8ccb0')}))}
const JURYK=[['official',{hat:'none'}],['drafter',{}],['keeper',{shirt:'#7a3a8a',shirtDark:'#5e2a6e'}]]
function juror(c,k,x,y,h,t,o){const [kind,patch]:any=JURYK[k];withSpec(kind,patch,()=>man(c,kind,x,y,h,t,{...o,trousers:TR('#2a2a34')}))}
// hall audience with an aisle (x AISLE) and Kralle's empty seat; rows turn towards Kralle at TURN[row]
const AISLE=1060,KSEAT=[862,1415]
const TURN=[B.geht2+.55,B.geht2+.05,B.auf+.1]
function aud(c,t,row,kx=-1e9,o:any={}){const R0=HA.AUD[row],sp=R0.h*.42;let i=row*37
 for(let x=R0.x0+(row%2)*sp*.5;x<R0.x1;x+=sp,i++){const h=R0.h,xx=x+((i*31)%40-20)*h/300
  if(Math.abs(xx-AISLE)<70)continue;if(row===1&&Math.abs(xx-KSEAT[0])<60&&o.kEmpty)continue;if(row===2&&Math.abs(xx-KSEAT[0]-30)<80&&o.kEmpty)continue
  const tu=t-(TURN[row]+((i*13)%5)*.06),turned=o.turn&&tu>0,j=turned&&tu<.3?sin(tu/.3*PI)*h*.05:0
  const face=turned?['surprised','shocked','scared','surprised'][i%4]:['curious','smile','neutral','curious'][i%4]
  crowdP(c,xx,R0.y-j,h,t+i*.3,i,{face,flip:turned?kx<xx:undefined,pose:o.clap?(((t*5.5+i*.37)%1)<.5?'wave':'idle'):undefined})}}
// whole hall: host, cooks, jury, audience; o.kralle(row) draws Kralle into the right depth
function hallPeople(c,t,o:any={}){const ST=HA.STATIONS,sh=o.shock&&t>o.shock
 if(o.host!==false){const s=HA.hallS(800),x=2110-150,h=640*s;host(c,x,800,h,t,{pose:o.hostPose||'point',face:o.hostFace||'talk',flip:true});o.envelope&&o.envelope(x,800,h)}
 for(const row of [0,1]){ST.forEach((S2,i)=>{if(S2.row!==row)return;const h=640*S2.s
   if(i===HA.LENA_ST)lena(c,S2.x,S2.y,h,t,{pose:'idle',face:sh?'shocked':o.lenaFace||'worried'})
   else{shadow(c,S2.x,S2.y,h*.2);person(c,S2.x,S2.y,h,t+i,{pose:'idle',face:sh?(i%2?'shocked':'surprised'):['neutral','worried','smile','neutral','curious'][i%5]},COOKS[i] as any)}})
  HA.hallStations(c,t,row)}
 HA.JURY.forEach(([x,y],k)=>{const jt=o.shock?t>o.shock-.4:false;juror(c,k,x,y,HA.JURYH,t+k,{pose:'idle',face:jt?['shocked','surprised','shocked'][k]:['neutral','think','curious'][k],flip:jt})});HA.juryFront(c,t)
 for(const r of [0,1,2]){o.kralle&&o.kralle(r);aud(c,t,r,o.kx??-1e9,o)}}
// envelope prop (gold), open 0..1 flap, card 0..1 slides out (back side «?» to the camera)
function envelope(c,x,y,s,open,card,t){c.save();c.translate(x,y);c.rotate(-.08+.02*sin(t*5));c.scale(s,s);c.lineJoin='round'
 if(card>0){const cy=-40*E(card);R(c,-62,cy-58,124,84,'#fffaf0',4,4);TX(c,'?',0,cy-18,54,'#c0262e',0)}
 R(c,-80,-50,160,100,'#e8b030',5,6);PG(c,'#d49a20',4,-80,50,0,0,80,50)
 const f=1-2*E(open);PG(c,'#f0c040',4,-80,-50,80,-50,0,-50+50*f);O(c,0,-50+44*f,12,12,'#c0262e',3);c.restore()}

// ================================================================ 1 · HOOK — hall
const HALL='hallNB'
// H1 · «Flutlicht.» the spots switch on one after another, tilt down from the truss
add(0,B.eine-.04,(c,t,u)=>{cam(c,HALL,[1.25,1300,520],[1.12,1300,640],u,'inside',(v)=>{HA.hallBeams(c,t,clamp(t/.9));hallPeople(c,t,{lenaFace:'neutral'})},()=>{
  const n=t<.05?0:t<.35?1:t<.7?2:3;c.save();c.globalAlpha=.62-n*.2;c.fillStyle='#05030c';c.fillRect(0,0,1920,1080);c.restore()
  for(let k=0;k<n;k++){const sx=[700,1240,960][k];light(c,sx,120,420,'#fff2c8',.25)}})
 kwI(c,t,.05,B.eine,'FLUTLICHT.',960,860,120,'#ffffff','#ffe9a0')})
// H2 · «Eine riesige Bühne.» wide crane over the whole hall
add(B.eine-.04,B.der-.04,(c,t,u)=>{cam(c,HALL,[.95,1300,880],[1.02,1300,780],u,'inside',(v)=>{HA.hallBeams(c,t,1);hallPeople(c,t,{lenaFace:'neutral'})})})
// H3 · «Der Moderator öffnet den Umschlag.» close on the host at the podium, envelope opens
const envAt=(t)=>(x,y,h)=>{const hx=x-.33*h,hy=y-.64*h;envelope(c0,hx,hy,h/520,(t-B.oeffnet)/.45,(t-B.oeffnet-.6)/.6,t)}
let c0:any=null
add(B.der-.04,B.und-.04,(c,t,u)=>{c0=c;cam(c,HALL,[2.2,1900,720],[2.45,1910,705],u,'inside',(v)=>{HA.hallBeams(c,t,.9);light(c,1960,640,260,'#fff2c8',.3)
  hallPeople(c,t,{hostPose:'phone',hostFace:t<B.oeffnet?'smile':'sly',envelope:envAt(t)})})})
// H4a · «Und der erste Platz …» tighter on the host, the card comes out, drum-roll tremble
add(B.und-.04,B.geht,(c,t,u)=>{c0=c;const [sx,sy]=shake(t,3);c.save();c.translate(sx,sy)
 cam(c,HALL,[2.9,1925,700],[3.1,1925,690],u,'inside',(v)=>{HA.hallBeams(c,t,.9);light(c,1960,640,260,'#fff2c8',.35);hallPeople(c,t,{hostPose:'phone',hostFace:'talk',envelope:envAt(t)})})
 c.restore();kwI(c,t,B.und,B.da,'UND DER ERSTE PLATZ GEHT AN …',960,940,84,'#ffd84a','#ff9a00')})
// H4b · «… geht an …» Lena at her station, nervous; the cooks around her hold their breath
add(B.geht,B.da-.04,(c,t,u)=>{const S8=HA.STATIONS[HA.LENA_ST];cam(c,HALL,[2.3,S8.x-40,S8.y-150],[2.5,S8.x-20,S8.y-160],u,'inside',(v)=>{HA.hallBeams(c,t,.9);light(c,S8.x,S8.y-200,200,'#fff2c8',.3);hallPeople(c,t,{lenaFace:1?'worried':'scared'})})
 kwI(c,t,B.und,B.da,'UND DER ERSTE PLATZ GEHT AN …',960,940,84,'#ffd84a','#ff9a00')})
// Kralle in the hall: seated → stands (rise) → walks up the aisle to the stage
const K_UP0=B.leder-.1,K_UP1=B.auf+.25,K_WALK=B.geht2-.3
function kPos(t){const rise=E((t-K_UP0)/(K_UP1-K_UP0)),w=clamp((t-K_WALK)/(B.was-K_WALK+.2))
 if(w<=0)return {x:KSEAT[0],y:KSEAT[1]+150*(1-rise),h:470,walk:false}
 const p1=clamp(w/.25),x=w<.25?mix(KSEAT[0],AISLE,E(p1)):mix(AISLE,1220,(w-.25)/.75),y=w<.25?KSEAT[1]:mix(KSEAT[1],1150,(w-.25)/.75),h=640*HA.hallS(y)*.75
 return {x,y,h:w<.25?470:h,walk:true}}
function hallWithKralle(c,t,o:any={}){const k=kPos(t),ly=k.walk?k.y:KSEAT[1]
 let kr=3;for(let r=2;r>=0;r--)if(HA.AUD[r].y>ly+1)kr=r
 const drawK=()=>kralle(c,k.x,k.y,k.h,t,{pose:k.walk?'walk':'idle',face:k.walk?'smug':'sly'})
 hallPeople(c,t,{...o,kx:k.x,kEmpty:true,turn:true,kralle:(r)=>{if(r===kr)drawK()}})
 if(kr===3)drawK()
 return k}
// H5 · «Da steht im Saal ein Mann in Lederjacke auf» — camera on the gold chain, he rises
add(B.da-.04,B.geht2-.3,(c,t,u)=>{const k=kPos(t),cy=k.y-k.h*.6;cam(c,HALL,[2.0,KSEAT[0]+60,Math.min(1215,KSEAT[1]+150-470*.6+40)],[1.85,KSEAT[0]+60,Math.min(1190,cy+70)],clamp((t-B.da)/(K_UP1-B.da)),'inside',(v)=>{HA.hallBeams(c,t,.6)
  hallWithKralle(c,t,{});if(t>K_UP1-.3)sparkle(c,k.x,cy+k.h*.08,110,(t-K_UP1+.3)/.8);light(c,k.x,cy+40,160,'#ffe080',.35+.15*sin(t*7))})
 plate2(c,t,B.leder-.7,B.was-.1,'AM ENDE:','WER BEKOMMT DIE 100.000 €?')})
// H6 · «und geht direkt auf die Bühne zu.» wide over the audience: he walks up the aisle, row after row turns round
add(B.geht2-.3,B.was,(c,t,u)=>{cam(c,HALL,[1.22,1150,1030],[1.32,1220,975],u,'inside',(v)=>{HA.hallBeams(c,t,1)
  const k=hallWithKralle(c,t,{shock:B.was-1.0});light(c,k.x,k.y-k.h*.6,120,'#ffe080',.3)})
 plate2(c,t,B.leder-.7,B.was-.1,'AM ENDE:','WER BEKOMMT DIE 100.000 €?')})

// ================================================================ 2 · WAS BISHER GESCHAH — 4 sepia images
// R1 · bedroom wardrobe: Thomas, the new man (courier jacket) — «Du bist Thomas. Du hast dich geändert.»
add(B.was,B.lena-.04,(c,t,u)=>{cam(c,BD.bedroomKind('day'),[1.12,900,880],[1.3,820,900],u,'fresh',()=>{BD.bedroomLights(c,.5,t)
  const k=E((t-B.was-.2)/1.4),x=mix(560,700,k);guy(c,x,1400,560,t,{pose:t>B.du2?'wave':k<1?'walk':'idle',face:t>B.du2?'proud':'smile'},THOMAS.t2)
  sparkle(c,x,860,240,(t-B.du2)/.8);sparkle(c,x+60,1000,180,(t-B.du2-.4)/.8)})
 oldFilm(c,t)
 kwI(c,t,B.was,B.du-.05,'WAS BISHER GESCHAH',960,860,120,'#ffffff','#ffe2a0')
 kwI(c,t,B.du,B.du2-.1,'DU BIST THOMAS.',1320,860,96,'#ffffff','#ffe2a0')
 kwI(c,t,B.du2,B.lena,'NEUER MANN',1320,860,120,'#ffd34a','#ff9a00')})
// R2 · kitchen: Lena is back at the table, Wurst barks happily
const SEAT_Y=1335,SEAT_H=560*KI.ksS(1130)
function tableFront(c){const TB=KI.TABLE
 PG(c,'#f6f2ea',6,TB.x0+40,TB.top,TB.x1-40,TB.top,TB.x1,TB.top+40,TB.x0,TB.top+40)
 c.save();c.beginPath();c.moveTo(TB.x0+40,TB.top);c.lineTo(TB.x1-40,TB.top);c.lineTo(TB.x1,TB.top+40);c.lineTo(TB.x0,TB.top+40);c.closePath();c.clip();for(let x=TB.x0-40;x<TB.x1+40;x+=40)R(c,x,TB.top,20,60,'#e5302a66',0);c.restore()
 R(c,TB.x0,TB.top+40,TB.x1-TB.x0,50,'#f6f2ea',5);for(let x=TB.x0;x<TB.x1;x+=40)R(c,x,TB.top+40,20,50,'#e5302a66',0)
 for(const x of [TB.x0+30,TB.x1-30])L(c,'#5a361e',10,x,TB.top+90,x,TB.top+170)}
// person behind the table: feet at SEAT_Y-drop, clipped at the table top (table front drawn afterwards)
function atTable(c,x,t,o,Lk,drop=0,h=SEAT_H){c.save();c.beginPath();c.rect(x-600,0,1200,KI.TABLE.top+8);c.clip();person(c,x,SEAT_Y-drop,h,t,o,Lk);c.restore()}
const LX=2250,TX0=1960
const wurstK=(c,t,x,y,pose,face,flip=true)=>{const h=.28*560*KI.ksS(y);DOG()&&shadow(c,x,y,h*.6);wurst(c,x,y,h,t,{pose,face,flip})}
const WBARK=B.lena+.35
add(B.lena-.04,B.doch-.04,(c,t,u)=>{cam(c,KI.kitchenKind('clean','day'),[1.45,1880,990],[1.6,1940,1000],u,'fresh',()=>{KI.kitchenLights(c,'clean',.35,t)
  atTable(c,LX-40,t,{pose:t>B.lena+.4?'wave':'idle',face:'happy',flip:true},LENA.home);tableFront(c)
  const bk=t>WBARK&&t<WBARK+.8;wurstK(c,t,1720,1300,bk?'bark':'idle',bk&&Math.floor(t*6)%2?'bark':'happy',false)})
 oldFilm(c,t);kwI(c,t,B.lena+.1,B.doch,'LENA IST ZURÜCK',960,300,110,'#ffffff','#ffe2a0')})
// R3 · the flat door opens: Kralle in the stairwell light → «200.000 €» «BIS FREITAG»
const KOPEN=(t)=>E((t-B.doch-.1)/.45)
add(B.doch-.04,B.sonst-.04,(c,t,u)=>{const hit=t>B.zwei,[sx,sy]=hit?shake(t,16*Math.exp(-(t-B.zwei)*4)):[0,0];c.save();c.translate(sx,sy)
 const k=E(u),op=KOPEN(t),v=view2(c,'doorNB',mix(.95,1.25,k),1300,mix(840,800,k));lookBg(c,'inside')
 v.far(()=>{if(op>0)kralle(c,DO.VIS_X,DO.VIS_Y,800,t,{pose:t>B.zwei?'point':'idle',face:'smug',flip:true})})
 DO.doorFront(c,v);v.mid(()=>{DO.doorLeaf(c,op);guy(c,820,1440,640,t,{pose:'idle',face:op>.5?'shocked':'curious'},THOMAS.t2)})
 v.front();lookChars(c,'inside');DO.doorLights(c,v,0,op);c.restore()
 oldFilm(c,t);if(hit)flash(c,(t-B.zwei)/.3)
 kwI(c,t,B.doch,B.zwei-.05,'KRALLE.',1560,860,110,'#ffffff','#ffe2a0')
 kwPill(c,t,B.zwei,B.sonst,'200.000 €',960,780,150,'#e5302a','#ffffff')
 kwI(c,t,B.bis,B.sonst,'BIS FREITAG',960,960,110,'#ffd34a','#ff9a00')})
// R4 · Haus 12 at night, push to the flat window: red cross «SONST IST DIE WOHNUNG WEG»
add(B.sonst-.04,B.setzt,(c,t,u)=>{const k=E(u),w=FA.WIN_FLAT,v=FA.facadeView(c,FA.facadeKind('evening'),mix(1.4,1.9,k),mix(1450,w.cx,k),mix(720,w.cy+40,k));lookBg(c,'evening')
 v.front();lookChars(c,'evening');v.mid(()=>{FA.facadeLights(c,'evening',1,t)
  const xk=E((t-B.weg+.2)/.25);if(xk>0){c.save();c.lineCap='round';for(const [a,b2] of [[[w.x0-30,w.y0-30],[w.x1+30,w.y1+30]],[[w.x1+30,w.y0-30],[w.x0-30,w.y1+30]]]){const ex=mix(a[0],b2[0],xk),ey=mix(a[1],b2[1],xk);L(c,INK,34,a[0],a[1],ex,ey);L(c,'#e5302a',22,a[0],a[1],ex,ey)}c.restore()}})
 oldFilm(c,t);kwI(c,t,B.sonst,B.setzt+.1,'WOHNUNG WEG?',960,880,120,'#ffb0a0','#ff5a4a')})

// ================================================================ 3 · KITCHEN (clean, evening) — Lena, the list
const KK=KI.kitchenKind('clean','evening'),KLk='evening'
const kL=(c,t)=>KI.kitchenLights(c,'clean',.8,t)
function note(c,x,y,s,rot=.12){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-60,-34,120,68,'#fff8c0',4,4);for(let k=0;k<3;k++)L(c,'#3e7ab0',3,-44,-16+k*15,36-k*12,-16+k*15);c.restore()}
// Lena walks in from the stove and sits down behind the table (sit 0..1)
function lenaSit(c,t,o:any={}){const wk=clamp((t-B.setzt)/1.35),sit=E((t-B.setzt-1.35)/.45),x=mix(1380,LX,E(wk))
 if(sit<=0&&x<1830){const y=1190;guy(c,x,y,560*KI.ksS(y),t,{pose:wk<1?'walk':'idle',face:'neutral',flip:false},LENA.home);return}
 const hs=560*KI.ksS(1190);atTable(c,x,t,{pose:sit<1&&wk<1?'walk':o.pose||'idle',face:o.face||'neutral',flip:o.flip??true},LENA.home,mix(1335-1190,0,sit),mix(hs,SEAT_H,sit))}
const thomasSeat=(c,t,o)=>atTable(c,TX0,t,o,THOMAS.t3)
// K1 · «Lena setzt sich dir gegenüber.» wide kitchen, evening; Thomas waits at the table, Lena comes over and sits down
add(B.setzt,B.schiebt-.04,(c,t,u)=>{cam(c,KK,[1.02,1500,860],[1.18,1700,900],u,KLk,()=>{kL(c,t)
  wurstK(c,t,KI.BOWL[0]+60,KI.BOWL[1]+4,'idle','happy',true)
  thomasSeat(c,t,{pose:'idle',face:t<B.setzt+1.4?'curious':'worried'});lenaSit(c,t);tableFront(c)})})
// K2 · «Sie schiebt dir einen Zettel hin.» medium on the table: the note slides over
const NOTE=(t)=>E((t-B.schiebt-.25)/.9)
add(B.schiebt-.04,B.ich-.04,(c,t,u)=>{cam(c,KK,[1.75,2010,1010],[1.85,2040,1020],u,KLk,()=>{kL(c,t)
  thomasSeat(c,t,{pose:'idle',face:'curious'});atTable(c,LX,t,{pose:t<B.schiebt+1.2?'point':'idle',face:'neutral',flip:true},LENA.home);tableFront(c)
  note(c,mix(2180,2030,NOTE(t)),KI.TABLE.top+22,.8,.12-.1*NOTE(t))})})
// K3 · «Ich helfe dir. Ein letztes Mal.» on Lena (Thomas at the left)
add(B.ich-.04,B.kauf-.04,(c,t,u)=>{cam(c,KK,[2.3,2060,1000],[2.45,2080,995],u,KLk,()=>{kL(c,t)
  thomasSeat(c,t,{pose:'idle',face:t<B.letztes?'surprised':'sad'});atTable(c,LX,t,{pose:'idle',face:talk(t,B.ich,B.kauf-.4)||'neutral',flip:true},LENA.home);tableFront(c);note(c,2030,KI.TABLE.top+22,.8,.02)})
 kwI(c,t,B.letztes,B.kauf,'EIN LETZTES MAL.',760,930,88,'#ffffff','#ffe2c0')})
// K4 · «Kauf mir, was auf dieser Liste steht.» he picks the note up — it unrolls over the table edge, down to the floor and beyond
const UNROLL=B.kauf+.55
function list(c,hx,hy,t){const u=clamp((t-UNROLL)/1.0),k=E(u),b=u<1?0:Math.exp(-(t-UNROLL-1.0)*5)*sin((t-UNROLL-1.0)*24)*8
 const drop=mix(0,1400-hy,Math.min(1,k*1.6)),flo=Math.max(0,k*1.6-1)/.6,w=80
 c.save();c.lineJoin='round'
 // floor part (towards the camera, slightly left), drawn first
 if(flo>0){const x0=hx,y0=1400,x1=mix(x0,x0-420,flo),y1=mix(y0,1900,flo);PG(c,'#fffdf0',5,x0-w/2,y0,x0+w/2,y0,x1+w*.9,y1,x1-w*.9,y1)
  c.save();c.globalAlpha=.8;for(let i=1;i<12;i++){const q=i/12;if(q>flo)break;const yy=mix(y0,y1,q/flo*flo),xx=mix(x0,x1,q/flo*flo),ww=mix(w/2,w*.9,q/flo*flo);L(c,'#3e7ab0',3,xx-ww*.7,yy,xx+ww*.5,yy)}c.restore()}
 // hanging part from the hand
 PG(c,'#fffdf0',5,hx-w/2,hy+b,hx+w/2,hy+b,hx+w/2+4*sin(t*3),hy+drop,hx-w/2+4*sin(t*3),hy+drop)
 for(let yy=hy+18;yy<hy+drop-8;yy+=18)L(c,'#3e7ab0',3,hx-w*.36,yy+b*(1-(yy-hy)/400),hx+w*(.15+((yy/18)%3)*.08),yy+b*(1-(yy-hy)/400))
 // roll at the bottom while it falls
 if(u<1&&flo<=0)O(c,hx,hy+drop,w*.55,14,'#fff6d8',4)
 R(c,hx-w/2-10,hy-40,w+20,48,'#fff8c0',5,6);for(let k=0;k<2;k++)L(c,'#3e7ab0',3,hx-w*.4,hy-26+k*14,hx+w*.3,hy-26+k*14);c.restore()}
add(B.kauf-.04,B.messer-.04,(c,t,u)=>{const hit=t>UNROLL+1.2&&t<UNROLL+1.6,[sx,sy]=hit?shake(t,6):[0,0];c.save();c.translate(sx,sy)
 cam(c,KK,[1.3,1820,1060],[1.42,1830,1100],u,KLk,()=>{kL(c,t)
  atTable(c,LX,t,{pose:'idle',face:talk(t,B.kauf,B.messer-.6)||'smug',flip:true},LENA.home)
  const up=t>B.kauf+.45,gulp=t>UNROLL+1.0;thomasSeat(c,t,{pose:up?'phone':'idle',face:gulp?(1?'shocked':'scared'):up?'curious':'neutral'});tableFront(c)
  const hx=TX0+.33*SEAT_H,hy=SEAT_Y-.64*SEAT_H+6
  if(up)list(c,hx,hy,t);else note(c,2030,KI.TABLE.top+22,.8,.02)
  if(gulp){const g=t-UNROLL-1.0;c.save();c.globalAlpha=E(g/.2);O(c,TX0-SEAT_H*.2,SEAT_Y-SEAT_H*.93+g*30,9,14,'#9ad0ff',3);c.restore()}})
 c.restore();if(t>UNROLL+1.0)kwI(c,t,UNROLL+1.05,B.messer,'SCHLUCK.',620,380,90,'#ffffff','#cfe9ff')})
// K5 · list insert: «Messer, Pfannen, Töpfe, Gewürze» — icons pop, the list keeps scrolling (it never ends)
function knifeI(c,s){c.save();c.scale(s,s);c.rotate(-.6);PG(c,'#dfe6ee',5,-10,-70,12,-70,14,30,-4,30);R(c,-12,30,28,56,'#5a3a24',5,6);c.restore()}
function panI(c,s){c.save();c.scale(s,s);O(c,-16,0,52,22,'#2a2a34',5);O(c,-16,-4,40,14,'#4a4a58',0);L(c,INK,14,32,-4,86,-26);L(c,'#5a3a24',8,32,-4,86,-26);c.restore()}
function potI(c,s){c.save();c.scale(s,s);R(c,-50,-30,100,64,'#b8c2cc',5,10);O(c,0,-30,52,10,'#8a949e',4);R(c,-12,-50,24,12,INK,0,4);for(const d of [-1,1])R(c,d*50-(d<0?16:0),-16,16,10,INK,0,3);c.restore()}
function spiceI(c,s){c.save();c.scale(s,s);for(const [dx,col] of [[-34,'#e5302a'],[0,'#e0a83a'],[34,'#4fa05a']]){R(c,dx-15,-30,30,62,'#e8f4f6',4,6);R(c,dx-12,-10,24,40,col,0,4);R(c,dx-16,-44,32,16,'#2a2a34',4,4)}c.restore()}
const ITEMS:any[]=[['Messer',B.messer,knifeI,'× 12'],['Pfannen',B.pfannen,panI,'× 6'],['Töpfe',B.toepfe,potI,'× 8'],['Gewürze',B.gew,spiceI,'× 40']]
add(B.messer-.04,B.kochst-.04,(c,t,u)=>{cam(c,KK,[1.6,1900,1000],[1.7,1920,1010],u,KLk,()=>{kL(c,t);atTable(c,LX,t,{pose:'idle',face:'neutral',flip:true},LENA.home);thomasSeat(c,t,{pose:'phone',face:'shocked'});tableFront(c)},null,null,10)
 c.save();c.fillStyle='rgba(16,10,28,.35)';c.fillRect(0,0,1920,1080);c.restore()
 const scroll=Math.max(0,t-B.gew-.3)*420,x=980,w=900
 c.save();c.translate(x,0);c.rotate(-.025)
 c.save();c.globalAlpha=.35;R(c,-w/2+16,-40,w,1200,'#000',0);c.restore();R(c,-w/2,-40,w,1200,'#fffdf0',6)
 for(let y=60;y<1160;y+=60)L(c,'#c8dcf0',3,-w/2+20,y,w/2-20,y);L(c,'#f0a0a0',3,-w/2+90,-40,-w/2+90,1160)
 c.save();c.beginPath();c.rect(-w/2,-40,w,1200);c.clip();c.translate(0,-scroll)
 TX(c,'EINKAUFSLISTE',0,90,58,'#c0262e',0,'900 italic')
 ITEMS.forEach(([s,t0,ic,n],i)=>{const y=230+i*190,p=t-t0;if(p<0)return;const a=E(p/.12),b=1+.25*Math.exp(-p*7)*sin(p*26)
  c.save();c.globalAlpha=a;c.save();c.translate(-w/2+190,y);c.scale(b,b);ic(c,1.25);c.restore();TX(c,s,30,y,84,'#1e3a6a',0,'900 italic');TX(c,n,w/2-110,y,60,'#c0262e',0,'900 italic');c.restore()})
 const more=['Schneidebrett','Schüsseln','Kellen','Siebe','Reiben','Teller','Gläser','Mehl','Butter','Öl','Zwiebeln','Sahne','…']
 more.forEach((s,i)=>{if(t<B.gew+.3)return;TX(c,'• '+s,((i%2)*40-20),1000+i*70,48,'#1e3a6a',0,'800 italic')})
 c.restore();c.restore()})
// K6 · «Du kochst?» two-shot, Thomas surprised
add(B.kochst-.04,B.hatte-.04,(c,t,u)=>{cam(c,KK,[1.7,2010,1010],[1.8,2000,1000],u,KLk,()=>{kL(c,t)
  wurstK(c,t,KI.BOWL[0]+60,KI.BOWL[1]+4,'idle','listening',true)
  atTable(c,LX,t,{pose:'idle',face:'neutral',flip:true},LENA.home);thomasSeat(c,t,{pose:'point',face:'surprised'});tableFront(c);list(c,TX0+.33*SEAT_H,SEAT_Y-.64*SEAT_H+6,t)})
 kwI(c,t,B.kochst,B.hatte,'DU KOCHST?',960,290,110,'#ffffff','#ffe2c0')})
// K7 · «Ich hatte ein Restaurant, Thomas.» close on Lena, hurt
add(B.hatte-.04,B.mit-.04,(c,t,u)=>{cam(c,KK,[2.6,2150,990],[2.8,2160,985],u,KLk,()=>{kL(c,t)
  thomasSeat(c,t,{pose:'idle',face:'surprised'});atTable(c,LX,t,{pose:'idle',face:talk(t,B.hatte,B.mit-.4)||'sad',flip:true},LENA.home);tableFront(c)},()=>vignette(c,.35))
 kwI(c,t,B.rest,B.mit,'EIN RESTAURANT.',760,930,88,'#ffffff','#ffe2c0')})
// FLASHBACK · «RESTAURANT LENA ★» (screen-space facade, cold grade): the star glows → the shutter comes down, stamp GESCHLOSSEN
function restoFacade(c,t,shut,starOn,stamp){
 // street behind (blurred city at the top edges)
 R(c,-200,-200,2320,1500,'#6a5a4a',0)
 R(c,-200,0,2320,880,'#c89a62',0);for(let y=20;y<880;y+=46)L(c,'#b4884e',3,-200,y,2120,y)
 // sign board + star medallion
 R(c,380,80,1080,170,'#1f4a3e',7,16);R(c,396,96,1048,138,'',3,10);c.save();c.strokeStyle='#e8c060';c.lineWidth=3;c.strokeRect(396,96,1048,138);c.restore()
 TX(c,'RESTAURANT LENA',920,168,96,starOn>0?'#ffd84a':'#8a7a50',INK,'900 italic',1000)
 c.save();c.translate(1620,165);for(let i=0;i<12;i++){c.rotate(PI/6);R(c,-10,-108,20,26,'#e0b030',0)}O(c,0,0,90,90,starOn>0?'#ffd23a':'#8a7a50',6);O(c,0,0,66,66,'#c08a10',4);TX(c,'★',0,4,90,'#fff6b0',0);c.restore()
 if(starOn>0)light(c,1620,165,320,'#ffe9a0',.5*starOn*(.85+.15*sin(t*9)))
 // window with tables inside
 R(c,160,320,860,500,'#3a2a3a',7,8);for(const [x,y] of [[340,700],[600,690],[860,700]]){R(c,x-90,y-10,180,22,'#f4f0ea',4,4);L(c,'#5a3a24',6,x,y+12,x,y+110);O(c,x,y-26,10,16,'#ffcf7a',3);light(c,x,y-40,80,'#ffcf7a',.4*starOn)}
 c.save();c.globalAlpha=.25;PG(c,'#ffffff',0,200,330,380,330,250,810,160,810);c.restore()
 // shutter over the window
 if(shut>0){const y1=mix(320,820,shut);R(c,160,320,860,y1-320,'#8a929c',6,2);for(let y=332;y<y1;y+=26)L(c,'#6a727c',4,166,y,1014,y);R(c,150,y1-16,880,22,'#5a626c',5,4)}
 // door
 R(c,1120,340,300,540,'#5a3a24',7,6);R(c,1150,380,240,260,'#3a2a3a',5,4);O(c,1390,640,10,10,'#e0b55a',3)
 // sidewalk
 R(c,-200,880,2320,400,'#8a8a84',0);for(let x=-200;x<2120;x+=130)L(c,'#77776f',3,x,880,x-60,1280);L(c,INK,6,-200,880,2120,880)
 if(stamp>0){const b=1+.5*Math.exp(-stamp*9),a=E(stamp/.08);c.save();c.globalAlpha=a;c.translate(590,560);c.rotate(-.12);c.scale(b,b);R(c,-330,-70,660,140,'',12,10);c.strokeStyle='#e5302a';c.lineWidth=12;c.strokeRect(-330,-70,660,140);TX(c,'GESCHLOSSEN',0,4,92,'#e5302a',0,'900');c.restore()}}
function flashbackShot(c,t,u,Z0,Z1,cx,cy,mid){const z=mix(Z0,Z1,E(u));c.save();c.translate(960,540);c.scale(z,z);c.translate(-cx,-cy);mid();c.restore()}
// FB1 · «Mit Stern.» the star medallion glows, Lena proud in front of the door
add(B.mit-.04,SHUT-.3,(c,t,u)=>{flashbackShot(c,t,u,1.0,1.12,960,560,()=>{restoFacade(c,t,0,1,0)
  sparkle(c,1620,165,170,((t-B.mit)%1.2)/1.2)
  lena(c,1270,1060,680,t,{pose:'idle',face:'proud'})
  shadow(c,1760,1070,150);sideP(c,'official',1760,1070,700,t,{pose:'idle',face:'neutral',flip:true},{hat:'none',shirt:'#3a3a44',shirtDark:'#2a2a34',pants:'#2a2a34'},'#2a2a34')})
 cold(c,t);kwI(c,t,B.mit,SHUT-.2,'MIT STERN ★',960,880,110,'#ffd84a','#ff9a00')})
// FB2 · «Wer hätte gedacht, dass du auch das im Casino verspielst?» the shutter rattles down, stamp, the star goes dark
add(SHUT-.3,B.jetzt-.04,(c,t,u)=>{const hit=t>STAMP&&t<STAMP+.4,[sx,sy]=hit?shake(t,10):[0,0];c.save();c.translate(sx,sy)
 flashbackShot(c,t,u,1.3,1.42,900,700,()=>{restoFacade(c,t,E((t-SHUT)/1.5),t<STAMP+.4?1:0,t>STAMP?t-STAMP:0)
  lena(c,1270,1060,680,t,{pose:'idle',face:t<STAMP?'worried':'sad'})})
 c.restore();cold(c,t);kwI(c,t,B.casino-.1,B.jetzt,'IM CASINO VERSPIELT',960,930,96,'#ffb0a0','#ff5a4a')})
// K9 · «Jetzt verstehst du, warum sie so geworden ist.» back in the kitchen: Lena looks away, Wurst comes to her chair
add(B.jetzt-.04,B.t1+.01,(c,t,u)=>{cam(c,KK,[1.45,1900,1000],[1.65,1985,1010],u,KLk,()=>{kL(c,t)
  thomasSeat(c,t,{pose:'idle',face:'sad'});atTable(c,LX,t,{pose:'idle',face:'sad',flip:false},LENA.home);tableFront(c);list(c,TX0+.33*SEAT_H,SEAT_Y-.64*SEAT_H+6,t+99)
  const k=E((t-B.jetzt-.2)/1.6),wx=mix(1600,1930,k);wurstK(c,t,wx,1345,k<1?'walk':'idle',k<1?'neutral':'listening',false)},()=>vignette(c,.3))})

export const part={t0:0,t1:B.t1,draw(c,t){
 let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const sh=S[i],u=(sh.t1-sh.t0)>0?(t-sh.t0)/(sh.t1-sh.t0):0
 c.save();sh.draw(c,t,clamp(u));c.restore()
 // white FLASH + white noise into the recap, quick flashes between the recap images, flash back into the present / flashback
 if(t>=B.was-.05&&t<B.was+.45){staticNoise(c,t,1-clamp((t-B.was-.1)/.35));flash(c,(t-B.was+.05)/.4)}
 for(const tc of [B.lena-.04,B.doch-.04,B.sonst-.04])flash(c,(t-tc+.03)/.22)
 if(t>=B.setzt-.05&&t<B.setzt+.35){staticNoise(c,t,.6*(1-clamp((t-B.setzt)/.25)));flash(c,(t-B.setzt+.05)/.35)}
 flash(c,(t-B.mit+.06)/.3);flash(c,(t-B.jetzt+.06)/.3)
}}
export const BEATS=B
