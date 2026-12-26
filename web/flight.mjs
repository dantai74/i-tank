import {flightAudio,scores} from './sky-audio.mjs'
import {skyRenderer} from './sky3d.mjs'
export const sorties=[
 ['Azure Strait','Carrier','Break the coastal patrol.'],
 ['Thunderhead','Tempest','Cut through the storm front.'],
 ['Glacier Run','Icebreaker','Follow the polar convoy.'],
 ['Ember Rift','Caldera','Cross an erupting island chain.'],
 ['Neon Harbor','Eclipse','Free the city after dark.']
]
const systems=['Cannon','Laser','Missile','Drone','Shield']
const accents=['#ffdd67','#ff8cdd','#ff9860','#83faff','#8affb7']
export function report(s){
 const accuracy=Math.round(100*s.hits/Math.max(1,s.fired))
 const points=s.kills*1.55/(1+s.wing.length*.28)+accuracy*.48+Math.min(s.bestCombo,10)*2-s.damage*5/(1+s.wing.length)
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
 if(shield===5&&s.barrier<3&&(s.regen-=dt)<=0){s.barrier++;s.regen=8}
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
 if(s.wing.length>=2&&e.salvo%4===1){
  for(const side of [-1,1]){
   const x=200+side*142
   s.enemies.push({kind:1,x,origin:x,y:8,hp:6+s.stage*2,age:0,gun:.34,salvo:0,flank:true})
  }
 }
 const phase=e.phase
 const pods=activeParts(e)
 for(const p of pods){
  const x=e.x+p.dx,y=e.y+15
  const target=aimPilot(s)
  const aim=Math.atan2(target.y-y,target.x-x)
  const n=phase===0?3:phase===1?2:9+s.stage+s.wing.length
  for(let i=0;i<n;i++){
   const a=(phase===2?Math.PI/2+Math.sin(e.age)*(.22+s.stage*.053):aim)+(i-(n-1)/2)*(phase===2?.28:.22)
   const speed=(phase===1?123:161)+s.stage*9
   // The later bosses vary the shape and rhythm of the reactor barrage.
   if(phase===2&&s.stage===2&&i%4===e.salvo%4)continue
   const course=phase===2&&s.stage===4?a+e.salvo*.44:a
   const velocity=phase===2&&s.stage===3&&i%2?speed*.68:speed
   s.shots.push({x,y,vx:Math.cos(course)*velocity,vy:Math.sin(course)*velocity,
    hostile:true,lock:target.pilot,tracking:phase===1?.84:0,weave:phase===2&&s.stage===1?e.age:0})
  }
 }
}
// Skybreak. Simulation units are portrait pixels; rendering uses a 2x backing store.
export function flightState(stage=0,gear=[1,0,1,0,0]){
 return {stage,lanes:[],laneClock:6,laneIndex:0,wing:[],pilot:0,targetIndex:0,gear:[...gear],initial:[...gear],barrier:Math.min(3,gear[4]),regen:8,laserClock:0,droneClock:0,
  fired:0,hits:0,kills:0,damage:0,combo:0,bestCombo:0,lastKill:-9,shake:0,notice:'',noticeT:0,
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
const lockable=e=>e.hp>0&&e.y>=0&&e.y<710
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
 if(!b.target||!lockable(b.target))b.target=s.enemies.find(lockable)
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
function launchWave(s){
 const n=s.wave++
 if(n===12){
  const parts=bossParts(s.stage,s.wing.length),hp=parts.reduce((total,p)=>total+p.hp,0)
  s.enemies.push({kind:3,x:200,y:-75,hp,max:hp,parts,phase:0,cover:3.3+s.wing.length*.42,age:0,gun:2.35,salvo:0})
  return
 }
 const kind=(n+s.stage)%3,extra=s.wing.length
 const count=[5,4,2][kind]+extra
 const hp=Math.ceil(([2,3,10][kind]+Math.floor(s.stage/2))*(1+.36*extra))
 for(let i=0;i<count;i++){
  const x=kind===1?((n+(extra?i:0))%2?90:310):200+(i-(count-1)/2)*Math.min(kind===2?165:66,305/(count-1))
  s.enemies.push({kind,x,origin:x,y:-38-(kind===1?i*65:Math.abs(i-2)*25),
   hp,age:0,gun:Math.max(.65,1.4+i*.21-.18*extra-.075*s.stage),salvo:0})
 }
}
function fireAt(s,e){
 if(e.parts)return bossFire(s,e)
 const boss=e.kind===3,sweep=boss&&e.salvo++%2===0
 const target=aimPilot(s)
 const aim=sweep?Math.PI/2:Math.atan2(target.y-e.y,target.x-e.x)
 const count=sweep?9:boss||e.kind===2?3:1
 for(let i=0;i<count;i++){
  const a=aim+(i-(count-1)/2)*(sweep?.31:.24),speed=150+s.wave*3
  s.shots.push({x:e.x,y:e.y+8,vx:speed*Math.cos(a),vy:speed*Math.sin(a),hostile:true})
 }
}
function hurt(s,sound,world){
 if(s.shield>0||!s.hp)return
 world.shake=.24;world.combo=0
 if(s.barrier){s.barrier--;s.regen=8;s.shield=1;sound('shield');return}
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
  s.laneIndex++;s.laneClock=(team.length>2?5.4:8)-s.stage*.34
  sound('warning')
 }
 for(const lane of s.lanes){
  lane.t-=dt
  if(lane.t<=0)for(const p of team)if(Math.abs(p.x-lane.x)<23)hurt(p,sound,s)
 }
 s.lanes=s.lanes.filter(l=>l.t>-.32)
}
export function flightStep(s,dt,keys=new Set(),sound=()=>{}){
 if(s.status!=='play')return
 s.shake=Math.max(0,s.shake-dt);s.noticeT-=dt
 if(s.wave<=12&&s.time>=s.wave*5){if(s.wave===12)sound('warning');launchWave(s)}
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
  if(e.kind===3){e.cover=Math.max(0,(e.cover||0)-dt);e.x=200+(84+s.stage*5)*Math.sin(e.age*(.76+s.stage*.07));e.y=Math.min(137,e.y+dt*88)+Math.sin(e.age*2)*s.stage*.08}
  else{
   e.y+=dt*[105,128,67][e.kind]
   e.x=e.flank?200+(e.origin-200)*Math.cos(e.age*.88):e.origin+Math.sin(e.age*(e.kind===1?2:1.4))*[22,64,42][e.kind]
  }
  if(e.gun<=0&&e.y>0&&team.some(p=>p.hp&&e.y<p.y+30)){
   fireAt(s,e);e.gun=e.kind===3?([1.3,1.15,.86][e.phase??0]-.06*s.stage-.055*s.wing.length):2.3-.16*s.stage-.12*s.wing.length
  }
  for(const p of team)if(Math.hypot(p.x-e.x,p.y-e.y)<[19,19,29,57][e.kind])hurt(p,sound,s)
 }
 for(const b of s.shots){
  if(b.dead)continue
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
  const e=s.enemies.find(e=>e.hp>0&&!b.pierced?.has(e)&&Math.abs(e.x-b.x)<[15,15,26,66][e.kind]&&Math.abs(e.y-b.y)<[17,17,23,33][e.kind])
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
   s.kills++;s.combo=s.time-s.lastKill<2.6?s.combo+1:1;s.lastKill=s.time
   s.bestCombo=Math.max(s.bestCombo,s.combo)
   s.score+=[100,150,450,3000][e.kind]+25*(s.combo-1);s.charge+=4
   scatter(s,e.x,e.y,'#ff9b35',e.kind===3?90:24);sound(e.kind===3?'boss':'kill')
   if(e.kind===3&&team.some(p=>p.hp)){s.status='won';s.wreck={x:e.x,y:e.y}}
   else if(s.kills%(3+Math.floor(s.wing.length/2))===1){
    let slot=(Math.floor(s.kills/(3+Math.floor(s.wing.length/2)))+s.stage)%5
    for(let i=0;i<5&&s.gear[slot]>=5;i++)slot=(slot+1)%5
    if(s.gear[slot]<5)s.drops.push({x:e.x,y:e.y,slot})
   }else if(e.kind===2)s.drops.push({x:e.x,y:e.y,heal:true})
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
    s.notice=systems[slot]+'  Lv '+s.gear[slot];s.noticeT=1.45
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
 if(stage<3){
  const x=135+Math.sin(t*.3)*35,y=(t*45)%950-110
  for(const d of [-1,1])polygon(c,'#c8fbff77',[[x,y],[x+d*5,y+20],[x+d*28,y+95]])
  polygon(c,'#415570',[[x,y-32],[x+8,y-14],[x+8,y+25],[x-8,y+25],[x-8,y-14]])
  c.fillStyle='#b4cad7';c.fillRect(x-5,y-8,10,15)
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
let renderModels
function drawFlight(c,s){
 c.setTransform(2,0,0,2,0,0)
 const shake=s.shake*13
 c.translate( shake*Math.sin(s.time*159),shake*Math.cos(s.time*109))
 ocean(c,s.time,s.stage)
 for(const lane of s.lanes){
  const armed=lane.t<=0
  c.fillStyle=armed?'#ff7d3dbb':'#ff39543d';c.fillRect(lane.x-23,0,46,720)
  c.fillStyle=armed?'#fffccc':'#ff9487'
  for(const side of [-1,1])c.fillRect(lane.x+side*22,0,2,720)
  if(armed)c.fillRect(lane.x-5,0,10,720)
  else{
   c.fillStyle='#ff374f';c.fillRect(lane.x-21,80,42,22)
   c.fillStyle='#fff';c.font='900 12px system-ui';c.textAlign='center';c.fillText(lane.t.toFixed(1),lane.x,96)
   for(let y=120;y<720;y+=68)polygon(c,'#ffa28d',[[lane.x-8,y],[lane.x+8,y],[lane.x,y+9]])
  }
 }
 for(const a of [...s.enemies,...pilots(s).filter(p=>p.hp)]){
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
 const modeled=renderModels?.(c,s)
 if(!modeled)for(const e of s.enemies){
  if(e.kind===3){
   c.save();c.translate(e.x,e.y)
   polygon(c,'#0d2235',[[-74,-26],[-42,-36],[42,-36],[74,-26],[63,22],[0,41],[-63,22]])
   for(const d of [-1,1]){
    c.fillStyle=e.flash?'white':'#546580';c.fillRect(d*45-18,-25,36,45)
    c.fillStyle='#e95744';c.fillRect(d*45-18,12,36,7)
    disc(c,d*47,-4,13,'#172537');disc(c,d*47,-4,8,e.gun<.35?'#ffdf60':'#ff613c')
   }
   jet(c,0,0,1.12,0,true,e.flash);c.restore()
  }else jet(c,e.x,e.y,[.58,.68,1.02][e.kind],Math.cos(e.age*1.5)*.48,true,e.flash)
 }
 if(!modeled&&s.hp)jet(c,s.x,s.y,1,s.bank)
 if(!modeled)for(const p of s.wing)if(p.hp)jet(c,p.x,p.y,.82,p.bank)
 if(s.wing.length)for(const p of pilots(s))if(p.hp){
  c.fillStyle='#08142ecc';c.fillRect(p.x-18,p.y+26,36,14)
  c.fillStyle=['#ffdd68','#82ffdb','#ffa8f8','#ace3ff'][p.pilot];c.textAlign='center';c.font='900 11px system-ui'
  c.fillText(p===s?'YOU':'P'+(p.pilot+1),p.x,p.y+37)
 }
 for(const e of s.enemies)if(e.kind===3)targets(c,e)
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
  disc(c,b.x,b.y,7,'#a7194c');disc(c,b.x,b.y,5,'#ff6342');disc(c,b.x,b.y,3,'#fff69b')
 }
 for(const p of s.sparks){
  if(p.debris){
   c.save();c.translate(p.x,p.y);c.rotate(p.t*16);c.fillStyle='#2d3140';c.fillRect(-4,-2,8,5)
   c.fillStyle='#ffcf78';c.fillRect(-4,-2,8,1);c.restore()
  }else disc(c,p.x,p.y,p.t*10,p.color)
 }
 c.textAlign='center';c.font='bold 12px system-ui';c.fillStyle='#fff'
 if(s.noticeT>0)c.fillText(s.notice,200,624)
 if(s.combo>1&&s.time-s.lastKill<2.6)c.fillText(s.combo+'× COMBO',200,646)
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
  by('airText').textContent=message||(result?summary+(guest?'\nWaiting for host':''):lobby?connected+' / 4 pilots  ·  '+(guest?'Waiting for host':'Share the code to join'):paused?(session?'Your squad is still flying.':'Flight on hold.'):ready?'Drag or use WASD to fly. Guns fire automatically. Tap Missiles or press Space. Graze enemy shots to charge Pulse.':'')
  by('takeoff').hidden=!(ready||paused||((result||lobby)&&!guest))
  by('takeoff').disabled=lobby&&connected<2
  by('takeoff').textContent=lobby?'Launch squad':paused?'Resume flight':ready?'Solo flight':next?'Next mission':'Fly again'
  by('airRestart').hidden=!paused||!!session
  by('squad').hidden=!ready;by('airJoin').hidden=!ready
  by('airCode').hidden=!ready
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
  by('wave').textContent=s.wave>12?sorties[s.stage][1].toUpperCase():('WAVE '+Math.max(s.wave,1)+' / 12')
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
