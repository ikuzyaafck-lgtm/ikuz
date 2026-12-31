// epFB/full · P7 (361.6 → T.end): EPILOGUE. Blaulicht (ambulance, night road) → Krankenhaus (corridor, stretcher) → OP: «Die Ärztin sagt,
// Narkose …» → «10, 9, 8» (big numbers, picture blurs + darkens to black) → wakes up in his OWN room (brunoRoomNB, day): bed, «Deine Kappe»
// (cap on the hook), Wurst on the blanket, «Alles nur ein Traum» → TV news «EILMELDUNG · FC BLITZ DREHT 0:4 → 5:4» → runs to the
// Goldene Löwen yard: guard «Raus hier, Fan!» → «Ich zeig's Ihnen»: Augen zu, Haken, Schuss, noch einer, juggling (ball lands on his neck)
// → the scout drops his coffee → office: «10 MINUTEN SPÄTER», contract, Felix holds out the pen, signature + sparkle → question
// «Hättest du gegen deinen Trainer gespielt?» + comment pill → CTA over moving image: Wurst at the ball in front of the goal, red
// «ABONNIEREN» pill (pressed on «abonnier»), «Sonst schießt Wurst den nächsten Elfmeter» — she nudges it in, keeper dives the wrong way.
// No HUD in the epilogue (hud.json hides it). The lead adds the final fade to black. Times follow the VO via T.w.
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow,text} from '../../../core/style'
import * as BB from '../../../core/b'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,cta} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {man} from '../../../epMIL/people'
import {flash,shake} from '../../../epMIL/hud'
import {speed} from '../../../epMIL/props'
import {brunoFit} from '../../../epMIL/outfit'
import {brunoKit,kitMan,ball} from '../../fit'
import * as HS from '../../loc/hospitalFB'
import * as LW from '../../loc/loewenFB'
import * as BR from '../../../epNB/loc/brunoRoomNB'
const INK='#211424',F='Montserrat, sans-serif',SW=1920,SH=1080
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:361.6, blau:W('Blaulicht',361), kh:W('Krankenhaus',362), arzt:W('Die',363.2), nark:W('Narkose',364), zaehl:W('zählen',364.5),
 n10:W('10',366), n9:W('9',366.8), n8:W('8',368), auf:W('Du',369), wach:W('wachst',369), bett:W('In',370), kappe:W('Deine',371),
 wurstW:W('Wurst',372), decke:W('Decke',372.5), alles:W('Alles',373.4), traum:W('Traum',374), doch:W('Doch',374.5), fern:W('Fernsehen',375),
 sens:W('Sensation',375.8), fc:W('FC',377), null4:W('0',378.4), gew:W('gewinnt',379.3), fuenf:W('5',379.7), rennst:W('Du',381),
 sich:W('Der',383.4), raus:W('Raus',384.4), sagst:W('Du',385.6), zeigs:W('zeigs',386.6), augen:W('Augen',387.6), haken:W('Haken',388.6),
 schuss:W('Schuss',389.3), noch1:W('Und',390), noch2:W('Und',391), scout:W('Dem',392), faellt:W('fällt',393), kaffee:W('Kaffee',393.4),
 min10:W('10',394.7), vertrag:W('Vertrag',396), felixW:W('Und',397.2), stift:W('Stift',398.2), q:W('Hättest',399), qe:T.we('gespielt',400),
 komm:W("Schreib's",401), abo:W('abonnier',402.3), sonst:W('Sonst',403.2), wurst2:W('Wurst',404), elf:W('Elfmeter',404.6),
 t1:T.end}
// ---------------------------------------------------------------- helpers
const st=(c,x,y,h)=>shadow(c,x,y,h*.28)
// runtime-only SPECS patch (hair/hat/moustache) + optional kit colours; core untouched
function pman(c,kind,x,y,h,t,o:any={},K:any=null,patch:any={}){const SP:any=(BB as any).SPECS[kind],ks=Object.keys(patch),bak=ks.map(k=>SP[k])
 ks.forEach(k=>SP[k]=patch[k]);try{K?kitMan(c,kind,x,y,h,t,o,K):man(c,kind,x,y,h,t,o)}finally{ks.forEach((k,i)=>SP[k]=bak[i])}}
const SCRUB={shirt:'#8fd3c1',dark:'#62b29e',pants:'#5fae9a'}, MEDIC={shirt:'#e3262f',dark:'#b81a22',pants:'#2a2e3a'}
const GUARDK={shirt:'#24262e',dark:'#15161c',pants:'#24262e'}, GOLDK={shirt:'#e8b83a',dark:'#c9922a',pants:'#1c1c24',kit:true,socks:'#e8b83a',num:'#5a3a0a'}
// female doctor in mint scrubs (no hat, no bun)
const doctor=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'astro2',x,y,h,t,{...o,trousers:{c:'#5fae9a'}},SCRUB,{hairStyle:'bob'})}
const medic=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'astro',x,y,h,t,{...o,trousers:{c:'#2a2e3a'}},MEDIC,{})}
// new hospital extras (Kuzya 2026-12-31: more different people) — all core kinds, runtime colours only
const NURSE={shirt:'#9fc8ff',dark:'#6f9fe0',pants:'#6f9fe0'}, COAT={shirt:'#f4f6fb',dark:'#d6dae6',pants:'#3a4152'}, ROBE={shirt:'#c9a2d8',dark:'#a47cb8',pants:'#c9a2d8'}, GREEN={shirt:'#4fae7a',dark:'#3a8a5e',pants:'#3a8a5e'}
const nurse=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'mum',x,y,h,t,{...o,trousers:{c:'#6f9fe0'}},NURSE,{hat:'none'})}
const porter=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'newsboy',x,y,h,t,{...o,trousers:{c:'#3a4152'}},COAT,{hat:'none',hairStyle:'spiky'})}
const patient=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'drafter',x,y,h,t,{...o,trousers:{c:'#c9a2d8'}},ROBE,{hat:'none'})}
const anest=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'operator',x,y,h,t,{...o,trousers:{c:'#3a8a5e'}},GREEN,{hat:'none',moustache:false})}
const guard=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);pman(c,'officer',x,y,h,t,{...o,trousers:{c:'#24262e'}},GUARDK,{hat:'none',moustache:false})}
const scoutM=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);man(c,'rival',x,y,h,t,o)}
const keeperG=(c,x,y,h,t,o:any={})=>kitMan(c,'astro',x,y,h,t,o,GOLDK)
const brunoC=(c,x,y,h,t,o:any={})=>{st(c,x,y,h);brunoKit(c,x,y,h,t,o)} // Kuzya 2026-12-31: Bruno stays in the #9 kit until the end (vibe)
const felixS=(c,x,y,h,t,pose='smile')=>{st(c,x,y,h);felix(c,x,y,h,t,pose)}
const wurstS=(c,x,y,h,t,o:any={})=>{shadow(c,x,y,h*.7);wurst(c,x,y,h,t,o)}
// big italic word (teaser look)
function bigT(c,s,x,y,n,col='#fff',rot=-.04,a=1,sc=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc)
 c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const w=c.measureText(s).width;if(w>1700){const k=1700/w;c.scale(k,k)}
 c.fillStyle='rgba(0,0,0,.35)';c.fillText(s,8,10);c.lineWidth=n*.22;c.strokeStyle='#0b0710';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function pop(c,t,t0,t1,s,x,y,n,col='#fff'){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),sc=.6+.4*smooth((t-t0)/.16)+.1*Math.exp(-(t-t0)*7)*sin((t-t0)*28)
 bigT(c,s,x,y,n,col,-.05,a,sc)}
// question band (lower third, 2 lines) — keeps the picture visible above it
function qband(c,t,t0,t1,l1,l2){if(t<t0||t>t1)return;const a=smooth((t-t0)/.3)*(1-smooth((t-t1+.3)/.3)),y=945+(1-smooth((t-t0)/.35))*80
 c.save();c.globalAlpha=a;c.translate(960,y);c.rotate(-.012);c.lineJoin='round'
 c.beginPath();c.roundRect(-760,-130,1520,260,36);c.fillStyle='#fffaf0';c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.roundRect(-760,-200,300,84,24);c.fillStyle='#FF6B62';c.fill();c.stroke();text(c,'FRAGE',-610,-158,48,'#fff',9,INK,260)
 text(c,l1,0,-50,80,INK,0,INK,1440);text(c,l2,0,50,80,INK,0,INK,1440);c.restore()}
// pen prop (layer coords): tip at (x,y), pointing along rot, s = scale (1 ≈ 90 px long)
function stift(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.lineWidth=4;c.strokeStyle=INK
 c.beginPath();c.moveTo(0,0);c.lineTo(14,-6);c.lineTo(14,6);c.closePath();c.fillStyle='#e8dcc0';c.fill();c.stroke()
 c.beginPath();c.roundRect(14,-8,76,16,5);c.fillStyle='#1f3a9a';c.fill();c.stroke();c.fillStyle='#ffd23f';c.fillRect(70,-8,8,16);c.restore()}
// contract with a progressively drawn signature (same transform + path as LW.contract)
function contractSign(c,x,y,s,rot,p){LW.contract(c,x,y,s,{rot});if(p<=0)return
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.beginPath();c.moveTo(-76,110);c.bezierCurveTo(-50,80,-30,130,-10,100);c.bezierCurveTo(10,80,20,120,46,96)
 c.setLineDash([190*clamp(p),999]);c.lineWidth=4;c.strokeStyle='#1f3a9a';c.lineCap='round';c.stroke();c.restore()}
// screen-space point of a mid-layer point
const toScr=(v,x,y)=>{const [tx,ty,s]=v.tr(1);return [tx+x*s,ty+y*s,s]}
function sparkleStar(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.beginPath();for(let i=0;i<8;i++){const r=i%2?12:46,an=i/8*2*PI;c.lineTo(cos(an)*r,sin(an)*r)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
function sparkles(c,x,y,t,t0,n=6,R=160){const u=(t-t0)/.9;if(u<0||u>1)return;for(let k=0;k<n;k++){const a=k/n*2*PI+.3,d=R*(.4+.6*u);sparkleStar(c,x+cos(a)*d,y+sin(a)*d*.8,(.5+.5*sin(u*PI))*(k%2?.7:1),1-u*u)}light(c,x,y,R*1.4,'#fff4c0',.5*(1-u))}
// IV drip pole (layer coords)
function ivPole(c,x,y,h,t){c.save();c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=10;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.moveTo(x-50,y-h);c.lineTo(x+50,y-h);c.stroke()
 c.strokeStyle='#c8ccd4';c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke()
 c.beginPath();c.roundRect(x+10,y-h+10,70,110,16);c.fillStyle='rgba(220,240,255,.85)';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 const d=((t*1.6)%1);c.beginPath();c.arc(x+45,y-h+140+d*40,6,0,7);c.fillStyle='#bfe6ff';c.fill()
 c.beginPath();c.moveTo(x+45,y-h+120);c.quadraticCurveTo(x+60,y-h*.4,x+160,y-h*.33);c.lineWidth=4;c.strokeStyle='#e8f4ff';c.stroke();c.restore()}
// offscreen for blur / darken passes
let OC:HTMLCanvasElement|null=null
function fx(c,blur,dark,fn){if(blur<=.2&&dark<=0){fn(c);return}
 if(!OC){OC=document.createElement('canvas');OC.width=SW;OC.height=SH}const g=OC.getContext('2d')!;g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,SW,SH);fn(g)
 c.save();if(blur>.2)c.filter='blur('+blur.toFixed(1)+'px)';c.drawImage(OC,-20,-20,SW+40,SH+40);c.restore()
 if(dark>0){c.save();const R=c.createRadialGradient(960,540,200*(1-dark),960,540,1100);R.addColorStop(0,'rgba(0,0,0,'+(dark*.85)+')');R.addColorStop(1,'rgba(0,0,0,'+Math.min(1,dark*1.4)+')');c.fillStyle=R;c.fillRect(0,0,SW,SH);c.restore()}}
// camera helper: view → lookBg → mid → front → lookChars → post
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(clamp(u)));if(o.shk){const [dx,dy]=o.shk;c.save();c.translate(dx,dy)}
 const v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v)
 if(o.shk)c.restore();return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// ---------------------------------------------------------------- shots
// 1 · Blaulicht: night road, the ambulance races right with flashing blue lights
add(B.t0,B.kh-.02,(c,t,u)=>{const ax=420+(t-B.t0)*1250,ay=HS.LANE_NEAR,s=HS.rdS(ay)
 cam(c,HS.hospitalRoadKind('night'),[.95,1150,850],[1.02,1480,860],u,'inside',()=>{HS.roadLights(c,'night',1)
  HS.ambulance(c,ax,ay,s,t,{dir:1});HS.ambulanceLights(c,ax,ay,s,t,1,1)},{lin:1})
 speed(c,140,620,260,3,.35)})
// 2 · Krankenhaus: corridor, the stretcher is rushed towards the OP door (medic pushes, doctor leads)
add(B.kh-.02,B.arzt-.06,(c,t,u)=>{const k=clamp((t-B.kh)/(B.arzt-B.kh)),sx=mix(520,1080,k),sy=HS.STRETCHER_Y,s=HS.hcS(sy)
 cam(c,HS.hospitalCorrKind('night'),[.95,1150,800],[1.1,1250,860],u,'inside',()=>{
  {const by=1120,bh=560*HS.hcS(by);patient(c,2080-(t-B.kh)*40,by,bh,t,{pose:'walk',face:'surprised',flip:true});nurse(c,300+(t-B.kh)*60,by+10,bh,t,{pose:'walk',face:'worried'})}
  {const py=1330,ph=560*HS.hcS(py);porter(c,sx+260,py,ph,t,{pose:'run',face:'aah'})}
  const dy=1240,dh=560*HS.hcS(dy);doctor(c,sx+560,dy,dh,t,{pose:'walk',face:'talk'})
  const my=1290,mh=560*HS.hcS(my);medic(c,sx-460,my,mh,t,{pose:'walk',face:'worried'})
  HS.onStretcher(c,sx,sy,s,t,{face:'ouch'});HS.corrLights(c,1,t)},{lin:1})})
// 3 · OP room: «Die Ärztin sagt, Narkose zählen Sie rückwärts» — doctor behind the table, ECG beeps, IV drip
const TB=HS.TABLE,TS=HS.hcS(TB.y),TL=560*TS,HEAD=[TB.x-.44*TL,TB.top-.17*TL]
function opScene(c,t,face,dface){const dy=1175,dh=560*HS.hcS(dy);{const ay=1150,ah=560*HS.hcS(ay);anest(c,620,ay,ah,t,{pose:'idle',face:'curious'})}doctor(c,1560,dy,dh,t,{pose:t>B.nark?'point':'idle',face:dface,flip:true})
 ivPole(c,880,1230,560,t);HS.ecg(c,t,t<B.n10?96:t<B.n8?78:62);HS.onStretcher(c,TB.x,TB.y,TS,t,{face,table:true});HS.opLights(c,1,t)}
add(B.arzt-.06,B.zaehl-.05,(c,t,u)=>{cam(c,HS.hospitalOpKind(),[1.05,1300,820],[1.25,1340,860],u,'inside',()=>opScene(c,t,'worried',t<B.nark+.9?'talk':'smile'))})
add(B.zaehl-.05,B.n10-.12,(c,t,u)=>{cam(c,HS.hospitalOpKind(),[1.7,1300,820],[1.85,1290,830],u,'inside',()=>opScene(c,t,'worried','talk'))})
// 4 · «10, 9, 8» — close on his face under the OP lamp, numbers big, the picture blurs and goes dark
add(B.n10-.12,B.auf-.02,(c,t,u)=>{const k=clamp((t-B.n10)/(B.auf-.3-B.n10)),blur=k*k*16,dark=clamp((t-B.n10+.2)/(B.auf-.25-B.n10))
 fx(c,blur,dark*.95,(g)=>{cam(g,HS.hospitalOpKind(),[2.3,HEAD[0]+200,HEAD[1]-10],[2.8,HEAD[0]+150,HEAD[1]],u,'inside',()=>opScene(g,t,'dizzy','smile'),{lin:1,
  post:()=>{HS.opLamp(g,960+sin(t*.8)*20,-40,2.4,1,t);light(g,960,40,520,'#ffffff',.25+.1*sin(t*3))}})})
 const hold=(t0,t1,s)=>pop(c,t,t0,t1,s,1130,800,300,'#ffffff')
 hold(B.n10,B.n9-.02,'10');hold(B.n9,B.n8-.05,'9');hold(B.n8,B.auf-.25,'8')
 if(t>B.auf-.35){c.save();c.fillStyle='#000';c.globalAlpha=clamp((t-B.auf+.35)/.3);c.fillRect(0,0,SW,SH);c.restore()}})
// 5 · wakes up: close on the face in his own bed (eyelids open from black)
const ROOM=BR.brunoRoomKind('day')
const room=(c,t,sit,face,o:any={})=>{BR.inBed(c,BR.HEAD_X,t,{sit,face,wface:o.wface,wpose:o.wpose});BR.brunoRoomLights(c,'day',1,t,o.tv||0)}
add(B.auf-.02,B.bett-.05,(c,t,u)=>{const sit=.25*smooth((t-B.wach-.1)/.6)
 cam(c,ROOM,[2.5,980,1050],[2.3,1000,1020],u,'fresh',()=>room(c,t,sit,t<B.wach+.15?'dizzy':'surprised'))
 const o=smooth((t-B.auf)/.55),h=SH/2*(1-o);if(h>0){c.fillStyle='#000';c.fillRect(0,0,SW,h);c.fillRect(0,SH-h,SW,h)}})
// 6 · «In deinem Bett.» — medium: he sits up, Wurst sleeps on the blanket
add(B.bett-.05,B.kappe-.05,(c,t,u)=>{const sit=mix(.25,1,smooth((t-B.bett)/.8))
 cam(c,ROOM,[1.45,1120,990],[1.55,1160,1000],u,'fresh',()=>room(c,t,sit,'surprised'))})
// 7 · «Deine Kappe.» — the red cap on the wall hook (push-in)
add(B.kappe-.05,B.wurstW-.05,(c,t,u)=>{cam(c,ROOM,[2.1,740,720],[2.55,705,690],u,'fresh',()=>{BR.brunoRoomLights(c,'day',1,t,0)
  const [x,y]=BR.CAP;light(c,x,y,160,'#fff2c0',.25+.08*sin(t*4))},{lin:1})})
// 8 · «Wurst auf der Decke.» — she wakes up, wags, barks
add(B.wurstW-.05,B.alles-.05,(c,t,u)=>{const bk=t>B.decke-.05&&t<B.decke+.45
 cam(c,ROOM,[1.7,1280,1010],[1.85,1300,1015],u,'fresh',()=>room(c,t,1,'happy',{wface:bk?'bark':t<B.wurstW+.2?'sleepy':'happy',wpose:bk?'bark':'idle'}))})
// 9 · «Alles nur ein Traum.» — the whole room, he sits in bed, a bit sad
add(B.alles-.05,B.doch-.02,(c,t,u)=>{cam(c,ROOM,[.95,1250,800],[1.05,1200,820],u,'fresh',()=>room(c,t,1,t<B.traum?'think':'sad',{wface:'listening'}))
 pop(c,t,B.alles+.1,B.doch+.1,'NUR EIN TRAUM …',960,190,120,'#ffffff')})
// 10 · «Doch im Fernsehen läuft Sensation.» — pan from the bed to the TV, it switches on (static → news)
const HEADLINE='FC BLITZ DREHT 0:4 → 5:4',SUB='SENSATION IM FINALE · 5:4 NACH 0:4 · BLITZ-FANS FEIERN'
const TVON=B.fern+.15
function tvDraw(c,t){if(t<TVON)return;const R=BR.TV_RECT
 if(t<TVON+.25){c.save();c.beginPath();c.rect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);c.clip();for(let k=0;k<160;k++){const x=R.x0+((k*97+(t*900|0)*13)%(R.x1-R.x0)),y=R.y0+((k*53+(t*700|0)*7)%(R.y1-R.y0));c.fillStyle=k%2?'#ffffff':'#7a7a8a';c.fillRect(x,y,14,6)}c.restore();return}
 BR.tvNews(c,t,HEADLINE,SUB)}
add(B.doch-.02,B.fc-.05,(c,t,u)=>{const tv=t<TVON?0:1
 cam(c,ROOM,[1.0,1260,860],[1.1,1600,840],u,'fresh',()=>{tvDraw(c,t);room(c,t,1,t<B.fern?'sad':'shocked',{tv,wface:'surprised'})})})
// 11 · «FC Blitz dreht ein 0 zu 4 und gewinnt 5 zu 4.» — the TV full screen, 0:4 … 5:4! (flash + shake)
add(B.fc-.05,B.rennst-.5,(c,t,u)=>{const sk=t>B.fuenf&&t<B.fuenf+.5?shake(t,14*(1-(t-B.fuenf)/.5)):null
 cam(c,ROOM,[3.05,2140,740],[3.4,2140,745],u,'fresh',()=>{tvDraw(c,t);BR.brunoRoomLights(c,'day',1,t,1)},{lin:1,shk:sk})
 pop(c,t,B.null4,B.fuenf-.05,'0:4',960,200,170,'#ff6a5a');pop(c,t,B.fuenf,B.rennst,'5:4!',960,200,210,'#ffd23f')
 flash(c,(t-B.fuenf)/.45)})
// 12 · reaction: he jumps up in bed, grinning
add(B.rennst-.5,B.rennst-.02,(c,t,u)=>{cam(c,ROOM,[2.2,1150,920],[2.4,1140,910],u,'fresh',()=>room(c,t,1,'grin',{tv:1,wface:'happy',wpose:'run'}))})
// ---------------- Goldene Löwen yard (day)
const YD=LW.loewenYardKind('day'),yh=(y)=>560*LW.yS(y)
const keeperIdle=(c,t,o:any={})=>{const [kx,ky]=LW.KEEPER;const h=yh(ky);shadow(c,kx,ky,h*.28);keeperG(c,kx,ky,h,t,{pose:'idle',face:'neutral',...o})}
// 13 · «Du rennst zum Trainingsplatz der Goldenen Löwen.» — he runs through the gate, Wurst behind
add(B.rennst-.02,B.sich-.05,(c,t,u)=>{const k=clamp((t-B.rennst)/(B.sich-B.rennst)),P=LW.PATH
 const seg=k*(P.length-1),i=Math.min(P.length-2,Math.floor(seg)),f=seg-i,bx=mix(P[i][0],P[i+1][0],f)+k*60,by=mix(P[i][1],P[i+1][1],f)
 cam(c,YD,[.95,1070,800],[1.02,1110,830],u,'test',()=>{keeperIdle(c,t)
  const [gx,gy]=LW.GUARD;guard(c,gx,gy,yh(gy),t,{pose:'idle',face:'neutral'})
  const [sx,sy]=LW.SCOUT;scoutM(c,sx,sy,yh(sy),t,{face:'neutral'})
  const wk=clamp(k-.12),wseg=wk*(P.length-1),wi=Math.min(P.length-2,Math.floor(wseg)),wf=wseg-wi,wx=mix(P[wi][0],P[wi+1][0],wf)-40,wy=mix(P[wi][1],P[wi+1][1],wf)
  if(wy<by)wurstS(c,wx,wy,yh(wy)*.28,t,{pose:'run',face:'happy'})
  brunoC(c,bx,by,yh(by),t,{pose:'run',face:'grin'})
  if(wy>=by)wurstS(c,wx,wy,yh(wy)*.28,t,{pose:'run',face:'happy'})})})
// 14 · «Der Sicherheitsmann.» — the guard steps in front of him
const BSTOP=[640,1250]
add(B.sich-.05,B.raus-.06,(c,t,u)=>{const k=smooth((t-B.sich)/.6),gx=mix(1010,860,k),gy=mix(1040,1190,k)
 cam(c,YD,[1.25,860,920],[1.35,800,940],u,'test',()=>{guard(c,gx,gy,yh(gy),t,{pose:'walk',face:'annoyed',flip:true})
  wurstS(c,BSTOP[0]-190,BSTOP[1]+20,yh(BSTOP[1]+20)*.28,t,{pose:'idle',face:'surprised'})
  brunoC(c,BSTOP[0],BSTOP[1],yh(BSTOP[1]),t,{pose:'idle',face:'surprised'})})})
// 15 · «Raus hier, Fan!» — close on the shouting guard (points back to the gate), small shake
add(B.raus-.06,B.sagst-.05,(c,t,u)=>{const gx=860,gy=1190,gh=yh(gy),sk=t<B.raus+.5?shake(t,8*(1-(t-B.raus)/.5)):null
 cam(c,YD,[1.9,gx+120,gy-.62*gh],[2.05,gx+110,gy-.64*gh],u,'test',()=>{guard(c,gx,gy,gh,t,{pose:'point',face:t<B.raus+.9?'aah':'annoyed',flip:true})},{shk:sk})
 pop(c,t,B.raus,B.sagst+.05,'RAUS HIER, FAN!',960,930,130,'#ff6a5a')})
// 16 · «Du sagst nur: Ich zeig's Ihnen.» — Bruno smug, ball at his foot, flicks it up
add(B.sagst-.05,B.augen-.05,(c,t,u)=>{const [bx,by]=BSTOP,bh=yh(by),r=bh*.05,fl=clamp((t-B.zeigs-.4)/.5)
 cam(c,YD,[1.55,bx+220,by-.5*bh],[1.7,bx+200,by-.52*bh],u,'test',()=>{guard(c,860,1190,yh(1190),t,{pose:'idle',face:'annoyed',flip:true})
  wurstS(c,bx-190,by+20,yh(by+20)*.28,t,{pose:'idle',face:'sly'})
  brunoC(c,bx,by,bh,t,{pose:t<B.zeigs?'idle':'point',face:t<B.zeigs?'smug':'sly'})
  const ballY=by-r-sin(fl*PI)*bh*.55;shadow(c,bx+bh*.18,by,r*1.5);ball(c,bx+bh*.18,ballY,r,t*fl*10)})})
// 17 · «Augen zu.» — close, eyes closed, golden aura (the final's trick), ball bounces in front
add(B.augen-.05,B.haken-.05,(c,t,u)=>{const [bx,by]=BSTOP,bh=yh(by)
 cam(c,YD,[2.6,bx+60,by-.8*bh],[2.85,bx+60,by-.82*bh],u,'test',()=>{brunoC(c,bx,by,bh,t,{pose:'idle',face:'think'})
  const b=Math.abs(sin((t-B.augen)*7));ball(c,bx+bh*.3,by-bh*(.25+.25*b),bh*.05,t*6)},{lin:1,post:(v)=>{const [x,y]=toScr(v,bx,by-.8*bh)
  for(let k=0;k<3;k++){const p=((t-B.augen)*1.2+k/3)%1;c.save();c.globalAlpha=(1-p)*.5;c.strokeStyle='#ffd23f';c.lineWidth=10;c.beginPath();c.ellipse(x,y,200+p*500,140+p*340,0,0,7);c.stroke();c.restore()}
  light(c,x,y,500,'#ffd890',.35)}})})
// 18 · «Haken. Schuss.» — the goal: he hooks past the keeper's side, shoots into the top corner, keeper dives the wrong way
const [KX,KY]=LW.KICK,G=LW.GOAL,[QX,QY]=LW.KEEPER
function ballFly(c,t,ts,dur,x0,y0,x1,y1,r0,r1,arc=60){const f=clamp((t-ts)/dur);if(t<ts)return 0;const x=mix(x0,x1,f),y=mix(y0,y1,f)-sin(f*PI)*arc,r=mix(r0,r1,f);ball(c,x,y,r,t*14);if(f<1)speed(c,x+r*2,y-10,110,2,.5);return f}
add(B.haken-.05,B.noch1-.05,(c,t,u)=>{const hk=smooth((t-B.haken)/.35),bx=mix(1800,1560,hk),by=KY+40,bh=yh(by),r=bh*.05,ts=B.schuss
 const dv=smooth((t-ts-.02)/.3),kh=yh(QY)
 cam(c,YD,[1.2,1760,900],[1.26,1740,890],u,'test',()=>{
  // keeper dives left, ball goes right top corner
  c.save();c.translate(QX-dv*170,QY-dv*kh*.22);c.rotate(-dv*1.2);shadow(c,0,0,kh*.2);keeperG(c,0,0,kh,t,{pose:dv>0?'panic':'idle',face:dv>0?'shocked':'worried'});c.restore()
  const f=ballFly(c,t,ts,.3,bx+bh*.2,by-r,2330,G.top+70,r,r*.55,40);if(t<ts)ball(c,bx+bh*.2+hk*0,by-r,r,-hk*8)
  st(c,bx,by,bh);brunoC(c,bx,by,bh,t,{pose:t<ts+.05?'run':'wave',face:t<ts?'think':'grin',flip:t<B.haken+.35})
  if(f>=1){const n=Math.exp(-(t-ts-.3)*5);c.save();c.globalAlpha=.6*n;c.strokeStyle='#ffffff';c.lineWidth=6;c.beginPath();c.ellipse(2330,G.top+70,60+40*(1-n),40,0,0,7);c.stroke();c.restore()}})
 pop(c,t,ts+.25,B.noch1+.1,'TOR!',800,230,190,'#ffd23f')})
// 19 · «Und noch einer.» — wider, the second ball into the other corner (first one still in the net)
add(B.noch1-.05,B.noch2-.05,(c,t,u)=>{const by=KY+30,bx=KX-330,bh=yh(by),r=bh*.05,ts=B.noch1+.35,dv=smooth((t-ts-.02)/.3),kh=yh(QY)
 cam(c,YD,[.98,1500,840],[1.05,1560,850],u,'test',()=>{ball(c,2330,G.top+90,r*.55,0)
  c.save();c.translate(QX+dv*170,QY-dv*kh*.22);c.rotate(dv*1.2);shadow(c,0,0,kh*.2);keeperG(c,0,0,kh,t,{pose:dv>0?'panic':'idle',face:dv>0?'shocked':'scared'});c.restore()
  ballFly(c,t,ts,.3,bx-bh*.18,by-r,1690,G.top+80,r,r*.55,50);if(t<ts)ball(c,bx-bh*.18,by-r,r,0)
  const [sx,sy]=LW.SCOUT;scoutM(c,sx+380,sy-60,yh(sy-60),t,{face:'surprised'})
  st(c,bx,by,bh);brunoC(c,bx,by,bh,t,{pose:t<ts+.05?'run':'idle',face:'proud',flip:true})})})
// 20 · «Und noch einer.» — juggling: foot, knee, head … the ball lands on his neck and stays there
add(B.noch2-.05,B.scout-.05,(c,t,u)=>{const bx=1700,by=1260,bh=yh(by),r=bh*.05,j=(t-B.noch2)/.22,n=Math.floor(j),p=j-n
 const land=B.noch2+.88,done=t>=land
 cam(c,YD,[1.45,1700,1010],[1.6,1690,990],u,'test',()=>{keeperIdle(c,t,{face:'shocked',pose:'panic'})
  brunoC(c,bx,by,bh,t,{pose:done?'wave':'idle',face:done?'proud':'think'})
  if(!done){const hy=[.12,.3,.12,.3][Math.max(0,n)%4];const y=by-bh*hy-sin(p*PI)*bh*.32;ball(c,bx+bh*.12*sin(j),y,r,t*9)}
  else{const s2=1-Math.exp(-(t-land)*12);ball(c,bx+bh*.17,by-bh*mix(.95,.66,s2),r,0)}})
 if(done)sparkles(c,560,430,t,land,6,130)})
// 21 · «Dem Scout fällt der Kaffee aus der Hand.» — close on the scout at the bench, the cup falls and splashes
add(B.scout-.05,B.min10-.05,(c,t,u)=>{const [sx,sy]=LW.SCOUT,sh=yh(sy),hx=sx+sh*.12,hy=sy-sh*.31+40,fk=clamp((t-B.kaffee)/.42),land=fk>=1
 cam(c,YD,[1.75,sx+220,sy-.48*sh],[1.9,sx+210,sy-.44*sh],u,'test',()=>{
  // Bruno far behind, still juggling
  const bx2=1650,by2=1060;brunoC(c,bx2,by2,yh(by2),t,{pose:'wave',face:'proud',flip:true})
  scoutM(c,sx,sy,sh,t,{face:t<B.faellt?'surprised':'shocked'})
  const cy=land?sy:hy+(sy-hy)*fk*fk,rot=fk*2.2
  if(!land){c.save();c.translate(hx+fk*60,cy);c.rotate(rot*.5);LW.coffeeCup(c,0,0,1.05,{spill:fk*.5});c.restore()}
  else LW.coffeeCup(c,hx+60,sy,1.05,{spill:clamp(.5+(t-B.kaffee-.42)*2)})
  if(land&&t<B.kaffee+1){const q=(t-B.kaffee-.42)/.6;for(let k=0;k<9;k++){const a=-PI*.15-k/8*PI*.7;c.save();c.globalAlpha=1-q;c.beginPath();c.arc(hx+60+cos(a)*q*160,sy+sin(a)*q*120+q*q*60,9,0,7);c.fillStyle='#6a3a1a';c.fill();c.restore()}}})})
// ---------------- office (day)
const OF=LW.loewenOfficeKind('day'),oh=(y)=>560*LW.loS(y)
function office(c,t,o:any={}){const [mx,my]=LW.BEHIND;man(c,'rival',mx,my,oh(my),t,{face:o.sface||'smile',pose:o.spose||'idle'});LW.deskFront(c)}
// 22 · «10 Minuten später liegt ein Vertrag vor dir.» — wide office, the scout slides the contract over the desk
add(B.min10-.05,B.felixW-.05,(c,t,u)=>{const k=smooth((t-B.vertrag+.3)/.6)
 cam(c,OF,[.95,1300,800],[1.12,1250,860],u,'inside',()=>{office(c,t,{sface:t<B.vertrag?'smug':'talk',spose:t>B.vertrag-.3&&t<B.vertrag+.6?'point':'idle'})
  LW.contract(c,mix(1560,1330,k),LW.DESKTOP_Y-20,.55,{rot:mix(.2,-.08,k)})
  const [x,y]=LW.VISITOR[0];brunoC(c,x,y,oh(y),t,{pose:'idle',face:t<B.vertrag?'curious':'surprised'})
  wurstS(c,x-200,y-20,oh(y-20)*.28,t,{pose:'idle',face:'curious'});LW.officeLights(c,'day',1,t)})
 pop(c,t,B.min10,B.vertrag+.2,'10 MINUTEN SPÄTER',960,170,110,'#ffd23f')})
// 23 · «Und Felix hält dir den Stift hin.» — desk medium, Felix steps in from the right and holds out the pen
const FX=[2020,1300]
add(B.felixW-.05,B.stift+.35,(c,t,u)=>{const k=smooth((t-B.felixW)/.55),fx=mix(2300,FX[0],k),fh=oh(FX[1])*.97,hold=smooth((t-B.stift+.3)/.3)
 cam(c,OF,[1.25,1480,900],[1.35,1520,910],u,'inside',()=>{office(c,t,{sface:'smile'})
  LW.contract(c,1330,LW.DESKTOP_Y-20,.55,{rot:-.08})
  const bx=1200,by=1340;brunoC(c,bx,by,oh(by),t,{pose:'idle',face:t<B.stift?'surprised':'grin'})
  felixS(c,fx,FX[1],fh,t,k<1?'talk':'smile')
  stift(c,fx-fh*.2-130-hold*50,FX[1]-fh*.3-hold*40,1.6,-.3*hold);LW.officeLights(c,'day',1,t)})})
// 24 · the signature (close on the contract) → pull back: Bruno happy, Felix smiles, the scout claps; question band «Hättest du gegen
//      deinen Trainer gespielt?» + comment pill on «Schreib's in die Kommentare»
const SIGN0=B.stift+.45,SIGN1=SIGN0+.75,CX=1330,CY=LW.DESKTOP_Y-20
add(B.stift+.35,B.abo-.75,(c,t,u)=>{const p=clamp((t-SIGN0)/(SIGN1-SIGN0)),zu=clamp((t-SIGN1-.1)/(B.abo-.75-SIGN1-.1))
 const v=cam(c,OF,[2.3,CX,880],[1.3,1450,960],zu,'inside',()=>{office(c,t,{sface:t>SIGN1?'happy':'smile',spose:t>SIGN1+.2?'wave':'idle'})
  contractSign(c,CX,CY,.55,-.08,p)
  // pen writes the signature
  if(p>0&&p<1){const a=-.08,lx=-76+122*p,ly=110-14*p+sin(p*14)*10,X=CX+(lx*cos(a)-ly*sin(a))*.55,Y=CY+(lx*sin(a)+ly*cos(a))*.55;stift(c,X,Y,1.2,-.9)}
  const bx=1200,by=1340;brunoC(c,bx,by,oh(by),t,{pose:t>SIGN1?'wave':'idle',face:t>SIGN1?'laugh':'grin'})
  felixS(c,FX[0],FX[1],oh(FX[1])*.97,t,t>SIGN1?'smile':'talk')
  wurstS(c,880,1380,oh(1380)*.28,t,{pose:t>SIGN1?'run':'idle',face:'happy',flip:true})
  LW.officeLights(c,'day',1,t)},{post:(v)=>{if(t>SIGN1){const [x,y]=toScr(v,CX,CY);sparkles(c,x,y,t,SIGN1,8,220)}}})
 qband(c,t,B.q,B.abo-.75,'Hättest du gegen','deinen Trainer gespielt?')
 cta(c,t,B.komm-.05,B.komm+.6,B.abo-.75,'comment',1460,150,.75)})
// 25 · CTA over moving image: evening yard, Wurst at the ball in front of the goal, «ABONNIEREN» (pressed on «abonnier»),
//      «Sonst schießt Wurst den nächsten Elfmeter» — she nudges it, it trickles in, the keeper dives the wrong way, Bruno + Felix cheer
const YE=LW.loewenYardKind('evening')
add(B.abo-.75,B.t1+.5,(c,t,u)=>{const wy=KY+40,wh=yh(wy)*.28,run=clamp((t-B.wurst2+.45)/.45),wx=mix(KX+170,KX+70,run),kick=B.wurst2
 const bf=clamp((t-kick)/1.3),bx0=KX,by0=KY+30,r=yh(by0)*.05,bx=mix(bx0,2150,bf),by=mix(by0,G.base+20,bf*.96)-r,dv=smooth((t-kick-.45)/.35),kh=yh(QY),goal=kick+1.3
 const zu=clamp((t-(B.abo-.75))/(B.t1-B.abo+.75))
 cam(c,YE,[1.15,1720,980],[1.0,1560,800],zu,'evening',()=>{
  c.save();c.translate(QX-dv*190,QY-dv*kh*.22);c.rotate(-dv*1.25);shadow(c,0,0,kh*.2);keeperG(c,0,0,kh,t,{pose:dv>0?'panic':'idle',face:dv>0?'shocked':t>B.sonst?'scared':'neutral'});c.restore()
  shadow(c,bx,by+r,r*1.4);ball(c,bx,by,r*(1-bf*.25),bf*9)
  if(t>goal){const n=Math.exp(-(t-goal)*4);c.save();c.globalAlpha=.6*n;c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.ellipse(2150,G.base-30,70+40*(1-n),40,0,0,7);c.stroke();c.restore()}
  const hop=t>goal?Math.abs(sin((t-goal)*8))*wh*.5:0
  wurstS(c,wx,wy-hop,wh,t,{pose:t>goal?'run':run>0&&run<1?'run':'idle',face:t>goal?(sin(t*9)>0?'bark':'happy'):t>B.sonst?'sly':'proud',flip:true})
  // Bruno + Felix at the front left cheering
  const fy=1360,fh=yh(fy);brunoC(c,1420,fy,fh,t,{pose:t>goal?'panic':'idle',face:t>goal?'laugh':'curious'})
  {const fj=t>goal?Math.abs(sin((t-goal)*7))*40:0;felixS(c,1150,fy+20-fj,yh(fy+20)*.97,t,'smile')}
  LW.yardLights(c,'evening',1,t)})
 cta(c,t,B.abo-.6,B.abo+.05,B.sonst+.6,'abo',820,240,.8)
 pop(c,t,goal,B.t1+.5,'TOR!',820,240,180,'#ffd23f')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();c.fillStyle='#000';c.fillRect(0,0,SW,SH);s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1&&s.t0!==B.auf-.02){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,SW,SH);c.restore()}}
export const part={t0:B.t0,t1:B.t1,draw}
