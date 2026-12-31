// Hong Kong practice table. Three suits followed by winds and dragons.
const honors=['East','South','West','North','Red','Green','White']
const mjInk=['#173f76','#00714e','#bb292a']
function pips(n,bamboo){
 const svg=body=>'<svg aria-hidden="true" viewBox="0 0 100 104">'+body+'</svg>'
 if(n===1&&bamboo)return svg(`
  <path fill="#006646" d="M48 56Q15 64 5 99Q37 84 53 68L27 101Q59 88 67 58Z"/>
  <path fill="#133e72" d="M23 27Q34 9 50 24L83 43Q91 61 67 77Q39 81 35 45L31 30Z"/>
  <path fill="#009565" d="M22 28Q33 6 51 23L55 39Q36 31 33 27Z"/>
  <path fill="#ba2726" d="M25 24L5 32L26 31ZM39 43Q41 72 68 75L57 51ZM27 18L24 4L37 15L43 3L46 20Z"/>
  <path fill="#fff5cf" d="M48 38Q64 29 91 49L62 58Z"/>
  <path fill="#006646" d="M47 38Q59 30 95 48L74 49L88 56L68 54L77 62Q56 60 47 38Z"/>
  <path fill="none" stroke="#ecbc48" stroke-width="3" d="M55 40L78 47M53 45L69 54M50 74L46 87H36M63 75L68 87H79"/>
  <circle cx="34" cy="22" r="5" fill="white"/><circle cx="34" cy="22" r="3" fill="#112e43"/>`)
 if(n===1)return svg('<circle cx="50" cy="52" r="46" fill="#143d71"/><circle cx="50" cy="52" r="40" stroke="#fff2cb" stroke-width="3" fill="#006b53"/>'+
  Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 50 52)" d="M50 15Q36 27 50 34Q64 27 50 15" fill="#faf0cd"/>').join('')+
  '<circle cx="50" cy="52" r="18" fill="#bd2926" stroke="#fff4cd" stroke-width="3"/><circle cx="50" cy="52" r="7" fill="#fff4cd"/>')
 const layouts=bamboo?['','17','168','0268','02468','012678','1345678','01235678','012345678']:['','17','048','0268','02468','023568','0483567','01235678','012345678']
 const colors=(bamboo?['','11','211','1001','10201','111111','2111000','11110000','212111000']:['','10','102','0110','01210','112222','1112222','00000000','111222000'])[n-1]
 return svg([...layouts[n-1]].map((v,i)=>{
  let x=50+(v%3-1)*(n===3?32:29),y=52+(Math.floor(v/3)-1)*33
  if(n===2)y=i?75:29
  if(n===7&&!bamboo){x=[23,50,77,27,73,27,73][i];y=[14,23,32,60,60,89,89][i]}
  if(n===8&&!bamboo){x=i%2?68:32;y=13+26*Math.floor(i/2)}
  const color=mjInk[colors[i]]
  if(!bamboo){
   const r=n===2?21:n<=5?16:n===8?12:13
   return '<g transform="translate('+x+' '+y+') scale('+r/16+')" fill="'+color+'"><circle r="16"/><circle r="10" stroke="#fff4d0" stroke-width="3"/><circle r="4" fill="#fff4d0"/></g>'
  }
  if(n===8){x=[12,36,64,88,12,36,64,88][i];y=[27,27,27,27,77,77,77,77][i]}
  const angle=n===8?[24,-24,24,-24,-24,24,-24,24][i]:0
  const scale=n===2?1.38:n<=4||n===6?1.22:1
  return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')" fill="'+color+'"><path d="M-6-14H6L5-2H7V2H5L6 14H-6L-5 2H-7V-2H-5Z"/><path d="M-8-15H8V-11H-8ZM-8 11H8V15H-8Z"/><path stroke="#ffefbb" stroke-width="1.7" d="M-2-10V-3M-2 3V10M-5 0H5"/></g>'
 }).join(''))
}
const mjArt=Array.from({length:18},(_,t)=>pips(t%9+1,t>=9))
const flowerNames=['Plum','Orchid','Chrysanthemum','Bamboo','Spring','Summer','Autumn','Winter']
const flowerFaces='梅蘭菊竹春夏秋冬'
const whiteFrame='<svg aria-hidden="true" viewBox="0 0 100 104" fill="none" stroke="#163f82"><rect x="14" y="5" width="72" height="94" rx="3" stroke-width="7"/><rect x="23" y="14" width="54" height="76" stroke-width="3"/><path stroke-width="5" d="M14 25H23M14 79H23M77 25H86M77 79H86M35 5V14M65 5V14M35 90V99M65 90V99"/></svg>'
function flowerArt(i){
 const bloom=(x,y,n,color,r)=>'<g transform="translate('+x+' '+y+')">'+Array.from({length:n},(_,j)=>
  '<ellipse cy="-'+r*.68+'" rx="'+r*(n>8?.2:.44)+'" ry="'+r*.69+'" fill="'+color+'" transform="rotate('+360*j/n+')"/>').join('')+'<circle r="'+r*.32+'" fill="#ffcd55"/></g>'
 const stem='<path stroke="#116747" fill="none" stroke-width="4" d="M27 97Q62 72 65 31M49 76L27 60"/><path fill="#00845a" d="M50 79Q69 55 94 60Q79 77 50 79M42 85Q24 67 6 73Q20 88 42 85"/>'
 const art=[
  stem+bloom(66,30,5,'#b51f34',16)+bloom(28,56,5,'#dd4152',12),
  stem+bloom(66,33,5,'#77377c',19)+'<path fill="#176944" d="M37 94Q7 31 19 39L41 81Q38 29 47 33L43 95"/>',
  stem+bloom(65,36,16,'#cf4815',21)+bloom(65,36,10,'#ffa930',13),
  '<path stroke="#087b4d" stroke-width="8" d="M44 99L48 72M49 68L53 41M54 37L58 8"/><path fill="#075641" d="M52 46Q70 14 95 18Q81 39 52 46M51 45Q85 40 89 61ZM47 76Q13 74 9 40Q39 50 47 76M48 70Q67 68 83 90Z"/>',
  stem+bloom(66,33,6,'#e34769',15)+bloom(26,57,5,'#cc3254',10)+bloom(74,72,5,'#f68182',10),
  '<g transform="translate(62 44)" stroke="#de5722" stroke-width="5">'+Array.from({length:12},(_,j)=>'<path d="M0 -24V-33" transform="rotate('+j*30+')"/>').join('')+'<circle r="17" fill="#ffb23a"/></g><path stroke="#205a94" stroke-width="5" fill="none" d="M5 82Q24 71 48 82T95 82M5 95Q24 84 48 95T95 95"/>',
  '<path fill="#c3431c" d="M53 92L47 72L14 62L29 56L16 37L40 44L38 32L49 36L63 8L69 36L83 31L78 48L97 42L84 61L90 67L61 73Z"/><path stroke="#863523" stroke-width="4" d="M45 99L62 36"/>',
  '<g transform="translate(58 56)" stroke="#175895" stroke-width="5" fill="none">'+Array.from({length:6},(_,j)=>'<path d="M0 0V-40M-12 -31L0 -20L12 -31" transform="rotate('+60*j+')"/>').join('')+'</g>'
 ]
 return '<svg aria-hidden="true" viewBox="0 0 100 104">'+art[i]+'<text x="1" y="27" font-size="31" font-weight="900" fill="'+(i<4?'#163f82':'#b42124')+'">'+(i%4+1)+'</text></svg>'
}
const bonusArt=flowerNames.map((_,i)=>flowerArt(i))
export function flowerFaan(flowers,seatIndex){
 if(!flowers.length)return 1
 return [34,38].reduce((total,base)=>{
  const set=flowers.filter(t=>t>=base&&t<base+4)
  return total+(set.length===4?2:Number(set.includes(base+seatIndex)))
 },0)
}
// Ordinary draws take the top (array end). All supplements come from the opposite end.
export function takeMahjongTile(wall,p,supplement=false,rules={}){
 let t=supplement?wall.shift():wall.pop()
 while(t>=34&&normalFlowers(rules)){
  p.flowers.push(t)
  t=wall.shift()
 }
 return t
}
const chineseTile=t=>t>=34?flowerFaces[t-34]:t<27?'一二三四五六七八九'[t%9]+'筒索萬'[Math.floor(t/9)]:['東風','南風','西風','北風','紅中','發財','白板'][t-27]
const mjLabels={'‹ Arcade':'返回',Beginner:'初級',Regular:'中級',Expert:'高級',Master:'大師','Coach on':'教學開','Coach off':'教學關',Rules:'玩法',Tiles:'全牌','Back to table':'返回牌桌','Guided hand':'教學牌局','Next hand':'下一局',Pass:'過',Hint:'提示',Discard:'打牌',Win:'食糊','Self-draw':'自摸',Kong:'槓',Pung:'碰',Chow:'吃'}
const faces='東南西北中發白'
const suits=['Dots','Bamboo','Characters']
const nameOf=t=>t>=34?flowerNames[t-34]+(t<38?" flower":" season"):t<27?(t%9+1)+' '+suits[Math.floor(t/9)]:honors[t-27]+(t<31?' wind':' dragon')
export const sorted=h=>h.slice().sort((a,b)=>a-b)
export function minus(h,tiles){
 const a=h.slice()
 for(const t of tiles){
  const i=a.indexOf(t)
  if(i<0)return null
  a.splice(i,1)
 }
 return a
}
// Practice house rules. The rules screen and the receipt use the same awards.
const matchModes=[
 {name:'Beginner',zh:'初級',min:0,cap:8},
 {name:'Standard',zh:'標準',min:3,cap:8},
 {name:'Advanced',zh:'進階',min:3,cap:13}
]
const houseFields={
 min:['起糊番數','Minimum faan',[0,1,3,5]],
 cap:['封頂','Maximum faan',[8,10,13,0],['8','10','13','無限 · Unlimited']],
 flowers:['花牌','Flowers',['normal','off','wild'],['補花 · Traditional','不用 · Off','百搭 · Wild']],
 wild:['百搭','Wildcards',['none','white','flowers'],['無 · None','白板 · White','花牌 · Flowers']],
 pairs:['七對子','Seven Pairs',[false,true]],
 multi:['一炮多響','Multiple winners',[false,true]],
 liability:['包自摸','Responsibility',[false,true]],
 repeat:['連莊','Repeat dealer',['none','faan','double'],['無 · None','加一番 · +1','雙倍 · Double']],
 length:['局數','Match length',[1,4,8,16],['一局 · Single','東圈 · East','半場 · Half','全場 · Full']],
 points:['起始分數','Starting points',[500,1000,2000,5000]]
}
export function houseSettings(mode=0,custom={}){
 const settings={...matchModes[mode],flowers:'normal',wild:'none',pairs:false,multi:false,liability:false,repeat:'none',length:16,points:1000}
 for(const [key,[,,values]] of Object.entries(houseFields))if(values.includes(custom[key]))settings[key]=custom[key]
 if(settings.wild==='flowers'||settings.flowers==='wild'){settings.flowers='wild';settings.wild='flowers'}
 return settings
}
export function wildTile(t,r){return r.wild==='flowers'?t>=34:r.wild==='white'&&t===33}
function normalFlowers(r){return r.wild!=='flowers'&&(!r.flowers||r.flowers==='normal')}
function mjBase(faan){return mjPoints[faan]??2*mjBase(faan-2)}
export function roundAfter(pos,g,r){
 const step=mahjongRound(pos,g.winners?.includes(pos%4)?pos%4:g.end)
 return {...step,complete:g.end!==undefined&&(r.length===1||step.next>=r.length)}
}
export function settleMahjong(score,winner,from,r,liable){
 if(r.variant==='tw'){
  const delta=[0,0,0,0]
  for(let i=0;i<4;i++)if(i!==winner&&(from==null||from===i)){
   const amount=score.base+(winner===score.dealer||i===score.dealer?score.dealerTai*r.rate:0)
   delta[i]-=amount;delta[winner]+=amount
  }
  return delta
 }
 const base=score.base*(score.double?2:1)
 if(r.liability&&from==null&&liable!=null){
  const change=[0,0,0,0]
  change[winner]=6*base;change[liable]=-6*base
  return change
 }
 return mahjongPayment(base,winner,from,r.discardOnly)
}
const mjSaveKey='mahjong.match.v3'
export function mahjongRound(position,winner){
 const dealer=position%4,round=Math.floor(position/4)
 const next=position+Number(winner!=null&&winner>=0&&winner!==dealer)
 return {dealer,round,next,complete:next===16}
}
function windOf(i,dealer){return (i+4-dealer)%4}
function roundLabel(pos){return honors[Math.floor(pos/4)]+' '+faces[Math.floor(pos/4)]+'圈 · '+(pos%4+1)+'/4'}
export function eligibleWin(p,i,context,rules){
 const score=mahjongScore(p,i,context)
 return score&&score.faan>=rules.min?score:null
}
const mjPoints=[1,2,4,8,16,24,32,48,64,96,128,192,256,384]
const mjAwards={
 seven:[4,'七對子','Seven Pairs','Seven distinct pairs, all concealed. A four-of-a-kind cannot count twice.'],
 dealer:[1,'連莊','Repeat dealer','The dealer kept the seat after a win or a draw.'],
 chicken:[0,'雞糊','Chicken hand','In Beginner a hand without other awards wins one base point.'],
 self:[1,'自摸','Self-draw','The winner drew the winning tile. All three opponents pay double.'],
 closed:[1,'門清','Concealed','No exposed groups. A concealed Kong or a winning discard keeps this award.'],
 runs:[1,'平糊','All Chows','All four groups are runs. The pair can be any tile.'],
 dragon:[1,'三元牌','Dragon group','Each matching group of three or four dragons earns one.'],
 wind:[1,'門風','Seat wind','A triplet or Kong of your own wind.'],
 round:[1,'圈風','Round wind','A triplet or Kong matching the current round. When your seat matches the round, both wind awards apply.'],
 bare:[1,'無花','No flowers','The winner collected no flowers or seasons.'],
 match:[1,'正花','Seat flower','A flower or season matches your seat number. Each match counts separately.'],
 quartet:[2,'一台花','Complete set','All four flowers or all four seasons. Replaces the seat match in this set.'],
 kong:[1,'槓上開花','After a Kong','The replacement draw for a Kong completed your hand. This stacks with self-draw.'],
 rob:[1,'搶槓','Robbing a Kong','The winning tile came from a player upgrading an exposed Pung. That player pays as the discarder.'],
 last:[1,'海底撈月','Last tile','The winner drew the final tile from the wall.'],
 mixed:[3,'混一色','Mixed one suit','One numbered suit together with winds or dragons.'],
 pungs:[3,'對對糊','All Pungs','All four groups are triplets or Kongs.'],
 small:[5,'小三元','Little Three Dragons','Two dragon groups and a pair of the third dragon. Replaces the individual dragon awards.'],
 pure:[7,'清一色','Pure one suit','Every tile belongs to the same numbered suit.'],
 big:[8,'大三元','Big Three Dragons','Three dragon triplets or Kongs.'],
 littleWinds:[8,'小四喜','Little Four Winds','Three wind groups and a pair of the fourth wind.'],
 winds:[8,'大四喜','Big Four Winds','Triplets or Kongs of all four winds.'],
 orphans:[8,'十三么','Thirteen Orphans','One of each wind, dragon, 1 and 9 of every suit, plus a duplicate of any one.'],
 gates:[8,'九子連環','Nine Gates','A concealed hand of one suit with 1112345678999 plus any tile of that suit.'],
 honors:[8,'字一色','All Honors','Only winds and dragons.']
}
const orphanTiles=[0,8,9,17,18,26,27,28,29,30,31,32,33]
function isOrphans(h){return h.length===14&&orphanTiles.every(t=>h.includes(t))&&h.every(t=>orphanTiles.includes(t))}
// Branch on the lowest remaining tile so ambiguous hands can be scored every way.
function mjGroups(hand,open,visit,target=4){
 if(hand.length!==2+3*(target-open)||hand.some(t=>t>=34))return false
 function solve(h,pair,groups){
  if(!h.length)return !!pair&&visit(groups,pair)
  const x=h[0],choices=[[x,x,x]]
  if(!pair)choices.push([x,x])
  if(x<27&&x%9<7)choices.push([x,x+1,x+2])
  return choices.some(group=>{
   const rest=minus(h,group)
   return rest&&(group.length===2?solve(rest,group,groups):solve(rest,pair,[...groups,group]))
  })
 }
 return solve(sorted(hand),null,[])
}
export function mahjongWin(hand,open=0,r={}){
 return (r.variant!=='tw'&&!open&&isOrphans(hand))||mjGroups(hand,open,()=>true,r.groups||4)
}
function bonusRows(flowers,i,add){
 if(!flowers.length)add('bare')
 for(const base of [34,38]){
  const set=flowers.filter(t=>t>=base&&t<base+4)
  if(set.length===4)add('quartet',sorted(set))
  else if(set.includes(base+i))add('match',[base+i])
 }
}
// Enumerate completed groups instead of trying 34^n wildcard assignments.
// Each step consumes the lowest real tile. Missing members use wildcards.
function wildcardHands(real,count,open,visit){
 const known=[...real,...open.flat()]
 const used=Array(34).fill(0)
 for(const t of known)used[t]++
 const seen=new Set()
 function search(h,left,pair,groups,fill){
  if(!h.length&&!left){
   if(!pair)return false
   const key=sorted(fill).join(',')
   if(seen.has(key))return false
   seen.add(key)
   return visit(fill)
  }
  const x=h[0],targets=[]
  const starts=x===undefined?Array.from({length:34},(_,i)=>i):[x]
  for(const t of starts){
   if(!pair)targets.push([t,t])
   if(groups>=4)continue
   targets.push([t,t,t])
   if(t<27)for(let a=t-(x===undefined?0:2);a<=t;a++)
    if(a>=0&&Math.floor(a/9)===Math.floor((a+2)/9))targets.push([a,a+1,a+2])
  }
  for(const group of targets){
   const rest=h.slice(),missing=[]
   for(const t of group){
    const at=rest.indexOf(t)
    if(at<0)missing.push(t)
    else rest.splice(at,1)
   }
   if(missing.length>left)continue
   for(const t of missing)used[t]++
   const stop=missing.every(t=>used[t]<=4)&&search(rest,left-missing.length,pair||group.length===2,groups+Number(group.length===3),fill.concat(missing))
   for(const t of missing)used[t]--
   if(stop)return true
  }
  return false
 }
 return search(sorted(real),count,false,open.length,[])
}
// Taiwanese starter table. The shared receipt/AI score field is measured in tai here.
const twFields={
 stake:['底','Base',[10,20,30,50,100]],
 rate:['每台','Points per tai',[5,10,20,30,50]],
 advanced:['進階台種','Advanced hands',[false,true]],
 streaks:['連莊拉莊','Dealer streaks',[false,true]],
 flowerWins:['花胡','Flower wins',['off','eight','both'],['關 Off','八仙 Eight','八仙 + 七搶一 Both']],
 multi:houseFields.multi,length:houseFields.length,points:houseFields.points
}
export function taiwanRules(custom={}){
 const r={variant:'tw',name:'Taiwanese · 台灣十六張',groups:5,min:0,cap:0,flowers:'normal',wild:'none',
  length:16,points:1000,discardOnly:true,reserve:16,stake:30,rate:10,advanced:true,streaks:true,flowerWins:'both',multi:false}
 for(const [k,[,,values]] of Object.entries(twFields))if(values.includes(custom?.[k]))r[k]=custom[k]
 return r
}
export function dealerStreak(history,position){
 let n=0
 for(let i=history.length-1;i>=0&&history[i].position===position;i--)n++
 return n
}
export function flowerVictory(players,r){
 if(r.variant!=='tw'||r.flowerWins==='off')return null
 const winner=players.findIndex(p=>p.flowers?.length===8)
 if(winner>=0)return {winner,flowerWin:'eight'}
 if(r.flowerWins==='both'){
  const seven=players.findIndex(p=>p.flowers?.length===7),from=players.findIndex(p=>p.flowers?.length===1)
  if(seven>=0&&from>=0)return {winner:seven,flowerWin:'steal',from}
 }
 return null
}
const advancedAwards={
 single:[1,'獨聽','Single wait','Only one tile type could complete this hand.'],
 flat:[2,'平胡','All sequences','Win by discard with five runs, no flowers or honors and at least two waits.'],
 allOpen:[2,'全求人','All exposed','Five open groups, then a discard completes the pair.'],
 hidden3:[2,'三暗刻','Three concealed triplets','Includes concealed Kongs. A triplet completed by discard is open.'],
 hidden4:[5,'四暗刻','Four concealed triplets','Four triplets or Kongs made without a discard.'],
 hidden5:[8,'五暗刻','Five concealed triplets','All five triplets or Kongs made without a discard.'],
 littleDragons:[4,'小三元','Little Three Dragons','Two dragon sets and a dragon pair. Replaces dragon bonuses.'],
 bigDragons:[8,'大三元','Big Three Dragons','Three dragon sets. Replaces dragon bonuses.'],
 littleWinds:[8,'小四喜','Little Four Winds','Three wind sets and a wind pair. Replaces wind bonuses.'],
 bigWinds:[16,'大四喜','Big Four Winds','All four wind sets. Replaces wind bonuses.'],
 quartet:[2,'一台花','Flower quartet','All four flowers or seasons replace the matching seat bonus.']
}
const flowerAwards={
 eight:[8,'八仙過海','Eight flowers','Collect all eight flowers and seasons. Everyone else pays.'],
 steal:[8,'七搶一','Seven steals one','Collect seven while another player holds the eighth. Only that player pays.']
}
function twScoreResult(tai,ctx,rows,groups){
 const dealerTai=1+(ctx.streaks?2*(ctx.streak||0):0)
 return {tai,faan:tai,raw:tai,base:ctx.stake+ctx.rate*tai,dealer:ctx.dealer??0,dealerTai,rows,groups}
}
function singleWait(p){
 const rest=p.h.slice(0,-1),all=rest.concat(p.m.flat())
 for(let t=0;t<34;t++){
  if(t===p.h.at(-1)||all.filter(x=>x===t).length>=4)continue
  if(mjGroups([...rest,t],p.m.length,()=>true,5))return false
 }
 return true
}
const twAwards={
 ...advancedAwards,...flowerAwards,
 chicken:[0,'基本胡','Basic win','Five groups and a pair qualify even without bonuses.'],
 self:[1,'自摸','Self-draw','Draw your winning tile with an open hand.'],
 closed:[1,'門清','Concealed','Win on a discard with no exposed groups.'],
 closedSelf:[3,'門清一摸三','Concealed self-draw','Includes the concealed and self-draw bonuses.'],
 match:mjAwards.match,wind:mjAwards.wind,round:mjAwards.round,dragon:mjAwards.dragon,
 rob:mjAwards.rob,kong:mjAwards.kong,last:mjAwards.last,
 pungs:[4,'碰碰胡','All Pungs','Five triplets or Kongs and a pair.'],
 mixed:[4,'混一色','Half flush','One suit plus honors.'],
 pure:[8,'清一色','Full flush','One suit without honors.'],
 honors:[8,'字一色','All honors','Only winds and dragons.']
}
function taiwanScore(p,i,ctx){
 if(ctx.flowerWin){
  const key=ctx.flowerWin
  return twScoreResult(8,ctx,[{key,tiles:p.flowers,faan:8}],[...p.m,sorted(p.h)])
 }
 let single
 const all=[...p.h,...p.m.flat()],seat=windOf(i,ctx.dealer??0)
 const suitsUsed=new Set(all.filter(t=>t<27).map(t=>Math.floor(t/9)))
 let best=null
 mjGroups(p.h,p.m.length,(parts,pair)=>{
  const groups=[...p.m,...parts],rows=[]
  const add=(key,tiles)=>rows.push({key,tiles,faan:twAwards[key][0]})
  const closed=p.m.every(m=>m.concealed),last=[p.h.at(-1)]
  if(closed)add(ctx.from==null?'closedSelf':'closed',p.h)
  else if(ctx.from==null)add('self',last)
  for(const key of ['kong','rob','last'])if(ctx[key])add(key,last)
  const flowers=p.flowers||[]
  for(const base of [34,38]){
   const suite=flowers.filter(t=>t>=base&&t<base+4)
   if(ctx.advanced&&suite.length===4)add('quartet',suite)
   else if(suite.includes(base+seat))add('match',[base+seat])
  }
  const sets=groups.filter(m=>m[0]===m[1])
  const dragons=sets.filter(m=>m[0]>=31),winds=sets.filter(m=>m[0]>=27&&m[0]<31)
  const dragonBonus=ctx.advanced&&(dragons.length===3||dragons.length===2&&pair[0]>=31)
  const windBonus=ctx.advanced&&(winds.length===4||winds.length===3&&pair[0]>=27&&pair[0]<31)
  if(dragonBonus)add(dragons.length===3?'bigDragons':'littleDragons',dragons.flat().concat(dragons.length===2?pair:[]))
  else for(const m of dragons)add('dragon',m)
  if(windBonus)add(winds.length===4?'bigWinds':'littleWinds',winds.flat().concat(winds.length===3?pair:[]))
  else for(const m of winds){
   if(m[0]===27+seat)add('wind',m)
   if(m[0]===27+(ctx.round??0))add('round',m)
  }
  if(ctx.advanced){
   single??=singleWait(p)
   const exposed=p.m.filter(m=>!m.concealed).length
   const flat=!sets.length&&!flowers.length&&all.every(t=>t<27)&&ctx.from!=null&&!single
   if(flat)add('flat',all)
   if(exposed===5&&ctx.from!=null)add('allOpen',pair)
   else if(single)add('single',last)
   const hidden=sets.filter(m=>m.concealed||parts.includes(m))
   if(ctx.from!=null&&pair[0]!==last[0]&&!parts.some(m=>m[0]!==m[1]&&m.includes(last[0]))){
    const k=hidden.findIndex(m=>parts.includes(m)&&m[0]===last[0])
    if(k>=0)hidden.splice(k,1)
   }
   if(hidden.length>=3)add('hidden'+hidden.length,hidden.flat())
  }
  if(sets.length===5)add('pungs',sets.flat())
  if(!suitsUsed.size)add('honors',all)
  else if(suitsUsed.size===1)add(all.some(t=>t>=27)?'mixed':'pure',all)
  if(!rows.length)add('chicken',all)
  const tai=rows.reduce((sum,row)=>sum+row.faan,0)
  if(!best||tai>best.tai)best=twScoreResult(tai,ctx,rows,[...groups,pair])
  return false
 },5)
 return best
}
function taiwanExamples(r){
 const run=[[0,1,2],[9,10,11],[18,19,20],[5,6,7],[14,15,16]]
 const triplet=t=>[t,t,t]
 const examples=[
  ['single','Only South completes this pair.','只可胡南風做眼。',[...run,[28,28]]],
  ['flat','Win by discard on 5 or 8 Bamboo, without flowers.','無花無字，聽五索、八索，胡別人打出的牌。',[...run,[8,8]]],
  ['hidden5','Keep all five triplets concealed. A discard may complete the pair.','五組暗刻，單吊可胡別人打出的牌。',[...[0,4,10,15,21].map(triplet),[27,27]]],
  ['bigDragons','The three dragon sets replace individual dragon bonuses.','三組三元牌，毋須再加單組台數。',[...[31,32,33].map(triplet),...run.slice(0,2),[28,28]]],
  ['littleWinds','Three wind sets and the fourth wind as the pair.','三組風牌，餘下一風做眼。',[...[27,28,29].map(triplet),...run.slice(0,2),[30,30]]],
  ['steal','The seven-flower player wins. The holder of Winter pays.','七花者胡牌，持有冬花者付分。',[[34,35,36,37],[38,39,40],[41]]],
  ['eight','One player collected both complete sets.','一人集齊四季與四花。',[[34,35,36,37],[38,39,40,41]]]
 ]
 return examples.filter(([key])=>activeAward(key,r)).map(([key,en,zh,sets])=>{
  const [n,chinese,english]=twAwards[key]
  return '<details><summary>'+chinese+' · '+english+' · '+n+' 台</summary>'+mjPair(en,zh)+
   '<div class="mjSample">'+sets.map(set=>'<div>'+set.map(t=>tile(t)).join('')+'</div>').join('')+'</div></details>'
 }).join('')
}
function activeAward(k,r){
 if(k in flowerAwards)return r.flowerWins==='both'||k==='eight'&&r.flowerWins==='eight'
 return r.advanced||!(k in advancedAwards)
}
function taiwanGuide(r){
 const base=r.stake+3*r.rate,extra=r.rate*(1+(r.streaks?2*r.streak:0))
 return '<section class="mjGuide">'+mjPair('Taiwanese · 16 tiles','台灣麻將 · 十六張','h2')+
  mjPair('Start with 16 tiles. The dealer starts with 17. Complete five groups and one pair. Each Kong counts as one group.','每人十六張，莊家十七張。五組面子加一對眼即可胡牌。每槓算一組。')+
  '<div class="mjMini mjWinning">'+[[0,1,2],[9,10,11],[21,22,23],[5,6,7],[31,31,31],[27,27]].map(m=>'<div>'+m.map(t=>tile(t)).join('')+'</div>').join('')+'</div>'+
  mjPair('Drag up to discard. Chow only from the previous seat. Pung, Kong or win from any opponent. Declare a self-draw or discard to continue.','向上拖動打牌。只可吃上家，任何一家打牌都可碰、槓或胡。自摸可選胡牌或繼續打牌。')+
  mjPair('Replace flowers and Kongs from the back. Keep 16 tiles in reserve. LEFT counts playable tiles. The dealer stays after winning or a draw.','花牌和槓從尾補牌，保留十六張。剩餘數只計可摸的牌。莊家胡牌或流局則連莊。')+
  mjPair('Table scoring · 0 tai minimum','本桌計分 · 零台起胡','h3')+
  mjPair('Discarder pays. On self-draw each opponent pays. Base '+r.stake+' + '+r.rate+' per tai.','放銃者付，自摸三家付。底 '+r.stake+'，每台 '+r.rate+'。')+
  mjPair('Each payment involving the dealer adds 1 tai'+(r.streaks?' plus 2 per repeat':'')+'. Current extra: '+extra+'.','莊家收付加一台'+(r.streaks?'，每連莊再加兩台':'')+'。本局加 '+extra+' 分。')+
  mjPair('A 3-tai non-dealer self-draw earns '+(base*3+extra)+' points.','閒家自摸三台，合共 '+(base*3+extra)+' 分。')+
  (r.flowerWins==='off'?'':mjPair('Eight flowers win immediately from all three.'+(r.flowerWins==='both'?' A 7–1 split ends the hand with the single flower holder paying.':''),'八仙過海立即胡牌，三家付。'+(r.flowerWins==='both'?'七搶一由持一花者獨付。':'')))+
  (r.advanced?mjPair('Only one possible winning tile earns Single wait. All sequences requires a discard, multiple waits, no flowers and no honors. Dragon and wind patterns replace their individual bonuses.','獨聽只可胡一種牌。平胡須吃胡、多面聽、無花無字。三元及四喜牌型不重複計單組。'):'')+
  mjPair('Only these bonuses apply. Concealed self-draw includes both component bonuses.','本版只計以下台種。門清一摸三不重複計門清及自摸。')+
  taiwanExamples(r)+
  Object.entries(twAwards).filter(([k])=>activeAward(k,r)).map(([, [n,zh,en]])=>mjPair(en+' · '+n+' tai',zh+' · '+n+' 台')).join('')+'</section>'
}
export function mahjongScore(p,i,context={}){
 if(context.variant==='tw')return taiwanScore(p,i,context)
 if(p.h.length!==14-p.m.length*3)return null
 const wild=p.h.filter(t=>wildTile(t,context))
 if(!wild.length)return naturalScore(p,i,context)
 const real=p.h.filter(t=>!wildTile(t,context))
 let best=null
 function visit(fill){
  if(fill.length!==wild.length)return false
  let j=0
  const h=p.h.map(t=>wildTile(t,context)?fill[j++]:t)
  const result=naturalScore({...p,h},i,context)
  if(result&&(!best||result.raw>best.raw))best={...result,substitutions:wild.map((t,k)=>[t,fill[k]])}
  return best&&(context.quick?best.faan>=(context.min||0):best.faan===(context.cap??8))
 }
 if(!p.m.length){
  for(const duplicate of orphanTiles){
   const fill=minus([...orphanTiles,duplicate],real)
   if(fill&&visit(fill))return best
  }
  for(let suit=0;suit<27;suit+=9)for(let k=0;k<9;k++){
   const fill=minus([0,0,0,1,2,3,4,5,6,7,8,8,8,k].map(t=>t+suit),real)
   if(fill&&visit(fill))return best
  }
  if(context.pairs){
   const unique=[...new Set(real)]
   if(unique.length<=7&&unique.every(t=>real.filter(x=>x===t).length<=2)){
    const fill=unique.filter(t=>real.indexOf(t)===real.lastIndexOf(t))
    for(const start of [27,0,9,18]){
     const copies=fill.slice()
     for(let t=start;t<Math.min(34,start+9)&&copies.length<wild.length;t++)if(!unique.includes(t))copies.push(t,t)
     if(visit(copies))return best
    }
   }
  }
 }
 wildcardHands(real,wild.length,p.m,visit)
 return best
}
function naturalScore(p,i,context){
 if(p.h.some(t=>t>=34))return null
 const wind=windOf(i,context.dealer??0),cap=context.cap??8
 const all=[...p.h,...p.m.flat()],numbered=all.filter(x=>x<27)
 const oneSuit=new Set(numbered.map(t=>Math.floor(t/9))).size===1
 const gates=oneSuit&&numbered.length===14&&!p.m.length&&minus(numbered.map(t=>t%9),[0,0,0,1,2,3,4,5,6,7,8,8,8])
 let best=null
 function evaluate(parts,pair,seven=false){
  const groups=[...p.m,...parts],sets=groups.filter(a=>a.length>=3&&a[0]===a[1])
  const dragons=sets.filter(a=>a[0]>=31),winds=sets.filter(a=>a[0]>=27&&a[0]<31)
  const rows=[],add=(key,tiles=[])=>rows.push({key,tiles,faan:mjAwards[key][0]===8?(cap||13):mjAwards[key][0]})
  const winning=[p.h.at(-1)]
  if(!pair)add('orphans',all)
  else if(gates)add('gates',all)
  else if(winds.length===4)add('winds',winds.flat())
  else if(winds.length===3&&pair[0]>=27&&pair[0]<31)add('littleWinds',[...winds.flat(),...pair])
  else if(dragons.length===3)add('big',dragons.flat())
  else if(!numbered.length)add('honors',all)
  else{
   if(context.from==null)add('self',winning)
   if(context.kong)add('kong',winning)
   if(context.rob)add('rob',winning)
   if(context.last)add('last',winning)
   if(p.m.every(a=>a.concealed))add('closed',p.h)
   if(seven)add('seven',all)
   else if(!sets.length)add('runs',groups.flat())
   if(sets.length===4)add('pungs',sets.flat())
   if(oneSuit)add(numbered.length===all.length?'pure':'mixed',all)
   if(dragons.length===2&&pair[0]>=31)add('small',[...dragons.flat(),...pair])
   else for(const d of dragons)add('dragon',d)
   for(const w of winds){
    if(w[0]===27+wind)add('wind',w)
    if(w[0]===27+(context.round??0))add('round',w)
   }
   if(normalFlowers(context))bonusRows(p.flowers||[],wind,add)
   if(!rows.length&&!(context.retained&&context.repeat==='faan'&&i===(context.dealer??0)))add('chicken',all)
  }
  const repeat=i===(context.dealer??0)&&context.retained
  if(repeat&&context.repeat==='faan')add('dealer')
  const raw=rows.reduce((n,r)=>n+r.faan,0),faan=cap?Math.min(raw,cap):raw
  if(!best||raw>best.raw)best={raw,faan,base:mjBase(faan),double:!!repeat&&context.repeat==='double',rows,groups:seven?parts:pair?[...groups,pair]:[sorted(all)]}
  return false
 }
 if(context.pairs&&!p.m.length&&new Set(p.h).size===7&&p.h.every(t=>p.h.indexOf(t)!==p.h.lastIndexOf(t))){
  evaluate([...new Set(sorted(p.h))].map(t=>[t,t]),[],true)
 }
 if(!p.m.length&&isOrphans(p.h))evaluate([],null)
 else mjGroups(p.h,p.m.length,evaluate)
 return best
}
export function mahjongPayment(base,winner,from,discardOnly=false){
 if(discardOnly&&from!=null){
  const change=[0,0,0,0]
  change[winner]=4*base
  change[from]=-4*base
  return change
 }
 const change=[0,1,2,3].map(i=>i===winner?0:-base*(from==null||from===i?2:1))
 change[winner]=-change.reduce((sum,x)=>sum+x,0)
 return change
}
export function mahjongClaims(p,t,next,context={},i=0){
 const choices=[]
 if(t>=34||wildTile(t,context))return choices
 if(mahjongScore({...p,h:[...p.h,t]},i,context))choices.push({label:'Win',take:[]})
 if(minus(p.h,[t,t,t]))choices.push({label:'Kong',take:[t,t,t]})
 if(minus(p.h,[t,t]))choices.push({label:'Pung',take:[t,t]})
 if(next&&t<27)for(let a=t-2;a<=t;a++){
  if(a<0||Math.floor(a/9)!==Math.floor((a+2)/9))continue
  const take=minus([a,a+1,a+2],[t])
  if(minus(p.h,take))choices.push({label:'Chow',take})
 }
 return choices
}
// Keep claimed discards in the review without counting them twice during play.
export function recordDiscard(p,t){
 p.discards??=p.out.map(t=>({t}))
 p.discards.push({t})
 p.out.push(t)
}
export function takeDiscard(p){
 p.discards??=p.out.map(t=>({t}))
 p.discards.at(-1).claimed=true
 p.out.pop()
}
export function mahjongDeal(lesson=false,dealer=0,dice=[],rules={}){
 const wall=Array.from({length:144},(_,i)=>i<8?34+i:(i-8)%34)
 if(rules.flowers==='off')wall.splice(0,8)
 for(let i=wall.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[wall[i],wall[j]]=[wall[j],wall[i]]
 }
 // Two dice cut the shuffled wall in stacks of two, before the dealer draws.
 if(dice.length)wall.push(...wall.splice(0,2*((dice[0]+dice[1])%12)))
 const players=Array.from({length:4},()=>({h:[],m:[],out:[],flowers:[]}))
 if(rules.variant==='tw')lesson=false
 if(lesson){
  if(normalFlowers(rules))players[0].flowers.push(wall.splice(wall.indexOf(34),1)[0])
  players[0].h=[0,1,2,5,6,7,10,10,10,21,22,27,27,32]
  for(const t of players[0].h)wall.splice(wall.indexOf(t),1)
 }
 const size=3*(rules.groups||4)+1
 const order=players.slice(dealer).concat(players.slice(0,dealer))
 for(const [i,p] of order.entries())while(p.h.length<size+Number(i===0))p.h.push(wall.pop())
 if(normalFlowers(rules))for(const p of order){
  const dealt=p.h.filter(t=>t>=34)
  p.flowers.push(...dealt)
  p.h=p.h.filter(t=>t<34)
  for(let k=dealt.length;k>0;k--)p.h.push(takeMahjongTile(wall,p,true))
 }
 const reserve=rules.reserve?{reserve:wall.splice(0,rules.reserve)}:{}
 return {...reserve,players,wall,turn:dealer,lesson,drawn:dealer?undefined:players[0].h.at(-1)}
}
export function value(h,x){
 let v=0
 for(const y of h){
  if(y===x)v+=5
  else if(x<27&&Math.floor(y/9)===Math.floor(x/9))v+=Math.max(0,3-Math.abs(x-y))
 }
 return v
}
const opponentLevels=['Beginner','Regular','Expert','Master']
const opponentNotes=['Sometimes misses a useful connection.','Keeps pairs and nearby tiles together.','Plans winning draws and scoring combinations.','Weighs risk, unseen tiles and the standings.']
function opponentPicker(level){
 return '<section class="mjDifficulty"><b>對手實力 · Opponents</b><div>'+opponentLevels.map((label,i)=>
  '<button data-strength="'+i+'" aria-pressed="'+(level===i)+'"><span>'+mjLabels[label]+'</span>'+label+'</button>').join('')+'</div><small>'+opponentNotes[level]+'</small></section>'
}

// Give the strategy only public information. A concealed Kong shows its
// two middle faces, so everyone can account for all four copies.
export function mahjongView(players,balances,left){
 return {players:players.map(({out,m,flowers})=>({out,m,flowers})),balances,left}
}
function unseenCounts(p,view){
 const n=Array.from({length:42},(_,i)=>i>=34?1:4)
 for(const x of p.h)n[x]--
 for(const other of view.players)
  for(const x of [...other.out,...other.m.flat(),...(other.flowers||[])])n[x]--
 return n
}
function valuedHonor(t,i,r){
 return t>=31||t===27+windOf(i,r.dealer)||t===27+r.round
}
// Minimum distance to ready. Explore complete groups, incomplete groups,
// an eye and loose singles. Scoring and minimum faan are checked separately.
function mjDistance(h,open,r){
 const tiles=sorted(h.filter(x=>!wildTile(x,r))),wild=h.length-tiles.length
 const target=r.groups||4
 let best=target*2
 function walk(a,m,d,pair){
  if(!a.length){
   best=Math.min(best,target*2-2*m-Math.min(d,target-m)-pair)
   return
  }
  const x=a[0],tail=a.slice(1)
  if(tail[0]===x){
   if(tail[1]===x)walk(tail.slice(2),m+1,d,pair)
   if(!pair)walk(tail.slice(1),m,d,1)
   if(m+d<target)walk(tail.slice(1),m,d+1,pair)
  }
  if(x<27){
   if(x%9<7){
    const rest=minus(tail,[x+1,x+2])
    if(rest)walk(rest,m+1,d,pair)
   }
   if(m+d<target)for(const gap of [1,2])if(x%9+gap<9&&tail.includes(x+gap))walk(minus(tail,[x+gap]),m,d+1,pair)
  }
  walk(tail,m,d,pair)
 }
 walk(tiles,open,0,0)
 if(!open&&target===4){
  const unique=[...new Set(tiles)]
  if(r.pairs)best=Math.min(best,6-unique.filter(t=>tiles.indexOf(t)!==tiles.lastIndexOf(t)).length+Math.max(0,7-unique.length-wild))
  const ends=unique.filter(t=>orphanTiles.includes(t))
  best=Math.min(best,13-ends.length-Number(ends.some(t=>tiles.indexOf(t)!==tiles.lastIndexOf(t))))
 }
 return Math.max(0,best-wild)
}
function direction(p,i,r){
 const tiles=[...p.h,...p.m.flat()].filter(t=>!wildTile(t,r))
 const counts=suits.map((_,s)=>tiles.filter(t=>Math.floor(t/9)===s).length)
 const suit=counts.indexOf(Math.max(...counts))
 const off=counts.reduce((a,b)=>a+b,0)-counts[suit]
 const fixed=p.m.flat().filter(t=>t<27)
 const pairs=[...new Set(p.h.filter(t=>!wildTile(t,r)&&p.h.indexOf(t)!==p.h.lastIndexOf(t)))]
 const bonus=pairs.filter(t=>valuedHonor(t,i,r))
 const allSets=p.m.every(a=>a[0]===a[1])
 const flush=counts[suit]>=6&&off<=3&&fixed.every(t=>Math.floor(t/9)===suit)
 const seven=r.pairs&&!p.m.length&&pairs.length>=5
 const pungs=allSets&&pairs.length+p.m.length>=4
 const route=seven?'七對子 · Seven Pairs':flush?(tiles.some(t=>t>=27)?'混一色 · Mixed ':'清一色 · Pure ')+suits[suit]:
  pungs?'對對糊 · All Pungs':bonus.length?'Triplet of '+nameOf(bonus[0]):''
 return {route,flush,suit,seven,pungs,bonus,off}
}
function tileRisk(t,i,r,view,unseen){
 if(wildTile(t,r))return {risk:0,reason:''}
 let risk=0,reason=''
 view.players.forEach((o,j)=>{
  if(i===j)return
  const shown=o.m.filter(a=>!a.concealed),numbered=shown.flat().filter(x=>x<27)
  const suit=numbered.length?Math.floor(numbered[0]/9):-1
  const flush=shown.length>=2&&numbered.length&&numbered.every(x=>Math.floor(x/9)===suit)
  const wind=faces[windOf(j,r.dealer)]
  let danger=shown.length>=3?6:shown.length===2?2:0
  let why=wind+' has '+shown.length+' exposed groups.'
  if(flush&&Math.floor(t/9)===suit){danger+=6;why=wind+' is showing '+suits[suit]+' only among numbered tiles.'}
  if(valuedHonor(t,j,r)&&unseen[t]>=2){danger+=3;why=wind+' could score a triplet with this honor.'}
  if(view.left<20&&t<27&&t%9>=2&&t%9<=6){
   danger+=2
   if(!shown.length)why='Middle tiles can complete several runs late in the hand.'
  }
  if(o.out.includes(t))danger*=.35
  if(!unseen[t]&&t>=27)danger=0
  if(danger>risk){risk=danger;reason=why}
 })
 return {risk,reason}
}
function waitList(p,i,r,unseen,full){
 const list=[]
 for(let t=0;t<34;t++){
  if(unseen[t]<=0)continue
  const candidate={...p,h:[...p.h,t]}
  const self=mahjongScore(candidate,i,{...r,quick:!full})
  if(!self)continue
  const claim=wildTile(t,r)?null:mahjongScore(candidate,i,{...r,from:(i+1)%4,quick:!full})
  if(self.faan<r.min&&(!claim||claim.faan<r.min))continue
  list.push({t,n:unseen[t],self:self.faan,claim:claim&&claim.faan>=r.min?claim.faan:null})
 }
 if(r.wild==='flowers'){
  const available=unseen.slice(34).reduce((a,b)=>a+b,0)
  if(available){
   const t=unseen.findIndex((n,x)=>x>=34&&n>0)
   const self=mahjongScore({...p,h:[...p.h,t]},i,{...r,quick:!full})
   if(self&&self.faan>=r.min)list.push({t,n:available,self:self.faan,claim:null})
  }
 }
 return list
}
export function mahjongStrategy(p,i,r,view,level=3,selected=null){
 const h=p.h,seen=unseenCounts(p,view)
 const budget=view.balances[i]-Math.max(...view.balances.filter((_,j)=>j!==i))
 const protect=level>=3?(budget>0?2:budget<0?.65:1)*(view.left<22?1.5:1):0
 const plan=direction(p,i,r)
 let best
 const wind=windOf(i,r.dealer)
 let known=r.variant==='tw'?(p.flowers||[]).filter(t=>(t-34)%4===wind).length:normalFlowers(r)?flowerFaan(p.flowers||[],wind):0
 if(r.variant==='tw'&&r.advanced){
  for(const base of [34,38])if((p.flowers||[]).filter(t=>t>=base&&t<base+4).length===4)known++
 }
 for(const a of p.m)if(a[0]===a[1])known+=Number(a[0]===27+wind)+Number(a[0]===27+r.round)+Number(a[0]>=31)
 if(r.variant==='tw'&&r.advanced){
  const revealed=p.m.filter(a=>a[0]===a[1]).map(a=>a[0])
  if(revealed.filter(t=>t>=31).length===3)known+=5
  if(revealed.filter(t=>t>=27&&t<31).length===4)known+=14
 }
 const options=selected!=null?[selected]:h.length===1+3*((r.groups||4)-p.m.length)?[null]:new Set(h)
 for(const t of options){
  if(selected==null&&t!=null&&wildTile(t,r)&&h.some(x=>!wildTile(x,r)))continue
  const rest=t==null?h:minus(h,[t]),next={...p,h:rest}
  const away=mjDistance(rest,p.m.length,r)
  const waits=away?[]:waitList(next,i,r,seen,level>=3)
  const outs=waits.reduce((a,b)=>a+b.n,0)
  const {risk,reason}=t==null?{risk:0,reason:''}:tileRisk(t,i,r,view,seen)
  const connections=t==null?0:value(rest,t)
  const offSuit=plan.flush&&t!=null&&t<27&&Math.floor(t/9)!==plan.suit
  const isolated=t!=null&&!connections
  let merit=-away*28-connections+Number(offSuit)*14-Number(plan.bonus.includes(t))*10
  if(r.variant==='tw'&&r.advanced&&level>=2){
   // Keep a concealed triplet and honor pairs that can become a scoring family.
   if(t!=null&&rest.filter(x=>x===t).length>=2)merit-=12
   if(t>=27&&rest.includes(t)&&plan.bonus.length>=2)merit-=9
   if(level===3&&r.streaks&&r.streak&&i!==r.dealer)merit-=risk*Math.min(3,r.streak)
  }
  if(plan.seven||plan.pungs)merit+=rest.includes(t)?-12:4
  if(waits.length){
   const quality=waits.reduce((a,w)=>a+w.n*(r.variant==='tw'?.6*w.claim+.4*w.self:(w.claim??w.self*.45)),0)/outs
   merit+=55+Math.min(outs,16)*3+quality*(level>=3&&budget<0?8:3)
  }else if(!away)merit-=20
  if(level>=3)merit-=risk*protect*2.6
  if(!best||merit>best.merit)best={t,merit,waits,outs,known,risk,reason,isolated,offSuit,away,route:direction(next,i,r).route}
 }
 return best
}
function claimPlan(p,c,t,i,r){
 const goal=direction(p,i,r)
 const closed=p.m.every(m=>m.concealed)
 if(goal.seven)return 'Opening your hand ends Seven Pairs.'
 if(goal.flush&&t<27&&Math.floor(t/9)!==goal.suit)return 'This suit rules out '+goal.route+'.'
 if(goal.pungs&&c.label==='Chow')return 'A Chow rules out All Pungs.'
 if(closed)return r.variant==='tw'?'Opening costs 1 tai on a discard win, or 2 tai on self-draw.':'Claiming costs the 1-faan concealed bonus.'
 return ''
}
export function smartClaim(p,c,t,i,r,view,level){
 const plan=direction(p,i,r)
 const warning=claimPlan(p,c,t,i,r)
 if(plan.seven||plan.pungs&&c.label==='Chow'||plan.flush&&t<27&&Math.floor(t/9)!==plan.suit)return false
 const before=mjDistance(p.h,p.m.length,r)
 const rest=minus(p.h,c.take)
 const after=mjDistance(rest,p.m.length+1,r)
 const valuable=c.label!=='Chow'&&valuedHonor(t,i,r)
 if(r.variant==='tw'&&level>=2&&before<=1&&after>=before&&p.m.every(m=>m.concealed)&&!valuable)return false
 if(level===3&&before===0&&after>=before&&!valuable&&c.label!=='Kong')return false
 if(valuable||c.label==='Kong')return after<=before
 if(warning&&r.min>=3&&!plan.flush&&!plan.pungs&&normalFlowers(r)&&flowerFaan(p.flowers||[],windOf(i,r.dealer))<2)return false
 return after<before||after===before&&(plan.flush||plan.pungs)
}
function teachDiscard(plan){
 const why=plan.offSuit?'It is outside your target suit.':plan.isolated?'It has no matching or nearby tiles.':plan.waits.length?'This leaves a scoring wait.':'This keeps useful groups together.'
 return 'Try discarding '+nameOf(plan.t)+'. '+why
}
function coachSummary(plan,tw=false){
 const notes=[],prefix=tw?'預計台數 · ':'預計番數 · ',unit=tw?' tai':' faan'
 if(plan.waits.length){
  const names=plan.waits.map(w=>w.t>=34?'wild flower':nameOf(w.t))
  notes.push('叫糊 · '+names.join(' or ')+' · '+plan.outs+' unseen')
  const scores=plan.waits.flatMap(w=>w.claim==null?[w.self]:[w.self,w.claim])
  const lo=Math.min(...scores),hi=Math.max(...scores)
  notes.push(prefix+lo+(hi===lo?'':'–'+hi)+unit)
  if(names.length>1&&names.length<=5)notes.push(plan.waits.map(w=>(w.t>=34?'花':chineseTile(w.t))+' ×'+w.n).join('  '))
  if(tw&&plan.waits.length<=3)notes.push(plan.waits.map((w,i)=>names[i]+' · 胡 '+w.claim+' / 自摸 '+w.self+' 台').join(' · '))
  const only=names.filter((_,k)=>plan.waits[k].claim==null)
  if(only.length)notes.push('Self-draw only: '+only.join(', '))
 }else{
  if(plan.route)notes.push('Aim for '+plan.route)
  notes.push(prefix+plan.known+unit+' in flowers & declared groups')
 }
 if(plan.risk>=5)notes.push('⚠ '+plan.reason)
 return notes.join(' · ')
}
const zodiac=Array.from('🐭🐮🐯🐰🐲🐍🐴🐐🐵🐔🐶🐷')
const zodiacNames=['鼠 Rat','牛 Ox','虎 Tiger','兔 Rabbit','龍 Dragon','蛇 Snake','馬 Horse','羊 Goat','猴 Monkey','雞 Rooster','狗 Dog','豬 Pig']
function handOrder(g){
 const h=g.players[0].h
 // The deal and every draw append the new tile last.
 return g.drawn===undefined?sorted(h):[...sorted(h.slice(0,-1)),g.drawn]
}
function tile(t,button=false,selected=false,incoming=false,index=-1,wild=false){
 const n=t%9+1,s=Math.floor(t/9)
 const face=t>=34?bonusArt[t-34]:t===33?whiteFrame:t>=27?faces[t-27]:s===2?'一二三四五六七八九'[n-1]+'<span class="mjWan">萬</span>':mjArt[t]
 const sub=t>=34?flowerFaces[t-34]:t>=27?honors[t-27]:s===2?n+' Char':n+(s===1?' Bam':' Dot')
 const tag=button?'button':'span'
 return '<'+tag+' class="mjTile suit'+s+(t===31?' redDragon':t===32?' greenDragon':t>=34?' bonusTile':'')+(wild?' mjWild':'')+(incoming?' incoming':'')+(selected?' raised':'')+'" '+(button?'data-t="'+index+'" aria-pressed="'+selected+'"':'')+' aria-label="'+(incoming?'New tile, ':'')+nameOf(t)+'">'+face+'<small>'+sub+'</small></'+tag+'>'
}
export function ownKongs(g,rules){
 if(g.turn!==0||g.drawn===undefined||!g.wall.length||g.end!==undefined)return []
 const {h,m}=g.players[0]
 return [...new Set(h)].filter(t=>!wildTile(t,rules)&&(h.filter(x=>x===t).length===4||
  m.some(group=>group.length===3&&group.every(x=>x===t))))
}
const mjChineseRules={
 seven:'門清七對不同的牌，四隻相同的牌不能當作兩對。',dealer:'莊家連莊後再食糊加一番。',
 chicken:'初級容許零番食糊，按一分底分結算。例中已碰四筒，收了不合門風的蘭花，最後食別人打出的南風。',
 self:'自己摸入食糊牌，另加一番。例中摸入第二隻南風做眼，三家各付兩倍底分。',
 closed:'未曾吃、碰或明槓。暗槓不破門清，最後食別人打出的牌亦可計門清。',
 runs:'四組都是順子，另加一對眼。本桌容許用字牌做眼。',
 dragon:'紅中、發財或白板，每組刻子或槓各計一番。例中有三隻紅中。',
 wind:'自己的座位風組成刻子或槓。例中坐東，三隻東風合門風。',
 round:'與圈風相同的刻子或槓計一番。若門風相同可兼計兩番。牌例為東圈東風位。',
 bare:'全手沒有收到任何花牌或季節牌。',
 match:'花牌或季節牌的號碼與座位相同，每隻一番。例中坐東，梅花是一號正花。',
 quartet:'集齊梅蘭菊竹或春夏秋冬，一套兩番。同一套內的正花不重複計算。',
 kong:'開槓後補牌食糊，另計自摸。例中槓了四筒，補入南風做眼。',
 rob:'別人加槓時，取其加槓的牌食糊，由加槓者當作出銃。例中搶三筒，湊成一二三筒。',
 last:'摸入牌牆最後一隻牌食糊。例中最後摸到南風做眼。',
 mixed:'只用一門萬、筒或索，另有字牌。例中是筒子加南風。',
 pungs:'四組都是刻子或槓，另加一對眼，沒有順子。',
 small:'中、發、白其中兩種成刻子或槓，第三種做眼。三元牌的番數不另計。',
 pure:'全手只用一門數牌，不含字牌。例中全是萬子。',
 big:'中、發、白各有一組刻子或槓。',
 littleWinds:'東、南、西、北其中三種成刻子或槓，餘下一種做眼。',
 winds:'東、南、西、北各有一組刻子或槓。',
 orphans:'三門數牌的一和九，加上東南西北中發白各一隻，再加其中任意一隻做眼。例中有兩隻一筒。',
 gates:'門清，同一門數牌中有三隻一、三隻九，二至八各一隻，再加同門任意一隻。例中多一隻五索。',
 honors:'整副牌只有風牌和三元牌，沒有萬子、筒子或索子。'
}
// Example hands use the same scoring engine as the table. The winning tile
// is the final concealed tile, including when it completes a run.
export function mahjongExample(key){
 const trip=x=>[x,x,x],run=x=>[x,x+1,x+2]
 const south=[28,28],ordinary=[run(0),run(9),run(18),trip(3),south]
 const hands={
  runs:[run(0),run(9),run(18),run(5),south],
  dragon:[run(0),run(9),run(18),trip(31),south],
  wind:[run(0),run(9),run(18),trip(27),south],
  kong:[run(0),run(9),run(18),[3,3,3,3],south],
  rob:[run(9),run(18),trip(3),south,run(0)],
  mixed:[run(0),run(3),run(6),trip(2),south],
  pungs:[trip(1),trip(8),trip(13),trip(20),south],
  small:[trip(31),trip(32),run(0),run(9),[33,33]],
  pure:[run(18),run(21),run(24),trip(20),[22,22]],
  big:[trip(31),trip(32),trip(33),run(0),south],
  littleWinds:[trip(27),trip(28),trip(29),run(0),[30,30]],
  winds:[trip(27),trip(28),trip(29),trip(30),[1,1]],
  orphans:[[0,8],[9,17],[18,26],[27,28,29,30],[31,32,33],[0]],
  gates:[trip(9),[10,11,12],[13,14,15],[16],trip(17),[13]],
  honors:[trip(27),trip(28),trip(31),trip(32),[29,29]]
 }
 if(key==='seven')hands.seven=[0,3,9,11,20,27,30].map(t=>[t,t])
 const groups=hands[key==='round'?'wind':key]||ordinary
 const exposed=['chicken','mixed','kong'].includes(key)
 const p={h:groups.filter((_,i)=>!exposed||i!==3).flat(),m:exposed?[groups[3]]:[],
  flowers:({match:[34],quartet:[34,35,36,37],bare:[],mixed:[]})[key]||[35]}
 const context={from:['self','kong','last'].includes(key)?null:1,kong:key==='kong',rob:key==='rob',last:key==='last'}
 if(key==='seven')context.pairs=true
 if(key==='dealer'){context.retained=true;context.repeat='faan'}
 const score=mahjongScore(p,0,context)
 return {p,context,score,groups}
}
function mjSample(key){
 const {p,score,groups}=mahjongExample(key)
 const marked=score.rows.find(r=>r.key===key).tiles.slice()
 const hand=groups.concat(p.flowers.length?[p.flowers]:[])
 return '<div class="mjSample">'+hand.map(group=>'<div>'+group.map(t=>{
  const i=marked.indexOf(t)
  if(i>=0)marked.splice(i,1)
  return '<span class="'+(i>=0?'mjMarked':'')+'">'+tile(t)+'</span>'
 }).join('')+'</div>').join('')+'</div>'
}
const mjPair=(en,zh,tag='p')=>'<div class="mjPair"><'+tag+' lang="en">'+en+'</'+tag+'><'+tag+' lang="zh-HK">'+zh+'</'+tag+'></div>'
function houseForm(r){
 const fields=r.variant==='tw'?twFields:houseFields
 return '<details class="mjHouse"><summary>自訂規則 · House Rules</summary>'+Object.entries(fields).map(([key,[zh,en,values,labels]])=>
  '<div><b>'+zh+' · '+en+'</b><div>'+values.map((v,j)=>'<button data-setting="'+key+'" data-option="'+j+'" aria-pressed="'+(r[key]===v)+'">'+(labels?.[j]??(typeof v==='boolean'?v?'開 On':'關 Off':v))+'</button>').join('')+'</div></div>'
 ).join('')+'<button data-act="defaults">還原 · Reset to preset</button></details>'
}
function houseGuide(r){
 const labels=Object.entries(houseFields).map(([key,[zh,en,values,labels]])=>{
  const v=r[key],name=labels?.[values.indexOf(v)]?.split(' · ')
  return mjPair(en+' · '+(name?.[1]??(typeof v==='boolean'?v?'On':'Off':v)),zh+' · '+(name?.[0]??(typeof v==='boolean'?v?'開':'關':v)))
 }).join('')
 return '<details class="mjActiveRules"><summary>自訂規則 · Active house rules</summary>'+labels+'</details>'+
  mjPair('A wild tile can fill any missing tile in a concealed winning hand. Keep it in your hand. It cannot be claimed from a discard or used in an exposed group. Flower wildcards replace normal flower bonuses.','百搭可在食糊時代替手中任何缺牌，不能取用別人打出的百搭，也不能用來吃、碰或開槓。花牌作百搭時不計花番。')+
  mjPair('With multiple winners each hand pays separately. The discarder covers any co-winner’s share. Responsibility makes the supplier of the fourth exposed group pay the full self-draw bill.','一炮多響時各家分開計算，出銃者代其他贏家付分。啟用包自摸時，供出第四組明牌者須包付其後自摸的全部分數。')+
  mjPair('A repeat bonus applies when a retained dealer wins. Double multiplies payment, not faan. With no cap, base points double every two faan above 13. Special limit hands pay 13 faan in this mode.','連莊獎勵只適用於連莊後莊家食糊。雙倍只加倍分數，不加番。無上限時，十三番以上每兩番底分加倍，例牌計十三番。')
}
function mjGuide(rules,discardOnly){
 const table=(title,headers)=>'<table><caption>'+title+'</caption><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
  mjPoints.slice(0,(rules.cap||13)+1).map((v,i)=>i<rules.min?'':'<tr><td>'+i+(i===rules.cap?'+':'')+'</td><td>'+v+'</td><td>+'+4*v+'</td><td>+'+6*v+'</td></tr>').join('')+'</tbody></table>'
 const awards=Object.entries(mjAwards).filter(([key])=>key==='seven'?rules.pairs:key==='dealer'?rules.repeat==='faan':!['bare','match','quartet'].includes(key)||normalFlowers(rules)).map(([key,[n,zh,en,desc]])=>
  '<details><summary>'+mjPair(en+' <b>'+(n===8?'Limit':n+' faan')+'</b>',zh+' <b>'+(n===8?'例牌':n+' 番')+'</b>','span')+'</summary>'+
  mjPair(desc+({chicken:' Here the player called a Pung of 4 Dots, collected an off-seat Orchid and won on South.',rob:' The 3 Dots completes the run.',kong:' The Kong of 4 Dots draws South for the pair.',gates:' The extra tile is 5 Bamboo.'}[key]||''),mjChineseRules[key])+mjSample(key)+'</details>').join('')
 return mjPair('How to play','玩法','h2')+
  '<button class="gold" data-act="points">Points guide ↓　計分指南 ↓</button>'+
  houseGuide(rules)+
  mjPair('Drag any tile upward to discard, or tap the raised draw once. For another tile, tap to select, then tap it again or press Discard. Tap a discard to enlarge it.','向上拖動手牌即可打出，亦可點按右邊的新牌。其他手牌先點選，再按一次或按「打牌」。點按打出的牌可放大查看。')+
  mjPair('Win with four groups and one pair. A run is three consecutive numbers of one suit. A triplet is three identical tiles. Winds and dragons cannot form runs. Thirteen Orphans is an exception.','一般以四組牌加一對眼食糊。順子是同一門連續三隻數牌，刻子是三隻相同的牌。風牌和三元牌不能組成順子。十三么是例外。')+
  mjPair('On a winning draw, choose Self-draw to win or discard to continue. Discarding gives up that win.','摸到可食糊的牌時，可按「自摸」食糊，或打牌放棄今次自摸，繼續牌局。')+
  mjPair('Chow a run from the previous player only. Pung, Kong or win on any opponent’s discard. After claiming, discard one tile. Pass to decline.','只可吃上家打出的牌來組成順子。任何一家打出的牌都可以碰、槓或食糊。吃碰後要打出一隻牌。不取牌就按「過」。')+
  mjPair('After drawing, declare four matching tiles as a concealed Kong or add a fourth to an exposed Pung. An added Kong can be robbed for a win. Every completed Kong draws a replacement.','摸牌後，手上四隻相同的牌可開暗槓；已碰的牌可補上第四隻加槓。加槓時別人可以搶槓食糊。開槓後自動補牌。')+
  (normalFlowers(rules)?mjPair('Flowers and seasons are set aside. Replacements come from the back of the wall until you draw a regular tile. Gold outlines mark seat matches. East is 1, South 2, West 3 and North 4.','花牌和季節牌會亮出放在一旁，從牌尾補牌，直至摸到普通牌。金邊表示正花。東是一號，南是二號，西是三號，北是四號。'):mjPair('Flower bonuses are off for this match.','本局不計花番。'))+
  mjPair('The selected length determines how many rounds you play. East is the dealer and starts with 14 tiles. The dice cut the wall. A dealer win or draw repeats the hand. Otherwise the next player becomes East. After four dealer changes, the round advances. Single hand ends after one deal. Highest final balance wins.','圈數按設定而定。東風位是莊家，起手十四隻牌。擲骰決定開門位置。莊家食糊或流局便連莊，閒家食糊則下家做莊。輪莊四次後進入下一圈。單局只打一局，完場時最高分者勝出。')+
  mjPair('House Rules override preset values. Tap Active house rules to review your choices. Changing opponent strength during play does not change scoring.','自訂規則優先於預設值。點按「自訂規則」可查閱本局設定。場內調整對手難度不會改變計分規則。')+
  mjPair('Tap the opponent level during play to cycle through four strengths. Beginner occasionally misses connections. Regular keeps pairs and runs. Expert looks for scoring hands. Master also considers visible threats and the standings. Changing difficulty never changes the rules.','對局中點按難度可切換四級對手。初級偶爾會打錯牌，中級保留對子和順子，高級會尋找有番的食糊機會，大師還會留意牌面風險和排名。難度不影響規則。')+
  mjPair('With Coach on, select a discard to see scoring waits and unseen copies. Unseen includes opponents’ hidden hands. It does not guarantee a tile is in the wall. A risk warning is an estimate, not proof that an opponent is ready.','開啟教學後，選擇要打的牌即可查看可食糊的牌及未見牌數。未見牌包括對手暗牌，並不保證仍在牌牆中。風險提示只是估計，並不代表對手一定已叫糊。')+
  '<section class="mjGuide">'+mjPair('How points work','計分方法','h2')+
  mjPair('Each player starts with '+rules.points+' points. Add up the faan, then find the base below. This match requires '+rules.min+' faan and has a cap of '+(rules.cap||'unlimited')+'.','每人以'+rules.points+'分開始。把各番種的番數相加，再查表找出底分。本局'+rules.min+'番起糊，'+(rules.cap?rules.cap+'番封頂':'無上限')+'。')+
  mjPair(table('Winner’s gain',['Faan','Base','Discard','Self-draw']),table('贏家所得',['番數','底分','食銃','自摸']),'div')+
  (discardOnly?mjPair('<b>Discarder pays all</b><br>Only the discarder pays, at four times the base. Robbing a Kong counts as a discard.','<b>出銃者包晒</b><br>出銃者獨付四倍底分，另外兩家不用付分。搶槓按食銃計算。'):
  mjPair('<b>Discard win</b><br>The discarder pays twice the base. The other two opponents each pay once. Robbing a Kong counts as a discard.','<b>食銃</b><br>出銃者付兩倍底分，另外兩家各付一倍。搶槓按食銃計算。'))+
  mjPair('<b>Self-draw</b><br>Add one faan first. Then all three opponents pay twice the base.','<b>自摸</b><br>先加一番，再按總番數查底分，三家各付兩倍底分。')+
  (!normalFlowers(rules)||rules.min>4?mjPair('Example · A five-faan discard win gains 96 points. A five-faan self-draw gains 144 points before dealer bonuses.','例子：五番食銃得九十六分，五番自摸得一百四十四分，未計連莊獎勵。'):
  '<div class="mjExample">'+mjPair('One hand, two outcomes','同一副牌，兩種結果','b')+mjSample('mixed')+
  (discardOnly?mjPair('After calling a Pung of 3 Dots, mixed one suit (3) and no flowers (1) make 4 faan. The discarder alone pays 16 × 4 = <b>64 points</b>.','已碰三筒，混一色三番加無花一番。食銃共四番，出銃者獨付四倍底分，合共<b>六十四分</b>。'):
  mjPair('You called a Pung of 3 Dots. Mixed one suit (3) and no flowers (1) make 4 faan on a discard. Receive 32 + 16 + 16 = <b>64 points</b>.','已碰三筒，混一色三番加無花一番。食銃共四番，收取三十二分、十六分和十六分，合共<b>六十四分</b>。'))+
  mjPair('Self-draw brings it to 5 faan. Each pays 48, so you gain <b>144 points</b>.','自摸多一番，共五番。三家各付四十八分，合共<b>一百四十四分</b>。')+'</div>')+
  mjPair('A draw transfers no points. Next hand keeps balances, which may go below zero. Your match saves on this device. Starting another match replaces it.','流局不計輸贏。下一局沿用現有分數，分數可以是負數。本機會自動儲存進度。開始新局會取代舊存檔。')+
  mjPair('Scoring hands','番種圖解','h3')+
  mjPair('Tap a row to see a complete example. Gold marks the relevant tiles. Values show one award, not the total. Limit hands pay the selected cap, or 13 faan without a cap. The best grouping wins. Examples assume East in the East round.','點按各行查看完整牌例，金邊標示相關牌。所列番數只計該番種。例牌按本局上限計算，無上限時按十三番計算。若有多種組合，取最高番數。牌例以東圈東風位為準。')+
  awards+mjPair('The estimate shows ordinary discard and self-draw values when one tile away. Otherwise it counts flowers and declared groups. It cannot predict future bonuses or draws.','叫糊時，預計番數顯示一般食銃和自摸的番數範圍。未叫糊時只計花牌及已亮出的組合，不能預知之後的花牌或摸牌。')+'</section>'
}
export function thinkingTime(level,seat){
 const base=[950,720,565,525][level]
 return Math.round(base*(.74+seat*.035+Math.random()*.44))
}
export function arcadeSupport(game){
 const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>'
 return '<p>'+game+' · If the server is waking up, allow a minute before retrying.</p>'+
  '<button data-act="checkServer">檢查連線 · Check server</button><p role="status" data-report></p>'+
  link('https://i-tank.onrender.com/api/health','伺服器狀態 · Health report')+
  '<p>只有管理員可重新部署 · Service owner only</p>'+
  '<p>Open <b>i-tank → Deploys → Manual Deploy → Deploy latest commit</b>. Wait for <b>Live</b>, then retry in the game.</p>'+
  '<p>重新部署會結束所有房間 · Redeploying closes active rooms.</p>'+
  link('https://dashboard.render.com/','管理面板 · Render Dashboard')+
  link('https://render.com/docs/deploys#manual-deploys','重新部署指南 · Redeploy guide')
}
export async function checkArcadeServer(button,game){
 const report=button.parentElement.querySelector('[data-report]')
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),65000)
 button.disabled=true
 report.textContent='Checking Render…'
 try{
  const response=await fetch('https://i-tank.onrender.com/api/health',{cache:'no-store',signal:controller.signal})
  if(!response.ok)throw Error()
  const info=await response.json()
  if(!info.ok)throw Error()
  const version=info.revision?' · '+info.revision:''
  const supported=info.games?.includes(game)
  report.textContent=(supported?'Online · '+game+' supported':info.games?'Server online. '+game+' unavailable. Check deployment.':'Server online. Older health report, game support unconfirmed.')+version
 }catch{
  report.textContent='Render unreachable. Check your connection or retry after a minute.'
 }finally{clearTimeout(timeout);button.disabled=false}
}
export function mountMahjong(doc,deal=mahjongDeal){
 const id=x=>doc.getElementById(x)
 const root=id('mahjong')
 if(!root||!id('pickMahjong'))return
 let strength=null,g,level=0,coach=true,selected=-1,timer,choices=[],help=false,hint=''
 try{
  const savedLevel=localStorage.getItem('mj.level')
  if(savedLevel!=null&&opponentLevels[Number(savedLevel)])strength=Number(savedLevel)
 }catch{}
 let avatars=[],balances=[]
 let discardOnly=false,fresh=false,mode=0,position=0,history=[],dice=[],seat=[],dealer=0,round=0,rolling=false,saveFailed=false
 let custom={},twCustom={},tw=false
 const rules=()=>online?.rules||(tw?taiwanRules(twCustom):houseSettings(mode,custom))
 const saveKey=()=>tw?'mahjong.match.tw.v1':mjSaveKey
 const unit=()=>tw?'台':'番'
 const conditions=(extra={})=>({...rules(),dealer,round,streak:dealerStreak(g?.end===undefined?history:history.slice(0,-1),position),retained:history.at(-1)?.position===position,...extra})
 let effect='',audio,preferences={felt:'jade',sound:true,voice:false}
 try{Object.assign(preferences,JSON.parse(localStorage.getItem('mj.style')))}catch{}
 const applyFelt=()=>root.setAttribute?.('data-felt',preferences.felt)
 applyFelt()
 let recording,loading
 const sampleChoice=()=>preferences.sample??2
 const tileStyles=['柔和 · Soft','輕敲 · Tap','落牌 · Clack','厚實 · Deep']
 function loadTiles(){
  if(recording||loading||!audio)return loading
  const ctx=audio
  const url=globalThis.location?.protocol==='file:'?'https://i-tank.onrender.com/tiles.mp3':'./tiles.mp3'
  loading=fetch(url).then(r=>{
   if(!r.ok)throw Error('Tiles unavailable')
   return r.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
   // Locate separated impacts in the shuffle, starting just before each peak.
   const data=buffer.getChannelData(0),rate=buffer.sampleRate
   const peaks=[]
   for(let i=0;i<data.length;i+=Math.floor(rate*.01)){
    let peak=0
    for(let j=i;j<Math.min(data.length,i+Math.floor(rate*.01));j++)peak=Math.max(peak,Math.abs(data[j]))
    peaks.push({peak,time:i/rate})
   }
   const hits=[]
   for(const p of peaks.sort((a,b)=>b.peak-a.peak)){
    if(p.time<buffer.duration-.13&&hits.every(h=>Math.abs(h.time-p.time)>.32))hits.push(p)
    if(hits.length===3)break
   }
   if(hits.length===3&&hits.every(h=>h.peak>.015))recording={buffer,hits}
  }).catch(()=>{}).finally(()=>{loading=null})
  return loading
 }
 function recordedHit(kind,style){
  const {buffer,hits}=recording
  const hit=hits[[1,0,2][style-1]]
  const source=audio.createBufferSource(),gain=audio.createGain()
  const at=audio.currentTime,deal=kind==='deal'
  source.buffer=buffer
  source.playbackRate.value=[1,1.04,.94,.79][style]
  const length=deal?1.47:kind==='select'?.085:[0,.105,.155,.19][style]
  const volume=(deal?.18:kind==='select'?.12:.32)/Math.max(.35,hit.peak)
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(volume,at+.003)
  gain.gain.setValueAtTime(volume,at+length*.5)
  gain.gain.linearRampToValueAtTime(0,at+length)
  source.connect(gain);gain.connect(audio.destination)
  source.start(at,deal?Math.max(0,Math.min(buffer.duration-2,hit.time-.45)):Math.max(0,hit.time-.017));source.stop(at+length)
 }
 function winMusic(){
  if(!audio||preferences.muted||preferences.music===false)return
  // Original two-part fanfare. MIDI pitches, sixteenth-note steps.
  const start=audio.currentTime+.13
  function note(step,key,beats,bass=false){
   const at=start+step*.117,end=at+beats*.117
   const osc=audio.createOscillator(),env=audio.createGain()
   osc.type=bass?'sine':'triangle'
   osc.frequency.value=440*2**((key-69)/12)
   env.gain.setValueAtTime(0,at)
   env.gain.linearRampToValueAtTime(bass?.063:.054,at+.009)
   env.gain.exponentialRampToValueAtTime(.0001,end+.12)
   osc.connect(env);env.connect(audio.destination);osc.start(at);osc.stop(end+.13)
  }
  for(const n of [[0,64,2],[2,67,1],[3,71,2],[6,69,1],[7,76,3],[11,71,1],[12,74,2],[14,79,5],[14,71,5]])note(...n)
  for(const n of [[0,48,5],[6,50,4],[10,55,3],[14,43,6]])note(...n,true)
 }
 function unlock(){
  try{
   if(preferences.muted||(!preferences.sound&&preferences.music===false))return
   if(!audio||audio.state==='closed'){
    audio=new (window.AudioContext||window.webkitAudioContext)()
    if(sampleChoice())loadTiles()
   }
   if(['suspended','interrupted'].includes(audio.state))audio.resume().catch(()=>{})
  }catch{}
 }
 doc.addEventListener?.('visibilitychange',()=>{
  if(!doc.hidden&&!root.hidden&&audio)unlock()
 })
 const canBuzz=()=>typeof globalThis.navigator?.vibrate==='function'
 function buzz(pattern){
  if(!canBuzz()||preferences.haptics===false||doc.hidden)return
  try{navigator.vibrate(pattern)}catch{}
 }
 const voiceChoice=()=>{
  const voices=globalThis.speechSynthesis?.getVoices()||[]
  const codes=preferences.mandarin
   ?[/^(zh|cmn)(-Hant)?-TW/i,/^cmn|^zh-(Hans|CN|SG)/i]
   :[/^yue|^zh-((Hant-)?HK|MO)/i]
  for(const code of codes){
   const matches=voices.filter(v=>code.test(v.lang.replaceAll('_','-')))
   if(matches.length)return matches.find(v=>v.localService)||matches[0]
  }
 }
 const calls=()=>({Chow:'吃',Pung:'碰',Kong:'槓',Win:preferences.mandarin?'胡了':'食糊',Self:'自摸'})
 function announce(kind){
  if(!preferences.voice||preferences.muted||!calls()[kind])return
  const voice=voiceChoice()
  if(!voice||typeof SpeechSynthesisUtterance==='undefined')return
  try{
   const call=new SpeechSynthesisUtterance(calls()[kind])
   call.voice=voice;call.lang=voice.lang
   speechSynthesis.speak(call)
  }catch{}
 }
 function cue(kind){
  if(preferences.muted)return
  unlock()
  const words=calls()
  announce(kind==='Win'&&g?.receipt?.context.from==null&&!g?.receipt?.context.flowerWin?'Self':kind)
  if(kind==='Win'){winMusic();return}
  if(!preferences.sound||!audio||!kind)return
  const style=sampleChoice()
  let layered=false
  if(style&&recording){
   try{recordedHit(kind,style);layered=true}catch{recording=null}
  }
  // A damped tile impact, a softer table resonance and a brief friction sound.
  const hits=kind==='deal'?35:kind==='Kong'?4:words[kind]?3:kind==='discard'?2:1
  const rate=audio.sampleRate
  for(let i=0;i<hits;i++){
   const delay=kind==='deal'?(i<32?i*.036+Math.random()*.02:1.2+(i-32)*.11):i*(kind==='discard'?.025:.067)
   const at=audio.currentTime+delay
   const f=[1,1.19,1.03,.77][style]*(kind==='select'?505:425)*(.93+Math.random()*.14)
   const volume=(layered?.38:1)*(kind==='deal'?(i<32?.038+Math.random()*.026:.095):kind==='select'?.064:.115)*(kind==='discard'&&i?.38:1)
   const buffer=audio.createBuffer(1,Math.ceil(rate*.094),rate)
   const samples=buffer.getChannelData(0)
   let friction=0
   for(let j=0;j<samples.length;j++){
    const t=j/rate,phase=2*Math.PI*f*t
    friction+=Math.min(1,9600/rate)*(Math.random()*2-1-friction)
    const impact=Math.sin(phase)*Math.exp(-[115,170,90,76][style]*t)+.32*Math.sin(phase*2.19)*Math.exp(-230*t)
    const table=.54*Math.sin(phase*.46)*Math.exp(-68*t)
    samples[j]=volume*Math.min(1,t*3400)*(impact+table+1.8*friction*Math.exp(-155*t))
   }
   const source=audio.createBufferSource()
   source.buffer=buffer;source.connect(audio.destination);source.start(at)
  }
 }
 function saveStyle(){
  try{localStorage.setItem('mj.style',JSON.stringify(preferences))}catch{}
  if(preferences.muted||(!preferences.sound&&preferences.music===false)){
   audio?.close().catch(()=>{})
   audio=null
  }
  if(preferences.muted||!preferences.voice)globalThis.speechSynthesis?.cancel()
 }
 const muteLabel=()=>preferences.muted?'🔇 設定':'🔊 設定'
 const settingsButton=()=>'<button data-act="style" aria-haspopup="dialog" aria-label="Sound and table settings">'+muteLabel()+'</button>'
 function stylePanel(){
  const panel=doc.createElement('dialog')
  panel.className='mjGallery mjStyle'
  const paint=()=>{
   panel.innerHTML='<div class="mjGalleryTop">設定 · Settings<button data-done>完成 · Done</button></div>'+
    '<div class="mjNetButtons">'+[['jade','翡翠 · Jade'],['blue','夜藍 · Midnight'],['ruby','朱紅 · Ruby']].map(([v,label])=>
    '<button data-felt="'+v+'" aria-pressed="'+(preferences.felt===v)+'">'+label+'</button>').join('')+'</div>'+
    '<div class="mjSwitches"><button data-switch="muted">聲音 · All audio '+(preferences.muted?'Off':'✓ On')+'</button>'+
    '<button data-switch="haptics" '+(canBuzz()?'':'disabled')+'>震動 · Haptics '+(!canBuzz()?'unavailable':preferences.haptics===false?'Off':'✓ On')+'</button>'+
    '<button data-switch="sound">牌聲 · Tile sounds '+(preferences.sound?'✓ On':'Off')+'</button> '+
    '<button data-switch="music">勝利曲 · Win music '+(preferences.music!==false?'✓ On':'Off')+'</button>'+
    '<button data-switch="voice">廣東話 · Cantonese '+(preferences.voice&&!preferences.mandarin?'✓ On':'Off')+'</button>'+
    '<button data-switch="mandarin">國語 · Mandarin '+(preferences.voice&&preferences.mandarin?'✓ On':'Off')+'</button></div>'+
    (preferences.voice&&voiceChoice()?'<div class="mjNetButtons mjVoicePreview">'+Object.entries(calls()).map(([key,word])=>'<button data-call="'+key+'">▶ '+word+'</button>').join('')+'</div>':'')+
    '<div class="mjNetButtons">'+tileStyles.map((label,i)=>'<button data-sample="'+i+'" aria-pressed="'+(sampleChoice()===i)+'">▶ '+label+'</button>').join('')+'</div>'+
    '<small>'+(sampleChoice()?(recording?'Edited <a href="https://orangefreesounds.com/mahjong-tiles-sound-effect/" target="_blank" rel="noopener">Mahjong Tiles · Alexander</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a>':'Synth preview · recording '+(loading?'loading…':'unavailable')):'Synthesized tiles')+'</small><br>'+
    (preferences.muted?'<p>已靜音 · All sounds muted at the table.</p>':'')+
    (!preferences.voice||voiceChoice()?'':'<p>未有語音 · Install a '+(preferences.mandarin?'Mandarin':'Cantonese')+' voice on this device.</p>')
  }
  paint()
  globalThis.speechSynthesis?.addEventListener?.('voiceschanged',paint)
  if(loading)loading.then(()=>{if(panel.open)paint()})
  panel.onclick=e=>{
   e.stopPropagation()
   const d=e.target.closest('button')?.dataset
   if(!d)return
   if(d.done!==undefined)return panel.close()
   if(d.call)return announce(d.call)
   if(d.felt)preferences.felt=d.felt
   if(d.sample!==undefined){
    preferences.sample=Number(d.sample)
    saveStyle();unlock()
    const sample=preferences.sample
    if(sample&&audio&&!recording){
     loadTiles()?.then(()=>{
      if(panel.open&&sample===preferences.sample){paint();cue('discard')}
     })
     paint();return
    }
    paint();cue('discard');return
   }
   if(d.switch==='mandarin'||d.switch==='voice'){
    const mandarin=d.switch==='mandarin'
    preferences.voice=!preferences.voice||!!preferences.mandarin!==mandarin
    if(mandarin)preferences.mandarin=true
    else delete preferences.mandarin
   }else if(d.switch==='haptics'){
    preferences.haptics=preferences.haptics===false
    if(preferences.haptics)buzz([16,60,15])
    else if(canBuzz())navigator.vibrate(0)
   }
   else if(d.switch==='music')preferences.music=preferences.music===false
   else if(d.switch)preferences[d.switch]=!preferences[d.switch]
   saveStyle()
   const button=root.querySelector?.('.mjMatch [data-act="style"]')
   if(button)button.textContent=muteLabel()
   applyFelt();paint();unlock();if(d.switch==='music')winMusic();else cue(['voice','mandarin'].includes(d.switch)?'Pung':'select')
  }
  clearTimeout(timer)
  const playing=!!root.querySelector('.mjMatch')
  panel.onclose=()=>{
   globalThis.speechSynthesis?.removeEventListener?.('voiceschanged',paint)
   panel.remove()
   if(playing&&!online&&!help&&g.end===undefined&&!choices.length&&g.turn)play()
  }
  root.append(panel);panel.showModal()
 }
 function present(){
  const kind=effect
  effect=''
  root.setAttribute?.('data-motion',kind)
  if(!kind||help)return
  if(kind==='deal')buzz([16,93,12,75,16,104,12,81,14,118,17,86,13,122,18,116,16,110,21,90,23])
  else if(kind==='Win')buzz([32,74,32,75,65])
  else if(kind==='discard'&&g.last?.by===0)buzz(13)
  else if(['Kong','Chow','Pung'].includes(kind))buzz([12,50,15])
  cue(kind)
  if(kind==='deal'||kind==='Win'){
   const rare=kind==='Win'&&[g.receipt,...(g.receipt?.others||[])].some(s=>s?.raw>=(tw?8:10))
   const cls=kind==='deal'?'mjShuffle':'mjBurst'+(rare?' mjRare':'')
   const bits=Array.from({length:kind==='deal'?12:32},(_,i)=>'<i style="--n:'+i+'"></i>').join('')
   root.insertAdjacentHTML?.('beforeend','<div aria-hidden="true" class="'+cls+'">'+bits+(rare?'<b>'+(tw?'八台以上':'十番以上')+'</b>':'')+'</div>')
   root.querySelector?.('.mjHand')?.querySelectorAll('.mjTile').forEach((el,i)=>el.style.animationDelay=(915+i*31)+'ms')
  }
 }
 const onlineKey=()=>tw?'mj.online.tw.v1':'mj.online.v1'
 let online=null,networkTimer,requestNo=0,roomAvatar=4,connecting=false
 const serverPath=()=> (window.SERVER||(window.location?.protocol==='file:'?'https://i-tank.onrender.com':''))+'/api/mahjong'
 function storedSeat(){
  try{return JSON.parse(sessionStorage.getItem(onlineKey()))}catch{return null}
 }
 function onlineMenu(){
  return '<div class="mjNetButtons"><button data-act="style">設定 · Settings</button><button data-act="online">好友桌 · Play online</button>'+
   (storedSeat()?'<button data-act="rejoin">重連 · Rejoin</button>':'')+'</div>'
 }
 function renderSupport(){
  return '<details id="mjSupport" class="mjHouse serverSupport"><summary>伺服器支援 · Render help</summary>'+arcadeSupport('Mahjong Club')+'</details>'
 }
 function onlineForm(){
  root.scrollTop=0
  root.innerHTML='<div class="mjPicker"><h2>好友桌 · Friends</h2><p>'+(tw?'台灣 · 16':'香港 · 13')+' · 2–4 players · Computers fill empty seats</p>'+
   '<label>暱稱 · Nickname <input id="mjNick" maxlength="16" placeholder="Your name" autocomplete="off"></label>'+
   '<div class="mjPresets">'+zodiac.map((icon,i)=>'<button data-portrait="'+i+'" aria-pressed="'+(i===roomAvatar)+'"><span>'+icon+'</span>'+zodiacNames[i]+'</button>').join('')+'</div>'+
   '<div class="mjConnect"><button class="gold" data-act="createRoom">開桌 · Host</button><input id="mjCode" maxlength="6" placeholder="Room code" aria-label="Room code" autocapitalize="characters"><button data-act="joinRoom">加入 · Join</button></div>'+
   '<p id="mjStatus" role="status">Host uses your selected house rules. Guests use the host’s rules.</p>'+renderSupport()+'<button data-act="setup">返回 · Setup</button></div>'
  try{id('mjNick').value=localStorage.getItem('mj.name')||''}catch{}
 }
 function netMessage(text,support=false){
  const panel=id('mjSupport')
  if(support&&panel&&!panel.open){
   panel.open=true
   panel.scrollIntoView?.({block:'nearest'})
  }
  const el=id('mjStatus')
  if(el){el.textContent=text;el.hidden=!text}
 }
 function stopNetwork(){
  clearTimeout(networkTimer);requestNo++;connecting=false
  if(online){
   const {key,code}=online
   fetch(serverPath(),{method:'POST',body:JSON.stringify({action:'leave',key,code}),keepalive:true}).catch(()=>{})
  }
  online=null;help=false;selected=-1;choices=[];hint=''
 }
 function lobby(data){
  root.innerHTML='<div class="mjPicker"><h2>房號 · Room code</h2><div class="mjRoomCode">'+data.code+'</div>'+
   '<p>Share this code with your friends.</p>'+data.users.map((u,i)=>'<p>'+zodiac[u.avatar]+' '+u.name+(i===data.controller?' · Host':'')+(i===data.id?' · You':'')+(!u.online?' · Away':'')+'</p>').join('')+
   '<p>'+data.rules.name+' · '+(data.rules.variant==='tw'?data.rules.stake+' 底 · '+data.rules.rate+' / 台':'Hong Kong · '+data.rules.min+'–'+(data.rules.cap||'∞')+' 番')+' · '+opponentLevels[data.level]+'</p>'+
   (data.rules.variant==='tw'?'<details class="mjHouse"><summary>牌規 · Room rules</summary>'+Object.entries(twFields).map(([key,[zh,en,values,labels]])=>'<p>'+zh+' · '+en+' · '+(labels?.[values.indexOf(data.rules[key])]??data.rules[key])+'</p>').join('')+'</details>':'')+
   (data.controller===data.id?'<button class="gold" data-act="roomStart">開始 · Start match</button>':'<p>Waiting for host…</p>')+
   '<p id="mjStatus" role="status"></p>'+renderSupport()+'<button data-act="exit">離開 · Leave</button></div>'
 }
 function acceptRoom(data){
  const {id:me,code,key,rev}=data
  const signature=JSON.stringify([rev,data.controller,data.users,data.choices])
  const changed=online?.signature!==signature
  const newMove=online?.rev!==rev
  online={id:me,key,code,rev,signature,rules:data.rules,pollDelay:data.pollDelay,host:me===data.controller,users:data.users,countdown:data.countdown}
  if(tw!==(data.rules.variant==='tw')){
   tw=data.rules.variant==='tw'
   try{localStorage.setItem('mj.variant',tw?'tw':'hk')}catch{}
  }
  try{sessionStorage.setItem(onlineKey(),JSON.stringify({key,code}))}catch{}
  if(!changed){
   data.countdown.forEach((n,i)=>{
    const counter=id('mjWait'+i)
    if(counter)counter.textContent=n+'s'
   })
   const clock=id('mjSeconds')
   if(clock&&data.game?.pending)clock.textContent=data.game.seconds+'s'
   return
  }
  if(!data.game){lobby(data);return}
  if(newMove&&(data.event==='deal'||data.game.end!==undefined))root.scrollTop=0
  const rel=i=>i==null||i<0?i:(i+4-me)%4
  const rotate=a=>a.slice(me).concat(a.slice(0,me))
  level=data.level
  position=data.position;dice=data.dice;balances=rotate(data.balances)
  const users=rotate(data.users)
  avatars=users.map(u=>u.avatar)
  dealer=rel(position%4);round=Math.floor(position/4)
  seat=users.map((u,i)=>(i?u.name:'You')+' '+faces[windOf(i,dealer)]+(u.bot?' · CPU':!u.online?' · Away':''))
  history=data.history.map(h=>({...h,change:rotate(h.change),winner:rel(h.winner),winners:h.winners.map(w=>({...w,i:rel(w.i)}))}))
  const s=data.game
  online.step=roundAfter(position,s,data.rules)
  g={...s,winners:s.winners?.map(rel),turn:rel(s.turn),end:rel(s.end),wall:{length:s.left},players:rotate(s.players)}
  for(const p of g.players){
   if(!p.h)p.h={length:p.count}
   p.m.forEach((m,k)=>{if(p.hidden[k])m.concealed=true})
  }
  if(s.last)g.last={...s.last,by:rel(s.last.by)}
  if(s.receipt){
   const convert=r=>({...r,w:rel(r.w),liable:rel(r.liable),context:{...r.context,from:rel(r.context.from)}})
   g.receipt={...convert(s.receipt),change:rotate(s.receipt.change),others:s.receipt.others.map(convert)}
  }
  choices=data.choices
  if(newMove){effect=data.event;selected=-1;hint='';rolling=data.event==='deal'}
  if(!help&&!root.querySelector?.('dialog,.mjZoom'))render()
  else online.signature=''
 }
 async function roomRequest(action='poll',extra={}){
  if(!online&&action==='poll')return
  if(connecting&&action!=='poll')return
  const request=++requestNo
  clearTimeout(networkTimer)
  const session=online
  if(action!=='poll')connecting=true
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),session?10000:65000)
  if(!session)netMessage('Connecting… A sleeping server may take a minute.')
  try{
   const response=await fetch(serverPath(),{method:'POST',signal:controller.signal,body:JSON.stringify({action,code:session?.code,key:session?.key,rev:session?.rev,...extra})})
   const data=await response.json().catch(()=>null)
   if(request!==requestNo)return
   if(!response.ok){
    // Pre-Mahjong servers return a JSON string from the tank room handler.
    if(response.status===404&&(typeof data==='string'||action==='create'||!data)){
     netMessage('Mahjong hosting is unavailable on this server. The host needs to deploy the latest Render server.',true)
     return
    }
    if(response.status===403||response.status===404){
     if(session||action==='poll')try{sessionStorage.removeItem(onlineKey())}catch{}
     if(session){online=null;onlineForm()}
    }
    const missing=action==='join'?'Check the room code or ask the host for a new one.':'Room expired or server restarted. Host a new room.'
    netMessage(response.status===404?missing:data?.error||'Server unavailable. Please retry shortly.',response.status>=500)
    return
   }
   if(!data?.rules||!data.code||!data.key){
    netMessage('Invalid room response. Check the game server deployment.',true)
    return
   }
   if(action==='create'&&tw&&data.rules.variant!=='tw'){
    netMessage('The server only supports Hong Kong rooms. Deploy Mahjong v0.9 on Render for Taiwanese rooms.',true)
    return
   }
   netMessage('');acceptRoom(data)
  }catch{
   if(request===requestNo)netMessage(session?'Reconnecting…':'Cannot connect. Use the hosted game or local Node server.',!session)
  }finally{
   clearTimeout(timeout)
   if(request===requestNo){
    connecting=false
    if(online)networkTimer=setTimeout(()=>roomRequest(),online.pollDelay||850)
   }
  }
 }
 function updateSeats(){
  ;({dealer,round}=mahjongRound(position))
  seat=avatars.map((_,i)=>{
   const wind=windOf(i,dealer)
   return (i===0?'You':honors[wind])+' '+faces[wind]
  })
 }
 function save(){
  if(!g||online)return
  try{
   const data={custom,twCustom,discardOnly,g,avatars,balances,position,history,dice,mode,level,coach,choices,selected,hint}
   localStorage.setItem(saveKey(),JSON.stringify(data,(_,v)=>Array.isArray(v)&&v.concealed?{hiddenKong:[...v]}:v))
   saveFailed=false
  }catch{saveFailed=true}
 }
 function readSave(){
  try{
   const data=JSON.parse(localStorage.getItem(saveKey()),(_,v)=>v?.hiddenKong?Object.assign(v.hiddenKong,{concealed:true}):v)
   if(data?.g?.players?.length===4&&data.avatars?.length===4&&matchModes[data.mode]&&data.position>=0&&data.position<16)return data
  }catch{}
 }
 function resume(){
  const saved=readSave()
  if(!saved)return chooseAvatar()
  if(tw)twCustom=saved.twCustom||{advanced:false,streaks:false,flowerWins:'off'}
  custom=saved.custom||{}
  discardOnly=saved.discardOnly===true
  ;({g,avatars,balances,position,history,dice,mode,level,coach,choices,selected,hint}=saved)
  help=false;rolling=false;updateSeats()
  if(!online&&g.end===undefined&&!choices.length&&g.turn)play()
  else render()
 }
 function standings(){
  const ranking=balances.map((points,i)=>({points,i})).sort((a,b)=>b.points-a.points)
  return '<table><caption>排名 · Standings</caption><tbody>'+ranking.map(({points,i})=>
   '<tr><td>#'+(ranking.findIndex(r=>r.points===points)+1)+'　'+avatar(i)+' '+seat[i]+'</td><td>'+points+' pts</td></tr>').join('')+'</tbody></table>'
 }
 function logbook(){
  const entries=history.slice().reverse().map((h,i)=>'<tr><td>'+(history.length-i)+' · '+roundLabel(h.position)+'</td><td>'+
   (h.winner<0?'流局 Draw':h.winners?.length>1?h.winners.map(x=>avatar(x.i)+x.faan+unit()).join(' '):avatar(h.winner)+' '+(h.winner===0?'You ':faces[windOf(h.winner,(h.position+4-(online?.id||0))%4)])+' '+h.faan+unit())+'</td><td>'+
   (h.change[0]>0?'+':'')+h.change[0]+'</td></tr>').join('')
  return standings()+'<table><caption>牌局紀錄 · Hand history</caption><thead><tr><th>Hand</th><th>Winner</th><th>You</th></tr></thead><tbody>'+entries+'</tbody></table>'
 }
 function absencePanel(){
  if(!online||g.end!==undefined)return ''
  return online.users.map((u,i)=>{
   if(u.bot||u.online)return ''
   const buttons='<button data-act="takeover'+i+'">電腦代打 · Let computer play</button><button data-act="wait'+i+'">再等一分鐘 · Wait another minute</button>'
   return '<div class="mjAway">'+u.name+' · '+(u.decision?(online.host?buttons:'Waiting for host'):'等待重連 · Waiting to reconnect <span id="mjWait'+i+'">'+online.countdown[i]+'s</span>')+'</div>'
  }).join('')
 }
 function matchBar(clean=false){
  const toggle=help||g.end!==undefined?'':'<button data-act="clean" aria-pressed="'+clean+'">'+(clean?'完整 · Full':'簡潔 · Clean')+'</button>'
  if(clean)return '<div class="mjMatch"><button data-act="exit">‹ Arcade</button><span>'+roundLabel(position)+'</span>'+settingsButton()+toggle+'</div>'
  const r=rules()
  return '<div class="mjMatch">'+toggle+settingsButton()+'<button data-act="history">紀錄 · History</button><span>'+roundLabel(position)+' · '+(tw?'台灣 · 16 張'+(r.streaks?' · 連 '+conditions().streak:''):r.min+'–'+(r.cap||'∞')+' 番')+'</span><span class="mjDice'+(rolling?' rolling':'')+'" aria-label="Dice '+dice.join(' and ')+'">'+dice.map(d=>'⚀⚁⚂⚃⚄⚅'[d-1]).join('')+'</span></div>'+
    (saveFailed?'<small>無法儲存 · Local saving unavailable</small>':'')
 }

 function avatar(i){
  return '<span class="mjAvatar" style="--h:'+((avatars[i]*47+18)%360)+'" data-sign="'+zodiacNames[avatars[i]][0]+'" role="img" aria-label="'+zodiacNames[avatars[i]]+'">'+zodiac[avatars[i]]+'</span>'
 }
 function chooseAvatar(){
  root.setAttribute?.('data-clean','false')
  clearTimeout(timer);root.scrollTop=0
  const saved=readSave()
  const resumeButton=saved?'<button class="gold" data-act="resume">繼續 · '+(roundAfter(saved.position,saved.g,tw?taiwanRules(saved.twCustom):houseSettings(saved.mode,saved.custom)).complete?'Final standings':'Resume')+' · '+roundLabel(saved.position)+'</button> <button data-act="fresh">新局 · New match</button>':''
  const variants='<div class="mjModes mjPayments mjVariants" role="group" aria-label="Mahjong ruleset">'+
   '<button data-variant="hk" aria-pressed="'+!tw+'">香港麻雀 · 13 張<small>Hong Kong</small></button>'+
   '<button data-variant="tw" aria-pressed="'+tw+'">台灣麻將 · 16 張<small>Taiwanese</small></button></div>'
  const payments='<div class="mjModes mjPayments" role="group" aria-label="Discard payments">'+
   '<button data-pay="split" aria-pressed="'+!discardOnly+'">三家付 · Split payment<small>2× + 1× + 1×</small></button>'+
   '<button data-pay="only" aria-pressed="'+discardOnly+'">出銃者包晒 · Discarder pays all<small>4× + 0 + 0</small></button></div>'
  const presets=tw?'':matchModes.map((preset,i)=>i===mode?rules():preset).map((r,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'">'+r.zh+' · '+r.name+'<small>'+r.min+'–'+(r.cap||'∞')+' 番</small></button>').join('')
  const setup=tw?'<p>五組一對 · Five groups + one pair<br>底 '+rules().stake+' · '+rules().rate+' per tai</p>'+opponentPicker(strength??0)+houseForm(rules()):
   '<div class="mjModes">'+presets+'</div>'+opponentPicker(strength??mode)+payments+houseForm(rules())
  let last=-1
  try{last=parseInt(localStorage.getItem('mj.avatar'),10)}catch{}
  root.innerHTML='<div class="mjPicker"><h2>麻雀館 · Mahjong Club</h2><small>v0.9 · 東 南 西 北</small>'+variants+onlineMenu()+(resumeButton&&!fresh?'<p>'+resumeButton+'</p><button data-act="exit">返回 · Arcade</button>':setup+'<p>選擇頭像 · Tap an avatar to play</p><div class="mjPresets">'+
   zodiac.map((icon,i)=>'<button data-avatar="'+i+'"'+(last===i?' class="mjFavorite" aria-label="'+zodiacNames[i]+' (last used)"':'')+'><span>'+icon+'</span>'+zodiacNames[i]+'</button>').join('')+
   '</div><button data-act="exit">返回 · Arcade</button> <button class="gold" data-avatar="random">隨機 · Surprise me</button>')+'</div>'
 }
 function seatPlayers(choice){
  position=0;history=[];fresh=false;level=strength??(tw?0:mode);coach=tw||mode!==2
  balances=Array(4).fill(rules().points)
  const pool=zodiac.map((_,i)=>i)
  const pick=()=>Math.floor(Math.random()*pool.length)
  avatars=pool.splice(choice==='random'?pick():Number(choice),1)
  while(avatars.length<4)avatars.push(pool.splice(pick(),1)[0])
  try{localStorage.setItem('mj.avatar',avatars[0])}catch{}
  if(!tw)try{localStorage.setItem('mj.house',JSON.stringify({mode,custom}));localStorage.setItem('mj.discardOnly',String(discardOnly))}catch{}
  start(false)
 }
 const tableView=()=>mahjongView(g.players,balances,g.wall.length)
 function later(fn,delay){clearTimeout(timer);timer=setTimeout(fn,delay+thinkingTime(level,g.turn))}
 function start(lesson){
  effect='deal'
  clearTimeout(timer);root.scrollTop=0;updateSeats()
  dice=Array.from({length:2},()=>1+Math.floor(Math.random()*6))
  g=deal(lesson,dealer,dice,rules());selected=-1;choices=[];help=false;hint='';rolling=true
  if(!finishFlowers())afterDraw(dealer,false)
 }
 function finish(i,t,context={},winners=i<0?[]:[i]){
  if(g.end!==undefined)return
  g.selfDraw=null
  effect=i<0?'drawEnd':'Win'
  context=conditions(context)
  const change=[0,0,0,0]
  g.winners=winners
  const results=winners.map(w=>{
   const p=g.players[w]
   if(t!==undefined){p.h.push(t);if(!w)g.drawn=t}
   const score=mahjongScore(p,w,context)
   const liable=rules().liability&&context.from==null?p.liable:undefined
   const delta=settleMahjong(score,w,context.from,{...rules(),discardOnly},liable)
   for(const other of winners)if(other!==w&&delta[other]<0){
    delta[context.from]+=delta[other];delta[other]=0
   }
   delta.forEach((d,j)=>change[j]+=d)
   return {...score,w,liable,context,gain:delta[w]}
  })
  balances=balances.map((v,j)=>v+change[j])
  if(results.length)g.receipt={...results[0],others:results.slice(1),change,balances:[...balances]}
  history.push({position,winner:i,winners:results.map(r=>({i:r.w,faan:r.faan})),faan:g.receipt?.faan||0,change})
  g.end=i;choices=[];render();root.scrollTop=0
 }
 function finishFlowers(){
  if(!tw)return false
  const special=flowerVictory(g.players,rules())
  if(!special)return false
  finish(special.winner,undefined,special)
  return true
 }
 function draw(i,supplement=false){
  if(!g.wall.length)return finish(-1)
  g.turn=i
  const p=g.players[i],t=takeMahjongTile(g.wall,p,supplement,rules())
  if(t!==undefined)p.h.push(t)
  if(finishFlowers())return
  if(t===undefined)return finish(-1)
  if(i===0)g.drawn=t
  afterDraw(i,supplement)
 }
 function afterDraw(i,supplement){
  const p=g.players[i],context=conditions({kong:supplement,last:!g.wall.length})
  delete g.short
  delete g.selfDraw
  const score=mahjongScore(p,i,context)
  if(i===0&&score&&score.faan<rules().min)g.short=score.faan
  if(score&&score.faan>=rules().min){
   if(i!==0)return finish(i,undefined,context)
   g.selfDraw={faan:score.faan,kong:supplement,last:context.last}
  }
  play()
 }
 function play(){
  const dealDelay=effect==='deal'?1550:0
  hint='';selected=-1;choices=[];render()
  if(!g.turn)return
  later(()=>{
   const p=g.players[g.turn],h=p.h
   const ranked=sorted(h).sort((a,b)=>Number(wildTile(a,rules()))-Number(wildTile(b,rules()))||value(h,a)-value(h,b))
   const t=level>=2?mahjongStrategy(p,g.turn,conditions(),tableView(),level).t:
    ranked[level===0&&h.length>1&&Math.random()<.3?1:0]
   discard(t)
  },dealDelay)
 }
 function declareKong(t){
  if(!ownKongs(g,rules()).includes(t))return
  effect='Kong'
  const p=g.players[0],pung=p.m.find(group=>group.length===3&&group.every(x=>x===t))
  g.drawn=undefined;selected=-1;hint='';g.lesson=false
  if(pung){
   p.h=minus(p.h,[t])
   // Only a tile being added to an exposed Pung can be robbed here.
   const wins=g.players.map((_,i)=>i).filter(i=>i>0&&eligibleWin({...g.players[i],h:[...g.players[i].h,t]},i,conditions({from:0,rob:true}),rules()))
   if(wins.length)return finish(wins[0],t,{from:0,rob:true},rules().multi?wins:wins.slice(0,1))
   pung.push(t)
  }else{
   const group=[t,t,t,t]
   p.h=minus(p.h,group)
   group.concealed=true
   p.m.push(group)
  }
  draw(0,true)
 }
 function claim(c){
  effect=c.label
  const p=g.players[c.i],t=g.last.t,from=g.last.by
  takeDiscard(g.players[g.last.by])
  g.last=null;g.turn=c.i;choices=[]
  if(c.label==='Win'){
   const winners=rules().multi?g.winSeats.filter(i=>i!==0||c.i===0):[c.i]
   return finish(winners[0],t,{from},winners)
  }
  p.h=minus(p.h,c.take);p.m.push(sorted([...c.take,t]))
  if(!tw&&p.m.filter(m=>!m.concealed).length===4)p.liable=from
  if(c.label==='Kong')draw(c.i,true)
  else play()
 }
 function resolve(){
  choices=[]
  if(g.bot)return claim(g.bot)
  draw((g.last.by+1)%4)
 }
 function discard(t){
  effect='discard'
  const by=g.turn,p=g.players[by]
  p.h=minus(p.h,[t]);recordDiscard(p,t)
  g.selfDraw=null;g.short=null;g.lesson=false;g.drawn=undefined;g.last={t,by};g.bot=null;hint='';selected=-1
  const options=[]
  for(let d=1;d<=3;d++){
   const i=(by+d)%4
   for(const c of mahjongClaims(g.players[i],t,d===1,conditions({from:by}),i)){
    if(!g.wall.length&&c.label==='Kong')continue
    if(c.label==='Win'){
     const p=g.players[i]
     const score=mahjongScore({...p,h:[...p.h,t]},i,conditions({from:by}))
     if(score.faan<rules().min){if(!i)g.short=score.faan;continue}
    }
    options.push({...c,i,priority:c.label==='Win'?3:c.label==='Chow'?1:2})
   }
  }
  options.sort((a,b)=>b.priority-a.priority)
  g.winSeats=options.filter(c=>c.label==='Win').map(c=>c.i)
  g.bot=options.find(c=>{
   if(!c.i)return false
   if(c.priority===3)return true
   if(level>=2)return smartClaim(g.players[c.i],c,t,c.i,conditions(),tableView(),level)
   if(!level)return Math.random()<.35
   // With a minimum, avoid giving up a concealed hand for an unscored run.
   if(rules().min&&c.label==='Chow'&&!g.players[c.i].m.length)return false
   return Math.random()<.55
  })
  choices=options.filter(c=>!c.i&&(!g.bot||options.indexOf(c)<options.indexOf(g.bot)||rules().multi&&c.label==='Win'))
  if(choices.length)render()
  else resolve()
 }
 function handReview(){
  const tiles=list=>list.map(t=>tile(t)).join('')
  const cards=g.players.map((p,i)=>{
   const won=g.winners?.includes(i)||g.end===i
   const discards=p.discards||p.out.map(t=>({t}))
   const sets=p.m.map(m=>'<span class="mjReviewSet">'+tiles(m)+'</span>').join('')
   const flowers=p.flowers?.length?'<span class="mjReviewSet">'+tiles(p.flowers)+'</span>':''
   return '<div class="mjReviewSeat'+(won?' mjWon':'')+'">'+
    '<h3>'+avatar(i)+seat[i]+(won?' · 食糊 Win':'')+'</h3>'+
    '<div class="mjReviewTiles">'+tiles(sorted(p.h))+sets+flowers+'</div>'+
    '<small>打出 · Discards ('+discards.length+')</small>'+
    '<div class="mjReviewTiles mjReviewOut">'+discards.map(({t,claimed})=>
     '<span'+(claimed?' class="mjTaken" aria-label="Claimed · '+nameOf(t)+'"':'')+'>'+tile(t)+'</span>'
    ).join('')+'</div></div>'
  }).join('')
  return '<section class="mjReview"><h2>覆盤 · All hands</h2><p>金框為已被取走的牌 · Gold outlines mark claimed discards.</p>'+
   cards+'<button data-act="scores">↑ 結算 · Scores</button></section>'
 }
 function receipt(){
  const r=g.receipt,w=g.end
  const stage=online?.step||roundAfter(position,g,rules())
  const nextButton=stage.complete||online&&!online.host?'':'<button class="gold" data-act="new">下一局 · Next hand</button>'
  const next=stage.complete?'<h2>完場 · Final rankings</h2>'+logbook()+'<button class="gold" data-act="fresh">新局 · New match</button>':
   online&&!online.host?'<p>等待房主 · Waiting for host</p>':'<p>'+(stage.next===position?'連莊 · Dealer stays':'輪莊 · '+roundLabel(stage.next))+'</p>'+nextButton
  const review='<div class="mjShortcuts"><button class="mjJump" data-act="review">覆盤 · Review all hands ↓</button>'+nextButton+'</div>'
  const table='<table><caption>結算 · Table balances</caption><thead><tr><th>Player</th><th>Change</th><th>Points</th></tr></thead><tbody>'+balances.map((v,i)=>{
   const delta=r?.change[i]||0
   return '<tr><td>'+avatar(i)+' '+seat[i]+'</td><td>'+(delta>0?'+':'')+delta+'</td><td>'+v+'</td></tr>'
  }).join('')+'</tbody></table>'
  if(!r)return '<div class="mjReceipt"><h2>流局 · Draw</h2>No playable tiles remain. No points exchanged.'+review+table+handReview()+next+'</div>'
  const perWinner=(r,w)=>{
  const how=r.context.flowerWin?(r.context.from==null?'八仙過海 · All opponents pay':'七搶一 · '+seat[r.context.from]+' pays'):r.context.from==null?'自摸 · Self-draw':(r.context.rob?'搶槓 · Robbed Kong from ':'出銃 · Discard from ')+seat[r.context.from]+(tw?' · 放銃者付 / Discarder pays':(online?.rules?.discardOnly??discardOnly)?' · 出銃者包晒 / Discarder pays all':' · 三家付 / Split payment')
  const groups=r.groups.concat(g.players[w].flowers?.length?[g.players[w].flowers]:[])
  const hand=groups.map(a=>'<div>'+a.map(t=>tile(t)).join('')+'</div>').join('')
  const rows=r.rows.map(({key,tiles,faan})=>{
   const [,zh,en,reason]=(tw?twAwards:mjAwards)[key]
   return '<details><summary>'+zh+' · '+en+' <b>+'+faan+' '+unit()+'</b></summary><p>'+reason+'</p>'+
    (tiles.length?'<div class="mjMini mjProof">'+tiles.map(t=>tile(t)).join('')+'</div>':'')+'</details>'
  }).join('')
  return `<div class="mjReceipt"><div class="mjIdentity">${avatar(w)} ${seat[w]} · 食糊</div>
   <h2>+${r.gain??r.change[w]} points</h2>${how}
   ${r.liable!=null?'<p>包自摸 · '+seat[r.liable]+' pays all</p>':''}
   ${r.substitutions?.map(([t,v])=>'<div class="mjMini">百搭 · Wild '+tile(t)+' → '+tile(v)+'</div>').join('')||''}
   <div class="mjMini mjWinning">${hand}</div>
   <div class="mjExample">${tw?rules().stake+' + '+r.tai+' 台 × '+rules().rate+' = '+r.base+' · 莊家 Dealer +'+((r.dealerTai||1)*rules().rate)+' per involved payment':`${r.raw} 番 ${rules().cap&&r.raw>rules().cap?' · capped at '+rules().cap:''} · ${r.base} base × ${r.context.from==null?6:4}  ${r.double?'× 2 連莊':''} = <b>${r.gain??r.change[w]}</b>`}</div>
   <h3>食糊解說 · Explain hand</h3><p>Tap an award to see what earned it.</p>${rows}
   </div>`
  }
  return `<div class="mjReceipt">${review}${perWinner(r,w)}${(r.others||[]).map(other=>perWinner(other,other.w)).join('')}${table}${handReview()}
   ${stage.complete?next:'<div class="mjContinue">'+next+'</div>'}</div>`
 }
 function river(){
  const count=g.players.reduce((sum,p)=>sum+p.out.length,0)
  if(!count)return ''
  const density=count>48?' dense':count>24?' compact':''
  return '<div class="mjRiver'+density+'">'+g.players.map((p,i)=>
   '<div class="mjRow"><span title="'+seat[i]+'">'+seat[i]+'</span><div class="mjStrip" aria-label="'+seat[i]+' discards"><div>'+p.out.map((t,j)=>
    '<button data-view="'+i+'-'+j+'" aria-label="Inspect '+seat[i]+' discard '+(j+1)+', '+nameOf(t)+'">'+tile(t)+'</button>'
   ).join('')+'</div></div></div>'
  ).join('')+'</div>'
 }
 function render(){
  stopDrag()
  const scroll=root.querySelector?.('.mjRiver')?.scrollTop||0
  const strips=Array.from(root.querySelectorAll?.('.mjStrip')||[],el=>({count:el.firstElementChild.childElementCount,x:el.scrollLeft}))
  const hand=handOrder(g),me=g.players[0],end=g.end!==undefined,active=!end&&!g.pending&&!choices.length&&!g.turn
  root.setAttribute?.('data-variant',tw?'tw':'hk')
  const clean=!!preferences.clean&&!end&&!help
  root.setAttribute?.('data-clean',String(clean))
  const b=(key,label,cls='')=>{
   const zh=key.startsWith('kong')?(me.h.filter(t=>t===Number(key.slice(4))).length===4?'暗槓':'加槓'):mjLabels[label]||mjLabels[label.split(' ')[0]]
   return '<button class="'+cls+'" data-act="'+key+'"><span lang="zh-HK">'+zh+'</span> '+label+'</button>'
  }
  const row=a=>a.map(t=>tile(t)).join('')
  const back='<span class="mjTile mjBack" aria-label="Face down"></span>'
  const flowers=p=>(p.flowers||[]).map(t=>'<span class="mjFlower'+((t-34)%4===windOf(g.players.indexOf(p),dealer)?' matched':'')+'" title="'+nameOf(t)+'">'+tile(t)+'</span>').join('')
  const melds=p=>flowers(p)+p.m.map(a=>'<div'+(p===g.players[g.turn]?' class="mjCalled"':'')+'>'+(a.concealed?back+row(a.slice(1,3))+back:row(a))+'</div>').join('')
  const kongs=ownKongs(g,rules()).map(t=>b('kong'+t,'Kong · '+nameOf(t),'gold')).join('')
  let msg=choices.length?'Claim the discard or pass to keep your options open.':active?'Tap the raised draw to discard it, or select another tile.':seat[g.turn]+' is thinking…'
  if(coach&&!end){
   if(choices.length)msg=choices.some(c=>c.label==='Win')?'Choose Win to complete your hand.':'Chow makes a run. Pung makes three alike. Kong makes four and draws a replacement.'
   else if(active)msg=hint||(selected>=0?nameOf(hand[selected])+' selected. Tap again to discard or choose another tile.':g.lesson?'Keep your three groups and the East pair. Discard the lone Green dragon.':'Build '+(tw?'five':'four')+' groups and one pair. A group is three alike or three consecutive numbers in one suit.')
  }
  if(g.short!=null&&coach&&!end&&selected<0){
   const missing=rules().min-g.short
   msg='未夠番 · '+g.short+' of '+rules().min+' faan. Need '+missing+' more. '+(missing===1?'A dragon triplet adds 1 faan.':'Mixed one suit is worth 3 faan.')
  }
  const win=active&&g.selfDraw
  if(win)msg='自摸 · '+win.faan+' '+unit()+' · Declare a win or discard to keep playing.'
  let estimate=''
  if(coach&&!end&&!help&&!clean&&!win){
   if(choices.length&&!choices.some(c=>c.label==='Win')){
    estimate=[...new Set(choices.map(c=>claimPlan(me,c,g.last.t,0,conditions())).filter(Boolean))].join(' ')
   }else if(!choices.length&&!g.pending){
    const plan=mahjongStrategy(me,0,conditions(),tableView(),3,selected>=0?hand[selected]:null)
    estimate=coachSummary(plan,tw)
    if(active&&selected<0&&plan.waits.length)estimate='After discarding '+nameOf(plan.t)+' · '+estimate
   }
  }
  if(g.pending&&!choices.length)msg='等待回應 · Waiting for claims…'
  save()
  root.innerHTML=(clean?'':'<div class="mjBar">'+b('exit','‹ Arcade')+b('level',opponentLevels[level])+b('coach',coach?'Coach on':'Coach off')+b('help',help?'Back to table':'Rules',help?'gold':'')+b('gallery','Tiles')+'</div>')+matchBar(clean)+
   (online?'<div class="mjRoomMeta">'+online.code+(online.host?' · Host':'')+absencePanel()+(g.pending?' · <span id="mjSeconds">'+g.seconds+'s</span>':'')+'<span id="mjStatus" role="status"></span></div>':'')+
   (help?'<div class="mjHelp">'+(tw?taiwanGuide(conditions()):mjGuide(rules(),online?.rules?.discardOnly??discardOnly))+b('help','Back to table','gold')+(!tw&&!online&&position===0&&!history.length&&!mode&&!rules().min&&rules().length!==1?b('lesson','Guided hand'):'')+'</div>':
   end?receipt():'<div class="mjSeats">'+g.players.slice(1).map((p,i)=>'<div><div class="mjIdentity">'+avatar(i+1)+'<span>'+seat[i+1]+'<small>'+balances[i+1]+' pts · '+p.h.length+' tiles</small></span></div><div class="mjMini">'+melds(p)+'</div></div>').join('')+'</div>'+
   '<div class="mjCenter"><div class="mjLastRow">'+
   (g.last?'<div class="mjLatest" role="status"><span>'+avatar(g.last.by)+seat[g.last.by]+(clean?'':' discarded')+'</span>'+tile(g.last.t)+'</div>':clean?'':'<span>'+(tw?'Five':'Four')+' groups + one pair</span>')+
   '<small class="mjWall"><b>'+g.wall.length+'</b> LEFT</small></div>'+
   river()+'</div>'+
   (clean?'':'<div class="mjNote" role="status">'+msg+(estimate?'<small class="mjEstimate">'+estimate+'</small>':'')+'</div>')+'<div class="mjMini">'+melds(me)+'</div>'+
   '<div class="mjHand">'+hand.map((t,i)=>tile(t,active,i===selected,g.drawn!==undefined&&i===hand.length-1,i,wildTile(t,rules()))).join('')+'</div>'+
   '<div class="mjActions"><small class="mjIdentity">'+avatar(0)+'<span>'+seat[0]+'<small>'+balances[0]+' pts</small></span></small>'+(choices.length?choices.map((c,i)=>b('c'+i,c.label+(c.label==='Chow'?' '+sorted([...c.take,g.last.t]).map(x=>x%9+1).join('·'):''),'gold')).join('')+b('pass','Pass'):active?(win?b('selfDraw','Self-draw · '+win.faan+' '+unit(),'gold'):'')+kongs+(!win&&!clean&&g.drawn!==undefined?'Drew '+nameOf(g.drawn)+' ':'')+(clean||win?'':b('hint','Hint'))+b('drop','Discard',!win&&(selected>=0||g.drawn!==undefined)?'gold':''):'')+'</div>')
  present()
  rolling=false
  const pile=root.querySelector?.('.mjRiver')
  if(pile){
   pile.scrollTop=scroll
   pile.querySelectorAll('.mjStrip').forEach((el,i)=>{
    const old=strips[i]
    if(old?.count===g.players[i].out.length)el.scrollLeft=old.x
    else if(g.last?.by===i){
     const row=el.parentElement.getBoundingClientRect(),box=pile.getBoundingClientRect()
     if(row.bottom>box.bottom)pile.scrollTop+=row.bottom-box.bottom
     else if(row.top<box.top)pile.scrollTop+=row.top-box.top
    }
   })
  }
 }
 let drag=null,ignoreClick=null
 function sendDiscard(index){
  if(connecting||g.end!==undefined||g.turn||g.pending||choices.length)return
  const tile=handOrder(g)[index]
  if(tile===undefined)return
  return online?roomRequest('discard',{tile}):discard(tile)
 }
 root.onpointerdown=e=>{
  ignoreClick=null
  const el=e.target.closest('.mjHand button[data-t]')
  if(!el||drag||e.button!==0||e.isPrimary===false||connecting)return
  unlock()
  const distance=Math.max(44,Math.min(78,el.offsetHeight*.85))
  drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,distance,moved:false}
  el.setPointerCapture(e.pointerId)
 }
 function stopDrag(){
  if(!drag)return
  const {el,id,moved}=drag
  drag=null
  el.classList.remove('mjDragging')
  el.style.removeProperty('--lift')
  el.style.removeProperty('--progress')
  if(moved)ignoreClick=el
  if(el.hasPointerCapture(id))el.releasePointerCapture(id)
 }
 function trackDrag(e){
  if(!drag||drag.id!==e.pointerId)return
  const {el,x,y,distance}=drag
  const up=y-e.clientY,side=Math.abs(e.clientX-x)
  if(!drag.moved&&Math.hypot(up,side)<8)return
  drag.moved=true
  el.classList.add('mjDragging')
  el.style.setProperty('--lift',-Math.max(0,Math.min(distance,up))+'px')
  el.style.setProperty('--progress',Math.max(0,Math.min(1,up/distance)))
  if(up>=distance&&side<up){
   stopDrag()
   return sendDiscard(Number(el.dataset.t))
  }
 }
 root.onpointermove=trackDrag
 root.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  trackDrag(e);stopDrag()
 }
 root.onpointercancel=root.onlostpointercapture=e=>{if(drag?.id===e.pointerId)stopDrag()}
 root.onclick=e=>{
  const el=e.target.closest('button')
  if(!el||el===ignoreClick)return
  const a=el.dataset.act,t=el.dataset.t
  if(a==='checkServer')return checkArcadeServer(el,'Mahjong Club')
  if(a==='review'||a==='scores'){
   const section=root.querySelector(a==='review'?'.mjReview':'.mjReceipt')
   if(section)root.scrollTop+=section.getBoundingClientRect().top-root.getBoundingClientRect().top-(root.querySelector('.mjBar')?.offsetHeight||0)-12
   return
  }
  unlock()
  if(a==='style')return stylePanel()
  if(a==='clean'){
   preferences.clean=!preferences.clean
   root.scrollTop=0
   saveStyle()
   return render()
  }
  if(t!==undefined||a==='drop'){
   if(g.end!==undefined||g.turn||g.pending||choices.length||connecting)return
   const hand=handOrder(g),incoming=g.drawn===undefined?-1:hand.length-1
   const index=t!==undefined?Number(t):selected>=0?selected:incoming
   if(!Number.isInteger(index)||index<0||index>=hand.length)return
   if(index===incoming||index===selected){
    return sendDiscard(index)
   }
   cue('select');selected=index;hint=''
   return render()
  }
  if(a==='selfDraw'){
   if(!g.selfDraw||g.end!==undefined||g.turn||g.pending||choices.length)return
   if(online)return roomRequest('selfDraw')
   const {kong,last}=g.selfDraw
   return finish(0,undefined,{kong,last})
  }
  if(a==='online'){help=false;return onlineForm()}
  if(a==='setup'){stopNetwork();return chooseAvatar()}
  if(a==='rejoin'){
   const saved=storedSeat()
   if(saved){onlineForm();online={...saved,rev:-1};return roomRequest()}
   return chooseAvatar()
  }
  if(el.dataset.portrait!==undefined){
   roomAvatar=Number(el.dataset.portrait)
   for(const btn of root.querySelectorAll('[data-portrait]'))btn.setAttribute('aria-pressed',String(btn===el))
   return
  }
  if(a==='createRoom'||a==='joinRoom'){
   const name=id('mjNick').value.trim(),code=id('mjCode').value.trim().toUpperCase()
   if(a==='joinRoom'&&!/^[A-F0-9]{6}$/.test(code))return netMessage('Enter the six-character room code.')
   try{localStorage.setItem('mj.name',name)}catch{}
   return roomRequest(a==='createRoom'?'create':'join',{name,code,avatar:roomAvatar,variant:tw?'tw':'hk',mode,level:strength??(tw?0:mode),custom:tw?twCustom:custom,discardOnly})
  }
  if(online){
   const decision=/^(takeover|wait)([0-3])$/.exec(a)
   if(decision)return roomRequest(decision[1],{seat:Number(decision[2])})
   if(a==='roomStart')return roomRequest('start')
   if(a==='new')return roomRequest('next')
   if(a==='level')return netMessage('Opponent level is set by the host.')
   if(a==='pass'||/^c\d+$/.test(a))return roomRequest('answer',{index:a==='pass'?-1:Number(a.slice(1))})
   if(/^kong\d+$/.test(a))return roomRequest('kong',{tile:Number(a.slice(4))})
   if(a==='fresh'||a==='exit'||a==='setup')stopNetwork()
  }
  if(el.dataset.pay!==undefined){discardOnly=el.dataset.pay==='only';return chooseAvatar()}
  if(el.dataset.strength!==undefined){
   strength=Number(el.dataset.strength)
   try{localStorage.setItem('mj.level',strength)}catch{}
   return chooseAvatar()
  }
  if(el.dataset.setting||a==='defaults'){
   const y=root.scrollTop
   if(tw){
    if(a==='defaults')twCustom={}
    else{
     const k=el.dataset.setting
     twCustom[k]=twFields[k][2][Number(el.dataset.option)]
    }
    try{localStorage.setItem('mj.tw.house',JSON.stringify(twCustom))}catch{}
   }else if(a==='defaults'){
    custom={};discardOnly=false;strength=null
    try{localStorage.removeItem('mj.level')}catch{}
   }
   else{
    const k=el.dataset.setting,v=houseFields[k][2][Number(el.dataset.option)]
    custom[k]=v
    if(k==='wild')custom.flowers=v==='flowers'?'wild':custom.flowers==='wild'?'normal':custom.flowers
    if(k==='flowers')custom.wild=v==='wild'?'flowers':custom.wild==='flowers'?'none':custom.wild
   }
   chooseAvatar()
   const panel=root.querySelector?.('.mjHouse')
   if(panel)panel.open=true
   root.scrollTop=y
   return
  }
  if(el.dataset.variant){
   tw=el.dataset.variant==='tw';fresh=false
   try{localStorage.setItem('mj.variant',tw?'tw':'hk')}catch{}
   return chooseAvatar()
  }
  if(el.dataset.mode!==undefined){delete custom.min;delete custom.cap;mode=Number(el.dataset.mode);return chooseAvatar()}
  if(a==='resume')return resume()
  if(a==='fresh'){fresh=true;return chooseAvatar()}
  if(a==='history'){
   clearTimeout(timer)
   const panel=doc.createElement('dialog')
   panel.className='mjGallery'
   panel.innerHTML='<div class="mjGalleryTop">本局 · '+rules().name+'<button>返回 · Back</button></div>'+logbook()
   panel.onclick=event=>{event.stopPropagation();if(event.target.closest('button'))panel.close()}
   panel.onclose=()=>{panel.remove();if(!online&&!help&&g.end===undefined&&!choices.length&&g.turn)play()}
   root.append(panel);panel.showModal();return
  }
  if(el.dataset.avatar!==undefined)return seatPlayers(el.dataset.avatar)
  if(a==='points'){root.querySelector('.mjGuide').scrollIntoView();return}
  if(a==='gallery'){
   clearTimeout(timer)
   const gallery=doc.createElement('dialog')
   gallery.className='mjGallery'
   gallery.setAttribute('aria-label','全牌 · Tile gallery')
   gallery.innerHTML='<div class="mjGalleryTop"><b>全牌 · 42 tile designs</b><button data-act="back">返回 · Back</button></div><p>Tap a tile to enlarge it. Four copies of each regular tile, one of each flower and season. 1 East · 2 South · 3 West · 4 North.</p>'+
    [['筒 · Dots',0,9],['索 · Bamboo',9,18],['萬 · Characters',18,27],['風 · Winds',27,31],['三元 · Dragons',31,34],['花牌 · Flowers',34,38],['季節 · Seasons',38,42]].map(([title,start,end])=>
     '<h3>'+title+'</h3><div class="mjSheet">'+Array.from({length:end-start},(_,i)=>{
      const x=start+i
      return '<button data-inspect="'+x+'">'+tile(x)+'<span>'+chineseTile(x)+'</span></button>'
     }).join('')+'</div>').join('')
   gallery.onclick=event=>{
    event.stopPropagation()
    const btn=event.target.closest('button')
    if(!btn)return
    if(btn.dataset.act==='back')return gallery.close()
    if(btn.dataset.act==='shrink'){btn.remove();return}
    const x=Number(btn.dataset.inspect)
    gallery.insertAdjacentHTML('beforeend','<button class="mjZoom" data-act="shrink">'+tile(x)+'<span>'+chineseTile(x)+' · '+nameOf(x)+'</span><small>點按關閉 · Tap to close</small></button>')
    gallery.querySelector('.mjZoom').focus({preventScroll:true})
   }
   gallery.onclose=()=>{
    gallery.remove()
    if(!online&&!help&&g.end===undefined&&!choices.length&&g.turn)play()
   }
   root.append(gallery);gallery.showModal()
   return
  }
  if(el.dataset.view){
   const [i,j]=el.dataset.view.split('-').map(Number),x=g.players[i].out[j]
   clearTimeout(timer)
   root.insertAdjacentHTML('beforeend','<button class="mjZoom" data-act="closeView" aria-label="Close enlarged discard">'+tile(x)+'<span>'+seat[i]+' · '+nameOf(x)+'</span><small>點按關閉 · Tap to close</small></button>')
   root.querySelector('.mjZoom').focus()
   return
  }
  if(a==='closeView'){
   el.remove()
   if(!online&&g.end===undefined&&!choices.length&&g.turn)play()
   return
  }
  if(a==='exit'){if(connecting)stopNetwork();clearTimeout(timer);root.hidden=true;id('hangar').hidden=false;doc.title='Pocket Arcade';return}
  if(a==='new'){
   const stage=online?.step||roundAfter(position,g,rules())
   if(stage.complete)return
   position=stage.next;return start(false)
  }
  if(a==='lesson'&&!tw&&!history.length&&!mode&&!rules().min&&rules().length!==1){preferences.clean=false;saveStyle();return start(true)}
  if(a==='help'){help=!help;root.scrollTop=0;clearTimeout(timer);if(!online&&!help&&g.end===undefined&&!choices.length&&g.turn)return play()}
  if(a==='level'){
   strength=level=(level+1)%opponentLevels.length
   try{localStorage.setItem('mj.level',level)}catch{}
  }
  if(a==='coach'||a==='hint'){
   coach=a==='hint'||!coach
   if(!coach)hint=''
  }
  if(/^kong\d+$/.test(a))return declareKong(Number(a.slice(4)))
  if(a==='pass')return resolve()
  if(/^c\d+$/.test(a))return claim(choices[+a.slice(1)])
  if(a==='hint'){
   const r=mahjongStrategy(g.players[0],0,conditions(),tableView())
   selected=handOrder(g).lastIndexOf(r.t)
   hint=teachDiscard(r)
  }
  render()
 }
 id('pickMahjong').onclick=()=>{
  id('hangar').hidden=true;root.hidden=false;doc.title='Mahjong Club · Pocket Arcade'
  try{twCustom=JSON.parse(localStorage.getItem('mj.tw.house'))||{}}catch{}
  try{tw=localStorage.getItem('mj.variant')==='tw'}catch{}
  try{discardOnly=localStorage.getItem('mj.discardOnly')==='true'}catch{}
  try{
   const pref=JSON.parse(localStorage.getItem('mj.house'))
   if(matchModes[pref?.mode]){mode=pref.mode;custom=pref.custom||{}}
  }catch{}
  fresh=false;chooseAvatar()
 }
}
