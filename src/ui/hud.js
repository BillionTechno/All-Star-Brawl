function powerGauge(p){
 const stocks=Math.floor(p.mp/100),full=p.mp===maxMp
 const width=2*(p.mp%100)
 const pulse=(1+Math.sin(elapsed*7))/2
 panel(19,510,386,40,ink,8)
 panel(25,514,64,32,side(p.i),6)
 panel(28,516,58,28,ink,5)
 // A single filling bar feeds three permanent stock sockets.
 rect(91,517,204,26,'#777891')
 rect(93,519,200,22,'#1d1d39')
 if(width){
 rect(93,519,width,22,gradient(519,541,'#fffa9d',full?'#ff9c14':'#ef6820'))
 rect(93,521,width,3,white)
 rect(93,538,width,3,'#bd4221')
 rect(91+width,519,2,22,white)
 }
 if(full){
 g.save();g.translate(193,530)
 if(p.i)g.scale(-1,1)
 small('MAX',0,7,16,pulse>.7?white:gold)
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 for(let j=0;j<4;j++){
 const x=40+j*15
 stroke((j+Math.floor(elapsed*10))%4===0?white:gold,4,x+7,-7,x,0,x+7,7)
 }
 g.restore()
 }
 g.restore()
 }else{
 for(let i=1;i<20;i++)rect(92+10*i,519,2,22,'#15102d48')
 for(const mark of [143,173])poly(ink,mark-4,541,mark,535,mark+4,541)
 }
 for(let i=0;i<3;i++){
 const x=315+i*33,on=i<stocks
 const changed=on!==(i<p.previousStocks),age=elapsed-(p.stockTime??-1)
 const flash=changed&&age<.36?1-age/.36:0
 g.save();g.translate(x,530)
 rect(-15,-15,30,30,on?'#beff91':'#686781')
 rect(-13,-13,26,26,'#101027')
 if(flash){
 g.globalAlpha=flash
 rect(-13,-13,26,26,on?white:'#ff733a')
 g.globalAlpha=1
 }
 const radius=10+flash*5
 if(on){g.shadowBlur=full?9+8*pulse:7;g.shadowColor='#42ff66'}
 oval(0,0,radius,radius,on?'#00aa51':'#35344e')
 if(on){
 g.shadowBlur=0
 oval(0,-1,radius-1,radius-2,gradient(-9,8,'#f4ffaf','#43ed18'))
 oval(-3,-4,4,3,white)
 if(flash){
 g.globalAlpha=flash
 g.beginPath();g.arc(0,0,11+22*(1-flash),0,Math.PI*2)
 g.strokeStyle=white;g.lineWidth=3;g.stroke()
 }
 }
 g.restore()
 }
}
function escapeGauge(p,active,color){
 const locked=elapsed<p.escapeReady,full=p.escapeMeter>=100
 const fill=locked?'#808199':active?color:'#47dfff'
 const width=255*p.escapeMeter/100
 panel(99,75,341,23,ink,6)
 panel(104,78,72,17,active?color:'#282d4b',4)
 rect(179,79,255,15,'#24243e')
 if(active){g.shadowColor=color;g.shadowBlur=18}
 rect(179,79,width,15,fill)
 g.shadowBlur=0
 rect(179,79,width,3,'#ffffff99');rect(179,91,width,3,'#00033955')
 for(let i=1;i<10;i++)rect(178+i*25.5,79,2,15,ink)
 if(full&&!locked){
 clip(179,79,255,15)
 const x=150+(active?p.hitAge/escapeWindow:elapsed%2)*305
 poly('#ffffffb0',x,79,x+23,79,x+13,94,x-10,94)
 g.restore()
 }
 if(p.recover>0)rect(107,100,214*(1-p.recover/1.12),4,white)
}
function escapePrompt(p,color){
 const t=p.hitAge/escapeWindow,burst=Math.max(0,1-p.hitAge/.09)
 const x=Math.max(280,Math.min(840,p.x)),y=Math.max(147,floor+p.y-267)
 const remaining=Math.min(1-t,p.stun/escapeWindow)
 g.save();g.translate(x,y);g.scale(1+.15*burst,1+.15*burst)
 g.shadowColor=color;g.shadowBlur=12+12*burst
 panel(-87,-26,174,52,color,10)
 g.shadowBlur=0
 panel(-84,-23,168,46,ink,9)
 panel(-74,-17,38,34,color,5)
 small(p.i?'3':'L',-55,10,21,ink)
 txt(p.hitAge<=perfectWindow?'完美解围':'解围',19,7,23,white)
 rect(-29,12,96,4,'#45415a');rect(-29,12,96*remaining,4,color)
 for(const side of [-1,1]){
 const edge=side*(90+12*burst)
 stroke(color,5,edge+side*11,-12,edge,0,edge+side*11,12)
 }
 g.restore()
}
function hud(){
 rect(0,0,1120,135,gradient(0,135,'#05051ace','#05051a00'))
 for(const p of fighters){
 const c=side(p.i),x=p.i?1084:36,align=p.i?'right':'left'
 g.save();if(p.i){g.translate(1120,0);g.scale(-1,1)}
 rect(21,15,80,77,ink);rect(24,18,74,71,c)
 clip(24,18,74,71);portrait(p.hero.id,-3,18);g.restore()
 panel(94,41,418,35,ink)
 clip(101,47,397,23)
 rect(101,47,397,23,'#451632');rect(101,47,397*p.bar/maxHp,23,white)
 rect(101,47,397*p.hp/maxHp,23,p.hp<maxHp*.24?'#fd3545':c);rect(101,47,397,5,'#ffffff68')
 for(let i=1;i<10;i++)rect(101+i*39.7,48,2,23,'#10102680')
 g.restore()
 for(let i=0;i<2;i++)panel(470-i*27,79,23,10,i<wins[p.i]?gold:ink,4)
 const ready=phase==='play'&&(!p.i||dual())&&canEscape(p)
 const color=p.hitAge<=perfectWindow?gold:'#53faff'
 escapeGauge(p,ready,color)
 powerGauge(p)
 g.restore()
 small('BREAK',p.i?980:140,92,12,ready?ink:white)
 const name=label(p.i)+'   '+p.hero.name
 txt(name,p.i?1011:111,36,24,white,align)
 small(String(p.mp),p.i?1063:57,537,15,p.mp===maxMp?gold:white)
 if(p.attack?.seq&&p.attack.hit)txt(keySeq(p,p.attack.seq),x,234,20,white,align)
 if(p.skill>0||p.attack?.n===7){
 txt(p.title,x+2,128,24,ink,align);txt(p.title,x,125,24,gold,align)
 }
 if(p.chain>0&&p.combo>1){
 const size=24+Math.min(p.combo,12)
 small(p.combo+' HIT',x+3,179,size,ink,align)
 small(p.combo+' HIT',x,175,size,p.combo>=6?gold:white,align)
 }
 if(p.callUntil>elapsed)small(p.call,x,213,16,gold,align)
 if(ready)escapePrompt(p,color)
 if(p.launched&&!p.down)txt('浮空 '+(3-p.airHits),p.x,ready?floor+p.y+26:Math.max(125,floor+p.y-216),16,white)
 }
 panel(501,10,118,81,ink,0);rect(509,86,102,4,gold)
 if(lab())txt('∞',560,58,48);else small(String(Math.ceil(clock)).padStart(2,'0'),560,56,37,clock<10?red:white)
 txt(lab()?'练习':'R '+round,560,79,18,gold)
}

function victory(){
 const p=fighters[Number(wins[1]>wins[0])],q=fighters[1-p.i],c=p.color
 const label=p.i?dual()?'2P':'CPU':'1P'
 rect(0,0,1120,560,'#0b091aa8')
 poly('#141124f7',505,0,1120,0,1120,560,382,560)
 poly(c,498,0,507,0,384,560,375,560)
 glow(238,300,258,c+'66')
 const pose={...p,x:223,y:0,dir:1,pose:'win',progress:1}
 const f=spriteFrame(pose),z=Math.min(1.75,338/(f[3]*zoom[p.hero.id]),414/(f[2]*zoom[p.hero.id]))
 g.save();g.translate(233,444);g.scale(z,z);g.translate(-223-(f[4]+f[2]/2)*zoom[p.hero.id],-floor-(f[5]+f[3])*zoom[p.hero.id]);fighter(pose);g.restore()
 small('VICTORY',548,110,39,gold,'left')
 txt(label+'   '+p.hero.name,550,171,40,white,'left')
 const badge=arcade[p.hero.id].clips.badge
 if(badge){
 const [x,y,w,h]=badge[1][0],scale=Math.min(142/w,128/h)
 drawTile(arcade[p.hero.id],x,y,w,h,956-w*scale/2,118-h*scale/2,w*scale,h*scale)
 }
 rect(548,207,480,2,'#ffffff33')
 txt(wins[p.i]+'  :  '+wins[q.i],548,286,54,white,'left')
 txt('对手   '+q.hero.name,1028,274,22,'#dcd8ec','right',false)
 for(const [i,[name,value]] of [['剩余体力',Math.ceil(p.hp*100/maxHp)+'%'],['本局最高连击',(p.peak||0)+' HIT'],['本局用时',Math.ceil(roundTime-clock)+' 秒']].entries()){
 const x=548+i*172
 txt(name,x,344,17,'#b8b1d1','left',false)
 txt(value,x,385,28,c,'left')
 }
 poly(c,550,444,833,444,820,496,537,496)
 txt('J    重新选人',685,479,22,dark)
}
