// Shared assembly helpers for the long episodes (Nachbar e1–e3, Fußball): HUD track from the parts' *.hud.json files,
// per-episode HUD painters, end fade. Events: [t, key, value]; keys trust, money, debt, day, skill, score (string), paw, hide (1/0).
import {trustHud} from './t1/nb1kit'
import {hudN2} from './t2/props_n2'
const F='Montserrat, sans-serif',{sin,PI,max,min,round}=Math
const cl=(a)=>max(0,min(1,a)),sm=(a)=>cl(a)**2*(3-2*cl(a))
export function makeTrack(events:any[]){
 const ev=[...events].sort((a,b)=>a[0]-b[0])
 return (t:number)=>{const S:any={},P:any={},R:any={},prev:any={}
  for(const [et,k,v] of ev){if(et>t)break;prev[k]=S[k];S[k]=v;P[k]=t-et;R[k]=(typeof v==='number'&&typeof prev[k]==='number'&&v<prev[k])?1:0}
  // count-up animation for numbers (0.6 s)
  const val=(k)=>{const v=S[k];if(typeof v!=='number'||typeof prev[k]!=='number')return v;const u=sm(P[k]/.6);return prev[k]+(v-prev[k])*u}
  return {S,P,R,val}}
}
export const eur=(v)=>round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €'
// ---- Teil 1: VERTRAUEN + paw badge
export function hudE1(c,t,st){const {S,P,R,val}=st;if(S.hide||S.trust===undefined)return
 const red=R.trust&&P.trust<1.2?1-P.trust/1.2:0
 trustHud(c,t,val('trust'),{pop:P.trust,red,paw:S.paw?P.paw:0})}
// ---- Teil 2: VERTRAUEN + KONTO
export function hudE2(c,t,st){const {S,P,R,val}=st;if(S.hide||S.trust===undefined)return
 hudN2(c,t,val('trust'),val('money')??0,{tPop:P.trust,tRed:R.trust&&P.trust<1.2?1:0,mPop:P.money??9,mRed:R.money&&P.money<1.2?1:0})}
// ---- Teil 3: SCHULDEN + FREITAG IN X TAGEN + VERTRAUEN line
export function hudE3(c,t,st){const {S,P,R,val}=st;if(S.hide||S.debt===undefined)return
 const debt=val('debt'),day=S.day??6,trust=val('trust')??0,pop=P.debt??9,tpop=P.trust??9,red=R.trust&&tpop<1.2?1:0
 c.save();c.translate(40,30)
 const s=eur(debt),paid=debt<=0;c.font='900 italic 58px '+F;const w=max(330,c.measureText(s).width+60)
 c.beginPath();c.roundRect(0,0,w,104,22);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=6;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,94,18);c.lineWidth=3;c.strokeStyle=paid?'#7cf03a':'#ff4a4a';c.stroke()
 c.font='900 22px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffb0a0';c.fillText('SCHULDEN',20,24)
 const b=pop<.35?1+.22*sin(pop/.35*PI):1;c.save();c.translate(w/2,66);c.scale(b,b);c.textAlign='center';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#0b0710';c.font='900 italic 52px '+F;c.strokeText(s,0,2)
 const g=c.createLinearGradient(0,-24,0,24);if(paid){g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}else{g.addColorStop(0,'#ffb0a0');g.addColorStop(.5,'#ff3b3b');g.addColorStop(1,'#c4001a')}c.fillStyle=g;c.fillText(s,0,2);c.restore()
 const dp=P.day??9,db=dp<.35?1+.25*sin(dp/.35*PI):1
 const d=day>0?'FREITAG IN '+day+(day===1?' TAG':' TAGEN'):'HEUTE IST FREITAG!';c.font='900 26px '+F;const dw=c.measureText(d).width+40
 c.save();c.translate(10,137);c.scale(db,db);c.beginPath();c.roundRect(0,-23,dw,46,23);c.fillStyle=day<=1?'#ff3b4a':'#ffffff';c.fill();c.lineWidth=5;c.strokeStyle='#0b0710';c.stroke()
 c.fillStyle=day<=1?'#ffffff':'#0b0710';c.textAlign='left';c.fillText(d,20,1);c.restore()
 const tb=tpop<.35?1+.25*sin(tpop/.35*PI):1,sh=red?sin(t*60)*4:0;c.save();c.translate(14+sh,186);c.scale(tb,tb);c.font='900 24px '+F;c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#0b0710';const tt='VERTRAUEN: '+round(trust)+' %';c.strokeText(tt,0,0);c.fillStyle=red?'#ff5a5a':tpop<.6?'#7cf03a':'#ffd34a';c.fillText(tt,0,0)
 const tw=c.measureText(tt).width+14;c.beginPath();c.roundRect(tw,-9,110,18,9);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=4;c.stroke();c.beginPath();c.roundRect(tw+3,-6,104*cl(trust/100),12,6);c.fillStyle='#ff6fa0';c.fill();c.restore()
 c.restore()}
// end fade to black over the last `d` seconds before `end`
export function endFade(c,t,end,d=1.6){const a=cl((t-(end-d))/d);if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#000';c.fillRect(0,0,1920,1080);c.restore()}
// ---- Fußball: DEIN KÖNNEN X % + badge (FINALE IN X TAGEN / FINALE HEUTE / match score «0:4 · 60'» / «BANK»)
export function hudFB(c,t,st){const {S,P,R,val}=st;if(S.hide||S.skill===undefined)return
 const pct=val('skill'),p=P.skill??9,b=p<.35?1+.2*sin(p/.35*PI):1,red=R.skill&&p<1.2
 c.save();c.translate(40+(red?sin(t*70)*8:0),30)
 const w=380;c.beginPath();c.roundRect(0,0,w,118,22);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=6;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,108,18);c.lineWidth=3;c.strokeStyle=red?'#ff4a4a':'#ffd34a';c.stroke()
 c.font='900 26px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffffff';c.fillText('DEIN KÖNNEN',24,30)
 c.save();c.translate(w/2,76);c.scale(b,b);c.font='900 italic 62px '+F;c.textAlign='center';c.lineJoin='round';c.lineWidth=14;c.strokeStyle='#0b0710';const s=round(pct)+' %';c.strokeText(s,0,2)
 const g=c.createLinearGradient(0,-28,0,28);if(red){g.addColorStop(0,'#ffb0a0');g.addColorStop(.5,'#ff3b3b');g.addColorStop(1,'#c4001a')}else if(p<.6){g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}else{g.addColorStop(0,'#fff37a');g.addColorStop(.5,'#ffc21a');g.addColorStop(1,'#ff9a00')}
 c.fillStyle=g;c.fillText(s,0,2);c.restore()
 const score=S.score,bench=S.bench,day=S.day
 const badge=score?score:(day===undefined?'':day>0?'FINALE IN '+day+(day===1?' TAG':' TAGEN'):'FINALE HEUTE!')
 if(badge){const bp=Math.min(P.score??9,P.day??9),bb=bp<.35?1+.22*sin(bp/.35*PI):1;c.font='900 30px '+F;const dw=c.measureText(badge).width+44
  c.save();c.translate(12,153);c.scale(bb,bb);c.beginPath();c.roundRect(0,-25,dw,50,25);c.fillStyle=score?'#1f56c8':day===0?'#ff3b4a':'#ffffff';c.fill();c.lineWidth=5;c.strokeStyle='#0b0710';c.stroke()
  c.fillStyle=score||day===0?'#ffffff':'#0b0710';c.textAlign='left';c.fillText(badge,22,1);c.restore()}
 if(bench){c.font='900 26px '+F;c.save();c.translate(12,208);c.beginPath();c.roundRect(0,-21,120,42,21);c.fillStyle='#ff3b4a';c.fill();c.lineWidth=5;c.strokeStyle='#0b0710';c.stroke();c.fillStyle='#fff';c.textAlign='left';c.fillText('BANK',22,1);c.restore()}
 c.restore()}
