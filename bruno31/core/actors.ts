import * as B from "./b";
import * as W from "./w";

type C = CanvasRenderingContext2D;
type Options = {pose?:string; face?:string; tilt?:number; flip?:boolean; listen?:number; leashTo?:[number,number]; outfit?:string};
const {sin,cos,PI}=Math;
function disc(c:C,x:number,y:number,r:number,fill:string,w=0){
  c.beginPath(); c.arc(x,y,r,0,PI*2); c.fillStyle=fill;c.fill();
  if(w){c.lineWidth=w;c.strokeStyle="#000";c.stroke()}
}
function prop(c:C,pose:string){
  c.save();
  c.strokeStyle="#000";c.lineWidth=7;
  if(pose==="phone"){
    c.rotate(.14);
    c.beginPath(); c.roundRect(-42,-130,84,156,15);
    c.fillStyle="#223048";c.fill(); c.stroke();
    c.beginPath();c.roundRect(-34,-122,68,138,10);
    c.fillStyle="#526585";c.fill();
    disc(c,-18,-104,10,"#0e1221",3);disc(c,-15,-107,3,"#b5e3fc");
    disc(c,-18,-81,10,"#0e1221",3);disc(c,-15,-84,3,"#b5e3fc");
    disc(c,4,-104,5,"#fdfde4");
  }
  if(pose==="hold"){
    c.translate(5,-57); c.rotate(-.16);
    c.beginPath(); c.arc(0,0,64,0,2*PI); c.arc(0,0,19,0,2*PI,true);
    c.fillStyle="#ee9540";c.fill("evenodd");c.stroke();
    c.beginPath();for(let i=0;i<100;i++){
      const a=i/100*PI*2,r=53+3*sin(a*8);
      c.lineTo(r*cos(a),r*sin(a)-4);
    }
    c.closePath();c.moveTo(24,0);c.arc(0,0,24,0,PI*2,true);
    c.fillStyle="#fe78a1";c.fill("evenodd");
    c.lineWidth=5;
    for(let i=0;i<17;i++){
      const a=i*2.4,r=i%2?34:43;
      c.beginPath();c.moveTo(r*cos(a),r*sin(a)-3);
      c.lineTo(r*cos(a)+8*sin(i),r*sin(a)-3+8*cos(i));
      c.strokeStyle=["#fff5b4","#50372a","#70f7fc","#fdffef"][i%4];c.stroke()
    }
  }
  c.restore();
}
export function bruno(c:C,x:number,y:number,h:number,t:number,o:Options={}){
  const K=(o.outfit&&(B.SPECS as any)['bruno_'+o.outfit]?'bruno_'+o.outfit:'bruno') as any;
  const pose=o.pose||'idle', run=pose==='run', walk=pose==='walk', moving=run||walk;
  const f=(o.face||(pose==='listen'?'curious':run||pose==='panic'?'panic':'neutral')) as B.Expression;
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
  c.translate(-256,-438); B.drawHead(c,K,face,lw,variant);
  c.restore()
}

export function wurst(c:C,x:number,y:number,h:number,t:number,o:Options={}){
  if(!(o as any).other&&(globalThis as any).__DOGGATE&&!(globalThis as any).__DOGGATE())return; // episode-level screen-time gate (unset = always draw)
  const s=(o.outfit&&((W.WURST_SPECS as any)['wurst_'+o.outfit]||(W.WURST_SPECS as any)[o.outfit]))||W.WURST_SPECS.wurst,r=W.rig(s),d=o.flip?-1:1;
  const pose=o.pose||'idle',run=pose==='run',moving=run||pose==='walk',bark=pose==='bark'||o.face==='bark';
  const f=(o.face||(bark?'bark':'neutral')) as W.WurstExpression;
  const face=W.WURST_EXPRESSIONS.includes(f)?f:'neutral';
  const k=h/.714,lw=Math.min(.016,Math.max(.0095,2.2/k));
  const ph=(run?20:11)*t,step=sin(ph),pulse=Math.max(0,sin(24*t));
  c.save(); c.translate(x,y);c.scale(d*k,-k);
  if(moving)c.translate(0,(run?.028:.006)*step*step);
  function legs(far:boolean){
    for(const back of [true,false]){
      const side=(far?-1:1)*(back?-1:1);
      c.save();c.translate((back?r.backX:r.frontX)+(far?r.farDX:0),r.hipY);
      if(moving)c.rotate(side*step*(run?.72:.35));
      W.drawLeg(c,s,lw,far,back); c.restore()
    }
  }
  legs(true);
  c.save();c.translate(...r.tail);c.rotate(.35*sin(11*t)+.06); W.drawTail(c,s,lw);c.restore();
  c.save();c.scale(1,1+.012*sin(4*t));W.drawBody(c,s,lw);c.restore();
  legs(false);
  c.translate(...r.neck);c.rotate(-(o.tilt||0)+.038*sin(4.5*t)+(bark?.19+.12*pulse:run?.05*step:face==='listening'?.25:0));
  function ear(far:boolean){
    c.save(); c.translate(...r.cran); c.translate(...(far?r.earFar:r.earNear));
    c.rotate(run?-.5-.32*cos(ph):bark?-.45-.14*pulse:-.09+.05*sin(5*t));
    W.drawEar(c,s,lw,far); c.restore()
  }
  ear(true);
  W.drawHead(c,s,face,lw,bark&&pulse<.05?'half':(t+1.3)%3.13<.095?'blink':'base');
  c.save();c.translate(...r.collarAt);W.drawCollar(c,s,lw);c.restore();
  ear(false);
  c.translate(...r.cran);c.translate(0,s.headR-.01);
  c.rotate(.10+(run?.07*cos(ph):0));if(!(s as any).noCap)W.drawCap(c,s,lw);
  c.restore()
}
