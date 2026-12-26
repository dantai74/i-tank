import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,armorColor,nextMission,finalStage,drive} from './web/game.mjs'
import {handler,advance} from './server.mjs'
import {readFileSync} from 'node:fs'
function arena(n=1,l=0){
 const g=create(n,l);g.spawn=100;return g
}
function target(x,y,hp=1){return {x,y,hp,d:2,type:0,cd:99,turn:99}}
function hit(g,t){g.shots.push({x:t.x,y:t.y,owner:0,d:0,bot:false});step(g,[])}
test('new missions preserve team roles and earned charge without granting upgrades',()=>{
 let g=create(4)
 for(let l=0;l<=finalStage;l++){
  assert.equal(g.level,l)
  assert.ok(g.map.every(row=>row.length===21))
  assert.equal(g.bossIndex!=null,l%5===4)
  assert.ok(g.players.every(p=>p.mods.every(k=>!k)&&p.hp===3))
  if(l===finalStage)break
  g.players[0].mods[2]=1;g.players[2].charge=40;g.status='won'
  g=nextMission(g)
  assert.equal(g.players[2].charge,40)
  assert.equal(g.players[2].role,2)
 }
})
test('class effects, cooldowns and Nova',()=>{
 const g=arena(4)
 g.players[3].hp=2
 step(g,g.players.map(()=>({skill:true})))
 assert.ok(g.players[0].rapid>5)
 assert.ok(g.players[1].dome>6)
 assert.equal(g.turrets.length,1)
 assert.equal(g.players[3].hp,3)
 step(g,g.players.map(()=>({skill:true})))
 assert.equal(g.turrets.length,1)
 assert.equal(g.players[3].hp,3)
 g.players[0].charge=100;g.enemies.push(target(1,1))
 step(g,[{ult:true}]);assert.equal(g.enemies.length,0)
 assert.ok(g.players[0].charge<100)
})
test('upgrades enhance shells, bounce, chain, heal, deploy a drone and detonate',()=>{
 const g=arena(),p=g.players[0]
 p.mods[0]=1;step(g,[{fire:true}]);assert.equal(g.shots.length,3)
 g.shots=[{x:2.9,y:1.5,d:1,owner:0,bounces:1}]
 g.map[1][3]='#';step(g,[]);assert.equal(g.shots[0].bounces,0)
 step(g,[]);assert.ok(g.shots[0].x<2.9)
 g.shots=[];p.mods[2]=1;p.mods[3]=1;p.siphon=4
 g.enemies.push(target(4.5,1.5),target(6.5,1.5));hit(g,g.enemies[0])
 assert.equal(g.enemies.length,0);assert.equal(p.hp,4)
 p.mods[2]=0;p.mods[5]=1
 g.enemies.push(target(5.5,1.5),target(6.5,1.5));hit(g,g.enemies[0])
 assert.equal(g.enemies.length,0)
 p.mods[4]=1;g.enemies.push(target(6,12));step(g,[])
 assert.ok(p.drone);assert.ok(g.shots.some(s=>s.owner===0))
 p.shield=0;g.shots=[{bot:true,x:p.x,y:p.y,d:2}];step(g,[])
 for(let i=0;i<61;i++)step(g,[])
 assert.equal(p.mods[4],1);assert.equal(p.mods[0],1)
})
test('each boss warns, attacks and can be defeated',()=>{
 for(const l of [4,9,14,19]){
  const g=arena(1,l),b=g.enemies[0]
  b.cd=.02;step(g,[]);assert.ok(b.warning);step(g,[])
  if(l===4)assert.ok(b.rush)
  else if(l===9)assert.ok(g.shots[0].homing)
  else assert.equal(g.shots.length,l===14?8:3)
  g.shots=[];b.hp=1;hit(g,b)
  assert.equal(g.status,'won');assert.equal(g.score,2000)
 }
})
test('ice, barrels, weather, lava, train and supply drops',()=>{
 const g=arena(1,1),a=g.players[0]
 a.x=6.5;a.y=9.5;g.map[9][6]='I';drive(g,a,1);const x=a.x;drive(g,a,-1)
 assert.ok(a.x>x)
 g.enemies.push(target(5,4));hit(g,{x:4.5,y:4.5})
 assert.equal(g.map[4][4],' ');assert.equal(g.enemies.length,0)
 g.time=8;step(g,[]);assert.ok(g.supply);g.time=11;step(g,[]);assert.equal(g.drops.length,1)
 const lava=arena(1,3);lava.players[0].shield=0;lava.time=2;step(lava,[])
 assert.ok(lava.vent);lava.time=5;step(lava,[]);assert.equal(lava.players[0].hp,2)
 const rail=arena(1,2);rail.time=8;step(rail,[]);assert.ok(rail.train.warn)
 rail.time=10;step(rail,[]);assert.ok(!rail.train.warn)
 assert.ok(create(1,5).night&&create(1,7).sand)
})
test('server applies per-player class and ability choices',async()=>{
 async function call(path,params={},method='POST'){
  let result
  await handler({method,url:'/api/'+path+'?'+new URLSearchParams(params)},{setHeader(){},writeHead(){},end(s){result=JSON.parse(s)},write(s){result=JSON.parse(s.slice(6))},on(){}})
  return ()=>result
 }
 const {key,code:room}=(await call('create',{role:2}))()
 const guest=(await call('join',{room,role:0}))()
 await call('role',{room,key:guest.key,role:1})
 const state=await call('events',{room,key},'GET')
 await call('start',{room,key})
 await call('ability',{room,key,kind:'skill'})
 await call('ability',{room,key:guest.key,kind:'skill'})
 for(let i=0;i<4;i++)advance()
 assert.equal(state().game.turrets.length,1)
 assert.ok(state().game.players[1].dome>6)
})
test('offline game renders all arenas, class menu and next mission',()=>{
 const el=()=>({style:{},classList:{remove(){}},children:[],replaceChildren(){this.children=[]},append(x){this.children.push(x)},getContext(){return new Proxy({},{get:()=>()=>{}})}})
 const nodes={},doc={querySelector:k=>nodes[k]??=el(),createElement:el,addEventListener(){}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 const run=new Function('document','window','location','requestAnimationFrame','setInterval',js+`
 return {preview(l){g=create(4,l);g.time=10;step(g,[]);render()},win(){g=create();g.status='won';stageClear()},state(){return g}}
 `)(doc,{}, {hash:''},()=>{},()=>{})
 const menu=nodes['#menu'];menu.children[4].onclick();menu.children[4].onclick()
 assert.equal(run.state().players[0].role,2)
 for(let i=0;i<20;i++)run.preview(i)
 run.win();menu.children[2].onclick();assert.equal(run.state().level,1)
})
test('the third kill drops an item that only its collector can use this stage',()=>{
 const g=arena(2,1)
 for(let i=0;i<3;i++){
  const t=target(6.5,1.5)
  g.enemies.push(t);hit(g,t)
  assert.equal(g.drops.filter(d=>d.mod!=null).length,i===2?1:0)
 }
 const item=g.drops.find(d=>d.mod!=null)
 assert.ok(g.players.every(p=>!p.mods.some(Boolean)))
 Object.assign(g.players[1],{x:item.x,y:item.y})
 step(g,[])
 assert.equal(g.players[1].mods[item.mod],1)
 assert.ok(g.players[1].pickup.special)
 assert.equal(g.players[0].mods[item.mod],0)
 assert.ok(!g.drops.length)
 assert.ok(!nextMission(g).players[1].mods.some(Boolean))
})
test('reinforced and heavy hulls change color on every hit and die on the last',()=>{
 for(const hp of [2,3,4]){
  const g=create(1,1);g.spawned=({2:1,3:3,4:5})[hp]
  step(g,[]);const a=g.enemies[0];assert.equal(a.hp,hp)
  const colors=new Set()
  for(let i=0;i<hp;i++){
   colors.add(armorColor(a))
   hit(g,a)
   assert.equal(a.hp,hp-i-1)
   assert.equal(g.enemies.length,i===hp-1?0:1)
  }
  assert.equal(colors.size,hp)
 }
})
test('solo and co-op can play through hazard cycles on every map',()=>{
 for(let level=0;level<=finalStage;level++)for(const n of [1,4]){
  const g=create(n,level)
  for(const a of g.players){a.shield=100;a.mods.fill(1)}
  for(let i=0;i<960&&g.status==='play';i++){
   step(g,g.players.map((p,j)=>({d:(Math.floor(i/60)+j)%4,fire:true,skill:i===0,ult:p.charge>=100})))
   for(const t of [...g.players,...g.enemies,...g.shots])assert.ok(Number.isFinite(t.x+t.y))
  }
 }
})
test('room creation can be cancelled and each connection phase has a deadline',async()=>{
 const el=()=>({style:{},classList:{remove(){}},children:[],replaceChildren(){this.children=[]},append(x){this.children.push(x)},getContext(){return {}}})
 const nodes={},doc={querySelector:k=>nodes[k]??=el(),createElement:el,addEventListener(){}}
 let now=0,timer,resolve,signal,closed=false
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 const connect=new Function('document','window','location','requestAnimationFrame','setInterval','clearInterval','performance','fetch','EventSource',js+'\nreturn connect')(doc,{}, {hash:''},()=>{},fn=>timer=fn,()=>{}, {now:()=>now},(_,options)=>{signal=options.signal;return new Promise(r=>resolve=()=>r({ok:true,json:async()=>({code:'AB123',key:'k',id:0})}))},class{close(){closed=true}})
 const menu=nodes['#menu']
 const first=connect('create');menu.children[2].onclick();assert.ok(signal.aborted)
 resolve();await first;assert.equal(menu.children[1].textContent,'i-TANK')
 const second=connect('create');now=91000;timer();assert.ok(signal.aborted)
 resolve();await second;assert.equal(menu.children[0].textContent,'SERVER TIMED OUT')
 const third=connect('create');resolve();await third
 assert.equal(menu.children[1].textContent,'CONNECTING')
 now+=16000;timer();assert.ok(closed);assert.equal(menu.children[0].textContent,'LIVE CONNECTION TIMED OUT')
})
test('pickup chime plays once per collection, respects SFX and distinguishes specials',()=>{
 const nodes={},doc={querySelector:k=>nodes[k]??={style:{},classList:{remove(){}},getContext(){return {fillRect(){},fillText(){}}},replaceChildren(){},append(){}},createElement:()=>({}),addEventListener(){}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 const tones=[],param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
 const cue=new Function('document','window','location','requestAnimationFrame','setInterval','synth',js+`
 audio=synth
 return (at,special,enabled=true)=>{g.time=at;on=enabled;pickupCue({id:0,x:4,y:4,pickup:{at,special,label:'ITEM'}})}
 `)(doc,{}, {hash:''},()=>{},()=>{},{currentTime:0,createGain(){return {gain:param,connect(){}}},createOscillator(){return {frequency:param,connect(node){return node},start(t){tones.push(t)},stop(){}}}})
 cue(1,false);cue(1,false);assert.equal(tones.length,2)
 cue(2,true);cue(2,true);assert.equal(tones.length,5)
 cue(3,true,false);assert.equal(tones.length,5)
})
