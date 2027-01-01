// Each bank is one Opus file. Cues hold [offset, duration] in seconds.
const fightAudio=(()=>{
 const banks=new Map(),channels=new Map()
 const hits=catalog.hits
 let paused=false
 function unlock(){
  if(!window.AudioContext)return
  audio??=new AudioContext()
  if(!paused&&audio.state==='suspended')audio.resume()
 }
 function load(bank){
  if(!bank||!window.AudioContext)return
  if(!banks.has(bank)){
   audio??=new AudioContext()
   const bytes=Uint8Array.from(atob(bank.data),c=>c.charCodeAt(0))
   banks.set(bank,audio.decodeAudioData(bytes.buffer).then(buffer=>{
    bank.buffer=buffer
   }).catch(e=>console.warn('对战音频解码失败',e)))
  }
  return banks.get(bank)
 }
 function prepare(){
  return Promise.all([load(hits),...picks.map(id=>load(roster[id].voice))])
 }
 function stop(key){
  const old=channels.get(key)
  if(!old)return
  const t=audio.currentTime
  old.gain.gain.setTargetAtTime(0,t,.006)
  old.src.stop(t+.025)
  channels.delete(key)
 }
 function play(key,bank,cue,level=1,interval=0){
  if(!bank?.buffer||!bank.cues[cue])return
  const volume=bank===hits?3:2
  const old=channels.get(key),t=audio.currentTime
  if(!music.level(volume)||old&&t-old.t<interval)return
  stop(key)
  const src=audio.createBufferSource(),gain=audio.createGain()
  src.buffer=bank.buffer
  gain.gain.value=level*music.level(volume)
  src.connect(gain).connect(audio.destination)
  channels.set(key,{src,gain,t,level,volume})
  src.onended=()=>{if(channels.get(key)?.src===src)channels.delete(key)}
  src.start(0,...bank.cues[cue])
 }
 function attack(p){
  const a=p.attack,n=a.n
  if(n===3||n===4)play('air',hits,n===3?'空挥拳':'空挥腿',.42)
  const cue=n===7?['O','前O','后O'][(a.slot||0)%3]:a.grab?'投技':
   ({3:'拳',4:'腿',8:'前拳',9:'前腿',10:'下前拳',11:'下前腿',12:'U',13:'I',21:'挑衅'})[n]
  play(p.i,p.hero.voice,cue,n<=4?.74:1,n<=4?.22:0)
 }
 function impact(q,a,block,final,count){
  const hard=a.grab||a.finish||a.dmg>=11||a.n===4
  const cue=block?'格挡':final?'必杀终结':a.grab?'投技':hard?'重击':count%2?'轻击0':'轻击1'
  play('hit',hits,cue,block?.8:1,final?0:.045)
  if(!q.hp)play(q.i,q.hero.voice,'落败')
  else if(!block)play(q.i,q.hero.voice,hard||final?'受击2':count%2?'受击0':'受击1',.82,final?0:.28)
 }
 function update(){
  const pause=phase==='pause'||book
  if(paused===pause)return
  paused=pause
  if(paused)audio?.suspend()
  else audio?.resume()
 }
 function refresh(){
  for(const {gain,level,volume} of channels.values())
   gain.gain.setTargetAtTime(level*music.level(volume),audio.currentTime,.012)
 }
 function clear(){for(const key of channels.keys())stop(key)}
 return {unlock,prepare,attack,impact,clear,update,refresh}
})()
