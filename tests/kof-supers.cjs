const assert=require('node:assert/strict')
const compile=require('../src/battle/moves.js')

for(const id of require('../catalog.json').characters.filter(id=>id.startsWith('kof/'))){
 const dir='../characters/'+id+'/'
 const clips=require(dir+'animations.json')
 for(const [key,move] of Object.entries(require(dir+'moves.json')))clips[key].push(move)
 const {supers}=compile(require(dir+'character.json'),clips)
 assert.deepEqual(supers.map(m=>m?.cost),[75,75,75,100,100,100],id)
 const animations=supers.map(m=>JSON.stringify(m.frames.map(f=>f.slice(0,4))))
 assert.equal(new Set(animations).size,6,id)
 for(const m of supers){
  const hits=new Set(m.frames.map(f=>f[8]).filter(Number.isInteger))
  if(m.shot)hits.add(m.count-1)
  assert.deepEqual([...hits],Array.from({length:m.count},(_,i)=>i),id+' '+m.name)
 }
}
