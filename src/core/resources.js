// PNG pages and hit frames stay separate. Only the active match owns full sheets.
const resources=(()=>{
 const previews=[],inFlight=new Map()
 let revision=0,home=true,waiting=false,error=null,retry=null
 let currentPair=[0,6],requestedPair=null
 function once(key,load){
  if(!inFlight.has(key))inFlight.set(key,load().finally(()=>inFlight.delete(key)))
  return inFlight.get(key)
 }
 function image(file){
  return once(file,()=>new Promise((resolve,reject)=>{
   const im=new Image()
   im.onload=()=>resolve(im)
   im.onerror=()=>reject(Error('图片加载失败 '+file))
   im.src=catalog.standalone?document.getElementById(file).textContent:file
  }))
 }
 function animation(file){
  if(catalog.standalone)return JSON.parse(document.getElementById(file).textContent)
  // Classic scripts also work for local file URLs with no HTTP server.
  return new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src=file
   script.onload=script.onerror=()=>{
    script.remove()
    if(script.clips)resolve(script.clips)
    else reject(Error('动作加载失败 '+file))
   }
   document.head.append(script)
  })
 }
 async function preview(id){
  if(previews[id])return
  const hero=roster[id],im=await image(hero.preview)
  previews[id]={clips:hero.poses,pages:[im]}
  if(!arcade[id].full)arcade[id]=previews[id]
 }
 async function thumb(n){
  if(!maps[n])maps[n]=await image(catalog.stages[n].preview)
 }
 async function scene(n,progress){
  if(land[n])return
  const spec=catalog.stages[n]
  const load=files=>Promise.all(files.map(async f=>{const im=await image(f);progress?.();return im}))
  const [layers,waterfall]=await Promise.all([load(spec.layers),load(spec.waterfall)])
  if(n===0||n===stage&&!home&&slot===2)land[n]={layers,waterfall}
 }
 async function character(id){
  if(arcade[id].full)return
  const hero=roster[id]
  const pack=await once('actor'+id,async()=>{
   const [clips,pages]=await Promise.all([animation(hero.file),Promise.all(hero.pages.map(image))])
   return {clips,pages,full:true}
  })
  if(!home&&slot===2&&picks.includes(id)){
   Object.assign(hero,compileMoves(hero,pack.clips))
   arcade[id]=pack
  }
 }
 function release(){
  for(const h of roster){
   arcade[h.id]=previews[h.id]||{}
   Object.assign(h,h.manual)
   delete h.airMoves;delete h.lowMoves
  }
  land.length=1
 }
 function invalidate(){
  revision++;waiting=false;error=null;retry=null
 }
 function run(load,blocking,done){
  const token=revision
  if(blocking)waiting=true
  load().then(()=>{
   if(token!==revision)return
   if(blocking)waiting=false
   done?.()
  }).catch(e=>{
   if(token!==revision)return
   console.error(e);error=e;waiting=false
   retry=()=>{error=null;run(load,blocking,done)}
  })
 }
 function reset(toHome){
  invalidate();home=toHome;requestedPair=null;release()
  if(!home&&!roster.every(h=>previews[h.id]))run(()=>Promise.all(roster.map(h=>preview(h.id))),true)
 }
 function titlePair(t){
  const pair=[[0,6],[7,4],[5,8],[3,1]][Math.floor(t/12)%4]
  if(pair.every(id=>previews[id]))currentPair=pair
  else if(requestedPair!==pair[0]){
   requestedPair=pair[0]
   run(()=>Promise.all(pair.map(preview)),false,()=>{requestedPair=null})
  }
  return currentPair
 }
 function stageChanged(n){
  invalidate()
  for(let i=1;i<land.length;i++)if(i!==n)land[i]=null
  run(()=>scene(n),false)
 }
 function prepare(){
  return Promise.all([...new Set(picks)].map(character).concat(stages.map((_,i)=>thumb(i)),scene(stage),fightAudio.prepare()))
 }
 function step(n){
  if(home)return
  if(n===2)run(prepare,false)
  else if(n===1){invalidate();release()}
 }
 function canStart(){
  if(waiting||error)return false
  if(land[stage]&&picks.every(id=>arcade[id].full))return true
  invalidate()
  run(prepare,true,()=>{previous=performance.now();start()})
  return false
 }
 async function boot(progress){
  await thumb(0);progress()
  await scene(0,progress)
  for(const id of [0,1,6]){await preview(id);progress(roster[id].name)}
 }
 function loading(){
  rect(0,0,1120,560,ink);logo(208,.82)
  txt(slot===2?'正在载入对战…':'正在加载选人界面…',560,365,24,gold)
 }
 function showError(){
  rect(0,0,1120,560,ink);txt('资源加载失败',560,210,32,red)
  txt(error.message.slice(0,82),560,278,20)
  txt('J  重试     Esc  主菜单',560,350,22,gold)
 }
 function loadDuel(done){
  invalidate();run(prepare,true,done)
 }
 return {loadDuel,boot,reset,step,titlePair,stage:stageChanged,canStart,loading,showError,
  get waiting(){return waiting},get error(){return error},retry:()=>retry?.()}
})()
