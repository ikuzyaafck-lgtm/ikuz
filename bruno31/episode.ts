import {bruno,wurst} from './core/actors'
import {felix} from './core/friends'
import {world,shadow,subtitle,text} from './core/style'
export const frames=120
// Визуальный тест без голоса. Для нового выпуска замени раскадровку.
export function paint(c,t,wide){
 const W=wide?1920:1080,H=wide?1080:1920
 const evening=t>=2,p=(t%2)/2,d=evening?1:-1
 c.save();c.lineJoin='round';c.lineCap='round'
 const front=world(c,evening?'cafe':'square',wide,p,d,evening?5:1)
 c.save();c.translate(W/2-24*d*(p-.5),H*.6);let s=1+.06*(p-.5);c.scale(s,s);c.translate(-W/2,-H*.6)
 const foot=wide?973:1680,h=wide?810:1010
 const x=wide?600:282,y=wide?1315:802
 shadow(c,x,foot,h*.31);shadow(c,y,foot,h*.34)
 bruno(c,x,foot,h,t,{pose:evening?'shrug':'wave',face:evening?'shocked':'grin'})
 felix(c,y,foot,h*.96,t,evening?'shock':'talk')
 const wx=wide?945:541,wy=foot+(wide?30:82),wh=wide?211:195
 shadow(c,wx,wy,wh);wurst(c,wx,wy,wh,t,{face:evening?'sulky':'happy',flip:true,pose:'idle'})
 c.restore();front()
 if(wide&&evening)text(c,'KARTOFFEL?!',960,112,92,'#ffde25',16)
 if(!wide&&evening)subtitle(c,t,[{start:2,end:4,list:[{word:'Eine',a:2,b:2.7},{word:'Kartoffel?!',a:2.7,b:4}]}],1320)
 c.restore()
}
