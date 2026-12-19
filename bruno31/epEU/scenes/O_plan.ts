// Segment O (plan, rich) — Felix's room, evening → night. Shift plan on the whiteboard, 86.400 €/Tag, 31 Mio/Jahr,
// Felix "Wir sind Millionäre!", Bruno "Nichts", slow push-in on sly/sulky Wurst while the room goes to night (LED strip glows).
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,view2,light} from '../kit'
import {lookBg,lookChars,nightAmt} from '../look'
import {INK} from '../ui'
import {BOARD,FWIN,LEDY,MONS,FFLOOR} from '../loc/felixEU'
import {pick,flash,gchair} from './k4'
export const lines=["plan","rich"]
const FX=1080,BX=1560,WX=1960,H=650,FY=FFLOOR
const P=(w,n=1)=>T.w('plan',w,n),R=(w,n=1)=>T.w('rich',w,n)
// look: evening, crossfade to night from "Nichts" to "Wurst"
function look(t){const a=R('Nichts')-.2,b=R('Wurst')+.6;return t<a?'evening':t>b?'night':{a:'evening',b:'night',u:(t-a)/(b-a)}}
// whiteboard writing (far layer), revealed left→right
function write(c,t,t0,s,x,y,n,col='#211424',dur=.5){if(t<t0)return;const u=clamp((t-t0)/dur);c.save();c.font='800 '+n+'px Montserrat, sans-serif';c.textAlign='left';c.textBaseline='middle';const w=c.measureText(s).width
 c.beginPath();c.rect(x-4,y-n,(w+8)*u,2*n);c.clip();c.fillStyle=col;c.fillText(s,x,y);c.restore()}
function stroke(c,t,t0,pts,col='#211424',w=8,dur=.4){if(t<t0)return;const u=clamp((t-t0)/dur);c.save();c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.moveTo(pts[0],pts[1]);const x=mix(pts[0],pts[2],u),y=mix(pts[1],pts[3],u);c.lineTo(x,y);c.stroke();c.restore()}
function board(c,t){const x=BOARD.x,y=BOARD.y
 write(c,t,P('Plan')-.6,'PLAN',x+300,y+70,72,'#2f5bff')
 stroke(c,t,P('Schichten')-.1,[x+40,y+130,x+780,y+130],'#211424',6);stroke(c,t,P('Schichten')+.2,[x+300,y+150,x+300,y+380],'#211424',6)
 write(c,t,P('Schichten'),'NACHT',x+60,y+180,40,'#211424',.4)
 write(c,t,P('schläft')-.2,'BRUNO',x+330,y+190,46,'#e5302a');write(c,t,P('schläft')+.2,'ZZZ',x+560,y+190,46)
 write(c,t,P('wacht')-.2,'FELIX',x+330,y+270,46,'#0b907a');write(c,t,P('Handy'),'WACHE',x+530,y+270,40)
 write(c,t,P('wacht')+.6,'DANN TAUSCH',x+330,y+345,34,'#7a6a8a')
 stroke(c,t,P('viertausend')-.1,[x+40,y+410,x+780,y+410],'#e5302a',5)
 write(c,t,P('viertausend'),'4.000 €  →',x+60,y+465,54,'#e5302a',.4);write(c,t,P('Tankstelle'),'TANKSTELLE',x+400,y+465,54,'#e5302a',.5)}
function room(c,t,v,L){const nt=nightAmt(L)
 v.far(()=>{board(c,t)
  if(nt>0){c.save();c.globalAlpha=nt*.9;c.fillStyle='#141a44';c.fillRect(FWIN.x,FWIN.y,FWIN.w,FWIN.h);c.fillStyle='#ffd27a';for(let k=0;k<6;k++)c.fillRect(FWIN.x+30+k*66,FWIN.y+FWIN.h-60-(k*37)%90,20,24);c.restore()}})}
function lights(c,t,v,L){const nt=nightAmt(L),led=.25+.75*nt
 v.far(()=>{for(let x=100;x<2600;x+=300){light(c,x,LEDY,260,'#ff5fd8',.35*led);light(c,x+150,LEDY+10,200,'#7ff7ff',.25*led)}
  light(c,FWIN.x+FWIN.w/2,FWIN.y+FWIN.h/2,420,'#ffb070',.25*(1-nt))})
 v.mid(()=>{for(const [x,y,w,h] of MONS)light(c,x+w/2,y+h/2,330,'#6f6cff',.35+.4*nt);light(c,1300,1390,500,'#ff5fd8',.12*led);light(c,WX-120,FY-140,260,'#8a7cff',.3*nt)})}
function cast(c,t,sh,B){
 const rich=t>=R('Felix'),mill=R('Millionäre'),jump=t>mill&&t<mill+1.1?-60*abs(sin((t-mill)*PI/0.55)):0
 const fpose=t>mill-.1&&t<R('Was')?'smile':(t>R('Wir')&&t<R('schiefgehen')+.6)||(t>R('Felix')+.3&&t<R('Tag')+.4)?'talk':'idle'
 const bface=t<P('Plan')?'curious':t<R('Felix')?(t>P('viertausend')-.3?'think':'curious'):t<R('Millionen')-.1?'surprised':t<R('Wir')?'shocked':t<R('Nichts')-.1?'surprised':'smug'
 const bpose=t>P('Tankstelle')-.4&&t<P('irgendwas')+.3?'point':'phone'
  gchair(c,2230,FY,'back',.95);gchair(c,2230,FY,'front',.95)
  shadow(c,WX,FY,70);wurst(c,WX,FY,190,t,{pose:'idle',face:t<R('Wurst')?'neutral':t<R('nicht')?'sly':'sulky',flip:true})
  shadow(c,FX,FY,110);felix(c,FX,FY+jump,H*.96,t,fpose)
  shadow(c,BX,FY,110);bruno(c,BX,FY,H,t,{pose:bpose,face:bface,flip:true})
 // marker in Felix's hand while he writes (plan line)
 if(t<R('Felix')){const wr=t>P('Plan')-.7&&t<P('irgendwas');c.save();c.translate(FX+128,FY-200+(wr?6*sin(t*14):0));c.rotate(.3);c.beginPath();c.roundRect(-14,-60,28,90,8);c.fillStyle='#2f5bff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(0,40,22,0,2*PI);c.fillStyle='#ffd1a4';c.fill();c.stroke();c.restore()}}
// euro bills raining when Felix shouts "Millionäre!"
function bills(c,t){const t0=R('Millionäre');if(t<t0||t>t0+2.2)return;const u=t-t0
 for(let i=0;i<22;i++){const x=(i*173)%1920,y=-80+u*(420+(i*37)%260)-(i%5)*90,r=sin(u*5+i)*.8;c.save();c.globalAlpha=clamp((2.2-u)*2);c.translate(x,y);c.rotate(r);c.beginPath();c.roundRect(-46,-24,92,48,6);c.fillStyle='#7cc55a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();text(c,'€',0,2,30,'#2a5a2a',0);c.restore()}}
export function draw(c,t,S){
 const st=[S.t0,P('Schichten')-.5,P('viertausend')-.8,R('Felix')-.2,R('Über',2)-.25,R('Wir')-.3,R('Nichts')-.25,R('Wurst')-.25]
 const {i,u}=pick(t,st,S.t1),L=look(t),su=smooth(u)
 const CAM=[[0.98,1.06,1250,1300,940,930],[1.4,1.5,900,940,720,730],[1.25,1.3,1320,1380,960,950],[1.7,1.8,1190,1170,880,880],
  [2.0,2.25,1720,1740,860,860],[1.3,1.36,1330,1290,960,960],[1.7,1.8,1460,1470,890,890],[1.8,2.6,WX-90,WX-110,1240,1290]][i]
 const v=view2(c,'felixEU',mix(CAM[0],CAM[1],i===7?smooth(clamp(u*1.15)):su),mix(CAM[2],CAM[3],su),mix(CAM[4],CAM[5],su))
 room(c,t,v,L);lookBg(c,L)
 v.mid(()=>cast(c,t,i,null))
 v.front();lookChars(c,L);lights(c,t,v,L)
 // key words / numbers
 kw(c,t,P('Schichten'),P('Einer')+.2,'SCHICHTEN',1400,170,110)
 kw(c,t,P('viertausend'),P('irgendwas')+.6,'4.000 €',1520,190,130,'#ffcf3f')
 kw(c,t,R('sechsundachtzigtausend'),R('Über',2)-.1,'86.400 € / Tag',960,170,120,'#ffcf3f')
 kw(c,t,R('einunddreißig'),R('Wir')-.15,'31 MIO / Jahr',960,180,130,'#ffcf3f')
 bills(c,t)
 flash(c,t,st.slice(1))}
export const sfx=():any[]=>{const s:any[]=[]
 s.push([T.s('plan')-1.6,'paper',.4],[T.w('plan','Plan')-.6,'rustle',.35])
 for(const w of ['Schichten','schläft','wacht','viertausend','Tankstelle'])s.push([T.w('plan',w)-.1,'paper',.45])
 s.push([T.w('plan','Schichten')-.5,'whoosh',.3],[T.w('plan','viertausend')-.8,'whoosh',.3],[T.w('rich','Felix')-.2,'whoosh',.3])
 s.push([T.w('rich','sechsundachtzigtausend'),'cash',.6],[T.w('rich','einunddreißig'),'coin',.6],[T.w('rich','Millionen'),'sparkle',.5])
 s.push([T.w('rich','Millionäre'),'crowd',.35],[T.w('rich','Millionäre')+.1,'paper',.5],[T.w('rich','Millionäre')+.2,'boing',.4])
 s.push([T.w('rich','Nichts')-.25,'whoosh',.25],[T.w('rich','Wurst')-.25,'whoosh',.2])
 return s}
