const attacks={
 3:{wind:.075,end:.305,reach:109,dmg:6,force:100},
 4:{wind:.16,end:.52,reach:152,dmg:12,force:310},
 
}

const costs={12:25,13:40,7:100,17:35,18:50,19:25,20:40}
const invulnerable=p=>p.roll>.115||p.down>0||elapsed<p.safeUntil
function normal(p,n,prev){
 const [,,,,j,k,jReach,kReach]=strings[p.hero.id]
 const seq=(prev?.seq||'')+(n===3?'J':'K'),finish=combos[p.hero.id].find(v=>v[0]===seq)
 const a={...attacks[n],seq,wind:n===3?j:k,reach:n===3?jReach:kReach,force:85,dmg:n===3?6:9}
 if(seq.length===2){a.wind*=.87;a.rush=216;a.dmg=n===3?6:8}
 if(seq.length===3){a.dmg=10;a.end=.47;a.force=355}
 if(finish){
 const [,name,type,damage]=finish
 Object.assign(a,{name,type,dmg:damage,reach:Math.max(a.reach,155),end:.53,rush:275,force:380,finish:true})
 if(type==='挑空')a.lift=570
 if(type==='腾空'){a.lift=650;p.vy=-455}
 if(type==='突进'){a.rush=850;a.force=650}
 if(type==='破防'){a.crush=true;a.force=540}
 if(type==='追斩'){a.repeat=true;a.force=40}
 if(type==='硬直'||type==='麻痹')a.force=75
 if(type==='震退')a.force=780
 p.skill=.95;p.title=name;beep(460,.15)
 }
 if(seq.length===3){
 const [impact,frames]=arcade[p.hero.id].clips[n===3?'jjj':'kkk']
 const tip=frames[impact][9]
 if(tip!=null)a.reach=tip*p.hero.zoom+32
 }
 return a
}
function action(p,n,low=false,axis=0,slot=0){
 low=low&&!p.y
 if(p.stun>0||p.roll>0||p.down>0||p.caught)return false
 if(n>=14)return extraAction(p,n)
 if(n===5){
 if(!p.attack&&!p.y&&p.recover<=0){
 let k=keys[p.i];p.evade=(Number(held.has(k[1]))-Number(held.has(k[0])))||p.dir
 p.roll=.41;p.recover=1.12;p.guard=false;p.dash=0;p.turnTime=-5;beep(450,.14)
 }
 return true
 }
 let a=p.attack
 
 const route=p.hero.route
 const link=a&&a.hit&&a.t>a.wind+.045&&((a.n===route[0]&&n===route[1])||(a.n===route[1]&&n===route[2]))
 const follow=a?.seq&&a.seq.length<(a.crouch?2:3)&&a.hit&&a.t>=a.wind+.054&&(n===3||n===4)
 const rival=fighters[1-p.i],chase=rival.launched&&rival.y<0&&rival.airHits<3
 const confirmed=a?.confirmed&&a.t>a.wind+.038
 const cancel=confirmed&&!a.grab&&((a.seq&&n>=6)||(a.n>=8&&n===7))
 const pursue=confirmed&&chase&&(n===2||n===3||n===4||n>=6)&&a.n!==7
 if(a&&!follow&&!link&&!cancel&&!pursue)return false
 if(n===2){
 if(p.y)return true
 if(pursue&&!axis)axis=p.dir
 const key=axis===0?'jump':axis===p.dir?'forwardJump':'backJump'
 const [height,travel]=arcade[p.hero.id].clips[key][2],z=zoom[p.hero.id]
 // Fit the original arc under the HUD, including tall attack poses.
 const peak=Math.min(height*z,190)
 p.jumpSpeed=pursue?630:Math.sqrt(4080*peak)
 p.jumpV=axis*(pursue?135:travel*z*1020/p.jumpSpeed)
 p.jumpKey=key;p.attack=null;p.guard=false;p.dash=0;p.crouch=0;p.vy=-p.jumpSpeed;p.y=-1
 return true
 }
 if(p.y<0&&(n===3||n===4)){
 const move=p.hero.airMoves[n-3+(p.jumpV?2:0)]
 p.attack={...move,n,t:0,frame:0,root:0,step:-1,hit:false}
 return true
 }
 if(n>=6&&p.y<0&&!chase)return true
 const cost=n===7?p.hero.supers[slot].cost:costs[n]||0
 const unlimited=lab()&&$('energy').selectedIndex===0
 if(cost&&p.mp<cost&&!unlimited){
 if(!p.i||dual()){p.skill=.62;p.title='气不足 · 需要 '+cost}
 return true
 }
 if(cost)gain(p,unlimited?maxMp:-cost)
 if(low){
 const seq=(follow?a.seq:'')+(n===3?'J':'K')
 const move=p.hero.lowMoves[n-3+(follow?2:0)]
 p.attack={...move,n,t:0,step:-1,frame:0,root:0,seq,hit:false}
 p.guard=false;p.dash=0;p.crouch=.1
 return true
 }
 p.guard=false;p.attack={n,t:0,hit:false,second:!!a&&n===3,...(n>=7?{...(n===7?p.hero.supers[slot]:p.hero.moves[n-7]),step:-1,frame:0,root:0}:n<=4?normal(p,n,follow?a:null):attacks[n])}
 if(cancel||pursue||chase){
 const m=p.attack
 if(!m.frames){
 m.wind*=.81
 if(chase){m.reach=Math.max(164,m.reach||0);m.rush=310}
 }
 m.chase=chase
 if(n===7&&confirmed){rival.stun=Math.max(rival.stun,m.wind+.07);rival.push*=.32}
 }
 if(n>=8){p.skill=.78;p.title=p.attack.name;beep(270+n*16)}

 if(n===7){p.title=p.attack.name;p.skill=p.attack.end+.28;flash=.12;freeze=p.attack.max?.19:.12;beep(p.attack.max?970:740,.31)}
 return true
}
function gain(p,n){
 const before=Math.floor(p.mp/100)
 p.mp=Math.min(maxMp,p.mp+n)
 if(before!==Math.floor(p.mp/100)){
 p.previousStocks=before;p.stockTime=elapsed
 if(p.mp===maxMp)p.charged=elapsed
 }
}
const perfectWindow=.1,escapeWindow=.25
function canEscape(p){
 const q=fighters[1-p.i]
 return p.breakable&&p.hp>0&&p.stun>0&&!p.down&&!p.caught&&!p.guard&&p.hitAge<=escapeWindow&&
 p.escapeMeter>=100&&elapsed>=p.escapeReady&&q.attack?.n!==7&&!q.attack?.holding
}
function tryEscape(p){
 if(!canEscape(p))return false
 const perfect=p.hitAge<=perfectWindow
 p.escapeMeter-=perfect?75:100;p.escapeReady=elapsed+8
 separateFighters(p,perfect,false)
 return true
}
function separateFighters(p,perfect,automatic){
 const q=fighters[1-p.i],dir=q.x>=p.x?1:-1
 p.breakable=p.launched=false
 p.stun=p.down=p.vy=p.jumpV=p.airHits=0
 p.safeUntil=elapsed+(perfect?.6:.4)
 p.queue=p.buffer=q.queue=q.buffer=q.attack=null
 q.combo=q.chain=q.dash=q.skill=q.jumpV=0
 q.breakable=q.guard=false;q.hitAge=0
 q.stun=perfect?.5:.3
 const distance=perfect?320:200,room=dir>0?1072-q.x:q.x-48
 q.push=dir*distance*7
 p.push=-dir*Math.max(0,distance-room)*7
 shots=shots.filter(s=>s.p!==q)
 p.title=automatic?'连击保护':perfect?'完美解围':'解围';p.skill=.75
 p.burst=.24;p.impact={x:p.x,y:floor+p.y-90,c:perfect?gold:'#60e5ff',power:perfect?2.4:1.8}
 freeze=perfect?.13:.075;shake=perfect?16:10;beep(perfect?920:530,.23)
}
function hit(p,q,a,x,y){
 if(invulnerable(q)||q.caught&&q.caught!==p)return
 if(q.attack?.web&&q.attack.t>=.05&&q.attack.t<.56&&!a.grab&&a.n!==7){
 q.title='蛛网盾 · 拦截';q.skill=.4;freeze=.045;beep(550);return
 }
 if(q.attack?.holding){p.caught=null;p.spin=0;p.stun=.12}
 const ult=a.n===7,final=ult&&a.step===a.count-1
 const low=a.crouch&&a.n===4
 const block=q.guard&&!a.crush&&(a.airAttack?!q.crouch:!low||q.crouch>0)
 const defended=q.guard
 if(!block){q.guard=false;q.crouch=0;q.jumpV=q.jumpSpeed=0}
 const air=q.launched&&q.y<0
 const count=p.chain>0&&(q.stun||air)&&!defended?p.combo+1:1
 const scale=count>=10?.7:count>=7?.8:count>=4?.9:1
 const damage=block?(a.n>=6?1:0):Math.ceil(a.dmg*(ult?Math.max(.8,scale):air?Math.min(.75,scale):scale))
 if(!block&&(a.counter||a.crush&&defended)){p.call=a.counter?'COUNTER':'BREAK';p.callUntil=elapsed+.55}
 if(!block&&a.counter&&!ult){p.title='反击';p.skill=.55}
 if(!block){a.confirmed=true;if(a.origin)a.origin.confirmed=true}
 q.hp=Math.max(lab()?1:0,q.hp-damage)
 if(!block){
 p.total=(count>1?p.total:0)+damage
 q.escapeMeter=Math.min(100,q.escapeMeter+(count>=10?12:count>=6?8:4))
 }
 const starter=p.hero.route.slice(0,2).includes(a.n)
 q.stun=block?.12:a.n===3?(a.second?.19:.28):starter?.43:.36;q.push=Math.sign(q.x-p.x)*(block?105:starter?72:a.force)
 if(ult&&!final){q.push=0;if(!block)q.stun=.27}
 if(a.seq&&!block){q.stun=a.seq.length<3?.30:.31;q.push=Math.sign(q.x-p.x)*a.force}
 if(!block&&a.lift&&!air&&(!a.frames||a.step===a.count-1)){q.vy=-a.lift;q.launched=true;q.airHits=0;q.push=Math.sign(q.x-p.x)*85;q.stun=.55}
 if(!block&&air&&!ult){
 q.airHits++;q.stun=.42;q.push=p.dir*125
 if(q.airHits>=3){q.down=.76;q.stun=.76;q.vy=50;q.push=p.dir*415}
 else q.vy=q.y< -118?-75:-295
 }
 if(!block&&a.type==='麻痹')q.stun=.49
 if(!block&&a.type==='硬直'){q.stun=.56;if(p.hero.id===6){q.stun=.78;q.push=0}}
 if(!block&&(final||a.type==='破防'&&a.finish)){q.down=.84;q.vy=final?-400:-260;q.stun=.84}
 if(a.frames&&a.step<a.count-1&&!q.down){
 q.push=0
 if(!block)q.stun=Math.max(q.stun,.29)
 }
 if(!block&&ult&&!final){
 const next=a.frames.find(f=>f[8]===a.step+1)??(a.shot&&a.frames[a.shot[0]])
 if(next)q.stun=Math.max(q.stun,next[6]*a.end/a.duration-a.t+.07)
 }
 if(!block&&a.capture&&a.step<a.count-1){
 q.vy=0;q.y=0;q.launched=false;q.stun=Math.max(q.stun,.42)
 }
 if(q.down>0)q.launched=false
 q.reaction=a.n===3||a.lift?1:0;q.hitAge=0
 if(!block&&!ult&&!q.down&&!a.grab)q.stun*=count>=10?.75:count>=6?.9:1
 q.breakable=!block&&!ult&&!a.grab&&count>=3
 q.attack=null
 const source=a.origin||a
 const earned=Math.min(block?3:5,15-(source.meterGiven||0))
 gain(q,earned);source.meterGiven=(source.meterGiven||0)+earned
 if(q.i&&!dual()&&!lab()){
 q.plan=null;q.move=0;q.block=0;q.riposte=block?.42:0;q.ai=0
 }
 if(!block){if(!costs[a.n])gain(p,8);p.combo=count;p.peak=Math.max(p.peak||0,p.combo);p.chain=.69;if(final){q.vy=a.pillar?-740:p.hero.id===3?-680:-400;q.push=p.dir*(a.max?745:510)}}
 if(lab()&&!block){best=Math.max(best,p.total);stats()}
 freeze=block?.04:a.frames&&a.step<a.count-1?.033:ult?(final?.17:.043):a.dmg>=11?.094:.065
 shake=block?3:final?23:a.dmg>=11?12:7
 q.burst=.24;q.impact={x,y,c:block?'#aaffff':p.color,power:block?.5:final?1.8:a.dmg>=11?1.2:.84}
 if(!block)beep(final?95:120,final?.33:.18)
 if(!block&&count>=15&&q.hp&&(!ult||final))separateFighters(q,false,true)
 beep(block?580:165,.13)
 if(audio?.state==='running'){
 const length=final?.24:block?.05:.105
 const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*length),audio.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*(1-i/data.length)**3
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
 filter.frequency.value=block?4000:final?940:1700;noise.buffer=buf;noise.connect(filter).connect(audio.destination);noise.start()
 }
 for(let i=0;i<(final?54:22);i++)fx.push({x,y,vx:Math.random()*740-370,vy:Math.random()*640-320,life:.12+Math.random()*.18,color:block?'#90fafe':i%2?p.color:white})
}
