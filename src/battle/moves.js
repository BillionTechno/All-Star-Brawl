const superKeys=['o','front','rear','max','maxFront','maxBack']
function superMoves(hero,clips){
 return superKeys.map((key,index)=>{
 if(!clips[key])return null
 const [m]=buildMoves(hero,clips,[key]),max=index>=3
 return {...m,max,cost:max?200:100,slot:index,name:(max?'MAX · ':'')+m.name}
 })
}
const skillKeys=['o','fJ','fK','dJ','dK','u','i']
function buildMoves(hero,clips,keys=skillKeys){
 const id=hero.id
 return keys.map(key=>{
 const [first,frames,move]=clips[key]
 const duration=frames[frames.length-1][6],wind=first?frames[first-1][6]*move.end/duration:0
 const reach=Math.max(...frames.map(f=>f.length>8&&(!move.capture||f[8]===0)?(f[7]+f[9])*hero.zoom+32:0))
 const desc=move.shot?(id===4?'贴地飞行':id===6?'定身':id===8?'往返两击':id===5?'飞扇':'飞盘') :move.crush?'破防':move.lift?'挑空':move.count>1?move.count+'段':frames[frames.length-1][7]>50?'突进':'单击'
 return {...move,frames,duration,wind,reach,desc,force:move.force??(move.lift?90:300)}
 })
}

function compileMoves(hero,clips){
 return {supers:superMoves(hero,clips),moves:buildMoves(hero,clips),
 airMoves:buildMoves(hero,clips,['airJ','airK','diagonalJ','diagonalK']),
 lowMoves:buildMoves(hero,clips,['lowJ','lowK','lowJJ','lowKK'])}
}
if(typeof module!=='undefined'&&module.exports)module.exports=compileMoves
