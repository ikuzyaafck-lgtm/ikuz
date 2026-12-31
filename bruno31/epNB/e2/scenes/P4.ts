// epNB/e2 · P4 (145.2 → 173.8 s): the other end of the city — red-brick street with church tower + tram (= the view out of
// the grandma flat's window, grandmaFlatNB far layer) → push into Lena's mother's lit window → grandma flat (evening): the Oma
// brings tea, «ich hab heute deinen Thomas gesehen» → imagined insert: Thomas on the courier bike with parcels in her street →
// Lena «Nein, Mama … Mein Mann? Arbeiten? Niemals.» → CUCKOO pops out exactly on «Niemals», the Oma looks at the clock, then at
// Lena → she stirs her tea «Hm. Ich weiß nicht…» → Lena behind the rainy window, seen from outside, slow push-in → QUESTION 2
// over a slow push-in on the lit window in the rainy street (+1 s music pause, picture keeps moving).
// Characters only via chars.ts person() (LENA.home, THOMAS.t2), cast.ts OMA, nb1kit sideP (passers-by in long trousers).
import {DOG} from '../../doggate'
import {shadow} from '../../../core/style'
import {layer} from '../../../ep97/kit'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {rain} from '../../../epMIL/props'
import {flash,shake} from '../../../epMIL/hud'
import {person,LENA,THOMAS} from '../../chars'
import {OMA} from '../../cast'
import {kwI,sideP,vignette,steam} from '../../t1/nb1kit'
import {riderThomas,kwPill} from '../../t2/props_n2'
import * as GM from '../../loc/grandmaFlatNB'
import {T} from '../T'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:145.2, wohnung:W('Wohnung',146.5), oma:W('Oma',148.5), tisch:W('Tisch',149.8),
 weisst:W('Weißt',150.5), thomas:W('Thomas',152), auf:W('Auf',153.2), mit:W('Mit',154.2), er:W('Er',155.2), kurier:W('Kurier',155.8),
 nein:W('Nein',156.8), verg:W('verguckt',158.5), mein:W('Mein',159.5), arb:W('arbeiten',160), niemals:W('niemals',161),
 ruehrt:W('rührt',163.4), ich:W('Ich',165.2), lena:W('Und',166.9), lange:W('Lange',168.4),
 q:W('Wie',169.8), qe:T.we('geben',171.9), t1:173.8}
const CUCK=B.niemals+.08 // the bird pops out on «Niemals»
// ---------------------------------------------------------------- tiny draw helpers (props only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const Ln=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k=INK)=>{c.save();c.font='900 '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// ---------------------------------------------------------------- the other street (grandma far layer drawn as its own shot)
// lit target window (house 3, axis 0, floor 2) in far-layer coords — lit both in 'evening' and 'night'
const WIN={x:1552,y:883,w:70,h:100,cx:1587,cy:933}
// screen transform for a far-layer shot: scale s, focus (fx,fy) at screen centre
function farAt(c,s,fx,fy,fn){c.save();c.translate(960-fx*s,540-fy*s);c.scale(s,s);fn();c.restore()}
// street foreground in far-layer coords: sidewalk, curb, wet asphalt with tram rails (covers the house bottoms below y 1330)
function street(c,tod,t){const N=tod!=='day'
 R(c,-400,1320,3400,60,N?'#5a5262':'#c8bca8',5);for(let x=-400;x<3000;x+=90)Ln(c,N?'#4a4252':'#b0a490',3,x,1322,x-20,1378)
 R(c,-400,1378,3400,16,N?'#8a8494':'#e8e0d0',5)
 const g=c.createLinearGradient(0,1394,0,1700);g.addColorStop(0,N?'#2a2838':'#6a6a72');g.addColorStop(1,N?'#1a1a28':'#4a4a54');R(c,-400,1394,3400,400,g,0)
 for(const y of [1470,1490,1560,1584])Ln(c,N?'#8a8aa0':'#b8b8c0',4,-400,y,3000,y)
 if(N){c.save();c.globalCompositeOperation='lighter';for(let k=0;k<9;k++){const x=((k*311)%2600);c.globalAlpha=.18+.08*sin(t*2+k);R(c,x-14,1400,28,180+((k*53)%90),'#ffd77a',0)}c.restore()}}
// old street lamp (far-layer coords, base on the sidewalk)
function lamp(c,x,tod){Ln(c,INK,18,x,1336,x,980);Ln(c,'#3a3a46',10,x,1336,x,980);R(c,x-26,940,52,46,tod==='day'?'#e8e0c8':'#ffe08a',5,6);c.beginPath();c.moveTo(x-34,940);c.lineTo(x,912);c.lineTo(x+34,940);c.closePath();c.fillStyle='#3a3a46';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 if(tod!=='day'){light(c,x,962,200,'#ffd890',.6);light(c,x,1340,260,'#ffd890',.25)}}
// tram (far-layer coords), x = front centre, moving left
function tram(c,x,y,tod){const N=tod!=='day';c.save();c.translate(x,y);c.lineJoin='round'
 Ln(c,INK,4,300,-380,380,-560);Ln(c,INK,4,380,-560,330,-560)
 R(c,-640,-380,1300,320,'#f2c230',7,40);R(c,-640,-110,1300,50,'#d9a91c',6,0);R(c,-640,-380,1300,40,'#fff4c8',5,30)
 for(let k=0;k<6;k++){const wx=-600+k*200;R(c,wx,-320,150,130,N?'#ffe7a8':'#9ac4e4',6,14);if(!N){c.save();c.globalAlpha=.5;Ln(c,'#fff',6,wx+20,-210,wx+60,-300);c.restore()}}
 R(c,-640,-310,60,220,'#e8b020',5,10);O(c,-610,-90,20,14,N?'#fff4c8':'#fffbe8',4)
 for(const wx of [-450,-250,250,450]){O(c,wx,-58,44,44,'#2a2a34',6);O(c,wx,-58,16,16,'#8a8f96',4)}
 if(N)light(c,-640,-90,260,'#fff4c8',.6)
 c.restore()}
// tiny Lena inside the target window (far-layer coords), clipped to the window
function lenaInWindow(c,t){c.save();c.beginPath();c.rect(WIN.x,WIN.y,WIN.w,WIN.h);c.clip();c.fillStyle='#f2c878';c.fillRect(WIN.x,WIN.y,WIN.w,WIN.h);R(c,WIN.x+4,WIN.y+4,18,WIN.h,'#e8a060',0);R(c,WIN.x+WIN.w-22,WIN.y+4,18,WIN.h,'#e8a060',0);light(c,WIN.cx,WIN.cy,90,'#ffcf80',.5);person(c,WIN.cx+4,WIN.y+WIN.h+34,128,t,{face:'sad'},LENA.home)
 c.globalAlpha=.35;Ln(c,'#fff',3,WIN.x+8,WIN.y+30,WIN.x+30,WIN.y+6);c.restore();R(c,WIN.x,WIN.y,WIN.w,WIN.h,'',4,3)}
// passers-by with umbrellas (far-layer coords, sidewalk y 1352)
function umbrella(c,x,y,h,col){Ln(c,INK,5,x,y-h*.62,x,y-h*1.02);c.beginPath();c.moveTo(x-h*.34,y-h*.98);c.quadraticCurveTo(x,y-h*1.32,x+h*.34,y-h*.98);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
function walker(c,x,h,t,i,dir){const y=1356,k=['operator','drafter2','newsboy'][i%3],sh=[['#3e7ab0','#2e5a88'],['#c4475a','#9e3446'],['#4f9a6a','#3a7a52']][i%3]
 sideP(c,k,x,y,h,t+i,{pose:'walk',flip:dir<0,face:'neutral'},{shirt:sh[0],shirtDark:sh[1]},['#2e3240','#3a3a44','#4a3a2a'][i%3]);umbrella(c,x+(dir<0?-1:1)*h*.06,y,h,['#e5302a','#2f7de1','#ffcf3f'][i%3])}
// far-layer street shot (establishing / question) — s,fx,fy camera; o: tram x, rain amount, lena in window
function streetShot(c,t,tod,s,fx,fy,o:any={}){c.fillStyle='#1b2856';c.fillRect(0,0,1920,1080)
 farAt(c,s,fx,fy,()=>{c.drawImage(layer(GM.grandmaKind(tod),0,0),0,0)
  if(tod!=='day')for(const L2 of [[WIN.cx,WIN.cy,140]])light(c,L2[0],L2[1],L2[2],'#ffcf80',.45)
  if(o.lena)lenaInWindow(c,t)
  street(c,tod,t)
  for(const [i,x0,v] of (o.walkers||[]))walker(c,x0+v*(t-B.t0),300,t,i,Math.sign(v))
  lamp(c,500,tod);lamp(c,2100,tod)
  if(o.tram!==undefined)tram(c,o.tram,1490,tod)})
 lookBg(c,tod==='day'?'test':'evening');lookChars(c,tod==='day'?'test':'evening')
 if(o.rain)rain(c,t,o.rain)}
// ---------------------------------------------------------------- grandma flat camera helper (evening, warm lamp)
const LK='inside'
function room(c,a,b,u,mid,o:any={}){const k=o.lin?clamp(u):E(u),Z=mix(a[0],b[0],k),fx=mix(a[1],b[1],k),fy=mix(a[2],b[2],k)
 const v=view2(c,GM.grandmaKind('evening'),Z,fx,fy,o.blur||0);lookBg(c,LK);v.mid(()=>{GM.cuckooAnim(c,o.ct??o.t??0,o.bird||0);mid(v)});v.front();lookChars(c,LK);v.mid(()=>GM.grandmaLights(c,.8,o.t||0));return v}
// seated helpers (legs hidden by the table, re-drawn after)
const omaSeat=(c,t,o)=>GM.seated(c,GM.SEATS[0],(cc,x,y,h)=>{shadow(cc,x,y,h*.2);person(cc,x,y,h,t,o,OMA)})
const lenaSeat=(c,t,o)=>GM.seated(c,GM.SEATS[1],(cc,x,y,h)=>{shadow(cc,x,y,h*.2);person(cc,x,y,h,t,o,LENA.home)})
// teacups + spoon (stir 0..1 = spoon circling in the Oma's cup)
function cups(c,t,stir=0){GM.CUPS.forEach(([x,y],k)=>GM.teacup(c,x,y,.95,t+k*.4,.8))
 if(stir>0){const [x,y]=GM.CUPS[0],a=t*7;const sx=x+cos(a)*12,sy=y-36+sin(a)*3;Ln(c,'#c8ced6',6,sx,sy,sx+18+cos(a)*6,sy-46);Ln(c,INK,2,sx,sy,sx+18+cos(a)*6,sy-46)
  c.save();c.globalAlpha=.6;c.strokeStyle='#e8b060';c.lineWidth=2;c.beginPath();c.ellipse(x,y-34,14+3*sin(t*9),3,0,0,7);c.stroke();c.restore()}}
function tea(c,t,stir=0){GM.teapot(c,GM.TEAPOT[0]-60,GM.TEAPOT[1]+4,.9,t,.35);cups(c,t,stir)}
// dream / imagination frame (cloud edge + warm haze)
function dream(c,a,t){if(a<=0)return;c.save();c.globalAlpha=a;const g=c.createRadialGradient(960,540,420,960,540,1150);g.addColorStop(0,'#ffffff00');g.addColorStop(.7,'#fff4e0aa');g.addColorStop(1,'#fff4e0');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 for(let i=0;i<26;i++){const an=i/26*2*PI+t*.05,x=960+cos(an)*1060,y=540+sin(an)*650;O(c,x,y,190+30*sin(i*2.7),150,'#fff8ec',0)}c.restore()}
// parcels strapped on top of the courier box (riderThomas coords: s, dir)
function parcels(c,x,y,s,d,t){const b=2*sin(t*9)*s;for(const [dx,dy,w,h,col] of [[-250,-380,150,70,'#c8945a'],[-235,-450,120,70,'#d8a868'],[-250,-510,90,60,'#b88448']] as any[]){
 R(c,x+d*dx*s-(d<0?w*s:0),y+dy*s+b,w*s,h*s,col,Math.max(2,5*s),4*s);Ln(c,'#8a5a2a',Math.max(1,3*s),x+d*(dx+w/2)*s,y+dy*s+b,x+d*(dx+w/2)*s,y+(dy+h)*s+b)}}
// question card: 2 big lines, lower part of the frame
function qcard(c,t,t0,t1){if(t<t0||t>t1)return;const a=E((t-t0)/.3)*(1-E((t-t1+.3)/.3)),y=790-(1-E((t-t0)/.35))*60
 c.save();c.globalAlpha=a;c.translate(980,y);c.rotate(-.012);c.save();c.globalAlpha=a*.35;R(c,-790,-150,1600,300,'#000',0,36);c.restore();R(c,-800,-160,1600,300,'#fffaf0',10,36);R(c,-800,-225,290,80,'#FF6B62',8,24);TX(c,'FRAGE',-655,-185,46,'#fff',INK)
 TX(c,'Wie oft würdest du jemandem',0,-58,92,INK,'');TX(c,'eine zweite Chance geben?',0,62,92,'#c4001a','');c.restore()}
// ---------------------------------------------------------------- shots
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// 1 · «Am anderen Ende der Stadt. Die Wohnung von Lenas Mutter.» — wide red-brick street, evening, tram passes, push into the lit window
add(B.t0,B.oma-.35,(c,t,u)=>{const k=u<.55?E(u/.55)*.35:.35+.65*clamp((u-.55)/.45)**2
 streetShot(c,t,'evening',mix(.78,3.2,k),mix(1300,WIN.cx,clamp(k*1.3)),mix(790,WIN.cy,clamp(k*1.3)),{tram:mix(3000,-1300,clamp((t-B.t0)/1.7)),rain:.5,lena:true,walkers:[[0,300,90],[1,2300,-70]]})
 kwPill(c,t,B.t0+.15,B.wohnung-.3,'Am anderen Ende der Stadt',1200,930,56,'#2a4a8a')
 flash(c,(t-(B.oma-.6))/.45)})
// 2 · «Die Oma stellt Tee auf den Tisch.» — wide room, the Oma walks in with the teapot and puts it down; Lena already at the table
add(B.oma-.35,B.weisst-.3,(c,t,u)=>{const tp=clamp((t-(B.tisch-.45))/.45)
 room(c,[.84,1300,770],[.92,1340,790],u,()=>{
  lenaSeat(c,t,{face:'sad',flip:true});GM.grandmaTable(c);cups(c,t)
  const ox=mix(700,1180,E(clamp((t-B.oma+.35)/1.1))),oy=1250,h=560*GM.gmS(oy),walking=t<B.oma+.75
  shadow(c,ox,oy,h*.26);person(c,ox,oy,h,t,{pose:walking?'walk':'idle',face:walking?'smile':'happy'},OMA)
  const hx=ox+h*.16,hy=oy-h*.44,px=mix(hx,GM.TEAPOT[0],E(tp)),py=mix(hy,GM.TEAPOT[1],E(tp))-sin(tp*PI)*40
  GM.teapot(c,px,py,.9,t,1)},{t})})
// 3 · «Weißt du, ich hab heute deinen Thomas gesehen.» — tea table two-shot, Oma talks, Lena looks up at «Thomas»
add(B.weisst-.3,B.auf-.1,(c,t,u)=>{
 room(c,[1.38,1560,930],[1.5,1560,940],u,()=>{omaSeat(c,t,{face:'talk',pose:t>B.thomas?'point':'idle'});lenaSeat(c,t,{face:t>B.thomas+.1?'surprised':'sad',flip:true})
  GM.grandmaTable(c);tea(c,t)},{t})})
// 4 · imagined insert: «Auf dem Fahrrad. Mit Paketen. Er arbeitet als Kurier!» — Thomas rides through the Oma's street (day)
add(B.auf-.1,B.nein-.2,(c,t,u)=>{const s=mix(1.05,1.2,E(u))
 streetShot(c,t,'day',s,mix(1180,1320,u),1080,{})
 farAt(c,s,mix(1180,1320,u),1080,()=>{const x=mix(560,1700,clamp((t-B.auf+.1)/3.4)),y=1440,rs=.62
  parcels(c,x,y,rs,1,t);riderThomas(c,x,y,rs,t,THOMAS.t2,{dir:1,face:t>B.er?'grin':'smile',pose:t>B.kurier?'wave':'idle',wface:'happy'})})
 dream(c,.9,t)
 if(t>B.mit)kwPill(c,t,B.mit,B.er-.1,'MIT PAKETEN',1380,320,58,'#e07a3a')
 kwI(c,t,B.kurier-.05,B.nein-.25,'KURIER?!',960,250,130,'#ffcf3f','#ff9a00')})
// 5 · Lena: «Nein, Mama, da hast du dich verguckt.» — closer on Lena, she laughs it off
add(B.nein-.2,B.mein-.15,(c,t,u)=>{
 room(c,[1.85,1640,990],[2.0,1660,1000],u,()=>{omaSeat(c,t,{face:'curious'});lenaSeat(c,t,{face:t<B.verg?'laugh':'annoyed',pose:t>B.verg-.2?'shrug':'idle',flip:true})
  GM.grandmaTable(c);tea(c,t)},{t})})
// 6 · «Mein Mann? Arbeiten?» — wider: the cuckoo clock on the left wall, both at the table
add(B.mein-.15,CUCK-.05,(c,t,u)=>{
 room(c,[1.0,1150,820],[1.08,1120,800],u,()=>{omaSeat(c,t,{face:'think'});lenaSeat(c,t,{face:'laugh',pose:'shrug',flip:true});GM.grandmaTable(c);tea(c,t)},{t})})
// 7 · «…NIEMALS» — CUCKOO pops out exactly on the word: clock close-up, shake
add(CUCK-.05,CUCK+1.05,(c,t,u)=>{const d=t-CUCK,bird=d<0?0:d<.15?d/.15:d<.85?1-.25*clamp(Math.abs(sin((d-.15)*PI*2.8))):Math.max(0,1-(d-.85)/.15)
 const [sx,sy]=d>0&&d<.3?shake(t,10*(1-d/.3)):[0,0];c.save();c.translate(sx,sy)
 room(c,[2.7,660,560],[3.0,655,545],u,()=>{},{t,bird:clamp(bird)})
 c.restore()
 if(d>0)kwPill(c,t,CUCK,CUCK+1.05,'KUCKUCK!',1380,300,64,'#2f8a4a')
 kwI(c,t,CUCK,CUCK+1.05,'NIEMALS.',1180,800,150,'#ffffff','#ffd34a')})
// 8 · the Oma looks at the clock … then at Lena; «Die Oma rührt in ihrem Tee.» — push in towards the Oma
add(CUCK+1.05,B.ich-.25,(c,t,u)=>{const look=t<CUCK+1.75
 room(c,[1.45,900,860],[1.6,1440,930],u,()=>{omaSeat(c,t,{face:look?'surprised':'sly',flip:look});lenaSeat(c,t,{face:'neutral',flip:true});GM.grandmaTable(c)
  tea(c,t,t>B.ruehrt-.1?1:0)},{t,bird:clamp(1-(t-CUCK-1.05)/.2)})})
// 9 · «Hm. Ich weiß nicht…» — close on the thoughtful Oma, steam rises from her cup
add(B.ich-.25,B.lena-.15,(c,t,u)=>{
 room(c,[2.2,1440,1000],[2.4,1440,1000],u,()=>{omaSeat(c,t,{face:t<B.ich+1.1?'talk':'think'});lenaSeat(c,t,{face:'neutral',flip:true});GM.grandmaTable(c)
  tea(c,t,1)},{t})})
// 10 · «Und Lena schaut aus dem Fenster. Lange.» — from OUTSIDE: Lena behind the rainy window, slow push-in
function windowShot(c,t,u,k0,k1){const k=mix(k0,k1,E(u))
 // interior behind the glass (blurred room, warm)
 const v=view2(c,GM.grandmaKind('evening'),1.25,1150,820,4);lookBg(c,LK);v.mid(()=>GM.grandmaLights(c,1,t))
 c.fillStyle='rgba(40,20,10,.15)';c.fillRect(0,0,1920,1080)
 c.save();c.translate(820,560);c.scale(k,k);c.translate(-820,-560)
 person(c,760,1380,1000,t,{face:'sad'},LENA.home)
 // glass: cold tint, rain streaks + drops, street-lamp reflections
 const gx=520,gy=150,gw=880,gh=760
 c.save();c.beginPath();c.rect(gx,gy,gw,gh);c.clip()
 c.fillStyle='rgba(90,110,170,.22)';c.fillRect(gx,gy,gw,gh)
 c.save();c.globalCompositeOperation='lighter';light(c,gx+120,gy+140,220,'#ffd890',.35);light(c,gx+gw-160,gy+200,160,'#9ab8ff',.3);c.restore()
 c.globalAlpha=.55;for(let i=0;i<46;i++){const x=gx+((i*137)%gw),sp=60+(i%5)*30,y=gy+((t*sp+i*97)%(gh+80))-40,l=20+(i%4)*16;Ln(c,'#e8f0ff',3,x,y,x+2,y+l);O(c,x+2,y+l,4,5,'#f4f8ff',0)}
 for(let i=0;i<60;i++){const x=gx+((i*211)%gw),y=gy+((i*157)%gh);O(c,x,y,3+(i%3),3+(i%3),'#eaf2ff',0)}
 c.restore()
 // brick wall around the window (outside), frame + sill + flower box
 c.save();c.beginPath();c.rect(-600,-600,3120,2300);c.rect(gx,gy,gw,gh);c.clip('evenodd')
 c.fillStyle='#7a3a3a';c.fillRect(-600,-600,3120,2300);for(let y=-600,r2=0;y<1700;y+=46,r2++){Ln(c,'#5a2a2c',3,-600,y,2520,y);for(let x=-600+(r2%2)*60;x<2520;x+=120)Ln(c,'#5a2a2c',3,x,y,x,y+46)}
 c.restore()
 R(c,gx-10,gy-10,gw+20,gh+20,'',26,0);R(c,gx-10,gy-10,gw+20,gh+20,'',18,0);c.lineWidth=18;c.strokeStyle='#f4efe6';c.strokeRect(gx,gy,gw,gh)
 Ln(c,INK,26,gx+gw/2,gy,gx+gw/2,gy+gh);Ln(c,'#f4efe6',16,gx+gw/2,gy,gx+gw/2,gy+gh);Ln(c,INK,22,gx,gy+110,gx+gw,gy+110);Ln(c,'#f4efe6',12,gx,gy+110,gx+gw,gy+110)
 R(c,gx-60,gy+gh,gw+120,40,'#d8d0c4',7,6)
 R(c,gx-20,gy+gh+40,gw+40,130,'#8a5a3a',7,8);for(let i=0;i<9;i++){const x=gx+20+i*(gw-40)/8,w=sin(t*1.5+i)*4;for(const [dx,dy] of [[-18,-40],[0,-62],[20,-44]])O(c,x+dx+w,gy+gh+40+dy,16,16,'#e5302a',4);for(const dx of [-30,30])O(c,x+dx,gy+gh+30,22,12,'#4f9a54',4)}
 c.restore()
 lookChars(c,'evening');rain(c,t,.9);vignette(c,.55)}
add(B.lena-.15,B.q-.15,(c,t,u)=>windowShot(c,t,u,1,1.18))
// 11 · QUESTION 2 — slow push-in on the lit window in the rainy street (night); 1 s music pause keeps moving (tram passes)
add(B.q-.15,B.t1,(c,t,u)=>{const k=E(u)
 streetShot(c,t,'night',mix(1.25,1.65,k),mix(1500,WIN.cx,k),mix(1000,980,k),{tram:t>B.qe+.1?mix(3600,-1400,clamp((t-B.qe-.1)/1.9)):undefined,rain:1,lena:true,walkers:[[2,2500,-60]]})
 vignette(c,.5);qcard(c,t,B.q+.05,B.t1+.4)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:145.2,t1:173.8,draw}
