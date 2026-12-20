// Nachbar Teil 3 «200.000 bis Freitag» — 15 s LOOK TEASER (no sound). Composition "TeaserN3", 1920×1080, 30 fps, 450 frames.
// Shots: hall crane «UND DER ERSTE PLATZ GEHT AN…» → flash «WAS BISHER GESCHAH» → Lenas Küche (cooking, onions, Wurst) → night square
// poster + clock 21:52 → office 21:59 (rush in) → championship: jury, confetti «1. PLATZ – LENA!» → Kralle grabs the cheque, police
// «FESTGENOMMEN!» → restaurant at sunset (Bruno + Lena, Wurst, Felix) → title card «200.000 BIS FREITAG».
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow} from '../../core/style'
import {view2,light,cone,smooth,clamp,mix,kw,sin,cos,PI} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import {brunoFit} from '../../epMIL/outfit'
import {man,crowdP} from '../../epMIL/people'
import {plus} from '../../epMIL/props'
import {flash} from '../../epMIL/hud'
import {person,withSpec,THOMAS,LENA} from '../chars'
import * as KI from '../loc/studioKitchenNB'
import * as HA from '../loc/hallNB'
import * as OF from '../loc/officeNightNB'
import * as RE from '../loc/restaurantNB'
import * as SQ from '../../epMIL/loc/nightSquareMIL'
const W=1920,H=1080,DUR=15,F='Montserrat, sans-serif',INK='#211424'
const E=(u)=>smooth(u)
const TR=(c)=>({c,w:1.15,flare:.85})
// camera move a→b ([Z,fx,fy]); far(v) draws on the far layer, mid(v) on the mid layer
function cam(c,kind,a,b,u,L,mid,far?){const k=E(clamp(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));if(far)v.far(()=>far(v));lookBg(c,L);v.mid(()=>mid(v));v.front();lookChars(c,L);return v}
// ---------- people wrappers (core models only) ----------
const COOK=(kind,hair,skin?)=>({kind,patch:{hair,shirt:'#f6f4ee',shirtDark:'#dedad0',pants:'#22222a',shoes:'#1e1e1e',...(skin?{skin}:{})},buttons:'#2a2a30',toque:true,trousers:{c:'#22222a',w:1.12,flare:.8}})
const COOKS=[COOK('mum','#c8a040'),COOK('astro2','#2a2020'),COOK('keeper','#a84a2a'),COOK('mum','#3a2a20','#e8c09a'),COOK('astro2','#b8642d'),COOK('keeper','#e0c070'),COOK('mum','#6a3a22'),COOK('astro2','#5a3a22','#f4d2b4'),null,COOK('keeper','#2a2020','#e0b890')]
function lena(c,x,y,h,t,o,L='chef'){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,(LENA as any)[L])}
function thomas(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,THOMAS.t3)}
// Kralle: core 'rival' in a black-brown leather jacket + gold chain (prop on the chest, never on the face)
function kralle(c,x,y,h,t,o){shadow(c,x,y,h*.24);withSpec('rival',{shirt:'#2a201c',shirtDark:'#1a1412'},()=>man(c,'rival',x,y,h,t,o))
 const d=o.flip?-1:1;c.save();c.lineCap='round';c.strokeStyle='#211424';c.lineWidth=h*.014;c.beginPath();c.arc(x+d*h*.0,y-h*.6,h*.075,.25*PI,.75*PI);c.stroke();c.strokeStyle='#ffd23a';c.lineWidth=h*.008;c.stroke();c.fillStyle='#ffd23a';c.beginPath();c.arc(x,y-h*.525,h*.014,0,7);c.fill();c.restore()}
function officer(c,x,y,h,t,o){shadow(c,x,y,h*.24);man(c,'officer',x,y,h,t,{...o,trousers:TR('#46557a')})}
function host(c,x,y,h,t,o){shadow(c,x,y,h*.24);withSpec('official',{hat:'none',shirt:'#f4e8c8',shirtDark:'#dccca8',pants:'#e4d8bc'},()=>man(c,'official',x,y,h,t,{...o,trousers:TR('#d8ccb0')}))}
function clerk(c,x,y,h,t,o){withSpec('mum',{shirt:'#2f4a78',shirtDark:'#243a60',hair:'#c9a060',glasses:true},()=>man(c,'mum',x,y,h,t,{...o,trousers:TR('#2a3550')}))}
const JURYK=[['official',{hat:'none'}],['drafter',{}],['keeper',{shirt:'#7a3a8a',shirtDark:'#5e2a6e'}]]
function juror(c,k,x,y,h,t,o){const [kind,patch]:any=JURYK[k];withSpec(kind,patch,()=>man(c,kind,x,y,h,t,{...o,trousers:TR('#2a2a34')}))}
// ---------- props ----------
function cheque(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle=INK
 c.beginPath();c.roundRect(-160,-80,320,160,10);c.fillStyle='#fffaf0';c.fill();c.stroke();c.fillStyle='#2f8a5a';c.fillRect(-154,-74,308,30)
 c.font='900 24px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('SCHECK',0,-58)
 c.font='900 italic 64px '+F;c.lineWidth=8;c.strokeText('100.000 €',0,14);c.fillStyle='#2f8a5a';c.fillText('100.000 €',0,14);c.font='800 20px '+F;c.fillStyle=INK;c.fillText('KOCH-MEISTERSCHAFT',0,60);c.restore()}
function bike(c,x,y,s,dir=1){c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round';c.lineCap='round';const wr=70
 for(const wx of [-120,120]){c.beginPath();c.arc(wx,-wr,wr,0,7);c.lineWidth=14;c.strokeStyle=INK;c.stroke();c.lineWidth=2;c.strokeStyle='#9aa3ad';for(let k=0;k<6;k++){const a=k/6*PI;c.beginPath();c.moveTo(wx+cos(a)*60,-wr+sin(a)*60);c.lineTo(wx-cos(a)*60,-wr-sin(a)*60);c.stroke()}}
 const seg=(col,w,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 for(const [col,w] of [[INK,17],['#1fb5b0',9]]){seg(col,w,-120,-wr,-20,-wr,40,-170,-60,-170,-120,-wr);seg(col,w,-20,-wr,-60,-170);seg(col,w,40,-170,120,-wr)}
 seg(INK,8,40,-170,30,-215);seg(INK,8,8,-218,62,-210);c.fillStyle='#2a2a34';c.beginPath();c.roundRect(-92,-198,62,16,6);c.fill();c.stroke()
 // delivery box on the rack
 c.beginPath();c.roundRect(-190,-300,140,110,8);c.fillStyle='#ffcf3f';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.font='900 40px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c0262e';c.fillText('LK',-120,-244);seg(INK,8,-150,-190,-120,-wr);c.restore()}
// advertising column (Litfaßsäule) with the championship poster; x,y = base centre (layer coords), s = depth scale
function posterColumn(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK
 const w=300,h=720;c.beginPath();c.rect(-w/2,-h,w,h);const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#2a5a4a');g.addColorStop(.4,'#4a8a72');g.addColorStop(1,'#1f4a3e');c.fillStyle=g;c.fill();c.stroke()
 c.beginPath();c.ellipse(0,-h,w/2+20,26,0,0,7);c.fillStyle='#1f4a3e';c.fill();c.stroke();c.beginPath();c.moveTo(-w/2-10,-h-10);c.quadraticCurveTo(0,-h-130,w/2+10,-h-10);c.fillStyle='#2a5a4a';c.fill();c.stroke()
 c.beginPath();c.rect(-w/2-12,-70,w+24,70);c.fillStyle='#1f4a3e';c.fill();c.stroke()
 // poster
 c.beginPath();c.rect(-128,-640,256,440);c.fillStyle='#fffaf0';c.fill();c.stroke();c.fillStyle='#c0262e';c.fillRect(-122,-634,244,120)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd84a';c.font='900 34px '+F;c.fillText('KOCH-',0,-600);c.fillText('MEISTERSCHAFT',0,-556,236)
 c.fillStyle=INK;c.font='900 30px '+F;c.fillText('FREITAG',0,-470);c.fillText('12 UHR',0,-432)
 c.fillStyle='#2f8a5a';c.font='900 italic 46px '+F;c.lineWidth=6;c.strokeText('100.000 €',0,-360,236);c.fillText('100.000 €',0,-360,236)
 c.fillStyle='#c0262e';c.font='800 20px '+F;c.fillText('Anmeldung bis 22 Uhr',0,-300,236)
 c.lineWidth=5;c.beginPath();c.arc(0,-245,30,0,7);c.fillStyle='#ffd84a';c.fill();c.stroke();c.restore()
 light(c,x,y-420*s,260*s,'#ffcf7a',.25)}
function heart(c,x,y,s,u){if(u<0||u>1)return;c.save();c.globalAlpha=u<.8?1:(1-u)/.2;c.translate(x,y-u*80);const k=s*(.6+.4*Math.sin(Math.min(1,u*3)*PI/2))*(1+.08*sin(u*30));c.scale(k,k)
 c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-70,-20,-40,-70,0,-38);c.bezierCurveTo(40,-70,70,-20,0,30);c.fillStyle='#ff3b5c';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffb0c0';c.beginPath();c.ellipse(-24,-30,10,6,-.6,0,7);c.fill();c.restore()}
// ---------- HUD (top-left: SCHULDEN + FREITAG badge + VERTRAUEN) ----------
const num=(v)=>Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')
function nbHud(c,t,o){const {debt,day,trust,pop=9,tpop=9,red=0}=o;c.save();c.translate(40,30)
 const s=num(debt)+' €',paid=debt<=0;c.font='900 italic 58px '+F;const w=Math.max(330,c.measureText(s).width+60)
 c.beginPath();c.roundRect(0,0,w,104,22);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=6;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,94,18);c.lineWidth=3;c.strokeStyle=paid?'#7cf03a':'#ff4a4a';c.stroke()
 c.font='900 22px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffb0a0';c.fillText(paid?'SCHULDEN':'SCHULDEN',20,24)
 const b=pop<.35?1+.22*sin(pop/.35*PI):1;c.save();c.translate(w/2,66);c.scale(b,b);c.textAlign='center';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#0b0710';c.font='900 italic 52px '+F;c.strokeText(s,0,2)
 const g=c.createLinearGradient(0,-24,0,24);if(paid){g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}else{g.addColorStop(0,'#ffb0a0');g.addColorStop(.5,'#ff3b3b');g.addColorStop(1,'#c4001a')}c.fillStyle=g;c.fillText(s,0,2);c.restore()
 // day badge
 const d=day>0?'FREITAG IN '+day+(day===1?' TAG':' TAGEN'):'HEUTE IST FREITAG!';c.font='900 26px '+F;const dw=c.measureText(d).width+40,sh=red?sin(t*60)*4:0
 c.beginPath();c.roundRect(10+sh,114,dw,46,23);c.fillStyle=day<=1?'#ff3b4a':'#ffffff';c.fill();c.lineWidth=5;c.strokeStyle='#0b0710';c.stroke()
 c.fillStyle=day<=1?'#ffffff':'#0b0710';c.textAlign='left';c.fillText(d,30+sh,138)
 // trust line
 const tb=tpop<.35?1+.25*sin(tpop/.35*PI):1;c.save();c.translate(14,186);c.scale(tb,tb);c.font='900 24px '+F;c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#0b0710';const tt='VERTRAUEN: '+Math.round(trust)+' %';c.strokeText(tt,0,0);c.fillStyle=tpop<.6?'#7cf03a':'#ffd34a';c.fillText(tt,0,0)
 const tw=c.measureText(tt).width+14;c.beginPath();c.roundRect(tw,-9,110,18,9);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=4;c.stroke();c.beginPath();c.roundRect(tw+3,-6,104*clamp(trust/100),12,6);c.fillStyle='#ff6fa0';c.fill();c.restore()
 c.restore()}
// fat italic text with black outline (title card / small labels)
function fat(c,s,x,y,n,col='#fff',a=1,sc=1,rot=-.03){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.22;c.strokeStyle='#130f1b';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
// ================= SHOTS =================
const SHOTS:any[]=[];const add=(t0,t1,draw,hud)=>SHOTS.push({t0,t1,draw,hud})
const aud=(c,t,row,cheer=0)=>{const R=HA.AUD[row],sp=R.h*.42;let i=row*37;for(let x=R.x0+(row%2)*sp*.5;x<R.x1;x+=sp){const h=R.h,j=Math.abs(sin(t*9+i))*cheer*R.h*.06;crowdP(c,x+((i*31)%40-20)*h/300,R.y-j,h,t+i*.3,i,{face:cheer?['happy','laugh','grin','happy'][i%4]:['curious','smile','neutral','curious'][i%4]});i++}}
// hall people: cooks (row 0 + row 1 with Lena), host at the podium, jury + audience
function hallPeople(c,t,o:any={}){
 const ST=HA.STATIONS
 // host at the podium (back right)
 if(o.host!==false){const s=HA.hallS(800);host(c,2110-150,800,640*s,t,{pose:o.hostPose||'point',face:'talk',flip:true})}
 for(const row of [0,1]){ST.forEach((S,i)=>{if(S.row!==row)return;const h=640*S.s
   if(i===HA.LENA_ST){if(o.lena!==false)lena(c,S.x,S.y,h,t,{pose:o.lenaPose||'idle',face:o.lenaFace||'neutral'})}
   else{shadow(c,S.x,S.y,h*.2);person(c,S.x,S.y,h,t+i,{pose:'idle',face:['neutral','worried','smile','neutral','curious'][i%5]},COOKS[i] as any)}})
  if(row===1&&o.mid)o.mid();HA.hallStations(c,t,row)}
 if(o.front)o.front()
 // jury (left front) + audience
 HA.JURY.forEach(([x,y],k)=>{const h=HA.JURYH;juror(c,k,x,y,h,t+k,{pose:o.juryPose?.[k]||'idle',face:o.juryFace?.[k]||'neutral'})});HA.juryFront(c,t)
 for(const r of [0,1,2])aud(c,t,r,o.cheer||0)}
// 1 · hall crane over the audience to the stage: «UND DER ERSTE PLATZ GEHT AN…»
add(0,2.0,(c,t,u)=>{cam(c,'hallNB',[1.22,1250,1035],[1.02,1300,710],u,'inside',(v)=>{HA.hallBeams(c,t,1);hallPeople(c,t,{lenaFace:'worried'})})
  kw(c,t,.75,1.95,'UND DER ERSTE PLATZ GEHT AN…',960,330,84,'#ffd84a')},
 (t)=>({debt:200000,day:6,trust:10}))
// 2 · Lenas Küche: Lena at the new stove (flames, steam), Thomas cuts onions at the island, Wurst sniffs
add(2.0,4.5,(c,t,u)=>{cam(c,'studioKitchenNB',[.93,1300,850],[1.05,1420,880],u,'inside',()=>{
  KI.stoveFlames(c,t,1);KI.kitchenSteam(c,t,1)
  const [lx,ly]=KI.LENA_SPOT;lena(c,lx,ly,640*KI.kS(ly),t,{pose:'point',face:'happy',flip:false})
  const [tx,ty]=KI.THOMAS_SPOT;thomas(c,tx,ty,640*KI.kS(ty),t,{pose:'idle',face:t<3.4?'sad':'laugh'});KI.islandFront(c,t,(t*.9)%1)
  const wx=mix(1150,1420,E(clamp((t-2.1)/1.6))),wy=KI.WURST_SPOT[1],wh=180*KI.kS(wy);shadow(c,wx,wy,wh*.5);wurst(c,wx,wy,wh,t,{pose:wx<1415?'walk':'idle',face:wx<1415?'curious':'happy'})
  plus(c,1860,600,64,(t-3.3)/1.1,'+1 BESTELLUNG','#ffd84a')},(v)=>KI.kitchenLights(c,.8))
  fat(c,'WAS BISHER GESCHAH',960,64,44,'#ffffff',smooth((t-2.05)/.2)*(1-smooth((t-3.5)/.3)),1,0)},
 (t)=>({debt:200000,day:t<3.3?5:4,trust:t<3.4?10:25,tpop:t-3.4}))
// 3 · night square: Thomas with Felix's bike at the poster column → pan to the clock: 21:52
add(4.5,6.5,(c,t,u)=>{cam(c,'nightSquareMIL',[1.08,1250,890],[1.42,1640,700],clamp((t-4.9)/1.5),'inside',()=>{
  for(const [x,y] of SQ.LAMPS)light(c,x,y+40,300,'#ffcf7a',.35)
  SQ.sqClockHands(c,21,52,(t*8)%60)
  const py=1240,ps=SQ.sqS(py);posterColumn(c,1480,py,ps,t)
  const by=1330,bs=SQ.sqS(by);shadow(c,1000,by,260*bs);bike(c,1000,by,.95*bs,-1)
  thomas(c,1210,by+10,640*SQ.sqS(by+10),t,{pose:'point',face:t<5.3?'surprised':'shocked',flip:false})})
  kw(c,t,5.45,6.5,'21:52',1180,470,170,'#ffd84a')},
 (t)=>({debt:200000,day:3,trust:25}))
// 4 · office at night: Thomas rushes in, the clerk raises her eyebrows, wall clock 21:59, shutters coming down
add(6.5,8.0,(c,t,u)=>{const k=E(clamp((t-6.55)/1.1))
 cam(c,'officeNightNB',[1.0,1420,770],[1.12,1330,800],u,'inside',()=>{
  const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:'idle',face:t<7.1?'neutral':'surprised'});OF.deskFront(c,t,.55)
  const x=mix(OF.DOOR_IN[0],OF.FRONT[0],k),y=mix(OF.DOOR_IN[1],OF.FRONT[1],k),h=640*OF.oS(y);thomas(c,x,y,h,t,{pose:k<.92?'run':'point',face:k<.92?'scared':'talk',flip:true})},
  ()=>{OF.officeClock(c,21,59,(t*12)%60);OF.officeShutter(c,mix(.35,.75,u))})},
 (t)=>({debt:200000,day:t<7.3?2:1,trust:t<7.3?25:40,tpop:t-7.3,red:1}))
// 5a · championship: jury tastes (left), Lena cooks at station 8 → «1. PLATZ – LENA!» + confetti
const WIN=9.0
add(8.0,9.95,(c,t,u)=>{const won=t>=WIN
 cam(c,'hallNB',won?[1.7,1760,800]:[1.32,1800,880],won?[1.9,1800,790]:[1.45,1850,870],won?(t-WIN)/.95:(t-8)/1.0,'inside',()=>{HA.hallBeams(c,t,1)
  hallPeople(c,t,{cheer:won?1:0,lenaPose:won?'wave':'idle',lenaFace:won?'happy':'think',hostPose:won?'wave':'point',juryPose:['point','idle','point'],juryFace:won?['happy','happy','happy']:['curious','think','smile'],
   front:()=>{if(won){const S=HA.STATIONS[HA.LENA_ST];cheque(c,S.x+170*S.s,S.y-330*S.s,.62*S.s*1.4,-.08+.04*sin(t*3))}}})})
 if(won){HA.confetti(c,t,WIN);kw(c,t,WIN+.05,9.95,'1. PLATZ – LENA!',1130,190,124,'#ffd84a')}},
 (t)=>({debt:200000,day:0,trust:t<WIN?70:100,tpop:t-WIN}))
// 5b · Kralle grabs the cheque → two officers behind him: «FESTGENOMMEN!»
const COPS=10.35
add(9.95,11.0,(c,t,u)=>{cam(c,'hallNB',[1.75,1900,800],[1.62,1930,810],u,'inside',()=>{HA.hallBeams(c,t,.8)
  const S=HA.STATIONS[HA.LENA_ST],kx=1990,ky=950,kh=640*HA.hallS(ky),cops=t>=COPS
  hallPeople(c,t,{cheer:t<COPS?0:1,lenaPose:'idle',lenaFace:'shocked',hostPose:'idle',juryFace:['shocked','surprised','shocked'],
   mid:()=>{if(cops){const a=E(clamp((t-COPS)/.3));for(const [ox,oy] of [[150,-40],[280,-25]])officer(c,kx+ox*a+40*(1-a),ky+oy,640*HA.hallS(ky+oy),t,{pose:'point',face:'neutral',flip:true})}},
   front:()=>{kralle(c,kx,ky,kh,t,{pose:'point',face:cops?'scared':'smug',flip:true});cheque(c,kx-90*S.s,ky-330*S.s,.62*S.s*1.4,.1+.05*sin(t*9))}})})
 HA.confetti(c,t,WIN);kw(c,t,COPS+.05,11.0,'FESTGENOMMEN!',1130,190,124,'#ff4a4a')},
 (t)=>({debt:t<COPS+.2?200000:0,day:0,trust:100,pop:t-COPS-.2}))
// 6 · restaurant at sunset: Bruno (himself again) + Lena face to face, Wurst barks, Felix waves from the corner → title card
add(11.0,15.0,(c,t,u)=>{const k=clamp((t-11)/4)
 cam(c,'restaurantNB',[.95,1300,840],[1.3,1300,975],k,'inside',()=>{RE.restaurantLights(c,t,1)
  felix(c,RE.CORNER.x,RE.CORNER.y,640*RE.rS(RE.CORNER.y),t,t%1.2<.6?'smile':'talk');RE.cornerFront(c)
  const y=RE.MEET.y,h=640*RE.rS(y),near=E(clamp((t-11.3)/1.4))
  shadow(c,RE.MEET.x-170+40*near,y,h*.24);brunoFit(c,RE.MEET.x-170+40*near,y,h,t,{pose:'idle',face:'happy'},'clean')
  lena(c,RE.MEET.x+170-40*near,y,h,t,{pose:'idle',face:'smile',flip:true},'dress')
  const wx=RE.WURST_SPOT[0]+110,wy=RE.WURST_SPOT[1];shadow(c,wx,wy,180*RE.rS(wy)*.5);wurst(c,wx,wy,180*RE.rS(wy),t,{pose:'bark',face:(t*3)%1<.5?'bark':'happy',flip:true})
  heart(c,RE.MEET.x,y-h*1.08,1.3,(t-12.2)/1.6)})},
 (t)=>({debt:0,day:0,trust:100}))
// ================= paint =================
export function paint(c,t){let i=0;SHOTS.forEach((s,j)=>{if(t>=s.t0)i=j});const S=SHOTS[i],u=clamp((t-S.t0)/(S.t1-S.t0))
 c.save();S.draw(c,t,u,S);c.restore()
 // soft white flash on every cut + hard flash into «WAS BISHER GESCHAH»
 SHOTS.forEach((s,j)=>{if(j&&j!==1&&t>=s.t0&&t<s.t0+.12){c.save();c.globalAlpha=.35*(1-(t-s.t0)/.12);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}})
 flash(c,(t-1.82)/.55)
 // title card over the darkened last shot
 if(t>=13){const a=smooth((t-13)/.4);c.save();c.globalAlpha=.6*a;c.fillStyle='#0c0814';c.fillRect(0,0,W,H);c.restore()
  fat(c,'200.000',960,400,210,'#ffd84a',a,.85+.15*smooth((t-13)/.3))
  fat(c,'BIS FREITAG',960,590,150,'#ffffff',smooth((t-13.15)/.35),.85+.15*smooth((t-13.15)/.3))
  fat(c,'TEIL 3 · BALD AUF DEM KANAL',960,760,52,'#ff8aa8',smooth((t-13.5)/.4),1,0)}
 // HUD always on (hidden under the title card)
 const hu=S.hud(t),ha=t<13?1:1-smooth((t-13)/.3);if(ha>0){c.save();c.globalAlpha=ha;nbHud(c,t,hu);c.restore()}
 if(t>DUR-.6){c.save();c.globalAlpha=clamp((t-(DUR-.6))/.5);c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f/30)},[f])
 return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><Composition id="TeaserN3" component={V} durationInFrames={450} fps={30} width={W} height={H}/>)
