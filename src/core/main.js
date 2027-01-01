function frame(now){
 let dt=Math.min(.08,(now-previous)/1000);previous=now
 if(online.selecting&&resources.error)online.leave('对战资源加载失败，请检查游戏文件后重新邀请。')
 if(online.active&&!online.selecting)online.frame(dt)
 else while(dt>0){let step=Math.min(.008,dt);tick(step);dt-=step}
 const next=phase==='ready'?(slot===2?'stage':'select'):phase
 if(next!==lastPage){
 pageStart=['stage','select','home'].includes(next)&&lastPage?elapsed:-1;lastPage=next
 }
 music.update();fightAudio.update()
 draw()
 if(!book&&['stage','select','home'].includes(next))curtain()
 requestAnimationFrame(frame)
}
async function boot(){
 let step='加载字体',count=0
 const total=catalog.stages[0].layers.length+4
 function paint(){
 if(loaded||failed)return
 const t=count/total
 rect(0,0,1120,560,ink)
 if(paintThumbReady){g.drawImage(maps[0],0,0,1120,560);rect(0,0,1120,560,'#080821ce')}
 logo(186,.69+.13*Math.min(1,t*3),Math.min(1,.32+t*1.8))
 const n=Date.now()/150
 for(let i=0;i<2;i++){
 const id=i?1:0
 if(arcade[id].pages)showcase({hero:roster[id],i},i?955:165,460,1,'taunt',(n%6)/6)
 }
 small('LOADING   '+Math.floor(t*100)+'%',560,328,17,gold)
 for(let i=0;i<28;i++)rect(340+i*16,348,13,23,i<Math.floor(t*28)?gold:'#3f446b')
 txt(step,560,410,21)
 txt('近身同时按 J + K 可以抓住防守中的对手',560,504,19,'#c7c8ea')
 if(!loaded)requestAnimationFrame(paint)
 }
 let failed=false,paintThumbReady=false
 try{
 await Promise.all([document.fonts.load('20px Arc'),document.fonts.load('16px Press')])
 paint()
 step='加载街机场景'
 await resources.boot((name)=>{if(name)step='加载角色   '+name;count++;paintThumbReady=!!maps[0]})
 step='初始化对战'
 goHome();draw();loaded=true;requestAnimationFrame(frame)
 }catch(e){
 failed=true;console.error(e);rect(0,0,1120,560,dark)
 txt(step+'失败',560,222,28,'#ffab76')
 txt(String(e.message||e).slice(0,64),560,276,19)
 txt('请将完整文件保存到电脑，再用 Chrome 或 Edge 打开',560,338,18,'#ddd3ee')
 }
}
boot()
