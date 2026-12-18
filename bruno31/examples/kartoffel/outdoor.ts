// 1440 × 2240 — three transparent depth planes, camera centre (720,1120).
export function outdoor(c:any,kind:string,layer:number) {
 const evening=kind==='park'||kind==='night',night=kind==='night',road=kind==='road',river=kind==='river',park=kind==='park';
 const ink='#211929', deep='#303550', light='#fff1ca', shade='rgba(29,36,79,.44)';
 let seed=kind.length*5783+layer*193;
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
     windowPane(106,t+61,.97,t>-670,night||evening&&rnd()<.6);windowPane(287,t+61,.97,true,night||evening&&rnd()<.6)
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
 function clockTower(x:number,y:number,scale:number){
   place(x,y,scale,()=>{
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
 function glow(x:number,y:number,size:number,color:string,opacity=1){
  const q=c.createRadialGradient(x,y,0,x,y,size);
  q.addColorStop(0,color);q.addColorStop(1,color.slice(0,7)+'00');
  c.save();c.globalAlpha=opacity;o(x,y,size,size,q);c.restore();
 }
 function star(x:number,y:number,scale:number,color='#fff9c9'){
  place(x,y,scale,()=>p([0,-41,6,-6,25,0,6,6,0,41,-5,6,-25,0,-5,-6],color));
 }
 function cloud(x:number,y:number,sc:number){
  place(x,y,sc,()=>{
   c.beginPath();c.moveTo(-245,5);c.bezierCurveTo(-270,-30,-218,-59,-163,-56);c.bezierCurveTo(-181,-127,-87,-175,-28,-125);c.bezierCurveTo(-6,-247,181,-199,152,-93);c.bezierCurveTo(227,-106,244,-46,217,-39);c.bezierCurveTo(288,-54,303,-10,284,5);c.closePath();
   finish(night?g(-213,218,'#445bb3','#57409d'):evening?g(-200,206,'#ffb986','#ffe59a'):g(-200,206,'#fff9e3','#ffffff','#cae7ff'),3,evening?'#985383':'#8fcddf');
   r(-187,22,157,8,evening?'#ffcdaf86':'#fffad3c4',0,4)
  })
 }
 function sky(){
  r(0,0,1440,2240,night?g(0,1110,'#0e1749','#203575','#7451a3','#fe9e8d'):park?g(0,1080,'#4557a8','#d36899','#ff9860','#ffe781'):g(0,1060,'#136eca','#44b5f6','#b0e8ff','#fff2c2'));
  if(night){
   for(let i=0;i<130;i++){let x=rnd()*1440,y=rnd()*680;o(x,y,rnd()*2+1,2,'#fff7dd');if(i%20===1)star(x,y,.4)}
   glow(894,303,192,'#c7eaff',.46);o(894,303,65,65,'#fff4c9',3,'#9b93bf');
   for(let i=0;i<12;i++)o(895+rnd()*70-35,302+rnd()*70-35,rnd()*8+2,7,'#e1d6b4')
  }
  if(park){
   glow(871,718,676,'#ffdf79');o(871,718,177,177,'#fff4ae');
   for(let i=0;i<3;i++)r(710-i*70,775+45*i,460+i*27,6+i*7,'#ffac5c',0,5)
  }else if(!night){
   glow(335,302,395,'#fff7be',.92);glow(335,302,199,'#fffacc',.9);
   o(335,302,85,85,'#fffde0')
  }
  cloud(80,514,1.04);cloud(569,425,.39);cloud(1189,425,.79);cloud(1000,226,.31);
  cloud(180,687,.52);cloud(1281,685,.48);
  for(let i=0;i<7&&!night;i++){
   let x=680+rnd()*300,y=300+rnd()*250;
   place(x,y,.4+rnd()*.56,()=>{
    c.beginPath();c.moveTo(-23,-5);c.quadraticCurveTo(-6,-7,0,5);c.quadraticCurveTo(8,-10,21,-8);finish(null,4,'#423749')
   })
  }
 }
 function hills(){
  const colors=evening?['#aa557b','#8b4869','#63375c']:['#7cacca','#658eae','#347e86'];
  for(let j=0;j<3;j++){
   let a=[-30,1070];
   for(let x=-30;x<1510;x+=65)a.push(x,745+j*102-120*Math.cos((x-40*j)/230)+rnd()*45);
   a.push(1510,1070);p(a,colors[j],3,colors[j])
  }
 }
 function alpine(){
  for(let [x,y,sc] of [[420,518,.76],[1034,512,1],[1479,642,.66],[233,659,.69],[798,762,.56]]){
   place(x,y,sc,()=>{
    p([-580,550,-310,250,-260,233,-106,66,-62,86,-2,0,77,91,115,75,208,238,238,242,504,550],g(0,550,'#546b9a','#84bccf'),3,'#345377');
    p([-560,542,-306,252,-258,234,-106,66,-62,86,-2,0,-23,106,11,127,-70,176,-207,411,-164,289],'#9cd4df');
    p([-245,222,-106,66,-62,86,-2,0,77,91,115,75,208,238,133,176,139,220,72,148,34,174,-2,94,-53,160,-69,130,-164,212,-140,158],'#fff4d6');
    p([0,5,77,93,115,77,199,227,126,150,138,209,71,142,36,170,0,88],'#d2e7f2')
   })
  }
  for(let i=0;i<175;i++){
   let x=rnd()*1440, height=48+Math.abs(x-725)*.26+rnd()*69;
   place(x,1010,height/430,()=>{
    for(let j=0;j<3;j++){let w=79+j*21;p([-w,-235+j*120,0,-456+j*120,w,-235+j*120],i%3===0?'#26665c':'#3c7f5a',4,'#174657');
     p([-w,-235+j*120,0,-448+j*120,-30,-233+j*120],'#7eae56')}
   })
  }
 }
 function roadBase(){
  r(0,1000,1440,1240,g(1000,1200,'#bcda56','#8aa12f'));
  const z=(v:number)=>v-970;
  function stripe(start:number,end:number,ratio:number,w:number,color:string){
   const f=(t:number,d:number)=>720+(ratio+d*w)*z(t);
   p([f(start,-1),start,f(start,1),start,f(end,1),end,f(end,-1),end],color)
  }
  stripe(997,2270,0,3.54,g(996,1244,'#4e5262','#767a85','#454151'));
  for(let v of [-1,1]){
   stripe(997,2270,v*3.23,.07,'#e5e5dd');
   stripe(997,2270,v*2.88,.045,'#fff8df');
   stripe(997,2270,v*1.53,.14,'#55525b59');
   stripe(997,2270,v*.36,.08,'#4d456018');
   for(let y=1001;y<2250;y=970+(y-970)*1.69)stripe(y,970+(y-970)*1.26,v*.96,.058,'#fff9de')
  }
  for(let i=0;i<1300;i++){let x=rnd()*1440,y=1010+rnd()*1230;if(Math.abs(x-720)>z(y)*3.42)continue;
   l([x,y,x+(x-720)*.013,y+z(y)*.008],i%2?'#e1dac124':'#1f25331a',.6+z(y)*.002)}
  p([0,1424,1440,1661,1440,1734,0,1476],shade)
 }
 function motorway(){
  for(let side of [-1,1]){
   place(720,970,1,()=>{
    for(let k=0;k<15;k++){let x=96*Math.pow(1.195,k),y=x/3.46;
     r(x-x*.02,y*.43,x*.04,y*.61,'#878691',x*.004);
     if(k%2===0){r(x-11*x/600,-x*.057,22*x/600,x*.22,light,2,3);
      r(x-10*x/600,-x*.02,20*x/600,x*.06,ink)}
    }
    p([99,17,878,136,878,218,99,26],'#bfc9d3',4);
    l([123,26,862,195],'#697887',8);l([109,17,864,139],'#ffefcc',5)
   },side<0)
  }
  // Blue German direction signs on a galvanized gantry.
  for(let x of [214,1213]){
   r(x-23,567,46,581,'#a4aeb9',6);r(x-17,581,9,556,'#ebdcc9');r(x+8,572,11,567,'#738096');
   r(x-38,1107,76,45,'#a2a3a0',5,5)
  }
  r(176,560,1079,31,'#79868e',5,6);r(176,564,1077,9,'#ebf3ee');
  r(175,665,1080,26,'#7e8392',4,4);
  function sign(x:number,y:number,w:number,title:string,exit:boolean){
   r(x+7,y+8,w,181,deep,5,13);r(x,y,w,181,'#fcfff3',6,13);
   r(x+8,y+8,w-16,165,g(y,180,'#067bdd','#004597'),0,8);
   txt(x+w*.5,y+54,title,exit?45:59,'#ffffff',w-44);
   let X=x+w*.5;
   if(exit){l([X-26,y+150,X+25,y+99],'#fff',12);l([X-9,y+99,X+25,y+99,X+25,y+133],'#fff',12)}
   else{
    for(let u of [X-148,X+148]){l([u,y+152,u,y+98],'#fff',12);l([u-22,y+121,u,y+98,u+22,y+121],'#fff',12)}
    p([X-36,y+108,X,y+99,X+36,y+108,X+36,y+148,X,y+157,X-36,y+148],null,4,'#fff');l([X-36,y+148,X-36,y+108],'#fff',4);txt(X,y+129,'8',39,'#fff',49)
   }
  }
  sign(300,505,493,'München',false);sign(813,505,348,'Ausfahrt',true);
  glow(307,524,193,'#fff3bb',.3);
 }
 function boat(x:number,y:number,scale:number){
  place(x,y,scale,()=>{
   o(-10,4,125,13,'#28698b90');
   l([-140,9,126,9],'#fff6e2',6);
   p([-112,-32,122,-32,82,0,-84,0],'#f9f2d8',5);
   l([-96,-14,96,-14],'#de3131',9);
   l([0,-32,0,-262],ink,5);
   p([-10,-233,-11,-55,-106,-55],'#fffbdd',5);p([10,-229,10,-55,82,-55],'#ffb943',5);
   p([11,-179,11,-156,42,-156,32,-179],'#ea4d43');
   p([1,-261,-58,-250,1,-230],'#ed3c47',3)
  })
 }
 function water(){
  r(0,970,1440,438,g(970,436,'#357e9e','#48cad5','#58d6ce','#398eaa'));
  for(let i=0;i<600;i++){
   let x=rnd()*1440,y=970+rnd()*412,w=10+rnd()*((y-950)*.31+15);
   const sheen=Math.abs(x-340)<80+rnd()*230;
   r(x,y,w,rnd()*4+1,sheen?'#fff5b4ac':pick(['#277a9b70','#fffdda89','#e1ffea46']),0,3);
   if(sheen&&i%13===0)star(x,y,.3+rnd()*.3)
  }
  glow(315,1102,310,'#fffaaf',.39);
  boat(972,1088,.76);boat(377,1049,.48)
 }
 function railing(){
  r(-10,1358,1460,44,'#e8c69e',5);
  for(let x=0;x<1470;x+=90){
   const bold=x%360===0;
   p([x-9,1403,x+8,1403,x+262,1629,x+231,1629],'#142b5f58');
   r(x-(bold?18:7),1135,bold?36:14,224,'#1f5059',4);l([x-4,1152,x-4,1350],'#67a79a',3);
   if(bold){r(x-24,1313,48,44,deep,5,4);o(x,1114,26,26,'#e5a645',4);o(x-7,1105,9,8,'#fff2a1')}
   else{o(x,1244,24,24,'#1e5663',4);o(x,1244,9,9,'#ffc056',3)}
  }
  r(-5,1133,1450,29,'#23444e',6);r(0,1135,1440,5,'#fff0c1');
  r(-5,1308,1450,13,'#19515b',4);
  p([0,1610,1440,1610,1440,1636,0,1636],'#142b5f58');
  for(let x of [160,1190]){
   r(x-164,1198,328,83,'#b74529',5,9);r(x-170,1187,340,26,'#f77c3e',4);
   flowers(x-151,1170,1.25,15);
  }
 }
 function elm(x:number,y:number,scale:number,flip=false){
  place(x,y,scale,()=>{
   p([-110,0,-59,-44,-43,-285,-140,-403,-276,-529,-254,-552,-81,-441,-135,-669,-108,-692,5,-370,175,-675,223,-631,59,-347,47,-197,70,-35,115,0],g(-620,630,'#96563b','#54333c'),5);
   l([111,-8,57,-38,37,-211,46,-337,189,-601],'#ffb648',11);
   l([-42,-4,-27,-186,-45,-307],'#764439',13);
   for(let j=0;j<20;j++){
    const a=2.4*j,x=(j>14?.35:1)*Math.sin(a)*303,y=-772+Math.cos(a)*207+Math.sin(7*a)*81;
    const sc=.7+rnd()*.68;
    place(x,y,sc,()=>{
     o(0,0,162,140,'#60354c',5);
     o(14,-18,149,130,pick(['#a83739','#d44834','#ca3935']));
     o(35,-44,131,109,pick(['#f76726','#f47d28','#f05327']));
     o(45,-77,99,69,'#ffb531');o(77,-75,80,54,'#ffd56d');
     for(let i=0;i<23;i++){let x=rnd()*229-119,y=rnd()*165-127;
      o(x,y,18,14,pick(['#f6711d','#ffa023','#ef5223','#ffbd40']));o(x+12,y-11,9,10,'#ffc15a')}
    })
   }
  },flip)
 }
 function bench(){
  place(720,1500,1,()=>{
   p([-409,159,370,148,642,338,-493,322],'#6d334a78');
   o(0,168,477,47,'#38243d53');
   for(const side of [-1,1]){
    let x=side*362;
    p([x-27,-228,x+24,-228,x+42,145,x+68,169,x+13,175,x-17,113,x-28,168,x-74,168,x-46,141,x-25,37],deep,7);
    l([x-9,-206,x-10,52,x-37,145],'#4b7a82',8);
   }
   for(let i=0;i<3;i++){
    let y=-244+65*i;
    r(-448,y,896,61,g(y,61,'#ffb94e','#e7782d','#bc4229'),7,10);
    l([-435,y+5,432,y+5],'#ffde82',6);
    for(let j=0;j<6;j++){let v=rnd()*707-373,h=y+15+rnd()*40;l([v,h,v+70+rnd()*49,h+rnd()*4],'#a2442c9c',2)}
    for(let x of [-362,362]){o(x,y+30,9,9,deep,3);o(x-2,y+27,4,4,'#a4b8ac')}
   }
   p([-412,-53,412,-53,478,12,-478,12],'#f79732',7);
   for(let i=0;i<3;i++){let y=-46+i*18,x=416+i*18;l([-x,y,x,y],'#8a3929',4);l([-x,y+5,x,y+5],'#ffd058',5)}
   r(-480,10,960,39,'#b84727',7,8);l([-463,16,463,16],'#ffb140',6);
   for(let side of [-1,1]){
    let x=side*414;
    c.beginPath();c.moveTo(x,29);c.bezierCurveTo(x+side*71,-135,x-side*37,-92,x-side*22,-158);finish(null,35,ink);finish(null,22,'#1c4859');
    o(x+side*3,-106,66,21,'#495267',6);o(x+side*3,-112,51,7,'#eca951');
   }
  })
 }
 function pigeon(x:number,y:number,scale:number,flip=false){
  place(x,y,scale,()=>{
   o(0,3,69,11,shade);
   for(let x of [-14,22])l([x,-42,x,1,x+13,2],'#af3e26',6);
   p([-24,-54,-83,-50,-118,-67,-41,-81],deep,4);
   o(0,-57,62,43,'#a1a7be',5);o(31,-88,31,42,'#545471',4);
   o(36,-114,32,31,'#7983a1',5);
   p([58,-121,88,-109,60,-104],'#ffb44c',4);
   o(46,-122,10,10,light,3);o(50,-122,5,5,ink);
   l([14,-90,26,-76,53,-80],'#2dafa6',10);
   p([-84,-54,-41,-83,-10,-78,9,-59,-25,-40,-69,-42],'#767a9a',5);
   l([-46,-76,-33,-47,-26,-55,-33,-76],deep,6);
  },flip)
 }
 function parkBase(){
  hills();
  r(0,1051,1440,1189,g(1040,940,'#a1a433','#708433','#3e6042'));
  for(let i=0;i<30;i++){
   let x=rnd()*1440;elm(x,1098+rnd()*42,.14+rnd()*.13);
  }
  r(0,746,1440,414,g(745,408,'#ffaf4800','#ffb9373a','#f7a64045'));
  // Sunlit avenue, soft-edged lateral shadows.
  p([497,1085,865,1085,2590,2240,-1230,2240],g(1092,1150,'#ffde71','#ffb75a','#af6b66'),4,'#773c44');
  for(let i=0;i<600;i++){
   let x=rnd()*1440,y=1114+rnd()*1130;
   if(x<497-(y-1085)*1.5||x>865+(y-1085)*1.5)continue;
   o(x,y,2+rnd()*(y-860)*.018,2+rnd()*3,pick(['#fff1c045','#bf573433','#aa614c2e']))
  }
  p([0,1543,147,1465,372,1573,635,1990,0,1802],shade);
  p([1440,1222,1211,1376,961,2004,1440,1775],shade);
  for(let i=0;i<42;i++){
   let x=rnd()*1440,y=1386+rnd()*815;
   place(x,y,.33+rnd()*.63,()=>{
    c.rotate(rnd()*3.14);
    p([0,19,-13,15,-26,4,-21,-17,-8,-11,0,-33,12,-8,26,-12,14,15],pick(['#ffd335','#e35525','#f2942a']),2,'#923c34');
    l([0,28,0,-13],'#9c3827',3)
   })
  }
  glow(871,718,537,'#ffbb40',.65);
  place(454,1211,.7,()=>place(-720,-1414,1,fountain));
  elm(1192,1191,.45,true);
  elm(208,1233,.53);
  p([855,697,934,674,550,1478,233,1528],'#fff5891b');
  p([855,697,900,676,420,1200,270,1205],'#fffcc322');
  glow(845,746,334,'#fff167',.54);glow(871,718,187,'#fff7b2',.69)
 }
 function parkObjects(){
  elm(-9,1443,1.06);elm(1521,1377,1.12,true);
  lamp(219,1348,.73);lamp(1211,1413,.8);
  for(let i=0;i<8;i++){const x=i%2?1080+rnd()*233:rnd()*162;
   flowers(x,1328+rnd()*115,.8+rnd()*.4,9)}
  bench();
  pigeon(274,1682,.75);pigeon(1194,1722,.62,true);pigeon(1142,1658,.48,true);
  for(let i=0;i<57;i++){let x=160+rnd()*1190,y=635+rnd()*774;if(x>353&&x<1050)continue;
   glow(x,y,25,'#ffc251',.6);o(x,y,rnd()*3+1,3,'#ffdf89')}
 }
 function windowsGlow(x:number,y:number,size:number){
  glow(x,y,size,'#ffb92c',.48);
  glow(x,y,size*.36,'#ffcf6e',.31)
 }
 function festoon(start:number,slope:number,sag:number){
  const at=(x:number)=>start+sag*(1-((x-720)/720)**2)+slope*x;
  c.beginPath();c.moveTo(-50,at(-50));c.quadraticCurveTo(720,start+2*sag+slope*720,1490,at(1490));finish(null,5);
  for(let i=-1;i<=16;i++){
   const x=i*93,z=at(x),k=pick(['#ff9944','#fd6da2','#ffe16f','#80eeff']);
   r(x-6,z-1,12,22,deep,3);
   o(x,z+27,13,16,k,3);glow(x,z+25,56,k,.68);o(x-3,z+23,6,8,'#fff4cd')
  }
 }
 function reflections(){
  // Wet pavement catches broken bands of shop and lamplight.
  r(0,1255,1440,985,g(1255,985,'#29438e00','#12295e57','#151d4f70'));
  for(let k=0;k<11;k++){
   let x=31+k*139,start=1260+rnd()*245;
   const f=pick(['#ffb42e','#ff8058','#e7b5ee','#52d0f0','#ffe087']);
   place(x,start,1,()=>{
    c.save();c.scale(.37,2.4);glow(0,116,260,f,.45);c.restore();
    for(let j=0;j<141;j++){
     let y=rnd()*825,dx=(rnd()-.5)*(y/4+28),w=6+rnd()*(y/13+9);
     r(dx-w/2,y,w,1+rnd()*6,f+pick(['2d','48','6c','83']),0,3)
    }
   })
  }
  for(let i=0;i<16;i++){
   let x=rnd()*1440,y=1457+rnd()*754;
   o(x,y,56+rnd()*153,6+rnd()*21,'#4457a061',2,'#fdfdda68')
  }
 }
 function nightSquare(){
  hills();clockTower(491,1150,.84);
  for(let j=0;j<8;j++){
   let sc=.4+(Math.abs(3.5-j))*.028;
   house(j*196-81,1190,sc,pick(['#d3887b','#efa56e','#dcd2ae','#719bb7']),'#533b53')
  }
  paving();
  house(197,1242,.79,'#d7a07b','#533049',false,-.09);
  house(1240,1263,.87,'#a0bbcc','#3d4060',true,-.10);
  house(-228,1379,1.29,'#e1a071','#49334a',false,-.16);
  house(1642,1395,1.32,'#698ab0','#3d3852',true,-.17);
  r(0,0,1440,2240,g(0,2050,'#05175216','#101b7356','#17174c8d','#1b217bb5'));
  // Reintroduce warmth from selected windows after the cool ambient light pass.
  function litWindows(x:number,y:number,scale:number,mirror:boolean,shear:number,both:boolean){
   place(x,y,scale,()=>{
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     if((!both&&j!==1)||(both&&i===0&&j===0))continue;
     let X=106+181*j,Y=-687+253*i;
     r(X-41,Y+44,39,62,'#ffc347b2');r(X+7,Y+44,37,62,'#fff686b2');
     r(X-41,Y+3,39,31,'#ffa23489');r(X+7,Y+3,37,31,'#ffa23489');
     glow(X,Y+75,121,'#ffb838',.28)
    }
    if(!both)return;
    for(let x of [47,152])r(x,-110,88,89,g(-110,89,'#ff6e3d66','#fff090b4'));
    glow(145,-81,116,'#ffb536',.25)
   },mirror,shear)
  }
  litWindows(197,1242,.79,false,-.09,true);litWindows(1240,1263,.87,true,-.10,true);
  litWindows(-228,1379,1.29,false,-.16,false);litWindows(1642,1395,1.32,true,-.17,false);
  
  for(let [x,y,s] of [[288,809,149],[427,877,138],[968,827,145],[1117,762,139],[1203,530,167],[287,579,136],[1223,1138,165],[142,1144,193]])windowsGlow(x,y,s);
  glow(841,858,392,'#ff8b67',.28);
  reflections();
 }
 function shrubs(x:number,y:number,s:number,flip:boolean){
  place(x,y,s,()=>{
   for(let j=0;j<22;j++){
    place(rnd()*226,-rnd()*203,.6+rnd()*.6,()=>{
     c.rotate(rnd()*1.9-.5);
     o(0,-84,36,101,pick(park?['#a93d28','#d96024','#ed9c22']:['#15483c','#1a5861','#568a36']),5);
     l([1,-7,-1,-167],park?'#ffd060':'#b8c866',4)
    })
   }
   if(!road)flowers(-24,-79,1.84,10)
  },flip)
 }
 if(layer===0){
  sky();
  if(road){alpine();roadBase();glow(332,298,211,'#fffabc',.64)}
  if(park)parkBase();
  if(river){
   hills();r(0,811,1440,164,"#c6a985");clockTower(708,949,.746);
   for(let i=-1;i<10;i++){
    const scale=i===3||i===4?.39:.49+.075*(1-Math.cos(i*1.72));
    house(i*184-24,978,scale,pick(['#ffc06e','#fdd1b7','#90cfd0','#ffeca1']),'#703c32')
   }
   for(let x of [70,296,891,1290])tree(x,958,.26+rnd()*.22);
   r(0,0,1440,971,g(0,971,'#ffde6400','#ffeca51a','#fff3bf43'));
   paving();water();r(0,955,1440,26,'#d6a177',4);
   for(let i=0;i<17;i++)r(i*88,956,6,23,'#834833')
  }
  if(night)nightSquare()
 }
 if(layer===1){
  if(road)motorway();
  if(river){railing();lamp(1194,1409,1.13);pennant(137,137);glow(321,316,262,'#fff09b',.37)}
  if(park)parkObjects();
  if(night){
   place(745,1398,.72,()=>place(-720,-1414,1,fountain));
   lamp(275,1480,1.05);lamp(1167,1487,1.08);
   windowsGlow(275,710,255);windowsGlow(1167,693,262);
   festoon(209,.03,226);festoon(721,-.22,114);
   for(let x of [275,1167]){glow(x,1516,182,'#feaf2d',.29);star(x-3,737,.86)}
  }
 }
 if(layer===2){
  if(road){
   // Near post geometry stays at the outer edges of frame.
   for(let side of [-1,1])place(side===1?1386:54,1392,1,()=>{
    r(-47,-488,94,486,'#fbedd5',7,13);r(-44,-408,88,146,ink,4);
    r(-18,-381,36,91,side===1?'#ffe56c':'#f74737',4,7)
   })
  }else{
   shrubs(-126,2051,1.21,false);shrubs(1569,1998,1.29,true);
   if(river){tree(-100,1395,1.53);glow(70,296,280,'#fff49f',.27)}
   if(night){
    for(let i=0;i<32;i++){
     let x=i%2?1306+rnd()*178:rnd()*148,y=rnd()*1960;
     o(x,y,8+rnd()*32,8+rnd()*23,pick(['#fff5b449','#eeae5b56','#a981e837']))
    }
   }
  }
 }
 c.restore()
}
