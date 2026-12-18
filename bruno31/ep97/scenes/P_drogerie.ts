// Segment P (drogerie): lines photo, thumb — owner agent 4
// walk-in → disposable camera insert (27) → viewfinder POV: flash-flash-flash, all on Wurst → selfie flash → nostril print →
// film to the counter → calendar pages fly (1 WOCHE) → photo envelope: half the prints have a pink thumb.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,floor,clamp,smooth,mix,view,layer,burst,kw,pen,INK,LW,cta} from '../kit'
import {photoCounter} from '../loc/drogerie97'
export const lines=["photo","thumb"]
const LOC='drogerie97',W=1920,H=1080
function times(S){const w=(id,x,n=1)=>T.w(id,x,n)
 return {t0:S.t0,p:T.s('photo'),sb:w('photo','Siebenundzwanzig'),ve:w('photo','verballerst'),se:w('photo','Selfie'),na:w('photo','Nasenloch'),pe:T.e('photo'),
  h0:T.s('thumb'),wa:w('thumb','wartest'),wo:w('thumb','Woche'),er:w('thumb','erst'),ha:w('thumb','Hälfte'),da:w('thumb','Daumen'),he:T.e('thumb'),t1:S.t1,
  bs:T.has('bait_share')?T.s('bait_share'):1e9,bp:T.has('bait_share')?T.w('bait_share','Schick'):1e9,be:T.has('bait_share')?T.e('bait_share'):1e9}}
function shots(k){return [[k.t0,'wide',1.0,1.07,1100,1200,960,3],[k.sb-.15,'cam'],[k.ve-.1,'pov',2.1,2.2,1300,1330,1290,4],[k.se-.1,'selfie'],[k.na-.05,'nose'],
 [k.h0-.1,'counter',1.4,1.5,1850,1900,1000,6],[k.wa-.1,'wait',1.75,1.85,1480,1500,1010,8],[k.er-.1,'env'],...(k.bs<1e8?[[k.bs-.1,'share',1.45,1.55,1450,1480,990,6]]:[]),[k.t1+1,'end']] as any}
const SK='#f4d0ae'
function hand(c,x,y,ang,s){c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.moveTo(-120,700);c.lineTo(-95,70);c.lineTo(95,70);c.lineTo(120,700);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
 c.beginPath();c.ellipse(0,0,115,100,0,0,2*PI);c.fillStyle=SK;c.fill();c.stroke();c.restore()}
function insertBg(c){c.drawImage(layer(LOC,0,18),-500,-260,LW*1.1,1500*1.1);c.fillStyle='rgba(40,30,60,.3)';c.fillRect(0,0,W,H)}
// disposable camera; back=true shows viewfinder + frame counter
function camera(c,x,y,s,back,n,t){const P=pen(c);c.save();c.translate(x,y);c.scale(s,s)
 P.r(-330,-170,660,340,'#ffcf3f',10,34);P.r(-330,40,660,90,'#2fa36b',8,0);P.txt('EINWEG-KAMERA',0,86,40,'#fff',0)
 if(back){P.r(-250,-120,170,110,'#211424',8,14);P.r(-230,-104,130,78,'#3a4a6a',0,10);P.r(110,-130,160,100,'#e8e0c8',8,12);P.txt(''+n,190,-80,64,'#e5484d',0)
  c.save();c.translate(300,-150);c.rotate(t*2);for(let i=0;i<8;i++){c.rotate(PI/4);P.r(-10,-40,20,30,'#5a5a66',4,3)}c.restore()}
 else{P.o(-30,-40,110,110,'#2a2a3a',10);P.o(-30,-40,62,62,'#4a6a9a',8);P.o(-50,-60,18,18,'#ffffffcc',0);P.r(140,-140,160,80,'#fffaf0',8,10);P.r(-300,-150,120,60,'#2a2a3a',6,10)}
 c.restore()}
// a photo print, optionally with Wurst in it and a pink thumb blob at the edge
function print(c,x,y,w,rot,k,t,thumb){const P=pen(c);c.save();c.translate(x,y);c.rotate(rot);P.r(-w/2,-w*.62,w,w*1.24,'#fffaf0',7,6)
 c.save();c.beginPath();c.rect(-w*.44,-w*.54,w*.88,w*.88);c.clip();c.fillStyle=['#9fdcff','#ffd0e4','#c8f5c0','#ffe9a0','#e0d0ff','#ffd8b0'][k%6];c.fillRect(-w,-w,2*w,2*w)
 wurst(c,-w*.02,w*.24,w*.44,t*.3+k,{face:['happy','proud','sly','surprised','happy','bark'][k%6] as any,flip:k%2===1})
 if(thumb>0){c.save();c.translate(w*.32,w*.3);c.scale(thumb,thumb);c.rotate(-.5);P.o(0,0,w*.3,w*.42,'#ff9eb0',0);P.o(-w*.05,-w*.1,w*.18,w*.24,'#ffc0cc',0);c.restore()}
 c.restore();c.lineWidth=7;c.strokeStyle=INK;c.strokeRect(-w*.44,-w*.54,w*.88,w*.88);c.restore()}
function nosePrint(c,t,k){const P=pen(c),u=smooth((t-k.na)/.35);c.save();c.translate(W/2+40,H/2+(1-u)*700+8*sin(t*1.5));c.rotate(-.06+.02*sin(t));
 P.r(-430,-400,860,800,'#fffaf0',10,10);c.save();c.beginPath();c.rect(-380,-350,760,640);c.clip();c.fillStyle='#e8a880';c.fillRect(-400,-400,800,800)
 // cartoon nose close-up: two huge nostrils, flash-lit skin
 P.o(0,-60,520,460,'#f4c39c',10);P.o(-160,120,120,80,'#5a2a2a',10,-.25);P.o(170,120,120,80,'#5a2a2a',10,.25);P.o(-120,-180,120,70,'#ffffffaa',0,-.5)
 for(let i=0;i<5;i++)P.line('#3a1a1a',6,-200+i*25,100,-195+i*28,150);c.restore();c.lineWidth=10;c.strokeStyle=INK;c.strokeRect(-380,-350,760,640)
 P.txt('Nr. 27',260,350,40,'#8a8a96',0,'700 ');c.restore()
 hand(c,W/2-420,H/2+330,.5,.9)}
function calendar(c,t,k){const P=pen(c),x=380,y=330,d=clamp((t-k.wa)/max(.5,k.er-k.wa)),n=floor(d*d*8)
 P.r(x-170,y-150,340,330,'#fff',8,10);P.r(x-170,y-150,340,80,'#e5484d',8,10);P.txt('MÄRZ',x,y-110,46,'#fff',0)
 const D=['MO','DI','MI','DO','FR','SA','SO','MO'];P.txt(''+(3+min(7,n)),x,y+40,150,'#211424',0);P.txt(D[min(7,n)],x,y+140,40,'#e5484d',0)
 for(let i=0;i<n;i++){const age=(d*d*8-i)*.7;if(age>1.2)continue;c.save();c.translate(x+age*500,y+40-age*300+age*age*400);c.rotate(age*4);P.r(-150,-120,300,240,'#fffaf0',6,6);P.txt(''+(3+i),0,0,110,'#211424',0);c.restore()}}
export function draw(c,t,S){
 const k=times(S),SH=shots(k)
 let j=SH.findIndex(s=>s[0]>t)-1;if(j<0)j=0;if(j>SH.length-2)j=SH.length-2
 const [a,name,Z0,Z1,fx0,fx1,fy,bl]=SH[j],b=SH[j+1][0],u=clamp((t-a)/max(.1,b-a)),e=smooth(u)
 c.save();c.fillStyle='#000';c.fillRect(0,0,W,H)
 if(name==='cam'){insertBg(c);const s=1.15+.05*u;camera(c,W/2,H/2+20+(1-smooth((t-a)/.3))*300,s,true,27,t);hand(c,W/2-420,H/2+190,.35,.95);hand(c,W/2+420,H/2+190,-.35,.95);kw(c,t,k.sb,k.ve-.2,'27 FOTOS',W/2,150,140,'#ffe14d')}
 if(name==='selfie'){insertBg(c);const sh=t>k.na-.35?6*sin(t*70)*Math.exp(-(t-k.na+.35)*6):0;camera(c,W/2+sh,H/2+10,1.2,false,0,t);hand(c,W/2-430,H/2+200,.35,.95);hand(c,W/2+430,H/2+200,-.35,.95)
  const fl=t>k.na-.35?Math.exp(-(t-k.na+.35)*5):0;if(fl>0){c.fillStyle='rgba(255,255,255,'+fl+')';c.fillRect(0,0,W,H)}}
 if(name==='nose'){insertBg(c);nosePrint(c,t,k)}
 if(name==='env'){insertBg(c);const P=pen(c),ap=smooth((t-a)/.4)
  c.save();c.translate(W/2,H/2+90+(1-ap)*500);P.r(-560,-60,1120,420,'#f0a040',10,12);P.p('#ffbe60',8,-560,-60,0,140,560,-60);P.txt('FOTO-SERVICE',0,250,60,'#fff');c.restore()
  for(let i=0;i<6;i++){const fan=smooth((t-a-.3-i*.12)/.5),x=W/2+(i-2.5)*270*fan,y=H/2-60-fan*60+40*Math.abs(i-2.5)*fan,th=i%2===1?smooth((t-k.ha)/.3)*(t>k.da?1+.15*Math.exp(-(t-k.da)*5)*sin((t-k.da)*30):1):0
   if(fan>0)print(c,x,y+(1-ap)*500,250,(i-2.5)*.08,i,t,th)}}
 if(name==='wide'||name==='pov'||name==='counter'||name==='wait'||name==='share'){
  let fx=mix(fx0,fx1,e)
  const v=view(c,LOC,mix(Z0,Z1,e),fx,fy,bl)
  v.mid(()=>{const P=pen(c)
   if(name!=='pov'){extra(c,2300,1350,560,t,0);photoCounter(P)}
   if(name==='wide'){const wu=clamp((t-k.t0)/max(.8,k.p+.8-k.t0)),x=mix(300,1000,smooth(wu)),wk=wu<1
    shadow(c,x-270,1452,100);wurst(c,x-270,1452,180,t,{pose:wk?'walk':'idle',face:'happy'});shadow(c,x,1450,150);bruno(c,x,1450,620,t,{pose:wk?'walk':'idle',face:wk?'smile':'grin'})
    if(!wk)P.r(x+40,1220,70,44,'#ffcf3f',5,8)}                                  // the camera in his hand
   if(name==='pov'){const n=floor((t-a)/.3),poses=['proud','happy','sly','bark','surprised','proud'],fl=n%2===1
    shadow(c,1320,1455,110);wurst(c,1320+(n%3-1)*40,1455,190,t,{pose:n%4===3?'bark':'idle',face:poses[n%6] as any,flip:fl})}
   if(name==='counter'){const fly=clamp((t-k.h0-.3)/.7)
    shadow(c,1650,1450,150);bruno(c,1650,1450,620,t,{pose:t>k.h0+.2&&t<k.h0+1.2?'point':'idle',face:'smile'});shadow(c,1380,1455,100);wurst(c,1380,1455,180,t,{face:'happy'})
    const fx2=mix(1880,2180,fly),fy2=mix(1180,990,fly)-200*sin(fly*PI);P.r(fx2-24,fy2-34,48,68,'#211424',5,8);P.r(fx2-24,fy2-34,48,16,'#c8c8d0',3,3)}
   if(name==='share'){const pt=t>k.bp-.1;shadow(c,1300,1450,150);bruno(c,1300,1450,620,t,{pose:pt?'point':'idle',face:pt?'grin':'laugh'});shadow(c,1030,1458,100);wurst(c,1030,1458,180,t,{pose:pt&&t<k.bp+.8?'bark':'idle',face:pt&&t<k.bp+.8?'bark':'happy'})
    print(c,1180,1120,150,-.25,1,t,1)}
   if(name==='wait'){const ang=t>k.wo?'annoyed':'neutral';shadow(c,1500,1450,150);bruno(c,1500,1450,620,t,{face:ang});shadow(c,1210,1458,100);wurst(c,1210,1458,180,t,{face:t>k.wo?'sleepy':'neutral'})}
  })
  v.front()
  if(name==='pov'){const n=floor((t-a)/.3),fl=Math.exp(-((t-a)%.3)*14),cnt=max(0,26-n*Math.ceil(26/max(1,(b-a)/.3)))
   if(t-a>.15){c.fillStyle='rgba(255,255,255,'+fl*.85+')';c.fillRect(0,0,W,H)}
   const P=pen(c);c.save();c.fillStyle='#120c18';c.beginPath();c.rect(0,0,W,H);c.roundRect(170,110,W-340,H-220,60);c.fill('evenodd');c.restore()
   for(const [x,y,sx,sy] of [[240,180,1,1],[W-240,180,-1,1],[240,H-180,1,-1],[W-240,H-180,-1,-1]])P.line('#fff',8,x,y+sy*70,x,y,x+sx*70,y)
   text(c,''+cnt,W-300,H-60,70,'#ffe14d',10)}
  if(name==='share')cta(c,t,k.bs,k.bp,k.be+.4,'share',1460,250,1)
  if(name==='wait'){calendar(c,t,k);const dn=.12*max(0,sin((t-k.wa)*9));c.fillStyle='rgba(30,20,60,'+dn+')';c.fillRect(0,0,W,H);kw(c,t,k.wo,k.er-.1,'1 WOCHE',1390,170,140,'#ffe14d')}
 }
 const fi=clamp((t-k.t0)/.35);if(fi<1){c.fillStyle='rgba(0,0,0,'+(1-fi)+')';c.fillRect(0,0,W,H)}
 c.restore()
}
export const sfx=():any[]=>{
 const k=times({t0:T.s('photo')-2.2,t1:(T.has('bait_share')?T.e('bait_share'):T.e('thumb'))+1}),o:any[]=[]
 o.push([k.t0+.1,'door',.5]);for(let i=0;i<5;i++)o.push([k.t0+.3+i*.42,'step',.22,-.3+.12*i])
 for(const s of shots(k).slice(1,-1))o.push([s[0],'whoosh',.28])
 o.push([k.sb,'pop',.45],[k.sb+.3,'click',.4])
 const n=Math.floor((k.se-.1-(k.ve-.1))/.3);for(let i=1;i<n;i++)o.push([k.ve-.1+i*.3,'shutter',.42,(i%2?.2:-.2)])
 o.push([k.ve+.6,'bark',.35],[k.na-.35,'shutter',.55],[k.na-.33,'camera',.4],[k.na,'paper',.4])
 o.push([k.h0+.3,'whoosh',.3],[k.h0+1.0,'thud',.35],[k.h0+1.05,'cash',.35])
 for(let i=0;i<8;i++)o.push([k.wa+(k.er-k.wa)*Math.sqrt((i+1)/8),'paper',.35])
 o.push([k.wo,'pop',.5],[k.er,'rustle',.45],[k.ha,'boing',.35],[k.da,'pop',.4])
 if(k.bs<1e8)o.push([k.bs,'pop',.45],[k.bp,'button',.5],[k.bp,'sparkle',.4],[k.bp+.05,'bark',.35])
 return o
}
