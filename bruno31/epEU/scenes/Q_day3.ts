// Segment Q (day3) — "wie ein Uhrwerk": Bruno's room at night under the desk lamp; wall clock races, KAUFEN/WARTEN/KAUFEN on
// the phone, then console, two bikes and a massage chair land in the room → parcels to the ceiling, "kein Platz mehr".
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,floor,clamp,smooth,mix,kw,view2,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {INK,phoneUI,phoneInsert,eur} from '../ui'
import '../loc/roomEU'
import {nightWin} from './P_night2'
import {pick,flash,consoleProp,bikeProp,chairProp,parcel,scr} from './k4'
export const lines=["day3"]
const W=(w,n=1)=>T.w('day3',w,n),FL=1440,H=650
function clockFar(c,t,fast){const x=1560,y=420,a=fast*t*9;c.save();c.lineWidth=8;c.strokeStyle=INK;c.beginPath();c.arc(x,y,80,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke()
 for(let k=0;k<12;k++){c.beginPath();c.arc(x+66*cos(k*PI/6),y+66*sin(k*PI/6),5,0,2*PI);c.fillStyle=INK;c.fill()}
 c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+40*sin(a/12),y-40*cos(a/12));c.moveTo(x,y);c.lineTo(x+62*sin(a),y-62*cos(a));c.stroke();c.restore()}
function lamp(c){c.save();c.lineWidth=7;c.strokeStyle=INK;c.lineCap='round';c.beginPath();c.moveTo(2400,980);c.lineTo(2360,860);c.lineTo(2300,800);c.stroke()
 c.beginPath();c.moveTo(2250,770);c.lineTo(2340,770);c.lineTo(2320,820);c.lineTo(2270,830);c.closePath();c.fillStyle='#ffcf3f';c.fill();c.stroke();c.beginPath();c.ellipse(2400,982,50,14,0,0,2*PI);c.fillStyle='#211424';c.fill();c.restore()}
// a dropped item: falls in from above with a squash on landing
function drop(c,t,t0,x,y,fn,from=-700){if(t<t0-.3)return;const u=clamp((t-t0+.3)/.3),yy=mix(y+from,y,u*u),sq=t>t0?1-.12*Math.exp(-(t-t0)*9)*cos((t-t0)*30):1;c.save();c.translate(x,yy);c.scale(1/sq,sq);fn();c.restore()}
function slide(c,t,t0,x,y,fn){if(t<t0-.35)return;const u=smooth((t-t0+.35)/.35);c.save();c.translate(mix(x+900,x,u),y);fn();c.restore()}
function items(c,t,pile){
 drop(c,t,W('Massagesessel'),1020,FL,()=>chairProp(c,1.45))
 slide(c,t,W('zwei'),1880,FL,()=>bikeProp(c,1.25,'#2fb8d0'));slide(c,t,W('Fahrräder'),2120,FL+10,()=>bikeProp(c,1.25,'#ff5fd8'))
 drop(c,t,W('Konsole'),700,FL,()=>{consoleProp(c,1.2,true)})
 if(pile){const P=[[640,FL-216,260,200,'KONSOLE 2',W('Und')-.2],[1700,FL,300,260,'',W('Und')],[1720,FL-260,260,220,'TV',W('kein')],[740,FL-416,220,180,'',W('kein')+.15],[1690,FL-480,220,170,'',W('Platz')]]
  for(const [x,y,w,h,l,t0] of P as any)drop(c,t,t0,x,y,()=>parcel(c,w,h,'#c89a5a',l))}}
function room(c,t,sh,u){
 const CAM=[[1.0,1.15,1300,1500,960,900],null,[1.0,1.04,1350,1380,980,970],[1.35,1.45,1380,1380,900,880]][sh],su=smooth(u)
 const v=view2(c,'roomEU',mix(CAM[0],CAM[1],su),mix(CAM[2],CAM[3],su),mix(CAM[4],CAM[5],su))
 nightWin(c,v);v.far(()=>clockFar(c,t,sh===0?1:.15));lookBg(c,'night')
 const squeeze=sh===3,bx=squeeze?1400:1450
 const face=sh===0?(t>W('Uhrwerk')?'think':'curious'):sh===2?(t>W('Massagesessel')?'shocked':'surprised'):t>W('Platz')?'worried':'scared'
 v.mid(()=>{lamp(c);items(c,t,sh===3)
  if(sh===3){const wy=FL-480-170,a=t>W('mehr')-.3;if(t>W('Platz')+.1){const u2=smooth((t-W('Platz')-.1)/.3);wurst(c,1700,mix(wy-500,wy,u2),170,t,{pose:'idle',face:a?'dizzy':'surprised',flip:true})}}
  shadow(c,bx,FL,110);bruno(c,bx,FL,H,t,{pose:sh===2&&t>W('Massagesessel')?'shrug':'phone',face,tilt:squeeze?.04*sin(t*20)*(t>W('Platz')?1:0):0})})
 v.front();lookChars(c,'night')
 // warm lamp + laptop + window spill
 v.mid(()=>{light(c,2300,840,700,'#ffcf7a',.55);light(c,1800,1300,900,'#ffb060',.25);light(c,2150,930,260,'#9fd0ff',.35);light(c,bx,FL-420,520,'#ffcf7a',.25)})
 v.far(()=>light(c,1980,480,380,'#8aa0ff',.15))}
function bal(t){const k1=W('Kaufen'),w=W('Warten'),k2=W('Kaufen',2);if(t<k1)return 4000;if(t<w)return 0;if(t<k2-.1)return floor(smooth((t-w)/(k2-.1-w))*3999);return 0}
export function draw(c,t,S){
 const st=[S.t0,W('Kaufen')-.2,W('Eine')-.25,W('Und')-.3],{i,u}=pick(t,st,S.t1)
 if(i===1){const k1=W('Kaufen'),k2=W('Kaufen',2),red=(t>k1&&t<k1+.25)||(t>k2&&t<k2+.25)
  phoneInsert(c,t,'roomEU',.82,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(bal(t)),0),red?'#ff3b4a':'#ffb060')
  kw(c,t,k1,W('Warten')-.05,'KAUFEN',1450,300,120,'#ffcf3f');kw(c,t,W('Warten'),k2-.05,'WARTEN …',1450,300,120,'#7ff7ff');kw(c,t,k2,st[2]+.1,'KAUFEN',1450,300,120,'#ffcf3f')}
 else room(c,t,i,u)
 kw(c,t,W('dritte'),W('Uhrwerk')+.7,'TAG 3',960,170,130)
 kw(c,t,W('kein'),S.t1,'KEIN PLATZ!',620,170,110,'#ff6a5a')
 flash(c,t,st.slice(1),.25)}
export const sfx=():any[]=>{const w=(x,n=1)=>T.w('day3',x,n),s:any[]=[]
 for(let k=0;k<10;k++)s.push([T.s('day3')-1.8+k*.42,'click',.25])
 s.push([w('Uhrwerk'),'ring_bell',.3],[w('Kaufen')-.2,'whoosh',.3],[w('Kaufen'),'cash',.5],[w('Warten'),'click',.3],[w('Warten')+.3,'click',.3],[w('Warten')+.6,'click',.3],[w('Kaufen',2),'cash',.5])
 s.push([w('Eine')-.25,'whoosh',.3],[w('Konsole'),'thud',.5],[w('zwei'),'bike_bell',.4],[w('Fahrräder'),'bike_bell',.4],[w('Massagesessel'),'crash',.5])
 s.push([w('Und')-.3,'whoosh',.25],[w('Und'),'thud',.35],[w('kein'),'thud',.35],[w('kein')+.15,'thud',.3],[w('Platz'),'thud',.35],[w('Platz')+.15,'boing',.3],[w('mehr'),'thud',.4])
 return s}
