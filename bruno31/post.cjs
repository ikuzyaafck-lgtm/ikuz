const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs')
require('esbuild').buildSync({entryPoints:['posters.ts'],bundle:true,platform:'node',outfile:'post-build.cjs'})
for(let [k,name] of Object.entries({S:'Schritte',G:'Gefahr',K:'Kartoffel'}))for(let i=1;i<=3;i++){let a=createCanvas(1080,1920);require('./post-build.cjs').poster(a.getContext('2d'),k,i);fs.writeFileSync(name+'_V2_'+i+'.jpg',a.toBuffer('image/jpeg',96))}
