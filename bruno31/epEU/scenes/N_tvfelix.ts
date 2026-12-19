// Segment N (paid, felix, felix2, bait_abo) — Piep. Null. Gekauft. Bruno outside with a huge TV box, trembling. Felix arrives,
// wants the same TV, hears everything: 'Geld fürs Atmen?' — 'Ich atme auch Sekunden.' Bait: ABONNIEREN pressed on 'abonnier'.
import {T} from '../T'
import {shadow,text} from '../../core/style'
import {bruno} from '../../core/actors'
import {felix,extra} from '../../core/friends'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,cta,view2,light,cone} from '../kit'
import {lookBg,lookChars,nightAmt} from '../look'
import {phoneUI,phoneInsert,eur} from '../ui'
import {WIN0,LAMPS,GROUND} from '../loc/streetEU'
import '../loc/streetEU'
import '../loc/shopEU'
import {tvBox,speech} from './M_elektro'
import {thought} from './J_platform'
export const lines=["paid","felix","felix2","bait_abo"]
const INK='#211424'
function lit(c,v,nt){if(nt<=0)return
 v.far(()=>{for(const [x,y,w,h,k] of WIN0){if(k===0)continue;c.save();c.globalAlpha=nt*.85;c.fillStyle=k===2?'#ffe3a0':'#ffc870';c.fillRect(x+4,y+4,w-8,h-8);c.restore();light(c,x+w/2,y+h/2,w*1.1,'#ffc86e',nt*.5)}})
 v.mid(()=>{for(const [x,y] of LAMPS){cone(c,x+68,y+24,1440,330,'#ffd98a',nt*.4);light(c,x+68,y+20,220,'#fff2c0',nt*.7);light(c,x+68,y+20,60,'#ffffff',nt*.6)}})}
function puff(c,x,y,a){if(a<=0||a>=1)return;c.save();c.globalAlpha=1-a;c.lineWidth=7;c.strokeStyle='#ffffff';c.lineCap='round';for(let k=0;k<3;k++){const r=30+a*90+k*22;c.beginPath();c.arc(x,y,r,-.5,.5);c.stroke()}c.restore()}
export function draw(c,t,S){
 const tP=T.w('paid','Piep'),tN=T.w('paid','Null'),tG=T.w('paid','Gekauft'),t49=T.w('paid','viertausend'),tFx=T.w('felix','Felix'),tKr=T.w('felix','Krass'),tWo=T.w('felix','Woher'),tUe=T.w('felix','überlegst'),tLa=T.w('felix','Lange'),tEr=T.w('felix','erzählst')
 const tNi=T.w('felix2','nickt'),tAl=T.w('felix2','Also'),tAt=T.w('felix2','Atmen'),tFu=T.w('felix2','Für'),tIch=T.w('felix2','Ich'),tAb=T.w('bait_abo','abonnier'),tDe=T.w('bait_abo','Denn')
 const c1=T.w('paid','Du')-.3,c2=T.s('felix')-.2,c3=tUe-.3,c4=T.s('felix2')-.3,c5=tFu-.25,c6=T.s('bait_abo')-.3
 const ev=clamp((t-(T.w('paid','zitterst')-.3))/3.0),L:any=ev<=0?'gold':ev>=1?'evening':{a:'gold',b:'evening',u:ev},nt=nightAmt(L)
 const trem=(k=1)=>k*4*sin(t*47)
 const BX=1180,BOXX=640,FX=1660
 const street=(v,bf,bp,ff,fx=FX,showF=true,bflip=false,fy=0)=>{lookBg(c,L);lit(c,v,nt*.6)
  v.mid(()=>{shadow(c,BOXX,GROUND,330);tvBox(c,BOXX,GROUND,1.35)
   shadow(c,BX,GROUND,110);bruno(c,BX+(t<c3?trem(1-ev*.5):0),GROUND,650,t,{pose:bp,face:bf,flip:bflip})
   if(showF){shadow(c,fx,GROUND,105);felix(c,fx,GROUND+fy,624,t,ff)}})
  v.front();lookChars(c,L);lit(c,v,nt*.4)}
 if(t<c1){ // S1 phone: PIEP → 0 € → GEKAUFT
  const val=t<tN?eur(4998):'0 €'
  phoneInsert(c,t,'shopEU',.2,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,val,0,t<tN?'NOCH 00:01':'GEKAUFT ✓'))
  burst(c,1480,300,.7,'PIEP!',t-tP);kw(c,t,tG,c1+.2,'GEKAUFT!',1480,820,130,'#4fd17a')
 }else if(t<c2){ // S2 outside with the huge TV box, trembling
  const u=(t-c1)/(c2-c1),v=view2(c,'streetEU',mix(1.25,1.38,smooth(u)),mix(1000,1020,smooth(u)),1040)
  street(v,t<t49?'shocked':'worried','idle','idle',FX,false)
  kw(c,t,t49,c2+.1,'4.900 €',1620,210,150)
 }else if(t<c3){ // S3 Felix arrives: 'Krass! … Woher hast du das Geld?'
  const u=(t-c2)/(c3-c2),v=view2(c,'streetEU',mix(1.2,1.3,smooth(u)),mix(1150,1250,smooth(u)),1040)
  const fx=mix(2900,FX,smooth((t-c2)/(tFx+.3-c2))),fp=t<tFx+.2?'run':t<tKr?'idle':t<tKr+.8?'shock':t>T.e('felix')-1.3?'idle':'talk'
  street(v,t<tWo?'surprised':'worried','idle',fp,fx,true,t>tFx-.4)
 }else if(t<c4){ // S4 close on Bruno: thinks. Long. Then tells everything
  const u=(t-c3)/(c4-c3),v=view2(c,'streetEU',mix(1.8,1.95,smooth(u)),mix(1260,1280,smooth(u)),900)
  street(v,t<tEr?'think':'talk',t<tEr?'idle':'shrug','idle',FX,true,true)
  const [x1,y1,s1]=v.tr(1)
  if(t<tEr)thought(c,430,270,(t-tUe)/.3,(c)=>{for(let k=0;k<3;k++)if(t>tUe+.4+k*.55){c.beginPath();c.arc(-70+k*70,0,20,0,2*PI);c.fillStyle=INK;c.fill()}},1)
  else speech(c,520,200,'1 € / SEKUNDE …',(t-tEr)/.25,1)
 }else if(t<c5){ // S5 two-shot: Felix nods — 'Also … du kriegst Geld fürs Atmen?'
  const u=(t-c4)/(c5-c4),v=view2(c,'streetEU',mix(1.5,1.6,smooth(u)),mix(1400,1440,smooth(u)),980)
  const nod=t>tNi&&t<tNi+1?12*abs(sin((t-tNi)*9)):0
  street(v,t<tAt?'curious':'annoyed','idle',t<tAl?'idle':'talk',FX,true,true,nod)
  kw(c,t,tAt-.1,c5+.2,'GELD FÜRS ATMEN?',1380,200,100)
 }else if(t<c6){ // S6 'Für Sekunden, Felix.' — 'Ich atme auch Sekunden.' (deep breath)
  const u=(t-c5)/(c6-c5),v=view2(c,'streetEU',mix(1.55,1.75,smooth(u)),mix(1420,1500,smooth(u)),970)
  street(v,'annoyed',t<tIch?'shrug':'idle',t<tIch?'idle':t<tIch+.9?'talk':'smile',FX,true,true)
  const [x1,y1,s1]=v.tr(1);puff(c,x1+(FX-90)*s1,y1+(GROUND-470)*s1,(t-tIch-.15)/.9)
 }else{ // S7 bait: ABONNIEREN, Bruno points at it; 'Denn gleich wird es ernst' — push in
  const u=(t-c6)/(S.t1-c6),push=smooth((t-tDe)/1.4),v=view2(c,'streetEU',mix(1.2,1.25,u)+.45*push,mix(1250,1180,push),mix(1010,980,push))
  const pt=t>tAb-.7&&t<tDe
  street(v,t<tDe?'curious':'worried',pt?'point':'idle','idle',FX,true,true)
  cta(c,t,T.s('bait_abo'),tAb,tDe+.4,'abo',520,300,.85)
 }
 const sc=[c1,c2,c3,c4,c5,c6].map(x=>t-x).filter(x=>x>=0&&x<.12);if(sc.length){c.save();c.globalAlpha=(.12-sc[0])/.12*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=():any[]=>{const o:any[]=[],tAb=T.w('bait_abo','abonnier'),tFx=T.w('felix','Felix')
 o.push([T.w('paid','Piep'),'beep',.8],[T.w('paid','Null'),'click',.5],[T.w('paid','Gekauft'),'cash',.7],[T.w('paid','Du')-.3,'whoosh',.3],[T.w('paid','viertausend'),'pop',.4],[T.w('paid','zitterst'),'rustle',.3],
  [T.s('felix')-.2,'whoosh',.3],[T.w('felix','Krass'),'boing',.4],[T.w('felix','überlegst')-.3,'whoosh',.3],[T.w('felix','überlegst')+.4,'click',.3],[T.w('felix','überlegst')+.95,'click',.3],[T.w('felix','überlegst')+1.5,'click',.3],
  [T.w('felix','erzählst'),'pop',.4],[T.s('felix2')-.3,'whoosh',.3],[T.w('felix2','Atmen'),'boing',.4],[T.w('felix2','Für')-.25,'whoosh',.3],[T.w('felix2','Ich')+.15,'whoosh',.4],
  [T.s('bait_abo')-.3,'whoosh',.3],[T.s('bait_abo'),'pop',.5],[tAb,'button',.7],[tAb+.05,'sparkle',.5],[T.w('bait_abo','Denn'),'whoosh',.3])
 for(let k=0;k<8;k++)o.push([T.s('felix')-.2+k*.26,'step',.3,.6-k*.08])
 return o}
