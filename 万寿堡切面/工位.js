// 只从已打开的房间或镇上借案开工。配方以不变的方号记账，绝不靠数组次序恢复在途制作。
const STALL=-1
const potRecipes=['P02','P07','P12','P13','P21']
const workshops={[STALL]:{name:'便民摊',recipes:[]}}
const teaHouses={}
for(const row of Archive.recipes){
 const [key,code,parts,name,family,score,hours,price,skill,detail]=row
 const room=byCode[code],id=room?.id??STALL
 const food=family==='饮品'?'茶':family==='食物'?'饭':null
 const j={key,code,name,family,score,attr:score[0],food,price:+price||0,fee:family==='稿件'?+price:0,needs:parts.split('＋'),
  detail,skill:skill==='—'?null:skill,special:key.endsWith('作'),minutes:60*hours,pot:potRecipes.includes(key)}
 workshops[id]??={name:room.plan.main,recipes:[]}
 workshops[id].recipes.push(j)
 if(j.pot)teaHouses[id]=j
}
for(const desk of Object.values(workshops))desk.recipes.sort((a,b)=>a.special-b.special)
function roomReady(id){return !!rooms[id]&&has(id)&&!exhibiting&&!mapMode}
function workRecipe(id,n){
 const usable=id===STALL?focusMode==='town'&&!exhibiting&&!mapMode:roomReady(id)
 return usable?workshops[id]?.recipes[n]:null
}
function atWork(id){return id===STALL?focusMode==='town':current===id&&focusMode==='room'}
function visitStall(first){
 if(exhibiting||mapMode)return
 if(focusMode!=='town')goOut('town')
 if(first)dropIngredient(STALL,first)
 else startWork(STALL)
}
function workButton(r){
 const desk=workshops[r.id]
 if(!desk||exhibiting||!has(r.id))return furnitureButton(r)
 const b=surfaces(r)[3],stove=r.id===5
 const left=stove?b.x+10:b.x+b.len/2-31,top=stove?r.h-96:b.y+11
 return furnitureButton(r)+`<button type="button" class="bench ${stove?'stove':''}" style="left:${left}px;top:${top}px" data-bench="${r.id}" title="${r.name} · ${desk.name}" aria-label="${r.name} · ${desk.name}" onclick="startWork(${r.id})"><span>${desk.name}</span></button>`
}
function workNote(r){
 const desk=workshops[r.id]
 if(!desk||!roomReady(r.id))return ''
 return '<p class="by">'+desk.name+'可做　'+desk.recipes.map(j=>j.name).join('、')+'</p>'+cmd('用'+desk.name,'startWork('+r.id+')','yes')
}
function startWork(id,n=0,first=null,pot=false){
 const j=workRecipe(id,n)
 if(!j||pot&&!j.pot)return
 if(id!==STALL&&!atWork(id))at(id)
 const slots=[...j.needs,'主持人',...(j.skill?['技艺']:[]),'属性']
 const a=active={kind:pot?'tea':'work',id,n,slots,put:slots.map(()=>null),person:j.needs.length,tech:j.skill?j.needs.length+1:-1}
 if(first){const k=workSlot(first);if(k!==-1)a.put[k]=first.id}
 tableDraw()
}
function dropIngredient(id,t){
 if(t.name==='茶饼'&&availableTea(id))return teaPanel(id,t)
 if(!workRecipe(id,0))return
 const n=workshops[id].recipes.findIndex(j=>j.needs.includes(t.name))
 if(n<0)return notice(workshops[id].name+'用不上「'+t.name+'」')
 startWork(id,n,t)
}
function workSlot(t,a=active,j=workRecipe(a.id,a.n)){
 if(!t||!j||heldForStudy(t)||restNeeded(t))return -1
 if(t.cat===0)return a.person
 if(t.cat===2&&t.name===j.skill)return a.tech
 if(t.cat===1&&Object.keys(values(j.score)).some(k=>basePower(t,k)))return a.put.length-1
 if(t.cat!==5)return -1
 return j.needs.indexOf(j.pot&&t.name==='茶饼'?'茶叶':t.name)
}
function workInputsValid(a,j){
 if(!j||a.put.length!==j.needs.length+2+Number(!!j.skill)||j.special&&!S.study.includes(a.id))return false
 if(a.kind==='tea'&&(!j.pot||!fetchItem('kettle')||fetchItem('kettle').brew||away(fetchItem('kettle'))))return false
 const stock=new Set(owned())
 const selected=a.put.filter(Boolean)
 return new Set(selected).size===selected.length&&a.put.every((id,i)=>{
  if(i===a.put.length-1&&!id)return true
  const t=fetchItem(id)
  return stock.has(t)&&workSlot(t,a,j)===i
 })
}
function workPanel(a){
 const j=workRecipe(a.id,a.n)
 if(!j||!atWork(a.id))return closeSheet()
 makePanel(a,j)
}
function workTime(j,a=active){return j.minutes-(a?.put?.at(-1)?30:0)}
function finishWork(a){
 const j=workRecipe(a.id,a.n)
 if(!atWork(a.id)||!workInputsValid(a,j))return
 if(hallClock.busy())return hallClock.notify('请先完成手头的事。')
 const held=a.put.slice(0,a.person).map(fetchItem)
 const job={kind:a.kind,room:a.id,recipe:j.key,held,helper:a.put.at(-1),reserved:a.put.slice(a.person).filter(Boolean),
  patterned:j.special&&a.patterned&&fetchItem(a.put[a.tech])?.lv>=5,label:'制作 · '+j.name,minutes:workTime(j,a)}
 if(a.kind==='tea'){
  held.push(fetchItem('kettle'))
  const herb=held.find(t=>teaPortions[t.name])
  job.brew={name:j.name,attr:j.attr,score:j.score,points:values(j.score)[j.attr],memory:j.detail,remaining:teaPortions[herb.name],house:a.id,recipe:j.key}
  job.label='沏一壶 · '+j.name
 }
 for(const t of held)delete S.items[t.id]
 if(!runHallJob(job)){for(const t of held)S.items[t.id]=t;return}
 for(const t of held)if(t.loc)roomItems(t.loc[0])
 if(job.brew)pourSound()
}
function deliverWork(job){
 const j=job.oldRecipe||workshops[job.room]?.recipes.find(v=>v.key===job.recipe)
 if(!j||job.room!==STALL&&!has(job.room)){cancelHallJob(job);return '工位已关闭，原料已归还。'}
 const id=giveGood(j.name,{madeAt:job.room,recipe:j.key,food:j.food,fee:j.fee,patterned:job.patterned})
 const cat=fetchItem(id).cat
 if(cat===5)S.materialFilter=''
 tab(kinds[cat])
 document.querySelector('#dock [data-id="'+id+'"]')?.scrollIntoView({block:'nearest'})
 resonance.onCard(j.attr,id)
 return '做成「'+j.name+'」　'+formatPoints(fetchItem(id).score)
}
