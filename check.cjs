'use strict'
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process'), {createHash}=require('node:crypto')
const hash=data=>createHash('sha256').update(data).digest('hex')
function fileHash(file){
  const fd=fs.openSync(file,'r'), b=Buffer.allocUnsafe(1024*1024), h=createHash('sha256')
  try { for(let n;(n=fs.readSync(fd,b));) h.update(b.subarray(0,n)) }
  finally {fs.closeSync(fd)}
  return h.digest('hex')
}
function parse(log,expected){
  assert(Number.isSafeInteger(expected)&&expected>0,'invalid expected frames')
  const finals=[...log.matchAll(/^[ \t]*(?:\[info\]\s*)?frame=\s*(\d+)\b[^\r\n]*\bLsize=/gm)]
  assert(finals.length===1 && +finals[0][1]===expected,'missing/duplicate final or frame mismatch')
  assert(!/error while|invalid data|corrupt|conversion failed|error submitting|\[(?:error|fatal|panic)\]|decoding error|decode failed|[\0\uFFFD]/i.test(log),'damaged log or decoder error')
  assert(!/\berror (?:decoding|opening|filtering|initializing)|\bfailed to (?:decode|open|read)/i.test(log),'decoder error')
  const events=[],open={black:0,freeze:0,silence:0}
  for(const m of log.matchAll(/\b(black|freeze|silence)_(start|end)\b[ \t]*:?[ \t]*([^\s|]*)/g)){
    assert(m[0].includes(':') && /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(m[3])&&Number.isFinite(+m[3]),'bad timestamp')
    if(m[2]==='end')assert(--open[m[1]]>=0,'unmatched event end')
    else {open[m[1]]++;events.push([m[1],+m[3]])}
  }
  return events
}
function scan(file,n,out){
  fs.mkdirSync(out)
  const before=fileHash(file), ff=process.env.FFMPEG||'ffmpeg'
  const args=['-nostdin','-hide_banner','-nostats','-loglevel','level+info','-xerror','-i',path.resolve(file),
    '-map','0:v:0','-map','0:a:0','-vf','blackdetect=d=0.15,freezedetect=n=-60dB:d=0.6',
    '-af','silencedetect=n=-45dB:d=1','-fps_mode','passthrough','-f','null','-']
  const log=path.join(out,'raw.log'),fd=fs.openSync(log,'wx')
  let r
  try {r=spawnSync(ff,args,{stdio:['ignore','ignore',fd],windowsHide:true})}finally{fs.closeSync(fd)}
  const meta={before,after:fileHash(file),ff,args,status:r.status,expected:n,log:fileHash(log),checker:fileHash(__filename)}
  fs.writeFileSync(path.join(out,'run.json'),JSON.stringify(meta))
  if(r.error)throw r.error
  assert(r.status===0&&before===meta.after,'decoder failed or source changed')
  return parse(fs.readFileSync(log,'utf8'),n)
}
function batch(plan,out){
  assert(Array.isArray(plan)&&plan.length,'empty plan')
  const ids=new Set(),counts={black:0,freeze:0,silence:0}
  let failed=0,first=0,sample
  const fd=fs.openSync(out,'wx')
  try{
    for(const [i,row] of plan.entries()){
      let events=[],error
      try{
        assert(typeof row?.id==='string'&&row.id.trim()&&!ids.has(row.id),'invalid or duplicate id')
        ids.add(row.id)
        switch(row.kind){
          case 'log': events=parse(row.log,row.frames); break
          case 'file':
            assert(fs.statSync(row.path).isFile(),'not file')
            if(row.sha256!==undefined)assert(fileHash(row.path)===row.sha256,'hash mismatch')
            break
          case 'equal':
            assert(Object.hasOwn(row,'actual')&&Object.hasOwn(row,'expected'),'missing data')
            if(!require('node:util').isDeepStrictEqual(row.actual,row.expected))throw Error('different')
            break
          case 'test': assert(row.status==='passed','not passed');break
          default: throw Error('unknown kind')
        }
      }catch(e){error=e.code==='ERR_ASSERTION'?e.message:e.code||e.message;failed++;first||=i+1}
      for(const [kind,t] of events){
        counts[kind]++
        sample??=[i+1,kind,t]
      }
      fs.writeFileSync(fd,JSON.stringify({line:i+1,id:row?.id,error,events})+'\n')
    }
  }finally{fs.closeSync(fd)}
  return {n:plan.length,failed,...(first?{first}:{}),...counts,...(sample?{sample}:{})}
}
module.exports={parse,batch}
if(require.main===module)try{
  const [mode,input,arg,out]=process.argv.slice(2)
  if(mode==='batch'){
    const result=batch(JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'')),arg)
    console.log(JSON.stringify(result))
    process.exitCode=result.failed?1:Object.values(result).slice(2).some(Boolean)?3:0
  }else{
    assert(['log','scan'].includes(mode),'use log, scan or batch')
    const events=mode==='scan'?scan(input,+arg,out):parse(fs.readFileSync(input,'utf8'),+arg)
    if(mode==='scan')fs.writeFileSync(path.join(out,'events.json'),JSON.stringify(events))
    const groups={black:[],freeze:[],silence:[]}
    for(const [k,t] of events)groups[k].push(t)
    console.log([arg,...Object.entries(groups).filter(([,v])=>v.length).map(([k,v])=>k[0]+(v.length<=6?v.join(','):'#'+v.length+'@'+v[0]))].join(' '))
    if(events.length)process.exitCode=3
  }
}catch(e){console.error('INCOMPLETE',e.message.slice(0,150));process.exitCode=2}
