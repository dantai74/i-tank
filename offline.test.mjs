import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {handler} from './server.mjs'

const scope='https://dantai74.github.io/i-tank/'
function simulate(){
 const listeners={},files=new Map()
 const cache={
  async addAll(requests){
   const batch=requests.map(req=>{
    assert.equal(req.cache,'reload')
    return [req.url,readFileSync('web/'+req.url.slice(scope.length))]
   })
   if(cache.fail)throw Error('Network down')
   for(const [k,v] of batch)files.set(k,v)
  },
  async match(k){return files.has(k)?new Response(files.get(k)):undefined}
 }
 const self={registration:{scope},addEventListener:(k,v)=>listeners[k]=v}
 const caches={open:async()=>cache,match:cache.match}
 runInNewContext(readFileSync('web/sw.js','utf8'),{self,caches,URL,Request,Response,fetch:async()=>{throw Error('Airplane mode')}})
 async function message(data){
  let answer,done
  listeners.message({data,ports:[{postMessage:v=>answer=v}],waitUntil:p=>done=p})
  await done
  return answer
 }
 function get(url,method='GET'){
  let result
  listeners.fetch({request:new Request(new URL(url,scope),{method}),respondWith:p=>result=p})
  return result
 }
 return {cache,files,message,get}
}
test('airplane mode covers the launcher and every game file at the Pages subpath',async()=>{
 const {message,get,files}=simulate()
 assert.equal(await message('check'),false)
 assert.equal(await message('save'),true)
 for(const name of readdirSync('web').filter(n=>!n.startsWith('.')&&n!=='sw.js')){
  const response=await get(name)
  assert.ok(response.ok,name)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync('web/'+name))
 }
 assert.match(await (await get('./?trip=1')).text(),/pickMahjong/)
 assert.equal(get('/api/mahjong','POST'),undefined)
 assert.equal(get('/api/health'),undefined)
 assert.equal(get('https://i-tank.onrender.com/api/health'),undefined)
 files.delete(scope+'game.mjs')
 assert.equal(await message('check'),false)
})
test('failed refresh keeps the last complete trip available',async()=>{
 const {cache,message,get}=simulate()
 await message('save')
 cache.fail=true
 assert.equal(await message('save'),false)
 assert.equal(await message('check'),true)
 assert.ok((await get('./')).ok)
})
test('Node serves the worker and download UI as JavaScript and the standalone needs neither',async()=>{
 const html=readFileSync('i-tank.html','utf8')
 for(const name of ['sw.js','offline.js']){
  let type,body
  await handler({url:'/'+name},{setHeader:(k,v)=>{if(k==='Content-Type')type=v},end:v=>body=v})
  assert.equal(type,'text/javascript')
  assert.deepEqual(body,readFileSync('web/'+name))
  assert.ok(!html.includes('src="'+name+'"'))
 }
})

test('save button waits for worker confirmation and offers an update',async()=>{
 const nodes={travel:{hidden:true},downloadArcade:{},offlineStatus:{}}
 const actions=[]
 let complete=false
 const active={postMessage(action,[port]){actions.push(action);port.postMessage(complete)}}
 const serviceWorker={register:async(url,opts)=>{
  assert.equal(url,'./sw.js')
  assert.equal(opts.scope,scope)
  return {active}
 },getRegistration:async()=>undefined}
 runInNewContext(readFileSync('web/offline.js','utf8'),{
  document:{getElementById:k=>nodes[k]},navigator:{serviceWorker},location:{href:scope},
  window:{isSecureContext:true},URL,MessageChannel,setTimeout,clearTimeout
 })
 assert.equal(nodes.travel.hidden,false)
 await nodes.downloadArcade.onclick()
 assert.match(nodes.offlineStatus.textContent,/failed/)
 complete=true
 await nodes.downloadArcade.onclick()
 assert.match(nodes.offlineStatus.textContent,/Offline ready/)
 assert.match(nodes.downloadArcade.textContent,/Update offline/)
 assert.deepEqual(actions,['save','save'])
})
