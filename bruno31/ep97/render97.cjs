require('../verify.cjs')
const os=require('node:os');try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({lo:[{address:'127.0.0.1',family:'IPv4',internal:true}]})}
const {bundle}=require('@remotion/bundler'),{renderMedia,selectComposition}=require('@remotion/renderer'),path=require('path')
;(async()=>{
const [entry,id,out,range]=process.argv.slice(2)
let serveUrl=await bundle({entryPoint:path.resolve(entry),publicDir:null})
let opts={serveUrl,browserExecutable:process.env.CHROME,inputProps:{}}
let composition=await selectComposition({...opts,id})
await renderMedia({...opts,composition,outputLocation:out,codec:'h264',crf:16,concurrency:3,muted:true,overwrite:true,...(range?{frameRange:range.split('-').map(Number)}:{})})
})().catch(err=>{console.error(err);process.exit(1)})
