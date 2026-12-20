// P1 (0 → 56.3 s): hook (office vs bridge), the deal + flash, wake-up under the bridge, the note (50 Tage / 1 Million),
// Tag 1 at the Bahnhof (ignored, stomach growl, smirk), Pfand montage (0,25 € → 10 €), back yard: the hungry dachshund → Wurst,
// question 1 (10 € note) + 1 s music push-in. Locations: officeMIL, bridgeMIL, bridgeWideMIL, bahnhofMIL (new), pfandMIL, yardMIL (new).
import {T} from '../T'
import {wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw,burst} from '../kit'
import {lookBg,lookChars} from '../look'
import {brunoFit} from '../outfit'
import {crowdP,boss} from '../people'
import {handsInsert,bottle,plus,dust,drool,speed} from '../props'
import {flash,shake} from '../hud'
import * as OF from '../loc/officeMIL'
import * as BR from '../loc/bridgeMIL'
import * as PF from '../loc/pfandMIL'
import * as BA from '../loc/bahnhofMIL'
import * as YA from '../loc/yardMIL'
const E=smooth,INK='#211424',F='Montserrat, sans-serif'
const w=(s,a=0,n=1)=>T.w(s,a,n)
// ---------- helpers
type Cam=[number,number,number]
const lerpCam=(a:Cam,b:Cam,u:number):Cam=>{const k=E(u);return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function shot(c,kind,cm:Cam,L,mid,o:any={}){const v=view2(c,kind,cm[0],cm[1],cm[2],o.blur||0);lookBg(c,L);if(o.far)v.far(()=>o.far(v));v.mid(()=>mid(v));v.front();lookChars(c,L);return v}
// Bruno lying on the cardboard bed (trailer pose): head at x≈BED.x-160, face centre y≈BED.y-48
function lying(c,t,face,fit='dirty',k=1,x=BR.BED.x+330,y=BR.BED.y-48,h=600){c.save();c.translate(x,y);c.rotate(-PI/2);brunoFit(c,0,0,h,t,{pose:'idle',face},fit,k);c.restore()}
// Bruno sitting on the floor: body sunk, legs clipped under the floor line, blanket bundle on the lap
function sitting(c,x,y,h,t,o,k=1,blanket='#5f6a58'){c.save();c.beginPath();c.rect(x-h,y-h*1.4,h*2,h*1.4-h*.02);c.clip();brunoFit(c,x,y+h*.2,h,t,o,'dirty',k);c.restore()
 c.save();c.lineJoin='round';c.lineWidth=Math.max(3,h*.011);c.strokeStyle=INK
 c.beginPath();c.moveTo(x-h*.3,y);c.quadraticCurveTo(x-h*.32,y-h*.1,x-h*.16,y-h*.1);c.quadraticCurveTo(x,y-h*.05,x+h*.16,y-h*.1);c.quadraticCurveTo(x+h*.33,y-h*.1,x+h*.3,y);c.closePath()
 c.fillStyle=blanket;c.fill();c.stroke();c.setLineDash([h*.015,h*.012]);c.strokeStyle='#d8d0b8';c.lineWidth=h*.005;c.beginPath();c.moveTo(x-h*.22,y-h*.05);c.quadraticCurveTo(x,y-h*.01,x+h*.22,y-h*.05);c.stroke();c.restore()}
// paper cup with a few coins (none today)
function cup(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.beginPath();c.moveTo(-34,-90);c.lineTo(34,-90);c.lineTo(26,0);c.lineTo(-26,0);c.closePath();c.fillStyle='#fffaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.fillStyle='#c4561e';c.fillRect(-30,-62,60,16);c.beginPath();c.ellipse(0,-90,34,8,0,0,7);c.fillStyle='#3a2a20';c.fill();c.stroke();c.restore()}
// cardboard sign
function sign(c,x,y,s,txt='HABE HUNGER · DANKE'){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.08);c.beginPath();c.rect(-150,-110,300,110);c.fillStyle='#c9a06a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.font='italic 900 30px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3a2414';const [a,b]=txt.split(' · ');c.fillText(a,0,-72);c.fillText(b,0,-34);c.restore()}
// handwritten note on paper (screen or layer space); lines appear write-on with progress p[i] 0..1
function note(c,x,y,W,rot,L:string[],p:number[],cols:string[]){const H=W*.72;c.save();c.translate(x,y);c.rotate(rot)
 c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-W/2+14,-H/2+18,W,H)
 c.beginPath();c.moveTo(-W/2,-H/2);c.lineTo(W/2,-H/2+6);c.lineTo(W/2-6,H/2);c.lineTo(-W/2+8,H/2-4);c.closePath();c.fillStyle='#fbf6e6';c.fill();c.lineWidth=W*.008;c.strokeStyle=INK;c.stroke()
 c.strokeStyle='#a8c8e8';c.lineWidth=W*.003;for(let k=1;k<9;k++){c.beginPath();c.moveTo(-W/2+10,-H/2+k*H/9);c.lineTo(W/2-10,-H/2+k*H/9+3);c.stroke()}
 c.strokeStyle='#e8a0a0';c.beginPath();c.moveTo(-W/2+W*.09,-H/2);c.lineTo(-W/2+W*.09,H/2);c.stroke()
 c.fillStyle='#c9b98a';c.globalAlpha=.5;c.beginPath();c.ellipse(W*.3,H*.25,W*.06,W*.04,.4,0,7);c.fill();c.globalAlpha=1 // coffee stain
 L.forEach((s,i)=>{const n=W*(s.length>13?.085:.12)*(L.length>3?.9:1),yy=-H/2+H*(L.length>3?.16+i*.22:.2+i*.28);c.save();c.font='italic 900 '+n+'px '+F;c.textAlign='left';c.textBaseline='middle';const tw=c.measureText(s).width,x0=-tw/2
  c.beginPath();c.rect(x0-10,yy-n,(tw+20)*clamp(p[i]),n*2);c.clip();c.fillStyle=cols[i]||'#1c2a6a';c.rotate(-.02);c.fillText(s,x0,yy);c.restore()})
 c.restore()}
// cartoon villa inside a thought bubble
function villaBubble(c,x,y,s,a,pop){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s*(1+pop*.1),s*(1+pop*.1));c.lineJoin='round'
 for(const [bx,by,r] of [[-300,260,22],[-250,200,34]]){c.beginPath();c.arc(bx,by,r,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
 c.beginPath();for(let i=0;i<14;i++){const q=i/14*2*PI;c.arc(cos(q)*260,sin(q)*150,70,q-1.2,q+1.2)}c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.ellipse(0,0,250,140,0,0,7);c.clip();const g=c.createLinearGradient(0,-150,0,150);g.addColorStop(0,'#7fc8ff');g.addColorStop(1,'#d8f0ff');c.fillStyle=g;c.fillRect(-260,-150,520,300)
 c.fillStyle='#6cc05a';c.fillRect(-260,70,520,90)
 const R=(x0,y0,ww,hh,f)=>{c.beginPath();c.rect(x0,y0,ww,hh);c.fillStyle=f;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
 R(-170,-40,220,110,'#ffffff');R(-60,-100,190,70,'#f4f0e8');R(-150,-20,80,60,'#9fd8ff');R(-50,-20,80,60,'#9fd8ff');R(-40,-85,140,40,'#9fd8ff');R(-180,-48,240,10,'#3a4352');R(-70,-108,210,10,'#3a4352')
 c.beginPath();c.ellipse(130,95,110,22,0,0,7);c.fillStyle='#2fc8f0';c.fill();c.lineWidth=5;c.stroke()
 c.beginPath();c.moveTo(190,70);c.quadraticCurveTo(200,0,180,-60);c.lineWidth=12;c.strokeStyle='#8a5a3a';c.stroke();for(let k=0;k<5;k++){c.beginPath();c.ellipse(180+cos(k*1.3)*40,-60+sin(k*1.3)*16,46,12,k*1.3,0,7);c.fillStyle='#4fae4a';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}
 c.restore();c.restore()}
// bread roll, split = 0..1 (two halves pull apart), crumbs fall
function bun(c,x,y,s,split,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 for(const sd of [-1,1]){c.save();c.translate(sd*split*120,sd*split*-10);c.rotate(sd*split*.25)
  c.beginPath();c.moveTo(0,-90);c.quadraticCurveTo(sd*190,-120,sd*200,0);c.quadraticCurveTo(sd*190,80,0,80);c.closePath();c.fillStyle='#e0a050';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  if(split>0){c.beginPath();c.ellipse(sd*6,-5,14,80,0,0,7);c.fillStyle='#fff2d0';c.fill()}
  c.lineWidth=6;c.beginPath();c.moveTo(sd*60,-80);c.quadraticCurveTo(sd*90,-20,sd*70,40);c.stroke();c.fillStyle='#fff6e0';for(let k=0;k<4;k++){c.beginPath();c.ellipse(sd*(50+k*30),-60+k*10,6,4,0,0,7);c.fill()}c.restore()}
 if(split>0)for(let k=0;k<10;k++){const u=((t*1.6+k*.13)%1);c.fillStyle='#e9b25a';c.beginPath();c.arc((k-5)*14,40+u*380,6+(k%3)*3,0,7);c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
 c.restore()}
// 10 € note (stylised, not a real banknote design)
function note10(c,x,y,W,rot){const H=W*.52;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-W/2,-H/2,W,H,W*.03);const g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,'#f2a08a');g.addColorStop(.5,'#f8c6a8');g.addColorStop(1,'#e8846a');c.fillStyle=g;c.fill();c.lineWidth=W*.012;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(-W/2+W*.04,-H/2+W*.04,W-W*.08,H-W*.08,W*.02);c.lineWidth=W*.005;c.strokeStyle='#b85a44';c.stroke()
 c.beginPath();c.ellipse(W*.18,0,W*.16,H*.34,0,0,7);c.fillStyle='#fbe2d0';c.fill();c.stroke()
 for(let k=0;k<3;k++){c.beginPath();c.arc(W*.18,H*.08,W*(.04+k*.03),PI,2*PI);c.stroke()}
 c.font='900 '+W*.26+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineWidth=W*.02;c.strokeStyle='#7a2a1e';c.strokeText('10',-W*.22,-H*.02);c.fillStyle='#fff6ea';c.fillText('10',-W*.22,-H*.02)
 c.font='900 '+W*.07+'px '+F;c.fillStyle='#7a2a1e';c.fillText('EURO',-W*.22,H*.32);c.restore()}
// growl lines at the belly
function growl(c,x,y,s,t,a){if(a<=0)return;c.save();c.globalAlpha=a;c.strokeStyle='#fff';c.lineWidth=10*s;c.lineCap='round'
 for(let k=0;k<3;k++){const r=(60+k*45+((t*120)%45))*s;c.beginPath();for(let q=-.7;q<=.7;q+=.05){const rr=r+8*s*sin(q*20+t*30);c.lineTo(x+cos(q)*rr,y+sin(q)*rr)}c.stroke()}
 c.restore()}
// star sparkle
function spark(c,x,y,s,u){if(u<0||u>1)return;c.save();c.translate(x,y);c.rotate(u*2);const k=sin(u*PI)*s;c.scale(k,k);c.beginPath();for(let i=0;i<8;i++){const q=i/8*2*PI,r=i%2?18:70;c.lineTo(cos(q)*r,sin(q)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.restore()}
// bottle bag (Plastiktüte) filled with n bottles
function bag(c,x,y,s,n){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 for(let k=0;k<Math.min(n,7);k++)bottle(c,-80+k*27,-150+((k*13)%30),120,(k-3)*.12,['#7fd98a','#a8601a','#9fd4ef'][k%3])
 c.beginPath();c.moveTo(-120,-160);c.lineTo(120,-160);c.lineTo(100,0);c.lineTo(-100,0);c.closePath();c.fillStyle='rgba(250,250,255,.85)';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.moveTo(-90,-160);c.quadraticCurveTo(-60,-260,-20,-160);c.moveTo(20,-160);c.quadraticCurveTo(60,-260,90,-160);c.stroke();c.fillStyle='#e5302a';c.fillRect(-60,-110,120,40);c.font='900 26px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('DANKE',0,-89);c.restore()}

// ---------- timing
let _B:any=null
function B(){if(_B)return _B;const b:any={}
 b.heute=w('heute');b.mill=w('50');b.aber=w('Aber')-.07;b.stell=w('Stell')-.07;b.zwei=w('zwei');b.hoch=w('Hochhaus')-.1;b.euro=w('Euro',11)-.05;b.du=w('Du',13)-.07;b.hand=w('Hand',13);b.wachst=w('wachst');b.brucke=w('Brücke',15)
 b.anzug=w('Dein',16)-.07;b.weg1=w('Weg',17);b.villa=w('Deine',18)-.07;b.weg2=w('Weg',19);b.neben=w('Neben')-.07;b.t50=w('50',21);b.mio=w('eine',23);b.schaff=w('Schaffst');b.bleib=w('bleibst');b.immer=w('immer',25)
 b.tag=w('Tag',26);b.als=w('als',29);b.leute=w('Die',27)-.1;b.luft=w('Luft');b.magen=w('dein',30)-.07;b.knurrt=w('knurrt');b.weiss=w('Aber',32)-.07;b.geschafft=w('Du',34)-.07
 b.also=w('Also')-.07;b.pfand=w('Pfandflaschen')-.07;b.c25=w('25');b.f40=w('40');b.e10=w('10',42);b.hinter=w('Hinter')-.07;b.hung=w('genauso')-.07;b.gibst=w('Du',47)-.07;b.brot=w('deinem',48)
 b.ab=w('Ab',49)-.07;b.wurst=w('Wurst',50);b.geht=w('und',51)-.1;b.was=w('Was',53)-.07;b.qend=T.we('machen',54)
 return _B=b}
export const t0=0,t1=56.3
function cuts(){const b=B();return [0,1.25,b.heute,b.heute+.74,b.heute+.98,b.aber,b.stell,b.hoch,b.euro,b.du,b.wachst,b.brucke,b.anzug,b.villa,b.neben,b.t50-.15,b.immer+.07,
 b.tag+.6,b.als-.05,b.magen,b.weiss,b.geschafft,b.also,b.pfand,b.c25-.1,b.f40-.1,b.e10-.1,b.hinter,b.hung,b.hung+.8,b.gibst,b.brot+.2,b.ab,b.geht,b.was,t1]}
export function draw(c,t){const b=B(),C=cuts();let i=0;for(let k=0;k<C.length-1;k++)if(t>=C[k])i=k;const s0=C[i],s1=C[i+1],u=clamp((t-s0)/(s1-s0))
 c.save()
 // hard cut to the bridge with shake
 if(i===2||i===4){const a=Math.max(0,1-(t-s0)/.5)*22,[sx,sy]=shake(t,a);c.translate(sx,sy)}
 SH[i](c,t,u,b,s0,s1)
 c.restore()
 // flashes
 if(t>=b.heute&&t<b.heute+.35)flash(c,(t-b.heute)/.35)
 if(t>=C[3]&&t<C[3]+.12)flash(c,.15+(t-C[3])/.12*.85)
 if(t>=b.wachst-.05&&t<b.wachst+.6)flash(c,(t-b.wachst+.05)/.65)
 // small white blink on hard cuts (not on flash cuts)
 const sc=t-s0;if(i>4&&sc<.06&&i!==10){c.save();c.globalAlpha=(.06-sc)/.06*.25;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
}
export const part={t0,t1,draw}

// ---------- shots (index = cut index)
const SH:any[]=[]
// 0 · office medium: Bruno in the suit + deal partner, sunset, push-in
SH[0]=(c,t,u)=>{shot(c,'officeMIL',lerpCam([1.0,1300,860],[1.18,1250,900],u),'gold',()=>{
 shadow(c,1060,OF.FLOOR,150);brunoFit(c,1060,OF.FLOOR,640,t,{pose:'point',face:'smug'},'suit',0)
 shadow(c,1560,OF.FLOOR,150);boss(c,1560,OF.FLOOR,640,t,{pose:'idle',face:'smile',flip:true})});light(c,1600,300,700,'#ffb347',.25)
 kw(c,t,B().mill,2.5,'50 MILLIONEN',1300,230,130,'#ffd24a')}
// 1 · close: smug Bruno in the suit, gold glint
SH[1]=(c,t,u)=>{shot(c,'officeMIL',lerpCam([2.2,1060,920],[2.5,1075,900],u),'gold',()=>{brunoFit(c,1060,OF.FLOOR,640,t,{pose:'idle',face:'smug'},'suit',0)})
 light(c,1500,250,600,'#ffb347',.3);spark(c,1250,700,1.2,(t-1.4)/.6);kw(c,t,B().mill,2.5,'50 MILLIONEN',1300,230,130,'#ffd24a')}
// 2 · HARD CUT: dirty Bruno on the cardboard, close
SH[2]=(c,t,u)=>{shot(c,'bridgeMIL',lerpCam([1.9,1100,1180],[1.75,1120,1170],u),'fresh',()=>{lying(c,t,'sad')})}
// 3 · flash-frame back to the suit (contrast)
SH[3]=(c,t,u)=>{shot(c,'officeMIL',[2.6,1060,900],'gold',()=>{brunoFit(c,1060,OF.FLOOR,640,t,{pose:'idle',face:'grin'},'suit',0)});c.fillStyle='rgba(255,220,150,.2)';c.fillRect(0,0,1920,1080)}
// 4 · bridge wide: pull back — the whole bridge, the arch, tiny bed
SH[4]=(c,t,u)=>{shot(c,'bridgeWideMIL',lerpCam([1.5,2010,1120],[.84,1300,840],u),'fresh',()=>{
 c.save();c.translate(BR.BEDW.x+90,BR.BEDW.y-16);c.rotate(-PI/2);brunoFit(c,0,0,190,t,{pose:'idle',face:'sad'},'dirty',1);c.restore()
 for(let k=0;k<3;k++){const x=((t*120+k*700)%2600);shadow(c,x,BR.WFLOOR,40);crowdP(c,x,BR.WFLOOR,250,t,k*5+2,{pose:'walk',flip:false})}})}
// 5 · «Aber wie zur Hölle…?» push into the confused face, ? marks
SH[5]=(c,t,u,b)=>{shot(c,'bridgeMIL',lerpCam([1.05,1500,1000],[2.5,1500,905],u),'fresh',()=>{shadow(c,1500,BR.FLOOR,150);brunoFit(c,1500,BR.FLOOR,640,t,{pose:'shrug',face:'think',tilt:-.04*sin(t*2)},'dirty',1)
 for(let k=0;k<3;k++){const a=(t-b.aber-.3-k*.35);if(a>0){const s=Math.min(1,a*4);c.save();c.translate(1500+(k-1)*190+(k===1?60:0),BR.FLOOR-600+(k===1?-130:0)-a*25);c.rotate((k-1)*.2+sin(t*4+k)*.1);c.scale(s,s);c.font='900 120px '+F;c.textAlign='center';c.lineWidth=16;c.strokeStyle=INK;c.strokeText('?',0,0);c.fillStyle='#ffd23f';c.fillText('?',0,0);c.restore()}}})}
// 6 · «Stell dir vor…» office medium-wide, slow pan, kw 2 SEKUNDEN
SH[6]=(c,t,u,b)=>{shot(c,'officeMIL',lerpCam([.86,1250,840],[1.05,1350,880],u),'gold',()=>{
 shadow(c,1060,OF.FLOOR,150);brunoFit(c,1060,OF.FLOOR,640,t,{pose:'idle',face:'smile'},'suit',0)
 shadow(c,1560,OF.FLOOR,150);boss(c,1560,OF.FLOOR,640,t,{pose:'point',face:'talk',flip:true})})
 light(c,1650,300,800,'#ffb347',.22);kw(c,t,b.zwei,b.hoch,'2 SEKUNDEN',1300,200,120,'#ffffff')}
// 7 · close on the big screen: 50.000.000 € + tower render
SH[7]=(c,t,u)=>{shot(c,'officeMIL',lerpCam([2.2,600,600],[2.7,620,590],u),'gold',()=>{});light(c,960,500,700,'#ffd24a',.15)}
// 8 · contract on the table, gold pen
SH[8]=(c,t,u)=>{shot(c,'officeMIL',lerpCam([2.6,1150,1120],[2.9,1340,1135],u),'gold',()=>{})}
// 9 · hands reaching (insert), almost touching
SH[9]=(c,t,u,b)=>{view2(c,'officeMIL',1.9,1300,1000,10);lookBg(c,'gold');c.fillStyle='rgba(20,10,30,.25)';c.fillRect(0,0,1920,1080);handsInsert(c,E(clamp((t-b.du)/(b.wachst-b.du-.05)))*.97,t)}
// 10 · ECU on the eyes under the bridge (dizzy → eyes open wide)
SH[10]=(c,t,u,b)=>{shot(c,'bridgeMIL',lerpCam([3.2,1020,1297],[3.0,1010,1297],u),'fresh',()=>{lying(c,t,t<b.wachst+.45?'dizzy':'surprised')})}
// 11 · pull back to the whole bridge: Bruno on the cardboard bed, pigeons
SH[11]=(c,t,u)=>{shot(c,'bridgeMIL',lerpCam([2.4,1050,1255],[.82,1300,840],u),'fresh',()=>{lying(c,t,'surprised')
 for(let k=0;k<2;k++){const a=clamp((t-15.9-k*.15)/.8);if(a>0){c.save();c.translate(BR.PIGEONS[k][0]+a*600,BR.PIGEONS[k][1]-a*500);c.fillStyle='#9aa0b4';c.strokeStyle=INK;c.lineWidth=4;const fl=sin(t*30+k);for(const sd of [-1,1]){c.beginPath();c.moveTo(-14,-4);c.lineTo(sd*10,-6-50*fl*sd*sd);c.lineTo(16,-4);c.closePath();c.fill();c.stroke()}c.beginPath();c.ellipse(0,0,30,16,-.3,0,7);c.fill();c.stroke();c.beginPath();c.arc(28,-12,11,0,7);c.fill();c.stroke();c.restore()}}})}
// 12 · «Dein Anzug? Weg!» standing, the suit vanishes in a dust poof → dirty hoodie, he looks down
SH[12]=(c,t,u,b)=>{const gone=clamp((t-b.weg1)/.25);shot(c,'bridgeMIL',lerpCam([1.35,1450,1010],[1.6,1460,1040],u),'fresh',()=>{shadow(c,1450,BR.FLOOR,150)
 brunoFit(c,1450,BR.FLOOR,640,t,{pose:'idle',face:t<b.weg1?'surprised':'shocked',tilt:t>b.weg1?.05:0},'dirty',1)
 if(gone<1){c.save();c.globalAlpha=1-gone;brunoFit(c,1450,BR.FLOOR,640,t,{pose:'idle',face:'surprised'},'suit',.3);c.restore()}
 if(t>b.weg1){dust(c,1450,BR.FLOOR-330,300,(t-b.weg1)/.8);dust(c,1450,BR.FLOOR-150,240,(t-b.weg1-.1)/.8)}})
 kw(c,t,b.weg1,b.villa,'WEG!',1660,200,170,'#ff4a4a')}
// 13 · «Deine Villa? Weg!» thought bubble with the villa pops
SH[13]=(c,t,u,b)=>{shot(c,'bridgeMIL',lerpCam([1.15,1250,960],[1.3,1300,980],u),'fresh',()=>{shadow(c,1150,BR.FLOOR,150);brunoFit(c,1150,BR.FLOOR,640,t,{pose:'idle',face:t<b.weg2?'think':'sad'},'dirty',1)})
 const a=clamp((t-b.villa-.1)/.2);if(t<b.weg2)villaBubble(c,1350,330,.95,a,Math.exp(-(t-b.villa)*6))
 else{burst(c,1350,330,.8,'WEG!',t-b.weg2);dust(c,1350,330,400,(t-b.weg2)/.7)}}
// 14 · «Neben dir liegt ein Zettel» low shot on the cardboard: the note next to the bed
SH[14]=(c,t,u)=>{shot(c,'bridgeMIL',lerpCam([1.9,1250,1210],[2.3,1330,1245],u),'fresh',()=>{lying(c,t,'curious')
 note(c,1420,1330,170,.15,['50 TAGE.','1.000.000 €'],[1,1],['#1c2a6a','#c4001a']);c.save();c.globalAlpha=.4+.3*sin(t*6);light(c,1420,1330,160,'#fff6c0',.5);c.restore()})}
// 15 · note insert (big, readable, write-on with the VO)
SH[15]=(c,t,u,b)=>{view2(c,'bridgeMIL',2.4,1330,1250,12);lookBg(c,'fresh');c.fillStyle='rgba(20,15,30,.35)';c.fillRect(0,0,1920,1080)
 const p=[(t-b.t50)/.4,(t-b.mio)/.5,(t-b.schaff)/.6,(t-b.bleib)/.6],sc=mix(1,1.07,E(u))
 c.save();c.translate(1060,560);c.scale(sc,sc);note(c,0,0,1250,-.03+.01*sin(t),['50 TAGE.','1.000.000 €.','SONST BLEIBST DU','SO – FÜR IMMER.'],p,['#1c2a6a','#c4001a','#1c2a6a','#c4001a']);c.restore()}
// 16 · wide: the bridge, Bruno tiny under the arch
SH[16]=(c,t,u,b)=>{shot(c,'bridgeWideMIL',lerpCam([3.2,BR.BEDW.x,BR.BEDW.y-150],[.84,1300,840],clamp(u*1.15)),'fresh',()=>{
 sitting(c,BR.BEDW.x,BR.BEDW.y,200,t,{pose:'idle',face:'worried'},1,'#5a6a8a')
 for(let k=0;k<3;k++){const x=2800-((t*140+k*800)%3200);shadow(c,x,BR.WFLOOR,40);crowdP(c,x,BR.WFLOOR,250,t,k*7+4,{pose:'walk',flip:true})}
 })
 kw(c,t,b.immer-.1,b.tag,'FÜR IMMER?!',1330,190,120,'#ffffff');kw(c,t,b.tag,b.leute,'TAG 1',1300,200,150,'#ffffff')}
// ---- Bahnhof
// walkers: [i, lane y, x0, dir, speed]
const WALK=[[1,960,600,1,1],[2,960,1500,-1,.8],[4,1020,900,1,1.2],[6,1020,1900,-1,1],[8,1100,200,1,1.1],[9,1100,1300,-1,.9],[11,1100,2400,-1,1.3],
 [13,1250,0,1,1],[14,1250,2520,-1,1.1],[16,1330,1114,1,.9],[18,1330,2500,-1,1.2],[20,1450,400,1,1.4],[21,1450,2200,-1,1]]
function walkerX(W,t){const [i,y,x0,dir,v]=W,s=BA.bahnS(y),far=y<1040,xa=far?520:-400,xb=far?2080:3000,sp=xb-xa;return xa+((((x0+dir*v*300*s*t)-xa)%sp)+sp)%sp}
function bahnScene(c,t,o:any={}){const ents:any[]=[]
 for(const W of WALK){if(o.only&&!o.only(W))continue;const [i,y,,dir]=W,x=walkerX(W,t),s=BA.bahnS(y);ents.push([y,()=>{shadow(c,x,y,60*s);crowdP(c,x,y,640*s,t,i as number,{pose:'walk',flip:dir<0,face:'neutral'})}])}
 ents.push([BA.PILLAR.y,()=>BA.bahnPillar(c,BA.PILLAR.x,BA.PILLAR.y,BA.BOARD.y+BA.BOARD.h+14)])
 ents.push([BA.BIN.y,()=>BA.bahnBin(c,BA.BIN.x,BA.BIN.y,BA.bahnS(BA.BIN.y),o.binBottles??2)])
 if(o.hero!==false)ents.push([BA.SPOT.y,()=>{const s=BA.bahnS(BA.SPOT.y);shadow(c,BA.SPOT.x,BA.SPOT.y,130*s);sitting(c,BA.SPOT.x,BA.SPOT.y,640*s,t,o.bo||{pose:'idle',face:'sad'},1)
  cup(c,BA.CUP.x,BA.CUP.y,s);sign(c,BA.SPOT.x+150*s,BA.SPOT.y+4,s*.8)}])
 if(o.extra)ents.push(...o.extra)
 ents.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]())}
// 17 · Tag 1: establishing wide of the station → find Bruno on the floor (≈ 25 %)
SH[17]=(c,t,u,b)=>{shot(c,'bahnhofMIL',lerpCam([.82,1300,820],[1.05,1550,930],u),'fresh',()=>bahnScene(c,t));kw(c,t,b.tag,b.leute,'TAG 1',1300,200,150,'#ffffff')}
// 18 · «…als wärst du Luft»: low medium on Bruno, people walk past in front and behind, nobody looks
SH[18]=(c,t,u,b)=>{shot(c,'bahnhofMIL',lerpCam([1.75,1640,1050],[1.95,1690,1060],u),'fresh',()=>bahnScene(c,t,{bo:{pose:'idle',face:t<b.luft?'sad':'worried'}}))
 kw(c,t,b.luft,b.magen,'LUFT.',1500,220,120,'#cfe8ff')}
// 19 · stomach growl close-up
SH[19]=(c,t,u,b)=>{const s=BA.bahnS(BA.SPOT.y),h=640*s;shot(c,'bahnhofMIL',lerpCam([3.0,BA.SPOT.x,BA.SPOT.y-.28*h],[3.4,BA.SPOT.x,BA.SPOT.y-.32*h],u),'fresh',()=>bahnScene(c,t,{bo:{pose:'idle',face:t<b.knurrt?'worried':'ouch'},only:(W)=>W[1]<1100}))
 const a=clamp((t-b.knurrt)/.15),[sx,sy]=shake(t,a*5);growl(c,1010+sx,600+sy,1.2,t,a);kw(c,t,b.knurrt,b.weiss,'KNURRR…',1450,260,110,'#ffd23f')}
// 20 · «Aber du weißt etwas…»: pan from the hurrying crowd across the hall to Bruno thinking
SH[20]=(c,t,u)=>{shot(c,'bahnhofMIL',lerpCam([1.25,1150,980],[1.5,1620,1020],u),'fresh',()=>bahnScene(c,t,{bo:{pose:'idle',face:'think'}}))}
// 21 · ECU: confident smirk, gold glint
SH[21]=(c,t,u,b)=>{const s=BA.bahnS(BA.SPOT.y),h=640*s;shot(c,'bahnhofMIL',lerpCam([3.6,BA.SPOT.x,BA.SPOT.y-.62*h],[4.2,BA.SPOT.x+5,BA.SPOT.y-.62*h],u),'fresh',()=>bahnScene(c,t,{bo:{pose:'idle',face:t<b.geschafft+.4?'smug':'sly'},only:(W)=>W[1]<1100}))
 light(c,1200,300,700,'#ffd890',.3);spark(c,1150,330,1.4,(t-b.geschafft-.5)/.6)}
// 22 · «Also fängst du ganz unten an»: Bruno at the Pfand bin pulls bottles out of the ring
SH[22]=(c,t,u,b)=>{const by=BA.BIN.y,s=BA.bahnS(by),bx=BA.BIN.x+260*s,grab=clamp((t-b.also-.9)/.5)
 shot(c,'bahnhofMIL',lerpCam([1.6,1250,1040],[1.85,1260,1080],u),'fresh',()=>bahnScene(c,t,{hero:false,binBottles:grab>0?1:2,only:(W)=>W[1]<1250,extra:[[by+1,()=>{shadow(c,bx,by,130*s);brunoFit(c,bx,by,640*s,t,{pose:grab>0&&grab<1?'point':'idle',face:grab>0?'grin':'curious',flip:true},'dirty',1)
  if(grab>0)bottle(c,mix(BA.BIN.x+90*s,bx+40*s,grab),mix(by-240*s,by-300*s,grab),100*s,grab*-.8,'#a8601a');bag(c,bx+150*s,by,s*.8,3+(grab>=1?1:0))}]]}))}
// 23 · montage insert: bottles drop into the bag (bin → bench → platform)
SH[23]=(c,t,u,b)=>{const spots:[string,Cam][]=[['bahnhofMIL',[1.9,700,1150]],['bahnhofMIL',[1.9,1900,1200]]],k=t-b.pfand<.45?0:1
 view2(c,spots[k][0],spots[k][1][0],spots[k][1][1],spots[k][1][2],8);lookBg(c,'fresh');c.fillStyle='rgba(20,15,30,.25)';c.fillRect(0,0,1920,1080)
 const n=Math.floor((t-b.pfand)/.12);bag(c,960,1040,2.3,4+n);for(let m=0;m<3;m++){const a=((t-b.pfand)/.12-m*1.3)%3/1.2;if(a>0&&a<1)bottle(c,960+(m-1)*90,mix(-50,640,a),200,a*2+m,['#7fd98a','#a8601a','#9fd4ef'][m])}
 speed(c,1900,200,300,4,.5)}
// 24 · Pfand machine: bottle in → +0,25 €
SH[24]=(c,t,u,b)=>{const T1=[b.c25-.1+.25,b.c25+.75];shot(c,'pfandMIL',lerpCam([1.15,1480,900],[1.45,1620,960],u),'inside',()=>{
 shadow(c,1450,PF.FLOOR,150);brunoFit(c,1450,PF.FLOOR,640,t,{pose:'point',face:'grin'},'dirty',1);bag(c,1250,PF.FLOOR,.9,6)
 for(const q of T1){const a=(t-q)/.35;if(a<1&&a>-1.2){const k=clamp(a);bottle(c,mix(1690,1765,k),mix(1050,985,k),130*(1-.6*k),-1.4)}}
 for(const q of T1)plus(c,PF.HOLE1[0],PF.HOLE1[1]-120,70,(t-q-.35)/.9)})
 kw(c,t,b.c25,b.f40-.1,'0,25 €',800,300,150,'#7cf03a')}
// 25 · «40 Flaschen»: fast feed, the machine screen counts
SH[25]=(c,t,u,b)=>{const n=Math.min(40,Math.floor(12+(t-b.f40)/.04));shot(c,'pfandMIL',lerpCam([2.2,1760,880],[2.6,1760,900],u),'inside',()=>{
 const a=((t*8)%1);bottle(c,mix(1640,1760,a),mix(1060,980,a),130*(1-.6*a),-1.4,['#7fd98a','#a8601a','#9fd4ef'][Math.floor(t*8)%3])
 c.fillStyle='#14183a';c.fillRect(PF.MSCREEN1[0]-108,PF.MSCREEN1[1]-40,216,80);c.font='900 34px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe14d';c.fillText(n+' Fl.',PF.MSCREEN1[0],PF.MSCREEN1[1])
 plus(c,PF.HOLE1[0]+120,PF.HOLE1[1]-80,60,((t*8)%1))})
 kw(c,t,b.f40,b.e10-.1,'40 FLASCHEN',960,960,130,'#ffffff')}
// 26 · «10 Euro!»: receipt prints, Bruno happy
SH[26]=(c,t,u,b)=>{shot(c,'pfandMIL',lerpCam([1.3,1600,960],[1.5,1580,940],u),'inside',()=>{
 const p=clamp((t-b.e10+.05)/.6);c.save();c.translate(PF.SLOT1[0]-20,PF.SLOT1[1]);c.fillStyle='#fffaf0';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.rect(-40,0,80,p*150);c.fill();c.stroke()
 if(p>.5){c.font='900 26px '+F;c.textAlign='center';c.fillStyle=INK;c.fillText('10,00 €',0,p*150-30)}c.restore()
 shadow(c,1420,PF.FLOOR,150);brunoFit(c,1420,PF.FLOOR,640,t,{pose:'wave',face:'grin'},'dirty',1)})
 kw(c,t,b.e10,b.hinter,'10 €!',1560,230,200,'#7cf03a')}
// ---- back yard behind the supermarket
const wsit=(c,t,face,x=YA.WSPOT.x,y=YA.WSPOT.y,o:any={})=>{const s=YA.yardS(y);shadow(c,x,y,70*s);wurst(c,x,y,180*s*1.25,t,{face,flip:o.flip??false,pose:o.pose||'idle'})}
// 27 · wide: Bruno comes into the yard from the back, the dachshund sits by the crates
SH[27]=(c,t,u,b)=>{shot(c,'yardMIL',lerpCam([.82,1300,830],[1.1,1250,980],u),'evening',()=>{
 wsit(c,t,'sulky');const k=clamp((t-b.hinter)/2.4),x=mix(YA.EXIT[0]-80,1700,k),y=mix(YA.EXIT[1]+80,1200,k),s=YA.yardS(y)
 shadow(c,x,y,130*s);brunoFit(c,x,y,640*s,t,{pose:k<1?'walk':'idle',face:'neutral',flip:true},'dirty',1);bag(c,x+120*s,y-150*s,.5*s,6)})
 light(c,1650,330,500,'#ffe9a0',.25)}
// 28 · close: the dachshund, sad & hungry
SH[28]=(c,t,u)=>{shot(c,'yardMIL',lerpCam([2.6,YA.WSPOT.x,YA.WSPOT.y-120],[3.0,YA.WSPOT.x,YA.WSPOT.y-110],u),'evening',()=>{wsit(c,t,'sulky')})}
// 29 · close: Bruno, just as hungry (stomach growl again, small)
SH[29]=(c,t,u)=>{shot(c,'yardMIL',lerpCam([2.4,YA.HERO.x,YA.HERO.y-470],[2.6,YA.HERO.x,YA.HERO.y-480],u),'evening',()=>{const s=YA.yardS(YA.HERO.y);brunoFit(c,YA.HERO.x,YA.HERO.y,640*s,t,{pose:'idle',face:'sad',flip:true},'dirty',1)})
 growl(c,1000,1000,.9,t,.6)}
// 30 · insert: the bun breaks in two
SH[30]=(c,t,u,b)=>{view2(c,'yardMIL',2.2,1250,1230,10);lookBg(c,'evening');c.fillStyle='rgba(30,15,40,.3)';c.fillRect(0,0,1920,1080)
 const sp=E(clamp((t-b.gibst-.4)/.5));bun(c,960,560,mix(1.6,1.75,u),sp*.9,t);kw(c,t,w('Hälfte')-.05,b.brot+.2,'½',1560,300,180,'#ffd23f')}
// 31 · medium two-shot: he gives her half, she eats (chew, crumbs)
SH[31]=(c,t,u)=>{const s=YA.yardS(YA.HERO.y),hx=YA.WSPOT.x+360;shot(c,'yardMIL',lerpCam([1.55,1200,1090],[1.7,1180,1120],u),'evening',()=>{
 shadow(c,hx,YA.HERO.y,130*s);brunoFit(c,hx,YA.HERO.y,640*s,t,{pose:'point',face:'smile',flip:true},'dirty',1)
 wsit(c,t,u<.3?'surprised':'happy');const bx=YA.WSPOT.x+105,by=YA.WSPOT.y-55+4*sin(t*18);bun(c,bx,by,.2*(1-.5*clamp(u*1.5)),.9,t)
 if(u>.2)drool(c,bx,by+10,90,(t*2)%1)})}
// 32 · «Ab jetzt heißt sie Wurst»: close, happy, wag; WURST + heart
SH[32]=(c,t,u,b)=>{shot(c,'yardMIL',lerpCam([2.2,YA.WSPOT.x+60,YA.WSPOT.y-140],[2.6,YA.WSPOT.x+40,YA.WSPOT.y-130],u),'evening',()=>{wsit(c,t,t<b.wurst+.3?'happy':'proud',YA.WSPOT.x,YA.WSPOT.y,{pose:t>b.wurst+.3&&t<b.wurst+.8?'bark':'idle'})})
 light(c,960,520,500,'#ffd890',.25);kw(c,t,b.wurst,b.geht,'WURST',1300,230,190,'#ffd23f')
 const hu=(t-b.wurst-.15)/1.2;if(hu>0&&hu<1){c.save();c.globalAlpha=1-hu;c.translate(1300,430-hu*120);c.scale(1+hu*.3,1+hu*.3);c.beginPath();c.moveTo(0,40);c.bezierCurveTo(-90,-20,-50,-90,0,-45);c.bezierCurveTo(50,-90,90,-20,0,40);c.fillStyle='#ff4a6a';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.restore()}}
// 33 · wide: they walk off together into the yard depth, camera pulls back
SH[33]=(c,t,u)=>{shot(c,'yardMIL',lerpCam([1.25,1550,1050],[.84,1300,840],u),'evening',()=>{const k=clamp(u*1.1),P=YA.PATH
 const pt=(q)=>{const a=q*2,i=Math.min(1,Math.floor(a)),f=a-i;return [mix(P[i][0],P[i+1][0],f),mix(P[i][1],P[i+1][1],f)]}
 const [wx,wy]=pt(clamp(k*.95)),[bx,by]=pt(clamp(k*.95+.1)),sw=YA.yardS(wy),sb=YA.yardS(by)
 shadow(c,bx,by,130*sb);brunoFit(c,bx,by,640*sb,t,{pose:'walk',face:'smile'},'dirty',1);bag(c,bx-110*sb,by-160*sb,.5*sb,6)
 shadow(c,wx,wy,70*sw);wurst(c,wx,wy,225*sw,t,{pose:'walk',face:'happy'})})
 light(c,1000,250,600,'#ffe9a0',.2)}
// 34 · Q1: under the bridge in the evening, the 10 € note big in front; then 1 s music push-in
SH[34]=(c,t,u,b)=>{shot(c,'bridgeMIL',lerpCam([1.5,1150,1110],[1.95,1150,1110],u),'evening',()=>{
 sitting(c,1150,1380,640,t,{pose:'idle',face:t<b.qend?'think':'curious'},.9,'#5a6a8a');shadow(c,870,1390,60);wurst(c,870,1390,190,t,{face:'listening'})})
 light(c,1700,250,600,'#ffcf7a',.3)
 const k=E(u);note10(c,mix(1460,1420,k),mix(760,720,k)+8*sin(t*2),mix(560,640,k),-.18+.03*sin(t*1.5))
 kw(c,t,b.was+.1,t1-.05,'DEINE ERSTEN 10 €?',1440,170,84,'#ffffff')}
// cues: [t, kind, gain]
export function cues(){const b=B(),C=cuts(),out:any[]=[]
 C.slice(1,-1).forEach(x=>out.push([x,'whoosh',.6]))
 out.push([0,'sparkle',.6],[b.mill,'cash',.8],[1.4,'sparkle',.6],[b.heute,'crash',.9],[b.heute,'static',.7],[C[3],'whoosh',.8],[C[4],'thud',.7],[b.aber+.3,'pop',.6],[b.aber+.65,'pop',.6],[b.aber+1.0,'pop',.6],
  [b.zwei,'click',.6],[b.hoch,'beep',.6],[b.euro+.2,'paper',.7],[b.hand,'rustle',.6],[b.wachst,'static',.9],[b.wachst,'whoosh',1.2],[b.wachst+.45,'boing',.6],[15.9,'rustle',.6],
  [b.weg1,'pop',1],[b.weg1+.05,'whoosh',.7],[b.villa+.1,'pop',.7],[b.weg2,'crash',.6],[b.weg2,'pop',.9],[b.neben+.2,'paper',.8],[b.t50,'paper',.6],[b.mio,'paper',.6],[b.schaff,'paper',.6],
  [b.tag,'train',.7],[b.tag,'crowd',.8],[b.leute+.2,'step',.6],[b.leute+.8,'step',.6],[b.luft,'step',.6],[b.knurrt,'engine',.6],[b.knurrt+.1,'boing',.5],[b.geschafft+.5,'sparkle',.9],
  [b.also+.9,'rustle',.7],[b.also+1.4,'click',.6],[b.pfand+.1,'click',.6],[b.pfand+.35,'click',.6],[b.pfand+.6,'click',.6])
 const T1=[b.c25-.1+.25,b.c25+.75];T1.forEach(q=>{out.push([q,'click',.7],[q+.35,'coin',.9])})
 for(let x=b.f40;x<b.e10-.15;x+=.125)out.push([x,'coin',.55])
 out.push([b.e10,'cash',1.1],[b.e10+.1,'beep',.6],[b.hinter,'step',.5],[b.hinter+.6,'step',.5],[b.hinter+1.2,'step',.5],[b.hung+.8,'engine',.4],[b.gibst+.4,'rustle',.8],[b.gibst+.45,'paper',.5],
  [b.brot+.4,'chew',.9],[b.brot+.8,'chew',.8],[b.wurst,'sparkle',.8],[b.wurst+.35,'bark',1],[b.geht+.3,'step',.5],[b.geht+.7,'step',.5],[b.geht+.9,'bark',.6],[b.was+.1,'paper',.7],[b.qend+.1,'sparkle',.5])
 const seen:any={};return out.filter(q=>{const k=q[1]+Math.round(q[0]*10);if(seen[k])return false;seen[k]=1;return q[2]>0&&q[0]<t1}).map(q=>[Math.round(q[0]*100)/100,q[1],q[2]]).sort((a,b)=>a[0]-b[0])}
