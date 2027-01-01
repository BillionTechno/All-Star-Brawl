const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
async function run(channel,input){
 const browser=await chromium.launch({channel})
 try{
 const p=await browser.newPage({offline:true}),errors=[],requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>requests.push(r.url()))
 const press=async(...keys)=>{for(const k of keys)await p.keyboard.press(k)}
 const ready=()=>p.waitForFunction(()=>!resources.waiting&&phase==='ready')
 await p.addInitScript(()=>{
  window.played=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   window.played.push([this.buffer,...args.slice(1)])
   return start.apply(this,args)
  }
  window.Audio=class extends Audio{constructor(){super();window.currentMusic=this}}
 })
 await p.goto(pathToFileURL(path.resolve(input)).href)
 await p.waitForFunction(()=>loaded)
 const single=await p.evaluate(()=>catalog.standalone)
 assert.equal(await p.evaluate(()=>phase),'home')
 assert(!requests.some(x=>/combat.js|sprites\/|stages\/(?!neon)/.test(x)))
 await press('w')
 await p.waitForFunction(()=>music.scene==='home'&&currentMusic.currentTime>0)
 await press('j','s','s','a','s','d','s','j')
 assert.deepEqual(await p.evaluate(()=>[music.label(2),music.label(3)]),['77%','77%'])
 assert(await p.locator('#credits').isVisible())
 await press('Escape','k','d','j');await ready()
 assert.equal(await p.evaluate(()=>mode.selectedIndex),1)
 await press('w','a')
 assert(await p.evaluate(()=>randomPick))
 await press('j','k')
 assert.equal(await p.evaluate(()=>slot),0)
 await p.selectOption('#mode',{index:3});await ready()
 await p.evaluate(()=>{choose(0,0);choose(1,1)})
 await press('s','s','j','ArrowDown','ArrowDown')
 assert.deepEqual(await p.evaluate(()=>picks),[6,7])
 await press('h','a','h')
 assert(!requests.some(x=>/combat.js|sprites\//.test(x)))
 await press('j','ArrowLeft','Escape','j','d','d','j')
 await p.waitForFunction(()=>phase==='intro')
 assert.equal(await p.evaluate(()=>stage),1)
 if(!single){
 const actors=new Set(requests.filter(x=>/combat.js|sprites\//.test(x)).map(x=>x.split('/characters/')[1].split('/')[1]))
 assert.deepEqual([...actors].sort(),['iron-man','spider-man'])
 assert(!requests.some(x=>/stages\/(snow|waterfall|underwater)\/layers/.test(x)))
 }
 await press('j');await p.waitForFunction(()=>phase==='play')
 await p.waitForFunction(()=>music.scene==='fight'&&currentMusic.currentTime>0)
 await press('Escape')
 await p.waitForFunction(()=>phase==='pause'&&currentMusic.paused)
 await press('Escape')
 await p.evaluate(()=>{
 const check=(ok,name)=>{if(!ok)throw Error(name)}
 setup()
 let [a,b]=fighters
 check(clock===90&&a.hp===150&&a.mp===25&&b.escapeMeter===100,'initial stats')
 a.mp=0;b.mp=283;a.escapeMeter=15;b.escapeMeter=83
 phase='result';delay=0;tick(.008)
 ;[a,b]=fighters
 check(phase==='intro'&&a.mp===0&&b.mp===283&&a.escapeMeter===50&&b.escapeMeter===83,'carry')
 phase='play'
 const strike=()=>hit(a,b,{n:3,dmg:10,force:10},0,0)
 const escape=()=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'Digit3'}))}
 strike();strike();escape()
 check(a.combo===2&&a.mp===16&&b.mp===293&&b.stun>0,'early input')
 b.escapeMeter=100;strike()
 b.y=-50;b.launched=true;a.attack={n:7}
 escape();check(b.stun>0,'super lock')
 a.attack={n:3};escape()
 check(!a.attack&&!a.combo&&!b.stun&&!b.launched&&b.escapeMeter===25&&invulnerable(b),'perfect air escape')
 strike();check(b.hp===120,'escape immunity')
 setup();[a,b]=fighters
 strike();strike();strike();b.hitAge=.18;escape()
 check(!b.stun&&b.escapeMeter===0&&a.stun===.3,'normal escape')
 setup();[a,b]=fighters;b.escapeMeter=0
 for(let i=1;i<=15;i++){
 strike()
 if(i===6)check(b.stun===.28*.9&&b.escapeMeter===28,'six hits')
 if(i===10)check(b.stun===.28*.75&&b.hp===62,'ten hits')
 }
 check(a.peak===15&&!a.combo&&b.hp===27&&!b.stun&&invulnerable(b),'automatic escape')
 setup();[a,b]=fighters
 strike();strike();strike();b.hitAge=.12
 const random=Math.random
 try{
 Math.random=()=>.5
 mode.selectedIndex=1;cpu(b,a,.008);check(b.stun>0,'easy delay')
 mode.selectedIndex=2;cpu(b,a,.008);check(!b.stun,'hard escape')
 }finally{Math.random=random;mode.selectedIndex=3}
 })
 await p.waitForFunction(()=>!currentMusic.paused)
 await p.evaluate(()=>{
  const first=music.track
  wins=[1,0];round=2;phase='intro';music.update()
  if(music.track!==first)throw Error('round restarted music')
  wins=[1,1];round=3;music.update()
  if(![26,29,31,39].includes(music.track))throw Error('deciding round')
  wins=[2,1];phase='result';music.update()
  if(music.track!==6)throw Error('victory music')
  phase='end';music.update()
 })
 await p.selectOption('#mode',{index:4});await ready()
 await p.waitForFunction(()=>cv.parentElement.dataset.page==='ready')
 const box=await p.locator('canvas').boundingBox()
 const click=(x,y)=>p.mouse.click(box.x+x*box.width/1120,box.y+y*box.height/560)
 const order=[0,1,2,3,4,5,15,16,17,18,6,7,8,12,13,14,9,10,11]
 for(const [index,id] of order.entries()){
 await click(352+index%5*104,158+Math.floor(index/5)*75)
 assert.equal(await p.evaluate(()=>picks[0]),id)
 }
 await press('w','w')
 assert.equal(await p.evaluate(()=>picks[0]),17)
 await click(355,158);await click(520,440);await click(455,159);await click(560,440)
 await click(842,412);await click(560,516)
 await p.waitForFunction(()=>phase==='play')
 assert.deepEqual(await p.evaluate(()=>[stage,...picks]),[4,0,1])
 await p.evaluate(()=>played.length=0)
 await press('r','j');await p.waitForFunction(()=>fighters[1].hp<150)
 assert.deepEqual(await p.evaluate(()=>played.map(([buf,t,d])=>{
  const bank=[catalog.hits,roster[0].voice,roster[1].voice].find(b=>b.buffer===buf)
  return Object.keys(bank.cues).find(key=>bank.cues[key][0]===t&&bank.cues[key][1]===d)
 })),['空挥拳','拳','轻击0','受击0'])
 await p.selectOption('#dummy',{index:1})
 await p.waitForFunction(()=>fighters[1].guard)
 await p.evaluate(()=>{music.toggle(2);played.length=0})
 await press('j');await p.waitForFunction(()=>played.length>=2)
 assert(await p.evaluate(()=>played.length===2&&played.every(([buf])=>buf===catalog.hits.buffer)&&played[1][1]===catalog.hits.cues['格挡'][0]))
 await p.evaluate(()=>{music.toggle(2);music.toggle(3);practice();played.length=0;action(fighters[0],3)})
 assert(await p.evaluate(()=>played.length===1&&played[0][0]===roster[0].voice.buffer))
 await p.evaluate(()=>music.toggle(3))
 await p.selectOption('#dummy',{index:0})
 for(const id of [0,1,2,3,4,5,6,7,8,12,13,14,15,16,17,18]){
 await p.evaluate(()=>reset());await ready()
 await p.evaluate(id=>{
 choose(0,id);choose(1,id===0?1:0);confirmChoice();confirmChoice();start()
 },id)
 await p.waitForFunction(()=>phase==='play')
 const results=await p.evaluate(()=>{
 const voice=fighters[0].hero.voice
 if(voice){
  if(!voice.buffer||Object.values(voice.cues).some(([t,d])=>t<0||d<=0||t+d>voice.buffer.duration))throw Error('Bad voice bank')
  played.length=0
  action(fighters[0],7)
  if(played[0]?.[0]!==voice.buffer||played[0][1]!==voice.cues.O[0])throw Error('Missing super voice')
 }
 $('energy').selectedIndex=1
 return fighters[0].hero.supers.map((m,i)=>{
 practice()
 const [a,q]=fighters
 action(a,7,false,0,i)
 let damage=0
 for(let frame=0;(a.attack||shots.length)&&frame<500;frame++){
 tick(.008)
 // Practice restores health after hitstun, sometimes before recovery ends.
 damage=Math.max(damage,150-q.hp)
 }
 let expected=0
 for(let j=0;j<m.count;j++)expected+=Math.ceil(strikeDamage(m,j)*(j<3?1:j<6?.9:.8))
 return [300-a.mp,a.peak===m.count&&(m.count<15?a.combo===m.count:a.combo===0&&q.title==='连击保护'),damage===expected]
 })
 })
 assert.deepEqual(results,[100,100,100,200,200,200].map(cost=>[cost,true,true]),'supers '+id)
 }
 await p.locator('#home').click()
 assert(await p.evaluate(()=>!arcade.some(a=>a.full)&&land.filter(Boolean).length===1))
 assert(!requests.some(x=>/^https?:/.test(x)))
 if(single)assert.equal(requests.length,1)
 assert.deepEqual(errors,[])
 console.log(channel,input,'OK')
 }finally{await browser.close()}
}
;(async()=>{for(const c of ['chrome','msedge'])for(const input of process.argv.slice(2))await run(c,input)})()
