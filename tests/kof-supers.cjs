const assert=require('node:assert/strict')
const compile=require('../src/battle/moves.js')

for(const id of require('../catalog.json').characters.filter(id=>id.startsWith('kof/'))){
 const dir='../characters/'+id+'/'
 const clips=require(dir+'animations.json')
 for(const [key,move] of Object.entries(require(dir+'moves.json')))clips[key].push(move)
 const {moves,supers,lowMoves,airMoves}=compile(require(dir+'character.json'),clips)
 assert.deepEqual(supers.map(m=>m?.cost),[100,100,100,200,200,200],id)
 const skills=[...moves.slice(1),...supers]
 const frames=['j','jj','jjj','k','kk','kkk'].map(k=>clips[k][1]).concat(skills.map(m=>m.frames))
 if(['kof/chang','kof/yashiro','kof/yamazaki','kof/leona'].includes(id)){
  for(const key of ['grab','slam','sling'])frames.push(clips[key][1])
  skills.push(...lowMoves,...airMoves)
  frames.push(...lowMoves.map(m=>m.frames),...airMoves.map(m=>m.frames))
  assert.ok(clips.crouch[1].at(-1)[3]<clips.idle[1][0][3],id)
 }
 const animations=frames.map(seq=>JSON.stringify(seq.map(f=>f.slice(0,4))))
 assert.equal(new Set(animations).size,animations.length,id)
 for(const m of skills){
  let time=0
  for(const f of m.frames){
   assert.ok(f[6]>time&&Number.isFinite(f[7]),id+' '+m.name)
   time=f[6]
   if(f.length>8)assert.ok(f[9]>f[12]&&f[11]>f[10],id+' '+m.name)
  }
  const hits=new Set(m.frames.map(f=>f[8]).filter(Number.isInteger))
  if(m.shot)hits.add(m.count-1)
  assert.deepEqual([...hits],Array.from({length:m.count},(_,i)=>i),id+' '+m.name)
 }
}
