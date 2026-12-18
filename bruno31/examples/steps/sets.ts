export function sets(c:any,kind:string,layer:number){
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
 function glow(x,y,a,color='#fff9bcca'){let g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');o(x,y,a,a,g,0)}
 function glass(x,y,w,h){c.save();r(x,y,w,h,'',0);c.clip();for(let i=-1;i<=1;i++){let a=x+w*i+h*.43;for(let j of [0,1]){let u=a+j*141;p('#ffffff47',0,u,y,u+(j?31:105),y,u-h*.61+(j?31:105),y+h,u-h*.61,y+h)}}c.restore()}
 function plant(x,y,s){at(x,y,s,0,()=>{
 o(20,0,141,24,'#25234566',0)
 for(let i=0;i<11;i++){let a=(i%2?1:-1)*((10-i)*.135);at(0,-154,1,a,()=>{let h=365-18*(10-i);line('#184444',8,0,0,0,-h);o(0,-h,44,124,['#44b375','#007758','#96d933'][i%3],6);line('#d6ed80',4,0,-h+110,0,-h-92)})}
 p(grad(-102,0,106,0,'#ffecb4','#fffef7','#93a3b6'),7,-106,-199,106,-199,76,0,-76,0);r(-119,-220,238,42,cream,6,6)
 })}
 const steel='#354864',silver='#a7c7df',dark='#17283d',red='#f94435',cyan='#2dd0fb'
 function both(fn){for(let j=0;j<2;j++){c.save();if(j){c.translate(1440,0);c.scale(-1,1)}fn(j);c.restore()}}
 function floor(y,a,b,k){r(-10,y,1460,2260-y,grad(0,y,0,2240,a,b),6)
 for(let i=-6;i<=6;i++)line(k,4,720+i*176,y,720+i*520,2260)
 let h=40;while(y+h<2250){y+=h;line(k,4,0,y,1440,y);line('#ffffff56',4,0,y+4,1440,y+4);h*=1.53}
 }
 function lights(){for(let i of [235,720,1205]){p(steel,5,i-170,51,i+170,51,i+122,174,i-122,174);p('#fffee1',5,i-142,67,i+142,67,i+103,162,i-103,162);glow(i,105,250,'#fffada85')}}
 if(kind==='office'){
 if(!layer){
 r(-1,-1,1442,2242,grad(0,0,0,1300,'#3b87ee','#8feaff','#f8f6cd','#edbb9a'),0)
 for(let j=0;j<5;j++){let x=235*j,y=345+141*Math.sin(j*2.7);for(let i=-2;i<3;i++)o(x+64*i,y+8*i*i,90-10*Math.abs(i),73-14*Math.abs(i),'#fffbe6',0)}
 glow(320,480,500)
 for(let i=0;i<16;i++){let x=i*102,y=935-194*Math.cos(i*1.67);r(x,y,120,680,'#8eacc5',3,0,'#738fa6');r(x+8,y-18,62,18,'#7796aa',0);for(let j=1;j<11;j++)r(x+12,y+j*44,77,18,'#c3dce2',0)}
 for(let i=0;i<8;i++){let x=205*i-96,y=920-228*Math.sin(i*2.35);if(i===4)y=460
 line(steel,6,x+118,y+10,x+118,y-114);o(x+118,y-114,8,7,'#eb4a3e',2)
 r(x,y-38,110,56,'#9dacba',4)
 p('#5e708a',5,x+164,y,x+212,y+44,x+212,1420,x+164,1420)
 r(x,y,164,1010,grad(x,y,x+170,y+330,'#b9ecf7','#87b7d0','#6888b5'),5)
 for(let j=0;j<Math.ceil((1400-y)/56);j++)for(let m=0;m<3;m++)r(x+13+m*49,y+19+j*56,37,29,(i*2+m+j)%9?'#465e89':'#fff9b2',2,0,'#4c6284')}
 r(0,140,1440,1270,'#e1faff30',0);glass(0,144,1440,1270)
 for(let i=-1;i<=5;i++){let x=189+i*356;r(x,0,34,1440,steel,6);r(x+3,0,8,1402,cream,0)}
 r(0,0,1440,177,'#c49773',5);for(let i=0;i<6;i++)r(0,170+i*26,1440,19,'#ffdfa1',4)
 r(0,1390,1440,76,steel);floor(1460,'#a86849','#e5ad75','#703d36')
 for(let i=0;i<4;i++){let x=i*353-152;p('#fff7b863',0,x,1469,x+311,1469,x+951,2240,x+480,2240)}
 }
 if(layer===1){
 plant(158,1538,.93);plant(1337,1511,1.04)
 o(768,1583,620,94,shade,0)
 r(276,1242,915,345,grad(0,1242,0,1570,'#582634','#b65b38'),8,17)
 for(let x of [302,924])for(let i=0;i<3;i++){r(x,1260+i*102,240,92,'#af5032',5,9);r(x+66,1277+i*102,104,16,brass,4,6)}
 p('#f3ac62',8,139,1202,306,1077,1136,1077,1300,1202)
 r(139,1202,1162,56,'#793431',7,8);line('#ffd57e',7,148,1210,1280,1210)
 r(916,1145,180,25,silver,5,10);r(983,1045,52,105,steel)
 r(805,868,408,238,dark,7,17);r(818,881,382,209,grad(840,886,1165,1088,'#94d4e4','#4e6783'),4,11);o(1007,988,24,24,cream,0)
 for(let i=0;i<4;i++)r(267+(i%2)*18,1136-i*33,217,35,i%2?steel:red,4,6)
 r(542,1069,112,92,cream,6,14);o(656,1113,31,32,'',10,0,ink)
 }
 if(layer===2){plant(2,2284,1.18);glow(175,371,550,'#fff5b26e')}
 }
 if(kind==='laundry'){
 if(!layer){
 r(-1,-1,1442,2242,'#bce3e0',0)
 for(let i=-1;i<13;i++)for(let j=0;j<13;j++){let x=120*i+(j%2)*60,y=j*119;r(x,y,118,117,j===6||j===7?'#29aec2':(i+j)%3?'#dcefe9':'#bde6eb',3,7,'#6596a1');line('#ffffffbc',6,x+8,y+12,x+108,y+12)}
 r(0,0,1440,180,silver);lights()
 r(0,1471,1440,66,'#006681');floor(1534,'#67acbc','#d5efed','#498394')
 for(let i=0;i<4;i++){let x=i*312;p('#fffbd24a',0,x,1540,x+206,1540,x+876,2240,x+553,2240)}
 }
 if(layer===1){
 r(0,384,491,840,cream,7,12);r(14,403,451,791,grad(0,403,0,1180,'#46bef4','#deffff','#8ed970'))
 for(let i=0;i<8;i++)o(i*55+29,960+62*Math.sin(i*2),74,111,i%2?'#8aca47':'#79ae50',4)
 glass(16,410,438,768);r(0,746,460,24,cream,5);r(233,405,28,787,cream,5);r(0,1180,532,53,steel,6,11);flower(314,1182,1.22)
 r(641,370,789,742,'#2c6579',9,14)
 for(let j=0;j<2;j++){
 let y=681+j*349
 for(let i=0;i<4;i++){let x=694+183*i
 if((i+j)%2){for(let k=0;k<4;k++){r(x,y-55-k*55,164,55,['#f9d24a','#ff8b89','#fffbe1','#74e2db'][k],4,25);line('#ffffffaa',4,x+14,y-37-k*55,x+125,y-37-k*55)}}
 else {r(x+38,y-263,63,38,red,4,5);r(x+12,y-234,126,234,i===0?'#ffc82a':'#5ee4db',5,38);r(x+73,y-202,41,77,'#285873',4,19);o(x+72,y-77,55,50,'#fff6d8',4);o(x+72,y-77,30,30,cyan,4);o(x+61,y-87,8,8,cream,0)}
 }
 plank(616,y,838,47)}
 p('#feaf3c',7,103,1356,427,1356,381,1599,140,1599)
 for(let i=0;i<6;i++)o(131+i*50,1361,55,40+10*(i%3),[cream,'#ed7579','#669cd9'][i%3],5)
 r(83,1351,362,41,'#ffe062',6,13)
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)r(148+i*40,1410+j*58,24,37,'#a34731',3,8)
 }
 if(layer===2){glow(93,619,514,'#fff7b861');for(let i=0;i<8;i++){let x=i%2?1250+68*Math.cos(i):171+96*Math.cos(i),y=i*219+390,b=16+9*(i%4);o(x,y,b,b,'#c1f3ff3a',3,0,'#edffffbc');o(x-b*.29,y-b*.38,b*.29,b*.16,'#ffffffcd',0,-.6)}}
 }
 function flower(x,y,s){at(x,y,s,0,()=>{
 o(4,4,76,15,shade,0)
 for(let i=-2;i<=2;i++){let b=-141+Math.abs(i)*16;line("#354423",7,0,-44,i*27,b);o(i*30,-72,15,41,"#6dae43",4,i*.6);for(let j=0;j<6;j++)o(i*27+13*Math.cos(j*1.047),b+13*Math.sin(j*1.047),13,13,i%2?"#ff4860":"#fff7e2",2);o(i*27,b,9,9,brass,2)}
 p("#df5735",5,-53,-64,53,-64,40,0,-40,0);p("#872d38",0,15,-62,49,-62,36,-4,4,-4);r(-60,-77,120,21,"#ff9251",5,6)
 })}
 if(kind==='train'){
 if(layer===0){
 r(-1,-1,1442,2242,grad(0,0,0,1480,'#e1e4e6',cream,'#8aacc9'),0)
 p(grad(0,1240,0,2200,'#3a485e','#8696af'),6,473,1247,967,1247,2050,2300,-610,2300)
 both(()=>{
 p('#bdccdb',6,0,157,486,736,486,1251,0,1724)
 p('#5c7891',6,0,228,488,742,488,792,0,418)
 p('#fff4ca',7,0,137,490,732,490,754,0,284)
 p('#fffdeb',6,284,-10,446,-10,648,725,598,725)
 p('#879bad',5,0,422,485,794,485,823,0,516)
 for(let x of [0,196,326,405,452]){
 let d=(720-x)/720,w=d*198
 p('#e9eff1',5,x,960-392*d,x+w,960-392*(d-w/720),x+w,960+380*(d-w/720),x,960+380*d)
 at(x+8,960,d*.91,0,()=>{
 c.transform(1,.51,0,1,0,0)
 p(grad(0,-401,0,273,'#58ccff','#dcfbfd','#a8de56','#4a9855'),6,0,-389,192,-389,192,156,0,355)
 line('#fcfff5aa',14,6,-74,182,-145);line('#f2fae6aa',25,6,104,181,9)
 }) }
 line('#f4d686',6,600,1246,85,2240)
 })
 for(let i=0;i<8;i++){let y=706-12*i*i;line('#53667d',4,720-(965-y)*.25,y,720+(965-y)*.25,y)}
 r(481,714,478,538,'#d7e5ed',6,26);r(585,789,270,457,steel,4,14)
 r(596,799,248,434,grad(0,805,0,1246,'#cbf0f7','#4389ad'),5,11);glass(601,801,238,431)
 r(596,979,248,26,red,3);r(712,795,16,449,cream,4)
 r(596,728,248,54,dark,5,8);text("ICE   •   Berlin",720,766,29,cream)
 }
 function seat(x,y,s){at(x,y,s,0,()=>{
 o(-12,10,277,41,shade,0)
 r(-213,-199,323,213,dark,8,18);r(-281,-308,492,174,steel,8,54)
 r(-236,-858,415,647,grad(-266,-850,166,-194,'#618abe','#2c5694','#172e5a'),9,62)
 r(-213,-823,372,159,'#305184',6,49);r(-150,-853,224,143,cream,5,14);r(-150,-753,224,22,red,0)
 r(-187,-614,310,259,'#758cad',7,26);r(-173,-595,283,223,'#a0b7ce',4,18);r(-72,-629,77,32,steel,6,11)
 for(let k=0;k<6;k++)line('#162d4e',5,-172,-321+k*12,114,-321+k*12)
 r(171,-421,57,244,steel,7,17);r(152,-434,93,67,'#b4d7e8',7,18)
 line('#a0dfff',5,161,-737,161,-471)
 })}
 if(layer===1)both(()=>{for(let s of [.37,.44,.55,.72,.96,1.27])seat(720-485*s,968+821*s,s)})
 if(layer===2){both(()=>seat(-143,2274,1.6));glow(225,435,418,'#fff9c890')}
 }
 if(kind==='gym'){
 if(!layer){
 r(-2,-2,1444,2244,steel,0);lights()
 r(-20,209,1480,100,red);r(-10,325,1460,1042,grad(40,350,1100,1150,'#90dcfa','#c8ebf3','#6693b1'),5)
 for(let i=0;i<7;i++){
 let x=i*244-76;r(x,469,196,624,'#37537a',6,22);r(x+9,486,178,560,grad(0,484,0,1032,'#56b2fb','#fff4ba','#87b44c'),5)
 r(x+88,484,14,560,steel,4);r(x,809,190,14,steel,4)
 }
 for(let i=0;i<4;i++){let x=i*416+86;r(x,764,24,497,dark);r(x+252,764,24,497,dark);r(x-46,855,380,14,silver)
 for(let u of [x-42,x+284]){r(u,784,44,169,'#ff5533',5,14);r(u+12,790,12,153,'#ffa24c',2)}
 r(x+9,1129,270,51,'#334d77',6,12)}
 r(0,328,1440,1045,'#bcf3ff60',0);glass(0,328,1440,1045)
 for(let i=0;i<4;i++)r(159+i*379,313,22,1052,silver,4)
 r(0,1360,1440,46,red);floor(1407,'#354362','#566787','#22273c')
 r(0,254,1440,18,cream,4);glow(313,288,318,'#ffcca27b')
 }
 function runner(x,y,s){at(x,y,s,0,()=>{
 o(-50,0,340,50,shade,0)
 p(steel,8,-198,-279,148,-279,148,-10,-332,-10);p(dark,7,-158,-259,126,-259,115,-46,-257,-46)
 for(let j=0;j<7;j++)line('#58687d',3,-164-j*13,-236+j*28,109,-236+j*28)
 r(-331,-41,477,61,steel,7,17);r(-271,-24,333,17,red,3,7)
 for(let z of [-182,139]){line(ink,43,z,-282,z+34,-669);line(silver,28,z,-282,z+34,-669);line(ink,43,z+24,-557,z-42,-525);line(steel,30,z+24,-557,z-42,-525)}
 r(-209,-822,437,186,steel,9,38)
 r(-165,-797,349,91,dark,6,16)
 for(let i=0;i<17;i++)r(-146+i*18,-727-42*Math.abs(Math.sin(i*.48)),11,10+42*Math.abs(Math.sin(i*.48)),i<11?cyan:red,0)
 r(-44,-690,94,37,red,4,12);for(let z of [-115,-78,91,128])o(z,-670,12,12,cream,4)
 })}
 if(layer===1){runner(720,1453,.82);both(()=>runner(284,1629,1.04))}
 if(layer===2){both(()=>{for(let j of [0,1]){let y=1849+j*218;r(-48,y,348,72,steel,7);r(58,y-112,213,28,silver);for(let x of [41,88,209,258]){r(x,y-181,44,178,dark,7,14);r(x+7,y-152,30,18,red,2)}}})}
 }
 c.restore()
}
