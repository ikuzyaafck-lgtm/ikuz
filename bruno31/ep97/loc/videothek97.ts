// videothek97 — 90s video rental store: violet walls, pink neon, VHS walls, blue carpet. (segment O)
import {registerLoc,LW,LH} from '../kit'
const COL=['#ff4f7a','#3ad0ff','#ffe14d','#7cdd59','#c33ad2','#ff8a3d','#fff','#2a2a3a','#e5484d','#4f6dff']
// a fictional VHS cover (front), w×h at x,y; k picks the colour/motif
export function vhsCover(P,x,y,w,h,k){
 const {r,o,p,txt}=P,a=COL[k%COL.length],b=COL[(k*3+2)%COL.length]
 r(x,y,w,h,P.grad(x,y,x,y+h,a,b),5,4)
 const m=k%4
 if(m===0)o(x+w/2,y+h*.45,w*.28,w*.28,'#fff4c2',4)
 if(m===1)p('#211424',0,x+w*.1,y+h*.75,x+w*.35,y+h*.35,x+w*.55,y+h*.6,x+w*.75,y+h*.3,x+w*.9,y+h*.75)
 if(m===2){o(x+w*.5,y+h*.42,w*.2,w*.24,'#ffd0a8',4);r(x+w*.3,y+h*.6,w*.4,h*.22,'#211424',4,6)}
 if(m===3)txt('★',x+w/2,y+h*.45,w*.6,'#fff')
 r(x+w*.08,y+h*.08,w*.84,h*.12,'#211424',0,3);r(x,y+h*.82,w,h*.18,'#ffffff55',0)
}
const spines=(P,x0,y0,n,h,w=30)=>{for(let i=0;i<n;i++){const k=(i*7+x0)%10;P.r(x0+i*w,y0,w-4,h,COL[k],4,3);P.r(x0+i*w+4,y0+h*.3,w-12,h*.25,'#ffffffaa',0)}}
// counter in front of the clerk (drawn by the scene inside v.mid, after the clerk)
export function counter(P,x=1900){
 const {r,o,txt,line}=P
 r(x,1040,560,380,P.grad(0,1040,0,1420,'#ff5aa0','#b83a86'),7,10)
 r(x-20,1010,600,46,'#ffd34f',7,10)
 for(let i=0;i<5;i++)line('#ffffff55',6,x+40+i*110,1090,x+20+i*110,1390)
 r(x+30,930,170,90,'#3a3550',6,8);r(x+50,945,120,40,'#9fe870',5,4);txt('0,00',x+110,966,26,'#1d2a12',0)   // register
 for(let i=0;i<4;i++)r(x+380,990-i*26,150,24,COL[(i*3)%10],5,3)                                            // stack of returned tapes
}
registerLoc('videothek97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1150,'#33245e','#5a3a8a','#7a4a8e'),0)
  // ceiling strip lights
  for(let i=0;i<5;i++){r(120+i*520,300,320,30,'#fff6d8',5,10);glow(280+i*520,330,260,'#fff3c066')}
  // neon VIDEOTHEK sign (low enough to be in the wide shot)
  r(840,370,920,150,'#1c1236',7,24);glow(1300,445,560,'#ff4fb455')
  c.save();c.shadowColor='#ff5fc8';c.shadowBlur=40;txt('VIDEOTHEK',1300,447,110,'#ffd2f0','#ff3fa8');c.restore()
  // category boards + back wall shelves full of spines
  const cats=[['ACTION','#e5484d'],['KOMÖDIE','#ffcf3f'],['NEU!','#7cdd59'],['KINDER','#3ad0ff'],['GRUSEL','#c33ad2']]
  cats.forEach(([s,f],i)=>{const x=40+i*510;if(i!==2){r(x+60,540,380,60,f,6,10);txt(s,x+250,571,40,'#fff')}
   r(x,615,500,535,'#6b3f2a',7,6)
   for(let k=0;k<4;k++){r(x+14,625+k*130,472,122,'#3e2318',0);spines(P,x+20,636+k*130,15,108);r(x,740+k*130,500,14,'#8f5a36',4)}})
  // carpet
  r(-20,1150,LW+40,400,grad(0,1150,0,LH,'#2f5fa8','#3f78c8'),6)
  for(let i=0;i<140;i++){const x=P.rnd()*LW,y=1170+P.rnd()*330;o(x,y,10,5,['#ffe14d','#ff4f7a','#7cf0ff'][i%3],0)}
  p('#fff6d822',0,300,60,700,60,1100,1500,0,1500)                        // light shaft from ceiling
 }
 if(j===1){
  r(-20,1420,LW+40,120,'#3f78c8',0)                                       // floor continues under the near edge (wide shots)
  // two freestanding islands with front-facing covers (left + centre-right), stools, cardboard standee
  const isl=(x0,w)=>{r(x0,760,w,560,'#7a4630',7,10);r(x0-14,740,w+28,30,'#a5653e',6,8)
   for(let row=0;row<3;row++)for(let k=0;k<Math.floor((w-30)/118);k++)vhsCover(P,x0+22+k*118,790+row*170,100,150,k*5+row*3+x0/10|0)
   r(x0,1300,w,24,'#4a2a1c',5)}
  isl(60,720);isl(1460,560)
  // standee (fictional movie "DINO-COP")
  r(1060,700,260,620,'#ffcf3f',7,12);o(1190,860,90,90,'#7cdd59',6);o(1160,840,14,14,'#211424',0);r(1100,980,180,240,'#3a7bd5',6,16);txt('DINO',1190,1250,46,'#e5484d');txt('COP',1190,1295,40,'#211424',0)
 }
 if(j===2){
  for(const x of [-40,LW-130]){r(x,1180,170,420,'#3a2a5a',7,12);o(x+85,1180,110,40,'#ff4f7a',6)}
 }
})
