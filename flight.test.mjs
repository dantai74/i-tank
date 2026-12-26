import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {flightState,flightStep,launchMissiles} from './web/flight.mjs'
import {handler} from './server.mjs'

test('Skybreak mission launches all formations, reaches the carrier and ends on victory',()=>{
 const s=flightState(),seen=new Set()
 s.status='play'
 for(let tick=0;tick<120*60&&s.status==='play';tick++){
  const boss=s.enemies.find(e=>e.kind===3)
  const closest=s.enemies.filter(e=>e.y<s.y).sort((a,b)=>b.y-a.y)[0]
  s.tx=boss?.x??closest?.x??200
  s.ty=570
  flightStep(s,1/60)
  for(const e of s.enemies)seen.add(e.kind)
 }
 assert.equal(seen.size,4)
 assert.equal(s.status,'won')
 assert.ok(s.score>=3000)
})
test('grazing, repair, gun upgrades, pause and losing a flight',()=>{
 const s=flightState()
 s.status='play';s.shield=0;s.hp=2;s.charge=96
 s.shots.push({hostile:true,x:s.x+19,y:s.y,vx:0,vy:0})
 s.drops.push({x:s.x,y:s.y,heal:true},{x:s.x,y:s.y,heal:false})
 flightStep(s,.01)
 assert.equal(s.rank,2);assert.equal(s.hp,3);assert.equal(s.charge,0)
 assert.ok(s.burst>0&&!s.shots.some(b=>b.hostile))
 s.status='paused';const snapshot=JSON.stringify(s)
 flightStep(s,.1);assert.equal(JSON.stringify(s),snapshot)
 s.status='play';s.shield=0;s.hp=1
 s.shots.push({hostile:true,x:s.x,y:s.y,vx:0,vy:0})
 flightStep(s,.01);assert.equal(s.status,'lost')
})
test('local server serves the shooter module',async()=>{
 let data
 await handler({url:'/flight.mjs',method:'GET'},{setHeader(){},end(d){data=d}})
 assert.match(String(data),/export function flightStep/)
})
function boot(hash=''){
 const nodes={},frames=new Map(),handlers={},ctx=new Proxy({},{get:(_,name)=>name==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}})
 const el=id=>nodes[id]??={style:{},children:[],replaceChildren(){this.children=[]},append(e){this.children.push(e)},classList:{remove(){}},setAttribute(){},getContext:()=>ctx,setPointerCapture(){},getBoundingClientRect:()=>({width:400})}
 const doc={getElementById:el,querySelector:k=>el(k.slice(1)),createElement:()=>({}),addEventListener(k,f){handlers[k]=f}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 let count=0,request=''
 new Function('document','window','location','requestAnimationFrame','cancelAnimationFrame','setInterval','fetch',js)(doc,{addEventListener(){}},{hash},fn=>{frames.set(++count,fn);return count},k=>frames.delete(k),()=>{},url=>{request=url;return new Promise(()=>{})})
 return {nodes,frames,request,handlers}
}
test('switch games and launch, steer, pause, restart and leave a flight',()=>{
 const {nodes:n,frames,handlers}=boot()
 assert.equal(n.hangar.hidden,false)
 n.pickTank.onclick();assert.equal(n.tank.hidden,false)
 n.menu.children[5].onclick();assert.equal(n.hangar.hidden,false)
 n.pickFlight.onclick();assert.equal(n.flight.hidden,false)
 n.takeoff.onclick();assert.equal(n.brief.hidden,true)
 n.airfield.onpointerdown({pointerId:1,clientX:40,clientY:90,preventDefault(){}})
 n.airfield.onpointermove({pointerId:1,clientX:125,clientY:90})
 const tick=[...frames.values()];frames.clear()
 for(const fn of tick)fn(performance.now()+50)
 assert.equal(frames.size,1)
 assert.equal(n.wave.textContent,'WAVE 1 / 12')
 n.airPause.onclick();assert.equal(frames.size,0)
 n.airRestart.onclick();assert.equal(frames.size,1)
 handlers.keydown({code:'Escape'});n.backGames.onclick()
 assert.equal(n.hangar.hidden,false);assert.equal(frames.size,0)
})
test('i-Tank room invites bypass the game chooser',()=>{
 const {nodes,request}=boot('#AB123')
 assert.equal(nodes.tank.hidden,false)
 assert.match(request,/api\/join\?room=AB123/)
})
test('missiles require a lock, distribute four hits, and recharge only while flying',()=>{
 const s=flightState()
 s.status='play';s.wave=1;s.gun=50
 assert.equal(launchMissiles(s),false)
 assert.equal(s.reload,0)
 s.enemies=[100,300].map(x=>({kind:2,origin:x,x,y:200,hp:10,age:0,gun:99}))
 assert.ok(launchMissiles(s));assert.equal(s.shots.length,4)
 assert.equal(launchMissiles(s),false)
 s.status='paused';flightStep(s,1);assert.equal(s.reload,8)
 s.status='play'
 for(let i=0;i<120;i++)flightStep(s,1/60)
 assert.equal(s.score,925)
 for(let i=0;i<365;i++)flightStep(s,1/60)
 assert.equal(s.reload,0);assert.ok(launchMissiles(s))
})
test('all four seekers can converge on the carrier',()=>{
 const s=flightState()
 s.status='play';s.wave=13;s.gun=50
 s.enemies=[{kind:3,x:200,y:137,hp:160,age:0,gun:99}]
 launchMissiles(s)
 for(let i=0;i<120;i++)flightStep(s,1/60)
 assert.equal(s.enemies[0].hp,136)
})

import {squadFlight,report,sorties} from './web/flight.mjs'
import {advance} from './server.mjs'
import {musicBar,scores,flightAudio} from './web/sky-audio.mjs'
import {skyMesh} from './web/sky3d.mjs'
test('five missions have distinct normal and boss arrangements with clean PCM',()=>{
 const starts=new Set()
 assert.equal(scores.length,5)
 for(const [i,score] of scores.entries()){
  const normal=musicBar(i,0),boss=musicBar(i,0,true)
  assert.ok(normal.every(x=>Math.abs(x)<1)&&boss.every(x=>Math.abs(x)<1))
  assert.ok(normal.some(x=>Math.abs(x)>.1))
  assert.equal(normal.length,Math.round(24000*240/score.bpm))
  assert.notDeepEqual(normal,boss)
  starts.add(normal.slice(500,530).join())
 }
 assert.equal(starts.size,5)
})
test('music switches on the boss wave and SFX remain independent',()=>{
 const param={setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}
 const events=[]
 const node=()=>({gain:{...param},frequency:param,connect(){},disconnect(){},start(){events.push(this)},stop(){}})
 const ctx={currentTime:0,sampleRate:24000,createBuffer:(n,length,rate)=>({duration:length/rate,getChannelData:()=>new Float32Array(length)}),createBufferSource:node,createGain:node,createBiquadFilter:node,createOscillator:node}
 const mix=flightAudio(()=>ctx),s=squadFlight(1)
 mix.update(s);assert.equal(events.length,1)
 s.wave=13;mix.update(s);assert.equal(events.length,2)
 mix.toggle('music');mix.fx('missiles');assert.equal(events.length,4)
 mix.toggle('sfx');mix.fx('boss');assert.equal(events.length,4)
})
test('all aircraft and five capital ships have finite triangle meshes and unit normals',()=>{
 for(let k=-1;k<8;k++){
  const mesh=skyMesh(k);assert.equal(mesh.length%27,0)
  assert.ok(mesh.length>900&&mesh.every(Number.isFinite))
  for(let i=3;i<mesh.length;i+=9)assert.ok(Math.abs(1-Math.hypot(...mesh.slice(i,i+3)))<.0001)
 }
})
test('all stages progress through three destructible phases and track results',()=>{
 for(let stage=0;stage<sorties.length;stage++){
  const s=squadFlight(1,stage,[5,5,5,5,5]),phases=new Set()
  s.wave=12;s.time=60
  for(let i=0;i<3600&&s.status==='play';i++){
   const b=s.enemies.find(e=>e.parts)
   if(b){phases.add(b.phase);s.tx=b.x+b.parts.find(p=>p.phase===b.phase&&p.hp>0).dx}
   s.fireMissiles=true;flightStep(s,1/60)
  }
  assert.equal(phases.size,3);assert.equal(s.status,'won')
  assert.ok(report(s).accuracy>0&&report(s).accuracy<=100)
  assert.ok(s.kills&&s.bestCombo)
 }
})
test('full arsenal fires seven guns, dual lasers, four drones and twelve seekers',()=>{
 const s=squadFlight(1,0,[5,5,5,5,5]);s.wave=1
 s.enemies.push({kind:2,x:200,y:40,origin:200,hp:40,age:0,gun:99})
 s.fireMissiles=true;s.barrier=1;s.regen=0
 flightStep(s,1/60)
 assert.equal(s.barrier,2)
 assert.equal(s.shots.filter(p=>p.laser).length,2)
 assert.equal(s.shots.filter(p=>p.drone).length,4)
 assert.equal(s.shots.filter(p=>p.missile).length,12)
 assert.equal(s.shots.length,25)
})
test('Skybreak rooms accept four, reject fifth and cross-game joins, stream control and enforce host start',async()=>{
 async function call(path,data={},method='POST'){
  let out
  await handler({method,url:'/api/'+path+'?'+new URLSearchParams(data)},{setHeader(){},writeHead(){},end(raw){out=JSON.parse(raw)},write(raw){out=JSON.parse(raw.slice(6))},on(){}})
  return ()=>out
 }
 const host=(await call('create',{sky:1}))(),room=host.code
 const auth={room,key:host.key}
 assert.match((await call('start',auth))(),/Waiting/)
 assert.match((await call('join',{room}))(),/Wrong/)
 const guest=(await call('join',{room,sky:1}))()
 for(let i=2;i<4;i++)assert.equal((await call('join',{room,sky:1}))().id,i)
 assert.match((await call('join',{room,sky:1}))(),/full/)
 const state=await call('events',auth,'GET')
 await call('start',{room,key:guest.key})
 assert.equal(state().game,undefined)
 await call('start',auth)
 await call('input',{room,key:guest.key,x:350,y:430,seq:1})
 for(let i=0;i<60;i++)advance()
 const s=state().game
 assert.equal(s.wing.length,3)
 assert.ok(s.wing[0].x>330);assert.equal(s.enemies.length,8)
 assert.ok(!s.wing[0].shots);assert.ok(!JSON.stringify(s).includes(host.key))
})
test('four pilots face larger waves, reinforced boss armor, evasive lanes and lethal idle pressure',()=>{
 const solo=squadFlight(1),squad=squadFlight(4)
 for(const s of [solo,squad]){s.wave=12;s.time=60;flightStep(s,1/60)}
 assert.ok(squad.enemies[0].max>solo.enemies[0].max*4)
 for(let stage=0;stage<5;stage++){
  const s=squadFlight(4,stage,[stage+1,stage,stage+1,stage,stage])
  let warned=false
  for(let i=0;i<7200&&s.status==='play';i++){
   flightStep(s,1/60)
   if(s.lanes.some(l=>l.t>1))warned=true
  }
  assert.ok(warned);assert.equal(s.status,'lost')
 }
})
