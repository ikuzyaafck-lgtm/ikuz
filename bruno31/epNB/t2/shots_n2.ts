// Nachbar Teil 2 — 15-s look teaser, shot list (t in s). Each shot: draw(c,t,u) + hud(t) → {tr,mo,tPop,mPop,tRed}.
import {wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import {man,crowdP} from '../../epMIL/people'
import {rain,plus,speed} from '../../epMIL/props'
import {person,THOMAS} from '../chars'
import * as BA from '../loc/bathNB'
import * as DE from '../loc/depotNB'
import * as CI from '../loc/cityRainNB'
import * as NF from '../loc/neighbourFlatNB'
import * as DO from '../loc/doorNB'
import {riderThomas,phoneChat,kwPill,fat,foam,sparkle,ringWaves,goldChain} from './props_n2'
const E=(u)=>smooth(u)
// camera move a→b ([Z,fx,fy]) with easing; L = look; mid(v) draws characters in layer-1 coords
function cam(c,kind,a,b,u,L,mid,o:any={}){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,L);if(o.far)o.far(v);if(o.pre)o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,L);return v}
// people
const COURIER=(kind,shirt,dark)=>({kind,patch:{shirt,shirtDark:dark,pants:'#1e1e24'},trousers:{c:'#1e1e24',w:1.15,flare:.85}})
const CO1=COURIER('operator','#f2c230','#d9a91c'),CO2=COURIER('newsboy','#f2c230','#d9a91c')
const MEYER={kind:'keeper',patch:{hair:'#cfd0d6'},trousers:{c:'#5a4a6a',w:1.15,flare:.85}}
const BECKER={kind:'mum',patch:{hair:'#dcdce2',shirt:'#8a7ab8',shirtDark:'#6e5e9a',pants:'#8a7ab8'},skirt:{c:'#4a5a7a',len:300}}
const KRALLE={kind:'rival',patch:{shirt:'#1e1b1e',shirtDark:'#121014',hair:'#121014'}}
const boss=(c,x,y,h,t,o)=>man(c,'drafter2',x,y,h,t,{...o,trousers:{c:'#2a2a36',w:1.15,flare:.85}} as any)
export const SHOTS:any[]=[]
const add=(t0,t1,draw,hud)=>SHOTS.push({t0,t1,draw,hud})
const H0=(tr=0,mo=0)=>(t)=>({tr,mo})

// 1 · rainy evening street: Thomas rides the bike lane towards camera, Wurst in the basket; phone: "Du wurdest blockiert." → flash
add(0,2.0,(c,t,u)=>{const v=cam(c,'cityRainNB',[.92,1420,860],[1.06,1500,890],u,'evening',(v)=>{
   for(const [X,y0,i] of [[-920,1000,2],[-880,1100,5],[930,1040,7]]){const y=y0+t*6,[x,,s]=CI.cityAt(X,y);shadow(c,x,y,70*s);crowdP(c,x,y,640*s,t+i,i,{pose:'walk',flip:X>0})}
   const y=mix(1215,1335,u),[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s*.95,t,THOMAS.t2,{face:t<1.25?'smile':'shocked',wface:t<1.25?'happy':'surprised'})},
  {pre:(v)=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8a96c8';c.globalAlpha=.55;c.fillRect(0,0,1920,1080);c.restore();CI.cityWindows(c,v,.75)}})
 CI.cityLights(c,v,.75,t);CI.cityRain(c,v,t,1);rain(c,t,1)
 phoneChat(c,t,t-.75,560,640,.95)
 kwPill(c,t,1.3,1.95,'Du wurdest blockiert.',560,960,60)
},H0())

// 2 · bathroom: Thomas (Teil 1 look, stubble) at the mirror, foam can goes "psscht" → sparkle cut → shaved courier Thomas, Wurst watches
add(2.0,4.0,(c,t,u)=>{
 if(t<3.0){const k=(t-2)/1;cam(c,'bathNB',[1.0,1300,950],[1.1,1280,960],k,'inside',(v)=>{
   shadow(c,BA.SPOT.x,BA.SPOT.y,150);person(c,BA.SPOT.x,BA.SPOT.y,640,t,{pose:'idle',face:t<2.5?'sad':'think'},THOMAS.t1)
   foam(c,BA.CAN[0],BA.CAN[1]-130,1.9,(t-2.3)/.45,t)
   shadow(c,BA.MAT.x,BA.MAT.y,80);wurst(c,BA.MAT.x,BA.MAT.y-6,180,t,{face:'listening',flip:true})})}
 else{const k=(t-3)/1;cam(c,'bathNB',[1.12,1270,960],[.92,1320,900],k,'inside',(v)=>{
   shadow(c,BA.SPOT.x,BA.SPOT.y,150);person(c,BA.SPOT.x,BA.SPOT.y,640,t,{pose:t<3.5?'idle':'wave',face:'grin'},THOMAS.t2)
   sparkle(c,BA.SPOT.x-30,BA.SPOT.y-560,260,(t-3)/.7)
   shadow(c,BA.MAT.x,BA.MAT.y,80);wurst(c,BA.MAT.x,BA.MAT.y-6,180,t,{face:t<3.3?'surprised':'happy',flip:true})})}
},H0())

// 3 · courier depot: boss skeptical, Thomas loads parcels → +100 € (0 → 100 → 200)
add(4.0,6.5,(c,t,u)=>{cam(c,'depotNB',[.92,1260,830],[1.0,1380,850],u,'inside',(v)=>{
  DE.conveyorParcels(c,t)
  for(const [x,L,i] of [[330,CO1,0],[640,CO2,1]]){shadow(c,x,1420,130);person(c,x,1420,610,t+i,{pose:'idle',face:'neutral',flip:i===1},L);DE.parcel(c,x+(i?-60:60),1420-250,140,100)}
  const surprised=t>5.55;shadow(c,DE.BOSS[0],DE.BOSS[1],150);boss(c,DE.BOSS[0],DE.BOSS[1],650,t,{pose:surprised?'idle':'idle',face:surprised?'surprised':'annoyed',flip:true})
  // Thomas carries parcels from the conveyor end to the bikes (two trips)
  const trip=t<5.2?(t-4)/1.2:(t-5.2)/1.2,x=mix(1000,1360,E(clamp(trip))),walk=trip>0&&trip<1
  shadow(c,x,1440,150);person(c,x,1440,640,t,{pose:walk?'walk':'idle',face:'grin'},THOMAS.t2)
  DE.parcel(c,x+20,1440-200,190,130,.03*sin(t*8));if(t>5.2)DE.parcel(c,x+10,1440-330,150,110,-.04)
  plus(c,x,1440-700,72,(t-5.0)/1.1,'+100 €');plus(c,x,1440-700,72,(t-5.9)/1.1,'+100 €')})
 },(t)=>({tr:0,mo:t<5.0?0:t<5.9?100:200,mPop:t<5.0?9:t<5.9?t-5.0:t-5.9}))

// 4a · city montage, golden afternoon: very wide, tiny Thomas far on the bike lane, couriers wave
add(6.5,7.75,(c,t,u)=>{const v=cam(c,'cityRainNB',[.82,1300,770],[.9,1360,790],u,'gold',(v)=>{
  for(const [X,y,i,w] of [[960,1080,0,1],[1060,1140,1,1],[-900,1060,4,0],[-940,1180,6,0]]){const [x,,s]=CI.cityAt(X,y);shadow(c,x,y,110*s)
   if(w)person(c,x,y,640*s,t+i,{pose:'wave',face:'happy',flip:true},i?CO2:CO1);else crowdP(c,x,y,640*s,t+i,i,{pose:'walk'})}
  const y=mix(930,1060,u),[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s,t,THOMAS.t2,{face:'happy'})})
 },(t)=>({tr:0,mo:t<7.3?300:400,mPop:t<7.3?t-6.5:t-7.3}))
// 4b · same street, evening (days pass): Thomas passes closer, colleagues wave, KONTO 500 €
add(7.75,9.0,(c,t,u)=>{const v=cam(c,'cityRainNB',[1.02,1560,860],[1.1,1640,880],u,'evening',(v)=>{
  const y=mix(1150,1290,u),[x,,s]=CI.cityAt(CI.BIKE_X,y);riderThomas(c,x,y,s,t,THOMAS.t2,{face:'grin',pose:t>8.2?'wave':'idle'})
  for(const [X,y2,i] of [[960,1310,0],[1080,1360,1]]){const [x2,,s2]=CI.cityAt(X,y2);shadow(c,x2,y2,110*s2);person(c,x2,y2,640*s2,t+i,{pose:'wave',face:'happy',flip:true},i?CO1:CO2)}
  plus(c,x,y-640*s-40,64,(t-8.3)/1.0,'+100 €')},{pre:(v)=>CI.cityWindows(c,v,.6)})
 CI.cityLights(c,v,.6,t)
 },(t)=>({tr:0,mo:t<8.3?400:500,mPop:t<8.3?9:t-8.3}))

// 5a · neighbours' flat: the two old ladies pull the huge wardrobe → it wobbles and crashes down
const WOB=(t)=>t<9.35?0:t<9.95?.10*sin((t-9.35)*22)*clamp((t-9.35)/.3):0
const FALL=(t)=>t<9.95?0:Math.min(1,((t-9.95)/.32)**2)
add(9.0,10.35,(c,t,u)=>{const f=FALL(t),hit=t-10.27,sh=hit>0&&hit<.35?14*(1-hit/.35):0
 c.save();c.translate(sh*sin(t*90),sh*cos(t*77))
 cam(c,'neighbourFlatNB',[.92,1260,830],[.98,1320,845],u,'inside',(v)=>{
  const ang=f>0?-f*PI/2:WOB(t)*-1;shadow(c,NF.WR.x,NF.WR.y,300);NF.wardrobe(c,NF.WR.x,NF.WR.y,1,ang,'l')
  NF.wardrobeFallDust(c,NF.WR.x-700,NF.WR.y,1,hit/.7)
  const scared=t>9.9
  shadow(c,NF.SPOTS.lady1[0],NF.SPOTS.lady1[1],130);person(c,NF.SPOTS.lady1[0],NF.SPOTS.lady1[1],590,t,{pose:scared?'panic':'point',face:scared?'scared':'worried',flip:true},MEYER)
  shadow(c,NF.SPOTS.lady2[0],NF.SPOTS.lady2[1],130);person(c,NF.SPOTS.lady2[0],NF.SPOTS.lady2[1],580,t+1,{pose:scared?'panic':'point',face:scared?'shocked':'worried',flip:true},BECKER)})
 c.restore()
 kwPill(c,t,10.27,10.35+.0,'KRACH!',1200,300,70,'#ffd23a','#e5302a')},H0(0,500))
// 5b · Thomas lifts it back up with ease, ladies amazed → VERTRAUEN 0 → 20 %
add(10.35,11.5,(c,t,u)=>{const lift=E(clamp((t-10.45)/.6))
 cam(c,'neighbourFlatNB',[1.02,1250,860],[.94,1300,840],u,'inside',(v)=>{
  shadow(c,NF.WR.x,NF.WR.y,300);NF.wardrobe(c,NF.WR.x,NF.WR.y,1,-(1-lift)*PI/2,'l')
  shadow(c,NF.SPOTS.thomas[0],NF.SPOTS.thomas[1],150);person(c,NF.SPOTS.thomas[0]+lift*120,NF.SPOTS.thomas[1],640,t,{pose:lift<1?'shrug':'wave',face:'grin'},THOMAS.t2)
  shadow(c,NF.SPOTS.lady1[0],NF.SPOTS.lady1[1],130);person(c,NF.SPOTS.lady1[0],NF.SPOTS.lady1[1],590,t,{pose:'idle',face:'surprised',flip:true},MEYER)
  shadow(c,NF.SPOTS.lady2[0],NF.SPOTS.lady2[1],130);person(c,NF.SPOTS.lady2[0],NF.SPOTS.lady2[1],580,t+1,{pose:'idle',face:lift<1?'surprised':'happy',flip:true},BECKER)
  if(t>10.45)wurst(c,mix(-100,420,clamp((t-10.45)/.6)),1440,180,t,{pose:t<11.05?'run':'bark',face:'bark'})
  sparkle(c,NF.WR.x,NF.WR.y-950,220,(t-11.0)/.6)})
 kwPill(c,t,10.27,10.8,'KRACH!',1200,300,70,'#ffd23a','#e5302a')
 },(t)=>({tr:t<11.05?0:20,mo:500,tPop:t<11.05?9:t-11.05}))

// 6 · door: doorbell, the door opens — Kralle (leather jacket, gold chain) in the stairwell light → close: "200.000 € BIS FREITAG"
const OPEN=(t)=>E(clamp((t-11.75)/.4))
function doorShot(c,t,a,b,u,close=false){const op=OPEN(t)
 const v=view2(c,'doorNB',mix(a[0],b[0],E(u)),mix(a[1],b[1],E(u)),mix(a[2],b[2],E(u)));lookBg(c,'inside')
 v.far(()=>{if(op>0){shadow(c,DO.VIS_X,DO.VIS_Y,190);person(c,DO.VIS_X,DO.VIS_Y,800,t,{pose:t>12.3?'point':'idle',face:t>12.3?'sly':'smug',flip:true},KRALLE);goldChain(c,DO.VIS_X,DO.VIS_Y,800,t)}})
 DO.doorFront(c,v)
 v.mid(()=>{DO.doorLeaf(c,op);ringWaves(c,DO.BELL[0],DO.BELL[1]+30,1.2,(t-11.5)/.5);ringWaves(c,DO.BELL[0],DO.BELL[1]+30,1.2,(t-11.62)/.5)
  if(!close){const [tx,ty]=DO.SPOTS.thomas;shadow(c,tx,ty,150);person(c,tx,ty,640,t,{pose:'idle',face:op>.5?'shocked':'curious'},THOMAS.t2)
  const [wx,wy]=DO.SPOTS.wurst;shadow(c,wx,wy,80);wurst(c,wx,wy,180,t,{pose:op>.5?'bark':'idle',face:op>.5?'bark':'listening'})}})
 v.front();DO.doorLights(c,v,0,op);return v}
add(11.5,12.3,(c,t,u)=>{doorShot(c,t,[.9,1250,830],[.98,1300,830],u)},(t)=>({tr:20,mo:500}))
add(12.3,13.0,(c,t,u)=>{doorShot(c,t,[1.62,1310,700],[1.78,1310,690],u,true)
 kwPill(c,t,12.4,15.5,'200.000 € BIS FREITAG',960,930,70)},(t)=>({tr:t<12.55?20:10,mo:500,tRed:t>12.55&&t<13.3?1:0}))
// 7 · title card over the darkened door shot → fade to black
add(13.0,15.0,(c,t,u)=>{doorShot(c,t,[1.0,1300,800],[.93,1300,815],u)
 kwPill(c,t,12.4,13.2,'200.000 € BIS FREITAG',960,930,70)
 c.save();c.fillStyle='#0b0710';c.globalAlpha=.62*E(clamp((t-13)/.4));c.fillRect(0,0,1920,1080);c.restore()
 const a=E(clamp((t-13.15)/.3)),pop=1+.1*Math.exp(-(t-13.15)*7)*sin((t-13.15)*26)
 fat(c,'JEDEN TAG 100 EURO',960,845,130,'#ffd23a',a,pop)
 fat(c,'TEIL 2 · BALD AUF DEM KANAL',960,965,54,'#ffffff',E(clamp((t-13.5)/.3)))
},(t)=>({tr:10,mo:500,tRed:t<13.3?1:0}))
export const DUR=15
