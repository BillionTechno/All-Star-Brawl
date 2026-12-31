function draw(){
 const host=cv.parentElement
 if(host.dataset.page!==phase)host.dataset.page=phase
 if(resources.error)return resources.showError()
 if(book)return manual()
 if(resources.waiting)return resources.loading()
 if(phase==='home')return titleScreen()
 if(phase==='ready')return selection()
 if((phase==='intro'||phase==='pause'&&pausedFrom==='intro')&&delay>2.35){field(stage);versus();if(phase==='pause'){rect(0,0,1120,560,'#070a20da');txt('暂停    Esc 继续',560,290,32)}return}
 cam+=(((fighters[0].x+fighters[1].x)/1120-1)*1.5-cam)*.06
 
 g.save();if(shake>0&&phase==='play')g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
 const actor=!book&&phase==='play'&&fighters.find(p=>p.attack?.n===7),superArt=actor?.attack
 let focus=0
 if(superArt){
 const a=superArt
 focus=Math.min(1,a.t/.12,Math.max(0,(a.end-a.t)/.24))
 const scale=1+focus*(a.max?.092:.045),cx=(fighters[0].x+fighters[1].x)/2
 g.translate(cx,350);g.scale(scale,scale);g.translate(-cx,-350)
 }
 g.save();g.translate(-14,-7);g.scale(1.025,1.025);field(stage,elapsed,cam);g.restore()
 if(phase==='end'){g.restore();victory();return}


 if(flash>0)rect(0,0,1120,560,'#120c29ab')
 if(superArt){
 rect(-12,-6,1144,572,'rgba(12,7,30,'+(focus*(superArt.max?.53:.32))+')')
 const victim=fighters[1-actor.i]
 if(superArt.mount&&superArt.confirmed&&superArt.frame>=superArt.mount&&superArt.step<superArt.count-1){
 fighter({...victim,down:.5,hitAge:.5,x:actor.x+actor.dir*65})
 }else fighter(victim)
 fighter(actor)
 if(superArt.siphon&&superArt.confirmed&&superArt.step<superArt.count-1){
 const x=actor.x-actor.dir*65,y=floor+actor.y-264
 const dx=victim.x-x,dy=floor+victim.y-94-y,jitter=superArt.frame%2?9:-9
 const arc=[x,y,x+dx*.35,y+dy*.35+jitter,x+dx*.65,y+dy*.65-jitter,x+dx,y+dy]
 stroke('#46baff',6,...arc);stroke(white,2,...arc)
 }
 }else fighters.forEach(fighter)
 shots.forEach(drawShot)
 for(let p of fighters)if(p.burst>0){
 let {x,y,c,power}=p.impact,v=p.burst/.24
 g.save();g.translate(x,y);g.scale(power,power);g.globalAlpha=v;g.shadowColor=c;g.shadowBlur=15
 g.beginPath();g.arc(0,0,20+95*(1-v),0,7);g.strokeStyle=c;g.lineWidth=8*v;g.stroke()
 for(let i=0;i<12;i++){g.rotate(Math.PI/6);poly(i%2?white:c,-6,0,0,-(i%3?44:109)*v,8,0)}
 g.restore()
 }
 for(let f of fx)stroke(f.color,3,f.x,f.y,f.x-f.vx*.045,f.y-f.vy*.045)
 g.restore();hud()
 if(phase!=='play'){
 if(phase==='intro'&&delay>1.1){txt('J  跳过登场',560,522,17,white);return}
 if(phase==='result'&&delay<1.86){const w=fighters.find(p=>p.hp>fighters[1-p.i].hp);if(w){txt(w.hero.name+'   WIN',562,195,36,dark);txt(w.hero.name+'   WIN',560,192,36,w.color);return}}
 if(phase==='intro'){rect(444,293,232,33,'#110e24d9');txt(stages[stage],560,316,19,white)}
 const message=phase==='intro'&&delay<.48?'FIGHT!':notice
 if(phase==='pause'){rect(0,0,1120,560,'#060a21c7');panel(342,165,436,214,ink);rect(406,165,308,5,gold);small('PAUSE',560,213,19,gold)}
 let size=phase==='ready'?86:65
 if(phase==='pause'){txt('暂停',560,270,50)}else{small(message,564,274,53,ink);small(message,560,268,53,gold)}
 if(phase==='pause'){
 poly(dark,441,293,694,293,679,330,426,330)
 txt('按 Esc 继续',560,318,18,'#ffda97','center',false)
 }
 }
}
