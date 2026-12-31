function keySeq(p,route=strings[p.hero.id][0]){
 return p.i&&dual()?route.replace(/J/g,'1').replace(/K/g,'2'):route
}

let superPage=0
function superList(p,i,x){
 const key=i&&dual()?'6':'O'
 p.hero.supers.forEach((m,j)=>{
 if(!m)return
 const y=124+j*56
 rect(x-10,y-25,490,46,m.max?'#54302588':'#24203d')
 txt(['','前','后','下','下前','下后'][j]+(j?' + ':'')+key,x,y+4,17,m.max?'#ffcc65':p.color,'left',false)
 txt(m.name,x+119,y+4,m.combo?16:18,white,'left',false)
 txt(m.count+' 段',x+359,y+4,16,'#ccbddd','left',false)
 txt(m.cost+' 气',x+420,y+4,16,'#ffdc82','left',false)
 if(m.combo)txt('组合',x+306,y+4,14,'#ffbf85','left',false)
 })
}
function extraList(p,i,x){
 const two=i&&dual(),[j,k,u,v]=two?['1','2','4','5']:['J','K','U','I']
 const items=[['近身 '+j+' + '+k,14,'无消耗'],['↓↙← + '+j,15,'重摔'],['↓↘→ + '+k,16,'可追击']]
 if(p.hero.extraNames[17])items.push(['前 + '+u,17],['前 + '+v,18],['空中 '+u,19],['空中 '+v,20])
 items.push([two?'0':'T',21,'可被打断'])
 items.forEach(([cmd,n,desc],index)=>{
 const y=118+index*44
 rect(x-10,y-23,490,38,index<3?'#35263d':'#24203d')
 txt(cmd,x,y+2,18,p.color,'left',false)
 txt(p.hero.extraNames[n],x+170,y+2,19,white,'left',false)
 txt(desc||costs[n]+' 气',x+462,y+2,17,'#ffda84','right',false)
 })
}
function manual(){
 rect(0,0,1120,560,'#0c0e23');rect(0,0,552,5,red);rect(568,0,552,5,blue);rect(559,65,2,380,'#363956')
 txt(['出招表','超必杀技','投技与特殊动作'][superPage],560,42,28)
 fighters.forEach((p,i)=>{
 let x=54+i*534
 txt((i?dual()?'2P':lab()?'木桩':'CPU':'1P')+'   '+p.hero.name,x,78,24,p.color,'left')
 if(superPage===2){extraList(p,i,x);return}
 if(superPage){superList(p,i,x);return}
 txt((i&&dual()?'6':'O')+'   '+p.hero.moves[0].name+'   '+p.hero.supers[0].cost+' 气',x+214,78,18,p.color,'left')
 combos[p.hero.id].forEach(([seq,name,type],j)=>{
 let y=116+31*j
 txt(keySeq(p,seq).split('').join(' › '),x,y,19,'#ffda84','left')
 txt(name,x+161,y,18,white,'left',false)
 txt(type,x+349,y,17,'#bab2d1','left',false)
 })
 rect(x,228,454,1,'#494260')
 p.hero.moves.slice(1,5).forEach(({name,desc},j)=>{
 let y=260+31*j
 txt(notation[8+j],x,y,18,p.color,'left',false)
 txt(name,x+161,y,18,white,'left',false)
 txt(desc,x+349,y,17,'#bab2d1','left',false)
 })
 p.hero.moves.slice(5).forEach(({name,desc},j)=>{
 let y=385+j*28
 txt((i&&dual()?j+4:['U','I'][j])+'   '+costs[12+j]+' 气',x,y,18,p.color,'left')
 txt(name,x+161,y,18,white,'left',false);txt(desc,x+349,y,17,'#ffda84','left',false)
 })
 txt('推荐  '+p.hero.route.map(n=>notation[n]).join(' › '),x,450,17,'#ffda84','left',false)
 })
 
 if(superPage){
 txt(superPage===2?'面向右时输入，换边则左右相反　·　投技可破站防和蹲防，跳跃或闪避可躲开':'英雄 MAX 可搓 ↓↘→ 或 ↓↙← 接必杀键　·　其余方向以角色朝向为准',560,483,17,'#dad6ef')
 txt('‹  A / D  ›   普通技   ·   超必杀   ·   投技与特殊动作      H  返回',560,527,19,'#ffda84')
 return
 }
 txt('1P  A S D  ·  拳 J  腿 K  ·  小技能 U I  ·  必杀 O      /      2P  ← ↓ →  ·  拳 1  腿 2  ·  小技能 4 5  ·  必杀 6',560,485,18,'#ffda84')
 txt('← → 超必杀 / 投技　 ·　站防跳攻　 ·　下后防蹲腿　 ·　蹲攻命中再按接重击　 ·　H 返回',560,527,17,'#d7cde5','center',false)
}
