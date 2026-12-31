// epNB/cast.ts — SHARED side-character looks for all three Nachbar episodes (e1–e3). Use these so the neighbours look the same in every
// part and episode. All via person(c,x,y,h,t,o,LOOK) from ./chars (core models with a recolour patch; long trousers / long skirt).
// Kralle has an extra prop (gold chain on the chest, never on the face): use kralle(...) instead of person().
import {shadow} from '../core/style'
import {person,Look} from './chars'
const TR=(c:string)=>({c,w:1.15,flare:.85})
// Frau Meyer (upstairs, elderly, white hair, glasses, green cardigan, brown skirt) — has a small dog in Teil 1
export const MEYER:Look={kind:'mum',patch:{hair:'#ece8e2',shirt:'#5f8f5a',shirtDark:'#4a7246',pants:'#6a4a3a',shoes:'#4a2e22',glasses:true},skirt:{c:'#6a4a3a',len:235}}
// Frau Becker (upstairs, grey hair, lilac blouse, blue skirt) — same as the approved Teil 2 teaser
export const BECKER:Look={kind:'mum',patch:{hair:'#c4bcc4',shirt:'#8a7ab8',shirtDark:'#6e5e9a',pants:'#8a7ab8',shoes:'#5a3a2a'},skirt:{c:'#4a5a7a',len:235}}
// Lena's mother («die Oma»): silver hair, plum cardigan, purple skirt
export const OMA:Look={kind:'mum',patch:{hair:'#d8d4d0',shirt:'#8a5a8a',shirtDark:'#6a4070',pants:'#4a3a4a',shoes:'#3a2a2a'},skirt:{c:'#5a4a6a',len:235}}
// Herr Vogel (retired lawyer, white hair, brown cardigan, dark trousers)
export const VOGEL:Look={kind:'drafter',patch:{hair:'#e8e8ea',shirt:'#6a5a4a',shirtDark:'#54463a',pants:'#3a3434',shoes:'#2a1a14'},trousers:TR('#3a3434')}
// police officer (no hat, no moustache)
export const COP:Look={kind:'officer',patch:{shirt:'#2c4f86',shirtDark:'#1c3460',pants:'#1c3460',hair:'#5a3a24',hat:'none',moustache:false},trousers:TR('#1c3460')}
// Kralle (loan shark): core 'rival' in a black-brown leather jacket, dark jeans
export const KRALLE:Look={kind:'rival',patch:{shirt:'#2a201c',shirtDark:'#1a1412',pants:'#22242c'},trousers:TR('#22242c')}
const CHAIN=(g,lw)=>{const PI=Math.PI;g.save();g.lineCap='round';g.strokeStyle='#211424';g.lineWidth=lw*2.2;g.beginPath();g.arc(256,40,110,.28*PI,.72*PI);g.stroke()
 g.strokeStyle='#ffd23a';g.lineWidth=lw*1.2;g.stroke();g.fillStyle='#ffd23a';g.strokeStyle='#211424';g.lineWidth=lw*.6;g.beginPath();g.arc(256,152,16,0,7);g.fill();g.stroke();g.restore()}
// chain is part of the model (drawn in the torso space, moves with him)
export function kralle(c,x,y,h,t,o:any={}){shadow(c,x,y,h*.24);person(c,x,y,h,t,{...o,bodyProp:CHAIN},KRALLE)}
// helper: any cast member with a contact shadow
export function castP(c,x,y,h,t,o,L:Look){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,L)}
