export function fair(c:any,kind:string,layer:number) {
 const ink='#241a30',sun='#fff2bf',red='#f14137',navy='#253556',mint='#148994',shadow='#362e6344'
 let seed=kind.length+layer*979
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
 function grad(y:number,h:number,...colors:string[]){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function end(f:any,w=0,s=ink){if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
 function box(x:number,y:number,a:number,b:number,f:any,w=0,t=0){c.beginPath();c.roundRect(x,y,a,b,t);end(f,w)}
 function oval(x:number,y:number,a:number,b:number,f:any,w=0){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);end(f,w)}
 function poly(v:number[],f:any,w=0,s=ink){c.beginPath();v.forEach((n,i)=>{if(!(i%2))c.lineTo(n,v[i+1])});if(f)c.closePath();end(f,w,s)}
 function line(v:number[],s=ink,w=5){poly(v,null,w,s)}
 function arch(x:number,y:number,r:number,b:number,f:any,w=5){c.beginPath();c.moveTo(x-r,b);c.arc(x,y+r,r,Math.PI,2*Math.PI);c.lineTo(x+r,b);c.closePath();end(f,w)}
 function glow(x:number,y:number,r:number,s:string){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,s);g.addColorStop(1,'#ffb74600');oval(x,y,r,r,g)}
 function label(x:number,y:number,t:string,h:number,f=sun){c.font='900 '+h+'px DejaVu Sans';c.textAlign='center';c.strokeStyle=ink;c.lineWidth=h*.09;c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y)}
 function shrub(x:number,y:number,r:number){
 for(let j=0;j<20;j++){let dx=(rand()-.5)*r*1.65,dy=-rand()*r*.45
 oval(x+dx,y+dy,r*.29,r*.3,grad(y-r*.75,r*.9,'#def65d','#549643','#154451'),3)}
 for(let j=0;j<42;j++){let dx=(rand()-.5)*r*1.78,dy=-rand()*r*.55
 oval(x+dx,y+dy,r*.075,r*.075,['#ff722a','#fff2c5','#f7325c'][j%3],2);oval(x+dx-2,y+dy,r*.03,r*.03,'#ffcb13')}
 }
 function building(x:number,y:number,w:number,col:string){
 box(x,y,w,1480-y,col,5);box(x,y,w*.2,1480-y,shadow)
 poly([x-13,y,x+44,y-88,x+w-44,y-88,x+w+13,y],'#c44c37',6)
 box(x-12,y,w+24,21,sun,5);box(x,y+21,w,32,shadow)
 for(let b=y+74;b<1360;b+=204){for(let j=1;j<=3;j++){let a=x+w*j/4
 arch(a,b,32,b+117,sun,3);arch(a,b+9,24,b+114,grad(b,120,'#152c52','#6ca9b9'),3)
 line([a,b+13,a,b+110],sun,4);line([a-24,b+49,a+24,b+49],sun,4)
 box(a-39,b+109,78,12,sun,3);if(rand()>.56)shrub(a,b+107,34)}
 box(x,b+147,w,11,sun,3)}
 }
 c.save();c.lineJoin='round';c.lineCap='round'
 if(layer===0){
 box(0,0,1440,2240,grad(0,1380,'#1c84d8','#63dafa','#ffeeaf'))
 for(let i=0;i<16;i++){let x=rand()*1640-100,y=rand()*980
 for(let j=0;j<5;j++)oval(x+j*60,y,98,36+rand()*65,'#fff9df')}
 for(let j=0;j<3;j++)for(let x=0;x<1600;x+=140)oval(x,1370,270,120+rand()*(410-j*120),['#87bdaf','#589787','#357270'][j])
 if(kind==='plaza'){
 for(let j=0;j<5;j++)building(j*340-110,[610,810,900,740,560][j],340,['#f88b5d','#ffe398','#ff9169','#f9c178','#f57b56'][j])
 c.save();c.translate(1010,0)
 box(-122,440,244,1010,'#f8bf79',7);box(52,440,70,1010,shadow)
 box(-140,588,280,29,sun,6);box(-122,617,244,34,shadow)
 for(let i=-1;i<=1;i++)arch(i*72,451,29,575,navy)
 poly([-148,425,0,179,148,425],mint,6);poly([0,179,56,425,148,425],'#195071',4)
 box(-148,408,296,29,sun,6);oval(0,184,17,17,'#ffbf35',4)
 oval(0,754,93,93,sun,8)
 for(let j=0;j<12;j++){c.save();c.translate(0,754);c.rotate(j*Math.PI/6);line([0,-66,0,-78]);c.restore()}
 line([-36,725,0,754,45,710],ink,10);c.restore()
 }else if(kind==='fair'){
 c.save();c.translate(1030,720)
 for(let r of [272,312]){oval(0,0,r,r,null,19);oval(0,0,r,r,null,11);c.beginPath();c.arc(0,0,r,0,Math.PI*2);end(null,10,'#f74240')}
 for(let j=0;j<16;j++){c.rotate(Math.PI/8);line([0,0,0,307],sun,7);c.save();c.translate(0,310);c.rotate(-(j+1)*Math.PI/8)
 box(-36,0,72,80,['#ef3c5a','#ffaa01',mint][j%3],5,18);box(-29,12,58,39,navy,3,10);c.restore()}
 line([-159,766,0,0,159,766],navy,42);oval(0,0,54,54,'#ffc429',6);c.restore()
 const track=(x:number)=>1070-740*Math.exp(-((x-412)**2)/95100)-370*Math.exp(-((x-1460)**2)/70500)
 let pts:number[]=[]
 for(let x=-80;x<1600;x+=8){let y=track(x);pts.push(x,y)
 if(x%112===0){line([x,y,x,1460],ink,26);line([x,y,x,1460],mint,17);line([x,y+130,x+112,track(x+112)+390],navy,14);line([x,y+390,x+112,track(x+112)+130],navy,14)}}
 line(pts,ink,65);line(pts,red,54);line(pts,'#8e2341',27)
 for(let x=-80;x<1550;x+=32)line([x,track(x)-20,x,track(x)+20],'#ffc939',9)
 for(let i=0;i<4;i++){let x=277+i*86;c.save();c.translate(x,track(x)-66);c.rotate(Math.atan((track(x+3)-track(x))/3));box(-42,-53,84,83,'#ffba13',6,16);box(-22,-67,44,24,navy,5,9);oval(0,25,14,14,ink);c.restore()}
 }else{
 building(370,800,400,'#ffb25f');building(770,910,400,'#f88b56')
 }
 box(0,1450,1440,790,grad(1450,760,'#fff3c6','#edb992','#bb7f73'))
 for(let j=-13;j<14;j++)line([720+j*51,1450,720+j*495,2240],'#99597366',4)
 for(let y=1453;y<2240;y+=(y-1410)*.32){line([0,y,1440,y],'#86567088',4);line([0,y+4,1440,y+4],sun,3)}
 poly([0,1510,415,1450,1050,1450,0,1880],shadow);poly([1440,1570,1440,2110,670,1870],shadow)
 glow(123,288,770,'#fff7c0bf')
 }else if(layer===1){
 if(kind==='fair'){
 for(let i=0;i<4;i++){let x=i*445-145;box(x,1180,423,294,'#e57545',6);box(x+27,1230,369,141,navy,6)
 for(let j=0;j<10;j++){let a=x+j*42;oval(a+20,1314,17,28,['#fe4546','#fac00a','#5ed0ce'][j%3],4);line([a+20,1340,a+18,1365],sun,2)
 let k=j%2?sun:red;poly([a,1165,x+211,963,a+42,1165],k,3);box(a,1160,42,46,k,4,14)}
 box(x+190,902,8,79,ink);poly([x+193,901,x+288,924,x+193,946],red,4)}
 c.save();c.translate(720,762);c.rotate(-.08);box(-402,-98,804,196,'#df2e36',10,40);box(-375,-72,750,144,navy,6,21)
 for(let i=-12;i<=12;i++)for(let j of [-85,85])oval(i*30,j,8,8,'#fff6bb',2)
 label(0,31,'ZAHNBRECHER',84,'#ffdb41');c.restore()
 }else if(kind==='plaza'){
 c.save();c.translate(400,0)
 oval(0,1460,299,38,shadow);box(-125,1050,250,391,grad(1050,391,'#9891a2','#f1d4ae'),6);box(-125,1050,55,390,shadow)
 for(let y of [1030,1070,1390,1430])box(-160,y,320,36,sun,6)
 // bronze pigeon
 oval(9,1009,86,30,navy,5);line([-5,947,-5,991,29,991],ink,14)
 poly([-22,905,-215,888,-132,948,-5,948],'#215363',6)
 oval(0,891,129,86,'#32797c',8);oval(76,831,66,103,'#32797c',6);oval(88,757,71,68,'#48a79d',6)
 poly([145,738,209,766,143,778],'#f4bd55',6);oval(114,741,15,15,ink);oval(118,736,5,5,sun)
 poly([-151,931,-45,834,47,848,60,890,-11,932],'#195469',5)
 c.restore()
 for(let x of [51,1360]){box(x-15,900,30,578,navy,4);oval(x,1000,186,225,'#589335',5);shrub(x,1040,174);shrub(x,1460,175)}
 }else{
 for(let side of [-1,1]){c.save();c.translate(720,0);c.scale(side,1)
 for(let i=9;i>=0;i--){let s=Math.pow(.76,i);c.save();c.translate(0,1300);c.scale(s,s)
 box(563,-1470,520,1810,'#e67c50',7);arch(794,-715,178,281,grad(-760,920,navy,'#549aae'),12)
 for(let j=0;j<3;j++){box(625,-310+j*184,340,16,sun,5);for(let k=0;k<6;k++)box(640+k*50,-375+j*184,37,62,[red,'#fbba29',mint][k%3],4,6)}
 c.beginPath();c.moveTo(-8,-1670);c.lineTo(1120,-1670);c.lineTo(1120,420);c.lineTo(640,420);c.lineTo(640,-434);c.quadraticCurveTo(614,-1040,-8,-1040);c.closePath();end('#eba962',0)
 c.beginPath();c.arc(0,-400,640,-Math.PI/2,0);end(null,79,ink);end(null,65,sun);box(-5,-1071,12,61,sun)
 box(556,-405,161,790,grad(-405,800,'#f3c790','#fff1cb'),7);box(656,-405,61,790,shadow)
 for(let y of [-437,-390,300,355])box(524,y,225,59,sun,6)
 line([363,-1030,363,-795],ink,10);box(319,-802,88,121,'#ffe97b',8,20);poly([301,-794,363,-851,425,-794],navy,7);glow(363,-741,148,'#fff2a1ad')
 poly([550,416,770,416,200,600,-25,600],shadow)
 c.restore()}
 c.restore()}
 }
 if(kind!=='arcade'){line([0,381,420,525,930,509,1440,305],ink,5)
 for(let i=0;i<19;i++){let x=i*80,y=x<420?381+x*.342:x<930?525-(x-420)*.031:509-(x-930)*.4
 poly([x,y,x+65,y+(x<420?22:x>930?-26:-2),x+27,y+93],[red,'#ffb722',mint,'#ca4a94'][i%4],4)}}
 glow(70,520,640,'#ffdd8f70')
 }else{
 for(let x of [39,1410]){box(x-134,1840,268,345,'#b85444',9,46);shrub(x,1860,198);shrub(x,2050,180)
 for(let j=0;j<19;j++){let r=rand()*50+10;oval(x+rand()*260-130,rand()*1820,r,r,'#fff8bc55')}}
 }
 c.restore()
}
