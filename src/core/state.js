const maxHp=150,maxMp=300,roundTime=90
let loaded=false
const roster=catalog.characters
const combos=roster.map(h=>h.combos),strings=combos.map(c=>c[0])
const zoom=roster.map(h=>h.zoom)
const arcade=roster.map(()=>({}))
const stages=catalog.stages.map(s=>s.name),maps=new Array(stages.length)
const land=[]
let pausedFrom,fighters,shots,fx,held=new Set(),phase='ready',clock,round,wins,freeze,shake,flash,delay,notice,elapsed=0,previous=0,audio
const dual=()=>mode.selectedIndex===3,lab=()=>mode.selectedIndex===4
let historyKeys=[],best=0
let picks=[0,1],slot=0,book=false
const notation={3:'拳',4:'腿',8:'前+拳',9:'前+腿',10:'↓前+拳',11:'↓后+腿'}
let stage=0,menu=0,settings=false,difficulty=0,randomPick=false,confirmedAt=-9,cam=0
