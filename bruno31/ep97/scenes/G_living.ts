// Segment G (living): teletext, dogshow, tvguide, pager — 90s living room, CRT TV, pager. (owner: agent 2)
// Also exports small helpers reused by H/I/J (same owner): shot runner, prop hands, Wurst police cap.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {LW,LH,sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,layer,view,noise,burst,kw,cta} from '../kit'
import {TV97} from '../loc/living97'
export const lines=["teletext","dogshow","tvguide","pager"]
const INK='#211424'
// ---- shared helpers (agent 2) ----
// word time with a safe fallback for lines whose word timings are not in yet (bait lines): fraction f of the line
export const TW=(id,w,f=.5)=>T.words(id).some(x=>x.w.toLowerCase().replace(/[^a-zäöüß0-9]/g,'').startsWith(w.toLowerCase()))?T.w(id,w):mix(T.s(id),T.e(id),f)
// shot list rows: [start, kind, Z0, Z1, fx0, fx1, fy0, fy1, blur]; returns the active row + eased progress
export function pick(SH,t){const i=SH.findIndex(s=>s[0]>t),j=i<0?SH.length-1:max(0,i-1);const a=SH[j][0],b=j+1<SH.length?SH[j+1][0]:a+6;return {j,row:SH[j],e:smooth(clamp((t-a)/(b-a))),u:clamp((t-a)/(b-a)),a,b}}
export function cam(c,row,e){const [,kind,Z0,Z1,fx0,fx1,fy0,fy1,bl]=row,Z=mix(Z0,Z1,e),s=.96*Z,hx=960/s+4,hy=540/s+4   // clamp so the frame never leaves the 2600×1500 layer
 return view(c,kind,Z,clamp((mix(fx0,fx1,e)-hx)/(LW-2*hx))*(LW-2*hx)+hx,clamp((mix(fy0,fy1,e)-hy)/(LH-2*hy))*(LH-2*hy)+hy,bl)}
export const cuts=(SH,g=.35)=>SH.slice(1).map(s=>[s[0],'whoosh',g])
// Bruno 'point' pose hand position (layer coords); flip mirrors
export const handP=(x,y,h,flip=false)=>[x+(flip?-1:1)*.34*h,y-.6*h]
export const handW=(x,y,h,flip=false)=>[x+(flip?-1:1)*.27*h,y-.75*h]   // 'wave' raised hand
export const wHead=(x,y,h,flip=false)=>[x+(flip?-1:1)*.8*h,y-.62*h]     // Wurst head centre (idle)
export function pcap(c,x,y,h,flip=false,pop=1){         // tiny police cap on Wurst's head
 if(pop<=0)return;const [hx,hy]=wHead(x,y,h,flip);c.save();c.translate(hx-(flip?-1:1)*.05*h,hy-.36*h);c.scale((flip?-1:1)*h/180*pop,h/180*pop);c.rotate(-.12);c.lineJoin='round';c.lineWidth=5;c.strokeStyle=INK
 c.beginPath();c.moveTo(-42,0);c.quadraticCurveTo(-46,-44,0,-48);c.quadraticCurveTo(50,-50,52,-4);c.closePath();c.fillStyle='#1f3a7a';c.fill();c.stroke()
 c.beginPath();c.rect(-44,-10,98,14);c.fillStyle='#e9eef8';c.fill();c.stroke()
 c.beginPath();c.moveTo(20,4);c.quadraticCurveTo(60,2,72,14);c.lineTo(22,14);c.closePath();c.fillStyle='#111';c.fill();c.stroke()
 star(c,6,-28,12,'#ffcf3f');c.restore()}
export function star(c,x,y,r,f){c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.45:r;c.lineTo(x+q*cos(a),y+q*sin(a))}c.closePath();c.fillStyle=f;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
// insert close-up: blurred location behind + Bruno's hand (sleeve #e0302a, skin #f4d0ae) holding a prop drawn by fn() at the origin
export function insert(c,t,kind,t0,fn,{x=900,y=560,s=1.4,rot=-.08,thumb=true}={}){
 const W=1920,H=1080,u=smooth((t-t0)/.45)
 c.save();c.filter='blur(14px)';c.drawImage(layer(kind,0,0),-500,-200,LW*1.2,LH*1.2);c.restore();c.fillStyle='rgba(40,20,40,.22)';c.fillRect(0,0,W,H)
 c.save();c.translate(x+25*sin(t*1.3),y+(1-u)*600+8*sin(t*2));c.scale(s,s);c.rotate(rot+.02*sin(t*1.7));c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.moveTo(-760,520);c.lineTo(-300,140);c.lineTo(-170,300);c.lineTo(-560,700);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
 c.beginPath();c.ellipse(-150,150,190,150,-.5,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()
 fn(c)
 if(thumb){c.lineWidth=12;c.beginPath();c.ellipse(-210,40,62,105,.5,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()}
 c.restore()}
export function pagerBody(c,on,msg,s=1){  // pager at origin (insert scale)
 c.save();c.scale(s,s);c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.roundRect(-230,-150,460,250,44);c.fillStyle='#2e3038';c.fill();c.stroke()
 c.beginPath();c.roundRect(-195,-115,330,140,18);c.fillStyle=on?'#c8ec7a':'#8fa070';c.fill();c.lineWidth=9;c.stroke()
 if(on&&msg){c.fillStyle='#1d2a12';c.textAlign='center';c.textBaseline='middle';const L=msg.split('|');c.font='900 '+(L.length>1?50:64)+'px monospace';L.forEach((l,i)=>c.fillText(l,-30,-45+(i-(L.length-1)/2)*56))}
 ;[[175,-60],[175,30]].forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,22,0,2*PI);c.fillStyle=i?'#e5484d':'#5f6370';c.fill();c.lineWidth=9;c.stroke()})
 c.restore()}
export function waves(c,x,y,r,k=2){c.save();c.lineWidth=8;c.strokeStyle=INK;for(let i=0;i<k;i++){c.beginPath();c.arc(x,y,r+i*r*.45,-.5,.5);c.stroke();c.beginPath();c.arc(x,y,r+i*r*.45,PI-.5,PI+.5);c.stroke()}c.restore()}
export function rr(c,x,y,w,h,f,l=6,d=0){c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
export function tx(c,s,x,y,n,f,font='900 '){c.font=font+n+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)}
export const dark=(c,a)=>{if(a<=0)return;const g=c.createRadialGradient(960,560,250,960,560,1100);g.addColorStop(0,'rgba(20,10,30,0)');g.addColorStop(1,'rgba(20,10,30,'+a+')');c.fillStyle=g;c.fillRect(0,0,1920,1080)}

// ---- G scene ----
const tt='teletext',dg='dogshow',tg='tvguide',pg='pager',bg='bait_guess'
let SH:any=null
function shots(S){return [
 [S.t0,'living97',1.0,1.08,1000,1150,1000,990,3],
 [T.w(tt,'Videotext')-.15,'living97',1.85,2.0,1560,1600,1010,1000,8],
 [T.w(tt,'weiter')-.25,'living97',2.9,3.1,1782,1782,920,915,12],
 [T.w(dg,'Im')-.1,'living97',1.25,1.34,1350,1420,1020,1010,4],
 [T.w(dg,'Hund')-.25,'living97',2.7,2.85,1782,1782,925,920,12],
 [T.w(dg,'Wurst')-.2,'living97',2.2,2.35,1520,1560,1250,1245,9],
 [T.w(tg,'Kein')-.25,'living97',1.55,1.65,980,1030,1080,1070,6],
 [T.w(tg,'blätterst')-.2,'mag'],
 [T.w(tg,'Und',2)-.1,'living97',2.05,2.5,960,960,1050,1040,9],
 [T.w(tg,'Außer')-.1,'living97',1.4,1.5,1050,1100,1060,1050,5],
 [T.s(pg)-.2,'living97',1.1,1.18,1000,1050,1020,1010,3],
 [T.w(pg,'Brunnen')-.3,'pager'],
 [T.w(pg,'Antworten')-.15,'living97',1.6,1.7,960,990,1100,1095,8],
 [T.w(pg,'Also')-.15,'living97',1.2,1.1,1100,1150,1010,1010,4],
 ...(T.has(bg)?[[T.s(bg)-.15,'living97',1.5,1.6,1300,1330,1100,1095,6]]:[]),
]}
function teletext(c,t,sw){  // page 100 inside TV97 (mid coords)
 const {x,y,w,h}=TV97;c.save();c.beginPath();c.roundRect(x,y,w,h,26);c.clip();c.fillStyle='#000';c.fillRect(x,y,w,h)
 c.translate(x+16-sw*w*.9,y+6);c.textAlign='left';c.textBaseline='top';c.font='bold 17px monospace'
 c.fillStyle='#fff';c.fillText('100 VIDEOTEXT  Mi 18.06.',10,10)
 c.fillStyle='#1f3ad0';c.fillRect(8,32,w-16,40);c.fillStyle='#ffe14d';c.font='bold 30px monospace';c.fillText('NACHRICHTEN',22,36)
 const L=[['#3ad0ff','Wetter: sonnig, 24 Grad   101'],['#7cdd59','Fussball: Derby heute 104'],['#fff','Hitparade: neue Nr. 1 300'],['#ff8a3d','Verkehr: Stau am Ring  150'],['#ffe14d','Lotto: Zahlen vom Mi.  555']]
 c.font='bold 15px monospace';L.forEach(([col,s],i)=>{c.fillStyle=col;c.fillText(s,12,84+i*22)})
 for(let i=0;i<12;i++){c.fillStyle=['#e53b3b','#3ad0ff','#7cdd59','#ffe14d','#c33ad2','#fff'][i%6];c.fillRect(10+i*23,h-18,20,10)}
 c.restore()}
function dogTV(c,t){        // generic cartoon police-dog show (no real series)
 const {x,y,w,h}=TV97;c.save();c.beginPath();c.roundRect(x,y,w,h,26);c.clip()
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ff8a3d');g.addColorStop(.6,'#ffd27a');g.addColorStop(1,'#5c8f45');c.fillStyle=g;c.fillRect(x,y,w,h)
 c.fillStyle='#fff6c0';c.beginPath();c.arc(x+w*.72,y+h*.42,38,0,2*PI);c.fill()
 for(let i=0;i<10;i++){c.strokeStyle='#fff6c055';c.lineWidth=6;const a=i/10*2*PI+t*.3;c.beginPath();c.moveTo(x+w*.72,y+h*.42);c.lineTo(x+w*.72+200*cos(a),y+h*.42+200*sin(a));c.stroke()}
 c.fillStyle='#3a2a2a';c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w*.18,y+h*.72);c.lineTo(x+w*.5,y+h*.68);c.lineTo(x+w*.62,y+h);c.fill()
 // dog silhouette on the rock (heroic, head up), bobbing
 const bx=x+w*.33,by=y+h*.7+2*sin(t*6);c.save();c.translate(bx,by);c.fillStyle='#2a2238'
 c.beginPath();c.ellipse(0,-34,52,22,-.15,0,2*PI);c.fill()
 c.beginPath();c.moveTo(30,-50);c.lineTo(52,-92);c.lineTo(80,-84);c.lineTo(66,-48);c.fill()
 c.beginPath();c.moveTo(54,-92);c.lineTo(52,-114);c.lineTo(64,-98);c.lineTo(72,-116);c.lineTo(76,-92);c.fill()
 c.fillRect(-40,-24,10,26);c.fillRect(-20,-22,10,24);c.fillRect(22,-24,10,26);c.fillRect(36,-26,10,28)
 c.beginPath();c.moveTo(-48,-40);c.quadraticCurveTo(-80,-60,-84,-30);c.lineTo(-50,-30);c.fill()
 c.fillStyle='#1f3a7a';c.fillRect(48,-124,30,10);star(c,10,-38,9,'#ffcf3f');c.restore()
 c.fillStyle='#211424cc';c.fillRect(x,y+h-34,w,34);c.fillStyle='#ffe14d';c.font='900 22px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('DER SPÜRHUND',x+w/2,y+h-17)
 c.restore()}
function staticTV(c,t,a){const {x,y,w,h}=TV97;c.save();c.beginPath();c.roundRect(x,y,w,h,26);c.clip();c.globalAlpha=a
 for(let i=0;i<40;i++){const k=(floor(t*30)*31+i*17)%97/97;c.fillStyle=k>.5?'#eee':'#444';c.fillRect(x,y+i*h/40,w,h/40+1)}
 for(let i=0;i<120;i++){const k=(floor(t*30)*13+i*7919)%1000;c.fillStyle=k%2?'#fff':'#000';c.fillRect(x+(k%w),y+((k*7)%h),6,4)}c.restore()}
function screenGlow(c,col,a){const {x,y,w,h}=TV97;c.save();c.globalAlpha=a;const g=c.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,420);g.addColorStop(0,col);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-420,y-300,w+840,h+700);c.restore()}
function magProp(c,x,y,s,flip=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.15+flip*.3);rr(c,-46,-62,92,124,'#ffe14d',5,4);rr(c,-40,-56,80,26,'#e53b3b',0);tx(c,'TV',0,-43,22,'#fff');rr(c,-34,-20,68,44,'#3ad0ff',3,3);tx(c,'20:15',0,40,18,INK);c.restore()}
function vhs(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);rr(c,-90,-52,180,104,'#26222e',6,6);rr(c,-70,-44,140,40,'#fffaf0',4,3);c.fillStyle=INK;c.font='italic 900 15px Montserrat, sans-serif';c.textAlign='center';c.fillText('NICHT',0,-30);c.fillText('ÜBERSPIELEN!',0,-12);for(const k of [-1,1]){c.beginPath();c.arc(k*38,22,16,0,2*PI);c.fillStyle='#555';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}c.restore()}
function pagerSmall(c,x,y,s,beep,t){c.save();c.translate(x+(beep?4*sin(t*80):0),y);c.scale(s,s);rr(c,-35,-17,70,34,'#2e3038',6,8);rr(c,-27,-11,40,20,beep?'#b8e070':'#7f9068',4,4);c.restore();if(beep)waves(c,x,y,40*s+10)}
export function draw(c,t,S){
 if(!SH)SH=shots(S)
 const W=1920,H=1080,{row,e}=pick(SH,t),kind=row[1]
 const on=T.s(tt)-.35, swipe=T.w(tt,'weiter'), crack=T.w(tt,'knistert')-.1, dogOn=T.s(dg)-.15
 const wurstB=T.w(dg,'Wurst'), capT=T.w(dg,'Polizeihund'), mid=(T.s(tg)+T.e(tg))/2
 const tvMode=t<on?0:t<crack?1:t<crack+.9?2:t<dogOn?2:t<T.s(tg)?3:4
 if(kind==='mag'){
  const k=floor((t-row[0])/.55)
  insert(c,t,'living97',row[0],(c)=>{
   c.save();c.translate(60,-40);c.rotate(.04);rr(c,-330,-230,660,420,'#fffaf0',10,8);line2(c,0,-230,0,190)
   for(let side of [-1,1]){const x0=side<0?-310:20;for(let i=0;i<6;i++){const yy=-200+i*62;c.fillStyle=['#e53b3b','#3a7bd5','#7cdd59','#ff8a3d','#c33ad2','#211424'][(i+k+(side>0?3:0))%6];c.font='900 26px Montserrat, sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(['18:00','19:30','20:15','21:45','22:30','23:15'][i],x0,yy);c.fillStyle='#211424';c.font='700 22px Montserrat, sans-serif';c.fillText(['Serie','Quiz','Spielfilm','Krimi','Show','Talk','Sport','News'][(i*3+k+(side>0?1:0))%8],x0+100,yy)}}
   const fl=((t-row[0])/.55)%1;if(fl<.5){c.save();c.scale(1-4*fl,1);rr(c,0,-230,330,420,'#fff6e0',8,8);c.restore()}
   c.restore()},{x:930,y:600,s:1.25,rot:-.05,thumb:false})
  kw(c,t,T.w(tg,'Netflix'),T.we(tg,'Netflix')+.8,'KEIN NETFLIX',960,170,130)
  return
 }
 if(kind==='pager'){
  const bt=T.w(pg,'Brunnen');insert(c,t,'living97',row[0],(c)=>{if(t>bt-.05&&(t*3.4%1)<.6)c.translate(5*sin(t*90),0);pagerBody(c,t>bt-.05,'BRUNNEN|17 UHR');if(t>bt-.05&&(t*3.4%1)<.6)waves(c,-30,-30,320)},{x:900,y:560,s:1.45})
  kw(c,t,T.w(pg,'Kein'),T.we(pg,'Name')+.8,'KEIN NAME',960,920,120)
  return
 }
 const v=cam(c,row,e)
 v.mid(()=>{
  // TV picture
  if(tvMode===1)teletext(c,t,t>swipe?.12*sin(clamp((t-swipe)/.6)*PI):0)
  if(tvMode===2)staticTV(c,t,1)
  if(tvMode>=3)dogTV(c,t)
  if(tvMode===1||tvMode===2)screenGlow(c,tvMode===1?'#3ad0ff55':'#ffffff55',1)
  if(tvMode>=3)screenGlow(c,'#ffb05066',1)
  if(t>on&&t<on+.12){c.fillStyle='#fff';c.fillRect(TV97.x,TV97.y+TV97.h/2-4,TV97.w,8)}
  // pager on the coffee table (before it's picked up)
  const pickT=T.w(pg,'Brunnen')-.3, beep=t>T.w(pg,'piept')-.1&&t<pickT&&(t*4%1)<.55
  if(t<pickT)pagerSmall(c,860,1212,1.2,beep,t)
  // --- Bruno
  const L=640,FY=1420
  let bx=1330,bf=false,bpose='idle',bface='smile'
  if(t<T.s(tt)){const u=clamp((t-S.t0)/(T.s(tt)-.3-S.t0));bx=mix(420,1330,smooth(u));bpose=u<1?'walk':'point';bface='curious'}
  else if(t<T.s(dg)){bpose='idle';bface=t<T.w(tt,'Videotext')?'curious':t<swipe?'think':t<crack?'grin':t<crack+1.2?'ouch':'annoyed'}
  else if(t<T.s(tg)){bx=820;bpose='idle';bface=t<wurstB?'smile':t<capT?'surprised':'laugh'}
  else if(t<T.s(pg)){bx=900;const fol=T.w(tg,'Und',2),aus=T.w(tg,'Außer');bpose=t<aus?'point':'wave';bface=t<T.w(tg,'Netflix')?'think':t<fol?'annoyed':t<T.w(tg,'weg')?'worried':t<aus?'shocked':'proud'}
  else{bx=1060;const ant=T.w(pg,'Antworten'),mund=T.w(pg,'Mund'),nein=T.w(pg,'Nein'),also=T.w(pg,'Also')
   bpose=t<ant?'idle':t<mund-.2?'idle':t<nein?'wave':t<also?'shrug':'point';bface=t<T.w(pg,'piept')?'smile':t<ant?'surprised':t<mund?'think':t<nein?'talk':t<also?'annoyed':'smug'
   if(t>also+.9){const u=clamp((t-also-.9)/1.4);bx=mix(1060,1500,smooth(u));bpose=u<1?'walk':'idle';bface='grin'}
   if(T.has(bg)&&t>T.s(bg)-.2){bx=1500;bf=true;bpose=t<TW(bg,'Tipp',.55)?'idle':'point';bface=t<TW(bg,'Tipp',.55)?'think':'smile'}}
  // --- Wurst
  const wh=185;let wx=bx+300,wf=false,wpose='idle',wface='happy',cap=0
  if(t<T.s(tt)){const u=clamp((t-S.t0-.4)/(T.s(tt)-.2-S.t0));wx=mix(180,1050,smooth(u));wpose=u<1?'walk':'idle'}
  else if(t<T.s(dg)){wx=700;wface=t>crack&&t<crack+1?'scared':'neutral';wpose=t>crack&&t<crack+.7?'bark':'idle'}
  else if(t<T.w(tg,'Kein')-.25){wx=1420;wface=t<wurstB?'listening':t<capT?'sly':'proud';cap=smooth((t-capT)/.25)
   if(t>capT+.9){const u=t-capT-.9;wx=1470-90*sin(u*1.6);wf=cos(u*1.6)>0;wpose='walk';wface='proud'}}
  else if(t<T.s(pg)){wx=300;cap=1;wface=t<T.w(tg,'weg')?'neutral':t<T.w(tg,'Außer')?'scared':'happy';wpose=t>T.w(tg,'Video')&&t<T.w(tg,'Video')+.7?'bark':'idle'}
  else{wx=bx-320;cap=1;const ant=T.w(pg,'Antworten');wface=t<T.w(pg,'piept')?'neutral':t<ant?'surprised':t<T.w(pg,'Nein')?'listening':'sulky';wf=false
   if(t>T.w(pg,'Also')+.9){wx=bx-300;wpose='walk'}}
  shadow(c,wx,FY,110);wurst(c,wx,FY,wh,t,{pose:wpose,face:wface,flip:wf});pcap(c,wx,FY,wh,wf,cap)
  shadow(c,bx,FY,170);bruno(c,bx,FY,L,t,{pose:bpose,face:bface,flip:bf})
  // props in Bruno's hand
    if(t>T.w(tg,'Kein')-.25&&t<T.w(tg,'Außer')){const [hx,hy]=handP(bx,FY,L);magProp(c,hx+20,hy-20,1.1)}
  if(t>T.w(tg,'Außer')&&t<T.s(pg)){const [hx,hy]=handW(bx,FY,L);vhs(c,hx+10,hy-40,.9,-.2+.05*sin(t*5))}
  if(t>T.w(pg,'Brunnen')&&t>T.w(pg,'Mund')-.2&&t<T.w(pg,'Nein')){const [hx,hy]=handW(bx,FY,L);pagerSmall(c,hx-30,hy+20,1.1,false,t)}
  // bursts
  if(t>T.w(pg,'piept')-.1&&t<T.w(pg,'piept')+1)burst(c,700,960,.4,'PIEP!',t-T.w(pg,'piept')+.1)
  if(t>capT&&t<capT+.9)burst(c,wx+180,FY-330,.38,'TADA!',t-capT)
  if(t>T.w(tg,'Video')&&t<T.w(tg,'Video')+.9)burst(c,wx+150,FY-300,.36,'WUFF!',t-T.w(tg,'Video'))
 })
 v.front()
 // swipe insert hand over the TV close-up
 if(row[0]===T.w(tt,'weiter')-.25&&t<crack+.2){const u=clamp((t-swipe)/.7);c.save();c.translate(1500-500*smooth(u),760+40*sin(u*PI));c.rotate(-.35);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
  c.beginPath();c.moveTo(600,500);c.lineTo(200,120);c.lineTo(80,250);c.lineTo(460,640);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
  c.beginPath();c.ellipse(100,110,150,120,-.5,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()
  c.beginPath();c.roundRect(-170,30,200,56,28);c.fill();c.stroke();c.restore()}
 if(tvMode===2&&kind==='living97'&&row[2]>2.5)noise(c,floor(t*30),.12)
 if(t>crack&&t<crack+1.2)burst(c,1500,230,.55,'KNISTER!',t-crack)
 kw(c,t,T.w(tt,'hundert'),T.we(tt,'hundert')+.8,'SEITE 100',960,960,130)
 kw(c,t,T.w(dg,'Millionen'),T.we(dg,'Millionen')+.8,'MILLIONEN',960,170,140)
 kw(c,t,capT,T.we(dg,'Polizeihund')+.9,'POLIZEIHUND',960,160,130,'#9fdcff')
 const weg=T.w(tg,'weg');dark(c,.6*smooth((t-weg+.2)/.4)*(1-smooth((t-T.w(tg,'Außer')+.2)/.3)))
 kw(c,t,T.w(tg,'immer'),T.we(tg,'immer')+.9,'FÜR IMMER',960,170,150)
 kw(c,t,T.w(pg,'fünf'),T.e(pg)+.9,'17 UHR · BRUNNEN',960,160,110)
 if(T.has(bg))cta(c,t,T.s(bg),TW(bg,'Kommentare',.8),T.e(bg)+.4,'comment',560,250,.8)
}
function line2(c,a,b,x,y){c.save();c.lineWidth=5;c.strokeStyle='#c9b9a0';c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();c.restore()}
export const sfx=():any[]=>{
 const S:any={t0:T.s(tt)-2.2};const L=shots(S),out:any[]=[...cuts(L)]
 for(let k=0;k<6;k++)out.push([S.t0+.2+k*.32,'step',.35])
 out.push([T.s(tt)-.35,'tv_click',.8],[T.w(tt,'weiter'),'whoosh',.4],[T.w(tt,'knistert')-.1,'static',.8])
 out.push([T.s(dg)-.15,'tv_click',.6],[T.w(dg,'Hund'),'bark',.4],[T.w(dg,'Polizeihund'),'pop',.8],[T.w(dg,'Polizeihund')+.3,'sparkle',.5])
 for(let k=0;k<4;k++)out.push([T.w(dg,'Polizeihund')+1+k*.4,'step',.3])
 out.push([T.w(tg,'Netflix'),'pop',.6]);for(let k=0;k<5;k++)out.push([T.w(tg,'blätterst')+k*.55,'paper',.6])
 out.push([T.w(tg,'immer'),'thud',.6],[T.w(tg,'Außer'),'tape_click',.8],[T.w(tg,'Video'),'bark',.7])
 for(let k=0;k<4;k++)out.push([T.w(pg,'piept')+k*.25,'pager',.7])
 out.push([T.w(pg,'Brunnen'),'beep',.6],[T.w(pg,'Kein'),'pop',.5],[T.w(pg,'Mund'),'click',.4],[T.w(pg,'fünf'),'pop',.6])
 for(let k=0;k<4;k++)out.push([T.w(pg,'Also')+.9+k*.35,'step',.35])
 if(T.has(bg))out.push([T.s(bg),'pop',.6],[TW(bg,'Kommentare',.8),'button',.8],[TW(bg,'Kommentare',.8),'sparkle',.6])
 return out}
