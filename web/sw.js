// One explicit, atomic snapshot. A failed refresh leaves the previous trip intact.
const base=self.registration.scope
const cacheName='pocket-arcade:'+base
const tiles=new URL('tiles.mp3',base).href
const assets=['index.html','offline.js','style.css','config.js','app.mjs','game.mjs',
 'flight.mjs','sky3d.mjs','sky-audio.mjs','mahjong.mjs','manifest.webmanifest',
 'tank-180.png','tank-192.png','tank-512.png'].map(file=>new URL(file,base).href)

self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('message',event=>{
 if(!event.ports[0]||!['save','check'].includes(event.data))return
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  if(event.data==='save')await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
  if(event.data==='save')try{await cache.add(new Request(tiles,{cache:'reload'}))}catch{}
  const copies=await Promise.all(assets.map(url=>cache.match(url)))
  event.ports[0].postMessage(copies.every(response=>response?.ok))
 })().catch(()=>event.ports[0].postMessage(false)))
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 const key=url.href===base?assets[0]:url.href
 if(!assets.includes(key)&&key!==tiles)return
 // Keep live releases current. Never cache rooms, tokens or API traffic.
 event.respondWith((async()=>{
  const saved=()=>caches.match(key,{cacheName})
  if(self.navigator?.onLine===false){
   const copy=await saved()
   if(copy)return copy
  }
  let response
  try{
   response=await fetch(req)
   if(response.ok)return response
  }catch{}
  return (await saved())||response||Response.error()
 })())
})
