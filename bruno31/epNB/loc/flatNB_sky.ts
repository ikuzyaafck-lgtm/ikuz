// flatNB_sky — shared far layer (layer 0) for the Nachbar flat + stairwell: the view out of the windows onto the houses across the
// street. tod: 'day' (light blue sky, pastel facades, sun glints), 'evening' (violet → orange dusk, first lit windows),
// 'night' (deep navy, stars, moon, many warm lit windows). Used by flatNB_living, flatNB_kitchen, stairsNB (fills the whole 2600×1500).
import {LW,LH} from '../../epMIL/kit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export function skyNB(c,P,tod:TOD){
 const {r,o,p,line,glow,grad}=P;let s=17;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening'
 r(-40,-40,LW+80,LH+80,N?grad(0,0,0,1200,'#0b1230','#1b2856','#34406e'):E?grad(0,0,0,1200,'#2e2f6e','#7a4a8e','#e0788a','#ffb26a'):grad(0,0,0,1200,'#6fb4ec','#a6d4f4','#e4f2fa'),0)
 if(N){for(let k=0;k<90;k++){const x=rnd()*LW,y=rnd()*700;o(x,y,1.6+rnd()*2.4,1.6+rnd()*2.4,'#fff6d8',0)}
  glow(2050,260,260,'#dfe6ff55');o(2050,260,62,62,'#f6f0d6',4);o(2030,245,14,10,'#e2dbbd',0);o(2075,282,10,8,'#e2dbbd',0)}
 else if(E){glow(1500,820,700,'#ffcf8a88');o(1500,820,90,90,'#ffe6b0',0)}
 else{glow(500,180,360,'#fff6c888');for(const [x,y,w] of [[700,260,220],[1700,180,260],[2300,330,180]]){o(x,y,w,40,'#ffffffcc',0);o(x-w*.35,y-26,w*.5,36,'#ffffffdd',0);o(x+w*.3,y-18,w*.4,30,'#ffffffdd',0)}}
 // far roofs
 for(let x=-40;x<LW+40;){const w=160+rnd()*200,h=140+rnd()*160;r(x,700-h,w,h+400,N?'#1a2148':E?'#6a4a86':'#b9c6dc',0);x+=w}
 // houses across the street (Altbau facades) with windows
 const FC=N?['#2a2f5a','#343766','#2c3460','#3a3a68']:E?['#8a5a7a','#a06a78','#7a5a8a','#b07a7a']:['#f0d6a8','#e8b8a0','#cfe0c8','#f4e4c8','#e0c0d8']
 let x=-60,i=0
 while(x<LW+60){const w=380+rnd()*160,top=420+rnd()*120,col=FC[i++%FC.length]
  r(x,top,w,1200,col,5)
  // roof cornice + gable
  r(x-10,top-20,w+20,26,N?'#1c2040':E?'#5a3a5a':'#9a7a6a',4)
  if(rnd()<.5)p(N?'#22284e':E?'#6a4062':'#b06a52',5,x+w*.2,top-20,x+w*.5,top-110,x+w*.8,top-20)
  for(let a=0;a<4;a++)for(let b=0;b<6;b++){const wx=x+30+a*(w-60)/4+((w-60)/4-60)/2,wy=top+50+b*150
   const lit=N?rnd()<.55:E?rnd()<.3:false
   r(wx,wy,60,92,lit?(rnd()<.5?'#ffd77a':'#ffb45a'):(N?'#151a38':E?'#4a3a5e':'#7fa8c8'),4,3)
   if(lit){glow(wx+30,wy+46,70,'#ffcf6a66');line('#c0782a',3,wx+30,wy+4,wx+30,wy+88)}
   else if(!N&&!E){line('#ffffffaa',3,wx+10,wy+12,wx+22,wy+40)}
   r(wx-6,wy+92,72,10,N?'#1c2040':'#ffffffaa',3)}
  x+=w+6}
}
