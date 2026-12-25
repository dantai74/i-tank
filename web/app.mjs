import {create,step,colors,names,items} from './game.mjs'
const $=s=>document.querySelector(s),ctx=$('canvas').getContext('2d'),menu=$('#menu'),pad=$('#pad'),fire=$('#fire')
let g=create(),mode='home',id=0,input={d:-1,fire:false},room,events,seq=0,audio,on=true,last=0,acc=0
const music=$('#music')
let musicOn=true,scoreBuffer,source,offset=0,started=0
try{musicOn=localStorage.getItem('itank.music')!=='off'}catch{}

// "Copper Run" — 16 bars at 120 BPM. Each slot is an eighth note in MIDI pitch numbers.
function compose(ctx,victory=false){
 const rate=24000,beat=rate/4,buffer=ctx.createBuffer(1,(victory?12:128)*beat,rate)
 const samples=buffer.getChannelData(0)
 const bars=[
  [40,64,0,71,67,0,66,64,0],[36,60,64,67,0,72,0,71,67],
  [43,62,0,67,71,69,0,67,0],[38,66,69,0,74,0,69,66,62],
  [40,64,0,71,67,0,76,74,0],[36,72,0,67,64,67,0,72,0],
  [45,69,72,0,76,74,72,69,0],[35,71,0,66,0,63,66,71,0],
  [36,76,0,72,0,67,72,0,74],[38,78,0,74,69,0,66,69,0],
  [40,71,67,0,64,0,67,71,74],[43,79,0,74,0,71,0,67,0],
  [45,72,0,76,72,69,0,64,67],[40,71,0,67,64,0,71,67,0],
  [38,69,0,66,69,74,0,72,69],[35,71,0,0,66,63,0,66,63]
 ]
 let seed=47
 function note(slot,key,length,voice,volume){
  const hz=440*2**((key-69)/12),n=Math.floor(length*beat)
  for(let i=0;i<n;i++){
   const t=i/rate,p=t*hz%1
   let wave
   if(voice==='lead')wave=p<.375?1:-.6
   if(voice==='bass')wave=4*Math.abs(p-.5)-1
   if(voice==='kick')wave=Math.sin(6.283*(54*t+2.3*(1-Math.exp(-48*t))))
   if(voice==='noise'){seed=seed*16807%2147483647;wave=seed/1073741824-1}
   const env=Math.min(1,i/85,(n-i)/240)*Math.exp(-(voice==='lead'?3:voice==='bass'?5:30)*t)
   samples[slot*beat+i]+=.38*volume*wave*env
  }
 }
 if(victory){
  // Three-second G major flourish, with a drum pickup and a sustained final chord.
  for(const [at,key,len] of [[0,67,.8],[1,71,.4],[1.5,74,.4],[2,79,1.4],
   [4,76,.7],[5,79,.7],[6,81,.7],[7,78,.7],[8,83,1],[9,86,2.8]]){
   note(at,key,len,'lead',.06)
  }
  for(const [at,root] of [[0,43],[2,50],[4,48],[6,50],[8,43]]){
   note(at,root,1.85,'bass',.12)
   note(at,36,.7,'kick',.09)
  }
  for(const at of [0,1,1.5,4,6,7,7.5,8])note(at,0,.45,'noise',.045)
  for(const key of [67,71,74,79])note(8,key,3.95,'bass',.055)
  return buffer
 }
 bars.forEach(([root,...line],bar)=>line.forEach((pitch,i)=>{
  const slot=bar*8+i
  if(pitch)note(slot,pitch,line[i+1]===0?1.65:.78,'lead',.045)
  if(i%2===0||i===5)note(slot,root+[0,0,7,0,0,12,7,0][i],.84,'bass',.092)
  if(i===0||i===4||i===5)note(slot,36,.65,'kick',.095)
  note(slot,0,i%4===2?.52:.14,'noise',i%4===2?.055:.019)
 }))
 return buffer
}
let fanfare,winBuffer
function celebrate(){
 if(!audio||!musicOn||document.hidden)return
 winBuffer??=compose(audio,true)
 const clip=audio.createBufferSource()
 clip.buffer=winBuffer
 clip.connect(audio.destination)
 clip.onended=()=>{if(fanfare===clip)fanfare=null}
 fanfare=clip
 clip.start()
}
function syncMusic(){
 if(fanfare&&(!musicOn||mode!=='over'||document.hidden)){
  fanfare.stop();fanfare.disconnect();fanfare=null
 }
 music.textContent=musicOn?'♫ ON':'♫ OFF'
 music.setAttribute?.('aria-label',musicOn?'Mute music':'Play music')
 if(!musicOn||mode!=='play'||document.hidden){
  if(source){
   offset=(offset+audio.currentTime-started)%scoreBuffer.duration
   source.stop();source.disconnect();source=null
  }
  if(mode==='home'||mode==='over')offset=0
 }else if(audio&&!source){
  scoreBuffer??=compose(audio)
  source=audio.createBufferSource()
  source.buffer=scoreBuffer;source.loop=true
  source.connect(audio.destination)
  started=audio.currentTime;source.start(0,offset)
 }
}
music.onclick=()=>{
 musicOn=!musicOn
 try{localStorage.setItem('itank.music',musicOn?'on':'off')}catch{}
 syncMusic()
}
function unlockAudio(){
 if(!window.AudioContext)return
 audio??=new window.AudioContext()
 audio.resume();syncMusic()
}
document.addEventListener('pointerdown',unlockAudio,true)
document.addEventListener('keydown',unlockAudio,true)
document.addEventListener('visibilitychange',()=>{syncMusic();updateTracks()})
// Synthesize a low engine pulse, track clatter and a descending explosion.
let tracks,rumble,blast
function effectBuffer(boom){
 const rate=24000,buffer=audio.createBuffer(1,boom==='enemy'?11040:boom?22800:rate,rate)
 const data=buffer.getChannelData(0)
 let low=0
 for(let i=0;i<data.length;i++){
  const t=i/rate,noise=Math.random()*2-1
  low+=.18*(noise-low)
  const fade=Math.min(1,i/80,(data.length-i)/180)
  if(boom==='enemy'){
   // Sharp initial crack, a punchy drum and two bright metallic pings.
   const punch=Math.sin(2*Math.PI*(68*t+3.4*(1-Math.exp(-55*t))))
   const ping=(delay,hz)=>t<delay?0:Math.sin(2*Math.PI*hz*(t-delay))*Math.exp(-19*(t-delay))
   data[i]=fade*(.32*punch*Math.exp(-13*t)+.45*low*Math.exp(-8*t)+.28*noise*Math.exp(-32*t)+.085*(ping(.06,659)+ping(.125,988)))
  }else if(boom){
   // Heavy blast followed by a falling minor third and a low tail.
   const thump=Math.sin(2*Math.PI*(38*t+3*(1-Math.exp(-32*t))))
   const u=Math.max(0,t-.1),v=Math.max(0,t-.39)
   const cry=(z,hz)=>Math.sin(2*Math.PI*(hz*z-16*z*z))*Math.min(1,z*30)*Math.exp(-4*z)
   data[i]=fade*(.34*thump*Math.exp(-7*t)+.55*low*Math.exp(-5*t)+.14*noise*Math.exp(-24*t)+.14*(cry(u,311)+cry(v,262)+.6*cry(v,131)))
  }else{
   const pulse=t*12%1
   data[i]=fade*.34*(.044*Math.sin(2*Math.PI*94*t)+.024*Math.sin(2*Math.PI*141*t)+.09*low+.085*noise*Math.exp(-10*pulse))
  }
 }
 return buffer
}
function playEffect(buffer,loop){
 const s=audio.createBufferSource()
 s.buffer=buffer;s.loop=loop;s.connect(audio.destination);s.start()
 return s
}
function updateTracks(){
 const moving=audio&&on&&!document.hidden&&mode==='play'&&g.players[id]?.moving
 if(moving&&!tracks)tracks=playEffect(rumble??=effectBuffer(false),true)
 if(!moving&&tracks){tracks.stop();tracks.disconnect();tracks=null}
}
const explosions=new Map()
let enemyBlast
function drawExplosion(f){
 const enemy=f.enemy===true,key=f.explosion+'-'+f.at
 if(!explosions.has(key)){
  explosions.set(key,performance.now())
  if(audio&&on&&!document.hidden){
   const sound=enemy?(enemyBlast??=effectBuffer('enemy')):(blast??=effectBuffer('player'))
   playEffect(sound,false)
  }
 }
 const life=enemy?.46:.95
 const age=Math.max((performance.now()-explosions.get(key))/(1000*life),1-f.t/life)
 if(age>=1)return
 const x=f.x*32,y=f.y*32
 function pixel(dx,dy,size,c){
  const w=Math.ceil(size)
  if(w>0)rect(Math.round(x+dx-w/2),Math.round(y+dy-w/2),w,w,c)
 }
 // Slow, drifting smoke behind the hot fragments.
 if(age>.12)for(let i=0;i<(enemy?5:12);i++){
  const drift=age*(enemy?23:40)
  pixel(Math.sin(i*4)*drift*.6,-drift*(.45+i%5*.22),Math.sin(age*Math.PI)*(9+i%4*3),enemy?'#62616a99':'#23202dda')
 }
 if(age<.46){
  const r=Math.sqrt(age)*(enemy?54:46)
  for(let i=0;i<40;i++)pixel(r*Math.cos(i*.15708),r*Math.sin(i*.15708),5-age*10,enemy?'#fff287':'#ff5144')
 }
 for(let i=0;i<26;i++){
  const a=i*2.4,r=(15+i%8*6)*Math.sqrt(age)
  const dx=r*Math.cos(a),dy=r*Math.sin(a)+age*age*(enemy?19:42)
  if(enemy)pixel(dx*.87,dy*.87,3*(1-age),'#ff8532')
  pixel(dx,dy,(1-age)*(i%3?5:9),enemy?['#ff8527','#fff68a','#ffdc48'][i%3]:['#191a24','#ff463e','#a7352c'][i%3])
 }
 const heat=Math.max(0,1-age/(enemy?.55:.63))
 for(let i=0;i<8;i++){
  const r=(1-heat)*22
  pixel(r*Math.cos(i*.785),r*Math.sin(i*.785),heat*24,enemy?'#ff7719':'#b82632')
 }
 pixel(0,0,heat*31,enemy?'#ffdf32':'#ff6031')
 pixel(0,0,heat*heat*24,'#fffbe2')
}
function pew(){
 if(!audio||!on)return
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain()
 o.type='triangle'
 o.frequency.setValueAtTime(1180,t)
 o.frequency.exponentialRampToValueAtTime(425,t+.052)
 o.frequency.exponentialRampToValueAtTime(155,t+.145)
 v.gain.setValueAtTime(0,t)
 v.gain.linearRampToValueAtTime(.19,t+.003)
 v.gain.exponentialRampToValueAtTime(.075,t+.075)
 v.gain.exponentialRampToValueAtTime(.001,t+.15)
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.15)
}
function beep(hz=150,d=.08){
 if(!audio||!on)return
 const o=audio.createOscillator(),v=audio.createGain()
 o.type='square';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.4,audio.currentTime+d)
 v.gain.value=.085;v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d)
 o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+d)
}
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function drawTank(a){
 const c=a.id!=null?colors[a.id]:['#ff7857','#d595ff','#c6d1df'][a.type]
 ctx.save();ctx.translate(Math.round(a.x*32),Math.round(a.y*32));ctx.rotate(a.d*Math.PI/2)
 rect(-14,-12,28,27,'#10151c')
 for(let x of [-13,7]){
 rect(x,-11,6,24,'#455060')
 for(let y=-10;y<13;y+=5)rect(x,y,6,2,'#87909a')}
 rect(-9,-11,18,23,c);rect(-9,8,18,4,'#0006');rect(-7,-9,14,2,'#fff8')
 rect(-4,-17,8,15,'#151d26');rect(-2,-16,4,13,c)
 rect(-8,-6,16,15,'#1c2430');rect(-6,-5,12,11,c);rect(-4,-4,7,2,'#fff9');rect(-3,0,6,4,'#0006')
 if(a.shield>0){ctx.strokeStyle='#87f9ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke()}
 ctx.restore()
}
// Seven-pixel glyphs: shield, double chevron, lightning, first aid, shell, fortified core.
const glyphs=[
 [127,65,65,65,34,20,8],
 [36,18,9,18,36,0,0],
 [14,28,56,127,14,28,56],
 [28,28,127,127,127,28,28],
 [8,28,62,62,62,0,62],
 [127,65,73,93,73,34,28]
]
function drawDrop(p){
 const x=Math.round(p.x*32),y=Math.round(p.y*32+Math.sin(g.time*5)*2)
 rect(x-15,y-15,30,30,'#081520')
 rect(x-13,y-13,26,26,['#69dcff','#ffce42','#c99aff','#65f5af','#ff9162','#48ffe1'][p.k])
 glyphs[p.k].forEach((row,j)=>{
  for(let i=0;i<7;i++)if(row&(64>>i))rect(x-10+i*3,y-10+j*3,3,3,'#101923')
 })
}
function render(){
 rect(0,0,672,480,'#212c34')
 g.map.forEach((row,j)=>row.forEach((t,i)=>{
 let x=i*32,y=j*32
 rect(x,y,31,31,(i+j)%2?'#2c373e':'#29343b')
 for(let k=0;k<4;k++)rect(x+(i*17+j*23+k*7)%29,y+(j*7+i*5+k*13)%30,3,2,'#202c32')
 if(t=='B'||t=='b')for(let k=0;k<4;k++)for(let l=0;l<3;l++){
 let u=l*16-(k%2)*8,w=Math.min(16,32-u)-Math.max(0,-u)
 if(w>0){rect(x+Math.max(0,u),y+k*8,w-1,7,'#b85d3d');rect(x+Math.max(0,u),y+k*8,w-1,2,'#ed9660')}}
 if(t=='b'){
  rect(x,y,31,31,'#180e1455')
  ;[15,12,9,14,18,15,12,9].forEach((u,k)=>rect(x+u,y+k*4,6,5,'#241d20'))
 }
 if(t=='#'){rect(x,y,31,31,'#556276');rect(x,y,29,27,'#acb7be');rect(x+4,y+4,22,20,'#74869a');rect(x+8,y+8,14,12,'#899bad')}
 if(t=='T')for(let k=0;k<4;k++){
 let u=x+k%2*15,v=y+Math.floor(k/2)*15
 rect(u,v+4,17,14,'#133b36');rect(u+2,v,13,14,'#297652');rect(u+3,v+1,8,5,'#5ba85e')}
 if(t=='~'){rect(x,y,32,32,'#196782');for(let k=0;k<4;k++)rect(x+(k*13+Math.floor(g.time*8))%21,y+k*8,10,3,'#55bdd1')}
 if(t=='C'){rect(x,y,32,32,'#102a33');rect(x+3,y+3,26,26,'#27bca7');rect(x+6,y+6,20,20,'#174951');rect(x+12,y+8,8,16,'#96ffe1');rect(x+8,y+12,16,8,'#96ffe1')}
 }))
 if(g.coreShield>g.time){
  ctx.strokeStyle=Math.sin(g.time*8)>0?'#48ffe1':'#e0fffc'
  ctx.lineWidth=3;ctx.strokeRect(316,444,40,34)
 }
 g.drops.forEach(drawDrop)
 for(let a of [...g.players,...g.enemies])if(a.hp&&!a.respawn)drawTank(a)
 for(let p of g.shots)rect(p.x*32-3,p.y*32-3,6,6,p.bot?'#ff725b':'#fff59a')
 for(let f of g.fx)if(f.explosion!=null)drawExplosion(f);else for(let i=0;i<9;i++)rect(f.x*32+Math.sin(i*7)*(.32-f.t)*75,f.y*32+Math.cos(i*7)*(.32-f.t)*75,5,5,f.c)
 let a=g.players[id]||g.players[0]
 $('#mission').textContent='0'+(g.level+1)+' / '+names[g.level].toUpperCase()
 $('#hp').style.color=colors[id];$('#hp').textContent='P'+(id+1)+' '+(a.respawn?'RESPAWNING':('♥'.repeat(a.hp)||'OUT'))
 $('#core').textContent='CORE '+g.core+'/4'+(g.coreShield>g.time?' ◆ '+Math.ceil(g.coreShield-g.time)+'s':'')
 $('#enemy').textContent='HOSTILES '+(g.remaining+g.enemies.length)
 $('#score').textContent=String(g.score).padStart(6,'0')
}
function screen(title,sub,buttons){
 menu.replaceChildren()
 for(let [tag,label] of [['small',sub],['h1',title],...buttons]){
 const el=document.createElement(typeof tag=='function'?'button':tag)
 if(typeof tag=='function')el.onclick=tag
 el.textContent=label;menu.append(el)}
}
function reset(){input={d:-1,fire:false};fire.classList.remove('down');$('em').style.transform=''}
function play(){if(mode!=='paused')explosions.clear();reset();mode='play';syncMusic();menu.replaceChildren();last=performance.now();acc=0}
function home(){
 events?.close();events=room=null;id=0;mode='home';syncMusic();g=create()
 screen('i-TANK','POCKET ARCADE  /  VOL. 01',[[play,'▶  SOLO CAMPAIGN'],[multi,'MULTIPLAYER'],['small','DEFEND THE CORE • V0.1']])
}
function pause(){
 if(mode=='paused')return play()
 if(mode!='play')return
 reset();mode='paused';syncMusic();screen(room?'ONLINE':'PAUSED',room?'MATCH CONTINUES':'MISSION HOLD',[[play,'RESUME'],[home,'EXIT TO MENU']])
}
$('#pause').onclick=pause
$('#sound').onclick=e=>{on=!on;e.target.textContent='SFX '+(on?'ON':'OFF');beep()}
function multi(){
 screen('CO-OP','2–4 PLAYERS',[[()=>connect('create'),'CREATE ROOM'],[()=>connect('join',$('input').value.trim().toUpperCase()),'JOIN ROOM'],[home,'BACK']])
 let field=document.createElement('input');field.placeholder='ROOM CODE';field.maxLength=5;menu.children[3].before(field)
}
async function api(path,data={}){
 let r=await fetch(window.SERVER+'/api/'+path+'?'+new URLSearchParams(data),{method:'POST'})
 let v=await r.json();if(!r.ok)throw Error(v);return v
}
function error(e){home();screen('OFFLINE',e instanceof TypeError||e instanceof SyntaxError?'ROOM SERVER UNAVAILABLE':e.message,[[multi,'TRY AGAIN'],[home,'BACK']])}
const auth=()=>({room:room.code,key:room.key})
async function connect(path,code){
 try{
 screen('LINKING','PLEASE WAIT',[])
 room=await api(path,{room:code});id=room.id;mode='lobby'
 let count=0
 events=new EventSource(window.SERVER+'/api/events?'+new URLSearchParams(auth()))
 events.onmessage=e=>{
 let m=JSON.parse(e.data)
 if(m.game){
 g=m.game
 if(mode=='lobby'||mode=='over'&&g.status=='play')play()
 }else if(count!=m.count){
 count=m.count
 screen(room.code,count+' / 4 CONNECTED',[[async e=>{
 let link=location.href.split('#')[0]+'#'+room.code
 try{await navigator.clipboard.writeText(link);e.target.textContent='COPIED'}catch{prompt('Invite link',link)}
 },'COPY INVITE'],...(id?[[ 'small','WAITING FOR HOST']]:[[start,'START MATCH']]),[home,'LEAVE']])}}
 events.onerror=()=>error(Error('CONNECTION LOST'))
 }catch(e){error(e)}
}
function start(){api('start',auth()).catch(error)}
function send(){
 if(room)api('input',{...auth(),seq:++seq,d:input.d,f:+input.fire}).catch(()=>{})
}
setInterval(send,160)
function move(e){
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 input.d=Math.hypot(x,y)<b.width*.1?-1:Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0
 $('em').style.transform='translate('+x*.4+'px,'+y*.4+'px)'
}
for(let el of [pad,fire]){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);if(el==pad)move(e);else{input.fire=true;fire.classList.add('down')}send()}
 el.onpointermove=e=>{if(el==pad&&el.hasPointerCapture(e.pointerId)){let d=input.d;move(e);if(d!=input.d)send()}}
 el.onlostpointercapture=()=>{if(el==pad){input.d=-1;$('em').style.transform=''}else{input.fire=false;fire.classList.remove('down')}send()}
}
const keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyD','KeyS','KeyA']
window.onkeydown=window.onkeyup=e=>{
 if(e.target.tagName=='INPUT'||e.repeat)return
 const down=e.type=='keydown',d=keys.indexOf(e.code)%4
 if(d>=0){if(down||input.d==d)input.d=down?d:-1}
 else if(e.code=='Space'&&mode=='play'){e.preventDefault();input.fire=down}
 else if(e.code=='Escape'&&down)pause()
 else if(e.code=='Enter'&&mode=='home'&&down)play()
 send()
}
window.onblur=()=>{reset();if(mode=='play'&&!room)pause()}
let prev=0
function frame(t){
 if(mode=='play'){
 if(!room){acc+=Math.min(.1,(t-last)/1000);while(acc>=1/60){step(g,[input]);acc-=1/60}}
 let cd=g.players[id].cd
 if(cd>prev)pew();prev=cd
 if(g.status!='play'){
 mode='over';syncMusic();reset()
 let win=g.status=='won',next=win&&g.level<2
 if(win)celebrate()
 screen(next?'CLEAR':win?'VICTORY':'GAME OVER','SCORE '+g.score,id?[[home,'LEAVE ROOM'],['small','WAITING FOR HOST']]:[[room?start:()=>{g=create(1,next?g.level+1:0,next?g.score:0);play()},next?'NEXT MISSION':'PLAY AGAIN'],[home,'MAIN MENU']])
 }}
 last=t;updateTracks();render();requestAnimationFrame(frame)
}
home();if(/^#[A-F0-9]{5}$/.test(location.hash))connect('join',location.hash.slice(1))
requestAnimationFrame(frame)
