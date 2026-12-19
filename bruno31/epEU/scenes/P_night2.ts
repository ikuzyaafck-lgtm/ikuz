// Segment P (night2) — ~15 s night montage in Bruno's dark room, lit only by the phone: Felix in the bean bag, blinded by the
// blue light; Bruno asleep; balance 3.000 → 4.000; Felix walks to the petrol station (night street) → gum = 4.000 €; back with a
// gum bubble; WECHSEL: Felix asleep, Bruno in the blue light; sleeping Wurst. Look: night.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,floor,clamp,smooth,mix,kw,view2,light,cone} from '../kit'
import {lookBg,lookChars} from '../look'
import {INK,phoneUI,phoneInsert,eur} from '../ui'
import {ROOMWIN} from '../loc/roomEU'
import {WIN0,LAMPS,GROUND} from '../loc/streetEU'
import '../loc/roomEU'
import {pick,flash,phoneLight,phoneProp,hand,sleeper,zzz,above,beanbag,scr} from './k4'
export const lines=["night2"]
const W=(w,n=1)=>T.w('night2',w,n)
const BBX=1560,FLOOR=1440,H=650,HX=300,HY=905
// night window (far layer)
export function nightWin(c,v){v.far(()=>{const w=ROOMWIN;c.save();c.fillStyle='#10163e';c.fillRect(w.x,w.y,w.w,w.h);c.fillStyle='#ffd27a';for(let k=0;k<7;k++)c.fillRect(w.x+30+k*68,w.y+w.h-70-(k*41)%120,22,26);c.beginPath();c.arc(w.x+w.w-90,w.y+80,34,0,2*PI);c.fillStyle='#e8ecff';c.fill();c.restore()})}
const winHole=(v)=>{const [x,y,s]=scr(v,ROOMWIN.x+ROOMWIN.w/2,ROOMWIN.y+ROOMWIN.h/2,0);return [x,y,330*s,.35]}
// sitter in the bean bag holding a glowing phone; returns phone + face (mid coords)
export function sitFelix(c,t,x,pose='idle',k=1){beanbag(c,x,FLOOR,'back','#5a3a8a');const h=H*.96,fy=1520
 above(c,1300,()=>felix(c,x,fy,h,t,pose));beanbag(c,x,FLOOR,'front','#5a3a8a')
 const px=x+40,py=1250;hand(c,px-48,py+30,26);phoneProp(c,px,py,46,-.15,'#2f7bff',0);hand(c,px+44,py+34,24)
 return {px,py:py-20,fx:x,fy:fy-h*.66}}
export function sitBruno(c,t,x,face,col='#8a2a4a'){beanbag(c,x,FLOOR,'back',col);const fy=1530,k=H/1156
 above(c,1300,()=>bruno(c,x,fy,H,t,{pose:'phone',face}));beanbag(c,x,FLOOR,'front',col)
 return {px:x+382*k,py:fy-760*k,fx:x,fy:fy-.8*H}}
function dogBed(c,x,y,part){c.save();c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.ellipse(x,y-30,190,60,0,0,2*PI);c.fillStyle='#8a5a3a';c.fill();c.stroke();if(part){c.beginPath();c.ellipse(x,y-40,150,36,0,0,2*PI);c.fillStyle='#e8708a';c.fill();c.stroke()}c.restore()}
function bal(t){const a=W('Handy')-1,b=W('Tankstelle');if(t<W('Kaugummi'))return min(4000,3000+floor(max(0,t-a)/(b-a)*1000));return floor(max(0,t-W('Kaugummi')))}
function room(c,t,sh,u,st){
 const swap=sh>=6,CAM=[[1.0,1.08,1020,1060,980,970],[2.0,2.2,BBX+20,BBX+20,1080,1060],[1.75,1.85,HX+330,HX+350,960,960],null,null,[1.15,1.2,1450,1400,990,990],[1.0,1.06,1040,1060,990,980],[1.9,2.15,BBX+120,BBX+110,1080,1070],[2.2,2.45,1130,1130,1290,1290]][sh]
 const su=smooth(u),v=view2(c,'roomEU',mix(CAM[0],CAM[1],su),mix(CAM[2],CAM[3],su),mix(CAM[4],CAM[5],su))
 nightWin(c,v)
 let ph:any=null,faces:any[]=[]
 v.mid(()=>{
  // Wurst asleep in her bed (always there, featured in the last shot)
  dogBed(c,1180,FLOOR,1);wurst(c,1180,FLOOR-25,180,t,{pose:'idle',face:'sleepy',flip:true});
  if(!swap){sleeper(c,'bruno',HX,HY,H,t,'#5a6aa8')
   if(sh===5){const w=smooth(u*2.4),x=mix(2350,BBX,w);if(w<1){shadow(c,x,FLOOR,100);felix(c,x,FLOOR,H*.96,t,'run');phoneProp(c,x+110,FLOOR-260,30,.2,'#2f7bff',0);ph={px:x+110,py:FLOOR-260,fx:x,fy:FLOOR-H*.96*.66}}else{const f=sitFelix(c,t,BBX,'idle');ph=f}
    // gum bubble
    const g=t-W('zurück');if(g>-.6&&g<.35){const bx=(w<1?x:BBX)+4,by=(w<1?FLOOR-H*.96*.585:1520-H*.96*.585),r=g<0?14+30*smooth((g+.6)/.6):0;if(r>0){c.save();c.beginPath();c.arc(bx,by,r,0,2*PI);c.fillStyle='#ff8ad0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.restore()}}}
   else ph=sitFelix(c,t,BBX,sh===1&&t>W('leuchtet')&&t<W('Gesicht')+.9?'shock':'idle')}
  else{sleeper(c,'felix',HX,HY,H*.96,t,'#5a6aa8');ph=sitBruno(c,t,BBX,sh===7&&t>W('blauen')?'curious':'think')}
  })
 v.front()
 const k=sh===1&&t>W('leuchtet')?1.35:sh===7&&t>W('blauen')-.2?1.3:1.05
 const bh=(()=>{const [a,b,s]=scr(v,HX+60,HY);return [a,b,330*s/1.45,.6]})(),wh=(()=>{const [a,b,s]=scr(v,1110,FLOOR-90);return [a,b,300*s/1.45,sh===8?.75:.4]})()
 if(ph)phoneLight(c,v,t,ph.px,ph.py,[[ph.fx,ph.fy]],'#1f5bff',k,.94,[winHole(v),bh,wh])
 else phoneLight(c,v,t,2400,1300,[],'#1f5bff',.2,.94,[winHole(v),bh,wh])
 v.mid(()=>{if(!swap)zzz(c,t,HX+40,HY-180,1.2,.9);else zzz(c,t,HX+40,HY-180,1.2,.9);if(sh===8)zzz(c,t+.7,1080,FLOOR-170,1,.9)})}
function street(c,t,u){const su=smooth(u),v=view2(c,'streetEU',mix(1.3,1.4,su),mix(1000,1300,su),1080)
 lookBg(c,'night')
 v.far(()=>{for(const [x,y,w,h,k] of WIN0){if(k===0)continue;c.save();c.globalAlpha=.85;c.fillStyle='#ffc870';c.fillRect(x+4,y+4,w-8,h-8);c.restore();light(c,x+w/2,y+h/2,w*1.1,'#ffc86e',.5)}})
 const x=mix(700,1800,u)
 v.mid(()=>{shadow(c,x,GROUND,110);felix(c,x,GROUND,H*.96,t,'run')
  if(t>W('Kaugummi')){c.save();c.translate(x+120,GROUND-180);c.rotate(.3);c.beginPath();c.roundRect(-30,-16,60,32,6);c.fillStyle='#ff8ad0';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}})
 lookChars(c,'night')
 v.mid(()=>{for(const [lx,ly] of LAMPS){cone(c,lx+68,ly+24,1440,330,'#ffd98a',.4);light(c,lx+68,ly+20,220,'#fff2c0',.7);light(c,lx+68,ly+20,60,'#ffffff',.6)}})
}
export function draw(c,t,S){
 const st=[S.t0,W('Felix')-.3,W('Du')-.25,W('Felix',2)-.4,W('Tankstelle')+.3,W('kommt')-.5,W('Wechsel')-.1,W('und')-.1,W('Es')-.3]
 const {i,u}=pick(t,st,S.t1)
 if(i===3)phoneInsert(c,t,'roomEU',.85,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(bal(t)),0),'#2f7bff')
 else if(i===4)street(c,t,u)
 else room(c,t,i,u,st)
 kw(c,t,W('Nacht'),W('Felix')-.35,'NACHT 2',960,170,130)
 kw(c,t,W('Kaugummi'),W('kommt')-.55,'KAUGUMMI = 4.000 €',960,190,100,'#ffcf3f')
 kw(c,t,W('Wechsel'),W('Jetzt')+.4,'WECHSEL!',960,190,120,'#7ff7ff')
 flash(c,t,st.slice(1),.22)}
export const sfx=():any[]=>{const w=(x,n=1)=>T.w('night2',x,n),s:any[]=[]
 s.push([w('Nacht')-1.8,'click',.3],[w('Nacht'),'whoosh',.25],[w('Felix')-.3,'whoosh',.3],[w('leuchtet'),'pager',.35],[w('Du')-.25,'whoosh',.25])
 s.push([w('Felix',2)-.4,'pop',.3],[w('Felix',2)+.2,'click',.3],[w('Felix',2)+.5,'click',.3],[w('Tankstelle')+.3,'door',.4],[w('Tankstelle')+.5,'step',.4],[w('Tankstelle')+.8,'step',.4],[w('Tankstelle')+1.1,'step',.4])
 s.push([w('Kaugummi'),'beep',.5],[w('Kaugummi')+.15,'cash',.4],[w('kommt')-.5,'door',.35],[w('zurück')-.1,'pop',.6],[w('Wechsel')-.1,'whoosh',.4],[w('blauen'),'pager',.3],[w('Es')-.3,'whoosh',.2],[w('funktioniert'),'sparkle',.3])
 return s}
