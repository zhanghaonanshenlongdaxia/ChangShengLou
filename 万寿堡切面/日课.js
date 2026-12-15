// 试玩版适配。旧档按出身复制到新槽，保留已经打开的房间，计时任务随游戏存储。
let hallClock
// 卯时起算，一昼夜 1440 分。面板预览和开工用同一张时长表，已开始的事务沿用存档里的截止时间。
const PLAN={
 trip:360,look:180,observe:120,eat:60,muse:120,tea:120,
 learn:180,echo:240,meal:180,draft:240,tool:300
}
function timeLabel(n){
 const hours=Math.floor(n/60),minutes=n%60
 return (hours?hours+' 小时':'')+(minutes?minutes+' 分':'')
}
function readingTime(i,count){
 return S.study.includes(i)?120:240+(bookPlan(i).rank-1)*60-count*30
}
function practiceTime(lv){return +Archive.levels[lv][5]*60}
function away(t){return !!t&&!!hallClock?.c.job?.reserved?.includes(t.id)}

// 以入楼后的绝对天数编排。日历跳过多天也逐日登记，同一事件在一份存档内只触发一次。
const storySchedule=[]
function storyDay(dayNo){
 for(const entry of storySchedule){
  if(entry.day!==dayNo||S.journal?.some(e=>e.id===entry.id))continue
  S.journal??=[]
  S.journal.push({...entry})
  if(entry.visitor!=null){
   const met=townState().met
   if(!met.includes(entry.visitor))met.push(entry.visitor)
  }
  window.dispatchEvent(new CustomEvent('hall-story',{detail:{...entry}}))
 }
}
function journalPage(){
 if(!S.journal?.length)return ''
 return '<h3>楼中记事</h3>'+S.journal.slice().reverse().map(e=>{
  const guest=roster[e.visitor]?.[0]
  return '<p>第 '+e.day+' 天　'+e.title+(guest?' · '+guest+'来访':'')+(e.body?'<br>'+e.body:'')+'</p>'
 }).join('')
}
function refreshTable(){
 if(!active)return
 if(active.kind==='hire'||active.kind==='shop'){
  const top=sheet.scrollTop
  if(active.kind==='hire')hire(active.postal);else shop(active.id)
  sheet.scrollTop=top
  return
 }
 active.put=active.put.map((id,j)=>{
  if(active.kind==='read'&&j>0&&S.study.includes(active.id))return null
  const t=fetchItem(id)
  if(active.kind==='tavern'&&!t?.tired)return null
  if(active.kind==='talk'&&j===1&&!canInviteWith(contacts[active.id][2],t))return null
  return t&&!away(t)?id:null
 })
 if(!atTable())return
 const top=sheet.scrollTop
 tableDraw()
 sheet.scrollTop=top
}
function memoryLong(t){return !!t.long}
function memoryName(i){return parseEcho(rooms[i].plan.seen).name}
function itemFamily(t){
 if(t.cat===0&&t.person)return '受邀 · 一日'
 if(t.brew)return t.brew.name+' · '+t.brew.remaining+' 盏'
 if(t.cat===8)return validNote(t)?'永存 · 可作回忆':'永存 · 可领会'
 if(t.cat===2)return (t.lv||1)+' 级'+(S.spent[t.id]?' · 已落印':'')
 if(t.cat===1)return t.tired?'疲劳':restNeeded(t)?'使用中':'可用'
 if(t.family&&[4,5,6].includes(t.cat))return t.family
 if(t.cat===5)return SeasonClock.type(t.name)
 if(t.cat===7)return (t.rare?t.rare+' · ':'')+(memoryLong(t)?'长存 · 一季':'一日')
 if(t.cat===6)return (t.food||t.icon)==='饭'?'食物':'饮品'
 if(t.cat===4)return t.story?'证物':t.fee?'文稿':t.attr?'工具':t.source!==undefined?'原物':'日用'
 return ''
}
// 只给到期的那张牌记账。结算时即使又产生同名回忆，也不会误烧新牌。
function expireCard(t,ash){
 ash.push([dawnPrint(t),null])
 if(t.cat===0)S.players=S.players.filter(i=>i!==t.person)
 delete S.items[t.id]
}
function redrawExpired(){
 if(mouse?.type==='item'&&!fetchItem(mouse.id))release({type:'pointercancel',pointerId:mouse.p})
 updateLocals()
 drawDock()
 if(!active)noteInfo(null)
}
function settleDeferred(job,ash){
 // 兼容先前读书用布尔值、研习用数组的跨日存档。
 const previous=Array.isArray(job.faded)?job.faded:job.faded?[job.memory]:[]
 const start=ash.length
 for(const id of [...previous,...(job.deferred||[])]){
  const t=fetchItem(id)
  if(t?.cat===7||t?.cat===0&&t.person)expireCard(t,ash)
 }
 if(ash.length>start)redrawExpired()
}
function gameDawn(season,job,dayNo,ash){
 const v=townState();v.day=dayNo
 let lost=0
 const fx=[]
 // 计时中暂存的物件和盛茶的空盏也要结算，避免次日取消时带回加成。
 let expired=false
 for(const item of [...Object.values(S.items),...(job?.held||[])]){
  if(item.empty?.boost)delete item.empty.boost
  if(!item.boost)continue
  delete item.boost
  expired=true
  if(item.loc&&fetchItem(item.id))roomItems(item.loc[0])
 }
 for(const t of Object.values(S.items)){
  if(t.cat===1&&t.tired){const before=dawnPrint(t);delete t.tired;fx.push([before,dawnPrint(t),t.id]);continue}
  const guest=t.cat===0&&t.person
  if(!guest&&(t.cat!==7||(!season&&memoryLong(t))))continue
  if(job&&(job.memory===t.id||job.ids?.includes(t.id)||job.reserved?.includes(t.id))){
   job.deferred??=[]
   if(!job.deferred.includes(t.id))job.deferred.push(t.id)
   continue
  }
  expireCard(t,fx)
  if(!guest)lost++
 }
 if(fx.length||expired){
  ash.push(...fx)
  redrawExpired()
 }
 for(const [id,n] of Object.entries(S.notes.letters||{}))if(n===dayNo){
  const [,where]=Archive.people[id-1],r=byCode[where],name=roster[id][0]
  S.journal??=[]
  S.journal.push({id:'letter-'+id,day:dayNo,title:name+' · 来信',body:'在'+r.name+'找我，或在旧邮局、收发室发信。'+roster[id][3]})
  hallClock.notify('收到'+name+'的来信，已记入地址簿。')
 }
 storyDay(dayNo)
 refreshTable()
 return lost
}
function cancelHallJob(job){
 if(job.kind==='recover')townState().cash+=job.paid
 if(['work','observe','tea'].includes(job.kind)){
  for(const item of job.held){
   const src=item.loc?.[0]
   if(src!==undefined){
    const dest=findPlace(item,rooms[src],item.loc[1],item.loc[2]+size(item)[0]/2)
    if(dest)item.loc=dest;else delete item.loc
   }
   S.items[item.id]=item
  }
 }
 paint()
}
function updateReservedShelves(job){
 const shelves=new Set((job.reserved||[]).map(id=>fetchItem(id)?.loc?.[0]))
 for(const i of shelves)if(i!==undefined)roomItems(i)
}
function runHallJob(job){
 if(hallClock.busy()){hallClock.notify('请先完成手头的事。');return false}
 if(!veil.hidden||pinnedId)closeSheet()
 job.reserved=[...new Set([...(['read','look','learn','practice','chart'].includes(job.kind)?['p0']:[]),...(job.reserved||[]),job.card,job.helper,job.skill,job.page,job.memory,...(job.ids||[])].filter(Boolean))]
 if(!hallClock.begin(job))return false
 updateReservedShelves(job)
 drawDock()
 return true
}
function completeHallJob(job){
 if(job.helper)tire(job.helper)
 switch(job.kind){
  case 'verify':return finishVerification(job)
  case 'stock':return finishRestock(job.room)
  case 'trip':return finishTrip(job)
  case 'wipe':townState().cash+=3;return '擦净了桌面，领到 3 元工钱。'
  case 'recover':{
   const t=fetchItem(job.card);if(!t?.tired){townState().cash+=job.paid;return '属性已自然恢复，退回酒钱'}
   delete t.tired;tab('属性');return t.name+' 已恢复 · 今日可以再用'
  }
  case 'look':
  case 'read':
   if(!has(job.room)||job.memory&&!fetchItem(job.memory))return '书物有变，已中止研读。'
   if(job.memory)delete S.items[job.memory]
   return finishStudy(job.room,job.kind==='look',job.legacy)
  case 'learn':return finishLearning(job)
  case 'chart':return finishChart(job.room)
  case 'work':return deliverWork(job)
  case 'muse':return finishFurniture(job)
  case 'tea':return finishTea(job)
  case 'observe':
   if(job.held[0]?.empty){const cup=job.held[0].empty;S.items[cup.id]=cup}
   return ordinaryMemory(job.m,job.label)
  case 'echo':{
   const i=job.room
   if(!has(i)||S.echoes?.includes(i))return
   S.echoes??=[];S.echoes.push(i)
   const [, ,name,story]=stations[i]
   add(4,name,{icon:name,story});echoSound(i);tab('器物')
   return '查证完成 · '+name
  }
  case 'practice':return finishPractice(job)
 }
}
function installHallTime(){
 loadSkills()
 storyDay(townState().day)
 const c=SeasonClock.install({
  key:'hall-16'+(S.life?'-'+S.life:''),data:S.time,day:townState().day,
  passTime:lastBus.signal,livePanels:true,hold:()=>exhibiting||$('register').open,tick:c=>{tickTrail(c);deliverPackets(c);tickVerification(c)},
  journal:journalPage,
  jobDetail:job=>job.kind==='trip'?'随行　'+job.reserved.map(id=>fetchItem(id)?.name).join('、')+'。归来后到'+wilds[job.site][0]+'拾取。':'',
  openSkills:()=>{dismissItem();if(dockAspect||S.filters[1]!=='技艺'||!S.heights[1])tab('技艺')},
  skillArt:id=>art(fetchItem(id)),
  tree:hallTree,cardKey:id=>fetchItem(id)?.cat===2?id:null,train:inspect,source:id=>inspect(owned().find(t=>t.cat===8&&t.lesson===+id.slice(1))?.id||'b'+id.slice(1)),
  cover:coverBranch,reveal:revealBranch,
  attributeArt:(attr,level=1)=>art({cat:1,name:nameOfAttr(attr),attr,score:attributePoints(attr,level)},true),
  store:clock=>{S.time=clock;save()},
  snapshot:()=>worldSnapshot(),
  restore:(s,clock)=>{
   closeSheet();S=hydrate(s);S.time=clock;loadSkills();current=S.current;style=S.style;storyDay(townState().day)
   paintTheme();paint();at(has(current)?current:0)
  },
  dawn:gameDawn,finish:(job,ash)=>{
   const result=completeHallJob(job)
   settleDeferred(job,ash)
   updateReservedShelves(job)
   refreshTable()
   return result
  },cancel:job=>{
   const ash=[]
   cancelHallJob(job)
   settleDeferred(job,ash)
   refreshTable()
   SeasonClock.sunriseFx(ash)
  },
  fatigue:()=>owned().filter(t=>t.cat===1&&t.tired).map(t=>t.name),
  memories:()=>owned().filter(t=>t.cat===7&&!hallClock?.c.job?.deferred?.includes(t.id)).map(t=>({name:t.name,long:memoryLong(t)}))
 })
 S.time=c.c
 return c
}
function setMaterialFilter(value){
 S.materialFilter=value
 drawDock();save()
}
function materialFilter(){
 const options=[...new Set(owned(true).filter(t=>t.cat===5).map(itemFamily))].sort((a,b)=>a.localeCompare(b,'zh'))
 if(S.materialFilter&&!options.includes(S.materialFilter))S.materialFilter=''
 return '<select aria-label="筛选材料" id="hall-material" onchange="setMaterialFilter(this.value)"><option value="">全部</option>'+options.filter(n=>n!=='杂料'||owned().some(t=>t.cat===5&&itemFamily(t)===n)).map(n=>'<option '+(S.materialFilter===n?'selected':'')+'>'+n+'</option>').join('')+'</select>'
}

// 使用后的属性只变灰。换日再统一揭去旧牌，开枝印记永久保留。
function restNeeded(t){return t?.cat===1&&(t.tired||hallClock?.c.job?.helper===t.id)}
function tire(id){
 const t=fetchItem(id)
 if(!t||t.cat!==1)return
 t.tired=true
 S.filters[0]='属性';S.heights[0]=Math.max(1,S.heights[0])
}
function dawnPrint(t){
 return '<div class="early-card'+(t.tired?' spent-ash':'')+'">'+art(t,true)+'<span>'+t.name+'</span></div>'
}
function tavern(){
 if(mapMode||exhibiting)return
 if(focusMode!=='town')goOut('town')
 active={kind:'tavern',id:3,slots:['疲劳属性'],put:[null]}
 tavernPanel()
}
function tavernPanel(){
 const t=fetchItem(active.put[0]),balance=townState().cash
 const options=owned().filter(v=>v.cat===1&&v.tired&&v!==t)
 const soon=hallClock.remain(false)<=60
 const hint=soon?'离天亮不到一小时，等到卯时就能自然恢复。':!options.length&&!t?'眼下没有疲劳的属性。':balance<3?'还缺 '+(3-balance)+' 元。':'拖入一张灰牌。坐满一小时，它就能在今天再次使用。'
 paperWindow({title:'听雨酒馆 · 歇脚',icon:'饮食',copy:'邱蘅把温着的小盏摆在临窗的位子上。楼上的人都说，夜里那口钟比白日走得慢。',hint,
 slots:paperSlot('疲劳属性',t?.id,0,'属性'),
 pool:options.length?'<span>可歇息</span>'+options.map(v=>itemBtn(v,'pool')).join(''):'',
 checks:'<span>随身 '+balance+' 元</span>'+paperMark('疲劳')+'<span>一张 · 3 元</span>',
 controls:cmd('抹桌 · 4 小时赚 3 元',"runHallJob({kind:'wipe',label:'酒馆抹桌',minutes:240})")+cmd('开始歇息 · 60 分','tavernStart()','yes',!t||balance<3||soon),
 context:{title:'听雨酒馆',img:hallMarks.draw('饮食'),body:'镇上茶馆的里间。付钱歇一会儿，可让一张疲劳属性提前恢复。中止退钱，牌仍疲劳。',by:'乌溪镇 · 邱蘅',marks:paperMark('属性')+paperMark('疲劳')}})
}
function tavernStart(){
 if(active?.kind!=='tavern'||focusMode!=='town'||mapMode||exhibiting)return
 const t=fetchItem(active.put[0]),v=townState()
 if(!t?.tired||t.cat!==1||v.cash<3||hallClock.remain(false)<=60)return
 if(hallClock.busy()){closeSheet();hallClock.notify('请先做完手头的事。');return}
 v.cash-=3
 runHallJob({kind:'recover',card:t.id,label:'酒馆歇息 · '+t.name,paid:3,minutes:60})
}

