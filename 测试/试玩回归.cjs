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
  const go = async (file = '入堡.html') => {
    await page.goto(local('万寿堡切面/' + file))
    if(test!==origins && await page.locator('#register[open]').count()){
      await Promise.all([page.waitForEvent('load'),page.click('#quick-start')])
    }
  }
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
    place('p0')
    resolveTable()
  })
  assert(await ev(() => hallClock.c.job.kind === 'work' && !fetchItem('seed0') && !workRecipe(23, 0)))
  await click('#cs-job')
  await click('#cs-stop')
  assert(await ev(() => fetchItem('seed0') && !hallClock.busy()))
  await ev(() => {
    // 0.08 + 16 + 164 比 0.08 + 180 略小，读档后仍应准时结算。
    hallClock.c.t = 0.08
    visitStall()
    place('seed0')
    place('p0')
    resolveTable()
    hallClock.advance(16)
    save()
  })
  await p.reload()
  assert(await ev(() => hallClock.c.job?.kind === 'work' && S.items.a0.tired))
  await ev(() => hallClock.advance(164))
  assert(await ev(() => owned().some((v) => v.name === '白粥') && !fetchItem('seed0')))
  await ev(() => {
    at(0)
    study(0, true)
    hallClock.advance(180)
    add(7, '松脂香', { attr: '巧' })
    add(7, '镜中昨日', {score:'影2识1',long:true})
    tab('回忆')
    hallClock.advance(hallClock.remain(false))
  })
  assert.equal(await p.locator('.dawn-place').count(), 3)
  assert(await ev(() => !S.items.a0.tired && !hasMemory('窗影') && hasMemory('镜中昨日')))
  await ev(() => {
    const memory = owned().find((t) => t.name === '镜中昨日').id
    if (!coverBranch('s0','巧火1') || !S.covered.s0 || !fetchItem(memory)) throw Error('未正确扣牌')
    if (revealBranch('s0','巧火2') || !revealBranch('s0','巧火1')) throw Error('揭牌位置不正确')
    if (coverBranch('s0','巧火2') || revealBranch('s0','巧火1') || !fetchItem(memory)) throw Error('重复落印或消耗了回忆')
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
    hallClock.advance(180)
    hallClock.advance(hallClock.remain(true))
  })
  assert(await ev(() => !owned().some((t) => t.cat === 7)))
  await ev(()=>{
    const old=worldSnapshot()
    delete old.version;delete old.time;delete old.seats
    old.items.s0.name='清点'
    old.town.day=17
    localStorage.setItem(oldStore('keeper'),JSON.stringify(old))
    localStorage.removeItem(STORE)
    copyOldSave('keeper')
    // 换页时仍在运行的本局会再存一次。下次装载前才挂入刚转换的快照。
    sessionStorage.setItem('test-old',localStorage.getItem(STORE))
  })
  await p.addInitScript(()=>{
    const raw=sessionStorage.getItem('test-old')
    if(raw){localStorage.setItem('wanshou-courtyard-16',raw);sessionStorage.removeItem('test-old')}
  })
  await p.reload()
  assert(await ev(() => S.town.day === 17 && S.time.t >= 1440 * 16 && S.spent.s0 === '巧'))
  await click('#cs-wisdom')
  assert.equal(await p.locator('[data-tree]').count(), 16)
  await click('[data-tree="巧火1"]')
  assert((await p.locator('#sky-hint h3').innerText()).includes('盘点法'))
  assert.equal(await p.locator('[data-tree="巧火1"] .face-up').count(),1)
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
  assert(await ev(()=>!active.put[1]))
  await p.dragAndDrop('#dock [data-id="a0"]','#sheet [data-slot="1"]')
  await click('#sheet footer button.yes')
  assert(await ev(() => hallClock.c.job?.helper === 'a0' && !S.items.a0.tired))
  await ev(() => hallClock.advance(210))
  assert(await ev(() => S.items.a0.tired))
  assert.equal(await p.locator('.card-burn').count(), 0)
  const cash = await ev(() => townState().cash)
  await ev(() => goOut('town'))
  await click('.site.wine')
  await p.dragAndDrop('.paper-tools .thing','#sheet [data-slot="0"]')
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
    // 全目录覆盖直接结算，首尾用带时钟的学习任务。另在十六相试玩.cjs 验证同一次开局的整树用量。
    const render=[paint,tab,tone,hiss]
    paint=tab=tone=hiss=()=>{}
    S.seals=[0,1,2]
    S.open = rooms.map((r) => r.id)
    study(24)
    if (hallClock.busy()) throw Error('绕过读书门槛')
    const ids = rooms.map((r) => r.id)
    const count = (cat) => owned().filter((t) => t.cat === cat).length
    const plan = []
    for (const i of ids) {
      const n = count(8),
        q = bookPlan(i)
      if (q.rank > 8 || q.rank < 1 || q.pages.length>4 || q.pages.some(p=>![...rooms[p.lesson].pair].some(a=>rooms[i].pair.includes(a))))
        throw Error('奖励配置错误 ' + i)
      finishStudy(i, false)
      if (count(8) - n !== q.pages.length) throw Error('心得数错误 ' + i)
      finishStudy(i, false)
      if (count(8) - n !== q.pages.length || owned().filter((t) => t.book === i).length !== 1)
        throw Error('重读错误 ' + i)
      plan.push(q.rank)
    }
    for (const i of ids.slice(1)) {
      const page = owned().find((t) => t.cat === 8 && t.lesson === i)
      if(i===1||i===160){
        if(!learnNote(page.id))throw Error('未能领会 '+i)
        hallClock.advance(PLAN.learn)
      }else finishLearning({page:page.id,lesson:i})
    }
    const extra = owned().find((t) => t.cat === 8)
    if (learnNote(extra.id)) throw Error('重复领会')
    for (const t of owned().filter((t) => t.cat === 8)) if (!validNote(t)) throw Error('心得不能替代')
    const a = owned().filter((t) => t.name === '逐格勾销')
    if (a.length >= 2 && canPractice(S.items.s0, a.map((v) => v.id).slice(0, 2), 1))
      throw Error('重复心得通过')
    if (
      !SeasonClock.seatError(hallTree(), 's0', '听脉1') ||
      !SeasonClock.seatError(hallTree(), 's0', '识名2')
    )
      throw Error('空位绕过相性或等级判断')
    if (SeasonClock.seatError(hallTree(), 's0', '识名1')) throw Error('拒收合法技艺')
    // 扣除学艺所需的首份心得后，每系仍应有足够的固定心得到达各空位的最低等级。
    for (const attr of attrs) {
      const seats = SeasonClock.treeSeats.filter((s) => s.line.includes(attr))
      const skills = owned().filter((t) => t.cat === 2 && basePower(t,attr))
      if (seats.length!==8||skills.length<8) throw Error(attr + '系空位与技艺数不足')
      const available=owned().filter(t=>validNote(t)&&basePower(t,attr)).length
      if(available<levelNeeds(7).filter(k=>k==='心得').length)throw Error(attr+'系心得不足')
    }
    ;[paint,tab,tone,hiss]=render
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
  assert.equal(result.unique, 161)
  assert.equal(result.skills, 161)
  await ev(() => {
    at(0)
    tab('技艺')
    const cards = document.querySelectorAll('#dock .tray[data-i="1"] .thing')
    if (cards.length !== 161) throw Error('技艺抽屉缺牌')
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
    hallClock.c.t=Math.ceil(hallClock.c.t/1440)*1440
    for(const i of [0,1,4,9,14,18,24,byCode.B02.id,byCode.B09.id,byCode.B10.id,byCode.B12.id,byCode.C03.id,byCode.C06.id])finishStudy(i,false)
    openPractice('s0')
  })
  const levels = await ev(() => {
    const final = []
    for (let i = 1; i <= 3; i++) {
      const t = fetchItem('s0')
      if (i >= 2) {
        for(const code of ['B01','B02','B05'])finishStudy(byCode[code].id,false)
        openPractice(t.id)
      }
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
      hallClock.advance([300, 420, 540][i - 1])
      if (t.lv !== i + 1) throw Error('未升级')
    }
    return final
  })
  assert.deepEqual(levels, [2, 3, 5])
  await ev(() => {
    tab('技艺')
    hallClock.wisdom('s0')
  })
  await click('[data-tree="识名4"]')
  assert.equal(await p.locator('#sky-flip').count(),0)
  await p.dragAndDrop('#dock [data-id="s0"]','[data-tree="识名4"]')
  await click('#sky-flip')
  await click('[data-tree="识名4"]')
  assert(await ev(() => S.seats.s0 === '识名4' && S.items.s0.lv === 4))
  await p.reload()
  assert(await ev(() => S.seats.s0 === '识名4' && S.items.s0.lv === 4))
  console.log('all levels + save OK')
}

async function advanced(p, { click, ev }) {
  await click('#cs-pause')
  await ev(() => {
    S.open.push(byCode.F02.id, 5, 20, 23)
    paint()
    at(byCode.F02.id)
    inspect('b'+byCode.F02.id)
  })
  assert(await p.locator('#sheet footer button.yes').isDisabled())
  await click('.slot[data-slot="1"]')
  await click('#dock [data-id="a0"]')
  assert(await ev(()=>!active.put[1]))
  await p.dragAndDrop('#dock [data-id="a0"]','#sheet [data-slot="1"]')
  assert(await p.locator('#sheet footer button.yes').isDisabled())
  await click('.slot[data-slot="2"]')
  await p.dragAndDrop('#dock [data-id="s0"]','#sheet [data-slot="2"]')
  await p.mouse.move(800, 650)
  await p.waitForTimeout(800)
  await click('#sheet footer button.yes')
  await ev(() => hallClock.advance(360))
  assert(
    await ev(
      () =>
        owned().filter((t) => t.cat === 8).length === 4 &&
        owned().some((v) => v.book === byCode.F02.id && v.points === 3 && memoryLong(v)),
    ),
  )
  await click('#dock .tray[data-i="1"] .thing')
  await click('#sheetNote .note-actions button.yes')
  await ev(() => hallClock.advance(180))
  assert(await ev(() => S.items['s'+byCode.F02.id].lv === 1))
  await ev(() => {
    study(byCode.F02.id)
    hallClock.advance(120)
  })
  assert(
    await ev(
      () =>
        owned().filter((t) => t.cat === 8).length === 3 &&
        owned().filter((v) => v.book === byCode.F02.id).length === 1,
    ),
  )
  await ev(() => {
    S.items.cook=indexCard({id:'cook',cat:1,name:'相安',attr:'和'})
    S.items.music=indexCard({id:'music',cat:1,name:'辨音',attr:'听'})
    at(5)
    hallClock.advance(hallClock.remain(false))
    tab('属性')
  })

  await click('#r5 [data-muse="5"]')
  assert(await ev(()=>slotFor(S.items.a0)===-1))
  await p.dragAndDrop('#dock [data-id="cook"]','#sheet [data-slot="0"]')
  await click('#sheet footer button.yes')
  await ev(() => hallClock.advance(120))
  assert(await ev(() => S.items.cook.tired && owned().some((v) => v.name === '碗口两短一长')))
  await ev(() => {
    at(20)
    hallClock.advance(hallClock.remain(false))
    tab('属性')
  })
  await click('#r20 [data-muse="20"]')
  await p.dragAndDrop('#dock [data-id="music"]','#sheet [data-slot="0"]')
  await click('#sheet footer button.yes')
  await ev(() => hallClock.advance(120))
  assert(await ev(() => S.items.music.tired && owned().some((v) => v.name === '帘后叫好')))
  console.log('read 4, learn, reread, stove and drum OK')
}

async function tea(p, { click, ev }) {
  await click('#cs-pause')

  await ev(() => {
    goOut('town')
    shop(0)
    buy(0,village[0][8].findIndex(x=>x[0]==='茶饼'))
    closeSheet()
    visitStall()
  })

  await p.getByText('沏一壶', { exact: true }).click()
  await p.dragAndDrop('#sheet [data-id="u1"]','#sheet [data-slot="0"]')
  await p.dragAndDrop('#sheet [data-id="p0"]','#sheet [data-slot="1"]')
  await click('#sheet footer button.yes')
  assert(await ev(() => hallClock.c.job?.kind === 'tea' && !fetchItem('kettle') && !fetchItem('u1')))
  await click('#cs-job')
  await click('#cs-stop')

  await ev(() => {
    teaPanel(-1, fetchItem('u1'))
    place('p0');startTea()
    hallClock.advance(120)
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
    await ev(() => hallClock.advance(60))
    assert(await ev(() => S.items.cup.name === '茶盏' && S.items.cup.attr === '和'))
  }

  assert.equal(await ev(() => owned().filter((t) => t.name === '舌根微苦').length), 3)
  await ev(() => {
    at(0)
    observe('seed4')
    hallClock.advance(120)
    observe('pen')
    hallClock.advance(120)
    observe('seed8')
    hallClock.advance(120)
    observe('lunch')
    hallClock.advance(60)
  })
  assert(
    await ev(() => fetchItem('seed4') && fetchItem('pen') && !fetchItem('seed8') && !fetchItem('lunch')),
  )
  await click('#r0 [data-muse="0"]')
  await p.dragAndDrop('#dock [data-id="a0"]','#sheet [data-slot="0"]')
  await click('#sheet footer button.yes')
  assert(await ev(() => hallClock.c.job.kind === 'muse' && !S.items.a0.tired))
  await ev(() => hallClock.advance(120))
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
      else if (t.cat === 3) mark = cardPrint.covers[t.name]||group(0,0,.75,itemPicture({name:rooms[t.source].artifact,cat:4,source:t.source}))
      else if ([4, 5, 6].includes(t.cat)) {
        mark = itemPicture(t)
        if (mark === object('未收录')) throw Error('使用默认物件图 ' + t.name)
      } else mark = cardPrint.sets[t.cat]?.[t.name]||carver.card(t)||cardPrint.sets[1][t.attr]
      if (!mark || !art(t, true).includes(mark)) throw Error('没有显示专属图案 ' + t.name)
      const shape = mark.replace(/<text.*?<\/text>/g,'').replace(/(stroke|fill)="[^"]*"/g, '').replace(/#[\da-f]{6}/ig,'')
      if (seen.has(shape)) throw Error('主图重复 ' + t.name + ' / ' + seen.get(shape))
      seen.set(shape, t.name)
    }
    return count
  })
  assert.deepEqual(index, [13, 16, 161, 161, 777, 353, 35, 658, 318])
  for (const [i, n] of index.entries()) {
    await p.locator('nav button[value="' + i + '"]').click()
    assert.equal(await p.locator('#gallery figure>svg').count(), n)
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
  await ev(() => hallClock.advance(179))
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

async function memoryAndTree(p, { click, ev }) {
  await click('#cs-pause')
  await ev(() => { at(0); finishStudy(0, false); tab('回忆') })
  const mem = '#dock [data-family="一日"]'
  const actor = '#dock [data-id="p0"]'
  const mark=p.locator(mem+' [data-aspect="识"]')
  assert.equal(await mark.getAttribute('aria-label'),'识 1')
  assert.equal((await mark.textContent()).trim(),'')
  assert(await ev(()=>noteFor(owned().find(t=>t.name==='清册背面')).marks.includes('识 1')))
  await p.dragAndDrop(mem, actor)
  assert(await ev(() => !hasMemory('清册背面') && scorePerson(S.items.p0,'识') === 3))
  await ev(() => { finishStudy(0, true); tab('回忆') })
  const long = '#dock [data-family="一日"]'
  await p.dragAndDrop(long, actor)
  assert(await ev(() => hasMemory('窗影') && scorePerson(S.items.p0,'识') === 3))
  await p.dragAndDrop(long, '#r0 [data-id="pen"]')
  assert(await ev(() => !hasMemory('窗影') && itemScore(S.items.pen,'识') === 2))
  await p.reload()
  assert.deepEqual(await ev(() => tally(rooms[1],true,['p0',null,null,'pen']).nums), [3,0,0,2])
  await ev(() => {
    S.open.push(1);invite(1); at(0);finishStudy(0,false);tab('人物');tab('回忆')
  })
  await p.dragAndDrop(mem, '#dock [data-id="p1"]')
  assert(await ev(() => scorePerson(S.items.p1,'识') === 5))
  await ev(() => { hallClock.rate(12); nextDay() })
  assert(await ev(() => hallClock.c.speed === 1 && !hallClock.c.paused &&
    scorePerson(S.items.p0,'识') === 2 && !S.items.p1 && !S.players.includes(1) && itemScore(S.items.pen,'识') === 1))
  assert.equal(await p.getAttribute('#cs-speeds [data-rate="1"]','aria-pressed'),'true')
  await ev(() => { hallClock.rate(4); hallClock.rate(0); hallClock.advance(hallClock.remain(false)) })
  assert(await ev(() => hallClock.c.speed === 1 && hallClock.c.paused))
  await ev(() => {
    S.items.kettle.brew = { name:'粗茶', attr:'识', points:1, memory:'舌根微苦', remaining:2 }
    pourAtCup(S.items.kettle,S.items.cup)
    setPlace(S.items.cup,[0,3,44])
    inspect('cup')
  })
  assert.equal(await p.locator('#r0 [data-id="cup"] text').count(),0)
  assert.equal(await p.locator('#sheetNote [data-mark="识"]').innerText(),'1')
  await ev(() => { dismissItem(); useFurniture(0) })
  await p.hover('#sheet [data-slot="0"]')
  assert(await ev(() => ['#dock','#sheet'].every(s => {
    const card = document.querySelector(s+' [data-id="a0"].fits-here')
    return card && getComputedStyle(card).animationName === 'compatible'
  })))
  await p.mouse.move(20,25)
  assert.equal(await p.locator('.fits-here').count(),0)
  await ev(() => { closeSheet(); finishStudy(0,false); tab('回忆') })
  await click('#cs-wisdom')
  await p.waitForSelector('.tree-ink',{state:'detached'})
  assert.equal(await p.locator('.sky-node.vacant').count(),16)
  const skill = '#dock [data-id="s0"]', slot = '[data-tree="识名1"]'
  await p.hover('[data-tree="识名2"]')
  assert.equal(await p.locator(skill+'.fits-here').count(),0)
  await p.hover(slot)
  assert.equal(await p.locator(skill+'.fits-here').count(),1)
  await p.dragAndDrop(skill,'[data-tree="影梦1"]')
  assert.equal(await p.locator('.staged').count(),0)
  await p.dragAndDrop(skill,slot)
  assert.equal(await p.locator(slot+' .staged').count(),1)
  const memories=await ev(()=>owned().filter(t=>asMemory(t)).map(t=>t.id))
  await click('#sky-flip')
  assert(await ev(()=>S.covered.s0 && !hallClock.busy() && owned().filter(t=>t.cat===1).length===1))
  await click(slot)
  assert.deepEqual(await ev(()=>owned().filter(t=>asMemory(t)).map(t=>t.id)),memories)
  assert(await ev(() => S.seats.s0 === '识名1' && owned().some(t => t.cat===1 && t.teacher==='s0' && t.attr==='识')))
  await p.emulateMedia({reducedMotion:'reduce'})
  await click('#sky-close')
  await click('#cs-wisdom')
  assert.equal(await p.locator('.tree-ink').count(),0)
  assert.equal(await p.locator('.sky-node.vacant').count(),15)
  await p.hover(slot)
  assert.equal(await p.locator(skill+'.fits-here').count(),0)
  console.log('回忆强化、换日复原、茶盏立绘、槽位高光、智慧树拖放与落印通过')
}

async function wildSearch(p, { click, ev }) {
  await click('#cs-pause')
  await ev(() => {
    goOut('wild')
    hallClock.c.t=0 // 从卯时出发，三趟共用 18 小时，再给酒馆留一小时
    townState().visits = [2] // 旧存档的每日记录不再限次
    trail(1)
    place('p0')
    place('a0')
    place('s0')
    place('pen')
    explore()
  })
  assert(await ev(() => active.put.join() === 'p0,,,' && !S.items.a0.tired && !townState().finds.length))
  await ev(() => trail(2))
  const search = '#sheet footer button.yes'
  const put = async (id, slot) => p.dragAndDrop('#sheet .paper-tools [data-id="'+id+'"]','#sheet [data-slot="'+slot+'"]')
  await put('p0',0)
  await put('a0',1)
  assert(await p.locator(search).isDisabled())
  await put('s0',2)
  assert(await p.locator(search).isEnabled())
  await click(search)
  assert(await ev(() => hallClock.c.job.minutes===360 && !S.items.a0.tired && !townState().finds.length))
  assert(await p.locator('#cs-job').isVisible())
  await ev(() => { hallClock.advance(359); save() })
  await p.reload()
  assert(await ev(() => Math.abs(hallClock.c.job.end-hallClock.c.t-1)<1e-8 && !townState().finds.length))
  await ev(() => {
    goOut('wild')
    trail(2)
    if(['p0','s0','a0'].some(id=>slotFor(S.items[id])!==-1))throw Error('重复投入')
    hallClock.advance(1)
  })
  assert(await ev(() => S.items.a0.tired && !S.items.s0.tired && townState().finds.length === 2))
  assert(await p.locator(search).isDisabled())
  await ev(() => { place('a0'); explore(); tavern(); place('a0'); tavernStart(); hallClock.advance(60); goOut('wild'); trail(2) })
  assert(await ev(() => !S.items.a0.tired && townState().finds.length === 2 && townState().day===1))
  await ev(() => { place('p0');place('a0');place('s0');place('pen');explore() })
  assert(await ev(() => hallClock.c.job.reserved.length===4 && !owned().includes(S.items.pen) &&
    SeasonClock.seatError(hallTree(),'s0','识名1').includes('手头')))
  await ev(() => { at(0); table(1,true) })
  assert(await ev(() => ['p0','s0','a0','pen'].every(id=>slotFor(S.items[id])===-1)))
  await click('#cs-job')
  await click('#cs-stop')
  assert(await ev(() => owned().includes(S.items.pen) && !S.items.a0.tired && townState().finds.length===2))
  await ev(() => {
    closeSheet(); goOut('wild'); trail(2)
    for (const id of ['p0','a0','s0','pen']) place(id)
    explore(); hallClock.advance(360)
  })
  assert(await ev(() => S.items.a0.tired && S.items.pen && townState().finds.length === 5 &&
    new Set(townState().finds.map(t=>t.serial)).size === 5 && townState().finds.some(t=>t.name==='残拓')))
  await ev(() => {
    const id=add(1,'识',{attr:'识'})
    for(const card of ['p0',id,'s0','pen'])place(card)
    explore();hallClock.advance(360)
  })
  assert(await ev(() => townState().day===1 && townState().finds.length===8 && owned().filter(t=>t.tired).length===2))
  await p.reload()
  await ev(() => { goOut('wild'); trail(2) })
  await click('#sheet .trip-finds .merch')
  assert.equal(await ev(() => townState().finds.length),7)
  await click('#sheet .trip-finds button.yes')
  assert(await ev(() => !townState().finds.length && owned().filter(t=>t.name==='残拓').length===2))
  console.log('野外必需牌、同相工具、疲劳、酒馆后同日再搜、换牌再搜及地面留物通过')
}

async function liveClock(p, { click, ev }) {
  await click('#cs-pause')
  await p.setViewportSize({ width: 968, height: 638 })
  await ev(() => { at(0); table(1,true) })
  const now=()=>ev(()=>hallClock.c.t)
  const before=await now()
  await click('#sheet [data-from="pool"][data-id="p0"]')
  await p.waitForTimeout(820)
  assert.equal(await p.textContent('#sheetNote h3'),'看守人')
  assert(await ev(()=>sheet.getBoundingClientRect().right < sheetNote.getBoundingClientRect().left))
  assert.equal(await now(),before)
  await click('#cs-pause')
  await click('#sheet [data-slot="2"]')
  await click('#dock [data-id="a0"]')
  await p.mouse.move(50,80)
  await p.waitForTimeout(850)
  assert.equal(await p.textContent('#sheetNote h3'),'过目')
  assert((await now())>before)
  await ev(()=>{ closeSheet(); goOut('town'); visitStall(); place('seed0'); place('p0') })
  const waitForTick=async()=>{
    const start=await now()
    await p.waitForFunction(t=>hallClock.c.t>t,start)
  }
  await waitForTick()
  await click('#sheet footer button.yes')
  assert.equal(await ev(()=>hallClock.c.job.minutes),180)
  await ev(()=>{ at(0); table(1,true); place('p0') })
  assert(await ev(()=>!active.put[0]&&away(S.items.p0)))
  await waitForTick()
  await ev(()=>{ hallClock.rate(0); hallClock.advance(hallClock.c.job.end-hallClock.c.t) })
  assert(await ev(()=>!veil.hidden && active.kind==='door' && !active.put[0] && slotFor(S.items.p0)===0 &&
    owned().some(t=>t.name==='白粥')))
  await ev(()=>{ closeSheet(); hallClock.rate(4) })
  for(const [selector, back] of [['#cs-menu','#cs-x'],['#cs-dial','#cs-x'],['#cs-wisdom','#sky-close']]){
    await click(selector)
    await waitForTick()
    await click(back)
  }
  await click('#cs-pause')
  await ev(()=>{
    storySchedule.push({id:'arrival',day:2,title:'试访',visitor:1},{id:'later',day:4,title:'试信'})
    window.recorded=[]
    addEventListener('hall-story',e=>recorded.push(e.detail.id))
    inspect('b0')
    place(add(7,'临时一页',{attr:'识',points:1}))
    hallClock.advance(hallClock.remain(false))
  })
  assert(await ev(()=>active.kind==='read' && !active.put[3] && !hasMemory('临时一页') &&
    hallClock.c.paused && hallClock.c.speed===1 && townState().met.includes(1)))
  await ev(()=>{
    closeSheet()
    hallClock.advance(hallClock.remain(true))
    storyDay(4)
    hallClock.calendar()
  })
  assert.deepEqual(await ev(()=>window.recorded),['arrival','later'])
  assert.match(await p.innerText('#cs-body'),/试访/)
  await p.reload()
  assert.deepEqual(await ev(()=>S.journal.map(note=>note.id)),['arrival','bus-third-day','later'])
  console.log('点牌说明、窄屏、开窗计时、手动暂停、跨日清槽和按天触发来客通过')
}

async function overnightTrip(p, { click, ev }) {
  await click('#cs-pause')
  await ev(()=>{
    hallClock.advance(hallClock.remain(false)-100)
    goOut('wild');trail(2)
    for (const id of ['p0','a0','s0','pen']) place(id)
    explore();trail(2)
  })
  assert.equal(await p.locator('.trip-slots .still-card').count(),4)
  await ev(()=>hallClock.advance(100))
  assert(await ev(()=>townState().day===2 && !townState().finds.length &&
    !S.items.a0.tired && hallClock.c.job.reserved.every(id=>away(S.items[id]))))
  assert.equal(await p.locator('#r0 [data-id="pen"]').count(),0)
  await click('#cs-job')
  await click('#cs-panel-pause')
  const left=await p.innerText('#cs-remaining')
  await p.waitForFunction(s=>document.getElementById('cs-remaining').textContent!==s,left)
  await click('#cs-panel-pause')
  await ev(()=>hallClock.advance(hallClock.c.job.end-hallClock.c.t))
  assert(await ev(()=>$('cs-cover').hidden && S.items.a0.tired && townState().finds.length===3 &&
    !owned().some(t=>t.name==='残拓') && !away(S.items.p0)))
  assert.equal(await p.locator('#r0 [data-id="pen"]').count(),1)
  assert(await p.locator('.trip-finds').isVisible())
  await ev(()=>{ closeSheet(); hallClock.advance(hallClock.remain(false)) })
  assert(await ev(()=>!S.items.a0.tired && townState().finds.length===3))
  console.log('搜寻跨卯时、随队工具复位、事务面板实时时间、返回后疲劳及待拾物保留通过')
}

async function treeTurns(p, {click,ev}) {
  await click('#cs-pause')
  const time=await ev(()=>hallClock.c.t)
  await p.setViewportSize({width:1066,height:745})
  const slot='[data-tree="识名1"]', skill='#dock [data-id="s0"]'
  const waitForTree=async()=>p.waitForSelector('.tree-ink',{state:'detached'})
  await click('#cs-wisdom')
  await p.waitForSelector('#longSky .tree-ink')
  await waitForTree()
  assert.equal(await p.locator('#sky-flip').count(),0)
  assert.equal(await ev(()=>owned().filter(t=>asMemory(t)).length),0)
  assert(await ev(()=>noteFor(S.items.s0).marks.includes('未开枝')))
  await click(slot)
  await p.mouse.move(22,400)
  assert.equal(await p.locator('.staged,#sky-flip').count(),0)
  assert.equal(await p.locator(skill).evaluate(e=>getComputedStyle(e).animationName),'compatible')
  await click('#sky-hint [data-candidate="s0"]')
  assert.equal(await p.locator(slot+' .sky-border').evaluate(e=>getComputedStyle(e).animationName),'slot-breathe')
  await click(skill)
  await click(slot)
  assert.equal(await p.locator('.staged,#sky-flip').count(),0)
  await click('[data-tree="识名2"]')
  assert.equal(await p.locator('#dock .fits-here').count(),0)
  assert(await ev(()=>!S.seats.s0&&!S.spent.s0&&!S.covered.s0))
  await p.dragAndDrop(skill,'[data-tree="识名2"]')
  assert.equal(await p.locator('#sky-flip').count(),0)
  await p.dragAndDrop(skill,slot)
  const aligned=async()=>{
    const b=await p.locator('#sky-flip').boundingBox()
    const s=await p.locator(slot+' .sky-border').boundingBox()
    assert(Math.abs(b.x+b.width/2-s.x-s.width/2)<2 && b.y>=s.y+s.height && b.y-s.y-s.height<8)
  }
  await aligned()
  await click('[data-zoom="in"]')
  await aligned()
  await click('#sky-flip')
  assert.equal(await p.locator('#sky-flip').count(),0)
  assert.equal(await p.locator(slot+' .face-down').count(),1)
  assert.match(await p.getAttribute(skill,'data-family'),/已落印/)
  assert.equal(await p.locator(skill).evaluate(e=>getComputedStyle(e,'::after').content),'none')
  assert(await ev(()=>noteFor(S.items.s0).marks.includes('已开枝')))
  assert(await ev(()=>!hallClock.busy() && S.covered.s0 && owned().filter(t=>t.cat===1).length===1))
  await click('#sky-close')
  await p.waitForSelector('#longSky.tree-leaving .tree-ink')
  await p.waitForSelector('#longSky',{state:'detached'})
  await p.reload()
  await click('#cs-wisdom')
  await waitForTree()
  await click(slot)
  assert.equal(await p.locator(slot+' .face-up').count(),1)
  assert.match(await p.innerText('#sky-hint h2'),/过目/)
  assert.equal(await p.locator('#dock .tray[data-i="0"] .thing').count(),2)
  await click(slot)
  await p.dragAndDrop(skill,'[data-tree="识名2"]')
  assert(await ev(()=>!S.covered.s0 && !hallClock.busy() && owned().filter(t=>t.cat===1).length===2 &&
    owned().filter(t=>t.id==='s0').length===1))
  assert.equal(await ev(()=>hallClock.c.t),time)
  await p.keyboard.press('Escape')
  await click('#cs-wisdom')
  assert.equal(await p.locator('#longSky').count(),1)
  await waitForTree()
  await p.keyboard.press('t')
  await p.waitForSelector('#longSky',{state:'detached'})
  await ev(()=>{
    at(0);table(1,true)
    if(slotFor(S.items.s0)!==1)throw Error('已用技艺应仍能开门')
    closeSheet()
    const memory=add(7,'窗影',{attr:'识'})
    const r=rooms[1]
    S.items.s1={id:'s1',name:r.skill,cat:2,attr:r.attr,lv:2}
    hallClock.begin({kind:'branch',seat:'识2',skill:'s1',attr:'和',memory,minutes:360})
    const old=worldSnapshot()
    delete old.version
    old.seats.s0='识1'
    S=hydrate(convertWorld(old,'keeper'));Object.assign(hallClock.c,S.time);save()
  })
  await p.reload()
  assert(await ev(()=>!hallClock.busy() && S.covered.s1 && hasMemory('窗影') &&
    revealBranch('s1','和香2') && owned().some(t=>t.cat===1 && t.attr==='和')))
  console.log('点槽与点牌只高亮、拖放后翻牌、槽下定位、扣牌读档、单次领奖、返回技艺、旧落印迁移和双向溶解通过')
}

async function guests(p,{click,ev}){
  await click('#cs-pause')
  const local='#county [data-local="4"]', yes='#sheet footer .yes'
  await ev(()=>goOut('town'))
  await click(local)
  assert(await p.locator(yes).isDisabled())
  await ev(()=>{closeSheet();S.seals.push(0);S.open.push(1);townState().cash=2;talk(0)})
  assert(await p.locator(yes).isDisabled())
  await ev(()=>{invite(4);invite(4,'a0')})
  assert(await ev(()=>!S.items.p4&&!S.items.a0.tired&&townState().cash===2))
  await ev(()=>{townState().cash=18;talk(0)})
  await p.dragAndDrop('#dock [data-id="seed0"]','#sheet [data-slot="0"]')
  assert(await ev(()=>active.put[0]==='seed0'))
  await click(yes)
  await ev(()=>invite(4))
  assert(await ev(()=>townState().cash===15&&S.items.p4&&S.items.seed0&&collaborations(4)===0))
  assert(await p.locator(local).isHidden())
  await ev(()=>{
    at(5);S.puzzles.push(5);table(5,false);place('p4');resolveTable()
  })
  assert(await ev(()=>!has(5)&&collaborations(4)===0))
  await ev(()=>{place('tea');resolveTable()})
  assert(await ev(()=>has(5)&&collaborations(4)===1))
  const startTrip=()=>ev(()=>{
    goOut('wild');trail(2);for(const id of ['p4','a0','s0'])place(id)
    explore()
  })
  await startTrip()
  await ev(()=>hallClock.advance(PLAN.trip))
  assert(await ev(()=>collaborations(4)===2&&!!S.items.p4))
  await ev(()=>{closeSheet();goOut('town');nextDay()})
  assert(await p.locator(local).isVisible())
  assert.match(await p.textContent('#dawn-cards'),/吴茗/)
  assert(await ev(()=>S.items.p0&&!S.items.p4&&!S.items.a0.tired))
  await ev(()=>{at(1);hire()})
  await click('.guest:last-of-type button')
  assert.equal(await p.locator('#sheet [data-slot="1"]').count(),0)
  await click(yes)
  await ev(()=>{invite(2);hallClock.advance(hallClock.remain(false)-60)})
  await startTrip()
  await ev(()=>hallClock.advance(60))
  assert(await ev(()=>away(S.items.p4)&&!S.items.p2&&S.players.includes(4)&&collaborations(4)===2))
  await p.reload()
  await ev(()=>hallClock.advance(300))
  assert(await ev(()=>!S.items.p4&&S.items.a0.tired&&familiar(4)&&!familiar(2)&&townState().cash===9))
  assert.match(await p.textContent('#dawn-cards'),/吴茗/)
  await ev(()=>{townState().cash=0;goOut('town');talk(0);invite(4,'a0')})
  assert(await ev(()=>!S.items.p4&&slotFor(S.items.a0)===-1))
  await ev(()=>hallClock.advance(hallClock.remain(false)))
  assert(await ev(()=>slotFor(S.items.a0)===-1))
  await ev(()=>{S.items.friend=indexCard({id:'friend',name:'相安',cat:1,attr:'和'});drawDock()})
  await click('#sheet [data-slot="1"]')
  await p.dragAndDrop('#dock [data-id="friend"]','#sheet [data-slot="1"]')
  assert.match(await p.innerText(yes),/凭交情/)
  await click(yes)
  assert(await ev(()=>S.items.friend.tired&&!S.items.a0.tired&&!!S.items.p4&&townState().cash===0))
  await ev(()=>{nextDay();at(1);hire()})
  await click('.guest:last-of-type button')
  await click('#sheet [data-slot="1"]')
  await p.dragAndDrop('#dock [data-id="friend"]','#sheet [data-slot="1"]')
  await click(yes)
  assert(await ev(()=>S.items.friend.tired&&!S.items.a0.tired&&!!S.items.p4&&townState().cash===0))
  await ev(()=>{add(1,'识',{attr:'识'});hallClock.advance(hallClock.remain(false)-10)
    goOut('wild');trail(2);place('p4');place(owned().find(t=>t.cat===1&&!t.tired).id);place('s0');explore();hallClock.advance(10)})
  await click('#cs-job')
  await click('#cs-stop')
  assert(await ev(()=>!S.items.p4&&collaborations(4)===3&&!!S.items.p0))
  console.log('当面与写信邀请、按人累计合作、付钱与属性互斥、疲劳、跨日离队及中止通过')
}

async function overnightCards(p,{click,ev}){
  await click('#cs-pause')
  const old=await ev(()=>{
    at(0);hallClock.advance(hallClock.remain(false)-30)
    const id=add(7,bookPlan(0).memory,{attr:'识',points:1})
    study(0,false,null,null,id);hallClock.advance(30)
    return id
  })
  assert(await p.evaluate(id=>!!S.items[id]&&heldForStudy(S.items[id]),old))
  await p.reload()
  await ev(()=>hallClock.advance(hallClock.c.job.end-hallClock.c.t))
  assert(await p.evaluate(id=>!S.items[id]&&hasMemory(bookPlan(0).memory),old))
  await ev(()=>{
    const page=owned().find(t=>t.cat===8),memory=owned().find(t=>t.name===bookPlan(0).memory)
    hallClock.advance(hallClock.remain(false)-10)
    openPractice('s0');place(page.id);place(memory.id);beginPractice();hallClock.advance(10)
  })
  assert(await ev(()=>hallClock.busy()&&hasMemory(bookPlan(0).memory)))
  // 让已投入的材料不再匹配，走研习失败分支。
  await ev(()=>{S.items.s0.lv=2;hallClock.advance(hallClock.c.job.end-hallClock.c.t)})
  assert(await ev(()=>!hasMemory(bookPlan(0).memory)&&owned().some(t=>t.cat===8)))
  assert.match(await p.textContent('#dawn-cards'),/清册背面/)
  await ev(()=>{
    hallClock.advance(hallClock.remain(false)-10)
    const page=owned().find(t=>t.cat===8)
    const a=add(7,'临时旧忆',{attr:'识'}),b=add(7,'长存旧忆',{attr:'识',long:true})
    openPractice('s0');place(page.id);place(a);place(b);beginPractice();hallClock.advance(10)
  })
  await click('#cs-job')
  await click('#cs-stop')
  assert(await ev(()=>!hasMemory('临时旧忆')&&hasMemory('长存旧忆')&&owned().some(t=>t.cat===8)))
  assert.match(await p.textContent('#dawn-cards'),/临时旧忆/)
  await ev(()=>{
    hallClock.advance(hallClock.remain(true)-5)
    const id=owned().find(t=>t.name==='长存旧忆').id
    S.open.push(1);at(1);study(1,false,null,null,id);hallClock.advance(5)
  })
  assert(await ev(()=>hasMemory('长存旧忆')))
  await click('#cs-job')
  await click('#cs-stop')
  assert(await ev(()=>!hasMemory('长存旧忆')))
  assert.match(await p.textContent('#dawn-cards'),/长存旧忆/)
  console.log('跨卯时保留投入、同名新回忆、失败化灰、取消研习与跨季回忆通过')
}

async function buildings(p,{click,ev}){
  await click('#cs-pause')
  const {plans,sections}=await ev(()=>{
    const plans=plots.flatMap(p=>p.list).concat(rooms[0])
    return {plans,sections:plans.concat(solidWalls.map(([x,y,w,h])=>({x,y,w,h})))}
  })
  assert.equal(plans.length,161)
  for(const [j,a] of plans.entries()){
    if(a.id==null)assert(a.w>=560&&a.h>=500,a.name+' 放不下家具')
    for(const b of plans.slice(j+1)){
      assert(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,a.name+' 与 '+b.name+' 相叠')
    }
  }
  // 在每一道楼板处重算承托范围，连同错层的实墙一起检查。
  for(const [west,east,floor] of [[2410,8170,6270],[9130,12280,6130],[12670,18710,6480]]){
    const wing=sections.filter(s=>s.x>=west&&s.x+s.w<=east&&s.y<floor)
    const edges=[...new Set(wing.flatMap(s=>[s.y,s.y+s.h]))].sort((a,b)=>a-b)
    let left=Infinity,right=-Infinity
    for(const y of edges.filter(y=>y<floor)){
      const row=wing.filter(s=>s.y<=y&&s.y+s.h>y).sort((a,b)=>a.x-b.x)
      assert(row.length&&row[0].x<=left,'西侧缺支撑 '+west+' / '+y)
      left=row[0].x
      let end=left
      for(const s of row){
        assert(s.x<=end,'墙面有缝 '+end+'..'+s.x+' / '+y)
        end=Math.max(end,s.x+s.w)
      }
      assert(end>=right,'东侧缺支撑 '+right+' / '+y)
      right=end
    }
    assert.deepEqual([left,right],[west,east])
  }
  await click('#preview')
  assert.equal(await p.locator('#world .room svg.art').count(),161)
  await ev(()=>zoomEstate(1))
  assert.equal(await p.locator('.plot.lit').count(),12)
  console.log('全堡 161 间无叠压，三组地上楼群层间连续，下层均托住上层，剖面与代序图通过')
}

async function origins(p,{ev}){
  assert(await p.locator('#register[open]').count())
  const keys=await ev(()=>Object.keys(lives))
  assert.equal(keys.length,8)
  assert.equal(await ev(()=>localStorage.getItem(STORE)),null)
  async function pick(id){
    if(!await p.locator('#register[open]').count())await p.click('header button:has-text("出身")')
    await p.click('[data-life="'+id+'"]')
    await Promise.all([p.waitForEvent('load'),p.click('#sign-life')])
  }
  for(const id of keys){
    await pick(id)
    assert.equal(await ev(()=>S.life),id)
    assert(await ev(()=>{
      const v=lives[S.life],i=v.room
      if(hallClock.c.season!==2||!S.items['s'+v.skill]||S.items.a0.attr!==v.score[0]||S.items.a0.name!==v.talent||S.items.a0.score!==v.score||owned().filter(t=>t.keepsake).length!==3)return false
      if(!tally(rooms[1],true,['p0','s0',null,'kit1']).pass)return false
      S.open.push(i)
      finishStudy(i,true)
      if(hasMemory(v.memory))return false
      finishStudy(i,false);finishStudy(i,true)
      return S.journal.length===2&&owned().filter(t=>t.name===v.memory&&t.long&&t.points===2).length===1
    }))
  }
  await pick(keys[0])
  assert.equal(await ev(()=>S.life),keys[0])
  assert(await ev(()=>hasMemory(lives[S.life].memory)))
  console.log('八种出身、开门、个人回忆、独立存档通过')
}
async function main() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  try {
    await run(browser, true, origins)
    await run(browser, true, buildings)
    await run(browser, true, guests)
    await run(browser, true, overnightCards)
    await run(browser, true, treeTurns)
    await run(browser, true, liveClock)
    await run(browser, true, overnightTrip)
    await run(browser, true, wildSearch)
    await run(browser, true, memoryAndTree)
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
