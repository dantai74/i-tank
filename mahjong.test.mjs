import test from 'node:test'
import assert from 'node:assert/strict'
import {mahjongWin,mahjongDeal,mahjongClaims,mountMahjong,takeMahjongTile,flowerFaan} from './web/mahjong.mjs'

test('practice deal conserves four copies of all 34 tile types',()=>{
 for(const lesson of [true,false]){
  const {wall,players}=mahjongDeal(lesson)
  assert.deepEqual(players.map(p=>p.h.length),[14,13,13,13])
  const all=[...wall,...players.flatMap(p=>[...p.h,...p.flowers])]
  assert.equal(all.length,144)
  assert.ok(players.every(p=>p.h.every(x=>x<34)))
  for(let t=34;t<42;t++)assert.equal(all.filter(x=>x===t).length,1)
  for(let t=0;t<34;t++)assert.equal(all.filter(x=>x===t).length,4)
 }
})
test('lesson has two winning draws and honors cannot form runs',()=>{
 const h=mahjongDeal(true).players[0].h.slice(0,-1)
 assert.deepEqual(Array.from({length:34},(_,i)=>i).filter(t=>mahjongWin([...h,t])),[20,23])
 assert.ok(!mahjongWin([27,28,29,30,30],3))
 assert.ok(!mahjongWin([7,8,9,33,33],3))
 assert.ok(mahjongWin([1,2,3,33,33],3))
 assert.ok(mahjongWin([0,0,0,1,1,1,2,2,2,3,4,5,7,7]))
})
test('chow requires next seat, pung and kong available to any seat',()=>{
 const p={h:[0,1,2,2,2,3,4],m:[]}
 assert.deepEqual(mahjongClaims(p,2,false).map(c=>c.label),['Kong','Pung'])
 assert.equal(mahjongClaims(p,2,true).filter(c=>c.label==='Chow').length,3)
})
test('beginner hint selects the lone dragon and rules and difficulty work independently',()=>{
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]})
 enterTable(nodes)
 const root=nodes.mahjong
 const click=act=>root.onclick({target:{closest:()=>({dataset:{act}})}})
 assert.doesNotMatch(root.innerHTML,/lone Green dragon/)
 click('help');click('lesson')
 assert.match(root.innerHTML,/lone Green dragon/)
 click('hint');assert.match(root.innerHTML,/3 Characters or 6 Characters/)
 click('level');assert.match(root.innerHTML,/Regular/);assert.match(root.innerHTML,/Coach on/)
 click('coach');click('level');assert.match(root.innerHTML,/Expert/);assert.match(root.innerHTML,/Coach off/)
 click('help');assert.match(root.innerHTML,/How to play/)
 assert.match(root.innerHTML.split('mjHelp')[0],/返回牌桌<\/span> Back to table/)
 assert.equal(root.innerHTML.match(/Back to table/g).length,2)
 click('help');assert.match(root.innerHTML,/玩法<\/span> Rules/)
 click('drop');click('exit')
 assert.equal(root.hidden,true);assert.equal(nodes.hangar.hidden,false)
})
test('incoming tile stays raised at the right even when lower than the sorted hand',t=>{
 t.mock.method(Math,'random',()=>.99999)
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]})
 enterTable(nodes)
 const root=nodes.mahjong
 const click=dataset=>root.onclick({target:{closest:()=>({dataset})}})
 click({act:'new'})
 const hand=()=>root.innerHTML.split('class="mjHand">')[1].split('</div>')[0]
 assert.match(hand(),/incoming" data-t="13"[^>]*New tile, 3 Characters[^<]*.*<\/button>$/)
 click({t:'0'});click({t:'1'})
 assert.match(hand(),/raised" data-t="1"/)
 assert.match(hand(),/incoming" data-t="13"/)
 click({t:'13'})
 assert.doesNotMatch(hand(),/incoming/)
 assert.match(root.innerHTML,/class="mjLatest"/)
 click({act:'exit'})
})

test('drawing the fourth 2 Bamboo offers a concealed or added Kong and a replacement',()=>{
 for(const exposed of [false,true]){
  const nodes={mahjong:{},pickMahjong:{},hangar:{}}
  const players=Array.from({length:4},()=>({h:[],m:[],out:[]}))
  const me=players[0]
  me.h=[0,1,2,5,6,7,21,22,27,27,10]
  if(exposed)me.m.push([10,10,10])
  else me.h.unshift(10,10,10)
  const g={players,wall:[8,12],turn:0,drawn:10}
  mountMahjong({getElementById:k=>nodes[k]},()=>g)
  enterTable(nodes)
  const root=nodes.mahjong
  assert.match(root.innerHTML,/Kong · 2 Bamboo/)
  root.onclick({target:{closest:()=>({dataset:{act:'kong10'}})}})
  assert.equal(me.m.length,1)
  assert.deepEqual([...me.m[0]],[10,10,10,10])
  assert.equal(me.h.length,11)
  assert.equal(g.drawn,8)
  assert.equal(g.wall.length,1)
  assert.equal((root.innerHTML.match(/mjBack/g)||[]).length,exposed?0:2)
  assert.match(root.innerHTML,/New tile, 9 Dots/)
  assert.doesNotMatch(root.innerHTML,/Kong · 2 Bamboo/)
 }
})

test('late discards group by seat, shrink and magnify without changing the hand',()=>{
 const g=mahjongDeal(true)
 for(const p of g.players)p.out=g.wall.splice(0,20)
 let overlay=''
 const root={insertAdjacentHTML:(_,html)=>{overlay=html},querySelector:k=>k==='.mjZoom'?{focus(){}}:null}
 const nodes={mahjong:root,pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]},()=>g)
 enterTable(nodes)
 assert.match(root.innerHTML,/mjRiver dense/)
 assert.equal(root.innerHTML.match(/class="mjStrip"/g).length,4)
 assert.ok(root.innerHTML.indexOf('data-view="0-0"')<root.innerHTML.indexOf('data-view="0-19"'))
 assert.equal(root.innerHTML.match(/class="mjRow"/g).length,4)
 assert.equal(root.innerHTML.match(/data-view=/g).length,80)
 const before=JSON.stringify(g)
 root.onclick({target:{closest:()=>({dataset:{view:'3-19'}})}})
 assert.match(overlay,/North 北 · /)
 root.onclick({target:{closest:()=>({dataset:{act:'closeView'},remove(){}})}})
 assert.equal(JSON.stringify(g),before)
})

test('bilingual controls and gallery inspect all 42 practice designs without changing play',()=>{
 const game=mahjongDeal(true),before=JSON.stringify(game)
 const dialog={setAttribute(){},showModal(){this.open=true},close(){this.onclose()},remove(){this.open=false},
  insertAdjacentHTML(_,html){this.zoom=html},querySelector(){return {focus(){}}}}
 const nodes={mahjong:{append(){}},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k],createElement:()=>dialog},()=>game)
 enterTable(nodes)
 const click=(node,dataset)=>node.onclick({stopPropagation(){},target:{closest:()=>({dataset})}})
 assert.match(nodes.mahjong.innerHTML,/打牌<\/span> Discard/)
 assert.match(nodes.mahjong.innerHTML,/提示<\/span> Hint/)
 click(nodes.mahjong,{act:'gallery'})
 assert.ok(dialog.open)
 assert.equal(dialog.innerHTML.match(/data-inspect=/g).length,42)
 assert.doesNotMatch(dialog.innerHTML,/undefined|NaN/)
 for(let i=0;i<42;i++){
  click(dialog,{inspect:String(i)})
  if(i<18&&i%9!==0)assert.equal((dialog.zoom.match(/<g transform=/g)||[]).length,i%9+1)
  if(i===9)assert.match(dialog.zoom,/一索 · 1 Bamboo/)
  if(i>=18&&i<27)assert.ok(dialog.zoom.includes('一二三四五六七八九'[i-18]+'<span class="mjWan">萬</span>'))
  if(i===31)assert.match(dialog.zoom,/redDragon/)
  if(i===32)assert.match(dialog.zoom,/greenDragon/)
  if(i===33)assert.match(dialog.zoom,/rect.*白板 · White dragon/)
  if(i>=34)assert.match(dialog.zoom,/bonusTile.*<svg.*<text/)
 }
 click(dialog,{act:'back'})
 assert.equal(dialog.open,false)
 assert.equal(JSON.stringify(game),before)
})

test('flower supplements repeat from the back after ordinary and Kong draws',()=>{
 const p={flowers:[]},wall=[38,20,41,5,3,34]
 assert.equal(takeMahjongTile(wall,p),20)
 assert.deepEqual(p.flowers,[34,38])
 assert.equal(takeMahjongTile(wall,p,true),5)
 assert.deepEqual(p.flowers,[34,38,41])
 assert.deepEqual(wall,[3])
 assert.equal(takeMahjongTile([37],p),undefined)
 assert.deepEqual(mahjongClaims({h:[],m:[]},34,true),[])
 assert.equal(mahjongWin([34,34],4),false)
})
test('flower faan scores seat matches, no flowers and non-stacking quartets',()=>{
 for(let i=0;i<4;i++){
  assert.equal(flowerFaan([],i),1)
  assert.equal(flowerFaan([34+i,38+i],i),2)
  assert.equal(flowerFaan([34+(i+1)%4],i),0)
  assert.equal(flowerFaan([34,35,36,37,38+i],i),3)
  assert.equal(flowerFaan([34,35,36,37,38,39,40,41],i),4)
 }
})

function enterTable(nodes,avatar='4'){
 nodes.pickMahjong.onclick()
 nodes.mahjong.onclick({target:{closest:()=>({dataset:{avatar}})}})
}
test('one tap picks a zodiac avatar and opponents stay distinct across hands',()=>{
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]})
 nodes.pickMahjong.onclick()
 const root=nodes.mahjong
 assert.equal(root.innerHTML.match(/data-avatar=/g).length,13)
 const click=dataset=>root.onclick({target:{closest:()=>({dataset})}})
 const portraits=()=>[...root.innerHTML.matchAll(/class="mjAvatar"[^>]*>([^<]+)/g)].map(m=>m[1])
 click({avatar:'4'})
 const first=portraits()
 assert.equal(first.length,4)
 assert.equal(first[3],'🐲')
 assert.equal(new Set(first).size,4)
 for(const name of ['South 南','West 西','North 北','You 東'])assert.ok(root.innerHTML.includes(name))
 click({act:'new'})
 assert.deepEqual(portraits(),first)
 click({act:'exit'})
 enterTable(nodes,'random')
 assert.equal(new Set(portraits()).size,4)
})

import {mahjongScore,mahjongPayment} from './web/mahjong.mjs'
const mjExample={h:[0,1,2,3,4,5,6,7,8,28,28],m:[[3,4,5]],flowers:[]}
const mjMixed={...mjExample,m:[[2,2,2]]}
test('worked examples and all payout tiers conserve the points at the table',()=>{
 const byDiscard=mahjongScore(mjMixed,0,{from:1}),self=mahjongScore(mjMixed,0)
 assert.equal(byDiscard.faan,4);assert.equal(self.faan,5)
 assert.deepEqual(mahjongPayment(byDiscard.base,0,1),[64,-32,-16,-16])
 assert.deepEqual(mahjongPayment(self.base,0),[144,-48,-48,-48])
 for(const base of [1,2,4,8,16,24,32,48,64])for(let i=0;i<4;i++)for(const from of [null,0,1,2,3]){
  if(i===from)continue
  const changes=mahjongPayment(base,i,from)
  assert.equal(changes.reduce((a,b)=>a+b),0)
  assert.equal(changes[i],base*(from===null?6:4))
 }
})
test('zero-faan wins, wind stacking, concealed Kong and winning events',()=>{
 const chicken={h:[0,1,2,9,10,11,18,19,20,28,28],m:[[3,3,3]],flowers:[35]}
 assert.equal(mahjongScore(chicken,0,{from:1}).base,1)
 const east=[27,27,27,27];east.concealed=true
 const hand={...chicken,m:[east]}
 const score=mahjongScore(hand,0,{kong:true,last:true})
 assert.deepEqual(score.rows.map(r=>r.key).sort(),['closed','kong','last','round','self','wind'])
 assert.equal(mahjongScore(chicken,0,{from:3,rob:true}).faan,1)
 assert.ok(mahjongScore(mjExample,0).rows.some(r=>r.key==='runs'))
})
test('choose all Pungs over lower scoring runs and cap a pure hand',()=>{
 const s=mahjongScore({h:[0,0,0,1,1,1,2,2,2,5,5,5,8,8],m:[],flowers:[]},1)
 assert.equal(s.faan,8);assert.equal(s.base,64);assert.equal(s.raw,13)
 assert.ok(s.rows.some(r=>r.key==='pungs'))
 assert.ok(!s.rows.some(r=>r.key==='runs'))
})
test('all six limit patterns, Little Three Dragons and Thirteen Orphans discard claims',()=>{
 const cases={
  big:[31,31,31,32,32,32,33,33,33,0,1,2,3,3],
  winds:[27,27,27,28,28,28,29,29,29,30,30,30,1,1],
  littleWinds:[27,27,27,28,28,28,29,29,29,30,30,6,7,8],
  honors:[27,27,27,28,28,28,31,31,31,32,32,32,29,29],
  gates:[9,9,9,10,11,12,13,14,15,16,17,17,17,11],
  orphans:[0,8,9,17,18,26,27,28,29,30,31,32,33,0]
 }
 for(const [key,h] of Object.entries(cases)){
  assert.ok(mahjongWin(h))
  const s=mahjongScore({h,m:[],flowers:[]},0)
  assert.equal(s.rows[0].key,key);assert.equal(s.faan,8)
 }
 assert.equal(mahjongClaims({h:cases.orphans.slice(1),m:[]},0,false)[0].label,'Win')
 const little=mahjongScore({h:[31,31,31,32,32,32,33,33,0,1,2,9,10,11],m:[],flowers:[35]},0,{from:1})
 assert.equal(little.raw,6)
 assert.deepEqual(little.rows.map(r=>r.key),['closed','small'])
})
test('opponent wins a discard, settles once, and next hand retains balances',()=>{
 const g=mahjongDeal(true),nodes={mahjong:{},pickMahjong:{},hangar:{}}
 g.players[1]={...mjMixed,h:mjMixed.h.slice(0,-1),out:[]}
 g.players[0].h[13]=28;g.drawn=28
 let first=true
 mountMahjong({getElementById:k=>nodes[k]},()=>{if(first){first=false;return g}return mahjongDeal(true)})
 enterTable(nodes)
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 click({t:'13'})
 assert.equal(g.end,1)
 assert.deepEqual(g.receipt.balances,[968,1064,984,984])
 assert.match(nodes.mahjong.innerHTML,/Explain hand/)
 assert.match(nodes.mahjong.innerHTML,/data-act="review"[^<]+<\/button><button class="gold" data-act="new"/)
 assert.equal(nodes.mahjong.innerHTML.match(/data-act="new"/g).length,2)
 assert.equal(nodes.mahjong.innerHTML.match(/class="mjReviewSeat/g).length,4)
 assert.deepEqual(g.players[0].discards,[{t:28,claimed:true}])
 assert.match(nodes.mahjong.innerHTML,/class="mjTaken"/)
 assert.ok(nodes.mahjong.innerHTML.indexOf('class="mjReview"')<nodes.mahjong.innerHTML.lastIndexOf('data-act="new"'))
 click({act:'help'});assert.match(nodes.mahjong.innerHTML,/144 points/)
 click({act:'help'});click({act:'new'})
 assert.match(nodes.mahjong.innerHTML,/968 pts/)
 assert.match(nodes.mahjong.innerHTML,/1064 pts/)
})

import {mahjongExample} from './web/mahjong.mjs'
test('parallel rulebook has a Chinese-only column and playable examples for every award',()=>{
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]})
 enterTable(nodes)
 nodes.mahjong.onclick({target:{closest:()=>({dataset:{act:'help'}})}})
 const html=nodes.mahjong.innerHTML
 const pairs=[...html.matchAll(/lang="zh-HK">([\s\S]*?)<\/(?:p|span|h2|h3|b|div)>/g)]
 assert.ok(pairs.length>55)
 for(const [,content] of pairs)assert.doesNotMatch(content.replace(/<[^>]+>/g,''),/[a-z]/i)
 const keys='chicken self closed runs dragon wind round bare match quartet kong rob last mixed pungs small pure big littleWinds winds orphans gates honors'.split(' ')
 assert.equal(html.match(/class="mjSample"/g).length,keys.length+1)
 for(const key of keys){
  const {p,score}=mahjongExample(key)
  assert.ok(mahjongWin(p.h,p.m.length),key)
  assert.ok(score.rows.some(r=>r.key===key),key)
  const all=[...p.h,...p.m.flat()]
  assert.ok(all.every(t=>all.filter(x=>x===t).length<=4),key)
 }
})

import {mahjongRound,eligibleWin} from './web/mahjong.mjs'
test('a full match requires sixteen dealer changes, with repeats on wins and draws',()=>{
 for(let pos=0;pos<16;pos++){
  const dealer=pos%4
  for(const winner of [dealer,-1])assert.equal(mahjongRound(pos,winner).next,pos)
  const step=mahjongRound(pos,(dealer+1)%4)
  assert.equal(step.round,Math.floor(pos/4))
  assert.equal(step.next,pos+1)
  assert.equal(step.complete,pos===15)
  const g=mahjongDeal(false,dealer,[2,5])
  assert.equal(g.turn,dealer)
  assert.equal(g.players[dealer].h.length,14)
  assert.equal(g.drawn===undefined,dealer!==0)
 }
})
test('seat awards rotate with the dealer and round wind, including flowers',()=>{
 const p={h:[0,1,2,9,10,11,18,19,20,31,31],m:[[29,29,29]],flowers:[36]}
 const x=mahjongScore(p,0,{dealer:2,round:2,from:1})
 assert.deepEqual(x.rows.map(r=>r.key),['wind','round','match'])
 assert.equal(eligibleWin(p,0,{dealer:1,round:2,from:1},{min:3}),null)
 assert.equal(eligibleWin(p,0,{dealer:2,round:2,from:1},{min:3}).faan,3)
 const limit=mahjongScore(mahjongExample('orphans').p,0,{cap:13})
 assert.equal(limit.faan,13);assert.equal(limit.base,384)
})
test('resume restores a concealed Kong and selected discard, with no redeal',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const store=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}})
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 const game=mahjongDeal(true)
 game.players[0].h=[0,1,2,5,6,7,21,22,27,27,10,10,10,10]
 game.drawn=10;game.wall=[8,12]
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 mountMahjong({getElementById:k=>nodes[k]},()=>game)
 enterTable(nodes)
 click({act:'kong10'});click({t:'0'});click({act:'exit'})
 mountMahjong({getElementById:k=>nodes[k]},()=>assert.fail('unexpected new hand'))
 nodes.pickMahjong.onclick()
 assert.match(nodes.mahjong.innerHTML,/Resume/)
 click({act:'resume'})
 assert.equal(nodes.mahjong.innerHTML.match(/mjBack/g).length,2)
 assert.match(nodes.mahjong.innerHTML,/raised" data-t="0"/)
 assert.match(nodes.mahjong.innerHTML,/New tile, 9 Dots/)
 click({act:'exit'})
})

test('discarder-only charges North alone, preserves self-draw and works after seat rotation',()=>{
 assert.deepEqual(mahjongPayment(8,0,3,true),[32,0,0,-32])
 assert.deepEqual(mahjongPayment(8,0,null,true),[48,-16,-16,-16])
 for(let i=0;i<4;i++)for(let from=0;from<4;from++)if(from!==i){
  const delta=mahjongPayment(8,i,from,true)
  assert.equal(delta[i],32);assert.equal(delta[from],-32)
  assert.equal(delta.filter(Boolean).length,2)
 }
})
test('payment picker saves the rule and updates the receipt and guide',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),store=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}})
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
 const g=mahjongDeal(true),nodes={mahjong:{},pickMahjong:{},hangar:{}}
 g.players[1]={...mjMixed,h:mjMixed.h.slice(0,-1),out:[]}
 g.players[0].h[13]=28;g.drawn=28
 const open=()=>{mountMahjong({getElementById:k=>nodes[k]},()=>g);nodes.pickMahjong.onclick()}
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 open();assert.match(nodes.mahjong.innerHTML,/data-pay="split" aria-pressed="true"/)
 click({pay:'only'});click({avatar:'4'});click({act:'exit'})
 store.delete('mj.discardOnly')
 open();click({act:'resume'});click({t:'13'})
 assert.match(nodes.mahjong.innerHTML,/Discarder pays all/)
 assert.deepEqual(JSON.parse(store.get('mahjong.match.v3')).g.receipt.change,[-64,64,0,0])
 click({act:'help'});assert.match(nodes.mahjong.innerHTML,/Only the discarder pays/)
})

import {houseSettings,settleMahjong} from './web/mahjong.mjs'
test('flower modes control the wall, supplements and flower scoring',()=>{
 for(const flowers of ['normal','off','wild']){
  const r=houseSettings(0,{flowers})
  const g=mahjongDeal(false,0,[],r)
  const tiles=[...g.wall,...g.players.flatMap(p=>[...p.h,...p.flowers])]
  assert.equal(tiles.length,flowers==='off'?136:144)
  assert.equal(tiles.filter(x=>x>=34).length,flowers==='off'?0:8)
  if(flowers!=='normal')assert.ok(g.players.every(p=>!p.flowers.length))
  assert.equal(mahjongScore(mjMixed,0,{...r,from:2}).faan,flowers==='normal'?4:3)
  if(flowers==='wild')assert.equal(takeMahjongTile([1,41],{flowers:[]},false,r),41)
 }
})
test('wild tiles fill missing runs, eyes and orphans and cannot be claimed',()=>{
 for(const wild of ['flowers','white']){
  const r=houseSettings(0,{wild}),t=wild==='white'?33:34
  const p={h:[0,1,2,9,10,11,19,21,27,27,27,29,29,t],m:[],flowers:[]}
  assert.deepEqual(mahjongScore(p,0,r).substitutions,[[t,20]])
  assert.deepEqual(mahjongClaims(p,t,true,r),[])
  p.h=[0,1,2,9,10,11,19,20,21,27,27,27,29,t]
  assert.deepEqual(mahjongScore(p,0,r).substitutions,[[t,29]])
  p.h=[0,8,9,17,18,26,27,28,29,30,31,32,0,t]
  assert.equal(mahjongScore(p,0,r).rows[0].key,'orphans')
 }
})
test('Seven Pairs is optional and pairs do not score as honor triplets',()=>{
 const p={h:[0,0,3,3,9,9,11,11,20,20,27,27,31,31],m:[],flowers:[35]}
 assert.equal(mahjongScore(p,0),null)
 assert.equal(mahjongScore(p,0,{pairs:true,from:2}).raw,5)
 p.h[13]=34
 assert.equal(mahjongScore(p,0,{pairs:true,wild:'flowers',from:2}).raw,5)
})
test('uncapped points extend beyond thirteen and repeat and responsibility settle once',()=>{
 const p={h:[0,0,0,1,1,1,2,2,2,5,5,5,8,8],m:[],flowers:[]}
 const r={cap:0,retained:true,repeat:'faan'}
 const score=mahjongScore(p,0,r)
 assert.equal(score.faan,14);assert.equal(score.base,512)
 assert.equal(mahjongScore(p,0,{...r,cap:10}).faan,10)
 const doubled=mahjongScore(mjMixed,0,{retained:true,repeat:'double'})
 assert.deepEqual(settleMahjong(doubled,0,null,{liability:true},2),[288,0,-288,0])
 assert.deepEqual(settleMahjong(doubled,0,1,{liability:true},2),[192,-96,-48,-48])
})
test('one discard pays both winners, starts at 500 and ends a single-hand match',()=>{
 const g=mahjongDeal(true),nodes={mahjong:{},pickMahjong:{},hangar:{}}
 for(const i of [1,2])g.players[i]={...mjMixed,h:mjMixed.h.slice(0,-1),out:[]}
 g.players[0].h[13]=28;g.drawn=28
 mountMahjong({getElementById:k=>nodes[k]},()=>g)
 nodes.pickMahjong.onclick()
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 for(const [setting,option] of [['multi','1'],['points','0'],['length','0']])click({setting,option})
 click({avatar:'4'});click({t:'13'})
 assert.deepEqual(g.winners,[1,2])
 assert.deepEqual(g.receipt.balances,[404,564,564,468])
 assert.match(nodes.mahjong.innerHTML,/Final rankings/)
 assert.equal(nodes.mahjong.innerHTML.match(/Explain hand/g).length,2)
})

import {roundAfter} from './web/mahjong.mjs'
test('single, East, half and full lengths respect dealer retention and shared wins',()=>{
 for(const length of [1,4,8,16]){
  const pos=length-1,dealer=pos%4,other=(dealer+1)%4
  assert.equal(roundAfter(pos,{end:other},{length}).complete,true)
  assert.equal(roundAfter(pos,{end:-1},{length}).complete,length===1)
  assert.equal(roundAfter(pos,{end:other,winners:[other,dealer]},{length}).complete,length===1)
  assert.equal(roundAfter(pos,{},{length}).complete,false)
 }
})
test('custom settings survive resume and synchronize the two flower controls',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),store=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}})
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 const open=()=>{mountMahjong({getElementById:k=>nodes[k]},()=>mahjongDeal(true));nodes.pickMahjong.onclick()}
 open()
 for(const [setting,option] of Object.entries({min:'3',cap:'3',flowers:'2',pairs:'1',multi:'1',liability:'1',repeat:'1',length:'2',points:'3'}))click({setting,option})
 assert.match(nodes.mahjong.innerHTML,/data-setting="wild" data-option="2" aria-pressed="true"/)
 click({avatar:'3'});click({act:'exit'})
 store.delete('mj.house')
 open();click({act:'resume'})
 assert.match(nodes.mahjong.innerHTML,/5000 pts/)
 assert.match(nodes.mahjong.innerHTML,/5–∞/)
 click({act:'help'})
 assert.match(nodes.mahjong.innerHTML,/Seven Pairs/)
 assert.match(nodes.mahjong.innerHTML,/Repeat dealer/)
 assert.match(nodes.mahjong.innerHTML,/Wildcards · Flowers/)
 assert.doesNotMatch(nodes.mahjong.innerHTML,/undefined|NaN/)
})

import {mahjongView,mahjongStrategy} from './web/mahjong.mjs'
const strategyRules={...houseSettings(),dealer:0,round:0}
const publicGame=()=>Array.from({length:4},()=>({h:[],out:[],m:[],flowers:[]}))
test('unseen counts include concealed opponents but exclude the river and exposed sets',()=>{
 const ps=publicGame()
 ps[0].h=[0,1,2,5,6,7,10,10,10,21,22,27,27,32]
 ps[1].out=[20,20];ps[2].m=[[23,23,23]]
 const analyze=()=>mahjongStrategy(ps[0],0,strategyRules,mahjongView(ps,[1,1,1,1],40),3,32)
 const plan=analyze()
 assert.deepEqual(plan.waits.map(w=>[w.t,w.n]),[[20,2],[23,1]])
 assert.equal(plan.outs,3)
 Object.defineProperty(ps[3],'h',{get(){throw Error('Read the hidden hand')}})
 assert.deepEqual(analyze(),plan)
 ps[3].out=[23]
 assert.deepEqual(analyze().waits.map(w=>w.t),[20])
})
test('Master avoids feeding an opponent showing three groups in one suit',()=>{
 const ps=publicGame()
 ps[0].h=[4,9,10,11,13,14,15,18,19,20,24,25,26,32]
 ps[1].m=[[0,1,2],[3,4,5],[6,7,8]];ps[1].out=[32,9,11]
 const view=mahjongView(ps,[1500,500,1000,1000],19)
 const expert=mahjongStrategy(ps[0],0,strategyRules,view,2)
 const master=mahjongStrategy(ps[0],0,strategyRules,view,3)
 assert.equal(expert.t,4);assert.equal(master.t,32)
 assert.ok(master.risk<expert.risk);assert.equal(master.outs,expert.outs)
})
test('coaching respects the minimum, including self-draw-only waits',()=>{
 const ps=publicGame()
 ps[0]={h:[0,1,2,9,10,11,18,19,20,28],m:[[3,3,3]],flowers:[35],out:[]}
 const analyze=min=>mahjongStrategy(ps[0],0,{...strategyRules,min},mahjongView(ps,[1,1,1,1],30))
 assert.equal(analyze(0).waits[0].claim,0)
 assert.equal(analyze(1).waits[0].claim,null)
 assert.equal(analyze(3).waits.length,0)
})
test('starting strength and in-game changes leave the preset and current hand alone',()=>{
 const g=mahjongDeal(true),nodes={mahjong:{},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]},()=>g)
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 nodes.pickMahjong.onclick()
 click({mode:'1'});click({strength:'3'});click({avatar:'4'})
 assert.match(nodes.mahjong.innerHTML,/大師<\/span> Master/)
 assert.match(nodes.mahjong.innerHTML,/3–8 番/)
 const before=JSON.stringify(g)
 click({act:'level'})
 assert.match(nodes.mahjong.innerHTML,/初級<\/span> Beginner/)
 assert.match(nodes.mahjong.innerHTML,/3–8 番/)
 assert.equal(JSON.stringify(g),before)
})

test('clean table remembers its layout and keeps the last discard and claims visible',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const store=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}})
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
 const root={setAttribute(k,v){this[k]=v}},nodes={mahjong:root,pickMahjong:{},hangar:{}}
 const doc={getElementById:k=>nodes[k]}
 const click=act=>root.onclick({target:{closest:()=>({dataset:{act}})}})
 mountMahjong(doc,lesson=>{assert.equal(lesson,false);return mahjongDeal(true)})
 enterTable(nodes)
 click('clean')
 assert.equal(root['data-clean'],'true')
 assert.doesNotMatch(root.innerHTML,/mjNote|mjEstimate|Drew |data-act="hint"/)
 click('exit')
 const saved=JSON.parse(store.get('mahjong.match.v3'))
 saved.g.last={by:3,t:0}
 saved.g.players[3].out=[0]
 saved.g.players[0].h.pop()
 delete saved.g.drawn
 saved.choices=[{label:'Chow',take:[1,2],i:0}]
 store.set('mahjong.match.v3',JSON.stringify(saved))
 mountMahjong(doc);nodes.pickMahjong.onclick();click('resume')
 assert.equal(root['data-clean'],'true')
 assert.match(root.innerHTML,/mjLatest.*North 北.*1 Dots/)
 assert.match(root.innerHTML,/data-act="c0"/)
 assert.match(root.innerHTML,/data-act="pass"/)
 click('clean')
 assert.match(root.innerHTML,/mjNote/)
 click('exit')
})

test('drag cancels below threshold and discards once immediately above it',()=>{
 const g=mahjongDeal(true),root={},nodes={mahjong:root,pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]},()=>g)
 enterTable(nodes)
 const el={dataset:{t:'13'},offsetHeight:60,style:{setProperty(){},removeProperty(){}},
  classList:{add(){},remove(){}},setPointerCapture(){},hasPointerCapture:()=>false}
 const at=(y,x=0)=>({target:{closest:()=>el},button:0,pointerId:1,clientY:y,clientX:x})
 root.onpointerdown(at(100));root.onpointermove(at(70));root.onpointerup(at(70))
 root.onclick(at(70))
 assert.deepEqual(g.players[0].out,[])
 root.onpointerdown(at(100));root.onpointermove(at(40,90));root.onpointercancel(at(40,90))
 assert.deepEqual(g.players[0].out,[])
 root.onpointerdown(at(100));root.onpointermove(at(47))
 assert.deepEqual(g.players[0].discards.map(d=>d.t),[32])
 root.onpointerup(at(40));root.onclick(at(40))
 assert.deepEqual(g.players[0].discards.map(d=>d.t),[32])
 assert.match(root.innerHTML,/mjLastRow.*mjWall/)
 assert.match(root.innerHTML,/mjActions.*You 東/)
 root.onclick({target:{closest:()=>({dataset:{act:'exit'}})}})
})

test('a winning Kong replacement waits for a decision and retains its bonuses',()=>{
 for(const declare of [false,true]){
  const g=mahjongDeal(true),nodes={mahjong:{},pickMahjong:{},hangar:{}}
  g.players[0].h=[0,1,2,5,6,7,21,22,27,27,10,10,10,10]
  g.drawn=10;g.wall=[23]
  for(const p of g.players.slice(1))p.h=[]
  mountMahjong({getElementById:k=>nodes[k]},()=>g)
  enterTable(nodes)
  const click=act=>nodes.mahjong.onclick({target:{closest:()=>({dataset:{act}})}})
  click('clean');click('kong10')
  assert.equal(g.end,undefined)
  assert.match(nodes.mahjong.innerHTML,/自摸<\/span> Self-draw/)
  assert.match(nodes.mahjong.innerHTML,/data-act="drop"/)
  if(declare){
   click('selfDraw')
   assert.equal(g.end,0)
   assert.ok(g.receipt.context.kong&&g.receipt.context.last)
   assert.ok(g.receipt.rows.some(row=>row.key==='kong'))
  }else{
   click('drop')
   assert.equal(g.end,-1)
   assert.match(nodes.mahjong.innerHTML,/覆盤 · All hands/)
   assert.equal(g.receipt,undefined)
   assert.deepEqual(g.players[0].out,[23])
  }
  click('exit')
 }
})

test('shuffle and tile effects recover from phone interruptions across hands',t=>{
 const saved=['window','localStorage','navigator'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)])
 t.after(()=>{for(const [key,d] of saved)if(d)Object.defineProperty(globalThis,key,d);else delete globalThis[key]})
 const contexts=[],pulses=[],hits=[]
 class AudioContext{
  state='running'
  currentTime=0
  sampleRate=8000
  constructor(){contexts.push(this)}
  async resume(){this.state='running'}
  createBuffer(_,length){return {getChannelData:()=>new Float32Array(length)}}
  createBufferSource(){return {connect(){},start:at=>hits.push(at)}}
 }
 Object.defineProperty(globalThis,'window',{configurable:true,value:{AudioContext}})
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{vibrate:p=>pulses.push(p)}})
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>k==='mj.style'?'{"sample":0,"music":false}':null,setItem(){}}})
 const nodes={mahjong:{},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]},()=>{
  const game=mahjongDeal(true)
  game.players[0].h[13]=game.drawn=23
  return game
 })
 const click=dataset=>nodes.mahjong.onclick({target:{closest:()=>({dataset})}})
 enterTable(nodes)
 assert.ok(hits.at(-1)>1.3)
 click({act:'selfDraw'})
 contexts[0].state='interrupted'
 hits.length=0
 click({act:'new'})
 assert.equal(contexts[0].state,'running')
 assert.ok(hits.at(-1)>1.3)
 assert.equal(pulses.filter(p=>p.length>10).length,2)
 click({act:'selfDraw'})
 contexts[0].state='closed'
 hits.length=0
 click({act:'new'})
 assert.equal(contexts.length,2)
 const count=hits.length
 click({t:'0'})
 assert.ok(hits.length>count)
 click({act:'exit'})
})

test('computer thinking times vary within a bounded range at each level',async t=>{
 const {thinkingTime}=await import('./web/mahjong.mjs')
 let roll=0
 t.mock.method(Math,'random',()=>roll)
 for(let level=0;level<4;level++){
  roll=0
  const quick=thinkingTime(level,1)
  roll=.999
  const slow=thinkingTime(level,1)
  assert.ok(quick>350&&slow<1300&&slow-quick>180)
  assert.ok(thinkingTime(level,3)>slow)
 }
})
