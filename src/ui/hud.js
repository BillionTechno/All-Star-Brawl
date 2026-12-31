function hud(){
 rect(0,0,1120,135,gradient(0,135,'#05051ace','#05051a00'))
 for(const p of fighters){
 const c=side(p.i),x=p.i?1084:36,align=p.i?'right':'left'
 g.save();if(p.i){g.translate(1120,0);g.scale(-1,1)}
 rect(21,15,80,77,ink);rect(24,18,74,71,c)
 clip(24,18,74,71);portrait(p.hero.id,-3,18);g.restore()
 panel(94,41,418,35,ink)
 clip(101,47,397,23)
 rect(101,47,397,23,'#451632');rect(101,47,397*p.bar/100,23,white)
 rect(101,47,397*p.hp/100,23,p.hp<24?'#fd3545':c);rect(101,47,397,5,'#ffffff68')
 for(let i=1;i<10;i++)rect(101+i*39.7,48,2,23,'#10102680')
 g.restore()
 for(let i=0;i<2;i++)panel(470-i*27,79,23,10,i<wins[p.i]?gold:ink,4)
 if(p.recover>0)rect(107,80,214*(1-p.recover/1.12),5,'#fff')
 panel(20,513,358,34,ink)
 rect(104,522,259,15,'#32314f');rect(104,522,p.mp*2.59,15,p.mp===100?(Math.sin(elapsed*12)>0?white:gold):c)
 for(let i of [25,40,75])rect(104+i*2.59,522,3,15,ink)
 g.restore()
 const name=label(p.i)+'   '+p.hero.name
 txt(name,p.i?1011:111,36,24,white,align)
 small(p.mp===100?'MAX':p.mp+'%',p.i?1080:40,536,13,p.mp===100?gold:white,align)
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
 if(p.launched&&!p.down)txt('浮空 '+(3-p.airHits),p.x,Math.max(125,floor+p.y-216),16,white)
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
 for(const [i,[name,value]] of [['剩余体力',p.hp+'%'],['本局最高连击',(p.peak||0)+' HIT'],['本局用时',Math.ceil(60-clock)+' 秒']].entries()){
 const x=548+i*172
 txt(name,x,344,17,'#b8b1d1','left',false)
 txt(value,x,385,28,c,'left')
 }
 poly(c,550,444,833,444,820,496,537,496)
 txt('J    重新选人',685,479,22,dark)
}
