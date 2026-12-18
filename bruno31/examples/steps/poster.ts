import {bruno} from './actors'
import {felix} from './friends'
import {rich,washer,oma} from './special'
import {cash} from './stage'
import {outdoor} from './outdoor'
import {shop} from './shop'
import {sets} from './sets'
export function poster(c,i){
c.lineJoin='round';c.lineCap='round'
c.save();c.translate(-180,-160)
for(let j of [0,1]){c.filter='none';i===3?sets(c,'laundry',j):i===2?shop(c,'street',j):outdoor(c,'night',j)}
c.restore()
let g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#070723fa');g.addColorStop(.42,'#171645b0');g.addColorStop(.75,'#2a0d4c7a');g.addColorStop(1,'#0e051cf0')
c.fillStyle=g;c.fillRect(0,0,1080,1920)
function title(s,x,y,size,color,limit=960){
 c.font='900 '+size+'px Montserrat';c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=34;c.strokeStyle='#12091d';c.strokeText(s,x,y+12,limit)
 c.lineWidth=26;c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.strokeStyle=color;c.lineWidth=4;c.strokeText(s,x,y,limit)}
function coin(x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='#ffad05';c.shadowBlur=23
 for(let [rd,col] of [[r,'#e68809'],[r*.88,'#fff37c'],[r*.75,'#ffb609']] as any){c.beginPath();c.arc(0,0,rd,0,Math.PI*2);c.fillStyle=col;c.fill();c.shadowBlur=0}
 c.fillStyle='#fffa92';c.font='900 '+r*1.38+'px Montserrat';c.textAlign='center';c.textBaseline='middle';c.fillText('€',0,r*.06);c.restore()}
if(i===1){
 title('1 EURO',540,218,237,'#ffdf23');title('PRO SCHRITT?!',540,446,151,'#fff')
 for(let j=0;j<12;j++)coin(40+971*(j%2)+Math.sin(j*3.2)*228,640+j*115,48+(j%4)*19,Math.sin(j)*.58)
 bruno(c,504,2320,1470,3.8,{pose:'panic',face:'shocked',tilt:-.03})
 cash(c,540,684,20000,1.4)
 rich(c,629,1841,391,2.4,'idle')
}else if(i===2){
 title('MEIN HUND',540,201,156,'white');title('IST REICH!',540,407,172,'#ffdf19')
 bruno(c,331,1844,1270,4.2,{face:'panic',pose:'point',tilt:-.015})
 for(let j=0;j<25;j++)coin(21+((j*241)%1070),1884-144*Math.abs(Math.sin(j*6.92)),34+20*(j%3),j)
 rich(c,596,1667,425,1.1,'idle')
 cash(c,667,1132,80000,1.08)
}else{
 title('GELD OHNE',540,200,165,'white');title('LAUFEN?',540,400,202,'#ffe11c')
 felix(c,712,1471,965,1.65,'ride')
 washer(c,684,2065,742,3.4,.4)
 bruno(c,266,1970,1120,3.1,{pose:'idle',face:'stunned',tilt:-.05})
 cash(c,565,1500,'−649 €',1.52,1,true)
}
}
