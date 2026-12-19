// Segment R (night3 … relief) — 3 a.m.: Felix at the night petrol station, terminal ABGELEHNT ×2 → runs back, shakes Bruno awake
// (dizzy → curious → shocked at the bank message "Konto vorläufig gesperrt. Verdacht auf Geldwäsche."), dark room phone light.
// Hotline split screen (bank agent in the night call centre doesn't believe them) → screenshots, +10 € live → "Konto wieder frei"
// → 4.500 €, NOCH 08:20 → "Puh" → Felix sleeps in the bean bag, Bruno wide awake in the blue light.
import {T} from '../T'
import {bruno} from '../../core/actors'
import {felix,extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light,cone,layer,noise} from '../kit'
import {lookBg,lookChars} from '../look'
import {INK,SLEEVE,SKIN,phoneUI,chatUI,phoneInsert,hud,eur} from '../ui'
import {SHOPG,EDOOR,CANOPY,PUMPS,PYLON,EFLOOR,TCOUNTER,TTERM,TFLOOR} from '../loc/tankeEU'
import {HMON,HLAMPD,HDESK} from '../loc/hotlineEU'
import '../loc/roomEU'
import {shopIn,counterOver,termScreen} from './U_tanke'
import {nightWin,sitFelix} from './P_night2'
import {pick,flash,phoneLight,phoneProp,hand,sleeper,above,scr,panel} from './k4'
export const lines=["night3","wakeup","hotline","prove","relief"]
const N=(w,n=1)=>T.w('night3',w,n),Wk=(w,n=1)=>T.w('wakeup',w,n),Ho=(w,n=1)=>T.w('hotline',w,n),Pr=(w,n=1)=>T.w('prove',w,n),Re=(w,n=1)=>T.w('relief',w,n)
const H=650,FL=1440,HX=300,HY=905,BEDX=470,k=H/1156
// ---------- exterior petrol station at night (same light recipe as segment U)
function shopOut(c,t,Z,fx,fy,mid){const v=view2(c,'tankeExtEU',Z,fx,fy)
 lookBg(c,'night')
 v.far(()=>{for(const R of [SHOPG,EDOOR,{x:1340,y:420,w:1060,h:120},PYLON]){c.save();c.beginPath();c.rect(R.x,R.y,R.w,R.h);c.clip();c.globalAlpha=.92;c.drawImage(layer('tankeExtEU',0,0),0,0);c.restore()}
  light(c,SHOPG.x+SHOPG.w/2,SHOPG.y+SHOPG.h/2,700,'#d8fff0',.35);light(c,1870,482,600,'#3affd0',.25);light(c,PYLON.x+PYLON.w/2,PYLON.y+150,300,'#3affd0',.35)})
 v.mid(()=>{c.save();c.beginPath();c.rect(-40,130,1340,140);c.clip();c.globalAlpha=.85;c.drawImage(layer('tankeExtEU',1,0),0,0);c.restore()
  for(const [x,y] of CANOPY){cone(c,x,y-20,EFLOOR,260,'#fff2d0',.35);light(c,x,y-26,180,'#fffbe0',.7)}
  light(c,SHOPG.x+SHOPG.w/2,EFLOOR,700,'#bfffe8',.18);mid(v)})
 v.front();lookChars(c,'night');v.mid(()=>{for(const x of PUMPS)light(c,x,1085,90,'#7fe0c8',.6)});return v}
// ---------- terminal close-up (screen space): Felix's teal sleeve + hand bring the phone, screen says ABGELEHNT
function terminal(c,t){
 c.save();c.filter='blur(14px)';c.drawImage(layer('tankeEU',0,0),-900,-300,2600*1.4,1500*1.4);c.restore();c.fillStyle='rgba(6,10,30,.55)';c.fillRect(0,0,1920,1080)
 const a1=N('Abgelehnt'),a2=N('Abgelehnt',2),no=N('Nochmal'),den=(t>a1&&t<no)||t>a2
 // terminal body
 c.save();c.translate(820,600);c.rotate(-.04);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.roundRect(-230,-380,460,760,60);c.fillStyle='#2a2a38';c.fill();c.stroke()
 c.beginPath();c.roundRect(-180,-320,360,250,20);c.fillStyle=den?'#ff2a3a':'#9ff0c8';c.fill();c.lineWidth=8;c.stroke()
 text(c,den?'ABGELEHNT':'BITTE KARTE',0,-200,den?58:46,den?'#fff':'#14544a',0,'#000',330)
 for(let a=0;a<3;a++)for(let b=0;b<4;b++){c.beginPath();c.roundRect(-150+a*110,-20+b*90,80,62,12);c.fillStyle=b===3?['#e5302a','#ffcf3f','#4fd17a'][a]:'#5a6478';c.fill();c.lineWidth=6;c.stroke()}
 c.restore();light(c,820,400,560,den?'#ff2a3a':'#9ff0c8',den?.5:.25)
 // arm + phone (taps at "Terminal" and again after "Nochmal")
 const tap=(x)=>t>x-.35?smooth((t-x+.35)/.35)*(1-smooth((t-x-1.1)/.3)):0,g=max(tap(N('Terminal')),tap(no+.35))
 const hx=mix(1900,1180,g)+6*sin(t*9),hy=mix(760,520,g)
 c.save();const L=Math.hypot(hx-2200,hy-1150),an=Math.atan2(hy-1150,hx-2200);c.translate(2200,1150);c.rotate(an);c.beginPath();c.roundRect(0,-110,L,220,40);c.fillStyle='#0b907a';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.restore()
 c.beginPath();c.ellipse(hx,hy+40,120,100,-.3,0,2*PI);c.fillStyle='#ffd1a4';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 phoneProp(c,hx-110,hy-40,95,-.5,'#2f7bff',.8)
 if(t>a1)burst(c,1450,260,.85,'ABGELEHNT!',t-a1);if(t>a2)burst(c,520,180,.75,'ABGELEHNT!',t-a2)
 if(den&&((t>a1&&t<a1+.3)||(t>a2&&t<a2+.3))){c.save();c.globalAlpha=.25;c.fillStyle='#ff2040';c.fillRect(0,0,1920,1080);c.restore()}}
// ---------- Bruno sitting up in bed (upright behind the quilt), roomEU layer-1 coords
function bedSit(c,t,face,pose='phone',shake=0){const fy=1225,x=BEDX+shake
 above(c,1060,()=>bruno(c,x,fy,H,t,{pose,face}))
 c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.moveTo(60,1190);c.quadraticCurveTo(70,1040,200,1035);c.quadraticCurveTo(BEDX,1060,760,1030);c.quadraticCurveTo(960,1030,965,1190);c.closePath()
 const g=c.createLinearGradient(0,1030,0,1190);g.addColorStop(0,'#5a6aa8');g.addColorStop(1,'#2a2f5a');c.fillStyle=g;c.fill();c.stroke();c.restore()
 return {px:x+382*k,py:fy-760*k,fx:x,fy:fy-.8*H}}
const pillow=(c)=>{c.save();c.beginPath();c.ellipse(BEDX,985,200,60,0,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.restore()}
// room shots: kind 'wake' (Felix runs in, shakes, Bruno sits up), 'awake' (shocked), 'puh' (relief + Felix sleeps)
function room(c,t,kind,u,CAM,W=1920,ox=0){
 const su=smooth(u),v=view2(c,'roomEU',mix(CAM[0],CAM[1],su),mix(CAM[2],CAM[3],su),mix(CAM[4],CAM[5],su),0,W)
 nightWin(c,v);let ph:any=null,faces:any[]=[]
 v.mid(()=>{
  if(kind==='wake'){const up=t>Wk('Du')-.15,run=smooth((t-T.s('wakeup')+.4)/1.3),fx=mix(2300,1060,run)
   if(!up){const sh=t>Wk('rüttelt')-.1?14*sin(t*40):0;sleeper(c,'bruno',HX+sh,HY,H,t,'#5a6aa8')}else{pillow(c);ph=bedSit(c,t,t<Wk('Dann')?'dizzy':'curious',t<Wk('Dann')?'idle':'phone')}
   shadow(c,fx,FL,100);felix(c,fx,FL,H*.96,t,run<1?'run':up?'idle':'shock')
   const fp={px:fx+(run<1?110:-150),py:run<1?FL-270:FL-280};phoneProp(c,fp.px,fp.py,30,.2,'#2f7bff',0);if(run>=1)hand(c,fp.px+10,fp.py+30,18)
   faces=[[fx,FL-H*.96*.66]];if(!ph)ph={px:fp.px,py:fp.py,fx:HX,fy:HY};else{faces.push([ph.fx,ph.fy])}}
  if(kind==='awake'){pillow(c);ph=bedSit(c,t,'shocked');shadow(c,1250,FL,100);felix(c,1250,FL,H*.96,t,'shock');faces=[[ph.fx,ph.fy],[1250,FL-H*.96*.66]]}
  if(kind==='call'){pillow(c);const talk=(t>Ho('Ich')&&t<Ho('Euro')+.4)||(t>Ho('Weiß')&&t<Ho('nicht')+.4)
   ph=bedSit(c,t,talk?'talk':t>Ho('Weiß')?'worried':t>Ho('Stille')?'worried':'curious',t>Ho('Weiß')&&t<Ho('Sie')?'shrug':'phone');shadow(c,900,FL,100);felix(c,900,FL,H*.96,t,'idle');faces=[[ph.fx,ph.fy],[900,FL-H*.96*.66]]
   if(t>Ho('Weiß')&&t<Ho('Sie'))ph={...ph,px:ph.fx+150,py:ph.fy+250}}
  if(kind==='puh'){pillow(c);const sleep=t>Re('das')+.5
   ph=bedSit(c,t,t<Re('Puh')+.65&&t>Re('Puh')-.1?'aah':t<Re('Schlafen',2)?'curious':'worried')
   const f=sitFelix(c,sleep?2.40+3.73*5:t,1520,t>Re('Ich')&&t<Re('das')+.3?'talk':'idle');faces=[[ph.fx,ph.fy],[f.fx,f.fy]]}})
 v.front()
 if(ph)phoneLight(c,v,t,ph.px,ph.py,faces,'#1f5bff',kind==='awake'?1.3:1.1,.93,[(()=>{const [x,y,s]=scr(v,1980,480,0);return [x,y,300*s,.3]})(),(()=>{const [x,y,s]=scr(v,HX+150,HY);return [x,y,280*s/1.45,.5]})()])
 return v}
// ---------- call-centre agent (extra 4, glasses) behind the desk with headset; monitor shows Bruno's account
function agent(c,t,x){const h=560,fy=HDESK+170
 above(c,HDESK,()=>{extra(c,x,fy,h,t,4)
  const hy=fy-h*.73;c.save();c.lineWidth=12;c.strokeStyle='#211424';c.beginPath();c.arc(x,hy,h*.18,PI*1.05,PI*1.95);c.stroke()
  for(const d of [-1,1]){c.beginPath();c.ellipse(x+d*h*.17,hy+10,18,26,0,0,2*PI);c.fillStyle='#2a2a38';c.fill();c.lineWidth=5;c.stroke()}
  c.lineWidth=6;c.beginPath();c.moveTo(x-h*.17,hy+30);c.quadraticCurveTo(x-h*.14,hy+h*.15,x-30,hy+h*.15);c.stroke();c.beginPath();c.arc(x-26,hy+h*.15,9,0,2*PI);c.fillStyle='#2a2a38';c.fill();c.restore()})
 // desk front over her legs (redraw desk strip from the location layer)
 c.save();c.beginPath();c.rect(740,HDESK-14,1400,420);c.clip();c.drawImage(layer('hotlineEU',1,0),0,0);c.restore()}
function monitor(c,t){const {x,y,w,h}=HMON,free=t>Pr('Ihr')+.1,z=Pr('zehn',2),v=t<z?4480:t<Pr('Euro')?4480+floor(clamp((t-z)/(Pr('Euro')-z))*10):4490+floor(max(0,t-Pr('mehr')))
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#eef4fb';c.fillRect(x,y,w,h);c.fillStyle='#2b3a8a';c.fillRect(x,y,w,36)
 const tx=(s,yy,n,col)=>{c.font='900 '+n+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x+w/2,yy,w-20)}
 tx('KUNDE: BRUNO',y+18,20,'#fff');tx('KONTOSTAND',y+62,18,'#5a6478');tx(eur(v),y+105,48,'#211424')
 c.beginPath();c.roundRect(x+40,y+148,w-80,44,12);c.fillStyle=free?'#2fb86a':'#e5302a';c.fill();tx(free?'KONTO FREI':'GESPERRT',y+171,26,'#fff');c.restore()
 return v}
function office(c,t,Z,fx,fy,W=1920){const v=view2(c,'hotlineEU',Z,fx,fy,0,W)
 lookBg(c,'night')
 v.mid(()=>{agent(c,t,1240);monitor(c,t)})
 v.front();lookChars(c,'night')
 v.mid(()=>{light(c,HLAMPD[0]+10,HLAMPD[1]+20,520,'#ffcf7a',.55);cone(c,HLAMPD[0]+10,HLAMPD[1]+30,HDESK,220,'#ffd98a',.35);light(c,HMON.x+HMON.w/2,HMON.y+HMON.h/2,420,t>Pr('Ihr')+.1?'#7fffb0':'#9fc8ff',.4);light(c,1240,HDESK-380,380,'#9fc8ff',.25)})
 v.far(()=>light(c,2470,170,120,'#ffffff',.2))
 return v}
function split(c,t,u){
 panel(c,0,964,()=>room(c,t,'call',u,[1.2,1.28,BEDX+230,BEDX+220,960,950],964))
 panel(c,964,956,()=>{c.translate(964,0);office(c,t,mix(1.1,1.16,smooth(u)),1450,900,956)})
 c.save();c.fillStyle=INK;c.fillRect(950,0,16,1080);c.restore()
 if(t>Ho('Stille')&&t<Ho('Von')-.1){c.save();c.globalAlpha=.9;text(c,'…',1440,200,120,'#fff',12,'#130f1b');c.restore()}
 if(t>Ho('Von'))burst(c,1640,200,.6,'?',t-Ho('Von'))
 if(t>Ho('Sie'))kw(c,t,Ho('Sie'),Ho('Wort')+.9,'KEIN WORT',1440,960,90,'#ff6a5a')}
const mm=(x)=>String(floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')
function balR(t){if(t<Re('Viertausendfünfhundert'))return 4480;return 4500+floor(t-Re('Viertausendfünfhundert'))}
export function draw(c,t,S){
 const st=[S.t0,N('Felix')-.25,N('Er')-.2,Wk('Felix')-.6,Wk('Dann')-.15,Wk('Und',2)-.1,T.s('hotline')-.25,Pr('Also')-.2,Pr('Zehn')+.1,Re('Viertausendfünfhundert')-.2,Re('Puh')-.2]
 const {i,u}=pick(t,st,S.t1),su=smooth(u)
 if(i===0){shopOut(c,t,mix(1.0,1.08,su),mix(1500,1650,su),960,(v)=>{const x=mix(500,1900,smooth(u*1.05));shadow(c,x,EFLOOR,100);felix(c,x,EFLOOR,H*.96,t,'run')})
  kw(c,t,N('Nacht'),N('Felix')-.3,'NACHT 3',480,600,130);kw(c,t,N('Uhr')-.3,N('Felix')-.3,'03:00',480,760,110,'#ffcf3f')}
 if(i===1){shopIn(c,t,mix(1.45,1.55,su),mix(1800,1790,su),900,(v)=>{
   const cx=2180;shadow(c,cx,TFLOOR,90);extra(c,cx,TFLOOR,600,t,3);counterOver(c);termScreen(c,'',t)
   const fx=mix(1380,1520,smooth(u*1.6));shadow(c,fx,FL,100);felix(c,fx,FL,H*.96,t,u<.6?'run':'idle');phoneProp(c,fx+128,FL-190,28,.1,'#2f7bff',.6);hand(c,fx+124,FL-170,18)})
  kw(c,t,N('Viertausendzweihundert'),N('Er')-.25,'4.200 €',960,170,130,'#ffcf3f')}
 if(i===2)terminal(c,t)
 if(i===3)room(c,t,'wake',u,[1.0,1.08,1000,900,980,980])
 if(i===4){phoneInsert(c,t,null,0,(c,x,y,w,r)=>chatUI(c,x,y,w,r,[{s:'Ihr Konto wurde vorläufig gesperrt. Verdacht auf Geldwäsche.',t0:Wk('Ihr')}],t,'Deine Bank'),'#2f7bff')
  kw(c,t,Wk('gesperrt'),Wk('Und',2)+.1,'GESPERRT',1480,330,110,'#ff3b4a');kw(c,t,Wk('Geldwäsche'),Wk('Und',2)+.1,'GELDWÄSCHE?',1480,500,80,'#ffcf3f')}
 if(i===5){room(c,t,'awake',u,[1.9,2.4,BEDX+130,BEDX+90,880,830]);if(t>Wk('hellwach'))burst(c,1500,220,.55,'WACH!',t-Wk('hellwach'))}
 if(i===6)split(c,t,u)
 if(i===7){phoneInsert(c,t,null,0,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(4480+floor(max(0,t-Pr('Also')))),0),'#2f7bff')
  const s=t-Pr('Screenshots');if(s>0&&s<.35){c.save();c.globalAlpha=1-s/.35;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
  kw(c,t,Pr('Screenshots'),st[8],'SCREENSHOT',1450,300,100,'#7ff7ff')}
 if(i===8){const z=t<Pr('Sie')?mix(1.35,1.5,smooth((t-st[8])/2)):mix(1.5,2.2,smooth((t-Pr('Sie'))/1.4)),fx=t<Pr('Sie')?1350:mix(1350,1560,smooth((t-Pr('Sie'))/1.4))
  office(c,t,z,fx,t<Pr('Sie')?880:mix(880,860,smooth((t-Pr('Sie'))/1.4)))
  kw(c,t,Pr('zehn',2),Pr('Sie')+.2,'+10 €',560,200,140,'#7cff9a');kw(c,t,Pr('live'),Pr('Lange')-.1,'LIVE',560,200,120,'#ff6a5a')
  if(t>Pr('Ihr'))kw(c,t,Pr('Ihr'),st[9]+.1,'KONTO FREI',560,200,120,'#7cff9a')}
 if(i===9){const lab=t>Re('Noch')?'NOCH '+mm(500-floor(t-Re('Noch'))):'';phoneInsert(c,t,null,0,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(balR(t)),0),'#2f7bff');if(lab)hud(c,lab)}
 if(i===10){room(c,t,'puh',u,[1.15,1.3,1000,1000,960,940]);if(t<Re('Ich'))hud(c,'NOCH '+mm(500-floor(t-Re('Noch'))))}
 flash(c,t,st.slice(1),.22)}
export const sfx=():any[]=>{const s:any[]=[],n=(w,k=1)=>T.w('night3',w,k),wk=(w,k=1)=>T.w('wakeup',w,k),ho=(w,k=1)=>T.w('hotline',w,k),pr=(w,k=1)=>T.w('prove',w,k),re=(w,k=1)=>T.w('relief',w,k)
 s.push([T.s('night3')-2,'engine',.15],[T.s('night3')-1.4,'step',.35],[T.s('night3')-1.0,'step',.35],[T.s('night3')-.6,'step',.35],[n('Felix')-.25,'door',.4],[n('Felix')+.2,'ring_bell',.2],[n('Viertausendzweihundert'),'pager',.35])
 s.push([n('Er')-.2,'whoosh',.3],[n('Terminal'),'beep',.45],[n('Abgelehnt'),'alarm',.35],[n('Abgelehnt')+.05,'thud',.3],[n('Nochmal')+.35,'beep',.45],[n('Abgelehnt',2),'alarm',.4],[n('Abgelehnt',2)+.05,'thud',.35])
 for(let q=0;q<6;q++)s.push([wk('Felix')-.6+q*.22,'step',.45])
 s.push([wk('Felix')-.4,'door',.45],[wk('rüttelt'),'rustle',.5],[wk('rüttelt')+.3,'rustle',.4],[wk('Du'),'boing',.25],[wk('Dann')-.15,'whoosh',.3],[wk('Ihr'),'pager',.5],[wk('gesperrt'),'alarm',.3],[wk('Geldwäsche'),'thud',.4],[wk('hellwach'),'boing',.35])
 s.push([ho('Ihr')-.25,'whoosh',.3],[ho('Ihr'),'ring_phone',.35],[ho('Ihr')+.6,'click',.3],[ho('Stille'),'static',.12],[ho('Von'),'pop',.25],[ho('Sie'),'printer',.15])
 s.push([pr('Also')-.2,'whoosh',.3],[pr('Screenshots'),'shutter',.5],[pr('Screenshots')+.4,'pop',.4],[pr('Zehn')+.1,'whoosh',.25])
 for(let q=0;q<10;q++)s.push([pr('zehn',2)+q*.06,'click',.25])
 s.push([pr('mehr'),'coin',.45],[pr('live'),'pop',.3],[pr('Lange'),'click',.2],[pr('Pause'),'click',.2],[pr('Ihr'),'sparkle',.45],[pr('frei'),'beep',.35])
 s.push([re('Viertausendfünfhundert')-.2,'whoosh',.3],[re('Viertausendfünfhundert'),'pager',.35],[re('Noch'),'click',.3],[re('Puh')-.2,'whoosh',.25],[re('Puh'),'rustle',.3],[re('schlafen'),'thud',.3],[re('Schlafen'),'pager',.2])
 return s}
