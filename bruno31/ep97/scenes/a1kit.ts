// helpers for segments B–F (home morning). Props + inserts only — characters always come from core.
import {sin,cos,PI,clamp,smooth,mix,kw} from '../kit'
export const INK='#211424',SKIN='#f4d0ae',SLEEVE='#e0302a'
// shot list: rows [t0,kind,Z0,Z1,fx0,fx1,fy0,fy1,blur] (global t0, sorted) → current shot with eased params
export function shot(t,rows,t1){
 let j=0;for(let i=0;i<rows.length;i++)if(t>=rows[i][0])j=i
 const [a,kind,Z0,Z1,fx0,fx1,fy0,fy1,bl]=rows[j],b=j+1<rows.length?rows[j+1][0]:t1,e=smooth(clamp((t-a)/(b-a)))
 return {j,kind,Z:mix(Z0,Z1,e),fx:mix(fx0,fx1,e),fy:mix(fy0,fy1,e),bl:bl??4,a,b,e,age:t-a}
}
export const cuts=(rows)=>rows.slice(1).map(r=>[r[0],'whoosh',.35])
// walk from x0→x1 between t0,t1; returns [x, moving]
export function walk(t,t0,t1,x0,x1){const u=clamp((t-t0)/(t1-t0));return [mix(x0,x1,smooth(u)),u>0&&u<1] as [number,boolean]}
// insert hand: red sleeve from off-screen + skin hand, index finger extended toward (x,y). ang = direction the finger points
export function hand(c,x,y,ang,s=1,press=0){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.moveTo(-1300,-170);c.lineTo(-360,-150);c.lineTo(-360,170);c.lineTo(-1300,200);c.closePath();c.fillStyle=SLEEVE;c.fill();c.stroke()
 c.beginPath();c.roundRect(-400,-185,80,370,30);c.fillStyle='#b82420';c.fill();c.stroke()
 c.beginPath();c.ellipse(-210,10,150,135,0,0,2*PI);c.fillStyle=SKIN;c.fill();c.stroke()
 c.beginPath();c.roundRect(-110-press*20,-55,130,58,29);c.fillStyle=SKIN;c.fill();c.stroke()       // index finger
 c.beginPath();c.ellipse(-160,95,90,48,.3,0,2*PI);c.fillStyle=SKIN;c.fill();c.stroke()              // curled fingers
 c.beginPath();c.ellipse(-200,-110,80,42,-.4,0,2*PI);c.fillStyle=SKIN;c.fill();c.stroke()          // thumb
 c.restore()}
// key word that gets crossed out in red shortly after popping in
export function strike(c,t,t0,t1,s,x,y,n){
 if(t<t0||t>t1)return;kw(c,t,t0,t1,s,x,y,n)
 const u=smooth((t-t0-.35)/.25),a=1-smooth((t-t1+.25)/.25),w=s.length*n*.36
 if(u>0){c.save();c.globalAlpha=a;c.lineCap='round';c.lineWidth=n*.16;c.strokeStyle='#130f1b';c.beginPath();c.moveTo(x-w,y+n*.1);c.lineTo(x-w+2*w*u,y-n*.1);c.stroke()
  c.lineWidth=n*.09;c.strokeStyle='#ff3b3b';c.stroke();c.restore()}}
// curly phone cable between two points (sag + coils)
export function curl(c,x0,y0,x1,y1,sag=120,n=26){
 c.save();c.lineWidth=6;c.strokeStyle='#211424';c.lineCap='round';c.beginPath()
 for(let i=0;i<=n*8;i++){const u=i/(n*8),x=mix(x0,x1,u),y=mix(y0,y1,u)+sag*4*u*(1-u),a=u*n*2*PI;c.lineTo(x+14*cos(a),y+14*sin(a))}
 c.stroke();c.lineWidth=3;c.strokeStyle='#f2ecdc';c.stroke();c.restore()}
// classic handset (body along +x), centre at (x,y)
export function handset(c,x,y,rot=0,s=1,col='#f2ecdc'){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineWidth=7;c.strokeStyle=INK;c.lineJoin='round'
 c.beginPath();c.moveTo(-90,-14);c.quadraticCurveTo(0,-34,90,-14);c.lineTo(90,10);c.quadraticCurveTo(0,-8,-90,10);c.closePath();c.fillStyle=col;c.fill();c.stroke()
 for(const k of [-1,1]){c.beginPath();c.ellipse(k*92,4,30,22,0,0,2*PI);c.fillStyle=col;c.fill();c.stroke()}
 c.restore()}
export function heart(c,x,y,s,f='#ff4f7a',w=6){
 c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-60,-10,-40,-60,0,-30);c.bezierCurveTo(40,-60,60,-10,0,30);c.closePath()
 c.fillStyle=f;c.fill();c.lineWidth=w/s;c.strokeStyle=INK;c.stroke();c.restore()}
// little helper: blinking (for VCR / radio display)
export const blink=(t,f=1.6)=>(t*f)%1<.55
// handwriting look: italic letters with a tiny deterministic wobble (ballpoint blue)
export function scrawl(c,s,x,y,n,col='#2a3fa8'){
 c.save();c.font='italic 700 '+n+'px Montserrat, sans-serif';c.textBaseline='middle';c.fillStyle=col
 const W=c.measureText(s).width;let px=x-W/2
 for(let i=0;i<s.length;i++){const ch=s[i],cw=c.measureText(ch).width;c.save();c.translate(px,y+n*.06*sin(i*2.3));c.rotate(.06*sin(i*1.7));c.fillText(ch,0,0);c.restore();px+=cw*.98}
 c.restore()}
// blurred location backdrop for full-screen inserts
import {layer,LW,LH} from '../kit'
export function insertBg(c,kind,ox=-700,oy=-150,dim=.25){
 c.save();c.filter='blur(14px)';c.drawImage(layer(kind,0,0),ox,oy,LW*1.25,LH*1.25);c.drawImage(layer(kind,1,0),ox,oy,LW*1.25,LH*1.25);c.restore()
 c.fillStyle='rgba(40,20,40,'+dim+')';c.fillRect(0,0,1920,1080)}
