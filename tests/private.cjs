const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {webcrypto,randomBytes}=require('node:crypto')
const WS=require('ws'),link=require('../src/core/private-link.js')
const key=randomBytes(16).toString('hex')
const proc=spawn(process.execPath,['relay.cjs'],{env:{...process.env,GAME_PASS:key,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
const timeout=setTimeout(()=>{proc.kill();process.exit(1)},10000)
async function test(){
 let line=''; for await(const chunk of proc.stdout){line+=chunk;if(line.includes('port: '))break}
 const url='ws://127.0.0.1:'+line.toString().match(/port: (\d+)/)[1]
 const client=(path='/private')=>new WS(url+path)
 const rejected=async c=>assert.equal((await once(c,'close'))[0],4000)
 await rejected(client('/create'))
 async function login(pass){
  const c=client()
  const [challenge]=await once(c,'message')
  const nonce=randomBytes(16).toString('hex')
  c.send(nonce)
  const l=link(c,pass,challenge+nonce,false,webcrypto,text=>c.emit('plain',text),()=>assert.fail('invalid frame'))
  c.on('message',d=>l.read(d))
  l.send('create')
  return c
 }
 await rejected(await login(randomBytes(16).toString('hex')))
 const a=await login(key)
 assert.match((await once(a,'plain'))[0],/^\d{6}$/)
 const b=await login(key)
 assert.match((await once(b,'plain'))[0],/^\d{6}$/)
 await rejected(await login(key))
 a.terminate();b.terminate()
 console.log('Private relay authentication and player limit OK')
}
test().finally(()=>{clearTimeout(timeout);proc.kill()})

