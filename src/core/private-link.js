 // WebCrypto in file:// clients and Node 18. Authenticate direction and frame order.
function privateLink(ws,pass,session,isServer,crypto,onText,onError){
 const bytes=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
 const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true})
 const key=crypto.subtle.importKey('raw',bytes(pass),'AES-GCM',false,['encrypt','decrypt'])
 const params=(iv,server,i)=>({name:'AES-GCM',iv,additionalData:encoder.encode(session+'/'+Number(server)+'/'+i)})
 let sent=0,received=0,writing=Promise.resolve(),reading=Promise.resolve(),failed=false,pending=0
 function fail(){if(!failed){failed=true;onError()}}
 function queue(){
  if(failed||ws.readyState!==1)return false
  if(++pending>128||ws.bufferedAmount>65536){fail();return false}
  return true
 }
 return {
  send(text){
   if(!queue())return
   writing=writing.then(async()=>{
    if(failed||ws.readyState!==1)return
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const ciphertext=await crypto.subtle.encrypt(params(iv,isServer,sent++),await key,encoder.encode(text))
    if(ws.readyState===1)ws.send(new Uint8Array([...iv,...new Uint8Array(ciphertext)]))
    pending--
   }).catch(fail)
  },
  read(data){
   if(!queue())return
   if(!ArrayBuffer.isView(data)&&!(data instanceof ArrayBuffer)||data.byteLength<28||data.byteLength>284)return fail()
   reading=reading.then(async()=>{
    if(failed||ws.readyState!==1)return
    const frame=new Uint8Array(data)
    const plain=await crypto.subtle.decrypt(params(frame.slice(0,12),!isServer,received++),await key,frame.slice(12))
    pending--
    if(!failed&&ws.readyState===1)onText(decoder.decode(plain))
   }).catch(fail)
  }
 }
}
if(typeof module!=='undefined')module.exports=privateLink
