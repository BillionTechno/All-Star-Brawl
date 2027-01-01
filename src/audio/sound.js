const music=(()=>{
 const pools={
  home:[1,2],select:[3,19],stage:[13,25,32,41],intro:[4],
  fight:[5,7,8,9,10,11,12,14,15,16,17,18,20,21,22,24,28,30,33,35,40],
  final:[26,29,31,39],practice:[27,24,28,30,35,40],win:[6],end:[23,34,36,37,38]
 }
 const bags={},last={},enabled=[true,false,true,true],levels=[35,80,82,72]
 let scene='',player,previousPlayer,fadeStart,unlocked=false,paused=false
 try{
  const saved=JSON.parse(localStorage.getItem('brawl.audio'))
  for(let i=0;i<levels.length;i++){
   if(typeof saved?.enabled?.[i]==='boolean')enabled[i]=saved.enabled[i]
   const n=saved?.levels?.[i]
   if(Number.isInteger(n)&&n>0&&n<=100)levels[i]=n
  }
 }catch{}
 function drawTrack(key){
  if(!bags[key]?.length)bags[key]=pools[key].slice()
  const bag=bags[key]
  let i=Math.floor(Math.random()*bag.length)
  if(bag.length>1&&bag[i]===last[key])i=(i+1)%bag.length
  return last[key]=bag.splice(i,1)[0]
 }
 function play(){
  player.play().catch(e=>{
   if(e.name==='NotAllowedError')unlocked=false
   else if(e.name!=='AbortError')console.warn('背景音乐播放失败',e)
  })
 }
 function switchTo(key){
  scene=key
  previousPlayer?.pause()
  previousPlayer=player
  const file=catalog.music[drawTrack(key)-1]
  player=new Audio()
  player.src=catalog.standalone?$(file).textContent:file
  player.loop=!['intro','win','practice'].includes(key)
  player.volume=0
  fadeStart=performance.now()
  play()
 }
 function update(){
  if(!unlocked||!loaded)return
  if(!enabled[0]){
   if(phase==='ready'||phase==='home')scene=''
   return
  }
  if(phase==='pause'||book){
   player?.pause();previousPlayer?.pause();paused=true;return
  }
  const key=phase==='home'?'home':phase==='ready'?(slot===2?'stage':'select'):
   lab()?'practice':phase==='end'?'end':phase==='intro'&&round===1?'intro':
   phase==='result'&&Math.max(...wins)>=2?'win':
   phase==='result'?(scene==='final'?'final':'fight'):wins[0]===1&&wins[1]===1?'final':'fight'
  if(key!==scene||key==='practice'&&player.ended)switchTo(key)
  else if(paused&&!player.ended)play()
  paused=false
  const t=Math.min(1,(performance.now()-fadeStart)/500)
  if(player.volume!==t*levels[0]/100)player.volume=t*levels[0]/100
  if(previousPlayer){
   previousPlayer.volume=Math.min(previousPlayer.volume,(1-t)*levels[0]/100)
   if(t===1){previousPlayer.pause();previousPlayer=null}
  }
 }
 function unlock(){
  fightAudio.unlock()
  if(unlocked)return
  unlocked=true
  if(player?.paused&&!paused&&enabled[0])play()
  update()
 }
 window.addEventListener('keydown',unlock,true)
 window.addEventListener('click',unlock,true)
 const sliders=[$('voiceVolume'),$('hitVolume')]
 sliders.forEach((el,i)=>{
  el.oninput=()=>change(i+2,0,Number(el.value))
  el.onchange=()=>el.blur()
 })
 function level(i){return enabled[i]?levels[i]/100:0}
 function labels(){
  sliders.forEach((el,i)=>{el.value=enabled[i+2]?levels[i+2]:0;el.title=el.value+'%'})
  $('music').textContent='音乐'+(enabled[0]?'开':'关')
  $('sound').textContent='提示音'+(enabled[1]?'开':'关')
 }
 function change(i,d=0,value){
  if(value!==undefined){
   enabled[i]=value>0
   if(value)levels[i]=value
  }else if(d){
   levels[i]=Math.max(5,Math.min(100,levels[i]+5*d))
   enabled[i]=true
  }else enabled[i]=!enabled[i]
  if(!enabled[0]){player?.pause();previousPlayer?.pause();paused=true}
  labels()
  try{localStorage.setItem('brawl.audio',JSON.stringify({enabled,levels}))}catch{}
  if(i===1)beep(400)
  if(i>=2)fightAudio.refresh()
  update()
 }
 labels()
 $('music').onclick=()=>change(0)
 $('sound').onclick=()=>change(1)
 return {update,level,toggle:change,adjust:change,label:i=>enabled[i]?levels[i]+'%':'关闭',
  get volume(){return level(1)},get scene(){return scene},get track(){return last[scene]}}
})()
function beep(freq,duration=.09){
 if(!music.volume)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 a.type='triangle';a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(32,t+duration)
 v.gain.setValueAtTime(.22*music.volume,t);v.gain.exponentialRampToValueAtTime(.001,t+duration);a.connect(v).connect(audio.destination);a.start();a.stop(t+duration)
}
