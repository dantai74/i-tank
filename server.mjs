import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {create,step,finalStage,nextMission} from './web/game.mjs'
import {squadFlight,flightStep,sorties} from './web/flight.mjs'
import {mahjongRequest} from './mahjong-room.mjs'
const rooms=new Map()
let tileRecording
async function loadRecording(){
 const response=await fetch('https://orangefreesounds.com/wp-content/uploads/2025/05/Mahjong-tiles-sound-effect.mp3',{signal:AbortSignal.timeout(9000)})
 if(!response.ok||!response.headers.get('content-type')?.startsWith('audio/'))throw Error('Recording unavailable')
 return Buffer.from(await response.arrayBuffer())
}
export async function handler(req,res){
 const url=new URL(req.url,'http://localhost'),q=url.searchParams,path=url.pathname
 res.setHeader('Access-Control-Allow-Origin','*')
 const send=(data,status=200)=>{res.writeHead(status);res.end(JSON.stringify(data))}
 if(path==='/tiles.mp3'){
  try{
   tileRecording??=loadRecording()
   const bytes=await tileRecording
   res.setHeader('Content-Type','audio/mpeg')
   res.setHeader('Cache-Control','public, max-age=86400')
   return res.end(bytes)
  }catch{tileRecording=null;return send('Recording unavailable',503)}
 }
 if(path==='/api/mahjong')return mahjongRequest(req,res)
 if(path==='/api/health'){
  res.setHeader('Cache-Control','no-store')
  return send({ok:true,games:['i-Tank','Skybreak','Mahjong Club'],mahjong:'0.9',variants:['hk','tw'],revision:process.env.RENDER_GIT_COMMIT?.slice(0,7)})
 }
 if(!path.startsWith('/api/')){
 if(!['/','/offline.js','/sw.js','/mahjong.mjs','/sky-audio.mjs','/sky3d.mjs','/flight.mjs','/game.mjs','/app.mjs','/index.html','/style.css','/config.js','/manifest.webmanifest','/tank-180.png','/tank-192.png','/tank-512.png'].includes(path))return send('Missing',404)
 res.setHeader('Content-Type',path.endsWith('.png')?'image/png':path.endsWith('.webmanifest')?'application/manifest+json':path.endsWith('js')?'text/javascript':path.endsWith('css')?'text/css':'text/html')
 return res.end(await readFile('./web'+(path=='/'?'/index.html':path)))}
 let code=q.get('room'),r=rooms.get(code)
 if(path=='/api/create'&&req.method=='POST'){
 do{code=randomUUID().slice(0,5).toUpperCase()}while(rooms.has(code))
 rooms.set(code,r={users:[],sky:q.get('sky')==='1',last:Date.now()})}
 if(!r)return send('Room unavailable',404)
 if(path==='/api/join'&&r.sky!==(q.get('sky')==='1'))return send('Wrong game',409)
 if(req.method=='POST'&&['/api/create','/api/join'].includes(path)){
 if(r.game||r.users.length>=4)return send('Match started or room full',409)
 const key=randomUUID(),id=r.users.length;r.users.push({key,role:[0,1,2,3].includes(+q.get('role'))?+q.get('role'):0,last:Date.now()});return send({id,key,code})}
 let a=r.users.find(x=>x.key===q.get('key'))
 if(!a)return send('Session expired',403)
 r.last=Date.now()
 if(path=='/api/events'){
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'})
 a.stream?.end();a.stream=res
 res.write(snapshot(r))
 res.on('close',()=>{if(a.stream===res)a.stream=null});return}
 if(req.method!='POST')return send('Invalid',400)
 if(r.sky){
  if(path==='/api/start'&&a===r.users[0]&&r.game?.status!=='play'){
   if(r.users.length<2)return send('Waiting for another pilot',409)
   const next=r.game?.status==='won'&&r.game.stage<sorties.length-1
   const retry=r.game?.status==='lost'
   r.game=squadFlight(r.users.length,next?r.game.stage+1:retry?r.game.stage:0,next?r.game.gear:retry?r.game.initial:undefined)
   r.sounds=[]
  }
  if(path==='/api/input'&&r.game?.status==='play'&&+q.get('seq')>(a.seq||0)){
   const p=[r.game,...r.game.wing][r.users.indexOf(a)]
   const x=+q.get('x'),y=+q.get('y')
   if(Number.isFinite(x+y)){
    a.seq=+q.get('seq');a.last=Date.now()
    p.goalX=Math.max(20,Math.min(380,x));p.goalY=Math.max(80,Math.min(676,y))
    if(q.get('m')==='1')p.fireMissiles=true
   }
  }
  return send(true)
 }
 if(path==='/api/role'&&!r.game&&[0,1,2,3].includes(+q.get('role')))a.role=+q.get('role')
 if(path=='/api/start'&&a===r.users[0]&&r.game?.status!='play'){
 if(r.game?.status==='won'&&r.game.level<finalStage)r.game=nextMission(r.game)
 else{
  r.game=create(r.users.length)
  r.game.players.forEach((p,i)=>p.role=r.users[i].role)
 }
 }
 if(path==='/api/ability'&&r.game?.status==='play'){
  if(q.get('kind')==='ult')a.ult=true
  else a.skill=true
  a.last=Date.now()
 }
 if(path=='/api/input'&&+q.get('seq')>(a.seq||0)){
 Object.assign(a,{seq:+q.get('seq'),d:Math.floor(+q.get('d')),fire:q.get('f')=='1',last:Date.now()})}
 send(true)
}
function flightPacket(r){
 const s=r.game
 if(!s)return {count:r.users.length}
 const jet=p=>({pilot:p.pilot,x:p.x,y:p.y,bank:p.bank,hp:p.hp,barrier:p.barrier,shield:p.shield,reload:p.reload})
 const game={...s,wing:s.wing.map(jet),shots:s.shots.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,owner:b.owner,laser:b.laser,hostile:b.hostile,missile:b.missile,split:b.split,mine:b.mine,naval:b.naval,rocket:b.rocket})),sparks:s.sparks.slice(-40)}
 return {game,sounds:r.sounds||[],count:r.users.length}
}
function snapshot(r){
 if(r.sky)return 'data: '+JSON.stringify(flightPacket(r),(key,v)=>typeof v==='number'?Math.round(v*100)/100:v)+'\n\n'
 return 'data: '+JSON.stringify({game:r.game,count:r.users.length,roles:r.game?undefined:r.users.map(u=>u.role)})+'\n\n'
}
let tick=0
export function advance(){
 tick++
 for(const [code,r] of rooms){
 if(Date.now()-r.last>120000){rooms.delete(code);r.users.forEach(u=>u.stream?.end());continue}
 if(r.sky&&r.game?.status==='play'){
  const s=r.game
  for(const [i,p] of [s,...s.wing].entries()){
   if(!r.users[i].stream&&Date.now()-r.users[i].last>12000)p.hp=0
   if(p.goalX!=null){
    const dx=p.goalX-p.tx,dy=p.goalY-p.ty,k=Math.min(1,15/(Math.hypot(dx,dy)||1))
    p.tx+=dx*k;p.ty+=dy*k
   }
  }
  if(![s,...s.wing].some(p=>p.hp))s.status='lost'
  flightStep(s,1/60,new Set(),cue=>{if(!r.sounds.includes(cue))r.sounds.push(cue)})
 }else if(!r.sky&&r.game)step(r.game,r.users.map(a=>Date.now()-a.last<500?a:{}))
 for(const u of r.users){u.skill=false;u.ult=false}
 if(tick%(r.game?3:15))continue
 const msg=snapshot(r)
 if(r.sky)r.sounds=[]
 for(const a of r.users)if(a.stream&&!a.stream.writableNeedDrain)a.stream.write(msg)
 }
}
if(import.meta.main){
 createServer(handler).listen(process.env.PORT||8080)
 setInterval(advance,1000/60)
}
