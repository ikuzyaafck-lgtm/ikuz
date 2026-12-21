// tunnelPressFB — two reusable FC BLITZ locations for the «Fußball» long video.
//
// (a) TUNNEL to the pitch — kinds tunnelKind(tod) = 'tunnelFB:'+tod, tod 'day' | 'evening' | 'night' (only the stadium seen through the
//     exit changes: day = blue sky + sun, evening = orange sky + floodlights, night = navy + floodlights). Grade with lookBg 'inside'.
//  layer 0: the bright stadium behind the exit (sky, roof, packed stands, floodlight masts, green pitch), strongly over-exposed.
//  layer 1: one-point-perspective concrete tunnel (vanishing point VX/VY): grey ceiling with lamp panels, walls white above / club-blue
//           below with a yellow stripe, «FC BLITZ» painted on the left wall and «UNSER STOLZ» on the right wall (letters in perspective),
//           handrails on both walls, blue rubber runner on the floor, STAIRS up to the exit (5 steps, with rails), the EXIT (hole, EXIT
//           rect) with baked bloom, the lit hanging sign «FC BLITZ» in front of the exit.
//  layer 2: blurred concrete pillars of the tunnel mouth (left/right slivers at the frame edges, frame-in-frame).
//  Depth: tunS(y) = (y-VY)/(TFLOOR-VY) → character h = 640*tunS(y) (same scale as lockerFB). atS(s) → [x,y] floor centre at scale s.
//  Anchors: LINE_HOME[] (left row, 6 players, near → far) / LINE_AWAY[] (right row) = [x,y,h] — draw far → near (reverse order!) with
//           kitMan(c,kind,x,y,h,t,o,KIT_HOME / KIT_AWAY); flip so they look towards the exit. WALK = [[1300,1400],[1300,1150],[1300,960]]
//           = centre line (Bruno walking towards the light). EXIT {x0,x1,y0,y1}. STAIRS {s0,s1,y}.
//  Light: tunnelGlow(c,a,t) (mid coords, AFTER the characters) = bloom of the exit over the silhouettes + soft light rays.
//         tunnelFlashes(c,t,a) (mid coords) = photographers' camera flashes in the exit (deterministic in t).
//  Camera (2600×1500): Z ≥ .9, fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z].
//    Wide: Z .9 fx 1300 fy 800. Rows medium: Z 1.3 fx 1300 fy 900. Exit close: Z 2.2 fx 1300 fy 700. Bruno close: Z 2.0 at his head.
//
// (b) PRESS ROOM — kinds pressKind(tod) = 'pressFB:'+tod (only the high window strip + light colour change). Grade with lookBg 'inside'.
//  layer 0: sky seen through the high window strip at the top (day / evening / night).
//  layer 1: ceiling with spotlights + window strip, the BLUE SPONSOR WALL (grid: «FC BLITZ» + bolt and fake sponsors «BLITZ-SPORT»,
//           «TORWERK», «BALLHAUS», «KICK OFF»), a low STAGE (x 420–2180) with the long TABLE (blue skirt «FC BLITZ»), microphones, water
//           bottles, two TV cameras on tripods («BLITZ-TV»), grey carpet floor in perspective.
//           The table is baked, but people sitting behind it must be covered: draw them, then pressTable(c,t) (table + mics + bottles again)
//           and namePlate(c,i,'BRUNO') for each seat.
//  layer 2: blurred chair backs of the journalists' rows at the bottom (visible only in wide shots, fy ≥ 800).
//  Depth: pS(y) → h = 560*pS(y) (pS(1400)=1, pS(1130)≈.74, as policeNB).
//  Anchors: SEATS[i] = [x,feetY,h] (3 seats behind the table, i 0..2, Bruno = 1 in the middle). TABLE {x0,x1,top,front,base}.
//           PRESS_L[] / PRESS_R[] = [x,y] standing journalists left/right of the stage (draw with pressCrowd(c,t,o) — it sorts by depth,
//           flips them towards the stage, some hold up phones). LECTERN [x,y] = a speaker standing at the side (coach).
//  Light: pressFlashes(c,t,a) (mid coords, after the people) = flash bursts above the journalists + a short white-out of the frame.
//  Camera: Z ≥ .9, same limits. Wide: Z .9 fx 1300 fy 820. Table medium: Z 1.5 fx 1300 fy 800. Bruno close: Z 2.4 fx 1300 fy 760.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {crowdP} from '../../epMIL/people'
import {shadow} from '../../core/style'
export type TODFB='day'|'evening'|'night'
export const TODSFB:TODFB[]=['day','evening','night']
const INK='#211424'
const h01=(k:number)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v)}

// ======================================================================= TUNNEL
export const VX=1300, VY=640, TFLOOR=1430
export const tunS=(y:number)=>Math.max(.05,(y-VY)/(TFLOOR-VY))
const fY=(s:number)=>VY+(TFLOOR-VY)*s, cY=(s:number)=>VY-560*s, wX=(s:number,side:number)=>VX+side*1150*s
export const atS=(s:number)=>[VX,fY(s)]
const S_END=.26, S_STAIR=.34, RISE=75
export const EXIT={x0:wX(S_END,-1),x1:wX(S_END,1),y0:cY(S_END),y1:fY(S_END)-RISE}
export const STAIRS={s0:S_STAIR,s1:S_END,y:fY(S_STAIR)}
const rowS=(k:number)=>4/(4/.9+k*1.25)
export const LINE_HOME=[0,1,2,3,4,5].map(k=>{const s=rowS(k);return [VX-690*s,fY(s),640*s]})
export const LINE_AWAY=[0,1,2,3,4,5].map(k=>{const s=rowS(k);return [VX+690*s,fY(s),640*s]})
export const WALK=[[1300,1400],[1300,1150],[1300,960]]
export const tunnelKind=(tod:TODFB='night')=>'tunnelFB:'+tod

function stadiumBeyond(c,P,tod:TODFB){const {r,o,p,line,glow,grad}=P,N=tod==='night',E=tod==='evening'
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,700,'#0a1236','#1d2a62','#3a4a8a'):E?grad(0,0,0,700,'#3a3a8a','#c0608a','#ffa860','#ffe0a0'):grad(0,0,0,700,'#3f86e6','#8cc8f6','#e8f6ff'),0)
 if(!N&&!E){glow(1700,300,260,'#fffbe8');o(1700,300,50,50,'#fffbe8',0)}
 // roof + floodlights
 r(-320,500,LW+640,40,N?'#2a3050':'#cfd5e2',4)
 if(N||E)for(const x of [700,1100,1500,1900]){r(x-70,430,140,60,'#3a4152',4,6);o(x,460,60,24,'#ffffff',0);glow(x,460,200,'#fff6d8')}
 // packed stands: dots of blue/white fans
 r(-320,540,LW+640,240,N?'#1a2c66':'#2459c4',0)
 let s=5;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 for(let y=550;y<775;y+=12)for(let x=-300+(y%24);x<LW+300;x+=13){c.fillStyle=['#1f56c8','#f4f6fb','#2a6ae0','#f4f6fb','#ffd23f','#f4d0ae'][Math.floor(rnd()*6)];c.fillRect(x,y,8,9)}
 r(-320,770,LW+640,26,'#f4f6fb',0)
 r(-320,796,LW+640,LH,grad(0,796,0,1100,'#5ed06a','#3fae4a'),0)
 for(let k=0;k<12;k++)r(-320+k*280,796,140,LH,'#4cc257',0)
 // over-exposure haze (the pitch is much brighter than the tunnel)
 c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(1300,700,0,1300,700,900);g.addColorStop(0,N?'#c8d4ff66':'#fff6e077');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(-320,-320,LW+640,LH+640);c.restore()}

function tunnel(c,j,P,tod:TODFB){const {r,o,p,line,glow,txt,grad}=P,N=tod==='night'
 if(j===0){stadiumBeyond(c,P,tod);return}
 if(j===1){
  const SF=2.2   // nearest drawn depth (outside the canvas)
  r(-20,-20,LW+40,LH+40,'#1a1f2e',0)
  const quad=(f,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=f;c.fill()}
  // ceiling
  quad(grad(0,cY(SF),0,cY(S_END),'#5a606e','#8a909c','#b8bec8'),wX(S_END,-1),cY(S_END),wX(S_END,1),cY(S_END),wX(SF,1),cY(SF),wX(SF,-1),cY(SF))
  // walls: upper concrete (light near the exit), lower club-blue band, yellow + white stripes
  for(const sd of [-1,1]){const gx=(a,b,...cols)=>grad(wX(SF,sd),0,wX(S_END,sd),0,...cols)
   quad(gx(0,0,'#6e7684','#c4cad4','#eef1f6'),wX(S_END,sd),cY(S_END),wX(S_END,sd),fY(S_END),wX(SF,sd),fY(SF),wX(SF,sd),cY(SF))
   const band=(h0,h1,f)=>quad(f,wX(S_END,sd),fY(S_END)-h1*S_END,wX(S_END,sd),fY(S_END)-h0*S_END,wX(SF,sd),fY(SF)-h0*SF,wX(SF,sd),fY(SF)-h1*SF)
   band(0,430,gx(0,0,'#10306e','#1f56c8','#3a78e8'));band(430,462,'#ffd23f');band(470,492,'#f4f6fb');band(1210,1240,gx(0,0,'#10306e','#1f56c8','#3a78e8'))
   // concrete panel joints + rail posts
   for(let d=4.6;d<16;d+=1.5){const s=4/d;if(s<S_STAIR)break;line('#00000033',3,wX(s,sd),cY(s),wX(s,sd),fY(s))}
  }
  // floor: dark grey + blue runner with white edges + joints
  quad(grad(0,fY(S_STAIR),0,LH,'#5a606a','#3a3f4a','#2a2e38'),wX(S_STAIR,-1),fY(S_STAIR),wX(S_STAIR,1),fY(S_STAIR),wX(SF,1),fY(SF),wX(SF,-1),fY(SF))
  quad('#1f4aa8',VX-400*S_STAIR,fY(S_STAIR),VX+400*S_STAIR,fY(S_STAIR),VX+400*SF,fY(SF),VX-400*SF,fY(SF))
  for(const e of [-1,1])quad('#f4f6fb',VX+e*400*S_STAIR,fY(S_STAIR),VX+e*430*S_STAIR,fY(S_STAIR),VX+e*430*SF,fY(SF),VX+e*400*SF,fY(SF))
  for(let d=4.6;d<16;d+=1.5){const s=4/d;if(s<S_STAIR)break;line('#00000044',3,wX(s,-1),fY(s),wX(s,1),fY(s))}
  // floor reflection of the exit
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35;quad(grad(0,fY(S_STAIR),0,1300,'#fff6d8','#fff6d800'),VX-300*S_STAIR,fY(S_STAIR),VX+300*S_STAIR,fY(S_STAIR),VX+700,1300,VX-700,1300);c.restore()
  // ceiling lamp panels
  for(let d=4.6;d<16;d+=1.5){const s0=4/d,s1=4/(d+.5);if(s1<S_STAIR)break
   quad('#fffbe8',VX-230*s0,cY(s0),VX+230*s0,cY(s0),VX+230*s1,cY(s1),VX-230*s1,cY(s1));glow(VX,cY((s0+s1)/2)+20*s0,300*s0,'#fff3c066')}
  // wall lettering in perspective: centre line at height 790*s → always y = VY; letter height 250*s, width ∝ s²
  const wallWord=(word,side,d0)=>{let d=d0;const chars=side<0?word.split(''):word.split('').reverse()
   const items:any[]=[];for(const ch of chars){const wm=ch===' '?.4:.72;const s=4/(d+wm/2);items.push([ch,s]);d+=wm+.08}
   for(const [ch,s] of items){if(ch===' ')continue;c.save();c.translate(wX(s,side)-side*4,VY);c.scale(1.3*s*s,s)
    c.font='900 italic 250px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=26;c.strokeStyle='#10306e';c.strokeText(ch,0,0);c.fillStyle='#1f56c8';c.fillText(ch,0,0);c.restore()}}
  wallWord('FC BLITZ',-1,4.6);wallWord('UNSER STOLZ',1,4.2)
  // stairs up to the exit
  const n=5;for(let k=n-1;k>=0;k--){const sa=S_STAIR-(S_STAIR-S_END)*k/n,sb=S_STAIR-(S_STAIR-S_END)*(k+1)/n,e0=RISE*k/n,e1=RISE*(k+1)/n
   quad('#8a909c',wX(sa,-1),fY(sa)-e1,wX(sa,1),fY(sa)-e1,wX(sb,1),fY(sb)-e1,wX(sb,-1),fY(sb)-e1)
   quad(k%2?'#5a606a':'#646a76',wX(sa,-1),fY(sa)-e0,wX(sa,1),fY(sa)-e0,wX(sa,1),fY(sa)-e1,wX(sa,-1),fY(sa)-e1)
   line('#ffd23f',3,wX(sa,-1),fY(sa)-e1,wX(sa,1),fY(sa)-e1)}
  // exit hole + frame + baked bloom
  const X=EXIT;c.save();c.globalCompositeOperation='destination-out';c.fillRect(X.x0,X.y0,X.x1-X.x0,X.y1-X.y0);c.restore()
  r(X.x0-10,X.y0-10,X.x1-X.x0+20,X.y1-X.y0+10,'',10)
  c.save();c.globalCompositeOperation='lighter';const gb=c.createRadialGradient(VX,(X.y0+X.y1)/2,60,VX,(X.y0+X.y1)/2,900);gb.addColorStop(0,N?'#dfe6ff55':'#fff3d066');gb.addColorStop(.3,N?'#8090c033':'#ffd89a40');gb.addColorStop(1,'#00000000');c.fillStyle=gb;c.fillRect(-20,-20,LW+40,LH+40);c.restore()
  // handrails: along the walls (1 m high) + up the stairs
  for(const sd of [-1,1]){const rx=(s)=>wX(s,sd)-sd*40*s
   for(let d=4.6;d<16;d+=1.5){const s=4/d;if(s<S_STAIR)break;line(INK,Math.max(3,14*s),rx(s),fY(s)-360*s,rx(s),fY(s)-180*s);line('#c9ced9',Math.max(2,8*s),rx(s),fY(s)-360*s,rx(s),fY(s)-180*s)}
   line(INK,24,rx(S_STAIR),fY(S_STAIR)-355*S_STAIR,rx(SF),fY(SF)-355*SF);line('#d8dde6',12,rx(S_STAIR),fY(S_STAIR)-355*S_STAIR,rx(SF),fY(SF)-355*SF)
   line(INK,8,rx(S_STAIR),fY(S_STAIR)-355*S_STAIR,rx(S_END),fY(S_END)-RISE-355*S_END);line('#d8dde6',4,rx(S_STAIR),fY(S_STAIR)-355*S_STAIR,rx(S_END),fY(S_END)-RISE-355*S_END)}
  // hanging lit sign in front of the exit
  const ss=.4,sy=cY(ss)+70*ss,sw=1500*ss,sh=300*ss
  for(const e of [-1,1])line(INK,4,VX+e*sw*.35,cY(ss),VX+e*sw*.35,sy)
  r(VX-sw/2,sy,sw,sh,'#1f56c8',6,10);r(VX-sw/2+8,sy+8,sw-16,sh-16,'',3,7,'#ffffff');txt('FC BLITZ',VX,sy+sh/2+2,sh*.56,'#ffffff','#10306e')
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.6;glow(VX,sy+sh/2,sw*.7,'#9cc4ff55');c.restore()
  if(N){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.25;c.fillStyle='#4a5490';c.fillRect(-20,-20,LW+40,LH+40);c.restore()}
 }
 if(j===2){c.save();c.filter='blur(4px)'
  for(const sd of [-1,1]){const x0=sd<0?-320:2170,w=750
   r(x0,-320,w,LH+640,grad(sd<0?x0:x0+w,0,sd<0?x0+w:x0,0,'#20242e','#4a505c'),0)
   r(sd<0?x0+w-40:x0,-320,40,LH+640,'#1f56c8',0);r(sd<0?x0+w-52:x0+40,-320,12,LH+640,'#ffd23f',0)}
  c.restore()}
}
for(const tod of TODSFB)registerLoc(tunnelKind(tod),(c,j,P)=>tunnel(c,j,P,tod))
// bloom of the exit over the characters (mid coords, AFTER them). a 0..1, t = time (rays shimmer slowly)
export function tunnelGlow(c,a=1,t=0){if(a<=0)return;const X=EXIT,cx=VX,cy=(X.y0+X.y1)/2
 light(c,cx,cy,700,'#fff6e0',.45*a);light(c,cx,cy,240,'#ffffff',.3*a)
 c.save();c.globalCompositeOperation='lighter'
 for(let k=0;k<7;k++){const ang=-.9+k*.3+.04*Math.sin(t*.7+k),L=1500,al=(.05+.03*Math.sin(t*1.3+k*2))*a
  c.globalAlpha=Math.max(0,al);const g=c.createLinearGradient(cx,cy,cx+Math.sin(ang)*L,cy+Math.cos(ang)*L);g.addColorStop(0,'#fff6d8');g.addColorStop(1,'#fff6d800');c.fillStyle=g
  c.beginPath();c.moveTo(cx-30,cy);c.lineTo(cx+30,cy);c.lineTo(cx+Math.sin(ang)*L+120,cy+Math.cos(ang)*L);c.lineTo(cx+Math.sin(ang)*L-120,cy+Math.cos(ang)*L);c.closePath();c.fill()}
 c.restore()}
// photographers' flashes in the exit (mid coords). Deterministic: each of 9 photographers fires ~every 1.3–2.6 s.
export function tunnelFlashes(c,t,a=1){const X=EXIT
 for(let k=0;k<9;k++){const per=1.3+h01(k)*1.3,ph=((t+h01(k+9)*per)%per)/per;if(ph>.07)continue
  const q=1-ph/.07,x=X.x0+40+h01(k+3)*(X.x1-X.x0-80),y=X.y1-30-h01(k+5)*70
  light(c,x,y,160,'#ffffff',q*a);starBurst(c,x,y,46*q,q*a)}}
function starBurst(c,x,y,R,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,a);c.strokeStyle='#ffffff';c.lineCap='round'
 c.lineWidth=Math.max(2,R*.12);c.beginPath();c.moveTo(x-R,y);c.lineTo(x+R,y);c.moveTo(x,y-R);c.lineTo(x,y+R);c.stroke()
 c.lineWidth=Math.max(1,R*.07);c.beginPath();c.moveTo(x-R*.5,y-R*.5);c.lineTo(x+R*.5,y+R*.5);c.moveTo(x+R*.5,y-R*.5);c.lineTo(x-R*.5,y+R*.5);c.stroke();c.restore()}

// ======================================================================= PRESS ROOM
export const PWALL=1000, PVY=680
export const pS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const STAGE={x0:420,x1:2180,top:1000,front:1062,base:1102}
export const TABLE={x0:640,x1:1960,top:918,front:934,base:1056}
const SEAT_FEET=1048, SEAT_H=560*pS(1080)
export const SEATS=[[960,SEAT_FEET,SEAT_H],[1300,SEAT_FEET,SEAT_H],[1640,SEAT_FEET,SEAT_H]]
export const PRESS_L=[[420,1180],[150,1215],[640,1235],[330,1300],[60,1350],[560,1390],[260,1440]]
export const PRESS_R=PRESS_L.map(([x,y])=>[LW-x,y])
export const LECTERN=[2300,1130]
export const pressKind=(tod:TODFB='day')=>'pressFB:'+tod
const SPONSORS=['FC BLITZ','BLITZ-SPORT','TORWERK','FC BLITZ','BALLHAUS','KICK OFF']
function press(c,j,P,tod:TODFB){const {r,o,p,line,glow,txt,grad}=P,N=tod==='night',E=tod==='evening'
 if(j===0){r(-320,-320,LW+640,LH+640,N?grad(0,0,0,300,'#0a1236','#1d2a62'):E?grad(0,0,0,300,'#5a4a9a','#ff9a6a'):grad(0,0,0,300,'#5aa8e8','#cfeafc'),0)
  if(N)for(let k=0;k<60;k++)o(-300+h01(k)*3200,20+h01(k+7)*180,2,2,'#fff6d8',0);return}
 if(j===1){
  // ceiling + window strip (holes) + spots
  r(-20,-20,LW+40,170,grad(0,-20,0,150,'#3a3f4c','#4a505e'),0)
  c.save();c.globalCompositeOperation='destination-out';for(let x=40;x<LW;x+=420)c.fillRect(x,22,340,86);c.restore()
  for(let x=40;x<LW;x+=420){r(x,22,340,86,'',8);line('#c8ccd4',6,x+170,22,x+170,108)}
  r(-20,140,LW+40,24,'#2a2e38',4)
  // sponsor wall
  r(-20,160,LW+40,PWALL-160,'#1f56c8',0)
  const cw=300,ch=150;let k=0
  for(let y=170;y<PWALL;y+=ch,k++)for(let x=-130+(k%2)*cw/2,m=k;x<LW+150;x+=cw,m++){const nm=SPONSORS[(m+k*2)%SPONSORS.length]
   if(nm==='FC BLITZ'){p('#ffd23f',3,x-92,y+38,x-108,y+70,x-96,y+70,x-104,y+96,x-80,y+60,x-92,y+60,x-82,y+38);txt('FC BLITZ',x+18,y+68,40,'#ffffff',0)}
   else txt(nm,x,y+68,nm.length>8?32:38,'#dfe9ff',0,'900 italic ')}
  c.save();c.globalAlpha=.18;r(-20,160,LW+40,PWALL-160,grad(0,160,0,PWALL,'#ffffff00','#ffffff00','#00000066'),0);c.restore()
  for(const x of [500,1300,2100])glow(x,330,420,N?'#fff1c855':'#ffffff44')
  // floor (grey carpet) in perspective
  r(-20,PWALL,LW+40,LH-PWALL+20,grad(0,PWALL,0,LH,'#6a6e7a','#7e8390','#8a8f9c'),0)
  const kk=(LH+40-PVY)/(PWALL-PVY);c.save();c.globalAlpha=.25;for(let x=-1600;x<=LW+1600;x+=200)line('#4a4e5a',3,x,PWALL,VX+(x-VX)*kk,LH+40)
  for(const y of [1030,1075,1140,1230,1350,1490])line('#4a4e5a',3,-20,y,LW+20,y);c.restore()
  r(-20,PWALL-14,LW+40,16,'#10306e',0)
  // stage
  const S=STAGE;r(S.x0,S.top,S.x1-S.x0,S.front-S.top,'#3a3f4c',5);r(S.x0,S.front,S.x1-S.x0,S.base-S.front,'#262a34',5)
  line('#ffd23f',4,S.x0+6,S.front+2,S.x1-6,S.front+2);o((S.x0+S.x1)/2,S.base+6,(S.x1-S.x0)/2+40,14,'#14142a44',0)
  // TV cameras on tripods (left/right of the stage, behind the journalists)
  for(const [x,sd] of [[560,1],[2040,-1]] as any)tvCam(P,x,1150,.8,sd)
  pressTableP(P,0)
  if(N||E){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=N?.3:.15;c.fillStyle=N?'#4a5490':'#c08a6a';c.fillRect(-20,-20,LW+40,LH+40);c.restore();for(const x of [500,1300,2100])glow(x,330,380,'#fff1c844')}
 }
 if(j===2){c.save();c.filter='blur(5px)'
  for(let i=0;i<6;i++){const x=480+i*330;r(x-130,1215,260,300,'#20232c',8,24);r(x-110,1235,220,40,'#33384a',0,10)}
  c.restore()}
}
function tvCam(P,x,y,s,sd){const {r,o,line,txt}=P,c=P.c;c.save();c.translate(x,y);c.scale(s*sd,s)
 line(INK,10,0,-300,-90,0);line(INK,10,0,-300,90,0);line(INK,10,0,-300,0,0);line('#8a909c',5,0,-300,-90,0);line('#8a909c',5,0,-300,90,0)
 r(-90,-420,210,120,'#2a2e38',6,14);r(110,-400,70,80,'#1a1d24',6,10);o(184,-360,22,34,'#4a6aa0',5);r(-70,-460,90,40,'#2a2e38',5,8)
 c.scale(sd,1);r(-60,-392,140,40,'#1f56c8',3,6);txt('BLITZ-TV',10,-371,24,'#ffffff',0);c.restore()}
// table + microphones + bottles (drawn into the layer and again over seated people)
function pressTableP(P,t){const {r,o,line,txt}=P,T=TABLE,c=P.c
 r(T.x0-20,T.top,T.x1-T.x0+40,T.front-T.top,'#e8ecf2',5,4)
 r(T.x0,T.front,T.x1-T.x0,T.base-T.front,'#1f56c8',6);r(T.x0,T.front,T.x1-T.x0,14,'#3a78e8',0)
 for(const x of [T.x0+190,T.x1-190]){p2(P,'#ffd23f',x-28,T.front+22,x-44,T.front+62,x-30,T.front+62,x-40,T.front+104,x-6,T.front+52,x-22,T.front+52,x-10,T.front+22)}
 txt('FC BLITZ',(T.x0+T.x1)/2,T.front+64,64,'#ffffff','#10306e')
 for(const [x] of SEATS){const mx=x-118
  // microphone on a bent stand, head well below the face
  line(INK,7,mx-30,T.top+4,mx-30,T.top-18,mx+4,T.top-34);line('#5a606a',3,mx-30,T.top+4,mx-30,T.top-18,mx+4,T.top-34)
  o(mx+12,T.top-38,14,10,'#2a2e38',4,-.5);r(mx-50,T.top-4,40,10,'#2a2e38',3,4)
  // water bottle + glass
  const bx=x+122;r(bx-13,T.top-70,26,70,'#bfe6ff',4,8);r(bx-8,T.top-84,16,16,'#1f56c8',3,3);r(bx-13,T.top-48,26,20,'#1f56c8',0);r(bx-13,T.top-70,26,70,'',4,8)
  r(bx+24,T.top-38,22,38,'#e6f6ff',4,3)}
 o((T.x0+T.x1)/2,T.base+4,(T.x1-T.x0)/2+20,12,'#14142a44',0)}
function p2(P,f,...a){const c=P.c;c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=f;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
for(const tod of TODSFB)registerLoc(pressKind(tod),(c,j,P)=>press(c,j,P,tod))
// table again over the seated people (mid coords) + name plates
export function pressTable(c,t=0){pressTableP(pen(c),t)}
export function namePlate(c,i,name){const P=pen(c),{r,txt}=P,[x]=SEATS[i],T=TABLE,w=Math.max(130,name.length*21+34)
 P.p('#f4f6fb',4,x-w/2,T.top+2,x+w/2,T.top+2,x+w/2-8,T.top-34,x-w/2+8,T.top-34);txt(name,x,T.top-15,24,'#10306e',0)}
// journalists left + right of the stage (crowdP), sorted by depth, turned towards the stage. o.react = 0 calm .. 1 excited (phones up,
// small jumps), o.skip = indices to leave out, o.t0 = phase offset.
export function pressCrowd(c,t,o:any={}){const all=[...PRESS_L.map((q,i)=>[q[0],q[1],i,0]),...PRESS_R.map((q,i)=>[q[0],q[1],i+20,1])].sort((a,b)=>a[1]-b[1])
 const re=o.react??0
 for(const [x,y,i,side] of all){if(o.skip&&o.skip.includes(i))continue;const h=560*pS(y),jy=re>.5?Math.abs(Math.sin(t*6+i))*h*.03*re:0
  shadow(c,x,y,h*.24);crowdP(c,x,y-jy,h,t+(o.t0||0),i+3,{flip:side===1,pose:(i%3===0||re>.5&&i%2===0)?'phone':(re>.7&&i%3===1?'point':'idle'),face:re>.5?(i%2?'surprised':'talk'):(i%2?'curious':'neutral')})}}
// camera flashes (mid coords, AFTER the people): bursts above the journalists' heads + a short brightening of the whole frame.
export function pressFlashes(c,t,a=1){const pts=[...PRESS_L,...PRESS_R].map(([x,y],i)=>[x+(i>=PRESS_L.length?-60:60)*pS(y),y-560*pS(y)*1.05])
 let tot=0
 pts.forEach(([x,y],k)=>{const per=1.1+h01(k)*1.6,ph=((t+h01(k+17)*per)%per)/per;if(ph>.06)return
  const q=1-ph/.06;tot+=q;light(c,x,y,200,'#ffffff',q*a);starBurst(c,x,y,60*q,q*a)})
 if(tot>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(.22,tot*.12)*a;c.fillStyle='#ffffff';c.fillRect(-2000,-2000,LW+4000,LH+4000);c.restore()}}
