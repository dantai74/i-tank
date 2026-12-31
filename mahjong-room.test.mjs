import test from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {MahjongRoom} from './mahjong-room.mjs'
import {handler} from './server.mjs'

async function request(body,status=200){
 const req=Readable.from([JSON.stringify(body)])
 req.method='POST';req.url='/api/mahjong'
 let result,code
 await handler(req,{setHeader(){},writeHead(s){code=s},end(s){result=JSON.parse(s)}})
 assert.equal(code,status,result.error)
 return result
}
test('friends API authenticates seats, locks rules and hides the wall and other hands',async()=>{
 const host=await request({action:'create',name:'<Kai>',avatar:2,level:3,discardOnly:true})
 const {code,key}=host
 assert.match(code,/^[A-F0-9]{6}$/)
 const guest=await request({action:'join',code,avatar:2,level:0})
 assert.notEqual(guest.users[1].avatar,2)
 assert.equal(guest.users[0].name,'Kai')
 assert.equal(guest.level,3)
 assert.equal(guest.rules.discardOnly,true)
 await request({action:'poll',code,key:'bad'},403)
 await request({action:'start',code,key:guest.key,rev:guest.rev},409)
 await request({action:'start',code,key,rev:host.rev},409)
 const a=await request({action:'start',code,key,rev:guest.rev})
 const b=await request({action:'poll',code,key:guest.key})
 assert.equal(b.users.filter(u=>u.bot).length,2)
 for(const state of [a,b]){
  assert.ok(!state.game.wall)
  assert.equal(state.users.some(u=>'key' in u),false)
  state.game.players.forEach((p,i)=>assert.equal('h' in p,i===state.id))
 }
 assert.equal(b.game.drawn,undefined)
 await request({action:'join',code},409)
 await request({action:'discard',tile:88,code,key,rev:a.rev},409)
 await request({action:'leave',code,key})
 assert.equal((await request({action:'poll',code,key:guest.key})).controller,1)
 assert.equal((await request({action:'poll',code,key})).controller,0)
})
for(const variant of ['hk','tw'])for(const n of [2,3,4])test(variant+' '+n+' human seats play a full hand including claims and computer turns',()=>{
 const r=new MahjongRoom({variant},0)
 for(let i=0;i<n;i++)r.join({},0)
 const act=(i,action,data={})=>r.act(i,{rev:r.rev,action,...data},now)
 let now=0
 act(0,'start')
 for(let j=0;j<600&&r.g.end===undefined;j++){
  now+=2000
  for(const u of r.users)if(u.key)u.last=now
  if(r.pending){
   const c=r.pending.options.find(c=>!(c.i in r.pending.answers))
   if(c)act(c.i,'answer',{index:0})
   else r.advance(now)
  }else if(r.g.turn<n)act(r.g.turn,'discard',{tile:r.g.players[r.g.turn].h.at(-1)})
  else r.advance(now)
 }
 assert.notEqual(r.g.end,undefined)
 assert.equal(r.history.length,1)
 assert.equal(r.balances.reduce((a,b)=>a+b),4*r.r.points)
})
test('only the current host can approve takeover after 60s or extend the wait repeatedly',()=>{
 const r=new MahjongRoom({},0)
 for(let i=0;i<3;i++)r.join({},0)
 r.act(0,{rev:r.rev,action:'start'},0)
 if(r.g.end!==undefined)return
 const rev=r.rev
 const decide=(i,action,now)=>r.act(i,{rev,action,seat:0},now)
 r.users[1].last=59000
 r.advance(59999);assert.equal(r.rev,rev)
 assert.throws(()=>decide(1,'takeover',59999))
 r.advance(60000);assert.equal(r.rev,rev)
 assert.ok(r.view(1,60000).users[0].decision)
 assert.throws(()=>decide(2,'takeover',60000))
 decide(1,'wait',60000)
 r.users[1].last=119000
 assert.throws(()=>decide(1,'takeover',119999))
 decide(1,'wait',120000)
 r.users[1].last=179000
 decide(1,'takeover',180000)
 r.advance(180000);assert.ok(r.rev>rev)
 assert.ok(r.computer(0))
 r.reconnect(r.users[0],181000)
 assert.equal(r.computer(0),false)
 assert.equal(r.controller(181000),0)
})
test('offline claim stays open beyond the regular claim deadline',()=>{
 const r=new MahjongRoom({},0)
 r.join({},0);r.join({},0);r.act(0,{rev:r.rev,action:'start'},0)
 for(const p of r.g.players.slice(2))p.h=[2,4,6,8,10,12,14,16,18,20,22,24,26]
 r.g.players[1].h=[1,1,3,5,7,9,11,13,15,17,19,21,23]
 r.offer(0,1,0,false)
 r.users[0].last=61000
 r.advance(61000)
 assert.ok(r.pending)
 r.reconnect(r.users[1],62000)
 assert.ok(r.view(1,62000).choices.some(c=>c.label==='Pung'))
 assert.ok(r.pending.until>=77000)
})

import {mountMahjong} from './web/mahjong.mjs'
for(const tw of [false,true])test((tw?'Taiwanese ':'Hong Kong ')+'browser host and guest can sit, start, reload and leave without overwriting solo play',async t=>{
 const previous={window:globalThis.window,fetch:globalThis.fetch,localStorage:globalThis.localStorage,sessionStorage:globalThis.sessionStorage}
 const storage=new Map()
 globalThis.window={SERVER:'https://example.test'}
 globalThis.localStorage=globalThis.sessionStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const sent=[]
 globalThis.fetch=async(url,options)=>{
  const body=JSON.parse(options.body)
  sent.push(body.action)
  const data=await request(body)
  return {ok:true,json:async()=>data}
 }
 const clients=[]
 function client(name){
  const nodes={mahjong:{},pickMahjong:{},hangar:{},mjNick:{value:name},mjCode:{value:''},mjStatus:{}}
  mountMahjong({getElementById:k=>nodes[k]})
  nodes.pickMahjong.onclick()
  const click=(act,other)=>nodes.mahjong.onclick({target:{closest:()=>({dataset:{act,...other}})}})
  clients.push(click)
  return {nodes,click,html:()=>nodes.mahjong.innerHTML}
 }
 t.after(()=>{for(const click of clients)click('exit');Object.assign(globalThis,previous)})
 const onlineKey=tw?'mj.online.tw.v1':'mj.online.v1'
 const host=client('Kai')
 if(tw){
  host.click(undefined,{variant:'tw'})
  host.click(undefined,{setting:'rate',option:'2'})
 }
 host.click('online')
 host.nodes.mjNick.value="Kai"
 await host.click('createRoom')
 const seat=storage.get(onlineKey)
 const guest=client('May')
 if(tw)guest.click(undefined,{variant:'hk'})
 guest.click('online')
 guest.nodes.mjNick.value="May"
 guest.nodes.mjCode.value=JSON.parse(seat).code
 await guest.click('joinRoom')
 assert.ok(guest.html().includes('Waiting for host'))
 if(tw)assert.match(guest.html(),/30 底 · 20 \/ 台/)
 const guestSeat=storage.get(onlineKey)
 storage.set(onlineKey,seat)
 const reloaded=client('Kai')
 await reloaded.click('rejoin')
 assert.ok(reloaded.html().includes('roomStart'))
 await reloaded.click('roomStart')
 assert.ok(reloaded.html().includes('mjRoomMeta'),reloaded.nodes.mjStatus.textContent)
 assert.ok(reloaded.html().includes('You 東'))
 storage.set(onlineKey,guestSeat)
 const second=client('May')
 await second.click('rejoin')
 assert.ok(second.html().includes('You 南'))
 assert.ok(second.html().includes('Kai 東'))
 const index=tw?'16':'13'
 assert.ok(reloaded.html().includes('data-t="'+index+'"'))
 if(reloaded.html().includes('data-t="'+index+'"')){
  await reloaded.click(undefined,{t:index})
  assert.equal(sent.at(-1),'discard')
  assert.ok(!reloaded.html().includes('data-t="13"'))
 }
 assert.ok(!storage.has('mahjong.match.v3'))
 assert.ok(!storage.has('mahjong.match.tw.v1'))
})

test('table finish and sound switches persist independently of play',t=>{
 const old=globalThis.localStorage
 t.after(()=>{globalThis.localStorage=old})
 const saved=new Map()
 globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
 const panel={showModal(){},remove(){},close(){this.onclose()}}
 const nodes={mahjong:{querySelector:()=>null,append(){},setAttribute(k,v){this[k]=v}},pickMahjong:{},hangar:{}}
 const doc={getElementById:k=>nodes[k],createElement:()=>panel}
 mountMahjong(doc)
 nodes.pickMahjong.onclick()
 nodes.mahjong.onclick({target:{closest:()=>({dataset:{act:'style'}})}})
 const click=dataset=>panel.onclick({stopPropagation(){},target:{closest:()=>({dataset})}})
 assert.match(panel.innerHTML,/Cantonese Off/)
 click({felt:'ruby'});click({switch:'sound'});click({switch:'voice'})
 click({done:''})
 assert.deepEqual(JSON.parse(saved.get('mj.style')),{felt:'ruby',sound:false,voice:true})
 mountMahjong(doc)
 assert.equal(nodes.mahjong['data-felt'],'ruby')
})

test('table mute remembers its state without changing individual audio settings',t=>{
 const old=globalThis.localStorage
 t.after(()=>{globalThis.localStorage=old})
 let style={voice:true,sound:true}
 globalThis.localStorage={getItem:k=>k==='mj.style'?JSON.stringify(style):null,setItem:(k,v)=>{if(k==='mj.style')style=JSON.parse(v)}}
 const panel={showModal(){}}
 const nodes={mahjong:{querySelector:()=>null,append(){}},pickMahjong:{},hangar:{}}
 const button={dataset:{act:'style'}}
 for(const muted of [true,false]){
  mountMahjong({getElementById:k=>nodes[k],createElement:()=>panel})
  nodes.pickMahjong.onclick()
  nodes.mahjong.onclick({target:{closest:()=>button}})
  panel.onclick({stopPropagation(){},target:{closest:()=>({dataset:{switch:'muted'}})}})
  assert.equal(style.muted,muted)
  assert.ok(panel.innerHTML.includes(muted?'All audio Off':'All audio ✓ On'))
  assert.ok(style.sound&&style.voice)
 }
})

test('style previews three decoded tile hits and schedules original victory notes',async t=>{
 const prev={window:globalThis.window,fetch:globalThis.fetch,localStorage:globalThis.localStorage}
 t.after(()=>Object.assign(globalThis,prev))
 const cuts=[],notes=[]
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
 class AudioContext{
  currentTime=0
  async decodeAudioData(){
   const samples=new Float32Array(44100*4)
   for(const i of [22050,66150,110250])samples[i]=1
   return {sampleRate:44100,duration:4,getChannelData:()=>samples}
  }
  sampleRate=44100
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
  createGain(){return {gain:param,connect(){}}}
  createBufferSource(){return {playbackRate:{},connect(){},stop(){},start:(at,offset)=>{if(offset!==undefined)cuts.push(offset)}}}
  createOscillator(){return {frequency:{},connect(){},stop(){},start:at=>notes.push(at)}}
 }
 globalThis.window={AudioContext}
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})
 globalThis.localStorage={getItem:()=>null,setItem(){}}
 const panel={showModal(){this.open=true}}
 const nodes={mahjong:{querySelector:()=>null,append(){}},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k],createElement:()=>panel})
 nodes.pickMahjong.onclick()
 nodes.mahjong.onclick({target:{closest:()=>({dataset:{act:'style'}})}})
 await new Promise(resolve=>setImmediate(resolve))
 const tap=dataset=>panel.onclick({stopPropagation(){},target:{closest:()=>({dataset})}})
 for(const sample of ['1','2','3'])tap({sample})
 assert.equal(new Set(cuts).size,3)
 tap({switch:'music'});assert.equal(notes.length,0)
 tap({switch:'music'});assert.equal(notes.length,13)
})

test('online self-draw stays private until declared and expires on discard',()=>{
 for(const declare of [true,false]){
  const room=new MahjongRoom({},0)
  for(let i=0;i<4;i++)room.join({},0)
  room.start(0)
  room.g.players[1].h=[0,1,2,5,6,7,10,10,10,21,22,27,27]
  room.g.wall=[8,23]
  room.draw(1,0)
  assert.equal(room.g.end,undefined)
  assert.ok(room.view(1,0).game.selfDraw)
  assert.equal(room.view(0,0).game.selfDraw,undefined)
  const win=i=>room.act(i,{action:'selfDraw',rev:room.rev},0)
  assert.throws(()=>win(0))
  if(declare){
   win(1)
   assert.equal(room.g.end,1)
   assert.equal(room.history.length,1)
   assert.throws(()=>win(1))
  }else{
   room.act(1,{action:'discard',tile:23,rev:room.rev},0)
   assert.ok(!room.view(1,0).game.selfDraw)
   assert.throws(()=>win(1))
  }
 }
})

test('online review reveals all hands only after settlement and preserves the claimed discard',()=>{
 const r=new MahjongRoom({},0)
 for(let i=0;i<4;i++)r.join({},0)
 r.start(0)
 r.g.players[0].h=[0,1,2,5,6,7,10,10,10,21,22,27,27,23]
 r.g.players[1].h=[0,1,2,5,6,7,10,10,10,21,22,27,27]
 for(const p of r.g.players.slice(2))p.h=[0,2,4,6,8,10,12,14,16,18,20,24,26]
 r.act(0,{action:'discard',rev:r.rev,tile:23},0)
 const state=r.view(1,0)
 assert.equal(state.game.players[0].h,undefined)
 assert.equal(state.game.players[0].discards,undefined)
 const index=state.choices.findIndex(c=>c.label==='Win')
 assert.ok(index>=0)
 r.act(1,{action:'answer',rev:r.rev,index},0)
 const review=r.view(3,0).game
 assert.equal(review.end,1)
 assert.ok(review.players.every(p=>Array.isArray(p.h)))
 assert.deepEqual(review.players[0].out,[])
 assert.deepEqual(review.players[0].discards,[{t:23,claimed:true}])
 r.act(0,{action:'next',rev:r.rev},0)
 assert.equal(r.view(3,0).game.players[0].h,undefined)
})

test('health reports supported Mahjong variants, and the room endpoint identifies itself',async()=>{
 let status,data
 const get=async url=>{
  await handler({method:'GET',url},{setHeader(){},writeHead(s){status=s},end(s){data=JSON.parse(s)}})
 }
 await get('/api/health')
 assert.equal(status,200)
 assert.equal(data.mahjong,'0.9')
 assert.deepEqual(data.variants,['hk','tw'])
 await get('/api/mahjong')
 assert.equal(status,405)
 assert.equal(data.error,'POST required')
})
test('Host distinguishes a pre-Mahjong backend from an invalid join code',async t=>{
 const previous={window:globalThis.window,fetch:globalThis.fetch}
 t.after(()=>Object.assign(globalThis,previous))
 globalThis.window={SERVER:'https://example.test'}
 const nodes={mahjong:{},pickMahjong:{},hangar:{},mjNick:{value:''},mjCode:{value:'ABC123'},mjStatus:{},mjSupport:{open:false}}
 mountMahjong({getElementById:key=>nodes[key]})
 nodes.pickMahjong.onclick()
 const click=act=>nodes.mahjong.onclick({target:{closest:()=>({dataset:{act}})}})
 click('online')
 globalThis.fetch=async()=>({ok:false,status:404,json:async()=>'Room unavailable'})
 await click('createRoom')
 assert.match(nodes.mjStatus.textContent,/Render server/)
 assert.equal(nodes.mjSupport.open,true)
 for(const url of ['https://dashboard.render.com/','https://render.com/docs/deploys#manual-deploys','https://i-tank.onrender.com/api/health']){
  assert.ok(nodes.mahjong.innerHTML.includes('href="'+url+'" target="_blank" rel="noopener noreferrer"'))
 }
 nodes.mjSupport.open=false
 globalThis.fetch=async()=>({ok:false,status:404,json:async()=>({error:'Room unavailable'})})
 await click('joinRoom')
 assert.match(nodes.mjStatus.textContent,/room code/)
 assert.equal(nodes.mjSupport.open,false)
})

test('all three games check server support without creating rooms',async t=>{
 const {checkArcadeServer}=await import('./web/mahjong.mjs')
 const prev=globalThis.fetch
 t.after(()=>{globalThis.fetch=prev})
 let data
 await handler({url:'/api/health',method:'GET'},{setHeader(){},writeHead(){},end(s){data=JSON.parse(s)}})
 const report={},button={parentElement:{querySelector:()=>report}}
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'https://i-tank.onrender.com/api/health')
  assert.equal(options.body,undefined)
  return {ok:true,json:async()=>data}
 }
 for(const game of ['Mahjong Club','i-Tank','Skybreak']){
  await checkArcadeServer(button,game)
  assert.ok(report.textContent.includes(game+' supported'))
  assert.equal(button.disabled,false)
 }
 data={ok:true}
 await checkArcadeServer(button,'Skybreak')
 assert.match(report.textContent,/unconfirmed/)
 globalThis.fetch=async()=>{throw Error('offline')}
 await checkArcadeServer(button,'i-Tank')
 assert.match(report.textContent,/unreachable/)
})
