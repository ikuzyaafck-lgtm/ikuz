// epMIL HUD: money counter + day badge, ALWAYS on screen top-left (Кузя 20.12).
//   moneyHud(c,t,val,day,{pop,red,alpha})  val in €, day 0 = no badge; pop = seconds since last change (bounce), red = drop flash
const F='Montserrat, sans-serif'
export const eur=(v)=>{if(v<100&&Math.abs(v-Math.round(v))>.01)return v.toFixed(2).replace('.',',')+' €';return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €'}
export function moneyHud(c,t,val,day,o:any={}){
 const a=o.alpha??1;if(a<=0)return
 const pop=o.pop??9,red=o.red??0,b=pop<.35?1+.22*Math.sin(pop/.35*Math.PI):1
 const s=eur(val);c.save();c.globalAlpha=a
 const sh=red>0?Math.sin(t*70)*10*red:0
 c.translate(40+sh,34)
 c.font='900 italic 64px '+F;const w=Math.max(300,c.measureText(s).width+70)
 // panel
 c.beginPath();c.roundRect(0,0,w,96,22);c.fillStyle='rgba(16,10,28,.78)';c.fill();c.lineWidth=6;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,86,18);c.lineWidth=3;c.strokeStyle=red>0?'#ff4a4a':'#ffd34a';c.stroke()
 // number
 c.save();c.translate(w/2,50);c.scale(b,b);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=14;c.strokeStyle='#0b0710';c.strokeText(s,0,4)
 const g=c.createLinearGradient(0,-30,0,28)
 if(red>0){g.addColorStop(0,'#ffb0a0');g.addColorStop(.5,'#ff3b3b');g.addColorStop(1,'#c4001a')}
 else if(pop<.6){g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}
 else{g.addColorStop(0,'#fff37a');g.addColorStop(.5,'#ffc21a');g.addColorStop(1,'#ff9a00')}
 c.fillStyle=g;c.fillText(s,0,4);c.restore()
 // day badge
 if(day){const d='TAG '+day+' / 50';c.font='900 34px '+F;const dw=c.measureText(d).width+44
  c.beginPath();c.roundRect(14,108,dw,54,27);c.fillStyle=day>=45?'#ff3b4a':'#ffffff';c.fill();c.lineWidth=5;c.strokeStyle='#0b0710';c.stroke()
  c.fillStyle=day>=45?'#ffffff':'#0b0710';c.textAlign='left';c.textBaseline='middle';c.fillText(d,36,137)}
 c.restore()}
// white flash (+ the mixer adds white noise): u 0..1 over its life
export function flash(c,u,W=1920,H=1080){if(u<0||u>1)return;c.save();c.globalAlpha=u<.15?u/.15:Math.max(0,1-(u-.15)/.85);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}
// screen shake offset
export const shake=(t,a)=>[Math.sin(t*53)*a,Math.cos(t*47)*a]
