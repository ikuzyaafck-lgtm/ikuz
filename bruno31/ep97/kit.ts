// 1997 long — shared scene kit: wide 3-plane parallax camera over ./locs layers, grade, FX props.
// Characters are never drawn here: scenes import bruno/wurst from core/actors and felix etc. from core/friends.
import {text} from '../core/style'
import {locs,LW,LH} from './locs'
export {LW,LH}
export const {sin,cos,PI,max,min,abs,floor}=Math
export const clamp=(a)=>max(0,min(1,a)), smooth=(a)=>clamp(a)**2*(3-2*clamp(a)), mix=(a,b,u)=>a+(b-a)*u
const cache=new Map()
// location registry: registerLoc('kiosk',(c,layer,P)=>{...}) — layer 0 far wall/sky, 1 mid (floor, furniture), 2 foreground (kept sparse)
const REG={}
export function registerLoc(kind,fn){REG[kind]=fn}
// pen: the drawing helpers used by locs.ts (flat fill + ink outline), so every location shares one line style
export const INK='#211424'
export function pen(c){
 c.lineJoin='round';c.lineCap='round'
 const grad=(x,y,u,v,...cols)=>{const g=c.createLinearGradient(x,y,u,v);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
 const end=(f,w=6,k=INK)=>{if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
 const r=(x,y,w,h,f,l=6,d=0,k=INK)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);end(f,l,k)}
 const o=(x,y,a,b,f,w=6,t=0,k=INK)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,PI*2);end(f,w,k)}
 const p=(f,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f)c.closePath();end(f,w)}
 const line=(k,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);end('',w,k)}
 const glow=(x,y,rr,col)=>{const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,col);g.addColorStop(1,'#ffb05400');c.fillStyle=g;c.fillRect(x-rr,y-rr,rr*2,rr*2)}
 const txt=(s,x,y,n,f,k=INK,font='900 ')=>{c.font=font+n+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';if(k){c.lineWidth=n*.16;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
 return {c,grad,end,r,o,p,line,glow,txt,rnd,INK}
}
export function layer(kind,j,blur){
 const key=kind+j+'-'+blur;let a=cache.get(key)
 if(!a){a=document.createElement('canvas');a.width=LW;a.height=LH;const x=a.getContext('2d')
  if(blur){x.filter='blur('+blur+'px)';x.drawImage(layer(kind,j,0),0,0)}else if(REG[kind])REG[kind](x,j,pen(x));else locs(x,kind,j)
  if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(key,a)}
 return a}
// camera: Z = zoom (1 → mid layer 2000 px of the 2600 visible), (fx,fy) = focus point in layer coords
export const K=[0.88,1,1.22], P=[0.55,1,1.35]
export function view(c,kind,Z,fx,fy,blur,W=1920,H=1080){
 const at=(j,fn)=>{const s=0.96*Z*K[j], px=LW/2+(fx-LW/2)*P[j], py=LH*.62+(fy-LH*.62)*P[j]
  c.save();c.translate(W/2-px*s,H/2-py*s);c.scale(s,s);fn();c.restore()}
 at(0,()=>c.drawImage(layer(kind,0,blur),0,0)); at(1,()=>c.drawImage(layer(kind,1,max(0,blur-3)),0,0))
 return {mid:(fn)=>at(1,fn), front:()=>at(2,()=>c.drawImage(layer(kind,2,blur+8),0,0))}}
// deterministic white-noise tiles
let noiseTiles=null
export function noise(c,f,a){
 if(!noiseTiles){noiseTiles=[];let s=99;for(let k=0;k<6;k++){const n=document.createElement('canvas');n.width=480;n.height=270;const x=n.getContext('2d'),im=x.createImageData(480,270)
  for(let i=0;i<im.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);noiseTiles.push(n)}}
 c.save();c.globalAlpha=a;c.imageSmoothingEnabled=false;c.drawImage(noiseTiles[f%6],0,0,1920,1080);c.restore()}
export function car(c,x,y,s,col,dir){
 c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 c.beginPath();c.roundRect(-190,-120,380,90,26);c.fillStyle=col;c.fill();c.stroke()
 c.beginPath();c.moveTo(-110,-118);c.lineTo(-60,-190);c.lineTo(80,-190);c.lineTo(130,-118);c.closePath();c.fillStyle=col;c.fill();c.stroke()
 c.beginPath();c.moveTo(-80,-122);c.lineTo(-48,-172);c.lineTo(66,-172);c.lineTo(100,-122);c.closePath();c.fillStyle='#9fdcff';c.fill();c.stroke()
 for(const w of [-110,110]){c.beginPath();c.arc(w,-30,42,0,2*PI);c.fillStyle='#2a2238';c.fill();c.stroke();c.beginPath();c.arc(w,-30,16,0,2*PI);c.fillStyle='#cfd3dc';c.fill()}
 c.beginPath();c.arc(185,-90,16,0,2*PI);c.fillStyle='#fff3b0';c.fill();c.stroke()
 const g=c.createRadialGradient(260,-90,0,260,-90,220);g.addColorStop(0,'#fff3b088');g.addColorStop(1,'#fff3b000');c.fillStyle=g;c.fillRect(40,-310,440,440)
 c.restore()}
export function clock(c,x,y,s,ring,t){
 c.save();c.translate(x,y);c.rotate(ring?.12*sin(t*70):0);c.scale(s,s);c.lineWidth=7;c.strokeStyle='#211424'
 for(const b of [-1,1]){c.beginPath();c.arc(b*52,-92,30,PI,2*PI);c.fillStyle='#ffcf3f';c.fill();c.stroke()}
 for(const b of [-1,1]){c.beginPath();c.moveTo(b*40,52);c.lineTo(b*62,86);c.stroke()}
 c.beginPath();c.arc(0,-10,80,0,2*PI);c.fillStyle='#e53b3b';c.fill();c.stroke()
 c.beginPath();c.arc(0,-10,62,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.beginPath();c.moveTo(0,-10);c.lineTo(0,-56);c.moveTo(0,-10);c.lineTo(32,4);c.stroke()
 if(ring){c.lineWidth=8;for(const b of [-1,1])for(const k of [0,1]){c.beginPath();c.arc(0,-20,112+k*34,b<0?PI*.85:-PI*.15,b<0?PI*1.15:PI*.15);c.stroke()}}
 c.restore()}
export function burst(c,x,y,s,word,age){
 if(age<0)return;const sc=s*(.4+.6*smooth(age/.1))*(1+.12*Math.exp(-age*6)*sin(age*24))
 c.save();c.translate(x,y);c.rotate(-.08);c.scale(sc,sc);c.beginPath()
 for(let i=0;i<24;i++){const a=i/24*2*PI,r=i%2?150:200;c.lineTo(r*cos(a)*1.5,r*sin(a)*.8)}
 c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle='#211424';c.stroke();text(c,word,0,4,86,'#e53b3b',14,'#211424',380);c.restore()}
export function blanket(c,x0,x1,top){
 c.save();c.lineWidth=7;c.strokeStyle='#211424';c.beginPath();c.moveTo(x0,top+30);c.quadraticCurveTo(x0+40,top-10,x0+140,top);c.lineTo(x1-30,top+10);c.quadraticCurveTo(x1+10,top+20,x1,1080);c.lineTo(x0-10,1080);c.closePath()
 const g=c.createLinearGradient(0,top,0,1080);g.addColorStop(0,'#5fd0e6');g.addColorStop(1,'#2e94b8');c.fillStyle=g;c.fill();c.stroke()
 c.clip();for(let i=0;i<14;i++){const px=x0+60+i*80,py=top+40+(i%2)*40;c.beginPath();c.arc(px,py,16,0,2*PI);c.fillStyle=i%3?'#ffe14d':'#ff4f7a';c.fill()}
 c.restore()}

// evening grade variants (0 = approved test look); applied over the evening scene only
export function grade(c,g,k=1,W=1920,H=1080){
 if(!g)return
 const op=(mode,fill,a)=>{c.save();c.globalCompositeOperation=mode;c.globalAlpha=a*k;c.fillStyle=fill;c.fillRect(0,0,W,H);c.restore()}
 const lin=(stops)=>{const L=c.createLinearGradient(0,0,0,H);stops.forEach(([o,col])=>L.addColorStop(o,col));return L}
 const vig=(a,col='#1a0c22')=>{const R=c.createRadialGradient(W*.5,H*.55,H*.35,W*.5,H*.55,H*1.05);R.addColorStop(0,col+'00');R.addColorStop(1,col);op('multiply',R,a)}
 if(g===1){op('multiply',lin([[0,'#8e7aa6'],[.55,'#d9c3c6'],[1,'#b9a2b0']]),.55);vig(.55)}                       // Dämmerung: a touch darker, soft violet
 if(g===2){op('multiply',lin([[0,'#6f7fb8'],[1,'#a4abd0']]),.5);op('screen',lin([[0,'#00000000'],[.55,'#ff9a4a30'],[1,'#00000000']]),.6);vig(.6,'#0c1030')} // Blaue Stunde
 if(g===3){op('overlay','#5a6f86',.35);op('multiply',lin([[0,'#3b3a5a'],[.4,'#ffffff'],[1,'#5a4a5c']]),.45);op('soft-light','#ff8a3a',.25);vig(.5)} // Kino-Kontrast
 if(g===4){op('saturation','#7a7a7a',.28);op('multiply',lin([[0,'#5d6474'],[.5,'#c8c6c4'],[1,'#9c968e']]),.5);vig(.5,'#141418')}    // Vor dem Gewitter
 if(g===5){op('multiply',lin([[0,'#b0603e'],[.5,'#e8a070'],[1,'#a07060']]),.45);op('soft-light','#ffb060',.3);vig(.65,'#2a0c08')} // Spätes Gold
}
// ---- on-screen text (long video: no running subtitles; big key words / numbers + 3 question cards)
// kw: big key word or number, pops in at t0 (use the spoken word's time), holds, fades out at t1. Keep it short (1–3 words).
export function kw(c,t,t0,t1,s,x=960,y=300,n=150,col='#fff'){
 if(t<t0||t>t1)return
 const a=smooth((t-t0)/.15)*(1-smooth((t-t1+.25)/.25)), sc=.7+.3*smooth((t-t0)/.18)+.06*Math.exp(-(t-t0)*8)*sin((t-t0)*30)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(sc,sc);text(c,s,0,0,n,col,n*.2,'#130f1b',1700);c.restore()}
// qcard: viewer question card (Q1–Q3), white card with ink outline, two short lines; shown during the q line + 2 s music after it
export function qcard(c,t,t0,t1,l1,l2,tag='FRAGE'){
 if(t<t0||t>t1)return
 const a=smooth((t-t0)/.3)*(1-smooth((t-t1+.4)/.4)), y=540+(1-smooth((t-t0)/.35))*80
 c.save();c.globalAlpha=a;c.fillStyle='rgba(19,15,27,.35)';c.fillRect(0,0,1920,1080)
 c.translate(960,y);c.rotate(-.015);c.lineWidth=10;c.strokeStyle='#211424';c.beginPath();c.roundRect(-760,-230,1520,460,40);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.beginPath();c.roundRect(-760,-300,360,100,26);c.fillStyle='#FF6B62';c.fill();c.stroke();text(c,tag,-580,-250,58,'#fff',10,'#211424',340)
 text(c,l1,0,-60,84,'#211424',0,'#211424',1440);text(c,l2,0,70,84,'#211424',0,'#211424',1440);c.restore()}
// cta: channel-interaction badge for the short "bait" lines (one look for the whole video).
// type: 'abo' (red ABONNIEREN button + bell), 'like' (thumb up), 'comment' (speech bubble), 'share' (arrow).
// Pops in at t0, gets PRESSED at tp (squash + sparkle + colour flip, add sfx 'button'+'sparkle' at tp), leaves at t1.
// Place it in empty space (top-right/left area), never over a face; let Bruno point at it or Wurst press it (paw/nose) at tp.
export function cta(c,t,t0,tp,t1,type,x=1500,y=260,s=1){
 if(t<t0||t>t1)return
 const a=smooth((t-t0)/.2)*(1-smooth((t-t1+.3)/.3)), pr=t>=tp, k=pr?1-.18*Math.exp(-(t-tp)*10)*Math.abs(sin((t-tp)*22)):1
 const pop=.6+.4*smooth((t-t0)/.22)+.08*Math.exp(-(t-t0)*7)*sin((t-t0)*28)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s*pop*k,s*pop/k);c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#211424'
 const lab={abo:pr?'ABONNIERT ✓':'ABONNIEREN',like:'DAUMEN HOCH',comment:'KOMMENTAR',share:'TEILEN'}[type]
 const col={abo:pr?'#8a8a96':'#e5302a',like:pr?'#2f8cff':'#ffffff',comment:'#ffffff',share:'#ffffff'}[type]
 c.beginPath();c.roundRect(-330,-80,660,160,80);c.fillStyle=col;c.fill();c.stroke()
 const ic=type==='abo'?(pr?'🔔':'▶'):type==='like'?'👍':type==='comment'?'💬':'↗'
 c.beginPath();c.arc(-235,0,58,0,2*PI);c.fillStyle=type==='abo'?'#fff':'#ffe14d';c.fill();c.stroke()
 c.font='900 64px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#211424'
 if(type==='abo'&&!pr){c.beginPath();c.moveTo(-252,-30);c.lineTo(-252,30);c.lineTo(-205,0);c.closePath();c.fillStyle='#e5302a';c.fill()}
 else if(type==='like'){c.save();c.translate(-235,4);c.fillStyle=pr?'#2f8cff':'#211424';c.beginPath();c.roundRect(-30,-8,16,40,4);c.fill();c.beginPath();c.moveTo(-10,-8);c.lineTo(4,-38);c.quadraticCurveTo(18,-40,16,-22);c.lineTo(12,-8);c.lineTo(30,-8);c.quadraticCurveTo(36,0,32,8);c.lineTo(26,32);c.lineTo(-10,32);c.closePath();c.fill();c.restore()}
 else if(type==='comment'){c.save();c.translate(-235,0);c.beginPath();c.roundRect(-34,-26,68,44,12);c.moveTo(-14,18);c.lineTo(-22,34);c.lineTo(2,18);c.fillStyle='#211424';c.fill();c.restore()}
 else if(type==='share'){c.save();c.translate(-235,0);c.lineWidth=10;c.beginPath();c.moveTo(-24,24);c.quadraticCurveTo(-20,-14,20,-14);c.stroke();c.beginPath();c.moveTo(8,-32);c.lineTo(30,-14);c.lineTo(8,4);c.stroke();c.restore()}
 else if(type==='abo'&&pr){c.save();c.translate(-235,0);c.fillStyle='#ffcf3f';c.beginPath();c.moveTo(-26,16);c.quadraticCurveTo(-24,-30,0,-30);c.quadraticCurveTo(24,-30,26,16);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(0,24,8,0,2*PI);c.fill();c.restore()}
 c.fillStyle=type==='abo'?'#fff':'#211424';c.font='900 '+(lab.length>10?54:60)+'px Montserrat, sans-serif';c.fillText(lab,50,4,450)
 if(pr&&t-tp<.6){const u=(t-tp)/.6;c.globalAlpha=a*(1-u);c.strokeStyle='#ffe14d';c.lineWidth=10;for(let i=0;i<8;i++){const an=i/8*2*PI;c.beginPath();c.moveTo(cos(an)*(360+u*80),sin(an)*(110+u*60));c.lineTo(cos(an)*(400+u*120),sin(an)*(140+u*80));c.stroke()}}
 c.restore()}
