// epNB characters built from core kinds (core files untouched): runtime spec patch (colours / hair style) + offscreen
// overlays masked to the clothes (flannel, stains, open jacket over a tank top, torn shoes) and a soft stubble tint on
// the lower face skin (tint only, no lines on faces).
import * as B from '../core/b'
import {man} from '../epMIL/people'
const SP=(k)=>(B as any).SPECS[k]
export function withSpec(kind,patch,fn){const S=SP(kind),bak:any={};for(const k in patch){bak[k]=S[k];S[k]=patch[k]}try{fn()}finally{for(const k in bak)S[k]=bak[k]}}
const rgb=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
const near=(d,i,c,t=26)=>Math.abs(d[i]-c[0])<t&&Math.abs(d[i+1]-c[1])<t&&Math.abs(d[i+2]-c[2])<t
let off:any=null,pat:any=null
export type Look={kind:string,patch:any,inner?:string,stubble?:number,stains?:number,flannel?:string,torn?:boolean,buttons?:string,toque?:boolean,stripe?:string,label?:string,trousers?:any,skirt?:any,pstains?:number}
const TOQUE=(g,lw)=>{g.save();g.lineJoin='round';g.fillStyle='#ffffff';g.strokeStyle='#211424';g.lineWidth=lw*1.1
 g.beginPath();g.roundRect(256-92,40,184,70,12);g.fill();g.stroke()
 for(const [ox,oy,r] of [[-60,-6,62],[0,-40,74],[60,-6,62]]){g.beginPath();g.arc(256+ox,40+oy,r,0,7);g.fill();g.stroke()}
 g.fillRect(256-88,30,176,64);g.beginPath();g.moveTo(256-92,104);g.lineTo(256+92,104);g.stroke();g.restore()}
export function person(c,x,y,h,t,o:any,L:Look){
 L={...L,buttons:undefined,inner:undefined}  // V2 (Kuzya 31.12): no squares on clothes, no inner panel — one clean outfit
 if(L.toque)o={...o,headProp:TOQUE}
 const _FX:any={happy:'smile',sad:'worried',angry:'annoyed',shock:'shocked',scream:'talk',aah:'talk'}  // V2: shouting = eyes open + mouth (no half-shut 'aah');if(o&&_FX[o.face])o={...o,face:_FX[o.face]}
 const m=c.getTransform(),sc0=Math.hypot(m.a,m.b)||1,W=h*1.3,H=h*1.25,FY=H-h*.05,s=Math.min(sc0,1600/W)
 if(!off){off=document.createElement('canvas');pat=document.createElement('canvas')}
 const pw=Math.ceil(W*s),ph=Math.ceil(H*s);for(const cv of [off,pat]){if(cv.width<pw)cv.width=pw;if(cv.height<ph)cv.height=ph}
 const g=off.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,off.width,off.height)
 g.setTransform(s,0,0,s,0,0);withSpec(L.kind,L.patch,()=>man(g,L.kind,W/2,FY,h,t,{...o,trousers:L.trousers,skirt:L.skirt}))
 const S={...SP(L.kind),...L.patch},SH=rgb(S.shirt),SD=rgb(S.shirtDark),PA=rgb(S.pants),SK=rgb(S.skin),SO=rgb(S.shoes||'#3a2e2a')
 const img=g.getImageData(0,0,pw,ph),d=img.data,cx=W/2*s,fy=FY*s,hh=h*s
 const mask=new Uint8Array(pw*ph) // 1 = shirt, 2 = pants, 3 = shoes
 const IN=L.inner?rgb(L.inner):null,ST=L.stubble||0
 let rs=7;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647}
 for(let py=0;py<ph;py++){const f=(fy-py)/hh
  for(let px=0;px<pw;px++){const i=(py*pw+px)*4;if(d[i+3]<20)continue;const dx=(px-cx)/hh
   if(f<.62&&(near(d,i,SH)||near(d,i,SD))){
    if(IN&&Math.abs(dx)<.075-(.82-f)*.05&&f>.45&&f<.82){const L2=near(d,i,SD)?.85:1;d[i]=IN[0]*L2;d[i+1]=IN[1]*L2;d[i+2]=IN[2]*L2}else mask[py*pw+px]=1;if(IN&&mask[py*pw+px]===0)mask[py*pw+px]=4}
   else if(f<.36&&near(d,i,PA))mask[py*pw+px]=f<.06?3:2
   else if(near(d,i,SO)&&f<.06)mask[py*pw+px]=3
   if(ST&&f>.615&&f<.70&&Math.abs(dx)<.16&&near(d,i,SK,22)){const a=ST*(.34+.10*R())*Math.min(1,(.70-f)/.025);d[i]=d[i]*(1-a)+70*a;d[i+1]=d[i+1]*(1-a)+58*a;d[i+2]=d[i+2]*(1-a)+55*a}
  }}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0)
 // pattern layer masked to shirt / pants / shoes
 const p=pat.getContext('2d');p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,pat.width,pat.height)
 const any=L.flannel||L.stains||L.torn||L.buttons||L.stripe
 if(any){
  const pi=p.createImageData(pw,ph),q=pi.data;rs=11;const SPOT:any[]=[];for(let n=0;n<(L.pstains||0);n++)SPOT.push([cx+(R()-.5)*hh*.2,fy-hh*(.06+R()*.24),hh*(.012+R()*.014),hh*(.009+R()*.01),70+R()*30|0,58+R()*20|0,.35+R()*.2]);for(let n=0;n<(L.stains||0);n++)SPOT.push([cx+(R()-.5)*hh*.2,fy-hh*(.3+R()*.3),hh*(.01+R()*.016),hh*(.008+R()*.012),80+R()*40|0,60+R()*30|0,.3+R()*.2])
  for(let py=0;py<ph;py++){const f=(fy-py)/hh;for(let px=0;px<pw;px++){const k=py*pw+px,mk=mask[k];if(!mk)continue;const i=k*4,dx=(px-cx)/hh
   let col:any=null,a=0
   if(mk===1&&L.flannel){const u=Math.floor((px/hh)*22),v=Math.floor((py/hh)*22);if(u%3===0||v%3===0){col=rgb(L.flannel);a=(u%3===0&&v%3===0)?.75:.45}}
   if(mk===2&&L.stripe&&Math.abs(Math.abs(dx)-.085)<.008){col=rgb(L.stripe);a=.9}
   if(mk===1&&L.buttons&&Math.abs(Math.abs(dx)-.03)<.009&&((py/hh*14)%1)<.35&&f>.5&&f<.8){col=rgb(L.buttons);a=1}
   if(mk===3&&L.torn&&f<.03&&((px/hh*30)%1)<.5&&R()<.5){col=[235,230,215];a=.85}
   if((mk===1||mk===4||mk===2)&&SPOT.length)for(const S2 of SPOT){const ex=(px-S2[0])/S2[2],ey=(py-S2[1])/S2[3];if(ex*ex+ey*ey<1){const b=S2[6];const base=col?col:[d[i],d[i+1],d[i+2]];col=[base[0]*(1-b)+S2[4]*b,base[1]*(1-b)+S2[5]*b,base[2]*(1-b)+30*b];a=1}}
   if(col){q[i]=col[0];q[i+1]=col[1];q[i+2]=col[2];q[i+3]=255*a}}}
  p.putImageData(pi,0,0)

  g.save();g.globalCompositeOperation='source-atop';g.drawImage(pat,0,0);g.restore()}
 if(L.torn){g.save();g.setTransform(1,0,0,1,0,0);for(const side of [0,1]){let x0=1e9,x1=-1,y0=1e9,y1=-1;for(let py=0;py<ph;py++)for(let px=side?Math.floor(cx):0;px<(side?pw:Math.floor(cx));px++)if(mask[py*pw+px]===3){if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  if(x1<0)continue;const tx=side?x1-(x1-x0)*.18:x0+(x1-x0)*.18,ty=y0+(y1-y0)*.62,r=(y1-y0)*.26;g.fillStyle='#f0c8a8';g.strokeStyle='#211424';g.lineWidth=Math.max(1.5,hh*.0035);g.beginPath();g.ellipse(tx,ty,r*1.1,r*.8,0,0,7);g.fill();g.stroke();g.fillStyle='#e8e2d4';g.beginPath();g.ellipse(tx,y1-r*.15,r*1.4,r*.35,side?-.25:.25,0,7);g.fill();g.stroke()}g.restore()}
 if(false&&L.toque){g.save();g.setTransform(s,0,0,s,0,0);const hx=W/2,hy=FY-h*1.0;g.fillStyle='#ffffff';g.strokeStyle='#211424';g.lineWidth=h*.008
  g.beginPath();g.roundRect(hx-h*.075,hy-h*.02,h*.15,h*.06,h*.01);g.fill();g.stroke()
  for(const [ox,oy,r] of [[-.05,-.05,.05],[0,-.08,.06],[.05,-.05,.05]]){g.beginPath();g.arc(hx+ox*h,hy+oy*h,r*h,0,7);g.fill();g.stroke()}
  g.fillRect(hx-h*.072,hy-h*.04,h*.144,h*.05);g.restore()}
 const m2=c.getTransform();c.save();c.translate(x-W/2,y-FY);c.scale(1/s,1/s);c.drawImage(off,0,0,pw,ph,0,0,pw,ph);c.restore()
}
// ---------- Thomas (base: core 'astro', messy 'spiky' hair) ----------
const TH=(patch,extra:any={})=>({kind:'astro',patch:{hairStyle:'spiky',hair:'#3a2a1e',skin:'#eecaa6',...patch},...extra})
export const THOMAS:Record<string,Look>={
 // approved by Kuzya 20.12: Teil 1 = stained hoodie + baggy shabby trousers; Teil 2 = courier yellow/blue + clean black trousers; Teil 3 = white shirt + black trousers
 t1:TH({shirt:'#8c6a36',shirtDark:'#72552a',pants:'#5c584a',shoes:'#4a3e34'},{stubble:1,stains:12,pstains:7,torn:true,trousers:{c:'#5c584a',w:1.3,flare:1.1},label:'Teil 1 · Hoodie, Stoppeln'}),
 t2:TH({hairStyle:'short',shirt:'#f2c230',shirtDark:'#d9a91c',pants:'#1e1e24',shoes:'#ececec'},{inner:'#2a4a8a',trousers:{c:'#1e1e24',w:1.15,flare:.85},label:'Teil 2 · rasiert, Kurier'}),
 t3:TH({hairStyle:'short',shirt:'#f4f2ec',shirtDark:'#dcd8ce',pants:'#16161c',shoes:'#1a1414'},{buttons:'#c8c2b4',trousers:{c:'#16161c',w:1.15,flare:.85},label:'Teil 3 · Hemd, schwarze Hose'}),
}
// ---------- Lena (home: core 'astro2' bun; chef: core 'mum' with apron) ----------
const LE=(patch,extra:any={},kind='astro2')=>({kind,patch:{skin:'#f4d2b4',...patch},...extra})
export const LENA:Record<string,Look>={
 // approved by Kuzya 20.12: variant B (dark brown bun), always trousers; chef in Teil 3 with trousers; restaurant finale in a dress
 home:LE({hair:'#4a2a1a',shirt:'#c8a040',shirtDark:'#a8862e',pants:'#3a3a44',shoes:'#e8e0d8'},{trousers:{c:'#3a3a44',w:1.12,flare:.8},label:'Lena · zu Hause'}),
 chef:LE({hair:'#4a2a1a',shirt:'#f6f4ee',shirtDark:'#dedad0',pants:'#22222a',shoes:'#1e1e1e'},{buttons:'#2a2a30',toque:true,trousers:{c:'#22222a',w:1.12,flare:.8},label:'Lena · Köchin (Teil 3)'},'mum'),
 dress:LE({hair:'#4a2a1a',shirt:'#b8222c',shirtDark:'#961a22',pants:'#f4d2b4',shoes:'#5a1418'},{skirt:{c:'#b8222c',len:250},label:'Lena · Restaurant (Finale)'}),
}
