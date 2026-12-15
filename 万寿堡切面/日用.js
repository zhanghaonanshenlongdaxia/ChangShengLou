// 日常物件只留下当日的经历。点击查看不扣物，明确开始后才留出材料。
const objectThoughts = {
  茶饼: ['紧压茶纹', '识'],
  铜壶: ['壶腹水声', '听'],
  茶盏: ['碗沿三响', '听'],
  镜片: ['镜边微光', '识'],
  铜铃: ['铃舌余颤', '听'],
  曲尺: ['方寸之间', '巧'],
  木直尺: ['木尺刻痕', '巧'],
  缠丝软尺: ['绷紧的丝线', '巧'],
  檐下风铃: ['风过檐角', '听'],
  桂花香囊: ['衣角余香', '和'],
  米: ['掌心米粒', '和'],
  茶叶: ['揉碎的茶香', '和', true, '揉闻'],
  桂花: ['满手桂香', '和', true, '揉闻'],
  溪螺: ['壳里潮声', '听'],
  木料: ['年轮在手', '巧'],
  竹节: ['竹节空响', '听'],
  线轴: ['绕指一圈', '巧'],
  牛皮纸: ['透纸微光', '识'],
  竹纸: ['竹帘纸纹', '识'],
  墨水: ['泅开的墨', '识', true, '试墨'],
  朱砂: ['指尖朱痕', '识', true, '试色'],
  铜片: ['铜片清响', '听'],
  青石: ['石上凉意', '和'],
  残拓: ['断碑残字', '识'],
  松脂: ['松脂香', '巧', true, '揉闻'],
  蜡绳: ['掌心蜡痕', '巧'],
  白粥: ['粥面薄雾', '和', true, '吃掉'],
  热饭: ['灶边饱暖', '和', true, '吃掉'],
  粗茶: ['舌根微苦', '识', true, '喝掉'],
  山茶: ['山泉回甘', '识', true, '喝掉'],
  焙米茶: ['焙米焦香', '和', true, '喝掉'],
  桂花盖碗: ['桂香入喉', '和', true, '喝掉'],
}
function researchOf(t){
 if(!t||![4,5,6].includes(t.cat)||t.source!==undefined||t.brew||t.caseNo||t.family==='工图'||t.relic)return
 const row=lookupLot(t),basic=byGood.get(t.name)
 const meal=t.cat===6,drink=meal&&t.food!=='饭'
 const mark=row?.[6]?.split(' · ').at(-1).match(/^([^ ]+) ([^\s]+\d)$/)
 // 图录中的私物和部分信物、稿件只有专门用途。无观物记录时不凭空生成另一段回忆。
 if(row&&!mark&&!basic)return
 const saved=objectThoughts[t.name]
 const name=mark?.[1]||basic?.[6]||t.teaMemory||saved?.[0]
 if(!name)return
 const score=mark?.[2]||byMemory.get(name)?.[1]||(basic?.[7]||saved?.[1]||t.attr||'识')+'1'
 const consume=meal||t.cat===5&&!!(basic?basic[8].includes('耗'):row?.[6]?.includes('消耗')||row?.[6]?.includes('耗一份'))
 const verb=meal?drink?'喝掉':'吃掉':basic?.[8].replace('耗一份','')||(consume?'取样':'研究')
 return {name,attr:score[0],score,verb,consume,minutes:meal?PLAN.eat:PLAN.observe}
}
function hasMemory(name) {
  return owned(true).some((t) => t.cat === 7 && t.name === name)
}
function ordinaryMemory(m, origin) {
  if (m.consume || !hasMemory(m.name))
    remember({name:m.name,score:m.score||m.attr+'1',long:false},{rare:'寻常',experience:origin})
  tab('回忆')
  return '回忆 · ' + m.name + '　' + formatPoints(m.score||m.attr+'1')
}
function observe(id) {
  const t = fetchItem(id),
    m = researchOf(t)
  if (
    !m ||
    !owned().includes(t) ||
    mapMode ||
    exhibiting ||
    hallClock.busy() ||
    (!m.consume && hasMemory(m.name))
  )
    return
  const job = {
    kind: 'observe',
    label: m.verb + ' · ' + t.name,
    minutes: m.minutes,
    material: t.name,reserved:m.consume?[]:[t.id],
    m,
    held: m.consume ? [t] : [],
  }
  if (m.consume) delete S.items[id]
  if (!runHallJob(job)) {
    if (m.consume) S.items[id] = t
    return
  }
  if (m.consume && t.loc) roomItems(t.loc[0])
  if (m.verb === '喝掉') pourSound()
  else if (m.verb === '吃掉') hiss(860, 0.35, 0.035)
  else fx(t, true)
}
const furnishing=Object.fromEntries(rooms.map(r=>{
 const q=r.plan,echo=parseEcho(q.echo)
 return [r.id,[q.side,q.act,echo.name,echo.attr,r.id?q.view:'听一会儿翻过山头的风，数清窗棂间细细的哨音。',echo.score]]
}))
const benchSeat=-2
furnishing[benchSeat]=['弦桌','试拍','隔席低音','听','隔桌的茶客屈起指节，仿佛在等你把下一拍敲响。','听1']
function listenSeat(){useFurniture(benchSeat)}
function musePair(i){return i===benchSeat?'听和':rooms[i].pair}
function museReady(i){return i===benchSeat?focusMode==='town'&&!exhibiting&&!mapMode:roomReady(i)}
function museFits(t,i){
 return !!t&&t.cat===1&&!restNeeded(t)&&!heldForStudy(t)&&(!i||[...musePair(i)].some(a=>basePower(t,a)))
}
function furnitureButton(r) {
  const x = furnishing[r.id]
  // 代序图只暂时盖住内景。即使在看图时换日或合印，也要保留回房后能点的家具。
  if (!x || !has(r.id) || exhibiting) return ''
  const b = surfaces(r)[r.id?4:3],left=b.x+b.len/2-31
  return (
    '<button class="bench muse" data-muse="' +
    r.id +
    '" title="' +
    x[0] +
    ' · ' +
    x[1] +
    '" style="left:' +
    left +
    'px;top:' +
    (b.y + 11) +
    'px" onclick="useFurniture(' +
    r.id +
    ')"><span>' +
    x[1] +
    '</span></button>'
  )
}
function useFurniture(i, first) {
  if (!furnishing[i] || !museReady(i)) return
  if (i!==benchSeat&&!atWork(i)) at(i)
  active = { kind: 'muse', id: i, slots: ['属性'], put: [null] }
  tab('属性')
  furniturePanel()
  if (first) place(first)
}
function furniturePanel() {
  const i = active.id
  if (!museReady(i)) return closeSheet()
  const [title, verb, name, attr, copy] = furnishing[i],
    id = active.put[0],
    known = hasMemory(name)
  const options = owned().filter((v) => museFits(v,i) && v.id!==id)
  paperWindow({
    title: title + ' · ' + verb,
    icon: attr,
    copy,
    hint: known ? '今日已留有这段回忆。' : '放入一张'+(i?'含「'+musePair(i)+'」任一相的':'')+'属性。结束后疲劳，留下当日回忆。',
    duration:PLAN.muse,
    slots: paperSlot('属性', id, 0, '属性'),
    checks: paperMark('回忆') + name + marksFor(furnishing[i][5]) + ' · 一日',
    pool: options.length ? '<span>可用</span>' + options.map((v) => itemBtn(v, 'pool')).join('') : '',
    controls:
      (workshops[i] ? cmd('回到制作', 'startWork(' + i + ')') : '') +
      cmd(verb + ' · ' + timeLabel(PLAN.muse), 'startFurniture()', 'yes', known || !id || restNeeded(fetchItem(id))),
    context: i===benchSeat?{title:'弦桌',img:hallMarks.draw('听'),body:copy,by:'听雨茶馆 · 邱蘅',marks:paperMark('听')+paperMark('和')}:roomPaper(rooms[i]),
  })
}
function startFurniture() {
  if (active?.kind !== 'muse') return
  const i = active.id,
    t = fetchItem(active.put[0])
  if (!museReady(i) || (i!==benchSeat&&!atWork(i)) || !furnishing[i] || !museFits(t,i)) return
  const [title, verb, name] = furnishing[i]
  if (hasMemory(name)) return
  if (runHallJob({ kind: 'muse', room: i, helper: t.id, label: verb + ' · ' + title, minutes: PLAN.muse })) {
    if (i === 20 || i === 23)
      [1, 1.5, 1.33, 2].forEach((q, j) =>
        tone((i === 20 ? 84 : 261) * q, i === 20 ? 0.32 : 0.88, 0.04, j * 0.32),
      )
    else hiss(i === 5 ? 960 : 1500, 0.68, 0.045)
  }
}
function finishFurniture(job) {
  if(job.oldEcho)return ordinaryMemory(parseEcho(job.oldEcho),job.label)
  const [title, verb, name, attr] = furnishing[job.room]
  resonance.at(attr,document.querySelector(`[data-muse="${job.room}"]`))
  return ordinaryMemory({ name, attr,score:furnishing[job.room][5] }, title + ' · ' + verb)
}
// 冲泡依赖已经开放的工位，分茶只需实物壶和空盏。
const teaPortions = { 茶饼: 3, 茶叶: 2 }
function availableTea(id) {
  return !!teaHouses[id] && (id === STALL ? !mapMode && !exhibiting : roomReady(id))
}
function teaStation() {
  return focusMode === 'room' && availableTea(current) ? current : STALL
}
function emptyCups() {
  return owned().filter((v) => v.cat === 4 && v.name === '茶盏' && v.source === undefined)
}
function teaPanel(id,first){
 const pot=fetchItem('kettle')
 if(!availableTea(id)||!pot||hallClock.busy())return hallClock.notify('请先完成手头的事。')
 if(pot.brew)return inspect(pot.id)
 if(!atWork(id)){
  closeSheet()
  if(id===STALL)goOut('town')
  else at(id)
 }
 startWork(id,workshops[id].recipes.indexOf(teaHouses[id]),first,true)
}
function startTea(){if(active?.kind==='tea')finishWork(active)}
function finishTea(job) {
  const pot = job.held.find((v) => v.id === 'kettle')
  delete pot.loc
  pot.brew = job.brew
  S.items[pot.id] = pot
  tab('器物')
  pourSound()
  return job.brew.name + '已沏好 · 可分 ' + job.brew.remaining + ' 盏'
}
function pourAtCup(pot, cup) {
  if (!pot || away(pot) || pot !== fetchItem('kettle') || !emptyCups().includes(cup) || mapMode || exhibiting) return
  if (!pot.brew) return teaPanel(teaStation())
  if (away(cup)) return
  const q = pot.brew
  if (q.remaining < 1) return
  const prev = cup.loc?.[0]
  const empty = { ...cup }
  delete empty.loc
  S.items[cup.id] = {
    id: cup.id,
    name: q.name,
    cat: 6,
    food: '茶',
    icon: q.name === '山茶' ? '茶' : q.name,
    attr: q.attr,
    points: q.points,score:q.score||q.attr+q.points,family:'饮品',recipe:q.recipe,madeAt:q.house,
    teaMemory: q.memory,
    empty,
  }
  if (--q.remaining === 0) delete pot.brew
  if (!veil.hidden || pinnedId) closeSheet()
  if (prev !== undefined) roomItems(prev)
  if (pot.loc) roomItems(pot.loc[0])
  tab('饮食')
  pourSound()
  notice(
    q.name +
      '一盏 · ' +
      formatPoints(q.score||q.attr+q.points) +
      (q.remaining ? ' · 壶中还剩 ' + q.remaining + ' 盏' : ' · 壶已空'),
  )
}
function serveCup(id) {
  const cup = fetchItem(id)
  if (!cup) return
  if (cup.empty) S.items[id] = cup.empty
  else delete S.items[id]
  if (cup.loc) roomItems(cup.loc[0])
}
function teaChoices(t) {
  const pot = fetchItem('kettle')
  if (!pot) return ''
  if (t === pot && pot.brew) {
    const q = pot.brew,
      cups = emptyCups()
    return (
      '<p>' +
      q.name +
      '　' +
      formatPoints(q.score||q.attr+q.points) +
      ' · 余 ' +
      q.remaining +
      ' 盏</p>' +
      (cups.length
        ? cmd('倒入茶盏', "pourAtCup(fetchItem('kettle'),fetchItem('" + cups[0].id + "'))", 'yes')
        : '<p>请先腾出一只空茶盏。</p>')
    )
  }
  if (t.name === '茶盏' && pot.brew && emptyCups().includes(t))
    return cmd(
      '倒入' + pot.brew.name,
      "pourAtCup(fetchItem('kettle'),fetchItem('" + t.id + "'))",
      'yes',
    )
  if (t !== pot && !(t.cat === 5 && teaPortions[t.name])) return ''
  if (pot.brew) return '<p>铜壶中还剩 ' + pot.brew.remaining + ' 盏，请先分完。</p>'
  const id = teaStation()
  return cmd(
    '到' + workshops[id].name + '沏茶',
    'teaPanel(' + id + ",fetchItem('" + t.id + "'))",
    'yes',
  )
}
