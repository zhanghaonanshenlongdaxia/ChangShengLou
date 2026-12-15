// 四相试玩档只读。按出身把旧档复写到十六相的空槽里，不自动替玩家作选择。
const legacyManual=id=>'changshenglou-clock-hall-1'+lifeSuffix(id)
const newManual=id=>'changshenglou-clock-hall-16'+lifeSuffix(id)
const promisedRecipes={
 '-1':['白粥','粗茶','木直尺'],1:['山中随笔'],4:['镜片'],5:['热饭','山茶','茶盏'],7:['曲尺','铜铃'],
 13:['铅印小报'],14:['焙米茶'],17:['桂花盖碗'],18:['朱批笺'],19:['缠丝软尺'],23:['檐下风铃'],21:['桂花香囊']
}
const promisedEcho={0:'风穿窗棂 听1',5:'灶膛余红 和1',6:'远台杂音 听1',14:'叶脉焦香 识1',20:'空台回鼓 听1',23:'雨打琴弦 听1'}
function migrateTask(job){
 if(!job)return
 job.legacy=true
 const reserved=new Set([...(job.reserved||[]),job.card,job.helper,job.memory,job.skill,job.page,...(job.ids||[])])
 if(['read','look','learn','practice'].includes(job.kind))reserved.add('p0')
 if(job.kind==='read'||job.kind==='look')reserved.add((job.kind==='read'?'b':'o')+job.room)
 if(job.kind==='work'){
  const name=promisedRecipes[job.room]?.[job.recipe],row=byProduct.get(name)
  if(!row)throw Error('旧配方不在本版工位上，原档已保留。')
  job.oldRecipe={name,key:row[0],fee:({山中随笔:12,铅印小报:19,朱批笺:24})[name]||0,food:row[4]==='食物'?'饭':row[4]==='饮品'?'茶':undefined}
 }
 if(job.kind==='muse')job.oldEcho=promisedEcho[job.room]
 job.reserved=[...reserved].filter(Boolean)
}
function mapOldImprints(s){
 s.seats??={};s.covered??={};s.spent??={}
 const seats={},full=new Set()
 const legacy=Object.entries(s.spent).map(([skill,returned])=>{
  const id=s.seats[skill]||'',line=id[0],reward=attrs.includes(returned)?returned:attrs.includes(line)?line:bySkill[s.items[skill]?.name]?.attr
  const need=(line==='识'?[1,2,2,2,3,3,4]:[1,2,2,3,3,4])[+id.slice(1)-1]||1
  const branch=camphor.seats.filter(t=>t.line.includes(reward))
  if(!branch.length||!s.items[skill])throw Error('旧印缺少出处，请保留旧档。')
  s.spent[skill]=reward
  return {skill,id,need,reward,branch}
 })
 // 第一轮先保留所有原阶席，不能让一条旧二级印挤掉另一条旧三级印。
 s.oldStamps={}
 const place=(mark,seat)=>{
  const {skill,id,need,reward}=mark
  seats[skill]=seat.key;full.add(seat.key)
  s.oldStamps[skill]={id,need,reward}
  const t=Object.values(s.items).find(t=>t.cat===1&&t.id!=='a0'&&t.attr===reward&&!t.teacher)
  if(t&&!s.covered[skill])Object.assign(t,{teacher:skill,branch:seat.key,score:attributePoints(reward,need)})
 }
 for(const v of legacy){
  const best=v.branch.find(t=>t.need===v.need&&!full.has(t.key))
  if(best)place(v,best)
 }
 for(const v of legacy)if(!seats[v.skill]){
  const other=v.branch.find(t=>t.need>v.need&&!full.has(t.key))||v.branch.find(t=>!full.has(t.key))
  if(other)place(v,other)
  else{
   // 同一枝的历史奖励已经超过八席。原牌保留，但不再生成任何新席或奖励。
   s.oldStamps[v.skill]={id:v.id,need:v.need,reward:v.reward}
   seats[v.skill]='旧印'+v.id
   if(s.covered[v.skill])s.suspended??=[]
   if(s.covered[v.skill])s.suspended.push(v.skill)
  }
 }
 s.seats=seats
}
function convertWorld(old,id){
 if(!old?.items?.a0||!Array.isArray(old.open)||old.version===16||(old.life||'keeper')!==id)throw Error('旧档出身或格式不合。')
 const s=structuredClone(old),fresh=startLife(init(),id)
 s.version=16;s.notes={};s.migrated=true
 const imprint=s.time?.job
 // 早期版本的智慧树还要等六小时。沿用玩家的选择，未揭的印只迁移一次。
 if(imprint?.kind==='branch'){
  s.time.job=null
  if(imprint.faded)delete s.items[imprint.memory]
  const skill=s.items[imprint.skill]
  s.spent??={};s.seats??={};s.covered??={}
  if(skill&&!s.spent[skill.id]){
   s.spent[skill.id]=imprint.attr||skill.attr
   s.seats[skill.id]=imprint.seat||skill.attr+'1'
   s.covered[skill.id]=true
  }
 }
 migrateTask(s.time?.job)
 const held=s.time?.job?.held||[],rename={}
 const relocate=t=>{
  if(/^t\d+$/.test(t.id))rename[t.id]='legacy-'+t.id
 }
 for(const t of [...Object.values(s.items),...held])relocate(t)
 // 旧工具 t# 与今天的工图 t# 使用不同编号。原工具所在的桌面、任务占用和壶盏套件一并迁移。
 for(const [a,b] of Object.entries(rename)){
  if(s.items[a]){s.items[b]=s.items[a];delete s.items[a]}
  const job=s.time?.job
  if(job)job.reserved=job.reserved.map(k=>k===a?b:k)
 }
 function revise(t){
  if(t.empty)revise(t.empty)
  t.id=rename[t.id]||t.id
  const v=fresh.items[t.id]
  if(v&&(t.id==='a0'||t.id.startsWith('kit')||t.cat===3||t.cat===4&&t.source!=null)){
   t.name=v.name
   if(v.score)t.score=v.score
   if(v.icon)t.icon=v.icon
  }
  if(t.cat===2&&t.name!==rooms[+t.id.slice(1)].skill)t.alias=t.name
  if(t.cat===8)t.legacy=true
  if(t.cat===7){
   const known=byMemory.get(t.name)
   t.score=known?.[1]||((t.attr||'识')+(t.points||1))
  }
  if(t.madeAt!==undefined&&!t.recipe)t.recipe=byProduct.get(t.name)?.[0]
  if(t.brew)t.brew.score=t.brew.attr+t.brew.points
  indexCard(t)
 }
 for(const t of [...Object.values(s.items),...held])revise(t)
 mapOldImprints(s)
 const reserved=new Set(held.map(t=>t.id)),busy=[...Object.values(s.items),...held]
 const append=t=>{
  const [room,l,left]=t.loc||[]
  if(t.loc&&s.open.includes(room)){
   const shelves=surfaces(rooms[room]),w=size(t)[0]
   delete t.loc
   for(const shelf of new Set([l,...shelves.keys()])){
    const max=shelves[shelf].len-w
    const peers=busy.filter(o=>o.loc?.[0]===room&&o.loc[1]===shelf)
    for(let d=0;d<=max;d++){
     const x=(left+d)%(Math.floor(max)+1)
     if(peers.every(v=>v.loc[2]>=x+w+2||v.loc[2]+size(v)[0]+2<=x)){
      t.loc=[room,shelf,x];break
     }
    }
    if(t.loc)break
   }
  }
  s.items[t.id]=t;busy.push(t)
 }
 for(const [key,t] of Object.entries(fresh.items)){
  if(s.items[key]||reserved.has(key))continue
  if(/^file\d+$/.test(key)||t.loc&&(t.origin!==undefined||t.loc[0]>24))append(t)
 }
 for(const num of s.open)if(rooms[num]?.e>=0&&!s.seals.includes(rooms[num].e))s.seals.push(rooms[num].e)
 return s
}
function oldSaveInfo(id){
 try{
  const auto=JSON.parse(localStorage.getItem(oldStore(id)))
  const manual=JSON.parse(localStorage.getItem(legacyManual(id)))
  return auto||manual?.world?{auto,manual}:null
 }catch{return null}
}
function copyOldSave(id){
 const found=oldSaveInfo(id)
 if(!found)throw Error('未找到本出身旧档。')
 const autoKey=lifeStore(id),manualKey=newManual(id)
 if(localStorage.getItem(autoKey)||localStorage.getItem(manualKey))throw Error('新槽已有进度，未覆盖。')
 const {auto,manual}=found
 const backup=manual?.world?{...manual,world:convertWorld({...manual.world,time:manual.clock},id)}:null
 if(backup){
  backup.clock=backup.world.time
  backup.world=worldSnapshot(backup.world)
 }
 const current=auto?worldSnapshot(convertWorld(auto,id)):backup?.world
 if(!current)throw Error('旧档信息不完整。')
 const written=[]
 try{
  localStorage.setItem(autoKey,JSON.stringify(current));written.push(autoKey)
  if(backup){localStorage.setItem(manualKey,JSON.stringify(backup));written.push(manualKey)}
  localStorage.setItem(lifeKey,id)
 }catch{
  for(const key of written)localStorage.removeItem(key)
  throw Error('浏览器空间不足。旧档仍在原处。')
 }
}
function offerCopy(root,id){
 const source=oldSaveInfo(id)
 if(!source||localStorage.getItem(lifeStore(id))||localStorage.getItem(newManual(id)))return
 const b=document.createElement('button')
 b.type='button';b.className='copy-life';b.dataset.copy=id
 b.textContent='复制'+(lives[id]?.name||'看守人')+'旧档 · 第 '+((source.auto||source.manual?.world).town?.day||1)+' 日'
 b.title='复制自动和手动进度到十六相的空槽，旧档留在原处。'
 b.onclick=()=>{
  try{
   if(!firstArrival){save();if(warning)throw Error('这次进度未能保存，旧档尚未复制。')}
   copyOldSave(id)
   location.reload()
  }catch(error){b.textContent=error.message}
 }
 const box=document.createElement('div')
 box.className='old-save'
 box.append(b,document.createTextNode('旧档留在原槽'))
 root.append(box)
}
function claimLegacy(id){
 if(!S.suspended?.includes(id)||!S.covered[id]||!S.oldStamps?.[id])return
 const {reward:a,need}=S.oldStamps[id]
 add(1,nameOfAttr(a),{attr:a,score:attributePoints(a,need),teacher:id,branch:S.seats[id]})
 delete S.covered[id]
 S.suspended=S.suspended.filter(k=>k!==id)
 tab('属性');save();notice('旧印已揭晓。')
}
