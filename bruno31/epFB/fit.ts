// epFB costumes on top of the core models (core untouched).
//   brunoKit(c,x,y,h,t,o)  Bruno in the FC Blitz kit: core bruno drawn offscreen, hoodie zone re-coloured (white body, blue sleeves/sides),
//                          the '?' covered by plain shirt cloth + a big blue "9" on the chest, shorts blue, sneakers → black boots. Cap + face untouched.
//   kitMan(c,kind,x,y,h,t,o,K) any man() kind with runtime-only colours (SPECS swapped for this one draw, core file untouched):
//                          K = {shirt,dark,pants} → teammates (KIT_HOME), opponents (KIT_AWAY), keeper (KIT_KEEPER), coach (KIT_COACH)
//   whistle(c,x,y,s)       small silver whistle on a cord (prop, drawn on the chest of the coach, never over the face)
//   ball(c,x,y,r,rot)      football prop
import {bruno} from '../core/actors'
import * as B from '../core/b'
import {man} from '../epMIL/people'
let off:HTMLCanvasElement|null=null
const hexRGB=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
export function brunoKit(c,x,y,h,t,o:any={},num='9'){
 const _FX:any={happy:'smile',sad:'worried',angry:'annoyed',shock:'shocked',scream:'aah'};if(o&&_FX[o.face])o={...o,face:_FX[o.face]}
 const m=c.getTransform(),sc0=Math.hypot(m.a,m.b)||1
 const W=h*1.5,H=h*1.16,FY=H-h*.05
 const s=Math.min(sc0,2200/W)
 if(!off)off=document.createElement('canvas')
 const pw=Math.ceil(W*s),ph=Math.ceil(H*s);if(off.width<pw||off.height<ph){off.width=Math.max(pw,off.width);off.height=Math.max(ph,off.height)}
 const g=off.getContext('2d',{willReadFrequently:true})!;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,off.width,off.height)
 g.setTransform(s,0,0,s,0,0);bruno(g,W/2,FY,h,t,o)
 const img=g.getImageData(0,0,pw,ph),d=img.data,cx=W/2*s,fy=FY*s,hh=h*s
 const WH=hexRGB('#f6f8fc'),BL=hexRGB('#1f56c8'),BOOT=hexRGB('#1e1e26')
 const map=(i,col,ref)=>{const L=Math.min(1.08,(d[i]+d[i+1]+d[i+2])/ref);d[i]=Math.min(255,col[0]*L);d[i+1]=Math.min(255,col[1]*L);d[i+2]=Math.min(255,col[2]*L)}
 for(let py=0;py<ph;py++){const f=(fy-py)/hh
  for(let px=0;px<pw;px++){const i=(py*pw+px)*4;if(d[i+3]<20)continue
   const R=d[i],G=d[i+1],Bb=d[i+2],dx=Math.abs(px-cx)/hh
   if(f>.64&&dx<.24)continue                                   // cap + head: never touched
   const red=R>130&&G<95&&Bb<90&&R>G*2,yel=R>190&&G>140&&Bb<100
   if(f<.125&&red){map(i,BOOT,312);continue}
   if(f<.06)continue                  // boots
   if(f<.24){if(yel)map(i,BL,480);continue}                    // shorts
   if(red)map(i,dx>.115?BL:WH,dx>.115?300:282)                 // jersey: white body, blue sleeves
   else if(yel)map(i,WH,480)
  }}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0)
 g.save();g.setTransform(s,0,0,s,0,0);g.globalCompositeOperation='source-atop'
 const X=W/2,Y=(f)=>FY-f*h,u=h/100
 g.fillStyle='#f6f8fc';g.fillRect(X-8.8*u,Y(.6),17.6*u,Y(.26)-Y(.6))        // plain front (covers '?' + pouch)
 g.fillStyle='#1f56c8';g.fillRect(X-30*u,Y(.268),60*u,Y(.245)-Y(.268))       // blue hem band
 g.fillRect(X-2.6*u,Y(.64),5.2*u,Y(.6)-Y(.64))                                // blue collar V-strip
 g.font='900 italic '+(16*u)+'px Montserrat, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.lineWidth=2.2*u;g.strokeStyle='#0d1a3a';g.strokeText(num,X,Y(.43));g.fillStyle='#1f56c8';g.fillText(num,X,Y(.43))
 g.restore()
 c.drawImage(off,0,0,pw,ph,x-W/2,y-FY,W,H)
}
export const KIT_HOME={shirt:'#f4f6fb',dark:'#1f56c8',pants:'#1f56c8'}
export const KIT_AWAY={shirt:'#d92a2a',dark:'#a81818',pants:'#f2f2f2'}
export const KIT_KEEPER={shirt:'#38d16a',dark:'#1f9a4a',pants:'#1b1b22'}
export const KIT_COACH={shirt:'#26324f',dark:'#1a2340',pants:'#26324f'}
export function kitMan(c,kind,x,y,h,t,o:any={},K:any=KIT_HOME){
 const _FX:any={happy:'smile',sad:'worried',angry:'annoyed',shock:'shocked',scream:'aah'};if(o&&_FX[o.face])o={...o,face:_FX[o.face]}
 const SP:any=(B as any).SPECS[kind],bak=[SP.shirt,SP.shirtDark,SP.pants]
 SP.shirt=K.shirt;SP.shirtDark=K.dark;SP.pants=K.pants
 try{man(c,kind,x,y,h,t,o)}finally{SP.shirt=bak[0];SP.shirtDark=bak[1];SP.pants=bak[2]}
}
export function whistle(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.strokeStyle='#e9e2c8';c.lineWidth=3;c.beginPath();c.moveTo(-26,-44);c.quadraticCurveTo(0,-6,26,-44);c.stroke()
 c.beginPath();c.roundRect(-14,-14,28,18,8);c.fillStyle='#d8dde6';c.fill();c.lineWidth=3.5;c.strokeStyle='#211424';c.stroke()
 c.beginPath();c.rect(10,-12,12,8);c.fill();c.stroke();c.restore()}
export function ball(c,x,y,r,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#ffffff';c.fill()
 c.save();c.clip();c.fillStyle='#22202a'
 const pent=(px,py,R)=>{c.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;c.lineTo(px+R*Math.cos(a),py+R*Math.sin(a))}c.closePath();c.fill()}
 pent(0,0,r*.36);for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5+Math.PI/5;pent(Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.3)}
 c.fillStyle='rgba(40,30,60,.18)';c.beginPath();c.arc(r*.3,r*.35,r,0,7);c.fill();c.restore()
 c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=Math.max(2,r*.12);c.strokeStyle='#211424';c.stroke();c.restore()}
