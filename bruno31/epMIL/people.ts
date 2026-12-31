// epMIL side characters built ONLY from core parts (core/b.ts drawHead/drawBody/drawArm/…) with the same rig as core bruno():
// man(c,kind,…) = the bruno() body logic from core/actors.ts with another core CharacterKind (rival, operator, mum, …).
// Core files are not modified. Used for the deal partner (kind 'rival', appears only in the office + finale) and crowd variety.
import * as B from "../core/b";
type C = CanvasRenderingContext2D;
type Options = {pose?:string; face?:string; tilt?:number; flip?:boolean; listen?:number; leashTo?:[number,number]};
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
const TROUSER_END=118
export function man(c:C,kind:any,x:number,y:number,h:number,t:number,o:Options={}){
  const pose=o.pose||'idle', run=pose==='run', walk=pose==='walk', moving=run||walk;
  const f=(o.face||(pose==='listen'?'curious':run||pose==='panic'?'panic':'neutral')) as B.Expression;
  const face=B.EXPRESSIONS.includes(f)?f:'neutral';
  const blink=(t+0.9)%3.29<.095&&!B.NO_BLINK.includes(face);
  const variant=blink?'blink':B.FLAP.includes(face)&&sin(31*t)>.1?'flap':'base';
  const d=o.flip?-1:1, k=h/1156, lw=Math.min(9,Math.max(5.4,4/k));
  const ph=(run?15:8)*t, beat=sin(ph), breath=sin(t*3.1), listen=pose==='listen'?(o.listen??1):0;
  const lift=moving?(run?33:8)*beat*beat:0;
  const lean=(o.tilt||0)+d*(listen*.78+(run?.16:walk?.03:0)+.017*sin(t*3));
  const SP:any=(B as any).SPECS[kind],bak=[SP.shorts,SP.shoes];if(kind==='rival'){SP.shorts='#22222a';SP.shoes='#1a1414'}else{if(!SP.shorts)SP.shorts=SP.pants;if(!SP.shoes)SP.shoes='#3a2e2a'} // runtime-only: suit trousers + black shoes (core file untouched)
  c.save();c.translate(x,y);c.scale(k,k);c.translate(0,-756-lift);
  // Articulated legs use the original shin and mirrored thigh sections.
  for(const s of [-1,1]){
    const stride=moving?(run?.57:.28)*beat:0, angle=moving?Math.min(.09,-.15-s*stride):0;
    const knee=moving?Math.max(0,cos(ph)*s)*(run?.92:.45):0;
    c.save();c.scale(s*d,1); c.translate(56,470);
    c.rotate(angle); c.translate(-4,126); c.rotate(s*knee);
    c.translate(-46,-50); B.drawShin(c,kind,lw);c.restore();
  }
  const TR0:any=kind==='rival'?((o as any).trousers||{c:'#22222a',w:1.1,flare:.85}):(o as any).trousers, NEWTR=!!(TR0&&TR0.flare)
  if(!NEWTR){c.save();c.translate(-126,386);B.drawPelvis(c,kind,lw);c.restore();}
  for(const s of [-1,1]){
    const angle=moving?Math.min(.09,-.15-s*(run?.57:.28)*beat):0;
    c.save();c.scale(s*d,1);c.translate(56,470); c.rotate(angle);
    c.translate(-80,-90);if(!NEWTR)B.drawThigh(c,kind,lw);c.restore();
  }
  // long trousers: rival suit (default) or o.trousers={c,w,ol} for other kinds (Nachbar episode); o.skirt={c,len} draws a dress skirt
  const TR:any=TR0, TC=TR?TR.c:'#22222a', TW=TR?(TR.w||1):1
  if(TR){c.fillStyle=TC;c.fillRect(-90*TW,380,180*TW,150)}
  if(TR&&TR.flare){ // baggy / straight long trousers: pass 0 = filled+outlined, pass 1 = fill shrunk by the outline width (hides inner overlaps), then one centre seam
    for(const pass of [0,1])for(const s of [-1,1]){
      const stride=moving?(run?.57:.28)*beat:0, angle=moving?Math.min(.09,-.15-s*stride):0;
      const knee=moving?Math.max(0,cos(ph)*s)*(run?.92:.45):0, sh=pass?lw*.75:0;
      const tube=(x0:number,y0:number,x1:number,y1:number,w0:number,w1:number)=>{c.beginPath();c.moveTo(x0-w0+sh,y0+sh);c.lineTo(x0+w0-sh,y0+sh);c.lineTo(x1+w1-sh,y1-sh);c.lineTo(x1-w1+sh,y1-sh);c.closePath();c.fillStyle=TC;c.fill();if(!pass){c.lineWidth=lw;c.strokeStyle='#120c14';c.stroke()}}
      const wU=74*TW,wK=66*TW*(.5+.5*TR.flare),wA=56*TW*TR.flare;
      c.save();c.scale(s*d,1);c.translate(56,470);c.rotate(angle);if(Math.abs(knee)<.02)tube(-14,-96,-4,126+TROUSER_END,wU,wA);else{tube(-14,-96,-4,140,wU,wK);c.translate(-4,126);c.rotate(s*knee);tube(0,-30,0,TROUSER_END,wK,wA)}c.restore();
    }
    if(!moving){c.beginPath();c.moveTo(0,520);c.lineTo(0,470+126+TROUSER_END-6);c.lineWidth=lw*.8;c.strokeStyle='#120c14';c.stroke()}
  }
  else if(TR)for(const s of [-1,1]){ // straight suit trousers over the wide-shorts geometry (hip → knee → ankle)
    const stride=moving?(run?.57:.28)*beat:0, angle=moving?Math.min(.09,-.15-s*stride):0;
    const knee=moving?Math.max(0,cos(ph)*s)*(run?.92:.45):0;
    const tube=(x0:number,y0:number,x1:number,y1:number,w0:number,w1:number)=>{c.beginPath();c.moveTo(x0-w0,y0);c.lineTo(x0+w0,y0);c.lineTo(x1+w1,y1);c.lineTo(x1-w1,y1);c.closePath();c.fillStyle=TC;c.fill();c.lineWidth=lw;c.strokeStyle='#120c14';c.stroke()}
    c.save();c.scale(s*d,1);c.translate(56,470);c.rotate(angle);
    tube(-14,-96,-4,140,74*TW,62*TW);c.translate(-4,126);c.rotate(s*knee);tube(0,-20,0,TROUSER_END,58*TW,46*TW);
    c.beginPath();c.arc(0,0,54*TW,0,2*PI);c.fillStyle=TC;c.fill();c.restore();
  }
  const SK:any=(o as any).skirt
  if(SK){const L=SK.len||250;c.beginPath();c.moveTo(-104,372);c.lineTo(104,372);c.lineTo(150,372+L);c.quadraticCurveTo(0,372+L+26,-150,372+L);c.closePath();c.fillStyle=SK.c;c.fill();c.lineWidth=lw;c.strokeStyle='#120c14';c.stroke()}
  c.translate(0,460);c.rotate(lean);c.scale(1,1+.009*breath);c.translate(0,-460);
  c.save();c.translate(-256,0);
  if(NEWTR){const rr=(c as any).roundRect;(c as any).roundRect=function(x:number,y:number,w:number,h:number,r:any){if(w===28&&y===440)return;return rr.call(this,x,y,w,h,r)};try{B.drawBody(c,kind,lw,false)}finally{(c as any).roundRect=rr}} // hide the body's thin pant legs under long trousers
  else B.drawBody(c,kind,lw,false);
  if((o as any).bodyProp)(o as any).bodyProp(c,lw);
  c.restore();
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
    c.save(); c.translate(-128,-20);B.drawArm(c,kind,lw,hold);c.restore();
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
  c.translate(-256,-438); B.drawHead(c,kind,face,lw,variant);if((o as any).headProp)(o as any).headProp(c,lw);
  c.restore();SP.shorts=bak[0];SP.shoes=bak[1]
}


// crowd with different faces: 5 core extras + 7 core kinds (glasses, moustache, bun, cap, grey hair …), slight height variation
import {extra} from "../core/friends";
const KINDS=['operator','newsboy','mum','drafter2','kid','keeper','drafter'],FACES=['smile','happy','neutral','grin','curious','smile','talk']
export function crowdP(c:C,x:number,y:number,h:number,t:number,i:number,o:any={}){
 const j=((i*7)+3)%12,hv=h*(.94+((i*37)%13)/100)
 if(j<5)return extra(c,x,y,hv,t,j)
 man(c,KINDS[j-5],x,y,hv*.97,t+i*.7,{face:o.face||FACES[i%7],flip:o.flip??(i%2===1),pose:o.pose})}
// deal partner: kind 'rival' (black suit, white shirt, red tie, moustache) — only in the office and the finale
export const boss=(c:C,x:number,y:number,h:number,t:number,o:Options={})=>man(c,'rival',x,y,h,t,o)
