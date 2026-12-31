function throwMove(id,n){
 const launch=n===16,normal=n===14
 const name=roster[id].throws[n-14]
 const key=normal?'grab':!launch&&arcade[id].clips.slam?'slam':'sling'
 return {n,name,key,grab:true,launch,crush:true,reach:normal?109:id===6?174:124,
 wind:normal?.085:.135,end:normal?.72:.91,release:normal?.5:.68,
 dmg:normal?13:launch?15:19,force:launch?85:395,lift:launch?615:0,t:0}
}
function grabTick(p,q,a){
 if(a.t<a.wind||a.released)return
 if(!a.checked){
 a.checked=true
 const d=(q.x-p.x)*p.dir
 if(d<0||d>a.reach||q.y||invulnerable(q)||q.roll||q.stun||q.caught||!q.hp){
 a.end=.41;return
 }
 a.holding=true;q.caught=p;q.guard=false;q.attack=null;q.dash=q.crouch=q.jumpV=q.push=q.vy=0
 q.queue=q.buffer=null;q.hitAge=0;q.stun=a.release-a.t+.08
 a.gap=d;a.originX=p.x;beep(240)
 }
 if(!a.holding)return
 const t=Math.min(1,(a.t-a.wind)/(a.release-a.wind))
 const rise=Math.sin(Math.PI*t)
 const drive=p.hero.id===7?70:p.hero.id===3?40:12
 p.x=Math.min(1072,Math.max(48,a.originX+p.dir*t*drive))
 q.x=p.x+p.dir*(a.gap*(1-t)+94*t-40*rise)
 q.y=-rise*(a.launch?75:p.hero.id===6?150:104)-t*(a.launch?85:0)
 q.spin=p.dir*(a.launch?-.6:-2.95)*t
 if(p.hero.id===8&&a.n===15){
 q.y=-Math.abs(Math.sin(2*Math.PI*t))*89
 q.spin=-p.dir*Math.PI*Math.min(1,t*2)
 }
 if(p.hero.id===8&&a.n===15&&!a.bounced&&t>.48){
 a.bounced=true;hit(p,q,{...a,dmg:6,force:0},q.x,floor-32);a.dmg-=6
 q.stun=a.release-a.t+.08
 }
 if(t<1)return
 a.released=true;a.holding=false;a.hit=true;q.caught=null;q.spin=0
 hit(p,q,a,q.x,floor+q.y-52)
 if(!a.launch){q.down=q.stun=.79;q.vy=-280;q.launched=false}
}
function extraMove(id,n){
 if(n<=16)return throwMove(id,n)
 if(n===21)return {n,name:'挑衅',key:'taunt',wind:1,end:.84}
 if(id===6&&n===17)return {n,name:'蛛网盾',key:'web',wind:.05,end:.69,web:true}
 return buildMoves(roster[id],arcade[id].clips,[['powerU','powerI','skyU','skyI'][n-17]])[0]
}
function extraAction(p,n){
 const a=p.attack
 if(n<=16&&a&&n===14&&a.t<.085&&!a.hit&&[3,4,8,9,10,11].includes(a.n))p.attack=null
 if(n<=16||n===21){
 if(p.y||p.caught)return true
 if(p.attack)return false
 }else{
 if(!p.hero.extraNames[n]||!!p.y!==(n>=19))return true
 if(a&&(!a.confirmed||!a.seq&&!a.airAttack||a.n>=19))return false
 }
 const cost=costs[n]||0,free=lab()&&!$('energy').selectedIndex
 if(!free&&p.mp<cost){p.skill=.6;p.title='气不足 · 需要 '+cost;return true}
 if(cost)gain(p,free?maxMp:-cost)
 const m=extraMove(p.hero.id,n)
 p.attack={...m,n,t:0,frame:0,root:0,step:-1}
 if(m.dive){p.jumpV=255*p.dir;p.vy=Math.max(80,p.vy)}
 p.guard=false;p.dash=p.crouch=0;p.skill=.75;p.title=m.name
 return true
}
