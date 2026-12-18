// Segment O (videothek): lines video, bandsalat — owner agent 4
// walk-in under the neon → search bar that doesn't exist → shelf-by-shelf walk → rewind rule at the counter →
// Wurst eyes a tape → Wurst runs off with the tape → BANDSALAT! → pencil insert winds it back.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,clamp,smooth,mix,view,layer,burst,kw,pen,INK,LW} from '../kit'
import {counter,vhsCover} from '../loc/videothek97'
export const lines=["video","bandsalat"]
const LOC='videothek97',W=1920,H=1080
function times(S){
 const w=(id,x,n=1)=>T.w(id,x,n)
 return {t0:S.t0,v:T.s('video'),su:w('video','Suchleiste'),gi:w('video','Gibt'),la:w('video','läufst'),r1:w('video','Regel',1),zu:w('video','zurückspulen'),
  ex:w('video','extra'),r2:w('video','Regel',2),hu:w('video','Hund'),b0:T.s('bandsalat'),bs:w('bandsalat','Bandsalat'),bu:w('bandsalat','Und',1),bl:w('bandsalat','Bleistift'),we:T.e('bandsalat'),t1:S.t1}
}
// shot list: [start, name, Z0, Z1, fx0, fx1, fy, blur]
function shots(k){return [[k.t0,'wide',1.1,1.16,1150,1250,1010,3],[k.su-.1,'bar',1.85,1.95,1000,1010,1000,8],[k.la-.1,'walk',1.4,1.45,0,0,1000,6],
 [k.r1-.1,'counter',1.55,1.65,1830,1870,985,8],[k.r2-.1,'dog',2.1,2.25,1230,1260,1250,10],[k.b0-.1,'pull',1.25,1.32,1200,1260,1110,5],
 [k.bs-.15,'mess',1.6,1.72,1230,1250,1160,8],[k.bu-.1,'pencil'],[k.t1+1,'end']] as any}
// tape strand: brown ribbon through points
function ribbon(c,pts,w=9){if(pts.length<2)return;c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1])
 c.lineWidth=w+5;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle='#6b3a1e';c.stroke();c.lineWidth=2;c.strokeStyle='#b07a4a';c.stroke();c.restore()}
// tangled heap of tape loops around (x,y)
function mess(c,x,y,u,t){for(let i=0;i<14*u;i++){const a=i*2.3,rx=110+60*sin(i*1.7),ry=50+30*cos(i*1.3),cx=x+170*sin(i*1.1),cy=y-40-60*cos(i*.9)+6*sin(t*3+i)
 const pts=[];for(let k=0;k<=24;k++){const b=k/24*2*PI;pts.push([cx+rx*cos(b+a),cy+ry*sin(b)])}ribbon(c,pts,7)}}
function tape(c,x,y,s,rot=0){const P=pen(c);c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);P.r(-90,-50,180,100,'#2a2a3a',6,8);P.r(-60,-30,120,40,'#4a4a5e',4,6);P.o(-32,-10,14,14,'#fff',4);P.o(32,-10,14,14,'#fff',4);P.r(-70,22,140,18,'#ffe14d',3,3);c.restore()}
function hand(c,x,y,ang,s){c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.moveTo(-120,700);c.lineTo(-95,70);c.lineTo(95,70);c.lineTo(120,700);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
 c.beginPath();c.ellipse(0,0,115,100,0,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()
 c.lineWidth=8;for(const k of [-1,0,1]){c.beginPath();c.moveTo(-60+k*10,-40+k*40);c.lineTo(30+k*10,-40+k*40);c.stroke()}c.restore()}
function insertBg(c,col='rgba(40,20,60,.35)'){c.drawImage(layer(LOC,0,18),-500,-260,LW*1.1,1500*1.1);c.fillStyle=col;c.fillRect(0,0,W,H)}
function pencilInsert(c,t,k){
 insertBg(c);const u=clamp((t-k.bu)/max(.5,k.t1-k.bu)),P=pen(c),sp=t>k.bl?(t-k.bl)*7:0
 c.save();c.translate(W/2,H/2+30+6*sin(t*1.3));c.scale(1.05+.06*u,1.05+.06*u);c.rotate(-.04)
 // cassette
 P.r(-520,-300,1040,600,'#232331',12,40);P.r(-380,-200,760,260,'#3a3a4e',9,30);P.r(-440,130,880,110,'#ffe14d',8,14);P.txt('WURST-FILM',0,186,56,'#211424',0)
 for(const s of [-1,1]){c.save();c.translate(s*200,-70);P.o(0,0,110,110,'#6b3a1e',8);P.o(0,0,52,52,'#fffaf0',8);c.rotate(s<0?sp:sp*.7);for(let i=0;i<6;i++){c.rotate(PI/3);P.r(-8,-52,16,26,'#fff',4)}c.restore()}
 // loose loop hanging out of the bottom, shrinking as it is wound in
 const L=420*(1-smooth((t-k.bl)/max(.6,k.t1-k.bl-.4)));if(L>4){const pts=[];for(let i=0;i<=30;i++){const a=i/30;pts.push([-300+600*a+40*sin(a*9+t*2),300+L*sin(a*PI)*(1+.2*sin(a*13))])}ribbon(c,pts,14)}
 // pencil in the right reel, its top end cranked in circles by Bruno's hand
 const ang=.45+.22*sin(sp*.9),tx=200+380*sin(ang),ty=-70-380*cos(ang)
 c.save();c.translate(200,-70);c.rotate(ang);P.r(-22,-380,44,380,'#ffcf3f',8,6);P.r(-22,-440,44,64,'#ff8aa8',8,8);P.p('#f4d0ae',6,-22,0,22,0,0,40);c.restore()
 hand(c,tx+20,ty+10,-2.3,.8)
 c.restore()
 if(t>k.we-.2&&t<k.t1){const a=t-k.we+.2;for(let i=0;i<5;i++){const x=W/2-400+i*200,y=200+40*sin(i*2);text(c,'✦',x,y,90*(.6+.4*sin(a*8+i)),'#ffe14d',8,'#211424')}}
}
export function draw(c,t,S){
 const k=times(S),SH=shots(k)
 let j=SH.findIndex(s=>s[0]>t)-1;if(j<0)j=0;if(j>SH.length-2)j=SH.length-2
 const [a,name,Z0,Z1,fx0,fx1,fy,bl]=SH[j],b=SH[j+1][0],u=clamp((t-a)/max(.1,b-a)),e=smooth(u)
 c.save();c.fillStyle='#000';c.fillRect(0,0,W,H)
 if(name==='pencil'){pencilInsert(c,t,k);c.restore();return}
 // camera
 let fx=mix(fx0,fx1,e),bx=1000,walkU=0
 if(name==='walk'){walkU=clamp((t-a)/max(.5,b-a-.3));bx=mix(380,1400,walkU);fx=bx+120}
 const v=view(c,LOC,mix(Z0,Z1,e),fx,fy,bl)
 v.mid(()=>{
  const P=pen(c)
  // clerk behind the counter (visible in wide + counter shots)
  if(name==='wide'||name==='counter'){extra(c,2160,1340,560,t,2);counter(P)
   // rewinder on the counter: tape spins while rule 1 is spoken
   const rw=t>k.zu-.2&&t<k.r2;P.r(2250,950,150,62,'#3a3550',6,10);P.r(2270,930,110,24,'#2a2a3a',5,5);P.o(2325,942,8,8,rw?'#7cf07a':'#555',3)}
  if(name==='wide'){
   const wu=clamp((t-k.t0)/max(.8,k.v+1.2-k.t0)),x=mix(260,980,smooth(wu)),walking=wu<1
   shadow(c,x-260,1452,100);wurst(c,x-260,1452,180,t,{pose:walking?'walk':'idle',face:walking?'happy':'listening'})
   shadow(c,x,1450,150);bruno(c,x,1450,620,t,{pose:walking?'walk':'idle',face:walking?'smile':t<k.v+2.6?'surprised':'grin'})
  }
  if(name==='bar'){shadow(c,1000,1450,150);bruno(c,1000,1450,620,t,{pose:t>k.gi?'shrug':'idle',face:t>k.gi?'annoyed':'think'})}
  if(name==='walk'){const wx=bx-280;shadow(c,wx,1455,100);wurst(c,wx,1455,180,t,{pose:'walk',face:'happy'})
   shadow(c,bx,1450,150);bruno(c,bx,1450,620,t,{pose:walkU<1?'walk':'idle',face:'curious'})}
  if(name==='counter'){shadow(c,1560,1450,150);bruno(c,1560,1450,620,t,{pose:t>k.ex&&t<k.ex+1.2?'shrug':'idle',face:t>k.ex?'shocked':'curious'})}
  if(name==='dog'){const wx=mix(1040,1160,smooth((t-a)/(b-a)));tape(c,1500,1420,1.2,.08);if(t>k.hu){P.glow(1500,1400,160,'#fff6b099')}
   shadow(c,wx,1455,100);wurst(c,wx,1455,180,t,{pose:t<k.hu?'walk':'idle',face:t>k.hu?'sly':'listening'})
   shadow(c,760,1450,150);bruno(c,760,1450,620,t,{face:'neutral'})}
  if(name==='pull'){
   // Wurst circles the store with the tape in her mouth; the ribbon trails behind (deterministic history of her path)
   const cx=1330,cy=1440,rx=300,ry=45,ph=(t-a)*3.2,pos=(q)=>[cx+rx*sin(q),cy+ry*cos(q)]
   const pts=[[1560,1420]];for(let i=40;i>=0;i--){const q=ph-i*.12;if(q<0)continue;const [x,y]=pos(q);pts.push([x+60*cos(q)*(1),y-40])}
   mess(c,1300,1440,clamp((t-a)/(b-a))*.5,t);ribbon(c,pts,8)
   const [wx,wy]=pos(ph),dir=cos(ph);shadow(c,wx,wy+12,100);wurst(c,wx,wy+12,180,t,{pose:'run',face:'happy',flip:dir<0})
   shadow(c,760,1450,150);bruno(c,760,1450,620,t,{pose:'panic',face:'shocked'})
  }
  if(name==='mess'){mess(c,1330,1440,1,t);shadow(c,1330,1450,100);wurst(c,1300,1452,180,t,{face:'dizzy'});mess(c,1330,1470,.45,t+1)
   shadow(c,820,1450,150);bruno(c,820,1450,620,t,{pose:'panic',face:t<k.bs+1.4?'shocked':'stunned'})}
 })
 v.front()
 // overlays (screen space)
 if(name==='bar'){const ap=smooth((t-a)/.3),fall=t>k.gi?smooth((t-k.gi-.6)/.5):0,P=pen(c)
  c.save();c.globalAlpha=ap*(1-fall);c.translate(1400,220+fall*500);c.rotate(fall*.5);c.scale(1.25,1.25);P.r(-360,-60,720,120,'#fff',8,60);P.o(-280,-4,28,28,'',8);P.line(INK,8,-260,16,-236,40)
  const s='Film suchen…',n=min(s.length,Math.floor((t-a)*16));P.txt(s.slice(0,n),-40,0,46,'#8a8a96',0,'600 ');if(t>k.gi){P.line('#e5484d',18,-330,-50,330,50);P.line('#e5484d',18,-330,50,330,-50)}c.restore()}
 if(name==='counter'){kw(c,t,k.zu,k.r2-.2,'ZURÜCKSPULEN!',960,110,110,'#ffe14d');kw(c,t,k.ex,k.r2-.2,'+1 DM',1560,720,110)}
 if(name==='mess')burst(c,1480,230,.95,'BANDSALAT!',t-k.bs)
 const fi=clamp((t-k.t0)/.35);if(fi<1){c.fillStyle='rgba(0,0,0,'+(1-fi)+')';c.fillRect(0,0,W,H)}
 c.restore()
}
export const sfx=():any[]=>{
 const S={t0:T.s('video')-2.2,t1:T.e('bandsalat')+1},k=times(S),o:any[]=[]
 o.push([T.s('video')-2.0,'door',.6],[T.s('video')-1.95,'ring_bell',.35])
 for(let i=0;i<6;i++)o.push([T.s('video')-1.8+i*.42,'step',.25,-.3+.1*i])
 for(const s of shots(k).slice(1,-1))o.push([s[0],'whoosh',.3])
 o.push([k.su+.2,'click',.3],[k.gi,'crash',.35],[k.gi+.1,'boing',.35])
 for(let i=0;i<7;i++)o.push([k.la+.1+i*.45,'step',.22,-.4+.12*i])
 o.push([k.zu,'pop',.45],[k.zu+.1,'tape_wind',.4],[k.ex,'cash',.45],[k.ex+.05,'pop',.4],[k.hu,'sparkle',.35])
 o.push([k.b0+.1,'tape_warble',.5],[k.b0+.3,'bark',.55],[k.b0+.9,'rustle',.4])
 o.push([k.bs,'pop',.5],[k.bs+.05,'crash',.4],[k.bs+.5,'bark',.4])
 o.push([k.bu,'whoosh',.3],[k.bl,'tape_wind',.55],[k.bl+1.2,'tape_wind',.45],[k.we,'sparkle',.4])
 return o
}
