// epMIL costumes on top of the core Bruno (core untouched): the model is drawn into an offscreen canvas, then the clothes are
// re-coloured by body zone and small overlays (stains/patches or shirt+tie) are painted with source-atop, so they stay inside
// his silhouette. Face/cap zone is never painted (rule: no lines on faces).
//   brunoFit(c,x,y,h,t,o,'dirty', grime 0..1)  homeless: faded hoodie, stains, patches, dusty shorts
//   brunoFit(c,x,y,h,t,o,'suit',  dust 0..1)   navy suit, white shirt, red tie (dust = grey dust on the suit, brushed off)
//     o.bow → no long tie (draw a bow yourself); o.plain → no gold buttons, no pocket square
//   brunoFit(c,x,y,h,t,o,'clean')              plain core Bruno
// Zones (fraction of h above the feet, measured on the core model): cap/head > .64, hoodie .24–.64, shorts .125–.24,
// legs .05–.125, shoes < .05; hands sit at ≈ .34–.37.
import {bruno} from '../core/actors'
let off:HTMLCanvasElement|null=null
const hexRGB=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
export function brunoFit(c,x,y,h,t,o:any={},fit='clean',k=1){
 if(fit==='clean')return bruno(c,x,y,h,t,o)
 const m=c.getTransform(),sc0=Math.hypot(m.a,m.b)||1
 const W=h*1.5,H=h*1.16,FY=H-h*.05
 const s=Math.min(sc0,2200/(W))
 if(!off)off=document.createElement('canvas')
 const pw=Math.ceil(W*s),ph=Math.ceil(H*s);if(off.width<pw||off.height<ph){off.width=Math.max(pw,off.width);off.height=Math.max(ph,off.height)}
 const g=off.getContext('2d',{willReadFrequently:true})!;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,off.width,off.height)
 g.setTransform(s,0,0,s,0,0);bruno(g,W/2,FY,h,t,o)
 const img=g.getImageData(0,0,pw,ph),d=img.data,cx=W/2*s,fy=FY*s,hh=h*s
 const NAVY=hexRGB('#27355a'),SHOE=hexRGB('#1e1e26'),DRED=hexRGB('#a9463c'),DYEL=hexRGB('#b9994e'),DSH=hexRGB('#8a3a34')
 const map=(i,col,ref)=>{const L=(d[i]+d[i+1]+d[i+2])/ref;d[i]=Math.min(255,col[0]*L);d[i+1]=Math.min(255,col[1]*L);d[i+2]=Math.min(255,col[2]*L)}
 for(let py=0;py<ph;py++){const f=(fy-py)/hh
  for(let px=0;px<pw;px++){const i=(py*pw+px)*4;if(d[i+3]<20)continue
   const R=d[i],G=d[i+1],B=d[i+2],dx=Math.abs(px-cx)/hh
   const head=f>.64&&dx<.24
   if(head){if(fit==='dirty'&&R>140&&G<90&&B<90){d[i]=R*.82;d[i+1]=G*.9+10;d[i+2]=B*.9+8}continue}
   const red=R>130&&G<95&&B<90&&R>G*2,yel=R>190&&G>140&&B<100,skin=Math.abs(R-244)<16&&Math.abs(G-208)<18&&Math.abs(B-174)<18
   if(fit==='suit'){
    if(red)map(i,f<.06?SHOE:NAVY,f<.06?272:312)
    else if(yel)map(i,NAVY,f>.24?495:485)
    else if(skin&&f<.125)map(i,NAVY,626)
   }else{ // dirty
    if(red)map(i,f<.06?DSH:DRED,312)
    else if(yel)map(i,DYEL,490)
   }}}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0)
 // overlays in model space (sc = px per model unit), clipped to the silhouette
 g.save();g.setTransform(s,0,0,s,0,0);g.globalCompositeOperation='source-atop'
 const X=W/2,Y=(f)=>FY-f*h,u=h/100,dir=o.flip?-1:1
 let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
 if(fit==='suit'){
  // cover the hoodie '?' and pouch pocket with plain jacket cloth, then shirt V + tie + lapels
  g.fillStyle='#27355a';g.fillRect(X-8.6*u,Y(.6),17.2*u,Y(.255)-Y(.6))
  g.strokeStyle='#0d1222';g.lineWidth=.8*u;g.beginPath();g.moveTo(X,Y(.5));g.lineTo(X,Y(.255));g.stroke()
  g.fillStyle='#f4f4f8';g.beginPath();g.moveTo(X-5.2*u,Y(.635));g.lineTo(X+5.2*u,Y(.635));g.lineTo(X,Y(.5));g.closePath();g.fill()
  if(!o.bow){g.fillStyle='#d4282e';g.beginPath();g.moveTo(X-1.3*u,Y(.627));g.lineTo(X+1.3*u,Y(.627));g.lineTo(X+1.9*u,Y(.52));g.lineTo(X,Y(.495));g.lineTo(X-1.9*u,Y(.52));g.closePath();g.fill()}
  g.strokeStyle='#0d1222';g.lineWidth=.9*u;g.lineJoin='round'
  for(const sd of [-1,1]){g.beginPath();g.moveTo(X+sd*5.2*u,Y(.635));g.lineTo(X,Y(.5));g.stroke()
   g.fillStyle='#1b2643';g.beginPath();g.moveTo(X+sd*5.6*u,Y(.632));g.lineTo(X+sd*1*u,Y(.5));g.lineTo(X+sd*8.6*u,Y(.56));g.closePath();g.fill();g.stroke()}
  if(!o.plain)g.fillStyle='#e9c14a';if(!o.plain)for(const yy of [.45,.38,.31])g.beginPath(),g.arc(X+1.3*u,Y(yy),.85*u,0,7),g.fill()
  if(!o.plain){g.fillStyle='#f4f4f8';g.beginPath();g.moveTo(X+dir*(-7.5*u),Y(.565));g.lineTo(X+dir*(-4*u),Y(.565));g.lineTo(X+dir*(-5.7*u),Y(.545));g.closePath();g.fill()} // pocket square
  if(k>0){g.globalAlpha=Math.min(1,k);for(let n=0;n<34;n++){const a=rnd()*2-1,b=.13+rnd()*.5,r=(.6+rnd()*2)*u;g.fillStyle=n%3?'rgba(176,160,138,.6)':'rgba(130,114,98,.55)';g.beginPath();g.ellipse(X+a*20*u,Y(b),r*1.4,r,rnd()*3,0,7);g.fill()}g.globalAlpha=1}
 }else{
  const kk=Math.max(0,Math.min(1,k))
  const gr=g.createLinearGradient(0,Y(.42),0,Y(.24));gr.addColorStop(0,'rgba(70,50,36,0)');gr.addColorStop(1,'rgba(70,50,36,'+(.35*kk+.1)+')');g.fillStyle=gr;g.fillRect(X-30*u,Y(.42),60*u,Y(.04)-Y(.42))
  for(let n=0;n<16*kk+8;n++){const a=rnd()*2-1,b=.06+rnd()*.56,r=(1.4+rnd()*2.4)*u;g.fillStyle=['rgba(92,66,44,.34)','rgba(60,48,40,.3)','rgba(120,96,64,.3)'][n%3];g.beginPath();g.ellipse(X+a*22*u,Y(b),r*1.5,r,rnd()*3,0,7);g.fill()}
  // patches with stitches (hoodie elbow-side + shorts)
  const patch=(px,py,w,hh2,col,rot)=>{g.save();g.translate(px,py);g.rotate(rot);g.fillStyle=col;g.strokeStyle='#211424';g.lineWidth=.8*u;g.beginPath();g.rect(-w/2,-hh2/2,w,hh2);g.fill();g.stroke()
   g.setLineDash([1.4*u,1.2*u]);g.strokeStyle='#efe6cf';g.lineWidth=.5*u;g.strokeRect(-w/2+1.2*u,-hh2/2+1.2*u,w-2.4*u,hh2-2.4*u);g.restore()}
  patch(X-12*u,Y(.43),7*u,6*u,'#6c7f9a',.2);patch(X+6*u,Y(.18),6*u,5*u,'#5f7a4c',-.15);patch(X+13*u,Y(.55),5*u,5*u,'#8a6a4a',.1)
  // frayed hem: little ink notches at the hoodie bottom
  g.strokeStyle='#211424';g.lineWidth=.7*u;for(let n=0;n<7;n++){const xx=X-16*u+n*5.2*u;g.beginPath();g.moveTo(xx,Y(.245));g.lineTo(xx+1.2*u,Y(.26));g.lineTo(xx+2.4*u,Y(.245));g.stroke()}
 }
 g.restore()
 if(fit==='suit'&&!['run','walk'].includes(o.pose)){c.save();c.lineJoin='round';c.fillStyle='#27355a';c.strokeStyle='#211424';c.lineWidth=Math.max(5.4,4/(h/1156))*h/1156
  for(const sd of [-1,1]){c.beginPath();c.moveTo(x+sd*.4*u,y-.15*h);c.lineTo(x+sd*6.3*u,y-.15*h);c.lineTo(x+sd*5.6*u,y-.035*h);c.lineTo(x+sd*1.1*u,y-.035*h);c.closePath();c.fill();c.stroke()}c.restore()}
 c.drawImage(off,0,0,pw,ph,x-W/2,y-FY,W,H)
}
// extra (core friends) re-dressed: index 1 (blue shirt, navy pants) → grey business suit, for the deal partner / taxi man
import {extra} from '../core/friends'
let off2:HTMLCanvasElement|null=null
export function extraSuit(c,x,y,h,t,idx=1,crumple=0){
 const m=c.getTransform(),s=Math.min(Math.hypot(m.a,m.b)||1,1800/(h*1.2)),W=h*1.2,H=h*1.15,FY=H-h*.06
 if(!off2)off2=document.createElement('canvas');const pw=Math.ceil(W*s),ph=Math.ceil(H*s)
 if(off2.width<pw||off2.height<ph){off2.width=Math.max(pw,off2.width);off2.height=Math.max(ph,off2.height)}
 const g=off2.getContext('2d',{willReadFrequently:true})!;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,off2.width,off2.height);g.setTransform(s,0,0,s,0,0);extra(g,W/2,FY,h,t,idx)
 const img=g.getImageData(0,0,pw,ph),d=img.data,J=hexRGB(crumple?'#6b6e78':'#5a5e6e'),T=hexRGB('#383b48')
 for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const R=d[i],G=d[i+1],B=d[i+2]
  if(B>150&&R<90&&G>90&&G<160){const L=(R+G+B)/(0x36+0x7f+0xd2);d[i]=J[0]*L;d[i+1]=J[1]*L;d[i+2]=J[2]*L}
  else if(Math.abs(R-0x27)<14&&Math.abs(G-0x34)<14&&Math.abs(B-0x57)<16){const L=(R+G+B)/(0x27+0x34+0x57);d[i]=T[0]*L;d[i+1]=T[1]*L;d[i+2]=T[2]*L}}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0);c.drawImage(off2,0,0,pw,ph,x-W/2,y-FY,W,H)}
