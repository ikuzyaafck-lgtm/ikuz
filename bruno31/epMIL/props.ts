// epMIL props (episode-only, flat ART style with ink outline). Characters still come only from core.
const INK='#211424',F='Montserrat, sans-serif'
const {sin,cos,PI,max,min}=Math
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
// close-up insert: two hands reaching for a handshake. g 0..1 = gap closing (1 = touching). Screen space 1920×1080.
export function handsInsert(c,g,t){
 const gap=520*(1-g)+10
 // left: Bruno navy sleeve + white cuff + skin hand ; right: partner grey sleeve
 const arm=(dir,sleeve,cuff,skin,yy)=>{c.save();c.translate(960-dir*(gap/2),yy);c.scale(dir,1)
  c.lineJoin='round';R(c,-1300,-110,1080,220,sleeve,9,40);R(c,-260,-104,70,208,cuff,8,14)
  c.beginPath();c.moveTo(-200,-80);c.quadraticCurveTo(-60,-110,40,-70);c.quadraticCurveTo(120,-50,150,-20);c.quadraticCurveTo(170,10,120,20);c.lineTo(40,10)
  c.quadraticCurveTo(70,60,30,90);c.quadraticCurveTo(-60,110,-200,85);c.closePath();c.fillStyle=skin;c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  c.beginPath();c.moveTo(-40,-60);c.quadraticCurveTo(10,-40,-10,-10);c.lineWidth=6;c.stroke()   // thumb crease
  c.restore()}
 arm(-1,'#2c2c38','#f4f4f8','#f2cfae',560+6*sin(t*3))
 arm(1,'#27355a','#f4f4f8','#f4d0ae',540+6*sin(t*3+1))
 if(g>.96){c.save();c.globalAlpha=(g-.96)/.04;for(let k=0;k<8;k++){const a=k/8*2*PI;c.strokeStyle='#ffd34a';c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(960+cos(a)*190,550+sin(a)*190);c.lineTo(960+cos(a)*260,550+sin(a)*260);c.stroke()}c.restore()}
}
// glass bottle (Pfand), centre bottom at (x,y), height h
export function bottle(c,x,y,h,rot=0,col='#7fd98a'){c.save();c.translate(x,y);c.rotate(rot);const w=h*.32
 c.beginPath();c.moveTo(-w/2,0);c.lineTo(-w/2,-h*.6);c.quadraticCurveTo(-w/2,-h*.72,-w*.18,-h*.8);c.lineTo(-w*.18,-h);c.lineTo(w*.18,-h);c.lineTo(w*.18,-h*.8);c.quadraticCurveTo(w/2,-h*.72,w/2,-h*.6);c.lineTo(w/2,0);c.closePath()
 c.fillStyle=col;c.globalAlpha=.92;c.fill();c.globalAlpha=1;c.lineWidth=max(3,h*.05);c.strokeStyle=INK;c.stroke()
 c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-w*.3,-h*.55,w*.14,h*.45);R(c,-w/2,-h*.45,w,h*.2,'#fff3c0',max(2,h*.03));c.restore()}
// bottle-return reward pop: "+0,25 €" floating up, u 0..1
export function plus(c,x,y,s,u,txt='+0,25 €',col='#7cf03a'){if(u<0||u>1)return;c.save();c.globalAlpha=u<.7?1:1-(u-.7)/.3;c.translate(x,y-u*120);c.scale(1+.2*sin(min(1,u*3)*PI),1+.2*sin(min(1,u*3)*PI))
 c.font='900 italic '+s+'px '+F;c.textAlign='center';c.lineJoin='round';c.lineWidth=s*.25;c.strokeStyle='#0b0710';c.strokeText(txt,0,0);c.fillStyle=col;c.fillText(txt,0,0);c.restore()}
// table lamp being repaired: on 0..1
export function lampProp(c,x,y,h,on){c.save();c.translate(x,y)
 R(c,-h*.28,-h*.08,h*.56,h*.08,'#7a5a3a',6,6);R(c,-h*.04,-h*.6,h*.08,h*.54,'#c9a66b',6,4)
 c.beginPath();c.moveTo(-h*.34,-h*.58);c.lineTo(h*.34,-h*.58);c.lineTo(h*.2,-h);c.lineTo(-h*.2,-h);c.closePath();c.fillStyle=on>0?'#ffe9a0':'#d8c9a8';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 if(on>0){c.globalCompositeOperation='lighter';c.globalAlpha=on;const g=c.createRadialGradient(0,-h*.7,0,0,-h*.7,h*1.1);g.addColorStop(0,'#fff2b0cc');g.addColorStop(1,'#ffb03a00');c.fillStyle=g;c.fillRect(-h*1.2,-h*1.8,h*2.4,h*2.4)}
 c.restore()}
// soup bowl with steam
export function bowl(c,x,y,w,t){c.save();c.translate(x,y)
 c.beginPath();c.moveTo(-w/2,-w*.12);c.quadraticCurveTo(-w*.45,w*.32,0,w*.34);c.quadraticCurveTo(w*.45,w*.32,w/2,-w*.12);c.closePath();c.fillStyle='#f4f1ea';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 O(c,0,-w*.12,w/2,w*.1,'#e39a3a',5)
 c.globalAlpha=.6;c.strokeStyle='#ffffff';c.lineWidth=w*.05;c.lineCap='round';for(let k=0;k<3;k++){const xx=(k-1)*w*.22;c.beginPath();for(let i=0;i<12;i++){const yy=-w*.2-i*w*.06;c.lineTo(xx+sin(t*4+i*.7+k)*w*.05,yy)}c.stroke()}
 c.restore()}
// currywurst cart "WURST" (s = scale, 1 ≈ 560 px wide); centre bottom (x,y)
export function wurstCart(c,x,y,s,t,smoke=1){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 O(c,-180,-40,44,44,'#2a2a34',7);O(c,180,-40,44,44,'#2a2a34',7);O(c,-180,-40,16,16,'#9aa3ad',5);O(c,180,-40,16,16,'#9aa3ad',5)
 R(c,-270,-300,540,240,'#ffcf3f',8,18);R(c,-250,-280,500,60,'#e5302a',6,10)
 c.font='900 italic 52px '+F;c.textAlign='center';c.textBaseline='middle';c.lineWidth=10;c.strokeStyle=INK;c.strokeText('WURST',0,-248);c.fillStyle='#fff';c.fillText('WURST',0,-248)
 R(c,-240,-200,480,120,'#fff8e9',6,10);for(let k=0;k<4;k++){R(c,-200+k*105,-175,80,26,'#c4561e',5,12)} // sausages on the grill
 // awning stripes
 for(let k=0;k<8;k++){c.beginPath();c.moveTo(-290+k*72.5,-420);c.lineTo(-290+(k+1)*72.5,-420);c.lineTo(-290+(k+1)*72.5,-360);c.quadraticCurveTo(-290+(k+.5)*72.5,-330,-290+k*72.5,-360);c.closePath();c.fillStyle=k%2?'#fff':'#e5302a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
 R(c,-262,-362,12,64,'#9aa3ad',5);R(c,250,-362,12,64,'#9aa3ad',5)
 if(smoke>0){c.globalAlpha=.5*smoke;for(let k=0;k<6;k++){const u=((t*.5+k/6)%1);O(c,-80+k*30+sin(t*2+k)*20,-220-u*300,22+u*40,18+u*34,'#f2eef0',0)}c.globalAlpha=1}
 c.restore()}
// ivory German taxi, side view, centre bottom (x,y), s 1 ≈ 760 px long, dir 1 = facing right
export function taxi(c,x,y,s,dir=1,t=0,brake=0){c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round'
 c.beginPath();c.moveTo(-380,-60);c.lineTo(-380,-170);c.quadraticCurveTo(-360,-200,-300,-205);c.lineTo(-200,-210);c.lineTo(-130,-300);c.quadraticCurveTo(-110,-318,-60,-320);c.lineTo(130,-320);c.quadraticCurveTo(170,-318,200,-290);c.lineTo(270,-210);c.lineTo(350,-200);c.quadraticCurveTo(385,-190,385,-150);c.lineTo(385,-60);c.closePath()
 c.fillStyle='#f3e6c2';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.moveTo(-180,-212);c.lineTo(-118,-292);c.lineTo(-10,-292);c.lineTo(-10,-212);c.closePath();c.fillStyle='#9fd4ef';c.fill();c.stroke()
 c.beginPath();c.moveTo(10,-212);c.lineTo(10,-292);c.lineTo(125,-292);c.quadraticCurveTo(150,-290,170,-270);c.lineTo(230,-212);c.closePath();c.fillStyle='#9fd4ef';c.fill();c.stroke()
 R(c,-60,-362,130,42,'#ffd21e',6,8);c.font='900 28px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText('TAXI',5,-340)
 R(c,360,-150,26,30,'#fff3a0',4,6);R(c,-382,-150,20,34,brake>0?'#ff2a2a':'#c43a3a',4,6)
 for(const wx of [-240,250]){O(c,wx,-60,66,66,'#25252d',8);O(c,wx,-60,30,30,'#c9ced6',5);c.save();c.translate(wx,-60);c.rotate(t*8);c.strokeStyle=INK;c.lineWidth=5;for(let k=0;k<3;k++){c.rotate(2.09);c.beginPath();c.moveTo(0,0);c.lineTo(26,0);c.stroke()}c.restore()}
 c.restore()}
// rain streaks over the screen, a 0..1
export function rain(c,t,a,W=1920,H=1080){if(a<=0)return;c.save();c.globalAlpha=.55*a;c.strokeStyle='#cfe3ff';c.lineWidth=3;c.lineCap='round'
 for(let k=0;k<160;k++){const x=((k*137.5+t*900)%(W+300))-150,y=((k*91.7+t*2300)%(H+200))-100;c.beginPath();c.moveTo(x,y);c.lineTo(x-26,y+70);c.stroke()}c.restore()}
// lightning bolt + sky flash; u 0..1 over a strike
export function lightning(c,u,x0=1300,W=1920,H=1080){if(u<0||u>1)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-u)*.6;c.fillStyle='#dfe8ff';c.fillRect(0,0,W,H)
 c.globalAlpha=1-u;c.strokeStyle='#ffffff';c.lineWidth=12;c.lineJoin='round';c.beginPath();let x=x0,y=0;c.moveTo(x,y);for(let k=0;k<7;k++){x+=((k*37)%2?1:-1)*(40+k*9);y+=70;c.lineTo(x,y)}c.stroke();c.restore()}
// little dust puffs/particles flying off a brushed suit: centre (x,y), u 0..1
export function dust(c,x,y,s,u){if(u<0||u>1)return;c.save();for(let k=0;k<14;k++){const a=-PI/2+(k-7)*.22,d=u*s*(1.2+(k%3)*.5);c.globalAlpha=(1-u)*.8;O(c,x+cos(a)*d+(k%4-2)*s*.15,y+sin(a)*d*.6+u*s*.6,s*(.08+.05*(k%3))*(1+u),s*(.07+.04*(k%3))*(1+u),k%2?'#d8ccb8':'#bfae94',0)}c.restore()}
// drool drops (dog lick): u 0..1
export function drool(c,x,y,s,u){c.save();c.globalAlpha=.9;for(let k=0;k<5;k++){const yy=y+((u*2+k*.23)%1)*s*.8;O(c,x+(k-2)*s*.12,yy,s*.035,s*.055,'#bfefff',3)}c.restore()}
// speed lines
export function speed(c,x,y,len,n=4,a=.7){c.save();c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=10;for(let k=0;k<n;k++){c.globalAlpha=a-k*.12;c.beginPath();c.moveTo(x,y+k*60);c.lineTo(x-len,y+k*60);c.stroke()}c.restore()}
