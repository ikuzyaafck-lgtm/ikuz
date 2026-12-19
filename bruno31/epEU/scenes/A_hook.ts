// Segment A (hook) — FLASH-FORWARD of the finale: night petrol station, empty till, Bruno shaking with his phone at the card terminal.
// 4.997 → 4.998 → 4.999 on the spoken numbers, terminal "ABGELEHNT" + red flash, then black card '3 TAGE VORHER'.
// NOTE: timeline.json has the three number words squeezed into 0.02–0.75 s (aligner failed on the long words); measured in vo.wav the
// numbers start at +0.0 / +2.87 / +3.96 s from the line start — used as offsets from T.s('hook') below. "Abgelehnt" uses T.w.
import {T} from '../T'
import {bruno} from '../../core/actors'
import {shadow} from '../../core/style'
import {sin,max,min,clamp,smooth,mix,kw,burst,noise,floor} from '../kit'
import {phoneUI,phoneInsert,hud,card,eur} from '../ui'
import {shopIn,termScreen,phonePt} from './U_tanke'
import {TFLOOR,TTERM} from '../loc/tankeEU'
export const lines=["hook"]
const H=660
const beats=()=>{const h=T.s('hook');return {h,n97:h+.02,n98:h+2.87,n99:h+3.96,abg:T.w('hook','Abgelehnt')+.15,end:T.e('hook')}}
export function draw(c,t,S){
 const B=beats(),cuts=[S.t0,B.n98-.1,B.n99-.12,B.abg-.25,B.end+.1]
 let i=0;cuts.forEach((x,j)=>{if(t>=x)i=j});const u=(t-cuts[i])/((cuts[i+1]||S.t1)-cuts[i])
 const val=t<B.n98?4997:t<B.n99?4998:4999,left=5000-val,sh=7*sin(t*47)+4*sin(t*31)
 const bx=1640,[px,py]=phonePt(bx,TFLOOR)
 if(i===0){shopIn(c,t,mix(1.45,1.6,smooth(u)),1720,880,()=>{termScreen(c,'',t);shadow(c,bx,TFLOOR,110);bruno(c,bx+sh*.6,TFLOOR,H,t,{pose:'phone',face:'scared'})},{glow:[[px,py,'#1f5bff',.6]],gr:360})
  kw(c,t,B.n97,cuts[1],'4.997',430,330,190,'#fff');hud(c,'NOCH 00:0'+left,true)}
 if(i===1){c.save();c.translate(sh,sh*.4);phoneInsert(c,t,'tankeEU',.72,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(val),0,'NOCH 00:0'+left),'#1f5bff');c.restore()
  kw(c,t,B.n98,cuts[2],'4.998',1530,330,170,'#fff')}
 if(i===2){shopIn(c,t,mix(2.3,2.55,smooth(u)),bx,890,()=>{shadow(c,bx,TFLOOR,110);bruno(c,bx+sh,TFLOOR,H,t,{pose:'phone',face:'scared'})},{glow:[[px,py,'#1f5bff',.7]],gr:300})
  kw(c,t,B.n99,cuts[3],'4.999',380,330,190,'#fff');hud(c,'NOCH 00:0'+left,true)}
 if(i===3){const red=t>=B.abg
  shopIn(c,t,mix(2.5,2.65,smooth(u)),1545,TTERM[1]-90,()=>{shadow(c,1420,TFLOOR,110);bruno(c,1420+(red?sh*1.5:sh*.5),TFLOOR,H,t,{pose:'phone',face:red?'shocked':'scared'});termScreen(c,red?'ABGELEHNT':'',t)},{glow:[[1420+382*H/1156,py,'#1f5bff',.4],[TTERM[0],TTERM[1]-20,red?'#ff2a3a':'#9ff0c8',red?.8:.3]],gr:260})
  if(red){burst(c,1340,300,.75,'ABGELEHNT!',t-B.abg);c.save();c.globalAlpha=.55*(1-clamp((t-B.abg)/.5));c.fillStyle='#ff2040';c.fillRect(0,0,1920,1080);c.restore()}}
 if(i===4){c.fillStyle='#000';c.fillRect(0,0,1920,1080);card(c,t,cuts[4],S.t1-.02,'3 TAGE VORHER')}
 // opening flash + short white noise; cut flashes
 if(t<S.t0+.25){c.save();c.globalAlpha=1-(t-S.t0)/.25;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore();noise(c,floor(t*30),.35*(1-(t-S.t0)/.25))}
 const sc=t-cuts[i];if(i>0&&i<4&&sc<.1){c.save();c.globalAlpha=(.1-sc)/.1*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=()=>{const B=beats()
 return [[B.h,'static',.5],[B.h,'whoosh',.5],[B.n97,'click',.7],[B.n98-.1,'whoosh',.35],[B.n98,'click',.7],[B.n99-.12,'whoosh',.35],[B.n99,'click',.7],
  [B.abg-.25,'whoosh',.4],[B.abg-.15,'beep',.6],[B.abg,'alarm',.6],[B.abg+.02,'crash',.45],[B.end+.1,'whoosh',.5],[B.end+.3,'tape_wind',.4]]}
