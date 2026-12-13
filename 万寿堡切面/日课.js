// 试玩版适配。旧档沿用原键及已开启的房间，计时任务随游戏存储。
let hallClock
function memoryLong(t){return ['窗影','逆水墨痕'].includes(t.name)}
function memoryName(i){return ({4:'逆水墨痕',23:'檐下第三滴'})[i]||memories[attrs.indexOf(rooms[i].attr)]}
function itemFamily(t){
 if(t.cat===1)return t.tired?'疲劳':restNeeded(t)?'使用中':'可用'
 if(t.cat===5)return SeasonClock.type(t.name)
 if(t.cat===7)return memoryLong(t)?'长存 · 一季':'一日'
 if(t.cat===6)return (t.food||t.icon)==='饭'?'食物':'饮品'
 if(t.cat===4)return t.story?'证物':t.fee?'文稿':t.attr?'工具':t.source!==undefined?'原物':'日用'
 return ''
}
function hallTree(){
 return rooms.map(r=>{
  const id='s'+r.id,t=fetchItem(id),spent=S.spent[id],live=!!t
  const hint=live?('「'+r.attr+'」系技艺。'+(spent?'已为「'+spent+'」盖印，仍可用于开门。':owned().some(v=>v.cat===7&&v.attr===r.attr)?'已有同系回忆，可研习开枝。':'查验「'+r.attr+'」系原物可取得同系回忆。')):has(r.id)?'研读《'+r.book+'》可以学会这门手艺。':'先沿着相邻房间的线索进入这里。'
  return {key:id,line:r.attr,group:r.e<0?'山居':['现代','民国','清代'][r.e],title:r.skill,live,spent:!!spent,status:spent?'已开枝':live?'已掌握':has(r.id)?'待研读':'尚未抵达',hint:(has(r.id)?r.name+' · ':'')+hint,choices:live?['查看技艺']:has(r.id)?['查看书卷']:[]}
 })
}
function gameDawn(season,job,dayNo,ash){
 const v=townState();v.day=dayNo;v.visits=[]
 let lost=0
 const fx=[]
 for(const t of Object.values(S.items)){
  if(t.cat===1&&t.tired){const before=dawnPrint(t);delete t.tired;fx.push([before,dawnPrint(t),t.id]);continue}
  if(t.cat!==7||(!season&&memoryLong(t)))continue
  if(job?.kind==='branch'&&job.memory===t.id){job.faded=true;continue}
  fx.push([dawnPrint(t),null]);delete S.items[t.id];lost++
 }
 if(fx.length){
  ash.push(...fx)
  if(active?.kind==='tavern')closeSheet()
  if(active?.kind==='read'&&active.put[3]&&!fetchItem(active.put[3])){active.put[3]=null;folioPanel()}
  drawDock();noteInfo(null)
 }
 return lost
}
function cancelHallJob(job){
 if(job.kind==='recover')townState().cash+=job.paid
 if(job.kind==='work'){
  for(const item of job.held){
   const src=item.loc?.[0]
   if(src!==undefined){
    const dest=findPlace(item,rooms[src],item.loc[1],item.loc[2]+size(item)[0]/2)
    if(dest)item.loc=dest;else delete item.loc
   }
   S.items[item.id]=item
  }
 }
 if(job.kind==='branch'&&job.faded)delete S.items[job.memory]
 paint()
}
function runHallJob(job){
 if(hallClock.busy()){hallClock.notify('请先完成手头的事。');return false}
 if(!veil.hidden)closeSheet()
 if(!hallClock.begin(job))return false
 drawDock()
 return true
}
function completeHallJob(job){
 if(job.helper)tire(job.helper)
 switch(job.kind){
  case 'recover':{
   const t=fetchItem(job.card);if(!t?.tired){townState().cash+=job.paid;return '属性已自然恢复，退回酒钱'}
   delete t.tired;tab('属性');return t.name+' 已恢复 · 今日可以再用'
  }
  case 'look':
  case 'read':return finishStudy(job.room,job.kind==='look')
  case 'work':return deliverWork(job)
  case 'echo':{
   const i=job.room
   if(!roomReady(i)||S.echoes?.includes(i))return
   S.echoes??=[];S.echoes.push(i)
   const [, ,name,story]=stations[i]
   add(4,name,{icon:name,story});echoSound(i);tab('器物')
   return '查证完成 · '+name
  }
  case 'branch':{
   const t=fetchItem(job.skill),m=fetchItem(job.memory)
   if(!m||!t||S.spent[t.id]||m.attr!==t.attr||owned().some(v=>v.cat===1&&v.attr===job.attr))return
   delete S.items[m.id];S.spent[t.id]=job.attr;add(1,job.attr,{attr:job.attr})
   tab('属性');return t.name+'开枝 · 得「'+job.attr+'」'
  }
 }
}
function installHallTime(){
 const c=SeasonClock.install({
  key:'hall-1',data:S.time,day:townState().day,
  hold:()=>!veil.hidden||mapMode||exhibiting||!!mouse,
  tree:hallTree,cardKey:id=>fetchItem(id)?.cat===2?id:null,branch:id=>inspect(fetchItem(id)?id:'b'+id.slice(1)),
  store:clock=>{S.time=clock;save()},
  snapshot:()=>S,
  restore:(s,clock)=>{
   closeSheet();S=s;S.time=clock;current=S.current;style=S.style
   paintTheme();paint();at(has(current)?current:0)
  },
  dawn:gameDawn,finish:completeHallJob,cancel:cancelHallJob,
  fatigue:()=>owned().filter(t=>t.cat===1&&t.tired).map(t=>t.name),
  memories:()=>owned().filter(t=>t.cat===7).map(t=>({name:t.name,long:memoryLong(t)}))
 })
 S.time=c.c
 return c
}
function setMaterialFilter(value){
 S.materialFilter=value
 drawDock();save()
}
function materialFilter(){
 const options=[...Object.keys(SeasonClock.mat),'杂料']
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
 controls:cmd('开始歇息 · 60 分','tavernStart()','yes',!t||balance<3||soon),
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

