import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dealerStreak,flowerVictory,taiwanRules,mahjongDeal,mahjongWin,mahjongScore,mahjongClaims,mahjongStrategy,mahjongView,settleMahjong,mountMahjong,sorted} from './web/mahjong.mjs'
import {MahjongRoom} from './mahjong-room.mjs'

const r={...taiwanRules({advanced:false}),dealer:0,round:0}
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
 assert.match(root.innerHTML,/Play online/)
 assert.doesNotMatch(root.innerHTML,/data-act="resume"|data-pay=/)
 click({avatar:'4'})
 assert.match(root.innerHTML,/incoming" data-t="16"/)
 assert.match(root.innerHTML,/Self-draw · 4 台/)
 click({act:'help'})
 assert.match(root.innerHTML,/五組面子/)
 assert.doesNotMatch(root.innerHTML,/Seven Pairs/)
 click({act:'help'});click({act:'exit'})
 open();click({act:'resume'})
 assert.equal(root['data-variant'],'tw')
 click({act:'selfDraw'})
 assert.match(root.innerHTML,/\+240 points/)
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

test('Taiwanese advanced patterns use the actual winning tile and avoid duplicated bonuses',()=>{
 const rules={...taiwanRules(),dealer:0,round:0}
 const keys=(h,ctx={},flowers=[])=>mahjongScore(hand(h,[],flowers),1,{...rules,...ctx}).rows.map(x=>x.key)
 assert.ok(keys(complete).includes('single'))
 const dragons=[31,31,31,32,32,32,33,33,33,0,1,2,9,10,11,27,27]
 const awards=keys(dragons)
 assert.ok(awards.includes('bigDragons')&&awards.includes('hidden3'))
 assert.ok(!awards.includes('dragon'))
 const winds=[27,27,27,28,28,28,29,29,29,30,30,30,31,31,31,32,32]
 const big=keys(winds)
 assert.ok(big.includes('bigWinds')&&big.includes('hidden5')&&big.includes('honors'))
 assert.ok(!big.includes('wind')&&!big.includes('round'))
 const completingTriplet=[...winds.slice(1),27]
 assert.ok(keys(completingTriplet,{from:2}).includes('hidden4'))
 const runs=[0,1,2,9,10,11,18,19,20,5,6,7,8,8,14,15,16]
 assert.ok(keys(runs,{from:2}).includes('flat'))
 assert.ok(!keys(runs,{from:2},[34]).includes('flat'))
 assert.ok(!keys(runs).includes('flat'))
 assert.ok(keys(runs,{},[34,35,36,37]).includes('quartet'))
})
test('custom base, rate and dealer repeats affect only applicable Taiwanese payments',()=>{
 const rules=taiwanRules({stake:50,rate:20,groups:4,reserve:0})
 assert.equal(rules.groups,5)
 assert.equal(rules.reserve,16)
 assert.equal(taiwanRules({rate:-20}).rate,10)
 const streak=dealerStreak([{position:1},{position:2},{position:2}],2)
 assert.equal(streak,2)
 const score=mahjongScore(hand(),1,{...rules,dealer:2,streak})
 assert.equal(score.base,130)
 assert.deepEqual(settleMahjong(score,1,null,rules),[-130,490,-230,-130])
 assert.deepEqual(settleMahjong(score,1,0,rules),[-130,130,0,0])
 assert.equal(dealerStreak([{position:1}],2),0)
})
test('flower wins use the selected rules and the correct payer in an online room',()=>{
 const room=new MahjongRoom({variant:'tw'},0)
 for(let i=0;i<4;i++)room.join({},0)
 room.start(0)
 const players=room.g.players
 for(const p of players)p.flowers=[]
 players[1].flowers=[34,35,36,37,38,39,40]
 players[2].flowers=[41]
 assert.equal(flowerVictory(players,taiwanRules({flowerWins:'eight'})),null)
 assert.ok(room.finishFlowers())
 assert.equal(room.g.end,1)
 assert.deepEqual(room.g.receipt.change,[0,110,-110,0])
 players[1].flowers.push(players[2].flowers.pop())
 assert.equal(flowerVictory(players,room.r).flowerWin,'eight')
 assert.equal(flowerVictory(players,taiwanRules({flowerWins:'off'})),null)
})
test('Mandarin announcement previews prefer the Taiwanese voice and switch back to Cantonese',t=>{
 const old={speechSynthesis:globalThis.speechSynthesis,SpeechSynthesisUtterance:globalThis.SpeechSynthesisUtterance}
 t.after(()=>Object.assign(globalThis,old))
 const spoken=[]
 let voices=['zh-CN','zh-HK','zh-Hant-TW'].map(lang=>({lang}))
 globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 globalThis.speechSynthesis={getVoices:()=>voices,speak:u=>spoken.push([u.lang,u.text]),cancel(){}}
 const panel={showModal(){}}
 const nodes={mahjong:{querySelector:()=>null,append(){}},pickMahjong:{},hangar:{}}
 mountMahjong({getElementById:k=>nodes[k],createElement:()=>panel})
 nodes.pickMahjong.onclick()
 nodes.mahjong.onclick({target:{closest:()=>({dataset:{act:'style'}})}})
 const click=dataset=>panel.onclick({stopPropagation(){},target:{closest:()=>({dataset})}})
 click({switch:'mandarin'})
 for(const call of ['Chow','Kong','Win','Self'])click({call})
 assert.deepEqual(spoken,['碰','吃','槓','胡了','自摸'].map(word=>['zh-Hant-TW',word]))
 click({switch:'voice'})
 assert.deepEqual(spoken.at(-1),['zh-HK','碰'])
 voices=[]
 click({switch:'mandarin'})
 assert.match(panel.innerHTML,/Install a Mandarin voice/)
})
