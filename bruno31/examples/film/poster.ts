import {bruno,wurst} from './actors'
import {town} from './town'
import {interior} from './interior'
import {granny} from './friends'
export function poster(c,i){
c.lineJoin='round';c.lineCap='round'
c.save();c.translate(-180,-160)
for(let j of [0,1]){c.filter='none';i===3?interior(c,'bakery',j):town(c,i===2?'vet':'square',j)}
c.restore()
let g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#070723fa');g.addColorStop(.42,'#171645b0');g.addColorStop(.75,'#2a0d4c7a');g.addColorStop(1,'#0e051cf0')
c.fillStyle=g;c.fillRect(0,0,1080,1920)
function title(s,x,y,size,color,limit=960){
 c.font='900 '+size+'px Montserrat';c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=34;c.strokeStyle='#12091d';c.strokeText(s,x,y+12,limit)
 c.lineWidth=26;c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.strokeStyle=color;c.lineWidth=4;c.strokeText(s,x,y,limit)}
function tab(x,y,num,r){
 c.save();c.translate(x,y);c.rotate(r);c.shadowColor='#ff2820';c.shadowBlur=82;c.fillStyle='#ff1026';c.strokeStyle='#64061b';c.lineWidth=18
 c.beginPath();c.roundRect(-375,-113,750,226,48);c.fill();c.stroke();c.shadowBlur=0;c.beginPath();c.roundRect(-356,-94,712,188,30);c.strokeStyle='#ffc294';c.lineWidth=8;c.stroke()
 title('LÜGE '+num,0,8,157,'white',641);c.restore()}
if(i===1){
 title('JEDE LÜGE',540,216,175,'#fff');title('SICHTBAR!',540,411,173,'#ffde20')
 bruno(c,504,2565,1670,3.8,{pose:'panic',face:'shocked',tilt:-.03});tab(538,689,'10',-.1)
 wurst(c,670,1870,350,2.1,{flip:true,face:'sulky'})
}else if(i===2){
 title('SIE HAT',540,214,188,'white');title('GELOGEN?!',540,420,173,'#ffe71d')
 bruno(c,285,1870,1350,4.2,{face:'panic',pose:'point',tilt:-.015})
 wurst(c,648,1756,409,1.1,{flip:true,face:'sly'})
 tab(682,1217,'1',.087)
}else{
 title('FRISCH VON',540,225,164,'#fff');title('HEUTE?',540,438,225,'#ffe11c')
 granny(c,696,1999,1070,1.65,'smile')
 bruno(c,286,2070,1230,3.1,{pose:'idle',face:'stunned',tilt:-.05})
 tab(630,714,'16',.085)
}
}
