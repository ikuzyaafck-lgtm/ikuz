// On-screen UI for «1 € pro Sekunde»: bank app phone, chat messages from the unknown number, HUD timer, black title card.
// One look for the whole episode — always use these, never invent another phone/app design.
import {text} from '../core/style'
import {sin,cos,PI,max,min,clamp,smooth,mix,layer,LW,LH,light} from './kit'
export const INK='#211424',SLEEVE='#e0302a',SKIN='#f4d0ae'
export const eur=(n)=>(n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('de-DE')+' €'
// bank app (blue, white numbers; red when negative/limit). x,y = centre, w = screen width
export function phoneUI(c,x,y,w,rot,val,red=0,timer=''){
 const h=w*2.05;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-w/2-18,-h/2-18,w+36,h+36,w*.16);c.fillStyle='#14141c';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.12);c.clip()
 const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,red?'#ff3b4a':'#2f7bff');g.addColorStop(.55,red?'#b8102a':'#1747d8');g.addColorStop(1,red?'#5a0616':'#0a1f8a');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h)
 c.globalAlpha=.18;c.fillStyle='#fff';for(let k=0;k<5;k++){c.beginPath();c.arc(-w*.3+k*w*.2,-h*.1+k*h*.12,w*(.18+.04*k),0,2*PI);c.fill()}c.globalAlpha=1
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
 c.font='800 '+(w*.075)+'px Montserrat, sans-serif';c.fillText('KONTOSTAND',0,-h*.3)
 c.font='900 '+(w*.2)+'px Montserrat, sans-serif';c.fillText(val,0,-h*.12,w*.92)
 c.font='800 '+(w*.07)+'px Montserrat, sans-serif';c.globalAlpha=.85;c.fillText(red?'−1 € / Sekunde':'+1 € / Sekunde',0,0);c.globalAlpha=1
 if(timer){c.beginPath();c.roundRect(-w*.38,h*.12,w*.76,w*.22,w*.11);c.fillStyle=red?'#ffffff':'#ff3b4a';c.fill();c.fillStyle=red?'#b8102a':'#fff';c.font='900 '+(w*.11)+'px Montserrat, sans-serif';c.fillText(timer,0,h*.12+w*.11,w*.7)}
 c.restore();c.beginPath();c.roundRect(-w*.12,-h/2-6,w*.24,14,7);c.fillStyle='#14141c';c.fill();c.restore()}
// chat screen (messages from "Unbekannt"): msgs=[{s:'text',t0:time it pops in, me?:true}], t = global time
export function chatUI(c,x,y,w,rot,msgs,t,title='Unbekannt'){
 const h=w*2.05;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-w/2-18,-h/2-18,w+36,h+36,w*.16);c.fillStyle='#14141c';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.12);c.clip();c.fillStyle='#e9e4f2';c.fillRect(-w/2,-h/2,w,h)
 c.fillStyle='#3b2f5a';c.fillRect(-w/2,-h/2,w,h*.13);c.beginPath();c.arc(-w*.32,-h*.435,w*.07,0,2*PI);c.fillStyle='#8a80a8';c.fill()
 c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.font='800 '+(w*.075)+'px Montserrat, sans-serif';c.fillText(title,-w*.2,-h*.445);c.font='600 '+(w*.045)+'px Montserrat, sans-serif';c.globalAlpha=.7;c.fillText('+49 ••• •••••••',-w*.2,-h*.405);c.globalAlpha=1
 let yy=-h*.3
 for(const m of msgs){if(t<m.t0)continue;const a=smooth((t-m.t0)/.25),fs=w*.062;c.font='700 '+fs+'px Montserrat, sans-serif'
  const words=m.s.split(' '),lines:string[]=[];let cur='';for(const wd of words){const tr=cur?cur+' '+wd:wd;if(c.measureText(tr).width>w*.66){lines.push(cur);cur=wd}else cur=tr}lines.push(cur)
  const bh=lines.length*fs*1.25+fs*.8,bw=w*.76,bx=m.me?w*.42-bw:-w*.42
  c.save();c.globalAlpha=a;c.translate(0,(1-a)*30);c.beginPath();c.roundRect(bx,yy,bw,bh,fs*.6);c.fillStyle=m.me?'#c8f0c0':'#ffffff';c.fill();c.lineWidth=4;c.strokeStyle='#bdb5cc';c.stroke()
  c.fillStyle='#211424';c.textAlign='left';lines.forEach((l,i)=>c.fillText(l,bx+fs*.6,yy+fs*.9+i*fs*1.25));c.restore();yy+=bh+fs*.6}
 c.restore();c.restore()}
// phone close-up insert: Bruno's hand holds the phone from below; fn(c,x,y,w,rot) draws the screen (phoneUI / chatUI).
// bg = location kind for a blurred backdrop (or null → dark), dark = 0..1 darkness, glow = phone light colour (night)
export function phoneInsert(c,t,bg,dark,fn,glow=''){
 if(bg){c.save();c.filter='blur(16px)';c.drawImage(layer(bg,0,0),-600,-250,LW*1.25,LH*1.25);c.restore()}else{c.fillStyle='#0b0d1c';c.fillRect(0,0,1920,1080)}
 if(dark>0){c.fillStyle='rgba(4,6,26,'+dark+')';c.fillRect(0,0,1920,1080)}
 if(glow)light(c,960,540,900,glow,.55)
 const arm=(sx,sy,hx,hy,w)=>{const a=Math.atan2(hy-sy,hx-sx),L=Math.hypot(hx-sx,hy-sy);c.save();c.translate(sx,sy);c.rotate(a);c.beginPath();c.roundRect(-40,-w/2,L-60,w,30);c.fillStyle=SLEEVE;c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.restore()}
 const oval=(x,y,a,b,r)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);c.fillStyle=SKIN;c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()}
 arm(300,1400,880,880,230);oval(900,860,180,150,-.4)
 fn(c,960,520+8*sin(t*2),420,-.06+.01*sin(t*1.3))
 oval(760,760,75,128,.5)}
// HUD timer pill (top right): text like 'NOCH 00:07' — red under 10 s
export function hud(c,label,red=false,x=1600,y=150){const G:any=globalThis;c.save();if(G.__SHORT){x=G.__CX;y=95}c.translate(x,y);if(G.__SHORT)c.scale(.8,.8);c.rotate(-.02);c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.roundRect(-240,-70,480,140,30);c.fillStyle=red?'#ff3b4a':'#1747d8';c.fill();c.stroke()
 text(c,label,0,6,66,'#fff',10,'#130f1b',440);c.restore()}
// black title card (e.g. '3 TAGE VORHER'), fades in/out
export function card(c,t,t0,t1,s){if(t<t0||t>t1)return;const a=smooth((t-t0)/.25)*(1-smooth((t-t1+.3)/.3));c.save();c.globalAlpha=a;c.fillStyle='#000';c.fillRect(0,0,1920,1080);text(c,s,960,540,120,'#fff',0,'#000',1600);c.restore()}
