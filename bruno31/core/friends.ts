type C=CanvasRenderingContext2D;
const ink='#070606', butter='#ffda16', cream='#fff8e9', teal='#06b3ae', ginger='#f58012';
const palette=[
 ['#ffe2bd','#6b3422','#c93e59','#54335c'],
 ['#edb68b','#302232','#367fd2','#273457'],
 ['#985539','#201926','#e88b25','#553847'],
 ['#ffd4ad','#ffbe38','#667044','#783e37'],
 ['#c47e50','#37231f','#8c4ac4','#313952'],
 ['#f9d1b7','#ce6225','#0b907a','#413261']
];
const paths=new Map<string,string[]>()
function person(c:C,x:number,y:number,h:number,t:number,pose:string,i:number,kit=''){
 const F=i===-1,G=i===-2,E=i>=0,K=F&&!!kit;
 const [skin,hair,shirt,pants]=K?['#ffd1a4',ginger,'#f4f6fb','#1f56c8']:F?['#ffd1a4',ginger,teal,'#23345d']:G?['#ffd8b7','#e3dee0','#b93357','#883858']:palette[i%6];
 const phone=pose==='phone',shock=pose==='shock'||pose==='ride',talk=pose==='talk'||phone;
 const phase=t*6+i*1.78, step=pose==='run'?Math.sin(t*14):pose==='ride'?Math.sin(t*43):E?Math.sin(phase):0;
 const bob=E?-5*Math.abs(Math.cos(phase)):1.5*Math.sin(phase*.61);
 const lw=3.35
 c.save();c.translate(x,y);c.scale(h/430,h/430);c.translate(0,-430);
 c.lineJoin='round';c.lineCap='round';
 function paint(f:string,w:number,col=ink){if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
 function p(d:string,f='',w=lw,col=ink){
  let a=paths.get(d);if(!a){a=d.match(/[MLQCZ]|-?[0-9.]+/g)!;paths.set(d,a)}
  c.beginPath()
  for(let n=0;n<a.length;){
   const op=a[n++]
   if(op==='M') c.moveTo(+a[n++],+a[n++])
   else if(op==='L') c.lineTo(+a[n++],+a[n++])
   else if(op==='Q')c.quadraticCurveTo(+a[n++],+a[n++],+a[n++],+a[n++])
   else if(op==='C')c.bezierCurveTo(+a[n++],+a[n++],+a[n++],+a[n++],+a[n++],+a[n++])
   else c.closePath()
  }paint(f,w,col)
 }
 function o(a:number,b:number,r:number,s:number,f:string,w=lw){c.beginPath();c.ellipse(a,b,r,s,0,0,Math.PI*2);paint(f,w)}
 function both(fn:(side:number)=>void){for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}}
 both(side=>{
  c.translate(26,350);c.rotate(-side*step*.37+(pose==='ride'?-.62:0));c.translate(-26,-350);
  const lift=E?Math.max(0,side*Math.cos(phase))*8:0
  c.translate(0,-lift-6*Math.abs(step))
  p('M17 356 L37 356 L36 413 L19 413 Z',skin)
  if(K){p('M15 382 L39 382 L38 414 L17 414 Z','#1f56c8');p('M16 389 L38 389','',2)}
  p('M16 427 Q15 402 27 406 Q34 399 47 408 Q59 413 57 427 Q37 431 16 427 Z',G?'#422331':K?'#1e1e26':cream)
  p('M17 421 Q36 424 57 421 M30 410 L36 406 M35 413 L42 409','',2,G?'#feeaa9':ink)
 })
 c.translate(0,bob)
 p('M-65 313 L62 313 L67 368 Q46 376 6 375 L2 347 L-4 375 Q-47 375 -66 368 Z',pants)
 p('M-9 346 L10 346','',3)
 c.save();if(E)c.scale(.77,1)
 both(side=>{
  if(phone&&side===1)return;
  c.translate(42,199);c.rotate(pose==='ride'?-1.57+step*.42:pose==='run'?1+step*side*.8:E?step*side*.45:Math.sin(phase*.63+side)*.036);c.translate(-42,-199)
  o(86,310,11,11,skin)
  p('M36 190 Q49 190 63 217 Q87 261 93 299 L74 304 L38 222 Z',shirt)
 })
 if(phone)p('M40 190 L83 178 L65 146 L91 135 C125 178 122 199 58 225 Z',shirt)
 p('M-76 304 L77 304 L72 328 Q-1 343 -71 328 Z',shirt)
 p('M-52 216 Q-75 268 -78 315 Q0 334 78 315 Q74 270 52 216 L42 191 Q0 176 -42 191 Z',shirt,0)
 if(!K&&(F||E&&i%3===0))p('M-60 236 Q0 247 60 236 Q66 252 70 274 Q0 286 -70 274 Z',F?butter:cream,0)
 if(K){c.save();c.font='900 italic 74px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=5;c.strokeStyle=ink;c.strokeText(kit,0,262);c.fillStyle='#1f56c8';c.fillText(kit,0,262);c.restore()}
 p('M-52 216 Q-75 268 -78 315 Q0 334 78 315 Q74 270 52 216')
 p('M-32 192 C-28 219 27 222 33 192',shirt,2.5)
 if(G){
  p('M-49 199 L-34 195 L-28 229 L28 229 L34 195 L49 199 L48 248 L73 359 Q0 379 -73 359 L-48 248 Z',cream)
  p('M-36 294 Q0 300 36 294 L34 332 Q0 343 -34 332 Z','#f6d5bd',2)
  p('M-17 266 C-17 243 17 243 17 266 Z','#f4ac45',2)
  p('M-8 255 L-5 261 M0 253 L3 259 M8 255 L11 261','',2,'#ac5029')
 }else if(E&&i%3===1){
  p('M-38 196 L0 218 L38 196 L27 233 L0 218 L-27 233 Z',cream,2.5)
  for(const yy of [238,264,290])o(0,yy,3,3,cream,1)
 }
 c.restore()
 c.save();c.translate(0,198);c.rotate(phone?.085:shock?-.08:Math.sin(phase*.45)*.033);c.translate(0,-198)
 if(!F){c.translate(0,-19);c.scale(1,1.10)}
 if(G)o(-15,58,34,30,hair)
 if(E&&i%2===0)p('M-82 176 C-95 -1 90 -1 82 176 Q0 213 -82 176 Z',hair)
 if(F)both(()=>{
  p('M44 76 Q64 77 78 94 Q90 94 90 87 Q106 98 89 112 Q95 113 98 107 Q112 129 88 134 Q100 155 66 164 L40 140 Z',hair)
 })
 both(()=>{o(70,148,13,16,skin);if(G)o(75,163,6,6,butter,2)})
 p('M-70 142 C-77 43 75 43 70 142 C70 221 -70 221 -70 142 Z',skin)
 if(F){
  both(()=>p('M42 77 Q41 107 60 114 C55 144 77 148 73 124 Q75 142 88 134 Q112 129 98 107 Q95 113 82 112 Q106 98 90 87 Q90 94 78 94 L55 74',hair,3))
  p('M-72 92 C-43 72 43 67 72 91 L72 68 L-72 66 Z',hair,0)
  p('M-19 35 Q-26 30 -21 25 Q-29 13 -15 12 Q-16 -2 -3 5 Q6 -4 11 7 Q24 3 19 16 Q27 21 20 27 Q25 35 15 38 Z',butter)
  p('M-62 68 C-48 16 47 16 62 68 Z',teal)
  p('M-34 53 Q-26 32 -9 30 M34 53 Q26 32 9 30','',2)
  p('M-70 90 Q-77 68 -66 61 Q0 36 66 61 Q77 68 70 90 Q67 97 58 92 Q0 58 -58 92 Q-67 97 -70 90 Z',teal)
  both(()=>p('M12 50 Q16 61 14 74 M36 53 Q43 64 39 80 M51 57 Q59 67 55 89','',2))
 }else{
  p('M-70 132 C-94 15 94 15 70 132 Q40 124 23 84 Q4 111 -52 112 L-64 143 Z',hair)
  if(G)p('M-56 106 Q-21 99 -5 76 M37 74 Q39 94 58 106','',3,'#aca3b0')
  if(E&&i%3===2)p('M-36 71 Q-6 69 -32 40 L-6 51 L-10 33 Q26 47 33 66',hair)
 }
 const blink=!shock&&((t+.43*i+13)%3.73)<.105
 both(side=>{
  const X=21
  if(F){for(const [a,b] of [[35,145],[47,144],[41,154]])o(a,b,2.6,2.6,'#ed7416',0)}
  else o(43,151,10,5,'rgba(233,91,92,.42)',0)
  if(G||E&&i%3===1)o(23,131,21,19,'rgba(255,255,255,.3)',2.6)
  if(blink||G&&pose==='smile'||E&&i%4===0)p('M14 128 Q21 117 29 128','',3)
  else if(shock){o(X,123,16,17,'#fffae9',3);o(X-side*5,123,2.9,3,ink,0)}
  else{o(X,126,7.2,11.6,ink,0);o(X-side*1.5,121,2.3,3.2,'white',0)}
  if(F&&side===1&&!shock&&!talk)p('M8 100 Q17 113 33 103','',3.3)
  else p(shock?'M10 92 Q20 79 31 91':'M12 94 Q22 84 32 96','',3.2)
 })
 if(G||E&&i%3===1)p('M-2 127 Q0 124 2 127','',2.4)
 if(shock)o(0,171,7,10,'#79202a',2.7)
 else if(talk||pose==='smile'&&!G){
  c.save();c.translate(0,159);c.scale(1,talk?.65+.34*Math.sin(30*t):1)
  p('M-20 0 Q0 5 20 0 Q17 25 0 25 Q-17 25 -20 0 Z','#721923',2.8)
  p('M-17 2 Q0 6 17 2 L16 7 Q0 10 -16 7 Z',cream,0)
  p('M-9 20 Q0 14 9 20 Q0 26 -9 20','#ed7474',0);c.restore()
 }else if(F)p('M5 167 Q22 169 30 154 M28 152 L33 157','',3)
 else p('M-14 160 Q0 174 14 160','',3)
 if(E&&i%6===5)p('M0 148 Q7 144 23 154 Q12 161 0 156 Q-12 161 -23 154 Q-7 144 0 148 Z',hair,2)
 if(phone){
  c.save();c.translate(75,136);c.rotate(-.29)
  p('M-11 -39 L10 -39 Q15 -39 15 -34 L15 33 Q15 39 10 39 L-10 39 Q-15 39 -15 33 L-15 -34 Q-15 -39 -11 -39 Z','#343648')
  o(-6,-29,4,4,'#80cae3',2);o(0,25,14,14,skin);c.restore()
 }
 c.restore();c.restore()
}
// outfit (approved by Kuzya 2026-12-30): felix(...,'12') = FC Blitz kit with that number, drawn as part of the model (beanie + hair unchanged)
export function felix(c:C,x:number,y:number,h:number,t:number,pose='idle',kit=''){person(c,x,y,h,t,pose,-1,kit)}
export function granny(c:C,x:number,y:number,h:number,t:number,pose='smile'){person(c,x,y,h,t,pose,-2)}
export function extra(c:C,x:number,y:number,h:number,t:number,index=0){person(c,x,y,h,t,'idle',Math.abs(Math.floor(index)))}
