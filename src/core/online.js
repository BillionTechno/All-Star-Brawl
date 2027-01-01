const online=(()=>{
 const dialog=$('linkGame'),input=$('remoteSDP'),output=$('localSDP')
 if(location.protocol==='https:')$('relayUrl').value='wss://'+location.host
 else if(location.protocol==='http:')$('relayUrl').value='ws://'+location.hostname+':8787'
 const status=text=>$('peerStatus').textContent=text
 const controls=[...keys[0],'KeyT']
 let socket,pc,channel,side,playing=false,locked,peerLocked,peerRandom,starting,prepared,peerPrepared,timer,ping,carry=0,oldMode
 // Replace only exact, repeated SDP fragments. Keep all candidates and browser-specific fields.
 const fragments=[
  'v=0\r\no=- ',' 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\na=extmap-allow-mixed\r\na=msid-semantic: WMS\r\nm=application ',
  ' UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 ','\r\na=candidate:', ' generation 0 network-cost ',
  '\r\na=ice-ufrag:', '\r\na=ice-pwd:', '\r\na=ice-options:trickle\r\na=fingerprint:sha-256 ',
  '\r\na=setup:', '\r\na=mid:0\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n'
 ]
 async function pack(desc){
  let s=desc.sdp
  if(/[\x0e-\x17]/.test(s))throw Error()
  fragments.forEach((part,i)=>s=s.replaceAll(part,String.fromCharCode(14+i)))
  const stream=new Blob([s]).stream().pipeThrough(new CompressionStream('deflate'))
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
  return (desc.type==='offer'?'AS2O-':'AS2A-')+btoa(String.fromCharCode(...bytes))
 }
 async function unpack(raw,host){
  if(!raw.startsWith(host?'AS2A-':'AS2O-'))throw Error()
  const bytes=Uint8Array.from(atob(raw.slice(5)),c=>c.charCodeAt(0))
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  const buffer=new Uint8Array(65536)
  let size=0
  for await(const chunk of stream){
   buffer.set(chunk,size);size+=chunk.length
  }
  const s=new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,size))
  const sdp=s.replace(/[\x0e-\x17]/g,c=>fragments[c.charCodeAt(0)-14])
  if(sdp.length>65536)throw Error()
  return {type:host?'answer':'offer',sdp}
 }
 function open(message){
  $('applySDP').disabled=false
  $('incoming').hidden=$('outgoing').hidden=true
  $('invite').hidden=$('join').hidden=false
  $('copySDP').textContent='复制';input.value=output.value=''
  $('rooms').hidden=false;$('roomCode').value=''
  status(message||'双方使用同一服务器。房主创建房间，好友输入房间号加入。')
  if(!dialog.open)dialog.showModal()
 }
 function leave(message){
  clearInterval(timer)
  const old=pc
  pc=channel=null;playing=false
  old?.close()
  const ws=socket;socket=null;ws?.close()
  if(oldMode!=null){mode.selectedIndex=oldMode;oldMode=null}
  for(const id of ['mode','guide','reset'])$(id).hidden=false
  $('localSide').textContent='1P';$('netStatus').hidden=true
  $('start').disabled=false;dialog.close();goHome()
  if(message)open(message)
 }
 dialog.oncancel=e=>{e.preventDefault();leave()}
 $('leaveNet').onclick=()=>leave()
 $('copySDP').onclick=async()=>{
  output.select()
  try{await navigator.clipboard.writeText(output.value);$('copySDP').textContent='已复制'}
  catch{status('已选中信息，请按 Ctrl+C 复制。')}
 }
 function room(host){
  const code=$('roomCode').value.trim()
  if(!host&&!/^[0-9]{6}$/.test(code))return status('请输入六位数字房间号。')
  const pass=$('relayPass').value.trim().toLowerCase()
  if(pass&&!/^[0-9a-f]{32}$/.test(pass))return status('请输入完整的 32 位私人联机口令。')
  if(pass&&!globalThis.crypto?.subtle)return status('请用浏览器直接打开本地游戏文件。')
  let ws
  try{
   const url=new URL($('relayUrl').value.trim())
   if(!['ws:','wss:'].includes(url.protocol)||url.username||url.password)throw Error()
   ws=socket=new WebSocket(url.origin+'/'+(pass?'private':host?'create':code))
   ws.binaryType='arraybuffer'
  }catch{return status('请检查服务器地址，应以 ws:// 或 wss:// 开头。')}
  side=host?0:1
  $('rooms').hidden=$('invite').hidden=$('join').hidden=true
  status('正在连接服务器…')
  timer=setTimeout(()=>leave('服务器连接超时，请检查地址。'),15000)
  ws.onclose=e=>{if(socket===ws)leave(e.reason||'无法连接服务器，请检查地址和网络。')}
  ws.onmessage=e=>{
   if(socket!==ws)return
   if(!pass){
    if(String(e.data).startsWith('private:'))return leave('该服务器需要私人联机口令。')
    return handle(e)
   }
   if(typeof e.data!=='string'||!/^private:[0-9a-f]{32}$/.test(e.data))return leave('服务器未启用私人联机，请检查版本。')
   const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
   ws.send(nonce)
   ws.link=privateLink(ws,pass,e.data+nonce,false,crypto,data=>{
    if(socket!==ws)return
    if(data.startsWith('usage:')){
     ws.warning=' · 流量已达 '+data.slice(6)+' GB'
     if(dialog.open&&!channel)status($('peerStatus').textContent+ws.warning)
    }else if(channel===ws)deliver(ws,data)
    else handle({data})
   },()=>{if(socket===ws)leave('联机验证失败，请核对口令。')})
   ws.onmessage=e=>ws.link.read(e.data)
   ws.link.send(host?'create':code)
  }
  function handle(e){
   if(socket!==ws)return
   if(e.data==='ready'){
    bind(ws)
   }else if(host&&/^[0-9]{6}$/.test(e.data)){
    clearTimeout(timer)
    status('房间号 '+e.data+' · 请好友在 5 分钟内加入'+(ws.warning||''))
   }
  }
 }
 $('hostRoom').onclick=()=>room(true)
 $('joinRoom').onclick=()=>room(false)
 function create(host){
  side=host?0:1
  const conn=pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
  conn.onconnectionstatechange=()=>{
   if(conn===pc&&conn.connectionState==='failed')leave('直连失败，请更换网络后重新邀请。')
  }
  if(host)bind(conn.createDataChannel('duel-v1'))
  else conn.ondatachannel=e=>{if(conn===pc&&!channel)bind(e.channel)}
  return conn
 }
 async function generate(conn){
  status('正在收集连接信息…')
  await conn.setLocalDescription()
  // Manual signaling needs the candidates in the same message as the SDP.
  if(conn.iceGatheringState!=='complete')await new Promise(resolve=>{
   const timeout=setTimeout(resolve,10000)
   conn.onicegatheringstatechange=()=>{
    if(conn.iceGatheringState==='complete'||conn.signalingState==='closed'){clearTimeout(timeout);resolve()}
   }
  })
  if(pc!==conn||channel?.readyState==='open')return
  const text=await pack(conn.localDescription)
  if(pc!==conn||channel?.readyState==='open')return
  output.value=text
  $('outgoing').hidden=false
  if(!side){
   incoming('应答','连接好友')
   status('复制邀请发给好友，再将好友的应答粘贴到下方。')
  }else status('复制应答发回房主，等待房主连接。')
 }
 function incoming(type,action){
  $('incoming').hidden=false;input.placeholder='粘贴好友的'+type
  $('applySDP').textContent=action;input.focus()
 }
 $('invite').onclick=async()=>{
  $('rooms').hidden=true
  $('invite').hidden=$('join').hidden=true
  let conn
  try{conn=create(true);await generate(conn)}
  catch{if(!conn||conn===pc)leave('创建失败，请使用支持 WebRTC 的 Chrome 或 Edge。')}
 }
 $('join').onclick=()=>{
  $('rooms').hidden=true
  $('invite').hidden=$('join').hidden=true
  status('粘贴房主发来的邀请。');incoming('邀请','生成应答')
 }
 $('applySDP').onclick=async()=>{
  const host=!!pc
  let desc
  const session=pc
  $('applySDP').disabled=true
  try{
   const raw=input.value.replace(/\s/g,'')
   desc=await unpack(raw,host)
  }catch{return status('请粘贴完整的'+(host?'应答':'邀请')+'信息，并确认双方使用相同新版游戏。')}
  finally{$('applySDP').disabled=false}
  if(session!==pc||!dialog.open||$('incoming').hidden)return
  $('incoming').hidden=true
  let conn=pc
  try{
   if(!host)conn=create(false)
   status('正在连接好友…')
   await conn.setRemoteDescription(desc)
   if(pc!==conn)return
   if(!host)await generate(conn)
   else if(channel?.readyState!=='open')timer=setTimeout(()=>{if(channel?.readyState!=='open')leave('连接超时，请更换网络后重新邀请。')},30000)
  }catch{if(!conn||conn===pc)leave('连接信息无效或已过期，请重新邀请。')}
 }
 function send(...data){
  if(channel?.readyState==='open'||channel?.readyState===1)(channel.link||channel).send(JSON.stringify(data))
 }
 function bind(dc){
  channel=dc
  dc.onclose=dc.onerror=()=>{if(channel===dc)leave('好友已离开或连接中断，请重新邀请。')}
  function connected(){
   if(channel!==dc)return
   clearTimeout(timer)
   oldMode=mode.selectedIndex;mode.selectedIndex=3
   for(const id of ['mode','guide','reset'])$(id).hidden=true
   $('localSide').textContent=(side+1)+'P'
   picks=[0,1];stage=0
   $('netStatus').hidden=false;$('netStatus').textContent='好友联机'+(dc.warning||'')
   ping=Date.now()
   timer=setInterval(()=>{
    if(Date.now()-ping>15000)return leave('好友连接超时，请重新邀请。')
    send('ping',Date.now())
   },2000)
   lobby()
  }
  if(dc===socket)connected();else dc.onopen=connected
  if(!dc.link)dc.onmessage=e=>deliver(dc,e.data)
 }
 function deliver(dc,data){
  if(channel!==dc)return
  try{
   if(typeof data!=='string'||data.length>256)throw Error()
   receive(...JSON.parse(data))
  }catch{leave('联机数据异常，请确认双方游戏版本相同。')}
 }
 function lobby(){
  playing=locked=peerLocked=peerRandom=starting=prepared=peerPrepared=false
  dialog.close();reset();slot=side
  $('second').hidden=true;$('start').disabled=false;$('start').textContent='确认角色'
 }
 function preview(){
  send('pick',picks[side],randomPick)
 }
 function stageSelect(){
  if(!locked||!peerLocked)return
  showStep(2)
  $('start').disabled=!!side
  if(side)$('start').textContent='房主选场景'
 }
 function confirm(){
  if(slot===2){
   if(!side&&!starting){send('start',stage);prepare()}
   return
  }
  if(locked)return
  if(randomPick)choose(side,Math.floor(Math.random()*roster.length))
  randomPick=false;locked=true;confirmedAt=elapsed;beep(525)
  $('start').disabled=true;$('start').textContent='等待好友'
  send('ready',picks[side]);stageSelect()
 }
 function back(){
  if(slot===2&&!side&&!starting){send('back');lobby()}
 }
 function prepare(){
  starting=true;$('start').disabled=true;$('start').textContent='同步中'
  resources.loadDuel(()=>{prepared=true;send('loaded');begin()})
 }
 function begin(){
  if(!prepared||!peerPrepared||playing)return
  playing=true;$('start').disabled=false;elapsed=carry=0;previous=performance.now()
  start()
 }
 // Only the host orders inputs and time steps. The guest replays the same ordered stream.
 function advance(count){for(let j=0;j<count;j++)tick(1/144)}
 function frame(dt){
  if(side||phase==='pause'||phase==='end')return
  carry+=dt*144
  const count=Math.floor(carry)
  if(count){carry-=count;send('tick',count);advance(count)}
 }
 function apply(i,n,down){
  if(n===-2){
   if(phase==='play'||phase==='intro')start()
   return
  }
  if(n===-1){
   if(phase==='end')lobby()
   else if(phase==='intro'&&down)delay=Math.min(delay,.42)
   else if(!down&&['intro','play','pause'].includes(phase))start()
   return
  }
  const k=n===10?(i?'Digit0':'KeyT'):keys[i][n]
  if(!down)held.delete(k)
  else if(phase==='play'&&!held.has(k))pressKey(i,n===10?21:n,k)
 }
 function submit(i,n,down){
  send('key',i,n,down)
  if(!side)apply(i,n,down)
 }
 function receive(type,a,b,c){
  if(type==='ping'&&Number.isFinite(a))return send('pong',a)
  if(type==='pong'&&Number.isFinite(a)){
   ping=Date.now();$('netStatus').textContent='联机 '+Math.max(0,ping-a)+' ms'+(socket?.warning||'');return
  }
  if(!playing){
   if(slot!==2&&!peerLocked&&(type==='pick'||type==='ready')&&Number.isInteger(a)&&roster[a]){
    peerRandom=type==='pick'&&b===true
    picks[1-side]=a;setup()
    if(type==='ready'){peerLocked=true;confirmedAt=elapsed;stageSelect()}
   }
   if(side&&slot===2&&!starting){
    if(type==='back')return lobby()
    if((type==='map'||type==='start')&&Number.isInteger(a)&&stages[a]){
     if(stage!==a)changeMap(a)
     if(type==='start')prepare()
    }
   }
   if(type==='loaded'&&starting){peerPrepared=true;begin()}
   return
  }
  if(type==='tick'&&side&&Number.isInteger(a)&&a>0&&a<=12)advance(a)
  if(type==='key'&&(a===1||side&&a===0)&&Number.isInteger(b)&&b>=-2&&b<controls.length&&typeof c==='boolean'){
   if(side)apply(a,b,c)
   else submit(1,b,c)
  }
 }
 function control(skip=true){submit(side,-1,skip&&phase==='intro')}
 function key(e,down){
  const k=code(e),n=controls.indexOf(k)
  if(n<0&&!['Escape','Enter','Space'].includes(k))return
  e.preventDefault()
  if(e.repeat)return
  if(n<0){if(down)submit(side,-1,false)}
  else if(down&&k==='KeyJ'&&['intro','end'].includes(phase))control()
  else if(phase==='play')submit(side,n,down)
 }
 function blur(){
  if(phase==='play'||phase==='intro')submit(side,-2,false)
 }
 return {open,leave,frame,key,blur,control,preview,confirm,back,
  get active(){return oldMode!=null},get selecting(){return oldMode!=null&&!playing},
  get guest(){return side===1},get locked(){return locked},get peerLocked(){return peerLocked},
  get peerRandom(){return peerRandom},get starting(){return starting},
  mapChanged(){if(!side)send('map',stage)}
 }
})()
