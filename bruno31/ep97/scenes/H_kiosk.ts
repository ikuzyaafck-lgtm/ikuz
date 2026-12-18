// Segment H (kiosk "Büdchen"): kiosk, tamagotchi, pay (owner: agent 2)
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow} from '../../core/style'
import {sin,cos,PI,floor,clamp,smooth,mix,burst,kw} from '../kit'
import {KW97} from '../loc/kiosk97'
import {pick,cam,cuts,handP,wHead,pcap,insert,rr,tx,star,waves} from './G_living'
export const lines=["kiosk","tamagotchi","pay"]
const INK='#211424',k='kiosk',tm='tamagotchi',py='pay'
let SH:any=null
function shots(S){return [
 [S.t0,'kiosk97',1.0,1.06,1150,1300,960,950,3],
 [T.w(k,'Kaugummi')-.2,'kiosk97',2.4,2.55,1560,1600,930,925,10],
 [T.w(k,'Typ')-.2,'kiosk97',1.7,1.8,1340,1380,990,985,6],
 [T.w(k,'Wurst')-.2,'kiosk97',1.55,1.65,820,860,1130,1125,6],
 [T.s(tm)-.1,'kiosk97',2.5,2.6,1520,1520,890,890,12],
 [T.w(tm,'Was')-.1,'kiosk97',1.8,1.85,1200,1220,990,985,8],
 [T.w(tm,'Hand')-.25,'pocket'],
 [T.w(tm,'ChatGPT',2)-.2,'kiosk97',1.5,1.6,1420,1450,1050,1045,6],
 [T.s(py)-.1,'kiosk97',1.9,2.0,1300,1330,980,975,8],
 [T.w(py,'Mark')-.25,'coins'],
 [T.w(py,'Kopf')-.15,'kiosk97',2.2,2.4,1080,1080,1040,1030,9],
 [T.w(py,'Euro')-.3,'kiosk97',1.15,1.08,1300,1300,990,990,4],
]}
function egg(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.ellipse(0,0,40,50,0,0,2*PI);c.fillStyle='#ff8ac0';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 rr(c,-22,-26,44,34,'#c8ec7a',4,6)
 const bl=(t*2%1)<.5;c.fillStyle=INK;for(const [a,b] of [[-8,-16],[0,-16],[8,-16],[-12,-8],[-4,-8],[4,-8],[12,-8],[-8,0],[8,0]])c.fillRect(a-3+(bl?2:0),b-3,6,6)
 for(let i=0;i<3;i++){c.beginPath();c.arc(-16+i*16,26,7,0,2*PI);c.fillStyle='#ffe14d';c.fill();c.lineWidth=3;c.stroke()}
 c.restore()}
function card(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);rr(c,-50,-32,100,64,'#3a7bd5',5,8);rr(c,-38,-14,22,18,'#ffcf3f',3,3);rr(c,-38,12,76,6,'#fff',0);c.restore()}
function treat(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=4;c.strokeStyle=INK;c.fillStyle='#e9c27a';c.beginPath();c.rect(-18,-6,36,12);c.fill();c.stroke();for(const a of [-1,1])for(const b of [-1,1]){c.beginPath();c.arc(a*20,b*7,8,0,2*PI);c.fill();c.stroke()}c.restore()}
function coin(c,x,y,r,lab,col='#d9c27a'){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill();c.lineWidth=r*.1;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(x,y,r*.78,0,2*PI);c.lineWidth=r*.05;c.stroke();tx(c,lab,x,y,r*.6,INK)}
export function draw(c,t,S){
 if(!SH)SH=shots(S)
 const {row,e}=pick(SH,t),kind=row[1]
 if(kind==='pocket'){
  const h0=T.w(tm,'Hand'),lr=T.w(tm,'leer'),u=smooth((t-h0)/.5),out=smooth((t-lr+.1)/.3)
  c.fillStyle='#e0302a';c.fillRect(0,0,1920,1080);for(let y=0;y<1080;y+=60){c.fillStyle='#c8281f44';c.fillRect(0,y,1920,6)}
  rr(c,460,380,1000,520,'#b8221a',12,40);c.save();c.lineWidth=8;c.strokeStyle='#8a1610';c.setLineDash([24,18]);c.beginPath();c.roundRect(490,410,940,460,30);c.stroke();c.restore()
  // hand slides into the pocket, then pulls out empty, palm up
  const hx=mix(1500,1080,u)+mix(0,250,out),hy=mix(1100,700,u)-mix(0,320,out)
  c.save();c.translate(hx,hy);c.rotate(-.5+out*.4);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
  c.beginPath();c.moveTo(500,500);c.lineTo(140,80);c.lineTo(20,200);c.lineTo(380,620);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
  c.beginPath();c.ellipse(20,40,170,130,-.6,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke();c.restore()
  if(out<1){c.save();c.beginPath();c.rect(0,380,1920,700);c.clip();rr(c,460,640,1000,260,'#b8221a',12,40);c.restore()}   // pocket flap over the hand
  if(t>lr)burst(c,1450,260,.55,'LEER!',t-lr)
  return
 }
 if(kind==='coins'){
  const m=T.w(py,'Mark');insert(c,t,'kiosk97',row[0],(c)=>{coin(c,-40,-60,95,'1 DM');coin(c,110,-20,70,'50');coin(c,20,70,60,'10','#c9843a');coin(c,160,90,48,'5','#c9843a')},{x:880,y:600,s:1.3,thumb:false})
  kw(c,t,m,T.we(py,'Mark')+.9,'MARK',960,170,150)
  return
 }
 const v=cam(c,row,e)
 v.mid(()=>{
  const FY=1440,L=640,wh=185
  // egg toy on the ledge
  egg(c,1470,995,1.1,t)
  // sparkle highlights on goods (gum jar / sherbet / stickers)
  ;[['Kaugummi',1310,960],['Brausepulver',1850,960],['Sticker',1665,960]].forEach(([w,x,y]:any)=>{const a=T.w(k,w);if(t>a&&t<a+1.2){const s=smooth((t-a)/.2)*(1-smooth((t-a-.9)/.3));c.save();c.globalAlpha=s;star(c,x,y-90,26+6*sin(t*12),'#fff6a0');c.restore()}})
  // kiosk man inside the window (clipped above the ledge)
  const mx=1640,lean=t>T.w(k,'Typ')&&t<T.w(k,'Umsonst')+.5?18*sin(clamp((t-T.w(k,'Typ'))/.4)*PI/2):0
  c.save();c.beginPath();c.rect(KW97.x,KW97.y,KW97.w,KW97.ledge-KW97.y-20);c.clip();c.translate(mx,1240);c.rotate(-lean*.004+.01*sin(t*2));extra(c,0,0,560,t,5);c.restore()
  // --- Bruno + Wurst
  let bx=1000,bpose='idle',bface='smile',wx=450,wpose='idle',wface='happy',wf=false,wy=0
  const tr=T.w(k,'Leckerli'),cat=tr+.75
  if(t<T.s(k)){const u=clamp((t-S.t0)/(T.s(k)-.3-S.t0));bx=mix(250,1000,smooth(u));wx=bx-550;bpose=wpose=u<1?'walk':'idle';bface='curious'}
  else if(t<T.s(tm)){bface=t<T.w(k,'Typ')?'curious':t<tr?'smile':'laugh';wface=t<tr?'happy':t<cat?'surprised':'proud';if(t>tr+.35&&t<cat+.2){wy=-120*sin(clamp((t-tr-.35)/.6)*PI)};wpose=t>cat&&t<cat+.6?'bark':'idle'}
  else if(t<T.s(py)){const ch=T.w(tm,'ChatGPT'),c2=T.w(tm,'ChatGPT',2);bface=t<T.w(tm,'Was')?'curious':t<ch?'think':t<c2?'shocked':t<T.w(tm,'Tamagotchi')?'surprised':'laugh';bpose=t<T.w(tm,'Was')?'point':t<c2&&t>ch?'panic':'idle';wface=t<c2?'listening':'happy'}
  else{const pz=T.w(py,'Piept'),kf=T.w(py,'Kopf'),eu=T.w(py,'Euro');bpose=t<pz+.8?'point':t<kf?'idle':t<eu?'idle':'shrug';bface=t<T.w(py,'Karte')?'smile':t<pz?'smug':t<pz+1?'stunned':t<kf?'neutral':t<T.w(py,'Fast')?'think':t<eu?'dizzy':'grin';wface=t>pz&&t<pz+1?'surprised':'neutral'}
  shadow(c,wx,FY,110);wurst(c,wx,FY+wy,wh,t,{pose:wpose,face:wface,flip:wf})
  shadow(c,bx,FY,170);bruno(c,bx,FY,L,t,{pose:bpose,face:bface})
  // treat flies from the ledge into Wurst's mouth
  if(t>tr&&t<cat){const u=clamp((t-tr)/(cat-tr)),[hx,hy]=wHead(wx,FY+wy,wh);treat(c,mix(1400,hx+20,u),mix(1000,hy,u)-260*sin(u*PI),1.3);}
  if(t>cat&&t<cat+1)burst(c,wx+200,FY-360,.38,'HAPP!',t-cat)
  // card at the counter / egg pointing
  if(t>T.s(py)&&t<T.w(py,'Piept')+.8){const [hx,hy]=handP(bx,FY,L);card(c,hx+30,hy-8,1,-.1)}
  if(t>T.w(py,'Piept')&&t<T.w(py,'Piept')+1.2)burst(c,1420,820,.42,'…',t-T.w(py,'Piept'))
 })
 v.front()
 kw(c,t,T.w(k,'Umsonst'),T.we(k,'Umsonst')+.9,'UMSONST',960,160,140)
 {const w=T.words(tm).find(x=>/^(neunzehn|1997)/i.test(x.w));if(w)kw(c,t,w.s,w.e+.6,'1997?',960,160,140)}
 kw(c,t,T.w(tm,'Tamagotchi'),T.we(tm,'Tamagotchi')+.9,'TAMAGOTCHI',960,160,130,'#ffb0d8')
 kw(c,t,T.w(py,'zwei'),T.we(py,'zwei')+.8,'÷ 2',1500,260,160)
 kw(c,t,T.w(py,'fünfundneunzig')-.2,T.e(py)+1,'1 € = 1,95 DM',960,160,120)
}
export const sfx=():any[]=>{
 const S:any={t0:T.s(k)-2.2},out:any[]=[...cuts(shots(S))]
 for(let i=0;i<6;i++)out.push([S.t0+.15+i*.33,'step',.35])
 out.push([T.s(k)-.2,'ring_bell',.5]);for(const w of ['Kaugummi','Brausepulver','Sticker'])out.push([T.w(k,w),'sparkle',.4])
 out.push([T.w(k,'Leckerli'),'whoosh',.4],[T.w(k,'Leckerli')+.75,'chew',.7],[T.w(k,'Leckerli')+.8,'bark',.6],[T.w(k,'Umsonst'),'pop',.6])
 out.push([T.s(tm)+.2,'beep',.4],[T.w(tm,'Hand'),'rustle',.6],[T.w(tm,'leer'),'boing',.6],[T.w(tm,'Tamagotchi'),'pop',.6])
 out.push([T.w(py,'Karte')+.2,'click',.4],[T.w(py,'Mark'),'coin',.8],[T.w(py,'Mark')+.25,'coin',.6],[T.w(py,'zwei'),'pop',.5],[T.w(py,'fünfundneunzig'),'cash',.7])
 return out}
