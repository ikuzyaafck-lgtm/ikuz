const fs=require('fs'),crypto=require('crypto')
const manifest=require('./lock.json')
for(const [file,hash] of Object.entries(manifest)){
 if(!fs.existsSync(file)||crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==hash)throw Error('Bruno v1.0: check '+file)
}
console.log('Bruno v1.0 OK: '+Object.keys(manifest).length+' files')
