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
    commit('s0', '巧')
    hallClock.advance(181)
    commit('s0', '和')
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
      old.town.day = 17
      localStorage.setItem(k, JSON.stringify(old))
    }
  })
  await p.reload()
  assert(await ev(() => S.town.day === 17 && S.time.t >= 1440 * 16 && S.spent.s0 === '巧'))
  await click('#cs-wisdom')
  assert.equal(await p.locator('[data-tree]').count(), 25)
  await click('[data-tree="s1"]')
  assert((await p.locator('#sky-hint h2').innerText()).includes('验邮'))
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
  await click('[data-tree="listen"]')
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

async function main() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  try {
    await run(browser, true, hall)
    await run(browser, true, tavern)
    await run(browser, false, mock)
    await run(browser, false, rest)
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
