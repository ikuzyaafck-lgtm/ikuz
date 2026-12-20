// Nachbar Teil 1 — 15 s LOOK TEASER (no sound). Composition "TeaserN1", 1920×1080, 30 fps, 450 frames.
// Shots: hallway night (Lena + suitcase, «ICH GEHE. FÜR IMMER.») → flash «DIE NACHT DAVOR» → messy kitchen (wide push-in → empty
// fridge corner, «WO IST DER KÜHLSCHRANK?») → stairwell night (rubbish bags, Frau Mayer recoils, flickering lamp) → supermarket
// («SICHERHEITSDIENST!», guard searches Thomas) → clean kitchen morning (Thomas cooks, Lena surprised) → hallway floor (Wurst eats,
// head on his knee, «EINE GLAUBT DIR SCHON.») → title card «DER MANN, DEN ALLE HASSEN» + «TEIL 1 · BALD AUF DEM KANAL» → black.
// HUD VERTRAUEN top-left always: −100 → −110 (stairwell) → −95 (Lena sees the clean kitchen) → −120 (title), paw badge +100 (Wurst).
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {view2,smooth,clamp,mix,sin,cos,PI,light,darkness} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import {flash} from '../../epMIL/hud'
import {THOMAS,LENA} from '../chars'
import * as LV from '../loc/flatNB_living'
import * as KI from '../loc/flatNB_kitchen'
import * as ST from '../loc/stairsNB'
import * as SH from '../loc/shopNB'
import {trustHud,kwI,titleCard,guy,sideP,customer,sitting,suitcase,bag,dogBowl,pan,steam,pockets,vignette,tint} from './nb1kit'
const W=1920,H=1080,E=(u)=>smooth(u)
export const DUR=15
type Cam=[number,number,number]
// camera move a→b (eased), look L; mid(v) draws characters in layer-1 coords; post(v) = light passes after the grade
function cam(c,kind,a:Cam,b:Cam,u,L,mid,post?){const k=E(clamp(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,L);v.mid(()=>mid(v));v.front();lookChars(c,L);if(post)post(v);return v}
const NIGHT=(c)=>tint(c,'#5a64a0',.28)            // indoor night: cool ambience, the lamps carry the warmth
const SHOTS:any[]=[];const add=(t0,t1,draw)=>SHOTS.push({t0,t1,draw})

// 1 · 0.0–2.0 hallway + living room at night, wide drift: Lena with the suitcase at the front door, Thomas in the living room
add(0,2.0,(c,t,u)=>{cam(c,LV.livingKind('night'),[.8,1280,760],[.9,1180,800],u,'evening',()=>{
  const ly=1250,s=LV.lvS(ly),lx=520,lh=560*s
  guy(c,lx,ly,lh,t,{pose:'idle',face:t<.9?'annoyed':'worried'},LENA.home);suitcase(c,lx+lh*.2,ly+4,lh*.36/300)
  guy(c,1600,1395,560,t,{pose:t>.7?'shrug':'idle',face:t>.7?'worried':'surprised',flip:true},THOMAS.t1)},
 (v)=>{NIGHT(c);v.mid(()=>LV.livingLights(c,1,t));vignette(c,.55)})
 kwI(c,t,.25,1.85,'ICH GEHE. FÜR IMMER.',1000,270,112,'#ffffff','#ffe2c0')})

// 2 · 2.0–4.5 messy kitchen at night: wide, Thomas looks around (slow push-in) → cut 3.45: the empty fridge corner (close, peak)
add(2.0,3.45,(c,t,u)=>{cam(c,KI.kitchenKind('messy','night'),[.8,1300,760],[.98,1250,840],u,'evening',()=>{
  const look=Math.floor((t-2)/.5)%2===1;guy(c,1330,1385,560,t,{pose:'idle',face:look?'curious':'worried',flip:look},THOMAS.t1)},
 (v)=>{NIGHT(c);v.mid(()=>KI.kitchenLights(c,'messy',1,t));vignette(c,.6)})
 kwI(c,t,2.05,3.2,'DIE NACHT DAVOR',960,240,96,'#ffffff','#cfe0ff')})
add(3.45,4.5,(c,t,u)=>{cam(c,KI.kitchenKind('messy','night'),[1.45,800,880],[1.62,760,900],u,'evening',()=>{
  guy(c,860,1330,580,t,{pose:'point',face:'shocked',flip:true},THOMAS.t1)},
 (v)=>{NIGHT(c);v.mid(()=>{KI.kitchenLights(c,'messy',1,t);light(c,KI.FRIDGE.cx,800,420,'#e8f0ff',.18)});vignette(c,.6)})
 kwI(c,t,3.55,4.45,'WO IST DER KÜHLSCHRANK?',960,880,96,'#ffffff','#ffd34a')})

// 3 · 4.5–6.5 stairwell at night: Thomas with rubbish bags smiles «Guten Abend!», Frau Mayer recoils, the ceiling lamp flickers
add(4.5,6.5,(c,t,u)=>{const fl=ST.flick(t),rec=t>5.15
 cam(c,ST.stairsKind('night'),[.84,1200,770],[.98,1150,830],u,'evening',()=>{
  const s=ST.stS(1230),mx=mix(560,860,E(clamp((t-4.5)/.6)))-(rec?E(clamp((t-5.15)/.25))*70:0)
  sideP(c,'keeper',mx,1230,560*s,t,{pose:rec?'panic':'walk',face:rec?'shocked':'neutral',tilt:rec?-.12:0},{},undefined,{c:'#6a3a4a',len:250})
  const tx=1330,h=560;guy(c,tx,1380,h,t,{pose:rec?'idle':'wave',face:rec?'surprised':'smile',flip:true},THOMAS.t1)
  bag(c,tx-h*.17,1380-h*.4,.9,t,.05*sin(t*3));if(rec)bag(c,tx+h*.17,1380-h*.4,.85,t,-.05*sin(t*3+1))},
 (v)=>{NIGHT(c);const [lx,ly,ls]=v.tr(1);const L=[lx+ST.LAMP[0]*ls,ly+ST.LAMP[1]*ls];darkness(c,.55+.3*(1-fl),[[L[0],L[1]+300*ls,1100*ls,.85*fl],[L[0]+700*ls,L[1]+900*ls,700*ls,.5]],'#0a0c22');v.mid(()=>ST.stairsLights(c,fl,0));vignette(c,.5)})
})

// 4 · 6.5–9.0 supermarket: wide — cashier points, customers stare, the guard searches Thomas → push in on the search (8.0)
add(6.5,9.0,(c,t,u)=>{const k1=clamp((t-6.5)/1.5),z=t<8?[mix(.8,.9,E(k1)),mix(1300,1250,E(k1)),mix(760,800,E(k1))]:[mix(1.18,1.3,E((t-8)/1)),1360,mix(880,900,E((t-8)/1))]
 const v=view2(c,'shopNB',z[0],z[1],z[2]);lookBg(c,'inside')
 v.mid(()=>{
  const cs=SH.shS(SH.CASHIER[1]);sideP(c,'mum',SH.CASHIER[0],SH.CASHIER[1],560*cs,t,{pose:t>6.8?'point':'idle',face:'annoyed',flip:false},{shirt:'#2a9d8f',shirtDark:'#1f7a70',pants:'#22222a'},'#22222a');SH.kasseFront(c)
  const AIS=[[1700,1150,1,'shocked'],[1880,1185,1,'annoyed'],[1150,1170,0,'surprised'],[2140,1230,1,'scared']]
  AIS.forEach(([x,y,f,fc]:any,i)=>{const s=SH.shS(y);customer(c,x,y,560*s,t,i+2,{face:fc,flip:!!f})})
  const tx=1340,h=560,srch=t>6.9;guy(c,tx,1390,h,t,{pose:srch?'shrug':'idle',face:'worried'},THOMAS.t1);pockets(c,tx,1390,h,clamp((t-7.3)/.2))
  const gx=1560+(srch?6*sin(t*16):0);sideP(c,'officer',gx,1395,575,t,{pose:Math.floor(t*2.2)%2?'point':'idle',face:'annoyed',flip:true},{shirt:'#2b2f3a',shirtDark:'#1e222c',pants:'#1e222c',hair:'#3a2a1e'},'#1e222c')
})
 v.front();SH.shopLights(c,1);vignette(c,.35)
 kwI(c,t,6.75,8.6,'SICHERHEITSDIENST!',1010,250,112,'#ffffff','#ff9a8a')})

// 5 · 9.0–11.0 clean kitchen, morning: Thomas cooks (pan + steam), Lena appears in the doorway, surprised
add(9.0,11.0,(c,t,u)=>{cam(c,KI.kitchenKind('clean','day'),[.8,1300,760],[1.12,900,840],u,'gold',()=>{
  const s=KI.ksS(1120),lp=E(clamp((t-9.25)/.5));guy(c,mix(-40,175,lp),1120,560*s,t,{pose:lp<1?'walk':'idle',face:t>9.8?'surprised':'neutral'},LENA.home)
  const cx=KI.COOK[0]+170,h=560;guy(c,cx,1380,h,t,{pose:'idle',face:t>10.1?'smile':'proud',flip:true},THOMAS.t1)
  pan(c,KI.STOVE[0]+50,KI.STOVE[1]-8,.9,t);steam(c,KI.STOVE[0]+40,KI.STOVE[1]-40,150,t,1)},
 (v)=>{v.mid(()=>KI.kitchenLights(c,'clean',.3,t));vignette(c,.35)})
})

// 6 · 11.0–15.0 hallway floor at night: Thomas sits, Wurst walks to her bowl, eats, then lays her head on his knee (warm close-ish)
//     13.0–15.0 title card over the darkened shot, fade to black
const sitX=900,sitY=1300,TH=520
add(11.0,15.01,(c,t,u)=>{const k=clamp((t-11)/2.6)
 cam(c,LV.livingKind('night'),[1.12,980,900],[1.42,900,960],k,'evening',()=>{
  const bx=1150,by=1315,full=t<12.1?1:t<12.5?mix(1,.2,(t-12.1)/.4):.15
  const r=sitting(c,sitX,sitY,TH,t,{pose:'idle',face:t>12.5?'smile':t>11.9?'smile':'worried'},THOMAS.t1,1)
  // Wurst: walks in from the right → eats at the bowl → walks to his knee and rests her head there
  const WH=150;let wx,wy=1320,pose='idle',face='neutral',flip=true,tilt=0
  const BO=150
  if(t<11.75){wx=mix(1650,bx+BO,E((t-11)/.75));pose='walk'}
  else if(t<12.3){wx=bx+BO;tilt=-.45+.06*sin(t*30);face='happy'}
  else if(t<12.65){wx=mix(bx+BO,r.knee[0]+130,E((t-12.3)/.35));pose='walk'}
  else{wx=r.knee[0]+130;tilt=-.18;face='sleepy'}
  if(t>=12.3)dogBowl(c,bx,by,110,full)
  shadow(c,wx,wy,WH*.6);wurst(c,wx,wy,WH,t,{pose,face,flip,tilt});if(t<12.3)dogBowl(c,bx,by,110,full)},
 (v)=>{NIGHT(c);v.mid(()=>LV.livingLights(c,.8,t,.7));vignette(c,.6)})
 kwI(c,t,12.25,12.98,'EINE GLAUBT DIR SCHON.',960,255,100,'#ffffff','#ffd34a')
 titleCard(c,t,13.0,'DER MANN,','DEN ALLE HASSEN','TEIL 1 · BALD AUF DEM KANAL')})

const HUDK:[number,number][]=[[0,-100],[5.2,-110],[9.85,-95],[13.1,-120]]
export function paint(c,t){
 let i=0;SHOTS.forEach((s,j)=>{if(t>=s.t0)i=j});const S=SHOTS[i],u=(t-S.t0)/(S.t1-S.t0)
 c.save();S.draw(c,t,u);c.restore()
 // soft white blink on every cut + the hard white flash into «DIE NACHT DAVOR»
 SHOTS.forEach((s,j)=>{if(j&&t>=s.t0&&t<s.t0+.12){c.save();c.globalAlpha=.3*(1-(t-s.t0)/.12);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}})
 flash(c,(t-1.86)/.5)
 // HUD (always)
 let hv=-100,ht=-9;for(const [tt,v] of HUDK)if(t>=tt){hv=v;ht=tt}
 const pop=t-ht,red=(hv<-100&&pop<.5)?1-pop/.5:0
 c.save();c.globalAlpha=t>DUR-.5?1-clamp((t-(DUR-.5))/.5):1;trustHud(c,t,hv,{pop:ht>0?pop:9,red,paw:t>12.45?t-12.45:0});c.restore()
 if(t>DUR-.6){c.save();c.globalAlpha=clamp((t-(DUR-.6))/.6);c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}
}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f/30)},[f])
 return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><Composition id="TeaserN1" component={V} durationInFrames={450} fps={30} width={W} height={H}/>)
