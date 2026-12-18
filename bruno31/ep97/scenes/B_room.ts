// Segment B (room97, new angles): felix (framed photo), intro2 (no internet list, Wurst jumps on the bed), alarm (clock radio gag)
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {view,sin,cos,PI,clamp,smooth,mix,kw,burst,blanket} from '../kit'
import {shot,cuts,walk,strike,INK} from './a1kit'
export const lines=["felix","intro2","alarm"]
const rows=(S)=>{const w=T.w,s=T.s
 return [[S.t0,'room97',1.1,1.18,1600,1550,880,890,3],
  [s('felix'),'room97',2.3,2.5,1150,1160,720,712,9],
  [w('felix','Ohne'),'room97',1.75,1.85,1480,1500,860,860,7],
  [s('intro2'),'room97',1.6,1.7,1560,1540,880,880,7],
  [w('intro2','Ein'),'room97',1.25,1.3,1360,1340,900,900,4],
  [w('intro2','Nur'),'room97',1.15,1.1,1350,1300,880,880,3],
  [s('alarm'),'room97',2.3,2.45,330,330,880,880,9],
  [w('alarm','Moderator'),'room97',1.6,1.7,560,520,1000,990,7],
  [w('alarm','Alexa'),'room97',2.2,2.35,420,420,870,870,9],
  [w('alarm','Keine'),'room97',1.35,1.3,700,660,1040,1040,4]]}
// framed 90s snapshot of Bruno + Felix (drawn with core models, clipped into the frame)
function photo(c,t){
 const x0=1030,y0=580,W=340,H=270
 c.save();c.lineJoin='round'
 c.beginPath();c.roundRect(x0,y0,W,H,8);c.fillStyle='#9b5a2e';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.rect(x0+16,y0+16,W-32,H-32);c.fillStyle='#fffaf0';c.fill();c.lineWidth=4;c.stroke()
 const px=x0+30,py=y0+30,pw=W-60,ph=H-60
 c.save();c.beginPath();c.rect(px,py,pw,ph);c.clip()
 let g=c.createLinearGradient(0,py,0,py+ph);g.addColorStop(0,'#8fd0f0');g.addColorStop(.6,'#cfeccc');g.addColorStop(.61,'#7cc35a');g.addColorStop(1,'#5aa548');c.fillStyle=g;c.fillRect(px,py,pw,ph)
 c.beginPath();c.arc(px+pw-40,py+30,18,0,2*PI);c.fillStyle='#fff3b0';c.fill()
 bruno(c,px+95,py+290,300,3.3,{face:'grin'}); felix(c,px+200,py+296,290,3.3,'smile')
 c.globalCompositeOperation='multiply';c.fillStyle='rgba(255,200,130,.45)';c.fillRect(px,py,pw,ph)
 c.globalCompositeOperation='screen';c.fillStyle='rgba(90,60,40,.35)';c.fillRect(px,py,pw,ph)
 c.restore()
 c.font='700 17px monospace';c.textAlign='right';c.fillStyle='#ff8a2a';c.fillText("'97 7 14",px+pw-8,py+ph-10)
 c.lineWidth=4;c.strokeStyle=INK;c.strokeRect(px,py,pw,ph)
 c.beginPath();c.moveTo(x0+W/2-50,y0);c.lineTo(x0+W/2,y0-50);c.lineTo(x0+W/2+50,y0);c.lineWidth=3;c.stroke()
 c.beginPath();c.arc(x0+W/2,y0-52,7,0,2*PI);c.fillStyle='#c9cfd8';c.fill();c.stroke()
 c.restore()}
// clock radio on the nightstand
function radio(c,t,on,fall){
 const sh=on?3*sin(t*60):0
 c.save();c.translate(140+sh+fall*60,912+fall*fall*460);c.rotate(fall*1.9);c.scale(.8,.8);c.lineJoin='round';c.lineWidth=6;c.strokeStyle=INK
 c.beginPath();c.moveTo(30,-35);c.lineTo(70,-95);c.stroke()
 c.beginPath();c.roundRect(-80,-36,160,72,14);c.fillStyle='#3a2f45';c.fill();c.stroke()
 c.beginPath();c.roundRect(-70,-26,62,52,10);c.fillStyle='#6a5a78';c.fill();c.lineWidth=4;c.stroke()
 for(let i=0;i<4;i++){c.beginPath();c.moveTo(-64,-16+i*11);c.lineTo(-14,-16+i*11);c.stroke()}
 c.beginPath();c.roundRect(0,-22,70,34,6);c.fillStyle='#14100f';c.fill();c.stroke()
 c.font='900 24px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=on?'#ff3b3b':'#5a2020';c.fillText('7:00',35,-4)
 c.beginPath();c.roundRect(-30,-46,40,10,4);c.fillStyle='#ffcf3f';c.fill();c.lineWidth=3;c.stroke()   // the button nobody finds
 c.restore()
 if(on&&!fall){c.save();c.lineWidth=6;c.strokeStyle=INK;for(let k=0;k<3;k++){const u=(t*1.3+k/3)%1;c.globalAlpha=1-u;c.translate(0,0)
   const x=100+u*260,y=850-u*200+30*sin(u*9+k);c.beginPath();c.ellipse(x,y,14,10,-.4,0,2*PI);c.fillStyle=['#ff4f7a','#3ad0ff','#ffe14d'][k];c.fill();c.stroke();c.beginPath();c.moveTo(x+12,y);c.lineTo(x+12,y-46);c.lineTo(x+30,y-36);c.stroke()}
  c.restore()}}
function glass(c,t,tip){
 c.save();c.translate(230,940);c.rotate(tip*1.4);c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.roundRect(-16,-60,32,60,6);c.fillStyle='#cfeffcaa';c.fill();c.stroke()
 c.fillStyle='#7fd0f0';c.fillRect(-12,-30,24,26);c.restore()
 if(tip>.9){c.save();c.beginPath();c.ellipse(280,945,70*min1(tip),10,0,0,2*PI);c.fillStyle='#7fd0f0aa';c.fill();c.restore()}}
const min1=(a)=>Math.min(1,a)
export function draw(c,t,S){
 const R=rows(S),sh=shot(t,R,S.t1),w=T.w,we=T.we
 const festh=w('intro2','festhalten'),shake=(t>festh&&t<festh+.6)?10*sin(t*55)*(1-(t-festh)/.6):0
 const v=view(c,sh.kind,sh.Z,sh.fx+shake,sh.fy+shake*.5,sh.bl)
 const A=T.s('alarm'),kn=w('alarm','Knopf'),off=T.e('alarm')-.75,gl=kn+.7
 const jump=w('intro2','Wurst')-.25
 v.mid(()=>{
  photo(c,t)
  blanket(c,700,1340,962)
  if(t<A){
   // ---- felix + intro2: Bruno walks in, looks at the photo, turns to the viewer; Wurst jumps on the bed
   const [bx,bm]=walk(t,S.t0+.1,T.s('felix')-.2,2300,1700)
   const turn=t>w('intro2','Wer')
   const face=t<T.s('felix')?'curious':t<w('felix','Ohne')?'smile':t<w('felix','Ohne')+.6?'proud':!turn?'smile':
    t<festh?'talk':t<festh+.8?'shocked':t<w('intro2','Kein')?'worried':t<w('intro2','Navi')?'shocked':t<w('intro2','WhatsApp')?'shocked':t<w('intro2','Nur')?'panic':'laugh'
    const pose=bm?'walk':t>festh&&t<festh+.8?'panic':t>w('intro2','WhatsApp')&&t<w('intro2','Nur')?'shrug':'idle'
   const u=clamp((t-jump)/.6), wx0=walk(t,S.t0+.4,T.s('felix'),2700,2350)
   let wx=u>0?mix(2350,1160,u):wx0[0], wy=u>0?mix(1340,976,u)-330*sin(PI*u):1340
   const wb=t>jump+.6&&t<jump+1.4
   if(u<=0||u>=1)shadow(c,wx,wy,90)
   wurst(c,wx,wy,185,t,{pose:wb?'bark':u>0&&u<1?'run':wx0[1]?'walk':'idle',face:wb?'bark':u>=1?'happy':t>w('intro2','Kein')?'listening':'neutral',flip:u<=0||u>=1?(u>=1):true})
   if(wb)burst(c,1060,780,.32,'WUFF!',t-jump-.6)
   shadow(c,bx,1340,150);bruno(c,bx,1340,640,t,{pose,face,flip:!turn})
  }else{
   // ---- alarm: the clock radio blares, Bruno searches for the button, slaps around, radio falls → silence
   const slap=t>kn&&t<off, fall=clamp((t-off)/.45)
   glass(c,t,smooth((t-gl)/.35))
   radio(c,t,t<off+.45,fall)
   const wf=t<A+1.3?'bark':slap?'scared':t>off+.5?'happy':'sulky'
   shadow(c,1060,990,80);wurst(c,1060,990,185,t,{pose:t<A+1.3?'bark':'idle',face:wf,flip:true})
   if(t>A+.3&&t<A+1.3)burst(c,960,760,.28,'WUFF!',t-A-.3)
   const pose=slap?((t*6)%1<.5?'point':'wave'):t>w('alarm','Alexa')&&t<w('alarm','Keine')?'point':t<A+1.6?'panic':t>off?'shrug':'idle'
   const face=t<w('alarm','Moderator')?'shocked':t<w('alarm','Alexa')?'annoyed':t<w('alarm','Keine')?'talk':t<kn?'shocked':slap?'panic':t<off+.6?'surprised':'smug'
   shadow(c,440,1330,150);bruno(c,440,1330,640,t,{pose,face,flip:true})
  }
 })
 if(sh.Z<1.4&&t<A)v.front()
 // ---- on-screen words
 kw(c,t,w('felix','Felix'),we('felix','Felix')+1.2,'FELIX',960,975,130)
 kw(c,t,w('intro2','Ein'),w('intro2','Kein')-.05,'1 TAG',520,620,140)
 const n0=w('intro2','Nur')
 strike(c,t,w('intro2','Internet'),n0,'INTERNET',520,600,110)
 strike(c,t,w('intro2','Navi'),n0,'NAVI',520,760,110)
 strike(c,t,w('intro2','WhatsApp'),n0,'WHATSAPP',520,920,110)
 kw(c,t,w('intro2','1997'),T.e('intro2')+.9,'1997',1480,190,170)
 if(t>A&&t<off+.45){const q=w('alarm','quatscht');if(t>q&&t<q+1.6)burst(c,560,230,.55,'BLA BLA!',t-q);if(t<A+1.4)burst(c,560,230,.55,'DÜDELDÜ!',t-A-.1)}
 kw(c,t,w('alarm','Alexa'),w('alarm','Keine')-.05,'„ALEXA, AUS!“',1340,170,110)
 if(t>gl+.3&&t<gl+1.3)burst(c,500,820,.4,'PLATSCH!',t-gl-.3)
 if(t>off+.45&&t<off+1.6)burst(c,640,820,.45,'KNACK!',t-off-.45)
}
export const sfx=():any[]=>{
 const w=T.w,s=T.s,kn=w('alarm','Knopf'),off=T.e('alarm')-.75,jump=w('intro2','Wurst')-.25,t0=s('felix')-2.2,o:any[]=[]
 for(let k=0;k<6;k++)o.push([t0+.2+k*.33,'step',.35])
 for(const r of rows({t0}).slice(1))o.push([r[0],'whoosh',.3])
 o.push([w('felix','Felix'),'pop',.5],[w('intro2','festhalten'),'thud',.6],[w('intro2','Ein'),'pop',.5])
 for(const k of ['Internet','Navi','WhatsApp']){o.push([w('intro2',k),'pop',.5],[w('intro2',k)+.35,'paper',.4])}
 o.push([jump,'boing',.6],[jump+.6,'bark',.8],[w('intro2','1997'),'sparkle',.5])
 o.push([s('alarm'),'radio',.9],[s('alarm')+.3,'bark',.7],[w('alarm','quatscht'),'radio',.8],[w('alarm','Alexa'),'pop',.5])
 for(let k=0;k<Math.floor((off-kn)*3);k++)o.push([kn+k/3,'button',.5])
 o.push([kn+.7,'crash',.5],[kn+1.0,'splash',.5],[off+.45,'crash',.8],[off+.5,'thud',.6],[off+.9,'bark',.6])
 return o}
