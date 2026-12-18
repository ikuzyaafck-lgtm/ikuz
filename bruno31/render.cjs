require('./verify.cjs')
const os=require('node:os');try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({lo:[{address:'127.0.0.1',family:'IPv4',internal:true}]})}
const {bundle}=require('@remotion/bundler'),{renderMedia,selectComposition}=require('@remotion/renderer'),path=require('path')
;(async()=>{
let serveUrl=await bundle({entryPoint:path.resolve('index.tsx'),publicDir:null})
let browserExecutable=process.env.CHROME|| (process.platform==='linux'?await (await import('@sparticuz/chromium')).default.executablePath():undefined)
let opts={serveUrl,browserExecutable,inputProps:{}}
for(const id of process.argv.length>2?process.argv.slice(2):['Short','Long']){
let composition=await selectComposition({...opts,id})
await renderMedia({...opts,composition,outputLocation:id+'.mp4',codec:'h264',crf:16,concurrency:3,muted:true,overwrite:true})
}
})().catch(err=>{console.error(err);process.exit(1)})
