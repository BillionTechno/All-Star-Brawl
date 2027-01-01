const fs=require('node:fs')
const GB=1e9
function measure(state,boot,tx,now){
 const day=Math.floor(now/86400000)
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 if(!boot||!valid(tx)||!valid(state.tx)||!state.boot||!valid(state.day)||day<state.day||
    !state.days||Array.isArray(state.days)||typeof state.days!=='object'||!(state.day in state.days))throw Error('Invalid counters or clock')
 const days={}
 for(const [d,n] of Object.entries(state.days)){
  if(!valid(+d)||+d>day||!valid(n))throw Error('Invalid usage history')
  if(day-Number(d)<32)days[d]=n
 }
 // Include traffic before installation and after NIC resets. Never reset at calendar month boundaries.
 const delta=boot===state.boot&&tx>=state.tx?tx-state.tx:tx
 days[day]=(days[day]||0)+delta
 const total=Object.values(days).reduce((a,b)=>a+b,0)
 const level=[180,150,100,0].find(n=>total>=n*GB)
 return {day,days,boot,tx,total,level}
}
function sample(file,init=false){
 const boot=fs.readFileSync('/proc/sys/kernel/random/boot_id','utf8').trim()
 const interfaces=fs.readdirSync('/sys/class/net').filter(name=>name!=='lo')
 if(!interfaces.length)throw Error('No network interface')
 const tx=interfaces.reduce((n,name)=>n+Number(fs.readFileSync('/sys/class/net/'+name+'/statistics/tx_bytes','utf8')),0)
 const old=init?{day:0,days:{0:0},boot,tx:0}:JSON.parse(fs.readFileSync(file,'utf8'))
 const next=measure(old,boot,tx,Date.now())
 if(init)fs.writeFileSync(file,JSON.stringify(next),{flag:'wx',mode:0o600})
 else{
  fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
 }
 return next
}
module.exports={measure,sample}
if(require.main===module&&process.argv[2]==='init')console.log('Initial usage (bytes)',sample('traffic.json',true).total)
