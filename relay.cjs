const {WebSocketServer}=require('ws')
const {randomInt,randomBytes,webcrypto}=require('node:crypto')
const fs=require('node:fs')
const privateLink=require('./src/core/private-link.js')
const {sample}=require('./quota.cjs')
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8787)
const local=host==='127.0.0.1'
const pass=(local&&process.env.GAME_PASS||fs.readFileSync('game.key','utf8')).trim()
if(!/^[0-9a-f]{32}$/.test(pass))throw Error('Missing private game key')
const rooms=new Map(),attempts=new Map()
let server,level
function open(){
 server=new WebSocketServer({port,host,maxPayload:284,perMessageDeflate:false,verifyClient:({req})=>{
  const ip=req.socket.remoteAddress
  if(server.clients.size>=8||attempts.size>=128||!['/private','/create'].includes(req.url)&&!/^\/[0-9]{6}$/.test(req.url))return false
  const count=(attempts.get(ip)||0)+1
  attempts.set(ip,count)
  return count<=16
 }})
 server._server.maxConnections=16
 server._server.headersTimeout=5000
 server.on('listening',()=>console.log('Relay listening',server.address()))
 server.on('connection',connect)
}
function connect(client,req){
 client.on('error',()=>client.terminate())
 const fail=reason=>client.close(4000,reason)
 if(req.url!=='/private')return fail('请输入私人联机口令，使用新版游戏。')
 const challenge='private:'+randomBytes(16).toString('hex')
 const timeout=setTimeout(()=>client.terminate(),5000)
 client.once('close',()=>clearTimeout(timeout))
 client.send(challenge)
 let start=Date.now(),count=0
 client.on('message',(data,binary)=>{
  if(Date.now()-start>=1000){start=Date.now();count=0}
  if(++count>180)return client.terminate()
  if(client.link){
   if(!binary)return client.terminate()
   return client.link.read(data)
  }
  if(binary||!/^[0-9a-f]{32}$/.test(data.toString()))return client.terminate()
  client.link=privateLink(client,pass,challenge+data,true,webcrypto,text=>{
   if(client.authorized){
    if(!client.peer)return client.terminate()
    return client.peer.link.send(text)
   }
   clearTimeout(timeout)
   if([...server.clients].filter(c=>c.authorized).length>=2)return fail('两位玩家已在线')
   client.authorized=true
   if(level)client.link.send('usage:'+level)
   if(text==='create'){
    const id=String(randomInt(100000,1000000))
    if(rooms.has(id))return fail('请重新建房')
    rooms.set(id,client)
    client.expiry=setTimeout(()=>fail('房间已过期，请重新创建'),300000)
    client.once('close',()=>{
     clearTimeout(client.expiry)
     if(rooms.get(id)===client)rooms.delete(id)
    })
    client.link.send(id)
   }else{
    const owner=rooms.get(text)
    if(!owner||owner.readyState!==1)return fail('房间不存在或已满')
    rooms.delete(text)
    clearTimeout(owner.expiry)
    for(const [from,to] of [[owner,client],[client,owner]]){
     from.peer=to
     from.once('close',()=>to.close(4001,'好友已离开或连接中断'))
     from.link.send('ready')
    }
   }
  },()=>fail('口令错误或联机数据异常'))
 })
}
function guard(){
 let next
 try{next=local?0:sample('traffic.json').level}
 catch(error){console.error('Traffic check failed, relay paused',error.message);next=180}
 if(next!==level)console.log('Traffic level (GB)',next)
 if(next===180&&server){
  const old=server
  server=null
  for(const c of old.clients)c.terminate()
  old.close()
  rooms.clear()
 }else if(next<180){
  if(!server)open()
  if(next!==level)for(const c of server.clients)if(c.authorized)c.link.send('usage:'+next)
 }
 level=next
}
guard()
setInterval(guard,30000)
setInterval(()=>attempts.clear(),60000)
setInterval(()=>{
 if(!server)return
 for(const c of server.clients){
  if(c.pending){c.terminate();continue}
  c.pending=true
  c.once('pong',()=>{c.pending=false})
  c.ping()
 }
},20000)
