// longStreetNB — «2 Kilometer»: a very long, straight residential street in one-point perspective (Nachbar Teil 1: Thomas walks
// 2 km to the other supermarket where nobody knows him; also usable for any lonely walk / bike ride in Teil 2–3). Meant for WIDE shots:
// Thomas is tiny (10–20 % of the frame) and walks toward / away from the camera. Plus cityMap(...) — a flat city map insert
// (Teil 3 deliveries: order dots light up, one red «STORNIERT»).
// Kinds: longStreetKind(tod) = 'longStreetNB:'+tod, tod 'day' | 'evening' | 'night' (sky, lit windows, lamp heads differ). Grade with
// lookBg/lookChars ('fresh'/'test' for day, 'evening', 'night') and add longStreetLights(c,tod,a) inside v.mid AFTER lookBg / people.
//  layer 0: sky per tod (day clouds + sun, evening dusk sun at the end of the street, night stars + moon) + low distant hills.
//           Seen only above the converging rooftops (the wedge in the middle).
//  layer 1: the street, vanishing point VP (1300,700). Both sides: rows of 3–5 storey German houses (pastel stucco, gables,
//           cornices, shop on the ground floor of some), facade line at X ±1.3; sidewalks X .8–1.3 with pavers; curbs; road
//           X −.75….75 with dashed centre line; trees (X ±.95) and lamp posts (X ±.86) alternating; parked cars (rear view) on the
//           LEFT lane; bus stop «H» + glass shelter on the left sidewalk (d 2.5–3.1); yellow sign «2 KM · FRISCHMARKT» at the right
//           curb (X .7, d 1.6); at the very end of the street a church tower + tree line.
//  layer 2: blurred foreground — leaves hanging into the top-right corner, hedge bottom-left.
// World → screen (layer 1): depth d (1 = near, 60 = far end), lateral X (0 = road centre, + right), height H (1 = camera height ≈ 4.8 m):
//   lsP(X,d,H) → [x,y]; ground y(d) = 700 + 740/d. Person: h = .38*740/d = 560*lsS(y).
// Anchors: lsS(y) depth scale (lsS(1440)≈.5 → h≈280 at the front, lsS(780)≈.054 → h≈30 far), walkPos(u,X=1.08) → [x,y,h]
//   from FAR (u 0, d 12, h≈23 ≈ 2 % of the frame) to NEAR (u 1, d 1.0, h≈280 ≈ 22 %); 10 % of the frame ≈ u .88 (d 2.3), linear in world distance = constant walking speed (walk away: u from 1 to 0).
//   Default lane X 1.08 = right sidewalk (between trees and houses). X −1.08 = left sidewalk, X .35 = right road lane (bike).
//   lsOver(c,d,side) — redraw trees / lamps / sign NEARER than depth d on that side (call after drawing the walker at depth d,
//   so a trunk in front of him covers him). walkD(u) → d. BUS_STOP {X,d}, SIGN2KM {X,d}, LAMPS (list of {X,d} + head screen pos).
//   cityMap(c,x,y,w,h,t,pts,lit,storno?,home?) — SCREEN-space insert (draw after v.front / lookChars): pts [[u,v]…] 0..1,
//   lit = how many are lit (fractional → the next one pops in), storno = index of the red «STORNIERT» dot (or −1),
//   home = [u,v] of «ZUHAUSE» (default [.46,.56]).
// Camera limits (layer 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Night: tod 'night' with look 'evening' (the layer is already dark; look 'night' crushes it) + longStreetLights.
//   Wide (the classic «tiny man, long road»): Z .9 fx 1300 fy 840–875. Slight side: Z 1.0 fx 1350 fy 830.
//   Medium near part of the walk (u .75–1): Z 1.5 fx 1600–1700 fy 1050–1100. Sign close: Z 2.2 fx 1660 fy 1000.
//   Looking down the street from the end (high): Z 1.6 fx 1300 fy 700–760 (his back far away, the VP centred).
import {registerLoc,pen,LW,LH,light,cone} from '../../epMIL/kit'
import {TODS,TOD} from './flatNB_sky'
export const VPX=1300, VPY=700, FL=740, HOUSE_X=1.3, CURB_X=.78
export const lsP=(X:number,d:number,H=0)=>[VPX+X*FL/d,VPY+(1-H)*FL/d]
export const lsS=(y:number)=>Math.max(.012,.38*(y-VPY)/560)
export const D_FAR=12, D_NEAR=1.0
export const walkD=(u:number)=>D_FAR+(D_NEAR-D_FAR)*Math.max(0,Math.min(1,u))
export function walkPos(u:number,X=1.08){const d=walkD(u),[x,y]=lsP(X,d);return [x,y,.38*FL/d]}
export const BUS_STOP={X:-1.05,d:2.8}, SIGN2KM={X:.7,d:1.6}
// V2: Teil 2/3 set globalThis.__NOSIGN → the Teil-1 «2 KM · FRISCHMARKT» sign is not drawn (separate layer kind ':ns')
const NS=()=>!!(globalThis as any).__NOSIGN
export const longStreetKind=(tod:TOD='day')=>'longStreetNB:'+tod+(NS()?':ns':'')
const SKYTOP:any={day:'#6fb4ec',evening:'#2e2f6e',night:'#0b1230'}
// ---------- street furniture (shared between the layer and lsOver)
type Prop={X:number,d:number,k:'tree'|'lamp'|'sign'}
const PROPS:Prop[]=[]
for(let i=0;i<30;i++){const d=1.25*Math.pow(1.13,i)+i*.55;if(d>60)break
 for(const sd of [-1,1]){if(sd<0&&d>2.2&&d<3.4)continue;PROPS.push({X:sd*(i%2?.86:.95),d,k:i%2?'lamp':'tree'})}}
PROPS.push({X:SIGN2KM.X,d:SIGN2KM.d,k:'sign'})
PROPS.sort((a,b)=>b.d-a.d)
export const LAMPS=PROPS.filter(p=>p.k==='lamp').map(p=>({X:p.X,d:p.d,head:lsP(p.X-Math.sign(p.X)*.12,p.d,1.25)}))
function drawProp(c,P,q:Prop,tod:TOD){const {r,o,p,line,txt}=P,N=tod==='night',E=tod==='evening',k=FL/q.d,[x,y]=lsP(q.X,q.d)
 const lw=Math.max(1.2,Math.min(6,k*.012))
 if(q.k==='tree'){const tw=Math.max(2,k*.035),G=N?['#22402e','#2c4c36','#355a3e']:E?['#4a6a44','#5a7a4a','#6a8a52']:['#3f8a4a','#4fa05a','#62b46a']
  o(x,y,k*.07,k*.014,'#14142a33',0)
  p('#6a4a30',lw,x-tw,y,x+tw,y,x+tw*.7,y-k*.55,x-tw*.7,y-k*.55)
  for(const [dx,dy,rx,ry,g] of [[-.13,-.75,.17,.16,0],[.13,-.78,.17,.16,0],[0,-.95,.2,.18,1],[-.08,-1.1,.14,.12,2],[.09,-1.08,.13,.12,2]] as number[][])o(x+dx*k,y+dy*k,rx*k,ry*k,G[g],lw)}
 else if(q.k==='lamp'){const sd=Math.sign(q.X),[hx,hy]=lsP(q.X-sd*.12,q.d,1.25),lit=!(!N&&!E)
  line('#211424',Math.max(2,k*.022),x,y,x,y-k*1.25);line('#3a4a44',Math.max(1,k*.012),x,y,x,y-k*1.25)
  line('#211424',Math.max(2,k*.014),x,y-k*1.25,hx,hy)
  p(lit?'#fff2c0':'#e4ecee',lw,hx-k*.05,hy,hx+k*.05,hy,hx+k*.035,hy+k*.035,hx-k*.035,hy+k*.035)}
 else{const bw=k*.42,bh=k*.21,py=y-k*.62,bx=x-bw*.78
  r(x-k*.012,py-bh*.5,k*.024,k*.62+bh*.5,'#8a929a',lw)
  r(bx-bw/2,py-bh,bw,bh,'#ffcf3f',lw,k*.02)
  txt('2 KM',bx+bw*.1,py-bh*.62,bh*.5,'#211424',0);p('#211424',0,bx-bw*.4,py-bh*.48,bx-bw*.22,py-bh*.48,bx-bw*.31,py-bh*.86)
  txt('FRISCHMARKT',bx,py-bh*.2,bh*.2,'#211424',0)}}
// redraw props nearer than depth d (side: 1 right, −1 left, 0 both) — call after the walker
export function lsOver(c,d:number,side=1,tod:TOD='day'){const P=pen(c);for(const q of PROPS)if(!(NS()&&q.k==='sign')&&q.d<d-.02&&(side===0||Math.sign(q.X)===side))drawProp(c,P,q,tod)}
// ---------- far layer
function farSky(c,P,tod:TOD){const {r,o,p,glow,grad}=P;let s=31;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening'
 r(-10,-10,LW+20,LH+20,N?grad(0,0,0,900,'#0b1230','#1b2856','#34406e'):E?grad(0,0,0,900,'#2e2f6e','#7a4a8e','#e0788a','#ffb26a'):grad(0,0,0,900,'#5aa8ea','#a6d4f4','#e4f2fa'),0)
 if(N){for(let k=0;k<140;k++)o(rnd()*LW,rnd()*720,1.5+rnd()*2.2,1.5+rnd()*2.2,'#fff6d8',0);glow(1520,330,240,'#dfe6ff55');o(1520,330,54,54,'#f6f0d6',4);o(1505,318,12,9,'#e2dbbd',0)}
 else if(E){glow(1300,700,800,'#ffcf8a99');o(1300,690,90,90,'#ffe6b0',0)}
 else{glow(1650,300,300,'#fff6c8aa');for(const [x,y,w] of [[900,300,220],[1500,200,260],[1950,360,180],[600,180,200]]){o(x,y,w,38,'#ffffffcc',0);o(x-w*.35,y-24,w*.5,34,'#ffffffdd',0);o(x+w*.3,y-16,w*.4,28,'#ffffffdd',0)}}
 const HC=N?'#141c40':E?'#5a3e72':'#9ab8c8';for(let i=0;i<14;i++)o(i*200,740+20*Math.sin(i*1.7),190,70,HC,0);r(-10,740,LW+20,LH,HC,0)}
// ---------- houses
const FAC=['#f0d6a8','#e8b8a0','#cfe0c8','#f4e4c8','#e0c0d8','#c8d8e8','#f2c890','#d8e8c0']
const FACN=['#4a4e78','#56507e','#4a567a','#5c5684','#4e5c80','#585072','#5c5c80','#4c5878']
const FACE=['#b88a8a','#c0907a','#9a8aa0','#c8a088','#a88aa8','#9098b0','#c89a7a','#a0a888']
const LITS:{[k:string]:number[][]}={day:[],evening:[],night:[]}
function quad(P,col,lw,a,b,cc,dd){P.p(col,lw,a[0],a[1],b[0],b[1],cc[0],cc[1],dd[0],dd[1])}
function house(c,P,sd:number,d0:number,d1:number,H:number,i:number,tod:TOD,rnd){
 const N=tod==='night',E=tod==='evening',X=sd*HOUSE_X,col=N?FACN[i%8]:E?FACE[i%8]:FAC[i%8],lw=Math.max(1,Math.min(5,FL/d0*.008))
 const A=lsP(X,d0,0),B=lsP(X,d1,0),Cc=lsP(X,d1,H),Dd=lsP(X,d0,H)
 // roof (slope away from the street) + chimney
 const gable=i%3===0,R0=lsP(X+sd*.9,d0,H+.7),R1=lsP(X+sd*.9,d1,H+.7)
 quad(P,N?'#2a2c48':E?'#6a4a5a':'#b0604a',lw,Dd,Cc,R1,R0)
 if(i%2===0){const cd=d0+(d1-d0)*.6,a=lsP(X+sd*.3,cd,H+.2),b=lsP(X+sd*.3,cd,H+.55),w=Math.max(2,FL/cd*.05);P.r(Math.min(a[0],b[0])-w/2,b[1],w,a[1]-b[1],N?'#3a3048':'#9a5040',lw)}
 // facade
 quad(P,col,lw,A,B,Cc,Dd)
 // cornice + floor band
 quad(P,N?'#2a2c48':'#fbf3e2',lw*.6,lsP(X,d0,H),lsP(X,d1,H),lsP(X-sd*.04,d1,H-.05),lsP(X-sd*.04,d0,H-.05))
 const floors=Math.max(2,Math.round(H/.62)),fh=H/floors,shop=i%4===1
 if(gable){const m=(d0+d1)/2,g=lsP(X,m,H+.45);P.p(col,lw,Dd[0],Dd[1],g[0],g[1],Cc[0],Cc[1]);const gw=lsP(X,m,H+.12);P.o(gw[0],gw[1],Math.max(1.5,FL/m*.012),Math.max(2,FL/m*.035),N?'#ffd77a':'#8fb8d8',lw*.6)}
 // windows: 3 per floor along depth
 for(let f=0;f<floors;f++)for(let w=0;w<3;w++){
  const ua=(w+.25)/3,ub=(w+.75)/3,da=1/(1/d0+(1/d1-1/d0)*ua),db=1/(1/d0+(1/d1-1/d0)*ub)
  const h0=f*fh+fh*.25,h1=f*fh+fh*.8
  if(f===0&&shop){if(w===1)continue;const q=rnd(),lit=N||E||q<.3;const a=lsP(X,da,h0-fh*.15),b=lsP(X,db,h0-fh*.15),cc=lsP(X,db,h1),dd=lsP(X,da,h1)
   quad(P,lit&&!(!N&&!E)?'#ffd890':'#9ac4dc',lw*.6,a,b,cc,dd);continue}
  const q=rnd(),lit=N?q<.5:E?q<.25:false,cl=lit?(q<.2?'#ffd77a':'#ffb45a'):N?'#151a38':E?'#5a4a6e':'#7fa8c8'
  const a=lsP(X,da,h0),b=lsP(X,db,h0),cc=lsP(X,db,h1),dd=lsP(X,da,h1)
  if(da<8){const fw=Math.max(2,FL/da*.012);P.p('',0,a[0],a[1],b[0],b[1],cc[0],cc[1],dd[0],dd[1]);c.closePath();c.lineWidth=fw+lw*1.2;c.strokeStyle='#211424';c.stroke();c.lineWidth=fw;c.strokeStyle=N?'#5a5a78':'#fbf6ec';c.stroke()}
  quad(P,cl,lw*.6,a,b,cc,dd)
  if(da<8){const mt=lsP(X,(da+db)/2,h0),mb=lsP(X,(da+db)/2,h1);P.line(N?'#5a5a78':'#fbf6ec',Math.max(1.5,FL/da*.008),mt[0],mt[1],mb[0],mb[1])}
  if(lit&&da<14)LITS[tod].push([(a[0]+cc[0])/2,(a[1]+cc[1])/2,Math.abs(a[1]-cc[1])])
  if(!N&&!E&&da<6){c.save();c.globalAlpha=.5;P.line('#ffffff',lw*.6,a[0]+(b[0]-a[0])*.3,(a[1]+dd[1])/2,a[0]+(b[0]-a[0])*.6,dd[1]+(a[1]-dd[1])*.2);c.restore()}}
 // door on the ground floor middle
 if(!shop){const da=1/(1/d0+(1/d1-1/d0)*.43),db=1/(1/d0+(1/d1-1/d0)*.57);quad(P,N?'#2a2030':'#7a4a2a',lw*.6,lsP(X,da,0),lsP(X,db,0),lsP(X,db,fh*.75),lsP(X,da,fh*.75))}
 else{const a=lsP(X,d0,fh*.95),b=lsP(X,d1,fh*.95),cc=lsP(X+sd*-.08,d1,fh*.8),dd=lsP(X+sd*-.08,d0,fh*.8);quad(P,i%8===1?'#d8343a':'#2a9d8f',lw*.6,a,b,cc,dd)}
}
const CARC=['#3e7ab0','#e8e2d4','#c4475a','#4f9a6a','#2a2a34','#e0a83a','#8a5aa8']
// parked car seen from behind (lateral X, depth d) — also usable for a car driving away (call on the live canvas)
export function rearCar(P,X:number,d:number,col:string,night=false){const {r,o,p}=P,kk=FL/d,lw=Math.max(1,Math.min(5,kk*.008))
 const [x0,y0]=lsP(X-.2,d),[x1]=lsP(X+.2,d);o((x0+x1)/2,y0,(x1-x0)*.6,kk*.025,'#14142a44',0)
 p(col,lw,x0+kk*.05,y0-kk*.29,x1-kk*.05,y0-kk*.29,x1-kk*.09,y0-kk*.43,x0+kk*.09,y0-kk*.43)
 p(night?'#1a2040':'#9fcbe6',lw*.7,x0+kk*.08,y0-kk*.3,x1-kk*.08,y0-kk*.3,x1-kk*.11,y0-kk*.405,x0+kk*.11,y0-kk*.405)
 for(const wx of [x0+kk*.03,x1-kk*.09])r(wx,y0-kk*.08,kk*.06,kk*.08,'#211424',0)
 r(x0,y0-kk*.3,x1-x0,kk*.24,col,lw,kk*.03);r(x0-kk*.005,y0-kk*.1,x1-x0+kk*.01,kk*.04,'#3a3a46',lw*.6,kk*.01)
 r(x0+kk*.02,y0-kk*.24,kk*.07,kk*.04,'#e5302a',lw*.6,kk*.008);r(x1-kk*.09,y0-kk*.24,kk*.07,kk*.04,'#e5302a',lw*.6,kk*.008);r((x0+x1)/2-kk*.05,y0-kk*.16,kk*.1,kk*.03,'#f4f0ea',lw*.5)}
function busStop(P,c,tod:TOD){const {o,line,txt,r}=P,B=BUS_STOP,lw=3,a=lsP(B.X-.12,B.d,0),b=lsP(B.X-.12,B.d+.5,0),cc=lsP(B.X-.12,B.d+.5,.5),dd=lsP(B.X-.12,B.d,.5)
 c.save();c.globalAlpha=.45;quad(P,'#cfe8f4',0,a,b,cc,dd);c.restore();quad(P,'',lw,a,b,cc,dd)
 const r0=lsP(B.X+.14,B.d,.52),r1=lsP(B.X+.14,B.d+.5,.52);quad(P,'#5a6470',lw,lsP(B.X-.14,B.d,.52),lsP(B.X-.14,B.d+.5,.52),r1,r0)
 const bn=lsP(B.X+.1,B.d+.05,.12),bn2=lsP(B.X+.1,B.d+.45,.12);line('#7a4a2a',6,bn[0],bn[1],bn2[0],bn2[1])
 const [px,py]=lsP(B.X+.17,B.d-.25),k=FL/(B.d-.25);line('#211424',Math.max(3,k*.02),px,py,px,py-k*.66);o(px,py-k*.66,k*.075,k*.075,'#ffcf3f',4);txt('H',px,py-k*.66,k*.1,'#2f8a4a',0)
 r(px-k*.07,py-k*.54,k*.14,k*.08,'#ffffff',3,4);txt('BUS',px,py-k*.5,k*.045,'#211424',0)}
function build(c,j,P,tod:TOD,ns=false){
 const {r,o,p,line,glow,txt,grad}=P;let s=73;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening'
 if(j===0){farSky(c,P,tod);return}
 if(j===1){LITS[tod]=[]
  // ground: everything below the horizon (sidewalk colour), then road
  r(-320,VPY,LW+640,LH-VPY+40,N?'#3a3a4c':E?'#8a7a80':'#c0b8ac',0)
  const fd=.42
  p(N?'#2a2a38':E?'#5a5060':'#5a5a68',0,...lsP(-CURB_X,fd),...lsP(CURB_X,fd),...lsP(CURB_X,80),...lsP(-CURB_X,80))
  // curbs
  for(const sd of [-1,1]){p(N?'#5a5a6a':'#d8d2c6',0,...lsP(sd*CURB_X,fd),...lsP(sd*(CURB_X+.04),fd),...lsP(sd*(CURB_X+.04),80),...lsP(sd*CURB_X,80))}
  // paver joints on the sidewalks (cross lines at depth steps) + road centre dashes
  c.save();c.globalAlpha=.35;for(let d=.5;d<30;d*=1.12)for(const sd of [-1,1]){const a=lsP(sd*(CURB_X+.04),d),b=lsP(sd*HOUSE_X,d);line(N?'#2a2a38':'#a49c90',Math.max(1,FL/d*.004),a[0],a[1],b[0],b[1])}
  for(const sd of [-1,1]){const a=lsP(sd*1.05,fd),b=lsP(sd*1.05,80);line(N?'#2a2a38':'#a49c90',2,a[0],a[1],b[0],b[1])}c.restore()
  for(let d=.5;d<50;d*=1.32){const a=lsP(0,d),b=lsP(0,d*1.14),w=Math.max(1,FL/d*.025);p(N?'#a8a8b0':'#ece8dc',0,a[0]-w,a[1],a[0]+w,a[1],b[0]+w*.88,b[1],b[0]-w*.88,b[1])}
  c.save();c.globalAlpha=.22;for(let k=0;k<20;k++){const d=.6+k*.9,a=lsP(-.5+((k*37)%10)/10,d),w=FL/d*.08;r(a[0],a[1],w,Math.max(1,w*.06),'#2a2a34',0)}c.restore()
  // the far end: tree line + church tower + house fronts across
  {const de=62,[x0,y0]=lsP(-1.6,de),[x1]=lsP(1.6,de),k=FL/de
   r(x0,y0-k*2.4,x1-x0,k*2.4,N?'#2a2c4a':E?'#8a6a8a':'#d8c8b0',1);for(let a=0;a<6;a++)r(x0+6+a*(x1-x0-12)/6,y0-k*1.8,4,6,N?'#ffd77a':'#8fb8d8',0)
   for(let a=0;a<7;a++)o(x0+a*(x1-x0)/6,y0-k*2.5,k*.5,k*.35,N?'#22402e':E?'#4a6a44':'#4fa05a',1)
   const tx=VPX+k*.35;r(tx-k*.18,y0-k*4.6,k*.36,k*2.4,N?'#3a3c5c':E?'#9a7a8a':'#e8d8c0',1.5);p(N?'#2a2c4a':'#4a7a6a',1.5,tx-k*.24,y0-k*4.6,tx+k*.24,y0-k*4.6,tx,y0-k*6.4);o(tx,y0-k*4.1,k*.08,k*.08,N?'#ffd77a':'#f4f0ea',1)}
  // houses: far → near on both sides
  const HS:any[]=[];for(const sd of [-1,1]){let d=.38,i=sd>0?3:0;while(d<62){const len=1.6+((i*7)%5)*.35,H=2.0+((i*5)%4)*.38;HS.push([sd,d,d+len,H,i]);d+=len+.02;i++}}
  HS.sort((a,b)=>b[1]-a[1]);for(const h of HS)house(c,P,h[0],h[1],h[2],h[3],h[4],tod,rnd)
  // parked cars (rear view, left lane), bus stop, trees, lamps, 2-KM sign — all depth-sorted far → near
  const ITEMS:any[]=PROPS.filter(q=>!(ns&&q.k==='sign')).map(q=>({d:q.d,f:()=>drawProp(c,P,q,tod)}))
  for(let k=7;k>=0;k--){const d=1.7+k*1.9+k*k*.35;ITEMS.push({d,f:()=>rearCar(P,-.5,d,CARC[k%CARC.length],N)})}
  ITEMS.push({d:BUS_STOP.d,f:()=>busStop(P,c,tod)})
  for(const [X,d] of [[1.2,4.2],[-1.22,6]])ITEMS.push({d,f:()=>{const [x,y]=lsP(X,d),k=FL/d;r(x-k*.05,y-k*.18,k*.1,k*.18,'#3a7a52',3,k*.015);r(x-k*.06,y-k*.2,k*.12,k*.03,'#2a5a3a',3,4)}})
  ITEMS.sort((a,b)=>b.d-a.d);for(const it of ITEMS)it.f()
  // a little life: bins, bike on the left sidewalk
 }
 if(j===2){c.save();c.filter='blur(3px)'
  const G=N?['#1c3a2a','#22402e']:E?['#3a5a3a','#4a6a44']:['#2f7a3a','#3f8a4a']
  line('#3a2a20',22,2700,-40,2000,150);line('#3a2a20',12,2300,80,2050,320)
  for(const [x,y,rx,ry,g] of [[2000,140,120,70,0],[2180,60,150,80,1],[1900,260,90,60,1],[2100,300,110,60,0],[2400,30,180,90,0],[1820,120,80,50,0]] as number[][])o(x,y,rx,ry,G[g],5)
  for(const [x,y,rx,ry,g] of [[420,1420,200,110,0],[640,1460,180,100,1],[300,1300,160,100,1],[560,1330,120,80,0]] as number[][])o(x,y,rx,ry,G[g],6)
  c.restore()}
}
for(const tod of TODS){registerLoc('longStreetNB:'+tod,(c,j,P)=>build(c,j,P,tod));registerLoc('longStreetNB:'+tod+':ns',(c,j,P)=>build(c,j,P,tod,true))}
// light pass (mid coords, AFTER lookBg/people): lamp heads + cones, lit windows. Day: nothing.
export function longStreetLights(c,tod:TOD='night',a=1){if(tod==='day'||a<=0)return
 const k=tod==='night'?1:.6
 for(const [x,y,w] of LITS[tod]){light(c,x,y,w*1.6,'#ffc870',.4*a)}
 for(const L of LAMPS){if(L.d>12)continue;const fa=Math.min(1,(12-L.d)/6);const kk=FL/L.d,[hx,hy]=L.head,[,gy]=lsP(L.X,L.d)
  light(c,hx,hy,kk*.35,'#ffd890',.6*a*k*fa);light(c,hx,hy,kk*.08,'#fffbe8',.8*a*fa);cone(c,hx,hy+kk*.03,gy,kk*.28,'#ffd890',.28*a*k*fa)}}
export const lsSkyTop=(tod:TOD)=>SKYTOP[tod]
// ---------- cityMap: stylised flat city map insert (SCREEN coords). pts [[u,v]…] 0..1, lit = number of lit dots (fractional → pop-in),
// storno = index of the red «STORNIERT» dot (−1 none), home = [u,v] of ZUHAUSE (dashed routes from home to every lit dot)
export function cityMap(c,x,y,w,h,t,pts:number[][],lit:number,storno=-1,home:number[]=[.46,.56]){
 const {r,o,p,line,txt}=pen(c),U=(u)=>x+u*w,V=(v)=>y+v*h,m=Math.min(w,h)
 c.save()
 c.save();c.globalAlpha=.4;r(x+14,y+18,w,h,'#000000',0,m*.05);c.restore()
 r(x,y,w,h,'#f4efe2',0,m*.05)
 c.save();c.beginPath();c.roundRect(x,y,w,h,m*.05);c.clip()
 // blocks
 for(let a=0;a<9;a++)for(let b=0;b<7;b++){const u=a/9,v=b/7;if((a*3+b*5)%7===0)continue;r(U(u)+w*.012,V(v)+h*.016,w/9-w*.024,h/7-h*.032,['#ece2cc','#e6dccc','#efe6d2'][(a+b)%3],0,4)}
 // park
 o(U(.2),V(.25),w*.13,h*.14,'#9ed08a',4);o(U(.15),V(.2),w*.03,h*.035,'#4fa05a',0);o(U(.24),V(.3),w*.035,h*.04,'#4fa05a',0);o(U(.27),V(.18),w*.025,h*.03,'#4fa05a',0)
 // river
 c.lineCap='round';c.beginPath();c.moveTo(U(-.05),V(.78));c.bezierCurveTo(U(.25),V(.62),U(.45),V(.95),U(.7),V(.75));c.bezierCurveTo(U(.85),V(.63),U(.95),V(.7),U(1.05),V(.6))
 c.lineWidth=m*.075+8;c.strokeStyle='#211424';c.stroke();c.lineWidth=m*.075;c.strokeStyle='#7ec4ec';c.stroke()
 // streets: main (white, thick) + minor
 const st=(a,b,cc,dd,wd)=>{c.beginPath();c.moveTo(U(a),V(b));c.lineTo(U(cc),V(dd));c.lineWidth=wd+6;c.strokeStyle='#b8ae98';c.stroke();c.lineWidth=wd;c.strokeStyle='#ffffff';c.stroke()}
 for(let a=1;a<9;a++)st(a/9,0,a/9,1,m*.012);for(let b=1;b<7;b++)st(0,b/7,1,b/7,m*.012)
 st(0,.08,1,.92,m*.03);st(0,.5,1,.43,m*.03);st(.62,0,.55,1,m*.03)
 // bridges
 for(const [u,v] of [[.36,.77],[.78,.69]]){r(U(u)-m*.02,V(v)-m*.05,m*.04,m*.1,'#d8d2c6',3,3)}
 // routes from home to lit dots
 const n=Math.floor(lit),fr=lit-n
 c.save();c.setLineDash([m*.02,m*.015]);c.lineDashOffset=-t*40;c.lineWidth=Math.max(3,m*.008);c.strokeStyle='#f28c28'
 pts.forEach((q,i)=>{if(i<n||(i===n&&fr>0)){if(i===storno)return;c.globalAlpha=i<n?1:fr;c.beginPath();c.moveTo(U(home[0]),V(home[1]));c.lineTo(U(q[0]),V(home[1]));c.lineTo(U(q[0]),V(q[1]));c.stroke()}})
 c.restore()
 // dots
 const R=m*.024
 pts.forEach((q,i)=>{const px=U(q[0]),py=V(q[1]),on=i<n||(i===n&&fr>0),k=i<n?1:i===n?fr:0
  if(i===storno&&on){const bb=1+.25*Math.sin(Math.min(1,k/.5)*Math.PI);o(px,py,R*1.15*bb,R*1.15*bb,'#e5302a',5);line('#ffffff',Math.max(3,R*.25),px-R*.45,py-R*.45,px+R*.45,py+R*.45);line('#ffffff',Math.max(3,R*.25),px+R*.45,py-R*.45,px-R*.45,py+R*.45)
   c.font='900 '+Math.round(m*.04)+'px Montserrat, sans-serif';const tw=c.measureText('STORNIERT').width+m*.04,lx=Math.min(Math.max(px,x+tw/2+m*.02),x+w-tw/2-m*.02),ly=py-R*2.6
   r(lx-tw/2,ly-m*.03,tw,m*.06,'#e5302a',4,m*.02);txt('STORNIERT',lx,ly+1,m*.04,'#ffffff',0);return}
  if(!on){o(px,py,R*.55,R*.55,'#b8b0a0',3);return}
  const pop=k<1?Math.sin(k*Math.PI*.5)*(1+.35*Math.sin(k*Math.PI)):1
  c.save();c.globalAlpha=.5*(.5+.5*Math.sin(t*4+i));o(px,py,R*(1.6+.4*Math.sin(t*4+i)),R*(1.6+.4*Math.sin(t*4+i)),'#7cf03a66',0);c.restore()
  o(px,py,R*pop,R*pop,'#22b14c',5);o(px,py,R*.4*pop,R*.4*pop,'#ffffff',0)})
 // home
 {const px=U(home[0]),py=V(home[1]),s=m*.045;p('#f28c28',5,px-s,py+s*.8,px+s,py+s*.8,px+s,py-s*.1,px,py-s,px-s,py-s*.1);r(px-s*.25,py+s*.2,s*.5,s*.6,'#7a4a2a',3)
  c.font='900 '+Math.round(m*.034)+'px Montserrat, sans-serif';const tw=c.measureText('ZUHAUSE').width+m*.03;r(px-tw/2,py+s*1.05,tw,m*.05,'#ffffff',4,m*.015);txt('ZUHAUSE',px,py+s*1.05+m*.026,m*.034,'#211424',0)}
 c.restore()
 // header
 r(x,y,w,h,'',8,m*.05)
 r(x+m*.04,y+m*.04,m*.62,m*.1,'rgba(16,10,28,.85)',5,m*.03);txt('BESTELLUNGEN',x+m*.35,y+m*.09,m*.05,'#ffffff',0)
 const cnt=String(Math.min(pts.length,Math.floor(lit+.001))-(storno>=0&&storno<Math.floor(lit+.001)?1:0))
 o(x+m*.74,y+m*.09,m*.06,m*.06,'#22b14c',5);txt(cnt,x+m*.74,y+m*.092,m*.06,'#ffffff',0)
 c.restore()}
