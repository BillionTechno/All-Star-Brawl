// The portable build stores each page at a virtual y offset of 1024.
function drawTile(actor,x,y,...args){
 g.drawImage(actor.pages[Math.floor(y/1024)],x,y%1024,...args)
}
function spriteAction(p,a){
 if(a.n>=7)return skillKeys[a.n-7]
 const kick=a.n===4
 if(p.y<0&&!a.finish)return kick?'airK':'airJ'
 return (kick?'k':'j').repeat(Math.min(3,a.seq?.length||1))
}
function spriteFrame(p){
 const id=p.hero.id,clips=arcade[id].clips,a=p.attack
 let key='idle',t=0,loop=false
 const intro=phase==='intro'||phase==='pause'&&pausedFrom==='intro'
 if(p.pose){key=p.pose;t=p.progress}
 else if(intro&&round===1&&delay>.44){key='intro';t=(2.35-delay)/1.91}
 else if(phase==='result'&&delay<1.86&&p.hp>fighters[1-p.i].hp){key='win';t=(1.86-delay)/1.78}
 else if(p.caught){key='hurt';t=Math.min(1,p.hitAge/.32)}
 else if(!p.hp||p.down>0){
 if(p.y<0&&clips.fall){key='fall';t=p.hitAge/.29}
 else
 if(p.hp&&p.down<.22){key='rise';t=1-p.down/.22}
 else{key='down';t=p.hitAge/.49}
 }else if(p.roll){key=id===6&&p.roll>.32?'evade':'roll';t=key==='evade'?( .41-p.roll)/.09:1-p.roll/(id===6?.32:.41)}
 else if(p.stun&&!p.guard){key=clips.sense&&p.stun+p.hitAge>.47?'sense':'hurt';t=p.hitAge/Math.max(.15,p.hitAge+p.stun)}
 else if(a?.key){key=a.key;t=a.t/(a.release||a.end)}
 else if(a){
 if(a.frames)return a.frames[a.frame]
 key=spriteAction(p,a)
 const [impact,frames]=clips[key],start=a.spriteWind??a.wind
 if(a.t>=start&&a.t<start+.03)return frames[impact]
 const contact=impact?frames[impact-1][6]:0,total=frames[frames.length-1][6]
 const ms=a.t<start?contact*a.t/start:contact+(total-contact)*(a.t-start-.03)/Math.max(.001,a.end-start-.03)
 return frames.find(f=>f[6]>ms+.00001)||frames[frames.length-1]
 }else if(p.crouch&&!p.y){
 key=p.guard?'lowGuard':'crouch'
 t=p.guard&&p.stun?.5:Math.min(1,p.crouch/.085)
 }else if(p.guard){key=p.walk&&!p.stun?'back':p.stun&&clips.brace?'brace':'guard';loop=key==='back';t=loop?p.travel/119:.48}
 else if(p.y<0&&p.vy< -315&&clips.jet){key='jet';loop=true;t=elapsed*6}
 else if(p.y<0&&p.jumpSpeed){
 const frames=clips[p.jumpKey][1],apex=frames.findIndex(f=>f[7]===1)
 const height=Math.min(1,-p.y*4080/(p.jumpSpeed*p.jumpSpeed))
 let best=frames[apex]
 for(let i=apex,step=p.vy<0?-1:1;frames[i];i+=step){
 const f=frames[i]
 if(floor+p.y+f[5]*zoom[id]>=78&&Math.abs(f[7]-height)<Math.abs(best[7]-height))best=f
 }
 return best
 }else if(p.y<0){key='jump';t=.5+p.vy/1650}
 else if(p.walk||p.dash){key='run';loop=true;t=p.travel/p.hero.stride}
 else if(p.mp===maxMp&&clips.charge&&elapsed-p.charged<.8){key='charge';t=(elapsed-p.charged)/.8}
 else {loop=true;t=(elapsed*1000+p.i*185)/clips.idle[1][clips.idle[1].length-1][6]}
 const frames=clips[key][1],ms=frames[frames.length-1][6]*(loop?t%1:Math.max(0,Math.min(1,t)))
 return frames.find(f=>f[6]>ms)||frames[frames.length-1]
}
function fighter(p){
 const id=p.hero.id,[x,y,w,h,dx,dy]=spriteFrame(p)
 const scale=zoom[id]*(phase==='ready'&&slot!==2&&id===2?.83:1)
 oval(p.x,floor+2,Math.max(16,58+p.y*.14),8,'#100c2290')
 g.save();g.imageSmoothingEnabled=false
 g.translate(Math.round(p.x),Math.round(floor+p.y));g.scale(p.dir,1)
 if(p.spin){g.translate(0,-65);g.rotate(p.spin);g.translate(0,65)}
 if(p.roll>.115)g.globalAlpha=.75
 drawTile(arcade[id],x,y,w,h,Math.round(dx*scale),Math.round(dy*scale),Math.round(w*scale),Math.round(h*scale))
 if(p.guard&&p.stun){g.strokeStyle='#baffff';g.lineWidth=4;g.beginPath();g.ellipse(23,p.crouch?-66:-106,56,p.crouch?55:81,0,-1.2,1.2);g.stroke()}
 g.restore()
}
function portrait(id,x,y){
 const actor=arcade[id],[u,v,w,h,dx,dy]=actor.clips.idle[1][0]
 const [z,headX,headY]=roster[id].portrait
 g.imageSmoothingEnabled=false
 drawTile(actor,u,v,w,h,x+63+(dx-headX)*z,y+3+(dy+headY)*z,w*z,h*z)
}
