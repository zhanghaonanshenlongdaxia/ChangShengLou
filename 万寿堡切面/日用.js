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
function researchOf(t) {
  if (!t || ![4, 5, 6].includes(t.cat) || t.source !== undefined) return
  if (t.empty) return { name: t.teaMemory, attr: t.attr, consume: true, verb: '喝掉', minutes: PLAN.eat }
  const meal = t.cat === 6,
    drink = meal && (t.food || t.icon) !== '饭'
  const [name, attr, consume = false, verb = '研究'] =
    objectThoughts[t.name] ||
    (meal
      ? [drink ? '茶汤回甘' : '腹中暖意', '和', true, drink ? '喝掉' : '吃掉']
      : [t.fee || t.story ? '字里行间' : '指下纹理', t.attr || '识'])
  return { name, attr, verb, consume, minutes: meal ? PLAN.eat : PLAN.observe }
}
function hasMemory(name) {
  return owned().some((t) => t.cat === 7 && t.name === name)
}
function ordinaryMemory(m, origin) {
  if (m.consume || !hasMemory(m.name))
    add(7, m.name, { attr: m.attr, points: 1, rare: '寻常', long: false, experience: origin })
  tab('回忆')
  return '回忆 · ' + m.name + '　' + m.attr + ' 1'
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
    material: t.name,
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
const furnishing = {
  0: ['窗前书案', '听窗', '风穿窗棂', '听', '听一会儿翻过山头的风，数清窗棂间细细的哨音。'],
  5: ['柴灶', '观火', '灶膛余红', '和', '收拢灶灰。快要熄灭的炭里，浮起一排细密的牙印。'],
  6: ['广播台', '调台', '远台杂音', '听', '把指针拨到两处电台之间，有人在沙沙声里数数。'],
  14: ['焙茶炉', '闻焙', '叶脉焦香', '识', '仔细闻炉底的茶叶，分清旧叶和新叶的香。'],
  20: ['戏台堂鼓', '击鼓', '空台回鼓', '听', '轻击三下。等台下那位迟来的看客接上第四声。'],
  23: ['听雨琴案', '抚琴', '雨打琴弦', '听', '拨开积在弦上的水珠，听哪一根弦先应了雨声。'],
}
function furnitureButton(r) {
  const x = furnishing[r.id]
  if (!x || !roomReady(r.id)) return ''
  const b = surfaces(r)[3],
    left = r.id === 5 ? b.x + b.len - 67 : b.x + (workshops[r.id] ? b.len - 61 : b.len / 2 - 30)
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
  if (!furnishing[i] || !roomReady(i)) return
  if (!atWork(i)) at(i)
  active = { kind: 'muse', id: i, slots: ['属性'], put: [null] }
  tab('属性')
  furniturePanel()
  if (first) place(first)
}
function furniturePanel() {
  const i = active.id
  if (!roomReady(i)) return closeSheet()
  const [title, verb, name, attr, copy] = furnishing[i],
    id = active.put[0],
    known = hasMemory(name)
  const options = owned().filter((v) => v.cat === 1 && v.id !== id && !restNeeded(v))
  paperWindow({
    title: title + ' · ' + verb,
    icon: attr,
    copy,
    hint: known ? '今日已留有这段回忆。' : '放入一张可用属性。结束后牌会疲劳，得到一段当日回忆。',
    slots: paperSlot('属性', id, 0, '属性'),
    checks: paperMark('回忆') + name + paperMark(attr, 1) + ' · 一日',
    pool: options.length ? '<span>可用</span>' + options.map((v) => itemBtn(v, 'pool')).join('') : '',
    controls:
      (workshops[i] ? cmd('回到制作', 'startWork(' + i + ')') : '') +
      cmd(verb + ' · ' + timeLabel(PLAN.muse), 'startFurniture()', 'yes', known || !id || restNeeded(fetchItem(id))),
    context: roomPaper(rooms[i]),
  })
}
function startFurniture() {
  if (active?.kind !== 'muse') return
  const i = active.id,
    t = fetchItem(active.put[0])
  if (!roomReady(i) || !atWork(i) || !furnishing[i] || !t || t.cat !== 1 || restNeeded(t)) return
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
  const [title, verb, name, attr] = furnishing[job.room]
  return ordinaryMemory({ name, attr }, title + ' · ' + verb)
}
// 冲泡依赖已经开放的工位，分茶只需实物壶和空盏。
const teaHouses = {
  [STALL]: ['粗茶', '识', '舌根微苦'],
  5: ['山茶', '和', '山泉回甘'],
  14: ['焙米茶', '巧', '焙米焦香'],
  17: ['桂花盖碗', '听', '茶盖轻响'],
}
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
function teaPanel(id, first) {
  const pot = fetchItem('kettle')
  if (!availableTea(id) || !pot || hallClock.busy()) return hallClock.notify('请先完成手头的事。')
  if (pot.brew) return inspect(pot.id)
  if (!atWork(id)) {
    closeSheet()
    if (id === STALL) goOut('town')
    else at(id)
  }
  active = {
    kind: 'tea',
    id,
    slots: ['茶料'],
    put: [first && teaPortions[first.name] && first.cat === 5 ? first.id : null],
  }
  S.materialFilter = ''
  tab('材料')
  drawTea()
}
function drawTea() {
  const a = active,
    pot = fetchItem('kettle'),
    t = fetchItem(a.put[0]),
    [name, attr] = teaHouses[a.id]
  if (!pot || pot.brew || !availableTea(a.id) || !atWork(a.id)) return closeSheet()
  const list = Object.keys(teaPortions).flatMap((n) =>
    owned()
      .filter((v) => v.cat === 5 && v.name === n && v !== t)
      .slice(0, 1),
  )
  const servings = teaPortions[t?.name]
  const slots = rigidSlot('茶壶', art(pot, true), '铜壶') + paperSlot('茶饼或茶叶', t?.id, 0, '食材')
  paperWindow({
    title: workshops[a.id].name + ' · 沏一壶',
    icon: '饮食',
    copy: '将铜壶带到案上。取一块茶饼可分三盏，散茶一份可分两盏。茶饼可在乌溪供销社买到。',
    hint: '整壶收入器物。把壶拖到空茶盏上分茶，每盏保留壶中茶的相性。喝完留下空盏。',
    slots,
    pool: list.length
      ? '<span>茶料</span>' + list.map((v) => itemBtn(v, 'pool')).join('')
      : '<span>手边没有茶料。</span>',
    checks:
      paperMark('饮食') + name + paperMark(attr, 1) + (servings ? '　可分 ' + servings + ' 盏' : ''),
    controls:
      cmd('回到制作', 'startWork(' + a.id + ')') + cmd('冲泡 · ' + timeLabel(PLAN.tea), 'startTea()', 'yes', !servings),
    context: roomPaper(rooms[a.id]),
  })
}
function startTea() {
  if (active?.kind !== 'tea' || hallClock.busy()) return
  const id = active.id,
    t = fetchItem(active.put[0]),
    pot = fetchItem('kettle')
  if (
    !pot ||
    pot.brew ||
    !availableTea(id) ||
    !atWork(id) ||
    !t ||
    t.cat !== 5 ||
    !teaPortions[t.name] ||
    !owned().includes(t)
  )
    return
  const [name, attr, memory] = teaHouses[id],
    held = [t, pot]
  for (const item of held) delete S.items[item.id]
  runHallJob({
    kind: 'tea',
    label: '冲泡 · ' + name,
    minutes: PLAN.tea,
    held,
    brew: { name, attr, points: 1, memory, remaining: teaPortions[t.name], house: id },
  })
  for (const item of held) if (item.loc) roomItems(item.loc[0])
  pourSound()
}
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
  if (pot.loc && cup.loc && pot.loc[0] !== cup.loc[0]) return notice('先把铜壶或茶盏收进抽屉。')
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
    points: q.points,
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
      q.attr +
      ' ' +
      q.points +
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
      q.attr +
      ' ' +
      q.points +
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
