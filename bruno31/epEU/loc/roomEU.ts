// roomEU — Bruno's bedroom today: bed, desk with laptop, poster, plant, window (night sky).
import {registerLoc,LW,LH} from '../kit'
// window glass (layer 0) for night/day light passes; bed (layer 1) top y 980, x 80..960; desk x 1880..2480 (laptop screen at 2150,935)
export const ROOMWIN={x:1725,y:245,w:510,h:470},LAPTOP=[2150,935]
registerLoc('roomEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#b7c9e8','#9fb3d8'),0)
  r(1700,220,560,520,'#e8e8f0',8,8);r(1725,245,510,470,grad(0,245,0,715,'#5fb6f0','#bfe6ff'),5);o(1840,330,70,26,'#fff',0);o(2100,300,60,22,'#fff',0)
  for(let k=0;k<6;k++){const x=1740+k*85,h=120+(k*53)%120;r(x,715-h,70,h,['#f2c9a0','#cfd8f0','#e8b8c8'][k%3],4);r(x+20,715-h+30,20,26,'#6fa0d0',0)}
  line('#e8e8f0',8,1980,245,1980,715)
  r(420,280,300,400,'#ff6a3d',7,6);o(570,420,90,90,'#ffcf3f',6);txt('GAME',570,600,48,'#fff')
  r(860,620,560,22,'#8a5a3a',6);for(let k=0;k<5;k++)r(880+k*100,520,70,100,['#e5302a','#2fb8d0','#ffcf3f','#7cc55a','#c45bff'][k],5,4)
  r(-20,1020,LW+40,30,'#7a86a8',5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,grad(0,1040,0,1520,'#b08a6a','#94704f'),6);for(let x=0;x<LW;x+=150)line('#00000022',3,x,1040,x-90,1520)
  // bed (left) + desk (right)
  r(80,980,880,200,'#5a6aa8',7,20);r(60,1170,920,90,'#8a5a3a',7,10);r(80,900,260,120,'#fffaf0',6,30);r(60,820,40,440,'#8a5a3a',6,8)
  r(1880,980,600,40,'#8a5a3a',7,6);r(1900,1020,30,300,'#8a5a3a',6);r(2430,1020,30,300,'#8a5a3a',6);r(2020,890,260,90,'#cfd3dc',6,8);r(1990,975,320,14,'#9aa3ad',5,4)
  o(1600,1320,90,40,'#2fb8d0',6)                                                       // round rug
 }
 if(j===2){o(-60,1460,260,200,'#3e6d3f',7)}
})
