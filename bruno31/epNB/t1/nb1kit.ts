// Nachbar Teil 1 — teaser kit: VERTRAUEN HUD, fat italic keywords, title card, people wrappers (side characters always in long
// trousers / skirts), sitting Thomas, small props (suitcase, rubbish bag, dog bowl, pan + steam, turned-out pockets).
// Characters only via code: person() + THOMAS/LENA looks from epNB/chars.ts, man() from epMIL/people.ts, wurst from core/actors.
import {shadow} from '../../core/style'
import {man} from '../../epMIL/people'
import {person,withSpec,Look} from '../chars'
const F='Montserrat, sans-serif',INK='#0b0710'
const {sin,cos,PI,max,min}=Math
const cl=(a)=>max(0,min(1,a)),sm=(a)=>cl(a)**2*(3-2*cl(a))
// ---------- HUD: dark rounded plate, label VERTRAUEN, big number (red when negative), optional paw badge (Wurst +100)
export function trustHud(c,t,val:number,o:any={}){
 const pop=o.pop??9,red=o.red??0,b=pop<.35?1+.22*sin(pop/.35*PI):1,neg=val<0
 const s=(val<0?'−':val>0?'+':'')+Math.abs(Math.round(val))+' %'
 c.save();const sh=red>0?sin(t*70)*10*red:0;c.translate(40+sh,30)
 c.font='900 italic 66px '+F;const w=max(330,c.measureText(s).width+80)
 c.beginPath();c.roundRect(0,0,w,128,22);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,118,18);c.lineWidth=3;c.strokeStyle=neg?'#ff4a4a':'#7cf03a';c.stroke()
 c.font='900 26px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffffff';c.fillText('VERTRAUEN',26,30)
 c.save();c.translate(w/2,82);c.scale(b,b);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='900 italic 66px '+F
 c.lineWidth=14;c.strokeStyle=INK;c.strokeText(s,0,2);const g=c.createLinearGradient(0,-30,0,28)
 if(neg){g.addColorStop(0,'#ffb0a0');g.addColorStop(.5,'#ff3b3b');g.addColorStop(1,'#c4001a')}else{g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}
 c.fillStyle=g;c.fillText(s,0,2);c.restore()
 if(o.paw>0){const a=sm(o.paw/.3),bb=1+.25*sin(cl(o.paw/.4)*PI);c.save();c.globalAlpha*=a;c.translate(14,140);c.scale(bb,bb)
  c.beginPath();c.roundRect(0,0,190,50,25);c.fillStyle='#ffffff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
  c.fillStyle='#8a4a22';for(const [x,y,r] of [[30,30,10],[18,17,5],[27,11,5],[38,11,5],[46,18,5]]){c.beginPath();c.ellipse(x,y,r,r*1.1,0,0,7);c.fill()}
  c.font='900 italic 32px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#22b14c';c.fillText('+100 %',60,27);c.restore()}
 c.restore()}
// ---------- fat italic keyword with ink outline: pops in at t0, out at t1
export function kwI(c,t,t0,t1,s,x=960,y=260,n=110,col='#ffffff',col2?:string){
 if(t<t0||t>t1)return;const a=sm((t-t0)/.12)*(1-sm((t-t1+.2)/.2)),sc=.72+.28*sm((t-t0)/.16)+.07*Math.exp(-(t-t0)*8)*sin((t-t0)*30)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(sc,sc);c.rotate(-.03);c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 const w=c.measureText(s).width;if(w>1700){const k=1700/w;c.scale(k,k)}
 c.fillStyle='rgba(0,0,0,.35)';c.fillText(s,8,10);c.lineWidth=n*.22;c.strokeStyle=INK;c.strokeText(s,0,0)
 const g=c.createLinearGradient(0,-n*.5,0,n*.5);g.addColorStop(0,col);g.addColorStop(1,col2||col);c.fillStyle=g;c.fillText(s,0,0);c.restore()}
// ---------- title card over a darkened shot (u 0..1 over its life)
export function titleCard(c,t,t0,l1,l2,small){
 if(t<t0)return;const u=t-t0
 c.save();c.globalAlpha=sm(u/.4)*.62;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore()
 kwI(c,t,t0+.05,99,l1,960,400,150,'#ffffff','#ffe9a0');kwI(c,t,t0+.2,99,l2,960,560,150,'#ffd34a','#ff9a00')
 if(u>.5){c.save();c.globalAlpha=sm((u-.5)/.3);c.font='900 44px '+F;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(small).width+70
  c.beginPath();c.roundRect(960-w/2,680,w,74,37);c.fillStyle='#e5302a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.fillStyle='#fff';c.fillText(small,960,718);c.restore()}}
// ---------- people
export function guy(c,x,y,h,t,o,L:Look){shadow(c,x,y,h*.27);person(c,x,y,h,t,o,L)}
const TR=(col)=>({c:col,w:1.15,flare:.85})
// side character with a recoloured core kind, ALWAYS long trousers (or a long skirt)
export function sideP(c,kind,x,y,h,t,o:any={},patch:any={},trouser='#2e3240',skirt?:any){
 shadow(c,x,y,h*.27);withSpec(kind,patch,()=>man(c,kind,x,y,h,t,{...o,trousers:skirt?undefined:TR(trouser),skirt}))}
const CK=['operator','astro2','drafter','astro','drafter2','newsboy','astro2','operator','drafter']
const SHIRTS=[['#3e7ab0','#2e5a88'],['#c4475a','#9e3446'],['#4f9a6a','#3a7a52'],['#e0a83a','#c08a2a'],['#8a5aa8','#6a4088'],['#2a9d8f','#1f7a70'],['#e07a3a','#c0602a'],['#5a6a8a','#46557a']]
const PANTS=['#2e3240','#3a4a6a','#4a3a2a','#22222a','#5a5a6a','#3a3a44']
export function customer(c,x,y,h,t,i,o:any={}){const k=CK[i%CK.length],[s1,s2]=SHIRTS[(i*3)%SHIRTS.length],pc=PANTS[(i*5)%PANTS.length]
 const fem=k==='astro2';sideP(c,k,x,y,h,t+i*.7,{face:o.face||'neutral',flip:o.flip,pose:o.pose},{shirt:s1,shirtDark:s2,pants:pc},pc,fem&&i%2?{c:pc,len:250}:undefined)}
// Thomas / Lena sitting on the floor: upper body via person() (clipped at the hips), bent legs in the look's trouser colour
// V2 (Kuzya 31.12): sitting = FRONT view, everything flat like the model (no round/oval stroked legs): torso clipped at the hip,
// a flat trouser lap, two flat trouser shins straight down to the floor, flat shoes. dir shifts the knees a little to one side.
// V2 (Kuzya 31.12): sitting = FRONT view, everything flat like the model (no round/oval stroked legs). Same placement as before
// (torso clipped at the hip ≈ y−.065h): a flat trouser lap (thighs towards us) + two flat shoes in front. Knees: two soft bumps.
export function sitting(c,x,y,h,t,o,L:Look,dir=1){
 shadow(c,x,y,h*.36)
 const tc=(L.trousers&&L.trousers.c)||(L.skirt&&L.skirt.c)||L.patch.pants||'#3a3a44',sc=L.patch.shoes||'#3a2e2a',lw=max(3,h*.0075),INKc='#120c14'
 const hipY=y-h*.065,ox=dir*h*.012
 c.save();c.beginPath();c.rect(x-h,y-h*2,h*2,h*2-h*.065+h*.004);c.clip();person(c,x,y+h*.3,h,t,o,L);c.restore()
 c.lineJoin='round'
 c.beginPath();c.moveTo(x-h*.122,hipY-h*.008);c.lineTo(x+h*.122,hipY-h*.008);c.lineTo(x+ox+h*.132,y-h*.03);c.quadraticCurveTo(x+ox+h*.07,y-h*.0,x+ox,y-h*.022);c.quadraticCurveTo(x+ox-h*.07,y-h*.0,x+ox-h*.132,y-h*.03);c.closePath()
 c.fillStyle=tc;c.fill();c.lineWidth=lw;c.strokeStyle=INKc;c.stroke()
 c.beginPath();c.moveTo(x+ox,hipY+h*.004);c.lineTo(x+ox,y-h*.024);c.lineWidth=lw*.8;c.stroke()
 for(const sd of [-1,1]){c.beginPath();c.roundRect(x+ox+sd*h*.075-h*.05,y-h*.03,h*.1,h*.036,h*.014);c.fillStyle=sc;c.fill();c.lineWidth=lw;c.strokeStyle=INKc;c.stroke()}
 return {knee:[x+ox+dir*h*.07,y-h*.03]}}
// ---------- props
export function suitcase(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.beginPath();c.moveTo(-30,-200);c.lineTo(-30,-300);c.lineTo(30,-300);c.lineTo(30,-200);c.lineWidth=8;c.stroke();c.lineWidth=6
 c.beginPath();c.roundRect(-90,-210,180,190,18);c.fillStyle='#c8262e';c.fill();c.stroke()
 for(const k of [-45,0,45]){c.beginPath();c.moveTo(k,-200);c.lineTo(k,-30);c.strokeStyle='#961a22';c.lineWidth=5;c.stroke()}c.strokeStyle='#211424';c.lineWidth=6
 c.beginPath();c.roundRect(-60,-150,50,30,6);c.fillStyle='#f4e6c0';c.fill();c.stroke()
 for(const k of [-60,60]){c.beginPath();c.arc(k,-10,12,0,7);c.fillStyle='#2a2a34';c.fill();c.stroke()}c.restore()}
export function bag(c,x,y,s,t,sw=0){c.save();c.translate(x,y);c.rotate(sw);c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.lineTo(30,40);c.quadraticCurveTo(90,70,80,160);c.quadraticCurveTo(70,220,0,224);c.quadraticCurveTo(-70,220,-80,160);c.quadraticCurveTo(-90,70,-30,40);c.closePath();c.fillStyle='#2a2a30';c.fill();c.stroke()
 c.globalAlpha=.3;c.beginPath();c.moveTo(-40,90);c.quadraticCurveTo(-50,140,-30,180);c.strokeStyle='#fff';c.lineWidth=7;c.stroke();c.globalAlpha=1
 c.beginPath();c.ellipse(-10,8,14,8,.5,0,7);c.ellipse(12,8,14,8,-.5,0,7);c.fillStyle='#2a2a30';c.fill();c.lineWidth=5;c.strokeStyle='#211424';c.stroke();c.restore()}
export function dogBowl(c,x,y,w,full=1){c.save();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#211424'
 c.beginPath();c.ellipse(x,y+4,w*.62,w*.1,0,0,7);c.fillStyle='rgba(30,10,20,.35)';c.fill()
 c.beginPath();c.moveTo(x-w/2,y-w*.26);c.lineTo(x+w/2,y-w*.26);c.lineTo(x+w*.4,y);c.lineTo(x-w*.4,y);c.closePath();c.fillStyle='#e5302a';c.fill();c.stroke()
 c.beginPath();c.ellipse(x,y-w*.26,w/2,w*.1,0,0,7);c.fillStyle=full>0?'#8a5a32':'#c8c0b0';c.fill();c.stroke()
 if(full>0){c.fillStyle='#6a3a1a';for(let k=0;k<Math.round(9*full);k++){c.beginPath();c.ellipse(x-w*.32+k*w*.08,y-w*.29-(k%2)*w*.03,w*.05,w*.04,0,0,7);c.fill()}}
 c.font='900 '+Math.round(w*.13)+'px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('WURST',x,y-w*.12);c.restore()}
export function pan(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.beginPath();c.ellipse(0,0,90,22,0,0,7);c.fillStyle='#2a2a34';c.fill();c.stroke();c.beginPath();c.ellipse(0,-4,74,15,0,0,7);c.fillStyle='#f6d36a';c.fill()
 for(const [dx,cc] of [[-30,'#fff8e6'],[20,'#fff8e6']]){c.beginPath();c.ellipse(dx,-6,22,10,0,0,7);c.fillStyle=cc;c.fill();c.beginPath();c.arc(dx,-7,7,0,7);c.fillStyle='#ffb020';c.fill()}
 c.beginPath();c.moveTo(88,-4);c.lineTo(200,-20);c.lineWidth=16;c.stroke();c.strokeStyle='#5a3a24';c.lineWidth=10;c.stroke();c.restore()}
export function steam(c,x,y,s,t,a=1){c.save();for(let k=0;k<7;k++){const u=((t*.55+k/7)%1);c.globalAlpha=a*.55*sin(u*PI);c.beginPath();c.ellipse(x+(k%3-1)*s*.25+sin(t*2+k)*s*.15,y-u*s*2.2,s*(.16+u*.3),s*(.13+u*.26),0,0,7);c.fillStyle='#ffffff';c.fill()}c.restore()}
export function pockets(c,x,y,h,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.lineWidth=max(3,h*.008);c.strokeStyle='#211424';for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*h*.1,y-h*.34);c.lineTo(x+s*h*.17,y-h*.35);c.lineTo(x+s*h*.16,y-h*.27);c.lineTo(x+s*h*.11,y-h*.28);c.closePath();c.fillStyle='#f4f0ea';c.fill();c.stroke()}c.restore()}
// screen-space vignette / darkness helpers
export function vignette(c,a,col='#0a0614'){const R=c.createRadialGradient(960,560,300,960,560,1150);R.addColorStop(0,col+'00');R.addColorStop(1,col);c.save();c.globalAlpha=a;c.fillStyle=R;c.fillRect(0,0,1920,1080);c.restore()}
export function tint(c,col,a,mode='multiply'){if(a<=0)return;c.save();c.globalCompositeOperation=mode as any;c.globalAlpha=a;c.fillStyle=col;c.fillRect(0,0,1920,1080);c.restore()}
