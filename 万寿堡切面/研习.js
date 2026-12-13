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
function levelNeeds(lv) {
  return lv >= 1 && lv < 4 ? [...Array(lv === 3 ? 2 : 1).fill('心得'), ...Array(lv).fill('回忆')] : []
}
function loadSkills() {
  S.spent ??= {}
  S.seats ??= {}
  // 旧档里部分观物回忆仅记录了出处。
  for (const t of Object.values(S.items)) {
    if (t.cat !== 7) continue
    if (t.attr && t.points) continue
    const book = t.book ?? bookNotes.findIndex(([, name]) => name === t.name)
    const origin = t.origin ?? rooms.findIndex(r => memoryName(r.id) === t.name)
    const daily = Object.values(objectThoughts).find(([name]) => name === t.name)
    const furniture = Object.values(furnishing).find(([, ,name]) => name === t.name)
    t.attr ??= rooms[book]?.attr || rooms[origin]?.attr || daily?.[1] || furniture?.[3] || '识'
    t.points ??= rooms[book] ? bookPlan(book).points : 1
  }
  // 旧存档的落印仍占一席，未满级的原牌保留原等级。
  for (const r of rooms) {
    const key = 's' + r.id
    const t = fetchItem(key)
    if (!t) continue
    t.name = r.skill
    t.lv ??= 1
    if (S.spent[key] && !S.seats[key]) {
      const free = SeasonClock.treeSeats.find(
        (s) => s.line === r.attr && !Object.values(S.seats).includes(s.key),
      )
      if (free) S.seats[key] = free.key
    }
  }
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
    !!t && t.attr === skill.attr && (kind === '心得' ? validNote(t) : kind === '回忆' && asMemory(t))
  )
}
const contentKey = (t) => t.content || t.name
function canPractice(skill, ids, level) {
  if (!skill || skill.cat !== 2 || skill.lv !== level || level >= 4 || !has(+skill.id.slice(1)))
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
  if (a.put.some((id) => id && contentKey(fetchItem(id)) === contentKey(t))) return -1
  const ok = (i) => !a.put[i] && practiceMatches(t, skill, a.slots[i])
  if (requested >= 0) return ok(requested) ? requested : -1
  const picked = sheet.querySelector('.slot[data-selected]')
  if (picked && ok(+picked.dataset.slot)) return +picked.dataset.slot
  return a.slots.findIndex((kind, i) => ok(i))
}
function openPractice(id) {
  const t = fetchItem(id),
    i = +id.slice(1)
  if (!t || t.cat !== 2 || t.lv >= 4 || !roomReady(i) || hallClock.busy())
    return hallClock.notify('这会儿无法研习。')
  closeSheet()
  at(i)
  const slots = levelNeeds(t.lv)
  active = { kind: 'practice', id: i, skill: id, slots, put: Array(slots.length).fill(null) }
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
    ' 种回忆，均需属「' +
    t.attr +
    '」。每种内容只能用一次。'
  const hint = '心得也能填回忆位。完成后材料耗去，原牌升一级，落印记录保留。'
  const slots = required.map((kind, j) => paperSlot(kind, a.put[j], j, kind)).join('')
  const checks =
    paperMark(t.attr, lv) +
    ' → ' +
    paperMark(t.attr, lv + 1) +
    '<span>' +
    (ready ? '材料已齐' : '还缺心得 ' + missing('心得') + ' · 回忆 ' + missing('回忆')) +
    '</span>'
  paperWindow({
    title: t.name + ' · ' + lv + ' 级 → ' + (lv + 1) + ' 级',
    icon: '技艺',
    copy,
    hint,
    slots,
    checks,
    controls: cmd('开始研习 · ' + timeLabel(cost), 'beginPractice()', 'yes', !ready),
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
  if (!canPractice(t, job.ids, job.level)) {
    cancelHallJob(job)
    return '材料有变，已中止研习'
  }
  for (const id of job.ids) delete S.items[id]
  t.lv++
  tab('技艺')
  return t.name + '升至 ' + t.lv + ' 级 · ' + t.attr + ' ' + t.lv
}
function heldForStudy(t) {
  const j = hallClock?.c.job
  return (
    away(t) ||
    (j?.kind === 'practice' && j.ids.includes(t.id)) ||
    (j?.kind === 'learn' && j.page === t.id) ||
    j?.memory === t.id
  )
}
function branchAttr() {
  const options = attrs.filter((a) => !owned(true).some((v) => v.cat === 1 && v.attr === a))
  return options.length ? options : ['留印']
}
function hallTree() {
  return rooms.map((r) => {
    const id = 's' + r.id,
      t = fetchItem(id),
      spent = !!S.spent[id],
      live = !!t
    const stock = owned()
      .filter((v) => asMemory(v) && v.attr === r.attr && !heldForStudy(v))
      .sort((a, b) => a.cat - b.cat || Number(memoryLong(a)) - Number(memoryLong(b)))
    const page = owned().find((v) => v.cat === 8 && v.lesson === r.id)
    const hint = !live
      ? page
        ? '在心得页点「' + page.name + '」，领会「' + r.skill + '」。'
        : has(r.id)
          ? '首读《' + r.book + '》可得「' + r.skill + '」的心得。'
          : '先进入' + r.name + '，找到《' + r.book + '》。'
      : spent
        ? '印记已定。仍可继续研习和开门。'
        : hallClock?.busy()
          ? '先完成手头的事。'
          : stock.length
            ? '落印需时六小时，消耗所选的一份回忆。每门技艺只能落印一次。'
            : '到' + r.name + '把「' + r.artifact + '」拖到「观物」，或重读《' + r.book + '》取回忆。'
    return {
      key: id,
      line: r.attr,
      title: r.skill,
      known: !!page || has(r.id),
      page: !!page,
      live,
      away: away(t),
      seat: S.seats[id],
      spent,
      lv: t?.lv,
      hint,
      stock: stock.map((v) => ({ id: v.id, title: v.name + (validNote(v) ? ' · 永存心得' : '') })),
      choices:
        live && !spent && stock.length && !hallClock?.busy()
          ? branchAttr().map((a) => (a === '留印' ? '只落印' : '落印 · 得' + a))
          : [],
    }
  })
}
function showTreeFor(id) {
  closeSheet()
  tab('技艺')
  hallClock.wisdom(id)
}
function commit(id, attr, seat, memoryId) {
  const error = SeasonClock.seatError(hallTree(), id, seat)
  if (error || hallClock.busy() || !branchAttr().includes(attr)) return false
  const t = fetchItem(id),
    m = fetchItem(memoryId)
  if (!asMemory(m) || m.attr !== t.attr || heldForStudy(m)) return false
  return runHallJob({
    kind: 'branch',
    skill: id,
    attr,
    seat,
    memory: m.id,
    label: '开枝 · ' + t.name,
    minutes: PLAN.branch,
  })
}
function finishBranch(job) {
  const t = fetchItem(job.skill),
    m = fetchItem(job.memory)
  // 兼容老版本已经计时、当时还没有具体槽位的开枝。
  const seat =
    job.seat ??
    SeasonClock.treeSeats.find((v) => v.line === t?.attr && !Object.values(S.seats).includes(v.key))
      ?.key
  if (
    !t ||
    !asMemory(m) ||
    m.attr !== t.attr ||
    SeasonClock.seatError(hallTree(), job.skill, seat) ||
    !branchAttr().includes(job.attr)
  ) {
    cancelHallJob(job)
    return '无法落印，材料按原时限归还'
  }
  delete S.items[m.id]
  S.spent[t.id] = job.attr
  S.seats[t.id] = seat
  if (job.attr === '留印') {
    tab('技艺')
    return t.name + '已落印'
  }
  add(1, job.attr, { attr: job.attr })
  tab('属性')
  return t.name + '开枝 · 得「' + job.attr + '」'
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
function bookPlan(i) {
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
function bookScore(i, ids) {
  const attr = rooms[i].attr
  let points = 1
  for (const [j, id] of ids.entries()) {
    if (!id) continue
    const t = fetchItem(id)
    if (!t || t.attr !== attr || heldForStudy(t) || restNeeded(t)) return 0
    if (j === 0 && t.cat === 1) points += 2
    else if (j === 1 && t.cat === 2) points += t.lv
    else if (j === 2 && asMemory(t)) points += t.points || 1
    else return 0
  }
  return points
}
function bookReward(i, first) {
  const r = rooms[i],
    plan = bookPlan(i)
  if (first)
    for (const { name, lesson } of plan.pages)
      add(8, name, { lesson, origin: i, attr: rooms[lesson].attr, content: name })
  const prior = owned().find((t) => t.cat === 7 && t.name === plan.memory)
  const props = { attr: r.attr, book: i, points: plan.points, rare: plan.rare, long: plan.long }
  if (prior) Object.assign(prior, props)
  else add(7, plan.memory, props)
  return {
    type: first ? '心得' : '回忆',
    text:
      (first ? '首读 · ' + plan.rank + ' 页心得 · ' : '重读 · ') +
      plan.memory +
      '　' +
      r.attr +
      ' ' +
      plan.points,
  }
}
function learnNote(id) {
  const t = fetchItem(id)
  if (
    !t ||
    t.cat !== 8 ||
    validNote(t) ||
    !S.study.includes(t.origin) ||
    !bookPlan(t.origin).pages.some((p) => p.name === t.name && p.lesson === t.lesson)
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
