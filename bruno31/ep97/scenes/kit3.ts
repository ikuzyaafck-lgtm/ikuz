// helpers for segments K L M N (agent 3): shot picker, held props, insert close-ups (hand = Bruno's sleeve/skin).
import {LW,LH,sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,layer,view,pen} from '../kit'
export const SLEEVE='#e0302a',SKIN='#f4d0ae',INK='#211424'
// shots: [[start,kind,Z0,Z1,fx0,fx1,fy,blur],...] → current shot + eased progress
export function pick(t,SH,t1){let j=0;for(let i=0;i<SH.length;i++)if(SH[i][0]<=t)j=i
 const s=SH[j],b=j+1<SH.length?SH[j+1][0]:t1;return {j,s,u:clamp((t-s[0])/max(.01,b-s[0])),e:smooth((t-s[0])/max(.01,b-s[0])),a:s[0],b}}
export function cam(c,s,e,dx=0,dy=0){return view(c,s[1],mix(s[2],s[3],e),mix(s[4],s[5],e)+dx,s[6]+dy,s[7])}
// Bruno's main hand in pose 'point' (arm straight forward) / 'idle'
export function handPt(x,y,h,flip){const k=h/1156,d=flip?-1:1;return [x+372*d*k,y-690*k]}
export function handIdle(x,y,h,flip){const k=h/1156,d=flip?-1:1;return [x+150*d*k,y-415*k]}
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
// small props (scale s=1 ≈ 90 px wide)
export function walkman(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 R(c,-48,-34,96,68,'#ffcf3f',5,10);R(c,-36,-24,72,40,'#2a2238',4,6);O(c,-16,-4,8,8,'#fffaf0',3);O(c,16,-4,8,8,'#fffaf0',3);R(c,-40,-44,30,12,'#3ad0ff',3,3);R(c,-4,-44,24,12,'#e53b3b',3,3)
 c.strokeStyle='#ff8a3d';c.lineWidth=4;c.beginPath();c.moveTo(40,-34);c.quadraticCurveTo(70,-90,40,-140);c.stroke();c.restore()}
export function discman(c,x,y,s,t,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);O(c,0,0,52,52,'#cfd3dc',5);O(c,0,0,30,30,'#9fdcff',4);c.save();c.rotate(t*20);c.strokeStyle='#ff4fa3';c.lineWidth=4;c.beginPath();c.arc(0,0,18,0,1.2);c.stroke();c.restore();O(c,0,0,6,6,'#fffaf0',3);c.restore()}
export function pencilCas(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);R(c,-46,-30,92,60,'#fffaf0',5,6);R(c,-30,-12,60,22,'#2a2238',3,4);O(c,-16,0,7,7,'#fffaf0',2);O(c,16,0,7,7,'#fffaf0',2)
 const a=t*9;c.save();c.translate(-16,0);c.rotate(-.9+.25*sin(a));c.lineWidth=4;R(c,-6,-90,12,90,'#ffcf3f',4,2);R(c,-6,-100,12,14,'#ff8fa0',3,3);c.restore();c.restore()}
// insert background: heavily blurred location far layer + soft tint
export function insertBG(c,kind,ox=0,oy=0,tint='rgba(40,20,40,.22)'){
 c.save();c.filter='blur(16px)';c.drawImage(layer(kind,0,0),-600+ox,-250+oy,LW*1.25,LH*1.25);c.restore();c.fillStyle=tint;c.fillRect(0,0,1920,1080)}
// Bruno's arm into frame: sleeve from (sx,sy) to the hand at (hx,hy)
export function arm(c,sx,sy,hx,hy,w=150){const a=Math.atan2(hy-sy,hx-sx),L=Math.hypot(hx-sx,hy-sy)
 c.save();c.translate(sx,sy);c.rotate(a);c.lineJoin='round';R(c,-40,-w/2,L-60,w,SLEEVE,12,30);c.restore()}
export function palm(c,x,y,r=120,rot=0){O(c,x,y,r*1.2,r,SKIN,12,rot)}
export function thumb(c,x,y,rot=.5,s=1){O(c,x,y,58*s,98*s,SKIN,12,rot)}
export function finger(c,x,y,rot=0,s=1){c.save();c.translate(x,y);c.rotate(rot);R(c,-40*s,-170*s,80*s,200*s,SKIN,12,40*s);c.restore()}
// big walkman insert (screen space): spin = reel angle, wob = warble 0..1, ff = fast-forward button down, bat = battery blink
export function bigWalkman(c,x,y,s,spin,o:any={}){
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 if(o.wob){c.translate(0,14*o.wob*sin(spin*3));c.rotate(.03*o.wob*sin(spin*2))}
 R(c,-380,-250,760,500,'#ffcf3f',12,60);R(c,-380,120,760,130,'#3ad0ff',12,[0,0,60,60] as any)
 // top buttons
 const btn=[['◀◀','#5f6370'],['▶','#7cdd59'],['▶▶','#5f6370'],['■','#e53b3b']]
 btn.forEach(([g,f],i)=>{const down=(o.ff&&i===2)||(o.play&&i===1);R(c,-300+i*150,-300+(down?22:0),120,60+(down?-22:0),f,10,14);c.font='900 34px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(g,-240+i*150,-268+(down?11:0))})
 // window + cassette
 R(c,-300,-190,600,290,'#2a2238',10,26)
 R(c,-270,-170,540,250,'#fffaf0',8,16);R(c,-250,-160,500,70,o.label||'#ff4f7a',6,10)
 c.font='900 40px "Comic Sans MS", Montserrat, sans-serif';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText('MIX 97 ♥',0,-124)
 R(c,-170,-70,340,110,'#3b2a2a',7,40)
 const reel=(cx,r,a)=>{O(c,cx,-15,r,r,'#5a3a2a',6);O(c,cx,-15,34,34,'#fffaf0',6);c.save();c.translate(cx,-15);c.rotate(a);c.lineWidth=8;c.strokeStyle=INK;for(let k=0;k<6;k++){c.rotate(PI/3);c.beginPath();c.moveTo(0,-14);c.lineTo(0,-28);c.stroke()}c.restore()}
 reel(-90,o.left??46,spin);reel(90,o.right??30,spin*1.1)
 // battery indicator
 if(o.bat){const on=sin(spin*4)>0;R(c,200,160,110,50,on?'#e53b3b':'#5a2020',8,8);R(c,310,175,12,20,'#5f6370',5);R(c,210,170,18,30,'#ffe14d',0)}
 c.font='900 46px Montserrat, sans-serif';c.fillStyle='#fff';c.textAlign='left';c.fillText('AUTO-REVERSE',-330,190)
 c.restore()}
// hand holding something big from below-left (draw BEFORE the prop for the palm, thumb after)
export function holdHand(c,x,y,s=1){arm(c,x-640*s,y+560*s,x-80*s,y+120*s,220*s);palm(c,x-60*s,y+120*s,150*s,-.4)}
// glitch: copy the frame shifted (CD skip / tape jump)
export function glitch(c,k,f){if(k<=0)return;const dx=(f%2?1:-1)*40*k,dy=((f*7)%5-2)*16*k
 c.save();c.globalAlpha=.55;c.drawImage(c.canvas,0,0,c.canvas.width,c.canvas.height,dx,dy,1920,1080);c.restore()
 c.save();c.globalCompositeOperation='screen';c.fillStyle='rgba(255,80,160,'+(.18*k)+')';c.fillRect(0,((f*131)%1080),1920,60*k+10);c.restore()}
