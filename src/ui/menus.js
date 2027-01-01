function showcase(p,x,y,z,pose,progress=0){
 if(!arcade[p.hero.id].pages)return
 if(!pose){
 pose='idle'
 const frames=arcade[p.hero.id].clips.idle[1]
 progress=((elapsed*1000+p.i*185)/frames[frames.length-1][6])%1
 }
 const model={...p,x:0,y:0,dir:p.i?-1:1,pose,progress,attack:null,stun:0,down:0,guard:false,walk:0,roll:0,crouch:0,hp:100}
 g.save();g.translate(x,y);g.scale(z,z);g.translate(0,-floor)
 if(pose==='idle'){
 const f=spriteFrame(model)
 model.y=-(f[5]+f[3])*zoom[p.hero.id]
 }
 fighter(model);g.restore()
}
function logo(y=124,scale=1,reveal=1){
 g.save();g.translate(560,y);g.scale(scale,scale);g.transform(1,-.035,-.16,1,0,0)
 g.textAlign='center';g.font='108px Arc,sans-serif';g.lineJoin='bevel'
 const title='全明星大乱斗'
 if(reveal<1){
 g.beginPath()
 for(let i=0;i<66;i++)for(let j=0;j<14;j++)if((i*31+j*71)%101<101*reveal)g.rect(i*11-363,j*11-98,11,11)
 g.clip()
 }
 for(const [dy,w,c] of [[13,21,ink],[8,15,'#b62236'],[2,12,ink],[0,5,'#ffea84']]){
 g.lineWidth=w;g.strokeStyle=c;g.strokeText(title,0,dy)
 }
 const a=gradient(-87,94,'#fffef2','#ffe74c','#ff8a14','#ff5031')
 g.fillStyle=a;g.fillText(title,0,0)
 panel(-227,20,454,32,ink)
 small('ALL-STAR BRAWL',0,44,18,gold)
 for(let d of [-1,1]){
 txt('★',d*178,45,26,red)
 for(let j=0;j<3;j++)rect(d>0?230:-340+j*18,23+j*10,110-j*18,5,j===0?gold:red)
 }
 g.restore()
}
function header(title,tag){
 rect(0,0,1120,77,gradient(0,77,'#070a1a','#070a1a00'))
 small(tag,560,23,11,gold)
 txt(title,560,62,36)
}
function footer(t){
 rect(0,510,1120,50,'#070a19f2');rect(0,510,1120,2,'#41416c')
 txt(t,560,543,20,'#fff2cd')
}
function curtain(){
 const u=Math.min(1,(elapsed-pageStart)/.21)
 if(u>=1)return
 for(let j=0;j<20;j++){
 const w=Math.round(1120*Math.min(1,Math.max(0,1-u*1.23+(j%4)*.07)))
 if(w){rect(1120-w,j*28,w,28,ink);rect(1120-w,j*28,5,28,gold)}
 }
}
let pageStart=-1,lastPage=''
const menuStep=()=>settings?45:56
const menuCount=()=>settings?7:5
function titleScreen(){
 field(0,elapsed,Math.sin(elapsed*.45))
 rect(0,0,1120,560,gradient(0,560,'#0c0d29cb','#19092d45','#09091ac4'))
 const pair=resources.titlePair(elapsed)
 for(let i=0;i<2;i++){
 const hero=roster[pair[i]]
 glow(i?926:190,361,248,side(i)+'42')
 showcase({hero,i},i?902:183,477,hero.id===6?1.53:1.43)
 }
 logo(122+Math.sin(elapsed*2)*3,.94)
 const opts=settings?['背景音乐  '+music.label(0),'提示音  '+music.label(1),'人物语音  '+music.label(2),'打击音效  '+music.label(3),'素材署名','全屏显示','返回主菜单']:['街机对战','双人对战','练习模式','好友联机','游戏设置']
 const sub=settings?['MUSIC','SOUND','VOICE','HITS','CREDITS','SCREEN','BACK']:['ARCADE','VERSUS','TRAINING','ONLINE','OPTIONS']
 for(let i=0;i<opts.length;i++){
 let active=menu===i,y=191+i*menuStep(),x=active?379:389,w=active?362:342
 const h=menuStep()-9
 panel(x,y+5,w,h,active?'#ca382a':'#29284d')
 panel(x,y,w,h,active?gold:'#0c1028f2')
 txt(opts[i],x+49,y+h/2+9,settings?22:25,active?ink:white,'left')
 small(sub[i],x+w-24,y+h/2+5,11,active?ink:'#9aabd3','right')
 if(active)txt('▶',x+24+Math.sin(elapsed*7)*3,y+h/2+8,22,ink)
 }
 if(!settings&&menu===0)txt('◀   '+['普通','简单','困难'][difficulty]+'   ▶',560,496,20,gold)
 footer(settings?'↑ ↓  选择    ← →  音量    J  开关 / 确认    K  返回':'W S  选择     A D  难度     J  开始     H  出招表')
}
function goHome(){
 reset(true);phase='home';menu=0;settings=false;randomPick=false;stage=0
}
function acceptMenu(){
 beep(610)
 if(settings){
 if(menu<4)music.toggle(menu)
 if(menu===5)$('full').click()
 if(menu===4)$('credits').showModal()
 if(menu===6){settings=false;menu=4}
 return
 }
 if(menu===3)return online.open()
 if(menu===4){settings=true;menu=0;return}
 mode.selectedIndex=[difficulty,3,4][menu];reset()
}
function difficultyStep(d){difficulty=(difficulty+d+3)%3;beep(345)}
function backStep(){
 if(online.selecting)return online.back()
 if(slot===0)return goHome()
 randomPick=false;showStep(slot-1);beep(250)
}
const columns=5,cardWidth=96,cardHeight=67
function cursorIndex(){
 return randomPick?roster.length:catalog.cardOrder.indexOf(picks[slot])
}
function cardPosition(j){
 return [304+j%columns*(cardWidth+8),126+Math.floor(j/columns)*75]
}
function navigate(d){
 if(slot===2&&online.selecting&&(online.guest||online.starting))return
 if(slot===2)return changeMap(stage+Math.sign(d))
 const old=cursorIndex(),size=roster.length+1
 selectCard(Math.abs(d)===columns?(old+d+size)%size:old-old%columns+(old%columns+d+columns)%columns)
}
function selectCard(index){
 if(online.selecting&&online.locked)return
 randomPick=index===roster.length
 if(!randomPick)choose(slot,catalog.cardOrder[index])
 else beep(410)
 if(online.selecting)online.preview()
}
function selection(){
 if(slot===2)return stagePicker()
 field(0);rect(0,0,1120,560,'#07081de3')

 const net=online.selecting
 for(const p of fighters){
 const i=p.i,c=side(i),x=i?970:150,id=p.hero.id,unknown=slot===i?randomPick:net&&online.peerRandom
 const ready=net&&(i===slot?online.locked:online.peerLocked)
 g.save();if(i){g.translate(1120,0);g.scale(-1,1)}
 poly(c+'48',0,0,323,0,234,510,0,510);poly(c,318,0,324,0,235,510,229,510)
 for(let j=0;j<48;j++)rect(0,j*11,312-j*1.89,2,c+'26')
 g.restore()
 panel(x-82,34,164,32,c);small(net?label(i)+(ready?'  READY':i===slot?'  YOU':''):label(i)==='木桩'?'CPU':label(i),x,57,17,ink)
 if(unknown){small('?',x,277,100,gold);txt('随机角色',x,374,32)}
 else{
 const u=(elapsed-confirmedAt)/.6
 const pose=(net?ready:i<slot)&&u<1?'taunt':undefined
 clip(i?770:0,72,350,275);showcase(p,x,335,id===2||id>=15?1.02:1.18,pose,u);g.restore()
 txt(p.hero.name,x,378,32);txt(p.hero.style,x,405,20,c)
 p.hero.ratings.forEach((rating,r)=>{
 txt(['速度','力量','射程'][r],x-85,432+r*25,18,white,'left')
 for(let a=0;a<5;a++)panel(x-29+a*24,419+r*25,22,13,a<rating?c:'#434660',3)
 })
 }
 }
 header('选择格斗家','FIGHTER SELECT')
 const cursor=cursorIndex(),peer=net?(online.peerRandom?roster.length:catalog.cardOrder.indexOf(picks[1-slot])):-1
 for(let j=0;j<=roster.length;j++){
 const [x,y]=cardPosition(j)
 const id=catalog.cardOrder[j],active=j===cursor,locked=net?j===peer:slot&&picks[0]===id
 if(active||locked)rect(x-4,y-4,cardWidth+8,cardHeight+8,active?gold:net?side(1-slot):red)
 rect(x,y,cardWidth,cardHeight,'#131832')
 if(j<roster.length){
 const c=roster[id].color
 rect(x,y,cardWidth,46,gradient(y,46,c+'27',c+'86'))
 clip(x,y,cardWidth,46);g.translate(x+48,y-7);g.scale(.8,.8);portrait(id,-63,0);g.restore()
 txt(roster[id].name,x+48,y+63,17,white)
 }else{small('?',x+48,y+40,32,gold);txt('随机',x+48,y+63,17)}
 if(locked||active){
 if(net){
 for(const i of [0,1])if(i===slot?active:locked){
 const left=x+(i?55:0)
 rect(left,y,41,23,side(i));txt(label(i),left+20,y+18,17,ink)
 }
 continue
 }
 if(locked&&active){rect(x+55,y,41,23,blue);txt(label(1),x+75,y+18,16,ink)}
 const tag=locked?'1P':label(slot)
 rect(x,y,41,23,locked?red:side(slot));txt(tag,x+20,y+18,17,ink)
 }
 }
 if(net){
 txt((slot+1)+'P  选择你的角色',560,114,24,side(slot))
 panel(418,428,284,53,online.locked?side(slot):gold)
 txt(online.locked?'等待好友确认':'J   确认选择',560,465,26,ink)
 return footer('WASD  选择      J  确认      双方确认后由房主选择场景')
 }
 txt(slot?'选择对手':'选择你的角色',560,114,24,side(slot))
 panel(418,428,284,53,gold);txt('J   确认选择',560,465,26,ink)
 footer('WASD  选择      J  确认      K  返回      H  出招表')
}
function stagePicker(){
 g.save();g.translate(0,-98);field(stage)
 for(const p of fighters)showcase(p,p.i?873:247,455,.91,p.i&&elapsed-confirmedAt<.6?'taunt':undefined,(elapsed-confirmedAt)/.6)
 g.restore()
 header(stages[stage],'STAGE 0'+(stage+1))
 rect(0,366,1120,144,'#0b0c23')
 maps.forEach((im,j)=>{
 if(!im)return
 const x=24+j*180
 rect(x-4,380,178,115,j===stage?gold:'#343653');g.drawImage(im,x,384,170,83)
 if(j!==stage)rect(x,384,170,83,'#09092155')
 txt(stages[j],x+85,489,18,j===stage?ink:white)
 })
 if(online.selecting&&(online.guest||online.starting))return footer(online.starting?'正在同步对战资源…':'等待房主选择场景')
 footer('K  返回         ◀  A D  切换场景  ▶         J  '+(lab()?'开始练习':'开始对战'))
}
function versus(){
 const t=(3.85-delay)/1.5
 rect(0,0,1120,560,'#05071dd9')
 for(const p of fighters){
 const i=p.i,x=(i?835:285)+(i?1:-1)*Math.pow(Math.max(0,1-t*4),3)*640
 g.save();g.translate(x,0)
 panel(-265,62,530,417,side(i)+'6e',81)
 panel(-241,388,482,76,ink)
 showcase(p,0,382,p.hero.id===2?1:1.3)
 txt(p.hero.name,0,440,42);small(i?(dual()?'2P':'CPU'):'1P',0,111,22,side(i))
 g.restore()
 }
 for(let j=0;j<42;j++){
 const d=j%2?1:-1,r=(j*29+290*t)%480
 rect(560+d*(60+r),275+Math.sin(j*31)*r*.44,4+j%5,3,j%3?gold:side(j%2))
 }
 if(t>.17){small('VS',563,320,74,red);small('VS',560,311,74,gold)}
 txt(stages[stage],560,525,24)
}
