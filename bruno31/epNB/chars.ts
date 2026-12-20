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
export type Look={kind:string,patch:any,inner?:string,stubble?:number,stains?:number,flannel?:string,torn?:boolean,buttons?:string,toque?:boolean,stripe?:string,label?:string}
export function person(c,x,y,h,t,o:any,L:Look){
 const m=c.getTransform(),sc0=Math.hypot(m.a,m.b)||1,W=h*1.3,H=h*1.25,FY=H-h*.05,s=Math.min(sc0,1600/W)
 if(!off){off=document.createElement('canvas');pat=document.createElement('canvas')}
 const pw=Math.ceil(W*s),ph=Math.ceil(H*s);for(const cv of [off,pat]){if(cv.width<pw)cv.width=pw;if(cv.height<ph)cv.height=ph}
 const g=off.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,off.width,off.height)
 g.setTransform(s,0,0,s,0,0);withSpec(L.kind,L.patch,()=>man(g,L.kind,W/2,FY,h,t,o))
 const S={...SP(L.kind),...L.patch},SH=rgb(S.shirt),SD=rgb(S.shirtDark),PA=rgb(S.pants),SK=rgb(S.skin),SO=rgb(S.shoes||'#3a2e2a')
 const img=g.getImageData(0,0,pw,ph),d=img.data,cx=W/2*s,fy=FY*s,hh=h*s
 const mask=new Uint8Array(pw*ph) // 1 = shirt, 2 = pants, 3 = shoes
 const IN=L.inner?rgb(L.inner):null,ST=L.stubble||0
 let rs=7;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647}
 for(let py=0;py<ph;py++){const f=(fy-py)/hh
  for(let px=0;px<pw;px++){const i=(py*pw+px)*4;if(d[i+3]<20)continue;const dx=(px-cx)/hh
   if(f<.62&&(near(d,i,SH)||near(d,i,SD))){
    if(IN&&Math.abs(dx)<.075-(.82-f)*.05&&f>.45&&f<.82){const L2=near(d,i,SD)?.85:1;d[i]=IN[0]*L2;d[i+1]=IN[1]*L2;d[i+2]=IN[2]*L2}else mask[py*pw+px]=1;if(IN&&mask[py*pw+px]===0)mask[py*pw+px]=4}
   else if(f<.3&&near(d,i,PA))mask[py*pw+px]=f<.06?3:2
   else if(near(d,i,SO)&&f<.06)mask[py*pw+px]=3
   if(ST&&f>.615&&f<.70&&Math.abs(dx)<.16&&near(d,i,SK,22)){const a=ST*(.34+.10*R())*Math.min(1,(.70-f)/.025);d[i]=d[i]*(1-a)+70*a;d[i+1]=d[i+1]*(1-a)+58*a;d[i+2]=d[i+2]*(1-a)+55*a}
  }}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0)
 // pattern layer masked to shirt / pants / shoes
 const p=pat.getContext('2d');p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,pat.width,pat.height)
 const any=L.flannel||L.stains||L.torn||L.buttons||L.stripe
 if(any){
  const pi=p.createImageData(pw,ph),q=pi.data;rs=11;const SPOT:any[]=[];for(let n=0;n<(L.stains||0);n++)SPOT.push([cx+(R()-.5)*hh*.2,fy-hh*(.3+R()*.3),hh*(.01+R()*.016),hh*(.008+R()*.012),80+R()*40|0,60+R()*30|0,.3+R()*.2])
  for(let py=0;py<ph;py++){const f=(fy-py)/hh;for(let px=0;px<pw;px++){const k=py*pw+px,mk=mask[k];if(!mk)continue;const i=k*4,dx=(px-cx)/hh
   let col:any=null,a=0
   if(mk===1&&L.flannel){const u=Math.floor((px/hh)*22),v=Math.floor((py/hh)*22);if(u%3===0||v%3===0){col=rgb(L.flannel);a=(u%3===0&&v%3===0)?.75:.45}}
   if(mk===2&&L.stripe&&Math.abs(Math.abs(dx)-.085)<.008){col=rgb(L.stripe);a=.9}
   if(mk===1&&L.buttons&&Math.abs(Math.abs(dx)-.03)<.009&&((py/hh*14)%1)<.35&&f>.5&&f<.8){col=rgb(L.buttons);a=1}
   if(mk===3&&L.torn&&f<.03&&((px/hh*30)%1)<.5&&R()<.5){col=[235,230,215];a=.85}
   if((mk===1||mk===4)&&SPOT.length)for(const S2 of SPOT){const ex=(px-S2[0])/S2[2],ey=(py-S2[1])/S2[3];if(ex*ex+ey*ey<1){const b=S2[6];const base=col?col:[d[i],d[i+1],d[i+2]];col=[base[0]*(1-b)+S2[4]*b,base[1]*(1-b)+S2[5]*b,base[2]*(1-b)+30*b];a=1}}
   if(col){q[i]=col[0];q[i+1]=col[1];q[i+2]=col[2];q[i+3]=255*a}}}
  p.putImageData(pi,0,0)

  g.save();g.globalCompositeOperation='source-atop';g.drawImage(pat,0,0);g.restore()}
 if(L.toque){g.save();g.setTransform(s,0,0,s,0,0);const hx=W/2,hy=FY-h*1.0;g.fillStyle='#ffffff';g.strokeStyle='#211424';g.lineWidth=h*.008
  g.beginPath();g.roundRect(hx-h*.075,hy-h*.02,h*.15,h*.06,h*.01);g.fill();g.stroke()
  for(const [ox,oy,r] of [[-.05,-.05,.05],[0,-.08,.06],[.05,-.05,.05]]){g.beginPath();g.arc(hx+ox*h,hy+oy*h,r*h,0,7);g.fill();g.stroke()}
  g.fillRect(hx-h*.072,hy-h*.04,h*.144,h*.05);g.restore()}
 const m2=c.getTransform();c.save();c.translate(x-W/2,y-FY);c.scale(1/s,1/s);c.drawImage(off,0,0,pw,ph,0,0,pw,ph);c.restore()
}
// ---------- Thomas (base: core 'astro', messy 'spiky' hair) ----------
const TH=(patch,extra:any={})=>({kind:'astro',patch:{hairStyle:'spiky',hair:'#3a2a1e',skin:'#eecaa6',...patch},...extra})
export const THOMAS:Record<string,Look>={
 strick:TH({shirt:'#7a5634',shirtDark:'#634428',pants:'#70737b',shoes:'#5a4030'},{inner:'#a3a39c',stubble:1,stains:9,torn:true,label:'1 · Strickjacke'}),
 leder:TH({shirt:'#5a3824',shirtDark:'#462a1a',pants:'#5d7aa0',shoes:'#4a3a30'},{inner:'#e6e1d6',stubble:1,stains:10,torn:true,label:'2 · Alte Lederjacke'}),
 hoodie:TH({shirt:'#8c6a36',shirtDark:'#72552a',pants:'#2a2a32',shoes:'#3d5f8f'},{stubble:1,stains:12,stripe:'#e8e8e8',label:'3 · Hoodie + Jogger'}),
 karo:TH({shirt:'#8a4a2e',shirtDark:'#6e3a22',pants:'#2f4a7a',shoes:'#8a8a86'},{inner:'#9c9c96',flannel:'#3a2418',stubble:1,stains:7,torn:true,label:'4 · Karohemd offen'}),
 parka:TH({shirt:'#6a5a36',shirtDark:'#54472a',pants:'#6a4a30',shoes:'#3a2a20'},{inner:'#cdb898',stubble:1,stains:8,torn:true,label:'5 · Parka + Cordhose'}),
 // evolution
 s2:TH({hairStyle:'short',hair:'#3a2a1e',shirt:'#f2c230',shirtDark:'#d9a91c',pants:'#2a3550',shoes:'#f0f0f0'},{inner:'#2a4a8a',label:'Teil 2 · rasiert, Kurier'}),
 s3:TH({hairStyle:'short',hair:'#3a2a1e',shirt:'#f4f2ec',shirtDark:'#dcd8ce',pants:'#22283a',shoes:'#1e1a1a'},{buttons:'#c8c2b4',label:'Teil 3 · Finale, Hemd'}),
}
// ---------- Lena (home: core 'astro2' bun; chef: core 'mum' with apron) ----------
const LE=(patch,extra:any={},kind='astro2')=>({kind,patch:{skin:'#f4d2b4',...patch},...extra})
export const LENA:Record<string,Look>={
 a:LE({hair:'#8a3a20',shirt:'#c9a0a8',shirtDark:'#ad8690',pants:'#4f6a8f',shoes:'#e8e0d8'},{label:'A · rotbraun'}),
 b:LE({hair:'#4a2a1a',shirt:'#c8a040',shirtDark:'#a8862e',pants:'#3a3a44',shoes:'#e8e0d8'},{label:'B · dunkelbraun'}),
 c:LE({hair:'#d6ae5e',shirt:'#3a8a8a',shirtDark:'#2c7070',pants:'#e6dcc8',shoes:'#8a6a4a'},{label:'C · blond'}),
 d:LE({hair:'#1c1618',shirt:'#8a2a3a',shirtDark:'#70202e',pants:'#2a2a30',shoes:'#1e1a1a'},{label:'D · schwarz'}),
 chef:LE({hair:'#8a3a20',shirt:'#f6f4ee',shirtDark:'#dedad0',pants:'#22222a',shoes:'#1e1a1a'},{buttons:'#2a2a30',toque:true,label:'Teil 3 · Köchin'},'mum'),
 dress:LE({hair:'#8a3a20',shirt:'#c4242c',shirtDark:'#a01c24',pants:'#c4242c',shoes:'#1e1a1a'},{label:'Finale · Restaurant'}),
}
