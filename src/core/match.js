function stats(){
 const p=fighters[0]
 $('stats').textContent='连击 '+p.combo+'　伤害 '+p.total+'　最高 '+best
 $('history').textContent=historyKeys.join(' ')||'等待输入'
}
function practice(){
 $('lab').hidden=false
 setup();phase='play';book=false
 fighters[0].x=507;fighters[1].x=613;fighters[0].mp=maxMp
 historyKeys=[];stats();$('start').textContent='暂停'
}
$('again').onclick=()=>{if(lab()&&phase!=='ready')practice()}
$('dummy').onchange=()=>{if(lab()&&phase!=='ready')practice()}
function setup(previousRound){
 fightAudio.clear()
 fighters=[0,1].map(i=>({i,x:i?828:292,y:0,vy:0,dir:i?-1:1,hp:maxHp,bar:maxHp,mp:previousRound?.[i].mp??25,
 escapeMeter:Math.max(50,previousRound?.[i].escapeMeter??100),escapeReady:0,safeUntil:0,breakable:false,
 stun:0,jumpV:0,jumpSpeed:0,crouch:0,guard:false,push:0,walk:0,attack:null,combo:0,chain:0,ai:0,plan:null,riposte:0,move:0,block:0,dash:0,cool:0,tap:null,queue:null,hero:roster[picks[i]],color:roster[picks[i]].color,turnTime:-5,downTime:-5,skill:0,roll:0,recover:0,evade:0,burst:0,travel:0,land:0,down:0,hitAge:0,buffer:null,total:0,airHits:0,launched:false}))
 shots=[];fx=[];clock=roundTime;freeze=shake=flash=0;held.clear()
}
function reset(home=false){resources.reset(home===true);randomPick=false;confirmedAt=-9;best=0;historyKeys=[];$('lab').hidden=true;book=false;slot=0;round=1;wins=[0,0];setup();phase='ready';if(lab())stats();showStep(0);$('second').hidden=!dual();$('tips').hidden=dual()}
function start(){
 if(book){guide();return}
 if(phase==='end'){reset();return}
 if(phase==='ready'&&!resources.canStart())return
 if(phase==='ready'&&lab())return practice()
 if(phase==='ready'){phase='intro';delay=round===1?3.85:1.1;notice='ROUND  '+round}
 else if(phase==='play'||phase==='intro'){pausedFrom=phase;phase='pause';held.clear()}
 else if(phase==='pause')phase=pausedFrom
 $('start').textContent=phase==='pause'?'继续对战':'暂停'
}

function guide(){
 if(!book&&['result','end','intro'].includes(phase))return
 book=!book;superPage=0;held.clear()
 for(let p of fighters){p.queue=null;p.buffer=null}
}
$('guide').onclick=guide
function showStep(step){
 slot=step;resources.step(step)
 $('start').textContent=step===2?(lab()?'开始练习':'开始对战'):step?'确认对手':'确认角色'
}
function confirmChoice(){
 if(resources.waiting||resources.error)return
 if(online.selecting)return online.confirm()
 if(book||phase!=='ready'||slot===2)return start()
 if(randomPick)choose(slot,Math.floor(Math.random()*roster.length))
 randomPick=false;confirmedAt=elapsed
 beep(525);showStep(slot+1)
}
function changeMap(index){stage=(index+maps.length)%maps.length;resources.stage(stage);if(online.selecting)online.mapChanged();beep(365)}
function choose(i,id){picks[i]=(id+roster.length)%roster.length;setup();beep(330)}
