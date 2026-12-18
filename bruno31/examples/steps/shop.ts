import {wurst} from "./actors";
export function shop(c:any,kind:string,layer:number){
 c.save(); c.lineJoin="round";c.lineCap="round"
 const ink="#211424",brass="#ffbf48",cream="#fff4d5",wood="#b6532d",deep="#663036",honey="#f39a46",shade="#301b4660";
 function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
 function end(f,w=6,k=ink){if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
 function r(x,y,w,h,f,l=6,d=0,k=ink){c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);end(f,l,k)}
 function o(x,y,a,b,f,w=6,t=0,k=ink){c.beginPath();c.ellipse(x,y,a,b,t,0,Math.PI*2);end(f,w,k)}
 function p(f,w,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f)c.closePath();end(f,w)}
 function line(k,w,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);end('',w,k)}
 function at(x,y,s,t,fn){c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);fn();c.restore()}
 const out=kind==='street',wine='#8e1232',red='#e53936',dark='#40172a',mint='#0b6662',gold=(y,h)=>grad(0,y,0,y+h,'#ffd15b','#fff7ad','#ffc337','#c46317','#ffda7e')
 function glow(x,y,a,k='#ffb52388'){let g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,k);g.addColorStop(1,'#ffb32600');o(x,y,a,a,g,0)}
 function star(x,y,s){at(x,y,s,0,()=>{glow(0,0,65);p('#fffee3',0,-32,0,-6,-5,0,-45,6,-5,32,0,6,5,0,45,-6,5)})}
 function bulb(x,y,s=1){at(x,y,s,0,()=>{o(0,0,12,12,'#ffe493',3);glow(0,0,47);o(0,0,7,7,'#ffffe2',0)})}
 function sign(){
 r(213,412,1040,218,shade,0,44)
 r(200,395,1040,218,gold(395,218),9,42)
 r(217,411,1006,186,grad(0,411,0,597,'#db1e2b','#930927','#560e23'),6,34)
 r(232,425,976,155,'',3,28,'#ffca65')
 c.font='900 111px Georgia, "DejaVu Serif", serif';c.textAlign='center';c.lineWidth=7;c.strokeStyle='#340d1f'
 for(let i of [7,0]){c.strokeText('WURST GmbH',720,542+i,808);c.fillStyle=i?'#af501b':gold(456,90);c.fillText('WURST GmbH',720,542+i,808)}
 for(let x of [272,1168]){p(gold(464,76),3,x,464,x+19,503,x,542,x-19,503);bulb(x,503,.73)}
 for(let i=0;i<17;i++){bulb(320+i*50,433,.45);bulb(320+i*50,571,.45)}
 star(315,408,.86);star(1095,591,.7)
 }
 function crest(x,y,s){at(x,y,s,0,()=>{
 o(9,18,142,146,shade,0);o(0,0,147,147,gold(-148,296),8);o(0,0,129,129,wine,5);o(0,0,119,119,grad(0,-120,0,120,'#07585b','#21a296'),5,0,'#ffcd56')
 for(let j=0;j<28;j++)o(137*Math.cos(.2244*j),137*Math.sin(.2244*j),4,4,cream,0)
 c.save();o(0,0,116,116,'',0);c.clip();wurst(c,-161,157,251,0,{face:'proud'});c.restore()
 star(-96,-98,.74)
 })}
 function sausage(x,y,s,a){at(x,y,s,a,()=>{
 p('#ed5a37',3,-57,0,-70,-8,-70,8);p('#ed5a37',3,57,0,70,-8,70,8)
 r(-59,-20,118,40,grad(0,-20,0,20,'#ff9b50','#f04a25','#a51f22','#792536'),5,19)
 line('#ffc376',5,-38,-10,10,-10);o(23,-10,4,3,cream,0)
 })}
 function chain(x,y,w,d,n){let last=[x,y];for(let j=1;j<=n;j++){let q=j/n,u=x+q*w,v=y+4*d*q*(1-q),dx=u-last[0],dy=v-last[1];line(dark,5,...last,u,v);sausage(u-dx/2,v-dy/2,Math.hypot(dx,dy)/137,Math.atan2(dy,dx));last=[u,v]}}
 function lantern(x,y,s){at(x,y,s,0,()=>{line(ink,10,0,-290,0,-86);o(0,-85,14,17,brass);p(mint,6,-77,-40,0,-84,77,-40);p(grad(0,-40,0,66,'#ffb729','#fffddd','#ffd974'),7,-64,-40,64,-40,43,66,-43,66);line(dark,6,-32,-40,-23,66);line(dark,6,32,-40,23,66);r(-50,65,100,15,brass,5);o(0,89,13,13,brass);glow(0,0,220)})}
 function cuts(x,y,s){at(x,y,s,0,()=>{
 o(0,0,169,36,cream,5);o(0,1,152,26,'#d7a278',3)
 for(let j=0;j<5;j++)sausage(-82+40*j,-22-j%2*22,.96,-.3)
 for(let j=0;j<4;j++){o(101-j*22,-33+j*6,39,42,'#ed9a65',4);o(101-j*22,-33+j*6,33,36,'#c42837',2);for(let z=0;z<7;z++)o(101-j*22+20*Math.sin(z*1.9),-33+j*6+21*Math.cos(z*1.9),4,3,cream,0)}
 })}
 function plant(x,y,s){at(x,y,s,0,()=>{
 o(0,20,145,35,shade,0)
 for(let i=0;i<19;i++){let a=69*Math.sin(i*1.7),b=-170-i*9;o(a,b,54,67,i%3?'#1a7151':'#549636',4,i);}for(let i=0;i<8;i++)bulb(77*Math.sin(i*2.7),-186-i*21,.76)
 p(wine,6,-108,-139,108,-139,81,12,-81,12);r(-118,-156,236,36,gold(-156,36),6,9);r(-89,-20,178,24,gold(-20,24),4,6)
 })}
 if(layer===0){
 if(out){
 r(-100,-100,1640,2440,grad(0,40,0,1500,'#252569','#a14e8b','#ff9163'),0)
 for(let j=0;j<2;j++){c.save();if(j){c.translate(1440,0);c.scale(-1,1)}
 r(-100,505,340,1220,'#916479');p('#542644',8,-165,526,15,184,257,526)
 for(let b=540;b<1540;b+=244){r(-82,b,319,30,dark);r(0,b+36,109,166,grad(0,b,0,b+200,'#ad5835','#ffd571'));line(ink,9,54,b+36,54,b+199);line(ink,8,0,b+98,110,b+98);line(dark,18,121,b+40,214,b+224)}
 c.restore()}
 r(112,-50,1216,1690,'#d69772',9)
 for(let j=0;j<4;j++){
 let x=112+j*304;r(x,-40,32,417,dark);line(dark,26,x+20,0,x+280,348);r(x+67,-55,195,309,grad(0,0,0,250,'#40244a','#ff9336','#ffe474'),10,9);line(dark,12,x+165,0,x+165,247);line(dark,12,x+68,105,x+262,105);r(x+40,236,248,62,wood,6)
 for(let n=0;n<10;n++){o(x+54+n*24,219+14*Math.sin(n),28,28,'#33884e',3);o(x+54+n*24,209+14*Math.sin(n),15,15,n%2?'#ff3e42':cream,2)}
 }
 r(87,310,1266,1295,dark,9);r(71,314,1298,56,gold(314,56));r(95,370,1250,278,wine)
 r(150,675,1140,860,grad(0,754,0,1460,'#66152b','#ec6736','#ffce6b','#853441'),8)
 for(let n=0;n<3;n++){let x=189+n*340;glow(x+160,1050,305);chain(x,812,353,135,4);cuts(x+147,1234,.95);cuts(x+147,1380,1.08)}
 for(let y of [1251,1405])r(155,y,1120,39,gold(y,39))
 for(let a of [202,620])p('#fffde531',0,a,1370,a+220,873,a+306,873,a+86,1370)
 r(112,1437,1200,181,wine);for(let x of [114,518,843,1240]){r(x,665,80,955,wine);r(x+13,675,9,923,brass,0)}
 r(902,799,338,808,wine,8);r(930,846,280,462,grad(0,846,0,1308,'#412347','#e49250'),5);r(930,1342,280,226,'',6,10,brass);r(942,1170,19,161,gold(1170,161),5,7)
 r(-100,1614,1640,762,grad(0,1614,0,2240,'#e09a76','#81546a','#312644'),0)
 for(let j=0;j<10;j++){let y=1620+28*j+j*j*5,w=108+j*13;for(let i=-1;i<15;i++)r(w*(i-j%2*.5),y,w,33+10*j,(i+j)%3?'#4936594d':'#fff2bb20',4,10,'#2516368c')}
 for(let a of [284,630,1130]){glow(a,1625,334);for(let j=0;j<21;j++)o(a+66*Math.sin(j*23),1641+j*23,28+23*Math.cos(j),4,'#ffc36940',0)}
 }else{
 r(-100,-100,1640,2440,grad(0,210,0,1500,dark,'#b24229','#f5a751','#843337'),0)
 for(let x=0;x<1430;x+=88)r(x,0,44,1740,'#ffdaa119',0)
 r(155,182,1130,1348,grad(0,182,0,1390,'#083d43','#15958b','#104d51'),9,117)
 r(172,201,1096,1302,'',7,99,brass)
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){let x=245+i*85,y=260+j*102;p('#ffeb9321',0,x-23,y,x,y-37,x+23,y,x,y+37)}
 for(let side of [0,1]){
 let x=side?1000:-17;
 r(x,730,452,860,dark,8,30)
 for(let j=0;j<3;j++){let y=763+235*j;r(x+24,y,403,205,grad(0,y,0,y+200,'#ffcd58','#b33923','#6d2029'),4)
 for(let n=0;n<5;n++){let a=x+65+n*78;r(a-28,y+46,56,149,n%2?mint:wine,5,15);r(a-22,y+34,44,24,brass,4,5);r(a-27,y+99,54,61,cream,3,4);p(wine,0,a-16,y+130,a,y+110,a+16,y+130,a,y+150)}
 cuts(x+213,y+191,1.01);r(x-7,y+199,466,33,gold(y+199,33),5,6)}
 }
 for(let x of [120,1320]){glow(x,833,377);p('#ffe59326',0,x-55,612,x+55,612,x+274,1455,x-274,1455)}
 }
 }
 if(layer===1){
 if(out){
 for(let j=0;j<14;j++){let x=90+90*j,f=j%2?red:cream;p(f,5,195+j*75,637,270+j*75,637,x+90,783,x,783);r(x,780,90,81,j%2?'#b7182f':'#ffc675',5,24);bulb(x+45,855,.85)}
 sign();crest(1071,1062,.84);lantern(154,955,.87);lantern(1284,955,.87)
 r(857,1594,427,46,'#b49391',5);r(824,1639,488,39,'#715168',6)
 plant(210,1670,1);plant(1262,1660,.92)
 }else{
 chain(-115,36,823,288,8);chain(708,36,848,288,8)
 chain(-180,310,527,348,7);chain(1093,310,527,348,7)
 lantern(113,504,1.15);lantern(1327,504,1.15)
 sign();crest(718,787,1.04)
 at(545,1000,1,0,()=>{
 r(-281,-17,562,616,dark,9,114)
 r(-269,-28,538,615,gold(-28,615),8,107)
 r(-251,-9,502,600,grad(-251,0,251,0,'#64112b','#c6233c','#84112b','#490f24'),7,90)
 for(let j=0;j<5;j++)for(let i=-2;i<=1;i++){let a=i*93+(j%2?47:0),b=93+j*102;line('#5c132b',4,a-32,b-30,a+32,b+30);line('#5c132b',4,a+32,b-30,a-32,b+30);o(a,b,9,9,brass,3)}
 for(let i of [-1,1]){r(i*253-52,336,104,197,wine,8,40);o(i*253,379,35,35,gold(344,70));for(let j=0;j<9;j++)o(i*230,74+30*j,6,6,brass,2)}
 r(-252,432,504,88,'#9b1d32',7,34)
 })
 }
 }
 if(layer===2&&!out){
 r(-90,1470,1620,815,grad(0,1470,0,2240,'#fff2d6','#cb8c71','#502239'),8)
 r(-90,1568,1620,695,dark,7)
 for(let j=0;j<4;j++){let x=34+350*j;r(x,1646,319,526,grad(x,1646,x,2140,wine,'#5e152d','#360e21'),7,21);r(x+15,1661,289,496,'',5,16,brass);p(brass,0,x+121,1880,x+158,1820,x+195,1880,x+158,1940)}
 r(-90,1534,1620,56,gold(1534,56));line(cream,7,0,1481,1440,1481)
 cuts(1270,1473,1.13);cuts(54,1477,1.2)
 star(261,1554,.8)
 }
 if(layer===2&&out){for(let j=0;j<15;j++){let x=j*118-110,y=110+135*Math.sin(j*.2244);line(ink,4,x,y,x+118,110+135*Math.sin((j+1)*.2244));bulb(x,y,1.14)}}
 c.restore()
}
