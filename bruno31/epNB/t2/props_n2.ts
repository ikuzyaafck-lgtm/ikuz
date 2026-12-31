// Nachbar Teil 2 — teaser props + HUD (episode-only; characters still only via epNB/chars.ts person() / core / epMIL/people man()).
import {wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {person} from '../chars'
import {courierBike} from '../loc/depotNB'
const INK='#211424',F='Montserrat, sans-serif',{sin,cos,PI,max,min}=Math
const cl=(a)=>max(0,min(1,a)),sm=(a)=>cl(a)**2*(3-2*cl(a))
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
// ---- HUD (top-left, x<460, y<190): VERTRAUEN % + KONTO €. pop = s since change (bounce + green), red = drop flash 0..1
export const eur=(v)=>Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €'
function plate(c,t,y,label,val,pop,red){
 const b=pop<.35?1+.2*sin(pop/.35*PI):1,sh=red>0?sin(t*70)*8*red:0
 c.save();c.translate(36+sh,y);const w=400
 c.beginPath();c.roundRect(0,0,w,74,20);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=6;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,64,16);c.lineWidth=3;c.strokeStyle=red>0?'#ff4a4a':'#ffd34a';c.stroke()
 c.font='900 26px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffffff';c.fillText(label,22,39)
 c.save();c.translate(w-22,40);c.scale(b,b);c.font='900 italic 46px '+F;c.textAlign='right';c.lineJoin='round';c.lineWidth=11;c.strokeStyle='#0b0710';c.strokeText(val,0,2)
 const g=c.createLinearGradient(0,-24,0,22)
 if(red>0){g.addColorStop(0,'#ffb0a0');g.addColorStop(.5,'#ff3b3b');g.addColorStop(1,'#c4001a')}
 else if(pop<.7){g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}
 else{g.addColorStop(0,'#fff37a');g.addColorStop(.5,'#ffc21a');g.addColorStop(1,'#ff9a00')}
 c.fillStyle=g;c.fillText(val,0,2);c.restore();c.restore()}
export function hudN2(c,t,trust,money,o:any={}){c.save();c.globalAlpha=o.alpha??1
 plate(c,t,26,'VERTRAUEN:',Math.round(trust)+' %',o.tPop??9,o.tRed??0);plate(c,t,110,'KONTO:',eur(money),o.mPop??9,o.mRed??0);c.restore()}
// ---- Thomas on the courier bike, standing on the pedals (no seated pose in core). (x,y) ground point, s 1 = 640-px rider.
export function riderThomas(c,x,y,s,t,look,o:any={}){const d=o.dir??1,spin=o.spin??t*9
 shadow(c,x,y,300*s)
 courierBike(c,x,y,s,t,{dir:d,part:'back',spin})
 const bob=o.bob??(3*sin(t*9))
 person(c,x-10*s*d,y-92*s+bob*s,640*s,t,{pose:o.pose||'idle',face:o.face||'smile',flip:d<0},look)
 if(o.wurst!==false)wurst(c,x+285*s*d,y-318*s+bob*s*.5,150*s,t,{face:o.wface||'happy',flip:d<0})
 courierBike(c,x,y,s,t,{dir:d,part:'front',basket:true,spin})}
// ---- phone with the chat to Lena: photo of the fridge + "Liebling, schau!" → red "Du wurdest blockiert." (u0 = s since shown)
export function phoneChat(c,t,u0,x,y,s=1){if(u0<0)return;const k=sm(u0/.3),blk=u0-.55
 c.save();c.translate(x,y+(1-k)*500);c.scale(s,s);c.rotate(-.04);c.globalAlpha=k
 R(c,-200,-360,400,720,'#1a1a24',10,54);R(c,-178,-330,356,660,'#f4f1ea',5,34)
 R(c,-178,-330,356,90,'#2f6ad8',0,30);c.fillStyle='#2f6ad8';c.fillRect(-178,-280,356,40)
 O(c,-120,-285,30,30,'#c4475a',4);text(c,'Lena ❤',30,-284,40,'#ffffff',0)
 // my messages (right, green): fridge photo + text
 R(c,-30,-210,190,210,'#c8f0b0',5,18);R(c,0,-195,130,180,'#e8eef4',5,12);R(c,10,-185,110,58,'#ffffff',4,6);R(c,10,-122,110,98,'#ffffff',4,6);R(c,96,-170,8,30,'#9aa3ad',0);R(c,96,-104,8,40,'#9aa3ad',0)
 R(c,-60,20,220,74,'#c8f0b0',5,18);text(c,'Liebling, schau!',50,57,28,INK,0,INK,200)
 if(blk>0){const a=sm(blk/.2),b=1+.15*Math.exp(-blk*8)*sin(blk*30);c.save();c.globalAlpha=a;c.translate(0,190);c.scale(b,b)
  R(c,-165,-52,330,104,'#ffe0e0',5,20);text(c,'⚠ Nicht zugestellt',0,-20,26,'#c4001a',0);text(c,'Blockiert',0,20,30,'#c4001a',0);c.restore()}
 c.restore()}
// ---- big keyword pill (fat italic, white on red), pops at t0, leaves at t1
// V2 (Kuzya 31.12): keywords in OUR usual style — fat italic, white or yellow fill, thick black outline (no pill, no black text)
export function kwPill(c,t,t0,t1,s,x,y,n=84,bg='#e5302a',fg='#ffffff'){if(t<t0||t>t1)return
 const a=sm((t-t0)/.12)*(1-sm((t-t1+.25)/.25)),sc=.7+.3*sm((t-t0)/.16)+.08*Math.exp(-(t-t0)*8)*sin((t-t0)*30)
 const yel=/^#(ff|f[0-9a-f]|e[5-9a-f])[c-f]/i.test(bg)&&!/^#e5302a/i.test(bg),col=yel?'#ffd23f':'#ffffff',N=n*1.25
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(sc,sc);c.rotate(-.03);c.font='900 italic '+N+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=N*.24;c.strokeStyle='#130f1b';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
// ---- fat italic title text with black outline
export function fat(c,s,x,y,n,col='#fff',a=1,sc=1){c.save();c.globalAlpha=a;c.translate(x,y);c.scale(sc,sc);c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.22;c.strokeStyle='#130f1b';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
// ---- shaving foam puffs (out of the can), u 0..1 growth
export function foam(c,x,y,s,u,t){if(u<=0)return;c.save();for(let k=0;k<9;k++){const a=-PI/2+(k-4)*.32,d=s*(30+k%3*24)*sm(u);O(c,x+cos(a)*d*1.3,y+sin(a)*d*.9-s*40*sm(u),s*(26+(k%3)*12)*(.4+.6*sm(u))*(1+.04*sin(t*6+k)),s*(22+(k%2)*10)*(.4+.6*sm(u)),'#ffffff',max(2,4*s))}c.restore()}
// ---- sparkles (stars) around a point, u 0..1
export function sparkle(c,x,y,r,u){if(u<0||u>1)return;c.save();c.globalAlpha=1-u;for(let k=0;k<7;k++){const a=k/7*2*PI+u,d=r*(.6+.5*u),sx=x+cos(a)*d,sy=y+sin(a)*d*.8,z=(10+(k%3)*6)*(1+u*.5)
 c.beginPath();for(let i=0;i<8;i++){const rr=i%2?z*.35:z;c.lineTo(sx+cos(i*PI/4)*rr,sy+sin(i*PI/4)*rr)}c.closePath();c.fillStyle=k%2?'#fff6b0':'#ffffff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}c.restore()}
// ---- doorbell ring waves at (x,y), u 0..1
export function ringWaves(c,x,y,s,u){if(u<0||u>1)return;c.save();c.lineCap='round';c.strokeStyle='#ffd34a';c.lineWidth=8*s;for(let k=0;k<3;k++){const rr=(30+k*30)*s*(1+u*.4);c.globalAlpha=(1-u)*(1-k*.2)
 for(const sd of [-1,1]){c.beginPath();c.arc(x,y,rr,sd<0?PI*.75:-PI*.25,sd<0?PI*1.25:PI*.25);c.stroke()}}c.restore()}
// ---- gold chain on the chest (NOT on the face) + a black tee patch hiding the tie of the 'rival' kind. (x,y) feet, h height
export function goldChain(c,x,y,h,t){const k=h/640;c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round'
 c.beginPath();c.moveTo(-34,-398);c.lineTo(34,-398);c.lineTo(28,-300);c.lineTo(-28,-300);c.closePath();c.fillStyle='#16151a';c.fill()
 c.beginPath();c.moveTo(-36,-400);c.quadraticCurveTo(0,-330+2*sin(t*3),36,-400);c.lineWidth=11;c.strokeStyle='#5a3a08';c.stroke();c.lineWidth=7;c.strokeStyle='#ffd23a';c.stroke()
 for(let i=0;i<9;i++){const u=i/8,px=-36+72*u,py=-400+(1-(2*u-1)**2)*35;c.beginPath();c.arc(px,py,3.5,0,7);c.fillStyle='#fff3a0';c.fill()}
 O(c,0,-360+2*sin(t*3),11,13,'#ffd23a',4);c.restore()}
