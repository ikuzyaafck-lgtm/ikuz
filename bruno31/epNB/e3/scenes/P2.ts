// epNB/e3 · P2 (46.2 → 91.3 s): cookware shop — he pays everything, KONTO 1.003 → 3 €, the till spits a metre-long receipt →
// Lena puts on her white chef jacket (sparkle) «LENAS KÜCHE» → Feuer / Messer / Dampf / «wie im Film» → laptop: website
// «LENAS KÜCHE – ZU HAUSE» → 1 hour later the first order, 1 → 2 → 3 → busy kitchen → first night till 3:00, he washes up, they talk
// and laugh, Wurst asleep → «Nur ein Auto …» (empty parking gap in front of Haus 12) → stairwell: knocks at Felix's door
// «Leihst du mir dein Fahrrad?» → Felix grins → hands him a KIDS' bike (basket, bell, training wheels) → he rides off anyway under
// QUESTION 1 «Würdest du alles, was du hast, in den Traum eines anderen stecken?» (+ 1 s music pause, picture keeps moving).
// No KONTO plate in this episode: the 1.003 → 3 € is shown only in the picture (phone banking insert). HUD corner (x<480,y<220) kept free.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow,text} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {man} from '../../../epMIL/people'
import {person,withSpec,THOMAS,LENA} from '../../chars'
import {kwI,steam} from '../../t1/nb1kit'
import {sparkle,ringWaves} from '../../t2/props_n2'
import {shake} from '../../../epMIL/hud'
import * as TS from '../../loc/techShopNB'
import * as KI from '../../loc/studioKitchenNB'
import * as ST from '../../loc/stairsNB'
import * as HF from '../../loc/houseFacadeNB'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={t0:46.2,
 gibst:W('gibst',46.5),bis:W('Bis',47.8),euro:W('Euro',48.5),von:W('Von',49.5),n1003:W('1003',49.8),drei:W('drei',50.9),
 und:W('Und',51.8),wieder:W('wieder',54),weisse:W('weiße',54.5),kj:W('Kochjacke',54.9),
 feuer:W('Feuer',56),messer:W('Messer',56.8),dampf:W('Dampf',57.4),sie:W('Sie',58.1),film:W('Film',59),
 zus:W('Zusammen',59.7),seite:W('Seite',60.5),lenas:W('Lenas',61.5),hause:W('Hause',63),nach:W('Nach',63.8),stunde:W('Stunde',64),best:W('Bestellung',65.3),
 dann:W('Dann',66.2),eine2:W('eine',66.7),und3:W('Und',67.2),eine3:W('eine',67.6),stadt:W('Die',68.2),
 nacht:W('In',70.6),dreiU:W('drei',72.3),spuelst:W('Du',73.7),redet:W('Und',74.8),frueher:W('früher',76.9),
 nur:W('Nur',77.7),auto:W('Auto',78.5),also:W('Also',80),klopf:W('klopfst',80.3),felixW:W('Felix',81.1),
 leihst:W('Leißt',82),grinst:W('Felix',83.3),dubist:W('Du',84.4),klar:W('Klar',86),hier:W('hier',86.5),
 q:W('Würdest',87.1),qe:T.we('stecken',89.8),t1:91.3}
// ---------------------------------------------------------------- tiny drawing helpers (episode-only props, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,Math.abs(a),Math.abs(b),0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ',lim=99999)=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const w=c.measureText(s).width;if(w>lim){c.translate(x,y);c.scale(lim/w,1);c.translate(-x,-y)}if(k){c.lineWidth=n*.2;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
const eur=(v)=>Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €'
// people
const thomas=(c,x,y,h,t,o)=>{shadow(c,x,y,h*.24);person(c,x,y,h,t,o,THOMAS.t3)}
const lena=(c,x,y,h,t,o,look='chef')=>{shadow(c,x,y,h*.24);person(c,x,y,h,t,o,(LENA as any)[look])}
const fel=(c,x,y,h,t,pose)=>{shadow(c,x,y,h*.24);felix(c,x,y,h,t,pose)}
const wu=(c,x,y,h,t,o)=>{DOG()&&shadow(c,x,y,h*.5);wurst(c,x,y,h,t,o)}
const SELLER={kind:'operator',patch:{shirt:'#e5302a',shirtDark:'#c0262e',pants:'#2a2a36',hair:'#5a3a24'},trousers:{c:'#2a2a36',w:1.15,flare:.85}}
const SHOPPER={kind:'mum',patch:{shirt:'#4f9a6a',shirtDark:'#3a7a52',pants:'#3a3a44',hair:'#c8a040'},trousers:{c:'#3a3a44',w:1.15,flare:.85}}
// ---------------------------------------------------------------- props
// cash register on the counter (base centre x,y), display text
function till(c,x,y,s,disp,t,open=0){c.save();c.translate(x,y);c.scale(s,s)
 R(c,-120,-60,240,60,'#3a3a44',6,8);R(c,-110,-130,220,74,'#4a4a56',6,10);for(let i=0;i<4;i++)for(let j=0;j<2;j++)R(c,-90+i*48,-118+j*30,36,22,j?'#e8e2d4':'#ffcf3f',3,4)
 R(c,-30,-230,150,90,'#2a2a34',6,10);R(c,-20,-220,130,62,'#1d3a2a',3,6);c.save();c.font='900 30px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7cf03a';const w=c.measureText(disp).width;c.translate(45,-189);if(w>118)c.scale(118/w,1);c.fillText(disp,0,0);c.restore()
 R(c,-110,-150,90,22,'#2a2a34',5,4) // receipt slot (paper leaves at (-65,-150))
 if(open>0)R(c,-130,-30+open*20,260,40,'#5a5a66',5,6)
 c.restore()}
// metre-long receipt: from the slot (sx,sy) up, over the counter edge (ex,ey) down to the floor (fy) and along the floor towards the camera (len px)
function receipt(c,sx,sy,ex,ey,fy,len,w,t){if(len<=0)return;const pts:any[]=[];const seg=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++){const u=i/n;pts.push([mix(x0,x1,u),mix(y0,y1,u)])}}
 seg(sx,sy,sx-10,sy-40,6);seg(sx-10,sy-40,ex,ey,14);seg(ex,ey,ex+40,fy-60,16);seg(ex+40,fy-60,ex+120,fy,8);seg(ex+120,fy,ex+120+900,fy+260,40)
 let acc=0;const P2:any[]=[pts[0]];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(acc+d>len)break;acc+=d;P2.push([pts[i][0]+sin(i*.6+t*6)*2,pts[i][1]])}
 if(P2.length<2)return;c.save();c.lineCap='round';c.lineJoin='round';const path=()=>{c.beginPath();c.moveTo(P2[0][0],P2[0][1]);for(const p of P2)c.lineTo(p[0],p[1])}
 path();c.lineWidth=w+8;c.strokeStyle=INK;c.stroke();path();c.lineWidth=w;c.strokeStyle='#fffdf6';c.stroke()
 c.setLineDash([w*.35,w*.25]);path();c.lineWidth=w*.18;c.strokeStyle='#9a96a0';c.stroke();c.setLineDash([])
 const tip=P2[P2.length-1];O(c,tip[0],tip[1],w*.55,w*.3,'#fffdf6',4);c.restore()}
// phone banking card (screen-space insert): KONTO value, red when low
function bankPhone(c,x,y,s,val,a,t,pop=9){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y+(1-a)*260);c.rotate(-.05);c.scale(s,s)
 R(c,-170,-310,340,620,'#1a1a24',10,48);R(c,-150,-280,300,560,'#f4f1ea',5,30);R(c,-150,-280,300,90,'#2f6ad8',0,28);c.fillStyle='#2f6ad8';c.fillRect(-150,-230,300,40)
 TX(c,'MEINE BANK',0,-236,30,'#fff',0);TX(c,'KONTO',0,-130,42,INK,0)
 const b=pop<.35?1+.25*sin(pop/.35*PI):1;c.save();c.translate(0,-20);c.scale(b,b);TX(c,eur(val),0,0,86,val<10?'#e5302a':'#22b14c',INK,'900 italic ',270);c.restore()
 R(c,-120,80,240,6,'#d8d2c4',0);for(let i=0;i<3;i++){R(c,-120,110+i*50,170,18,'#e4ded2',0,8);TX(c,'−',100,119+i*50,30,'#e5302a',0)}c.restore()}
// white chef jacket on a hanger (x,y = hook), u 0..1 flies to the target and shrinks
function jacket(c,x,y,s,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 L(c,INK,6,0,0,0,-24);c.beginPath();c.arc(0,-34,12,PI*.1,PI*1.1,true);c.lineWidth=5;c.stroke();L(c,'#8a5a32',10,-90,30,0,0,90,30)
 c.beginPath();c.moveTo(-80,30);c.lineTo(-130,140);c.lineTo(-100,160);c.lineTo(-75,110);c.lineTo(-75,260);c.lineTo(75,260);c.lineTo(75,110);c.lineTo(100,160);c.lineTo(130,140);c.lineTo(80,30);c.quadraticCurveTo(0,60,-80,30);c.closePath();c.fillStyle='#fbfaf5';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 for(const sx of [-1,1])for(let i=0;i<3;i++)O(c,sx*24,100+i*48,6,6,'#2a2a30',0);c.restore()}
// laptop (base centre), screen content callback in a 0..W×0..H box
function laptop(c,x,y,s,scr){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.moveTo(-330,0);c.lineTo(330,0);c.lineTo(300,-30);c.lineTo(-300,-30);c.closePath();c.fillStyle='#c8ccd4';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 R(c,-290,-410,580,384,'#2a2a34',7,18);c.save();c.beginPath();c.rect(-270,-392,540,348);c.clip();c.translate(-270,-392);scr(540,348);c.restore();R(c,-270,-392,540,348,'',4);c.restore()}
// website on the screen: k 0..1 typing of the title, on = «ONLINE» badge, orders = counter
function site(c,w,h,k,t,on=0,orders=0){R(c,0,0,w,h,'#fff8ee',0);R(c,0,0,w,34,'#e8e2d4',0);for(let i=0;i<3;i++)O(c,18+i*20,17,6,6,['#ff5f57','#febc2e','#28c840'][i],2)
 R(c,90,8,w-110,18,'#fff',2,9);TX(c,'lenas-kueche.de',w/2+30,17,13,'#7a7480',0,'700 ')
 R(c,0,34,w,92,'#c0262e',0);const s='LENAS KÜCHE – ZU HAUSE',n=Math.floor(s.length*clamp(k));TX(c,s.slice(0,n)+(k<1&&(t*3)%1<.5?'|':''),w/2,80,40,'#ffd84a',INK,'900 italic ',w-30)
 R(c,24,146,200,150,'#f6d36a',4,10);O(c,124,226,70,40,'#fff',4);O(c,104,220,22,14,'#e5302a',2);O(c,140,232,26,14,'#5aaa4a',2);O(c,124,214,14,10,'#c8732e',2)
 TX(c,'Sterneküche',380,170,26,INK,0,'800 ');TX(c,'für dein Zuhause',380,204,22,'#5a5460',0,'700 ')
 R(c,270,236,220,52,'#22b14c',4,26);TX(c,'BESTELLEN',380,263,26,'#fff',0)
 if(on>0){const b=on<1?E(on)*(1+.3*sin(on*PI)):1;c.save();c.translate(w-80,180);c.scale(b,b);c.rotate(.1);R(c,-64,-22,128,44,'#22b14c',4,22);TX(c,'ONLINE',0,1,22,'#fff',0);c.restore()}
 if(orders>0){c.save();c.translate(w-70,140);R(c,-50,-20,100,40,'#ffd84a',3,20);TX(c,'🛎 '+orders,0,1,22,INK,0);c.restore()}}
// smartphone lying on the island (x,y base), ping waves
function phoneFlat(c,x,y,s,lit,t){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-60,0);c.lineTo(60,0);c.lineTo(46,-26);c.lineTo(-46,-26);c.closePath();c.fillStyle=lit?'#7ad0ff':'#2a2a34';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
// order phone (screen-space insert): counter of orders + stacked order cards
function orderPhone(c,x,y,s,n,pop,a,t){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y+(1-a)*300);c.rotate(.04);c.scale(s,s)
 R(c,-190,-360,380,720,'#1a1a24',10,54);R(c,-170,-330,340,660,'#f4f1ea',5,34);R(c,-170,-330,340,96,'#c0262e',0,32);c.fillStyle='#c0262e';c.fillRect(-170,-270,340,36)
 TX(c,'LENAS KÜCHE',0,-282,34,'#ffd84a',INK,'900 italic ');TX(c,'BESTELLUNGEN',0,-208,30,INK,0,'800 ')
 const b=pop<.4?1+.35*sin(pop/.4*PI):1;c.save();c.translate(0,-105);c.scale(b,b);O(c,0,0,68,68,'#ffd84a',7);TX(c,String(n),0,4,96,'#e5302a',INK,'900 italic ');c.restore()
 for(let i=0;i<n;i++){const k=i===n-1?E(clamp(pop/.25)):1;c.save();c.globalAlpha=a*k;c.translate((1-k)*200,0);const yy=30+i*92;R(c,-150,yy,300,78,'#ffffff',4,14);O(c,-110,yy+39,22,22,['#f6d36a','#5aaa4a','#c8732e'][i%3],3)
  TX(c,['Risotto · 2×','Rinderbraten','Kartoffelsuppe'][i%3],20,yy+28,24,INK,0,'800 ',220);TX(c,['Altstadt','Am Park','Brückenstr.'][i%3],20,yy+56,20,'#7a7480',0,'700 ',220);c.restore()}
 c.restore()}
// wall clock (screen-space), h hours (float)
function wallClock(c,x,y,r,h,a=1){if(a<=0)return;c.save();c.globalAlpha=a;O(c,x,y,r,r,'#ffcf3f',10);O(c,x,y,r*.84,r*.84,'#fffaf0',5)
 for(let i=0;i<12;i++){const an=i/12*2*PI;L(c,INK,i%3?4:8,x+cos(an)*r*.7,y+sin(an)*r*.7,x+cos(an)*r*.78,y+sin(an)*r*.78)}
 const ah=(h%12)/12*2*PI-PI/2,am=(h%1)*2*PI-PI/2;L(c,INK,12,x,y,x+cos(ah)*r*.45,y+sin(ah)*r*.45);L(c,'#e5302a',7,x,y,x+cos(am)*r*.68,y+sin(am)*r*.68);O(c,x,y,10,10,INK,0);c.restore()}
// washing-up tub with foam + plate stack (on the island top, x centre, y top)
function washTub(c,x,y,t,s=1){c.save();c.translate(x,y);c.scale(s,s);R(c,-130,-90,260,90,'#7ab8d8',6,14);for(let k=0;k<9;k++){const bx=-110+k*28,by=-96-((k*37)%20)+sin(t*4+k)*4;O(c,bx,by,18+(k%3)*6,14+(k%2)*5,'#ffffff',3)}
 for(let i=0;i<6;i++)O(c,190,-14-i*16,62,12,i%2?'#fffaf0':'#e8f0f4',4);const u=(t*1.3)%1;O(c,-40+u*20,-140-u*80,10,10,'#ffffffcc',2);O(c,30,-130-((u+.5)%1)*90,7,7,'#ffffffcc',2);c.restore()}
// paper delivery bag «LK»
function dBag(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-60,0);c.lineTo(60,0);c.lineTo(52,-150);c.lineTo(-52,-150);c.closePath();c.fillStyle='#c8a070';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.arc(0,-150,24,PI,2*PI);c.lineWidth=5;c.stroke();TX(c,'LK',0,-80,40,'#c0262e',0);c.restore()}
// KIDS' BIKE: small wheels, pink frame, white basket, bell, streamers, TRAINING WHEELS. (x,y) ground centre, s 1 ≈ next to a 640-px adult.
// part 'back' (wheels + frame) / 'front' (handlebar, basket, bell) so a rider can be drawn between; ring 0..1 = bell ring waves
export function kidsBike(c,x,y,s,t,o:any={}){const d=o.dir??1,part=o.part||'all',spin=o.spin??0;c.save();c.translate(x,y);c.scale(s*d,s);c.lineJoin='round';c.lineCap='round';const wr=46,FR='#ff6fa0'
 if(part!=='front'){
  for(const wx of [-95,95]){O(c,wx,-wr,wr,wr,'#f4f1ea',0);O(c,wx,-wr,wr,wr,'',12);c.save();c.translate(wx,-wr);c.rotate(spin);for(let k=0;k<6;k++){c.rotate(PI/3);L(c,'#9aa3ad',3,0,0,wr-8,0)}c.restore();O(c,wx,-wr,9,9,'#9aa3ad',4)}
  // training wheels
  L(c,INK,6,-95,-wr,-150,-22);O(c,-150,-20,20,20,'#ffd84a',5)
  for(const [col,w] of [[INK,15],[FR,8]]){L(c,col,w,-95,-wr,-15,-wr,40,-130,-50,-130,-95,-wr);L(c,col,w,-15,-wr,-50,-130);L(c,col,w,40,-130,95,-wr)}
  L(c,INK,7,-50,-130,-58,-160);R(c,-90,-172,64,16,'#ffffff',4,7)}
 if(part!=='back'){
  L(c,INK,7,40,-130,34,-190);L(c,INK,8,10,-196,62,-188)
  for(const gx of [10,62])for(let k=0;k<3;k++)L(c,['#ffd84a','#1fb5b0','#ff6fa0'][k],4,gx,-192,gx-16-k*6+sin(t*9+k)*6,-160+k*4)
  // basket
  c.beginPath();c.moveTo(48,-186);c.lineTo(132,-186);c.lineTo(122,-120);c.lineTo(58,-120);c.closePath();c.fillStyle='#ffffff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();for(let i=1;i<5;i++)L(c,'#c8c2b4',3,48+i*17,-182,56+i*14,-124)
  O(c,90,-154,14,10,'#ff6fa0',3) // flower on the basket
  // bell
  O(c,22,-206,12,10,'#ffd84a',4);if(o.ring>0)ringWaves(c,22,-206,.6,o.ring)}
 c.restore()}
// Thomas riding the kids' bike: knees up, Wurst in the basket
function kidRider(c,x,y,s,t,o:any={}){const d=o.dir??1,spin=o.spin??t*12;shadow(c,x,y,220*s)
 const bs=s*1.35;kidsBike(c,x,y,bs,t,{dir:d,part:'back',spin});const bob=3*sin(t*12)
 person(c,x-20*s*d,y-70*s+bob*s,640*s,t,{pose:o.pose||'idle',face:o.face||'grin',flip:d<0},THOMAS.t3)
 if(o.wurst!==false)wurst(c,x+150*s*d,y-235*s+bob*s*.5,105*s,t,{face:o.wface||'happy',flip:d<0})
 kidsBike(c,x,y,bs,t,{dir:d,part:'front',ring:o.ring||0})}
// question card: two big lines, slides in, stays (moves gently)
function qBig(c,t,t0,t1,l1,l2){if(t<t0||t>t1)return;const a=E((t-t0)/.3)*(1-E((t-t1+.3)/.3)),y=205+(1-E((t-t0)/.35))*60+3*sin(t*1.7)
 // card kept right of the HUD corner (x ≥ 490) and above Thomas' head
 c.save();c.globalAlpha=a;c.translate(1190,y);c.rotate(-.012);R(c,-700,-145,1400,290,'#fffaf0',10,36);R(c,-690,-190,260,76,'#FF6B62',8,22);text(c,'FRAGE',-560,-152,44,'#fff',9,INK,230)
 text(c,l1,0,-42,70,INK,0,INK,1320);text(c,l2,0,58,70,INK,0,INK,1320);c.restore()}
// knock marks
function knock(c,x,y,u){if(u<0||u>1)return;c.save();c.globalAlpha=1-u;for(let k=0;k<3;k++){const an=-.6+k*.6,r=30+u*40;L(c,'#ffd84a',8,x+cos(an+PI)*r,y+sin(an+PI)*r,x+cos(an+PI)*(r+26),y+sin(an+PI)*(r+26))}c.restore()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=o.lin?clamp(u):E(u),Z=mix(a[0],b[0],k),fx=mix(a[1],b[1],k),fy=mix(a[2],b[2],k)
 const v=o.facade?HF.facadeView(c,kind,Z,fx,fy,o.blur||0):view2(c,kind,Z,fx,fy,o.blur||0);lookBg(c,LK);o.far&&v.far(()=>o.far(v));v.mid(()=>mid(v));v.front();lookChars(c,LK);return v}
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// ================================================================= SHOP
const kH=(y)=>560*TS.tS(y)
// shop people: seller behind the counter, a shopper in the aisle; Thomas at x,y with the cart
function shop(c,t,o:any){const [sx,sy]=TS.SELLER;person(c,sx,sy,kH(sy),t,{face:o.sface||'smile',pose:o.spose||'idle'},SELLER as any);TS.techKasseFront(c,t)
 const items=o.items??0;const IT=[[260,'pot'],[330,'pan'],[410,'knife'],[470,'jar'],[520,'jar'],[200,'pot']];IT.forEach(([x,k],i)=>{const p=clamp(items-i);if(p<=0)return;const yy=TS.KASSE.top-6-(1-E(p))*60;c.save();c.globalAlpha=E(p)
  if(k==='pot'){R(c,x-40,yy-50,80,50,'#b8c2cc',5,8);O(c,x,yy-52,42,8,'#8a949e',4)}else if(k==='pan'){O(c,x,yy-10,46,12,'#2a2a34',5);L(c,INK,9,x+40,yy-12,x+90,yy-20)}else if(k==='knife'){R(c,x-30,yy-70,60,70,'#8a5a32',5,6);for(let n=0;n<3;n++)L(c,INK,8,x-15+n*15,yy-70,x-15+n*15,yy-96)}else{R(c,x-14,yy-44,28,44,['#e5302a','#ffcf3f'][i%2],4,6)}c.restore()})
 till(c,640,TS.KASSE.top,.8,o.disp||'0,00 €',t);if(o.receipt)o.receipt()
 const ax=2250,ay=1190;const sw=ax+mix(-150,150,(t*.08)%1);shadow(c,sw,ay,kH(ay)*.24);person(c,sw,ay,kH(ay),t+2,{pose:'walk',face:'neutral',flip:false},SHOPPER as any)
 if(o.cart)TS.cart(c,o.cart[0],o.cart[1],TS.tS(o.cart[1]),o.cartFlip??true,'pots')
 thomas(c,o.x,o.y,kH(o.y),t,o.th);TS.techLights(c,1,'day')}
// 1 · wide shop: Thomas pushes a full cart of pots to the till
add(B.t0,B.bis-.1,(c,t,u)=>{const k=E(clamp((t-B.t0)/1.6)),x=mix(1900,1020,k),y=1300
 cam(c,TS.techShopKind('day'),[.95,1300,830],[1.05,1150,860],u,'inside',()=>shop(c,t,{x,y,cart:[x-230,y+20],th:{pose:k<.98?'walk':'idle',face:'proud',flip:true},items:0}))
 kwI(c,t,B.gibst,B.bis-.15,'ALLES!',1500,300,120,'#ffd84a','#ff9a00')})
// 2 · cash desk: items piled on the counter, total runs up, he lays down his last banknotes
add(B.bis-.1,B.von-.1,(c,t,u)=>{const tot=Math.round(1000*E(clamp((t-B.bis)/1.5)))
 cam(c,TS.techShopKind('day'),[1.45,720,900],[1.6,740,910],u,'inside',()=>{shop(c,t,{x:960,y:1290,th:{pose:'point',face:t<B.euro?'talk':'worried',flip:true},items:(t-B.bis+.2)*4.5,disp:eur(tot),spose:'point',cart:[1180,1320],cartFlip:true})
  // banknotes laid on the counter
  for(let i=0;i<Math.floor(clamp((t-B.euro+.2)/.8)*5);i++){c.save();c.translate(760+i*18,TS.KASSE.top-4-i*3);c.rotate(-.1+i*.05);R(c,-60,-14,120,28,'#7fc8ff',4,4);TX(c,'€',0,0,20,'#fff',INK);c.restore()}})})
// 3 · KONTO 1.003 → 3 €, the till spits a metre-long receipt down to the floor
add(B.von-.1,B.und-.1,(c,t,u)=>{const hk=t>B.drei?Math.max(0,1-(t-B.drei)/.45):0,[qx,qy]=shake(t,14*hk);c.translate(qx,qy);c.translate(960,540);c.scale(1+.04*hk,1+.04*hk);c.translate(-960,-540);const len=2200*E(clamp((t-(B.drei-.1))/.9)),val=t<B.n1003?1003:mix(1003,3,E(clamp((t-B.n1003)/(B.drei+.1-B.n1003))))
 cam(c,TS.techShopKind('day'),[1.3,760,930],[1.22,820,960],u,'inside',()=>shop(c,t,{x:960,y:1290,th:{pose:t<B.drei?'phone':'idle',face:t<B.drei?'worried':'shocked',flip:true},items:6,disp:'1.000,00 €',sface:t>B.drei?'surprised':'smile',
  receipt:()=>receipt(c,640-.8*65,TS.KASSE.top-.8*150,600,TS.KASSE.top-10,1400,len,34,t),cart:[1180,1320]}))
 bankPhone(c,1500,560,.95,val,E(clamp((t-B.von+.05)/.3)),t,t-B.drei-.1)
 kwI(c,t,B.drei+.05,B.und-.1,'1.003 € → 3 €',1000,190,96,'#ff6a5a','#c4001a')})
// ================================================================= LENAS KÜCHE
const kh=(y)=>640*KI.kS(y)
function kitchenBase(c,t,o:any={}){if(o.flames!==false)KI.stoveFlames(c,t,o.flames??1);KI.kitchenSteam(c,t,o.steam??1)}
// 4 · Lena (home look) in front of the white chef jacket on the hanger → sparkle → LENA.chef; pull back, «LENAS KÜCHE»
add(B.und-.1,B.feuer-.1,(c,t,u)=>{const sw=B.weisse,on=t>=sw,ly=1300,lx=1180
 cam(c,'studioKitchenNB',[1.55,1220,960],[1.0,1300,880],clamp((t-B.wieder)/(B.feuer-B.wieder)),'inside',()=>{kitchenBase(c,t,{flames:.6,steam:.5})
  const fly=E(clamp((t-(sw-.55))/.5));if(!on)jacket(c,mix(1450,lx,fly),mix(860,ly-.5*kh(ly),fly),mix(1.0,.6,fly),1)
  lena(c,lx,ly,kh(ly),t,on?{pose:t>sw+.4?'wave':'idle',face:'proud'}:{pose:'point',face:t<B.und+.8?'sad':'smile',flip:false},on?'chef':'home')
  sparkle(c,lx,ly-kh(ly)*.6,kh(ly)*.45,(t-sw)/.8)
  const wy=KI.WURST_SPOT[1];wu(c,1420,1320,180*KI.kS(1320),t,{face:on?'happy':'curious',flip:true})},{far:()=>KI.kitchenLights(c,.8)})
 kwI(c,t,B.weisse+.25,B.feuer-.1,'LENAS KÜCHE',1180,860,130,'#ffd84a','#ff9a00')})
// 5 · FEUER — close on the stove, flame burst
add(B.feuer-.1,B.messer-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[2.2,700,880],[2.4,720,870],u,'inside',()=>{kitchenBase(c,t,{flames:1,steam:.6})
  const k=E(clamp((t-B.feuer)/.25))*(1-E(clamp((t-B.messer+.3)/.3)));const [x,y]=KI.POTS[1];for(let n=0;n<8;n++){const dx=(n-3.5)*22,hh=(140+50*sin(t*30+n))*k;c.beginPath();c.moveTo(x+dx-16,y-20);c.quadraticCurveTo(x+dx-10,y-20-hh*.6,x+dx+8*sin(t*30+n),y-20-hh);c.quadraticCurveTo(x+dx+10,y-20-hh*.6,x+dx+16,y-20);c.closePath();c.fillStyle=n%2?'#ffb02a':'#ff6a1a';c.fill()}
  light(c,x,y-120,420,'#ffa04a',.7*k)},{far:()=>KI.kitchenLights(c,.8)})})
// 6 · MESSER — Lena behind the island, fast chops
add(B.messer-.1,B.dampf-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[1.9,1880,930],[2.05,1900,920],u,'inside',()=>{const [x,y]=KI.THOMAS_SPOT;lena(c,x-40,y,kh(y),t,{pose:'point',face:'proud'});KI.islandFront(c,t,(t*2.2)%1)
  for(let k=0;k<5;k++){const p=((t*3+k*.2)%1);O(c,x+90+k*30+p*40,KI.ISLAND.top-40-sin(p*PI)*90,12,9,'#f4e0c8',3)}},{far:()=>KI.kitchenLights(c,.8)})})
// 7 · DAMPF — the big pot, clouds of steam
add(B.dampf-.1,B.sie-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[2.3,620,820],[2.5,610,780],u,'inside',()=>{kitchenBase(c,t,{flames:1,steam:1});const [x,y]=KI.POTS[0];steam(c,x,y-150,140,t*1.6,1);steam(c,x+40,y-160,110,t*1.3+.3,.8)},{far:()=>KI.kitchenLights(c,.8)})})
// 8 · «wie im Film» — Lena flips the pan, food flies, Thomas at the island claps, Wurst watches
add(B.sie-.1,B.zus-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[1.12,1150,880],[1.25,1100,890],u,'inside',()=>{kitchenBase(c,t,{flames:1,steam:.8})
  const [lx,ly]=KI.LENA_SPOT;lena(c,lx,ly,kh(ly),t,{pose:'point',face:'happy',flip:true})
  const fp=clamp((t-B.kocht)/.9);if(fp>0&&fp<1){const [px,py]=KI.POTS[1];for(let k=0;k<6;k++)O(c,px-50+k*20,py-30-sin(fp*PI)*(260+k*20),12,8,k%2?'#5a9a3a':'#e5302a',3)}
  const [tx,ty]=KI.THOMAS_SPOT;thomas(c,tx-200,ty,kh(ty),t,{pose:'wave',face:'surprised'});KI.islandFront(c,t,0)
  wu(c,1300,1330,180*KI.kS(1330),t,{face:'surprised',flip:true})},{far:()=>KI.kitchenLights(c,.8)})})
;(B as any).kocht=W('kocht',58.3)
// 9 · two-shot at the island: Thomas types on the laptop, Lena watches
add(B.zus-.1,B.lenas-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[1.35,1850,980],[1.5,1820,990],u,'inside',()=>{const [tx,ty]=KI.THOMAS_SPOT
  lena(c,1720,ty-10,kh(ty-10),t,{pose:'idle',face:'curious'});thomas(c,2020,ty,kh(ty),t,{pose:'point',face:'talk',flip:true});KI.islandFront(c,t,0)
  laptop(c,1870,KI.ISLAND.top-8,.27,(w,h)=>site(c,w,h,0,t))},{far:()=>KI.kitchenLights(c,.8)})})
// 10 · laptop insert: «LENAS KÜCHE – ZU HAUSE» types in, ONLINE
add(B.lenas-.1,B.nach-.1,(c,t,u)=>{view2(c,'studioKitchenNB',1.6,1850,940,6);lookBg(c,'inside');c.save();c.fillStyle='rgba(30,14,10,.25)';c.fillRect(0,0,1920,1080);c.restore()
 const s=1.45+.08*E(u);laptop(c,980,1040,s,(w,h)=>site(c,w,h,(t-B.lenas)/1.3,t,clamp((t-B.hause-.2)/.4)))})
// 11 · one hour later — waiting… phone on the island pings: first order
add(B.nach-.1,B.dann-.1,(c,t,u)=>{const ping=t>=B.best
 cam(c,'studioKitchenNB',[1.2,1700,940],[1.35,1780,960],u,'inside',()=>{const [tx,ty]=KI.THOMAS_SPOT;kitchenBase(c,t,{flames:.5,steam:.4})
  lena(c,1720,ty-10,kh(ty-10),t,{pose:ping?'wave':'idle',face:ping?'happy':'think'});thomas(c,2020,ty,kh(ty),t,{pose:ping?'point':'idle',face:ping?'surprised':'worried'});KI.islandFront(c,t,0)
  laptop(c,1870,KI.ISLAND.top-8,.27,(w,h)=>site(c,w,h,1,t,1,ping?1:0));phoneFlat(c,tx+200,KI.ISLAND.top-6,.9,ping,t);if(ping)ringWaves(c,tx+200,KI.ISLAND.top-40,1.4,((t-B.best)*1.6)%1)
  const wy=KI.WURST_SPOT[1];wu(c,1380,1340,180*KI.kS(1340),t,{pose:ping?'bark':'idle',face:ping?'bark':'sleepy'})},{far:()=>KI.kitchenLights(c,.8)})
 wallClock(c,1560,250,110,mix(18,19,E(clamp((t-B.stunde)/1.0))),E(clamp((t-B.nach)/.25))*(1-E(clamp((t-B.best+.1)/.25))))
 kwI(c,t,B.stunde+.1,B.best-.1,'1 STUNDE SPÄTER…',1350,980,80,'#ffffff')
 kwI(c,t,B.best,B.dann-.1,'1. BESTELLUNG!',1150,230,110,'#7cf03a','#22b14c')})
// 12 · order phone: 1 → 2 → 3
add(B.dann-.1,B.stadt-.1,(c,t,u)=>{view2(c,'studioKitchenNB',1.15+.1*u,1500,900,5);lookBg(c,'inside');KI.kitchenLights(c,.6)
 const n=t<B.eine2?1:t<B.eine3?2:3,pop=t-(n===1?B.dann-.6:n===2?B.eine2:B.eine3);orderPhone(c,960,560,1.08,n,pop,E(clamp((t-B.dann+.1)/.25)),t)
 ringWaves(c,1240,190,1.2,pop/.8)})
// 13 · the city remembers: wide busy kitchen, slips, bags pile up, Wurst runs
add(B.stadt-.1,B.nacht-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[.95,1250,840],[1.05,1400,860],u,'inside',()=>{kitchenBase(c,t,{flames:1,steam:1})
  const [lx,ly]=KI.LENA_SPOT;lena(c,lx,ly,kh(ly),t,{pose:'point',face:'happy',flip:true})
  const [tx,ty]=KI.THOMAS_SPOT;thomas(c,tx,ty,kh(ty),t,{pose:'wave',face:'laugh'});KI.islandFront(c,t,(t*1.5)%1)
  const nb=Math.min(5,1+Math.floor((t-B.stadt)*2.2));for(let i=0;i<nb;i++)dBag(c,1640+i*52,KI.ISLAND.top-8-(i%2)*4,.62)
  const k=(t*.5)%1,wy=KI.WURST_SPOT[1],wx=mix(900,1500,k<.5?k*2:2-k*2);wu(c,wx,wy,180*KI.kS(wy),t,{pose:'run',face:'happy',flip:k>.5})},{far:()=>KI.kitchenLights(c,.9)})
 for(let i=0;i<4;i++){const p=(t-B.stadt-i*.45)/1.1;if(p>0&&p<1){c.save();c.globalAlpha=1-p;TX(c,'+1',1500+i*90,520-p*120,64,'#7cf03a',INK,'900 italic ');c.restore()}}})
// ================================================================= FIRST NIGHT
// 14 · Lena cooks until 3 a.m. — clock spins to 3:00
add(B.nacht-.1,B.spuelst-.1,(c,t,u)=>{const hh=mix(22,27,E(clamp((t-B.nacht)/(B.dreiU+.2-B.nacht))))
 cam(c,'studioKitchenNB',[1.05,1200,880],[1.25,1050,900],u,'evening',()=>{kitchenBase(c,t,{flames:1,steam:1})
  const [lx,ly]=KI.LENA_SPOT;lena(c,lx,ly,kh(ly),t,{pose:'point',face:t<B.dreiU?'happy':'proud',flip:true})
  const [tx,ty]=KI.THOMAS_SPOT;thomas(c,tx,ty,kh(ty),t,{pose:'idle',face:'smile'});KI.islandFront(c,t,(t*1.2)%1);for(let i=0;i<4;i++)dBag(c,1660+i*52,KI.ISLAND.top-8,.62)},{far:()=>KI.kitchenLights(c,1.1)})
 wallClock(c,1300,250,120,hh,E(clamp((t-B.nacht)/.3)));kwI(c,t,B.dreiU,B.spuelst-.1,'3:00',1300,480,120,'#ffd84a','#ff9a00')})
// 15 · «Du spülst» — washing-up tub, foam
add(B.spuelst-.1,B.redet-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[1.75,1880,940],[1.9,1890,950],u,'evening',()=>{const [tx,ty]=KI.THOMAS_SPOT;thomas(c,tx-90,ty,kh(ty),t,{pose:'point',face:'neutral'});KI.islandFront(c,t,0);washTub(c,tx+130,KI.ISLAND.top-4,t,1)},{far:()=>KI.kitchenLights(c,1.1)})})
// 16 · they talk about the old days, both laugh, Wurst asleep (warm light)
add(B.redet-.1,B.nur-.1,(c,t,u)=>{const laugh=t>=B.frueher
 cam(c,'studioKitchenNB',[1.3,1760,960],[1.5,1820,975],u,'evening',()=>{const [tx,ty]=KI.THOMAS_SPOT
  lena(c,1720,ty-10,kh(ty-10),t,{pose:'idle',face:laugh?'laugh':'talk',flip:false});thomas(c,2020,ty,kh(ty),t,{pose:'idle',face:laugh?'laugh':'curious',flip:true});KI.islandFront(c,t,0);washTub(c,2150,KI.ISLAND.top-4,t,.6)
  light(c,tx-120,ty-kh(ty)*.7,520,'#ffb860',.35)
  const wy=1350;wu(c,1420,wy,180*KI.kS(wy),t,{face:'sleepy'});for(let k=0;k<3;k++){const p=((t*.5+k/3)%1);c.save();c.globalAlpha=1-p;TX(c,'z',1420+p*60+k*10,wy-150-p*110,30+k*8,'#ffffff',INK);c.restore()}},{far:()=>KI.kitchenLights(c,1.3)})})
// ================================================================= NO CAR → FELIX
// 17 · in front of Haus 12: bags at his feet, the parking gap is empty — «KEIN AUTO»
add(B.nur-.1,B.also-.1,(c,t,u)=>{cam(c,HF.facadeKind('day'),[2.2,1280,1165],[2.45,1300,1190],u,'test',()=>{const [dx,dy]=HF.DOORSTEP,y=1250,h=560*HF.fcS(y)
  for(let i=0;i<6;i++)dBag(c,1150+(i%3)*30,y-(i>2?38:0),.25)
  thomas(c,1250,y,h,t,{pose:t>B.auto?'shrug':'idle',face:t>B.auto?'worried':'neutral'})
  // dashed ghost of a car in the gap
  c.save();c.setLineDash([18,14]);c.lineWidth=6;c.strokeStyle='#ffffffcc';c.beginPath();c.roundRect(1350,1270,300,90,20);c.stroke();c.beginPath();c.moveTo(1400,1270);c.lineTo(1440,1220);c.lineTo(1560,1220);c.lineTo(1600,1270);c.stroke();c.restore()},{facade:1})
 kwI(c,t,B.auto,B.also-.1,'KEIN AUTO',1250,240,120,'#ff6a5a','#c4001a')})
// stairwell helpers: Felix's door 1 open, Felix in it
const D1=ST.DOORS[1],sh=(y)=>560*ST.stS(y)
function felixDoor(c,t,open,fpose,inn=1){const {x0,x1,top,base}=D1,w=x1-x0
 if(open>0){R(c,x0+6,top+6,w-12,base-top-6,'#3a2a20',0);light(c,(x0+x1)/2,(top+base)/2,260,'#ffcf7a',.25*open)
  if(inn>0){const fy=base+2;fel(c,(x0+x1)/2+10,fy,sh(fy)*1.02,t,fpose)}
  // door leaf swung into the flat (narrow, hinge right)
  const lw=w*(1-.8*open);R(c,x1-lw,top+4,lw,base-top-4,'#7a4a2a',6)}}
// 18 · knocks at Felix's door
add(B.also-.1,B.leihst-.1,(c,t,u)=>{const walk=E(clamp((t-B.also+.1)/.6)),x=mix(1150,900,walk),y=1200,open=E(clamp((t-B.felixW-.1)/.4))
 cam(c,ST.stairsKind('day'),[1.1,1050,880],[1.25,950,900],u,'inside',()=>{felixDoor(c,t,open,'smile');thomas(c,x,y,sh(y),t,{pose:walk<1?'walk':'point',face:'neutral',flip:true})
  knock(c,D1.x1-30,860,(t-B.klopf)/.35);knock(c,D1.x1-30,880,(t-B.klopf-.4)/.35);ST.stairsLights(c,1,1)})})
// 19 · «Leihst du mir dein Fahrrad?» — he points at the red bike by the mailboxes
add(B.leihst-.1,B.grinst-.1,(c,t,u)=>{cam(c,ST.stairsKind('day'),[1.5,760,860],[1.6,720,870],u,'inside',()=>{felixDoor(c,t,1,'idle');thomas(c,900,1200,sh(1200),t,{pose:'point',face:'talk',flip:true});ST.stairsLights(c,1,1)})})
// 20 · Felix grins (close)
add(B.grinst-.1,B.dubist-.1,(c,t,u)=>{const fy=D1.base+2,fh=sh(fy)*1.02
 cam(c,ST.stairsKind('day'),[2.6,690,fy-fh*.72],[2.85,690,fy-fh*.74],u,'inside',()=>{felixDoor(c,t,1,'smile');ST.stairsLights(c,1,1)})})
// 21 · «Du bist irgendwie nett geworden.» — Felix talks, Thomas smiles proudly
add(B.dubist-.1,B.klar-.1,(c,t,u)=>{cam(c,ST.stairsKind('day'),[1.55,820,870],[1.45,840,880],u,'inside',()=>{felixDoor(c,t,1,'talk');thomas(c,930,1200,sh(1200),t,{pose:'idle',face:'proud',flip:true});ST.stairsLights(c,1,1)})})
// 22 · «Klar, hier.» — a tiny KIDS' bike rolls out of Felix's door (bell!), Thomas stares at it
add(B.klar-.1,B.q-.1,(c,t,u)=>{const roll=E(clamp((t-B.hier+.15)/.55)),by=1210,bx=mix(640,1060,roll),s=sh(by)/640*1.25
 cam(c,ST.stairsKind('day'),[1.35,900,880],[1.55,960,900],u,'inside',()=>{felixDoor(c,t,1,t<B.hier?'talk':'smile');thomas(c,1230,1190,sh(1190),t,{pose:'idle',face:roll<.9?'surprised':'shocked',flip:true})
  shadow(c,bx,by,180*s);kidsBike(c,bx,by,s,t,{spin:roll*8,ring:clamp((t-B.hier-.3)/.6)});ST.stairsLights(c,1,1)})})
// ================================================================= QUESTION 1
// 23 · he rides off anyway: Thomas on the kids' bike past Haus 12, Wurst in the basket, slow push-in; question card; 1 s music pause keeps moving
add(B.q-.1,B.t1,(c,t,u)=>{const x=mix(900,1650,clamp((t-B.q+.1)/4.2)),y=HF.LANE_ROAD+40,s=560*HF.fcS(y)/640*1.15
 cam(c,HF.facadeKind('day'),[2.3,x+60,1252],[2.45,x+120,1262],u,'test',()=>{kidRider(c,x,y,s,t,{face:'grin',ring:((t-B.q)*.9)%1})},{facade:1,lin:1})
 qBig(c,t,B.q+.05,B.t1+.5,'Würdest du alles, was du hast,','in den Traum eines anderen stecken?')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:46.2,t1:91.3,draw}
