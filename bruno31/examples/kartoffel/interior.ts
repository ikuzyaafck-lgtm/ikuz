export function interior(c:any,kind:string,layer:number){
 c.save(); c.lineJoin="round";c.lineCap="round"
 const hall=kind==='hall',bed=kind==='bed',ink="#211424",brass="#ffbf48",cream="#fff4d5",wood="#b6532d",deep="#663036",honey="#f39a46",shade="#301b4660";
 function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
 function end(f,w=6,k=ink){if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
 function r(x,y,w,h,f,l=6,d=0,k=ink){c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);end(f,l,k)}
 function o(x,y,a,b,f,w=6,t=0,k=ink){c.beginPath();c.ellipse(x,y,a,b,t,0,Math.PI*2);end(f,w,k)}
 function p(f,w,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f)c.closePath();end(f,w)}
 function line(k,w,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);end('',w,k)}
 function at(x,y,s,t,fn){c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);fn();c.restore()}
 function text(a,x,y,h,f,k=ink){c.font='bold '+h+'px Georgia, serif';c.textAlign='center';c.lineWidth=h*.09;c.strokeStyle=k;c.strokeText(a,x,y);c.fillStyle=f;c.fillText(a,x,y)}
 function plank(x,y,w,h){r(x+8,y+12,w,h+12,shade,0);r(x,y,w,h,deep);r(x,y,w,h*.58,grad(x,y,x+w,y,"#ffa74d",wood),5);line("#ffdb91",4,x+4,y+4,x+w-5,y+4);for(let i=17;i<w;i+=155)o(x+i,y+h*.32,4,4,deep,0)}
 function flower(x,y,s){at(x,y,s,0,()=>{
 o(4,4,76,15,shade,0)
 for(let i=-2;i<=2;i++){let b=-141+Math.abs(i)*16;line("#354423",7,0,-44,i*27,b);o(i*30,-72,15,41,"#6dae43",4,i*.6);for(let j=0;j<6;j++)o(i*27+13*Math.cos(j*1.047),b+13*Math.sin(j*1.047),13,13,i%2?"#ff4860":"#fff7e2",2);o(i*27,b,9,9,brass,2)}
 p("#df5735",5,-53,-64,53,-64,40,0,-40,0);p("#872d38",0,15,-62,49,-62,36,-4,4,-4);r(-60,-77,120,21,"#ff9251",5,6)
 })}
 function pane(x,y,w,h){at(x,y,1,0,()=>{
 r(20,25,w,h,shade,0);r(-20,-20,w+40,h+40,wood,8,7);r(0,0,w,h,grad(0,0,0,h,"#35b8fa","#adf1fc","#fff5bc"),6)
 c.save();c.clip()
 for(let j=0;j<5;j++)o(40+j*57,120+29*Math.cos(j*1.9),62,49,"#fffef2",0)
 for(let i=-1;i<4;i++){let a=i*170,b=h*.55+(i%2)*82;r(a,b,170,h,i%2?"#ffc78d":"#fff1c7",5);p("#c64f42",5,a-12,b,a+84,b-118,a+181,b)
 for(let j=0;j<4;j++){let u=a+28+85*(j%2),v=b+36+139*Math.floor(j/2);r(u,v,40,78,"#669abd",4);r(u-8,v+75,56,12,cream,3)}
 line("#74392c",9,a,b+140,a+170,b+140)}
 for(let i=0;i<8;i++)o(i*63,h-27+24*Math.sin(i),68,85,i%2?"#97cf4b":"#509d49",3)
 p("#fffef946",0,0,h*.5,w*.8,0,w,0,0,h*.79)
 c.restore()
 r(w/2-9,0,18,h,cream,4);r(0,h*.32,w,19,cream,4);plank(-42,h,w+84,50)
 })}
 if(layer===0){
 r(-100,-100,1640,2440,hall?"#554269":"#f2b77f",0)
 r(80,90,1280,1480,hall?grad(0,110,0,1480,"#443762","#d38673","#90627b"):bed?grad(0,0,1370,500,"#fff7bc","#85d2cd","#4c9fae"):grad(0,0,1440,800,"#fffbc9","#ffc683","#d68961"),7)
 for(let i=0;i<24;i++)r(86+54*i,94,17,1420,"#fff7ca16",0)
 r(80,1160,1280,402,hall?"#493954":bed?"#367e89":"#873c31",6)
 for(let i=105;i<1360;i+=82)r(i,1165,64,395,"#ffffff16",3,6,"#29153488")
 plank(72,1130,1296,54);plank(72,1506,1296,64)
 for(let i of [0,1]){c.save();if(i){c.translate(1440,0);c.scale(-1,1)}
 p(hall?"#453350":"#d58c62",6,-40,-80,80,90,80,1570,-40,1690);r(70,80,62,1490,deep,6);c.restore()}
 plank(0,80,1440,87)
 r(-10,1570,1460,770,hall?grad(0,1570,0,2240,"#523a55","#93585b"):grad(0,1570,0,2240,"#b96838","#eaa66a","#f6bf7e"),6)
 for(let i=-9;i<=9;i++)line("#432437",5,720+i*126,1570,720+i*317,2290)
 for(let j of [1598,1643,1706,1802,1939,2138]){line("#512d38",5,0,j,1440,j);line("#ffde982f",6,0,j+6,1440,j+6)}
 if(!hall){pane(bed?130:33,bed?330:400,bed?532:326,bed?740:570)
 p("#fffab54a",0,0,405,365,369,1410,1598,1000,1570)
 p("#fff0a366",0,0,1710,624,1603,1320,1984,0,2214)}
 else {o(710,1790,533,169,"#311e3c",7);o(710,1784,510,155,"#a93c4d",6);o(710,1784,467,135,"#ffb44c",4);o(710,1784,442,122,"#b52e48",4)
 for(let i=-3;i<=3;i++){let x=710+i*110;p("#ee904a",3,x-52,1780,x,1749,x+52,1780,x,1811)}
 }
 }
 function bread(x,y,t,s=1,a=0){at(x,y,s,a,()=>{
 o(7,3,68,12,"#4d192e85",0)
 if(t==1){o(0,-29,72,37,grad(0,-64,0,3,"#ffc652","#c25720","#803127"),5)
 for(let j=-1;j<2;j++)o(j*32,-42,6,20,"#ffdb87",3,-.56,"#8d361a")
 }else if(t==2){
 for(let k of [ink,"#a64820","#e68025"]){c.beginPath();c.moveTo(37,-60);c.bezierCurveTo(32,-19,-74,24,-58,-41);c.bezierCurveTo(-40,-113,40,43,59,-31);c.bezierCurveTo(63,-77,10,-74,-33,-7);end('',k===ink?25:k==="#a64820"?17:10,k)}
 for(let j=0;j<8;j++)o(-48+j*14,-33+17*Math.sin(j*2.7),3,3,cream,0)
 }else if(t===3){
 o(0,-30,54,33,"#cb6323",5);o(0,-42,54,28,"#ff8daa",5);o(0,-42,16,8,deep,3)
 for(let i=0;i<9;i++)o(36*Math.cos(i*.7),-42+16*Math.sin(i*.7),6,2,[cream,"#4ae4f4",brass][i%3],0,i)
 }else{
 o(0,-32,52,36,grad(-15,-64,0,2,"#fff1a1","#f5a328","#c4551f"),5)
 for(let j=0;j<5;j++){let b=j*1.257;o(15*Math.cos(b),-42+10*Math.sin(b),16,4,"#ffe398",2,b+.26,"#ae541d")}
 }
 })}
 function lamp(x,y){line(ink,10,x,-50,x,y);o(x,y,21,30,brass);o(x,y+90,55,47,"#fffaaf");p("#14616a",7,x-32,y,x+32,y,x+117,y+83,x-117,y+83);r(x-126,y+76,252,22,brass,6,10)
 let g=c.createRadialGradient(x,y+104,4,x,y+104,190);g.addColorStop(0,"#fffbab98");g.addColorStop(1,"#fff39700");o(x,y+104,194,194,g,0)}
 if(kind==='bakery'){
 if(layer===1){
 r(380,476,981,893,deep,9,14)
 for(let k=0;k<4;k++){
 let y=674+k*204;r(409,y-170,922,175,grad(0,y-180,0,y,"#401e29","#8e4432"),6)
 for(let j=0;j<6;j++){let x=488+j*152;bread(x,y-58,k===0?1:k===1?2:k===2?0:3,1.08,-.06);bread(x+7,y-5,k===0?1:k===1?2:k===2?0:3,1.13,.03)}
 plank(359,y,1029,50)
 for(let j=0;j<3;j++){r(453+j*320,y-11,90,47,cream,4,6);line(deep,4,468+j*320,y+5,526+j*320,y+5);line(deep,3,471+j*320,y+19,503+j*320,y+19)}
 }
 flower(229,974,1.4)
 for(let i=0;i<5;i++){at(185+i*38,1382,1,-.38+i*.19,()=>{r(-33,-312,66,330,grad(-30,0,30,0,"#ffdb77","#d56521"),5,32);for(let j=0;j<5;j++)o(0,-267+44*j,24,7,"#ffeb98",3,-.54,"#a53b1f")})}
 p("#d67a32",7,83,1258,412,1258,358,1467,123,1467);for(let i=0;i<6;i++)line("#fbb854",7,108+i*6,1277+i*30,394-i*6,1277+i*30)
 r(364,241,735,209,deep,8,73);r(376,231,706,199,"#16535b",9,66);r(395,248,668,164,"",6,52,brass)
 text("Bäckerei",729,377,128,cream);lamp(206,303);lamp(1250,335)
 }
 if(layer===2){
 r(-25,1500,1500,810,wood,9);plank(-20,1490,1480,68)
 for(let k=0;k<3;k++){
 let y=1605+211*k;r(0,y,1440,207,"#692c23",7)
 for(let j=0;j<4;j++){let x=360*j;p("#ffc573",6,x+23,y+17,x+337,y+17,x+367,y+192,x-7,y+192)
 for(let i=0;i<6;i++)bread(x+66+(i%3)*115,y+87+Math.floor(i/3)*85,(j+k)%4,.94,(i%3-1)*.12)}
 plank(-40,y+184,1530,39)}
 r(-6,1494,1452,789,"#53e4ff1b",0)
 for(let j of [-240,760]){p("#fffdeb40",0,j,2220,j+414,1504,j+545,1504,j+131,2220);p("#fffee839",0,j+167,2220,j+580,1504,j+610,1504,j+197,2220)}
 for(let j of [125,1315])r(j,1484,35,800,"#386071",6)
 r(-10,1483,1460,34,brass,7);line(cream,5,0,1490,1440,1490)
 }}
 if(bed&&layer===1){
 for(let x of [141,651]){p("#ee6135",7,x-89,297,x+100,297,x+39,759,x+96,1118,x-90,1118,x-36,759)
 for(let i=-1;i<=1;i++)line("#ffae50",10,x+i*51,302,x+i*18,765,x+i*58,1112)
 r(x-55,737,110,37,brass,5,8)}
 plank(39,246,714,60);flower(346,1075,1.18)
 at(1043,584,1,.045,()=>{
 r(-197,-253,394,506,shade,0);r(-212,-274,390,500,wood);r(-185,-243,336,447,cream)
 r(-159,-218,284,390,"#55bfe2");o(9,-110,67,67,"#ffe868",4)
 p("#44769b",5,-158,20,-68,-119,90,144,-158,144);p("#fffafa",4,-115,-43,-68,-119,-12,-25,-57,-54,-83,-30)
 p("#28516b",5,125,-33,65,-99,-142,154,125,154);r(-155,70,276,98,"#57a770",0)
 for(let i=0;i<5;i++){let x=-113+49*i;p("#076767",4,x-26,123,x,-12+34*Math.sin(i),x+27,123)}
 })
 r(238,1075,977,634,deep,8,90);r(247,1022,940,652,wood,8,80);r(284,1069,868,568,honey,7,61)
 for(let i=0;i<7;i++)r(308+i*117,1109,113,480,"#d97536",4,36)
 for(let i=0;i<2;i++)at(514+419*i,1368,1,i?.09:-.09,()=>{r(-255,-200,510,413,"#99b2ce",8,73);r(-255,-238,510,399,cream,7,73);line("#cec2bb",7,-202,-139,-129,-90);line("#cec2bb",7,222,-99,121,-49)})
 plank(10,1329,290,60);r(21,1382,264,392,wood);r(41,1411,224,121,honey);o(153,1470,16,16,brass)
 for(let i of [-1,1]){o(160+69*i,1155,60,31,"#ec4235",6,i*.58);line(ink,15,160+i*54,1284,160+i*79,1323)}
 o(160,1224,96,96,"#e8422e");o(160,1224,80,80,cream);line(ink,8,161,1169,161,1224,211,1247)
 }
 if(bed&&layer===2){
 p("#2665a1",10,176,1540,1261,1540,1560,2300,-120,2300)
 c.save();c.clip()
 for(let j=0;j<7;j++){
 let y=1520+j*117;line("#2da6d3",54,-20,y,1490,y);line("#7cddf6",6,-20,y+38,1490,y+38)
 for(let i=-1;i<10;i++){let x=i*187+(j%2)*91;p("#ffdd70",4,x-23,y+62,x-5,y+58,x,y+41,x+7,y+58,x+24,y+62,x+7,y+68,x,y+84,x-5,y+68)}
 }
 p("#15244166",0,993,1521,1490,1521,1490,2300,1325,2300);c.restore()
 r(140,1482,1160,174,"#19527e",9,68);r(140,1472,1160,136,"#66cef1",8,60);line("#d7ffff",11,199,1491,1241,1491)
 }
 if(hall&&layer===1){
 r(379,294,682,1281,"#301c35",9,18);r(404,315,632,1249,"#bc6649",7);r(437,343,566,1217,"#813b3b",8)
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){let x=465+i*262,y=391+j*601;r(x,y,248,j?501:558,"#592a38",6,16);r(x+18,y+20,212,j?459:514,"#a9543f",5,12);line("#e1855c",8,x+13,y+465,x+13,y+13,x+231,y+13)}
 o(720,762,22,22,brass,6);o(720,762,10,10,ink,2)
 r(911,969,49,177,brass,6,16);o(935,1103,10,16,ink,3);r(809,992,148,34,"#ffcf70",6,15)
 r(440,1551,560,11,"#ffce87",0)
 plank(20,639,350,68)
 for(let i=0;i<3;i++){let x=76+i*110;o(x,678,15,15,brass);p(["#17758c","#c54c3a","#d58c35"][i],6,x,694,x+73,766,x+86,1027,x+57,1027,x+62,1162,x-65,1162,x-59,1028,x-91,1021,x-66,755)
 line(ink,4,x,715,x,1155);line(ink,4,x-44,844,x-56,1028);line(ink,4,x+38,817,x+54,1029)}
 r(1093,1138,353,495,deep,7);plank(1061,1097,416,67);flower(1207,1097,1.59)
 for(let j=0;j<3;j++){r(1113,1185+140*j,316,117,wood,6,8);o(1240,1241+j*140,17,17,brass)}
 for(let j of [0,1,2,3])at(j<2?99+j*82:1119+85*(j-2),1660+61*(j%2),1,0,()=>{
 o(10,11,115,22,shade,0);r(-82,-82,107,81,j<2?"#215e75":"#e7842c",6,19);o(42,-30,73,30,j<2?"#215e75":"#e7842c");r(-84,-16,203,26,cream,6,10);for(let i=0;i<3;i++)line(cream,6,13+i*14,-61,2+i*14,-41)})
 lamp(720,139)
 p("#211a5233",0,-100,720,510,1000,880,1680,0,1945)
 }
 c.restore()
}
