// 房号是存档和实物出处的稳定标识。老切面的 0 至 24 仍可按原编号寻回。
const byCode=Object.create(null), bySkill=Object.create(null)
const aspectRows=Object.fromEntries(Archive.aspects.map(row=>[row[0],row]))
const aspectColors=Object.fromEntries(Archive.aspects.map(([a],i)=>[a,[
 '#386780','#994e36','#565489','#397765','#b64933','#96536c','#317d85','#776234',
 '#9f6646','#465989','#514371','#74508b','#436356','#31649a','#955152','#657832'
][i]]))
const markInk=Object.fromEntries(Object.entries(Archive.art).map(([a,svg])=>[a,svg.replace(/<title>.*?<\/title>/,'').trim()]))
const jobByLife=Object.fromEntries(Object.entries(lives).map(([id,v])=>[id,Archive.jobs.find(x=>x[0]===v.name)]))
const byMemory=new Map(Archive.mems.map(row=>[row[0],row]))
const byGood=new Map(Archive.basic.map(row=>[row[0],row]))
const byRecipe=new Map(Archive.recipes.map(row=>[row[0],row]))
const byProduct=new Map(Archive.recipes.map(row=>[row[3],row]))
const doorPapers=new Map(Archive.docs.filter(([,kind])=>kind==='门签').map(row=>[row[3],row]))
const lots=new Map()
for(const row of Archive.items){
 const key=row[0]
 if(!lots.has(key))lots.set(key,[])
 lots.get(key).push(row)
}
function values(txt){
 if(typeof txt==='object')return txt||{}
 return Object.fromEntries([...String(txt||'').matchAll(/([^\d\s])(\d+)/g)].filter(m=>aspectRows[m[1]]).map(m=>[m[1],+m[2]]))
}
function formatPoints(v){return Object.entries(values(v)).filter(([,n])=>n).map(([a,n])=>a+n).join(' · ')}
function pairPoints(pair,main=1,sub=1){return pair[0]+main+(pair[1]&&sub?pair[1]+sub:'')}
function skillPoints(pair,lv=1){const line=Archive.levels[lv-1];return pairPoints(pair,line[1],line[2])}
function attributePoints(a,lv){
 const pair=Archive.branches.find(b=>b[1].includes(a))[1]
 return pairPoints(a+pair.replace(a,''),lv<5?2:3,lv<3?0:lv<7?1:2)
}
function parseEcho(s){
 const [name,score,span]=s.split(' ')
 return {name,score,long:span==='季',attr:score[0],points:values(score)[score[0]]}
}
function nameOfAttr(a){return aspectRows[a]?.[2]||a}
function installArchive(){
 attrs.splice(0,attrs.length,...Archive.aspects.map(a=>a[0]))
 eras.splice(0,eras.length,...Archive.land.map(v=>v[0]+v[1]))
 years.splice(0,years.length,...Archive.land.map(v=>v[2]))
 Archive.people.forEach(([name,,score,,line],i)=>{
  const title=roster[i+1]?.[1]||['值班员','照相学徒','管衣人','木匠','摆渡人','旧书商','庙祝','旅人'][i-4]
  roster[i+1]=[name,title,attrs.map(a=>values(score)[a]||0),roster[i+1]?.[3]||line]
 })
 Object.assign(rooms[0],{code:'S00',pair:'识巧',plan:{id:'S00',pair:'识巧',near:[],req:'识1',memo:'清册背面 识1 日',seen:'窗影 识1',lessons:['逐格勾销'],main:'圆窗书案',side:'窗棂',act:'听窗',echo:'风穿窗棂 听1'}})
 for(const plan of Object.values(Archive.rooms)){
  const [x,y,w,h]=plan.rect,id=plan.old||rooms.length,n=+plan.id.slice(1)-1
  const r=rooms[id]||{id,kind:['desk','moon','glass','silk','vault','scent','herb','mirror','ink','compass','bell','horn'][id%12],
   text:plan.view,question:plan.slip+'上留下了什么线索？',right:plan.puzzle,
   wrong:Archive.rooms[plan.near[0]].puzzle,
   rev:id%2,cw:Math.min(Math.round(w*.255),243),ch:Math.min(295+(id%5)*16,h-100),
   dw:Math.min(448,Math.floor(w*.32)),j:id%3,off:22+(id*29)%65,type:plan.side}
  Object.assign(r,{plan,code:plan.id,e:plan.e,n,x,y,w,h,name:plan.name,book:plan.book,artifact:plan.obj,skill:plan.skill,pair:plan.pair,attr:plan.pair[0]})
  rooms[id]=r
 }
 for(const r of rooms){byCode[r.code]=r;bySkill[r.skill]=r}
 for(const [id,v] of Object.entries(lives)){
  const row=jobByLife[id]
  Object.assign(v,{talent:row[1],score:row[2],skill:bySkill[row[3]].id,kit:row.slice(4,7).map(s=>s.split(' ')[0]),room:byCode[row[7]].id,memory:row[8].split(' ')[0]})
 }
}
installArchive()
function lookupLot(t){
 const list=lots.get(t.name)
 if(!list)return
 if(t.source!=null)return list.find(r=>r[1]==='原物'&&r[3]===rooms[t.source]?.code)
 if(t.keepsake)return list.find(r=>r[1]==='私物')
 if(t.relic)return list.find(r=>r[4].startsWith(t.relic+' '))
 if(t.recipe)return list.find(r=>r[4].startsWith(t.recipe+' ')||r[3]===byRecipe.get(t.recipe)?.[1]&&r[1]===byRecipe.get(t.recipe)?.[4])
 return list.find(r=>r[1]!=='原物'&&r[1]!=='私物')||list[0]
}
function categoryOf(family){
 if(['食物','饮品'].includes(family))return 6
 return ['工具','器物','衣物','信物','陈设','稿件','原物','私物','文具','凭证','留底','信笺'].includes(family)?4:5
}
// 牌面保留主相供图案配色。做事时只从下方的点数表取值，永远不把等级当作副相点数。
function indexCard(t){
 if(t.cat===0)return t
 if(t.cat===1){
  t.score??=t.attr+'2'
  if(t.name===t.attr)t.name=nameOfAttr(t.attr)
 }else if(t.cat===2){
  const r=t.id?.startsWith('s')?rooms[+t.id.slice(1)]:bySkill[t.name]
  if(r){t.name=r.skill;t.attr=r.attr;t.lv??=1}
 }else if(t.cat===3)t.attr=rooms[t.source]?.attr
 else if(t.cat===8){
  const r=rooms[t.lesson]
  if(r)t.score=pairPoints(r.pair)
 }else if(t.cat===7){
  const m=byMemory.get(t.name)
  t.score??=m?.[1]||((t.attr||'识')+(t.points||1))
  t.long??=m?.[2]==='季'
 }else if(t.cat>=4&&t.cat<=6){
  const row=lookupLot(t)
  if(row){t.family??=row[1];t.score??=row[2]}
  if(t.cat===6)t.food=t.family==='食物'||t.icon==='饭'?'饭':'茶'
 }
 if(t.score){const a=t.score[0];if(aspectRows[a]){t.attr=a;t.points=values(t.score)[a]}}
 return t
}
function personPoints(i){
 if(i)return values(Archive.people[i-1]?.[2])
 const stats={识:2,巧:2,听:2,和:2}
 const job=jobByLife[S.life]
 if(job){
  for(const [a,n] of Object.entries(values(job[2])))stats[a]=Math.max(stats[a]||0,n)
  if(S.journal?.some(e=>e.id==='first-clue'))stats[job[2][0]]++
 }
 if(S.notes?.proof){
  const learned=new Set(Object.values(S.items).filter(t=>t.cat===2).map(t=>t.attr))
  for(const a of learned)stats[a]=Math.min(4,(stats[a]||0)+1)
 }
 return stats
}
function aspectMap(t){
 if(!t)return {}
 if(t.cat===0)return personPoints(t.person)
 if(t.brew)return values(t.brew.score||t.brew.attr+t.brew.points)
 if(t.cat===2||t.cat===3){
  const r=t.cat===2?bySkill[t.name]:rooms[t.source]
  if(r)return values(skillPoints(r.pair,t.lv))
 }
 if(t.cat===8&&rooms[t.lesson])return values(pairPoints(rooms[t.lesson].pair))
 return values(t.score||t.brew?.score||(t.attr?t.attr+(t.points||({1:2,2:t.lv})[t.cat]||1):''))
}
function basePower(t,a){return aspectMap(t)[a]||0}
function memoryBonus(t,a){return t?.boost?.attr===a?t.boost.points:0}
function power(t,a){return basePower(t,a)+memoryBonus(t,a)}
function shares(t,u){return Object.keys(aspectMap(t)).filter(a=>basePower(u,a)>0)}
function availableScore(t){const v={...aspectMap(t)};if(t.boost)v[t.boost.attr]=power(t,t.boost.attr);return v}
function gear(t){
 if(t?.cat!==4||t.brew)return false
 if(t.keepsake)return true
 if(t.source!=null)return /尺|镜片|铃|壶|相机|印章|邮戳|钳|剪|锤|锯|凿|针|笛|刀|砚|笔|灯|罗盘|磨盘/.test(t.name)
 return ['工具','衣物'].includes(t.family)||['茶盏','铜壶'].includes(t.name)||(!t.family&&!!t.attr&&!t.story)
}
function reserveName(t){return t.story||t.family==='私物'||t.relic||t.source!=null}
function makeGood(name,meta={}){
 const row=lookupLot({name,...meta}),family=meta.family||row?.[1]
 const cat=meta.relic?4:categoryOf(family)
 return {name,cat,family,score:row?.[2],...meta}
}
function giveGood(name,meta={}){
 const {cat,...props}=makeGood(name,meta)
 return add(cat,name,props)
}
function remember(spec,props={}){
 const m=typeof spec==='string'?parseEcho(spec):spec
 // 在途或投入中的同名旧回忆与今天所得必须是不同实例。
 return add(7,m.name,{...m,...props})
}
