export const colors=['#ffcd42','#52ceff','#d99bff','#8df588'],names=['Copper Basin','River Relay','Pine Divide'],items=['SHIELD','RAPID','EMP','REPAIR','POWER','CORE SHIELD']
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],solid='#Bb~C',near=(a,b,r)=>Math.abs(a.x-b.x)<r&&Math.abs(a.y-b.y)<r
export function create(n=1,level=0,score=0){
 const map=Array.from({length:15},(_,y)=>Array.from({length:21},(_,x)=>{
 let i=Math.min(x,20-x)
 if(y<2||y>11||i<1)return ' '
 return [
 ['  BB  TT BB','  BB  TT   ','     #   ##',' TT  # BB  ',' TT    BB  ','    ~~    T',' BB ~~ #  T',' BB    #   ','    TT  BB ',' ## TT  BB '],
 [' TT   B  TT','  #   B   T','  #     B  ',' ~~~~  ~~~~','     TT    ',' BB  TT ## ',' BB        ','   ~~~~  ~~',' T      B  ',' T ##   B  '],
 ['  TT   # TT','  TT B # TT',' B   B     ',' B  TTT BB ','    TTT    ',' ##   ~  ##','    B ~    ',' TT B   TTT',' TT   # TTT','   BB #    ']
 ][level][y-2][i]
 }))
 map[13].splice(9,3,'B','B','B');map[14].splice(9,3,'B','C','B')
 return {map,level,score,players:Array.from({length:n},(_,id)=>tank(id)),enemies:[],shots:[],fx:[],drops:[],remaining:6+level*4+(n-1)*3,maxEnemies:n+1+level,coreShield:0,spawn:0,time:0,core:4,status:'play',kills:0}
}
function tank(id){return {id,x:[7.5,13.5,4.5,16.5][id],y:13.5,d:0,hp:3,respawn:0,moving:false,shield:3,cd:0,rapid:0,power:0}}
export function drive(g,a,d,dt=1/60,all=[...g.players,...g.enemies]){
 const bot=a.id==null
 const cell=(x,y)=>g.map[Math.floor(y)]?.[Math.floor(x)]??'#'
 if(!bot)a.moving=false
 if(d>=0&&dirs[d]){
 a.d=d
 let [dx,dy]=dirs[d],s=dt*(bot?[1.5,2.1,1.1][a.type]:4.85),b={x:a.x+dx*s,y:a.y+dy*s}
 const free=()=>![.38,-.38].some(i=>[.38,-.38].some(j=>solid.includes(cell(b.x+i,b.y+j))))&&!all.some(t=>t!==a&&(bot||t.id!==a.id)&&t.hp&&!t.respawn&&near(t,b,.79)&&!near(t,a,.79))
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
 const cell=(x,y)=>g.map[Math.floor(y)]?.[Math.floor(x)]??'#',all=[...g.players,...g.enemies],burst=(a,c)=>g.fx.push({x:a.x,y:a.y,c,t:.32})
 g.fx=g.fx.filter(f=>(f.t-=dt)>0)
 if((g.spawn-=dt)<=0&&g.remaining&&g.enemies.length<g.maxEnemies){
 let x=[10.5,1.5,19.5][g.remaining%3],type=g.remaining%3
 if(!all.some(a=>near(a,{x,y:.5},1))){
 g.enemies.push({x,y:.5,d:2,hp:type==2?2:1,type,cd:1.6,turn:1.5});g.remaining--;g.spawn=g.level===0&&g.players.length===1?3:2.1
 }}
 for(const a of all){
 if(a.hp<=0)continue
 if(a.id!=null){
  a.moving=false
  if(a.respawn>0){
   a.respawn=Math.max(0,a.respawn-dt)
   if(!a.respawn)Object.assign(a,tank(a.id),{hp:a.hp})
   continue
  }
 }
 let bot=a.id==null,u=inputs[a.id]||{},d=u.d
 if(bot){
 if((a.turn-=dt)<0){a.turn=.5+Math.random()*1.7
 a.d=Math.random()<.22?Math.floor(Math.random()*4):a.y<13&&Math.random()<.65?2:a.x<10.5?1:3}
 d=a.d
 }else{
 a.shield-=dt;a.rapid-=dt;a.power-=dt
 g.drops=g.drops.filter(p=>{
 if(!near(a,p,.8))return true
 if(p.k==0)a.shield=8
 if(p.k==1)a.rapid=9
 if(p.k==2)g.freeze=g.time+5
 if(p.k==3)a.hp=Math.min(5,a.hp+1)
 if(p.k==4)a.power=10
 if(p.k==5)g.coreShield=g.time+15
 burst(p,'#55ffcc');return false})
 }
 if(bot&&g.time<g.freeze)continue
 drive(g,a,d,dt,all)
 a.cd-=dt
 if((bot||u.fire)&&a.cd<=0){
 a.cd=bot?1.72+Math.random():a.rapid>0?.13:.27
 g.shots.push({x:a.x,y:a.y,d:a.d,bot,strong:a.power>0})}
 }
 // Sweep opposing shells over the tick so fast shots cannot skip each other.
 const velocity=p=>dirs[p.d].map(v=>v*dt*(p.bot?4.15:10))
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
 let [dx,dy]=dirs[p.d],v=dt*(p.bot?4.15:10);p.x+=dx*v;p.y+=dy*v
 let c=cell(p.x,p.y)
 if('#BbC'.includes(c)){
 if(c=='B')g.map[Math.floor(p.y)][Math.floor(p.x)]='b'
 else if(c=='b'||c=='#'&&p.strong&&p.x>=0&&p.x<21&&p.y>=0&&p.y<15)g.map[Math.floor(p.y)][Math.floor(p.x)]=' '
 if(c=='C'&&p.bot&&g.time>=g.coreShield)g.core=Math.max(0,g.core-1)
 burst(p,'#ff9742');return false}
 let a=(p.bot?g.players:g.enemies).find(t=>t.hp>0&&!t.respawn&&near(t,p,.44))
 if(!a)return true
 burst(a,'#ffb642')
 if(!(a.shield>0)){
 a.hp=Math.max(0,a.hp-(p.strong?2:1))
 if(p.bot){
  a.moving=false
  a.respawn=a.hp?1:0
  g.fx.push({x:a.x,y:a.y,t:.95,explosion:a.id,at:g.time})
 }
 else if(!a.hp){
  g.score+=100*(a.type+1)
  g.kills++
  g.fx.push({x:a.x,y:a.y,t:.46,enemy:true,explosion:'enemy'+g.kills,at:g.time})
  if(g.kills%2==0)g.drops.push({x:a.x,y:a.y,k:[5,1,0,3,2,4][(g.kills/2-1+g.level*2)%items.length]})}}
 return false})
 g.enemies=g.enemies.filter(a=>a.hp)
 if(!g.core||!g.players.some(a=>a.hp))g.status='lost'
 else if(!g.remaining&&!g.enemies.length)g.status='won'
}
