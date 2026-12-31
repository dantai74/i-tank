// Authoritative multiplayer table. Only view() crosses the network.
import {randomUUID,randomInt} from 'node:crypto'
import {taiwanRules,flowerVictory,dealerStreak,thinkingTime,recordDiscard,takeDiscard,houseSettings,mahjongDeal,mahjongRound,roundAfter,mahjongScore,mahjongClaims,
 settleMahjong,takeMahjongTile,mahjongView,mahjongStrategy,ownKongs,minus,sorted,
 smartClaim,value,wildTile} from './web/mahjong.mjs'

const tables=new Map()
const grace=60000
function check(ok,message='Invalid move',status=409){
 if(!ok)throw Object.assign(new Error(message),{status})
}
function name(text){
 return String(text||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,16)
}
export class MahjongRoom{
 constructor(data={},now=Date.now()){
  this.mode=[0,1,2].includes(data.mode)?data.mode:0
  this.level=[0,1,2,3].includes(data.level)?data.level:this.mode
  this.r=data.variant==='tw'?taiwanRules(data.custom):{...houseSettings(this.mode,data.custom||{}),discardOnly:data.discardOnly===true}
  this.users=[];this.history=[];this.position=0;this.rev=0;this.last=now
  this.balances=Array(4).fill(this.r.points)
 }
 join(data,now){
  check(!this.g&&this.users.length<4,'Match started or room full')
  const id=this.users.length,used=this.users.map(u=>u.avatar)
  const available=Array.from({length:12},(_,i)=>i).filter(i=>!used.includes(i))
  const avatar=available.includes(data.avatar)?data.avatar:available[randomInt(available.length)]
  const user={key:randomUUID(),id,last:now,name:name(data.name)||'Player '+(id+1),avatar}
  this.users.push(user);this.rev++;this.last=now
  return user
 }
 human(i,now){const u=this.users[i];return !!u&&!!u.key&&!u.away&&now-u.last<7000}
 computer(i){const u=this.users[i];return !u.key||!!u.takeover}
 decision(i,now){
  const u=this.users[i]
  return !!u&&!this.computer(i)&&!this.human(i,now)&&now>=Math.max(u.last+grace,u.waitUntil||0)
 }
 reconnect(u,now){
  if(!this.human(u.id,now)&&this.pending)this.pending.until=Math.max(this.pending.until,now+15000)
  u.last=now;u.away=false;u.takeover=false;u.waitUntil=0
 }
 controller(now){return this.users.findIndex(u=>this.human(u.id,now))}
 context(extra={}){
  const {round,dealer}=mahjongRound(this.position)
  return {...this.r,dealer,round,streak:dealerStreak(this.history,this.position),retained:this.history.at(-1)?.position===this.position,...extra}
 }
 start(now){
  const {dealer}=this.context()
  this.dice=[randomInt(1,7),randomInt(1,7)]
  this.g=mahjongDeal(false,dealer,this.dice,this.r)
  this.pending=null
  this.drawn=this.g.players[dealer].h.at(-1)
  this.event='deal';this.due=now+1550+thinkingTime(this.level,dealer)
  if(!this.finishFlowers())this.winDraw(false)
 }
 finishFlowers(){
  const special=flowerVictory(this.g.players,this.r)
  if(!special)return false
  this.finish([special.winner],this.context(special))
  return true
 }
 winDraw(kong){
  const g=this.g,i=g.turn,ctx=this.context({kong,last:!g.wall.length})
  const score=mahjongScore(g.players[i],i,ctx)
  this.short=null
  this.selfDraw=null
  if(score&&score.faan>=this.r.min){
   if(this.computer(i))return this.finish([i],ctx)
   this.selfDraw={context:ctx,faan:score.faan}
  }
  else if(score)this.short=score.faan
 }
 finish(winners,context,t){
  const g=this.g,change=[0,0,0,0]
  this.selfDraw=null;this.pending=null;g.winners=winners;g.end=winners[0]??-1
  const results=winners.map(w=>{
   const p=g.players[w]
   if(t!=null)p.h.push(t)
   const score=mahjongScore(p,w,context)
   const liable=this.r.liability&&context.from==null?p.liable:undefined
   const delta=settleMahjong(score,w,context.from,this.r,liable)
   for(const other of winners)if(other!==w&&delta[other]<0){delta[context.from]+=delta[other];delta[other]=0}
   delta.forEach((n,i)=>change[i]+=n)
   return {...score,w,liable,context,gain:delta[w]}
  })
  this.balances=this.balances.map((v,i)=>v+change[i])
  if(results.length)g.receipt={...results[0],others:results.slice(1),change,balances:this.balances}
  this.history.push({position:this.position,winner:g.end,winners:results.map(r=>({i:r.w,faan:r.faan})),faan:g.receipt?.faan||0,change})
  this.event=results.length?'Win':'drawEnd'
 }
 draw(i,now,kong=false){
  const g=this.g,p=g.players[i]
  g.turn=i
  this.drawn=takeMahjongTile(g.wall,p,kong,this.r)
  if(this.drawn!=null)p.h.push(this.drawn)
  if(this.finishFlowers())return
  if(this.drawn==null)return this.finish([],this.context())
  this.due=now+thinkingTime(this.level,i)
  this.winDraw(kong)
 }
 discard(t,now){
  const g=this.g,p=g.players[g.turn]
  check(p.h.includes(t))
  p.h=minus(p.h,[t]);recordDiscard(p,t)
  this.selfDraw=null;this.drawn=null;this.event='discard';this.short=null
  this.offer(g.turn,t,now,false)
 }
 offer(from,t,now,rob){
  const g=this.g,ctx=this.context({from,rob})
  g.last={from,by:from,t}
  const options=[]
  for(let d=1;d<4;d++){
   const i=(from+d)%4,p=g.players[i]
   for(const c of mahjongClaims(p,t,d===1,ctx,i)){
    if(rob&&c.label!=='Win'||!g.wall.length&&c.label==='Kong')continue
    if(c.label==='Win'&&mahjongScore({...p,h:[...p.h,t]},i,ctx).faan<this.r.min)continue
    options.push({...c,i,priority:c.label==='Win'?3:c.label==='Chow'?1:2})
   }
  }
  options.sort((a,b)=>b.priority-a.priority)
  this.pending={options,from,t,rob,answers:{},until:now+30000}
  this.resolve(now)
 }
 resolve(now){
  const g=this.g,{options,from,t,rob,answers,until}=this.pending
  for(const i of new Set(options.map(c=>c.i))){
   if(i in answers)continue
   if(!this.computer(i)&&(!this.human(i,now)||now<until))continue
   const p=g.players[i],view=mahjongView(g.players,this.balances,g.wall.length)
   answers[i]=options.find(c=>c.i===i&&(c.label==='Win'||(this.computer(i)&&
    (this.level>=2?smartClaim(p,c,t,i,this.context(),view,this.level):Math.random()<(this.level?.55:.35)))))||null
  }
  const accepted=options.filter(c=>answers[c.i]===c)
  const top=accepted[0]
  if(options.some(c=>!(c.i in answers)&&(!top||c.priority>=top.priority)))return
  this.pending=null
  if(top?.label==='Win'){
   const wins=this.r.multi?accepted.filter(c=>c.label==='Win').map(c=>c.i):[top.i]
   if(!rob)takeDiscard(g.players[from])
   return this.finish(wins,this.context({from,rob}),t)
  }
  if(rob){
   g.players[from].m.find(a=>a.length===3&&a.every(x=>x===t)).push(t)
   g.last=null;this.event='Kong';return this.draw(from,now,true)
  }
  if(!top)return this.draw((from+1)%4,now)
  const p=g.players[top.i]
  takeDiscard(g.players[from]);g.last=null;g.turn=top.i
  p.h=minus(p.h,top.take);p.m.push(sorted([...top.take,t]))
  if(p.m.filter(m=>!m.concealed).length===4)p.liable=from
  this.event=top.label;this.due=now+thinkingTime(this.level,top.i)
  if(top.label==='Kong')this.draw(top.i,now,true)
 }
 kong(t,now){
  const g=this.g,p=g.players[g.turn]
  check(ownKongs({turn:0,players:[p],drawn:this.drawn,wall:g.wall},this.r).includes(t))
  const pung=p.m.find(a=>a.length===3&&a.every(x=>x===t))
  this.selfDraw=null;this.drawn=null;this.event='Kong'
  if(pung){p.h=minus(p.h,[t]);return this.offer(g.turn,t,now,true)}
  const set=[t,t,t,t];set.concealed=true;p.h=minus(p.h,set);p.m.push(set)
  this.draw(g.turn,now,true)
 }
 advance(now){
  const g=this.g
  if(!g||g.end!==undefined||this.controller(now)<0)return
  if(this.pending){
   const pending=this.pending
   this.resolve(now)
   if(this.pending!==pending)this.rev++
   return
  }
  if(!this.computer(g.turn)||now<this.due)return
  if(this.selfDraw){
   this.finish([g.turn],this.selfDraw.context);this.rev++;return
  }
  const p=g.players[g.turn],view=mahjongView(g.players,this.balances,g.wall.length)
  const order=sorted(p.h).sort((a,b)=>Number(wildTile(a,this.r))-Number(wildTile(b,this.r))||value(p.h,a)-value(p.h,b))
  const t=this.level>=2?mahjongStrategy(p,g.turn,this.context(),view,this.level).t:order[!this.level&&order.length>1&&Math.random()<.3?1:0]
  this.discard(t,now);this.rev++
 }
 act(i,data,now){
  const g=this.g
  check(data.rev===this.rev,'Table changed. Please choose again.')
  if(data.action==='takeover'||data.action==='wait'){
   check(g&&g.end===undefined&&this.controller(now)===i,'Only the current host can decide')
   check(Number.isInteger(data.seat)&&this.decision(data.seat,now),'This seat is no longer waiting')
   const u=this.users[data.seat]
   if(data.action==='wait')u.waitUntil=now+grace
   else u.takeover=true
   return
  }
  if(data.action==='start'){
   check(!g&&this.controller(now)===i,'Only the host can start')
   check(this.users.filter(u=>this.human(u.id,now)).length>=2,'Waiting for another player')
   while(this.users.length<4){
    const u=this.join({name:'CPU '+(this.users.length+1)},now);u.key=null
   }
   this.start(now)
  }else if(data.action==='next'){
   check(g?.end!==undefined&&this.controller(now)===i,'Waiting for the host')
   const step=roundAfter(this.position,g,this.r)
   check(!step.complete,'Match finished')
   this.position=step.next;this.start(now)
  }else{
   check(g&&g.end===undefined)
   if(this.pending){
    const q=this.pending,offers=q.options.filter(c=>c.i===i)
    check(data.action==='answer'&&offers.length&&!(i in q.answers))
    check(data.index===-1||Number.isInteger(data.index)&&offers[data.index])
    q.answers[i]=offers[data.index]||null
    this.resolve(now)
    // Simultaneous claims must keep the same revision until resolved.
    if(this.pending===q)return
   }else{
    check(g.turn===i,'Not your turn')
    if(data.action==='selfDraw'){
     check(this.selfDraw,'Self-draw unavailable')
     this.finish([i],this.selfDraw.context)
    }else if(data.action==='discard')this.discard(data.tile,now)
    else if(data.action==='kong')this.kong(data.tile,now)
    else check(false)
   }
  }
  this.rev++
 }
 view(i,now){
  const g=this.g
  const users=this.users.map(u=>({name:u.name,avatar:u.avatar,online:this.human(u.id,now),bot:this.computer(u.id),decision:this.decision(u.id,now)}))
  const countdown=this.users.map(u=>Math.max(0,Math.ceil((Math.max(u.last+grace,u.waitUntil||0)-now)/1000)))
  const state={countdown,rev:this.rev,controller:this.controller(now),users,mode:this.mode,level:this.level,rules:this.r}
  if(!g)return state
  const q=this.pending
  const choices=q&&!(i in q.answers)?q.options.filter(c=>c.i===i):[]
  const players=g.players.map((p,j)=>({out:p.out,m:p.m,hidden:p.m.map(m=>!!m.concealed),flowers:p.flowers,count:p.h.length,...(g.end!==undefined?{h:p.h,discards:p.discards}:i===j?{h:p.h}:{})}))
  const pollDelay=!q&&g.end===undefined&&this.computer(g.turn)?Math.max(160,Math.min(1400,this.due-now)):850
  return {...state,pollDelay,dice:this.dice,history:this.history,position:this.position,balances:this.balances,event:this.event,
   game:{selfDraw:g.turn===i&&this.selfDraw?{faan:this.selfDraw.faan}:undefined,players,left:g.wall.length,turn:g.turn,drawn:g.turn===i&&!q?this.drawn??undefined:undefined,
    short:g.turn===i?this.short:null,end:g.end,winners:g.winners,receipt:g.receipt,last:g.last,
    pending:!!q,seconds:q?Math.max(0,Math.ceil((q.until-now)/1000)):0},choices}
 }
}
export async function mahjongRequest(req,res){
 const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
 try{
  check(req.method==='POST','POST required',405)
  let raw=''
  for await(const chunk of req){raw+=chunk;check(raw.length<=4096,'Request too large',413)}
  const data=JSON.parse(raw)
  check(data&&typeof data.action==='string','Bad request',400)
  const now=Date.now()
  for(const [code,r] of tables)if(now-r.last>1800000)tables.delete(code)
  let code=data.code,table=tables.get(code),user
  if(data.action==='create'){
   check(tables.size<250,'Server busy',503)
   do{code=randomUUID().slice(0,6).toUpperCase()}while(tables.has(code))
   table=new MahjongRoom(data,now);tables.set(code,table)
  }
  check(table,data.action==='join'?'Room code not found. Check the code or ask the host for a new one.':'Room expired or server restarted. Host a new room to continue.',404)
  if(['create','join'].includes(data.action))user=table.join(data,now)
  else{
   user=table.users.find(u=>u.key&&u.key===data.key)
   check(user,'Session expired',403)
   if(data.action==='leave'){user.last=now;user.away=true;table.last=now;return send(200,{})}
   table.reconnect(user,now)
   if(data.action!=='poll')table.act(user.id,data,now)
  }
  table.last=now;table.advance(now)
  send(200,{code,id:user.id,key:user.key,...table.view(user.id,now)})
 }catch(e){send(e.status||400,{error:e.status?e.message:'Invalid request'})}
}
