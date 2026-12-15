// 设计稿的独立离线检查。不会打开游戏，也不会写本机存档。
// 需要 Node.js、Playwright 和 Edge。可用 CSL_BROWSER 选择其他已安装的 Chromium 通道。
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')
const fs = require('node:fs')

async function inspectAll(p) {
  const report = await p.evaluate(() => {
    const examined = {}
    const parts = [
      ...d.travel.flatMap((t, i) => t.stages.map(s => 'end/' + i + '/' + s.k)),
      ...d.tree.seats.map((s, i) => 'tree/' + Math.floor(i / 8) + '/' + s.lv),
      ...Object.keys(d.rooms).map(id => 'map/' + id),
      ...d.aspects.map(x => 'aspect/' + x[0]),
      ...d.gates.map(x => 'gate/' + x[0]),
      ...d.cases.map(x => 'case/' + x[0]),
      ...d.skills.map(x => 'learn/' + x[0]),
      ...Object.keys(catalog).map(k => 'lists/' + k),
      ...d.pages.map((_, i) => 'read/' + i),
      ...d.travel.map((_, i) => 'end/' + i),
      ...d.variants.map((_, i) => 'end/' + i + '/other'),
      ...d.town.slice(1).map((_, i) => 'town/' + i),
      ...[d.jobs, d.sites, d.people, d.wild].flatMap((t, i) => t.map(x => 'town/' + i + '/' + x[0]))
    ]
    const links = new Set()
    function verify(id, ok = true) {
      const bad = $('view').textContent.match(/undefined|NaN|\[object Object\]/)
      if (!ok || bad) throw Error(id + ' 验证失败 ' + (bad?.[0] || ''))
      for (const a of $('view').querySelectorAll('a.chip')) links.add(a.getAttribute('href'))
    }
    for (const part of parts) {
      history.replaceState(null, '', '#' + part)
      go()
      examined[route] = (examined[route] || 0) + 1
      if (route === 'map') {
        verify(part, document.querySelector('.room.selected')?.getAttribute('href') === '#' + part)
        for (let i = 0; i < 4; i++) {
          roomPane(i)
          verify(part + ' 第' + i + '页', !!document.querySelector('#detail .active'))
          if (i === 2) {
            const r = R[key]
            const bonus = +r.req.slice(1) > 1 ? 0.5 : 0
            const hours = +r.req.slice(1) + 9 - bonus + 4 * Math.max(0, +r.req.slice(1) - 4)
            verify(part + ' 工时', document.querySelector('.study summary')?.textContent.includes(hours + ' 小时'))
          }
        }
      } else if (route === 'gate') {
        for (let i = 0; i < 3; i++) {
          setMode(i)
          verify(part + ' 正例' + i, $('ok').innerText === '可以推门')
          $('seals').value = d.log[gateIndex].t - 1
          recount()
          verify(part + ' 反例' + i, $('ok').innerText !== '可以推门')
        }
      } else if (route === 'lists') {
        verify(part, filtered.length > 0)
        for (let n = 0; n < Math.ceil(filtered.length / 40); n++) {
          drawRows(n)
          verify(part + ' 表' + n, !!document.querySelector('tbody tr'))
        }
      } else if (route === 'end' && arg === 'other') {
        verify(part, !!document.querySelector('.sidepath[open]'))
      } else if (route === 'end' && arg) {
        const sec = d.travel[+key].stages.find(x => x.k === arg)
        verify(part, document.querySelectorAll('[data-stop]').length === sec.rows.length)
        const skills = new Set(['盘点法'])
        for (const stage of d.travel[+key].stages) {
          for (const [id] of stage.rows) {
            const hint = stage.aids[id]
            if (hint) {
              const book = R[id]
              const tech = d.skills.find(([name]) => name === hint)
              verify(part + ' 研读辅助 ' + id, skills.has(hint) && tech[1].includes(book.req[0]) && book.study.turns > 0)
              if (stage === sec) verify(id, !!document.querySelector(`[data-stop="${id}"] a[href="#learn/${hint}"]`))
            }
            skills.add(R[id].skill)
          }
          if (stage === sec) break
        }
      } else if (route === 'end' && +key < 9) {
        verify(part, !!document.querySelector('.sidepath'))
      } else if (route === 'read') {
        verify(part, !!document.querySelector('h1') && $('view').innerText.length > 450)
      } else verify(part)
    }
    for (const link of links) {
      const [to, type, q] = link.slice(1).split('/').map(decodeURIComponent)
      if (to === 'lists') verify(link, catalog[type].rows.some(r => r[0] === q))
      if (to === 'learn') verify(link, d.skills.some(r => r[0] === type))
      if (to === 'aspect') verify(link, d.aspects.some(r => r[0] === type))
      if (to === 'town') verify(link, [d.jobs, d.sites, d.people, d.wild][type].some(r => r[0] === q))
    }
    return {views: parts.length, examined, links: links.size}
  })
  console.log('页面和配牌链接', report)
}

async function interact(p) {
  const goto = async s => p.evaluate(s => {
    history.replaceState(null, '', '#' + s)
    go()
  }, s)

  await goto('map/A01/0');
  await p.getByRole('button',{name:'家具与制物'}).click();
  await p.waitForURL(/#map\/A01\/1$/);
  await p.keyboard.press('Control+k');
  await p.locator('#searchAll').fill("听雨辨律法");
  await p.locator('#answers a').first().click();
  await p.waitForSelector('#find',{state:"hidden"});
  await p.waitForFunction(()=>route==="learn");assert.match(await p.locator('#view').innerText(),/雨谱/);
  await goto('lists/items');
  await p.locator('#sortby').selectOption({label:'金属'});
  const count=await p.evaluate(()=>filtered.length);
  assert.ok(count>0);
  const fileEvent=p.waitForEvent('download');
  await p.getByRole('button',{name:'导出本表'}).click();
  const dl=await fileEvent;
  const csv=fs.readFileSync(await dl.path(),"utf8").trim().split(/\r?\n/);
  assert.equal(csv.length,count+1);
  assert.ok(csv.slice(1).every(row=>row.includes('"金属"')));
  await dl.delete();
  await goto('gate/A');
  const person=p.locator('#hand button[data-slot="人"]');
  await person.click();
  assert.match(await p.locator('#ok').innerText(),/缺一位/);
  await person.click();
  assert.equal(await p.locator('#ok').innerText(),"可以推门");
  await goto('read/0');
  await p.locator('.prose a[href="#map/C01"]').first().click();
  await p.waitForSelector('.room.selected[href="#map/C01"]');
  await goto('aspect/时');
  await p.locator('a[href="#end/3/other"]').click();
  await p.waitForSelector('details.sidepath[open]');
  await goto('end/2');
  await p.locator('.sidepath>summary').click();
  assert.match(await p.locator('.sidepath').innerText(),/识21/);
  await p.locator('.tripstart .btn').click();
  await p.waitForSelector('.road');
  await p.locator('.road a[href="#end/2/F"]').click();
  await p.waitForSelector('[data-stop="F16"]');
  assert.ok(await p.locator('[data-stop="F16"] .chip').count()>0);
  await p.locator('.budget>summary').click();
  assert.match(await p.locator('.budget').innerText(),/逐门请人/);
  await goto('map/L04/2');
  await p.locator('.study>summary').click();
  assert.match(await p.locator('.study').innerText(),/节省 16.5 小时/);
  await goto("tree/0/8");
  assert.ok(await p.locator('#view tbody tr').count()>=7);
  console.log("图录检索、筛选导出、试界、翻阅、行程、古樟均通过。金属条目",count);
}

async function checkWidths(p) {

  for(const width of [1440,1080,941,820,390,320]){
   await p.setViewportSize({width,height:width<500?844:920})
   const bad=await p.evaluate(()=>{
     const errors=[]
     const parts=[
      ...d.land.map((_,idx)=>'map/'+firstRoom(idx)),
      'aspect/听','lists/items','lists/skills','learn/听雨辨律法','gate/C','case/Q42','end/6',
      'end/8/L','end/0/A','end/11/M','end/3/other','read/6','read/8','town/1','town/0',
      'map/D01/1','map/J05/2','map/H16/3','map/L04/2','map/M08/3','tree/7/8'
     ]
     for(const part of parts){
      history.replaceState(null,"","#"+part)
      go()
      for(const fold of document.querySelectorAll('details'))fold.open=true
      if(document.documentElement.scrollWidth>innerWidth+2)errors.push([part,document.documentElement.scrollWidth])
      if(route==='map'){
       for(const el of document.querySelectorAll('.room')){
        const f=el.querySelector('.face').getBoundingClientRect(),t=el.querySelectorAll('text')[1].getBoundingClientRect()
        if(t.left<f.left-1||t.right>f.right+1||t.height<10)errors.push([part,el.getAttribute('href')])
       }
      }
     }
     return errors
   })
   assert.deepEqual(bad, [], '视口宽度 ' + width)
  }
}

async function main() {
  const browser = await chromium.launch({channel: process.env.CSL_BROWSER || 'msedge', headless: true})
  try {
    const p = await browser.newPage({viewport: {width: 1440, height: 910}, deviceScaleFactor: 1})
    p.setDefaultTimeout(7500)
    const errors = []
    p.on('pageerror', err => errors.push(err.stack))
    p.on('request', req => {
      if (!req.url().startsWith('file:')) errors.push(req.url().slice(0, 100))
    })
    await p.goto(pathToFileURL(path.resolve(__dirname, '../策划/十六相性/全堡图录.html')).href)
    await interact(p)
    await inspectAll(p)
    await checkWidths(p)
    assert.deepEqual(errors, [])
    console.log('全堡图录离线检查通过')
  } finally {
    await browser.close()
  }
}
main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
