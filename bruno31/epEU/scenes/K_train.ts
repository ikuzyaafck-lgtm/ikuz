import {T} from '../T'
import {world,shadow} from '../../core/style'
import {bruno} from '../../core/actors'
import {extra} from '../../core/friends'
export const lines=["delay", "delay2"]
export function draw(c,t,S){const u=(t-S.t0)/(S.t1-S.t0);const front=world(c,'train',true,u)
 for(let x=0;x<1920;x+=100){c.fillStyle='#f00';c.fillRect(x,0,2,1080)}for(let y=0;y<1080;y+=100){c.fillStyle='#f00';c.fillRect(0,y,1920,2)}
 shadow(c,960,1000,100);bruno(c,960,1000,650,t,{pose:'phone',face:'worried'});bruno(c,600,1000,650,t,{pose:'point',face:'worried'});bruno(c,1400,1000,650,t,{pose:'shrug',face:'worried'})
 const k=650/1156;c.fillStyle='#0f0';c.fillRect(960+382*k-5,1000-760*k-5,10,10);c.fillRect(600+541*k-5,1000-277*k-5,10,10)
 front()}
export const sfx=():any[]=>[]
