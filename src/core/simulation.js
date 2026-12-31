function tick(dt){
 if(book||phase==='pause'||phase==='end')return
 if(freeze<=0||phase==='result')elapsed+=dt
 if(phase==='ready'||phase==='home')return
 if(phase==='result'){
 for(let p of fighters){
 p.down=Math.max(0,p.down-dt);p.walk=0;p.guard=false;p.roll=0
 p.hitAge+=dt;p.burst-=dt;p.stun=Math.max(0,p.stun-dt)
 if(!p.hp||p.y<0){p.vy+=2040*dt;p.y=Math.min(0,p.y+p.vy*dt);p.x=Math.max(55,Math.min(1065,p.x+p.push*dt));p.push*=Math.exp(-6*dt)}
 else if(p.attack&&(p.attack.t+=dt)>=p.attack.end)p.attack=null
 }
 fx=[];shots=[];flash=0
 }
 if(phase==='intro'||phase==='result'){
 delay-=dt
 if(delay<=0){
 if(phase==='intro')phase='play'
 else if(Math.max(...wins)>=2){phase='end';$('start').textContent='重新选人'}
 else{round++;setup(fighters);phase='ready';start()}
 }
 return
 }
 if(freeze>0){freeze-=dt;return}
 if(!lab())clock=Math.max(0,clock-dt);shake=Math.max(0,shake-55*dt);flash=Math.max(0,flash-dt)
 for(let p of fighters){
 const q=fighters[1-p.i],k=keys[p.i],bot=p.i&&!dual()
 p.down=Math.max(0,p.down-dt);p.land-=dt;p.hitAge+=dt;
 p.escapeMeter=Math.min(100,p.escapeMeter+dt)
 p.roll=Math.max(0,p.roll-dt);p.recover-=dt;p.burst-=dt;p.skill-=dt;p.cool-=dt;if(p.cool<.37||p.stun||p.guard||p.attack)p.dash=0;
 p.stun=Math.max(0,p.stun-dt);p.chain-=dt;p.block-=dt;p.ai-=dt;p.bar=Math.max(p.hp,p.bar-dt*28)
 if(!p.y&&!p.roll&&!p.attack&&!p.stun)p.dir=p.x<q.x?1:-1
 if(bot&&lab()){
 let stance=$('dummy').selectedIndex
 p.block=stance===4||stance===1||stance===2&&q.chain>0?1:0
 if(stance===3&&!p.y&&!p.stun)action(p,2)
 if(q.chain<=0&&!p.stun&&!p.y&&!p.down)p.hp=p.bar=maxHp
 }else if(bot)cpu(p,q,dt)
 if(p.queue){p.queue.life-=dt;if(p.queue.life<0||action(p,p.queue.n,p.queue.low,p.queue.axis||Number(held.has(k[1]))-Number(held.has(k[0])),p.queue.slot)){p.queue=p.buffer;p.buffer=null}}
 let move=bot?p.move:Number(held.has(k[1]))-Number(held.has(k[0]))
 if(!p.stun)p.guard=!p.roll&&!p.attack&&!p.y&&(bot?p.block>0:move===-p.dir)
 if(!p.stun||p.guard){
 const down=bot?(lab()?$('dummy').selectedIndex===4:p.block>0&&q.attack?.crouch&&q.attack.n===4):held.has(k[8])
 p.crouch=down&&!p.y&&!p.roll&&(!p.attack||p.attack.crouch)?p.crouch+dt:0
 }
 if(p.crouch)p.dash=0
 p.walk=p.stun||p.roll||p.crouch?0:p.guard?(bot?0:move*.44):move
 }
 for(let p of fighters){
 const q=fighters[1-p.i]
 let a=p.attack
 if(a){
 if(a.spriteWind==null)a.spriteWind=a.wind;a.t+=dt
 if(a.grab)grabTick(p,q,a)
 else if(a.frames)skillTick(p,q,a)
 else if(a.t>=a.wind&&!a.hit&&a.t<a.wind+.125&&(q.x-p.x)*p.dir>=0&&Math.abs(q.x-p.x)<=a.reach&&Math.abs(p.y-feet(q))<(q.launched?187:a.lift?158:82)){
 a.hit=true;hit(p,q,a,q.x-p.dir*23,floor+q.y-Math.min(104,bodyHeight(q)-16))
 }
 if(a.repeat&&a.t>a.wind+.11){a.repeat=false;a.hit=false;a.wind+=.125;a.force=410}
 if(a.t>=a.end)p.attack=null
 }
 p.strideStart=p.x;if(p.caught)continue;p.x+=dt*((p.roll>.09?p.evade*590:0)+p.dash*670+(p.y?p.jumpV:p.walk*(a?0:267*p.hero.speed))+(a?.rush&&a.t<a.wind?p.dir*a.rush:0)+p.push+(a&&!a.frames&&a.n<=4&&a.t<a.wind?150*p.dir:0))
 
 const air=p.y<0
 p.push*=Math.exp(-7*dt);p.vy+=2040*dt;p.y=Math.min(0,p.y+p.vy*dt);if(!p.y){if(air){if(p.attack?.airAttack)p.attack=null;p.jumpSpeed=p.jumpV=0;p.land=.105;p.launched=false;p.airHits=0}p.vy=0}
 }
 const [a,b]=fighters,d=b.x-a.x
 if(!a.caught&&!b.caught&&!invulnerable(a)&&!invulnerable(b)&&Math.abs(d)<71&&Math.abs(a.y-b.y)<112){let shift=(71-Math.abs(d))*(d<0?-1:1)/2;a.x-=shift;b.x+=shift}
 for(let p of fighters){
 p.x=Math.max(48,Math.min(1072,p.x))
 if(!p.y&&!p.attack&&!p.roll&&(p.walk||p.dash))p.travel+=Math.abs(p.x-p.strideStart)
 }
 for(let s of shots)tickShot(s,dt)
 for(let s of shots)for(let z of shots)if(!s.dead&&!z.dead&&s.p!==z.p&&Math.abs(s.x-z.x)<45){if(s.a.n!==7||z.a.n===7)s.dead=true;if(z.a.n!==7||s.a.n===7)z.dead=true;beep(255)}
 shots=shots.filter(s=>!s.dead&&s.x>-60&&s.x<1180)
 for(let f of fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt}
 fx=fx.filter(f=>f.life>0)
 if(!lab()&&(!clock||!a.hp||!b.hp)){
 for(let p of fighters)if(!p.hp){p.hitAge=0;p.guard=false;p.roll=0};phase='result';delay=2.35;notice=a.hp===b.hp?'DRAW':clock?'K.O.':'TIME UP'
 if(a.hp!==b.hp)wins[a.hp>b.hp?0:1]++
 for(const p of fighters){p.spin=0;p.caught=null;p.attack=null;p.skill=0}
 shake=0;held.clear();beep(95,.5)
 }
}
