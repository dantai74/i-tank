// Original Skybreak scores. Each bar has a bass root, a modal chord and a
// syncopated lead phrase in MIDI semitone offsets. Negative slots are rests.
export const scores=[
 {title:'Saltwind',bpm:124,key:38,voice:0,
  roots:[0,5,9,7,0,5,2,7],thirds:[4,4,3,4,4,4,3,4],
  phrases:[[4,-1,7,9,14,-1,9,7],[9,12,-1,16,14,12,9,-1],[7,-1,4,2,4,7,-1,9],[14,11,7,-1,9,7,4,-1]],
  bass:[0,-1,7,12,-1,7,0,12],drum:'K.H.S.HK.KH.S.H.'},
 {title:'Static Front',bpm:141,key:35,voice:1,
  roots:[0,0,8,5,3,10,8,7],thirds:[3,3,4,3,4,4,4,4],
  phrases:[[12,7,-1,3,5,-1,7,10],[8,-1,7,3,0,3,-1,5],[3,10,7,-1,12,10,-1,7],[8,7,5,3,-1,2,3,-1]],
  bass:[0,12,0,-1,0,7,12,0],drum:'K.HKSH.HK.H.S.KH'},
 {title:'Glass Meridian',bpm:102,key:40,voice:2,
  roots:[0,8,3,10,5,8,0,7],thirds:[3,4,4,4,3,4,3,4],
  phrases:[[19,-1,-1,14,15,-1,10,-1],[12,-1,7,-1,-1,8,10,-1],[15,-1,19,22,-1,19,14,-1],[12,10,-1,7,5,-1,-1,-1]],
  bass:[0,-1,-1,7,12,-1,7,-1],drum:'K...H..HS..H..H.'},
 {title:'Cinder Drive',bpm:148,key:33,voice:3,
  roots:[0,3,0,10,8,5,3,7],thirds:[3,4,3,4,4,3,4,4],
  phrases:[[0,0,12,-1,7,3,5,7],[10,-1,7,12,-1,15,14,12],[7,8,7,-1,3,0,5,3],[2,3,7,10,8,7,3,-1]],
  bass:[0,0,12,0,7,0,12,7],drum:'KK.HS.KHK.KHSK.H'},
 {title:'Afterimage',bpm:118,key:37,voice:4,
  roots:[0,5,10,3,8,5,7,7],thirds:[3,3,4,4,4,3,3,4],
  phrases:[[-1,7,10,12,-1,15,14,10],[8,7,-1,5,7,-1,12,-1],[15,-1,19,17,14,12,-1,10],[8,12,7,-1,3,5,7,-1]],
  bass:[0,-1,12,7,-1,0,10,12],drum:'K.H.S.H..KHKS.H.'}
]
export function musicBar(stage,bar,boss=false,rate=24000){
 const song=scores[stage],beat=60/song.bpm,n=Math.round(rate*beat*4)
 const pcm=new Float32Array(n),tau=Math.PI*2
 let seed=bar+41
 function note(at,midi,duration,amp,kind){
  const start=Math.round(at*beat*rate),len=Math.min(n-start,Math.ceil(duration*beat*rate))
  const f=440*2**((midi-69)/12)
  for(let i=0;i<len;i++){
   const t=i/rate,p=t*f*tau,q=i/len
   const env=Math.min(1,i/95,(len-i)/360)
   let v
   if(kind==='K')v=Math.sin(tau*(47*t+2.4*(1-Math.exp(-52*t))))*Math.exp(-13*t)
   else if(kind==='S'||kind==='H'){
    seed=seed*16807%2147483647
    v=(seed/1073741824-1)*Math.exp(-(kind==='H'?48:21)*t)
    if(kind==='S')v+=.44*Math.sin(174*t*tau)*Math.exp(-24*t)
   }else if(kind==='bass')v=(Math.sin(p)+.37*Math.sin(p*2)+.12*Math.sin(p*3))*Math.exp(-1.6*q)
   else if(kind==='pad')v=Math.sin(q*Math.PI)*(.56*Math.sin(p)+.44*Math.sin(p*1.006))
   else{
    const tone=song.voice
    if(tone===0)v=Math.sin(p+.85*Math.sin(2*p)*Math.exp(-9*t))
    if(tone===1)v=Math.tanh(2.1*Math.sin(p)+.5*Math.sin(p*3))
    if(tone===2)v=Math.sin(p)+.42*Math.sin(2.013*p)+.18*Math.sin(4.01*p)
    if(tone===3)v=Math.tanh(1.6*(Math.sin(p)+.57*Math.sin(2*p)+.28*Math.sin(3*p)))
    if(tone===4)v=.6*Math.sin(p)+.34*Math.sin(1.009*p)+.26*Math.sin(2*p)
    v*=Math.exp(-(tone===2?2.6:1.3)*q)
   }
   pcm[start+i]+=v*amp*env
  }
 }
 const idx=bar%8,root=song.key+song.roots[idx],third=song.thirds[idx]
 const section=Math.floor(bar/8)%4,phrase=song.phrases[(bar+section)%4]
 for(const interval of [0,third,7,14])note(0,root+12+interval,4,.022,'pad')
 for(let j=0;j<16;j++){
  const d=boss&&j%4===0?'K':song.drum[j]
  if(d==='K'||d==='H'||d==='S')note(j/4,0,.45,d==='K'?.145:d==='S'?.078:.029,d)
  if(boss&&j%2)note(j/4,root+24+[0,third,7,12][(j>>1)%4],.21,.04,'arp')
 }
 for(let j=0;j<8;j++){
  const b=song.bass[j]
  if(b>=0||boss)note(j/2,root+Math.max(0,b),.48,.085,'bass')
  const m=phrase[j]
  if(m<0||section===2&&j%2===0)continue
  const pitch=song.key+24+m+(boss?-12:section===3&&j<4?12:0)
  const sustain=phrase[j+1]===-1?.94:.46
  note(j/2,pitch,sustain,.064,'lead')
  if(j<7)note(j/2+.73,pitch,.37,.016,'echo')
  if(section===1||boss)note(j/2,pitch+12,.23,.022,'lead')
 }
 return pcm
}
export function flightAudio(getContext){
 let index=0,next=0,bus,bank,noise,track=-1,variant=false,music=true,sfx=true
 // Render upcoming bars off the animation thread on supported browsers.
 let worker,pending=new Set()
 function prepare(ctx,bar){
  if(bank.has(bar)||pending.has(bar))return
  if(worker===undefined){
   worker=null
   if(typeof Worker!=='undefined')try{
    const script='const scores='+JSON.stringify(scores)+';'+musicBar.toString()+
     ';onmessage=e=>{const [stage,bar,boss]=e.data;const pcm=musicBar(stage,bar,boss);postMessage({stage,bar,boss,pcm},[pcm.buffer])}'
    const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
    worker=new Worker(url);URL.revokeObjectURL(url)
    worker.onmessage=({data})=>{
     if(data.stage!==track||data.boss!==variant)return
     pending.delete(data.bar);storeBar(ctx,data.bar,data.pcm)
    }
    worker.onerror=()=>{worker?.terminate();worker=null;pending.clear()}
   }catch{worker=null}
  }
  if(worker){pending.add(bar);worker.postMessage([track,bar,variant])}
  else storeBar(ctx,bar,musicBar(track,bar,variant))
 }
 function storeBar(ctx,bar,pcm){
  const buffer=ctx.createBuffer(1,pcm.length,24000)
  buffer.getChannelData(0).set(pcm);bank.set(bar,buffer)
 }
 const saved=k=>{try{return localStorage.getItem('sky.'+k)!=='off'}catch{return true}}
 music=saved('music');sfx=saved('sfx')
 function stop(){
  if(bus){bus.disconnect();bus=null}
  next=0
 }
 function update(s){
  const ctx=getContext()
  if(!ctx||!music||s.status!=='play'){stop();return}
  const boss=s.bossActive
  if(track!==s.stage||variant!==boss){
   stop();track=s.stage;variant=boss;index=0;bank=new Map();pending.clear()
  }
  if(!bus){
   bus=ctx.createGain();bus.gain.value=.44;bus.connect(ctx.destination);next=ctx.currentTime+.04
  }
  if(next>ctx.currentTime+.28)return
  const bar=index%32
  prepare(ctx,bar)
  if(!bank.has(bar))return
  if(worker)prepare(ctx,(bar+1)%32)
  const src=ctx.createBufferSource();src.buffer=bank.get(bar);src.connect(bus)
  next=Math.max(next,ctx.currentTime);src.start(next);next+=src.buffer.duration;index++
 }
 function fx(kind){
  const ctx=getContext()
  if(!ctx||!sfx)return
  function voice(type,start,end,seconds,volume,delay=0){
   const t=ctx.currentTime+delay,gain=ctx.createGain()
   const hiss=type==='noise'
   const src=hiss?ctx.createBufferSource():ctx.createOscillator()
   if(hiss){
    if(!noise){
     noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
     const d=noise.getChannelData(0)
     for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
    }
    src.buffer=noise
    const filter=ctx.createBiquadFilter();filter.type='lowpass'
    filter.frequency.setValueAtTime(start,t);filter.frequency.exponentialRampToValueAtTime(end,t+seconds)
    src.connect(filter);filter.connect(gain)
   }else{
    src.type=type;src.frequency.setValueAtTime(start,t)
    src.frequency.exponentialRampToValueAtTime(end,t+seconds)
    src.connect(gain)
   }
   gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.005)
   gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
   gain.connect(ctx.destination);src.start(t);src.stop(t+seconds+.01)
  }
  if(kind==='gun'){voice('triangle',910,185,.085,.065);voice('noise',3500,450,.04,.038)}
  if(kind==='missiles'){voice('noise',800,8400,.74,.35);voice('sawtooth',90,510,.48,.065,.04)}
  if(kind==='laser')voice('sine',1900,280,.18,.082)
  if(kind==='kill'||kind==='break'||kind==='boss'){
   const n=kind==='boss'?5:kind==='break'?2:1
   for(let i=0;i<n;i++){
    voice('noise',5200,115,.49,.31,i*.128)
    voice('sine',142-i*12,32,.52,.22,i*.128)
   }
  }
  if(kind==='hit'){voice('noise',3300,150,.41,.35);voice('triangle',305,58,.5,.24)}
  if(kind==='shield'||kind==='pulse'){
   voice('sine',kind==='shield'?820:135,kind==='shield'?240:1270,.45,.145)
   voice('noise',2200,610,.36,.11)
  }
  if(kind==='power')for(const [i,f] of [525,790,1050].entries())voice('sine',f,f*1.015,.21,.105,i*.055)
  if(kind==='beam'){voice('sawtooth',1120,90,.75,.08);voice('noise',7100,420,.83,.2)}
  if(kind==='warning')for(const i of [0,.24])voice('triangle',330,440,.21,.14,i)
 }
 return {update,fx,stop,get music(){return music},get sfx(){return sfx},
  toggle(k){
   if(k==='music'){music=!music;if(!music)stop()}else sfx=!sfx
   try{localStorage.setItem('sky.'+k,this[k]?'on':'off')}catch{}
  }}
}
