import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {taiwanRules,mahjongDeal,mahjongWin,mahjongScore,mahjongClaims,mahjongStrategy,mahjongView,settleMahjong,mountMahjong,sorted} from './web/mahjong.mjs'
import {MahjongRoom} from './mahjong-room.mjs'

const r={...taiwanRules(),dealer:0,round:0}
const complete=[0,1,2,9,10,11,18,19,20,5,6,7,14,15,16,28,28]
const hand=(h=complete,m=[],flowers=[])=>({h:[...h],m,flowers,out:[]})

test('Taiwanese deals rotate the extra tile, replace flowers and conserve all tiles',()=>{
 for(let dealer=0;dealer<4;dealer++){
  const g=mahjongDeal(false,dealer,[4,6],r)
  assert.equal(g.reserve.length,16)
  for(const [i,p] of g.players.entries()){
   assert.equal(p.h.length,i===dealer?17:16)
   assert.ok(p.h.every(t=>t<34))
  }
  const all=[...g.wall,...g.reserve,...g.players.flatMap(p=>[...p.h,...p.flowers])]
  assert.deepEqual(sorted(all),sorted(Array.from({length:144},(_,i)=>i<136?i%34:i-102)))
 }
})

test('Taiwanese win checks, waits and claims require five groups plus a pair',()=>{
 assert.ok(mahjongWin(complete,0,r))
 assert.ok(!mahjongWin(complete))
 assert.ok(!mahjongWin(complete.slice(3),0,r))
 assert.ok(mahjongWin(complete.slice(3),1,r))
 assert.ok(!mahjongScore(hand(complete.slice(3)),1,r))
 const waiting=hand(complete.slice(0,-1))
 assert.ok(mahjongClaims(waiting,28,false,{...r,from:0},1).some(c=>c.label==='Win'))
 const view=mahjongView([waiting,hand([]),hand([]),hand([])],[1000,1000,1000,1000],44)
 const plan=mahjongStrategy(waiting,0,r,view,3)
 assert.equal(plan.t,null)
 assert.deepEqual(plan.waits.map(w=>w.t),[28])
 const kong=hand(complete.slice(3),[[31,31,31,31]],[35,39])
 const result=mahjongScore(kong,1,{...r,kong:true})
 assert.equal(result.groups.length,6)
 assert.equal(result.tai,5)
 assert.deepEqual(result.rows.map(x=>x.key),['self','kong','match','match','dragon'])
})

test('30 + 10 per tai, dealer bonus on affected payments only, zero-tai wins allowed',()=>{
 const self=mahjongScore(hand(),1,r)
 assert.equal(self.tai,3)
 assert.deepEqual(settleMahjong(self,1,undefined,r),[-70,190,-60,-60])
 assert.deepEqual(settleMahjong(self,0,undefined,r),[210,-70,-70,-70])
 const open=mahjongScore(hand(complete.slice(3),[complete.slice(0,3)]),1,{...r,from:2})
 assert.equal(open.tai,0)
 assert.deepEqual(settleMahjong(open,1,2,r),[0,30,-30,0])
 assert.deepEqual(settleMahjong(open,1,0,r),[-40,40,0,0])
 const pure=mahjongScore(hand([0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5]),2,r)
 assert.equal(pure.tai,15)
})

test('one Mahjong portal opens both variants with independent saves and Taiwanese review',t=>{
 for(const file of ['web/index.html','i-tank.html']){
  const html=readFileSync(file,'utf8')
  assert.equal(html.match(/id="pickMahjong"/g).length,1)
  assert.match(html,/Hong Kong · Taiwanese/)
 }
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const saved=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}})
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
 const root={setAttribute(k,v){this[k]=v}},nodes={mahjong:root,pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k]},(lesson,dealer,dice,rules)=>{
  const g=mahjongDeal(false,dealer,dice,rules)
  if(rules.variant==='tw'){g.players[0]=hand();g.drawn=28}
  return g
 })
 const open=()=>nodes.pickMahjong.onclick()
 const click=dataset=>root.onclick({target:{closest:()=>({dataset})}})
 open()
 assert.match(root.innerHTML,/data-variant="hk"/)
 assert.match(root.innerHTML,/data-variant="tw"/)
 click({avatar:'4'});click({act:'exit'})
 const hk=saved.get('mahjong.match.v3')
 open();click({variant:'tw'})
 assert.doesNotMatch(root.innerHTML,/Play online|data-act="resume"|data-pay=/)
 click({avatar:'4'})
 assert.match(root.innerHTML,/incoming" data-t="16"/)
 assert.match(root.innerHTML,/Self-draw · 3 台/)
 click({act:'help'})
 assert.match(root.innerHTML,/五組面子/)
 assert.doesNotMatch(root.innerHTML,/Seven Pairs/)
 click({act:'help'});click({act:'exit'})
 open();click({act:'resume'})
 assert.equal(root['data-variant'],'tw')
 click({act:'selfDraw'})
 assert.match(root.innerHTML,/\+210 points/)
 assert.match(root.innerHTML,/門清一摸三/)
 assert.match(root.innerHTML,/Review all hands/)
 assert.equal(saved.get('mahjong.match.v3'),hk)
 click({act:'exit'});open();click({variant:'hk'});click({act:'resume'})
 assert.equal(root['data-variant'],'hk')
 assert.equal(JSON.parse(saved.get('mahjong.match.tw.v1')).g.end,0)
 click({act:'exit'})
})

test('friends rooms retain Hong Kong deals even when given Taiwanese settings',()=>{
 const room=new MahjongRoom({custom:r},0)
 room.join({},0);room.join({},0)
 room.act(0,{action:'start',rev:room.rev},0)
 assert.deepEqual(room.g.players.map(p=>p.h.length),[14,13,13,13])
})
