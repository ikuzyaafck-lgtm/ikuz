// epNB/e1 · P6 (311.5 → end ≈ 382.5): the bare living room (bright patches where pictures hung, empty TV bench) → evening, Thomas
// scrolls through the phone → video «VOR 5 JAHREN»: Koch-Meisterschaft, Lena in the white chef jacket with the cup, banner
// «1. PLATZ – 100.000 €», name «LENA», the whole hall claps → zoom to the back row: Kralle (shared cast look) does NOT clap,
// «WER IST DAS?» → «Sie war die Beste…» → «Lena… ich werde mich ändern.» → bedroom: Lena packs, «Das sagst du mir jedes Mal.»,
// takes the suitcase, «Ich gehe.» → front door falls shut → kitchen floor: Thomas alone, Wurst lays her head on his knee
// («EINE GLAUBT DIR SCHON.», paw badge) → QUESTION 3 «Kein Kühlschrank. Kein Geld. Keine Frau. Wo fängst du an?» (+1 s music, moving)
// → CTA over moving action: camera pulls back out of the kitchen window to the night facade of Haus 12, one lit window,
// «TEIL 2 KOMMT BALD» + «ABONNIEREN», last ~1.5 s «FORTSETZUNG FOLGT». The lead adds the global HUD and the final fade.
// Characters only via code: person()/THOMAS.t1/LENA.home/LENA.chef (epNB/chars), kralle (epNB/cast), man()/crowdP (epMIL/people), core wurst.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,darkness} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {shake} from '../../../epMIL/hud'
import {man,crowdP as crowdP0} from '../../../epMIL/people'
import {person,withSpec,THOMAS,LENA} from '../../chars'
import {kralle} from '../../cast'
import {kwI,guy,customer,sitting,suitcase,vignette,tint} from '../../t1/nb1kit'
import {kwPill} from '../../t2/props_n2'
import * as LV from '../../loc/flatNB_living'
import * as KI from '../../loc/flatNB_kitchen'
import * as HA from '../../loc/hallNB'
import * as DO from '../../loc/doorNB'
import * as BD from '../../loc/bedroomNB'
import * as FA from '../../loc/houseFacadeNB'
const INK='#211424',F='Montserrat, sans-serif',SW=1920,SH=1080
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// people.ts man() kinds draw their shins with the current fillStyle → set a trouser tone first (as in epMIL P2)
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
// ---------------------------------------------------------------- beats (final seconds, from the VO)
export const B={
 t0:311.5, keine:W('Keine',313), kein:W('Kein',314.5), nur:W('Nur',316), abend:W('Am',318.4), und:W('Und',320.6), video:W('Video',322),
 fuenf:W('5',323), buehne:W('Sie',324.5), jacke:W('In',326.3), pokal:W('Mit',328), pokalW:W('Pokal',328), erster:W('Erster',329.5), hundert:W('100',331),
 darunter:W('Darunter',332.5), lena:W('Lena',334), saal:W('Und',335), steht:W('steht',336),
 hinten:W('Nur',337.9), mann:W('Ein',340.3), leder:W('Lederjacke',340.5), merkt:W('Merkt',341.9),
 kann:W('Sie',343.4), beste:W('Sie',344.6), warum:W('Warum',345.4), sagst:W('Du',347.9), lenaR:W('Lena',348.9), aendern:W('ich',349.8),
 aus:W('Aus',351.2), leise:W('Und',353.3), gehst:W('Du',354.8), jedes:W('Das',356), jedesE:T.we('Mal',357),
 nimmt:W('Sie',358.3), gehe:W('Ich',359.5), tuer:W('Die',360.9), schloss:W('Schloss',361.6),
 sitzt:W('Du',362.5), da:W('Da',364.6), legt:W('Sie',365.9), knie:W('Knie',367), wedelt:W('wedelt',368), eine:W('Eine',369.4),
 q1:W('Kein',371.1), q2:W('Kein',372.3), q3:W('Keine',373.3), wo:W('Wo',374.4), qe:T.we('an',375), cta:W('Teil',376.2), abo:W('Abonnier',378),
 end:T.end}
const T1=B.end
// ---------------------------------------------------------------- tiny drawing helpers (ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ',mw?:number)=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.2;c.strokeStyle=k;c.strokeText(s,x,y,mw)}c.fillStyle=f;c.fillText(s,x,y,mw);c.restore()}
const NIGHT=(c)=>tint(c,'#5a64a0',.28)            // indoor night: cool ambience, lamps carry the warmth (as in the teaser)
// ---------------------------------------------------------------- camera helper: a→b [Z,fx,fy] eased over u
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=o.lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0)
 if(o.far)v.far(()=>o.far(v));lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// ================================================================ BARE LIVING ROOM (layer-1 overlay, call first inside v.mid)
// covers the wedding photo + side table, draws bright «ghost» rectangles where pictures and the TV hung, an empty TV bench + cable
const TVG={x0:1000,x1:1162,y0:640,y1:742},GHOSTS=[[1030,420,120,160,'p'],[295,395,140,110,'h'],[655,385,170,170,'h'],[1008,640,154,102,'t']]
function bareLiving(c,t,cable=0){
 c.save()
 // wall patch (terracotta + the same dot pattern as the layer)
 R(c,988,374,182,664,'#dc946c',0);c.save();c.beginPath();c.rect(988,374,182,664);c.clip();c.fillStyle='#e8a880'
 for(let y=LV.CEIL+50;y<LV.WALLBASE-60;y+=80)for(let x=1010+((y/80)%2)*40;x<1180;x+=80){c.beginPath();c.ellipse(x,y,6,9,0,0,7);c.fill()}c.restore()
 L(c,'#f6ecdc',10,988,LV.CEIL+70,1170,LV.CEIL+70)
 R(c,988,LV.WALLBASE-40,182,42,'#f4ead8',0);L(c,INK,5,988,LV.WALLBASE-40,1170,LV.WALLBASE-40);L(c,INK,5,988,LV.WALLBASE+2,1170,LV.WALLBASE+2)
 R(c,988,LV.WALLBASE+3,182,60,'#a3632f',0);c.save();c.globalAlpha=.25;R(c,988,LV.WALLBASE+3,182,24,'#3a1a10',0);c.restore()
 for(const [x,y,w,h] of [[1262,612,126,92],[1536,464,98,98],[2614,414,112,102]])R(c,x,y,w,h,'#dc946c',0)   // shelf / bookcase frames gone
 R(c,1262,700,126,18,'#8a5432',5,3);R(c,1536,560,98,18,'#8a5432',5,3)
 R(c,1170,920,90,170,'#6a3e98',6,26)                                   // sofa armrest again (the side table overlapped it)
 // bright ghosts with a nail hole + a faint dust rim
 for(const [x,y,w,h,k] of GHOSTS as any){R(c,x,y,w,h,k==='h'?'#c4dcc2':'#f2b896',0);c.save();c.globalAlpha=.35;R(c,x,y,w,h,'',3);c.restore()
  if(k!=='t')O(c,x+w/2,y-6,4,4,'#3a2a20',0)}
 for(const [hx,hy] of [[TVG.x0+20,TVG.y0+18],[TVG.x1-20,TVG.y0+18],[TVG.x0+20,TVG.y1-18],[TVG.x1-20,TVG.y1-18]])O(c,hx,hy,4,4,'#3a2a20',0)
 // dangling TV cable (swings) + plug
 const sw=sin(t*2.2)*10*(1+cable*2.5)
 c.beginPath();c.moveTo(1081,TVG.y1-6);c.quadraticCurveTo(1081+sw*.5,860,1081+sw,950);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=3.5;c.strokeStyle='#e8e2d4';c.stroke()
 R(c,1081+sw-9,948,18,24,'#f4f0ea',4,4);L(c,INK,3,1081+sw-4,972,1081+sw-4,984);L(c,INK,3,1081+sw+4,972,1081+sw+4,984)
 // empty TV bench (low, wooden, two drawers, a clean rectangle in the dust where the TV stood)
 R(c,996,986,166,104,'#8a5432',6,6);R(c,1006,1030,70,48,'#7a4a2a',4,4);R(c,1084,1030,70,48,'#7a4a2a',4,4);O(c,1041,1054,5,5,'#e0b55a',2);O(c,1119,1054,5,5,'#e0b55a',2)
 L(c,INK,6,1008,1090,1004,1112);L(c,INK,6,1150,1090,1154,1112)
 c.globalAlpha=.55;R(c,1010,994,138,14,'#c8a27a',0);c.globalAlpha=1;R(c,1030,995,98,10,'#8a5432',2)
 c.restore()}
// sunny day light passes for the living room (window shafts + dust motes)
function dayLight(c,t,a=1){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.16*a;c.fillStyle='#fff2c8'
 c.beginPath();c.moveTo(1990,430);c.lineTo(2370,430);c.lineTo(1800,1400);c.lineTo(1150,1400);c.closePath();c.fill();c.restore()
 for(let k=0;k<12;k++){const u=((t*.05+k*.083)%1),x=1500+((k*173)%600)+sin(t+k)*30,y=600+u*600;light(c,x,y,8,'#fff6d8',.35*sin(u*PI)*a)}}
// phone glow on a person (layer coords)
const phoneGlow=(c,x,y,a=1)=>{light(c,x,y,160,'#9fd0ff',.35*a);light(c,x,y,40,'#e8f6ff',.5*a)}
// ================================================================ HALL VIDEO (the whole 1920×1080 frame of the championship video)
const TR=(col)=>({c:col,w:1.15,flare:.85})
const COOK=(kind,hair,skin?)=>({kind,patch:{hair,shirt:'#f6f4ee',shirtDark:'#dedad0',pants:'#22222a',shoes:'#1e1e1e',...(skin?{skin}:{})},buttons:'#2a2a30',toque:true,trousers:{c:'#22222a',w:1.12,flare:.8}})
const COOKS=[COOK('mum','#c8a040'),COOK('astro2','#2a2020'),COOK('keeper','#a84a2a'),COOK('mum','#3a2a20','#e8c09a'),COOK('astro2','#b8642d'),COOK('keeper','#e0c070'),COOK('mum','#6a3a22'),COOK('astro2','#5a3a22','#f4d2b4'),null,COOK('keeper','#2a2020','#e0b890')]
function host(c,x,y,h,t,o){shadow(c,x,y,h*.24);withSpec('official',{hat:'none',shirt:'#f4e8c8',shirtDark:'#dccca8',pants:'#e4d8bc'},()=>man(c,'official',x,y,h,t,{...o,trousers:TR('#d8ccb0')}))}
const JURYK=[['official',{hat:'none'}],['drafter',{}],['keeper',{shirt:'#7a3a8a',shirtDark:'#5e2a6e'}]]
function juror(c,k,x,y,h,t,o){const [kind,patch]:any=JURYK[k];withSpec(kind,patch,()=>man(c,kind,x,y,h,t,{...o,trousers:TR('#2a2a34')}))}
// clapping = alternating raised / lowered arms (fast) + small bounce
const clapPose=(t,i)=>((t*5.5+i*.37)%1)<.5?'wave':'idle'
function aud(c,t,row,cheer=0){const R0=HA.AUD[row],sp=R0.h*.42;let i=row*37
 for(let x=R0.x0+(row%2)*sp*.5;x<R0.x1;x+=sp){const h=R0.h,j=Math.abs(sin(t*9+i))*cheer*R0.h*.06
  crowdP(c,x+((i*31)%40-20)*h/300,R0.y-j,h,t+i*.3,i,{face:cheer?['happy','laugh','grin','happy'][i%4]:['curious','smile','neutral','curious'][i%4],pose:cheer?clapPose(t,i):undefined});i++}}
// standing back row on the hall floor (in front of the stage, behind the seated rows) — Kralle stands among them
const BACK_Y=1200,KX=360
function backRow(c,t,cheer){const s=HA.hallS(BACK_Y),h=640*s
 for(let k=0;k<5;k++){const x=-150+k*170;if(Math.abs(x-KX)<90)continue;const j=Math.abs(sin(t*8+k))*cheer*h*.03
  customer(c,x,BACK_Y-j,h*(.95+(k%3)*.03),t,k+3,{face:cheer?['happy','laugh','grin'][k%3]:'curious',flip:k%2===1,pose:cheer?clapPose(t,k+5):'idle'})}
 kralle(c,KX,BACK_Y,h*1.02,t,{pose:'idle',face:'annoyed',flip:false})}
// gold cup prop (s 1 ≈ 220 px tall), (x,y) = bottom centre
function cup(c,x,y,s,t=0){if(s<=0)return;c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 R(c,-60,-40,120,40,'#5a3a22',6,6);R(c,-30,-70,60,30,'#e0a020',6,4)
 c.beginPath();c.moveTo(-80,-200);c.quadraticCurveTo(-80,-90,0,-75);c.quadraticCurveTo(80,-90,80,-200);c.closePath();c.fillStyle='#ffcf3f';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 for(const d of [-1,1]){c.beginPath();c.moveTo(d*78,-185);c.quadraticCurveTo(d*130,-180,d*110,-130);c.quadraticCurveTo(d*95,-110,d*70,-118);c.lineWidth=14;c.strokeStyle=INK;c.stroke();c.lineWidth=7;c.strokeStyle='#ffcf3f';c.stroke()}
 c.globalAlpha=.7;L(c,'#fff6c0',10,-50,-180,-42,-110);c.globalAlpha=1;TX(c,'1',0,-140,56,'#c08a10',0)
 c.restore();light(c,x,y-140*s,140*s,'#ffe9a0',.35+.15*sin(t*6))}
// banner «1. PLATZ – 100.000 €» drops from the truss; name plate «LENA» under it (layer-1 coords)
function banner(c,t,drop,name){if(drop<=0)return;const y=mix(200,520,E(drop))+(drop<1.3?sin(drop*14)*10*(1-clamp(drop-.3)):0)
 L(c,INK,5,1000,60,1000,y-90);L(c,INK,5,1600,60,1600,y-90)
 R(c,960,y-100,680,130,'#c0262e',8,14);R(c,976,y-86,648,102,'',3,10);TX(c,'1. PLATZ – 100.000 €',1300,y-34,68,'#ffd84a',INK,'900 italic ',620)
 if(name>0){const a=E(name/.25),b=1+.25*Math.exp(-name*6)*sin(name*20);c.save();c.globalAlpha=a;c.translate(1300,y+95);c.scale(b,b)
  R(c,-170,-52,340,104,'#fffaf0',8,52);TX(c,'LENA',0,4,80,'#c0262e',INK,'900 italic ');c.restore();light(c,1300,y+95,260,'#ffe9a0',.4*a)}}
// sparkle star
function star(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();for(let i=0;i<8;i++){const r=i%2?10:40,an=i/8*2*PI;c.lineTo(cos(an)*r,sin(an)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
const LENA_V=[1080,978]
// o: {cheer, lenaPose, lenaFace, cup 0..1, drop (s since banner drop), name (s since name), confetti t0, red (Kralle highlight 0..1)}
function hallVideo(c,t,Z,fx,fy,o:any={}){
 const v=view2(c,'hallNB',Z,fx,fy);lookBg(c,'inside')
 v.mid(()=>{HA.hallBeams(c,t,1);banner(c,t,o.drop??-1,o.name??-1)
  const ST=HA.STATIONS;const s0=HA.hallS(800);host(c,2110-150,800,640*s0,t,{pose:o.cheer?clapPose(t,2):'point',face:o.cheer?'happy':'talk',flip:true})
  for(const row of [0,1]){ST.forEach((S2,i)=>{if(S2.row!==row||i===HA.LENA_ST)return;const h=640*S2.s;shadow(c,S2.x,S2.y,h*.2);person(c,S2.x,S2.y,h,t+i,{pose:o.cheer?clapPose(t,i):'idle',face:o.cheer?'happy':['neutral','worried','smile','neutral','curious'][i%5]},COOKS[i] as any)});HA.hallStations(c,t,row)}
  // Lena at the front edge of the stage
  const [lx,ly]=LENA_V,lh=640*HA.hallS(ly);shadow(c,lx,ly,lh*.24);light(c,lx,ly-lh*.5,lh*.9,'#fff2c8',.35)
  person(c,lx,ly,lh,t,{pose:o.lenaPose||'idle',face:o.lenaFace||'smile'},LENA.chef)
  if(o.cup)cup(c,lx+lh*.3,ly-lh*.8,lh*.33/220*o.cup,t)
  HA.JURY.forEach(([x,y],k)=>juror(c,k,x,y,HA.JURYH,t+k,{pose:o.cheer?clapPose(t,k+7):'idle',face:o.cheer?'happy':'smile'}));HA.juryFront(c,t)
  backRow(c,t,o.cheer||0)
  if(o.red>0){const s=HA.hallS(BACK_Y),h=640*s;c.save();c.globalAlpha=o.red;c.lineWidth=10;c.strokeStyle='#ff3b3b';c.setLineDash([26,14]);c.lineDashOffset=-t*60;c.beginPath();c.ellipse(KX,BACK_Y-h*.78,h*.2,h*.26,0,0,7);c.stroke();c.restore()}
  for(const r of [0,1,2])aud(c,t,r,o.cheer||0)})
 v.front();if(o.confetti!=null)HA.confetti(c,t,o.confetti)
 return v}
// ================================================================ PHONE (screen-space prop): landscape body rotated by rot; k = screen/1920
const SKIN='#eecaa6',SLEEVE='#8c6a36',SLEEVE2='#72552a'
function hand(c,ex,d,s,t){ // ex = phone edge (local x), d = -1 left / +1 right (forearm goes outwards)
 c.save();c.translate(ex,0);c.scale(d*s,s);c.lineJoin='round'
 R(c,60,-120,1400,240,SLEEVE,9,50);for(let k=0;k<4;k++){c.save();c.globalAlpha=.35;O(c,240+k*230,-30+(k%2)*70,26,18,'#5a4020',0);c.restore()}R(c,40,-112,40,224,SLEEVE2,7,12)
 c.beginPath();c.moveTo(60,-95);c.quadraticCurveTo(-10,-110,-36,-70);c.lineTo(-36,70);c.quadraticCurveTo(-10,110,60,95);c.closePath();c.fillStyle=SKIN;c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.moveTo(10,-70);c.quadraticCurveTo(-60,-80,-92,-48+sin(t*2)*3);c.quadraticCurveTo(-110,-26,-80,-14);c.quadraticCurveTo(-40,-14,20,-20);c.closePath();c.fillStyle=SKIN;c.fill();c.lineWidth=7;c.stroke()
 c.restore()}
function phone(c,t,cx,cy,k,rot,screen,o:any={}){const sw=1920*k,sh=1080*k,bz=Math.max(26,46*k)
 c.save();c.translate(cx,cy);c.rotate(rot)
 c.save();c.globalAlpha=.35;R(c,-sw/2-bz+26,-sh/2-bz+30,sw+2*bz,sh+2*bz,'#000',0,bz*1.3);c.restore()
 R(c,-sw/2-bz,-sh/2-bz,sw+2*bz,sh+2*bz,'#1a1a24',10,bz*1.3)
 c.save();c.beginPath();c.roundRect(-sw/2,-sh/2,sw,sh,bz*.6);c.clip();screen(c,sw,sh);c.restore()
 R(c,-sw/2,-sh/2,sw,sh,'',4,bz*.6)
 c.save();c.globalAlpha=.07;c.beginPath();c.moveTo(-sw/2,-sh/2);c.lineTo(-sw/2+sw*.35,-sh/2);c.lineTo(-sw/2+sw*.15,sh/2);c.lineTo(-sw/2,sh/2);c.closePath();c.fillStyle='#fff';c.fill();c.restore()
 const hs=Math.max(.55,k*1.05);hand(c,-sw/2-bz+10,-1,hs,t);if(o.right>0){c.save();c.globalAlpha=E(o.right);hand(c,sw/2+bz-10+(1-E(o.right))*500,1,hs,t+1);c.restore()}
 c.restore()}
// video frame inside the landscape screen (sw×sh): the hall at scale sw/1920 + video UI (progress bar)
function videoScreen(fn,prog=0,ui=1){return (c,sw,sh)=>{c.save();c.translate(-sw/2,-sh/2);c.scale(sw/SW,sh/SH);fn(c);c.restore()
 if(ui>0){c.save();c.globalAlpha=ui;R(c,-sw/2+30,sh/2-40,sw-60,10,'#ffffff55',0,5);R(c,-sw/2+30,sh/2-40,(sw-60)*clamp(prog),10,'#e5302a',0,5);O(c,-sw/2+30+(sw-60)*clamp(prog),sh/2-35,12,12,'#e5302a',3)
  c.restore()}}}
// gallery (portrait): grid of thumbnails scrolling; target video tile with «VOR 5 JAHREN»
const TH_COLS=['#7fbfe0','#e0a86a','#9ad07a','#c49ae0','#f0c070','#7ad0c0','#e08a8a','#a0b0e0','#d0d08a']
function gallery(c,pw,ph,t,scroll,tap){
 R(c,-pw/2,-ph/2,pw,ph,'#f4f1ea',0);R(c,-pw/2,-ph/2,pw,110,'#2a2a34',0);TX(c,'Galerie',0,-ph/2+60,44,'#ffffff',0)
 const cw=(pw-40)/3,gy0=-ph/2+130-scroll
 for(let i=0;i<30;i++){const col=i%3,row=Math.floor(i/3),x=-pw/2+10+col*(cw+10),y=gy0+row*(cw+10);if(y>ph/2||y+cw<-ph/2+110)continue
  const target=i===22;c.save();c.beginPath();c.rect(-pw/2,-ph/2+110,pw,ph-110);c.clip()
  if(target){R(c,x,y,cw,cw,'#3a1a4a',0,8);c.save();c.beginPath();c.rect(x,y,cw,cw);c.clip();R(c,x,y+cw*.55,cw,cw*.45,'#c0262e',0);O(c,x+cw/2,y+cw*.42,cw*.12,cw*.16,'#ffcf3f',3);O(c,x+cw*.25,y+cw*.15,cw*.1,cw*.1,'#fff2b0aa',0);O(c,x+cw*.78,y+cw*.15,cw*.1,cw*.1,'#fff2b0aa',0);c.restore()
   O(c,x+cw/2,y+cw/2,cw*.2,cw*.2,'#ffffffdd',4);c.beginPath();c.moveTo(x+cw/2-cw*.07,y+cw/2-cw*.1);c.lineTo(x+cw/2+cw*.11,y+cw/2);c.lineTo(x+cw/2-cw*.07,y+cw/2+cw*.1);c.closePath();c.fillStyle=INK;c.fill()
   R(c,x+6,y+cw-44,cw-12,38,'#e5302a',0,10);TX(c,'VOR 5 JAHREN',x+cw/2,y+cw-25,22,'#ffffff',0,'900 ',cw-20)
   if(tap>0){c.save();c.globalAlpha=1-clamp(tap/.5);c.lineWidth=8;c.strokeStyle='#ffd34a';c.beginPath();c.arc(x+cw/2,y+cw/2,cw*(.2+tap*.7),0,7);c.stroke();c.restore()}}
  else{R(c,x,y,cw,cw,TH_COLS[i%9],0,8);c.save();c.globalAlpha=.5;O(c,x+cw*.5,y+cw*.75,cw*.4,cw*.18,'#ffffff',0);O(c,x+cw*.7,y+cw*.3,cw*.1,cw*.1,'#ffffff',0);c.restore()}
  c.restore()}}
// living-room background for the phone insert (blurred, evening)
function phoneBg(c,t){const v=view2(c,LV.livingKind('evening'),1.4,1700+sin(t*.4)*20,820,8);v.mid(()=>{c.save();c.filter='blur(5px)';bareLiving(c,t);c.restore()});lookBg(c,'evening');c.fillStyle='rgba(20,12,30,.35)';c.fillRect(0,0,SW,SH);vignette(c,.6)}
// open suitcase on the bed (bedroom layer coords), fill 0..1, lid 0 open .. 1 closed
function openCase(c,x,y,s,fill,lid,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 if(lid<1){const a=lid*PI*.5;c.save();c.translate(0,-70);c.scale(1,Math.cos(a));R(c,-150,-150,300,150,'#c4475a',6,16);R(c,-130,-130,260,110,'#a8323e',4,10);c.restore()}
 R(c,-150,-70,300,80,'#c4475a',6,14);R(c,-138,-64,276,26,'#7a1e2a',0,6)
 const cols=['#3e7ab0','#f4f0ea','#e0a83a','#4f9a6a','#8a5aa8','#e5302a'];for(let k=0;k<Math.round(fill*6);k++){R(c,-130+(k%3)*88,-78-Math.floor(k/3)*16,80,26,cols[k],4,6)}
 if(lid>=1){R(c,-150,-100,300,40,'#c4475a',6,14);R(c,-40,-112,80,18,'#e0b55a',4,6)}
 c.restore()}
// folded clothes flying into the case (u 0..1)
function cloth(c,x0,y0,x1,y1,u,col){if(u<0||u>1)return;const x=mix(x0,x1,u),y=mix(y0,y1,u)-sin(u*PI)*90;c.save();c.translate(x,y);c.rotate(sin(u*PI)*.4);R(c,-34,-12,68,24,col,4,6);c.restore()}
// empty wallet with a moth (gag for «Kein Geld»), u = time since open
function wallet(c,x,y,s,u,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 const op=E(u/.3);R(c,-110,-20,220,90,'#5a3a22',6,12);c.save();c.translate(0,-20);c.scale(1,1-1.8*op);R(c,-110,-80,220,80,'#6a4a2a',6,12);c.restore()
 R(c,-90,-12,180,20,'#2a1a10',0,6);c.restore()
 if(u>.3){const m=u-.3,mx=x+sin(m*7)*60*s+m*120*s,my=y-40*s-m*220*s;c.save();c.translate(mx,my);c.scale(s,s);const fl=sin(t*40)*.6
  for(const d of [-1,1]){c.save();c.scale(d,1);c.rotate(fl*.5);O(c,18,-6,22,14,'#d8cfc0',4);c.restore()}O(c,0,0,7,16,'#8a7a6a',4);c.restore()}}
// question card (two lines) — slides up, stays through the music pause
function qcard(c,t,t0,t1){if(t<t0||t>t1)return;const a=E((t-t0)/.3)*(1-E((t-t1+.3)/.3)),y=360-(1-E((t-t0)/.35))*60
 c.save();c.globalAlpha=a;c.translate(1120,y);c.rotate(-.012);R(c,-640,-125,1280,250,'#fffaf0',10,36);R(c,330,-185,300,80,'#FF6B62',8,24);TX(c,'FRAGE 3',480,-145,46,'#fff',INK)
 TX(c,'Kein Kühlschrank. Kein Geld. Keine Frau.',0,-52,52,'#7a6a80',0,'800 ',1200);TX(c,'Wo fängst du an?',0,46,106,INK,0,'900 italic ',1220);c.restore()}
// Wurst's wagging motion arcs at her tail
function wagLines(c,x,y,s,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a*(.6+.4*sin(t*20));c.lineCap='round';c.strokeStyle=INK;c.lineWidth=5
 for(const k of [0,1]){c.beginPath();c.arc(x,y,(34+k*20)*s,-PI*.45,-PI*.05);c.stroke()}c.restore()}
// ================================================================ SHOTS
// 1 · bare living room by day, wide: Thomas walks in from the hallway, looks around
add(B.t0,B.keine,(c,t,u)=>{cam(c,LV.livingKind('day'),[.82,1300,770],[.9,1380,790],u,'test',()=>{bareLiving(c,t);dayLight(c,t)
  const k=E((t-B.t0)/1.3),x=mix(760,1420,k),look=t>B.t0+1.3&&Math.floor((t-B.t0)*2.5)%2===0
  guy(c,x,1390,560,t,{pose:k<1?'walk':'idle',face:k<1?'curious':'surprised',flip:k<1?false:look},THOMAS.t1)},{post:()=>vignette(c,.3)})})
// 2 · «Keine Bilder an den Wänden» — pan along the walls: bright patches where frames hung; Thomas walks with the camera at depth
add(B.keine,B.kein,(c,t,u)=>{cam(c,LV.livingKind('day'),[1.35,760,800],[1.35,1180,800],u,'test',()=>{bareLiving(c,t);dayLight(c,t,.7)
  const x=mix(520,1280,E(u)),y=1190;guy(c,x,y,560*LV.lvS(y),t,{pose:'walk',face:'worried'},THOMAS.t1)
  for(const [gx,gy,w,h] of GHOSTS as any){const p=clamp((t-B.keine-.2-(gx-300)/1600)/.5);if(p>0&&p<1)star(c,gx+w*.85,gy+h*.15,.7,sin(p*PI))}},{lin:1,post:()=>vignette(c,.3)})})
// 3 · «Kein Fernseher» — the empty TV bench, the cable swings; Thomas points at it
add(B.kein,B.nur,(c,t,u)=>{cam(c,LV.livingKind('day'),[1.55,1120,850],[1.68,1090,860],u,'test',()=>{bareLiving(c,t,clamp((t-B.kein-.3)/.4));dayLight(c,t,.6)
  const y=1215,x=mix(1420,1330,E((t-B.kein)/.4));guy(c,x,y,560*LV.lvS(y),t,{pose:t>B.kein+.35?'point':'walk',face:'sad',flip:true},THOMAS.t1)},{post:()=>vignette(c,.35)})})
// 4 · «Nur helle Flecken, wo früher etwas hing» — medium wide push-in, Thomas reaches to the bright patch
add(B.nur,B.abend,(c,t,u)=>{cam(c,LV.livingKind('day'),[1.02,1150,800],[1.16,1120,830],u,'test',()=>{bareLiving(c,t);dayLight(c,t)
  const y=1290,x=mix(1350,1240,E((t-B.nur)/.6));guy(c,x,y,560*LV.lvS(y),t,{pose:t>B.nur+.7?'point':'walk',face:t>B.nur+1.3?'sad':'worried',flip:true},THOMAS.t1)},{post:()=>vignette(c,.35)})
 kwI(c,t,B.nur+.15,B.abend-.05,'NUR HELLE FLECKEN',1060,960,104,'#ffffff','#ffe2c0')})
// 5 · evening: Thomas by the shelves scrolls through the phone (lamp + garland on, phone glow)
const TPX=1750,TPY=1300
add(B.abend,B.und,(c,t,u)=>{cam(c,LV.livingKind('evening'),[.95,1650,800],[1.18,1760,850],u,'evening',()=>{bareLiving(c,t)
  guy(c,TPX,TPY,560*LV.lvS(TPY),t,{pose:'phone',face:'curious'},THOMAS.t1)},{post:(v)=>{v.mid(()=>{LV.livingLights(c,.9,t,.5);phoneGlow(c,TPX+50,TPY-300)});vignette(c,.45)}})})
// 6 · phone insert: gallery scroll → the video tile «VOR 5 JAHREN» → tap → the phone turns landscape
const ROT0=B.fuenf+.75
add(B.und,B.buehne,(c,t,u)=>{phoneBg(c,t)
 const r=E((t-ROT0)/(B.buehne-ROT0)),k=mix(.42,.64,r),rot=mix(-PI/2,0,r),cx=960+mix(60,0,r),cy=mix(560,530,r)+4*sin(t*2)
 const sc=1-Math.exp(-(t-B.und)*1.6),pw0=1080*.42,scroll=clamp(sc/0.85)*(((pw0-40)/3+10)*7-1920*.42/2+130+(pw0-40)/6)
 const tap=t-(B.video+.25)
 if(t<ROT0)phone(c,t,cx,cy,k,rot,(c,sw,sh)=>{c.save();c.rotate(PI/2);gallery(c,sh,sw,t,scroll,tap);c.restore()})
 else phone(c,t,cx,cy,k,rot,videoScreen((c)=>hallVideo(c,t,1.0,1300,760,{lenaFace:'smile'}),0,1),{right:(t-ROT0)/.5})
 kwI(c,t,B.fuenf,B.buehne-.1,'VOR 5 JAHREN',960,190,120,'#ffffff','#ffd34a')})
// 7 · the video (landscape phone in both hands, slowly growing): stage → white chef jacket → cup → banner → name → the hall claps
const VID0=B.buehne
const vprog=(t)=>(t-VID0)/30
function videoShot(t0,t1,inner,kA,kB){add(t0,t1,(c,t,u)=>{phoneBg(c,t);const k=mix(kA,kB,E(u)),cy=532+5*sin(t*1.7)
 phone(c,t,960,cy,k,0,videoScreen((c)=>inner(c,t,u),vprog(t),1),{right:1})})}
videoShot(B.buehne,B.jacke,(c,t,u)=>hallVideo(c,t,mix(1.0,1.25,E(u)),mix(1300,1200,E(u)),mix(780,840,E(u)),{lenaFace:'smile'}),.64,.66)
videoShot(B.jacke,B.pokal,(c,t,u)=>hallVideo(c,t,mix(2.1,2.3,E(u)),LENA_V[0],mix(820,800,E(u)),{lenaFace:'proud'}),.66,.68)
videoShot(B.pokal,B.erster,(c,t,u)=>{hallVideo(c,t,mix(1.9,1.7,E(u)),LENA_V[0]+40,800,{lenaFace:'happy',lenaPose:'wave',cup:E((t-B.pokalW+.1)/.25)})},.68,.7)
videoShot(B.erster,B.darunter,(c,t,u)=>{hallVideo(c,t,mix(1.3,1.38,E(u)),1250,700,{lenaFace:'happy',lenaPose:'wave',cup:1,drop:(t-B.erster)/.5})},.7,.71)
videoShot(B.darunter,B.saal,(c,t,u)=>{hallVideo(c,t,mix(1.38,1.5,E(u)),1250,mix(700,680,E(u)),{lenaFace:'laugh',lenaPose:'wave',cup:1,drop:9,name:t-B.lena+.05,confetti:B.lena})},.71,.72)
videoShot(B.saal,B.hinten,(c,t,u)=>{hallVideo(c,t,mix(.98,1.02,E(u)),mix(1300,1200,E(u)),mix(900,920,E(u)),{cheer:E((t-B.steht+.2)/.4),lenaFace:'laugh',lenaPose:'wave',cup:1,drop:9,name:9,confetti:B.lena})},.72,.74)
// 8 · zoom INTO the video to the back row: Kralle does not clap; chain glint; red circle + «WER IST DAS?» (tense hit)
add(B.hinten,B.kann,(c,t,u)=>{const g=E((t-B.hinten)/.7),k=mix(.74,1.12,g),sh=t>B.merkt&&t<B.merkt+.35?shake(t,14*(1-(t-B.merkt)/.35)):[0,0]
 phoneBg(c,t);c.save();c.translate(sh[0],sh[1])
 const zA=E((t-B.hinten-.2)/1.6),zB=E((t-B.mann)/.8),Z=mix(1.02,2.1,zA)+zB*.35,fx=mix(1200,KX+40,zA),fy=mix(920,mix(900,800,zB),zA)
 const slow=t>B.hinten+.6?.12:1,tt=t>B.hinten+.6?B.hinten+.6+(t-B.hinten-.6)*slow:t        // the video runs in slow motion while we zoom
 phone(c,t,960,532,k,0,videoScreen((c)=>{hallVideo(c,tt,Z,fx,fy,{cheer:1,lenaPose:'wave',lenaFace:'laugh',cup:1,drop:9,name:9,confetti:B.lena,red:E((t-B.merkt)/.2)})
   const dk=E((t-B.hinten-.4)/.8);c.fillStyle='rgba(30,0,10,'+(.18*dk)+')';c.fillRect(0,0,SW,SH);vignette(c,.55*dk,'#200008')},vprog(tt),1-g*.7),{right:1})
 c.restore()
 kwI(c,t,B.merkt,B.kann-.05,'WER IST DAS?',960,980,120,'#ffffff','#ff6a5a')})
// 9 · back in the evening living room: Thomas lowers the phone (medium close) → wide: the bare room, «Warum leben wir dann so?»
add(B.kann,B.warum,(c,t,u)=>{cam(c,LV.livingKind('evening'),[1.75,TPX-120,1000],[1.9,TPX-110,990],u,'evening',()=>{bareLiving(c,t)
  guy(c,TPX,TPY,560*LV.lvS(TPY),t,{pose:t<B.beste?'phone':'idle',face:t<B.beste?'proud':'sad'},THOMAS.t1)},{post:(v)=>{v.mid(()=>{LV.livingLights(c,.9,t,.5);if(t<B.beste)phoneGlow(c,TPX+50,TPY-300)});vignette(c,.5)}})})
add(B.warum,B.sagst,(c,t,u)=>{cam(c,LV.livingKind('evening'),[1.0,1250,800],[.86,1300,770],u,'evening',()=>{bareLiving(c,t)
  guy(c,1500,1330,560*LV.lvS(1330),t,{pose:'shrug',face:'sad'},THOMAS.t1)},{post:(v)=>{v.mid(()=>LV.livingLights(c,.8,t,.6));vignette(c,.5)}})})
// 10 · «Du sagst: Lena, ich werde mich ändern.» — Lena crosses the hallway with an armful of clothes, stops, walks on
add(B.sagst,B.aus,(c,t,u)=>{cam(c,LV.livingKind('evening'),[1.15,930,840],[1.25,900,850],u,'evening',()=>{bareLiving(c,t)
  const ly=1215,lh=560*LV.lvS(ly),stop=t>B.lenaR&&t<B.aendern+.9,lx=t<B.lenaR?mix(260,520,E((t-B.sagst)/(B.lenaR-B.sagst))):stop?520:mix(520,-200,E((t-B.aendern-.9)/.9))
  guy(c,lx,ly,lh,t,{pose:stop?'idle':'walk',face:stop?'sad':'annoyed',flip:!stop&&t>B.lenaR},LENA.home)
  const cl=['#3e7ab0','#f4f0ea','#e0a83a'];cl.forEach((col,i)=>R(c,lx-lh*.12+i*3,ly-lh*.5-i*16,lh*.24,18,col,4,6))
  guy(c,1150,1380,560,t,{pose:t>B.aendern?'shrug':'idle',face:t>B.sagst+.3&&t<B.aendern+1.2?'talk':'worried',flip:true},THOMAS.t1)},{post:(v)=>{v.mid(()=>LV.livingLights(c,.8,t,1));vignette(c,.45)}})})
// 11 · bedroom at night: Lena packs, quietly crying; «Du gehst zu ihr» — Thomas comes in through the door
const BL=[1250,1345],BC=[1480,1062]
const bedLight=(c,t)=>(v)=>{NIGHT(c);v.mid(()=>BD.bedroomLights(c,.9,t));vignette(c,.5)}
function bedroomScene(c,t,o:any){const lh=560*BD.bdS(BL[1]),sob=o.sob?sin(t*13)*2.5:0
 if(o.case!==false)openCase(c,BC[0],BC[1],.9,o.fill??.5,o.lid??0,t)
 if(o.thomas){const [tx,ty]=o.thomas;guy(c,tx,ty,560*BD.bdS(ty),t,o.tO,THOMAS.t1)}
 guy(c,o.lx??BL[0],(o.ly??BL[1])+sob,lh,t,o.lO,LENA.home)
 if(o.carry)suitcase(c,(o.lx??BL[0])+(o.lO.flip?-1:1)*lh*.2,(o.ly??BL[1])-lh*.03,lh*.36/300)}
add(B.aus,B.jedes,(c,t,u)=>{cam(c,BD.bedroomKind('night'),[1.12,900,850],[1.2,950,880],u,'evening',()=>{
  const n=Math.floor((t-B.aus)/.8),p=((t-B.aus)%.8)/.8,cols=['#3e7ab0','#f4f0ea','#e0a83a','#4f9a6a','#8a5aa8']
  const walk=E((t-B.gehst)/.9)
  bedroomScene(c,t,{fill:clamp(.2+n*.15,0,1),sob:1,lO:{pose:p<.5?'point':'idle',face:'sad',flip:false},
   thomas:t>B.gehst?[mix(BD.DOORB.stand[0],720,walk),mix(BD.DOORB.stand[1],1310,walk)]:null,tO:{pose:walk<1?'walk':'idle',face:'worried'}})
  if(t<B.gehst+.3)cloth(c,BL[0]+40,BL[1]-300,BC[0],BC[1]-60,p*1.4,cols[n%5])},{post:bedLight(c,t)})})
// 12 · two-shot: «Das sagst du mir jedes Mal.»
add(B.jedes,B.nimmt,(c,t,u)=>{cam(c,BD.bedroomKind('night'),[1.5,980,980],[1.6,1000,975],u,'evening',()=>{
  const talk=t<B.jedesE&&((t*6)%1)<.5
  bedroomScene(c,t,{fill:.9,sob:1,lO:{pose:'idle',face:talk?'talk':'sad',flip:true},thomas:[720,1310],tO:{pose:'idle',face:'sad'}})},{post:bedLight(c,t)})})
// 13 · she closes the suitcase, takes it, «Ich gehe.», walks out past him
add(B.nimmt,B.tuer,(c,t,u)=>{cam(c,BD.bedroomKind('night'),[1.2,1000,880],[1.12,880,860],u,'evening',()=>{
  const lid=E((t-B.nimmt)/.35),took=t>B.nimmt+.6,go=E((t-B.gehe-.6)/.8),pre=E((t-B.nimmt-.7)/.6)
  const lx=t<B.gehe+.6?BL[0]:mix(BL[0],150,go)
  bedroomScene(c,t,{case:!took,fill:1,lid,lx,ly:BL[1],carry:took,lO:{pose:(took&&t<B.gehe)||t>B.gehe+.6?'walk':'idle',face:t>B.gehe-.1&&t<B.gehe+.6?'annoyed':'sad',flip:took},
   thomas:[720,1310],tO:{pose:t>B.gehe+.2?'shrug':'idle',face:t>B.gehe?'shocked':'worried',flip:t>B.gehe+.9}})},{post:bedLight(c,t)})
 kwI(c,t,B.gehe,B.tuer-.05,'ICH GEHE.',1180,250,120,'#ffffff','#ffd0c0')})
// 14 · the front door from inside: Lena leaves into the stairwell, the door falls shut (shake + flash)
add(B.tuer,B.sitzt,(c,t,u)=>{const sh=t>B.schloss&&t<B.schloss+.4?shake(t,16*(1-(t-B.schloss)/.4)):[0,0]
 c.save();c.translate(sh[0],sh[1])
 const open=t<B.tuer+.25?1:1-E((t-B.tuer-.25)/(B.schloss-B.tuer-.25))**1.6
 const v=view2(c,'doorNB',mix(.95,1.02,u),1300,860);lookBg(c,'evening')
 v.far(()=>{const k=E((t-B.tuer)/.9),x=mix(DO.VIS_X,DO.VIS_X+360,k),h=700;guy(c,x,DO.VIS_Y,h,t,{pose:'walk',face:'sad',flip:false},LENA.home);suitcase(c,x+h*.2,DO.VIS_Y-h*.03,h*.36/300)})
 DO.doorFront(c,v);v.mid(()=>DO.doorLeaf(c,open))
 v.mid(()=>{const [tx,ty]=DO.SPOTS.thomas;guy(c,tx,ty,600,t,{pose:'idle',face:t>B.schloss?'shocked':'sad'},THOMAS.t1)})
 v.front();lookChars(c,'evening');DO.doorLights(c,v,1,open);NIGHT(c);vignette(c,.5)
 if(t>B.schloss){c.save();c.globalAlpha=.25*(1-clamp((t-B.schloss)/.3));c.fillStyle='#fff';c.fillRect(0,0,SW,SH);c.restore()}
 c.restore()})
// 15 · kitchen floor at night: Thomas sits alone by the empty fridge corner → Wurst comes → head on his knee, tail wags
const SX=820,SY=1335,STH=520
function kitchenFloor(c,t,o:any={}){
 const r=sitting(c,SX,SY,STH,t,{pose:'idle',face:o.face||'sad'},THOMAS.t1,1)
 if(t<B.da)return r
 const kneeX=r.knee[0]+120,WY=SY+5
 let pose='walk',face='curious',tilt=0
 const k=E((t-B.da)/(B.legt-B.da+.2)),x=mix(KI.DOORK.x0+150,kneeX,k),y=mix(1150,WY,k)
 if(k>=1){pose='idle';face=t>B.wedelt?'happy':'sleepy';tilt=-.2+.04*sin(t*3)}
 const h=150*KI.ksS(y)/KI.ksS(WY);DOG()&&shadow(c,x,y,h*.6);wurst(c,x,y,h,t,{pose,face,flip:true,tilt})
 if(k>=1)wagLines(c,x+h*.55,y-h*.55,h/150,t,E((t-B.knie)/.3))
 return r}
const kLight=(c,t,warm=0)=>(v)=>{NIGHT(c);v.mid(()=>{KI.kitchenLights(c,'clean',.8,t);if(warm>0){light(c,SX+150,SY-250,520,'#ffb060',.5*warm);light(c,SX+180,SY-150,200,'#fff0c0',.35*warm)}});vignette(c,.55-.15*warm)}
add(B.sitzt,B.da,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[.84,1250,770],[.95,1120,800],u,'evening',()=>kitchenFloor(c,t),{post:kLight(c,t)})})
add(B.da,B.legt,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.1,700,880],[1.2,820,900],u,'evening',()=>kitchenFloor(c,t,{face:t>B.da+.5?'surprised':'sad'}),{post:kLight(c,t)})})
add(B.legt,B.eine,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.55,930,1040],[1.8,950,1060],u,'evening',()=>kitchenFloor(c,t,{face:t>B.knie?'smile':'surprised'}),{post:kLight(c,t,E((t-B.wedelt)/1))})})
add(B.eine,B.q1,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.45,900,1000],[1.35,880,990],u,'evening',()=>kitchenFloor(c,t,{face:'happy'}),{post:kLight(c,t,1)})
 kwI(c,t,B.eine+.05,B.q1-.05,'EINE GLAUBT DIR SCHON.',1100,260,100,'#ffffff','#ffd34a')})
// 16 · QUESTION 3: «Kein Kühlschrank.» (fridge corner) → «Kein Geld.» (empty wallet + moth) → «Keine Frau.» (closed door) → question
add(B.q1,B.q2,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.5,700,900],[1.62,690,905],u,'evening',()=>kitchenFloor(c,t,{face:'sad'}),{post:(v)=>{kLight(c,t,.4)(v);v.mid(()=>light(c,KI.FRIDGE.cx,800,420,'#e8f0ff',.18))}})
 kwI(c,t,B.q1,B.q2-.03,'KEIN KÜHLSCHRANK',960,250,120,'#ffffff','#cfe0ff')})
add(B.q2,B.q3,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.9,1000,1080],[2.05,1010,1080],u,'evening',()=>{kitchenFloor(c,t,{face:'worried'});wallet(c,SX+170,SY-170,.8,t-B.q2-.1,t)},{post:kLight(c,t,.6)})
 kwI(c,t,B.q2,B.q3-.03,'KEIN GELD',960,250,130,'#ffffff','#ffd34a')})
add(B.q3,B.wo,(c,t,u)=>{const v=view2(c,'doorNB',mix(1.25,1.4,E(u)),1310,800);lookBg(c,'evening');DO.doorFront(c,v);v.mid(()=>DO.doorLeaf(c,0));v.front();lookChars(c,'evening');NIGHT(c);vignette(c,.6)
 kwI(c,t,B.q3,B.wo-.03,'KEINE FRAU',960,250,130,'#ffffff','#ff9a8a')})
add(B.wo,B.cta,(c,t,u)=>{cam(c,KI.kitchenKind('clean','night'),[1.15,900,900],[1.5,900,960],u,'evening',()=>kitchenFloor(c,t,{face:'think'}),{lin:1,post:(v)=>{kLight(c,t,.8)(v);vignette(c,.35)}})
 qcard(c,t,B.wo,B.cta+.15)})
// 17 · CTA over moving action: pull back out of the kitchen window to the night facade of Haus 12 (one lit window)
add(B.cta,T1+1,(c,t,u)=>{const p=E((t-B.cta)/4.6),Z=Math.exp(mix(Math.log(3.4),Math.log(.84),p)),W2=FA.WIN_KITCHEN
 const fx=mix(W2.cx,1300,p),fy=mix(W2.cy,770,p)
 const v=FA.facadeView(c,FA.facadeKind('night'),Z,fx,fy);lookBg(c,'night')
 v.mid(()=>{// tiny Thomas + Wurst inside the lit kitchen window
  c.save();c.beginPath();c.rect(W2.x0+4,W2.y0+4,W2.x1-W2.x0-8,W2.y1-W2.y0-8);c.clip();c.fillStyle='#ffd77a';c.fillRect(W2.x0,W2.y0,W2.x1-W2.x0,W2.y1-W2.y0)
  person(c,W2.cx-12,W2.y1+50,140,t,{pose:'idle',face:'smile'},THOMAS.t1);wurst(c,W2.cx+24,W2.y1+4,40,t,{pose:'idle',face:'happy',flip:true})
  c.restore();c.lineWidth=5;c.strokeStyle='#fbf6ec';c.beginPath();c.moveTo(W2.cx,W2.y0);c.lineTo(W2.cx,W2.y1);c.moveTo(W2.x0,W2.y0+(W2.y1-W2.y0)*.3);c.lineTo(W2.x1,W2.y0+(W2.y1-W2.y0)*.3);c.stroke()
  c.lineWidth=4;c.strokeStyle=INK;c.strokeRect(W2.x0,W2.y0,W2.x1-W2.x0,W2.y1-W2.y0)
  FA.facadeCarsOver(c,'night')})
 v.front();lookChars(c,'night');v.mid(()=>FA.facadeLights(c,'night',.3,t))
 const [lx,ly,ls]=v.tr(1);darkness(c,.45,[[lx+W2.cx*ls,ly+W2.cy*ls,Math.max(260,230*ls),1]],'#04061a')
 v.mid(()=>{light(c,W2.cx,W2.cy+40,190,'#ffc070',.35)})
 const FF=T1-1.5
 kwI(c,t,B.cta+.05,FF-.05,'TEIL 2 KOMMT BALD',960,250,124,'#ffffff','#ffd34a')
 kwPill(c,t,B.abo,FF-.05,'ABONNIEREN',960,880,84)
 kwI(c,t,FF,T1+1,'FORTSETZUNG FOLGT',960,540,130,'#ffffff','#ffd34a')})
// ================================================================ draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();c.fillStyle='#000';c.fillRect(0,0,SW,SH);s.draw(c,t,u);c.restore()
 kwI(c,t,B.hundert,B.darunter-.1,'100.000 €',960,990,150,'#fff3a0','#ffb000')
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,SW,SH);c.restore()}}
export const part={t0:B.t0,t1:T1,draw}
