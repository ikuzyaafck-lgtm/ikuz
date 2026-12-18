// Segment Q (schoolyard): line schoolyard — owner agent 4
// yard with kids → insert: grey handheld → everybody huddles round → two kids on a link cable → batteries die (OOOH!) →
// Wurst tangled in the cable, "Wie immer".
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,floor,clamp,smooth,mix,view,layer,burst,kw,pen,INK,LW} from '../kit'
import '../loc/schoolyard97'
export const lines=["schoolyard"]
const LOC='schoolyard97',W=1920,H=1080,KH=470
function times(S){const w=(x,n=1)=>T.w('schoolyard',x,n)
 return {t0:S.t0,s:T.s('schoolyard'),gb:w('Game'),al:w('Alle'),zw:w('Zwei'),ba:w('Batterien'),le:w('leer'),wu:w('Wurst'),wi:w('Wie'),e:T.e('schoolyard'),t1:S.t1,...kt()}}
// optional line 'kette' (Telefonkette); all far in the future when missing
function kt(){if(!T.has('kette'))return {k0:1e9,hz:1e9,tk:1e9,ru:1e9,ru2:1e9,na:1e9,ha:1e9,le:1e9,ke:1e9};const w=(x,n=1)=>T.w('kette',x,n)
 return {k0:T.s('kette'),hz:w('hitzefrei'),tk:w('Telefonkette'),ru:w('rufst'),ru2:w('ruft'),na:w('Nächsten'),ha:w('halbe'),le:w('Letzte'),ke:T.e('kette')}}
function shots(k){return [[k.t0,'wide',1.1,1.16,1150,1280,975,3],[k.gb-.1,'hand'],[k.al-.1,'crowd',1.45,1.55,1350,1380,1060,6],[k.zw-.1,'link',1.6,1.7,1300,1300,1080,7],
 [k.ba-.1,'dark'],[k.wu-.1,'tangle',1.55,1.7,1400,1420,1130,7],...(k.k0<1e8?[[k.k0-.1,'heat',1.15,1.25,1250,1300,1000,4],[k.tk-.1,'chain'],[k.ha-.1,'city'],[k.le-.1,'last']]:[]),[k.t1+1,'end']] as any}
function ribbon(c,pts,w=9,col='#8a8a96'){if(pts.length<2)return;c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1])
 c.lineWidth=w+6;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke();c.restore()}
const sag=(x0,y0,x1,y1,d,n=24)=>{const p=[];for(let i=0;i<=n;i++){const a=i/n;p.push([mix(x0,x1,a),mix(y0,y1,a)+d*sin(a*PI)])}return p}
// small handheld held at chest height by a kid at (x, feet y)
function mini(c,x,y,on){const P=pen(c);P.r(x-34,y-KH*.36,68,100,'#b8b8c4',5,10);P.r(x-24,y-KH*.36+10,48,40,on?'#9bbc4a':'#2a3220',4,3)}
// the big handheld for inserts
function handheld(c,t,on,dim){const P=pen(c)
 P.r(-260,-420,520,840,'#c4c4cc',12,50);P.r(-200,-350,400,330,'#55556a',9,24);P.r(-160,-320,320,270,on?'#9bbc4a':'#26301c',8,6)
 if(on&&dim<1){c.save();c.globalAlpha=1-dim;c.beginPath();c.rect(-160,-320,320,270);c.clip()
  for(let i=0;i<10;i++){const x=-140+(i*67%280),y=-320+((t*120+i*90)%300);P.r(x,y,36,36,'#306230',3,2)}P.r(-160,-80,320,30,'#306230',0);c.restore()}
 P.o(-185,-260,12,12,on&&dim<.6?'#e5484d':'#5a2a2a',4)
 P.r(-170,80,50,150,'#3a3a46',6,6);P.r(-220,130,150,50,'#3a3a46',6,6);P.o(130,120,40,40,'#b03060',6);P.o(40,170,40,40,'#b03060',6)
 for(let i=0;i<5;i++)P.line('#9a9aa6',6,60+i*26,330,90+i*26,300)}
function kidHands(c,x,y,ang){c.save();c.translate(x,y);c.rotate(ang);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.moveTo(-110,700);c.lineTo(-90,70);c.lineTo(90,70);c.lineTo(110,700);c.closePath();c.fillStyle='#367fd2';c.fill();c.stroke()
 c.beginPath();c.ellipse(0,0,105,95,0,0,2*PI);c.fillStyle='#edb68b';c.fill();c.stroke();c.restore()}
function insert(c,t,k,a,dark){c.drawImage(layer(LOC,0,18),-500,-260,LW*1.1,1500*1.1);c.fillStyle='rgba(30,40,70,.3)';c.fillRect(0,0,W,H)
 const dim=dark?smooth((t-k.le+.1)/.6):0
 c.save();c.translate(W/2+10*sin(t*1.4),H/2+60+(1-smooth((t-a)/.35))*400);c.rotate(-.05+.02*sin(t*1.1));c.scale(.95,.95);handheld(c,t,true,dim);c.restore()
 kidHands(c,W/2-330,H/2+340,.3);kidHands(c,W/2+330,H/2+340,-.3)
 if(dark&&dim>.95){c.fillStyle='rgba(10,10,20,.25)';c.fillRect(0,0,W,H)}}
// one phone panel: a person with a corded receiver at the ear (or ringing phone); who: 'b' = Bruno, number = extra index
function panel(c,t,x,y,w,h,who,col,lit,ring,clue=false){const P=pen(c);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=col;c.fillRect(x,y,w,h)
 for(let i=0;i<6;i++)P.o(x+w*(.15+.17*i),y+h*.12+(i%2)*h*.08,w*.03,w*.03,'#ffffff55',0);c.fillStyle='#8a5a32';c.fillRect(x,y+h*.82,w,h*.18)
 const hh=h*.78,cx=x+w*.42,fy=y+h*.97;shadow(c,cx,fy,hh*.25)
 if(who==='b')bruno(c,cx,fy,hh,t,{face:lit?'talk':'neutral'});else extra(c,cx,fy,hh*.9,t*.2,who)
 const tx=x+w*.86,ty=y+h*.72;P.r(tx-w*.13,ty+h*.04,w*.26,h*.03,'#9b5a2e',4,4);P.r(tx-w*.1,ty+h*.07,w*.025,h*.2,'#7a3f22',3);P.r(tx+w*.075,ty+h*.07,w*.025,h*.2,'#7a3f22',3);P.r(tx-w*.1,ty,w*.2,h*.06,'#e5484d',5,10)
 const hx=who==='b'?cx+hh*.2:cx+hh*.17,hy=who==='b'?fy-hh*.8:fy-hh*.78
 if(clue){P.r(tx-w*.12,ty-h*.03,w*.24,h*.04,'#e5484d',5,10);P.line(INK,4,tx+w*.1,ty+h*.03,tx+w*.14,y+h*.9,tx+w*.02,y+h*.92);P.r(tx-w*.01,y+h*.905,w*.04,h*.03,'#5f6370',3,2)}
 else if(lit){c.save();c.strokeStyle=INK;c.lineWidth=4;c.beginPath();for(let i=0;i<=24;i++){const a=i/24;c.lineTo(mix(tx,hx,a)+6*sin(a*36),mix(ty,hy+20,a)+h*.1*sin(a*PI))}c.stroke();c.restore();c.save();c.translate(hx,hy);c.rotate(-1.2);P.r(-w*.13,-h*.025,w*.26,h*.05,'#e5484d',5,12);c.restore()}
 else{P.r(tx-w*.12,ty-h*.03,w*.24,h*.04,'#e5484d',5,10);if(ring)for(const sd of [-1,1]){c.save();c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(tx,ty,w*.13+6*sin(t*30),sd<0?PI*.85:-PI*.15,sd<0?PI*1.15:PI*.15);c.stroke();c.restore()}}
 if(!lit&&!clue){c.fillStyle='rgba(20,15,40,.35)';c.fillRect(x,y,w,h)}
 c.restore();c.save();c.lineWidth=10;c.strokeStyle=INK;c.strokeRect(x,y,w,h);c.restore()}
const PC=['#9fdcff','#ffd0e4','#c8f5c0','#ffe9a0','#e0d0ff','#ffd8b0']
function chain(c,t,k,a){c.fillStyle='#fffaf0';c.fillRect(0,0,W,H)
 const on=[k.ru-.2,k.ru2,k.na,k.na+.7],who=['b',1,3,2]
 for(let i=0;i<4;i++){const ap=smooth((t-a-i*.12)/.3);if(ap<=0)continue;const x=30+i*472,y=90+(1-ap)*900
  panel(c,t,x,y,440,880,who[i],PC[i],t>on[i]+.25,t>on[i]-.4&&t<on[i]+.25)
  if(i<3&&t>on[i+1]-.4){const u=clamp((t-on[i+1]+.4)/.3);c.save();c.strokeStyle='#e5484d';c.lineWidth=14;c.beginPath();c.moveTo(x+410,y+300);c.lineTo(x+410+u*90,y+300);c.stroke();c.restore()}}}
function city(c,t,k,a){c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);const z=smooth((t-a)/.6)
 for(let i=0;i<15;i++){const cx=i%5,cy=floor(i/5),last=i===14,ap=smooth((t-a-.05*i)/.25);if(ap<=0)continue
  const w=360,h=330,x=30+cx*376,y=20+cy*350
  panel(c,t,x,y+(1-ap)*60,w,h,i===0?'b':[1,3,4,0,2][i%5],PC[i%6],!last,false)}}
function lastKid(c,t,k,a){const P=pen(c),z=1+.05*smooth((t-a)/2);c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2)
 panel(c,t,180,40,1560,1000,4,'#ffd8b0',false,false,true);c.restore()   // awake, but the phone is unplugged
 burst(c,W*.74,H*.28,.85,'???',t-k.le-.3)}
export function draw(c,t,S){
 const k=times(S),SH=shots(k)
 let j=SH.findIndex(s=>s[0]>t)-1;if(j<0)j=0;if(j>SH.length-2)j=SH.length-2
 const [a,name,Z0,Z1,fx0,fx1,fy,bl]=SH[j],b=SH[j+1][0],u=clamp((t-a)/max(.1,b-a)),e=smooth(u)
 c.save();c.fillStyle='#000';c.fillRect(0,0,W,H)
 if(name==='hand')insert(c,t,k,a,false)
 if(name==='chain'){chain(c,t,k,a);kw(c,t,k.tk,k.ru+.3,'TELEFONKETTE',W/2,1000,90,'#ffe14d')}
 if(name==='city')city(c,t,k,a)
 if(name==='last')lastKid(c,t,k,a)
 if(name==='dark'){insert(c,t,k,a,true);burst(c,W*.8,H*.2,.5,'OOOH!',t-k.le-.35)}
 if(!['hand','dark','chain','city','last'].includes(name)){
  const v=view(c,LOC,mix(Z0,Z1,e),mix(fx0,fx1,e),fy,bl)
  v.mid(()=>{const P=pen(c)
   if(name==='wide'){
    // kids: one runs across the back, two chat at the right, ball bounces
    const rx=((t-k.t0)*420)%3200-300;shadow(c,rx,1330,90);extra(c,rx,1330,KH*.95,t*1.6,2)
    shadow(c,1900,1400,100);extra(c,1900,1400,KH,t,3);shadow(c,2120,1410,100);extra(c,2120,1410,KH,t+1,4)
    const bh=Math.abs(sin((t-k.t0)*4))*160;P.o(1640,1380-bh,34,34,'#e5484d',5);shadow(c,1640,1420,40)
    const wu=clamp((t-k.t0)/max(.8,k.s+1-k.t0)),x=mix(120,980,smooth(wu)),wk=wu<1
    shadow(c,x-270,1455,100);wurst(c,x-270,1455,180,t,{pose:wk?'walk':'idle',face:'happy'});shadow(c,x,1450,150);bruno(c,x,1450,620,t,{pose:wk?'walk':'idle',face:wk?'smile':'curious'})}
   if(name==='crowd'){const X=[1120,1270,1440,1590];[1,3,4,2].forEach((ix,i)=>{shadow(c,X[i],1430-(i%2)*30,90);extra(c,X[i],1430-(i%2)*30,KH,t*.3+i,ix)})
    mini(c,1270,1400,true)
    const peek=smooth((t-a)/.6);shadow(c,1800,1450,150);bruno(c,1800,1450,620,t,{face:'curious',tilt:-.12*peek});shadow(c,850,1458,100);wurst(c,850,1458,180,t,{face:'listening',flip:false})}
   if(name==='link'){const xa=1030,xb=1570;shadow(c,xa,1420,90);extra(c,xa,1420,KH,t*.3,1);shadow(c,xb,1420,90);extra(c,xb,1420,KH,t*.3+2,4)
    mini(c,xa,1420,true);mini(c,xb,1420,true);ribbon(c,sag(xa+30,1420-KH*.3+60,xb-30,1420-KH*.3+60,170+10*sin(t*2)),8)
    shadow(c,1300,1460,100);wurst(c,1300,1460,180,t,{face:'listening'})}
   if(name==='heat'){const P=pen(c);P.glow(1300,500,900,'#fff2a066');[1,3,4,2].forEach((ix,i)=>{const x=900+i*230+(i>1?260:0),jy=Math.abs(sin(t*7+i))*(t>k.hz?40:0);shadow(c,x,1430,90);extra(c,x,1430-jy,KH,t*.3+i,ix)})
    shadow(c,1300,1450,150);bruno(c,1300,1450,620,t,{pose:t>k.hz?'wave':'idle',face:t>k.hz?'grin':'think'});shadow(c,1020,1458,100);wurst(c,1020,1458,180,t,{face:'happy'})}
   if(name==='tangle'){const xa=1030,xb=1570;shadow(c,xa,1420,90);extra(c,xa,1420,KH,t*.3,1);shadow(c,xb,1420,90);extra(c,xb,1420,KH,t*.3+2,4);mini(c,xa,1420,false);mini(c,xb,1420,false)
    const wx=1300,wy=1460;shadow(c,wx,wy,100);wurst(c,wx,wy,180,t,{face:t>k.wi?'sulky':'dizzy',tilt:.08*sin(t*5)})
    ribbon(c,[[xa+30,1340],[1150,1420],[wx-150,wy-60]],8)
    for(let i=0;i<5;i++){const cx=wx-120+i*60,pts=[];for(let q=0;q<=20;q++){const g=q/20*2*PI;pts.push([cx+40*cos(g+i),wy-70+75*sin(g)+8*cos(g*2+i)])}ribbon(c,pts,7)}
    ribbon(c,[[wx+150,wy-60],[1450,1420],[xb-30,1340]],8)
    shadow(c,1890,1450,150);bruno(c,1890,1450,620,t,{pose:t>k.wi?'shrug':'idle',face:t>k.wi?'smug':'surprised'})}
  })
  v.front()
  if(name==='heat')kw(c,t,k.hz,k.tk-.1,'HITZEFREI?',W/2,150,130,'#ffe14d')
 }
 c.restore()
}
export const sfx=():any[]=>{
 const k=times({t0:T.s('schoolyard')-2.2,t1:(T.has('kette')?T.e('kette'):T.e('schoolyard'))+1}),o:any[]=[]
 o.push([k.t0,'kids',.35],[k.t0+.2,'ring_bell',.3],[k.t0+.6,'ball',.3],[k.t0+1.4,'ball',.25])
 for(let i=0;i<5;i++)o.push([k.t0+.3+i*.42,'step',.22,-.3+.12*i])
 for(const s of shots(k).slice(1,-1))o.push([s[0],'whoosh',.28])
 o.push([k.gb,'beep',.4],[k.gb+.5,'beep',.3],[k.al,'crowd',.3],[k.zw+.2,'click',.4],[k.zw+.4,'beep',.3])
 o.push([k.le-.1,'beep',.35],[k.le+.3,'crowd',.45],[k.wu,'rustle',.45],[k.wu+.4,'bark',.4],[k.wi,'boing',.35])
 if(k.k0<1e8){o.push([k.hz,'pop',.45],[k.hz+.1,'kids',.35],[k.tk,'pop',.4]);for(const q of [k.ru-.6,k.ru2-.4,k.na-.4,k.na+.3])o.push([q,'ring_phone',.35]);o.push([k.ha,'crowd',.3],[k.le+.3,'boing',.4])}
 return o
}
