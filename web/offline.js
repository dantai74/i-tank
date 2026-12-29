;(()=>{
 const panel=document.getElementById('travel')
 const button=document.getElementById('downloadArcade')
 const status=document.getElementById('offlineStatus')
 panel.hidden=false
 if(!navigator.serviceWorker||!window.isSecureContext){
  button.hidden=true
  status.textContent='Offline saving requires HTTPS and a supported browser.'
  return
 }
 const scope=new URL('./',location.href).href
 function send(worker,action){
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel()
   const timeout=setTimeout(()=>{channel.port1.close();reject(new Error('Timeout'))},30000)
   channel.port1.onmessage=e=>{
    clearTimeout(timeout);channel.port1.close();resolve(e.data)
   }
   worker.postMessage(action,[channel.port2])
  })
 }
 function ready(){
  button.textContent='↻ Update offline'
  status.textContent='✓ Offline ready · All 3 solo games'
 }
 button.onclick=async()=>{
  button.disabled=true
  status.textContent='Saving all three games…'
  try{
   const registration=await navigator.serviceWorker.register('./sw.js',{scope,updateViaCache:'none'})
   const active=registration.active||(await navigator.serviceWorker.ready).active
   if(!await send(active,'save'))throw new Error('Incomplete download')
   ready()
  }catch{
   status.textContent='Download failed. Check your connection and storage, then retry.'
  }finally{button.disabled=false}
 }
 navigator.serviceWorker.getRegistration(scope).then(async reg=>{
  if(reg?.scope===scope&&reg.active&&await send(reg.active,'check')&&!button.disabled)ready()
 }).catch(()=>{})
})()
