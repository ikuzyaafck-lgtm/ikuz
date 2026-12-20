// finalStadiumFB — the FINAL: same FC BLITZ stadium as stadiumNightFB (same anchors: GOAL, SPOT, fbS, FLOOD, BOARDS), evening/night,
// floodlights on, the stands PACKED: fans in blue/white (home) and a red away block on the left, scarves held up, arms up, waving flags,
// a blue balcony banner "FC BLITZ · UNSER STOLZ". A big video scoreboard hangs under the roof (far layer, SB) — draw the score with
// scoreboardFB(c,home,away,minute) inside v.far(). Day variant: 'finalStadiumDayFB'.
// Wurst/fans in the stands are dynamic: draw them in v.far() at standRow(x,k) (k 0 = front tier), h ≈ 0.9 * tier height… or, better for
// readable close shots, use a screen-space foreground crowd (see epFB/teaser_fb.tsx shot 5).
// Camera: as stadiumNightFB (Z ≥ .8; crane fy 300 → 900).
import {registerLoc} from '../../epMIL/kit'
import {drawStadium,SB,standTop} from './stadiumNightFB'
export * from './stadiumNightFB'
registerLoc('finalStadiumFB',(c,j,P)=>drawStadium(c,j,P,{night:true,full:true}))
registerLoc('finalStadiumDayFB',(c,j,P)=>drawStadium(c,j,P,{night:false,full:true}))
// tier base y in far-layer coords (same maths as the baked stands)
export function standRow(x:number,k:number){const YB=1060,NR=22;let tot=0,cum=0;for(let m=0;m<NR;m++){const h=Math.pow(.95,m);tot+=h;if(m<k)cum+=h}return YB-(YB-standTop(x))*cum/tot}
// big video scoreboard (far layer coords). minute: number (shows 60') or string ('90+4'). pop = seconds since the last goal (flashes)
export function scoreboardFB(c,home:number,away:number,minute:any,pop=9){
 const {x,y,w,h}=SB;c.save();c.lineJoin='round'
 for(const dx of [-w*.3,w*.3]){c.beginPath();c.moveTo(x+dx,y-120);c.lineTo(x+dx,y);c.lineWidth=10;c.strokeStyle='#3a4152';c.stroke()}
 c.beginPath();c.roundRect(x-w/2-14,y-14,w+28,h+28,18);c.fillStyle='#2a2f48';c.fill();c.lineWidth=8;c.strokeStyle='#211424';c.stroke()
 c.beginPath();c.roundRect(x-w/2,y,w,h,10);c.fillStyle='#070b1e';c.fill()
 const fl=pop<.8?(Math.sin(pop*30)>0?1:0):0
 if(fl){c.fillStyle='#1f56c8';c.fill()}
 c.font='900 44px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle='#ffffff';c.fillText('BLITZ',x-w*.32,y+46);c.fillStyle='#ff6a5a';c.fillText('ADLER',x+w*.32,y+46)
 c.font='900 110px Montserrat, sans-serif';c.fillStyle='#ffd23f';c.fillText(home+':'+away,x,y+h*.56)
 c.font='900 40px Montserrat, sans-serif';c.fillStyle='#9fe8ff';c.fillText(typeof minute==='number'?minute+"'":minute,x,y+h-26)
 c.restore()}
