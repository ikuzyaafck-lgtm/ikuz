// k4 — small shared helpers for segments O P Q R S T V (agent 4): shot picker, cut flash, dark-room phone light,
// sleepers (core characters rotated under a blanket), seat occluders, phone/prop drawings, thought bubbles, split screen.
import {bruno,wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,light,darkness} from '../kit'
import {INK,SKIN} from '../ui'
export const K=(h)=>h/1156
// shots: list of start times (global, ascending) + end → index of the shot and its progress u
export function pick(t,starts,end){let i=0;for(let k=0;k<starts.length;k++)if(t>=starts[k])i=k;const a=starts[i],b=i+1<starts.length?starts[i+1]:end;return {i,u:clamp((t-a)/(b-a)),a,b}}
export function flash(c,t,starts,a=.3){const d=min(...starts.map(x=>t>=x?t-x:99));if(d<.1){c.save();c.globalAlpha=(.1-d)/.1*a;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export function fade(c,a,col='#000'){if(a<=0)return;c.save();c.globalAlpha=clamp(a);c.fillStyle=col;c.fillRect(0,0,1920,1080);c.restore()}
// screen position of a point on layer j
export function scr(v,x,y,j=1){const [tx,ty,s]=v.tr(j);return [tx+x*s,ty+y*s,s]}
// dark room lit by a phone (approved Fix_Handylicht, a bit stronger on faces). (px,py) phone on the mid layer,
// faces = [[x,y],...] mid-layer face centres that the phone lights, col = screen colour, k = strength, extra = more screen holes
export function phoneLight(c,v,t,px,py,faces:number[][]=[],col='#1f5bff',k=1,dark=.94,extra:any[]=[]){
 const [sx,sy,s]=scr(v,px,py),f=.88+.12*sin(t*23)*sin(t*7),q=s/1.45
 const holes:any[]=[[sx,sy,620*q*f,1]];for(const [fx,fy] of faces){const [a,b]=scr(v,fx,fy);holes.push([a,b,430*q,.85])}
 darkness(c,dark,holes.concat(extra),'#02041a')
 const c2=col==='#1f5bff'?'#3a6cff':col
 light(c,sx,sy,780*q,col,.85*f*k)
 for(const [fx,fy] of faces){const [a,b]=scr(v,fx,fy);light(c,a,b,420*q,c2,.62*f*k);light(c,a,b,200*q,'#9fb8ff',.22*f*k)}
 light(c,sx,sy,70*q,'#e8f0ff',.95)
 return [sx,sy,s]}
// a glowing phone prop (for hands that are not Bruno's 'phone' pose, Wurst's mouth, beds) — centre x,y, w width
export function phoneProp(c,x,y,w,rot=0,scr='#2f7bff',lit=1){c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-w/2,-w,w,2*w,w*.2);c.fillStyle='#14141c';c.fill();c.lineWidth=max(4,w*.1);c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(-w*.38,-w*.85,w*.76,1.7*w,w*.12);c.fillStyle=scr;c.fill();c.restore();if(lit)light(c,x,y,w*4,scr,.55*lit)}
export function hand(c,x,y,r){c.beginPath();c.ellipse(x,y,r,r*.8,0,0,2*PI);c.fillStyle=SKIN;c.fill();c.lineWidth=max(4,r*.18);c.strokeStyle=INK;c.stroke()}
// sleeper: head centre (hx,hy) on the pillow, body to the right (or left with flip), blanket over to the chin.
// Eyes closed via the characters' own blink frame (fixed t). who 'bruno' | 'felix'
export function sleeper(c,who,hx,hy,h,t,blanket='#5a6aa8',flip=false,breath=1){
 const b=1+.025*sin(t*1.6)*breath
 // pillow
 c.save();c.beginPath();c.ellipse(hx+(flip?.05:-.05)*h,hy+.13*h,.28*h,.11*h,0,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.restore()
 c.save();c.translate(hx,hy);c.rotate(flip?PI/2:-PI/2)
 if(who==='bruno')bruno(c,0,.80*h,h,2.43+3.29*7,{face:'neutral'});else felix(c,0,.67*h,h,2.40+3.73*5,'idle')
 c.restore()
 // blanket from the chin to past the feet
 const d=flip?-1:1,x0=hx+d*.15*h,x1=hx+d*1.0*h,top=hy-.13*h*b,bot=hy+.17*h
 c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.moveTo(x0,bot);c.quadraticCurveTo(x0-d*.06*h,hy-.05*h,x0+d*.05*h,top+.02*h);c.quadraticCurveTo((x0+x1)/2,top-.02*h*b,x1,top+.06*h);c.quadraticCurveTo(x1+d*.05*h,hy,x1,bot);c.closePath()
 const g=c.createLinearGradient(0,top,0,bot);g.addColorStop(0,blanket);g.addColorStop(1,'#2a2f5a');c.fillStyle=g;c.fill();c.stroke()
 c.clip();c.globalAlpha=.35;for(let i=0;i<8;i++){c.beginPath();c.arc(x0+d*(.1+i*.11)*h,hy-.02*h+(i%2)*.06*h,.025*h,0,2*PI);c.fillStyle='#ffffff';c.fill()}c.restore()}
export function zzz(c,t,x,y,s=1,a=1){c.save();c.globalAlpha=a;for(let i=0;i<3;i++){const u=((t*.5+i/3)%1);c.save();c.globalAlpha=a*(1-u)*smooth(u*4);text(c,'Z',x+u*80*s+i*10,y-u*160*s,(34+i*12)*s,'#cfe0ff',6*s,'#130f1b');c.restore()}c.restore()}
// draw fn() only above line y (character sitting behind something / in bed); occluder drawn afterwards by the caller
export function above(c,y,fn){c.save();c.beginPath();c.rect(-5000,-5000,12000,5000+y);c.clip();fn();c.restore()}
// bean bag: back part (behind sitter) and front lip (over the legs). x centre, y floor
export function beanbag(c,x,y,part,col='#e5302a',s=1){c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK;c.fillStyle=col
 if(part==='back'){c.beginPath();c.ellipse(x,y-300*s,240*s,200*s,0,0,2*PI);c.fill();c.stroke()}
 else{c.beginPath();c.moveTo(x-290*s,y);c.quadraticCurveTo(x-320*s,y-230*s,x-150*s,y-250*s);c.quadraticCurveTo(x,y-200*s,x+150*s,y-250*s);c.quadraticCurveTo(x+320*s,y-230*s,x+290*s,y);c.closePath();c.fill();c.stroke()
  c.globalAlpha=.25;c.beginPath();c.ellipse(x-120*s,y-150*s,50*s,25*s,-.4,0,2*PI);c.fillStyle='#fff';c.fill()}
 c.restore()}
// gaming chair: back (behind sitter) / front (seat + armrests over the legs). x centre, y floor
export function gchair(c,x,y,part,s=1){c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK
 if(part==='back'){c.beginPath();c.roundRect(x-170*s,y-720*s,340*s,480*s,60*s);c.fillStyle='#1d1d2a';c.fill();c.stroke();c.beginPath();c.roundRect(x-120*s,y-680*s,240*s,400*s,40*s);c.fillStyle='#e5302a';c.fill();c.stroke();c.beginPath();c.roundRect(x-60*s,y-700*s,120*s,60*s,20*s);c.fillStyle='#1d1d2a';c.fill();c.stroke()}
 else{c.beginPath();c.roundRect(x-200*s,y-280*s,400*s,90*s,30*s);c.fillStyle='#1d1d2a';c.fill();c.stroke()
  for(const d of [-1,1]){c.beginPath();c.roundRect(x+d*190*s-30*s,y-360*s,60*s,150*s,20*s);c.fillStyle='#e5302a';c.fill();c.stroke()}
  c.beginPath();c.rect(x-15*s,y-190*s,30*s,130*s);c.fillStyle='#14141c';c.fill();c.stroke();c.beginPath();c.roundRect(x-180*s,y-70*s,360*s,26*s,12*s);c.fillStyle='#14141c';c.fill();c.stroke()
  for(const d of [-1,0,1]){c.beginPath();c.arc(x+d*170*s,y-20*s,20*s,0,2*PI);c.fillStyle='#3a3a4a';c.fill();c.stroke()}}
 c.restore()}
// thought bubble with content fn (drawn around 0,0 with radius ~r), pops in at age 0
export function bubble(c,x,y,r,age,fn,tx=0,ty=0){if(age<0)return;const s=smooth(age/.22)*(1+.1*Math.exp(-age*7)*sin(age*28))
 c.save();c.lineWidth=7;c.strokeStyle=INK;c.fillStyle='#fffaf0';if(tx||ty)for(let i=1;i<=2;i++){const u=i/3;c.beginPath();c.arc(mix(tx,x,u*.8),mix(ty,y,u*.8),r*.08*i*s,0,2*PI);c.fill();c.stroke()}
 c.translate(x,y);c.scale(s,s);c.beginPath();for(let i=0;i<10;i++){const a=i/10*2*PI;c.arc(cos(a)*r*.82,sin(a)*r*.72,r*.32,a-1.2,a+1.2)}c.fill();c.beginPath();c.ellipse(0,0,r,r*.85,0,0,2*PI);c.fill();c.stroke();c.beginPath();c.ellipse(0,0,r*.98,r*.83,0,0,2*PI);c.fill()
 fn(c,r);c.restore()}
// props (centre bottom at 0,0 unless noted; s scale)
const box=(c,x,y,w,h,f,l=7,rr=8)=>{c.beginPath();c.roundRect(x,y,w,h,rr);c.fillStyle=f;c.fill();c.lineWidth=l;c.strokeStyle=INK;c.stroke()}
export function tvProp(c,s=1){c.save();c.scale(s,s);box(c,-150,-200,300,180,'#14141c');box(c,-136,-188,272,156,'#3a7bff',0,4);c.globalAlpha=.3;c.fillStyle='#fff';c.beginPath();c.moveTo(-100,-180);c.lineTo(-40,-180);c.lineTo(-120,-50);c.lineTo(-136,-60);c.fill();c.globalAlpha=1;box(c,-20,-20,40,20,'#14141c',6,2);c.restore()}
export function consoleProp(c,s=1,boxed=false){c.save();c.scale(s,s)
 if(boxed){box(c,-120,-180,240,180,'#2b3a8a');box(c,-90,-150,180,70,'#ffffff',4,10);c.fillStyle='#2b3a8a';c.font='900 34px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('KONSOLE',0,-114,170);box(c,-50,-60,100,40,'#7ff7ff',5,10)}
 else{box(c,-110,-60,220,60,'#f2f2f6',7,14);box(c,-30,-44,60,8,'#3a7bff',0,4);c.save();c.translate(130,-10);box(c,-50,-26,100,52,'#211424',6,24);c.fillStyle='#e5302a';c.beginPath();c.arc(22,-6,8,0,2*PI);c.fill();c.restore()}
 c.restore()}
export function bikeProp(c,s=1,col='#2fb8d0'){c.save();c.scale(s,s);c.lineJoin='round';c.lineCap='round'
 for(const x of [-120,120]){c.beginPath();c.arc(x,-80,80,0,2*PI);c.lineWidth=14;c.strokeStyle=INK;c.stroke();c.lineWidth=6;c.strokeStyle='#8a93a0';c.stroke()}
 c.lineWidth=16;c.strokeStyle=INK;c.beginPath();c.moveTo(-120,-80);c.lineTo(-20,-80);c.lineTo(-60,-190);c.lineTo(90,-190);c.lineTo(-20,-80);c.moveTo(90,-190);c.lineTo(120,-80);c.moveTo(80,-215);c.lineTo(110,-230);c.moveTo(-60,-190);c.lineTo(-70,-225);c.stroke()
 c.lineWidth=9;c.strokeStyle=col;c.stroke();c.lineWidth=7;c.strokeStyle=INK;box(c,-105,-240,70,20,'#211424',5,10);c.restore()}
export function chairProp(c,s=1){c.save();c.scale(s,s);box(c,-150,-420,200,330,'#6a3a2a',7,50);box(c,-170,-150,340,110,'#7a4a2a',7,30);box(c,-130,-400,160,280,'#8a5a3a',0,40)
 for(let k=0;k<4;k++){c.beginPath();c.arc(-50,-360+k*66,16,0,2*PI);c.fillStyle='#a07050';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}
 box(c,100,-190,90,150,'#6a3a2a',7,24);box(c,-180,-200,60,100,'#6a3a2a',7,20);box(c,-120,-40,240,40,'#3a2a2a',6,8);box(c,-60,-120,240,60,'#7a4a2a',6,20);c.restore()}
export function canProp(c,s=1){c.save();c.scale(s,s);box(c,-50,-90,100,90,'#c8ccd4',7,10);box(c,-50,-70,100,50,'#ff8a3d',0,0);c.fillStyle='#211424';c.font='900 22px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HUND',0,-45);c.beginPath();c.ellipse(0,-90,50,10,0,0,2*PI);c.fillStyle='#e8eaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.restore()}
export function parcel(c,w,h,col='#c89a5a',lab=''){box(c,-w/2,-h,w,h,col);c.beginPath();c.moveTo(-w/2,-h*.55);c.lineTo(w/2,-h*.55);c.lineWidth=10;c.strokeStyle='#e8d6a8';c.stroke();if(lab){c.fillStyle='#211424';c.font='900 '+min(48,w*.16)+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(lab,0,-h*.28,w*.9)}}
// split screen: draw fn into a clipped panel [x,y,w,h]; panel content is drawn in full-frame coordinates offset by (ox)
export function panel(c,x,w,fn,ox=0){c.save();c.beginPath();c.rect(x,0,w,1080);c.clip();c.translate(ox,0);fn();c.restore()}
