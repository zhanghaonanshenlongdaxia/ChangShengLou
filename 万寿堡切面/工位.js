// 功能归属具体房间。配方序号只在该房间内有效，物件的出产地与剧情原物的 source 分开记录。
const STALL=-1
const workshops={
 [STALL]:{name:'便民摊',recipes:[
  {name:'白粥',needs:['米'],food:'饭',detail:'借用摊主的炉火，把一把米熬成白粥。'},
  {name:'粗茶',needs:['茶叶','木料'],food:'茶',detail:'添柴煮开一壶水，粗碗盛茶。'},
  {name:'木直尺',needs:['木料','牛皮纸'],attr:'巧',detail:'照着纸样刻好寸口，做一把直尺。'}
 ]},
 1:{name:'收发案',recipes:[
  {name:'山中随笔',needs:['竹纸','墨水'],fee:12,detail:'誊下山中见闻，带去乌溪旧邮局投稿。'}
 ]},
 4:{name:'制图台',recipes:[
  {name:'镜片',needs:['竹纸','朱砂'],attr:'识',detail:'在竹纸上磨净旧镜，点上朱砂准星。'}
 ]},
 5:{name:'柴灶',recipes:[
  {name:'热饭',needs:['米','木料'],icon:'饭',food:'饭',detail:'揭开锅盖，锅底留着一层焦黄的锅巴。'},
  {name:'山茶',needs:['茶叶'],icon:'茶',food:'茶',detail:'轮到值夜班，取蓝边盏冲一盏浓茶。'},
  {name:'茶盏',needs:['木料','竹纸'],attr:'和',detail:'用灶边的木料旋一只小盏，拿竹纸磨平碗沿。'}
 ]},
 7:{name:'钳工台',recipes:[
  {name:'曲尺',needs:['木料','线轴'],attr:'巧',detail:'旧木条合成直角，用墨线校正。'},
  {name:'铜铃',needs:['朱砂','线轴'],attr:'听',detail:'给旧铃换一根挂线，点朱记下正音。'}
 ]},
 13:{name:'活字印台',recipes:[
  {name:'铅印小报',needs:['牛皮纸','墨水','竹纸'],fee:19,detail:'在纸上压印地方逸闻，用牛皮纸包好寄出。'}
 ]},
 14:{name:'焙茶炉',recipes:[
  {name:'焙米茶',needs:['米','茶叶'],food:'茶',detail:'先把米焙到金黄，再拌入茶叶。'}
 ]},
 17:{name:'迎客茶案',recipes:[
  {name:'桂花盖碗',needs:['桂花','茶叶'],food:'茶',detail:'用小盖碗窨入桂花，开盖时香气才散出来。'}
 ]},
 18:{name:'砚案',recipes:[
  {name:'朱批笺',needs:['竹纸','朱砂','墨水'],fee:24,detail:'淡墨抄旧文，朱笔批注楼里流传的异闻。'}
 ]},
 19:{name:'绣架',recipes:[
  {name:'缠丝软尺',needs:['牛皮纸','线轴'],attr:'巧',detail:'缝出绣坊的软尺，可以量出弧面上的尺寸。'}
 ]},
 23:{name:'修铃案',recipes:[
  {name:'檐下风铃',needs:['木料','铜片','青石'],attr:'听',detail:'削木为梁，以铜片为舌，系上青石作坠。听雨轩独有。'}
 ]},
 21:{name:'合香案',recipes:[
  {name:'桂花香囊',needs:['桂花','竹纸','线轴'],attr:'和',detail:'将干花装进纸衬，拿彩线系紧。'}
 ]}
}
function roomReady(id){
 return !!rooms[id]&&has(id)&&!exhibiting&&!mapMode
}
function workRecipe(id,n){
 const usable=id===STALL?focusMode==='town'&&!exhibiting&&!mapMode:roomReady(id)
 return usable?workshops[id]?.recipes[n]:null
}
function atWork(id){
 return id===STALL?focusMode==='town':current===id&&focusMode==='room'
}
function visitStall(first){
 if(exhibiting||mapMode)return
 if(focusMode!=='town')goOut('town')
 if(first)dropIngredient(STALL,first)
 else startWork(STALL)
}
function workButton(r){
 const desk=workshops[r.id]
 if(!desk||exhibiting||!has(r.id))return ''
 const b=surfaces(r)[3],stove=r.id===5
 const left=stove?b.x+10:b.x+b.len/2-31,top=stove?r.h-96:b.y+11
 return `<button type="button" class="bench ${stove?'stove':''}" style="left:${left}px;top:${top}px" data-bench="${r.id}" title="${r.name} · ${desk.name}" aria-label="${r.name} · ${desk.name}" onclick="startWork(${r.id})"><span>${desk.name}</span></button>`
}
function workNote(r){
 const desk=workshops[r.id]
 if(!desk||!roomReady(r.id))return ''
 return '<p class="by">'+desk.name+'可做　'+desk.recipes.map(j=>j.name).join('、')+'</p>'+cmd('用'+desk.name,'startWork('+r.id+')','yes')
}
function startWork(id,n=0,first=null){
 const j=workRecipe(id,n)
 if(!j)return
 // 在现场使用。即便从房间匾额点入，也先将镜头归到这一间。
 if(id!==STALL&&!atWork(id))at(id)
 active={kind:'work',id,n,slots:j.needs,put:j.needs.map(()=>null)}
 if(first){let k=slotFor(first);if(k!==-1)active.put[k]=first.id}
 tableDraw()
}
function dropIngredient(id,t){
 if(!workRecipe(id,0))return
 const n=workshops[id].recipes.findIndex(j=>j.needs.includes(t.name))
 if(n<0)return notice(workshops[id].name+'用不上「'+t.name+'」')
 startWork(id,n,t)
}
function pourAtCup(pot,cup){
 const id=cup.loc?.[0]
 if(!roomReady(id)||!workshops[id]?.recipes.some(j=>j.food==='茶'))return notice('先去乌溪镇便民摊煮粗茶，或把茶盏放在已开的伙房、标本室或月门厅。')
 if(pot.loc&&pot.loc[0]!==id)return notice('先把铜壶带到这间屋。')
 const n=workshops[id].recipes.findIndex(j=>j.food==='茶')
 startWork(id,n,owned().find(t=>t.cat===5&&t.name==='茶叶'))
}
function workEffect(j){
 if(j.fee)return '旧邮局收稿　'+j.fee+' 元'
 if(j.attr)return '工具　'+j.attr+' ＋1　·　可反复用'
 return (j.food==='饭'?'食物':'饮品')+'　开门 ＋1　·　用后消耗'
}
function workInputsValid(a,j){
 return j&&a.put.length===j.needs.length&&new Set(a.put).size===a.put.length&&
 j.needs.every((name,i)=>{
  const t=fetchItem(a.put[i])
  return t?.cat===5&&t.name===name&&(!t.loc||has(t.loc[0]))
 })
}
function workPanel(a){
 const j=workRecipe(a.id,a.n)
 if(!j||!atWork(a.id))return closeSheet()
 makePanel(a,j)
}
function workTime(j){return j.food?45:j.fee?90:120}
function finishWork(a){
 const j=workRecipe(a.id,a.n)
 if(!atWork(a.id)||!workInputsValid(a,j))return
 if(hallClock.busy()){closeSheet();hallClock.notify('请先完成手头的事。');return}
 const held=a.put.map(fetchItem)
 for(const t of held)delete S.items[t.id]
 runHallJob({kind:'work',room:a.id,recipe:a.n,held,label:'制作 · '+j.name,minutes:workTime(j)})
 for(const t of held)if(t.loc)roomItems(t.loc[0])
}
function deliverWork(job){
 const a={id:job.room},j=workshops[a.id]?.recipes[job.recipe]
 if(!j||a.id!==STALL&&!has(a.id)){cancelHallJob(job);return '工位已关闭，原料已归还。'}
 const cat=j.food?6:4
 const item=add(cat,j.name,{madeAt:a.id,icon:j.icon||j.name,attr:j.attr,food:j.food,fee:j.fee})
 closeSheet();paint();tab(kinds[cat])
 const tray=$('dock').querySelector('.tray[data-i="'+(j.food?3:2)+'"] .inside')
 const made=tray.querySelector('[data-id="'+item+'"]')||tray.querySelector('[aria-label="'+j.name+'"]')
 if(made)tray.scrollTop=made.offsetTop-tray.firstElementChild.offsetTop
 notice('做好了「'+j.name+'」，已放入'+kinds[cat]+'抽屉')
 if(j.food==='茶')pourSound()
 else if(j.fee)hiss(2600,.32,.19)
 else tone(359)
}

