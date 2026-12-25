import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {create,step} from './web/game.mjs'
const rooms=new Map()
export async function handler(req,res){
 const url=new URL(req.url,'http://localhost'),q=url.searchParams,path=url.pathname
 res.setHeader('Access-Control-Allow-Origin','*')
 const send=(data,status=200)=>{res.writeHead(status);res.end(JSON.stringify(data))}
 if(!path.startsWith('/api/')){
 if(!['/','/game.mjs','/app.mjs','/index.html','/style.css','/config.js','/manifest.webmanifest','/tank-180.png','/tank-192.png','/tank-512.png'].includes(path))return send('Missing',404)
 res.setHeader('Content-Type',path.endsWith('.png')?'image/png':path.endsWith('.webmanifest')?'application/manifest+json':path.endsWith('js')?'text/javascript':path.endsWith('css')?'text/css':'text/html')
 return res.end(await readFile('./web'+(path=='/'?'/index.html':path)))}
 let code=q.get('room'),r=rooms.get(code)
 if(path=='/api/create'&&req.method=='POST'){
 do{code=randomUUID().slice(0,5).toUpperCase()}while(rooms.has(code))
 rooms.set(code,r={users:[],last:Date.now()})}
 if(!r)return send('Room unavailable',404)
 if(req.method=='POST'&&['/api/create','/api/join'].includes(path)){
 if(r.game||r.users.length>=4)return send('Match started or room full',409)
 const key=randomUUID(),id=r.users.length;r.users.push({key,last:Date.now()});return send({id,key,code})}
 let a=r.users.find(x=>x.key===q.get('key'))
 if(!a)return send('Session expired',403)
 r.last=Date.now()
 if(path=='/api/events'){
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'})
 a.stream?.end();a.stream=res;res.on('close',()=>{if(a.stream===res)a.stream=null});return}
 if(req.method!='POST')return send('Invalid',400)
 if(path=='/api/start'&&a===r.users[0]&&r.game?.status!='play'){
 let next=r.game?.status=='won'&&r.game.level<2
 r.game=create(r.users.length,next?r.game.level+1:0,next?r.game.score:0)}
 if(path=='/api/input'&&+q.get('seq')>(a.seq||0)){
 Object.assign(a,{seq:+q.get('seq'),d:Math.floor(+q.get('d')),fire:q.get('f')=='1',last:Date.now()})}
 send(true)
}
let tick=0
export function advance(){
 tick++
 for(const [code,r] of rooms){
 if(Date.now()-r.last>120000){rooms.delete(code);r.users.forEach(u=>u.stream?.end());continue}
 if(r.game)step(r.game,r.users.map(a=>Date.now()-a.last<500?a:{}))
 if(tick%(r.game?3:15))continue
 const msg='data: '+JSON.stringify({game:r.game,count:r.users.length})+'\n\n'
 for(const a of r.users)if(a.stream&&!a.stream.writableNeedDrain)a.stream.write(msg)
 }
}
if(import.meta.main){
 createServer(handler).listen(process.env.PORT||8080)
 setInterval(advance,1000/60)
}
