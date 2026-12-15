// 只记录真正完成的动作。开门和传艺不代替读书、验物或复验。
function recordUse(t,r){
 if(!t?.recipe||r.e<0||!rooms[t.madeAt]||rooms[t.madeAt].e===r.e)return
 S.notes.awayMade??={name:t.name,at:r.code,from:rooms[t.madeAt].code}
}
function bondRoom(r){
 const guest=Archive.people.findIndex(p=>p[3]===r.code+' 合印')
 if(guest>=0){
  S.notes.letters??={}
  S.notes.letters[guest+1]??=townState().day+1
 }
}

// 把每个动作的出处、需要的实物、计时后果分开。槽位提示与开工复核共用同一组条件。
// 存档只写房号、案号和实物编号。操作说明和判断函数在读档后从房录恢复。
const caseRows=Object.fromEntries(Archive.cases.map(q=>[q[0],q]))
const relicRows=Object.fromEntries(Archive.relics.map(t=>[t[0],t]))
const topography={W03:'白石滩',...Object.fromEntries(Archive.sites.map(s=>s.slice(0,2)))}
const qItem=q=>'q'+byCode[q[2]].id
const labelOf=code=>byCode[code]?.name||topography[code]||code
function canVisit(code){
 if(exhibiting||mapMode)return false
 if(byCode[code])return atWork(byCode[code].id)&&has(byCode[code].id)
 return code==='W03'?focusMode==='wild':/^Z0[1-7]$/.test(code)&&focusMode==='town'
}
function visitSite(code){
 if(exhibiting||mapMode)return
 const r=byCode[code]
 if(r&&!has(r.id))return notice('还没进过「'+r.name+'」')
 closeSheet()
 if(r){at(r.id);blueprint(r.id)}
 else{goOut(code==='W03'?'wild':'town');deskIndex(code)}
}
function minutesToStock(i){return S.notes.tried?.[i]&&fetchItem('s'+i)?.lv>=3?120:180}
function restock(i){
 if(!i||!roomReady(i)||!atWork(i)||!bonded(i))return
 runHallJob({kind:'stock',room:i,reserved:['p0'],label:rooms[i].name+' · 备料',minutes:minutesToStock(i)})
}
function finishRestock(i){
 if(!has(i)||!bonded(i))return '未能备料'
 const {ma,mb}=rooms[i].plan
 for(const raw of [ma,mb])giveGood(raw.slice(1),{origin:i,replacement:true})
 S.materialFilter='';tab('材料')
 return '备好 '+ma.slice(1)+'、'+mb.slice(1)+' 各一份'
}
function blueprint(i){
 if(!roomReady(i))return
 if(!atWork(i))at(i)
 deskIndex(rooms[i].code)
}
function related(code){
 return rooms.filter(r=>r.plan.visit===code&&has(r.id))
}
function placeLink(code,caption=labelOf(code)){
 const r=byCode[code]
 return cmd(caption,`visitSite('${code}')`,'',r&&!has(r.id))
}
function deskIndex(code){
 if(!canVisit(code))return
 active=null
 const r=byCode[code],i=r?.id,n=S.notes,p=r?.plan,skill=fetchItem('s'+i)
 const opt=(key,name,off=false)=>cmd(name,`verifyAt('${code}','${key}')`,'',off)
 let h=heading(i?p.chart:labelOf(code)+' · 案上',i?labelOf(code)+'　'+p.main:'书页、实物和别人留下的口信',r?.attr||'证物')
 if(i){
  h+='<details><summary>门背　·　'+p.slip+'</summary>'+paperOnDoor(r,true)+'</details><div class="loose">'+['b','o','t','ma','mb','q'].map(k=>fetchItem(k+i)).filter(Boolean).map(t=>itemBtn(t,'list')).join('')+'</div>'
  h+='<p>'+p.verb+'　'+p.ma.slice(1)+' ＋ '+p.mb.slice(1)+' → '+p.out+'　'+marksFor(p.score)+'</p>'
  const which=workshops[i].recipes.findIndex(j=>j.special)
  h+=cmd('在'+p.main+'制作','startWork('+i+','+which+')','yes')+cmd('备料 · '+timeLabel(minutesToStock(i)),'restock('+i+')','',!bonded(i))+opt('try','另用 · '+r.skill)
  if(!bonded(i))h+='<p class="by">读过《'+r.book+'》、查过'+r.artifact+'后，可反复备齐这两份材料。</p>'
  if(n.tried?.[i]){
   h+='<p>'+p.tryout+'</p>'+placeLink(p.visit,'带'+p.out+'去'+labelOf(p.visit))
   if(skill?.lv>=7)h+=related(code).map(v=>placeLink(v.code,'从'+v.name+'带'+v.plan.out)).join('')
   if(skill?.lv===8)h+=opt('margin',n.margin?.[i]?'重看页边批':'写一行页边批')
  }
  if(code==='A02')h+='<h3>三点的车</h3>'+lastBus.links(true)+placeLink('Z07','去候车亭')+placeLink('A06','去广播站')
  if(code==='C07')h+=opt('rain','分声')+opt('well','听泉')
  if(code==='F02')h+=opt('journal',n.proof?'重看私簿':'撕一页，立私簿')
  if(code==='F17')h+=cmd('誊旧契尾纸','copyContract()','',!bonded(i)||n.copyDay===townState().day)
  if(fetchItem('q'+i)){
   const q=caseRows[fetchItem('q'+i).caseNo]
   h+='<h3>'+q[0]+'　'+q[1]+'</h3>'+placeLink(q[5],'带'+q[3]+'去'+labelOf(q[5]))
  }
 }
 for(const q of Archive.cases.filter(q=>q[5]===code)){
  const [id,title,source,ticket]=q,known=n.cases?.[id]
  h+='<h3>'+id+'　'+title+'</h3><p>'+(known?q[7]:'到'+labelOf(source)+'内格取「'+ticket+'」。')+'</p>'+opt(id,known?'重温 · '+q[8].split(' ')[0]:'旁证复验')
  if(known&&responseTests[id])h+=opt('away'+id,'离开后再试')+opt('fail'+id,'留下反例')
 }
 const visits=related(code).filter(v=>n.tried?.[v.id]||n.visits?.[v.id]||owned().some(t=>t.recipe===v.code+'作'))
 if(visits.length)h+='<h3>带回此地</h3>'+visits.map(v=>opt('to'+v.code,v.plan.out+(n.visits?.[v.id]?' · 已验':''))).join('')
 h+=evidenceLinks(code)
 if(r)h+=cmd('回到'+r.name,'roomNotes('+i+')')
 dialog('<div class="blueprint">'+h+'</div>',false,r?roomPaper(r):null)
}
function copyContract(){
 const r=byCode.F17
 if(!canVisit(r.code)||!bonded(r.id)||S.notes.copyDay===townState().day)return
 S.notes.copyDay=townState().day
 giveGood('旧契尾纸');tab('材料');notice('从留底誊了一张旧契尾纸，明日可再誊。');deskIndex(r.code)
}

// 同一试验，改一次条件。只有亲手验过平常情形和失效情形，才算记过边界。
const responseTests={
 Q05:['在门外把最后一声改短。','蜡筒隔着门接了一句“替他到”，也把尾音掐短了。','把最后一声完整地留在带上。','整句未改，筒里只有第一次录下的回声。'],
 Q10:['把村名写在纸背，请另一人在你走后插进旧话本。','新添的桥与村名写在一起，墨还没干。','抽走那张添写村名的纸。','隔天去问，他想不起桥在哪头。'],
 Q11:['让守池人等你走后敲错最后一拍。','水底那一响也跟着早了。','要他把垫布抽掉。','这次连错拍也淹没在碗边的颤响里。'],
 Q39:['留一个错音，托别人等你走后才压到纸上。','次日纸上多了一笔，恰好改在错音上。','同一段错谱，换掉落款。','一夜过去，错音还在，纸上没有笔痕。']
}
function askFor(name,match,kind='证物',optional=false){return {name,match,kind,optional}}
function exactItem(id,caption,kind){return askFor(caption||fetchItem(id)?.name||id,t=>t.id===id,kind)}
function requireProduct(key){return askFor(byRecipe.get(key)[3],t=>t.recipe===key&&t.madeAt!==undefined,'器物')}
function requireRelic(id){return askFor(relicRows[id][1],t=>t.relic===id)}
function verificationSpec(code,key){
 const r=byCode[code],n=S.notes,i=r?.id
 if(lastBus.supported(code,key))return lastBus.spec(key)
 const q=caseRows[key.slice(-3)]
 if(key==='try'||key==='rain'||key==='well'||key==='margin'){
  if(!i||key!=='try'&&key!=='margin'&&code!=='C07')return
  const p=r.plan,skill=fetchItem('s'+i),rules=[exactItem('s'+i,r.skill,'技艺'),exactItem('o'+i)]
  const why=!S.study.includes(i)?'先读本屋的《'+r.book+'》。':!skill?'先用心得领会「'+r.skill+'」。':''
  if(key==='try')return {title:p.main+' · '+r.skill,copy:n.tried?.[i]?p.tryout:p.excerpt,hint:'以本门技艺重试原物。技艺和原物都保留。',rules,why,minutes:n.tried?.[i]?0:120}
  if(key==='margin')return {title:'页边批',copy:p.excerpt,hint:p.tryout,rules,why:why||(!n.tried?.[i]||skill.lv<8?'先以八级本门技艺试过原物。':''),minutes:0}
  const split=key==='rain',attr=split?'听':'脉'
  if(S.spent[skill?.id]!==attr)rules.push(requireProduct(split?'K02作':'B04作'))
  return {title:split?'分声':'听泉',copy:split?'压住檐下最响的雨滴，听琴案下还有几种声音。':'拿井尺断一下水声，寻出墙里的水眼。',hint:'听雨辨律法达到三级。已落「'+attr+'」印时不必借器。',rules,why:why||(skill.lv<3?'本门技艺未到三级。':''),minutes:120}
 }
 if(key.startsWith('to')){
  const v=byCode[key.slice(2)]
  if(!v||!has(v.id)||v.plan.visit!==code)return
  const p=v.plan,food=['饮品','食物'].includes(p.category)
  return {title:p.out+' · 回访',copy:n.visits?.[v.id]?p.later:'在'+v.name+'做成的物件，到了'+labelOf(code)+'，会有什么不同？',hint:food?'尝用一份，结论记入手记。':'验毕取回原件。',rules:[requireProduct(v.code+'作')],minutes:240}
 }
 if(key==='journal'&&code==='F02'){
  return {title:'我也想试一试',copy:'夹版里有一沓纸，外边是县里的工作簿，里边却早写好了我明天要做的事情。',hint:'撕出一页，把已查过的堡内旧案和它推翻的解释并排记下。',rules:[exactItem('file1','工作簿'),askFor('已验堡案',t=>t.caseNo&&+t.caseNo.slice(1)<=11&&n.cases?.[t.caseNo])],why:!bonded(i)?'先读书、验版，完成本屋合印。':!Object.keys(n.cases||{}).some(k=>+k.slice(1)<=11)?'先查一件带堡印的案子，例如将测绘室的窗距底图带去堪舆馆。':'',minutes:n.proof?0:60}
 }
 if(q&&q[5]===code){
  const [id,title,source,ticket,guess,,act,result,reward]=q
  const rules=[exactItem(qItem(q),ticket),exactItem('o'+i)]
  let why=!has(byCode[source].id)?'去'+labelOf(source)+'内格找到'+ticket+'。':''
  if(key===id){
   if(id==='Q03'){
    rules.push(requireRelic('T07'))
    if(!why&&(dayMinute()<540||dayMinute()>=600))why='在下午三点到四点之间拨针，司机副票可去候车亭取得。'
   }
   if(id==='Q08')rules.push(requireProduct('A09作'),requireRelic('T10'))
   if(id==='Q11')rules.push(requireRelic('T22'))
   if(id==='Q27')rules.push(requireProduct('D16作'))
   if(id==='Q32'){
    rules.push(askFor('茶一',t=>t.cat===6&&t.food==='茶','饮食'),askFor('茶二',t=>t.cat===6&&t.food==='茶','饮食'))
    if(!why&&(dayMinute()<480||dayMinute()>=720))why='等到午后两点至六点之间，两杯茶须分在日落前后。'
   }
   const guide=n.cases?.[id]?' · 可加另一时代技艺复验':''
   if(guide)rules.push(askFor('别代技艺',t=>canRetrace(t,r),'技艺',true))
   return {title:id+'　'+title,copy:act,hint:'旧说　'+guess+'。'+(n.cases?.[id]?result:'')+guide+(id==='Q32'?' · 用去两杯茶':''),rules,why,minutes:240,reward}
  }
  if(!responseTests[id]||!n.cases?.[id]||!['away'+id,'fail'+id].includes(key))return
  const fail=key.startsWith('fail'),trial=responseTests[id]
  if(!n.proof)why='在夹版库立下私簿后，才能记录离场试验。'
  rules.push(askFor('代试人',t=>t.cat===0&&t.person>0,'人物'))
  return {title:title+' · '+(fail?'反例':'离场'),copy:trial[fail?2:0],hint:fail?'改动其中一个条件，记录它何时失效。':'开工后回到山居，把此处留给帮手。',rules,why,minutes:240,leave:!fail}
 }
 return relicExperiment(code,key)
}
function verifyAt(code,key){
 if(!canVisit(code))return
 const spec=verificationSpec(code,key)
 if(!spec)return
 active={kind:'verify',code,key,id:byCode[code]?.id,slots:spec.rules.map(r=>r.name),put:spec.rules.map(()=>null),rules:spec.rules}
 verificationPanel()
}
function verificationSlot(t,requested=-1){
 if(!t||heldForStudy(t)||restNeeded(t))return -1
 const a=active
 if(requested>=0)return a.rules[requested]?.match(t)?requested:-1
 if(a.put.includes(t.id))return a.put.indexOf(t.id)
 const matches=(rule,i)=>!a.put[i]&&rule.match(t)
 const free=a.rules.findIndex(matches)
 return free>=0?free:a.rules.findIndex(rule=>rule.match(t))
}
function timeOfDay(t){
 const now=(Math.floor(t)+360)%1440
 return String(Math.floor(now/60)).padStart(2,'0')+':'+String(now%60).padStart(2,'0')
}
// 时钟从第一次卯时一直向前，案子的约时按当天的卯时起算。
function dayMinute(c=hallClock.c){return c.t%1440}
function dueAt(minutes){
 const t=dayMinute()+minutes
 return (t>=1440?'次日 ':'今日 ')+timeOfDay(t)
}
function endTime(minutes){
 return minutes?`<span data-due="${minutes}">${dueAt(minutes)} 完</span>`:''
}
function tickVerification(c){
 const a=active
 if(a?.kind==='verify'&&['T06','T16','T23','Q03','Q32'].includes(a.key)&&!mouse){
  const spec=verificationSpec(a.code,a.key)
  if(spec&&a.windowKey!==timeWindow(spec))verificationPanel()
 }
 const el=sheet.querySelector('[data-due]')
 if(el)el.textContent=dueAt(+el.dataset.due)+' 完'
}
function timeWindow(spec){return [spec.why,...spec.rules.map(r=>r.name)].join('|')}
function verificationReady(a,spec){
 if(!spec||spec.why||spec.dial&&!a.aligned||!canVisit(a.code)||spec.rules.length!==a.put.length||hallClock.busy())return false
 const ids=a.put.filter(Boolean),stock=new Set(owned())
 return ids.length===new Set(ids).size&&spec.rules.every((rule,i)=>{
  const t=fetchItem(a.put[i])
  return t?stock.has(t)&&!restNeeded(t)&&!heldForStudy(t)&&rule.match(t):rule.optional
 })
}
function verificationPanel(){
 const a=active,spec=verificationSpec(a.code,a.key)
 if(!spec||!canVisit(a.code))return closeSheet()
 const {title,copy,hint,rules,minutes,reward,why}=spec
 a.windowKey=timeWindow(spec)
 a.rules=rules;a.slots=rules.map(r=>r.name)
 a.put=rules.map((r,j)=>r.match(fetchItem(a.put[j])||{})?a.put[j]:null)
 const slots=rules.map((r,j)=>paperSlot(r.name,a.put[j],j,r.kind,r.optional)).join('')
 const pool=owned().filter(t=>verificationSlot(t)>=0&&!a.put.includes(t.id)).map(t=>itemBtn(t,'pool')).join('')
 const checks=reward?paperMark('一季')+'<span>'+reward.split(' ')[0]+'</span>'+marksFor(reward.split(' ')[1]):paperMark('证物')+'<span>'+labelOf(a.code)+'</span>'
 const clock=spec.dial?lastBus.face(a.aligned):''
 paperWindow({title,icon:lastBus.supported(a.code,a.key)?'时':'证物',copy:clock+copy,hint:why||hint,slots,pool:pool&&'<span>可放</span>'+pool,checks,duration:minutes,
  controls:cmd('案上',`deskIndex('${a.code}')`)+cmd(minutes?'开始 · '+timeLabel(minutes):'记下','beginVerification()','yes',!verificationReady(a,spec)),
  context:byCode[a.code]?roomPaper(byCode[a.code]):{title:labelOf(a.code),img:hallMarks.draw('证物'),body:hint,marks:paperMark('证物')}})
 if(spec.dial)lastBus.bind(a)
}
function beginVerification(){
 const a=active
 if(a?.kind!=='verify')return
 const spec=verificationSpec(a.code,a.key)
 if(!verificationReady(a,spec))return
 const job={kind:'verify',code:a.code,key:a.key,room:a.id,label:spec.title,minutes:spec.minutes,reserved:a.put.filter(Boolean)}
 if(job.minutes){
  if(runHallJob(job)&&spec.leave)at(0)
 }else{
  closeSheet();const msg=finishVerification(job);drawDock();notice(msg);save()
 }
}
function recordFact(id,title,body){
 S.journal??=[]
 if(!S.journal.some(t=>t.id===id))S.journal.push({id,title,body,day:townState().day})
}
function finishVerification(job){
 const {key,code,room:i,reserved}=job,r=byCode[code],n=S.notes
 if(r&&!has(i)||!reserved.every(fetchItem))return '原件有变，先把案子留在这里。'
 const done=text=>{recordFact(code+'-'+key,job.label,text);drawDock();return text}
 if(lastBus.supported(code,key))return done(lastBus.finish(job))
 if(key==='try'||key==='margin'){
  if(key==='try'){n.tried??={};n.tried[i]=true}
  else{n.margin??={};n.margin[i]=r.plan.tryout}
  resonance.onCard(r.attr,'o'+i)
  if(['A02','A03','A04','A08'].includes(code))n.abnormalDay??=townState().day
  return done(r.plan.tryout)
 }
 if(key==='rain'||key==='well'){
  for(const id of reserved)recordUse(fetchItem(id),r)
  for(const j of [0,1,2])tone((key==='rain'?395:241)*(1+j*.2),.42,.09,j*.26)
  return done(key==='rain'?'水声在左，檐声在右。第三滴，落在两者中间。':'从弦下循声往北，尺上多出一条井水留下的黑线。')
 }
 if(key==='journal'){
  if(!n.proof){
   n.proof=fetchItem(reserved[1]).caseNo
   n.mail??={};n.mail.offer=[townState().day+1,0]
   giveGood('私簿',{paper:true})
   tab('凭证')
  }
  const q=caseRows[n.proof]
  return done('我也想试一试。原以为是'+q[4]+'。可我见过，'+q[7]+'。')
 }
 if(key.startsWith('to')){
  const v=byCode[key.slice(2)],t=fetchItem(reserved[0])
  n.visits??={};n.visits[v.id]=true
  if(r)recordUse(t,r)
  if(t.cat===6)serveCup(t.id)
  return done(v.plan.later)
 }
 const q=caseRows[key.slice(-3)]
 if(q){
  const [id,,,,guess,,,result,reward]=q
  if(key!==id){
   const fail=key.startsWith('fail')
   if(!fail&&atWork(i))return '你回到了屋里。要确认人走以后会发生什么，再留帮手单独试一次。'
   n.responses??={}
   const response=n.responses[id]??={}
   response[fail?'fail':'away']=true
   if(response.fail&&response.away)n.reply=id
   return done(responseTests[id][fail?3:1])
  }
  n.cases??={};n.cases[id]=true;n.abnormalDay??=townState().day
  for(const input of reserved.map(fetchItem)){
   recordUse(input,r)
   if(input.cat===6)serveCup(input.id)
   if(input.cat===2){
    n.traced??=[]
    if(!n.traced.includes(input.id))n.traced.push(input.id)
   }
  }
  remember(reward+' 季',{experience:q[1]})
  tab('回忆')
  return done('原以为是'+guess+'。'+result+'。留下「'+reward+'」，到换季。')
 }
 return done(finishRelic(job))
}

// 取证和手作品分账。原件只登记一次，不能拿到铺子里卖，也不替开门、读书或配方发奖。
function relicSettings(id){
 const file=(j)=>exactItem('file'+j),t=requireRelic,p=requireProduct,o=code=>exactItem('o'+byCode[code].id)
 const n=S.notes,v=townState()
 const checks={
  T01:()=>[file(0)],T02:()=>[file(1)],T03:()=>Object.keys(n.cases||{}).length||n.visits?.[byCode.A11.id]?[]:[p('A11作')],
  T04:()=>[file(4)],T05:()=>[file(2),t('T02')],T06:()=>[file(3)],T07:()=>[file(3)],
  T08:()=>[o('A09')],T09:()=>[t('T03')],T10:()=>[t('T09')],T11:()=>[t('T09')],T12:()=>[o('A08')],T13:()=>[o('A08')],
  T14:()=>[o('A04')],T15:()=>[o('A09')],T16:()=>[o('A06')],T17:()=>[t('T15'),o('A06')],
  T18:()=>[t('T17'),o('B03')],T19:()=>[o('B02')],T20:()=>[o('B08')],T21:()=>[o('C08')],T22:()=>[o('A05')],
  T23:()=>[v.day%6===0&&dayMinute()>=360?askFor('一份饭',x=>x.cat===6&&x.food==='饭','饮食'):p('A10作')],
  T24:()=>[p('C09作')],T25:()=>[t('T24'),p('C16作')],T26:()=>[o('D17')],T27:()=>[p('P56')],
  T28:()=>[o('F02')],T29:()=>[askFor('私簿',x=>x.name==='私簿'&&x.paper)],
  T30:()=>[p('L01作'),t('T12')],T31:()=>[t('T14'),p('B04作'),o('I06')],
  T32:()=>[p('H02作'),p('K01作'),p('F01作'),o('C06')],T33:()=>[t('T32')],T34:()=>[file(5)],
  T35:()=>[askFor('自己写的稿',x=>x.family==='稿件'&&x.madeAt!==undefined,'器物')],
  T36:()=>[file(1)],T37:()=>[t('T12'),askFor('工钱旁证',x=>x.relic==='T11'||x.caseNo==='Q03')]
 }
 return checks[id]?.()
}
function canShowRelic(key){
 const {notes:n}=S
 if(!relicRows[key]||key==='T38')return false
 switch(key){
  case 'T06':return !!n.abnormalDay
  case 'T09':return !!fetchItem('T03')
  case 'T10':case 'T11':return !!fetchItem('T09')
  case 'T23':return has(byCode.A10.id)
  case 'T25':return !!fetchItem('T24')
  case 'T27':return has(byCode.D05.id)
  case 'T29':return !!n.proof
  case 'T30':return has(byCode.L01.id)
  case 'T32':return has(byCode.H02.id)
  case 'T33':return !!fetchItem('T32')
  case 'T34':return n.offerDay&&townState().day>n.offerDay+6
  case 'T36':return Archive.land.slice(0,12).every((_,e)=>countEra(e)>0)
  default:return true
 }
}
function evidenceLinks(code){
 const opts=Archive.relics.filter(([k,,,,loc])=>loc===code&&canShowRelic(k)&&!fetchItem(k))
 if(!opts.length)return ''
 return '<h3>留底</h3>'+opts.map(([k,title])=>cmd(title+(S.notes.mail?.[k]?' · 在途':''),`verifyAt('${code}','${k}')`,'',!!S.notes.mail?.[k])).join('')
}
function relicExperiment(code,key){
 if(!canShowRelic(key)||relicRows[key][4]!==code||fetchItem(key)||S.notes.mail?.[key])return
 const [,title,,,site,copy]=relicRows[key],rules=relicSettings(key)
 const i=byCode[site]?.id
 let why=''
 if(i&&!S.seen.includes(i))why='先把'+rooms[i].artifact+'带到观物处。'
 if(key==='T06'&&(townState().day<=S.notes.abnormalDay||dayMinute()<540||dayMinute()>=630))why='明日或以后，下午三点至四点半再来。'
 if(key==='T16'&&Math.floor(hallClock.c.t)%60>=10)why='等下一次整点，十分钟内接入。'
 const hint=['T23','T35'].includes(key)?'交出一份，留下凭证。':'原件留底，不可出售。'
 return {title,copy,hint,rules,why,minutes:key==='T06'||key==='T07'?0:60}
}
function issueRelic(key){
 if(fetchItem(key))return
 const [,name,family,score,,,story]=relicRows[key]
 S.items[key]={id:key,name,family,score,attr:score[0],cat:4,relic:key,story,paper:true}
}
function finishRelic(job){
 const {key,room:i,reserved}=job,v=townState(),n=S.notes,title=relicRows[key][1]
 for(const id of reserved){
  const t=fetchItem(id)
  if(i)recordUse(t,rooms[i])
  if(t.cat===6)serveCup(id)
  else if(key==='T35'){delete S.items[id];if(t.loc)roomItems(t.loc[0])}
 }
 if(['T16','T33','T34','T35'].includes(key)){
  n.mail??={}
  let days=key==='T34'?2:1,minute=0
  if(key==='T33'){
   days=(6-v.day%6)%6
   if(!days&&dayMinute()>=360)days=6
   minute=360
  }
  n.mail[key]=[v.day+days,minute]
  return title+' · 第 '+(v.day+days)+' 天'+(minute?'正午':'卯时')+'送达。'
 }
 issueRelic(key)
 if(key==='T10'||key==='T11'){issueRelic('T10');issueRelic('T11')}
 tab('凭证')
 return '留下「'+title+'」。'+relicRows[key][6]
}
function deliverPackets(c){
 if(!S.notes.mail)return
 const got=[]
 for(const [key,[day,t]] of Object.entries(S.notes.mail)){
  if(townState().day<day||townState().day===day&&dayMinute(c)<t)continue
  if(key==='offer'){
   giveGood('录用信',{paper:true})
   S.notes.offerDay=day
   got.push('录用信')
  }else{
   issueRelic(key);got.push(relicRows[key][1])
  }
  delete S.notes.mail[key]
 }
 if(!got.length)return
 recordFact('delivered'+got.join(','),'新到的留底',got.join('、'))
 drawDock();save();hallClock.notify('收下　'+got.join('、'))
}
