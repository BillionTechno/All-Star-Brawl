const assert=require('node:assert/strict')
const {measure}=require('../quota.cjs')
const day=86400000,GB=1e9
let s={boot:'a',tx:0,days:{0:0},day:0}
for(const n of [99,100,149,150,179]){
 s=measure(s,'a',n*GB,day)
 assert.equal(s.level,n<100?0:n<150?100:150)
}
s=measure(JSON.parse(JSON.stringify(s)),'b',GB,2*day)
assert.equal(s.level,180)
assert.equal(measure(s,'b',GB,32*day).level,180)
assert.equal(measure(s,'b',GB,33*day).level,0)
assert.throws(()=>measure({...s,days:{}},'b',0,2*day))
assert.throws(()=>measure(s,'b',0,day))
assert.throws(()=>measure(s,'b',NaN,2*day))
// Exercise actual listener lifecycle with simulated NIC counters.
const quota=require('../quota.cjs')
let tick,level=0
quota.sample=()=>{if(level===null)throw Error('simulated read failure');return {level}}
process.env.HOST='0.0.0.0'
process.env.PORT='0'
const fs=require('node:fs'),read=fs.readFileSync
fs.readFileSync=(path,...args)=>path==='game.key'?'1'.repeat(32):read(path,...args)
const real=global.setInterval
global.setInterval=(f,n)=>{if(n===30000)tick=f}
const ws=require('ws'),WSS=ws.WebSocketServer
let opened=0,closed=0,disconnected=0
Object.defineProperty(ws,'WebSocketServer',{value:class{
 constructor(){opened++;this._server={};this.clients=[{terminate(){disconnected++}}]}
 on(){}
 close(){closed++}
}})
require('../relay.cjs')
for(level of [100,150,180,180,null])tick()
assert.deepEqual([opened,closed,disconnected],[1,1,1])
level=0;tick()
assert.equal(opened,2)
console.log('Traffic guard OK')
