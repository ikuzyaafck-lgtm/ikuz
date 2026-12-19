// «1 € pro Sekunde» — kit on top of ep97/kit: time-of-day looks (Tag → Abend → Nacht) and light passes.
// Characters: only core/actors + core/friends. Locations: ./loc/*.ts (registerLoc, 2600×1500 layers).
export * from '../ep97/kit'
import {LW,LH,K,P,layer,grade,smooth,clamp,mix,kw as kw0} from '../ep97/kit'
// Short mode (epEU/short): big long-video keywords are off (they would be cut by the 9:16 crop); the Short draws its own.
export function kw(c,t,t0,t1,s,x=960,y=300,n=150,col='#fff'){if((globalThis as any).__SHORT)return;kw0(c,t,t0,t1,s,x,y,n,col)}
// camera with access to the far layer transform too (lit windows live on layer 0)
export function view2(c,kind,Z,fx,fy,blur=0,W=1920,H=1080){
 const tr=(j)=>{const s=0.96*Z*K[j],px=LW/2+(fx-LW/2)*P[j],py=LH*.62+(fy-LH*.62)*P[j];return [W/2-px*s,H/2-py*s,s]}
 const at=(j,fn)=>{const [x,y,s]=tr(j);c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 const bg=()=>{at(0,()=>c.drawImage(layer(kind,0,blur),0,0));at(1,()=>c.drawImage(layer(kind,1,Math.max(0,blur-3)),0,0))}
 bg()
 return {far:(fn)=>at(0,fn),mid:(fn)=>at(1,fn),front:()=>at(2,()=>c.drawImage(layer(kind,2,blur+8),0,0)),bg,tr}}
// time of day: v = 0 Tag (approved bright ART look), 1 Abend (grade 1 Dämmerung), 2 Nacht (deep blue, lamps carry the light)
export function tod(c,v,k=1,W=1920,H=1080){
 if(v<=0||k<=0)return
 const ev=clamp(v),nt=clamp(v-1)
 grade(c,1,ev*(1-.35*nt)*k,W,H)
 if(nt>0){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=nt*k
  const L=c.createLinearGradient(0,0,0,H);L.addColorStop(0,'#1b2350');L.addColorStop(.6,'#3a4378');L.addColorStop(1,'#2a2c55');c.fillStyle=L;c.fillRect(0,0,W,H)
  const R=c.createRadialGradient(W*.5,H*.55,H*.3,W*.5,H*.55,H*1.0);R.addColorStop(0,'#ffffff');R.addColorStop(1,'#4a4a70');c.fillStyle=R;c.fillRect(0,0,W,H);c.restore()}}
// additive light blob (use inside a layer transform or in screen space)
export function light(c,x,y,r,col,a=1){if(a<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.35,col.slice(0,7)+'55');g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
// lamp cone (street lamp light falling on the pavement)
export function cone(c,x,y0,y1,w,col,a){if(a<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a
 const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.moveTo(x-30,y0);c.lineTo(x+30,y0);c.lineTo(x+w,y1);c.lineTo(x-w,y1);c.closePath();c.fill()
 c.globalAlpha=a*.8;c.beginPath();c.ellipse(x,y1-10,w*.9,60,0,0,2*Math.PI);const e=c.createRadialGradient(x,y1-10,0,x,y1-10,w);e.addColorStop(0,col+'66');e.addColorStop(1,col+'00');c.fillStyle=e;c.fill();c.restore()}
// darkness with holes: whole frame goes to night-black except radial light holes [[x,y,r,strength],...] (screen coords)
let dk=null
export function darkness(c,a,holes,col='#04061a',W=1920,H=1080){
 if(!dk){dk=document.createElement('canvas');dk.width=W;dk.height=H}
 const x=dk.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.fillStyle=col;x.globalAlpha=a;x.fillRect(0,0,W,H);x.globalAlpha=1
 x.globalCompositeOperation='destination-out'
 for(const [hx,hy,r,s] of holes){const g=x.createRadialGradient(hx,hy,0,hx,hy,r);g.addColorStop(0,'rgba(0,0,0,'+s+')');g.addColorStop(.45,'rgba(0,0,0,'+s*.6+')');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(hx-r,hy-r,2*r,2*r)}
 c.drawImage(dk,0,0)}

// day looks (subtle variants of the bright ART day; 0 = as in the test)
export function dayLook(c,n,k=1,W=1920,H=1080){
 if(!n||k<=0)return
 const op=(mode,fill,a)=>{c.save();c.globalCompositeOperation=mode;c.globalAlpha=a*k;c.fillStyle=fill;c.fillRect(0,0,W,H);c.restore()}
 const lin=(stops,x1=0,y1=H)=>{const L=c.createLinearGradient(0,0,x1,y1);stops.forEach(([o,col])=>L.addColorStop(o,col));return L}
 const vig=(a,col)=>{const R=c.createRadialGradient(W*.5,H*.55,H*.4,W*.5,H*.55,H*1.1);R.addColorStop(0,col+'00');R.addColorStop(1,col);op('multiply',R,a)}
 if(n===1){op('soft-light',lin([[0,'#ffd08a'],[1,'#ff9a5a']],W,H*.3),.45);op('multiply',lin([[0,'#fff3e0'],[1,'#f0d6c0']]),.35);vig(.35,'#5a3020')}   // Morgensonne
 if(n===2){op('multiply',lin([[0,'#cfe0f0'],[1,'#e8eef2']]),.35);op('saturation','#808080',.12);op('soft-light','#9ab8d8',.3);vig(.3,'#203040')}      // Frischer Vormittag
 if(n===3){op('soft-light',lin([[0,'#ffe8a0'],[.5,'#ffffff'],[1,'#ffd0b0']],W,0),.4);op('multiply','#fff0dc',.3);vig(.4,'#402818')}                 // Goldener Nachmittag
 if(n===4){op('saturation','#808080',.2);op('multiply',lin([[0,'#d8dce6'],[1,'#c8c6cc']]),.4);op('soft-light','#ffe6c8',.25);vig(.4,'#202030')}     // Bewölkt, weich
}
