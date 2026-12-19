// Segment H (night1): evening → night in Bruno's room; 5000 s < half a night's sleep; alarm 1 h 20 min; alarms at 2:00 / 3:20 / 4:40,
// each time a sleepy online order (Kopfkissen, Mixer, … Schlauchboot); Q2. Dark room lit only by the phone (Fix_Handylicht). Owner: agent 2.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,qcard,view2,light,darkness,tod,layer,pen,LW,LH} from '../kit'
import {lookBg,lookChars,nightAmt} from '../look'
import {INK} from '../ui'
import {ROOMWIN} from '../loc/roomEU'
import {pick,scr,handPhone,phoneShell,phonePt,cutFlash} from './D_cafe'
export const lines=["night1","alarms","q2"]
const B=()=>({s:T.s('night1'),nacht:T.w('night1','Nacht'),fuenf:T.w('night1','Fünftausend'),schlaf:T.w('night1','Schlaf'),wecker:T.w('night1','Wecker'),stunde:T.w('night1','Stunde'),ne:T.e('night1'),
 as:T.s('alarms'),w1:T.w('alarms','Wecker',1),best:T.w('alarms','bestellst'),kissen:T.w('alarms','Kopfkissen'),drei:T.w('alarms','Drei'),w2:T.w('alarms','Wecker',2),mixer:T.w('alarms','Mixer'),vier:T.w('alarms','Vier'),w3:T.w('alarms','Wecker',3),weiss:T.w('alarms','weißt'),kaufst:T.w('alarms','kaufst'),ae:T.e('alarms'),
 q:T.s('q2'),augen:T.w('q2','Augen'),frage:T.w('q2','Frage'),qe:T.e('q2')})
const shots=(b,S)=>[[S.t0,'eve'],[b.fuenf-.3,'bed'],[b.wecker-.15,'set'],[b.as-.15,'a1'],[b.best-.1,'shop1'],[b.drei-.1,'a2'],[b.mixer-.35,'shop2'],[b.vier-.1,'a3'],[b.weiss-.1,'shop3'],[b.q-.1,'q2']]
const BX=520,BY=1190,BH=620,WX=1640,WY=1350
// blanket over Bruno's legs (mid coords)
function blanket(c){const {p,o}=pen(c);c.save();c.lineJoin='round';c.beginPath();c.moveTo(110,1010);c.quadraticCurveTo(300,960,520,1000);c.quadraticCurveTo(760,1040,950,990);c.lineTo(965,1185);c.lineTo(95,1185);c.closePath()
 c.fillStyle='#6a7ad0';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.clip();for(let i=0;i<10;i++)o(160+i*85,1060+(i%2)*60,14,14,i%3?'#ffcf3f':'#ff7a9a',0);c.restore()}
function inBed(c,t,face,tilt=0){shadow(c,BX,BY,90);bruno(c,BX,BY,BH,t,{pose:'phone',face,tilt});blanket(c)}
function wurstRug(c,t){shadow(c,WX,WY,60);wurst(c,WX,WY,180,t,{pose:'idle',face:'sleepy',flip:true})}
// phone-only light (screen coords of the phone), like Fix_Handylicht; k = how dark (0..1)
function phoneLight(c,t,sx,sy,k,ring=0){if(k<=0)return;const fl=.85+.15*sin(t*23)*sin(t*7)+(ring?.25*abs(sin(t*30)):0)
 darkness(c,.94*k,[[sx,sy,600*fl,1],[sx+60,sy-140,460,.7],[1700,300,420,.25]],'#02041a')
 light(c,sx,sy,760,'#1f5bff',.8*fl*k);light(c,sx+200,sy-160,460,'#3a6cff',.5*fl*k);light(c,sx-200,sy-160,420,'#3a6cff',.4*fl*k);light(c,sx,sy,70,'#e8f0ff',.9*k)}
// window at night: moon + lit windows opposite (far layer)
function nightWin(c,v,k){if(k<=0)return;v.far(()=>{const {x,y,w,h}=ROOMWIN;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalAlpha=k;c.fillStyle='#0c1238';c.fillRect(x,y,w,h)
 c.beginPath();c.arc(x+380,y+110,46,0,2*PI);c.fillStyle='#fff6d8';c.fill();for(let i=0;i<6;i++){const wx=x+30+i*80,wy=y+h-110+(i%2)*40;c.fillStyle=i%3?'#ffc870':'#1a2050';c.fillRect(wx,wy,34,44)}c.restore()
 light(c,x+380,y+110,200,'#fff6d8',.5*k);for(let i=0;i<6;i++)if(i%3)light(c,x+47+i*80,y+h-88+(i%2)*40,70,'#ffc86e',.6*k)})}
// shop app screen (inside phoneShell)
const ITEMS=[['KOPFKISSEN','24,99 €'],['MIXER','39,99 €'],['TOASTER','19,99 €'],['LAVALAMPE','29,99 €'],['GARTENZWERG','12,99 €'],['SCHLAUCHBOOT','49,99 €']]
function itemIcon(c,i,s){c.save();c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle=INK
 const R=(x,y,w,h,f,d=10)=>{c.beginPath();c.roundRect(x,y,w,h,d);c.fillStyle=f;c.fill();c.stroke()}
 if(i===0){R(-90,-50,180,100,'#fffaf0',40);c.beginPath();c.moveTo(-60,0);c.lineTo(60,0);c.strokeStyle='#8fc8e8';c.stroke()}
 if(i===1){R(-40,-80,80,110,'#cfeeff',12);R(-55,30,110,50,'#e5302a',12);c.beginPath();c.moveTo(-20,-10);c.lineTo(20,10);c.stroke()}
 if(i===2){R(-80,-40,160,90,'#cfd3dc',20);R(-50,-60,30,30,'#e8a070',6);R(10,-60,30,30,'#e8a070',6)}
 if(i===3){R(-30,-80,60,110,'#ff7a5a',26);R(-45,30,90,40,'#3a3a44',8)}
 if(i===4){c.beginPath();c.moveTo(0,-90);c.lineTo(40,-20);c.lineTo(-40,-20);c.closePath();c.fillStyle='#e5302a';c.fill();c.stroke();c.beginPath();c.arc(0,10,34,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke();R(-40,40,80,40,'#2f7bff',10)}
 if(i===5){c.beginPath();c.ellipse(0,0,110,50,0,0,2*PI);c.fillStyle='#ffd84a';c.fill();c.stroke();c.beginPath();c.ellipse(0,0,70,24,0,0,2*PI);c.fillStyle='#4fb0f0';c.fill();c.stroke()}
 c.restore()}
function shopScreen(c,w,h,i,bought){c.fillStyle='#ffffff';c.fillRect(-w/2,-h/2,w,h);c.fillStyle='#ff7a2a';c.fillRect(-w/2,-h/2,w,h*.12);text(c,'SHOP',0,-h*.44,w*.09,'#fff',0)
 c.beginPath();c.roundRect(-w*.42,-h*.36,w*.84,h*.05,h*.025);c.fillStyle='#eef0f4';c.fill()
 c.beginPath();c.roundRect(-w*.4,-h*.28,w*.8,h*.3,20);c.fillStyle='#f4f1ea';c.fill();c.save();c.translate(0,-h*.13);itemIcon(c,i,w/420*1.3);c.restore()
 text(c,ITEMS[i][0],0,h*.08,w*(ITEMS[i][0].length>10?.075:.09),'#211424',0,'#211424',w*.9);text(c,ITEMS[i][1],0,h*.15,w*.08,'#e5302a',0)
 c.beginPath();c.roundRect(-w*.38,h*.23,w*.76,h*.09,h*.045);c.fillStyle=bought?'#4fd17a':'#ff7a2a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();text(c,bought?'GEKAUFT ✓':'JETZT KAUFEN',0,h*.275,w*.075,'#fff',0)}
// night insert background + hand + phone with a custom screen
function nightInsert(c,t,scr){c.save();c.filter='blur(16px)';c.drawImage(layer('roomEU',0,0),-600,-250,LW*1.25,LH*1.25);c.restore();tod(c,2);c.fillStyle='rgba(2,4,26,.72)';c.fillRect(0,0,1920,1080)
 light(c,960,520,900,'#1f5bff',.5);handPhone(c,980,520+6*sin(t*2),420,-.05,(c,x,y,w,r)=>phoneShell(c,x,y,w,r,scr),300,1400)
 c.save();c.globalCompositeOperation='multiply';c.fillStyle='rgba(120,140,220,.55)';c.beginPath();c.rect(0,900,1920,180);c.fill();c.restore()}
export function draw(c,t,S){
 const b=B(),sh=pick(t,shots(b,S),S.t1),{n,u,e}=sh
 if(n==='eve'||n==='bed'||n==='a1'||n==='a2'||n==='a3'||n==='q2'){
  const L:any=n==='eve'?{a:'evening',b:'night',u:(t-(b.nacht-.8))/2}:'night',nt=n==='eve'?clamp((t-(b.nacht-.8))/2):1
  const cam:any={eve:[1.05,1.12,1250,1300,1000],bed:[1.6,1.7,640,620,850],a1:[1.35,1.4,900,860,900],a2:[2.1,2.25,600,580,780],a3:[1.75,1.85,700,650,820],q2:[1.15,1.22,1000,900,940]}[n]
  const ring=n==='a1'&&t>b.w1&&t<b.w1+.9||n==='a2'&&t>b.w2&&t<b.w2+.9||n==='a3'&&t>b.w3&&t<b.w3+.9
  const jx=ring?6*sin(t*80):0
  const v=view2(c,'roomEU',mix(cam[0],cam[1],e),mix(cam[2],cam[3],e)+jx,cam[4])
  lookBg(c,L);nightWin(c,v,nt)
  let px=0,py=0
  v.mid(()=>{wurstRug(c,t)
   if(n==='eve'){const bx=1380;shadow(c,bx,1440,110);bruno(c,bx,1440,650,t,{pose:'phone',face:'curious'});[px,py]=phonePt(bx,1440,650)}
   else{const face=n==='bed'?(t>b.schlaf?'worried':'curious'):n==='a1'?(t>b.w1?'scared':'aah'):n==='a2'?(t>b.w2?'worried':'aah'):n==='a3'?'dizzy':(t>b.augen?'smug':'worried')
    inBed(c,t,face,n==='a3'?.05*sin(t*2):0);[px,py]=phonePt(BX,BY,BH)}})
  v.front();lookChars(c,L)
  const [sx,sy]=scr(v,px,py);phoneLight(c,t,sx,sy,n==='eve'?nt:n==='q2'?1-.25*smooth((t-b.augen)/2):1,ring)
  if(n==='bed')kw(c,t,b.fuenf,b.wecker-.2,'5.000 s',1450,240,170,'#ffffff')
  const clk=(t0,s,wt)=>{kw(c,t,t0,sh.b,s,1480,190,190,'#9fc0ff');if(t>wt)burst(c,min(1650,sx+360),min(860,max(460,sy+60)),.7,'RIIING!',t-wt)}
  if(n==='a1')clk(b.as,'02:00',b.w1);if(n==='a2')clk(b.drei,'03:20',b.w2);if(n==='a3')clk(b.vier,'04:40',b.w3)
  if(n==='q2')qcard(c,t,b.q,b.qe+2.0,'Was passiert','bei 5.000?')
 }
 if(n==='set')nightInsert(c,t,(c,w,h)=>{c.fillStyle='#0d1030';c.fillRect(-w/2,-h/2,w,h);text(c,'WECKER',0,-h*.36,w*.09,'#9fc0ff',0)
  const on=t>b.stunde;text(c,'1 h 20 min',0,-h*.12,w*.15,'#ffffff',0,'#000',w*.9)
  c.beginPath();c.roundRect(-w*.17,h*.06,w*.34,w*.17,w*.085);c.fillStyle=on?'#4fd17a':'#5a6078';c.fill();c.beginPath();c.arc(on?w*.085:-w*.085,h*.06+w*.085,w*.07,0,2*PI);c.fillStyle='#fff';c.fill()
  text(c,'jede Nacht · 4×',0,h*.3,w*.065,'#9fc0ff',0)})
 if(n==='shop1'||n==='shop2'||n==='shop3'){
  const i=n==='shop1'?0:n==='shop2'?1:t<b.kaufst-.1?2+floor((t-b.weiss)*3)%3:5,tap=n==='shop1'?b.kissen+.2:n==='shop2'?b.mixer+.15:b.kaufst
  nightInsert(c,t,(c,w,h)=>shopScreen(c,w,h,i,t>tap))
  if(t>tap)burst(c,1480,300,.55,n==='shop3'?'KLICK!':'GEKAUFT!',t-tap)}
 cutFlash(c,t,sh.a)
}
export const sfx=():any[]=>{const b=B(),S0=T.s('night1')-2.2;return [
 [S0+.3,'step',.3],[S0+1.2,'pager',.3],[b.nacht,'whoosh',.3],[b.fuenf-.3,'rustle',.35],[b.fuenf,'pop',.4],[b.wecker,'button',.5],[b.stunde,'click',.5],
 [b.as,'pop',.4],[b.w1,'alarm',.7],[b.w1+.1,'ring_phone',.4],[b.kissen+.2,'beep',.6],[b.drei,'pop',.4],[b.w2,'alarm',.7],[b.mixer+.15,'beep',.6],[b.vier,'pop',.4],[b.w3,'alarm',.7],
 [b.weiss,'click',.4],[b.weiss+.33,'click',.4],[b.weiss+.66,'click',.4],[b.kaufst,'beep',.6],[b.q,'pop',.6],[b.augen,'rustle',.3]]}
