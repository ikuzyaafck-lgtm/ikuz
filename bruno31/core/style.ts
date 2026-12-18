import {interior} from './interior'
import {outdoor} from './outdoor'
import {town} from './town'
import {city} from './city'
import {cafe} from './cafe'
import {fair} from './fair'
import {PerspectiveCamera, Vector3} from 'three'
import {sets} from './sets'
import {shop} from './shop'
const {min,max}=Math,clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function text(c,s,x,y,n,color='#fff',line=0,stroke='#130f1b',limit=990){
 c.save();c.font='900 '+n+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=line;c.strokeStyle=stroke
 if(line)c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.restore()}
export function shadow(c,x,y,w){
 c.save();c.translate(x,y);c.scale(1,.17);let g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#1c1028a8');g.addColorStop(1,'#29153300');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore()}
export function subtitle(c,t,captions,y=1430){
 let g=captions.find((e,i)=>t>=e.start-.012 && t<min(captions[i+1]?.start-.012||90,e.end+.065));if(!g)return
 c.save();c.translate(540,y);c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';c.font='900 77px Montserrat,sans-serif'
 let L=g.list,ws=L.map(w=>c.measureText(w.word).width),width=ws.reduce((a,b)=>a+b,0)+22*(L.length-1)
 let s=min(1,900/width)*(.966+.034*smooth((t-g.start+.02)/.08));c.scale(s,s)
 let x=-width/2
 L.forEach((w,i)=>{
 let lit=smooth((t-w.a+.036)/.064)*(1-smooth((t-(L[i+1]?.a||g.end+.05)+.036)/.064))
 c.shadowColor='rgba(0,0,0,.7)';c.shadowOffsetY=5;c.shadowBlur=6;c.lineWidth=15;c.strokeStyle='#120f1b';c.strokeText(w.word,x,0)
 c.shadowOffsetY=0;c.shadowBlur=13*lit;c.shadowColor='red';c.strokeStyle='rgba(255,24,16,'+lit+')';c.lineWidth=12;c.strokeText(w.word,x,0);c.strokeText(w.word,x,0)
 c.shadowBlur=0;c.fillStyle="rgb(255,"+Math.round(255-148*lit)+","+Math.round(255-157*lit)+")";c.strokeStyle=c.fillStyle;c.lineWidth=15;c.strokeStyle="#100b1a";c.strokeText(w.word,x,0);c.strokeStyle=c.fillStyle;c.lineWidth=2;c.strokeText(w.word,x,0);c.fillText(w.word,x,0);x+=ws[i]+22})
 c.restore()}
const cache=new Map()
function layer(k,j,b){
 const key=[k,j,b].join('.')
 if(!cache.has(key)){
 let a=document.createElement('canvas');a.width=1440;a.height=2240
 let c=a.getContext('2d')
 if(b){c.filter='blur('+b+'px)';c.drawImage(layer(k,j,0),0,0)}
 else (['road','park','night','river'].includes(k)?outdoor:['bed','hall','bakery'].includes(k)?interior:['square','berlin','vet'].includes(k)?town:['office','laundry','train','gym'].includes(k)?sets:['street','shop'].includes(k)?shop:['fair','plaza','arcade'].includes(k)?fair:['lane','cafe'].includes(k)?cafe:city)(c,k,j)
 if(cache.size>=12)cache.delete(cache.keys().next().value)
 cache.set(key,a)
 }
 return cache.get(key)
}
export function world(c,k,wide,p,d=1,blur=2){
 const w=wide?1920:1080,h=wide?1080:1920,q=p-.5
 const cam=new PerspectiveCamera(2*Math.atan(h/3000)*180/Math.PI,w/h,1,10000)
 cam.position.set(d*100*q,40*q,1500/((wide?1.57:1.13)+d*.12*q));cam.updateMatrixWorld()
 function plane(depth,j,b){
 const v=new Vector3(0,0,depth).project(cam)
 const scale=1500/(cam.position.z-depth)*(j===0?1.14:1)
 c.save();c.translate(w/2+w/2*v.x,h/2-h/2*v.y);c.scale(scale,scale)
 c.drawImage(layer(k,j,b),-720,wide?-1170:-1120);c.restore()}
 plane(-185,0,blur);plane(-80,1,blur)
 return ()=>{plane(48,2,0)
 const v=c.createRadialGradient(w*.49,h*.46,388,w*.5,h*.47,1160)
 v.addColorStop(0,'#1d0a2600');v.addColorStop(1,'#150c315b');c.fillStyle=v;c.fillRect(0,0,w,h)}
}
