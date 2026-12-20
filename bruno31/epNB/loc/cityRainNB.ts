// cityRainNB — deep German city street (Altbau houses both sides, tram tracks, bike lane, puddles) for the courier bike montage.
//  Real one-point perspective in layer 1: vanishing point (CVP_X, CVP_Y); a ground point at lateral offset X (px at s 1) and depth
//  scale s has screen pos cityP(X,0,s); a character standing at layer y has height 640*cityS(y). FLOOR (s = 1) = 1430.
//  layer 0: sky (neutral blue → warm horizon; evening/night via lookBg), clouds, distant church spire + TV tower + roofs at the VP.
//  layer 1: road (wet asphalt) with 2 tram tracks, red bike lane on the right (BIKE_X: ride along it → the rider grows towards the
//           camera), curbs, sidewalks, 4-storey facades left + right (pastel Altbau, shop ground floors with hanging signs
//           BÄCKEREI / APOTHEKE / CAFÉ / KIOSK / BLUMEN), tram poles + overhead wires, street lamps (CLAMPS), puddles (PUDDLES).
//  layer 2: blurred lamp post left edge + a bollard right (only visible at Z < 1).
// Rain: epMIL/props rain(c,t,a) in screen space + cityRain(c,v,t,a) (splash rings in the puddles). Evening/night: lookBg(c,'evening'|
// 'night') then cityWindows(c,v,n) BEFORE the characters and cityLights(c,v,n,t) after them (lamp heads + cones + wet reflections).
// Camera: Z .8–2.0; at Z .8 use fx 1150..1450, fy 720..860. Good wide: view2(c,'cityRainNB',.85,1300,800).
import {registerLoc,LW,LH,light,cone} from '../../epMIL/kit'
const {sin,cos,PI,max,min}=Math
const INK='#211424'
export const CVP_X=1300, CVP_Y=800, FLOOR=1430
export const cityS=(y:number)=>max(.04,(y-CVP_Y)/(FLOOR-CVP_Y))
export const cityP=(X:number,H:number,s:number)=>[CVP_X+X*s,CVP_Y+(FLOOR-CVP_Y)*s-H*s]
// ground position at lateral X, layer y → [x, y, s]
export const cityAt=(X:number,y:number)=>{const s=cityS(y);return [CVP_X+X*s,y,s]}
export const ROAD=700, WALK=1150, BIKE_X=560, WALK_L=-900, WALK_R=900
// lamps: [X, z] (s = 1/z), head height 1500
export const CLAMPS=[[-780,.8],[780,1.25],[-780,2.1],[780,3.2],[-780,5],[780,7.5],[-780,11]]
export const PUDDLES=[[300,1.15,1],[-420,1.6,.8],[520,2.6,.9],[-150,.85,1.2],[80,4,.7],[-560,3.4,.8]]
const HC=['#f3d8a6','#e8a98c','#bcd8e4','#f4ecd8','#cfe0b0','#f2c0c8','#e6c8a0','#c8cce8','#f6e3a0','#d8b8d8']
const SIGNS=['BÄCKEREI','APOTHEKE','CAFÉ','KIOSK','BLUMEN','FRISEUR']
export const WIN:number[][][]=[] // window quads (layer 1) for cityLights: [[x,y]...4, [lit]]
type Seg={side:number,z1:number,z2:number,h:number,col:string,i:number}
const SEGS:Seg[]=[]
for(const side of [-1,1]){let z=.3,i=side>0?3:0;while(z<16){const dz=1.1+((i*7)%3)*.18;SEGS.push({side,z1:z,z2:z+dz,h:2050+((i*53)%5)*120,col:HC[i%HC.length],i});z+=dz;i++}}
const quad=(s1,s2,X,h0,h1)=>[cityP(X,h0,s1),cityP(X,h0,s2),cityP(X,h1,s2),cityP(X,h1,s1)]
SEGS.forEach(S=>{const X=S.side*WALK,dz=S.z2-S.z1
 for(const fl of [0,1,2,3]){const h0=fl?820+(fl-1)*480:180,h1=fl?h0+330:620;if(h1>S.h-120)continue
  for(const k of fl?[.15,.42,.69]:[.12,.55]){const za=S.z1+dz*k,zb=za+dz*(fl?.18:.33);WIN.push([...quad(1/za,1/zb,X,h0,h1),[fl&&((S.i*5+fl*3+Math.round(k*10))%3===0)?1:fl?0:1]] as any)}}})
registerLoc('cityRainNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const poly=(pts,f,w=6)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const q of pts.slice(1))c.lineTo(q[0],q[1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=INK;c.stroke()}}
 if(j===0){
  r(-320,-320,LW+640,LH+640,grad(0,-300,0,960,'#4f86c8','#8cb8e0','#cfe2f0','#ffe6c8'),0)
  for(let i=0;i<8;i++){const x=-200+i*400,y=150+60*sin(i*2.3);o(x,y,170,46,'#eef4fa',0);o(x+70,y-26,100,44,'#f6f9fc',0);o(x-60,y+8,80,30,'#e4ecf4',0)}
  // distant roofs + spire + TV tower around the VP
  for(let x=760;x<1880;){const w=60+rnd()*90,h=90+rnd()*160;r(x,860-h,w,h+80,'#9aa6c4',3);p('#8894b4',3,x-6,860-h,x+w/2,860-h-40,x+w+6,860-h);x+=w+4}
  r(1080,540,60,300,'#8894b4',4);p('#7a86a8',4,1070,540,1110,380,1150,540);o(1110,600,14,14,'#e8e0b0',3)
  line('#8894b4',14,1560,860,1560,520);o(1560,520,34,20,'#8894b4',4);line('#8894b4',6,1560,500,1560,420)
  r(-320,840,LW+640,700,'#8a92a8',0)
 }
 if(j===1){
  // ground: sidewalk everywhere below the horizon, then the road
  r(-320,CVP_Y,LW+640,LH-CVP_Y+320,grad(0,CVP_Y,0,LH,'#9a96a0','#b4b0b4'),0)
  for(let z=.4;z<16;z+=.45){const s=1/z;const a=cityP(-WALK,0,s),b=cityP(-ROAD,0,s),cc=cityP(ROAD,0,s),d=cityP(WALK,0,s);line('#8a8690',max(1,3*s),a[0],a[1],b[0],b[1]);line('#8a8690',max(1,3*s),cc[0],cc[1],d[0],d[1])}
  const RS=3.2,RF=.0625
  poly([cityP(-ROAD,0,RS),cityP(-ROAD,0,RF),cityP(ROAD,0,RF),cityP(ROAD,0,RS)],grad(0,CVP_Y,0,LH,'#4a4c5c','#3a3c4a','#454656'),0)
  // bike lane (red) right
  poly([cityP(BIKE_X-120,0,RS),cityP(BIKE_X-120,0,RF),cityP(ROAD,0,RF),cityP(ROAD,0,RS)],'#b0504a',0)
  for(let z=.35;z<16;z+=.6){const a=cityP(BIKE_X-120,0,1/z),b=cityP(BIKE_X-120,0,1/(z+.3));line('#f4f0e8',max(1.5,8/z),a[0],a[1],b[0],b[1])}
  // bike symbols on the lane
  for(const z of [.9,2,4]){const [x,y]=cityP(BIKE_X+30,0,1/z),s=1/z;c.save();c.translate(x,y);c.scale(s,s*.35);c.strokeStyle='#f4f0e8';c.lineWidth=10;c.beginPath();c.arc(-60,0,40,0,7);c.stroke();c.beginPath();c.arc(60,0,40,0,7);c.stroke();c.beginPath();c.moveTo(-60,0);c.lineTo(0,-40);c.lineTo(60,0);c.stroke();c.restore()}
  // tram tracks (2 pairs) + sleeper hints
  for(const X of [-330,-170,170,330]){const a=cityP(X,0,RS),b=cityP(X,0,RF);line('#c8ccd4',7,a[0],a[1],b[0],b[1]);line('#2a2c36',3,a[0]+6,a[1],b[0],b[1])}
  // centre dashes
  for(let z=.4;z<16;z+=.8){const a=cityP(0,0,1/z),b=cityP(0,0,1/(z+.35));line('#e8e4d8',max(1.5,9/z),a[0],a[1],b[0],b[1])}
  // curbs
  for(const X of [-ROAD,ROAD]){const a=cityP(X,0,RS),b=cityP(X,0,RF);line('#d8d4d0',16,a[0],a[1],b[0],b[1]);line(INK,4,a[0],a[1],b[0],b[1])}
  // wet sheen streaks on the road
  c.save();c.globalAlpha=.18;for(let k=0;k<14;k++){const X=-600+k*90,z=.6+(k*37%10)*.3;const a=cityP(X,0,1/z),b=cityP(X+20,0,1/(z+.8));line('#dfe8ff',max(2,14/z),a[0],a[1],b[0],b[1])}c.restore()
  // puddles
  for(const [X,z,k] of PUDDLES){const [x,y]=cityP(X,0,1/z),s=1/z;o(x,y,170*s*k,28*s*k,'#6f86b4',max(2,4*s));o(x-30*s,y-4*s,90*s*k,10*s*k,'#a8c0e8',0)}
  // facades (far → near)
  const segs=[...SEGS].sort((a,b)=>b.z1-a.z1)
  for(const S of segs){const X=S.side*WALK,s1=1/S.z1,s2=1/S.z2
   poly(quad(s1,s2,X,0,S.h),S.col,max(2,5*s2))
   poly(quad(s1,s2,X,S.h-90,S.h),'#ffffff66',0);const a=cityP(X,S.h-90,s1),b=cityP(X,S.h-90,s2);line(INK,max(1.5,4*s2),a[0],a[1],b[0],b[1])
   poly(quad(s1,s2,X,0,120),'#8a7a6a',0)
   // roof
   const ra=cityP(X,S.h,s1),rb=cityP(X,S.h,s2),rc=cityP(X+S.side*320,S.h+300,s2),rd=cityP(X+S.side*320,S.h+300,s1);poly([ra,rb,rc,rd],'#b0503a',max(1.5,4*s2))
   const ch=cityP(X-S.side*120,S.h+120,(s1+s2)/2);r(ch[0]-30*s2,ch[1]-150*s2,60*s2,150*s2,'#9a4a34',max(1,3*s2))}
  // windows (ground floor = shop windows, frames)
  for(const Wq of WIN){const q=Wq.slice(0,4) as any;const s=(q[0][1]-CVP_Y)/((FLOOR-CVP_Y))*.0+1;poly(q,'#5a6a8a',max(1.5,(q[1][0]-q[0][0])*.0+3*min(1,Math.abs(q[0][0]-q[1][0])/60)))
   c.save();c.globalAlpha=.35;poly([q[0],q[1],[(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2],[(q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2]],'#a8c4e8',0);c.restore()
   const m1=[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],m2=[(q[2][0]+q[3][0])/2,(q[2][1]+q[3][1])/2];line(INK,max(1,2*min(1,Math.abs(q[0][0]-q[1][0])/40)),m1[0],m1[1],m2[0],m2[1])}
  // awnings over shop windows + hanging signs
  for(const S of segs){const X=S.side*WALK,dz=S.z2-S.z1,za=S.z1+dz*.1,zb=S.z1+dz*.9
   const A=[cityP(X,700,1/za),cityP(X,700,1/zb),cityP(X-S.side*220,560,1/zb),cityP(X-S.side*220,560,1/za)];poly(A,S.i%2?'#e5302a':'#2f8a5a',max(1.5,4/zb))
   const sz=S.z1+dz*.5,s=1/sz,[sx,sy]=cityP(X-S.side*160,860,s);if(sz<9){r(sx-120*s,sy-75*s,240*s,110*s,'#fffaf0',max(1.5,5*s),12*s);line(INK,max(1,4*s),sx,sy-75*s,sx,sy-110*s)
    c.save();c.font='900 '+Math.round(36*s)+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2a3a6a';c.fillText(SIGNS[S.i%SIGNS.length],sx,sy-20*s,220*s);c.restore()}}
  // tram poles + overhead wires
  const WS=[]
  for(const [X,z] of CLAMPS){const s=1/z,[x,y]=cityP(X,0,s),[,yt]=cityP(X,1650,s);WS.push([x,yt,s])}
  for(const [X,z] of CLAMPS){const s=1/z,a=cityP(-X,1650,s),b=cityP(X,1650,s);line('#2a2c36',max(1,3*s),a[0],a[1],b[0],b[1])}
  for(const X of [-250,250]){const a=cityP(X,1580,1.6),b=cityP(X,1580,.0625);line('#2a2c36',3,a[0],a[1],b[0],b[1])}
  // street lamps (post at curb, head over the road)
  for(const [X,z] of CLAMPS.slice().reverse()){const s=1/z,[x,y]=cityP(X,0,s),[,yt]=cityP(X,1650,s),sd=X<0?1:-1
   r(x-16*s,yt,32*s,y-yt,'#3a4a5a',max(1.5,5*s),6*s);o(x,y,40*s,10*s,'#2a3440',0)
   line('#3a4a5a',max(2,12*s),x,yt+60*s,x+sd*170*s,yt+20*s);r(x+sd*170*s-50*s,yt+10*s,100*s,40*s,'#3a4a5a',max(1.5,4*s),10*s);o(x+sd*170*s,yt+52*s,36*s,12*s,'#fff2c0',max(1,3*s))}
  // a few street trees (right sidewalk) + bollards
  for(const z of [1.7,3.8,8]){const s=1/z,[x,y]=cityP(1000,0,s);r(x-14*s,y-500*s,28*s,500*s,'#6a4a30',max(1.5,5*s));o(x,y-620*s,210*s,190*s,'#4f9a4c',max(1.5,6*s));o(x-60*s,y-680*s,120*s,100*s,'#62b05a',0)}
  for(const z of [.75,1.05,1.5]){const s=1/z,[x,y]=cityP(-760,0,s);r(x-14*s,y-110*s,28*s,110*s,'#c8ccd4',max(1.5,4*s),8*s);r(x-14*s,y-90*s,28*s,18*s,'#e5302a',0)}
 }
 if(j===2){
  r(-60,-300,70,1900,'#3a4a5a',8,10);r(-60,200,280,40,'#3a4a5a',7,10);o(200,250,60,20,'#fff2c0',5)
  r(2480,1260,80,320,'#c8ccd4',7,16);r(2480,1300,80,40,'#e5302a',0)
 }
})
// lit windows + lamp heads/cones + wet reflections. n = night amount 0..1 (evening .35..1). Call after lookBg, inside nothing (uses v.mid).
// cityWindows: lit windows — call BEFORE the characters (e.g. right after lookBg); cityLights: lamps — call AFTER the characters.
export function cityWindows(c,v,n){if(n<=0)return;v.mid(()=>{
 c.save();for(const Wq of WIN){const q=Wq.slice(0,4) as any,lit=(Wq as any)[4][0];if(!lit)continue;c.globalAlpha=min(1,n*1.6)*.8;c.beginPath();c.moveTo(q[0][0],q[0][1]);for(const p of q.slice(1))c.lineTo(p[0],p[1]);c.closePath()
  const g=c.createLinearGradient(0,Math.min(q[2][1],q[3][1]),0,Math.max(q[0][1],q[1][1]));g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#ffb04a');c.fillStyle=g;c.fill()
  const w=Math.abs(q[1][0]-q[0][0]);if(w>40){c.globalAlpha=min(1,n*1.6)*.55;c.lineWidth=Math.max(2,w*.04);c.strokeStyle='#7a4a2a';const m1=[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],m2=[(q[2][0]+q[3][0])/2,(q[2][1]+q[3][1])/2]
   c.beginPath();c.moveTo(m1[0],m1[1]);c.lineTo(m2[0],m2[1]);c.stroke();const a=[(q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2],b=[(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2];c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()
   c.globalAlpha=min(1,n*1.6)*.35;c.fillStyle='#7a3a2a';c.beginPath();c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[1][0]+(q[2][0]-q[1][0])*.25,q[1][1]+(q[2][1]-q[1][1])*.25);c.lineTo(q[0][0]+(q[3][0]-q[0][0])*.25,q[0][1]+(q[3][1]-q[0][1])*.25);c.closePath();c.fill()}}c.restore()})}
export function cityLights(c,v,n,t=0){if(n<=0)return;v.mid(()=>{
 for(const [X,z] of CLAMPS){const s=1/z,[x,y]=cityP(X,0,s),[,yt]=cityP(X,1650,s),sd=X<0?1:-1,hx=x+sd*170*s
  light(c,hx,yt+52*s,260*s,'#ffe2a0',.9*n);cone(c,hx,yt+60*s,y,220*s,'#ffd890',.35*n)
  c.save();c.globalAlpha=.35*n;c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,y,0,y+260*s);g.addColorStop(0,'#ffd89066');g.addColorStop(1,'#ffd89000');c.fillStyle=g;c.fillRect(hx-26*s,y-10*s,52*s,270*s);c.restore()}})}
// rain splash rings in the puddles (layer 1), a 0..1
export function cityRain(c,v,t,a=1){if(a<=0)return;v.mid(()=>{c.save();c.strokeStyle='#dfeaff';for(const [X,z,k] of PUDDLES){const s=1/z,[x,y]=cityP(X,0,s)
 for(let i=0;i<4;i++){const u=((t*1.6+i*.27+X*.001)%1+1)%1,dx=(((i*71+X)%200)-100)*s*k;c.globalAlpha=a*(1-u)*.8;c.lineWidth=max(1,3*s);c.beginPath();c.ellipse(x+dx,y,10*s+u*50*s,(10*s+u*50*s)*.2,0,0,2*PI);c.stroke()}}c.restore()})}
