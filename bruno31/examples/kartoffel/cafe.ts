// The terrace overlooks a town square. Lane view looks back towards the cafe.
export function cafe(c:any,kind:string,layer:number) {
 const lane=kind==='lane',ink='#21152b',cream='#ffeeaf',sky=lane?'#4b3978':'#293575'
 let seed=73+layer+Number(lane)*243
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
 function paint(f:any,w=0,s=ink){if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
 function path(a:number[],f:any,w=0,s=ink){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f)c.closePath();paint(f,w,s)}
 const line=(a:number[],w=4,s=ink)=>path(a,null,w,s)
 function rect(x,y,w,h,f:any,b=0,t=0,k=ink){c.beginPath();if(t)c.roundRect(x,y,w,h,t);else c.rect(x,y,w,h);paint(f,b,k)}
 function oval(x,y,w,h,f:any,b=0,k=ink){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(f,b,k)}
 function grad(y,h,...colors:string[]){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)}
 function at(x,y,s,fn,dx=1,shear=0){c.save();c.translate(x,y);c.transform(s*dx,s*shear,0,s,0,0);fn();c.restore()}
 c.save();c.lineCap=c.lineJoin='round'
 function planter(x,y,s){
  at(x,y,s,()=>{
   path([-78,0,78,0,64,50,-64,50],'#a3423b',5);rect(-88,-5,176,19,'#ec905b',5,4)
   for(let i=0;i<14;i++){let x=i*12-78,y=-rand()*24;oval(x,y,20,16,'#184743',2);oval(x-3,y-9,15,12,'#587a44');if(i%3===0)oval(x,-2,7,23,'#62a03a',2)
    if(i%2){let col=rand()<.6?'#ff5257':'#ffc87c';for(let j=0;j<5;j++)oval(x+11*Math.cos(j*1.257),y-13+11*Math.sin(j*1.257),8,8,col);oval(x,y-13,6,6,cream)}
   }
  })
 }
 function pane(x,y,s,flowers=false){
  at(x,y,s,()=>{let on=rand()<.73
   rect(-61,-85,122,187,'#efb578',5,5)
   rect(-49,-73,98,160,on?grad(-73,160,'#ed774c','#ffd472','#fff2ad'):grad(-73,160,'#203148','#646289'),5)
   path([-48,-72,48,-72,48,-53,-31,-53,-31,85,-48,85],'#35203266')
   path([-44,31,44,-58,44,-22,-44,67],'#fff4d743')
   line([0,-71,0,84],7,'#65344c');line([-49,-20,49,-20],6,'#65344c')
   rect(-70,88,140,14,'#ffc586',4)
   if(on)glow(0,16,131,'#ffb03f47')
   if(flowers)planter(0,80,.81)
  })
 }
 function facade(x,y,s,clr,slant=0){
  at(x,y,s,()=>{
   rect(-148,-870,296,870,grad(-860,860,clr,'#944760'),6)
   path([-148,-867,0,-1090,148,-867],clr,7)
   rect(56,-1015,42,137,'#a45551',5);rect(48,-1023,58,18,'#783c47',5)
   line([-171,-860,0,-1103,171,-860],28,ink);line([-171,-863,0,-1106,171,-863],16,'#a84653')
   line([-171,-871,0,-1114,171,-871],4,'#ff9b60')
   for(let y of [-848,-620,-386,-217]){rect(-154,y,308,15,'#472443',4);line([-154,y,154,y],3,'#ffb773')}
   for(let xx of [-141,0,141])line([xx,-846,xx,-215],12,'#49253f')
   line([-133,-608,-12,-397],7,'#572741');line([133,-608,12,-397],7,'#572741')
   pane(0,-930,.48)
   for(let j of [-740,-508,-314])for(let i of [-69,69])pane(i,j,j===-314?.66:.8,rand()<.36)
   rect(-140,-200,280,189,'#2f2540',5)
   for(let i of [-88,0,88]){rect(i-37,-174,74,146,grad(-174,146,'#e56b40','#ffe480'),4,5);path([i-37,-30,i+37,-30,i+37,-86,i+12,-63,i-13,-91,i-37,-55],'#7a344d')}
   for(let j=0;j<10;j++){let col=j%2?'#ee5350':'#ffd89c';rect(-166+j*33,-213,33,65,col,3,7)}
   glow(0,-113,192,'#fe873670')
  },1,slant)
 }
 function clocktower(x,y,s){
  at(x,y,s,()=>{
   rect(-122,-915,244,915,'#b77158',6);rect(-122,-915,55,915,'#75445c')
   for(let y of [-936,-694,-473,-223])rect(-147,y,294,36,'#df9f78',6)
   path([-158,-942,-70,-1051,0,-1288,70,-1051,158,-942],'#263754',7)
   path([0,-1288,70,-1051,158,-942,55,-942],'#437483',5)
   line([0,-1310,0,-1378],5);oval(0,-1298,15,15,'#f8bc4e',5)
   path([2,-1374,92,-1367,60,-1349,91,-1331,2,-1338],'#f04c43',4)
   glow(0,-805,170,'#ffb33266');oval(0,-807,91,91,'#ffc162',6);oval(0,-807,79,79,'#fffacc',4)
   for(let i=0;i<12;i++){let a=i*Math.PI/6;line([58*Math.cos(a),-807+58*Math.sin(a),71*Math.cos(a),-807+71*Math.sin(a)],4)}
   line([-45,-829,0,-807,21,-859],8);oval(0,-807,8,8,'#a03742')
   for(let i of [-56,56])pane(i,-575,.65)
  })
 }
 function light(x,y,s){
  at(x,y,s,()=>{
   rect(-8,-316,16,316,'#172635',5);rect(-26,-55,52,55,'#263947',5,8)
   path([-31,-315,31,-315,48,-432,-48,-432],grad(-432,118,'#fff696','#ffb04e'),7)
   path([-58,-430,0,-486,58,-430],'#304451',6);line([0,-427,0,-319],5)
   oval(0,-486,9,13,'#c49953',5);glow(0,-374,187,'#ff9c36b0');glow(0,-375,94,'#fffca4b0')
  })
 }
 function road(){
  const y0=lane?1085:1200
  rect(0,y0,1440,2240-y0,grad(y0,2240-y0,'#a9666b','#594270','#362c52'))
  let y=y0,h=8
  for(let k=0;k<34&&y<2240;k++){
   let w=h*2.9
   for(let i=0;i<1440+w;i+=w){let x=i-w*(k%2)/2
    rect(x+1,y+1,w-2,h-2,['#bd8da13d','#31284650','#817aba44','#f1ad8640'][Math.floor(rand()*4)],1.8,h*.27,'#2720378c')}
   y+=h;h*=1.162
  }
  for(let [xx,col] of [[85,'#ffbe53'],[370,'#ff8b38'],[683,'#ffc389'],[960,'#7c94ff'],[1251,'#ff7635']]){
   for(let i=0;i<121;i++){let q=rand(),x=xx+(rand()-.5)*(77+185*q),y=y0+44+q*954
    oval(x,y,rand()*(31+q*51),2+rand()*3,col+(i%3?'25':'50'))}
  }
 }
 if(!layer){
  rect(0,0,1440,2240,grad(0,1220,'#161c48',sky,'#bf5c82','#ffb873'))
  for(let i=0;i<117;i++)oval(1440*rand(),850*rand(),1+rand()*2,1.3,'#ffdbb285')
  let moon=lane?780:919
  glow(moon,491,266,'#ffb75b63');oval(moon,491,67,67,'#fff0bb');glow(moon,491,95,'#ffbd5380')
  for(let i=0;i<9;i++)oval(1440*rand(),610+rand()*239,197,11+rand()*19,'#e88c9958')
  for(let i=0;i<35;i++)rect(i*47-35,850+Math.sin(i)*75,61,456,'#593f6e')
  road()
  if(lane){
   clocktower(858,1099,.34)
   for(let i=0;i<7;i++)facade(285+i*131,1120,.44,['#ffb860','#f29765','#6487ac'][i%3])
   for(let side of [-1,1])for(let j of [0,1,2]){let s=[.43,.69,1.15][j],offset=[179,345,606][j];facade(720+side*offset,1145+offset*.47,s,['#d97c76','#e9a668','#7c7294'][j],side*.39)}
  }else{
   clocktower(640,1235,.699)
   for(let i=0;i<9;i++){let x=i*182-7;facade(x,1254,.62-(i===3||i===4?.13:0),['#a77293','#ec9962','#5a8b94','#ffa96e'][i%4])}
   for(let i=0;i<19;i++){let x=74*i,y=1190+Math.cos(i)*20;oval(x,y,69,39,'#1c3440');oval(x-10,y-21,55,24,'#325541')}
   for(let i=0;i<5;i++)light(i*349+24,1279,.63)
  }
  glow(735,1023,580,'#ffa36838')
 }
 function garland(y,d,step,size){
  const atx=x=>y+d*(1-((x-720)/788)**2)
  c.beginPath();c.moveTo(-68,y);c.quadraticCurveTo(720,y+2*d,1508,y);paint(null,size*5)
  for(let x=45;x<1490;x+=step){
   let a=atx(x);at(x,a,size,()=>{
    rect(-7,-3,14,30,'#211934',3,4)
    glow(0,37,77,'#ff903e98');oval(0,37,13,19,'#ffd353',2);oval(0,36,9,14,'#fffede');glow(0,37,45,'#ffcc4b89')
   })
  }
 }
 function table(x,y,s){
  at(x,y,s,()=>{
   oval(0,0,201,31,'#1513267a');rect(-10,-172,20,167,'#193042',5)
   line([-96,-1,0,-50,96,-1],12);oval(0,-172,165,41,'#8e3b2b',6);oval(0,-182,165,40,'#edab6c',6)
   path([-71,-213,-12,-198,64,-209,65,-147,0,-77,-67,-152],'#f5d19c',4)
   rect(-27,-253,54,67,'#f57c36',4,6);oval(0,-259,13,27,'#fffcdc');glow(0,-252,125,'#ffcd41a9')
  })
 }
 if(layer===1){
  if(lane){
   table(445,1310,.47);table(999,1370,.58);table(237,1530,.9);table(1233,1580,1.06)
   light(379,1420,1.15);light(1166,1575,1.59)
   line([100,311,623,311,623,348],13);line([113,485,287,311],12)
   for(let x of [269,566])line([x,311,x,388],10)
   rect(178,369,470,192,'#621d39',11,43);rect(190,382,446,166,'#731b3d',5,34,'#ffd77b')
   c.fillStyle='#ffeca7';c.font='bold italic 120px Georgia, serif';c.textAlign='center';c.fillText('Café',413,500,401)
   glow(356,427,185,'#ffb34832');garland(22,226,152,1)
  }else{
   for(let x=0;x<1540;x+=110){rect(x,1208,13,225,'#273445',5);oval(x+6,1194,12,16,'#ffd079',5)}
   rect(-13,1197,1493,23,'#a2554a',6);rect(-13,1408,1493,22,'#643243',6)
   for(let x=50;x<1580;x+=282)planter(x,1192,1.08)
   for(let x of [168,1280])light(x,1510,1.88)
   garland(54,318,117,1.06);garland(-88,312,166,1.45)
  }
  for(let i=0;i<56;i++){
   let x=rand()*1440,y=812+rand()*415
   glow(x,y,44,'#ffd9663a');oval(x,y,6+rand()*8,8,'#ffc06561')
  }
 }
 if(layer===2){
  for(let side of [-1,1]){
   let x=720+side*625
   if(lane)table(x,1920,1.32)
   planter(x,1970,1.81)
   glow(x,1850,251,'#fc7b3246')
   for(let i=0;i<14;i++){let xx=x+rand()*139-67,yy=2010-rand()*524;oval(xx,yy,7+rand()*22,21,'#ffd47e44')}
  }
 }
 c.restore()
}
