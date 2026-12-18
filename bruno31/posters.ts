import {bruno} from './core/actors'
import {felix,granny} from './core/friends'
import {rich,oma} from './core/special'
import {cafe} from './core/cafe'
import {outdoor} from './core/outdoor'
import {town} from './core/town'
import {cash} from './S'
import {fee,spud} from './K'
import {bird,sign} from './G'
export function poster(c,k,i){
 c.lineJoin='round';c.lineCap='round'
 c.save();c.translate(-180,-160)
 for(let j=0;j<2;j++)(i===1?outdoor:i===2?cafe:town)(c,i===1?'night':i===2?'lane':'square',j)
 c.restore()
 const y='#ffe32a',w='#fff',red='#ff3734',dark='#0e0a21'
 const g=c.createLinearGradient(0,0,0,1920)
 g.addColorStop(0,'#0e051fff');g.addColorStop(.31,'#15133cd9');g.addColorStop(.77,'#0c093555');g.addColorStop(1,'#0e041dff')
 c.fillStyle=g;c.fillRect(0,0,1080,1920)
 let glow=c.createRadialGradient(518,1133,24,518,1133,740);glow.addColorStop(0,k==='G'?'#ff3035ff':k==='K'?'#ff971bfa':'#17e6b4ff');glow.addColorStop(1,'#35195000');c.fillStyle=glow;c.fillRect(0,340,1080,1580)
 function title(s,x,Y,n,col=w,lim=962){
 c.save();c.font='900 '+n+'px Montserrat';c.textBaseline='middle';c.textAlign='center'
 c.strokeStyle=dark;c.lineWidth=n*.175;c.strokeText(s,x,Y+10,lim);c.strokeText(s,x,Y,lim);c.fillStyle=col;c.fillText(s,x,Y,lim);c.lineWidth=n*.024;c.strokeStyle=col;c.strokeText(s,x,Y,lim);c.restore()}
 function top(a,b){title(a,540,217,165);title(b,540,415,187,y)}
 function B(x,Y,h,e){bruno(c,x,Y,h,.5,{face:e})}
 function card(x,Y,s,color){c.save();c.translate(x,Y);c.rotate(-.07);c.fillStyle=color;c.strokeStyle=dark;c.lineWidth=15;c.beginPath();c.roundRect(-264,-81,528,162,28);c.fill();c.stroke();title(s,0,0,102,w,460);c.restore()}
 function arrow(x,Y,r){
 c.save();c.translate(x,Y);c.rotate(r);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(95,-210,303,-170);c.lineTo(288,-231);c.lineTo(431,-103);c.lineTo(252,-55);c.lineTo(287,-106);c.quadraticCurveTo(120,-146,0,0);c.closePath();c.strokeStyle=dark;c.lineWidth=32;c.stroke();c.strokeStyle=w;c.lineWidth=17;c.stroke();c.fillStyle='#ff2624';c.fill();c.restore()}
 if(k==='S'){
 if(i===1){top('1 SCHRITT','1 EURO?!');B(358,2266,1525,'shocked')
 c.save();c.translate(804,1192);c.rotate(.1);c.fillStyle=dark;c.beginPath();c.roundRect(-227,-404,454,808,62);c.fill();c.fillStyle='#f8ffe9';c.beginPath();c.roundRect(-205,-382,410,764,46);c.fill()
 title('HEUTE',0,-232,62,y,345);title('8.437',0,-90,105,w,353);title('SCHRITTE',0,1,55,w,328);title('8.437 €',0,209,94,'#56ff93',355);c.restore()
 }else if(i===2){top('DEIN HUND','IST REICH?!');B(397,2180,1460,'panic');rich(c,529,1711,472,1);cash(c,754,685,'??? €',1.14)}
 else {top('20.000 €','AM TAG?!');B(736,2220,1440,'stunned');oma(c,302,1817,1065,.28);cash(c,325,643,20000,.96)}
 }else if(k==='G'){
 if(i===1){top('DEIN BESTER','FEIND?!');felix(c,785,2004,1215,3,'smile');B(319,2272,1415,'scared');sign(c,321,710,'FELIX',1.02);arrow(527,844,.19)}
 else if(i===2){top('WER IST','GEFÄHRLICH?');c.save();c.filter='brightness(0%)';felix(c,765,2100,1434,3,'smile');c.restore();title('?',792,1038,304,y);B(303,2185,1319,'shocked');sign(c,321,736,'???',1)}
 else{top('ANGST VOR','EINER TAUBE?!');B(717,2172,1455,'panic');bird(c,318,1615,1.9,1,0,true);sign(c,314,678,'TAUBE',1.04)}
 }else{
 if(i===1){top('1 € PRO','FLUCH?!');B(537,2672,1912,'shocked');card(532,1398,'#@!%','black');fee(c,528,651,47,1.25)}
 else if(i===2){top('OMA IST','PLEITE?!');B(779,2227,1378,'shocked');granny(c,300,2117,1273,1,'smile');fee(c,510,671,1847,1.28)}
 else{top('FLUCHEN','KOSTET?!');felix(c,772,2108,1319,3,'shock');B(323,2144,1275,'stunned');fee(c,750,654,3,1.1);card(312,1310,'#@!%','black');spud(c,716,1465,1.45,.31)}
 }
}
