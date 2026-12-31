const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const inputs=process.argv.slice(2)
async function compare(browser,input,base){
 const page=await browser.newPage({offline:true}),errors=[],requests=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>requests.push(r.url()))
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto(pathToFileURL(path.resolve(input)).href)
 await page.waitForFunction(()=>loaded&&fighters,null,{polling:30,timeout:8000})
 await page.addStyleTag({content:'canvas{position:fixed!important;left:0;top:0;width:1120px!important;height:560px!important;z-index:9}'})
 await page.exposeFunction('capture',async()=>require('node:crypto').createHash('sha256').update(await page.screenshot({clip:{x:0,y:0,width:1120,height:560}})).digest('hex'))
 const result=await page.evaluate(async base=>{
 const screens={},traces=[],checks=[]
 function check(ok,key){if(!ok)throw Error(key);checks.push(key)}
 async function wait(test){
  for(let i=0;i<500;i++){
   if(!base&&resources.error)throw resources.error
   if(test())return
   await new Promise(r=>setTimeout(r,10))
  }
  throw Error('load timeout '+phase)
 }
 function press(code,on=true){window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))}
 function tap(code){press(code);press(code,false)}
 async function save(k){draw();screens[k]=await capture()}
 if(!base){
  check(!arcade.some(a=>a.full),'startup: no battle sheets')
  check(land.filter(Boolean).length===1,'only menu stage')
  check(arcade.filter(a=>a.pages).length===3,'only title and loading previews')
 }
 elapsed=1.17;await save('home')
 mode.selectedIndex=3;reset()
 if(!base)await wait(()=>!resources.waiting)
 elapsed=2.7;await save('choose')
 for(let i=0;i<9;i++){
  choose(0,i);choose(1,(i+1)%9)
  for(let j=0;j<3;j++){book=true;superPage=j;await save('guide'+i+'-'+j)}
  book=false
 }
 if(!base)check(!arcade.some(a=>a.full),'manual uses no battle pages')
 for(let id=0;id<9;id++){
  const opp=id===8?8:(id+3)%9
  reset();if(!base)await wait(()=>!resources.waiting)
  stage=0;choose(0,id);choose(1,opp);elapsed=4.2;confirmChoice();confirmChoice()
  if(id===0){changeMap(4);changeMap(1);backStep();confirmChoice()}
  changeMap(id%6)
  if(!base){
   await wait(()=>land[stage]&&picks.every(i=>arcade[i].full)&&maps.filter(Boolean).length===6)
   check(arcade.filter(a=>a.full).length===new Set(picks).size,'match '+id+' only selected')
   check(land.filter(Boolean).length===(stage?2:1),'stage '+id)
  }
  elapsed=4.98;await save('stage'+id)
  confirmChoice();delay=3;await save('vs'+id)
  delay=1.7;await save('intro'+id)
  phase='play';cam=0;elapsed=6.2;fighters[0].x=495;fighters[1].x=590
  await save('fight'+id)
  for(const move of [3,4,7,8,9,10,11,12,13,14,15,16,2,...(id>=6?[17,18,19,20]:[])]){
   setup();let [a,b]=fighters
   a.x=507;b.x=600;a.mp=100;elapsed=8
   if(move>=19){action(a,2);for(let k=0;k<68;k++)tick(.005)}
   action(a,move)
   for(let k=0;k<700;k++){
    tick(.005)
    if(k%5===0)traces.push([a.x,a.y,a.attack?.frame,a.mp,a.combo,b.hp,b.x,b.y,b.stun,b.down,shots.length].join(':'))
   }
  }
  setup();let [a,b]=fighters;a.x=500;b.x=590
  for(const key of ['KeyJ','KeyJ','KeyK']){tap(key);for(let j=0;j<44;j++)tick(.005)}
  traces.push([a.combo,a.total,a.title,b.hp].join(':'))
  setup();wins=[2,1];phase='end';fighters[1].hp=0;cam=0;elapsed=17;await save('win'+id)
 }
 goHome()
 if(!base)check(!arcade.some(a=>a.full)&&land.filter(Boolean).length===1,'released on home')
 return {screens,traces,checks}
 },base)
 assert.deepEqual(errors,[])
 assert(!requests.some(u=>/^https?:/.test(u)))
 await page.close()
 console.log(input,Object.keys(result.screens).length,'frames',result.traces.length,'state samples',result.checks.length,'resource checks')
 return result
}
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']})
try{
const old=await compare(b,inputs[0],true)
for(const path of inputs.slice(1)){
const res=await compare(b,path,false)
const bad=res.traces.findIndex((v,i)=>v!==old.traces[i])
assert.equal(bad,-1,'combat drift at '+bad+' '+res.traces[bad]+' / '+old.traces[bad])
const diff=Object.keys(res.screens).filter(k=>res.screens[k]!==old.screens[k])
console.log('different frames:',diff)
assert.deepEqual(diff,[])
}
}finally{await b.close()}
})()

