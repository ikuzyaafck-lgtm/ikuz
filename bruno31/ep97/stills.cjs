const os=require('node:os');try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({lo:[{address:'127.0.0.1',family:'IPv4',internal:true}]})}
const {bundle}=require('@remotion/bundler'),{renderStill,selectComposition}=require('@remotion/renderer'),path=require('path')
;(async()=>{const [entry,id,out,...fr]=process.argv.slice(2)
let serveUrl=await bundle({entryPoint:path.resolve(entry),publicDir:null}),browserExecutable=process.env.CHROME,opts={serveUrl,browserExecutable,inputProps:{}}
let composition=await selectComposition({...opts,id})
for(const f of fr){await renderStill({...opts,composition,frame:+f,output:out+'/f'+String(f).padStart(5,'0')+'.png',scale:+(process.env.SCALE||0.5)})}
})().catch(e=>{console.error(e);process.exit(1)})
