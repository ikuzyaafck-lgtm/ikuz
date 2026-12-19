// Segment F (kiosk): Bruno jumps out of the bus, runs to the kiosk, buys the first thing — a can of dog food 3,90 €.
// 4.700 € → HUNDEFUTTER; Wurst delighted, Bruno devastated; thought bubble: TV crossed out. Look fresh → test (new place). Owner: agent 2.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light,layer,pen,LW,LH} from '../kit'
import {lookBg,lookChars} from '../look'
import {hud,INK} from '../ui'
import {kioskShelves,dogCan,KWIN,LEDGE,KGROUND} from '../loc/kioskEU'
import {pick,scr,bubble,tvIcon,crossOut,cutFlash} from './D_cafe'
import {left,mmss} from './E_bus'
export const lines=["kiosk","regret"]
const B=()=>({s:T.s('kiosk'),spring:T.w('kiosk','springst'),renn:T.w('kiosk','rennst'),kiosk:T.w('kiosk','Kiosk'),kaufst:T.w('kiosk','kaufst'),erste:T.w('kiosk','Erste'),hunde:T.w('kiosk','Hundefutter'),drei:T.w('kiosk','Drei'),neun:T.w('kiosk','neunzig'),ke:T.e('kiosk'),
 rs:T.s('regret'),dose:T.w('regret','Dose'),hf:T.w('regret','Hundefutter'),wurst:T.w('regret','Wurst'),gross:T.w('regret','großartig'),du:T.w('regret','Du'),nicht:T.w('regret','nicht'),haett:T.w('regret','hättest'),fern:T.w('regret','Fernseher'),re:T.e('regret')})
const shots=(b,S)=>[[S.t0,'arrive'],[b.renn-.1,'run'],[b.kaufst-.1,'point'],[b.hunde-.25,'can'],[b.rs-.15,'regret'],[b.wurst-.2,'wurst'],[b.du-.1,'bruno'],[b.haett-.2,'tv']]
const look=(t,S)=>t<S.t0+2.2?{a:'fresh',b:'test',u:(t-S.t0)/2.2}:'test'
const H=660
// city bus from outside (mid coords): x = left end, y = road line; door (front, right) opens with o 0..1
function busSide(c,x,y,o){const {r,o:ov,line,txt}=pen(c);const W=1300
 r(x,y-830,W,770,'#f4f1ea',8,40);r(x,y-300,W,70,'#ff5a3a',6,0);r(x+W-60,y-760,60,420,'#cfe8f5',6,16)
 for(let k=0;k<4;k++)r(x+60+k*215,y-740,190,330,'#5a7aa8',6,12)
 r(x+60,y-800,700,40,'#211424',5,8);txt('LINIE 7',x+410,y-780,26,'#ffb22e','')
 const dx=x+960,dw=180;r(dx,y-700,dw,640,'#3a4352',6,8);const ow=dw/2*(1-.8*o);r(dx+4,y-694,ow-4,628,'#8fc8e8',5,4);r(dx+dw-ow,y-694,ow-4,628,'#8fc8e8',5,4)
 for(const wx of [x+220,x+W-260]){ov(wx,y-50,90,90,'#2a2238',7);ov(wx,y-50,36,36,'#cfd3dc',5)}}
export function draw(c,t,S){
 const b=B(),sh=pick(t,shots(b,S),S.t1),{n,u,e}=sh,L=look(t,S)
 const paid=t>b.neun+.3,busX=mix(-2200,-620,smooth((t-S.t0)/1.3)),door=smooth((t-S.t0-1.5)/.4)
 const canG=(x)=>dogCan(c,x,KGROUND-4,1)
 if(n!=='can'){
  const cam:any={arrive:[1.0,1.06,1100,1180,900],run:[1.35,1.4,mix(700,1200,e),mix(800,1250,e),1000],point:[1.75,1.85,1300,1340,1010],regret:[1.3,1.38,1250,1290,1080],wurst:[2.3,2.4,1550,1580,1250],bruno:[2.2,2.35,1180,1180,920],tv:[1.55,1.6,1300,1330,960]}[n]
  const v=view2(c,'kioskEU',mix(cam[0],cam[1],e),mix(cam[2],cam[3],e),cam[4])
  lookBg(c,L)
  v.mid(()=>{
   // vendor in the sales window
   kioskShelves(c);c.save();c.beginPath();c.rect(KWIN.x,KWIN.y,KWIN.w,KWIN.h);c.clip();extra(c,1580,1370,600,t,3);c.restore()
   if(n==='point')dogCan(c,1300,LEDGE+4,.9)
   if(n==='arrive'){busSide(c,busX,1470,door)
    const j=t>b.spring-.15,ju=clamp((t-b.spring+.15)/.6),bx=j?mix(450,780,ju):450,by=j?KGROUND-140*sin(PI*ju)+mix(-60,0,ju):0
    if(j){shadow(c,bx,KGROUND,110*(.6+.4*ju));bruno(c,bx,by,H,t,{pose:ju<1?'panic':'run',face:'panic'})}
    if(t>b.spring+.3){const wj=clamp((t-b.spring-.3)/.5),wx=mix(400,600,wj);shadow(c,wx,KGROUND,60);wurst(c,wx,KGROUND-60*sin(PI*wj),190,t,{pose:'run',face:'happy'})}}
   if(n==='run'){const bx=mix(780,1150,u);shadow(c,bx-260,KGROUND,60);wurst(c,bx-260,KGROUND,190,t,{pose:'run',face:'happy'});shadow(c,bx,KGROUND,110);bruno(c,bx,KGROUND,H,t,{pose:'run',face:'panic'})}
   if(n==='point'){shadow(c,1120,KGROUND,110);bruno(c,1120,KGROUND,H,t,{pose:t>b.erste-.2?'point':'panic',face:'panic'})}
   if(n==='regret'||n==='tv'){const bx=n==='tv'?1000:1120;canG(bx+250);shadow(c,bx-330,KGROUND,60);wurst(c,bx-330,KGROUND,190,t,{pose:'idle',face:'happy'})
    shadow(c,bx,KGROUND,110);bruno(c,bx,KGROUND,H,t,{pose:'idle',face:n==='tv'?'worried':(t>b.hf?'shocked':'surprised')})}
   if(n==='wurst'){const hop=abs(sin((t-b.wurst)*7))*(t>b.gross-.4?40:20);canG(1700);shadow(c,1460,KGROUND,60);wurst(c,1460,KGROUND-hop,190,t,{pose:t>b.gross&&t<b.gross+.6?'bark':'idle',face:t>b.gross&&t<b.gross+.6?'bark':'happy'})}
   if(n==='bruno'){shadow(c,1120,KGROUND,110);bruno(c,1120,KGROUND,H,t,{pose:'idle',face:t>b.nicht?'annoyed':'shocked'})}})
  v.front();lookChars(c,L)
  if(n==='wurst'){const [mx,my]=scr(v,1460+185,KGROUND-110);if(t>b.gross)burst(c,min(1600,mx+260),max(200,my-260),.7,'WUFF!',t-b.gross)
   for(let i=0;i<4;i++){const an=t*2+i*1.6,[hx,hy]=scr(v,1500+cos(an)*140,KGROUND-300+sin(an)*40);c.save();c.globalAlpha=.85;text(c,'♥',hx,hy,60,'#ff4f7a',8);c.restore()}}
  if(n==='regret'){kw(c,t,b.rs,b.hf,'4.700 €',960,110,110,'#ffe14d');kw(c,t,b.hf,b.wurst-.25,'4.700 € → HUNDEFUTTER',960,110,100,'#ffe14d')}
  if(n==='tv'){const [hx,hy]=scr(v,1000+60,KGROUND-H*.98),a=smooth((t-b.haett)/.25);bubble(c,1380,330,560,380,hx+70,hy-10,a,()=>{tvIcon(c,0,0,1.3)});crossOut(c,1380,330,140,(t-b.fern-.25)/.35)}
  if(!paid&&n!=='arrive'||n==='arrive'&&t>b.spring)hud(c,'NOCH '+mmss(left(t)),true)
 }
 if(n==='can'){ // close insert: can lands on the ledge, price, beep
  c.save();c.filter='blur(14px)';c.drawImage(layer('kioskEU',0,0),-900,-700,LW*1.6,LH*1.6);c.drawImage(layer('kioskEU',1,0),-900,-700,LW*1.6,LH*1.6);c.restore();lookChars(c,L)
  c.save();c.fillStyle='#c9a070';c.strokeStyle=INK;c.lineWidth=12;c.beginPath();c.rect(-20,760,1960,340);c.fill();c.stroke();c.restore()
  const drop=smooth((t-b.hunde+.2)/.25);dogCan(c,820,mix(300,780,drop),3.4,mix(-.3,0,drop))
  if(t>b.drei){c.save();c.translate(1330,610);c.rotate(.08);c.lineWidth=9;c.strokeStyle=INK;c.beginPath();c.roundRect(-150,-70,300,140,20);c.fillStyle='#ffe14d';c.fill();c.stroke();text(c,'3,90 €',0,4,76,'#211424',0);c.restore()}
  // terminal on the right, beep after the price
  c.save();c.translate(1650,820);c.rotate(-.1);c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.roundRect(-110,-180,220,330,30);c.fillStyle='#2a2a38';c.fill();c.stroke();c.beginPath();c.roundRect(-80,-150,160,90,12);c.fillStyle=paid?'#4fd17a':'#9ff0b0';c.fill();c.stroke();if(paid)text(c,'✓',0,-104,70,'#fff',0);c.restore()
  if(paid)burst(c,1580,330,.6,'PIEP!',t-b.neun-.3)
  if(!paid)hud(c,'NOCH '+mmss(left(t)),true)}
 cutFlash(c,t,sh.a)
}
export const sfx=():any[]=>{const b=B(),S0=T.s('kiosk')-2.2;return [
 [S0,'brakes',.5],[S0+.2,'bus',.4],[S0+1.5,'door',.5],[b.spring,'whoosh',.5],[b.spring+.5,'thud',.4],[b.spring+.8,'bark',.3],
 [b.renn,'step',.45],[b.renn+.25,'step',.45],[b.renn+.5,'step',.45],[b.renn+.75,'step',.45],[b.renn+1.0,'step',.45],[b.renn+1.25,'step',.45],
 [b.erste,'whoosh',.35],[b.hunde,'thud',.6],[b.drei,'pop',.5],[b.neun+.3,'beep',.8],[b.neun+.4,'cash',.4],
 [b.rs,'boing',.4],[b.hf,'pop',.5],[b.wurst-.2,'whoosh',.3],[b.gross,'bark',.8],[b.gross+.5,'bark',.5],[b.nicht,'thud',.35],[b.fern,'pop',.5],[b.fern+.3,'crash',.4]]}
