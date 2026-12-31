// epNB/e3 · P7 (358.1 → end ≈ 424.98 s): epilogue. Bedroom at night (Thomas + Lena fall asleep happy) → white flash → Bruno wakes
// up in HIS OWN room (brunoRoomNB, day): «Dein Zimmer · Deine Kappe (hook close-up) · Deine Stimme (sits up) · Wurst auf der Decke ·
// Nur ein Traum» → the TV: EILMELDUNG «LENA GEWINNT DIE KOCH-MEISTERSCHAFT» (Lena with the trophy + sober, smiling Thomas inside the
// TV) → «Das bin ich. Das war ich.» (Bruno points at the TV) → he runs to Haus 12 (houseFacadeNB day), a stranger opens: «Die Wohnung?
// Die hab ich gerade erst gekauft …» → address note → Bahnhof (bahnhofMIL) → train (trainNB evening, landscape flying by) → «LENAS
// KÜCHE» at sunset (restaurantNB, look 'gold'): Lena (dress) comes out, sees the guy with the red cap, her lines, Bruno tells her
// everything (silent gestures + icon bubbles), «Deine Seele» → silhouettes against the sun, a heart pop («Ein Kuss») → Wurst barks →
// Felix waves from the corner → CTA over the moving sunset: «GLAUBST DU AN ZWEITE CHANCEN?» + comment icon + red «ABONNIEREN» pill,
// the camera cranes up into the sunset sky. No HUD in the epilogue (hud.json hides it). The lead adds the final fade.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {brunoFit} from '../../../epMIL/outfit'
import {crowdP as crowdP0} from '../../../epMIL/people'
import {flash,shake} from '../../../epMIL/hud'
import {THOMAS,LENA,person,Look} from '../../chars'
import {kwI,vignette} from '../../t1/nb1kit'
import {kwPill,fat,sparkle,ringWaves} from '../../t2/props_n2'
import * as BD from '../../loc/bedroomNB'
import * as BR from '../../loc/brunoRoomNB'
import * as FA from '../../loc/houseFacadeNB'
import * as TR from '../../loc/trainNB'
import * as RE from '../../loc/restaurantNB'
import * as BH from '../../../epMIL/loc/bahnhofMIL'
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n),WE=(s,a,n=1)=>T.we(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:358.1, nacht:W('In',358), auf:W('Du',360), zimmer:W('Dein',361.5), kappe:W('Deine',362.5), stimme:W('Deine',363.3), decke:W('Wurst',364.3),
 traum:W('Nur',365.5), doch:W('Doch',366.5), sens:W('Sensation',368), lena:W('Lena',369), neben:W('Neben',371), nuech:W('Nüchtern',372.5),
 laech:W('Lächelnd',373.3), bin:W('Das',374), war:W('Das',375.3), rennst:W('Du',376.4), fremde:W('Eine',377.7), wohnung:W('Wohnung',379.5),
 gekauft:W('Die',380.3), frau:W('Die',382), weg:W('weggezogen',382.3), stadt1:W('Stadt',383.5), adr:W('Sie',384.4), bahnhof:W('Bahnhof',386),
 zug:W('Zug',387), rest:W('Ein',388.8), lenas:W('Lenas',390.5), kommt:W('Lena',391.8), sieht:W('Sie',393.2), kennen:W('Kennen',395.5),
 augen:W('Diese',396.9), kenne:W('Ich',397.7), aber:W('aber',400), erz:W('Und',401.8), wusste:W('Ich',403.7), irgend:W('Irgendwas',404.9),
 warst:W('Du',406.5), aber2:W('aber',408), seele:W('Deine',409.6), sonne:W('Sonnenuntergang',411), kuss:W('Kuss',412.2), bellt:W('Wurstbelt',413),
 ecke:W('Und',414.3), felix:W('Felix',415), glaubst:W('Glaubst',416), schreib:W('Schreibs',417.8), abo:W('abonnier',419.3),
 t1:T.end}
// ---------------------------------------------------------------- small helpers + props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
const TRS=(col)=>({c:col,w:1.15,flare:.85})
// the stranger who bought the flat: blond, glasses, blue blouse, long trousers (not a cast member)
const STRANGER:Look={kind:'mum',patch:{hair:'#e0b860',shirt:'#3f86c8',shirtDark:'#2f6aa4',pants:'#3a3a4a',shoes:'#2a2a30',glasses:true},trousers:TRS('#3a3a4a')}
function heart(c,x,y,s,u){if(u<0||u>1)return;c.save();c.globalAlpha=u<.8?1:(1-u)/.2;c.translate(x,y-u*80);const k=s*(.6+.4*Math.sin(Math.min(1,u*3)*PI/2))*(1+.08*sin(u*30));c.scale(k,k)
 c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-70,-20,-40,-70,0,-38);c.bezierCurveTo(40,-70,70,-20,0,30);c.fillStyle='#ff3b5c';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffb0c0';c.beginPath();c.ellipse(-24,-30,10,6,-.6,0,7);c.fill();c.restore()}
// golden trophy (centre bottom x,y; s 1 ≈ 100 px tall)
function trophy(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=5;c.strokeStyle=INK
 R(c,-30,-18,60,18,'#5a3a24',5,3);R(c,-8,-44,16,28,'#e0a820',5);c.beginPath();c.moveTo(-40,-100);c.lineTo(40,-100);c.quadraticCurveTo(38,-50,0,-44);c.quadraticCurveTo(-38,-50,-40,-100);c.closePath();c.fillStyle='#ffcf3f';c.fill();c.stroke()
 for(const d of [-1,1]){c.beginPath();c.moveTo(d*38,-92);c.quadraticCurveTo(d*62,-88,d*36,-62);c.lineWidth=6;c.stroke()}
 c.globalAlpha=.6;O(c,-16,-82,6,12,'#fff6c0',0);c.restore()}
// «Zzz» letters drifting up from a sleeper (never on the face: start above the head)
function zzz(c,x,y,s,t,ph=0){for(let k=0;k<3;k++){const u=((t*.45+k/3+ph)%1);c.save();c.globalAlpha=Math.sin(u*PI)*.9;TX(c,'z',x+u*60*s+sin(u*6+k)*10*s,y-u*140*s,(26+k*8)*s,'#fff6d0',INK,'900 italic ');c.restore()}}
// sound waves next to a head (side), u 0..1 looping
function voiceWaves(c,x,y,s,t,dir=1){const a0=dir<0?PI:0;c.save();c.lineCap='round';c.strokeStyle='#ffd34a';for(let k=0;k<3;k++){const u=((t*1.6+k/3)%1);c.globalAlpha=1-u;c.lineWidth=7*s;c.beginPath();c.arc(x,y,(20+u*70)*s,a0-.6,a0+.6);c.stroke()}c.restore()}
// paper note with the new address (screen space, u 0..1 slide-in)
function note(c,t,u){if(u<=0)return;const k=E(u),x=960,y=mix(1400,560,k)+sin(t*2)*6;c.save();c.translate(x,y);c.rotate(-.06+.02*sin(t*1.4));c.scale(1.35,1.35)
 c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-282,-172,580,360);R(c,-290,-180,580,360,'#fffaf0',7,8)
 c.strokeStyle='#b8d4f0';c.lineWidth=3;for(let k2=0;k2<6;k2++){c.beginPath();c.moveTo(-270,-90+k2*48);c.lineTo(270,-90+k2*48);c.stroke()}
 c.fillStyle='#ffcf3f';c.globalAlpha=.85;c.save();c.rotate(.08);c.fillRect(-80,-200,160,44);c.restore();c.globalAlpha=1
 TX(c,'Neue Adresse:',0,-110,40,'#2a4a8a',0,'800 italic ');TX(c,'LENAS KÜCHE',0,-20,66,'#c0262e',0,'900 ');TX(c,'Lindenweg 7',0,66,52,INK,0,'800 italic ')
 heart(c,200,150,.45,.35);c.restore()}
// person / Bruno as a dark silhouette with a warm rim (sunset kiss)
let sil:any=null
function silhouette(c,x,y,h,fn){const m=c.getTransform(),sc=Math.hypot(m.a,m.b),W2=Math.ceil(h*1.6*sc),H2=Math.ceil(h*1.3*sc);if(!sil)sil=document.createElement('canvas');if(sil.width<W2)sil.width=W2;if(sil.height<H2)sil.height=H2
 const g=sil.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sil.width,sil.height);g.setTransform(sc,0,0,sc,0,0);fn(g,h*.8,h*1.25)
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#2a1020';g.globalAlpha=.97;g.fillRect(0,0,W2,H2);g.globalCompositeOperation='source-over';g.globalAlpha=1
 c.save();c.setTransform(1,0,0,1,0,0);c.filter='drop-shadow(0 0 6px #ffcf7a) drop-shadow(0 0 2px #fff2c0)';c.drawImage(sil,0,0,W2,H2,m.a*(x-h*.8)+m.e,m.d*(y-h*1.25)+m.f,W2,H2);c.restore()}
// icon bubble («du erzählst ihr alles»): kind 0 = swap arrows (body swap), 1 = heart, 2 = cap ↔ shirt, 3 = «?!»
function bubble(c,x,y,s,u,kind,t){if(u<=0||u>=1)return;const a=E(u/.15)*(1-E((u-.85)/.15)),b=.7+.3*E(u/.2);c.save();c.globalAlpha=a;c.translate(x,y-u*30);c.scale(s*b,s*b)
 O(c,0,0,90,70,'#fffaf0',6);c.beginPath();c.moveTo(-30,58);c.lineTo(-56,100);c.lineTo(-4,66);c.fillStyle='#fffaf0';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();O(c,0,0,86,66,'#fffaf0',0)
 if(kind===0){c.lineWidth=10;c.lineCap='round';c.strokeStyle='#2a9d8f';c.beginPath();c.arc(0,0,40,PI*1.1,PI*1.9);c.stroke();c.strokeStyle='#e5302a';c.beginPath();c.arc(0,0,40,PI*.1,PI*.9);c.stroke()
  c.fillStyle='#2a9d8f';c.beginPath();c.moveTo(34,-34);c.lineTo(48,-6);c.lineTo(16,-14);c.fill();c.fillStyle='#e5302a';c.beginPath();c.moveTo(-34,34);c.lineTo(-48,6);c.lineTo(-16,14);c.fill()}
 else if(kind===1)heart(c,0,10,.9,.3)
 else if(kind===2){BR.capProp(c,-30,8,.5,0);TX(c,'→',8,0,40,INK,0);R(c,30,-26,46,50,'#f4f2ec',5,6)}
 else TX(c,'?!',0,4,74,'#e5302a',INK,'900 italic ')
 c.restore()}
// comment icon + label (CTA)
function commentIcon(c,t,x,y,u){if(u<=0)return;const b=E(u/.25)*(1+.15*Math.exp(-u*6)*sin(u*25));c.save();c.translate(x,y);c.scale(b,b)
 R(c,-90,-70,180,120,'#ffffff',8,30);c.beginPath();c.moveTo(-40,48);c.lineTo(-70,96);c.lineTo(0,48);c.closePath();c.fillStyle='#ffffff';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffffff';c.fillRect(-36,40,34,14)
 for(let k=0;k<3;k++){const j=sin(t*8-k*.9)*5;O(c,-42+k*42,-10+j,13,13,'#2f6ad8',0)}c.restore()}
// red «ABONNIEREN» pill with a bell, pressed by a hand cursor at tp
function aboPill(c,t,ta,x,y){const u=t-ta;if(u<=0)return;const pr=u-.8,press=pr>0&&pr<.2?.9:1,done=pr>=.2
 c.save();c.translate(x,y);const sc=(.7+.3*E(u/.2))*(1+.06*Math.exp(-u*7)*sin(u*30))*press;c.scale(sc,sc);c.globalAlpha=E(u/.15)
 const s=done?'ABONNIERT':'ABONNIEREN';c.font='900 64px '+F;const w=c.measureText(s).width+200
 R(c,-w/2,-56,w,112,done?'#5a5a66':'#e5302a',9,56);c.save();c.translate(-w/2+80,0);c.rotate(sin(t*12)*.18*(done?0:1))
 c.beginPath();c.moveTo(-26,22);c.quadraticCurveTo(-26,-34,0,-34);c.quadraticCurveTo(26,-34,26,22);c.closePath();c.fillStyle='#ffd34a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();O(c,0,28,9,8,'#ffd34a',5);c.restore()
 c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#130f1b';c.strokeText(s,-w/2+130,4);c.fillStyle='#fff';c.fillText(s,-w/2+130,4);c.restore()
 if(u>.15&&u<2){const hc=E((u-.15)/.6),hx=mix(x+520,x+120,hc),hy=mix(y+260,y+30,hc)+(press<1?8:0);c.save();c.globalAlpha=1-E((u-1.6)/.3);c.translate(hx,hy);c.rotate(-.35)
  c.beginPath();c.roundRect(-16,-60,32,70,14);c.roundRect(14,-20,24,40,10);c.roundRect(-38,-20,24,40,10);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}}
// ---------------------------------------------------------------- camera / shot machinery
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),sh=o.shake||[0,0],v=(o.view||view2)(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k)+sh[0],mix(a[2],b[2],k)+sh[1],o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// ================================================================ 1 · BEDROOM (night): Thomas + Lena fall asleep happy
add(B.t0,B.auf,(c,t,u)=>{const dim=E((t-B.nacht-.6)/1.0)
 cam(c,BD.bedroomKind('night'),[1.25,1500,930],[1.55,1500,960],u,'inside',()=>{
  BD.inBed(c,BD.BED_HEAD[0],THOMAS.t3,t,{face:'smile'});
  // Lena: re-draw her pillow side (inBed redraws the whole blanket, so draw her first? both via inBed: second call redraws the blanket over both)
  BD.inBed(c,BD.BED_HEAD2[0],LENA.home,t+.4,{face:'smile',flip:true})
  BD.bedroomLights(c,1-dim*.8,t)
  zzz(c,BD.BED_HEAD[0]+40,BD.BED_HEAD[1]-120,1,t,0);zzz(c,BD.BED_HEAD2[0]+40,BD.BED_HEAD2[1]-120,1,t,.5)})
 c.save();c.globalAlpha=.45*dim;c.fillStyle='#0a0618';c.fillRect(0,0,1920,1080);c.restore();vignette(c,.45)
 kwI(c,t,B.nacht+.3,B.auf-.05,'GLÜCKLICH',960,190,110,'#ffd34a','#ff9a00')})
// ================================================================ 2 · BRUNO'S ROOM (day) — wake-up
const BRK=BR.brunoRoomKind('day')
function room(c,t,o:any={}){BR.inBed(c,BR.HEAD_X,t,{face:o.face||'surprised',pose:o.pose||'idle',sit:o.sit||0,wface:o.wface||'sleepy',wpose:o.wpose||'idle'});BR.brunoRoomLights(c,'day',1,t,o.tv||0)}
// 2a · eyes open: close on the face (pull back a little)
add(B.auf,B.zimmer-.05,(c,t,u)=>{cam(c,BRK,[2.6,BR.HEAD_X+50,1035],[2.25,BR.HEAD_X+70,1030],u,'fresh',()=>room(c,t,{face:t<B.auf+.5?'neutral':'surprised'}))})
// 2b · «Dein Zimmer.» — wide room, slow pan
add(B.zimmer-.05,B.kappe-.05,(c,t,u)=>{cam(c,BRK,[.92,1250,790],[.98,1380,800],u,'fresh',()=>room(c,t,{face:'surprised'}))
 kwPill(c,t,B.zimmer+.05,B.kappe-.05,'DEIN ZIMMER',1250,960,58,'#2f6ad8')})
// 2c · «Deine Kappe.» — the spare red cap on the hook (it swings, sparkles)
add(B.kappe-.05,B.stimme-.05,(c,t,u)=>{cam(c,BRK,[2.0,760,720],[2.35,720,690],u,'fresh',()=>{room(c,t);
  const [cx,cy]=BR.CAP;sparkle(c,cx,cy-20,70,clamp((t-B.kappe)/.8))})
 kwPill(c,t,B.kappe+.05,B.stimme-.05,'DEINE KAPPE',1180,860,58,'#e5302a')})
// 2d · «Deine Stimme.» — he sits up and says something (voice waves + bubble «Hallo?»)
add(B.stimme-.05,B.decke-.05,(c,t,u)=>{const s=E((t-B.stimme+.05)/.5)
 cam(c,BRK,[1.45,1150,1000],[1.6,1120,990],u,'fresh',()=>{room(c,t,{sit:s,face:t<B.stimme+.35?'surprised':'talk',wface:'sleepy'})
  voiceWaves(c,BR.HEAD_X+55,965,1.2,t,-1)})
 if(t>B.stimme+.3){const a=E((t-B.stimme-.3)/.15);c.save();c.globalAlpha=a;R(c,1180,250,330,120,'#fffaf0',7,40);TX(c,'„Hallo?!"',1345,312,54,INK,0,'900 italic ');c.restore()}})
// 2e · «Wurst auf der Decke.» — push to Wurst on the blanket, she wakes up and wags/barks
add(B.decke-.05,B.traum-.05,(c,t,u)=>{cam(c,BRK,[1.7,1200,1010],[2.1,1300,1010],u,'fresh',()=>room(c,t,{sit:1,face:'grin',wface:t<B.decke+.4?'sleepy':'happy',wpose:t>B.decke+.6?'bark':'idle'}))})
// 2f · «Nur ein Traum.» — sitting, relieved, slow push
add(B.traum-.05,B.doch-.05,(c,t,u)=>{cam(c,BRK,[1.35,1150,990],[1.55,1120,1000],u,'fresh',()=>room(c,t,{sit:1,face:t<B.traum+.5?'think':'smile',wface:'happy'}))
 kwI(c,t,B.traum,B.doch,'NUR EIN TRAUM…',1220,230,100,'#ffffff','#bfe4ff')})
// ---------------------------------------------------------------- the TV report (inside the screen: Lena with the trophy + Thomas)
const TVR=BR.TV_RECT
function tvReport(c,t,on){const {x0,x1,y0,y1}=TVR,w=x1-x0,h=y1-y0,yb=y0+h*.5
 if(on<=0)return
 BR.tvNews(c,t,'SENSATION: LENA GEWINNT DIE KOCH-MEISTERSCHAFT','Die Siegerin kocht sich zurück an die Spitze  +++  100.000 € Preisgeld')
 // studio picture above the bars: warm hall, spotlights, confetti, Lena (chef) with the trophy + Thomas (white shirt)
 c.save();c.beginPath();c.rect(x0,y0,w,yb-y0);c.clip()
 const g=c.createLinearGradient(0,y0,0,yb);g.addColorStop(0,'#5a2a6a');g.addColorStop(1,'#c0604a');c.fillStyle=g;c.fillRect(x0,y0,w,h)
 for(const k of [0,1,2]){c.save();c.globalAlpha=.25;c.fillStyle='#fff6c0';c.beginPath();c.moveTo(x0+80+k*160,y0);c.lineTo(x0+40+k*160,yb);c.lineTo(x0+140+k*160,yb);c.closePath();c.fill();c.restore()}
 for(let k=0;k<26;k++){const u=((t*.4+k*.137)%1),cx=x0+((k*97)%w),cy=y0+u*(yb-y0);c.fillStyle=['#ffd34a','#ff5a7a','#7cf03a','#5ac8ff'][k%4];c.fillRect(cx+sin(t*3+k)*8,cy,6,9)}
 const lh=165,ly=yb+lh*.4,lx=x0+w*.42
 person(c,lx,ly,lh,t,{pose:'idle',face:'grin'},LENA.chef);trophy(c,lx-lh*.47,ly-lh*.42,.62+.03*sin(t*4))
 person(c,x0+w*.7,ly,lh*1.04,t+.7,{pose:'idle',face:t<B.laech?'smile':'grin',flip:true},THOMAS.t3)
 c.restore()
 // live chip again on top (picture covered it) + glass sheen
 c.save();c.fillStyle='#e3262f';c.beginPath();c.roundRect(x0+14,y0+14,70,28,5);c.fill();c.fillStyle='#fff';c.font='900 18px '+F;c.textBaseline='middle';c.fillText('LIVE',x0+30,y0+29);c.restore()
 c.save();c.globalAlpha=.08;c.fillStyle='#fff';c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+w*.4,y0);c.lineTo(x0+w*.15,y1);c.lineTo(x0,y1);c.fill();c.restore()
 if(on<1){c.save();c.globalAlpha=1-on;c.fillStyle='#d8dce4';c.fillRect(x0,y0,w,h);c.fillStyle='#202028';for(let k=0;k<160;k++){c.fillRect(x0+((k*131+Math.floor(t*30)*17)%w),y0+((k*71+Math.floor(t*30)*29)%h),8,4)}c.restore()}}
// 3a · «Doch im Fernsehen läuft…» — the TV switches on (static), push in; «SENSATION!»
add(B.doch-.05,B.lena-.05,(c,t,u)=>{const on=clamp((t-B.doch-.15)/.5)
 cam(c,BRK,[1.6,2000,820],[3.0,2140,740],clamp((t-B.doch)/(B.sens+.3-B.doch)),'fresh',()=>{room(c,t,{sit:1,face:'surprised',tv:on});tvReport(c,t,on)})
 kwI(c,t,B.sens,B.lena,'SENSATION!',960,170,120,'#ffd34a','#ff9a00')})
// 3b · full screen: Lena + trophy, then drift to Thomas («Neben ihr steht Thomas. Nüchtern. Lächelnd.»)
add(B.lena-.05,B.bin-.05,(c,t,u)=>{const k=E((t-B.neben)/1.2)
 cam(c,BRK,[3.25,mix(2120,2200,k),720],[3.4,mix(2120,2200,k),715],u,'fresh',()=>{room(c,t,{sit:1,tv:1});tvReport(c,t,1)})
 kwPill(c,t,B.nuech,B.laech-.05,'NÜCHTERN',1380,880,58,'#2a9d8f');kwPill(c,t,B.laech,B.bin-.05,'LÄCHELND',1380,880,58,'#ff6fa0')})
// 3c · «Das bin ich. Das war ich.» — Bruno stands in front of the TV, points at it, amazed
add(B.bin-.05,B.rennst-.05,(c,t,u)=>{const y=1390,h=560*BR.brS(y),war=t>=B.war-.05
 cam(c,BRK,war?[1.75,1820,900]:[1.3,1700,1010],war?[1.95,1820,890]:[1.4,1720,1000],war?(t-B.war)/1:(t-B.bin)/1.3,'fresh',()=>{
  tvReport(c,t,1)
  const wx=1340,wh=h*.28;DOG()&&shadow(c,wx,y,wh*.5);wurst(c,wx,y,wh,t,{pose:'idle',face:'surprised'})
  shadow(c,1560,y,h*.24);brunoFit(c,1560,y,h,t,{pose:'point',face:war?'shocked':'surprised'},'clean');BR.brunoRoomLights(c,'day',1,t,1)},{shake:war&&t<B.war+.3?shake(t,4):[0,0]})})
// ================================================================ 4 · HAUS 12 (day): the stranger
const FK=FA.facadeKind('day')
const STX=1300
function stranger(c,t,face,pose='idle'){const [x,y]=FA.DOORSTEP,h=560*FA.fcS(y);shadow(c,x,y,h*.22);person(c,x,y,h,t,{pose,face},STRANGER)}
function doorOpen(c,k){const D=FA.DOOR;if(k<=0)return;const w=D.x1-D.x0;c.save();R(c,D.x0+4,D.top+4,w-8,D.base-D.top-4,'#3a2a24',0)
 const g=c.createLinearGradient(0,D.top,0,D.base);g.addColorStop(0,'#6a4a34');g.addColorStop(1,'#2a1a14');c.fillStyle=g;c.globalAlpha=k;c.fillRect(D.x0+4,D.top+4,w-8,D.base-D.top-4);c.globalAlpha=1
 // door leaf swung inwards (narrow trapezoid on the left)
 const lw=mix(w-8,22,k);c.beginPath();c.moveTo(D.x0+4,D.top+4);c.lineTo(D.x0+4+lw,D.top+4+k*10);c.lineTo(D.x0+4+lw,D.base-k*6);c.lineTo(D.x0+4,D.base);c.closePath();c.fillStyle='#6a3a24';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
// 4a · «Du rennst zu dem Haus.» — wide street, Bruno + Wurst run in from the left
add(B.rennst-.05,B.fremde-.05,(c,t,u)=>{const k=clamp((t-B.rennst+.05)/(B.fremde-B.rennst)),x=mix(300,1180,k),y=FA.LANE_NEAR,h=560*FA.fcS(y)
 cam(c,FK,[1.0,1150,960],[1.15,1250,1010],u,'fresh',()=>{FA.facadeCarsOver(c,'day')
  const wx=x-h*.55,wh=h*.28;DOG()&&shadow(c,wx,y,wh*.5);wurst(c,wx,y,wh,t,{pose:'run',face:'happy'})
  shadow(c,x,y,h*.24);brunoFit(c,x,y,h,t,{pose:'run',face:'worried'},'clean')},{view:FA.facadeView})})
// 4b · «Eine fremde Frau macht die Tür auf.» — at the door
add(B.fremde-.05,B.wohnung-.05,(c,t,u)=>{const k=E((t-B.fremde-.3)/.5)
 cam(c,FK,[2.2,1300,1040],[2.5,1300,1050],u,'fresh',()=>{doorOpen(c,k);if(k>.3)stranger(c,t,'surprised')
  const y=1192,h=560*FA.fcS(y);shadow(c,1252,y,h*.24);brunoFit(c,1252,y,h,t,{pose:'idle',face:'worried'},'clean')
  const wy=1200,wh=h*.28;DOG()&&shadow(c,1170,wy,wh*.5);wurst(c,1170,wy,wh,t,{pose:'idle',face:'curious'})},{view:FA.facadeView})})
// 4c · her lines (closer), Bruno's face falls; «WEGGEZOGEN»
add(B.wohnung-.05,B.adr-.05,(c,t,u)=>{const late=t>=B.frau-.05
 cam(c,FK,late?[3.3,1260,1060]:[3.0,1300,1050],late?[3.5,1250,1065]:[3.2,1290,1055],late?(t-B.frau)/2.4:(t-B.wohnung)/2.4,'fresh',()=>{doorOpen(c,1);stranger(c,t,late?'neutral':'talk',t>B.gekauft&&t<B.gekauft+1.2?'point':'idle')
  const y=1192,h=560*FA.fcS(y);shadow(c,1252,y,h*.24);brunoFit(c,1252,y,h,t,{pose:late?'idle':'shrug',face:t<B.gekauft?'surprised':late?'worried':'worried'},'clean')
  const wy=1200,wh=h*.28;DOG()&&shadow(c,1170,wy,wh*.5);wurst(c,1170,wy,wh,t,{pose:'idle',face:late?'sulky':'listening'})},{view:FA.facadeView})
 kwPill(c,t,B.weg,B.adr-.05,'WEGGEZOGEN',1300,190,72,'#e5302a')})
// 4d · «Sie gibt dir eine Adresse.» — note insert over the blurred door
add(B.adr-.05,B.bahnhof-.05,(c,t,u)=>{cam(c,FK,[3.5,1250,1065],[3.6,1250,1060],u,'fresh',()=>{doorOpen(c,1);stranger(c,t,'smile','point')
  const y=1192,h=560*FA.fcS(y);brunoFit(c,1252,y,h,t,{pose:'idle',face:'surprised'},'clean')},{view:FA.facadeView,blur:6})
 c.save();c.globalAlpha=.35;c.fillStyle='#0a0614';c.fillRect(0,0,1920,1080);c.restore();note(c,t,(t-B.adr)/.45)})
// ================================================================ 5 · BAHNHOF → TRAIN
add(B.bahnhof-.05,B.zug-.05,(c,t,u)=>{const k=clamp((t-B.bahnhof+.05)/(B.zug-B.bahnhof)),y=1330,h=640*BH.bahnS(y),x=mix(500,1900,k)
 cam(c,'bahnhofMIL',[.95,1250,800],[1.05,1350,820],u,'fresh',()=>{
  for(let i=0;i<4;i++){const wy=[960,1020,1100,1250][i],wx=[650,1950,1600,2250][i]+(i%2?-200:200)*u,wh=640*BH.bahnS(wy);shadow(c,wx,wy,wh*.2);crowdP(c,wx,wy,wh,t+i,[2,6,9,13,16][i],{pose:'walk',flip:i%2===0})}
  const wx=x-h*.5,wh=h*.28;DOG()&&shadow(c,wx,y,wh*.5);wurst(c,wx,y,wh,t,{pose:'run',face:'happy'})
  shadow(c,x,y,h*.24);brunoFit(c,x,y,h,t,{pose:'run',face:'grin'},'clean')})})
add(B.zug-.05,B.rest-.05,(c,t,u)=>{cam(c,TR.trainKind('evening'),[1.4,860,860],[1.65,780,860],u,'gold',()=>{TR.trainWindows(c,t,2.2,'evening')
  const [bx,by,bh]=TR.seatPt(TR.BRUNO_SEAT) as number[];brunoFit(c,bx,by,bh,t,{pose:'idle',face:'think'},'clean')
  const [p2x,p2y,p2h]=TR.seatPt(2) as number[];crowdP(c,p2x,p2y,p2h*1.1,t+2,9,{face:'neutral',flip:true})
  TR.seatFront(c)
  const wx=TR.SEATS[0]+50,wy=TR.SEAT.seat+8,wh=bh*.28;DOG()&&shadow(c,wx,wy,wh*.5);wurst(c,wx,wy,wh,t,{pose:'idle',face:'listening'})
  TR.trainLights(c,1,'evening')})
 kwI(c,t,B.zug+.15,B.rest-.1,'EINE ANDERE STADT',1000,150,96,'#ffd34a','#ff9a00')})
// ================================================================ 6 · LENAS KÜCHE at sunset
const RK='restaurantNB'
const BX=RE.MEET.x-150,LX=RE.MEET.x+150,MY=RE.MEET.y,MH=640*RE.rS(RE.MEET.y)
function bruno(c,t,o:any={},x=BX,y=MY){const h=640*RE.rS(y);shadow(c,x,y,h*.24);brunoFit(c,x,y,h,t,{pose:'idle',face:'smile',...o},'clean')}
function lena(c,t,o:any={},x=LX,y=MY){const h=640*RE.rS(y);shadow(c,x,y,h*.24);person(c,x,y,h,t,{pose:'idle',face:'smile',flip:true,...o},LENA.dress)}
function dog(c,t,o:any={},x=RE.WURST_SPOT[0],y=RE.WURST_SPOT[1]){if(!DOG())return;const h=MH*.28;DOG()&&shadow(c,x,y,h*.5);wurst(c,x,y,h,t,{pose:'idle',face:'happy',flip:true,...o})}
function felixC(c,t,pose='smile'){felix(c,RE.CORNER.x,RE.CORNER.y,640*RE.rS(RE.CORNER.y),t,pose);RE.cornerFront(c)}
function street(c,t,people=1){if(!people)return;const y=1215,x=mix(2080,1720,(t*.05)%1),h=640*RE.rS(y);shadow(c,x,y,h*.2);crowdP(c,x,y,h,t,11,{pose:'walk',flip:true})}
// 6a · «Ein kleines neues Restaurant.» — wide establishing, Bruno + Wurst walk in from the left
add(B.rest-.05,B.lenas-.05,(c,t,u)=>{const k=E((t-B.rest)/1.6),x=mix(560,BX,k)
 cam(c,RK,[.92,1250,880],[1.0,1300,920],u,'gold',()=>{RE.restaurantLights(c,t,1);street(c,t);bruno(c,t,{pose:k<.98?'walk':'idle',face:'curious'},x);dog(c,t,{pose:k<.98?'walk':'idle',flip:false},x-150)})})
// 6b · «Lenas Küche.» — push to the glowing sign
add(B.lenas-.05,B.kommt-.05,(c,t,u)=>{cam(c,RK,[1.4,1290,700],[1.8,1290,640],u,'gold',()=>{RE.restaurantLights(c,t,1.2);sparkle(c,RE.SIGNXY[0]+260,RE.SIGNXY[1]-40,80,clamp((t-B.lenas)/.8));sparkle(c,RE.SIGNXY[0]-280,RE.SIGNXY[1]+20,70,clamp((t-B.lenas-.3)/.8))})})
// 6c · «Lena kommt raus.» — she steps out of the glass door; Bruno in the foreground
add(B.kommt-.05,B.sieht-.05,(c,t,u)=>{const k=E((t-B.kommt)/1.2),ly=mix(1180,MY,k),lx=mix(1300,LX,k)
 cam(c,RK,[1.15,1300,960],[1.3,1300,1010],u,'gold',()=>{RE.restaurantLights(c,t,1);lena(c,t,{pose:k<.98?'walk':'idle',face:'neutral',flip:false},lx,ly);bruno(c,t,{face:'surprised'});dog(c,t,{face:'curious'})})})
// 6d · «Sie sieht einen Typen mit roter Kappe.» — over her shoulder push to Bruno's cap
add(B.sieht-.05,B.kennen-.05,(c,t,u)=>{cam(c,RK,[1.6,BX+40,1000],[2.3,BX,870],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'smile'});lena(c,t,{face:'surprised'});dog(c,t)})
 sparkle(c,820,250,60,clamp((t-B.sieht-.9)/.8))})
// 6e · «Kennen wir uns?» — two-shot
add(B.kennen-.05,B.augen-.05,(c,t,u)=>{cam(c,RK,[1.65,1300,1060],[1.8,1300,1050],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'surprised'});lena(c,t,{face:'talk'});dog(c,t,{face:'listening'})})})
// 6f · «Diese Augen? Ich kenne diese Augen» — close Lena, then close Bruno (sparkles beside his face, never on it)
add(B.augen-.05,B.kenne+.7,(c,t,u)=>{cam(c,RK,[2.5,LX+190,930],[2.75,LX+170,925],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'smile'});lena(c,t,{face:t<B.kenne?'curious':'talk'})})})
add(B.kenne+.7,B.aber-.05,(c,t,u)=>{cam(c,RK,[2.6,BX-190,925],[2.85,BX-170,920],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'surprised'});lena(c,t,{face:'talk'})})
 sparkle(c,420,420,90,clamp((t-B.kenne-.8)/1));sparkle(c,300,760,80,clamp((t-B.kenne-1.1)/1))})
// 6g · «…aber du bist nicht mein Mann.» — two-shot, she steps back a little
add(B.aber-.05,B.erz-.05,(c,t,u)=>{const k=E((t-B.aber)/.8)
 cam(c,RK,[1.9,1300,1040],[1.75,1300,1050],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'worried'});lena(c,t,{face:'worried'},LX+30*k);dog(c,t,{face:'sulky'})})})
// 6h · «Und du erzählst ihr alles.» — wide-medium, Bruno gestures, icon bubbles (no words), sunset
add(B.erz-.05,B.wusste-.05,(c,t,u)=>{const P=['point','shrug','wave','point','shrug'],ph=Math.floor((t-B.erz)/.55)
 cam(c,RK,[1.15,1300,930],[1.3,1250,960],u,'gold',()=>{RE.restaurantLights(c,t,1);street(c,t);bruno(c,t,{pose:P[Math.max(0,ph)%5],face:'talk'});lena(c,t,{face:ph<2?'surprised':'curious'});dog(c,t,{face:'listening'})})
 for(let i=0;i<4;i++)bubble(c,mix(520,1400,i/3),200+(i%2)*40,1,(t-B.erz-i*.42)/1.1,i,t)})
// 6i · «Ich wusste es. Irgendwas war passiert.» — close Lena, eyes wet → warm smile
add(B.wusste-.05,B.warst-.05,(c,t,u)=>{cam(c,RK,[2.45,LX+190,935],[2.7,LX+170,930],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'worried'});lena(c,t,{face:t<B.irgend?'surprised':'worried'})})
 light(c,900,400,600,'#ffcf7a',.18)})
// 6j · «Du warst in seinem Körper, aber das warst du.» — two-shot, she points at his chest
add(B.warst-.05,B.seele-.05,(c,t,u)=>{cam(c,RK,[1.75,1300,1045],[1.95,1300,1035],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:t<B.aber2?'surprised':'smile'});lena(c,t,{pose:t>B.warst+.3?'point':'idle',face:t<B.aber2?'talk':'smile'});dog(c,t,{face:'happy'})})})
// 6k · «Deine Seele.» — close two-shot, golden glow, a little heart rises from his chest
add(B.seele-.05,B.sonne-.05,(c,t,u)=>{cam(c,RK,[2.15,1300,970],[2.4,1300,960],u,'gold',()=>{RE.restaurantLights(c,t,1.2);bruno(c,t,{face:'proud'});lena(c,t,{face:'smile'})
  light(c,BX,MY-MH*.45,260,'#ffe6a0',.35+.1*sin(t*3));heart(c,BX,MY-MH*.42,.9,clamp((t-B.seele-.1)/1.4))})})
// 6l · «Sonnenuntergang. Ein Kuss.» — wide, silhouettes close together against the sun glow, heart pop
add(B.sonne-.05,B.bellt-.05,(c,t,u)=>{const k=E((t-B.sonne)/1.0),gap=mix(150,62,k),hp=(t-B.kuss-.05)/1.4
 cam(c,RK,[1.0,1300,880],[1.12,1300,900],u,'gold',()=>{RE.restaurantLights(c,t,.8)
  light(c,RE.MEET.x,MY-MH*.6,900,'#ffb060',.55);light(c,RE.MEET.x,MY-MH*.75,360,'#fff2c0',.5)
  silhouette(c,RE.MEET.x-gap,MY,MH,(g,x,y)=>brunoFit(g,x,y,MH,t,{pose:'idle',face:'smile'},'clean'))
  silhouette(c,RE.MEET.x+gap,MY,MH,(g,x,y)=>person(g,x,y,MH,t,{pose:'idle',face:'smile',flip:true},LENA.dress))
  dog(c,t,{face:'happy'});heart(c,RE.MEET.x,MY-MH*1.05,1.5,hp);if(hp>0)sparkle(c,RE.MEET.x,MY-MH*1.05,140,clamp(hp*1.2))})})
// 6m · «Wurst bellt.» — Wurst in front, barking, the couple behind
add(B.bellt-.05,B.ecke-.05,(c,t,u)=>{cam(c,RK,[2.1,1560,1270],[2.3,1600,1280],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'laugh'});lena(c,t,{face:'laugh'});dog(c,t,{pose:'bark',face:(t*4)%1<.5?'bark':'happy'})})
 kwI(c,t,B.bellt+.15,B.ecke-.05,'WUFF!',1240,330,110,'#ffd34a','#ff9a00')})
// 6n · «Und um die Ecke winkt Felix.» — pan right to the corner
add(B.ecke-.05,B.glaubst-.05,(c,t,u)=>{cam(c,RK,[1.35,1650,980],[1.75,1960,960],u,'gold',()=>{RE.restaurantLights(c,t,1);bruno(c,t,{face:'grin',pose:t>B.felix?'wave':'idle'});lena(c,t,{face:'smile'});dog(c,t);felixC(c,t,'talk')
  if(t>B.felix-.4)ringWaves(c,RE.CORNER.x-150,RE.CORNER.y-500,1.2,((t-B.felix+.4)*1.3)%1)})})
// ================================================================ 7 · CTA over the moving sunset, crane up into the sky
add(B.glaubst-.05,B.t1+.5,(c,t,u)=>{const k=E((t-B.glaubst)/(B.t1-B.glaubst)),Z=mix(1.15,.95,k),fy=mix(990,620,k)
 const v=view2(c,RK,Z,1300,fy);lookBg(c,'gold')
 v.mid(()=>{RE.restaurantLights(c,t,1);light(c,RE.MEET.x,MY-MH*.6,700,'#ffb060',.3);bruno(c,t,{face:'grin'},RE.MEET.x-70);lena(c,t,{face:'smile'},RE.MEET.x+70);dog(c,t);felixC(c,t,'smile')
  for(let i=0;i<5;i++){const p=((t*.3+i/5)%1);heart(c,RE.MEET.x-160+i*80,MY-MH*1.1-p*120,.5,p)}})
 v.front();lookChars(c,'gold')
 c.save();c.globalAlpha=.25*E((t-B.glaubst)/.4);c.fillStyle='#1a0a20';c.fillRect(0,0,1920,1080);c.restore()
 kwI(c,t,B.glaubst+.02,B.t1+2,'GLAUBST DU AN',960,190,112,'#ffffff','#ffe9a0');kwI(c,t,B.glaubst+.25,B.t1+2,'ZWEITE CHANCEN?',960,325,132,'#ffd34a','#ff9a00')
 commentIcon(c,t,360,600,t-B.schreib);if(t>B.schreib+.1)fat(c,'KOMMENTARE',370,750,54,'#ffffff',E((t-B.schreib-.1)/.2),1)
 aboPill(c,t,B.abo,1490,650)})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 // hard white flash: dream → wake-up; soft flash into the restaurant (another town)
 flash(c,(t-(B.auf-.08))/.6);flash(c,(t-(B.rest-.06))/.35)}
export const part={t0:B.t0,t1:B.t1,draw}
