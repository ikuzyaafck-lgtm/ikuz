// Painted scenery in 1440 x 2240 world units. Layers have separate parallax.
export function town(c:any,kind:string,layer:number) {
 const evening=kind==='vet', bund=kind==='berlin', ink='#211929', deep='#303550', light='#fff1ca', shade='rgba(29,36,79,.44)';
 let seed=kind==='vet'?51:384;
 const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const pick=(a:any[])=>a[Math.floor(rnd()*a.length)];
 const g=(y:number,h:number,...colors:string[])=>{const f=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f};
 const finish=(fill:any,w=0,s=ink)=>{if(fill){c.fillStyle=fill;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}};
 const p=(a:number[],f:any,w=0,s=ink)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f)c.closePath();finish(f,w,s)};
 const l=(a:number[],s=ink,w=4)=>p(a,null,w,s);
 const r=(x:number,y:number,w:number,h:number,f:any,b=0,t=0,s=ink)=>{c.beginPath();if(t)c.roundRect(x,y,w,h,t);else c.rect(x,y,w,h);finish(f,b,s)};
 const o=(x:number,y:number,w:number,h:number,f:any,b=0,s=ink)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(f,b,s)};
 const place=(x:number,y:number,s:number,fn:()=>void,mirror=false,shear=0)=>{c.save();c.translate(x,y);c.transform(s*(mirror?-1:1),s*shear,0,s,0,0);fn();c.restore()};
 const txt=(x:number,y:number,msg:string,size:number,f:string,max:number)=>{c.fillStyle=f;c.font='900 '+size+'px "DejaVu Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y,max)};
 c.save(); c.lineJoin=c.lineCap='round';
 function flowers(x:number,y:number,scale:number,n=8){
  place(x,y,scale,()=>{
   for(let i=0;i<n;i++){let xx=i*18,yy=rnd()*16;
    o(xx,yy,17,14,'#28774b',3);o(xx-4,yy-7,10,9,'#94bf43');
    if(i%3===0)o(xx+5,yy+22,6,16,'#4e9e38',2);
    const color=pick(['#ff4960','#ff94ba','#ffdf57','#ff344e']);
    for(let k=0;k<5;k++)o(xx+Math.sin(k*1.257)*7,yy-14+Math.cos(k*1.257)*7,6,6,color);
    o(xx,yy-14,4,4,'#fff5b0')
   }
  })
 }
 function windowPane(x:number,y:number,sc:number,box:boolean,warm=false){
  place(x,y,sc,()=>{
   r(-53,-12,110,160,'#f9d79e',4);
   r(-44,-4,92,139,warm?g(0,130,'#ffb451','#fff7a1'):g(0,130,'#34425a','#6997ae'),5);
   p([-42,53,10,-3,43,-3,-42,90],'#ffffff45');
   p([-42,-2,46,-2,46,15,-26,15,-26,129,-42,129],shade);
   l([1,-3,1,132],light,7);l([-42,39,47,39],light,6);
   r(-62,135,125,14,light,4);
   if(box){p([-64,141,56,141,74,177,-43,177],shade);
    r(-56,127,112,32,'#ac5032',4,4);r(-59,124,118,12,'#e58545',3);
    flowers(-51,121,.8)}
  });
 }
 function house(x:number,y:number,s:number,col:string,timber:string,mirror=false,shear=0){
  place(x,y,s,()=>{
   r(5,-753,390,753,col,7);
   p([5,-753,200,-1000,395,-753],col,6);
   r(311,-993,41,151,'#984637',5);r(306,-993,51,17,'#e67748',4);
   for(let t=-748;t<=-220;t+=253){
    r(6,t,387,24,timber,4);p([8,t+24,390,t+24,390,t+43,8,t+40],shade);
    for(const a of [15,196,378])l([a,t+10,a,t+250],timber,20);
    if(t< -300){
     for(const a of [16,196]){l([a,t+48,a+59,t+143,a,t+237],timber,13);l([a+180,t+47,a+126,t+143,a+180,t+237],timber,13)}
     windowPane(106,t+61,.97,t>-670,evening&&rnd()<.6);windowPane(287,t+61,.97,true,evening&&rnd()<.6)
    }
   }
   for(let j=0;j<3;j++){const h=60+j*48;l([200-h*.73,-990+h,200+h*.73,-990+h],timber,14)}
   l([200,-989,200,-751],timber,19);o(200,-823,38,38,light,5);o(200,-823,27,27,deep,3);l([200,-848,200,-798],light,5);
   p([-23,-745,200,-1034,423,-745,407,-728,200,-983,-7,-728],'#91382a',7);
   l([-20,-748,200,-1030,421,-747],'#f8884c',9);
   p([7,-716,200,-980,393,-726,392,-664,211,-935,29,-701,29,-274,7,-274],shade);
   r(29,-203,339,199,'#5c3940',5);
   r(39,-186,208,171,evening?'#ffcd76':'#437084',5);
   r(263,-190,89,190,'#2e474e',4);r(275,-174,64,100,'#87b1ba',3);o(279,-54,5,5,'#ffdc6b');
   l([142,-181,142,-14],ink,8);
   p([45,-175,112,-175,45,-77],'#ffffff55');
   for(let i=0;i<10;i++){let x=i*38+8,f=i%2?'#ffebc1':(evening?'#e35242':'#009d87');
    p([x,-230,x+38,-230,x+38,-167,x,-167],f,2);
    r(x,-178,38,31,f,2,9)}
   p([0,-149,390,-149,390,-129,0,-87],shade);
   if(mirror)r(0,-736,399,736,'rgba(40,42,99,.23)');
  },mirror,shear)
 }
 function paving(){
  r(0,1130,1440,1110,evening?g(1130,1050,'#846781','#54405e'):g(1130,1080,'#746276','#52485c'));
  let y=1130;
  for(let n=0;y<2240;n++){
   const h=(y-1000)*.087, w=h*2.7;
   for(let i=-Math.ceil(780/w)-1;i<Math.ceil(780/w)+1;i++){
    let a=(i+(n%2)*.5)*w, b=a+w, X=720+a, Y=y+h;
    const f=pick(evening?['#c98e81','#be8f86','#bd8980','#af858b','#a67875']:['#e1cbb4','#dbc6b2','#c9b5ad','#e6d3bc','#d7c3b1']);
    p([X+2,y+2,720+b-2,y+2,720+b*1.087-3,Y-2,720+a*1.087+3,Y-2],f,Math.min(5,h*.07),'#786574');
    if(h>26)l([X+4,y+4,720+b-6,y+4],'#fff4bf76',h*.047);
   }y+=h
  }
  p([0,1190,404,1200,272,1320,457,1390,253,1573,0,1650],shade);
  p([1440,1164,1010,1195,996,1370,1140,1440,834,1634,1440,1855],shade);
  p([0,1875,413,2240,0,2240],shade);
 }
 function pennant(y:number,sag:number,color=false){
  const at=(x:number)=>y+sag*(1-((x-720)/720)**2)+x*.043;
  c.beginPath(); c.moveTo(0,at(0));c.quadraticCurveTo(720,y+2*sag+31,1440,at(1440));finish(null,4);
  for(let i=0;i<16;i++){
   const x=i*97+4,z=at(x),a=at(x+69),f=['#e74656','#ffbb2a','#47c4cc','#be60de','#fe6390'][i%5];
   if(color){l([x,z,x,z+17],ink,4);o(x,z+27,11,15,'#fff194',3)}
   else {p([x,z,x+69,a,x+34,(z+a)/2+84],f,3);l([x+5,z+4,x+61,a+4],'#fff4b879',4)}
  }
 }
 function fountain(){
  place(720,1414,1,()=>{
   o(83,28,426,90,shade);
   o(0,-34,360,87,'#a2918c',6);r(-360,-107,720,82,'#e4ceaf',4);
   o(0,-39,360,74,'#e4ceaf',5);r(-356,-96,712,61,'#e4ceaf');
   for(let i=-3;i<=3;i++){let x=i*95;l([x,-22-Math.pow(x/52,2),x,31-Math.pow(x/43,2)],'#937467',4)}
   p([165,-40,356,-107,356,-30,296,0,179,26],shade);
   o(0,-100,373,72,'#fff1c8',6);o(0,-100,333,53,'#378fa6',4);
   o(0,-89,309,41,'#53d4dc');
   p([-91,-94,-83,-126,-49,-143,-27,-280,27,-280,49,-143,83,-126,91,-94],'#f1dab9',5);
   p([11,-260,29,-260,47,-141,81,-122,89,-95,44,-95,28,-128],shade);
   o(0,-96,93,15,'#ffe2ac',4);o(0,-291,127,61,'#d1ac83',5);
   o(0,-308,152,34,'#f5d6a5',5);o(0,-308,136,24,'#66d8df',3);
   for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(0,-310);c.quadraticCurveTo(i*22,-560+Math.abs(i)*54,i*48,-313);finish(null,11,'#88faff');finish(null,4,'#fffcef')}
   for(const side of [-1,1])for(let i=0;i<3;i++){let x=(100+18*i)*side;
    c.beginPath();c.moveTo(x,-310);c.quadraticCurveTo(x*1.5,-310,x*1.66,-95);finish(null,11,'#7beaf2');finish(null,3,'#fffef3');
    o(x*1.66,-95,28,6,null,3,'#f0faff')}
   for(let i=0;i<58;i++){let x=rnd()*555-275,y=-120-rnd()*(450-Math.abs(x)*1.48);o(x,y,2+rnd()*3,3+rnd()*4,'#f3ffff')}
  })
 }
 function flag(x:number,y:number,scale:number){
  place(x,y,scale,()=>{
   l([0,2,0,-203],ink,7);l([-1,1,-1,-202],light,3);
   o(0,-205,6,6,'#ffe273',2);
   for(let i=0;i<3;i++){let yy=-194+i*32;
    c.beginPath();c.moveTo(2,yy);c.bezierCurveTo(62,yy-28,83,yy+22,158,yy-5);
    c.lineTo(158,yy+27);c.bezierCurveTo(83,yy+54,62,yy+4,2,yy+32);c.closePath();
    finish(['#201c24','#e12e37','#ffcc1a'][i],2)
   }
  })
 }
 function reichstag(){
  place(720,1260,1,()=>{
   const stone='#edd7ae',sun='#fff2ca', mid='#bc9979',dark='#826766';
   // Glass dome behind the portico.
   o(0,-528,284,334,g(-866,350,'#f3ffff','#9cdbec','#6494aa'),6);
   for(let i=-5;i<=5;i++){
    c.beginPath();c.moveTo(0,-862);c.bezierCurveTo(i*42,-851,i*59,-737,i*57,-520);finish(null,4,'#405f77')
   }
   for(let j=1;j<=10;j++){let y=-862+j*29,rx=284*Math.sqrt(1-((y+528)/334)**2);
    c.beginPath();c.moveTo(-rx,y);c.quadraticCurveTo(0,y+35,rx,y);finish(null,4,'#4e6973')}
   p([-51,-849,-87,-831,-198,-598,-152,-592],'#ffffff75');
   o(0,-857,64,12,'#8dafbc',4);
   for(let side of [-1,1]){
    let x=side*570-165;
    r(x,-651,330,651,stone,6);
    for(let i=0;i<18;i++)l([x,-i*35,x+325,-i*35],'#ac9182',2);
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
     let u=x+28+k*98,v=-535+j*187;
     r(u-10,v-12,85,157,mid,3);r(u,v,65,136,deep,3);
     r(u+5,v+6,53,117,'#6692a9',3);l([u+30,v+4,u+30,v+132],ink,5);
     l([u,v+53,u+65,v+53],ink,5);r(u-16,v-21,96,12,sun,3);
    }
    for(let i=0;i<3;i++)r(x-18+i*5,-635+i*19,358-i*10,19,i===1?mid:sun,4);
    for(let j=0;j<15;j++)r(x+j*22,-688,13,51,stone,3);
    r(x-17,-695,363,16,sun,4);
    for(let j=0;j<2;j++){let a=x+j*270;r(a,-730,60,54,stone,4);r(a-6,-735,72,17,sun,4);o(a+30,-752,18,19,mid,4)}
    p([x,-612,x+330,-611,x+330,-561,x+36,-576,x+36,-120,x,-120],shade);
    flag(x+(side<0?260:65),-686,1.11)
   }
   r(-416,-505,832,450,dark,5);
   for(let i=-2;i<=2;i++){let x=i*148;r(x-57,-393,114,311,'#503f46',5);
    r(x-48,-373,96,264,'#274356',4);
    for(let j=1;j<5;j++)l([x-49,-383+j*54,x+47,-383+j*54],mid,4);
    l([x,-373,x,-110],mid,5)}
   for(let i=-5;i<=5;i+=2){
    let x=i*74;
    p([x-26,-444,x+23,-444,x+69,-72,x+11,-72],shade);
    r(x-25,-446,50,354,stone,4);
    r(x-23,-444,12,351,sun);r(x+8,-444,15,350,mid);
    for(let j=-2;j<=2;j++)l([x+j*9,-401,x+j*9,-134],dark,1.5);
    for(let y of [-445,-117]){
     r(x-34,y,68,31,stone,3);r(x-42,y,84,12,sun,3);r(x-33,y+19,66,9,mid,2)}
   }
   r(-437,-556,874,111,stone,5);
   r(-446,-468,892,18,sun,3);
   txt(0,-511,'D E M   D E U T S C H E N   V O L K E',29,'#5d4035',708);
   p([-459,-552,0,-735,459,-552],sun,6);p([-378,-567,0,-711,378,-567],mid,4);
   for(let side of [-1,1])for(let i=0;i<6;i++){
    const x=side*(59+i*44),y=-594-(5-i)*13;
    o(x,y,11,13,stone,2);p([x-10,y+13,x+9,y+8,x+22,-573,x-19,-573],stone,2)
   }
   o(0,-621,40,52,stone,4);o(0,-621,24,36,dark,3);
   l([-451,-552,0,-733,450,-552],sun,8);r(-471,-559,942,15,stone,4);
   for(let i=0;i<8;i++){let w=426+i*13;r(-w,-91+i*13,w*2,16,i%2?stone:mid,2)}
   p([494,5,716,5,716,109,282,109],shade)
  })
 }
 function clinic(){
  const pale='#ffe1af',teal='#087d7c';
  place(720,1309,1,()=>{
   r(-388,-1115,776,1115,'#efaa75',6);
   for(let y=-1090;y<0;y+=50)l([-382,y,382,y],'#bb7159',2);
   r(-412,-1121,825,29,pale,6);
   p([-386,-1093,386,-1093,386,-1021,-386,-1062],shade);
   for(let i=-2;i<=2;i++)windowPane(i*146,-1012,1.12,true,i%2===0);
   r(-384,-769,768,769,pale,5);
   r(-365,-555,730,551,teal,7);
   for(let i=-2;i<=2;i++){let x=i*142;
    r(x-62,-507,124,449,g(-446,435,'#ffb96a','#ffe597','#bf8265'),5);
    p([x-57,-459,x+59,-475,x+59,-393,x-57,-322],'#fff4c463');
    l([x-62,-396,x+62,-396],teal,12);
    r(x-54,-162,108,94,'#e39851',4)
   }
   // Double doors and illuminated transom.
   r(-161,-448,322,449,'#115362',6);
   for(const side of [-1,1]){let x=side*74;r(x-65,-427,130,416,g(-413,430,'#ffcf68','#fcf1bf','#f2a04b'),4);
    p([x-62,-332,x+61,-407,x+61,-303,x-62,-211],'#fffde36b');
    r(x-64,-304,128,28,'#087f85');
    r(side*24-8,-242,16,92,light,4,8)}
   p([-365,-554,361,-554,361,-360,-352,-490],shade);
   r(-407,-580,814,46,'#075b67',6);
   r(-411,-587,822,22,'#43ada7',4);
   for(let j=-3;j<=3;j++)o(j*111,-553,17,5,'#fffada');
   r(-452,-765,904,185,'#133b4b',9,32);
   r(-444,-760,888,161,'#008983',4,28);
   r(-430,-749,860,137,'#fff3c9',5,21);
   txt(68,-674,'TIERARZT',108,'#085558',612);
   o(-327,-681,85,85,'#066567',7);
   o(-327,-681,76,76,'#25aca1',5,'#fff2c4');
   o(-327,-659,40,28,'#fff3cc',3);
   for(let i=0;i<4;i++){let x=-327+(i-1.5)*29,y=-717+(i===0||i===3?17:0);o(x,y,12,17,'#fff3c4',3)}
   r(-226,-16,452,31,'#b49d9b',5);r(-244,4,488,30,'#efd2ad',5);
   for(let side of [-1,1]){
    const x=side*319;o(x,5,82,16,shade);
    r(x-37,-109,74,112,'#cc5b40',5,15);r(x-46,-108,92,25,'#f88153',5,5);
    o(x,-167,52,81,'#176040',5);o(x-13,-185,37,54,'#459039');
    flowers(x-42,-128,.67)
   }
  })
 }
 function lamp(x:number,y:number,s:number){
  place(x,y,s,()=>{
   o(40,0,85,16,shade);
   r(-16,-681,32,678,'#264450',6,6);l([-7,-628,-7,-91],'#6c8e86',6);
   r(-25,-137,50,129,'#1c3444',6,12);r(-35,-31,70,30,'#283e4a',6,7);
   for(let a of [-643,-580,-139,-88])r(-23,a,46,16,'#c89e4a',4,5);
   p([-61,-813,61,-813,39,-658,-39,-658],evening?'#ffde82':'#fffad1',8);
   l([-27,-808,-16,-658],ink,6);l([32,-808,18,-658],ink,6);
   p([-81,-816,0,-890,81,-816],'#324d55',8);o(0,-891,13,16,'#d7ad56',5);
   r(-82,-838,164,22,'#203c44',7);
   if(evening){let h=c.createRadialGradient(0,-734,10,0,-734,170);h.addColorStop(0,'#fff19c91');h.addColorStop(1,'#ff9b2200');o(0,-734,170,170,h)}
  })
 }
 function tree(x:number,y:number,s:number){
  place(x,y,s,()=>{
   o(30,-3,159,24,shade);
   p([-47,0,-23,-235,-103,-366,-86,-378,0,-282,64,-423,89,-404,20,-229,36,0],'#794e45',5);
   for(let i=0;i<16;i++){let a=i*2.4,X=Math.sin(a)*146,Y=-434+Math.cos(a)*139;
    o(X,Y,105,107,'#2b6144',4);o(X-15,Y-19,85,86,evening?'#66914b':'#539c3a');
    o(X-30,Y-48,65,57,evening?'#aaaf54':'#91c441')}
   for(let i=0;i<70;i++){let a=rnd()*6.28,d=rnd()*217;o(Math.sin(a)*d,-450+Math.cos(a)*d,12,8,pick(['#6fae41','#c7d556','#5b8736']))}
  })
 }
 function stall(){
  r(-196,-360,392,353,'#714436',6);r(-178,-358,356,193,'#422a31',5);
  for(let i=0;i<10;i++){let x=-232+i*46,f=i%2?'#de4932':'#fff1c8';
   p([x*.78,-474,(x+46)*.78,-474,x+46,-361,x,-361],f,3);
   r(x,-375,46,46,f,3,14)}
  r(-214,-170,428,170,'#a96235',5);for(let i=0;i<12;i++)l([-200+i*35,-153,-200+i*35,-11],'#6a362d',4);
  r(-227,-166,454,29,'#fdac54',6);
  for(let i=0;i<3;i++)flowers(-189+i*126,-193,1);
 }
 if(layer===0){
  r(0,0,1440,2240,evening?g(0,1080,'#4559ab','#bd88bc','#fd9671','#ffdc99'):g(0,1120,'#2798e1','#7ed7f3','#ffe8b1'));
  if(evening)o(1014,432,134,134,'#ffec92');
  for(let i=0;i<8;i++){
   let x=rnd()*1440,y=120+rnd()*628;
   place(x,y,.44+rnd()*.82,()=>{
    c.beginPath();c.moveTo(-245,5);c.bezierCurveTo(-270,-30,-218,-59,-163,-56);c.bezierCurveTo(-181,-127,-87,-175,-28,-125);c.bezierCurveTo(-6,-247,181,-199,152,-93);c.bezierCurveTo(227,-106,244,-46,217,-39);c.bezierCurveTo(288,-54,303,-10,284,5);c.closePath();finish(evening?'#ffcdac':'#fff8df',3,evening?'#cb7c8c':'#8fcddf');
    p([-223,-6,276,-6,279,3,-237,3],evening?'#eea893':'#d8f3fb')
   })
  }
  if(!bund&&!evening){
   // Distant clock tower.
   place(695,1163,.92,()=>{
    r(-107,-706,214,708,'#f1d8ae',6);r(40,-706,63,708,shade);
    for(let i=0;i<3;i++){r(-74+i*55,-661,39,103,'#665050',5,17);l([-55+i*55,-642,-55+i*55,-569],'#372839',5)}
    r(-130,-706,260,36,'#d7ad87',5);
    p([-152,-703,-76,-806,0,-1031,73,-808,153,-703],'#32707b',6);
    p([-150,-703,-71,-802,0,-1023,-23,-802,37,-703],'#68ac9f');
    l([0,-1029,0,-1067],ink,5);o(0,-1067,11,11,'#ffd85d',4);
    o(0,-507,82,82,'#64503f',4);o(0,-507,70,70,light,4);
    for(let j=0;j<12;j++){let a=j*.523599;o(56*Math.cos(a),-507+56*Math.sin(a),4,4,ink)}
    l([-35,-533,0,-507,24,-557],ink,9)
   })
  }
  paving();
  if(!bund){
   for(let j=0;j<8;j++){
    let sc=.47+(Math.abs(3.5-j))*.042;
    house(j*196-81,1190,sc,pick(['#e4ad85','#ffd693','#f1c89d','#96c2c0']),'#834839')
   }
   r(0,0,1440,1210,evening?'#85447137':'#ffce821b')
  }else{
   r(0,1150,1440,120,'#82a147');reichstag()
  }
 }
 if(layer===1){
  if(evening){
   house(15,1330,1.26,'#d59178','#723d38',false,-.22);
   house(1470,1350,1.37,'#a9b8cb','#495172',true,-.18);
   clinic();pennant(212,177,true);
   p([492,1344,949,1344,1211,1663,244,1663],g(1344,320,"#ffcf595a","#ffcd4c00"));
   lamp(260,1432,.86);lamp(1204,1450,.85);
  }else if(!bund){
   house(276,1242,.83,'#ffd18e','#813b2e',false,-.09);
   house(1196,1263,.91,'#b4d5cc','#3d5760',true,-.10);
   house(-186,1379,1.36,'#ffe5ba','#673431',false,-.16);
   house(1651,1395,1.39,'#97bdcd','#453d48',true,-.17);
   tree(336,1251,.58);tree(1145,1255,.56);
   place(211,1378,.9,stall);place(1308,1381,1.07,stall);
   pennant(154,192);pennant(551,185);
   fountain()
  }else{
   tree(94,1332,.91);tree(1389,1320,.99);lamp(277,1389,.75);lamp(1176,1364,.73);
   for(let x=360;x<1160;x+=118){
    o(x+15,1335,34,8,shade);r(x-11,1260,22,74,deep,3,7);r(x-12,1275,24,10,'#ffc251',3)
   }
  }
 }
 if(layer===2){
  if(!bund)lamp(evening?145:143,1923,1.58);
  
  for(let sign of [-1,1])place(sign<0?45:1402,2005,1.1,()=>{
   p([-152,-239,170,-239,151,-7,-150,-7],'#9c503a',6);
   r(-162,-245,341,42,'#e78a53',7,8);
   p([36,-220,165,-220,148,-11,110,-11],shade);
   for(let j=0;j<3;j++)flowers(-101+8*j,-352+j*43,1.6,10);
  },sign>0)
 }
 c.restore()
}
