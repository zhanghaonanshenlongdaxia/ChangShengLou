// 每一行对应楼册中的原书。书里读来的心得和观物留下的回忆各有出处。
const studyBooks = [
  { pages: ['逐格勾销', '核对借名'], memory: '窗影' }, // 盘点法
  { pages: ['辨认重戳', '倒查寄件人'], memory: '两层落款' }, // 邮戳鉴定术
  { pages: ['对准分针', '拆检游丝'], memory: '慢了一格' }, // 校时法
  { pages: ['听辨底带', '声画对位'], memory: '白幕下的咳嗽' }, // 录音鉴识学
  { pages: ['墙里量深', '叠图找缝'], memory: '逆水墨痕' }, // 测绘学
  { pages: ['识水初沸', '闻香分盏'], memory: '灶膛余红' }, // 掌火诀
  { pages: ['滤去底噪', '接回远台'], memory: '报时后的空白' }, // 无线电台调谐技法
  { pages: ['看准齿距', '补回缺齿'], memory: '齿轮咬合声' }, // 齿轮装配法
  { pages: ['同名分卷', '封存缺页'], memory: '柜中第十三格' }, // 档案学
  { pages: ['辨别重影', '定出光源'], memory: '窗里第二盏灯' }, // 照影术
  { pages: ['裁齐缺边', '补出暗部'], memory: '墙角缺了一块' }, // 暗房拼接法
  { pages: ['贴壁收声', '醒后留声'], memory: '喇叭里的雨' }, // 蜡筒留声术
  { pages: ['四水归处', '分辨日影'], memory: '井底回潮' }, // 堪舆学
  { pages: ['横排反字', '复原署名'], memory: '铅字的凉意' }, // 活字印刷术
  { pages: ['揉叶闻香', '对光认叶'], memory: '晒干的春露' }, // 本草学
  { pages: ['异文互证', '两译合读'], memory: '同一句的两种读法' }, // 校勘学
  { pages: ['长短分拍', '查出停顿'], memory: '断电后的三短声' }, // 电报码听译法
  { pages: ['对席奉茶', '代客还礼'], memory: '空席的回礼' }, // 茶道
  { pages: ['烘纸辨墨', '认出旧笔'], memory: '隔夜墨痕' }, // 研墨法
  { pages: ['反面藏针', '依身裁样'], memory: '袖里余温' }, // 无痕针法
  { pages: ['接住尾音', '替人唱完'], memory: '空座叫好' }, // 锣鼓经
  { pages: ['旧衣辨香', '枕畔留香'], memory: '洗不掉的桂花' }, // 合香法
  { pages: ['按影描眉', '对面拟容'], memory: '慢半步的脸' }, // 易容术
  { pages: ['分辨余响', '听水寻源'], memory: '檐下第三滴' }, // 听雨辨律法
  { pages: ['依纸定年', '分离旧题'], memory: '空匣的分量' }, // 古籍纸墨断代学
]
function levelNeeds(lv){
 const next=Archive.levels[lv]
 return next?[...Array(+next[3]).fill('心得'),...Array(+next[4]).fill('回忆')]:[]
}
// 复验只认可另一个时代、且案屋技艺与来访技艺有一相相同的工位。
// 提示优先指向已经证实的案子，其次是手里有证物、两间屋都开了的案子。
function canRetrace(t,r){
 return t?.cat===2&&!!bySkill[t.name]&&bySkill[t.name].e!==r.e&&[...r.pair].some(a=>basePower(t,a))
}
function trainingLead(t){
 const n=S.notes
 if(t.lv===5&&!n.proof)return {code:'F02',hint:'在宋代夹版库立私簿。带工作簿和一份已验的堡案证物。'}
 if(t.lv===6&&!n.traced?.includes(t.id)){
  const q=Archive.cases.filter(q=>canRetrace(t,byCode[q[5]]))
  const ready=q.find(row=>n.cases?.[row[0]])
  const row=ready||q.find(row=>[row[2],row[5]].every(code=>has(byCode[code].id)))||q.find(row=>has(byCode[row[2]].id))||q[0]
  if(row){
   const [key,,from,ticket,,code]=row
   return {code:has(byCode[code].id)?code:from,hint:ready?'去'+labelOf(code)+'重温 '+key+'，将此牌放入「别代技艺」。':'带'+labelOf(from)+'的'+ticket+'去'+labelOf(code)+'。验明 '+key+' 后，再用此技艺复验。'}
  }
 }
 if(t.lv===7&&!n.reply){
  const trials=Object.keys(responseTests)
  const key=trials.find(k=>n.responses?.[k])||trials.find(k=>n.cases?.[k])||trials[0]
  const [,,from,ticket,,code]=caseRows[key],v=n.responses?.[key]
  const what=v?.away?'留下反例':v?.fail?'离开后再试':'离开后再试，再留下反例'
  return {code:has(byCode[code].id)?code:from,hint:n.cases?.[key]?'请帮手到'+labelOf(code)+'做 '+key+'，'+what+'。':'带'+labelOf(from)+'的'+ticket+'去'+labelOf(code)+'。查过 '+key+'，请帮手做离场试验和反例。'}
 }
}
function trainingBlock(skill){
 const n=S.notes
 if(skill.lv>=8)return '已到八级'
 if(skill.lv===4&&!n.awayMade)return '把亲手做的东西带到另一朝代使用'
 if(skill.lv===5&&!n.proof)return '在宋代立私簿，记录一案的证据和反证'
 if(skill.lv===6&&!n.traced?.includes(skill.id))return '携此技艺到另一朝代已核定的案屋复验'
 if(skill.lv===7&&!n.reply)return '留下离场后的有效响应，并记录失败条件'
 return ''
}
function loadSkills(){
 S.spent??={};S.seats??={};S.covered??={};S.notes??={}
 for(const t of Object.values(S.items))if(t.cat===2)indexCard(t)
}
function validNote(t) {
  return (
    t?.cat === 8 &&
    !!rooms[t.origin] &&
    fetchItem('s' + t.lesson)?.name === rooms[t.lesson]?.skill &&
    !!rooms[t.lesson]
  )
}
function asMemory(t) {
  return t?.cat === 7 || validNote(t)
}
function practiceMatches(t, skill, kind) {
  return (
    !!t && shares(t,skill).length>0 && (kind === '心得' ? validNote(t) : kind === '回忆' && asMemory(t))
  )
}
const contentKey = (t) => t.content || t.name
function canPractice(skill, ids, level) {
  if (!skill || skill.cat !== 2 || skill.lv !== level || level >= 8 || trainingBlock(skill))
    return false
  const needs = levelNeeds(level),
    parts = ids.map(fetchItem)
  return (
    needs.length === parts.length &&
    parts.every((t, j) => practiceMatches(t, skill, needs[j])) &&
    new Set(parts.map(contentKey)).size === needs.length
  )
}
function practiceSlot(t, requested = -1) {
  const a = active,
    j = a.put.indexOf(t.id)
  if (j >= 0) return j
  const skill = fetchItem(a.skill)
  if (a.put.some((id) => fetchItem(id) && contentKey(fetchItem(id)) === contentKey(t))) return -1
  const ok = (i) => !a.put[i] && practiceMatches(t, skill, a.slots[i])
  if (requested >= 0) return ok(requested) ? requested : -1
  const picked = sheet.querySelector('.slot[data-selected]')
  if (picked && ok(+picked.dataset.slot)) return +picked.dataset.slot
  return a.slots.findIndex((kind, i) => ok(i))
}
function openPractice(id) {
  const t = fetchItem(id),
    i = +id.slice(1)
  if (!t || t.cat !== 2 || t.lv >= 8 || !roomReady(0) || heldForStudy(t) || hallClock.busy())
    return hallClock.notify('这会儿无法研习。')
  closeSheet()
  at(has(i)?i:0)
  const slots = levelNeeds(t.lv)
  active = { kind: 'practice', id: has(i)?i:0, skill: id, slots, put: Array(slots.length).fill(null) }
  tab('心得')
  practicePanel()
}
function practicePanel() {
  const a = active,
    t = fetchItem(a.skill),
    lv = t.lv
  const required = a.slots,
    ready = canPractice(t, a.put, lv)
  const missing = (kind) => required.filter((s, j) => s === kind && !a.put[j]).length
  const cost = practiceTime(lv)
  const copy =
    '在' +
    rooms[a.id].name +
    '研习「' +
    t.name +
    '」。选 ' +
    required.filter((s) => s === '心得').length +
    ' 页心得和 ' +
    lv +
    ' 种回忆，与「' +
    bySkill[t.name].pair +
    '」任一相合。每种内容只能用一次。'
  const lead=trainingLead(t)
  const hint = lead?.hint||trainingBlock(t)||'学会的心得也能填回忆位。成功才扣材料，落印保留。'
  const fields = required.map((kind, j) => paperSlot(kind, a.put[j], j, kind))
  // 左页陈列心得，右页的七种回忆仍能分两排看清。序号始终对应同一份材料。
  const n = lv >= 4 ? required.indexOf('回忆') : 0
  const lessons = n ? '<div class="paper-lessons">'+fields.slice(0,n).join('')+'</div>' : ''
  const slots = fields.slice(n).join('')
  const checks =
    marksFor(availableScore(t)) +
    ' → ' +
    marksFor(skillPoints(bySkill[t.name].pair,lv+1)) +
    '<span>' +
    (trainingBlock(t)?'需先补足经历':ready ? '材料已齐' : '还缺心得 ' + missing('心得') + ' · 回忆 ' + missing('回忆')) +
    '</span>'
  paperWindow({
    title: t.name + ' · ' + lv + ' 级 → ' + (lv + 1) + ' 级',
    icon: '技艺',
    copy,
    hint,
    lessons,
    slots,
    checks,
    duration:cost,
    controls: (lead&&has(byCode[lead.code].id)?placeLink(lead.code,'去'+labelOf(lead.code)):'')+cmd('开始研习 · ' + timeLabel(cost), 'beginPractice()', 'yes', !ready),
    context: noteFor(t),
  })
}
function beginPractice() {
  if (active?.kind !== 'practice') return
  const a = active,
    t = fetchItem(a.skill)
  if (!t || !canPractice(t, a.put, t.lv)) return
  runHallJob({
    kind: 'practice',
    skill: t.id,
    level: t.lv,
    ids: a.put.slice(),
    minutes: practiceTime(t.lv),
    label: '研习 · ' + t.name,
  })
}
function finishPractice(job) {
  const t = fetchItem(job.skill)
  if (job.legacy ? !t||job.ids.some(id=>!fetchItem(id)) : !canPractice(t, job.ids, job.level)) {
    return '材料有变，已中止研习'
  }
  for (const id of job.ids) delete S.items[id]
  t.lv++
  tab('技艺')
  return t.name + '升至 ' + t.lv + ' 级 · ' + formatPoints(aspectMap(t))
}
function heldForStudy(t) {
  if(!t)return false
  const j = hallClock?.c.job
  return (
    away(t) ||
    (j?.kind === 'practice' && j.ids.includes(t.id)) ||
    (j?.kind === 'learn' && j.page === t.id) ||
    j?.memory === t.id
  )
}
function hallTree() {
  const job = S.time?.job
  const pages=new Map(owned().filter(t=>t.cat===8).map(t=>[t.lesson,t]))
  return rooms.map((r) => {
    const id = 's' + r.id, t = fetchItem(id)
    const page = pages.get(r.id)
    const spent = !!S.spent[id], covered = !!S.covered[id]
    const reward = !covered && attrs.includes(S.spent[id]) ? S.spent[id] : null
    const hint = !t
      ? page
        ? '在心得页点「' + page.name + '」，领会「' + r.skill + '」。'
        : has(r.id)
          ? '首读《' + r.book + '》可得「' + r.skill + '」的心得。'
          : '先进入' + r.name + '，找到《' + r.book + '》。'
      : covered
        ? '牌已扣好。点树上的牌背，揭晓属性。'
        : spent
          ? '这门技艺已落印。仍可研习、开门和辅助读书。'
          : '把技艺放到合适的空槽，再点槽下的「翻牌」。'
    return {
      key: id, line: r.pair, title: r.skill, lv: t?.lv,
      known: !!t || !!page || has(r.id), page: !!page, live: !!t,
      legacy:!!S.oldStamps?.[id], pick:S.spent[id], away: heldForStudy(t), training: job?.kind === 'practice' && job.skill === id,
      seat: S.seats[id], spent, covered, reward, hint,
    }
  })
}
function showTreeFor(id) {
  closeSheet()
  tab('技艺')
  hallClock.wisdom(id)
}
// 预放只在树页存活。扣牌与揭牌分别写档，二次点击不得补发。
function coverBranch(id,seat,side){
 const all=hallTree(),v=all.find(v=>v.key===id),s=camphor.seats.find(t=>t.key===seat)
 if(camphor.validate(all,id,seat,side))return
 const options=camphor.accepts(v,s)
 if(!side&&options.length!==1)return
 S.spent[id]=side||options[0]
 S.seats[id]=seat
 S.covered[id]=true
 tab('技艺')
 hiss(950,.15,.12);tone(196,.16,.055,.12)
 return id
}
function revealBranch(id,seat){
 const attr=S.spent[id],s=camphor.seats.find(t=>t.key===seat)
 if(!s||!S.covered[id]||S.seats[id]!==seat||!s.line.includes(attr))return
 delete S.covered[id]
 const card=add(1,nameOfAttr(attr),{attr,score:attributePoints(attr,S.oldStamps?.[id]?.need||s.need),branch:seat,teacher:id})
 tab('属性')
 resonance.at(attr,document.querySelector(`[data-tree="${seat}"]`))
 return card
}

// 同一项心得在不同书里出现时仍按同一内容判重。前两页为本书，后两页引同系旧书。
const bookNotes = [
  [[0], '清册背面'],
  [[1], '收信人未生'],
  [[2], '停在三点'],
  [[3], '白片上的人声'],
  [[4, 4], '墙内的脚步'],
  [[5, 5], '第四只碗'],
  [[6, 6], '第七天报时'],
  [[7, 7], '缺齿月轮'],
  [[8, 8], '多出的薪水'],
  [[9, 9, 1], '镜中昨日'],
  [[10, 10, 2], '底片缺角'],
  [[11, 11, 3], '空筒留雨'],
  [[12, 12, 5], '归井之声'],
  [[13, 13, 7], '反字署名'],
  [[14, 14, 4], '枯叶返青'],
  [[15, 15, 8], '三名同寿'],
  [[16, 16, 6], '电键自行落下'],
  [[17, 17, 12, 5], '先递名帖'],
  [[18, 18, 9, 0], '越淡越古'],
  [[19, 19, 10, 7], '袖里有人'],
  [[20, 20, 11, 3], '散场后的锣'],
  [[21, 21, 17, 8], '百年衣香'],
  [[22, 22, 13, 2], '镜外先停笔'],
  [[23, 23, 16, 6], '檐下第三滴'],
  [[24, 24, 18, 14], '纸比人年轻'],
]
function oldBookPlan(i) {
  const [ids, memory] = bookNotes[i],
    rank = ids.length
  const pages = ids.map((lesson, j) => ({ lesson, name: studyBooks[lesson].pages[j === 1 ? 1 : 0] }))
  return {
    rank,
    need: rank,
    pages,
    memory,
    points: [0, 1, 1, 2, 3][rank],
    rare: ['', '寻常', '少见', '珍稀', '孤响'][rank],
    long: rank >= 3,
  }
}
function bookPlan(i){
 const p=rooms[i].plan,rank=+p.req.slice(1),m=parseEcho(p.memo)
 const pages=p.lessons.map(name=>({name,lesson:bySkill[Archive.lessons[name].skill].id}))
 return {rank,need:rank,attr:p.req[0],pages,memory:m.name,points:m.points,score:m.score,
  rare:rank===1?'寻常':rank===2?'少见':rank===3?'珍稀':'孤响',long:m.long}
}
function collation(i){
 const rank=bookPlan(i).rank
 const seen=S.seen.includes(i)
 const max=Math.max(0,rank-4),done=Math.min(max,S.notes.charts?.[i]||0)
 const displaced=['b','o'].map(k=>fetchItem(k+i)).filter(t=>t?.loc?.[0]!==i)
 const home=!displaced.length
 return {max,done,seen,home,displaced,bonus:seen&&home?Math.min(2,Math.max(0,rank-2))+done:0}
}
function matchChart(i){
 const c=collation(i)
 if(!roomReady(i)||!c.seen||!c.home||c.done>=c.max||S.study.includes(i)||hallClock.busy())return
 at(i)
 runHallJob({kind:'chart',room:i,reserved:['t'+i,'o'+i,'b'+i],minutes:240,label:'对读 · '+rooms[i].plan.chart})
}
function finishChart(i){
 const c=collation(i)
 if(!has(i)||!c.seen||c.done>=c.max)return '已校到末页'
 S.notes.charts??={}
 S.notes.charts[i]=c.done+1
 return '工图对上了 · 研读《'+rooms[i].book+'》再加 1 点'
}
function bookScore(i,ids){
 if(S.study.includes(i))return ids.some(Boolean)?0:1
 const a=bookPlan(i).attr
 let points=1+collation(i).bonus
 const stock=new Set(owned())
 for(const [j,id] of ids.entries()){
  if(!id)continue
  const t=fetchItem(id)
  if(!stock.has(t)||!basePower(t,a)||heldForStudy(t)||restNeeded(t))return 0
  if(j===0&&t.cat===1||j===1&&t.cat===2||j===2&&asMemory(t))points+=basePower(t,a)
  else return 0
 }
 return points
}
function bookReward(i,first,legacy=false){
 const r=rooms[i],plan=legacy?oldBookPlan(i):bookPlan(i)
 if(first)for(const {name,lesson} of plan.pages)
  add(8,name,{lesson,origin:i,content:name,legacy})
 const score=plan.score||(i?data[i-1][1]:'识')+plan.points
 if(!owned(true).some(t=>t.cat===7&&!hallClock?.c.job?.deferred?.includes(t.id)&&t.book===i&&t.name===plan.memory))remember({name:plan.memory,score,long:plan.long},{book:i,rare:plan.rare})
 return {type:first?'心得':'回忆',text:(first?'首读 · '+plan.pages.length+' 页心得 · ':'重读 · ')+plan.memory+'　'+formatPoints(score)}
}
function learnNote(id) {
  const t = fetchItem(id)
  if (
    !t ||
    t.cat !== 8 ||
    validNote(t) ||
    !S.study.includes(t.origin) ||
    !(t.legacy?oldBookPlan(t.origin):bookPlan(t.origin)).pages.some((p) => p.name === t.name && p.lesson === t.lesson)
  )
    return false
  const r = rooms[t.lesson]
  if (owned(true).some((v) => v.cat === 2 && v.name === r.skill)) return false
  return runHallJob({
    kind: 'learn',
    page: id,
    lesson: t.lesson,
    label: '领会 · ' + r.skill,
    minutes: PLAN.learn,
  })
}
function finishLearning(job) {
  const t = fetchItem(job.page),
    r = rooms[job.lesson],
    key = 's' + job.lesson
  if (
    !t ||
    t.cat !== 8 ||
    t.lesson !== job.lesson ||
    fetchItem(key) ||
    owned(true).some((v) => v.cat === 2 && v.name === r.skill)
  )
    return '已有这门技艺，心得保留'
  delete S.items[t.id]
  S.items[key] = { id: key, name: r.skill, cat: 2, attr: r.attr, lv: 1 }
  tab('技艺')
  return '习得 · ' + r.skill + ' 一级'
}
