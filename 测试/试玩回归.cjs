// 从仓库根目录执行 node 测试/试玩回归.cjs。每项测试都在全新的浏览器上下文中运行。
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')
const local = (file) => pathToFileURL(path.resolve(__dirname, '..', file)).href

async function run(browser, trial, test) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.setDefaultTimeout(7500)
  page.on('pageerror', (err) => errors.push(err))
  page.on('dialog', (d) => d.accept())
  const go = (file = '入堡.html') => page.goto(local('万寿堡切面/' + file))
  const click = (selector) => page.locator(selector).first().click()
  const ev = (fn) => page.evaluate(fn)
  try {
    if (trial) await go()
    else await page.goto(local('美术设定/卡面与信息框/试阅.html'))
    await test(page, { click, go, ev })
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

async function hall(p, { click, go, ev }) {
  await click('#cs-pause')
  await ev(() => {
    at(0)
    table(1, true)
    place('p0')
    place('a0')
    place('s0')
  })
  await ev(() => resolveTable())
  assert(await ev(() => S.items.a0.tired && S.seals.includes(0)))
  assert.equal(await p.locator('.card-burn').count(), 0)
  assert(
    await ev(() => {
      S.puzzles.push(1)
      table(1, false)
      return slotFor(S.items.a0) === -1 && tally(rooms[1], false, ['p0', null, 'a0']).nums[2] === 0
    }),
  )
  await ev(() => {
    closeSheet()
    goOut('town')
    visitStall()
    place('seed0')
    resolveTable()
  })
  assert(await ev(() => hallClock.c.job.kind === 'work' && !fetchItem('seed0') && !workRecipe(23, 0)))
  await click('#cs-job')
  await click('#cs-stop')
  assert(await ev(() => fetchItem('seed0') && !hallClock.busy()))
  await ev(() => {
    visitStall()
    place('seed0')
    resolveTable()
    hallClock.advance(16)
    save()
  })
  await p.reload()
  assert(await ev(() => hallClock.c.job?.kind === 'work' && S.items.a0.tired))
  await ev(() => hallClock.advance(40))
  assert(await ev(() => owned().some((v) => v.name === '白粥') && !fetchItem('seed0')))
  await ev(() => {
    at(0)
    study(0, true)
    hallClock.advance(47)
    add(7, '松脂香', { attr: '巧' })
    tab('回忆')
    hallClock.advance(hallClock.remain(false))
  })
  assert.equal(await p.locator('.dawn-place').count(), 2)
  assert(await ev(() => !S.items.a0.tired && owned().some((t) => t.name === '窗影')))
  await ev(() => {
    const memory = owned().find((t) => t.name === '窗影').id
    commit('s0', '巧', '识1', memory)
    hallClock.advance(181)
    commit('s0', '和', '识2', memory)
  })
  assert(
    await ev(
      () =>
        S.spent.s0 === '巧' && !hallClock.busy() && owned().some((t) => t.cat === 1 && t.attr === '巧'),
    ),
  )
  console.log('gate fatigue, stall cancel, restore queued job, dawn, branch only once OK')
  await ev(() => {
    study(0, true)
    hallClock.advance(55)
    hallClock.advance(hallClock.remain(true))
  })
  assert(await ev(() => !owned().some((t) => t.cat === 7)))
  await p.addInitScript(() => {
    const k = 'wanshou-courtyard-04'
    let old = JSON.parse(localStorage.getItem(k) || 'null')
    if (old?.town) {
      delete old.time
      delete old.seats
      old.items.s0.name = '清点'
      old.town.day = 17
      localStorage.setItem(k, JSON.stringify(old))
    }
  })
  await p.reload()
  assert(await ev(() => S.town.day === 17 && S.time.t >= 1440 * 16 && S.spent.s0 === '巧'))
  await click('#cs-wisdom')
  assert.equal(await p.locator('[data-tree]').count(), 25)
  await click('[data-tree="识1"]')
  assert((await p.locator('#sky-hint h2').innerText()).includes('盘点法'))
  assert.equal(await p.locator('#sky-hint [data-branch]').count(), 0)
  await click('[data-zoom="in"]')
  const pos = () => p.getAttribute('#sky-motion', 'transform'),
    z = await pos()
  await p.mouse.move(350, 550)
  await p.mouse.down()
  await p.mouse.move(550, 530, { steps: 10 })
  await p.mouse.up()
  assert.notEqual(z, await pos())
  await click('[data-zoom="center"]')
  await click('#sky-close')
  console.log('season, legacy, tree, pan, zoom OK')
  await go('图录.html')
  await p.waitForTimeout(300)
  assert((await p.locator('figure').count()) > 0)
}

async function tavern(p, { click, ev }) {
  await click('#cs-pause')
  await ev(() => {
    at(0)
    inspect('b0')
  })
  await click('.slot[data-slot="1"]')
  await click('#dock [data-id="a0"]')
  await click('#sheet footer button.yes')
  assert(await ev(() => hallClock.c.job?.helper === 'a0' && !S.items.a0.tired))
  await ev(() => hallClock.advance(60))
  assert(await ev(() => S.items.a0.tired))
  assert.equal(await p.locator('.card-burn').count(), 0)
  const cash = await ev(() => townState().cash)
  await ev(() => goOut('town'))
  await click('.site.wine')
  await click('.paper-tools .thing')
  await click('#sheet footer button.yes')
  assert.equal(await ev(() => townState().cash), cash - 3)
  await ev(() => hallClock.advance(59))
  assert(await ev(() => S.items.a0.tired))
  await ev(() => hallClock.advance(1))
  assert(!(await ev(() => S.items.a0.tired)))
  assert.equal(await p.locator('.card-burn').count(), 0)
  console.log('读书、酒馆扣款及倒计时恢复通过')
}

async function mock(p, { click }) {
  const tab = (t) => p.getByRole('tab', { name: t, exact: true }).click()
  const read = () =>
    p.evaluate(() => [availableMem(), runningClock.c.t, runningClock.c.job?.kind, learned])
  await click('#cs-pause')
  for (const m of ['食材', '木材', '金属', '石料', '颜料']) {
    await p.selectOption('#mat-pick', { label: m })
    assert(await p.locator('#panel-3-0 .deckcard:visible').count())
  }
  await click('#cs-work')
  for (const i of [22, 23, 24]) await click('[data-prep="' + i + '"]')
  await click('#sideGo')
  assert.equal((await read())[2], 'make')
  const old = await read()
  await p.waitForTimeout(300)
  assert.deepEqual(await read(), old)
  await click('#cs-menu')
  await click('#cs-write')
  await click('#cs-x')
  await click('#cs-job')
  await click('#cs-stop')
  assert(!(await read())[2])
  await click('#cs-menu')
  await click('#cs-read')
  assert.equal((await read())[2], 'make')
  await p.evaluate(() => runningClock.advance(121))
  assert(!(await p.evaluate(() => used.includes(25))))
  console.log('craft, cancel, save, filters OK')
  await click('#cs-dial')
  await click('#cs-next')
  assert.deepEqual((await read())[0], [7, 19])
  await click('#cs-dial')
  await click('#cs-season')
  assert.deepEqual((await read())[0], [])
  await click('#cs-book')
  await click('#sideGo')
  assert.equal((await read())[2], 'read')
  await click('[data-rate="12"]')
  await p.waitForFunction(() => !runningClock.busy())
  assert.deepEqual((await read())[0], [8])
  await click('#cs-recall')
  await click('#sideGo')
  await p.waitForFunction(() => !runningClock.busy())
  assert.deepEqual((await read())[0], [6, 8])
  console.log('dawn, quarter, reading, recovery OK')
  await p.reload()
  await click('#cs-pause')
  await p.evaluate(() => runningClock.advance(1420))
  await click('#desk')
  await tab('心得')
  for (const n of [4, 5]) await click('[data-id="' + n + '"]')
  await tab('回忆')
  for (const n of [6, 7, 8]) await click('[data-id="' + n + '"]')
  await click('#finish')
  assert.equal((await read())[2], 'level')
  await p.evaluate(() => runningClock.advance(40))
  assert((await read())[0].includes(6))
  assert(!(await read())[3])
  await p.evaluate(() => runningClock.advance(141))
  assert((await read())[3])
  assert.deepEqual((await read())[0], [19])
  await click('#cs-wisdom')
  await click('[data-tree="听6"]')
  await click('[data-branch="1"]')
  assert.equal(await p.evaluate(() => branchChoice), '听泉')
  console.log('queued over midnight, tree OK')
}

async function rest(p, { click }) {
  const nclock = (n) => p.evaluate((n) => runningClock.advance(n), n)
  await click('#cs-pause')
  for (let i = 0; i < 2; ++i) {
    await click('#cs-book')
    await click('#readAid')
    await click('[data-id="2"]')
    await click('#sideGo')
    assert.equal(await p.evaluate(() => runningClock.c.job.minutes), 50)
    await nclock(52)
    assert.equal(await p.locator('.card-burn').count(), 0)
    assert(await p.locator('[data-id="2"].spent-ash').count())
    if (i === 0) {
      await click('#sampleInn')
      await click('#sideGo')
      assert.equal(await p.evaluate(() => purse), 15)
      await click('#cs-job')
      await click('#cs-stop')
      assert.equal(await p.evaluate(() => purse), 18)
      await click('#sampleInn')
      await click('#sideGo')
      await nclock(61)
      assert.equal(await p.evaluate(() => purse), 15)
      assert.equal(await p.locator('[data-id="2"].spent-ash').count(), 0)
      assert.equal(await p.locator('.card-burn').count(), 0)
    }
  }
  await click('#cs-menu')
  await click('#cs-write')
  await click('#cs-x')
  await click('#cs-dial')
  await click('#cs-next')
  assert.equal(await p.locator('.dawn-place').count(), 4)
  assert.equal(await p.locator('[data-id="2"].spent-ash').count(), 0)
  await click('#cs-menu')
  await click('#cs-read')
  assert(await p.locator('[data-id="2"].spent-ash').count())
  assert.equal(await p.evaluate(() => purse), 15)
  console.log('Sample fatigue, tavern, dawn, save OK')
}

async function curriculum(p, { click, ev }) {
  await click('#cs-pause')
  const result = await ev(() => {
    // 先验证书卷门槛，再用测试进度遍历所有书目的发放和领会。
    S.open = rooms.map((r) => r.id)
    study(24)
    if (hallClock.busy()) throw Error('绕过读书门槛')
    const ids = rooms.map((r) => r.id)
    const count = (cat) => owned().filter((t) => t.cat === cat).length
    const plan = []
    for (const i of ids) {
      const n = count(8),
        q = bookPlan(i)
      if (q.rank > 4 || q.rank < 1 || q.pages.some((p) => rooms[p.lesson].attr !== rooms[i].attr))
        throw Error('奖励配置错误 ' + i)
      finishStudy(i, false)
      if (count(8) - n !== q.rank) throw Error('心得数错误 ' + i)
      finishStudy(i, false)
      if (count(8) - n !== q.rank || owned().filter((t) => t.book === i).length !== 1)
        throw Error('重读错误 ' + i)
      plan.push(q.rank)
    }
    for (const i of ids.slice(1)) {
      const page = owned().find((t) => t.cat === 8 && t.lesson === i)
      if (!learnNote(page.id)) throw Error('未能领会 ' + i)
      hallClock.advance(60)
    }
    const extra = owned().find((t) => t.cat === 8)
    if (learnNote(extra.id)) throw Error('重复领会')
    for (const t of owned().filter((t) => t.cat === 8)) if (!validNote(t)) throw Error('心得不能替代')
    const a = owned().filter((t) => t.name === '逐格勾销')
    if (a.length >= 2 && canPractice(S.items.s0, a.map((v) => v.id).slice(0, 2), 1))
      throw Error('重复心得通过')
    if (
      !SeasonClock.seatError(hallTree(), 's0', '巧1') ||
      !SeasonClock.seatError(hallTree(), 's0', '识2')
    )
      throw Error('空位绕过相性或等级判断')
    if (SeasonClock.seatError(hallTree(), 's0', '识1')) throw Error('拒收合法技艺')
    // 扣除学艺所需的首份心得后，每系仍应有足够的固定心得到达各空位的最低等级。
    for (const attr of attrs) {
      const seats = SeasonClock.treeSeats.filter((s) => s.line === attr)
      const skills = owned().filter((t) => t.cat === 2 && t.attr === attr)
      if (skills.length !== seats.length) throw Error(attr + '系空位与技艺数不符')
      const available = owned().filter((t) => validNote(t) && t.attr === attr).length
      let required = 0
      for (const seat of seats)
        for (let lv = 1; lv < seat.need; lv++)
          required += levelNeeds(lv).filter((kind) => kind === '心得').length
      if (available < required) throw Error(attr + '系心得不足')
    }
    for (const r of rooms) {
      const parts = SeasonClock.nameBreak(r.skill)
      if (r.skill.length < 2 || parts.join('') !== r.skill || parts.some((line) => line.length > 4))
        throw Error('技艺名排版错误 ' + r.skill)
    }
    const unique = new Set(
      owned()
        .filter((t) => t.cat === 2)
        .map((t) => t.name),
    )
    const total = count(8)
    hallClock.advance(hallClock.remain(true))
    if (count(8) !== total) throw Error('心得消失')
    return { skills: count(2), unique: unique.size, plan, total }
  })
  console.log(result)
  assert.equal(result.unique, 25)
  assert.equal(result.skills, 25)
  await ev(() => {
    at(0)
    tab('技艺')
    const cards = document.querySelectorAll('#dock .tray[data-i="1"] .thing')
    if (cards.length !== 25) throw Error('技艺抽屉缺牌')
    for (const card of cards) {
      const box = card.getBoundingClientRect()
      const art = card.querySelector('svg').getBoundingClientRect()
      const label = card.querySelector('small')
      const text = document.createRange()
      text.selectNodeContents(label)
      const name = card.getAttribute('aria-label')
      const line = text.getBoundingClientRect()
      if (box.width !== 54 || box.height !== 78 || art.width !== 51 || art.height !== 56)
        throw Error('牌面尺寸变化 ' + name)
      if (label.innerText.replace(/\s/g, '') !== name || line.width > box.width ||
          line.bottom > box.bottom + 2 || line.top < art.bottom - 1)
        throw Error('题签越界 ' + name)
    }
  })

  await ev(() => {
    for (const i of [0, 1, 4, 9, 14, 18, 24]) finishStudy(i, false)
    openPractice('s0')
  })
  const levels = await ev(() => {
    const final = []
    for (let i = 1; i <= 3; i++) {
      const t = fetchItem('s0')
      if (i >= 2) openPractice(t.id)
      for (const [j, label] of active.slots.entries()) {
        const m = owned().find(
          (v) =>
            v.cat === (label === '回忆' ? 7 : 8) &&
            !active.put.includes(v.id) &&
            practiceSlot(v, j) === j,
        )
        if (!m) throw Error('找不到材料 ' + i + ' ' + j)
        place(m.id, j)
      }
      const ids = active.put.slice()
      if (!canPractice(t, ids, i)) throw Error('不匹配')
      final.push(ids.length)
      beginPractice()
      hallClock.advance(i * 60)
      if (t.lv !== i + 1) throw Error('未升级')
    }
    return final
  })
  assert.deepEqual(levels, [2, 3, 5])
  await ev(() => {
    tab('技艺')
    hallClock.wisdom('s0')
  })
  await click('[data-tree="识7"]')
  await click('[data-branch="0"]')
  await ev(() => hallClock.advance(181))
  assert(await ev(() => S.seats.s0 === '识7' && S.items.s0.lv === 4))
  await p.reload()
  assert(await ev(() => S.seats.s0 === '识7' && S.items.s0.lv === 4))
  console.log('all levels + save OK')
}

async function advanced(p, { click, ev }) {
  await click('#cs-pause')
  await ev(() => {
    S.open.push(24, 5, 20, 23)
    paint()
    at(24)
    inspect('b24')
  })
  assert(await p.locator('#sheet footer button.yes').isDisabled())
  await click('.slot[data-slot="1"]')
  await click('#dock [data-id="a0"]')
  assert(await p.locator('#sheet footer button.yes').isDisabled())
  await click('.slot[data-slot="2"]')
  await click('#dock [data-id="s0"]')
  await p.mouse.move(800, 650)
  await p.waitForTimeout(800)
  await click('#sheet footer button.yes')
  await ev(() => hallClock.advance(60))
  assert(
    await ev(
      () =>
        owned().filter((t) => t.cat === 8).length === 4 &&
        owned().some((v) => v.book === 24 && v.points === 3 && memoryLong(v)),
    ),
  )
  await click('#dock .tray[data-i="1"] .thing')
  await click('#sheetNote .note-actions button.yes')
  await ev(() => hallClock.advance(61))
  assert(await ev(() => S.items.s24.lv === 1))
  await ev(() => {
    study(24)
    hallClock.advance(60)
  })
  assert(
    await ev(
      () =>
        owned().filter((t) => t.cat === 8).length === 3 &&
        owned().filter((v) => v.book === 24).length === 1,
    ),
  )
  await ev(() => {
    at(5)
    hallClock.advance(hallClock.remain(false))
    tab('属性')
  })

  await click('#r5 [data-muse="5"]')
  await click('#dock [data-id="a0"]')
  await click('#sheet footer button.yes')
  await ev(() => hallClock.advance(45))
  assert(await ev(() => S.items.a0.tired && owned().some((v) => v.name === '灶膛余红')))
  await ev(() => {
    at(20)
    hallClock.advance(hallClock.remain(false))
    tab('属性')
  })
  await click('#r20 [data-muse="20"]')
  await click('#dock [data-id="a0"]')
  await click('#sheet footer button.yes')
  await ev(() => hallClock.advance(45))
  assert(await ev(() => S.items.a0.tired && owned().some((v) => v.name === '空台回鼓')))
  console.log('read 4, learn, reread, stove and drum OK')
}

async function tea(p, { click, ev }) {
  await click('#cs-pause')

  await ev(() => {
    goOut('town')
    shop(0)
    buy(0, 5)
    closeSheet()
    visitStall()
  })

  await p.getByText('沏一壶', { exact: true }).click()
  await click('#sheet [data-id="u1"]')
  await click('#sheet footer button.yes')
  assert(await ev(() => hallClock.c.job?.kind === 'tea' && !fetchItem('kettle') && !fetchItem('u1')))
  await click('#cs-job')
  await click('#cs-stop')

  await ev(() => {
    teaPanel(-1, fetchItem('u1'))
    startTea()
    hallClock.advance(60)
  })
  assert(await ev(() => fetchItem('kettle').brew.remaining === 3))
  await click('#dock [data-id="kettle"]')
  for (let i = 0; i < 3; i++) {
    if (i === 1) {
      await p.reload()
      assert.equal(await ev(() => S.items.kettle.brew.remaining), 2)
    }
    if (i > 0) await ev(() => inspect('kettle'))
    await p.getByText('倒入茶盏', { exact: true }).click()
    assert(
      await ev(
        () => S.items.cup.attr === '识' && S.items.cup.points === 1 && S.items.cup.food === '茶',
      ),
    )
    assert.equal(await ev(() => S.items.kettle.brew?.remaining || 0), 2 - i)
    await click('#dock [data-id="cup"]')
    await p.getByText(/喝掉一份/).click()
    await ev(() => hallClock.advance(21))
    assert(await ev(() => S.items.cup.name === '茶盏' && S.items.cup.attr === '和'))
  }

  assert.equal(await ev(() => owned().filter((t) => t.name === '舌根微苦').length), 3)
  await ev(() => {
    at(0)
    observe('seed4')
    hallClock.advance(32)
    observe('pen')
    hallClock.advance(32)
    observe('seed8')
    hallClock.advance(32)
    observe('food')
    hallClock.advance(25)
  })
  assert(
    await ev(() => fetchItem('seed4') && fetchItem('pen') && !fetchItem('seed8') && !fetchItem('food')),
  )
  await click('#r0 [data-muse="0"]')
  await click('#dock [data-id="a0"]')
  await click('#sheet footer button.yes')
  assert(await ev(() => hallClock.c.job.kind === 'muse' && !S.items.a0.tired))
  await ev(() => hallClock.advance(45))
  assert(await ev(() => S.items.a0.tired && owned().some((v) => v.name === '风穿窗棂')))
  console.log('muse, food, source tools, pigments OK')
}

async function permanentMemory(p, { click, ev }) {
  await click('#cs-pause')
  await click('#cs-wisdom')
  await click('[data-tree="听6"]')
  assert.equal(await p.locator('[data-branch]').count(), 0)
  await click('#sky-close')
  await click('#cs-book')
  await click('[data-prep="28"]')
  assert(await p.locator('#sideGo').isDisabled())
  await click('#readAid')
  await click('[data-id="2"]')
  await click('#sideGo')
  await ev(() => runningClock.advance(61))
  assert(await ev(() => extraRead && [29, 30, 31, 32].every((v) => !used.includes(v))))
  await ev(() => runningClock.advance(runningClock.remain(true)))
  assert(await ev(() => used.includes(32) && [29, 30, 31].every((v) => !used.includes(v))))
  await click('#cs-book')
  await click('[data-prep="28"]')
  await click('#sideGo')
  await ev(() => runningClock.advance(61))
  await click('#desk')
  await p.getByRole('tab', { name: '心得', exact: true }).click()
  for (const n of [4, 5, 29, 30, 31]) await click('#dock [data-id="' + n + '"]')

  await click('#finish')
  await ev(() => runningClock.advance(181))
  assert(await ev(() => learned && [4, 5, 29, 30, 31].every((v) => used.includes(v))))
  console.log('mock 3rd book, lesson substitution OK')
}

async function illustrations(p, { go, ev }) {
  await go('牌谱.html')
  const index = await ev(() => {
    // 排除文字、底纸、相性印与颜色。仅换色、换数字、换名称的主图会判重。
    const seen = new Map()
    const count = kinds.map(() => 0)
    for (const t of cards) {
      count[t.cat]++
      let mark
      if (t.cat === 0) mark = face(t.person)
      else if (t.cat === 3) mark = cardPrint.covers[t.name]
      else if ([4, 5, 6].includes(t.cat)) {
        mark = itemPicture(t)
        if (mark === object('未收录')) throw Error('使用默认物件图 ' + t.name)
      } else mark = cardPrint.sets[t.cat]?.[t.name]
      if (!mark || !art(t, true).includes(mark)) throw Error('没有显示专属图案 ' + t.name)
      const shape = mark.replace(/(stroke|fill)="[^"]*"/g, '')
      if (seen.has(shape)) throw Error('主图重复 ' + t.name + ' / ' + seen.get(shape))
      seen.set(shape, t.name)
    }
    return count
  })
  assert.deepEqual(index, [5, 4, 25, 25, 40, 15, 6, 89, 46])
  for (const [i, n] of index.entries()) {
    await p.locator('nav button[value="' + i + '"]').click()
    assert.equal(await p.locator('#gallery figure svg').count(), n)
  }
  await p.getByRole('searchbox').fill('听雨轩')
  assert(await p.locator('#gallery').innerText().then((s) => s.includes('听雨辨律法')))
  await p.goto(local('美术设定/卡面与信息框/试阅.html'))
  const sample = await ev(() => {
    const all = [...cards, { ...cards[26], name: '听泉术', aspect: '脉1' }]
    return new Set(all.map((v) =>
      art(v).replace(/<text.*?<\/text>/g, '').replace(/#[\da-f]{6}/gi, '')
    )).size
  })
  assert.equal(sample, 34)
  console.log('牌谱九类主图去重、按出处查找、听雨轩两种开枝通过')
}

async function dragObjects(p, { click, ev }) {
  const lamp = '#r0 [data-id="o0"]'
  const drawer = '#dock .tray[data-i="2"]'
  const target = '#studyDrop'
  const center = async (selector) => {
    const rect = await p.locator(selector).first().boundingBox()
    assert(rect, selector)
    return [rect.x + rect.width / 2, rect.y + rect.height / 2]
  }
  async function pick(selector) {
    const [x,y] = await center(selector)
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + 16, y + 9, { steps: 2 })
  }
  async function drop(selector) {
    const [x,y] = await center(selector)
    await p.mouse.move(x, y, { steps: 5 })
    await p.mouse.up()
  }
  await click('#cs-pause')
  await ev(() => at(0))
  await click(lamp)
  assert(await ev(() => veil.hidden && !sheetNote.hidden && pinnedId === 'o0' && !hallClock.busy()))
  assert.equal(await p.locator('#sheetNote .note-actions').count(), 0)
  assert.equal(await p.locator(target).isVisible(), false)
  await p.locator('#sheetNote [data-mark="识"]').hover()
  assert(await p.locator('#sheetNote .paper-sub').isVisible())
  await p.keyboard.press('Escape')
  assert(await ev(() => sheetNote.hidden && focusMode === 'room'))
  const old = await ev(() => S.items.o0.loc)
  await pick(lamp)
  assert(await p.locator(target).isVisible())
  await p.mouse.move(90, 198)
  await p.mouse.up()
  assert.deepEqual(await ev(() => S.items.o0.loc), old)
  assert(await ev(() => !hallClock.busy() && studyDrop.hidden))
  await pick(lamp)
  await drop(drawer)
  assert(await ev(() => !S.items.o0.loc && S.filters[2] === '器物' && !hallClock.busy()))
  await pick('#dock [data-id="o0"]')
  await drop(target)
  assert(await ev(() => hallClock.c.job?.kind === 'look' && studyDrop.hidden))
  await ev(() => hallClock.advance(44))
  assert(await ev(() => !S.seen.includes(0)))
  await ev(() => hallClock.advance(1))
  assert(await ev(() => S.seen.includes(0) && hasMemory('窗影') && !S.items.o0.loc))
  await click('#r0 [data-id="b0"]')
  assert.equal(await p.locator('#sheet').getByText(/收入抽屉|收进随身/).count(), 0)
  await pick('#sheet [data-from="folio"]')
  await drop(drawer)
  assert(await ev(() => veil.hidden && !S.items.b0.loc && S.filters[2] === '书卷'))
  await ev(() => enter(1))
  assert(await ev(() => veil.classList.contains('paper') && getComputedStyle(veil).backdropFilter === 'none'))
  await pick('#dock [data-id="p0"]')
  await drop('#sheet .slot[data-slot="0"]')
  assert(await ev(() => active.put[0] === 'p0'))
  await ev(() => { closeSheet(); goOut('town'); shop(0) })
  assert(await ev(() => sheet.classList.contains('paper-window') && getComputedStyle(veil).backdropFilter === 'none'))
  console.log('物件固定在右上、拖到空处复位、收纳、观物计时、书卷拖回、开门放牌和店铺通过')
}

async function main() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  try {
    await run(browser, true, dragObjects)
    await run(browser, true, illustrations)
    await run(browser, true, hall)
    await run(browser, true, tavern)
    await run(browser, false, mock)
    await run(browser, false, rest)
    await run(browser, true, curriculum)
    await run(browser, true, advanced)
    await run(browser, true, tea)
    await run(browser, false, permanentMemory)
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
