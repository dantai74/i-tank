import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {flightState,flightStep,launchMissiles,waveCount,waveSeconds} from './web/flight.mjs'
import {handler} from './server.mjs'

test('Skybreak mission launches all formations, reaches the carrier and ends on victory',()=>{
 const s=flightState(),seen=new Set()
 s.status='play'
 for(let tick=0;tick<240*60&&s.status==='play';tick++){
  const boss=s.enemies.find(e=>e.kind===3)
  const closest=s.enemies.filter(e=>e.y<550).sort((a,b)=>b.y-a.y)[0]
  const part=boss?.parts.find(p=>p.phase===boss.phase&&p.hp)
  if(closest)s.tx=closest.x+(closest===boss?part?.dx||0:0)
  s.fireMissiles=true
  s.ty=555
  flightStep(s,1/60)
  for(const e of s.enemies)seen.add(e.kind)
 }
 assert.equal(seen.size,6)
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
 const doc={getElementById:el,querySelector:k=>el(k.slice(1)),createElement:()=>({before(){},setAttribute(){}}),addEventListener(k,f){handlers[k]=f}}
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
 assert.equal(n.wave.textContent,'LOW 1 / 24')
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
 s.status='play';s.wave=waveCount+1;s.bossActive=true;s.gun=50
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
 s.wave=waveCount+1;s.bossActive=true;mix.update(s);assert.equal(events.length,2)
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
  s.wave=waveCount;s.time=waveCount*waveSeconds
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
 assert.ok(s.wing[0].x>330);assert.equal(s.enemies.length,11)
 assert.ok(!s.wing[0].shots);assert.ok(!JSON.stringify(s).includes(host.key))
})
test('four pilots face larger waves, reinforced boss armor, evasive lanes and lethal idle pressure',()=>{
 const solo=squadFlight(1),squad=squadFlight(4)
 for(const s of [solo,squad]){s.wave=waveCount;s.time=waveCount*waveSeconds;flightStep(s,1/60)}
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

test('routes separate sea, high sky and land, clearing surface fire on climbs',()=>{
 for(let stage=0;stage<5;stage++){
  const s=squadFlight(1,stage)
  // Inspect the regular waves independently of the gated encounter.
  s.midDone=true
  const patterns=new Set(),ships=new Set()
  for(let wave=0;wave<waveCount;wave++){
   s.time=wave*waveSeconds;s.enemies=[];s.shots=[];s.gun=99
   if(wave%12===6)for(const source of ['naval','ground'])s.shots.push({hostile:true,[source]:true,x:20,y:50,vx:0,vy:1})
   flightStep(s,1/60)
   assert.equal(s.high,stage===1||stage>=3&&wave%12>=6)
   assert.equal(s.land,stage===2||stage===3&&!s.high)
   if(s.high)assert.ok(!s.enemies.some(e=>e.ship||e.ground)&&!s.shots.some(b=>b.naval||b.ground))
   if(s.land)assert.ok(!s.enemies.some(e=>e.ship))
   for(const e of s.enemies){
    patterns.add(e.style)
    if(e.ship){ships.add(e.style);e.y=150;e.age=2;e.gun=0}
   }
   if(s.enemies.some(e=>e.ship)){
    flightStep(s,1/60)
    assert.ok(s.shots.some(b=>b.naval))
   }
  }
  if(stage===0||stage===4)assert.deepEqual([...ships].sort(),['cruiser','destroyer','frigate','patrol','submarine'])
  else assert.equal(ships.size,0)
  if(stage===2||stage===3)for(const u of ['jeep','tank','depot'])assert.ok(patterns.has(u))
  for(const u of ['stealth','dart','bomber','ace','hive','drone','ram'])assert.ok(patterns.has(u))
  assert.equal(s.bossActive,false)
  s.time=132;flightStep(s,1/60);assert.ok(s.bossActive)
 }
})
function atWave(stage,wave,n=1){
 const s=squadFlight(n,stage)
 s.wave=wave;s.time=wave*waveSeconds;s.gun=99
 flightStep(s,1/60)
 return s
}
test('wave 12 gates five distinct encounters, scales armor and resumes exactly once',()=>{
 for(const [stage,unit] of ['heli','ace','train','hive','fort'].entries()){
  const s=atWave(stage,12)
  assert.equal(s.enemies.length,stage?1:3)
  assert.ok(s.enemies.every(e=>e.unit===unit&&e.mini))
  assert.ok(atWave(stage,12,4).midMax>s.midMax*3)
  for(let i=0;i<360;i++)flightStep(s,1/60)
  assert.equal(s.wave,12);assert.ok(s.mid)
  s.enemies=s.enemies.filter(e=>!e.mini)
  for(let i=0;i<70;i++)flightStep(s,1/60)
  assert.ok(s.midDone&&!s.mid);assert.equal(s.wave,13)
  assert.ok(s.drops.some(d=>d.heal))
 }
})
test('submarines cannot fire or be locked while submerged',()=>{
 const s=atWave(0,7)
 s.enemies=s.enemies.filter(e=>e.ship)
 for(const e of s.enemies){e.y=100;e.gun=0}
 flightStep(s,1/60)
 assert.equal(s.shots.length,0);assert.equal(launchMissiles(s),false)
 for(const e of s.enemies)e.age=2
 flightStep(s,1/60)
 assert.ok(s.shots.some(b=>b.naval&&b.tracking));assert.ok(launchMissiles(s))
})
test('knocking out a radar disables its flak and missile battery',()=>{
 const s=atWave(2,1)
 const radar=s.enemies.find(e=>e.unit==='radar')
 radar.y=95;radar.hp=1
 s.shots.push({x:radar.x,y:95,vx:0,vy:0})
 flightStep(s,1/60)
 assert.equal(s.enemies.length,2);assert.ok(s.enemies.every(e=>e.disabled))
 for(const e of s.enemies){e.gun=0;e.y=120}
 flightStep(s,1/60)
 assert.equal(s.shots.length,0);assert.equal(s.alert,undefined)
})
test('drone formations scale from eight to fifteen and carriers replenish them',()=>{
 assert.equal(atWave(0,9).enemies.length,8)
 assert.equal(atWave(4,22,4).enemies.length,15)
 const s=atWave(0,21)
 for(let i=0;i<120;i++)flightStep(s,1/60)
 assert.deepEqual(s.enemies.filter(e=>e.unit).map(e=>e.unit),['hive','ram','drone'])
})
test('Tempest warning is safe, then a live beam hits once even during hit immunity',()=>{
 const s=squadFlight(4,1)
 s.laneClock=99;s.wave=1;s.lanes=[{x:s.x,t:.3},{x:s.wing[0].x,t:.3}]
 s.wing[0].barrier=1
 const sounds=[]
 for(let i=0;i<12;i++)flightStep(s,1/60)
 assert.equal(s.hp,5)
 for(let i=0;i<12;i++)flightStep(s,1/60,new Set(),cue=>sounds.push(cue))
 assert.equal(s.hp,4);assert.equal(s.beamText,undefined)
 assert.equal(s.wing[0].barrier,0);assert.equal(s.wing[0].hp,5)
 assert.ok(sounds.includes('beam'))
 for(let i=0;i<65;i++)flightStep(s,1/60)
 assert.equal(s.hp,4);assert.equal(s.lanes.length,0)
})
test('ship hulls take gun damage and do not collide with aircraft',()=>{
 const s=squadFlight(1);s.wave=1;s.shield=0;s.gun=10
 const boat={ship:true,kind:4,hp:1,x:s.x,origin:s.x,y:s.y,gun:99,age:0}
 s.enemies.push(boat);s.shots.push({x:s.x,y:s.y,vx:0,vy:-500})
 flightStep(s,1/60)
 assert.equal(s.hp,5);assert.equal(s.kills,1);assert.equal(s.score,275);assert.equal(s.drops.length,0)
})
test('boss silhouette outlines differ and every later boss gains armor',()=>{
 let hp=0
 const widths=new Set()
 for(let stage=0;stage<5;stage++){
  const s=squadFlight(1,stage);s.wave=waveCount;s.time=waveSeconds*waveCount
  flightStep(s,1/60)
  assert.ok(s.enemies[0].hp>hp);hp=s.enemies[0].hp
  const mesh=skyMesh(stage+3)
  widths.add(Math.max(...mesh.filter((v,i)=>i%9===0)))
 }
 assert.equal(widths.size,5)
})

function strikePlanes(s,planes){
 for(const e of planes){
  e.hp=1
  s.shots.push({x:e.x,y:e.y,vx:0,vy:0})
 }
 flightStep(s,0)
}
test('each aircraft type in a mixed wave earns one drop only on full clearance',()=>{
 const s=atWave(0,10)
 for(let i=0;i<120;i++)flightStep(s,1/60)
 const bombers=s.enemies.filter(e=>e.unit==='bomber')
 const escorts=s.enemies.filter(e=>e.style==='escort')
 assert.equal(bombers.length,3);assert.equal(escorts.length,4)
 strikePlanes(s,bombers.slice(1))
 assert.equal(s.drops.length,0)
 strikePlanes(s,[bombers[0]])
 assert.equal(s.drops.length,1);assert.equal(s.drops[0].slot,0)
 strikePlanes(s,escorts)
 assert.equal(s.clears,2);assert.equal(s.drops.length,2)
 assert.equal(s.drops[1].slot,1)
})
test('an escaped aircraft forfeits the reward even after it leaves the field',()=>{
 const s=atWave(0,0)
 for(let i=0;i<120;i++)flightStep(s,1/60)
 assert.equal(s.enemies.length,8)
 assert.ok(s.enemies.every(e=>e.max===3))
 s.enemies[0].age=10
 flightStep(s,1/60)
 assert.equal(s.enemies.length,7)
 strikePlanes(s,[...s.enemies])
 assert.equal(s.enemies.length,0);assert.equal(s.kills,7)
 assert.equal(s.clears,0);assert.equal(s.drops.length,0)
})
test('fast fighters cross the screen and return before exiting',()=>{
 const s=atWave(0,8),lead=s.enemies[0]
 assert.equal(s.enemies.length,7);assert.equal(lead.max,4)
 for(let i=0;i<92;i++)flightStep(s,1/60)
 assert.ok(lead.x>340&&lead.y<400)
 for(let i=0;i<92;i++)flightStep(s,1/60)
 assert.ok(lead.x<60&&lead.y<400)
})
test('the standalone arcade keeps voice calls exclusive to Mahjong',()=>{
 const arcade=readFileSync('i-tank.html','utf8')
 const mahjong=readFileSync('web/mahjong.mjs','utf8').replaceAll('export ','')
 assert.ok(arcade.includes(mahjong),'Rebuild the standalone arcade with node build.mjs')
 assert.doesNotMatch(arcade.replace(mahjong,''),/speechSynthesis|SpeechSynthesisUtterance/)
})

test('both shooter menus expose Render help and keep it out of active play',()=>{
 const {nodes:n}=boot()
 const check={}
 n.serverHelp={showModal(){this.open=true},querySelector:()=>check}
 n.pickTank.onclick()
 n.menu.children.find(b=>b.textContent==='MULTIPLAYER').onclick()
 n.menu.children.find(b=>b.textContent==='SERVER HELP').onclick()
 assert.match(n.serverHelp.innerHTML,/i-Tank · If the server/)
 assert.match(n.serverHelp.innerHTML,/dashboard\.render\.com/)
 assert.equal(typeof check.onclick,'function')
 n.menu.children.find(b=>b.textContent==='BACK').onclick()
 n.menu.children.find(b=>b.textContent==='GAME SELECTION').onclick()
 n.pickFlight.onclick()
 assert.equal(n.airHelp.hidden,false)
 n.airHelp.onclick()
 assert.match(n.serverHelp.innerHTML,/Skybreak · If the server/)
 n.takeoff.onclick()
 assert.equal(n.airHelp.hidden,true)
})
