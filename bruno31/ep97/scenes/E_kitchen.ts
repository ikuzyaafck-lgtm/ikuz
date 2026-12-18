// Segment E (kitchen97): paper note on the fridge, Bruno double-taps it like a phone — no heart appears
import {T} from '../T'
import '../loc/kitchen97'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {view,sin,cos,PI,clamp,smooth,mix,kw,burst} from '../kit'
import {shot,walk,hand,insertBg,scrawl,heart,INK} from './a1kit'
export const lines=["note"]
const BX=1300,FY=1440,NX=1660,NY=960
const rows=(S)=>{const w=T.w,we=T.we
 return [[S.t0,'kitchen97',1.05,1.12,1250,1350,960,960,3],
  [T.s('note'),'kitchen97',1.55,1.62,1500,1520,1070,1060,7],
  [w('note','Zettel'),'note'],
  [w('note','Keine'),'kitchen97',1.85,1.95,1470,1480,1000,990,8],
  [w('note','tippst'),'tap'],
  [we('note','Herzchen')+.6,'kitchen97',1.45,1.5,1300,1280,1080,1080,6]]}
function note(c,x,y,s,t){ // yellow paper note, handwritten
 c.save();c.translate(x,y);c.rotate(.05+.01*sin(t*2));c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.moveTo(-90,-70);c.lineTo(90,-70);c.lineTo(90,58);c.lineTo(72,74);c.lineTo(-90,74);c.closePath();c.fillStyle='#fff2a0';c.fill();c.lineWidth=5/s*1.2;c.strokeStyle=INK;c.stroke()
 for(let k=0;k<5;k++){c.beginPath();c.moveTo(-80,-38+k*26);c.lineTo(80,-38+k*26);c.lineWidth=1.5;c.strokeStyle='#a8c8f0';c.stroke()}
 scrawl(c,'Bin einkaufen.',0,-22,21);scrawl(c,'Ruf Oma an!',-4,14,23,'#d02a3a');scrawl(c,'Mama',40,52,16)
 c.beginPath();c.arc(0,-70,14,0,2*PI);c.fillStyle='#e5484d';c.fill();c.lineWidth=5/s*1.2;c.strokeStyle=INK;c.stroke()   // magnet
 c.restore()}
function noteInsert(c,t,a,tap){
 insertBg(c,'kitchen97',-1300,-600,.25)
 // fridge door surface
 c.save();c.lineJoin='round';c.beginPath();c.roundRect(110,-60,1700,1200,60);c.fillStyle='#fff4dc';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.restore()
 note(c,960,540+(1-smooth((t-a)/.3))*40,4.6,t)
 if(tap){ // double tap like a phone, then the heart that never comes
  const t1=T.w('note','tippst')+.35,t2=t1+.35,hz=T.w('note','Herzchen')
  const p=(t>t1&&t<t1+.15)||(t>t2&&t<t2+.15)?1:0
  for(const tt of [t1,t2])if(t>tt&&t<tt+.5){const u=(t-tt)/.5;c.save();c.globalAlpha=1-u;c.lineWidth=8;c.strokeStyle='#ffffff';c.beginPath();c.arc(1130,640,40+u*140,0,2*PI);c.stroke();c.restore()}
  const inn=smooth((t-T.w('note','tippst'))/.3);hand(c,1130+(1-inn)*500+p*8,640+(1-inn)*450+p*10,-2.2,1.0,p)
  if(t>hz-.3){const u=t-hz+.3, g=u<.35?smooth(u/.35)*.5:.5*(1-smooth((u-.6)/.4)), fall=u>.6?(u-.6)*(u-.6)*900:0
   if(g>0.01)heart(c,1300,380+fall,1.6*g/.5*.9,u>.6?'#b9b0b8':'#ff4f7a',8)}
 }
}
export function draw(c,t,S){
 const R=rows(S),sh=shot(t,R,S.t1),w=T.w,we=T.we
 if(sh.kind==='note'){noteInsert(c,t,sh.a,false);return}
 if(sh.kind==='tap'){noteInsert(c,t,sh.a,true);if(t>w('note','Herzchen')+.35)burst(c,1500,260,.42,'PFFT…',t-w('note','Herzchen')-.35);return}
 const v=view(c,sh.kind,sh.Z,sh.fx,sh.fy,sh.bl)
 v.mid(()=>{
  note(c,NX,NY,1,t)
  const [bx,bm]=walk(t,S.t0,T.s('note')-.2,520,BX)
  const after=t>we('note','Herzchen')
  const pose=bm?'walk':t>w('note','tippst')&&!after?'point':after&&t<we('note','Herzchen')+1.6?'shrug':'idle'
  const face=bm?'smile':t<w('note','Keine')?'curious':t<w('note','tippst')?'think':!after?'smug':'annoyed'
  shadow(c,bx,FY,150);bruno(c,bx,FY,640,t,{pose,face})
  const [wx,wm]=walk(t,S.t0+.3,T.s('note')+.2,200,700)
  shadow(c,wx,FY,90);wurst(c,wx,FY,185,t,{pose:wm?'walk':'idle',face:after?'sulky':t>w('note','Papier')?'listening':'happy'})
 })
 if(sh.Z<1.4)v.front()
 kw(c,t,w('note','Papier'),w('note','tippst')-.05,'AUS PAPIER',1250,130,120)
 if(t>we('note','Herzchen')+.6)kw(c,t,we('note','Herzchen')+.6,we('note','Herzchen')+2.4,'0 ♥',1380,220,150)
}
export const sfx=():any[]=>{
 const w=T.w,t0=T.s('note')-2.2,o:any[]=[]
 for(let k=0;k<6;k++)o.push([t0+.1+k*.33,'step',.35])
 for(const r of rows({t0}).slice(1))o.push([r[0],'whoosh',.3])
 o.push([w('note','Zettel'),'paper',.6],[w('note','Papier'),'pop',.5],[w('note','Papier')+.1,'rustle',.4])
 const t1=w('note','tippst')+.35;o.push([t1,'click',.6],[t1+.35,'click',.6],[w('note','Herzchen'),'sparkle',.3],[w('note','Herzchen')+.35,'boing',.4],[T.we('note','Herzchen')+.6,'pop',.4])
 return o}
