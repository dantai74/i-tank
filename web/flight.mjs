import {flightAudio,scores} from './sky-audio.mjs'
import {skyRenderer,bossPlates} from './sky3d.mjs'
export const sorties=[
 ['Azure Strait','Carrier','Break the coastal patrol.'],
 ['Thunderhead','Tempest','Air combat only. Watch for cloaked fighters.'],
 ['Glacier Run','Icebreaker','Strike the armored convoy and missile train.'],
 ['Ember Rift','Caldera','Hit ground defenses between climbs.'],
 ['Neon Harbor','Eclipse','Free the city after dark.']
]
const systems=['Cannon','Laser','Missile','Drone','Shield']
const accents=['#ffdd67','#ff8cdd','#ff9860','#83faff','#8affb7']
export function report(s){
 const accuracy=Math.round(100*s.hits/Math.max(1,s.fired))
 const points=s.kills*.84/(1+s.wing.length*.28)+accuracy*.48+Math.min(s.bestCombo,10)*2-s.damage*5/(1+s.wing.length)
 return {accuracy,grade:s.status!=='won'?'C':points>=82?'S':points>=60?'A':points>=36?'B':'C'}
}
function drones(s){
 return Array.from({length:Math.min(4,s.gear[3])},(_,i)=>{
  const a=i*Math.PI/2+s.time*2
  return {x:s.x+Math.cos(a)*40,y:s.y+Math.sin(a)*23}
 })
}
function volley(s){
 const count=[2,3,4,5,7][s.rank-1]
 for(let i=0;i<count;i++){
  const side=i-(count-1)/2
  s.shots.push({x:s.x+side*(count===2?16:5),y:s.y-10,vx:count===2?0:side*61,vy:-600})
 }
 s.fired+=count
}
function equipment(s,dt){
 const [,laser,,drone,shield]=s.gear
 if(shield===5&&s.barrier<3&&(s.regen-=dt)<=0){s.barrier++;s.regen=10}
 if(laser&&(s.laserClock-=dt)<=0){
  s.laserClock=1.45-laser*.16
  for(const shift of laser===5?[-19,19]:[0]){
   s.shots.push({laser:true,x:s.x+shift,y:s.y-12,vx:0,vy:-990,pierced:new Set()})
   s.fired++
  }
 }
 if(drone&&(s.droneClock-=dt)<=0){
  s.droneClock=drone===5?.36:.63
  const target=s.enemies.filter(lockable).sort((a,b)=>b.y-a.y)[0]
  if(target)for(const d of drones(s)){
   const angle=Math.atan2(target.y-d.y,target.x-d.x)
   s.shots.push({...d,vx:510*Math.cos(angle),vy:510*Math.sin(angle),drone:true})
   s.fired++
  }
 }
}
function bossParts(stage,extra){
 return [-48,48,-23,23,0].map((dx,i)=>{
  const max=(i<2?12:i<4?16:64)+stage*(i===4?12:3)
  const scaled=Math.ceil(max*(1+extra*1.18))
  return {dx,hp:scaled,max:scaled,phase:Math.floor(i/2)}
 })
}
function activeParts(e){return e.parts.filter(p=>p.phase===e.phase&&p.hp>0)}
function damageBoss(s,e,b,damage,sound){
 // A charged screen absorbs the first salvo while the next system spins up.
 if(e.cover>0)return
 const part=activeParts(e).sort((a,c)=>Math.abs(e.x+a.dx-b.x)-Math.abs(e.x+c.dx-b.x))[0]
 const direct=Math.abs(e.x+part.dx-b.x)<17
 const amount=Math.min(part.hp,direct||b.missile?damage:damage*.4)
 part.hp-=amount;e.hp=Math.max(0,e.hp-amount)
 if(part.hp<=0){
  s.shake=.22;scatter(s,e.x+part.dx,e.y,'#ffab44',35);sound('break')
  if(!activeParts(e).length){
   if(e.phase===2)e.hp=0
   else{e.phase++;e.cover=1.8+s.wing.length*.44;e.gun=.48;s.shots.forEach(p=>{if(p.hostile)p.dead=true})}
  }
 }
}
function bossFire(s,e){
 e.salvo++
 if((s.wing.length>=2||s.stage===4)&&e.salvo%4===1){
  for(const side of [-1,1]){
   const x=200+side*142
   s.enemies.push({kind:1,x,origin:x,y:8,hp:6+s.stage*2,age:0,gun:.34,salvo:0,flank:true})
  }
 }
 // Icebreaker's crystal shells split mid-flight. Caldera leaves delayed mines.
 if(e.salvo%2===0&&(s.stage===2||s.stage===3)){
  for(const side of [-1,1])s.shots.push({x:e.x+side*28,y:e.y+10,vx:side*36,vy:125,hostile:true,
   split:s.stage===2?1.25:2.15,mine:s.stage===3})
 }
 const phase=e.phase
 const pods=activeParts(e)
 for(const p of pods){
  const x=e.x+p.dx,y=e.y+15
  const target=aimPilot(s)
  const aim=Math.atan2(target.y-y,target.x-x)
  const n=phase===0?(s.stage>=2?4:3):phase===1?(s.stage===4?3:2):9+s.stage+s.wing.length
  for(let i=0;i<n;i++){
   const a=(phase===2?Math.PI/2+Math.sin(e.age)*(.22+s.stage*.053):aim)+(i-(n-1)/2)*(phase===2?.28:.22)
   const speed=(phase===1?123:161)+s.stage*12
   // The later bosses vary the shape and rhythm of the reactor barrage.
   if(phase===2&&s.stage===2&&i%4===e.salvo%4)continue
   const course=phase===2&&s.stage===4?a+Math.sin(e.salvo*.6)*.55:a
   const velocity=phase!==1&&s.stage===3&&i%2?speed*.68:speed
   s.shots.push({x,y,vx:Math.cos(course)*velocity,vy:Math.sin(course)*velocity,
    hostile:true,lock:target.pilot,tracking:phase===1?.84:0,weave:phase!==1&&s.stage===1?e.age:0})
  }
 }
}
// Skybreak. Simulation units are portrait pixels; rendering uses a 2x backing store.
export function flightState(stage=0,gear=[1,0,1,0,0]){
 return {stage,high:stage===1,land:stage===2||stage===3,leg:0,bossActive:false,lanes:[],laneClock:6,laneIndex:0,wing:[],pilot:0,targetIndex:0,gear:[...gear],initial:[...gear],barrier:Math.min(3,gear[4]),regen:10,laserClock:0,droneClock:0,
  fired:0,hits:0,kills:0,clears:0,damage:0,combo:0,bestCombo:0,lastKill:-9,shake:0,
  time:0,score:0,hp:5,shield:2,charge:0,burst:0,reload:0,gun:0,rank:gear[0],wave:0,
  x:200,y:555,tx:200,ty:555,bank:0,enemies:[],shots:[],drops:[],sparks:[],status:'ready'}
}
export function squadFlight(n,stage=0,gear){
 const s=flightState(stage,gear)
 for(let i=0;i<n;i++){
  const p=i?flightState(stage,gear):s
  p.pilot=i;p.x=p.tx=200+(i-(n-1)/2)*78;p.status='play'
  if(i)s.wing.push(p)
 }
 return s
}
const pilots=s=>[s,...s.wing]
function aimPilot(s){
 const live=pilots(s).filter(p=>p.hp>0)
 return live[s.targetIndex++%live.length]||s
}
const reloadTime=8
const lockable=e=>!e.hidden&&e.hp>0&&e.y>=0&&e.y<710
export function launchMissiles(s,sound=()=>{}){
 if(s.status!=='play'||s.reload>0)return false
 const targets=s.enemies.filter(lockable).sort((a,b)=>a.x-b.x)
 if(!targets.length)return false
 const count=2+2*s.gear[2]
 s.fired+=count
 for(let i=0;i<count;i++){
  const side=(i/(count-1)-.5)*3
  s.shots.push({x:s.x+side*11,y:s.y,vx:side*170,vy:-255,missile:true,
   target:targets[i%targets.length],life:2.4})
 }
 s.reload=reloadTime
 sound('missiles')
 return true
}
function guide(s,b,dt){
 b.life-=dt
 if(b.life<=0){b.dead=true;return}
 if(!b.target||!lockable(b.target)||!s.enemies.includes(b.target))b.target=s.enemies.find(lockable)
 if(b.target){
  const x=b.target.x-b.x,y=b.target.y-b.y,d=Math.hypot(x,y)||1
  const turn=1-Math.exp(-dt*(d<80?48:12))
  b.vx+=(x/d*490-b.vx)*turn;b.vy+=(y/d*490-b.vy)*turn
 }
}
function scatter(s,x,y,color,n){
 for(let i=0;i<n;i++){
  const angle=i*2.4,speed=25+Math.random()*135
  s.sparks.push({x,y,debris:n>=24&&i%4===0,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,color,t:.12+Math.random()*.42})
 }
}
// Four six-wave legs per sortie. Surface and special waves override the air pattern.
// X = crossing interceptors, H = hovering missile wings.
export const waveCount=24, waveSeconds=5.5
const routes=[
 ['VPSDBP','SXHVXB','PDXPSB','HXSVBH'],
 ['SPVDBP','XHBSHX','DPVDBP','BXHSHX'],
 ['VPBDPS','HBXSVH','DSDPXB','XHBXHS'],
 ['XPDSBP','SHXBXH','DPSDXB','HBXHBS'],
 ['BPDXDP','XHBXSH','DPBDXP','HXBHXS']
]
const midNames=['Viper Squadron','Ghost Ace','Glacier Express','Hive Mother','Citadel']
function deploy(s,unit,x,y,i=0,mini=false){
 const ground=['radar','battery','flak','train','fort','tank','jeep','depot'].includes(unit)
 const tiny=unit==='drone'||unit==='ram'
 const base={tank:10,jeep:3,depot:16,heli:11,stealth:6,dart:4,bomber:18,ace:13,radar:4,battery:7,flak:7,drone:1,ram:1,hive:23}
 const hp=mini?Math.ceil([19,78,112,148,190][s.stage]*(1+.78*s.wing.length)):
  Math.ceil((base[unit]+(tiny?0:Math.floor(s.stage/2)))*(1+(tiny?0:.28)*s.wing.length))
 const rx=mini?[22,25,48,47,51][s.stage]:tiny?10:unit==='hive'?33:unit==='bomber'?26:16
 const e={unit,style:unit,x,y,origin:x,ground,inland:s.land,mini,kind:tiny?0:rx>23?2:1,rx,ry:tiny?11:mini?24:19,
  hp,max:hp,age:0,gun:.8+i*.22,index:i,salvo:0,launch:1.7}
 s.enemies.push(e)
 return e
}
function specialWave(s,n){
 const extra=s.wing.length
 if(!s.high&&(n===1||n===16)){
  for(const [i,u] of ['flak','radar','battery'].entries())deploy(s,u,90+i*110,i===1?-38:-92,i).network=n
 }else if(n===9||n===22){
  const count=Math.min(15,8+s.stage+extra+(n===22?2:0))
  for(let i=0;i<count;i++)deploy(s,i%3===1?'ram':'drone',62+69*(i%5),-35-48*Math.floor(i/5)-12*Math.abs(i%5-2),i)
 }else{
  const row=({4:['heli',2],6:['stealth',3],8:['dart',4],10:['bomber',2],11:['ace',1],
   14:['heli',2],19:['ace',2],20:['dart',4],21:['hive',1]})[n]
  if(!row)return false
  const [u,size]=row,count=size+Math.floor((extra+1)/2)+(u==='hive'?0:u==='dart'||u==='stealth'?3:1)
  for(let i=0;i<count;i++)deploy(s,u,55+290*(i+.5)/count,-39-i*(u==='dart'?128:44),i)
  if(u==='bomber'||u==='hive')for(let i=0;i<4+extra;i++)spawnPlane(s,0,i%2?350:50,i,'escort')
 }
 return true
}
function advanceWaves(s,dt,sound){
 if(s.mid){
  s.midDelay+=dt
  if(!s.enemies.some(e=>e.mini&&e.hp)){
   s.mid=false;s.midDone=true;s.midDelay+=1
   s.drops.push({x:200,y:135,heal:true})
  }
  return
 }
 if(s.wave>waveCount||s.time-(s.midDelay||0)<s.wave*waveSeconds)return
 if(s.wave===12&&!s.midDone){
  s.mid=true;s.midDelay=dt;s.midMax=0
  if([0,2,4].includes(s.stage)){s.high=false;s.leg=2;s.legStart=s.time}
  const u=['heli','ace','train','hive','fort'][s.stage]
  for(const [i,x] of (s.stage?[200]:[85,200,315]).entries())s.midMax+=deploy(s,u,x,-40-i*46,i,true).hp
  sound('warning')
  return
 }
 if(s.wave===waveCount){
  sound('warning')
  s.enemies=s.enemies.filter(e=>!e.ground&&!e.ship)
  s.shots=s.shots.filter(b=>!b.ground&&!b.naval)
 }
 const start=s.enemies.length
 launchWave(s)
 formGroups(s,start)
}
function moveUnit(e,s,dt){
 const u=e.unit,t=e.age,i=e.index
 const team=pilots(s),p=team[i%team.length].hp?team[i%team.length]:team.find(a=>a.hp)||s
 const drift=(x,speed)=>{e.x+=Math.max(-speed*dt,Math.min(speed*dt,x-e.x))}
 e.hidden=(u==='stealth'||u==='ace'&&e.mini)&&(t-(e.delay||0))%3.6>2.65
 if(e.delay!==undefined){flyFormation(e);return}
 if(e.ground&&!e.mini)e.y+=(u==='jeep'?143:u==='tank'?85:64)*dt
 else if(u==='drone'||u==='ram'){
  e.y+=dt*(u==='ram'&&e.y>200?225:124)
  if(u==='ram'&&e.y>200)drift(p.x,116)
  else e.x=e.origin+Math.sin(t*2+i*.4)*36
 }else{
  e.y=e.ground?Math.min(135,t*95-40):Math.min(130+30*Math.sin(t*1.4+i),e.y+dt*118)
  if(!e.mini&&t>5)e.y=155+(t-5)*162
  if(u==='ace'){
   const danger=s.shots.find(b=>!b.hostile&&b.y>e.y&&b.y<e.y+105&&Math.abs(b.x-e.x)<24)
   const dest=danger&&t%2<.75?e.x+(danger.x<e.x?60:-60):p.x+48*Math.sin(2*t)
   drift(Math.max(35,Math.min(365,dest)),155)
  }else if(u==='train')e.x=200+133*Math.sin(t*.95)
  else if(u==='fort')e.x=e.origin
  else e.x=e.origin+Math.sin(t*1.65+i)*(e.mini&&u==='hive'?109:48)
  if(u==='hive'&&(e.launch-=dt)<=0&&e.y>0){
   e.launch=e.mini?2.4:2
   if(s.enemies.filter(a=>a.unit==='ram'||a.unit==='drone').length<10)
    for(const d of [-1,1])deploy(s,d<0?'ram':'drone',Math.max(42,Math.min(358,e.x+d*26)),e.y+14,i)
  }
 }
 e.bearing=Math.atan2(p.y-e.y,p.x-e.x)-Math.PI/2
}
function fireUnit(s,e){
 const u=e.unit
 e.gun=(e.mini?1.48:2.25)-.09*s.stage-.085*s.wing.length
 if(e.disabled||e.hidden||u==='radar'||u==='depot'||u==='ram'||u==='drone'&&(e.index%2||e.salvo))return
 const p=aimPilot(s),angle=Math.atan2(p.y-e.y,p.x-e.x)
 if(e.ground)e.bearing=angle-Math.PI/2
 const rocket=['heli','battery','train'].includes(u)||u==='fort'&&e.salvo%2===0
 const flak=u==='flak'||u==='fort'&&!rocket
 const count=flak?1:e.mini&&u!=='heli'?5:u==='ace'||u==='hive'?3:u==='heli'?2:1
 e.salvo++
 for(let i=0;i<count;i++){
  const a=angle+(i-(count-1)/2)*(rocket?.36:.24),v=flak?242:rocket?155:191
  s.shots.push({x:e.x,y:e.y+9,hostile:true,ground:e.ground,vx:v*Math.cos(a),vy:v*Math.sin(a),
   tracking:rocket?.78:0,lock:p.pilot,rocket,flak,split:flak?Math.min(1.5,Math.hypot(p.x-e.x,p.y-e.y)/275):u==='bomber'?.96:0})
 }
}
const fleet={
 patrol:[4,5,89,14,26],frigate:[4,10,76,18,35],destroyer:[5,17,62,24,44],
 cruiser:[5,23,55,28,49],submarine:[4,7,73,13,35]
}
function surfaceWave(s,n){
 const extra=s.wing.length
 if(s.land){
  const convoy=n%3!==0
  for(let i=0;i<3+extra;i++){
   const u=convoy?((i+n)%2?'tank':'jeep'):i%3===1?'depot':'tank'
   deploy(s,u,90+i%3*110,-42-i*55,i)
  }
  return
 }
 const type=({2:'patrol',3:'destroyer',5:'frigate',7:'submarine',12:'cruiser',13:'patrol',15:'submarine',17:'destroyer',18:'frigate',23:'cruiser'})[n]||'patrol'
 const [kind,base,speed,rx,ry]=fleet[type]
 const count=(type==='patrol'||type==='submarine'?2:1)+Math.floor(extra/2)
 for(let i=0;i<count;i++){
  const hp=Math.ceil((base+Math.floor(s.stage/2))*(1+.3*extra))
  const x=200+(i-(count-1)/2)*107
  s.enemies.push({kind,ship:true,style:type,x,origin:x,y:-52-i*77,hp,max:hp,age:0,gun:1.6+i*.4,salvo:0,speed,rx,ry})
 }
}
// Stagger entry along a shared route. Each pass stays in the firing lanes
// before the formation breaks away through the bottom of the playfield.
function flyFormation(e){
 const i=e.index,side=i%2?1:-1
 const t=e.age-e.delay
 if(t<0){e.y=-52;return}
 const exit=(after,speed)=>Math.max(0,t-after)*speed
 if(e.style==='dart'){
  // Two opposing slashes with a climbing turn between them.
  e.x=200+side*166*Math.cos(t*2.05)
  e.y=-42+Math.min(1,t/.78)*194+60*t+78*Math.sin(t*2.05)+exit(3.1,215)
 }else if(e.style==='stealth'||e.style==='S'||e.style==='D'){
  e.x=200+151*Math.sin(t*1.44)
  e.y=-42+Math.min(t,1.25)*171+74*Math.sin(2.88*t)+t*35+exit(4.3,158)
 }else if(e.style==='escort'||e.style==='X'){
  e.x=200+side*157*Math.cos(t*1.35)
  e.y=-40+Math.min(1.4,t)*117+52*t+side*46*Math.sin(t*1.35)+exit(4.5,135)
 }else if(e.style==='bomber'||e.style==='B'||e.style==='H'){
  e.x=200+(e.origin-200)*Math.cos(t*.95)+48*Math.sin(t*1.9)
  e.y=-52+Math.min(t,2)*125+30*Math.sin(t*1.9)+(e.origin-200)*.81*Math.sin(t*.95)+exit(5,114)
 }else{
  const offset=e.origin-200
  e.x=200+offset*Math.cos(t*1.05)+100*Math.sin(t*1.05)
  e.y=-42+Math.min(t,2)*121+56*Math.sin(t*1.7)-Math.abs(offset)*.56+offset*.32*Math.sin(t*1.05)+exit(4.6,150)
 }
}
function formGroups(s,start){
 // Only the original aircraft in a wave count. An escape never decrements
 // remaining, even after the escaped plane has left the simulation.
 const groups=new Map()
 for(let i=start;i<s.enemies.length;i++){
  const e=s.enemies[i]
  if(e.ship||e.ground||e.parts)continue
  const type=e.unit||e.style
  if(!groups.has(type))groups.set(type,{remaining:0})
  e.group=groups.get(type);e.group.remaining++
  if(!e.unit||['stealth','dart','bomber'].includes(type)){
   e.delay=['bomber','B','H'].includes(type)?0:type==='dart'||type==='escort'||type==='X'?Math.floor(e.index/2)*.52:
    ['S','stealth','D'].includes(type)?e.index*.32:e.index*.09
   e.gun+=e.delay
  }
 }
}
function rewardGroup(s,e){
 if(!e.group||--e.group.remaining!==0)return
 const clear=s.clears++
 let slot=(clear+s.stage)%5
 for(let i=0;i<5&&s.gear[slot]>=5;i++)slot=(slot+1)%5
 const heal=s.gear[slot]>=5||(clear%4===3&&pilots(s).some(p=>p.hp&&p.hp<5))
 s.drops.push({x:e.x,y:Math.max(20,Math.min(440,e.y)),...(heal?{heal:true}:{slot})})
}
function spawnPlane(s,kind,x,index,style){
 const extra=s.wing.length
 const hp=Math.ceil(([3,5,14][kind]+s.stage)*(1+(.26+.055*s.stage)*extra))
 s.enemies.push({kind,x,origin:x,y:-52,index,hp,max:hp,style,age:0,
  gun:Math.max(.85,1.7+index*.15-.14*extra-.19*s.stage),salvo:0})
}
function launchWave(s){
 const n=s.wave++,extra=s.wing.length
 if(n===waveCount){
  s.bossActive=true
  const parts=bossParts(s.stage,extra),hp=parts.reduce((total,p)=>total+p.hp,0)
  s.enemies.push({kind:3,x:200,y:-75,hp,max:hp,parts,phase:0,cover:3.3+extra*.42,age:0,gun:2.35,salvo:0})
  return
 }
 const leg=Math.floor(n/6),pattern=routes[s.stage][leg][n%6]
 if(n%6===0){
  if(leg!==s.leg)s.legStart=s.time
  s.high=s.stage===1||(s.stage>=3&&leg%2===1);s.leg=leg
  s.land=!s.high&&(s.stage===2||s.stage===3)
  if(s.high){
   s.enemies=s.enemies.filter(e=>!e.ship&&!e.ground)
   s.shots=s.shots.filter(b=>!b.naval&&!b.ground)
  }
 }
 if(specialWave(s,n))return
 if(!s.high&&[2,3,5,7,12,13,15,17,18,23].includes(n)){
  surfaceWave(s,n)
  if(s.land)return
  for(let i=0;i<4+extra;i++)spawnPlane(s,0,i%2?321:79,i,'escort')
  return
 }
 const kind={V:0,S:1,B:2,X:1,H:2,P:0,D:1}[pattern]
 const count=[8,7,4][kind]+extra
 for(let i=0;i<count;i++){
  const x=200+(i-(count-1)/2)*300/(count-1)
  spawnPlane(s,kind,x,i,pattern)
 }
}
function moveEnemy(e,s,dt){
 if(e.ship){
  e.y+=dt*(e.speed??89)
  e.hidden=e.style==='submarine'&&e.age%4<1.5
  e.x=e.origin+Math.sin(e.age*(e.kind===5?.51:1.12))*26
 }else if(e.kind===3){
  e.cover=Math.max(0,(e.cover||0)-dt)
  const a=e.age
  const paths=[Math.sin(a*.76),Math.sin(a*1.22)*Math.cos(a*.35),Math.sin(a*.65),Math.tanh(2*Math.sin(a*.83)),Math.sin(a*1.4)]
  e.x=200+(84+s.stage*4)*paths[s.stage]
  const depth=[0,43*Math.sin(a*1.8),76*(.5-.5*Math.cos(a)),28*Math.cos(a*2),54*Math.sin(a*2.2)]
  const destination=137+depth[s.stage]
  e.y+=Math.max(-100*dt,Math.min(destination-e.y,88*dt))
 }else if(e.delay!==undefined)flyFormation(e)
 else{
  const hover=e.style==='H'&&e.age>2.6&&e.age<5
  e.y+=dt*(hover?0:[105,128,67][e.kind])
  e.x=e.flank||e.style==='X'?200+(e.origin-200)*Math.cos(e.age*.88):e.origin+Math.sin(e.age*(e.kind===1?2:1.4))*[22,64,42][e.kind]
 }
}
function fireAt(s,e){
 if(e.parts)return bossFire(s,e)
 const sweep=e.kind===5&&e.salvo++%2===0
 const target=aimPilot(s)
 const aim=sweep?Math.PI/2:Math.atan2(target.y-e.y,target.x-e.x)
 const easy=s.stage===0&&!s.wing.length
 const count=e.style==='cruiser'?5:e.style==='submarine'?1:sweep?(easy?5:7):e.kind===5||e.kind===2?3:e.ship?2:1
 for(let i=0;i<count;i++){
  const a=aim+(i-(count-1)/2)*(sweep?.31:.24),speed=(easy?136:157)+s.wave*1.8+s.stage*5
  s.shots.push({x:e.x,y:e.y+8,vx:speed*Math.cos(a),vy:speed*Math.sin(a),hostile:true,naval:e.ship,rocket:e.style==='submarine',tracking:e.style==='submarine'?1.35:e.style==='frigate'?.85:e.style==='H'?.65:0,lock:target.pilot})
 }
}
function hurt(s,sound,world){
 if(s.shield>0||!s.hp)return
 world.shake=.24;world.combo=0
 if(s.barrier){s.barrier--;s.regen=10;s.shield=1;sound('shield');return}
 s.hp--;world.damage++;s.shield=1.65
 scatter(world,s.x,s.y,'#ff784a',17);sound('hit')
 if(!pilots(world).some(p=>p.hp>0))world.status='lost'
}
// Mark the last known positions, then sweep those lanes. A moving wing can
// dodge with a short sideways slide. Stacked pilots share the same danger.
function airstrike(s,team,dt,sound){
 if(team.length===1&&s.stage===0)return
 s.laneClock-=dt
 if(s.laneClock<=0){
  const live=team.filter(p=>p.hp)
  const count=Math.min(live.length,Math.max(1,team.length-1))
  for(let i=0;i<count;i++){
   const p=live[(s.laneIndex+i)%live.length]
   if(!s.lanes.some(l=>Math.abs(l.x-p.x)<36))s.lanes.push({x:p.x,t:1.55})
  }
  s.laneIndex++;s.laneClock=(team.length>2?6.2:8.6)-s.stage*.59
  sound('warning')
 }
 for(const lane of s.lanes){
  if(lane.t>0&&lane.t<=dt)sound('beam')
  lane.t-=dt
  if(lane.t<=0)for(const p of team){
   if(!p.hp||Math.abs(p.x-lane.x)>23||lane.hit?.includes(p.pilot))continue
   lane.hit??=[];lane.hit.push(p.pilot)
   // A sustained strike burns through brief post-hit immunity. Armor still protects.
   p.shield=0;hurt(p,sound,s)
  }
 }
 s.lanes=s.lanes.filter(l=>l.t>-.9)
}
export function flightStep(s,dt,keys=new Set(),sound=()=>{}){
 if(s.status!=='play')return
 s.shake=Math.max(0,s.shake-dt)
 advanceWaves(s,dt,sound)
 s.time+=dt;s.burst=Math.max(0,s.burst-dt)
 const world=s,team=pilots(world)
 airstrike(s,team,dt,sound)
 for(const s of team){
 if(!s.hp)continue
 if(s!==world){s.time=world.time;s.gear=world.gear;s.rank=world.rank;s.enemies=world.enemies}
 const before=s.shots.length,fired=s.fired
 s.reload=Math.max(0,s.reload-dt)
 s.shield-=dt;s.gun-=dt
 const key=(a,b)=>Number(keys.has(a)||keys.has(b))
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
 s.tx=clamp(s.tx+(key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'))*335*dt,20,380)
 s.ty=clamp(s.ty+(key('ArrowDown','KeyS')-key('ArrowUp','KeyW'))*335*dt,80,676)
 const dx=s.tx-s.x,blend=1-Math.exp(-26*dt)
 s.bank+=(clamp(dx*.032,-.85,.85)-s.bank)*(1-Math.exp(-11*dt))
 s.x+=dx*blend;s.y+=(s.ty-s.y)*blend
 if(s.gun<=0){s.gun=.135;volley(s);sound('gun')}
 if(s.gear[1]&&s.laserClock<=dt)sound('laser')
 equipment(s,dt)
 if(s.fireMissiles){launchMissiles(s,sound);s.fireMissiles=false}
 for(let i=before;i<s.shots.length;i++)s.shots[i].owner=s.pilot
 if(s!==world){world.shots.push(...s.shots);s.shots=[];world.fired+=s.fired-fired}
 }
 for(const e of s.enemies){
  e.age+=dt;e.gun-=dt
  if(e.unit)moveUnit(e,s,dt)
  else moveEnemy(e,s,dt)
  if(!e.hidden&&e.gun<=0&&e.y>0&&!(e.group&&e.y>405)&&(!e.ship||!s.high)&&team.some(p=>p.hp&&e.y<p.y+30)){
   if(e.unit)fireUnit(s,e)
   else {fireAt(s,e);e.gun=e.kind===3?([1.3,1.15,.86][e.phase??0]-.06*s.stage-.055*s.wing.length):(e.ship?(s.stage===0&&!s.wing.length?2.35:1.85):2.3)-.13*s.stage-.10*s.wing.length}
   if(e.group)e.gun+=.85+.15*s.wing.length
  }
  if(!e.ship&&!e.ground&&!e.hidden)for(const p of team){
   if(!p.hp||Math.hypot(p.x-e.x,p.y-e.y)>=(e.rx??[19,19,29,57][e.kind]))continue
   hurt(p,sound,s)
   if(e.unit==='ram'){e.hp=0;scatter(s,e.x,e.y,'#ff7034',14);break}
  }
 }
 for(const b of s.shots){
  if(b.dead)continue
  if(b.split>0){
   b.split-=dt
   if(b.mine&&b.split<.8)b.vx=b.vy=0
   if(b.split<=0){
    b.dead=true
    if(b.flak){
     scatter(s,b.x,b.y,'#ffb867',16)
     for(let i=0;i<7;i++)s.sparks.push({x:b.x,y:b.y,vx:38*Math.cos(i*2.4),vy:38*Math.sin(i*2.4),smoke:true,t:.7})
    }
    const count=b.mine||b.flak?7:3
    for(let i=0;i<count;i++){
     const angle=b.mine||b.flak?i*Math.PI*2/count:Math.PI/2+(i-1)*.58
     s.shots.push({x:b.x,y:b.y,hostile:true,ground:b.ground,vx:155*Math.cos(angle),vy:155*Math.sin(angle)})
    }
    continue
   }
  }
  if(b.weave){b.weave+=dt*6;b.x+=dt*82*Math.sin(b.weave)}
  if(b.tracking>0){
   b.tracking-=dt
   const target=team[b.lock]?.hp?team[b.lock]:team.find(p=>p.hp)||s
   const aim=Math.atan2(target.y-b.y,target.x-b.x)
   b.vx+=(155*Math.cos(aim)-b.vx)*dt*1.8;b.vy+=(155*Math.sin(aim)-b.vy)*dt*1.8
  }
  if(b.missile){if(!b.trail)b.trail=[];b.trail.unshift([b.x,b.y]);if(b.trail.length>12)b.trail.pop();guide(s,b,dt);if(b.dead)continue}
  b.x+=b.vx*dt;b.y+=b.vy*dt
  if(b.hostile){
   let target,closest=Infinity
   for(const p of team)if(p.hp){
    const d=(p.x-b.x)**2+(p.y-b.y)**2
    if(d<closest){target=p;closest=d}
   }
   if(!target)continue
   const d=Math.hypot(target.x-b.x,target.y-b.y)
   if(d<10){b.dead=true;hurt(target,sound,s)}
   else if(d<29&&!b.grazed&&target.shield<=0){b.grazed=true;s.charge+=12;s.score+=25}
   continue
  }
  const e=s.enemies.find(e=>!e.hidden&&e.hp>0&&!b.pierced?.has(e)&&Math.abs(e.x-b.x)<(e.rx??[15,15,26,66,14,24][e.kind])&&Math.abs(e.y-b.y)<(e.ry??[17,17,23,33,26,44][e.kind]))
  if(!e)continue
  if(!b.pierced?.size)s.hits++
  if(b.laser)b.pierced.add(e)
  b.dead=!b.laser||b.pierced.size>=s.gear[1]+1
  const damage=b.missile?6:b.laser?2+s.gear[1]:1
  if(e.parts)damageBoss(s,e,b,damage/(1+s.stage*.18+s.wing.length*.12),sound)
  else e.hp=Math.max(0,e.hp-damage)
  e.flash=.07
  if(b.missile)scatter(s,b.x,b.y,'#ffc547',14)
  scatter(s,b.x,b.y,'#fff8c6',3)
  if(!e.hp){
   if(e.unit==='radar'){
    for(const a of s.enemies)if(a.network===e.network)a.disabled=true
   }
   s.kills++;s.combo=s.time-s.lastKill<2.6?s.combo+1:1;s.lastKill=s.time
   s.bestCombo=Math.max(s.bestCombo,s.combo)
   s.score+=[100,150,450,3000,275,750][e.kind]+25*(s.combo-1);s.charge+=3
   scatter(s,e.x,e.y,'#ff9b35',e.kind===3?90:24);sound(e.kind===3?'boss':'kill')
   if(e.kind===3&&team.some(p=>p.hp)){s.status='won';s.wreck={x:e.x,y:e.y}}
   else rewardGroup(s,e)
  }
 }
 if(s.charge>=100+s.wing.length*35){
  s.charge=0;s.burst=.55;for(const p of team)p.shield=Math.max(1,p.shield)
  for(const b of s.shots)if(b.hostile)b.dead=true
  sound('pulse')
 }
 for(const e of s.enemies)e.flash=Math.max(0,(e.flash||0)-dt)
 s.enemies=s.enemies.filter(e=>e.hp>0&&e.y<776)
 s.shots=s.shots.filter(b=>!b.dead&&b.x>-20&&b.x<420&&b.y>-30&&b.y<740)
 s.drops=s.drops.filter(p=>{
  p.y+=dt*107
  const collector=team.find(a=>a.hp&&Math.hypot(p.x-a.x,p.y-a.y)<32)
  if(collector){
   if(p.heal)collector.hp=Math.min(5,collector.hp+1)
   else{
    const slot=p.slot??0
    s.gear[slot]=Math.min(5,s.gear[slot]+1);s.rank=s.gear[0]
    if(slot===4)for(const a of team)a.barrier=Math.min(3,a.barrier+1)
   }
   s.score+=125;sound('power');return false
  }
  return p.y<740
 })
 s.sparks=s.sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;return (p.t-=dt)>0})
}
// Each face stores 3D points across the wing, along the fuselage and above the wing.
const hull=[
 [0,[0,-32,1],[-6,14,1],[0,22,8]],
 [1,[0,-32,1],[0,22,8],[6,14,1]],
 [2,[0,-20,5],[-4,1,8],[0,5,10],[4,1,8]],
 [3,[-5,12,2],[5,12,2],[4,23,1],[-4,23,1]]
]
for(const d of [-1,1]){
 hull.unshift([1,[d*4,-12,1],[d*32,13,0],[d*5,9,2]],
  [0,[d*5,9,2],[d*32,13,0],[d*24,17,0],[d*6,14,1]],
  [3,[d*25,7,0],[d*32,13,0],[d*24,17,0]],
  [1,[d*3,13,2],[d*16,24,1],[d*5,22,3]])
 hull.push([3,[d*5,10,3],[d*9,20,11],[d*4,20,2]])
}
function polygon(c,color,pts){
 c.fillStyle=color;c.beginPath()
 pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
}
function jet(c,x,y,size,bank,enemy=false,flash=false){
 const palette=enemy?['#ff744e','#982335','#211934','#ffd492']:['#f5fcff','#93b7db','#0b304e','#ff783c']
 c.save();c.translate(x,y);c.scale(size,size)
 if(enemy)c.rotate(Math.PI)
 for(const shadow of [true,false])for(const [ink,...face] of hull){
  const pts=face.map(([u,v,w])=>{
   const px=u*Math.cos(bank)-w*Math.sin(bank),z=w*Math.cos(bank)+u*Math.sin(bank)
   const scale=170/(170-z)
   return [px*scale+(shadow?7:0),v*scale+(shadow?12:0)]
  })
  polygon(c,shadow?'#092b4844':flash?'#fff':palette[ink],pts)
 }
 polygon(c,enemy?'#ffaa4a':'#68faff',[[-3,23],[3,23],[0,36]])
 c.restore()
}
function disc(c,x,y,r,color){
 c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill()
}
const waterColors=[
 ['#073665','#0b719b','#10a3b8'],['#07172d','#224164','#385877'],
 ['#134573','#347891','#6fbcc7'],['#271a33','#602f40','#b74530'],['#050b25','#0d1a3e','#2d1d54']
]
function ocean(c,t,stage=0){
 const grad=c.createLinearGradient(0,0,350,720)
 waterColors[stage].forEach((color,i)=>grad.addColorStop(i*.5,color))
 c.fillStyle=grad;c.fillRect(0,0,400,720)
 // Scrolling wave crests pick up a moving column of sunlight.
 for(let i=0;i<290;i++){
  const y=(i*83+t*68)%720,x=(i*107+Math.sin(i+t*1.6)*15)%410
  const crest=Math.sin(y*.086+t*2)+Math.cos(y*.035-t)
  const bloom=Math.max(0,1-Math.abs(x-246-crest*27)/94)
  c.globalAlpha=.08+bloom*.45*(.55+.45*Math.sin(t*3+i))
  c.fillStyle=stage===3?'#ffad55':stage===4?'#8b84ff':'#ddffff'
  c.fillRect(x,y,4+i%16+bloom*15,1.2+bloom)
 }
 c.globalAlpha=1
 if(stage===4){
  for(let i=0;i<48;i++){
   const x=i%2?302+i%7*15:i%7*15,y=(i*113+t*84)%880-100
   const color=i%3?'#45f0fa':'#f956d6'
   c.fillStyle='#06081c';c.fillRect(x-6,y+6,35,64)
   c.fillStyle='#233165';c.fillRect(x,y,26,53)
   c.fillStyle='#121b42';c.fillRect(x+2,y+2,22,47)
   c.fillStyle=color;c.fillRect(x,y,26,2)
   for(let j=0;j<5;j++)c.fillRect(x+4,y+9+j*8,6+i%9,2)
  }
 }else for(let i=0;i<7;i++){
  const x=i%2?390-i*4:i*6,y=(i*265+t*68)%1080-180
  if(y<-145||y>865)continue
  const shore=stage===2?['#6ad9ff44','#a7efff','#d8ffff','#67aace','#aad8f8','#f7ffff']:
   stage===3?['#ffc04733','#ff792a','#92332e','#25182b','#4e3042','#ff6526']:
   ['#22c9cd55','#55e4cfaa','#dbf7d1','#efd495','#358b67','#215755']
  const contour=Array.from({length:24},(_,k)=>{
   const a=k*Math.PI/12,r=64+16*Math.sin(3*a+i)+9*Math.cos(7*a)
   return [r*Math.cos(a),r*Math.sin(a)*1.38]
  })
  ;[1.55,1.25,1.07,1,.88,.67].forEach((scale,j)=>polygon(c,shore[j],contour.map(([u,v])=>[x+scale*u,y+scale*v])))
  if(stage<2)for(let j=0;j<10;j++){
   const u=x+Math.cos(j*7)*30,v=y+Math.sin(j*5)*43
   disc(c,u+4,v+4,9,'#103c4a');disc(c,u,v,10,'#419a65');disc(c,u-2,v-3,6,'#83c775')
  }
  if(stage===3){disc(c,x,y,26,'#ffd45c');disc(c,x,y,21,'#f54317')}
  if(stage===2)polygon(c,'#78b6e3',[[x-42,y+38],[x,y-48],[x+8,y+24]])
 }
 clouds(c,t,false)
}
function clouds(c,t,high){
 for(let i=0;i<(high?3:6);i++){
  const x=(i*173+(high?121:40))%420,y=(i*221+t*(high?218:122))%1050-145
  for(let j=0;j<6;j++)disc(c,x+Math.sin(j*2)*55,y+Math.cos(j*4)*24,20+j*3,high?'#ffffff0d':'#ffffff17')
 }
}
function atmosphere(c,s){
 clouds(c,s.time,true)
 const into=s.time-(s.legStart||0)
 if(s.leg&&into<1.7){
  for(let i=0;i<12;i++)disc(c,i*39-10,into*610-140+Math.sin(i*5)*37,76,'#def3ff39')
 }
 if(s.stage===1){
  c.fillStyle='#b5ecffaa'
  for(let i=0;i<95;i++){
   const x=(i*79+s.time*150)%405,y=(i*171+610*s.time)%742
   polygon(c,'#b5ecff74',[[x,y],[x+1,y],[x-5,y-19]])
  }
  if(s.time%7.4<.14){c.fillStyle='#b7daff40';c.fillRect(0,0,400,720)}
 }
 if(s.stage===3)for(let i=0;i<45;i++)disc(c,(i*47+Math.sin(i+s.time)*20)%400,720-(s.time*84+i*73)%720,1.5,'#ff9e50')
}
function targets(c,b){
 if(!b.parts)return
 if(b.cover>0){
  c.beginPath();c.ellipse(b.x,b.y,83,48,0,0,Math.PI*2)
  c.fillStyle='#66e9ff3d';c.fill();c.strokeStyle='#a6ffff';c.lineWidth=2;c.stroke()
 }
 for(const p of b.parts){
  const x=b.x+p.dx,y=b.y+(p.phase===1?14:0),active=b.phase===p.phase&&p.hp>0
  disc(c,x,y,12,'#091326')
  if(!p.hp){disc(c,x,y,8,'#542b27');continue}
  disc(c,x,y,9,active?'#ff572e':'#55607a')
  if(active){
   disc(c,x,y,5,b.gun<.3?'#fff':'#ffda61')
   c.strokeStyle='#fff1a3';c.lineWidth=2;c.beginPath();c.arc(x,y,13,-Math.PI/2,2*Math.PI*p.hp/p.max-Math.PI/2);c.stroke()
  }
 }
}
function landTerrain(c,s){
 const ice=s.stage===2
 c.fillStyle=ice?'#97bdce':'#633f45';c.fillRect(0,0,400,720)
 for(let i=0;i<22;i++){
  const x=i*97%420,y=(s.time*64+i*157)%940-110
  polygon(c,ice?'#cee5ec':'#392f40',[[x-55,y+52],[x-32,y-23],[x+18,y-58],[x+64,y+34]])
  polygon(c,ice?'#658dac':'#ac5043',[[x-55,y+52],[x+18,y-58],[x+2,y+30]])
  polygon(c,ice?'#efffff':'#ff883a',[[x-31,y+20],[x+18,y-58],[x+34,y-25],[x+9,y-35]])
 }
 for(const x of [90,200,310]){
  c.fillStyle='#17243555';c.fillRect(x-28,0,56,720)
  c.fillStyle=ice?'#586e81':'#433744';c.fillRect(x-23,0,46,720)
  c.fillStyle='#ffe5ac83'
  for(let i=0;i<17;i++)c.fillRect(x-1,(s.time*64+i*46)%782-30,2,21)
 }
}
function skyTerrain(c,s){
 if(s.land)return landTerrain(c,s)
 const t=s.time,stage=s.stage
 if(!s.high){
  ocean(c,t,stage)
  if(stage===4&&s.leg===2){
   // Neon Harbor docks enter from above as the squad descends.
   for(const side of [-1,1])for(let i=0;i<5;i++){
    const distance=(t-s.legStart)*68-i*190
    if(distance<0)continue
    const x=side===1?343:0,y=distance%950-130
    c.fillStyle='#0b2c42';c.fillRect(x,y,57,98)
    c.fillStyle='#62307b'
    c.fillRect(x+3,y+3,51,90)
    for(let j=0;j<3;j++){
     c.fillStyle='#172f43';c.fillRect(x+8,y+8+27*j,42,21)
     c.fillStyle='#ffbf47';c.fillRect(x+12,y+12+27*j,5,4)
    }
   }
  }
 }else{
  const sky=c.createLinearGradient(0,0,240,720)
  sky.addColorStop(0,['#2365a5','#171d44','#266779','#502044','#180f3d'][stage])
  sky.addColorStop(1,['#82d7ef','#596e9e','#7ddaca','#ff985d','#91449a'][stage])
  c.fillStyle=sky;c.fillRect(0,0,400,720)
  for(let i=0;i<13;i++){
   const x=(i*157)%480-40,y=(t*54+i*197)%1080-170
   for(let j=0;j<7;j++){
    const u=x+Math.cos(j*5)*62,v=y+Math.sin(j*2)*26
    disc(c,u,v+15,44,'#15295110')
    disc(c,u,v,42,stage===1?'#a1b3da39':'#ecfcff33')
   }
  }
  if(s.leg===3){
   // Contrails and distant peaks frame the final approach.
   for(let i=0;i<9;i++){
    const x=i%2?398:2,y=(t*105+i*183)%1120-200,side=i%2?-1:1
    polygon(c,'#152b534a',[[x,y-85],[x+side*82,y],[x,y+150]])
    polygon(c,'#ffffff4d',[[x,y-85],[x+side*82,y],[x+side*26,y+16]])
    polygon(c,'#ecfaffaa',[[x+side*56,y-27],[x+side*82,y],[x+side*39,y+11]])
   }
  }
  if(stage===2||stage===4)for(let i=0;i<42;i++){
   const x=i*10,y=180+Math.sin(i*.21+t*.4)*46
   c.fillStyle=stage===2?'#62ffdb33':'#ff54d433';c.fillRect(x,y,10,65)
  }
 }
}
function vessel(c,e){
 const heavy=e.kind===5
 c.save();c.translate(e.x,e.y)
 if(e.style==='submarine'){
  if(e.hidden)c.globalAlpha=.32
  c.beginPath();c.ellipse(0,0,13,36,0,0,Math.PI*2);c.fillStyle=e.flash?'white':'#10283c';c.fill()
  c.fillStyle='#607e89';c.fillRect(-5,-26,10,47);c.fillRect(-17,-24,34,6)
  disc(c,0,0,8,'#20303f');disc(c,0,0,4,e.hidden?'#67ffff':'#ff6231')
  c.restore();return
 }
 if(e.style==='frigate')c.scale(.8,.8)
 else if(e.style==='cruiser')c.scale(1.18,1.13)
 else if(!heavy)c.scale(.62,.62)
 for(const d of [-1,1]){
  polygon(c,'#cdffff86',[[0,37],[d*18,10],[d*34,-70],[d*13,-26]])
 }
 polygon(c,'#051d30',[[-21,-42],[21,-42],[23,15],[0,47],[-23,15]])
 polygon(c,e.flash?'white':e.style==='frigate'?'#51b6bc':e.style==='cruiser'?'#c2af81':heavy?'#7c92a6':'#d16649',[[-17,-38],[17,-38],[18,14],[0,40],[-18,14]])
 c.fillStyle='#223c53';c.fillRect(-13,-22,26,27)
 c.fillStyle='#afc5cd';c.fillRect(-10,-19,20,11)
 c.fillStyle='#ff4c30';c.fillRect(-9,-15,18,4)
 for(const y of e.style==='cruiser'?[19,0,-28]:heavy?[15,-29]:[15]){
  disc(c,0,y,9,'#0b2334');disc(c,0,y,6,e.gun<.42?'#ffdd65':'#ff5b48')
  c.fillStyle='#112334';c.fillRect(-2,y+3,4,13)
 }
 c.restore()
}
const silhouettes=sorties.map((_,i)=>bossPlates(i))
function drawUnit(c,e){
 const u=e.unit,t=e.age,ink='#172136',metal=e.flash?'#fff':'#bbc9dc',hot=e.disabled?'#536271':e.flash?'#fff':'#ff5032'
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 c.save();c.translate(e.x,e.y)
 if(e.hidden)c.globalAlpha=.12
 if(e.ground){
  if(u==='depot'){
   box(-19,-21,38,47,ink);box(-17,-20,34,36,metal)
   for(let j=-13;j<15;j+=6)box(j,-18,3,32,'#747f8b')
   box(-11,-7,22,12,hot);box(-12,17,24,6,'#ffc458')
   c.restore();return
  }
  if(u==='tank'||u==='jeep'){
   const jeep=u==='jeep'
   if(jeep)c.scale(.78,.85)
   for(const d of [-1,1]){
    box(d*13-4,-17,8,jeep?11:36,ink);box(d*13-4,8,8,11,ink)
    if(!jeep)for(let i=-16;i<17;i+=5)box(d*13-3,i,6,2,metal)
   }
   box(-11,-18,22,36,jeep?'#cca354':'#586342');box(-9,11,18,5,hot)
   if(jeep){box(-9,0,18,8,ink);box(-8,-15,16,10,metal)}
   else{c.rotate(e.bearing);disc(c,0,0,10,ink);disc(c,0,0,8,'#919b71');box(-3,2,6,23,ink);box(-1,2,2,20,metal)}
   c.restore();return
  }
  if(u==='train'){
   box(-410,-14,820,29,'#364650')
   for(let x=-420+(e.x%16);x<420;x+=16)box(x,-11,5,22,'#72584c')
   for(const d of [-1,1])box(-410,d*8,820,3,metal)
   for(const x of [-34,0,34]){
    box(x-16,-17,32,34,ink);box(x-14,-14,28,25,metal)
    for(let j=-9;j<=9;j+=6)box(x+j,-10,3,17,'#5d6477')
   }
  }else if(u==='fort'){
   box(-54,-32,108,74,ink);box(-50,-32,100,58,'#637898')
   for(let i=-48;i<50;i+=9)box(i,30,5,5,'#ffb347')
   for(const x of [-35,35]){box(x-11,-21,22,40,ink);box(x-7,-18,14,34,hot)}
  }else if(!e.inland){
   disc(c,0,0,31,'#99ffed88');disc(c,0,0,27,'#f4cd80');disc(c,0,0,23,'#3e7761')
  }
  disc(c,0,0,18,ink);disc(c,0,-2,15,metal)
  if(u==='radar'){
   c.rotate(t*3)
   c.beginPath();c.moveTo(0,0);c.arc(0,0,42,0,.96);c.fillStyle='#58ffe884';c.fill()
   box(0,-1,41,2,'#aafff8');disc(c,0,0,10,'#0a465a');disc(c,0,0,5,'#81ffdf')
  }else{
   c.rotate(e.disabled?0:e.bearing)
   for(const d of [-1,1]){
    box(d*6-4,0,8,24,ink);box(d*6-2,4,4,17,metal)
    if(u!=='flak')box(d*6-3,19,6,6,hot)
   }
   disc(c,0,0,10,'#384864');disc(c,0,0,5,hot)
  }
 }else if(u==='heli'){
  if(e.mini)c.scale(1.32,1.32)
  box(-3,-32,6,36,ink);box(-10,-31,20,4,hot);box(-20,-4,40,7,metal)
  for(const d of [-1,1]){box(d*16-4,-7,8,16,ink);box(d*16-3,3,6,6,hot)}
  polygon(c,ink,[[-9,-13],[9,-13],[12,8],[5,20],[-5,20],[-12,8]])
  polygon(c,hot,[[-9,6],[0,2],[9,6],[5,16],[-5,16]])
  c.rotate(t*24);disc(c,0,0,30,'#e5ffff24')
  for(let j=0;j<4;j++){c.rotate(Math.PI/2);box(2,-2,29,4,'#263548cc');box(25,-2,6,4,'#ffe798')}
  disc(c,0,0,4,metal)
 }else if(u==='drone'||u==='ram'){
  for(const d of [-1,1]){disc(c,8*d,0,6,ink);disc(c,8*d,0,4,u==='ram'?'#ff603c':'#ee95ff')}
  polygon(c,metal,[[-10,-6],[0,-2],[10,-6],[0,12]])
  disc(c,0,2,4,ink);disc(c,0,2,2,hot)
 }else{
  c.scale(e.rx/18,e.ry/20)
  const wing=u==='dart'?-16:u==='stealth'?-10:6
  const paint=({dart:'#f46929',stealth:'#534579',ace:'#b21e52',bomber:'#7a8491',hive:'#803b9b'})[u]
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   polygon(c,ink,[[0,22],[21,wing],[18,-14],[6,-10],[0,-19]])
   polygon(c,e.flash?'white':paint,[[0,18],[19,wing],[17,-11],[0,-6]])
   polygon(c,metal,[[0,18],[18,wing],[6,4],[3,-12]])
   if(u==='hive'||u==='bomber'){box(9,-14,8,23,ink);for(let i=-10;i<8;i+=6)box(10,i,6,3,u==='hive'?'#fa88ff':hot)}
   else box(4,-18,4,9,'#ffae4d')
   c.restore()
  }
  disc(c,0,2,6,ink);disc(c,0,3,4,hot);disc(c,-1,4,1.6,'#fff')
 }
 c.restore()
}
let renderModels
function drawFlight(c,s){
 c.setTransform(2,0,0,2,0,0)
 const shake=s.shake*13
 c.translate( shake*Math.sin(s.time*159),shake*Math.cos(s.time*109))
 skyTerrain(c,s)
 for(const e of s.enemies)if(e.ship)vessel(c,e)
 for(const lane of s.lanes){
  const armed=lane.t<=0
  if(armed){c.fillStyle='#ff4819cc';c.fillRect(lane.x-23,0,46,720)}
  c.fillStyle=armed?'#fffccc':'#ff9487'
  for(const side of [-1,1])for(let y=0;y<720;y+=24)c.fillRect(lane.x+side*22,y,2,armed?24:12)
  if(armed)c.fillRect(lane.x-10,0,20,720)
  else{
   c.fillStyle='#ff374f';c.fillRect(lane.x-21,80,42,22)
   c.fillStyle='#fff';c.font='900 12px system-ui';c.textAlign='center';c.fillText(lane.t.toFixed(1),lane.x,96)
   for(let y=120;y<720;y+=68)polygon(c,'#ffa28d',[[lane.x-8,y],[lane.x+8,y],[lane.x,y+9]])
  }
 }
 for(const a of [...s.enemies,...pilots(s).filter(p=>p.hp)]){
  if(a.ship||a.ground||a.hidden)continue
  const r=a.kind===3?64:a===s?24:16
  c.beginPath();c.ellipse(a.x+9,a.y+18,r,r*.45,0,0,Math.PI*2);c.fillStyle='#02182c4d';c.fill()
 }
 if(s.hp)for(const d of [-1,1]){
  const x=s.x+7*d,y=s.y+20
  polygon(c,'#6ffaff66',[[x-4,y],[x+4,y],[x,y+20+Math.sin(s.time*55)*5]])
  polygon(c,'#dfffff',[[x-2,y],[x+2,y],[x,y+12]])
 }
 if(s.hp)for(const d of [-1,1])polygon(c,'#c3faff66',[[s.x+d*20,s.y+11],[s.x+d*23,s.y+12],[s.x+d*30-s.bank*36,s.y+106]])
 for(const p of s.drops){
  disc(c,p.x,p.y,15,'#052844');disc(c,p.x,p.y,12,p.heal?'#65ffae':accents[p.slot??0])
  c.fillStyle='#102d47';c.font='bold 19px sans-serif';c.textAlign='center';c.fillText(p.heal?'+':['↑','ϟ','M','✦','⬡'][p.slot??0],p.x,p.y+6)
 }
 for(const e of s.enemies)if(e.unit)drawUnit(c,e)
 const modeled=renderModels?.(c,s)
 if(!modeled)for(const e of s.enemies){
  if(e.ship||e.unit)continue
  if(e.kind===3){
   c.save();c.translate(e.x,e.y)
   for(const {color,pts} of silhouettes[s.stage])polygon(c,e.flash?'white':'#'+color.toString(16).padStart(6,'0'),pts)
   c.restore()
  }else jet(c,e.x,e.y,[.58,.68,1.02][e.kind],Math.cos(e.age*1.5)*.48,true,e.flash)
 }
 if(!modeled&&s.hp)jet(c,s.x,s.y,1,s.bank)
 if(!modeled)for(const p of s.wing)if(p.hp)jet(c,p.x,p.y,.82,p.bank)
 if(s.wing.length)for(const p of pilots(s))if(p.hp){
  c.fillStyle='#08142ecc';c.fillRect(p.x-18,p.y+26,36,14)
  c.fillStyle=['#ffdd68','#82ffdb','#ffa8f8','#ace3ff'][p.pilot];c.textAlign='center';c.font='900 11px system-ui'
  c.fillText(p===s?'YOU':'P'+(p.pilot+1),p.x,p.y+37)
 }
 for(const e of s.enemies){
  if(e.kind===3)targets(c,e)
  if(e.style==='X')for(const d of [-1,1]){
   polygon(c,'#85f8ffad',[[e.x+d*12,e.y-4],[e.x+d*17,e.y-6],[e.x+d*24,e.y-34]])
  }
  if(e.style==='H')for(const d of [-1,1]){
   const x=e.x+d*22
   disc(c,x,e.y,10,'#251736');disc(c,x,e.y,7,e.gun<.45?'#fff':'#ed85ff')
   disc(c,x,e.y,4,'#5d286a')
  }
 }
 if(s.hp)for(const d of drones(s)){
  disc(c,d.x,d.y,7,'#0b203c');disc(c,d.x,d.y,4,'#67fbff')
 }
 atmosphere(c,s)
 for(const b of s.shots)if(!b.hostile){
  if(s.wing.length&&b.owner!==s.pilot){disc(c,b.x,b.y,1.6,'#c4ffef8a');continue}
  if(b.laser){
   c.fillStyle='#ff70e895';c.fillRect(b.x-4,b.y,8,55);c.fillStyle='#fff';c.fillRect(b.x-1,b.y,2,55);continue
  }
  if(b.missile){
   b.trail?.forEach(([x,y],i)=>disc(c,x,y,1+i*.26,'#efffff42'))
   c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2)
   polygon(c,'#ff942b99',[[-4,5],[4,5],[0,38]])
   polygon(c,'#ffda5a',[[-5,9],[0,-10],[5,9],[0,6]])
   disc(c,0,4,2.6,'#fff');c.restore();continue
  }
  c.fillStyle='#72ffff7d';c.fillRect(b.x-2,b.y,4,20)
  c.fillStyle='#fff';c.fillRect(b.x-1,b.y,2,13)
 }
 if(s.barrier>0){
  c.strokeStyle='#61ffa1';c.lineWidth=3;c.beginPath();c.arc(s.x,s.y,32,0,Math.PI*2);c.stroke()
 }
 if(s.shield>0||s.burst>0){
  c.strokeStyle='#99ffff';c.lineWidth=2;c.beginPath();c.arc(s.x,s.y,s.burst?35+680*(1-s.burst/.55):35,0,Math.PI*2);c.stroke()
 }
 if(s.hp)disc(c,s.x,s.y,3,'#afffff')
 for(const b of s.shots)if(b.hostile){
  if(b.split>0){
   disc(c,b.x,b.y,12,b.mine?'#ff9c19':'#79eaff')
   disc(c,b.x,b.y,7,'#271837')
   disc(c,b.x,b.y,3+2*Math.sin(22*b.split),'#fff')
   continue
  }
  if(b.rocket){
   c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx))
   polygon(c,'#ff9732',[[-20,0],[-4,-4],[-4,4]]);c.restore()
  }
  if(b.naval)disc(c,b.x,b.y,9,'#ffe081')
  disc(c,b.x,b.y,7,'#a7194c');disc(c,b.x,b.y,5,'#ff6342');disc(c,b.x,b.y,3,'#fff69b')
 }
 for(const p of s.sparks){
  if(p.smoke)disc(c,p.x,p.y,22-p.t*20,'#342d4055')
  else if(p.debris){
   c.save();c.translate(p.x,p.y);c.rotate(p.t*16);c.fillStyle='#2d3140';c.fillRect(-4,-2,8,5)
   c.fillStyle='#ffcf78';c.fillRect(-4,-2,8,1);c.restore()
  }else disc(c,p.x,p.y,p.t*10,p.color)
 }
 c.textAlign='center';c.font='bold 12px system-ui';c.fillStyle='#fff'
 if(s.barrier>0){
  c.fillStyle='#123947';c.fillRect(9,61,86,20);c.fillStyle='#88ffbc';c.fillText('SHIELD ×'+s.barrier,52,76)
 }
 if(s.mid){
  const hp=s.enemies.reduce((n,e)=>n+(e.mini?e.hp:0),0)
  c.fillStyle='#101a35';c.fillRect(106,67,188,20)
  c.fillStyle='#ff7846';c.fillRect(106,63,188*hp/s.midMax,4)
  c.fillStyle='#fff';c.fillText(midNames[s.stage].toUpperCase(),200,81)
 }
 c.fillStyle='#fff'
 const boss=s.enemies.find(e=>e.kind===3)
 if(boss){
  c.fillStyle='#051726cc';c.fillRect(50,72,300,19);c.fillStyle='#fff'
  c.fillText(sorties[s.stage][1].toUpperCase()+'  /  '+(boss.cover>0?'SHIELD '+Math.ceil(boss.cover)+'s':['TURRETS','LAUNCHERS','REACTOR'][boss.phase??0]),200,86)
  c.fillStyle='#152838';c.fillRect(50,66,300,6);c.fillStyle='#ff6543';c.fillRect(50,66,300*boss.hp/boss.max,6)
 }
}
export function mountFlight(doc,launchTank,getContext){
 const by=id=>doc.getElementById(id)
 const hangar=by('hangar'),flight=by('flight'),tank=by('tank'),field=by('airfield')
 const c=field.getContext('2d'),keys=new Set(),mix=flightAudio(getContext)
 const sound=mix.fx
 let s=flightState(),page='games',last=0,drag=null,loop=0,session=null,stream,controller,linkTimer,seq=0
 let connected=0,lastSend=0,lastX,lastY,held=false,view='ready',generation=0
 function leave(){
  generation++;clearTimeout(linkTimer);controller?.abort();stream?.close()
  session=stream=controller=null;connected=0;held=false
  keys.clear();drag=null;cancelAnimationFrame(loop);mix.stop()
 }
 function show(next){
  leave();page=next
  hangar.hidden=page!=='games';flight.hidden=page!=='flight';tank.hidden=page!=='tank'
  doc.title=page==='games'?'Pocket Arcade':page==='flight'?'Skybreak · Pocket Arcade':'i-Tank · Pocket Arcade'
  if(page==='tank')launchTank()
  if(page==='flight'){
   if(renderModels===undefined){
    try{renderModels=skyRenderer(doc)}catch{renderModels=null}
   }
   s=flightState();panel()
  }
 }
 function record(){
  const key='sky.best.'+s.stage+(session?'.team':'.solo')
  let best=s.score
  try{best=Math.max(+localStorage.getItem(key)||0,best);localStorage.setItem(key,String(best))}catch{}
  return best
 }
 function panel(state=s.status,message=''){
  view=state
  const playing=state==='play',paused=state==='paused',ready=state==='ready',lobby=state==='lobby'
  const result=state==='won'||state==='lost',guest=session?.id>0
  const next=state==='won'&&s.stage<sorties.length-1
  by('brief').hidden=playing;by('airPause').hidden=!playing;by('missiles').hidden=!playing
  by('airTitle').textContent={ready:'SKYBREAK',paused:'PAUSED',won:next?'CLEAR':'VICTORY',lost:'JET DOWN',lobby:session?.code,link:'LINKING',error:'OFFLINE'}[state]||''
  by('sector').textContent=lobby?'SQUADRON  /  ROOM CODE':'0'+(s.stage+1)+'  /  '+sorties[s.stage][0].toUpperCase()
  const t=report(s)
  const summary='Rank '+t.grade+'   ·   '+s.score+' pts   ·   Best '+(result?record():0)+'\n'+s.kills+' destroyed   ·   '+t.accuracy+'% accuracy\n'+s.damage+' hits taken   ·   '+s.bestCombo+'× best combo'
  by('airText').textContent=message||(result?summary+(guest?'\nWaiting for host':''):lobby?connected+' / 4 pilots  ·  '+(guest?'Waiting for host':'Share the code to join'):paused?(session?'Your squad is still flying.':'Flight on hold.'):ready?'Drag or use WASD. Auto-fire targets ships at low altitude and jets above the clouds. Tap Missiles or press Space. Dodge marked lanes before ignition.':'')
  by('takeoff').hidden=!(ready||paused||((result||lobby)&&!guest))
  by('takeoff').disabled=lobby&&connected<2
  by('takeoff').textContent=lobby?'Launch squad':paused?'Resume flight':ready?'Solo flight':next?'Next mission':'Fly again'
  by('airRestart').hidden=!paused||!!session
  by('squad').hidden=!ready;by('airJoin').hidden=!ready
  by('airCode').hidden=!ready
  by('airHelp').hidden=!(ready||lobby||state==='error'||state==='link')
  by('backGames').textContent=session||['link','error'].includes(state)?'Leave squad':'Game selection'
  by('airTrack').textContent='♫ '+scores[s.stage].title
  by('airTrack').hidden=!ready&&!paused&&!result
  by('airLoadout').hidden=!paused&&!result
  by('airLoadout').textContent=systems.map((name,i)=>name+' '+s.gear[i]).join('  ·  ')
  drawFlight(c,s);instruments()
 }
 const launcher=by('missiles')
 function salvo(){
  if(session){if(!held&&s.hp&&s.reload<=0)transmit(true);return}
  if(launchMissiles(s,sound))instruments()
 }
 launcher.onpointerdown=e=>{e.preventDefault();salvo()}
 launcher.onclick=e=>{if(e.detail===0)salvo()}
 function instruments(){
  const label=s.reload>0?Math.ceil(s.reload)+'s':s.enemies.some(lockable)?'MISSILES':'NO LOCK'
  if(by('missileLabel').textContent!==label)by('missileLabel').textContent=label
  launcher.disabled=!s.hp||label!=='MISSILES'
  launcher.style.setProperty?.('--loaded',((1-s.reload/reloadTime)*360)+'deg')
  by('airScore').textContent=String(s.score).padStart(6,'0')
  by('armor').textContent=s.hp?'◆'.repeat(s.hp)+'◇'.repeat(5-s.hp):'SPECTATING'
  by('pulse').textContent='PULSE '+Math.floor(s.charge*100/(100+s.wing.length*35))+'%'
  by('wave').textContent=s.bossActive?sorties[s.stage][1].toUpperCase():((s.high?'HIGH ':s.land?'LAND ':'LOW ')+Math.max(s.wave,1)+' / '+waveCount)
  by('airMusic').textContent=mix.music?'♫ ON':'♫ OFF'
  by('airSound').textContent=mix.sfx?'SFX ON':'SFX OFF'
 }
 function finish(){
  mix.stop();cancelAnimationFrame(loop)
  if(!s.wreck||doc.hidden){panel();return}
  // Let the reactor and then both wings detonate before showing the debrief.
  view='ending';by('missiles').hidden=true;by('airPause').hidden=true
  const start=performance.now()
  let previous=start,part=0
  function ending(now){
   if(page!=='flight'||view!=='ending')return
   const elapsed=(now-start)/1000,dt=Math.min(.05,(now-previous)/1000)
   previous=now
   if(elapsed>=1.05){panel();return}
   if(part<5&&elapsed>=part*.13){
    scatter(s,s.wreck.x+[0,-30,30,-55,55][part++],s.wreck.y,'#ffad3b',36)
   }
   s.shake=Math.max(0,.55-elapsed);s.time+=dt
   s.sparks=s.sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;return (p.t-=dt)>0})
   drawFlight(c,s);loop=requestAnimationFrame(ending)
  }
  loop=requestAnimationFrame(ending)
 }
 function run(){
  cancelAnimationFrame(loop);last=performance.now();panel('play');mix.update(s);loop=requestAnimationFrame(frame)
 }
 function frame(t){
  if(page!=='flight'||held||view!=='play')return
  let dt=Math.max(0,Math.min((t-last)/1000,.08));last=t
  if(session){
   const key=(a,b)=>Number(keys.has(a)||keys.has(b))
   s.tx=Math.max(20,Math.min(380,s.tx+(key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'))*335*dt))
   s.ty=Math.max(80,Math.min(676,s.ty+(key('ArrowDown','KeyS')-key('ArrowUp','KeyW'))*335*dt))
   if(t-lastSend>55&&(s.tx!==lastX||s.ty!==lastY||t-lastSend>1500))transmit(false)
   s.x+=(s.tx-s.x)*(1-Math.exp(-24*dt));s.y+=(s.ty-s.y)*(1-Math.exp(-24*dt))
  }else while(dt>0){const delta=Math.min(dt,1/90);flightStep(s,delta,keys,sound);dt-=delta}
  mix.update(s);drawFlight(c,s);instruments()
  if(s.status==='play')loop=requestAnimationFrame(frame)
  else finish()
 }
 function begin(){
  if(view==='paused'){held=false;s.status='play';run();return}
  if(session){const gen=generation;request('start',auth()).catch(e=>{if(gen===generation)fail(e)});return}
  if(s.status==='won')s=s.stage<4?flightState(s.stage+1,s.gear):flightState()
  else s=flightState(s.stage,s.initial)
  s.status='play';run()
 }
 function pauseFlight(){
  if(page!=='flight'||view!=='play')return
  cancelAnimationFrame(loop);held=true;keys.clear();drag=null;mix.stop()
  if(!session)s.status='paused'
  panel('paused')
 }
 function auth(){return {room:session.code,key:session.key}}
 async function request(path,data,signal){
  const response=await fetch(window.SERVER+'/api/'+path+'?'+new URLSearchParams(data),{method:'POST',signal})
  const body=await response.json()
  if(!response.ok)throw Error(body)
  return body
 }
 function transmit(missiles){
  lastX=s.tx;lastY=s.ty;lastSend=performance.now()
  request('input',{...auth(),x:Math.round(s.tx),y:Math.round(s.ty),m:+missiles,seq:++seq}).catch(()=>{})
 }
 function fail(e){
  leave();s=flightState();panel('error',e.message||'Server unavailable')
 }
 async function join(code){
  leave()
  const gen=generation
  controller=new AbortController()
  linkTimer=setTimeout(()=>fail(Error('Server timed out')),90000)
  panel('link','The server may take a minute to wake up.')
  try{
   const result=await request(code?'join':'create',{room:code,sky:1},controller.signal)
   if(gen!==generation)return
   session=result
   stream=new EventSource(window.SERVER+'/api/events?'+new URLSearchParams(auth()))
   stream.onerror=()=>{if(gen===generation)fail(Error('Connection lost'))}
   stream.onmessage=e=>{
    if(gen!==generation)return
    clearTimeout(linkTimer)
    const {game,count,sounds}=JSON.parse(e.data)
    if(!game){
     if(count!==connected){connected=count;panel('lobby')}
     return
    }
    const fresh=view==='lobby'||game.stage!==s.stage||s.status!==game.status
    if(!fresh&&game.status!=='play')return
    const team=pilots(game),me=team[session.id]
    const prev=s
    s={...game,...me,wing:team.filter(p=>p!==me)}
    s.tx=fresh?s.x:prev.tx;s.ty=fresh?s.y:prev.ty
    if(!fresh&&Math.hypot(s.x-prev.x,s.y-prev.y)<72){s.x=prev.x;s.y=prev.y}
    if(!held)for(const cue of sounds||[])if(s.hp||!['gun','laser'].includes(cue))sound(cue)
    if(fresh){
     held=false;drag=null;keys.clear();lastX=lastY=null
     if(s.status==='play')run()
     else finish()
    }
   }
  }catch(e){if(gen===generation)fail(e)}
 }
 by('squad').onclick=()=>join('')
 by('airJoin').onclick=()=>{
  const code=by('airCode').value.trim().toUpperCase()
  if(/^[0-9A-F]{5}$/.test(code))join(code)
  else by('airText').textContent='Enter the five-character Skybreak room code.'
 }
 by('pickTank').onclick=()=>show('tank')
 by('pickFlight').onclick=()=>show('flight')
 by('airSound').onclick=()=>{mix.toggle('sfx');instruments();sound('power')}
 by('airMusic').onclick=()=>{mix.toggle('music');instruments()}
 by('airPause').onclick=pauseFlight
 by('takeoff').onclick=begin
 by('airRestart').onclick=()=>{held=false;s.status='ready';begin()}
 by('backGames').onclick=()=>show(session||view==='link'||view==='error'?'flight':'games')
 field.onpointerdown=e=>{
  if(view!=='play'||drag)return
  e.preventDefault();field.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,scale:480/field.getBoundingClientRect().width}
 }
 field.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  s.tx=Math.max(20,Math.min(380,s.tx+(e.clientX-drag.x)*drag.scale))
  s.ty=Math.max(80,Math.min(676,s.ty+(e.clientY-drag.y)*drag.scale))
  drag.x=e.clientX;drag.y=e.clientY
 }
 field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
 doc.addEventListener('keydown',e=>{
  if(page!=='flight'||e.repeat||e.target?.tagName==='INPUT')return
  if(e.code==='Space'&&view==='play'){e.preventDefault();salvo()}
  if(e.code==='Escape'){if(view==='paused')begin();else pauseFlight()}
  if(s.status==='play'&&/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();keys.add(e.code)}
 })
 doc.addEventListener('keyup',e=>keys.delete(e.code))
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pauseFlight()})
 window.addEventListener('blur',pauseFlight)
 const preview=by('preview').getContext('2d')
 preview.scale(2,2);ocean(preview,3)
 for(const d of [-1,1]){
  polygon(preview,'#b5f6ff80',[[212+d*34,114],[212+d*42,116],[210+d*52,233]])
  jet(preview,212+d*112,73,.67,d*.37,true)
 }
 jet(preview,212,101,2.23,-.33)
 show(/^#[A-F0-9]{5}$/.test(location.hash)?'tank':'games')
 return {get page(){return page},back:()=>show('games')}
}
