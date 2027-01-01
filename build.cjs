const fs=require('node:fs'),path=require('node:path'),compile=require('./src/battle/moves.js')
const root=__dirname, dest=path.resolve(process.argv[2]||path.join(root,'dist'))
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'')
const json=p=>JSON.parse(read(p))
function output(p,data){
 const file=path.join(dest,p)
 fs.mkdirSync(path.dirname(file),{recursive:true})
 fs.writeFileSync(file,data)
}
const order=['core/state','ui/canvas','audio/sound','audio/fight','battle/moves','animation/fighters','animation/stages',
 'battle/skills','battle/throws','battle/attacks','ai/opponent','core/simulation','ui/menus','ui/manual',
 'ui/hud','animation/render','core/resources','core/match','input/keyboard','core/private-link','core/online','core/main']
const manifest=json('catalog.json')
const sounds=json('assets/combat/cues.json')
function bank(name){
 const cues=sounds[name]
 if(!cues)return
 // Inline short effects in both editions so file:// needs no fetch.
 const file=path.join(root,'assets/combat',path.basename(name)+'.ogg')
 return {cues,data:fs.readFileSync(file).toString('base64')}
}
const series=new Map()
manifest.characters.forEach((path,id)=>{
 const ip=path.split('/')[0]
 if(!series.has(ip))series.set(ip,[])
 series.get(ip).push(id)
})
const cardOrder=[...series.values()].flat()
const escapeJSON=data=>JSON.stringify(data).replace(/</g,'\\u003c')
const template=read('shell.html').replace('CREDITS',()=>read('assets/credits.txt').replace(/&/g,'&amp;').replace(/</g,'&lt;'))
for(const standalone of [false,true]){
 const embedded=[]
 function asset(p){
  const bytes=fs.readFileSync(path.join(root,p))
  if(!standalone){output('All-Star-Brawl/'+p,bytes);return p}
  const type=p.endsWith('.ogg')?'audio/ogg':p.endsWith('.png')?'image/png':p.endsWith('.woff2')?'font/woff2':'font/ttf'
  const src='data:'+type+';base64,'+bytes.toString('base64')
  if(!type.startsWith('image/')&&!type.startsWith('audio/'))return src
  embedded.push('<script type="application/octet-stream" id="'+p+'">'+src+'</script>')
  return p
 }
 function sheets(dir){
  return fs.readdirSync(path.join(root,dir)).filter(p=>p.endsWith('.png')).sort((a,b)=>parseInt(a)-parseInt(b)).map(p=>asset(dir+'/'+p))
 }
 function character(name,id){
  const dir='characters/'+name+'/',hero=json(dir+'character.json')
  if(hero.id!==id)throw Error('Character order mismatch: '+name)
  const clips=json(dir+'animations.json'),moves=json(dir+'moves.json')
  for(const [key,m] of Object.entries(moves))clips[key].push(m)
  const pages=sheets(dir+'sprites')
  for(const [k,c] of Object.entries(clips))for(const f of k==='shot'?c:c[1]){
   if(!pages[Math.floor(f[1]/1024)])throw Error(name+'/'+k+' missing sprite')
  }
  const {moves:basic,supers}=compile(hero,clips)
  const brief=m=>m&&({name:m.name,desc:m.desc,count:m.count,combo:m.combo,max:m.max,cost:m.cost})
  const extraNames={14:hero.throws[0],15:hero.throws[1],16:hero.throws[2],21:'挑衅'}
  for(const [i,key] of ['powerU','powerI','skyU','skyI'].entries())extraNames[17+i]=moves[key]?.name
  if(clips.web)extraNames[17]='蛛网盾'
  const file=dir+'combat.js'
  if(standalone)embedded.push('<script type="application/json" id="'+file+'">'+escapeJSON(clips)+'</script>')
  else output('All-Star-Brawl/'+file,'document.currentScript.clips='+escapeJSON(clips)+';')
  return {...hero,voice:bank(name),combos:json(dir+'combos.json'),preview:asset(dir+'preview.png'),poses:json(dir+'preview.json'),
   manual:{moves:basic.map(brief),supers:supers.map(brief)},extraNames,file,pages}
 }
 function stage(name){
  const dir='stages/'+name+'/'
  return {...json(dir+'stage.json'),preview:asset(dir+'preview.png'),layers:sheets(dir+'layers'),
   waterfall:fs.existsSync(path.join(root,dir+'waterfall'))?sheets(dir+'waterfall'):[]}
 }
 const music=Array.from({length:41},(_,i)=>asset('assets/bgm/'+String(i+1).padStart(2,'0')+'.ogg'))
 const catalog={standalone,music,hits:bank('hits'),cardOrder,characters:manifest.characters.map(character),stages:manifest.stages.map(stage)}
 const fonts='@font-face{font-family:Arc;src:url('+asset('assets/arc.woff2')+')}@font-face{font-family:Press;src:url('+asset('assets/press.ttf')+')}'
 const scripts=order.map(name=>{
  const file='src/'+name+'.js',src=read(file)
  if(standalone)return '<script>\n'+src+'\n</script>'
  output('All-Star-Brawl/'+file,src)
  return '<script src="'+file+'"></script>'
 })
 const game=embedded.join('\n')+'\n<script>const catalog='+escapeJSON(catalog)+'</script>\n'+scripts.join('\n')
 const html=template.replace('<!-- FONTS -->',()=>fonts).replace('<!-- GAME -->',()=>game)
 const file=standalone?'duel-share.html':'All-Star-Brawl/index.html'
 output(file,html)
 if(standalone)output('duel-guangzhou.html',html)
 console.log(file,Buffer.byteLength(html))
}

