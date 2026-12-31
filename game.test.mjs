import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,drive} from './web/game.mjs'
import {handler,advance} from './server.mjs'
import {readFileSync} from 'node:fs'
test('movement, firing and destructible wall',()=>{
 let g=create()
 g.spawn=100;g.map[10][7]="B"
 step(g,[{d:0,fire:true}])
 assert.ok(g.players[0].y<13.5)
 assert.equal(g.shots.length,1)
 for(let i=0;i<20;i++)step(g,[])
 assert.equal(g.map[10][7],'b')
 step(g,[{fire:true}])
 for(let i=0;i<20;i++)step(g,[])
 assert.equal(g.map[10][7],' ')
})
test('three missions and four players stay inside the field',()=>{
 for(let level=0;level<3;level++){
 let g=create(4,level)
 for(let i=0;i<2400;i++)step(g,g.players.map((_,n)=>({fire:true,d:(n+Math.floor(i/70))%4})))
 for(let a of g.players)assert.ok(a.x>0&&a.x<21&&a.y>0&&a.y<15)
 }})
test('victory, core destruction and restart',()=>{
 let g=create();g.remaining=0;step(g,[]);assert.equal(g.status,'won')
 g=create();g.core=1;g.shots=[{x:10.5,y:14.1,d:2,bot:true}]
 step(g,[]);assert.equal(g.status,'lost');assert.equal(create().core,4)
})
test('four room members, host authority, input and stream',async()=>{
 async function call(path,data={},method='POST'){
 let out
 await handler({method,url:'/api/'+path+'?'+new URLSearchParams(data)},{setHeader(){},writeHead(){},end(s){out=JSON.parse(s)},write(s){out=JSON.parse(s.slice(6))},on(){}})
 return ()=>out
 }
 const {code:room,key}=(await call('create'))()
 const guest=(await call('join',{room}))()
 for(let i=2;i<4;i++)assert.equal((await call('join',{room}))().id,i)
 assert.match((await call('join',{room}))(),/full/)
 const state=await call('events',{room,key},'GET')
 await call('start',{room,key:guest.key})
 for(let i=0;i<15;i++)advance()
 assert.equal(state().game,undefined)
 await call('start',{room,key})
 await call('input',{room,key:guest.key,d:0,seq:1,f:1})
 for(let i=0;i<3;i++)advance()
 assert.equal(state().game.players.length,4)
 assert.ok(state().game.players[1].y<13.5)
})
test('offline build opens, draws and starts solo',()=>{
 const el=()=>({setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:100,height:100}},style:{},children:[],classList:{add(){},remove(){}},replaceChildren(){this.children=[]},append(x){this.children.push(x)},getContext(){return new Proxy({},{get:()=>()=>{}})}})
 const nodes={},doc={querySelector:k=>nodes[k]??=el(),createElement:el,addEventListener(){}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 let frame
 const state=new Function('document','window','location','requestAnimationFrame','setInterval',js+'\nreturn ()=>({input,g})')(doc,{}, {hash:''},fn=>frame=fn,()=>{})
 frame(0);nodes['#menu'].children[2].onclick();frame(performance.now()+50)
 assert.equal(nodes['#menu'].children.length,0)
 assert.match(nodes['#hp'].textContent,/P1/)
 nodes['#pad'].onpointerdown({pointerId:1,clientX:50,clientY:5})
 nodes['#fire'].onpointerdown({pointerId:2})
 frame(performance.now()+120)
 assert.ok(state().g.players[0].y<13.5)
 assert.equal(state().g.shots.length,1)
 nodes['#fire'].onlostpointercapture()
 assert.equal(state().input.d,0)
 assert.equal(state().input.fire,false)
 const pad=nodes['#pad']
 pad.onpointermove({pointerId:1,clientX:80,clientY:21})
 assert.equal(state().input.d,0)
 pad.onpointermove({pointerId:1,clientX:85,clientY:45})
 assert.equal(state().input.d,1)
 pad.onpointercancel({pointerId:3})
 assert.equal(state().input.d,1)
 pad.onpointercancel({pointerId:1})
 assert.equal(state().input.d,-1)
 pad.onpointerdown({pointerId:4,clientX:44,clientY:50})
 assert.equal(state().input.d,3)
 pad.onpointerup({pointerId:4})
 assert.equal(state().input.d,-1)
})
test('opposing shells intercept once, friendly and parallel shots survive',()=>{
 const g=create();g.spawn=100
 const shell=(x,bot,d=bot?3:1,y=1.5)=>({x,y,d,bot})
 g.shots=[shell(5,false),shell(5.3,true),shell(5.34,true)]
 step(g,[])
 assert.equal(g.fx.length,1)
 assert.equal(g.shots.length,1)
 assert.equal(g.shots[0].bot,true)
 g.shots=[shell(5,false),shell(5.3,false,3),shell(5.3,true,3,2)]
 step(g,[])
 assert.equal(g.shots.length,3)
 g.shots=[shell(5,false),shell(5.15,true,2,1.42)]
 step(g,[])
 assert.equal(g.shots.length,0)
})
test('music follows play, pause and mute independently from effects',()=>{
 const nodes={},doc={querySelector:k=>nodes[k]??={style:{},classList:{remove(){}},getContext(){},replaceChildren(){},append(){},setAttribute(){},play(){this.playing=true;return Promise.resolve()},pause(){this.playing=false}},createElement:()=>({}),addEventListener(){}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 let pcm
 const t={connect(){},disconnect(){},start(){this.playing=true},stop(){this.playing=false}}
 class AudioContext{
  currentTime=0
  resume(){}
  createBuffer(_,n,rate){pcm=new Float32Array(n);return {duration:n/rate,getChannelData:()=>pcm}}
  createBufferSource(){return t}
 }
 const {play,pause,unlockAudio}=new Function('document','window','location','requestAnimationFrame','setInterval',js+'\nreturn {play,pause,unlockAudio}')(doc,{AudioContext}, {hash:''},()=>{},()=>{})
 unlockAudio();assert.ok(!t.playing)
 play();assert.equal(t.playing,true)
 assert.ok(t.loop)
 assert.equal(pcm.length,32*24000)
 assert.ok(pcm.some(v=>Math.abs(v)>.05))
 assert.ok(pcm.every(v=>Math.abs(v)<1))
 nodes['#sound'].onclick({target:nodes['#sound']});assert.equal(t.playing,true)
 pause();assert.equal(t.playing,false)
 pause();assert.equal(t.playing,true)
 nodes['#music'].onclick();assert.equal(t.playing,false)
})
test('core pickup absorbs shots for 15 seconds and then expires',()=>{
 const g=create();g.spawn=100
 const hit=()=>{g.shots.push({x:10.5,y:14.1,d:2,bot:true});step(g,[])}
 g.drops.push({x:7.5,y:13.5,k:5})
 hit();assert.equal(g.core,4)
 for(let i=0;i<890;i++)step(g,[])
 hit();assert.equal(g.core,4)
 for(let i=0;i<11;i++)step(g,[])
 hit();assert.equal(g.core,3)
})
test('opening waves scale with team size and respect simultaneous limit',()=>{
 for(let n=1;n<=4;n++){
 const g=create(n)
 assert.equal(g.remaining,[6,9,12,15][n-1])
 for(let i=0;i<8;i++){
 g.spawn=0;step(g,[])
 g.enemies.forEach((a,j)=>{a.x=j+.5;a.y=1.6})
 }
 assert.equal(g.enemies.length,n+1)
 }
})
test('only a win plays a single three-second fanfare, and mute stops it',()=>{
 const nodes={},clips=[]
 const doc={querySelector:k=>nodes[k]??={style:{},classList:{remove(){}},getContext(){},replaceChildren(){},append(){},setAttribute(){}},createElement:()=>({}),addEventListener(){}}
 class AudioContext{
  currentTime=0
  resume(){}
  createBuffer(_,n,rate){const pcm=new Float32Array(n);return {duration:n/rate,getChannelData:()=>pcm}}
  createBufferSource(){const clip={connect(){},disconnect(){},start(){clips.push(this)},stop(){this.stopped=true}};return clip}
 }
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 const finish=new Function('document','window','location','requestAnimationFrame','setInterval','localStorage',js+`
 render=()=>{};unlockAudio()
 return status=>{play();g.status=status;frame(performance.now());frame(performance.now());syncMusic()}
 `)(doc,{AudioContext},{hash:''},()=>{},()=>{},{getItem(){},setItem(){}})
 finish('lost');assert.equal(clips.length,1)
 finish('won');assert.equal(clips.length,3)
 const win=clips.at(-1)
 assert.ok(!win.loop);assert.equal(win.buffer.duration,3)
 assert.ok(win.buffer.getChannelData(0).some(v=>Math.abs(v)>.05))
 nodes['#music'].onclick();assert.ok(win.stopped)
 finish('won');assert.equal(clips.length,3)
})
test('each player explodes, sits out for one second and returns protected at their start',()=>{
 const g=create(4);g.spawn=100
 const starts=g.players.map(a=>[a.x,a.y])
 for(const a of g.players){
  a.y=12.5;a.shield=0
  g.shots.push({x:a.x,y:a.y,d:2,bot:true})
 }
 step(g,[])
 assert.equal(g.fx.filter(f=>f.explosion!=null).length,4)
 for(let i=0;i<59;i++)step(g,g.players.map(()=>({fire:true,d:0})))
 assert.equal(g.shots.length,0)
 assert.ok(g.players.every(a=>a.respawn>0&&!a.moving&&a.hp===2))
 step(g,[])
 assert.deepEqual(g.players.map(a=>[a.x,a.y]),starts)
 assert.ok(g.players.every(a=>a.shield>0&&!a.respawn))
})
test('movement stops against a wall and final life is a knockout',()=>{
 const g=create();g.spawn=100
 const a=g.players[0]
 step(g,[{d:0}]);assert.ok(a.moving)
 a.y=13.4;g.map[12][7]='B'
 step(g,[{d:0}]);assert.ok(!a.moving)
 a.hp=1;a.shield=0
 g.shots.push({x:a.x,y:a.y,d:2,bot:true})
 step(g,[])
 assert.equal(g.status,'lost');assert.equal(a.respawn,0)
 assert.ok(g.fx.some(f=>f.explosion===0))
})
test('tracks follow actual movement and each explosion sounds once',()=>{
 const clips=[],nodes={}
 const doc={querySelector:k=>nodes[k]??={style:{},classList:{remove(){}},getContext(){return {fillRect(){}}},replaceChildren(){},append(){}},createElement:()=>({}),addEventListener(){}}
 class AudioContext{
  resume(){}
  createBuffer(_,n){return {data:new Float32Array(n),getChannelData(){return this.data}}}
  createBufferSource(){return {connect(){},disconnect(){},start(){clips.push(this)},stop(){this.stopped=true}}}
 }
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 const {move,boom}=new Function('document','window','location','requestAnimationFrame','setInterval','localStorage',js+`
 unlockAudio();play();g.spawn=100
 return {move:()=>{step(g,[{d:2}]);updateTracks()},boom:(enemy=false)=>drawExplosion({enemy,explosion:enemy?'enemy1':0,at:1,x:2,y:2,t:enemy?.46:.95})}
 `)(doc,{AudioContext},{hash:''},()=>{},()=>{},{getItem:()=>'off'})
 move();assert.equal(clips[0].loop,true)
 for(let i=0;i<30;i++)move()
 assert.equal(clips[0].stopped,true)
 boom();boom();assert.equal(clips.length,2);assert.equal(clips[1].loop,false)
 boom(true);boom(true);assert.equal(clips.length,3)
 assert.ok(clips[2].buffer.data.length<clips[1].buffer.data.length)
 for(const clip of clips)assert.ok(clip.buffer.data.some(v=>Math.abs(v)>.04))
})
test('armored enemies only explode on the lethal hit',()=>{
 const g=create();g.spawn=100
 g.enemies.push({x:5,y:1,hp:2,type:2,d:2,turn:1,cd:1})
 const hit=()=>{g.shots.push({x:5,y:1.2,d:0,bot:false});step(g,[])}
 hit();assert.ok(!g.fx.some(f=>f.enemy))
 hit();assert.equal(g.fx.filter(f=>f.enemy).length,1)
 assert.equal(g.score,300)
})
test('Pages uses Render for multiplayer while local and Render clients use their own API',()=>{
 const configure=new Function('window','location',readFileSync('web/config.js','utf8')+'\nreturn window.SERVER')
 assert.equal(configure({},{hostname:'dantai74.github.io'}),'https://i-tank.onrender.com')
 assert.equal(configure({},{protocol:'file:'}),'https://i-tank.onrender.com')
 for(const hostname of ['localhost','192.168.1.10','i-tank.onrender.com']){
  assert.equal(configure({},{hostname}),'')
 }
})
test('corner assist aligns an off-center tank without crossing a blocked lane',()=>{
 const g=create(),a=g.players[0]
 a.x=7.91;a.y=12.4;g.map[11][8]='B'
 drive(g,a,0)
 assert.equal(a.x,7.5);assert.ok(a.y<12.4)
 g.map[11][7]='B'
 const y=a.y;drive(g,a,0)
 assert.equal(a.y,y)
})
test('multiplayer shows steering before a reply, then reconciles with the server',()=>{
 const nodes={},doc={querySelector:k=>nodes[k]??={style:{},classList:{remove(){}},getContext(){},replaceChildren(){},append(){}},createElement:()=>({}),addEventListener(){}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 const client=new Function('document','window','location','requestAnimationFrame','setInterval',js+`
 play();room={};reconcile()
 return {move(d){input.d=d;predict();return predicted},server:g.players[0],sync(){reconcile();return predicted}}
 `)(doc,{}, {hash:''},()=>{},()=>{})
 assert.ok(client.move(0).y<13.5)
 assert.equal(client.server.y,13.5)
 assert.equal(client.move(-1).moving,false)
 client.server.x=3.5
 assert.equal(client.sync().x,3.5)
 client.server.respawn=1
 assert.equal(client.sync(),null)
})
test('game gestures prevent selection and callouts but keep room codes editable',()=>{
 const handlers={},nodes={}
 const doc={querySelector:k=>nodes[k]??={style:{},classList:{remove(){}},getContext(){},replaceChildren(){},append(){}},createElement:()=>({}),addEventListener(name,fn){handlers[name]=fn}}
 const js=readFileSync('i-tank.html','utf8').split('<script>')[1].split('</script>')[0]
 new Function('document','window','location','requestAnimationFrame','setInterval',js)(doc,{}, {hash:''},()=>{},()=>{})
 for(const name of ['selectstart','contextmenu','dragstart','touchstart']){
  for(const tagName of ['INPUT','CANVAS']){
   let blocked=false
   handlers[name]({target:{tagName,closest:()=>tagName==='CANVAS'},preventDefault(){blocked=true}})
   assert.equal(blocked,tagName==='CANVAS')
  }
 }
})
test('app manifest and launcher icons are available from the game server',async()=>{
 async function asset(url){
  let data
  await handler({url,method:'GET'},{setHeader(){},end(b){data=b}})
  return data
 }
 const manifest=JSON.parse(await asset('/manifest.webmanifest'))
 assert.equal(manifest.display,'standalone')
 for(const icon of [...manifest.icons,{src:'tank-180.png',sizes:'180x180'}]){
  const png=await asset('/'+icon.src)
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
 }
})
