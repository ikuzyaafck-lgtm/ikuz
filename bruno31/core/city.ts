export function city(c:any,kind:string,layer:number){
  const bakery=kind==='backerei',glass=kind==='glass',ink='#251b2c',white='#fff3d4',shade='#2a326756'
  let n=1234+layer
  const rnd=()=>((n=n*16807%2147483647)/2147483647)
  const grad=(y:number,h:number,...colors:string[])=>{const a=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
  const finish=(f:any,w=0,k=ink)=>{if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}}
  const r=(x:number,y:number,w:number,h:number,f:any,s=0,b=0)=>{c.beginPath();c.roundRect(x,y,w,h,b);finish(f,s)}
  const o=(x:number,y:number,a:number,b:number,f:any,w=0)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);finish(f,w)}
  const p=(f:any,w:number,...a:number[])=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();finish(f,w)}
  const line=(x:number,y:number,u:number,v:number,w:number,k=ink)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish(null,w,k)}
  const label=(txt:string,x:number,y:number,s:number,f=white)=>{c.font='900 '+s+'px sans-serif';c.textAlign='center';c.fillStyle=f;c.fillText(txt,x,y)}
  function flower(x:number,y:number,w:number){
    p('#ab4230',4,x,y,x+w,y,x+w*.93,y+29,x+w*.08,y+29)
    for(let i=0;i<18;i++)o(x+w*rnd(),y-8-rnd()*19,12,15,['#338257','#54953b','#93bb47'][i%3],1)
    for(let i=0;i<14;i++){let a=x+w*rnd(),b=y-rnd()*39;o(a,b,9,10,['#f5264a','#ff8570','#ffcc41'][i%3],1);o(a-2,b-2,3,3,'#fff8c7')}
  }
  function house(x:number,y:number,w:number,f:string,half:boolean){
    const m=x+w/2,h=w*.53,k=half?'#643532':'#b26a4c'
    r(x,y,w,1480-y,f,5)
    p(f,5,x,y,m,y-h,x+w,y)
    p('#b8442d',5,m,y-h,m+w*.42,y-h-46,x+1.47*w,y-56,x+w,y+15)
    for(let j=0;j<12;j++)line(m+w*.042*j,y-h+h*j/12,m+w*.42+w*.042*j,y-h-43+h*j/12,5,'#782d2a')
    r(x+w,y,w*.55,1480-y,'#856579',4)
    for(let a of [-1,1]){line(m,y-h,m+a*w*.53,y+19,30,ink);line(m,y-h,m+a*w*.53,y+19,19,'#ec6739')}
    if(half){
      line(m,y-h+26,m,y,16,k)
      for(let d of [-1,1])line(m+d*w*.26,y-h*.45,m+d*w*.09,y,15,k)
    }
    o(m,y-h*.35,w*.08,w*.08,k,4);o(m,y-h*.35,w*.064,w*.064,'#315069')
    for(let b=y;b<1450;b+=w*.51){
      r(x,b,w,15,k,3);r(x,b+15,w,15,shade)
      for(let i=0;i<3;i++){
        const a=x+(i+.16)*w/3,l=w*.217,t=w*.30
        if(half)line(x+w*i/3,b+9,x+w*i/3,Math.min(1470,b+w*.51),14,k)
        r(a+11,b+70,l,t,shade)
        r(a,b+52,l,t,white,4,4);r(a+7,b+59,l-14,t-14,grad(b+52,t,'#243553','#77aec1'),3)
        p('#fff4de38',0,a+8,b+t*.73,a+l-8,b+63,a+l-8,b+89,a+8,b+t*.73+26)
        line(a+l/2,b+54,a+l/2,b+52+t,7,white);line(a,b+52+t*.37,a+l,b+52+t*.37,7,white)
        r(a-7,b+47+t,l+14,11,white,3)
        if(rnd()>.56)flower(a,b+44+t,l)
      }
    }
    p(shade,0,x,y+w*.39,x+w,Math.min(1480,y+w*1.1),x+w,1482,x,1482)
  }
  function tree(x:number,y:number,s:number){
    c.save();c.translate(x,y);c.scale(s,s)
    line(0,0,0,-410,48,ink);line(-4,0,-4,-410,34,'#995638')
    for(let i=0;i<120;i++){let a=rnd()*6.28,d=Math.sqrt(rnd()),u=Math.cos(a)*d*194,v=Math.sin(a)*d*240
      o(u,v-470,56,60,['#185455','#318258','#77a938','#b1d343'][Math.min(3,Math.max(0,Math.floor(1.7-(v+u)/126)))],1)}
    c.restore()
  }
  c.save();c.lineJoin='round';c.lineCap='round'
  if(layer===0){
    r(0,0,1440,2240,grad(0,1400,'#1b99e5','#92e4ff','#fff1bb'))
    for(let i=0;i<7;i++){let x=rnd()*1500,y=rnd()*600+140;for(let j=-3;j<=3;j++)o(x+j*57,y,80,40+(3-Math.abs(j))*rnd()*39,'#fff9e8')}
    if(!bakery){
      house(-100,487,428,'#ffe7a7',true);house(324,733,431,'#ffb888',false)
      house(752,560,418,'#fff4cd',true);house(1170,384,445,'#e2805c',false)
    }else{
      house(310,798,442,'#ffb898',false);house(-140,560,480,'#ffefcc',true)
    }
    tree(162,1470,1.42);tree(1242,1470,1.13)
    r(0,1460,1440,795,grad(1460,780,'#ffeabe','#dbad84','#c69473'),5)
    for(let i=-16;i<=16;i++)line(720+i*55,1464,720+i*316,2240,4,'#966550')
    for(let i=0;i<=11;i++)line(0,1462+i*11+i*i*5,1440,1462+i*11+i*i*5,4,'#9b6955')
    p(shade,0,0,1580,1300,2050,1440,2240,0,2240)
    if(!glass&&!bakery){
      r(0,1490,1440,770,grad(1490,750,'#968e92','#646178'),6)
      for(let i=0;i<6;i++)p('#fff4d8',1,870-i*8,1508+i*41+i*i*7,1040+i*30,1508+i*41+i*i*7,1054+i*30,1530+i*43+i*i*7,864-i*8,1530+i*43+i*i*7)
      p('#dc6144',7,0,1710,1440,1625,1440,1930,0,2100)
      for(let i=-1;i<7;i++)line(i*282,1740-i*17,i*282+163,1730-i*17,17,white)
      line(0,2074,1440,1905,21,white)
      c.save();c.transform(1,-.086,0,.49,449,1883)
      for(let x of [-120,120])o(x,0,66,66,null,0),c.lineWidth=14,c.strokeStyle=white,c.stroke()
      for(let [a,b,d,e] of [[-120,0,-54,-114],[-54,-114,0,0],[0,0,-120,0],[-45,-92,83,-92],[83,-92,0,0],[120,0,56,-136],[56,-136,105,-136],[-89,-114,-31,-114]])line(a,b,d,e,15,white)
      c.restore()
    }
    if(glass){
      r(0,0,1440,2240,grad(0,2240,'#1e366db8','#70baccad','#17576fcf','#092043df'))
      for(let i=0;i<38;i++)o(rnd()*1440,850+rnd()*780,rnd()*36+8,26,'#ffefbf39')
    }
    let sun=c.createRadialGradient(170,328,8,170,328,950);sun.addColorStop(0,'#fff7bebb');sun.addColorStop(1,'#ffe3ab00');r(0,0,1440,2240,sun)
  }
  if(layer===1){
    if(bakery){
      c.save();c.transform(1,-.124,0,1,411,83)
      r(0,-100,1210,1610,'#ffb65c',9)
      r(20,432,1174,1064,'#64332e',9)
      r(52,593,1094,712,grad(593,712,'#3b2137','#d97642','#ffdf8d'),8)
      for(let i=0;i<3;i++){
        const y=922+i*160
        r(57,y,1070,27,'#784032',6)
        for(let j=0;j<7;j++){
          let x=143+j*153
          if(i===2){o(x,y-38,64,32,'#bc5825',4);o(x,y-52,65,28,'#fd8ba3',4);o(x,y-56,20,9,'#7c3d31',4);for(let z=0;z<12;z++){let a=z*.52;line(x+44*Math.cos(a),y-54+17*Math.sin(a),x+44*Math.cos(a)+5,y-50+17*Math.sin(a),4,white)}}
          else {o(x,y-42,73,45,'#eb862e',4);o(x-5,y-59,59,23,'#ffc45c');for(let z=-1;z<=1;z++)line(x+z*28-8,y-72,x+z*28+6,y-51,11,'#aa4b22')}
        }
      }
      p('#ffffed39',0,54,784,154,597,318,597,54,1218)
      r(355,597,28,710,'#633934',6)
      r(32,1301,1108,57,'#ad5935',6)
      r(32,239,1108,180,'#6f3022',8,20)
      r(46,251,1070,154,'#a84629',4,15)
      label('BÄCKEREI',453,369,116)
      p(shade,0,-1,624,1114,624,1114,808,-1,773)
      for(let i=0;i<12;i++){
        let x=i*102,f=i%2?'#fff0c1':'#ec382d'
        p(f,5,x,427,x+102,427,x-62,627,x-164,627)
        r(x-164,611,102,100,i%2?'#ffd496':'#af242a',5,40)
        r(x-161,606,96,23,f)
      }
      c.restore()
      p(shade,0,413,1596,1440,1467,1440,1840,840,1716)
    }else if(glass){
      for(let x of [74,1204]){r(x,0,159,2240,'#3a2734',10);r(x+16,0,104,2240,'#92543e',5);r(x+18,0,16,2240,'#ffcf85')}
      r(0,0,1440,293,'#653533',9);r(0,255,1440,31,'#df9f55',6)
      r(0,1748,1440,500,'#623735',8);r(0,1756,1440,89,'#ffdc9b',7)
      for(let i=0;i<6;i++)r(i*266,1880,251,281,'#bd6036',6,9)
      p('#e9fffd32',0,240,775,517,296,745,296,240,1170)
      p('#ffffff23',0,240,1280,790,296,836,296,240,1360)
      p('#ffffff24',0,1192,821,700,1740,943,1740,1192,1304)
    }else{
      const x=1110
      r(x-17,664,39,874,'#556177',6);r(x-16,664,9,866,'#b1dacf')
      r(x-86,456,172,433,'#243047',8,30)
      for(let i=0;i<3;i++){
        const y=535+i*135
        o(x,y,62,62,'#151826',6);o(x,y,48,48,i===0?'#ff3e27':'#333448',5)
        if(!i){o(x-11,y-16,24,16,'#ffb464');o(x,y,69,69,'#ff2b2126')}
      }
      o(x,1033,110,110,white,8);o(x,1033,96,96,'#1f80cf',4)
      c.save();c.translate(x,1039);c.scale(.48,.48)
      for(let a of [-102,102]){o(a,18,51,51,null);c.strokeStyle=white;c.lineWidth=13;c.stroke()}
      for(let [a,b,d,e] of [[-102,18,-48,-80],[-48,-80,0,18],[0,18,-102,18],[-38,-59,68,-59],[68,-59,0,18],[102,18,49,-102],[49,-102,88,-102],[-78,-80,-26,-80]])line(a,b,d,e,13,white)
      c.restore()
      p(shade,0,1091,1540,1128,1540,1440,1620,1440,1655)
    }
    if(!glass){
      for(let i=0;i<18;i++){
        const x=i*82,y=bakery?99+49*Math.sin(i*.18):238+119*Math.sin(i*.18),u=bakery?99+49*Math.sin((i+1)*.18):238+119*Math.sin((i+1)*.18)
        line(x,y,x+82,u,5);p(['#ef4466','#ffce49','#4ac6c5','#f67f37'][i%4],3,x+4,y,x+78,u,x+43,y+95)
      }
    }
  }
  if(layer===2){
    for(let x of [25,1391]){
      r(x-74,1849,179,339,'#a84629',8,21)
      for(let i=0;i<65;i++){let h=rnd()*329,w=(rnd()-.5)*313;line(x,1934,x+w,1894-h,20,'#397443');o(x+w,1894-h,34,52,['#185450','#57a03b','#9ebc32'][i%3],3)}
      for(let i=0;i<12;i++){let u=x+(rnd()-.5)*325,y=1630+rnd()*212;o(u,y,31,34,i%2?'#f44456':'#ffb32a',3);o(u-7,y-6,11,11,white)}
    }
  }
  c.restore()
}
