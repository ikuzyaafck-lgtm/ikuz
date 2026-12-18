// Segment V (yard, evening, grade 1): Bolzplatz kids, lamps switch on one by one → kids run home, Mama calls from the balcony,
// the whole yard hears it → Bruno on the low wall with Wurst (nostalgic) → Q3 → END RITUAL (Wuff! → "Sie sagt: Abonnieren!") → fade to black.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,floor,clamp,smooth,mix,kw,burst,qcard,grade} from '../kit'
import {shot,cam,wburst} from '../loc/fountain97'
import {LAMPS,YLAMP} from '../loc/yard97'
import '../loc/yard97'
export const lines=["evening","miss","q3","ritual"]
const BY=1440,BH=640,WH=185,WALL=1330,BX=2050,WX=1700,BTN=1470
const E=(w,n=1)=>T.w('evening',w,n)
function beats(S){
 const a=T.s('evening'),ke=E('keiner'),ha=E('Handy'),re=E('Regel'),la=E('Laternen'),an=E('angehen'),ma=E('Mama'),ru=E('ruft'),ga=E('ganze'),ab=E('Abendessen')
 const mi=T.s('miss'),q=T.s('q3'),qe=T.e('q3'),r=T.s('ritual'),abo=T.w('ritual','Abonnieren'),hu=T.w('ritual','Hundeserie')
 return {t0:S.t0,t1:S.t1,a,ke,ha,re,la,an,ma,ru,ga,ab,mi,q,qe,r,abo,hu,
  SH:[[S.t0,'yard97',1.0,1.06,1300,1420,880,880,3],[ke-.2,'yard97',1.7,1.75,1180,1320,1080,1070,7],[re-.2,'yard97',1.25,1.35,1500,1520,840,760,4],
   [an+.35,'yard97',1.0,1.0,1250,1200,880,880,3],[ma-.2,'yard97',1.9,2.0,520,520,690,680,7],[ga-.2,'yard97',1.05,1.1,1000,1060,800,810,3],
   [mi-.3,'yard97',1.6,1.9,1880,1890,1060,1040,6],[q-.2,'yard97',1.3,1.4,1850,1850,960,950,4],[r-1.6,'yard97',2.0,2.15,1790,1800,1050,1040,6]]}}
const lampOn=(t,B,i)=>t>B.la+.15+i*.35
const KIDS=[[800,1],[1020,2],[1240,3],[1440,5]]
function kidX(t,B,i){const [x0]=KIDS[i],run=t-B.an-.35;return x0+70*sin(t*1.3+i*2)-(run>0?run*(900+i*80):0)}
function lamps(c,t,B){for(let i=0;i<LAMPS.length;i++){const x=LAMPS[i],on=lampOn(t,B,i),f=on?smooth((t-B.la-.15-i*.35)/.12):0
 c.save();c.lineWidth=5;c.strokeStyle='#211424';c.beginPath();c.ellipse(x,YLAMP+12,32,20,0,0,7);c.fillStyle=on?'#fff3b0':'#8a8476';c.fill();c.stroke();c.restore()
 if(f>0){c.save();c.globalAlpha=f;const g=c.createRadialGradient(x,YLAMP+20,0,x,YLAMP+20,300);g.addColorStop(0,'#ffe9a0cc');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(x-300,YLAMP-280,600,600)
  c.beginPath();c.moveTo(x-30,YLAMP+30);c.lineTo(x+30,YLAMP+30);c.lineTo(x+230,1420);c.lineTo(x-230,1420);c.closePath();c.fillStyle='#ffe3a022';c.fill()
  c.beginPath();c.ellipse(x,1410,240,40,0,0,7);c.fillStyle='#ffe3a033';c.fill();c.restore()}}}
function ball(c,t,B){if(t>B.an+.35)return;const P=.85,k=floor(t/P),u=(t/P)%1,i0=k%4,i1=(k*3+1+(k%2))%4===i0?(i0+1)%4:(k*3+1+(k%2))%4
 const x=mix(kidX(t,B,i0)+30,kidX(t,B,i1)-30,u),y=1270-260*4*u*(1-u)
 c.save();c.translate(x,y);c.rotate(t*9);c.lineWidth=5;c.strokeStyle='#211424';c.beginPath();c.arc(0,0,24,0,7);c.fillStyle='#fff';c.fill();c.stroke()
 c.fillStyle='#211424';for(let j=0;j<5;j++){c.beginPath();c.arc(14*cos(j*1.26),14*sin(j*1.26),5,0,7);c.fill()}c.restore()}
function wall(c){c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 c.beginPath();c.rect(1300,WALL+18,1260,BY+40-WALL);c.fillStyle='#b8705a';c.fill();c.stroke()
 for(let r=0;r<3;r++)for(let k=0;k<13;k++){c.beginPath();c.rect(1300+((k+(r%2)*.5)*95)%1235,WALL+28+r*44,95,44);c.lineWidth=3;c.strokeStyle='#7a3f3a88';c.stroke()}
 c.beginPath();c.roundRect(1280,WALL,1300,30,8);c.fillStyle='#d9a088';c.fill();c.lineWidth=7;c.strokeStyle='#211424';c.stroke();c.restore()}
function sitting(c,t,face,pose='idle',listen=0,flip=false){   // Bruno sits on the low wall: body clipped at the ledge, wall drawn over
 c.save();c.beginPath();c.rect(0,0,4000,WALL+16);c.clip();bruno(c,BX,WALL+.2*BH,BH,t,{pose,face,listen,flip});c.restore()}
function button(c,t,B){const a=t-B.abo;if(a<0)return;const s=smooth(a/.25)*(1+.15*Math.exp(-a*7)*sin(a*30)),pr=t>B.abo+.45&&t<B.abo+.75?10:0
 c.save();c.translate(BTN,WALL+4);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 c.beginPath();c.roundRect(-120,-40,240,44,10);c.fillStyle='#3a3d48';c.fill();c.stroke()
 c.beginPath();c.roundRect(-110,-96+pr,220,64,22);c.fillStyle=t>B.abo+.45?'#ff3b3b':'#e0302a';c.fill();c.stroke()
 text(c,'ABONNIEREN',0,-64+pr,30,'#fff',0,'#211424',190);c.restore()
 if(t>B.abo+.45){const g=t-B.abo-.45;for(let j=0;j<8;j++){const an=j*PI/4,r=60+g*260;c.save();c.globalAlpha=clamp(1-g);c.fillStyle=j%2?'#ffd21e':'#fff';c.beginPath();c.arc(BTN+r*cos(an),WALL-60+r*sin(an)*.6,9,0,7);c.fill();c.restore()}}}
function yard(c,t,B){
 lamps(c,t,B)
 // kids on the Bolzplatz (until the lamps are on, then they run home to the left)
 for(let i=0;i<4;i++){const x=kidX(t,B,i);if(x<560)continue;c.save();c.globalAlpha=clamp((x-560)/120);shadow(c,x,1295,70);extra(c,x,1295,360,t,KIDS[i][1]);c.restore()}
 ball(c,t,B)
 // Mama on the balcony (door glows), railing in front of her
 if(t>B.ma-.3&&t<B.mi){const u=smooth((t-B.ma+.3)/.4);c.save();c.beginPath();c.rect(80,0,480,762);c.clip();extra(c,mix(375,330,u),760+(1-u)*60,420,t,0);c.restore()}
 c.save();c.lineWidth=7;c.strokeStyle='#211424';c.beginPath();c.rect(100,640,440,24);c.fillStyle='#c47a5a';c.fill();c.stroke();for(let k=0;k<12;k++){c.beginPath();c.moveTo(118+k*37,664);c.lineTo(118+k*37,760);c.lineWidth=5;c.stroke()}c.restore()
 // neighbours look out of their windows when the whole yard hears it
 if(t>B.ga&&t<B.mi)for(const [wx,wy,i,d] of [[80,390,4,0],[300,390,3,.25]] as any){const u=smooth((t-B.ga-d)/.35);c.save();c.beginPath();c.rect(wx,wy,150,170);c.clip();extra(c,wx+75,wy+400+(1-u)*260,430,t,i);c.restore()}
 // Bruno + Wurst: walk in at the start, then sit on the low wall
 const sat=t>B.ke-.2
 if(!sat){const u=smooth((t-B.t0)/2.2),x=mix(2750,BX,u);wall(c);shadow(c,x-330,BY+40,90);wurst(c,x-330,BY+40,WH,t,{pose:u<.98?'walk':'idle',face:'happy',flip:true});shadow(c,x,BY+40,150);bruno(c,x,BY+40,BH,t,{pose:u<.98?'walk':'idle',face:'smile',flip:true});return}
 const rit=t>B.r-1.35, bark=t>B.r-1.3&&t<B.r-.55
 const face=t<B.ma?'smile':t<B.mi?(t>B.ab?'grin':'surprised'):t<B.q?'smile':t<B.r-1.3?'curious':t<B.abo?'curious':t<B.hu?'surprised':'laugh'
 sitting(c,t,face,rit&&t<B.hu?'listen':'idle',rit?.55*smooth((t-B.r+1.3)/.4):0,rit)
 wall(c)
 const press=t>B.abo+.3&&t<B.abo+.8, wflip=t>B.abo+.1&&t<B.hu+.6
 wurst(c,WX-(press?40:0),WALL+6,WH,t,{pose:bark?'bark':'idle',face:bark?'bark':t<B.mi?'happy':t<B.r-1.35?'sleepy':press?'proud':'happy',flip:wflip,tilt:press?-.25:0})
 button(c,t,B)
 if(bark)burst(c,WX-150,WALL-300,.34,'WUFF!',t-B.r+1.3)
}
export function draw(c,t,S){
 const B=beats(S),{s,u}=shot(B.SH,t)
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 const v=cam(c,s,u)
 grade(c,1,.85)
 v.mid(()=>yard(c,t,B))
 v.front()
 grade(c,1,.3)
 kw(c,t,B.ha,B.ha+1.6,'0 HANDYS',960,250,150,'#fff')
 if(t>B.ru&&t<B.ga-.1)wburst(c,1350,300,.55,'ABENDESSEN!',t-B.ru)
 if(t>B.ab&&t<B.mi-.2)wburst(c,1100,260,.55,'FISCHSTÄBCHEN!',t-B.ab,2.1)
 qcard(c,t,B.q,B.qe+2.2,'Was würdest du aus den','Neunzigern zurückholen?')
 const f=smooth((t-(B.t1-1.6))/1.5);if(f>0){c.fillStyle='rgba(0,0,0,'+f+')';c.fillRect(0,0,1920,1080)}
}
export const sfx=():any[]=>{
 const B=beats({t0:T.s('evening')-2.2,t1:T.end}),o:any[]=[]
 for(let k=0;k<5;k++)o.push([B.t0+k*.42,'step',.3,.4])
 o.push([B.t0,'kids',.4],[B.ke,'kids',.3],[B.t0+.3,'ball',.4],[B.t0+1.15,'ball',.4],[B.ke+.3,'ball',.5],[B.ke+1.1,'ball',.5])
 for(const sh of B.SH.slice(1))o.push([sh[0],'whoosh',.3])
 o.push([B.ha,'pop',.5])
 for(let i=0;i<4;i++)o.push([B.la+.15+i*.35,'click',.5,-.6+i*.4])
 for(let k=0;k<6;k++)o.push([B.an+.4+k*.18,'step',.3,-.5])
 o.push([B.ma-.3,'door',.4,-.6],[B.ru,'pop',.6,-.4],[B.ga,'door',.3,-.6],[B.ab,'pop',.6])
 o.push([B.r-1.3,'bark',.8,.3],[B.abo,'boing',.5,.4],[B.abo+.45,'button',.7,.4],[B.abo+.5,'sparkle',.5,.4],[B.hu+.2,'bark',.4,.3])
 return o}
