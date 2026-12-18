// yard97 — residential courtyard in the evening: apartment blocks, mid-layer side building with Mama's balcony
// (balcony floor y 760, x 120–520), Bolzplatz (red ash, white lines, mini goals), 4 street lamps (heads at YLAMP,
// lamp light drawn by the scene so they can switch on), bench x ~1950 drawn by the scene.
import {registerLoc,LW,LH} from '../kit'
export const LAMPS=[820,1290,1760,2230], YLAMP=600
registerLoc('yard97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#5d5aa8','#b47ab8','#ffa070','#ffc98a'),0)
  glow(1700,820,520,'#ffd9a0aa')
  for(let i=0;i<5;i++){const x=300+i*520,y=140+50*Math.sin(i*1.4);o(x,y,170,40,'#ffc0b066',0)}
  // far apartment blocks with balconies, a few lit windows
  const blk=(x,w,h,col)=>{const y=1040-h;r(x,y,w,h,col,7);r(x-10,y-20,w+20,24,'#6b4a72',6)
   for(let a=0;a<Math.floor(w/120);a++)for(let b=0;b<Math.floor(h/130);b++){const wx=x+30+a*120,wy=y+40+b*130,lit=(a*7+b*3)%5<2
    r(wx,wy,70,80,lit?'#ffd27a':'#5a4870',5,4);if(lit)glow(wx+35,wy+40,70,'#ffcf7a55');r(wx-12,wy+80,94,22,'#d9a088',5,4)}}
  blk(560,820,760,'#e8a88a');blk(1460,700,640,'#d98fa0');blk(2200,500,820,'#efb478')
  for(let i=0;i<12;i++)o(600+i*170,1040,100,70,i%2?'#4f7a4e':'#3f6b49',5)
  r(-20,1030,LW+40,LH,grad(0,1030,0,LH,'#7aa860','#5d8a4e'),5)
 }
 if(j===1){
  // side building (left) with Mama's balcony
  r(-40,0,560,1200,'#f0b88c',8);for(let b=0;b<3;b++)r(80,130+b*260,150,170,b===2?'#ffd27a':'#5a4870',6,6);r(300,130,150,170,'#ffd27a',6,6);glow(375,215,120,'#ffcf7a55')
  r(300,390,150,170,'#ffd27a',6,6);r(300,560,150,200,'#ffe2a0',6,6);glow(375,660,160,'#ffd98a66')
  r(100,760,440,28,'#c47a5a',7,6)
  r(-40,1100,560,100,'#d99a78',7)
  r(-20,1100,LW+40,440,grad(0,1100,0,1520,'#8fbd6a','#6f9e55'),6)            // lawn
  // Bolzplatz: red ash pitch with chain-link fence behind
  p(grad(0,1150,0,1420,'#d9805a','#c0603e'),7,620,1150,2360,1150,2480,1420,520,1420)
  line('#fff4e0',6,1490,1152,1500,1418);c.beginPath();c.ellipse(1495,1280,130,44,0,0,Math.PI*2);c.lineWidth=6;c.strokeStyle='#fff4e0';c.stroke()
  for(let x=620;x<=2360;x+=24)line('#4a4a5a66',2,x,920,x,1150)
  for(let k=0;k<12;k++)line('#4a4a5a44',2,620,930+k*20,2360,930+k*20)
  for(let x=620;x<=2360;x+=290)r(x-6,910,12,240,'#5b5f6b',4)
  for(const [x,s] of [[700,1],[2300,-1]]){line('#fff',12,x,1300,x,1150,x+s*140,1150,x+s*140,1300);line('#21142455',3,x,1300,x+s*140,1300)
   for(let k=1;k<5;k++)line('#ffffff88',2,x+s*k*28,1150,x+s*k*28,1300)}
  // street lamps (heads unlit here)
  for(const x of LAMPS){r(x-11,YLAMP,22,1360-YLAMP,'#2d3a4a',6);r(x-46,YLAMP-46,92,50,'#2d3a4a',6,10);o(x,YLAMP+12,32,20,'#8a8476',5)}
  r(-20,1420,LW+40,120,grad(0,1420,0,1520,'#b9a08a','#9a8270'),6)            // footpath
  for(let x=0;x<LW;x+=140)line('#00000022',3,x,1425,x-30,1520)
 }
 if(j===2){
  for(const x of [-80,LW+50]){o(x,1430,340,250,'#3e6d3f',7);o(x+(x<0?150:-150),1300,160,130,'#4f8a4a',6)}
 }
})
