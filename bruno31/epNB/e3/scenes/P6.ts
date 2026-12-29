// epNB/e3 · P6 (286.5 → 358.1 s): KOCH-MEISTERSCHAFT. Crane over the hall «FREITAG, 12 UHR» → «Flutlicht» → 10 cooks → Lena walks on stage,
// the audience whispers «Die Lena ist zurück?» → fast cuts Feuer / Messer / Dampf → the jury tastes → REVERSE ANGLE (from the stage) on the
// front row: pan Thomas, Felix, Frau Meyer, Frau Becker, Herr Vogel … and Wurst on a seat with a tiny bow → Lena's pan catches fire «FEUER!»,
// the hall holds its breath, lid on, she smiles → host: 3. Frau Schmidt, 2. Frau Koch → everyone looks at Lena → DRUMROLL whip over the
// faces Lena · Thomas · Wurst · Felix · Kralle in the doorway → «1. PLATZ: LENA!» → hall jumps up, confetti, cheque «100.000 €» → Lena
// searches the hall → split screen «Deins.» → «100 %» → Kralle jumps on stage, rips the cheque away «Das gehört mir» → two hands on his
// shoulders: police → «ILLEGALE KREDITE» «ERPRESSUNG» «ZURÜCKGEZAHLT» → handcuffs insert «FESTGENOMMEN» → hall applauds, Lena hugs
// Thomas «Danke, dass du zurückgekommen bist.» → bittersweet slow push-in on Thomas. HUD global (lead): P6.hud.json.
// Own set (registered here): 'hallAudP6' = the same hall seen FROM THE STAGE (tiered audience rows, front row, exit door at the top).
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,registerLoc,LW} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {man,crowdP} from '../../../epMIL/people'
import {THOMAS,LENA,person,withSpec} from '../../chars'
import {kralle,castP,MEYER,BECKER,VOGEL,COP} from '../../cast'
import * as HA from '../../loc/hallNB'
import {kwPill,sparkle} from '../../t2/props_n2'
import {kwI,vignette,tint} from '../../t1/nb1kit'
const INK='#211424',F='Montserrat, sans-serif',E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={t0:286.5,
 frei:W('Freitag',286),saal:W('Ein',288),flut:W('Flutlicht',289),zehn:W('Zehn',290),lena:W('Lena',291.3),tusch:W('Der',293),zur:W('Die',294.3),
 feuer:W('Feuer',295.8),messer:W('Messer',296.5),dampf:W('Dampf',297.2),jury:W('Die',297.9),probiert:W('probiert',298),
 reihe:W('In',299.3),du:W('du',300.4),felix:W('Felix',301),meyer:W('Frau',301.7),becker:W('Frau',302.5),vogel:W('Herr',303.2),wurst:W('Wurst',304),
 ploetz:W('Plötzlich',305.4),pfanne:W('Pfannefeuer',306.5),ganze:W('Der',307.8),sie:W('Sie',309.8),deckel:W('Deckel',310.4),ganz:W('Ganz',311.4),laech:W('lächelt',312.6),
 dritter:W('Dritter',313.5),schmidt:W('Frau',314.7),zweiter:W('Zweiter',315.9),koch:W('Frau',317.2),alle:W('Alle',318.2),trommel:W('Trommelwirbel',320),
 erster:W('Erster',321),lenaW:W('Lena',322.1),springt:W('Der',323.1),konf:W('Konfetti',324.4),check:W('Ein',325.3),hundert:W('100',326),
 sucht:W('Und',327.8),gesicht:W('Gesicht',330),deins:W('Deins',330.3),proz:W('100',331.8),
 kralle:W('Da',333.1),reisst:W('reißt',334.5),gehoert:W('Das',336.2),naechst:W('Und',337.2),noch:W('100',338.4),hinter:W('Hinter',339.7),haende:W('Hände',341),
 polizei:W('Polizei',342.5),mitk:W('Mitkommen',343.4),illegal:W('Illegale',344.2),erpress:W('Erpressung',345.4),geld:W('Und',346.4),zurueck:W('zurückgezahlt',347.6),
 schellen:W('Handschellen',348.8),klatscht:W('Der',349.7),umarmt:W('Lena',351.4),danke:W('Danke',353),und:W('Und',355.2),thomas:W('Thomas',357),t1:358.1}
const CUFF=B.schellen+.22
// ---------------------------------------------------------------- helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6,rot=0)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),rot,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,wt='900',mw?:number)=>{c.save();c.font=wt+' '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y,mw)}c.fillStyle=f;c.fillText(s,x,y,mw);c.restore()}
type Cam=[number,number,number]
function cam(c,kind,a:Cam,b:Cam,u,Lk,mid,post?,o:any={}){const k=o.lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0,o.W||1920,o.H||1080);lookBg(c,Lk);v.mid(()=>mid(v));if(!o.noFront)v.front();lookChars(c,Lk);post&&post(v);return v}
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw})
const talk=(t,a,b,f='talk')=>t>a&&t<b&&Math.floor(t*7)%3!==2?f:null
// whip-pan streaks (screen space), u 0..1
function whip(c,u,dir=1){if(u<0||u>1)return;const a=(1-u)**1.5;c.save();c.globalAlpha=a*.55;for(let k=0;k<26;k++){const y=(k*389)%1080,w=300+(k*211)%700,x=((k*577+u*2400*dir)%2400+2400)%2400-240
  c.fillStyle=k%3?'#ffffff':'#ffd84a';c.fillRect(x,y,w,6+(k%4)*3)}c.restore()}
// frying pan on a burner + flames (layer coords), fire 0..1 (flames height), lid 0..1 (descends)
function firePan(c,x,y,s,t,fire,lid=0){
 if(fire>0){c.save();c.globalCompositeOperation='lighter';light(c,x+20*s,y-120*s*fire,360*s*fire,'#ff8a2a',.6);c.restore()
  for(let k=0;k<9;k++){const ph=t*14+k*1.7,hh=(180+90*sin(ph)+k%3*40)*s*fire,bx=x+(k-4)*16*s,lean=hh*.35
   c.beginPath();c.moveTo(bx-26*s,y-6*s);c.quadraticCurveTo(bx-30*s+lean*.3,y-hh*.55,bx+lean+sin(ph*1.3)*10*s,y-hh);c.quadraticCurveTo(bx+30*s+lean*.4,y-hh*.5,bx+26*s,y-6*s);c.closePath()
   c.fillStyle=k%3===0?'#ff5a1a':k%3===1?'#ff9a2a':'#ffd23a';c.fill();if(k%3===0){c.lineWidth=4*s;c.strokeStyle='#8a1a0a';c.stroke()}}
  for(let k=0;k<6;k++){const u=((t*1.6+k/6)%1);c.save();c.globalAlpha=(1-u)*fire;O(c,x+sin(k*3+t*4)*40*s+u*60*s,y-(120+u*260)*s*fire,6*s,6*s,'#ffe07a',0);c.restore()}}
 O(c,x,y,62*s,16*s,'#3a3a44',5*s);O(c,x,y-3*s,50*s,11*s,'#22222a',0);L(c,INK,16*s,x+60*s,y,x+130*s,y-10*s);L(c,'#5a3a2a',9*s,x+64*s,y,x+128*s,y-10*s)
 if(lid>0){const ly=mix(y-260*s,y-12*s,E(lid));O(c,x,ly,58*s,16*s,'#c8d2dc',5*s);O(c,x,ly-14*s,14*s,8*s,'#2a2a34',4*s)}}
function smoke(c,x,y,s,t,u){if(u<=0||u>1)return;c.save();for(let k=0;k<6;k++){const v=clamp(u*1.2-k*.05);c.globalAlpha=.55*(1-v)
 O(c,x+sin(k*2.1)*40*s+v*30*s,y-v*260*s-k*20*s,(30+v*60)*s,(24+v*40)*s,'#d8d4dc',0)}c.restore()}
function chopKnife(c,x,y,s,t){const k=Math.abs(sin(t*18)),ky=y-14*s-k*50*s
 R(c,x-90*s,y-16*s,180*s,22*s,'#c8955a',4*s,6*s)
 for(let i=0;i<5;i++){const u=((t*2+i*.2)%1);O(c,x-60*s+i*22*s+u*30*s,y-24*s-sin(u*PI)*40*s,8*s,6*s,i%2?'#e5302a':'#7cc04a',3*s)}
 c.save();c.translate(x+30*s,ky);c.rotate(-.25+k*.2);R(c,-6*s,-12*s,96*s,24*s,'#e8eef4',4*s,4*s);R(c,-60*s,-10*s,54*s,20*s,'#2a2a34',4*s,6*s);c.restore()}
function bigSteam(c,x,y,s,t,a=1){c.save();for(let k=0;k<12;k++){const u=((t*.9+k/12)%1);c.globalAlpha=a*.6*sin(u*PI);O(c,x+sin(t*2+k)*40*s+(k%3-1)*30*s,y-u*420*s,(40+u*90)*s,(30+u*70)*s,'#ffffff',0)}c.restore()}
function spoon(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);L(c,INK,9*s,0,0,0,-70*s);L(c,'#cfd6de',5*s,0,0,0,-70*s);O(c,0,-78*s,10*s,14*s,'#cfd6de',4*s);c.restore()}
// cheque (from teaser_n3)
function cheque(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle=INK
 c.beginPath();c.roundRect(-160,-80,320,160,10);c.fillStyle='#fffaf0';c.fill();c.stroke();c.fillStyle='#2f8a5a';c.fillRect(-154,-74,308,30)
 c.font='900 24px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('SCHECK',0,-58)
 c.font='900 italic 64px '+F;c.lineWidth=8;c.strokeText('100.000 €',0,14);c.fillStyle='#2f8a5a';c.fillText('100.000 €',0,14);c.font='800 20px '+F;c.fillStyle=INK;c.fillText('KOCH-MEISTERSCHAFT',0,60);c.restore()}
// envelope (gold) from P1
function envelope(c,x,y,s,open,card,t){c.save();c.translate(x,y);c.rotate(-.08+.02*sin(t*5));c.scale(s,s);c.lineJoin='round'
 if(card>0){const cy=-40*E(card);R(c,-62,cy-58,124,84,'#fffaf0',4,4);TX(c,'★',0,cy-18,54,'#c0262e',0)}
 R(c,-80,-50,160,100,'#e8b030',5,6);c.beginPath();c.moveTo(-80,50);c.lineTo(0,0);c.lineTo(80,50);c.closePath();c.fillStyle='#d49a20';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()
 const f=1-2*E(open);c.beginPath();c.moveTo(-80,-50);c.lineTo(80,-50);c.lineTo(0,-50+50*f);c.closePath();c.fillStyle='#f0c040';c.fill();c.stroke();O(c,0,-50+44*f,12,12,'#c0262e',3);c.restore()}
function heart(c,x,y,s,u){if(u<0||u>1)return;c.save();c.globalAlpha=u<.8?1:(1-u)/.2;c.translate(x,y-u*80);const k=s*(.6+.4*Math.sin(Math.min(1,u*3)*PI/2))*(1+.08*sin(u*30));c.scale(k,k)
 c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-70,-20,-40,-70,0,-38);c.bezierCurveTo(40,-70,70,-20,0,30);c.fillStyle='#ff3b5c';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffb0c0';c.beginPath();c.ellipse(-24,-30,10,6,-.6,0,7);c.fill();c.restore()}
// tiny bow (for Wurst's collar)
function bow(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';for(const d of [-1,1]){c.beginPath();c.moveTo(0,0);c.lineTo(d*26,-14);c.lineTo(d*26,14);c.closePath();c.fillStyle='#ff3b6a';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}O(c,0,0,8,8,'#ff7a9a',4);c.restore()}
// speech bubble (screen space) pointing to (px,py)
function bubble(c,t,t0,t1,s,x,y,px,py,n=50){if(t<t0||t>t1)return;const a=E((t-t0)/.15)*(1-E((t-t1+.2)/.2)),b=.85+.15*E((t-t0)/.2)
 c.save();c.globalAlpha=a;c.font='900 italic '+n+'px '+F;const w=c.measureText(s).width+70,h=n*1.7
 c.translate(x,y);c.scale(b,b);c.beginPath();c.roundRect(-w/2,-h/2,w,h,h/2);c.moveTo(-30,h/2-4);c.lineTo((px-x)/b,(py-y)/b);c.lineTo(20,h/2-4);c.fillStyle='#fffaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(-w/2+3,-h/2+3,w-6,h-6,h/2);c.fillStyle='#fffaf0';c.fill();TX(c,s,0,2,n,INK,0,'900 italic');c.restore()}
// two-line plate (screen space)
function plate2(c,t,t0,t1,l1,l2,y=930,x=960){if(t<t0||t>t1)return;const a=E((t-t0)/.2)*(1-E((t-t1+.25)/.25)),b=1+.08*Math.exp(-(t-t0)*7)*sin((t-t0)*26)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(b,b);c.font='900 italic 66px '+F;const w=Math.max(c.measureText(l2).width+90,520)
 R(c,-w/2,-92,w,170,'rgba(16,10,28,.86)',7,30);c.beginPath();c.roundRect(-w/2+7,-85,w-14,156,24);c.lineWidth=3;c.strokeStyle='#ffd84a';c.stroke()
 TX(c,l1,0,-46,40,'#ffd84a',0,'900 italic');TX(c,l2,0,20,66,'#ffffff','#130f1b','900 italic');c.restore()}
// rubber stamp (screen space)
function stamp(c,t,t0,s,x,y,col='#22b14c'){if(t<t0)return;const u=t-t0,k=u<.12?2.2-1.2*(u/.12):1;c.save();c.globalAlpha=Math.min(1,u/.06);c.translate(x,y);c.rotate(-.12);c.scale(k,k)
 c.font='900 86px '+F;const w=c.measureText(s).width+70;c.lineWidth=12;c.strokeStyle=col;c.beginPath();c.roundRect(-w/2,-66,w,132,16);c.stroke();c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,4);c.restore()}

// ================================================================ people (core models only)
const TR=(col)=>({c:col,w:1.15,flare:.85})
const COOK=(kind,hair,skin?)=>({kind,patch:{hair,shirt:'#f6f4ee',shirtDark:'#dedad0',pants:'#22222a',shoes:'#1e1e1e',...(skin?{skin}:{})},buttons:'#2a2a30',toque:true,trousers:{c:'#22222a',w:1.12,flare:.8}})
const COOKS=[COOK('mum','#c8a040'),COOK('astro2','#2a2020'),COOK('keeper','#a84a2a'),COOK('mum','#3a2a20','#e8c09a'),COOK('astro2','#b8642d'),COOK('keeper','#e0c070'),COOK('mum','#6a3a22'),COOK('astro2','#5a3a22','#f4d2b4'),null,COOK('keeper','#2a2020','#e0b890')]
const SCHMIDT=1,KOCH=6
function lena(c,x,y,h,t,o,Lk='chef'){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,(LENA as any)[Lk])}
function thomas(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,THOMAS.t3)}
function host(c,x,y,h,t,o){shadow(c,x,y,h*.24);withSpec('official',{hat:'none',shirt:'#f4e8c8',shirtDark:'#dccca8',pants:'#e4d8bc'},()=>man(c,'official',x,y,h,t,{...o,trousers:TR('#d8ccb0')}))}
const JURYK=[['official',{hat:'none'}],['drafter',{}],['keeper',{shirt:'#7a3a8a',shirtDark:'#5e2a6e'}]]
function juror(c,k,x,y,h,t,o){const [kind,patch]:any=JURYK[k];withSpec(kind,patch,()=>man(c,kind,x,y,h,t,{...o,trousers:TR('#2a2a34')}))}
const cop=(c,x,y,h,t,o)=>castP(c,x,y,h,t,o,COP)
const ST=HA.STATIONS,S8=ST[HA.LENA_ST]
const LX=S8.x-25                                     // Lena behind her counter (a bit left: the fire burns right of her face)
const FIRE=[S8.x+82*S8.s,S8.y-262*S8.s]               // pan on the counter (layer coords)
const LF=[1770,985],HF=[1990,990]                     // Lena / host in front of the stations (after the win)
const hS=(y)=>640*HA.hallS(y)
// forward hall audience (aisle at 1060 like P1)
const AISLE=1060
function aud(c,t,row,o:any={}){const R0=HA.AUD[row],sp=R0.h*.42;let i=row*37
 for(let x=R0.x0+(row%2)*sp*.5;x<R0.x1;x+=sp,i++){const h=R0.h,xx=x+((i*31)%40-20)*h/300;if(Math.abs(xx-AISLE)<70)continue
  const jump=o.cheer?Math.abs(sin(t*9+i))*o.cheer*h*.07:0
  const face=o.face?o.face(i,xx):o.cheer?['happy','laugh','grin','happy'][i%4]:['curious','smile','neutral','curious'][i%4]
  const pose=o.clap?(((t*5.5+i*.37)%1)<.5?'wave':'idle'):o.cheer&&i%3===0?'wave':undefined
  crowdP(c,xx,R0.y-jump,h,t+i*.3,i,{face,pose,flip:o.flip?o.flip(i,xx):undefined})}}
// whole hall (forward view): host, cooks (row 0, row 1), front-of-stage actors, jury, audience
function hallPeople(c,t,o:any={}){
 const lookX=o.lookX
 if(o.host!==false&&!o.hostFront){const x=1960,y=800,h=hS(y);host(c,x,y,h,t,{pose:o.hostPose||'idle',face:o.hostFace||'smile',flip:true});o.envelope&&o.envelope(x,y,h)}
 for(const row of [0,1]){ST.forEach((S2,i)=>{if(S2.row!==row)return;const h=640*S2.s
   if(i===HA.LENA_ST){if(!o.lenaFront)lena(c,LX,S2.y,h,t,{pose:o.lenaPose||'idle',face:o.lenaFace||'neutral',flip:o.lenaFlip})}
   else{const cf=o.cook?o.cook(i):null;shadow(c,S2.x,S2.y,h*.2)
    person(c,S2.x,S2.y,h,t+i,{pose:cf?.pose||'idle',face:cf?.face||['neutral','worried','smile','neutral','curious'][i%5],flip:cf?.flip??(lookX!==undefined?S2.x>lookX:undefined)},COOKS[i] as any)}})
  HA.hallStations(c,t,row,o.stationsOn??1)
  if(row===1&&o.fire!==undefined)firePan(c,FIRE[0],FIRE[1],S8.s*1.25,t,o.fire,o.lid||0)
  if(row===1&&o.afterRow1)o.afterRow1()}
 if(o.front)o.front()
 HA.JURY.forEach(([x,y],k)=>{const jf=o.jury?o.jury(k):{};juror(c,k,x,y,HA.JURYH,t+k,{pose:jf.pose||'idle',face:jf.face||['neutral','think','curious'][k],flip:jf.flip??(lookX!==undefined?x>lookX:undefined)})})
 o.juryProp&&o.juryProp();HA.juryFront(c,t)
 if(o.aud!==false)for(const r of [0,1,2])aud(c,t,r,o.aud||{})}

// ================================================================ REVERSE SET 'hallAudP6' (the hall seen from the stage)
//  layer coords 2600×1500. Tiered rows back→front TIERS (lip = hip line of the seated row, h = person height), FRONT row lip 1240 (h 470)
//  with our people, stage lip (dark, LED dots) from y 1240 down hides the front row's legs. Exit door at the top of the aisle (x DOORX).
const TIERS=[{lip:690,h:136},{lip:760,h:174},{lip:840,h:223},{lip:950,h:286},{lip:1100,h:367}]
const FR={lip:1240,h:470},DOORX=2160,DOORY=640
const CAST={thomas:760,felix:1040,meyer:1320,becker:1600,vogel:1880,wurst:2130}
registerLoc('hallAudP6',(c,j,P)=>{const {r,o,line,glow,txt,grad}=P
 if(j===0){r(-320,-20,LW+640,1540,grad(0,0,0,900,'#0c0820','#1a1032','#24163c'),0)
  // ceiling truss + far lamps (bokeh)
  r(-320,120,LW+640,40,'#2a2a38',4);for(let x=-320;x<LW+320;x+=60)line('#4a4a5a',3,x,124,x+30,156,x+60,124)
  for(let k=0;k<16;k++){const x=-200+k*190;glow(x,190,70,'#ffcf7a55');o(x,180,14,10,'#ffe6a8',0)}
  c.save();c.globalAlpha=.12;for(let k=0;k<6;k++)o(200+k*460,330,420,90,'#c8b0ff',0);c.restore()}
 if(j===1){
  // back wall with panels + sconces
  r(-320,250,LW+640,1300,grad(0,250,0,760,'#2a1a44','#3a2450','#2a1a3a'),0)
  for(let x=-300;x<LW+300;x+=180){c.save();c.globalAlpha=.35;r(x,270,150,360,'#4a3060',0,8);c.restore()}
  for(let x=-180;x<LW+300;x+=360){if(Math.abs(x-DOORX)<200)continue;glow(x,360,90,'#ffcf7a66');r(x-14,340,28,40,'#ffd88a',4,6)}
  // upper balcony rail
  r(-320,250,LW+640,26,'#4a3460',5);for(let x=-300;x<LW+300;x+=80)line('#4a3460',5,x,276,x,300)
  // exit door at the top of the aisle (lit corridor behind)
  const dx=DOORX;r(dx-112,DOORY-272,224,276,'#120c1c',7,6);r(dx-96,DOORY-256,192,256,grad(0,DOORY-256,0,DOORY,'#fff2c8','#ffd27a','#ffb050'),5)
  glow(dx,DOORY-120,320,'#ffd27a55');r(dx-80,DOORY-318,160,40,'#1f9a4a',5,6);txt('AUSGANG',dx,DOORY-297,26,'#ffffff',0)
  // tier background (seat risers)
  r(-320,DOORY,LW+640,900,grad(0,DOORY,0,1300,'#2a1834','#22142c','#1a1024'),0)}
})
// riser band below a tier (seat backs strip on top)
function riser(c,y0,y1,h){R(c,-320,y0,LW+640,y1-y0+2,'#24162e',0);R(c,-320,y0-h*.06,LW+640,h*.1,'#8a1c2a',Math.max(2,h*.012));R(c,-320,y0+h*.04,LW+640,h*.03,'#5a1020',0)}
// whole reverse view; o: {face(i,x,k), cheer, clap, shock, cast:{thomas:{pose,face},...}, kralleDoor, view(v) for culling}
function audience(c,t,v,o:any={}){const [ox,,sc]=v.tr(1),vis=(x,h)=>{const sx=ox+x*sc;return sx>-h*sc*.6&&sx<1920+h*sc*.6}
 TIERS.forEach((T2,k)=>{const h=T2.h,sp=h*.42;let i=k*53
  for(let x=-300+(k%2)*sp*.5;x<LW+300;x+=sp,i++){const xx=x+((i*31)%40-20)*h/300;if(Math.abs(xx-DOORX)<h*.45)continue;if(!vis(xx,h))continue
   const jump=o.cheer?Math.abs(sin(t*9+i))*o.cheer*h*.08:0
   const face=o.face?o.face(i,xx,k):o.cheer?['happy','laugh','grin','happy'][i%4]:['curious','smile','neutral','curious','smile'][i%5]
   const pose=o.clap?(((t*5.5+i*.37)%1)<.5?'wave':'idle'):o.cheer&&i%3===0?'wave':undefined
   crowdP(c,xx,T2.lip+h*.47-jump,h,t+i*.3,i,{face,pose,flip:o.flip?o.flip(i,xx):undefined})}
  // aisle steps at the door
  const nx=k<TIERS.length-1?TIERS[k+1].lip:FR.lip
  riser(c,T2.lip,nx,h)
  R(c,DOORX-h*.4,T2.lip-h*.02,h*.8,nx-T2.lip,'#2e2038',Math.max(2,h*.012));L(c,'#ffd27a55',Math.max(2,h*.02),DOORX-h*.38,T2.lip+2,DOORX+h*.38,T2.lip+2)
  if(k===0&&o.door)o.door()})
 // front row: seat backs, then our people (+ strangers), then the stage lip
 const fh=FR.h
 for(let x=-260;x<LW+300;x+=280){R(c,x-fh*.21,FR.lip-fh*.36,fh*.42,fh*.4,'#b0202e',6,fh*.06);R(c,x-fh*.17,FR.lip-fh*.32,fh*.34,fh*.06,'#d8404a',0,fh*.03)}
 const cs=o.cast||{},fy=FR.lip+fh*.47,jj=(k)=>o.cheer?Math.abs(sin(t*9+k))*o.cheer*fh*.06:0
 const strangers=[-260,20,300,480,2400,2680]
 strangers.forEach((x,k)=>{if(vis(x,fh))crowdP(c,x,fy-jj(k+3),fh,t+k,k+11,{face:o.face?o.face(k+500,x,9):o.cheer?'happy':'curious',pose:o.clap?(((t*5.5+k*.37)%1)<.5?'wave':'idle'):undefined})})
 const P2=(k,d)=>({pose:'idle',face:'smile',...d,...(cs[k]||{})})
 if(vis(CAST.thomas,fh)){const p=P2('thomas',{});thomas(c,CAST.thomas,fy-jj(1),fh,t,p)}
 if(vis(CAST.felix,fh)){const p=P2('felix',{face:'smile'});felix(c,CAST.felix,fy-jj(2),fh*.97,t,p.face)}
 if(vis(CAST.meyer,fh))castP(c,CAST.meyer,fy-jj(3),fh*.95,t+1,P2('meyer',{}),MEYER)
 if(vis(CAST.becker,fh))castP(c,CAST.becker,fy-jj(4),fh*.95,t+2,P2('becker',{}),BECKER)
 if(vis(CAST.vogel,fh))castP(c,CAST.vogel,fy-jj(5),fh,t+3,P2('vogel',{face:'neutral'}),VOGEL)
 // Wurst standing on her seat cushion (seat top = lip line), tiny bow on the collar
 if(vis(CAST.wurst,fh)){const p=P2('wurst',{face:'happy'}),wx=CAST.wurst,wy=FR.lip-4-jj(6)*1.4,wh=fh*.28
  R(c,wx-fh*.2,FR.lip-6,fh*.4,30,'#d8404a',5,10);shadow(c,wx,wy,wh*.45);wurst(c,wx,wy,wh,t,{pose:p.pose,face:p.face,flip:p.flip})
  bow(c,wx+(p.flip?-1:1)*wh*.36,wy-wh*.62,wh/260)}
 o.afterFront&&o.afterFront()
 // stage lip
 R(c,-320,FR.lip-8,LW+640,400,'#120c1c',0);L(c,'#e8a62a',8,-320,FR.lip-6,LW+320,FR.lip-6)
 for(let x=-300;x<LW+300;x+=60)O(c,x,FR.lip+26,10,6,(x/60)%2?'#ff70c0':'#ffd84a',0)
 // stage spill light on the front row
 c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,FR.lip-500,0,FR.lip);g.addColorStop(0,'#ffd8a000');g.addColorStop(1,'#ffd8a033');c.fillStyle=g;c.fillRect(-320,FR.lip-500,LW+640,500);c.restore()
 if(o.flicker){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=o.flicker*(.5+.25*sin(t*31)+.15*sin(t*17));c.fillStyle='#ff7a2a33';c.fillRect(-320,300,LW+640,1300);c.restore()}}
const AUDK='hallAudP6'
function revCam(c,a:Cam,b:Cam,u,o,post?,co:any={}){return cam(c,AUDK,a,b,u,'inside',(v)=>audience(c,t0of(c),v,o),post,co)}
let tNow=0;const t0of=(_c)=>tNow
// handcuffs insert (screen space): two wrists in leather sleeves, cuffs swing in and close at CUFF
function cuffsInsert(c,t,u){const sk='#eecaa6',jk='#2a201c'
 c.fillStyle='#1a1028';c.fillRect(0,0,1920,1080);light(c,960,520,900,'#5a3a8a',.6);light(c,1300,300,500,'#ffd8a0',.25)
 const [sx,sy]=shake(t,t>CUFF&&t<CUFF+.25?10:0);c.save();c.translate(sx,sy);c.translate(960,600);c.scale(1+u*.06,1+u*.06);c.translate(-960,-600)
 for(const d of [-1,1]){c.save();c.translate(960+d*170,640);c.rotate(d*.32)
  R(c,-130,-90,260,620,jk,8,60);R(c,-120,-70,30,560,'#3a2c26',0)                       // sleeve
  O(c,0,-150,92,104,sk,8);O(c,d*-62,-176,30,48,sk,7,d*.4)                               // fist + thumb
  for(let k=0;k<3;k++)L(c,INK,5,-60+k*40,-210,-60+k*40,-182)
  c.restore()}
 const k=E((t-(CUFF-.5))/.5),close=t>CUFF
 for(const d of [-1,1]){c.save();c.translate(960+d*170,640);c.rotate(d*.32);c.translate(0,-60+(1-k)*-260);c.rotate((1-k)*d*1.2)
  c.lineWidth=34;c.strokeStyle=INK;c.beginPath();c.ellipse(0,0,112,42,0,close?0:.5,close?2*PI:2*PI-.2);c.stroke();c.lineWidth=20;c.strokeStyle='#c8d2dc';c.stroke()
  c.lineWidth=6;c.strokeStyle='#ffffff';c.beginPath();c.ellipse(0,-4,100,34,0,PI*1.1,PI*1.6);c.stroke();R(c,-d*130-22,-28,44,56,'#9aa4ae',6,8);c.restore()}
 // chain between the cuffs
 for(let i=0;i<5;i++){const x=mix(960-170+130*.95,960+170-130*.95,i/4),y=600+(1-k)*-260+sin(i/4*PI)*30;O(c,x,y,16,10,'#c8d2dc',6)}
 c.restore()
 if(close&&t<CUFF+.3){sparkle(c,960-170,560,90,(t-CUFF)/.3);sparkle(c,960+170,560,90,(t-CUFF)/.3)}}

// ================================================================ SHOTS
const HALL='hallNB'
// 1 · «Freitag, zwölf Uhr.» crane over the audience up to the stage
add(B.t0,B.saal-.04,(c,t,u)=>{cam(c,HALL,[1.16,1300,1160],[1.02,1300,900],u,'inside',(v)=>{HA.hallBeams(c,t,1);hallPeople(c,t,{lenaFace:'neutral'})})
 kwI(c,t,B.frei,B.saal,'FREITAG, 12 UHR',960,250,120,'#ffffff','#ffe9a0')})
// 2 · «Ein riesiger Saal. Flutlicht.» widest view, the spots slam on at «Flutlicht»
add(B.saal-.04,B.zehn-.04,(c,t,u)=>{const on=t>=B.flut,[sx,sy]=shake(t,on&&t<B.flut+.3?6:0);c.save();c.translate(sx,sy)
 cam(c,HALL,[.95,1300,820],[.98,1330,760],u,'inside',(v)=>{HA.hallBeams(c,t,on?1.25:.45);hallPeople(c,t,{lenaFace:'neutral'})},()=>{
  if(!on){c.save();c.globalAlpha=.35;c.fillStyle='#05030c';c.fillRect(0,0,1920,1080);c.restore()}
  else for(const x of [300,760,1300,1840,2300])light(c,(x-1300)*.93+960,120,380,'#fff2c8',.35*(1-E((t-B.flut)/.8))+.1)})
 c.restore();flash(c,(t-B.flut+.02)/.35)})
// 3 · «Zehn Köchinnen.» crane along the stations
add(B.zehn-.04,B.lena-.04,(c,t,u)=>{cam(c,HALL,[1.42,880,880],[1.5,1520,860],u,'inside',(v)=>{HA.hallBeams(c,t,1);hallPeople(c,t,{lenaFace:'neutral'})},null,{lin:1})
 kwI(c,t,B.zehn,B.lena+.1,'10 KÖCHINNEN',960,250,120,'#ffd84a','#ff9a00')})
// 4 · «Lena tritt auf die Bühne.» she walks in from the right along the front of the stations, a spotlight follows her
add(B.lena-.04,B.tusch-.04,(c,t,u)=>{const k=E((t-B.lena)/1.3),x=mix(2500,1860,k),y=985
 cam(c,HALL,[1.85,2180,830],[1.95,1960,830],u,'inside',(v)=>{HA.hallBeams(c,t,.7);light(c,x,y-200,240,'#fff2c8',.4)
  hallPeople(c,t,{lenaFront:true,lookX:x,front:()=>lena(c,x,y,hS(y),t,{pose:k<.98?'walk':'idle',face:k<.6?'neutral':'smile',flip:true})})})})
// 5 · «Der Saal tuschelt. Die Lena ist zurück?» over the audience: people lean to each other, Lena small on the stage behind
add(B.tusch-.04,B.feuer-.04,(c,t,u)=>{
 cam(c,HALL,[1.55,1000,1160],[1.65,1120,1150],u,'inside',(v)=>{HA.hallBeams(c,t,.6)
  hallPeople(c,t,{lenaFront:true,front:()=>lena(c,1860,985,hS(985),t,{pose:'idle',face:'neutral'}),
   aud:{face:(i)=>(Math.floor(t*4+i)%3===0?'talk':['curious','surprised','talk','curious'][i%4]),flip:(i)=>i%2===0}})})
 bubble(c,t,B.zur-.05,B.feuer,'Die Lena ist zurück?',1240,300,1090,560,54)
 bubble(c,t,B.tusch+.15,B.zur+.2,'Psst …',560,380,640,600,44)})
// 6a · «Feuer» — flambé at station 3 (row 1, centre)
const fireShot=(Si,t0,t1)=>add(t0,t1,(c,t,u)=>{const Sx=ST[Si];cam(c,HALL,[2.9,Sx.x+60,Sx.y-160],[3.2,Sx.x+60,Sx.y-170],u,'inside',(v)=>{HA.hallBeams(c,t,.5)
  hallPeople(c,t,{aud:false,afterRow1:()=>firePan(c,Sx.x+80*Sx.s,Sx.y-262*Sx.s,Sx.s*1.3,t,E((t-t0)/.15)*(1-.3*E((t-t0-.4)/.3)))})})
 kwI(c,t,t0+.04,t1,'FEUER',1480,300,110,'#ffd23a','#ff5a1a')})
fireShot(2+5,B.feuer-.04,B.messer-.04)
// 6b · «Messer» — knife chopping at station 6 (row 1 left)
add(B.messer-.04,B.dampf-.04,(c,t,u)=>{const Sx=ST[5];cam(c,HALL,[3.1,Sx.x+40,Sx.y-160],[3.0,Sx.x+80,Sx.y-160],u,'inside',(v)=>{HA.hallBeams(c,t,.4)
  hallPeople(c,t,{aud:false,cook:(i)=>i===5?{face:'think',pose:'point'}:null,afterRow1:()=>chopKnife(c,Sx.x+40*Sx.s,Sx.y-258*Sx.s,Sx.s*1.1,t)})})
 kwI(c,t,B.messer,B.dampf,'MESSER',1480,300,110,'#ffffff','#cfe6ff')})
// 6c · «Dampf» — steam clouds over station 3 (back row)
add(B.dampf-.04,B.jury-.04,(c,t,u)=>{const Sx=ST[2];cam(c,HALL,[2.8,Sx.x,Sx.y-170],[3.0,Sx.x,Sx.y-190],u,'inside',(v)=>{HA.hallBeams(c,t,.4)
  hallPeople(c,t,{aud:false,cook:(i)=>i===2?{face:'happy'}:null,afterRow1:()=>bigSteam(c,Sx.x-70*Sx.s,Sx.y-300*Sx.s,Sx.s,t)})})
 kwI(c,t,B.dampf,B.jury,'DAMPF',1480,300,110,'#ffffff','#e0e0f0')})
// 7 · «Die Jury probiert.» the three jurors taste (spoons), think → happy
add(B.jury-.04,B.reihe-.04,(c,t,u)=>{const ok=t>B.probiert+.4
 cam(c,HALL,[2.3,2230,1110],[2.45,2290,1100],u,'inside',(v)=>{HA.hallBeams(c,t,.6);light(c,2260,1000,300,'#fff2c8',.25)
  hallPeople(c,t,{aud:false,jury:(k)=>({pose:k===1?'point':'idle',face:ok?['happy','proud','smile'][k]:['think','curious','think'][k]}),
   juryProp:()=>HA.JURY.forEach(([x,y],k)=>{const lift=Math.abs(sin(t*3+k));spoon(c,x+(k===1?-105:105),HA.JURYTABLE.top+30-lift*18,1.1,k===1?.6:-.6)})})
  if(ok)for(let k=0;k<3;k++)sparkle(c,HA.JURY[k][0],HA.JURY[k][1]-HA.JURYH*1.05,60,(t-B.probiert-.4-k*.15)/.6)},null,{noFront:1})})
// 8 · front row (REVERSE angle, from the stage): pan along the row, everyone reacts on their name
const PANK=[[B.reihe,560],[B.du+.05,CAST.thomas],[B.felix+.05,CAST.felix],[B.meyer+.1,CAST.meyer],[B.becker+.1,CAST.becker],[B.vogel+.1,CAST.vogel],[B.wurst,CAST.wurst-40],[B.ploetz,CAST.wurst-20]]
const panX=(t)=>{for(let i=0;i<PANK.length-1;i++){const [a,xa]=PANK[i],[b,xb]=PANK[i+1];if(t<b)return mix(xa,xb,E((t-a)/(b-a)))}return PANK[PANK.length-1][1]}
add(B.reihe-.04,B.ploetz-.04,(c,t,u)=>{const on=(a)=>t>a
 const Z=mix(1.75,2.15,E((t-B.vogel)/1.6)),fx=Math.min(2600-1000/Z,panX(t))
 tNow=t;revCam(c,[Z,fx,1065],[Z,fx,1060],0,{cast:{
   thomas:on(B.du)?{pose:t<B.du+1?'wave':'idle',face:'happy'}:{face:'smile'},
   felix:{face:on(B.felix)?(t<B.felix+.8?'talk':'smile'):'smile'},
   meyer:on(B.meyer)?{pose:t<B.meyer+.9?'wave':'idle',face:'happy'}:{face:'smile'},
   becker:on(B.becker)?{pose:t<B.becker+.9?'wave':'idle',face:'laugh'}:{face:'smile'},
   vogel:on(B.vogel)?{face:'proud',pose:t<B.vogel+.6?'point':'idle'}:{face:'neutral'},
   wurst:on(B.wurst-.1)?{face:'proud',pose:'idle'}:{face:'happy'}},
  afterFront:()=>{if(on(B.wurst))sparkle(c,CAST.wurst+40,FR.lip-150,90,(t-B.wurst)/.8)}})
 plate2(c,t,B.reihe,B.du+.6,'KOCH-MEISTERSCHAFT','1. REIHE',930)})
// 9 · «Plötzlich fängt bei Lena eine Pfanne Feuer.» close on Lena, the pan flares up → «FEUER!»
const FIRE0=B.pfanne+.25
const fireAmt=(t)=>t<FIRE0?0:t<B.deckel+.25?E((t-FIRE0)/.2)*(1+.1*sin(t*9)):Math.max(0,1-(t-B.deckel-.25)/.12)
add(B.ploetz-.04,B.ganze-.04,(c,t,u)=>{const f=fireAmt(t),[sx,sy]=shake(t,f>0&&t<FIRE0+.5?9:0);c.save();c.translate(sx,sy)
 cam(c,HALL,[2.5,S8.x+20,S8.y-150],[2.75,S8.x+40,S8.y-160],u,'inside',(v)=>{HA.hallBeams(c,t,.6)
  hallPeople(c,t,{aud:false,fire:f,lenaPose:f>0?'panic':'point',lenaFace:f>0?'shocked':'think'})})
 c.restore();if(f>0)tint(c,'#ff7a2a',.18*f,'soft-light');flash(c,(t-FIRE0)/.3)
 kwI(c,t,FIRE0+.02,B.ganze+.4,'FEUER!',1400,260,170,'#ffd23a','#ff3b1a')})
// 10 · «Der ganze Saal hält die Luft an.» reverse wide: everybody frozen, orange flicker
add(B.ganze-.04,B.sie-.04,(c,t,u)=>{tNow=t;revCam(c,[1.08,1300,930],[1.22,1300,960],u,{flicker:.9,
  face:(i)=>['shocked','scared','surprised','shocked','aah'][i%5],cast:{thomas:{face:'shocked'},felix:{face:'shock'},meyer:{face:'scared'},becker:{face:'shocked'},vogel:{face:'surprised'},wurst:{face:'scared'}}})
 })
// 11 · «Sie legt einen Deckel drauf.» the lid comes down, flames gone, smoke puff
add(B.sie-.04,B.ganz-.04,(c,t,u)=>{const f=fireAmt(t),lid=clamp((t-(B.deckel-.3))/.55)
 cam(c,HALL,[2.9,S8.x+40,S8.y-170],[3.1,S8.x+50,S8.y-175],u,'inside',(v)=>{HA.hallBeams(c,t,.5)
  hallPeople(c,t,{aud:false,fire:f,lid,lenaPose:'point',lenaFace:t<B.deckel+.3?'think':'neutral',afterRow1:()=>smoke(c,FIRE[0],FIRE[1]-30,S8.s*1.3,t,(t-B.deckel-.25)/1.2)})})
 if(f>0)tint(c,'#ff7a2a',.18*f,'soft-light')})
// 12 · «Ganz ruhig und lächelt.» push-in, she smiles; relief
add(B.ganz-.04,B.dritter-.04,(c,t,u)=>{cam(c,HALL,[2.3,S8.x-10,S8.y-140],[2.75,LX,S8.y-170],u,'inside',(v)=>{HA.hallBeams(c,t,.8);light(c,LX,S8.y-220,180,'#fff2c8',.3)
  hallPeople(c,t,{aud:false,lid:1,fire:0,lenaPose:'idle',lenaFace:t<B.laech?'neutral':'smile',afterRow1:()=>smoke(c,FIRE[0],FIRE[1]-30,S8.s*1.3,t,(t-B.deckel-.25)/1.8)})
  if(t>B.laech)sparkle(c,LX+90,S8.y-250,60,(t-B.laech)/.6)})})
// 13 · results: host + envelope → winner waves (spot on her) → plate
const envAt=(c,t,ta)=>(x,y,h)=>{envelope(c,x-.33*h,y-.64*h,h/520,(t-ta)/.45,(t-ta-.5)/.5,t)}
const hostShot=(t0,t1,ta,Zb:Cam,Ze:Cam)=>add(t0,t1,(c,t,u)=>{cam(c,HALL,Zb,Ze,u,'inside',(v)=>{HA.hallBeams(c,t,.9);light(c,1960,640,260,'#fff2c8',.3)
  hallPeople(c,t,{hostPose:'phone',hostFace:talk(t,ta,ta+.8)||'smile',envelope:envAt(c,t,ta-.4),aud:false})})})
const winShot=(t0,t1,Si,l2,place)=>add(t0,t1,(c,t,u)=>{const Sx=ST[Si]
 cam(c,HALL,[2.3,Sx.x+60,Sx.y-140],[2.45,Sx.x+40,Sx.y-150],u,'inside',(v)=>{HA.hallBeams(c,t,.6);light(c,Sx.x,Sx.y-200,200,'#fff2c8',.55)
  hallPeople(c,t,{aud:false,cook:(i)=>i===Si?{pose:'wave',face:'happy'}:{face:'smile'}})})
 plate2(c,t,t0+.05,t1+.3,place,l2,920)})
hostShot(B.dritter-.04,B.schmidt-.1,B.dritter,[2.2,1880,720],[2.35,1900,715])
winShot(B.schmidt-.1,B.zweiter-.04,SCHMIDT,'FRAU SCHMIDT','3. PLATZ')
hostShot(B.zweiter-.04,B.koch-.1,B.zweiter,[2.6,1930,700],[2.75,1935,695])
winShot(B.koch-.1,B.alle-.04,KOCH,'FRAU KOCH','2. PLATZ')
// 14 · «Alle schauen auf Lena.» wide stage, every head turns to her, the spots converge
add(B.alle-.04,B.trommel-.1,(c,t,u)=>{const look=t>B.alle+.15
 cam(c,HALL,[1.3,1500,860],[1.55,1700,860],u,'inside',(v)=>{HA.hallBeams(c,t,.5);for(let k=0;k<3;k++)light(c,mix(1000+k*500,LX,E((t-B.alle)/.9)),S8.y-200,230,'#fff2c8',.3)
  hallPeople(c,t,{lookX:look?LX:undefined,hostPose:'idle',lenaFace:'worried',cook:(i)=>({face:look?'curious':'neutral'}),jury:(k)=>({face:look?'curious':'neutral'}),aud:{flip:(i,x)=>look?x>LX:undefined}})})})
// 15 · DRUMROLL: whip over the faces — Lena · Thomas · Wurst · Felix · Kralle in the doorway
const DR=[B.trommel-.1,B.trommel+.3,B.trommel+.7,B.trommel+1.1,B.trommel+1.5,B.lenaW-.02]
add(DR[0],DR[1],(c,t,u)=>{const [sx,sy]=shake(t,3);c.save();c.translate(sx,sy);cam(c,HALL,[3.0,LX+10,S8.y-185],[3.2,LX+10,S8.y-190],u,'inside',(v)=>{HA.hallBeams(c,t,.6);hallPeople(c,t,{aud:false,lenaFace:'worried'})});c.restore();whip(c,u*2.5,1)})
add(DR[1],DR[2],(c,t,u)=>{tNow=t;const [sx,sy]=shake(t,3);c.save();c.translate(sx,sy);revCam(c,[3.1,CAST.thomas,1075],[3.3,CAST.thomas+10,1080],u,{cast:{thomas:{face:'worried'}}});c.restore();whip(c,u*2.5,-1)})
add(DR[2],DR[3],(c,t,u)=>{tNow=t;const [sx,sy]=shake(t,3);c.save();c.translate(sx,sy);revCam(c,[3.6,CAST.wurst-20,1165],[3.8,CAST.wurst-20,1170],u,{cast:{wurst:{face:'listening'}}});c.restore();whip(c,u*2.5,1)})
add(DR[3],DR[4],(c,t,u)=>{tNow=t;const [sx,sy]=shake(t,3);c.save();c.translate(sx,sy);revCam(c,[3.1,CAST.felix,1080],[3.3,CAST.felix,1085],u,{cast:{felix:{face:'shock'}}});c.restore();whip(c,u*2.5,-1)})
add(DR[4],DR[5],(c,t,u)=>{tNow=t;revCam(c,[3.2,DOORX,DOORY-120],[3.6,DOORX,DOORY-110],u,{door:()=>{light(c,DOORX,DOORY-120,200,'#ffd27a',.3);kralle(c,DOORX,DOORY,205,t,{pose:'idle',face:'smug',flip:true})}});whip(c,u*2.5,1)
 vignette(c,.5)})
// 16 · «Erster Platz: LENA!» spotlight burst on Lena
add(DR[5],B.springt-.04,(c,t,u)=>{const k=t>B.lenaW+.08,[sx,sy]=shake(t,t<B.lenaW+.4?8:0);c.save();c.translate(sx,sy)
 cam(c,HALL,[2.4,LX+20,S8.y-160],[2.15,LX+40,S8.y-150],u,'inside',(v)=>{HA.hallBeams(c,t,1.2);light(c,LX,S8.y-200,300,'#fff2c8',.6)
  hallPeople(c,t,{aud:false,lenaPose:k?'wave':'idle',lenaFace:k?(t<B.lenaW+.45?'surprised':'happy'):'worried',lookX:LX,cook:(i)=>({face:'happy'})})})
 c.restore();flash(c,(t-B.lenaW)/.4)
 kwI(c,t,B.lenaW+.02,B.springt+.3,'1. PLATZ: LENA!',960,250,140,'#ffd84a','#ff9a00')})
// 17 · «Der Saal springt auf. Konfetti.» reverse wide: everybody jumps, confetti burst
add(B.springt-.04,B.check-.04,(c,t,u)=>{tNow=t;const up=E((t-B.springt)/.35)
 revCam(c,[1.15,1300,940],[1.05,1320,900],u,{cheer:up,cast:{thomas:{pose:'wave',face:'laugh'},felix:{face:'smile'},meyer:{pose:'wave',face:'happy'},becker:{pose:'wave',face:'laugh'},vogel:{pose:'wave',face:'happy'},wurst:{pose:'bark',face:Math.floor(t*4)%2?'bark':'happy'}}})
 HA.confetti(c,t,B.konf,200)})
// 18 · «Ein Check über 100.000 Euro.» host hands over the cheque
add(B.check-.04,B.sucht-.04,(c,t,u)=>{const k=E((t-B.check-.2)/.7)
 cam(c,HALL,[2.0,1880,830],[2.2,1880,820],u,'inside',(v)=>{HA.hallBeams(c,t,1);light(c,1880,780,320,'#fff2c8',.35)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,cook:(i)=>({face:'happy'}),front:()=>{const hh=hS(LF[1])
   host(c,HF[0],HF[1],hS(HF[1]),t,{pose:k<1?'point':'wave',face:'happy',flip:true});lena(c,LF[0],LF[1],hh,t,{pose:'idle',face:k<.9?'surprised':'happy'})
   cheque(c,mix(HF[0]-90,LF[0]+70,k),LF[1]-hh*.62-k*12,.55*HA.hallS(LF[1])*1.4,-.06+.03*sin(t*3))}})})
 HA.confetti(c,t,B.konf,200);kwI(c,t,B.hundert,B.sucht+.2,'100.000 €',960,240,150,'#7cf03a','#22b14c')})
// 19 · «Und Lena sucht im ganzen Saal nur ein Gesicht.» Lena looks around → her POV: pan over the audience to Thomas
add(B.sucht-.04,B.sucht+1.05,(c,t,u)=>{const hh=hS(LF[1])
 cam(c,HALL,[2.6,LF[0]+20,LF[1]-hh*.72],[2.8,LF[0]+20,LF[1]-hh*.74],u,'inside',(v)=>{HA.hallBeams(c,t,.8)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>{lena(c,LF[0],LF[1],hh,t,{pose:'idle',face:'curious',flip:Math.floor((t-B.sucht)*1.6)%2===1})
   cheque(c,LF[0]+70,LF[1]-hh*.62-12,.55*HA.hallS(LF[1])*1.4,-.06)}})})})
add(B.sucht+1.05,B.deins-.04,(c,t,u)=>{tNow=t;revCam(c,[1.9,2000,1130],[2.1,CAST.thomas+60,1110],u,{face:(i)=>['happy','smile','grin'][i%3],cast:{thomas:{face:'smile'}}},null,{blur:2})
 vignette(c,.45)})
// 20 · «Deins.» split screen: Thomas (left) · Lena (right), eyes meet
add(B.deins-.04,B.proz-.1,(c,t,u)=>{tNow=t;const hh=hS(LF[1])
 c.save();c.beginPath();c.rect(0,0,960,1080);c.clip();revCam(c,[3.3,CAST.thomas,1080],[3.6,CAST.thomas,1085],u,{cast:{thomas:{face:'happy'}}},null,{W:960});c.restore()
 c.save();c.translate(960,0);c.beginPath();c.rect(0,0,960,1080);c.clip()
 cam(c,HALL,[3.4,LF[0],LF[1]-hh*.8],[3.7,LF[0],LF[1]-hh*.8],u,'inside',(v)=>{HA.hallBeams(c,t,.8);hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>lena(c,LF[0],LF[1],hh,t,{pose:'idle',face:'smile',flip:true})})},null,{W:960})
 c.restore();R(c,952,-10,16,1100,'#ffd84a',6)
 heart(c,960,300,1.1,(t-B.deins-.2)/1.4)})
// 21 · «100 Prozent.» Lena + cheque, hearts, big 100 %
add(B.proz-.1,B.kralle-.04,(c,t,u)=>{const hh=hS(LF[1])
 cam(c,HALL,[2.5,LF[0]+40,LF[1]-hh*.66],[2.7,LF[0]+40,LF[1]-hh*.68],u,'inside',(v)=>{HA.hallBeams(c,t,1)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>{lena(c,LF[0],LF[1],hh,t,{pose:'idle',face:'happy'});cheque(c,LF[0]+70,LF[1]-hh*.62-12,.55*HA.hallS(LF[1])*1.4,-.06+.03*sin(t*3))}})})
 heart(c,1500,420,1.0,(t-B.proz)/1.2);heart(c,560,460,.8,(t-B.proz-.25)/1.2);flash(c,(t-B.proz)/.35)
 kwI(c,t,B.proz,B.kralle,'100 %',960,250,180,'#ff8ab0','#ff3b6a')})
// 22 · Kralle runs up the aisle, jumps on the stage and rips the cheque out of her hand
const KJ0=B.kralle+.1,KJ1=B.reisst-.15,GRAB=B.reisst+.2
function kPath(t){const w=clamp((t-KJ0)/(KJ1-KJ0))
 if(w<.45){const p=w/.45;return {x:mix(AISLE,1300,p),y:mix(1350,1080,p),air:0,run:1}}
 if(w<.75){const p=(w-.45)/.3;return {x:mix(1300,1440,p),y:mix(1080,LF[1]-5,p),air:sin(p*PI)*120,run:1}}
 const p=(w-.75)/.25;return {x:mix(1440,KX,E(p)),y:LF[1]-5,air:0,run:p<1?1:0}}
add(B.kralle-.04,B.gehoert-.04,(c,t,u)=>{const K=kPath(t),got=t>GRAB,hh=hS(LF[1])
 cam(c,HALL,[1.45,1400,980],[1.8,1640,900],u,'inside',(v)=>{HA.hallBeams(c,t,.8)
  hallPeople(c,t,{lenaFront:true,hostFront:true,front:()=>{
   host(c,HF[0]+60,HF[1],hS(HF[1]),t,{pose:'idle',face:t>B.kralle+.4?'shocked':'happy',flip:true})
   lena(c,LF[0],LF[1],hh,t,{pose:'idle',face:got?'shocked':t>B.kralle+.5?'surprised':'happy',flip:true})
   if(K.y<1060){kralle(c,K.x,K.y-K.air,hS(K.y),t,{pose:K.run?'run':'point',face:got?'smug':'sly',flip:false})}
   const gk=E((t-GRAB+.1)/.25);cheque(c,mix(LF[0]+70,K.x+105,gk),LF[1]-hh*.62-12,.55*HA.hallS(LF[1])*1.4,mix(-.06,.15,gk)+(got?.06*sin(t*12):0))},
   aud:{face:(i)=>t>B.kralle+.3?['shocked','surprised','scared'][i%3]:'happy',flip:(i,x)=>t>B.kralle+.3?x>K.x:undefined}})
  const K2=kPath(t);if(K2.y>=1060)kralle(c,K2.x,K2.y,hS(K2.y)*.85,t,{pose:'run',face:'sly'})})
 if(t>GRAB&&t<GRAB+.3)flash(c,(t-GRAB)/.3)})
// 23 · «Das gehört mir. Und nächsten Freitag noch 100.000.» close on Kralle with the cheque up, Lena shocked
const KX=LF[0]-215
add(B.gehoert-.04,B.hinter-.04,(c,t,u)=>{const hh=hS(LF[1])
 cam(c,HALL,[2.5,KX+80,LF[1]-hh*.62],[2.7,KX+60,LF[1]-hh*.64],u,'inside',(v)=>{HA.hallBeams(c,t,.7)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>{lena(c,LF[0],LF[1],hh,t,{pose:'idle',face:'shocked',flip:true})
   kralle(c,KX,LF[1]-5,hS(LF[1]),t,{pose:'idle',face:talk(t,B.gehoert,B.noch+.9,'smug')||'smug'});cheque(c,KX+105,LF[1]-hh*.62,.55*HA.hallS(LF[1])*1.4,.12+.05*sin(t*6))}})})
 kwI(c,t,B.noch,B.hinter+.1,'NOCH 100.000 €?!',960,230,120,'#ff5a5a','#c4001a')})
// 24 · «Hinter ihm legen sich zwei Hände auf seine Schultern.» two officers step out behind him; hands land on his shoulders
const HANDS=B.haende+.05
const copPos=(t)=>{const k=E((t-B.hinter-.1)/1.0);return [[mix(KX-200,KX-125,k),mix(830,LF[1]-30,k)],[mix(KX+40,KX+85,k),mix(830,LF[1]-40,k)]]}
function arrest(c,t,o:any={}){const hh=hS(LF[1]),kh=hS(LF[1]),P=o.cops||copPos(t),on=t>HANDS
 P.forEach(([x,y],k)=>cop(c,x,y,hS(y),t+k,{pose:o.copPose?.[k]||'idle',face:o.copFace?.[k]||'neutral',flip:k===1}))
 lena(c,LF[0]+(o.lenaDx||0),LF[1],hh,t,{pose:'idle',face:o.lenaFace||'shocked',flip:true})
 kralle(c,KX,LF[1]-5,kh,t,{pose:o.kPose||'idle',face:o.kFace||(on?'surprised':'smug')})
 if(o.cheque!==false)cheque(c,o.chX??KX+105,o.chY??LF[1]-hh*.62,.55*HA.hallS(LF[1])*1.4,.12+.05*sin(t*6))
 if(on){const a=E((t-HANDS)/.15);for(const d of [-1,1]){const sx=KX+d*kh*.17,sy=LF[1]-5-kh*.6-(1-a)*30
   c.save();c.globalAlpha=a;L(c,INK,kh*.075,sx+d*kh*.08,sy+kh*.06,sx,sy);L(c,'#2c4f86',kh*.055,sx+d*kh*.08,sy+kh*.06,sx+d*kh*.01,sy+kh*.01);O(c,sx,sy-kh*.005,kh*.05,kh*.038,'#f5d3b3',Math.max(2,kh*.009));c.restore()}}}
add(B.hinter-.04,B.polizei-.04,(c,t,u)=>{const hh=hS(LF[1])
 cam(c,HALL,[2.3,KX+40,LF[1]-hh*.6],[2.6,KX,LF[1]-hh*.7],u,'inside',(v)=>{HA.hallBeams(c,t,.6)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>arrest(c,t,{})})})
})
// 25 · «Polizei. Mitkommen. Illegale Kredite. Erpressung.»
add(B.polizei-.04,B.geld-.04,(c,t,u)=>{const hh=hS(LF[1]),P=copPos(99)
 cam(c,HALL,[2.0,KX+150,LF[1]-hh*.55],[2.15,KX+120,LF[1]-hh*.58],u,'inside',(v)=>{HA.hallBeams(c,t,.6)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>arrest(c,t,{cops:P,copFace:[talk(t,B.polizei,B.erpress+.5)||'neutral','annoyed'],copPose:['point','idle'],kFace:t<B.illegal?'scared':'worried',kPose:'idle',lenaFace:t<B.illegal?'surprised':'curious'})})})
 kwPill(c,t,B.polizei,B.mitk+.1,'POLIZEI!',1520,250,70,'#2c4f86')
 kwPill(c,t,B.illegal,B.erpress-.05,'ILLEGALE KREDITE',1440,250,70,'#e5302a')
 kwPill(c,t,B.erpress,B.geld,'ERPRESSUNG',1440,250,70,'#e5302a')})
// 26 · «Und das Geld wurde Ihnen längst zurückgezahlt.» the officer takes the cheque back and gives it to Lena; stamp
add(B.geld-.04,B.schellen-.04,(c,t,u)=>{const hh=hS(LF[1]),P=copPos(99),k=E((t-B.geld-.3)/.8)
 cam(c,HALL,[2.2,KX+170,LF[1]-hh*.6],[2.35,KX+190,LF[1]-hh*.6],u,'inside',(v)=>{HA.hallBeams(c,t,.7)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>arrest(c,t,{cops:P,copFace:[talk(t,B.geld,B.zurueck+.8)||'neutral','smile'],copPose:['point','idle'],kFace:'shocked',kPose:'idle',lenaFace:k>.9?'happy':'surprised',chX:mix(KX+105,LF[0]+70,k),chY:mix(LF[1]-hh*.62,LF[1]-hh*.62-12,k)})})})
 stamp(c,t,B.zurueck,'ZURÜCKGEZAHLT',900,950)})
// 27 · «Handschellen.» insert: cuffs click shut → «FESTGENOMMEN»
add(B.schellen-.04,B.klatscht-.04,(c,t,u)=>{cuffsInsert(c,t,u);flash(c,(t-CUFF)/.3)
 kwI(c,t,CUFF+.02,B.klatscht+.2,'FESTGENOMMEN',960,900,140,'#ff5a5a','#c4001a')})
// 28 · «Der ganze Saal klatscht.» wide: the officers lead Kralle off to the left, the audience applauds
add(B.klatscht-.04,B.umarmt-.04,(c,t,u)=>{const k=clamp((t-B.klatscht)/1.8),x=mix(KX,KX-520,k)
 cam(c,HALL,[1.2,1450,900],[1.3,1500,890],u,'inside',(v)=>{HA.hallBeams(c,t,1)
  hallPeople(c,t,{lenaFront:true,hostFront:true,cook:(i)=>({face:'happy',pose:((t*5+i*.3)%1)<.5?'wave':'idle'}),jury:(k2)=>({face:'happy'}),aud:{clap:1,face:(i)=>['happy','laugh','grin'][i%3]},front:()=>{
   host(c,HF[0]+60,HF[1],hS(HF[1]),t,{pose:'wave',face:'happy',flip:true});lena(c,LF[0],LF[1],hS(LF[1]),t,{pose:'wave',face:'happy'})
   cheque(c,LF[0]+70,LF[1]-hS(LF[1])*.62-12,.55*HA.hallS(LF[1])*1.4,-.06)
   cop(c,x-80,LF[1]-20,hS(LF[1]-20),t,{pose:'walk',face:'neutral',flip:true});kralle(c,x,LF[1]-5,hS(LF[1]),t,{pose:'walk',face:'sad',flip:true});cop(c,x+90,LF[1]-20,hS(LF[1]-20),t+1,{pose:'walk',face:'neutral',flip:true})}})})
 HA.confetti(c,t,B.klatscht+.3,140)})
// 29 · «Lena umarmt dich.» Thomas comes up, they hug; Lena: «Danke, dass du zurückgekommen bist.»
const TH=[LF[0]-150,LF[1]+5]
add(B.umarmt-.04,B.und-.04,(c,t,u)=>{const k=E((t-B.umarmt)/.6),tx=mix(TH[0]-260,TH[0],k),hug=k>.95,lx=mix(LF[0],LF[0]-40,E((t-B.umarmt-.5)/.4))
 cam(c,HALL,[2.3,1700,LF[1]-hS(LF[1])*.6],[2.55,1700,LF[1]-hS(LF[1])*.66],u,'inside',(v)=>{HA.hallBeams(c,t,.8);light(c,1720,LF[1]-200,260,'#fff2c8',.35)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,cook:(i)=>({face:'happy'}),front:()=>{
   thomas(c,tx,TH[1],hS(TH[1]),t,{pose:hug?'idle':'run',face:hug?'laugh':'smile'})
   lena(c,lx,LF[1],hS(LF[1]),t,{pose:'idle',face:talk(t,B.danke,T.we('bist',B.danke))||'happy',flip:true})}})
  heart(c,(TH[0]+LF[0]-40)/2,LF[1]-hS(LF[1])*1.1,1.0,(t-B.umarmt-.6)/1.6);heart(c,(TH[0]+LF[0]-40)/2+60,LF[1]-hS(LF[1])*1.05,.7,(t-B.danke-.3)/1.6)})
 HA.confetti(c,t,B.klatscht+.3,140)})
// 30 · «Und du kannst ihr nicht sagen, dass du nicht Thomas bist.» bittersweet slow push-in on Thomas, lights dim
add(B.und-.04,B.t1+.01,(c,t,u)=>{const lx=LF[0]-40
 cam(c,HALL,[2.6,TH[0]+60,TH[1]-hS(TH[1])*.78],[3.5,TH[0]+10,TH[1]-hS(TH[1])*.84],u,'inside',(v)=>{HA.hallBeams(c,t,.5);light(c,TH[0],TH[1]-260,200,'#ffd8a0',.3)
  hallPeople(c,t,{aud:false,lenaFront:true,hostFront:true,front:()=>{
   thomas(c,TH[0],TH[1],hS(TH[1]),t,{pose:'idle',face:t<B.thomas-.3?'smile':'sad'})
   lena(c,lx,LF[1],hS(LF[1]),t,{pose:'idle',face:'happy',flip:true})}})},null,{lin:1})
 // slow falling confetti flecks + dim
 c.save();for(let i=0;i<40;i++){const x=(i*397)%1920,y=((t-B.und)*60+i*137)%1150-40;c.save();c.translate(x+sin(t+i)*20,y);c.rotate(t*(1+i%3)+i);c.fillStyle=['#ff3b4a','#ffd84a','#2fd0ff','#ff70c0'][i%4];c.globalAlpha=.75;c.fillRect(-8,-4,16,8);c.restore()}c.restore()
 vignette(c,.35+.4*E((t-B.und)/2.6));tint(c,'#3a4a8a',.25*E((t-B.thomas+.5)/1.2),'multiply')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();tNow=t;s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:B.t0,t1:B.t1,draw}
