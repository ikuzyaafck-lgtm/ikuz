import {bruno} from './actors'
import {felix,granny} from './friends'
import {fee,spud} from './stage'
import {cafe} from './cafe'
import {outdoor} from './outdoor'
export function poster(c,i){
c.lineJoin='round';c.lineCap='round'
c.save();c.translate(-180,-160)
for(let j of [0,1]){i===2?outdoor(c,'night',j):cafe(c,i===1?'cafe':'lane',j)}
c.restore()
let g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#070723fa');g.addColorStop(.42,'#171645b0');g.addColorStop(.75,'#2a0d4c7a');g.addColorStop(1,'#0e051cf0')
c.fillStyle=g;c.fillRect(0,0,1080,1920)
function title(s,x,y,size,color,limit=960){
 c.font='900 '+size+'px Montserrat';c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=34;c.strokeStyle='#12091d';c.strokeText(s,x,y+12,limit)
 c.lineWidth=26;c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.strokeStyle=color;c.lineWidth=4;c.strokeText(s,x,y,limit)}
if(i===1){
 title('1 € PRO',540,234,217,'#fff')
 title('FLUCH?!',540,466,220,'#ffde25')
 bruno(c,504,2614,1711,1,{face:'shocked',pose:'panic'})
 fee(c,540,721,86,1.31)
}else if(i===2){
 title('KARTOFFEL!',540,288,158,'#ffda0d')
 bruno(c,741,2251,1304,1,{face:'stunned'})
 felix(c,314,2221,1399,2,'shock')
 fee(c,319,651,3,1.13)
 spud(c,784,682,1.39,.4)
 spud(c,438,1580,1.89,-.42)
}else{
 title('OMA IST',540,224,177,'#fff')
 title('PLEITE!',540,427,205,'#ffe337')
 bruno(c,767,2119,1277,.3,{face:'scared'})
 granny(c,307,2162,1274,.5,'smile')
 fee(c,515,675,1847,1.34)
}
}
