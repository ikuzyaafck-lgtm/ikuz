import {bruno} from './actors'
import {felix} from './friends'
import {bird,sign} from './stage'
import {cafe} from './cafe'
import {city} from './city'
export function poster(c,i){
c.lineJoin='round';c.lineCap='round'
c.save();c.translate(-180,-160)
for(let j of [0,1]){i===2?city(c,'glass',j):cafe(c,i===1?'cafe':'lane',j)}
c.restore()
let g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#070723fa');g.addColorStop(.42,'#171645b0');g.addColorStop(.75,'#2a0d4c7a');g.addColorStop(1,'#0e051cf0')
c.fillStyle=g;c.fillRect(0,0,1080,1920)
function title(s,x,y,size,color,limit=960){
 c.font='900 '+size+'px Montserrat';c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=34;c.strokeStyle='#12091d';c.strokeText(s,x,y+12,limit)
 c.lineWidth=26;c.strokeText(s,x,y,limit);c.fillStyle=color;c.fillText(s,x,y,limit);c.strokeStyle=color;c.lineWidth=4;c.strokeText(s,x,y,limit)}
let yellow='#ffda22'
if(i===1){
 title('DEINE GRÖSSTE',540,223,135,'#fff')
 title('GEFAHR?',540,423,202,yellow)
 bruno(c,384,2520,1900,1,{face:'shocked',tilt:-.06})
 bird(c,751,1689,1.9,1,1)
}else if(i===2){
 title('DEIN BESTER',540,220,147,'#fff')
 title('KUMPEL?!',540,409,187,yellow)
 bruno(c,365,2256,1416,1,{face:'panic'})
 felix(c,831,1977,1077,2,'smile')
 sign(c,345,680,'FELIX',1.22)
}else{
 title('WARUM',540,240,197,'#fff')
 title('DIESE TAUBE?',540,452,160,yellow)
 bruno(c,753,2064,1443,1,{face:'stunned',tilt:.04})
 bird(c,437,1643,2.38,1,1,false)
}
}
