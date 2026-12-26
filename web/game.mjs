export const colors=['#ffcd42','#52ceff','#d99bff','#8df588'],items=['SHIELD','RAPID','EMP','REPAIR','POWER','CORE SHIELD']
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],solid='#Bb~CX',near=(a,b,r)=>Math.abs(a.x-b.x)<r&&Math.abs(a.y-b.y)<r
const enemyHP=[1,1,2,3,4]
export function armorColor(a){
 if(a.type<2)return a.type===0?'#ff5251':'#ff8050'
 return ['','#ff344e','#ff8e37','#ffe269','#bcdcff'][a.hp]
}
export function create(n=1,level=0,score=0){
 const map=Array.from({length:15},(_,y)=>Array.from({length:21},(_,x)=>{
 let i=Math.min(x,20-x)
 if(y<2||y>11||i<1)return ' '
 return [
 ['  BB  TT BB','  BB  TT   ','     #   ##',' TT  # BB  ',' TT    BB  ','    ~~    T',' BB ~~ #  T',' BB    #   ','    TT  BB ',' ## TT  BB '],
 [' TT   B  TT','  #   B   T','  #     B  ',' ~~~~  ~~~~','     TT    ',' BB  TT ## ',' BB        ','   ~~~~  ~~',' T      B  ',' T ##   B  '],
 ['  TT   # TT','  TT B # TT',' B   B     ',' B  TTT BB ','    TTT    ',' ##   ~  ##','    B ~    ',' TT B   TTT',' TT   # TTT','   BB #    ']
 ][level%3][y-2][i]
 }))
 map[13].splice(9,3,'B','B','B');map[14].splice(9,3,'B','C','B')
 return setup({map,level,score,players:Array.from({length:n},(_,id)=>tank(id)),enemies:[],shots:[],fx:[],drops:[],remaining:6+Math.min(level,6)*2+(n-1)*3,maxEnemies:n+1+Math.min(3,level),coreShield:0,spawn:0,time:0,core:4,status:'play',kills:0,spawned:0})
}
function tank(id){return {id,role:id,mods:[0,0,0,0,0,0],ready:0,charge:0,siphon:0,x:[7.5,13.5,4.5,16.5][id],y:13.5,d:0,hp:3,respawn:0,moving:false,shield:3,cd:0,rapid:0,power:0}}
export function drive(g,a,d,dt=1/60,all=[...g.players,...g.enemies]){
 const bot=a.id==null
 const cell=(x,y)=>g.map[Math.floor(y)]?.[Math.floor(x)]??'#'
 if(!bot){
  a.moving=false
  if(cell(a.x,a.y)==='I'&&a.glide>0&&!(d>=0)){a.glide-=dt;d=a.d}
  else a.glide=d>=0?.24:0
 }
 if(d>=0&&dirs[d]){
 a.d=d
 let [dx,dy]=dirs[d],s=dt*(bot?[1.5,2.1,1.1,1,.85][a.type]:4.85),b={x:a.x+dx*s,y:a.y+dy*s}
 const radius=a.type===4?.47:a.type===3?.43:.38
 const free=()=>![radius,-radius].some(i=>[radius,-radius].some(j=>solid.includes(cell(b.x+i,b.y+j))))&&!all.some(t=>t!==a&&(bot||t.id!==a.id)&&t.hp&&!t.respawn&&near(t,b,.79)&&!near(t,a,.79))
 if(!free()){
 let k=dx?'y':'x',v=Math.floor(b[k])+.5-b[k]
 if(Math.abs(v)<(bot?.34:.47))b[k]+=v
 }
 if(free()){Object.assign(a,b);if(!bot)a.moving=true}
 else if(bot)a.turn=0
 }
}
export function step(g,inputs,dt=1/60){
 if(g.status!='play')return
 g.time+=dt
 environment(g,dt)
 const cell=(x,y)=>g.map[Math.floor(y)]?.[Math.floor(x)]??'#',all=[...g.players,...g.enemies],burst=(a,c)=>g.fx.push({x:a.x,y:a.y,c,t:.32})
 g.fx=g.fx.filter(f=>(f.t-=dt)>0)
 if((g.spawn-=dt)<=0&&g.remaining&&g.enemies.length<g.maxEnemies){
 let x=[10.5,1.5,19.5][g.remaining%3],type=g.remaining%3
 // Keep the first encounter light. Later waves mix in heavier hulls.
 const wave=g.level===0?[0,1,2,0,1,3]:g.level<4?[0,2,1,3,0,4,1,2]:[2,1,3,4,0,3,1,4]
 type=wave[g.spawned%wave.length]
 if(!all.some(a=>near(a,{x,y:.5},1))){
 g.spawned++
 g.enemies.push({x,y:.5,d:2,hp:enemyHP[type],max:enemyHP[type],type,cd:1.6,turn:1.5});g.remaining--;g.spawn=g.level===0&&g.players.length===1?3:2.1
 }}
 for(const a of all){
 if(a.hp<=0)continue
 if(a.boss){if(!(g.time<g.freeze))bossTurn(g,a,dt);continue}
 if(a.id!=null){
  a.moving=false
  if(a.respawn>0){
   a.respawn=Math.max(0,a.respawn-dt)
   if(!a.respawn)Object.assign(a,tank(a.id),{hp:a.hp,role:a.role,mods:a.mods,charge:a.charge,ready:a.ready,siphon:a.siphon})
   continue
  }
 }
 let bot=a.id==null,u=inputs[a.id]||{},d=u.d
 if(bot){
 if((a.turn-=dt)<0){a.turn=.5+Math.random()*1.7
 a.d=Math.random()<.22?Math.floor(Math.random()*4):a.y<13&&Math.random()<.65?2:a.x<10.5?1:3}
 d=a.d
 }else{
 powers(g,a,u,dt)
 a.shield-=dt;a.rapid-=dt;a.power-=dt
 g.drops=g.drops.filter(p=>{
 if(!near(a,p,.8))return true
 if(p.mod!=null)a.mods[p.mod]=1
 a.pickup={at:g.time,label:p.mod!=null?upgrades[p.mod]:items[p.k]||'NOVA',special:p.mod!=null}
 if(p.k==0)a.shield=8
 if(p.k==1)a.rapid=9
 if(p.k==2)g.freeze=g.time+5
 if(p.k==3)a.hp=Math.min(5,a.hp+1)
 if(p.k==4)a.power=10
 if(p.k==5)g.coreShield=g.time+15
 if(p.k===6){a.charge=100;a.ready=0}
 burst(p,'#55ffcc');return false})
 }
 if(bot&&g.time<g.freeze)continue
 drive(g,a,d,dt,all)
 a.cd-=dt
 if((bot||u.fire)&&a.cd<=0){
 a.cd=bot?1.72+Math.random():a.rapid>0?.13:.27
 const shot={x:a.x,y:a.y,d:a.d,bot,strong:a.power>0,owner:a.id,bounces:a.mods?.[1]||0}
 g.shots.push(shot)
 if(a.mods?.[0])for(const sign of [-1,1])g.shots.push({...shot,angle:(a.d-1)*Math.PI/2+sign*.29/Math.sqrt(a.mods[0])})
 }
 }
 // Sweep opposing shells over the tick so fast shots cannot skip each other.
 for(const p of g.shots)if(p.homing>0){
  p.homing-=dt
  const a=g.players[p.lock]
  if(a?.hp&&!a.respawn){
   const diff=Math.atan2(a.y-p.y,a.x-p.x)-p.angle
   p.angle+=Math.sign(Math.sin(diff))*Math.min(1.35*dt,Math.acos(Math.cos(diff)))
  }
 }
 const velocity=p=>vector(p).map(v=>v*dt*(p.bot?4.15:10))
 const hits=[]
 for(const p of g.shots)if(!p.bot){
  const [px,py]=velocity(p)
  for(const q of g.shots)if(q.bot){
   const [qx,qy]=velocity(q),dx=p.x-q.x,dy=p.y-q.y,vx=px-qx,vy=py-qy
   const t=Math.max(0,Math.min(1,-(dx*vx+dy*vy)/(vx*vx+vy*vy||1)))
   if(Math.hypot(dx+vx*t,dy+vy*t)<=6/32)
    hits.push({p,q,t,x:p.x+px*t,y:p.y+py*t})
  }
 }
 const destroyed=new Set()
 for(const hit of hits.sort((a,b)=>a.t-b.t)){
  if(destroyed.has(hit.p)||destroyed.has(hit.q))continue
  destroyed.add(hit.p);destroyed.add(hit.q);burst(hit,'#fff5a9')
 }
 g.shots=g.shots.filter(p=>{
 if(destroyed.has(p))return false
 let [dx,dy]=vector(p),v=dt*(p.bot?4.15:10);p.x+=dx*v;p.y+=dy*v
 let c=cell(p.x,p.y)
 if(p.bot&&g.players.some(t=>t.hp&&!t.respawn&&t.dome>g.time&&distance(t,p)<3.2)){burst(p,'#64eaff');return false}
 if(c==='X'){g.map[Math.floor(p.y)][Math.floor(p.x)]=' ';blastArea(g,p,3.1,p.owner);return false}
 if(c==='#'&&p.bounces>0&&!p.strong&&p.x>=0&&p.y>=0&&p.x<21&&p.y<15){
  p.bounces--;p.x-=dx*v;p.y-=dy*v
  p.angle=cell(p.x+dx*v,p.y)==='#'?Math.atan2(dy,-dx):Math.atan2(-dy,dx)
  burst(p,'#9efcff');return true
 }
 if('#BbC'.includes(c)){
 if(c=='B')g.map[Math.floor(p.y)][Math.floor(p.x)]='b'
 else if(c=='b'||c=='#'&&p.strong&&p.x>=0&&p.x<21&&p.y>=0&&p.y<15)g.map[Math.floor(p.y)][Math.floor(p.x)]=' '
 if(c=='C'&&p.bot&&g.time>=g.coreShield)g.core=Math.max(0,g.core-1)
 burst(p,'#ff9742');return false}
 let a=(p.bot?g.players:g.enemies).find(t=>t.hp>0&&!t.respawn&&near(t,p,t.boss?1.18:t.type===4?.59:t.type===3?.51:.44))
 if(!a)return true
 burst(a,'#ffb642')
 strike(g,a,p.strong?2:1,p.owner)
 const mods=g.players[p.owner]?.mods
 if(mods?.[5])blastArea(g,p,1.4+.48*mods[5],p.owner,a)
 if(mods?.[2]){
  const seen=new Set([a])
  for(let i=0;i<mods[2];i++){
   const target=g.enemies.find(t=>t.hp&&!seen.has(t)&&distance(t,a)<4)
   if(!target)break
   pulse(g,a,'#89ffff',0,{x:target.x,y:target.y})
   strike(g,target,1,p.owner);seen.add(target);a=target
  }
 }
 return false})
 g.enemies=g.enemies.filter(a=>a.hp)
 if(!g.core||!g.players.some(a=>a.hp))g.status='lost'
 else if(!g.remaining&&!g.enemies.length){g.status='won'}
}
export const roles=['Assault','Guardian','Engineer','Medic']
export const skills=['Frenzy','Dome','Turret','Repair']
export const upgrades=['TRIPLE SHOT','RICOCHET','CHAIN LIGHTNING','VAMPIRE','DRONE','EXPLOSIVE SHELLS']
export const bosses=['Juggernaut','Spider','Fortress','Phantom']
export const zones=['Copper Basin','River Relay','Pine Divide','Ember Pass','Iron Gate','Night Watch','Glacier Bay','Dust Bowl','Cinder Rail','Silk Foundry','Polar Drift','Black Forest','Sunken Yard','Magma Run','Citadel','Midnight Line','Whiteout','Ash Canyon','Last Crossing','Ghost Station']
export const finalStage=zones.length-1
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function setup(g){
 const l=g.level
 g.effects=[];g.turrets=[];g.nextSupply=8
 g.night=[5,11,15,19].includes(l)
 g.sand=[7,12,16,17].includes(l)
 g.lava=[3,8,13,17].includes(l)
 g.rail=[2,8,12,15,18].includes(l)
 if(l>=3)for(let y=2;y<12;y++){
  const row=g.map[y],shift=(l+y%3)%5-2
  g.map[y]=row.map((_,x)=>x===0||x===20?' ':row[1+(x+shift+18)%19])
 }
 if(g.rail)g.map[7].fill(' ')
 if([1,6,10,16,18].includes(l))for(let y=2;y<12;y++)for(let x=1;x<20;x++){
  if(g.map[y][x]==='~'||(y===9&&g.map[y][x]===' '))g.map[y][x]='I'
 }
 if(l>=1)for(const [x,y] of [[4,4],[16,4],[8,8],[12,8]])g.map[y][x]='X'
 if((l+1)%5===0){
  g.bossIndex=Math.floor(l/5)
  for(let y=1;y<=5;y++)g.map[y].fill(' ')
  for(let y=6;y<=11;y++)for(const x of [5,10,15])g.map[y][x]=' '
  const hp=(16+g.bossIndex*8)*(g.players.length+1)/2
  g.enemies.push({boss:true,x:10.5,y:2.5,type:2,hp,max:hp,d:2,cd:3,angle:0})
  g.remaining=0
 }
 return g
}
export function nextMission(g){
 const next=create(g.players.length,g.level+1,g.score)
 next.players.forEach((a,i)=>{
  a.role=g.players[i].role
  a.charge=g.players[i].charge
 })
 return next
}
function pulse(g,a,color,radius=2,end=null){
 g.effects.push({x:a.x,y:a.y,color,radius,end,t:.32})
}
function strike(g,a,amount,owner){
 if(a.hp<=0||a.respawn||a.shield>0)return
 if(a.id!=null&&g.players.some(t=>t.hp&&!t.respawn&&t.dome>g.time&&distance(a,t)<3.2))return
 a.hp=Math.max(0,a.hp-amount)
 if(a.id!=null){
  a.moving=false;a.respawn=a.hp?1:0
  g.fx.push({x:a.x,y:a.y,t:.95,explosion:a.id,at:g.time})
  return
 }
 const p=g.players[owner]
 if(p&&a.boss)p.charge=Math.min(100,p.charge+4)
 if(a.hp)return
 g.score+=a.boss?2000:100*(a.type+1)
 g.kills++
 if(p){
  p.charge=Math.min(100,p.charge+20)
  if(p.hp&&p.mods[3]&&++p.siphon>=Math.max(2,6-p.mods[3])){p.hp=Math.min(5,p.hp+1);p.siphon=0}
 }
 g.fx.push({x:a.x,y:a.y,t:.46,enemy:true,explosion:'enemy'+g.kills,at:g.time})
 if(!a.boss&&g.level>0&&g.kills===3){
  g.drops.push({x:a.x,y:a.y,mod:Math.floor(Math.random()*upgrades.length)})
 }
 if(g.kills%2===0)g.drops.push({x:a.x,y:a.y,k:[5,1,0,3,2,4][(g.kills/2-1+g.level*2)%items.length]})
}
function blastArea(g,p,r,owner,skip){
 pulse(g,p,'#ffae48',r)
 for(const a of g.enemies)if(a!==skip&&distance(a,p)<r)strike(g,a,1,owner)
 for(let y=0;y<15;y++)for(let x=0;x<21;x++)if(g.map[y][x]==='X'&&distance(p,{x:x+.5,y:y+.5})<r){
  g.map[y][x]=' ';blastArea(g,{x:x+.5,y:y+.5},3.1,owner)
 }
}
function aim(g,from,to,bot,extra={}){
 const angle=Math.atan2(to.y-from.y,to.x-from.x)
 g.shots.push({x:from.x,y:from.y,bot,angle,...extra})
}
function autoFire(g,a,owner,interval,dt){
 a.timer=(a.timer||0)-dt
 if(a.timer>0)return
 const target=g.enemies.filter(t=>t.hp&&distance(t,a)<8).sort((b,c)=>distance(b,a)-distance(c,a))[0]
 if(target){aim(g,a,target,false,{owner});a.timer=interval}
}
function powers(g,a,u,dt){
 if(u.skill&&a.ready<=g.time){
  a.ready=g.time+[15,20,25,20][a.role]
  if(a.role===0)a.rapid=6
  if(a.role===1)a.dome=g.time+7
  if(a.role===2)g.turrets.push({x:a.x,y:a.y,owner:a.id,until:g.time+12})
  if(a.role===3)for(const t of g.players)if(t.hp&&distance(t,a)<=5)t.hp=Math.min(5,t.hp+1)
  pulse(g,a,colors[a.id],a.role===3?5:2)
 }
 if(u.ult&&a.charge>=100){
  a.charge=0;g.shots=g.shots.filter(p=>!p.bot)
  pulse(g,a,'#9efcff',17)
  for(const t of g.enemies)strike(g,t,3,a.id)
 }
 if(a.mods[4]){
  a.drone={x:a.x+.7*Math.cos(g.time*3),y:a.y+.7*Math.sin(g.time*3),timer:a.drone?.timer}
  autoFire(g,a.drone,a.id,1.4/(1+.3*a.mods[4]),dt)
 }
}
function bossTurn(g,b,dt){
 const k=g.bossIndex
 b.cd-=dt;b.angle+=dt*.82
 const target=g.players.filter(p=>p.hp&&!p.respawn).sort((a,c)=>distance(a,b)-distance(c,b))[0]
 if(!target)return
 if(k===0&&b.rush){
  b.y+=dt*b.rush
  for(let x=Math.floor(b.x)-1;x<=Math.floor(b.x)+1;x++){
   const y=Math.floor(b.y)
   if('#BbX'.includes(g.map[y][x]))g.map[y][x]=' '
  }
  if(b.y>=12.5)b.rush=-4
  if(b.y<=2.5){b.rush=0;b.cd=3}
 }else{
  if(k!==2&&!b.warning)b.x=10.5+7*Math.sin(g.time*(k===3?1.35:.65))
  b.hidden=k===3&&b.cd>1.15
  if(b.cd<1&&!b.warning)b.warning={x:target.x,y:target.y}
  if(b.cd<=0){
   if(k===0)b.rush=9
   if(k===1)aim(g,b,b.warning,true,{homing:1.6,lock:target.id})
   if(k===2)for(let i=0;i<8;i++)g.shots.push({x:b.x,y:b.y,bot:true,angle:b.angle+i*Math.PI/4})
   if(k===3)for(const offset of [-.32,0,.32])aim(g,b,b.warning,true,{angle:Math.atan2(b.warning.y-b.y,b.warning.x-b.x)+offset})
   b.warning=null;b.cd=[4,2.4,2.8,2.2][k]
  }
 }
 for(const p of g.players)if(near(b,p,1.2))strike(g,p,1)
}
function environment(g,dt){
 g.effects=g.effects.filter(e=>(e.t-=dt)>0)
 g.turrets=g.turrets.filter(t=>t.until>g.time)
 for(const t of g.turrets)autoFire(g,t,t.owner,.48,dt)
 if(g.time>=g.nextSupply){
  g.nextSupply+=14
  const x=[3.5,10.5,17.5][Math.floor(Math.random()*3)]
  g.supply={x,y:12.5,at:g.time+2}
 }
 if(g.supply&&g.time>=g.supply.at){
  g.drops.push({...g.supply,k:Math.random()<.3?6:Math.floor(Math.random()*items.length)});g.supply=null
 }
 if(g.lava){
  if(!g.vent&&g.time>=(g.nextVent??2)){
   const a=g.players.find(t=>t.hp&&!t.respawn)
   if(a)g.vent={x:a.x,y:a.y,at:g.time+2.8}
  }else if(g.vent&&g.time>=g.vent.at){
   if(g.time>g.vent.at+1.2){g.vent=null;g.nextVent=g.time+3}
   else for(const a of g.players)if(distance(a,g.vent)<1.5)strike(g,a,1)
  }
 }
 if(g.rail){
  const phase=g.time%12
  g.train=phase>7?{x:(phase-9)*10-1,y:7.5,warn:phase<9}:null
  if(g.train&&!g.train.warn)for(const a of [...g.players,...g.enemies]){
   if(a.x<g.train.x+1&&a.x>g.train.x-5&&Math.abs(a.y-7.5)<.8)strike(g,a,1)
  }
 }
}
function vector(p){
 return p.angle==null?dirs[p.d]:[Math.cos(p.angle),Math.sin(p.angle)]
}
