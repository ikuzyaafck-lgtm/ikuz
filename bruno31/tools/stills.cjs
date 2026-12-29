// Parallel-safe stills: own bundle dir (removed at the end) + own port. usage like ep97/stills.cjs:
// SCALE=.5 node tools/stills.cjs <entry.tsx> <CompId> <outdir> frames…
const os=require('node:os');try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({lo:[{address:'127.0.0.1',family:'IPv4',internal:true}]})}
const {bundle}=require('@remotion/bundler'),{renderStill,selectComposition}=require('@remotion/renderer'),path=require('path'),fs=require('fs')
;(async()=>{const [entry,id,out,...fr]=process.argv.slice(2)
const outDir=path.join(os.tmpdir(),'rbundle-'+process.pid+'-'+Date.now()),port=40000+Math.floor(Math.random()*20000)
fs.mkdirSync(out,{recursive:true})
try{let serveUrl=await bundle({entryPoint:path.resolve(entry),publicDir:null,outDir}),browserExecutable=process.env.CHROME,opts={serveUrl,browserExecutable,inputProps:{},port}
let composition=await selectComposition({...opts,id})
for(const f of fr){await renderStill({...opts,composition,frame:+f,output:out+'/f'+String(f).padStart(5,'0')+'.png',scale:+(process.env.SCALE||0.5)})}}
finally{fs.rmSync(outDir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)})
