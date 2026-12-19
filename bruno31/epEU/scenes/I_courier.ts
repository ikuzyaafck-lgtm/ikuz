// Segment I (courier) — 7:30, stairwell: courier brings a pillow, a blender … and a huge inflatable boat box. Wurst barks at it.
import {T} from '../T'
import {shadow,text} from '../../core/style'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {DOOR,BELL,FLOOR} from '../loc/stairsEU'
import '../loc/stairsEU'
export const lines=["courier"]
const INK='#211424'
// cardboard box (x = centre, y = bottom), label/picture drawn by fn(w,h) in box-local coords (0,0 = top-left)
export function cbox(c,x,y,w,h,fn=null,col='#d8a868'){c.save();c.translate(x-w/2,y-h);c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK
 c.beginPath();c.rect(0,0,w,h);c.fillStyle=col;c.fill();c.stroke();c.fillStyle='#c4925a';c.fillRect(w*.42,3,w*.16,h-6);c.fillStyle='#e8d8b8cc';c.fillRect(w*.44,0,w*.12,h*.18)
 if(fn)fn(w,h);c.restore()}
const pillow=(c,x,y)=>{c.save();c.translate(x,y);c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.moveTo(-90,-70);c.quadraticCurveTo(0,-90,90,-70);c.quadraticCurveTo(110,0,90,0);c.quadraticCurveTo(0,12,-90,0);c.quadraticCurveTo(-110,-35,-90,-70);c.fillStyle='#e8f0ff';c.fill();c.stroke()
 c.strokeStyle='#9fb4e0';c.lineWidth=4;c.beginPath();c.moveTo(-40,-50);c.quadraticCurveTo(0,-30,40,-50);c.stroke();c.restore()}
const blender=(c,x,y)=>cbox(c,x,y,130,170,(w,h)=>{c.fillStyle='#fffaf0';c.fillRect(14,30,w-28,h-50);c.strokeRect(14,30,w-28,h-50)
 c.beginPath();c.moveTo(42,50);c.lineTo(88,50);c.lineTo(80,115);c.lineTo(50,115);c.closePath();c.fillStyle='#a8e0f0';c.fill();c.stroke();c.fillStyle='#e5302a';c.fillRect(44,115,42,22);c.strokeRect(44,115,42,22)},'#e8c070')
export function boatBox(c,x,y,s=1){cbox(c,x,y,700*s,460*s,(w,h)=>{c.fillStyle='#fffaf0';c.fillRect(40*s,50*s,w-80*s,h-110*s);c.strokeRect(40*s,50*s,w-80*s,h-110*s)
 // yellow inflatable boat + blue water
 c.fillStyle='#4fa8e8';c.fillRect(42*s,h-150*s,w-84*s,88*s);c.beginPath();c.ellipse(w/2,h-170*s,230*s,60*s,0,0,2*PI);c.fillStyle='#ffcf3f';c.fill();c.stroke()
 c.beginPath();c.ellipse(w/2,h-185*s,170*s,30*s,0,0,2*PI);c.fillStyle='#e8a820';c.fill();c.stroke()
 c.lineWidth=6;c.beginPath();c.moveTo(w/2+150*s,h-260*s);c.lineTo(w/2+60*s,h-150*s);c.stroke()
 text(c,'SCHLAUCHBOOT',w/2,95*s,52*s,'#e5302a',8*s,INK,w-100*s);text(c,'XXL',w-110*s,h-30*s,44*s,INK,0)},'#d8a868')}
// open door state on layer 0: dark hall inside + door leaf swung inward
function openDoor(c,u){if(u<=0)return;const {x,y,w,h}=DOOR;c.save();c.lineWidth=7;c.strokeStyle=INK
 c.fillStyle='#5a4250';c.fillRect(x,y,w,h);c.fillStyle='#7a5a68';c.fillRect(x+w*.55,y+40,w*.45,h-40);c.fillStyle='#e8c070';c.fillRect(x+40,y+h-90,w-60,90)
 c.beginPath();c.arc(x+w*.75,y+180,26,0,2*PI);c.fillStyle='#ffe3a0';c.fill()
 const lw=w*(1-.78*smooth(u));c.beginPath();c.moveTo(x,y);c.lineTo(x+lw,y+30*smooth(u));c.lineTo(x+lw,y+h-30*smooth(u));c.lineTo(x,y+h);c.closePath();c.fillStyle='#2f5d9a';c.fill();c.stroke()
 c.strokeRect(x,y,w,h);c.restore()}
function stack(c,x,y,n){for(let i=0;i<n;i++)cbox(c,x+((i*37)%30)-15,y-i*58,170-i*15,58,null,['#d8a868','#e8c070','#c89858'][i%3])}
export function draw(c,t,S){
 const L='overcast',tk=T.w('courier','klingelt'),tKu=T.w('courier','Kurier'),tKi=T.w('courier','Kissen'),tMi=T.w('courier','Mixer'),tB=T.w('courier','Schlauchboot'),tA=T.w('courier','Keine')
 const c1=tKu-.05,c2=tB-.25,H=660
 const doorU=clamp((t-(tKu-.5))/.5),bx=1600
 if(t<c1){ // S1 wide: courier comes up the stairs, rings, door opens
  const u=(t-S.t0)/(c1-S.t0),v=view2(c,'stairsEU',mix(1.0,1.1,smooth(u)),mix(1150,1300,smooth(u)),940)
  lookBg(c,L);v.far(()=>openDoor(c,doorU))
  const cx=mix(-150,1120,smooth((t-S.t0)/(tk-.3-S.t0))),walking=t<tk-.3
  v.mid(()=>{shadow(c,cx,FLOOR,90);extra(c,cx,FLOOR,620,walking?t:1,1);stack(c,cx+70,FLOOR-140,3)
   if(doorU>0){shadow(c,bx,FLOOR-10,100);bruno(c,bx,FLOOR-10,H,t,{pose:'idle',face:'curious',flip:true})}})
  v.front();lookChars(c,L)
  if(t>tk){v.far(()=>light(c,BELL[0],BELL[1]+20,120,'#ffe07a',.8*(1-smooth((t-tk)/1.2))));const [x0,y0,s]=v.tr(0);burst(c,x0+(BELL[0]-200)*s,y0+(BELL[1]-120)*s,.45,'RIIING!',t-tk)}
  kw(c,t,T.w('courier','halb')-.1,c1,'7:30',420,230,150)
 }else if(t<c2){ // S2 medium: pillow, blender, pile grows at Bruno's feet
  const u=(t-c1)/(c2-c1),v=view2(c,'stairsEU',mix(1.5,1.62,smooth(u)),mix(1440,1480,smooth(u)),1000)
  lookBg(c,L);v.far(()=>openDoor(c,1))
  const drop=(t0,x,fn)=>{if(t<t0-.35)return;const a=smooth((t-t0+.35)/.35);fn(c,mix(1200,x,a),FLOOR-20-(1-a)*300+(-140*sin(a*PI)))}
  v.mid(()=>{shadow(c,1120,FLOOR,90);extra(c,1120,FLOOR,620,1,1);stack(c,1190,FLOOR-140,t<tKi-.35?3:t<tMi-.35?2:1)
   shadow(c,bx,FLOOR-10,100);bruno(c,bx,FLOOR-10,H,t,{pose:'idle',face:t<tKi?'curious':'surprised',flip:true})
   drop(tMi,1420,(c,x,y)=>blender(c,x,y));drop(tKi,1400,(c,x,y)=>pillow(c,x,y))})
  v.front();lookChars(c,L)
 }else{ // S3 wide: the boat box slides in, Wurst barks, Bruno shrugs
  const u=(t-c2)/(S.t1-c2),v=view2(c,'stairsEU',mix(1.02,1.14,smooth(u)),mix(1150,1100,smooth(u)),960)
  const sh=t>tB+.35&&t<tB+.6?10*sin(t*80):0;c.save();c.translate(0,sh)
  lookBg(c,L);v.far(()=>openDoor(c,1))
  const bxx=mix(-500,780,smooth((t-c2)/.6)),wx=mix(bx-60,1330,smooth((t-tB-.5)/.5)),barking=t>tB+1
  v.mid(()=>{shadow(c,bxx,FLOOR,380);boatBox(c,bxx,FLOOR,1)
   const cx=bxx-430;shadow(c,cx,FLOOR,90);extra(c,cx,FLOOR,620,t<c2+.6?t:1,1)
   blender(c,1420,FLOOR-10);pillow(c,1400,FLOOR-30)
   shadow(c,bx,FLOOR-10,100);bruno(c,bx,FLOOR-10,H,t,{pose:t>tA-.1?'shrug':'idle',face:t>tA-.1?'worried':'shocked',flip:true})
   if(t>tB+.5){shadow(c,wx,FLOOR,60);wurst(c,wx,FLOOR,190,t,{pose:barking?'bark':'run',face:barking?'bark':'surprised',flip:true})}})
  v.front();lookChars(c,L)
  const [x1,y1,s1]=v.tr(1)
  for(const k of [0,1])if(t>tB+1+k*.7)burst(c,x1+(1330-260)*s1,y1+(FLOOR-440)*s1-k*20,.4,'WUFF!',t-tB-1-k*.7)
  c.restore()}
 const sc=[c1,c2].map(x=>t-x).filter(x=>x>=0&&x<.12);if(sc.length){c.save();c.globalAlpha=(.12-sc[0])/.12*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=():any[]=>{const tk=T.w('courier','klingelt'),tKu=T.w('courier','Kurier'),tB=T.w('courier','Schlauchboot'),s0=T.s('courier')-2.2,o:any[]=[]
 for(let k=0;k<6;k++)o.push([s0+.2+k*.42,'step',.35,-.5+k*.1])
 o.push([tk,'ring_bell',.8,.2],[tKu-.5,'door',.7,.3],[tKu-.05,'whoosh',.3],[T.w('courier','Kissen')-.05,'pop',.6],[T.w('courier','Mixer')-.05,'thud',.4],[T.w('courier','Mixer'),'pop',.5],
  [tB-.25,'whoosh',.5],[tB+.3,'thud',.9,-.2],[tB+1,'bark',.8,.1],[tB+1.7,'bark',.8,.1],[T.w('courier','Keine'),'rustle',.3])
 return o}
