// epFB costumes on top of the core models (core untouched).
//   brunoKit(c,x,y,h,t,o)  Bruno in the FC Blitz kit: core bruno drawn offscreen, hoodie zone re-coloured (white body, blue sleeves/sides),
//                          the '?' covered by plain shirt cloth + a big blue "9" on the chest, shorts blue, sneakers → black boots. Cap + face untouched.
//   kitMan(c,kind,x,y,h,t,o,K) any man() kind with runtime-only colours (SPECS swapped for this one draw, core file untouched):
//                          K = {shirt,dark,pants} → teammates (KIT_HOME), opponents (KIT_AWAY), keeper (KIT_KEEPER), coach (KIT_COACH)
//   whistle(c,x,y,s)       small silver whistle on a cord (prop, drawn on the chest of the coach, never over the face)
//   ball(c,x,y,r,rot)      football prop
import {bruno} from '../core/actors'
import * as B from '../core/b'
import {man} from '../epMIL/people'
let off:HTMLCanvasElement|null=null
const {sin,cos,PI}=Math
function disc(c,x,y,r,fill,w=0){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=fill;c.fill();if(w){c.lineWidth=w;c.strokeStyle='#000';c.stroke()}}
function prop(c,pose){}
const hexRGB=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
// Bruno in the FC Blitz kit = the core outfit variant (bruno(…,{outfit:'kit'})): shirt, #9, shorts, socks and boots are part of the
// model and move with it (no pixel recolour / overlays any more — Kuzya 2026-12-30).
export function brunoKit(c,x,y,h,t,o:any={},num='9'){
 const _FX:any={happy:'smile',sad:'worried',angry:'annoyed',shock:'shocked',scream:'aah'};if(o&&_FX[o.face])o={...o,face:_FX[o.face]}
 bruno(c,x,y,h,t,{...o,outfit:'kit'})
}
export const KIT_HOME={shirt:'#f4f6fb',dark:'#1f56c8',pants:'#1f56c8',kit:true,socks:'#1f56c8',num:'#1f56c8'}
export const KIT_AWAY={shirt:'#d92a2a',dark:'#a81818',pants:'#f2f2f2',kit:true,socks:'#d92a2a',num:'#ffffff'}
export const KIT_KEEPER={shirt:'#38d16a',dark:'#1f9a4a',pants:'#1b1b22',kit:true,socks:'#38d16a',num:'#0d3a1c',gloves:true}
export const KIT_COACH={shirt:'#26324f',dark:'#1a2340',pants:'#26324f'}
// Players (K.kit): ONE model — the core kit rig (same body as Bruno's kit: shirt + number, shorts, bare knee, socks, boots) with the
// player's own head (kind). Colours/number are a runtime spec patch of 'bruno_kit' for this one draw (core file untouched).
// Everyone else (coach, medics, barkeeper, fans): core man() with runtime colours as before.
function rigKit(c,HK,x,y,h,t,o:any={}){
  const K='bruno_kit' as any;
  const pose=o.pose||'idle', run=pose==='run', walk=pose==='walk', moving=run||walk;
  const f=(o.face||(pose==='listen'?'curious':run||pose==='panic'?'panic':'neutral')) as any;
  const face=B.EXPRESSIONS.includes(f)?f:'neutral';
  const blink=(t+0.9)%3.29<.095&&!B.NO_BLINK.includes(face);
  const variant=blink?'blink':B.FLAP.includes(face)&&sin(31*t)>.1?'flap':'base';
  const d=o.flip?-1:1, k=h/1156, lw=Math.min(9,Math.max(5.4,4/k));
  const ph=(run?15:8)*t, beat=sin(ph), breath=sin(t*3.1), listen=pose==='listen'?(o.listen??1):0;
  const lift=moving?(run?33:8)*beat*beat:0;
  const lean=(o.tilt||0)+d*(listen*.78+(run?.16:walk?.03:0)+.017*sin(t*3));
  c.save();c.translate(x,y);c.scale(k,k);c.translate(0,-756-lift);
  // Articulated legs use the original shin and mirrored thigh sections.
  for(const s of [-1,1]){
    const stride=moving?(run?.57:.28)*beat:0, angle=moving?Math.min(.09,-.15-s*stride):0;
    const knee=moving?Math.max(0,cos(ph)*s)*(run?.92:.45):0;
    c.save();c.scale(s*d,1); c.translate(56,470);
    c.rotate(angle); c.translate(-4,126); c.rotate(s*knee);
    c.translate(-46,-50); B.drawShin(c,K,lw);c.restore();
  }
  c.save();c.translate(-126,386);B.drawPelvis(c,K,lw);c.restore();
  for(const s of [-1,1]){
    const angle=moving?Math.min(.09,-.15-s*(run?.57:.28)*beat):0;
    c.save();c.scale(s*d,1);c.translate(56,470); c.rotate(angle);
    c.translate(-80,-90);B.drawThigh(c,K,lw);c.restore();
  }
  c.translate(0,460);c.rotate(lean);c.scale(1,1+.009*breath);c.translate(0,-460);
  c.save();c.translate(-256,0);B.drawBody(c,K,lw,false);c.restore();
  // Preserve the question mark orientation even when changing the direction of the action.
  for(const s of [-1,1]){
    const main=s===1;
    let a=.14+.032*sin(3*t+s),hold:B.Hold='none';
    if(moving)a=(run?.94:.43)+s*beat*(run?.82:.35);
    if(pose==='panic'||(run&&f==='panic'))a=2.24+.77*sin(16*t+2*s);
    if(pose==='listen')a=main?.13+.15*listen:.2+1.54*listen;
    if(pose==='shrug'){a=1.69+.14*sin(6*t);hold='open'}
    if(main){
      if(pose==='point'){a=1.58+.06*sin(6*t);hold='point'}
      if(pose==='wave')a=2.30+.24*sin(13*t);
      if(pose==='hold'||pose==='phone')a=1.67+.1*sin(4*t);
      if(pose==='leash')a=.76+.09*sin(5*t);
    }
    const angle=-a*s*d;
    c.save();c.translate(111*s*d,73);c.rotate(angle);
    c.save(); c.translate(-128,-20);B.drawArm(c,K,lw,hold);c.restore();
    if(main&&['phone','hold','leash'].includes(pose)){
      c.translate(0,272);c.rotate(-angle-lean);
      if(pose==='leash'){
        c.strokeStyle="#270f0a";c.lineWidth=10;
        c.beginPath();c.ellipse(0,-18,27,42,.35,0,2*PI);c.stroke();
        const [tx,ty]=o.leashTo??[x+d*h*.47,y-h*.13];
        const X=(tx-x)/k,Y=(ty-y)/k;
        // Local target conversion also supports drawing under a parent transform.
        const co=cos(lean),si=sin(lean);
        const rx=co*X+si*(Y+296+lift);
        const ry=(-si*X+co*(Y+296+lift))/(1+.009*breath)+460;
        const ux=rx-111*d+272*sin(angle),uy=ry-73-272*cos(angle);
        const xx=co*ux-si*uy,yy=si*ux+co*uy;
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.4*xx,.9*yy+40,xx,yy);c.stroke();
        c.strokeStyle='#ed4222';c.lineWidth=4;c.stroke();
      }else prop(c,pose);
      disc(c,0,0,19,'#f4d0ae',lw);
    }
    c.restore()
  }
  c.translate(0,17); c.rotate(.036*sin(3.4*t)+d*(.29*listen+(run?.055*sin(ph):0)+(pose==='panic'?.11*sin(12*t):0)));
  c.translate(-256,-438); B.drawHead(c,HK,face,lw,variant);
  c.restore()
}


export function kitMan(c,kind,x,y,h,t,o:any={},K:any=KIT_HOME){
 const _FX:any={happy:'smile',sad:'worried',angry:'annoyed',shock:'shocked',scream:'aah'};if(o&&_FX[o.face])o={...o,face:_FX[o.face]}
 if(K.kit){const S:any=(B as any).SPECS,BK=S.bruno_kit,KS=S[kind],keys=['shirt','shirtDark','shorts','socks','shoes','jersey','numCol','skin','hoodie'],bak=keys.map(k=>BK[k])
  Object.assign(BK,{shirt:K.shirt,shirtDark:K.dark,shorts:K.pants,socks:K.socks||K.dark,shoes:'#1e1e26',jersey:o.num||' ',numCol:K.num||K.dark,skin:KS.skin,hoodie:K.dark})
  try{rigKit(c,kind,x,y,h,t,o)}finally{keys.forEach((k,i)=>BK[k]=bak[i])};return}
 const SP:any=(B as any).SPECS[kind],bak=[SP.shirt,SP.shirtDark,SP.pants]
 SP.shirt=K.shirt;SP.shirtDark=K.dark;SP.pants=K.pants
 try{man(c,kind,x,y,h,t,o)}finally{SP.shirt=bak[0];SP.shirtDark=bak[1];SP.pants=bak[2]}
}
export function whistle(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.strokeStyle='#e9e2c8';c.lineWidth=3;c.beginPath();c.moveTo(-26,-44);c.quadraticCurveTo(0,-6,26,-44);c.stroke()
 c.beginPath();c.roundRect(-14,-14,28,18,8);c.fillStyle='#d8dde6';c.fill();c.lineWidth=3.5;c.strokeStyle='#211424';c.stroke()
 c.beginPath();c.rect(10,-12,12,8);c.fill();c.stroke();c.restore()}
export function ball(c,x,y,r,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#ffffff';c.fill()
 c.save();c.clip();c.fillStyle='#22202a'
 const pent=(px,py,R)=>{c.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;c.lineTo(px+R*Math.cos(a),py+R*Math.sin(a))}c.closePath();c.fill()}
 pent(0,0,r*.36);for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5+Math.PI/5;pent(Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.3)}
 c.fillStyle='rgba(40,30,60,.18)';c.beginPath();c.arc(r*.3,r*.35,r,0,7);c.fill();c.restore()
 c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=Math.max(2,r*.12);c.strokeStyle='#211424';c.stroke();c.restore()}
