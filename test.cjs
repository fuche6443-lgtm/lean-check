const fs=require('node:fs'),a=require('node:assert/strict'),p=require('node:path')
const dir=fs.mkdtempSync(p.join(require('node:os').tmpdir(),'lean-'))
const {parse}=require('./check.cjs')
const end='frame= 24 Lsize=N/A'
function run(code,...args){
 const r=require('node:child_process').spawnSync(process.execPath,[p.join(__dirname,'check.cjs'),...args],{cwd:dir,encoding:'utf8'})
 a.equal(r.status,code,r.stderr)
 return r.stdout.trim()
}
try{
 a.deepEqual(parse(end,24),[])
 for(const x of ['Error decoding stream #0:0: bad packet','silence_end: 5 | silence_duration: 2','freeze_end: 0'])
   a.throws(()=>parse(x+'\n'+end,24))
 a.deepEqual(parse('black_start:0 black_end:1\n'+end,24),[['black',0]])
 for(const bad of ['corrupt\n'+end,end+'\n'+end,'[fatal] bad\n'+end,'silence_start: ??\n'+end,'','frame=23 Lsize=N/A'])a.throws(()=>parse(bad,24))
 const log='black_start:0 freeze_start: 1 silence_start: 2.2\n[info] '+end
 fs.writeFileSync(p.join(dir,'x'),log)
 a.equal(run(3,'log','x','24'),'24 b0 f1 s2.2')
 run(2,'log','x','25')
 const rows=[{kind:'file',path:'x'},{kind:'file',path:'missing'},{kind:'equal',expected:[1],actual:[1]},{kind:'test',status:'skipped'},{kind:'log',log,frames:24},{kind:'test',status:'passed'},{kind:'equal',expected:0,actual:false},{kind:'file',path:'x',sha256:'bad'}].map((v,i)=>({...v,id:String(i)}))
 rows.push(rows[0])
 fs.writeFileSync(p.join(dir,'plan'),JSON.stringify(rows))
 a.deepEqual(JSON.parse(run(1,'batch','plan','details')),{n:9,failed:5,first:2,black:1,freeze:1,silence:1,sample:[5,'black',0]})
 run(2,'batch','plan','details')
 const details=fs.readFileSync(p.join(dir,'details'),'utf8').trim().split('\n').map(JSON.parse)
 a.deepEqual(details.filter(x=>x.error).map(x=>x.line),[2,4,7,8,9])
 a.deepEqual(details[4].events,[['black',0],['freeze',1],['silence',2.2]])
 fs.writeFileSync(p.join(dir,'ok'),JSON.stringify([rows[0],rows[2],rows[5]]))
 a.equal(JSON.parse(run(0,'batch','ok','result')).failed,0)
 console.log('PASS')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
