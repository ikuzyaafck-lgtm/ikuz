require('./verify.cjs')
const os=require('node:os');try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({lo:[{address:'127.0.0.1',family:'IPv4',internal:true}]})}
const {bundle}=require('@remotion/bundler'),{renderFrames,selectComposition}=require('@remotion/renderer'),path=require('path')
;(async()=>{
let [k,...a]=process.argv.slice(2)
let serveUrl=await bundle({entryPoint:path.resolve('entry'+k+'.tsx'),publicDir:null}),opts={serveUrl,browserExecutable:path.resolve('chrome.sh'),inputProps:{}}
let composition=await selectComposition({...opts,id:'Studio'})
await renderFrames({...opts,composition,outputDir:path.resolve(k+'frames'),imageFormat:'jpeg',jpegQuality:96,concurrency:4,...(a.length?{frames:a.map(Number)}:{}),onFrameUpdate:(n,i)=>{if(n%150===0||n===4)console.log(n,i)}})
})().catch(err=>{console.error(err);process.exit(1)})
