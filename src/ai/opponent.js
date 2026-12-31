function cpu(p,q,dt){
 const l=[1,0,2][mode.selectedIndex],d=Math.abs(q.x-p.x),a=p.attack
 p.riposte-=dt
 if(p.breakable&&p.hitAge>=[.21,.145,.075][l]&&canEscape(p)){
 if(Math.random()<[.15,.38,.68][l])tryEscape(p)
 else p.breakable=false
 }
 if(p.stun||p.down||p.roll){p.move=0;return}
 const air=q.launched&&q.y<0&&q.airHits<3
 const finish=p.mp<100?null:p.hero.supers.filter(m=>m&&p.mp>=m.cost&&d<m.reach)
 const canFinish=finish?.length
 const go=n=>{
 p.block=0;p.move=0
 const slot=n===7&&canFinish?finish[Math.floor(Math.random()*finish.length)].slot:0
 action(p,n,false,0,slot)
 }
 if(a){
 if(!a.confirmed||a.n===7||a.thought||a.t<a.wind+[.125,.09,.062][l])return
 a.thought=true
 if(Math.random()>[.43,.78,.96][l])return
 if(canFinish&&(q.hp<maxHp*.35||Math.random()<.45)){go(7);return}
 if(air&&d<192){
 if(!p.y&&!q.airHits&&q.vy< -215&&Math.random()<.34)go(2)
 else go(q.airHits===2?4:3)
 return
 }
 if(!a.seq||q.down)return
 if(a.seq.length<3&&p.plan?.startsWith(a.seq)){
 if(a.seq.length===2&&p.mp>=40&&p.mp<100&&Math.random()<.24){go(13);return}
 go(p.plan[a.seq.length]==='J'?3:4);return
 }
 if(a.seq.length<3||d<165)go(p.mp>=25&&Math.random()<.5?12:p.hero.route[1])
 return
 }
 if(p.ai>0&&!air)return
 p.ai=[.195,.105,.065][l]*(.8+.4*Math.random())
 p.move=0
 if(air){
 if(d<=172){go(q.airHits===2?4:3);return}
 p.move=p.dir;return
 }
 if(p.y){if(d<182&&p.vy>0&&p.y>-177)go(Math.random()<.3?3:4);return}
 const incoming=shots.some(s=>s.p===q&&(p.x-s.x)*s.v>0&&Math.abs(p.x-s.x)<Math.abs(s.v)*.32)
 const threat=q.attack&&!q.attack.hit&&q.attack.t>=[.13,.075,.04][l]&&q.attack.t<q.attack.wind+.07&&
 (d<=(q.attack.reach||135)+(q.attack.rush||0)*Math.max(0,q.attack.wind-q.attack.t)+30)
 if((incoming||threat)&&p.block<=0&&Math.random()<[.28,.64,.88][l]){
 if(p.recover<=0&&(q.attack?.crush||Math.random()<[.23,.41,.61][l])){
 go(5);p.riposte=.72;p.ai=.4
 }else if(incoming&&d>200&&Math.random()<.44)go(2)
 else p.block=.27
 return
 }
 if(p.block>0)return
 if(q.down>.22){if(d>136)p.move=p.dir;return}
 const punish=p.riposte>0||(q.attack&&q.attack.t>q.attack.wind+.12&&q.attack.end-q.attack.t>.085)||q.roll>0&&q.roll<.115
 if(punish&&d<202&&Math.random()<[.42,.81,.98][l]){
 p.riposte=0;p.plan=combos[p.hero.id].find(row=>row[0][0]==='J')[0]
 go(canFinish?7:d<110?3:d<148?4:8)
 if(p.attack)p.attack.counter=true
 return
 }
 if(canFinish&&!q.guard&&(q.hp<=maxHp*.32||Math.random()<.14)){go(7);return}
 if(d>145){
 if(p.mp>=25&&p.mp<100&&Math.random()<.17){
 const n=p.mp>=40&&Math.random()<.45?13:12
 const m=p.hero.moves[n-7]
 if(m.shot||d<m.reach){go(n);return}
 }
 if(d>280&&Math.random()<.055){action(p,2,false,p.dir);return}
 if(d<248&&p.cool<=0&&Math.random()<.24){p.dash=p.dir;p.cool=.51}
 p.move=p.dir;return
 }
 if(q.guard&&d<101&&!q.stun&&Math.random()<[.14,.35,.56][l]){go(14);return}
 if(q.guard&&Math.random()<.55){
 const j=p.hero.moves.slice(1,5).findIndex(m=>m.crush&&m.reach>=d)
 if(j>=0){go(j+8);return}
 }
 if(Math.random()<[.22,.12,.06][l]){p.move=-p.dir;return}
 const options=combos[p.hero.id]
 p.plan=(Math.random()<[.13,.34,.5][l]?options.find(v=>v[2]==='挑空'):options[Math.floor(Math.random()*4)])[0]
 if(d>118&&p.plan[0]==='J'){p.move=p.dir;return}
 go(p.plan[0]==='J'?3:4)
}
