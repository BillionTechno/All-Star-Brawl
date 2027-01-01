function superInput(p,k){
 const axis=(Number(held.has(k[1]))-Number(held.has(k[0])))*p.dir
 const sweep=p.hero.extraNames[17]&&elapsed-p.downTime<.53&&p.turnTime>=p.downTime&&elapsed-p.turnTime<.23&&axis
 const base=held.has(k[8])||sweep?3:0
 p.downTime=-5
 const slot=base+(axis>0?1:axis<0?2:0)
 return p.hero.supers[slot]?slot:base
}
function command(p,n,k){
 if(p.y<0||p.queue?.n===2)return n
 const f=held.has(k[p.dir===1?1:0]),b=held.has(k[p.dir===1?0:1])
 const recent=elapsed-p.turnTime<.23&&elapsed-p.downTime<.53&&p.turnTime>=p.downTime
 if(recent){
 p.downTime=-5;return n===3?(p.turn===1?10:15):(p.turn===-1?11:16)
 }
 return !held.has(k[8])&&f&&!b?n+5:n
}
cv.onclick=e=>{
 if(!loaded)return
 if(online.active&&!online.selecting)return online.control()
 if(resources.error){resources.retry();return}
 if(resources.waiting)return
 const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*1120/b.width,y=(e.clientY-b.top)*560/b.height
 if(book){if(y>505)guide();else superPage=(superPage+(x>560?1:2))%3;return}
 if(phase==='home'){
 const top=191
 if(x>376&&x<744&&y>=top&&y<top+menuCount()*menuStep()){menu=Math.floor((y-top)/menuStep());acceptMenu()}
 else if(!settings&&!menu&&y>=471&&y<510)difficultyStep(x>560?1:-1)
 return
 }
 if(phase==='intro'){delay=Math.min(.42,delay);return}
 if(phase!=='ready')return start()
 if(slot===2){
 if(online.selecting&&(online.guest||online.starting))return
 if(y>378&&y<498&&x>22&&x<1102)changeMap(Math.floor((x-22)/180))
 else if(y>510&&x<400)backStep()
 else confirmChoice()
 return
 }
 for(let j=0;j<=roster.length;j++){
 const [left,top]=cardPosition(j)
 if(x>=left&&x<left+cardWidth&&y>=top&&y<top+cardHeight)return selectCard(j)
 }
 if(y>=428&&y<481&&x>412&&x<708)confirmChoice()
 else if(y>510){if(online.selecting)return
 if(x>720)guide();else backStep()}
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('home').onclick=()=>online.active?online.leave():goHome()
$('start').onclick=()=>online.active&&!online.selecting?online.control(false):confirmChoice()

$('reset').onclick=mode.onchange=reset
const keys=[['KeyA','KeyD','KeyW','KeyJ','KeyK','KeyL','KeyU','KeyI','KeyS','KeyO'],['ArrowLeft','ArrowRight','ArrowUp','Digit1','Digit2','Digit3','Digit4','Digit5','ArrowDown','Digit6']]
const code=e=>e.code.replace('Numpad','Digit')
window.onkeydown=e=>{
 if(e.target.type==='range'&&e.code.startsWith('Arrow'))return
 if(!loaded||$('credits').open||$('linkGame').open)return
 if(online.active&&!online.selecting)return online.key(e,true)
 if(online.selecting&&(resources.waiting||resources.error||e.code==='KeyH'))return
 if(resources.error||resources.waiting){
 if(e.code==='Escape')goHome()
 else if(resources.error&&['KeyJ','Enter'].includes(e.code))resources.retry()
 return
 }
 let k=code(e)
 if(k==='KeyJ'&&phase==='intro'){if(!e.repeat)delay=Math.min(delay,.42);return}
 if(k==='KeyJ'&&phase==='end'){if(!e.repeat)reset();return}
 if(k==='KeyR'&&phase!=='home'&&lab()&&phase!=='ready'&&!e.repeat){practice();return}
 if(book&&['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(k)){e.preventDefault();if(!e.repeat)superPage=(superPage+(['ArrowRight','KeyD'].includes(k)?1:2))%3;return}
 if(k==='KeyH'||book){e.preventDefault();if(!e.repeat&&['KeyH','Escape','Enter'].includes(k))guide();return}
 if(phase==='ready'||phase==='home'){
 const d={KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1,KeyW:-columns,ArrowUp:-columns,KeyS:columns,ArrowDown:columns}[k]
 const ok=['KeyJ','Enter','Space'].includes(k),back=k==='KeyK'||k==='Escape'
 if(!d&&!ok&&!back)return
 e.preventDefault();if(e.repeat)return
 if(phase==='home'){
 if(ok)acceptMenu()
 else if(back){settings=false;menu=0}
 else if(Math.abs(d)===columns){const count=menuCount();menu=(menu+count+Math.sign(d))%count;beep(400)}
 else if(settings&&menu<4)music.adjust(menu,d)
 else if(!settings&&menu===0)difficultyStep(d)
 }else if(ok)confirmChoice()
 else if(back)backStep()
 else navigate(d)
 return
 }
 if(['Escape','Enter','Space'].includes(k)){e.preventDefault();if(!e.repeat)start();return}
 for(let i=0;i<(dual()?2:1);i++){
 let n=k===(i?"Digit0":"KeyT")?21:keys[i].indexOf(k);if(n<0)continue
 e.preventDefault();if(e.repeat||phase!=='play')return
 pressKey(i,n,k)
 }
}
function pressKey(i,n,k){
 held.add(k)
 const player=fighters[i]
 if(lab()){historyKeys.push(['←','→','↑','J','K','L','U','I','↓','O'][n]||'T');historyKeys=historyKeys.slice(-13);stats()}
 if(n===5&&player.stun&&!player.guard){
 if(!tryEscape(player)&&player.breakable&&player.hitAge>escapeWindow)player.escapeReady=Math.max(player.escapeReady,elapsed+.5)
 return
 }
 if(n===8){
 player.downTime=elapsed;player.turnTime=-5;player.dash=0;player.tap=null
 return
 }
 if(n<2){player.turn=(n?1:-1)*player.dir;player.turnTime=elapsed}
 if(n<2){
 const p=fighters[i]
 if(!held.has(keys[i][8])&&!p.roll&&p.tap===k&&elapsed-p.tapped<.23&&p.cool<=0&&!p.stun&&!p.attack&&!p.y){
 p.dash=n?1:-1;p.cool=.51;p.tap=null
 }else{p.tap=k;p.tapped=elapsed}
 }
 if(n>=2){
 const punch=n===3||n===4
 const chord=punch&&!player.y&&!player.attack?.hit&&held.has(keys[i][7-n])&&player.lastButton===7-n&&elapsed-player.buttonAt<.084
 if(punch){player.lastButton=chord?0:n;player.buttonAt=elapsed}
 const enhanced=player.hero.extraNames[17]&&held.has(keys[i][player.dir===1?1:0])
 const move=chord?14:punch?command(player,n,keys[i]):n===6||n===7?
 (player.y&&player.hero.extraNames[17]?19:enhanced?17:12)+n-6:n===9?7:n
 const input={n:move,slot:move===7?superInput(player,keys[i]):0,life:.29,axis:n===2?Number(held.has(keys[i][1]))-Number(held.has(keys[i][0])):0,low:!player.y&&held.has(keys[i][8])&&(move===3||move===4)}
 if(player.queue&&move!==14&&move!==5&&[2,3,4].includes(player.queue.n))player.buffer=input
 else{player.queue=input;player.buffer=null}
 }
}
window.onkeyup=e=>online.active&&!online.selecting?online.key(e,false):held.delete(code(e))
window.onblur=()=>{if(online.active)return online.blur();held.clear();if(!book&&(phase==='play'||phase==='intro'))start()}
