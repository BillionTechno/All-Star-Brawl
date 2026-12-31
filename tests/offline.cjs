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
 await p.goto(pathToFileURL(path.resolve(input)).href)
 await p.waitForFunction(()=>loaded)
 const single=await p.evaluate(()=>catalog.standalone)
 assert.equal(await p.evaluate(()=>phase),'home')
 assert(!requests.some(x=>/combat.js|sprites\/|stages\/(?!neon)/.test(x)))
 await press('w','j','s','s','j')
 assert(await p.locator('#credits').isVisible())
 await press('Escape','k','d','j');await ready()
 assert.equal(await p.evaluate(()=>mode.selectedIndex),1)
 await press('w','a')
 assert(await p.evaluate(()=>randomPick))
 await press('j','k')
 assert.equal(await p.evaluate(()=>slot),0)
 await p.selectOption('#mode',{index:3});await ready()
 await p.evaluate(()=>{choose(0,0);choose(1,1)})
 await press('d','s','j','ArrowDown','ArrowRight')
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
 await press('Escape');assert.equal(await p.evaluate(()=>phase),'pause')
 await press('Escape')
 await p.selectOption('#mode',{index:4});await ready()
 await p.waitForFunction(()=>cv.parentElement.dataset.page==='ready')
 const box=await p.locator('canvas').boundingBox()
 const click=(x,y)=>p.mouse.click(box.x+x*box.width/1120,box.y+y*box.height/560)
 for(const [x,y,id] of [[768,232,9],[352,307,10],[456,307,11],[560,307,12],[664,307,13],[768,307,14],[352,382,15],[456,382,16],[560,382,17],[664,382,18]]){
 await click(x,y)
 assert.equal(await p.evaluate(()=>picks[0]),id)
 }
 await press('w','w')
 assert.equal(await p.evaluate(()=>picks[0]),8)
 await click(355,158);await click(520,440);await click(455,159);await click(560,440)
 await click(842,412);await click(560,516)
 await p.waitForFunction(()=>phase==='play')
 assert.deepEqual(await p.evaluate(()=>[stage,...picks]),[4,0,1])
 await press('r','j');await p.waitForFunction(()=>fighters[1].hp<100)
 for(const id of [0,1,2,3,4,5,6,7,8,12,13,14,15,16,17,18]){
 await p.evaluate(()=>reset());await ready()
 await p.evaluate(id=>{
 choose(0,id);choose(1,id===0?1:0);confirmChoice();confirmChoice();start()
 },id)
 await p.waitForFunction(()=>phase==='play')
 const results=await p.evaluate(()=>{
 $('energy').selectedIndex=1
 return fighters[0].hero.supers.map((m,i)=>{
 practice()
 const [a,q]=fighters
 action(a,7,false,0,i)
 let damage=0
 for(let frame=0;(a.attack||shots.length)&&frame<500;frame++){
 tick(.008)
 // Practice restores health after hitstun, sometimes before recovery ends.
 damage=Math.max(damage,100-q.hp)
 }
 return [100-a.mp,a.combo===m.count,damage===m.damage]
 })
 })
 assert.deepEqual(results,[75,75,75,100,100,100].map(cost=>[cost,true,true]),'supers '+id)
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
