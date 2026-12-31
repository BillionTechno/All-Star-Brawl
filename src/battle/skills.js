function shotFrame(s){
 const frames=arcade[s.p.hero.id].clips.shot
 return frames[Math.floor(s.age/s.period)%frames.length]
}
function drawShot(s){
 const [x,y,w,h]=shotFrame(s),scale=zoom[s.p.hero.id]
 g.save();g.imageSmoothingEnabled=false
 g.translate(s.x,s.y);g.scale(Math.sign(s.v)*scale,scale)
 drawTile(arcade[s.p.hero.id],x,y,w,h,-w/2,-h/2,w,h)
 g.restore()
}
function strikeDamage(a,step){
 return Math.floor(a.damage*(step+1)/a.count)-Math.floor(a.damage*step/a.count)
}
// Some moves leave the ground inside the GIF rather than via jump physics.
function feet(p){
 const a=p.attack
 if(!a?.frames)return p.y
 const f=a.frames[a.frame]
 return p.y+Math.min(0,f[5]+f[3])*zoom[p.hero.id]
}
function bodyHeight(p){
 if(p.y<0&&!p.stun)return Math.min(205,-spriteFrame(p)[5]*zoom[p.hero.id])
 if(p.attack?.crouch)return Math.min(190,-p.attack.frames[p.attack.frame][5]*zoom[p.hero.id])
 if(!p.crouch||p.attack||p.y||p.roll||p.down||p.stun&&!p.guard)return 190
 return -spriteFrame(p)[5]*zoom[p.hero.id]
}
function skillTick(p,q,a){
 const z=zoom[p.hero.id],ms=a.t*a.duration/a.end
 while(a.frame<a.frames.length-1&&ms>=a.frames[a.frame][6])a.frame++
 const frame=a.frames[a.frame],root=frame[7],step=frame[8]
 const advance=z*(root-a.root)
 a.root=root
 if(advance){
 const room=(q.x-p.x)*p.dir-71
 p.x+=p.dir*Math.min(advance,Math.max(0,room))
 }
 if(a.capture&&a.frame>(a.lockAfter??18)){
 if(!a.confirmed){p.attack=null;return}
 if(a.step<a.count-1&&!q.down){
 const gap=(q.x-p.x)*p.dir
 if(gap>71)p.x+=p.dir*Math.min(14,gap-71)
 }
 }
 if(a.shot&&!a.fired&&a.frame>=a.shot[0]){
 const [index,x,height,speed]=a.shot,period=(a.frames[index][6]-a.frames[index-1][6])*a.end/a.duration
 const last=a.count-1
 shots.push({p,x:p.x+p.dir*x*z,y:floor+p.y-height*z,v:p.dir*z*speed/period,age:0,period,
 a:{...a,step:last,dmg:strikeDamage(a,last),origin:a}})
 a.fired=a.hit=true;beep(325,.16)
 }
 if(step===undefined||a.step===step||invulnerable(q))return
 const locked=a.capture&&a.confirmed&&a.step<a.count-1
 const dx=(q.x-p.x)*p.dir,tip=frame[9]*z
 const top=p.y-frame[11]*z,bottom=p.y-frame[10]*z
 if(!locked&&(dx<0||dx+32<frame[12]*z||dx>tip+32||top>feet(q)||bottom<feet(q)-bodyHeight(q)))return
 a.step=step;a.hit=true;a.dmg=strikeDamage(a,step)
 hit(p,q,a,p.x+p.dir*Math.min(tip,dx),floor+Math.max(top,Math.min(bottom,q.y-94)))
}
function tickShot(s,dt){
 const q=fighters[1-s.p.i],z=zoom[s.p.hero.id]
 const prev=s.age?s.x:s.x-Math.sign(s.v)*Math.max(0,s.a.shot[1]*z-84)
 s.age+=dt;s.x+=s.v*dt
 if(s.a.slope&&!s.returning){s.y+=Math.abs(s.v)*dt*s.a.slope;if(s.y>=floor){if(s.a.returning)s.turnAt=0;else{s.dead=true;return}}}
 const [,,w,h]=shotFrame(s),half=w*z/2+32
 if(s.p.hero.id===4)s.y=floor-h*z/2
 if(s.a.returning){
 if(!s.returning&&(s.age>.5||s.age>s.turnAt||s.x<24||s.x>1096)){
 s.returning=true;s.v=-s.v;s.struck=false
 }
 if(s.returning){
 if(Math.abs(s.p.x-s.x)<Math.abs(s.v)*dt+15){s.dead=true;return}
 s.v=Math.sign(s.p.x-s.x)*Math.abs(s.v)
 s.y+=(floor+s.p.y-108-s.y)*Math.min(1,dt*10)
 }
 }
 if(!s.struck&&!invulnerable(q)&&q.x>=Math.min(prev,s.x)-half&&q.x<=Math.max(prev,s.x)+half&&
 s.y-h*z/2<=floor+feet(q)&&s.y+h*z/2>=floor+feet(q)-bodyHeight(q)){
 hit(s.p,q,s.a,q.x,Math.min(floor+q.y,s.y));s.struck=true;s.turnAt=s.age+.15;s.dead=!s.a.returning
 }
}
