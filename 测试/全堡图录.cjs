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
      ...Object.values(d.otherTrips).flatMap(t => t.stages.map(s => 'end/' + t.idx + '/' + s.k + '/' + t.mode)),
      ...d.travel.map((_, i) => 'end/' + i + '/scene'),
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
      } else if (route === 'end' && arg === 'scene') {
        verify(part, !!document.querySelector('.epArt') && !!document.querySelector('[data-step="0"]'))
      } else if (route === 'end' && arg) {
        const trip = tripOf(+key,tripMode(+key,part.split('/')[3]))
        const sec = trip.stages.find(x => x.k === arg)
        if (trip.finish) {
          verify(part+' 两关',!!document.querySelector('.billTitle') && trip.finish.length===2)
          for (const [id,,n,score,bonus,hand] of trip.finish) {
            verify(part+' 工位 '+id,score>=n && hand.reduce((s,c)=>s+c[2],bonus)===score &&
              hand.some(c=>c[0]==='技' && c[1]===R[id].skill))
          }
        }
        verify(part, document.querySelectorAll('[data-stop]').length === sec.rows.length)
        const skills = new Set(['盘点法'])
        for (const stage of trip.stages) {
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
  await p.locator('.tripstart .btn').first().click();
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

// 把评审小样从头走到尾，留给游戏的存档、时钟、拍摄不在本测试范围内。
async function checkFinales(p) {
  const count=await p.evaluate(()=>{
    let checked=0
    const ensure=(ok,what)=>{ if(!ok||/undefined|NaN|\[object Object\]/.test($('view').innerText))throw Error(location.hash+' '+what) }
    const current=()=>document.querySelector('.epRight')
    const step=(n)=>ensure(+current().dataset.step===n,'预期第 '+n+' 步')
    const act=(n)=>{
      document.querySelector('[data-act="'+n+'"]').click()
      step(n)
    }
    const choose=(id,j)=>{$(id).value=j;$(id).dispatchEvent(new Event('change'))}
    for(const t of [...d.travel,...Object.values(d.otherTrips)]){
      const i=t.idx
      const path=tripHref(i,'scene',t.mode)
      history.replaceState(null,'','#'+path);go()
      const actors=t.mode==='base'?d.finale.people.map((_,j)=>j):[i%9]
      for(const actor of actors){
        step(0)
        choose('who',actor)
        ensure($('who').value==actor&&document.querySelector('.epArt'),'切换出身')
        if(i===11){
          ensure(!$('ledger').querySelector('[value="0"]'),'交楼前须处理副联')
          if(t.mode==='water')ensure($('ledger').disabled&&$('ledger').value==='4','水值签')
          else choose('ledger',1+actor%3)
        }
        if(i===2)ensure(document.querySelector('.epArt').textContent.includes('石桥'),'书仙初见')
        act(1)
        if(i<9){
          act(7)
          ensure(current().innerText.includes(d.finale.tests[i][5]),'试验未成的线索')
          act(1)
        }
        act(2)
        if(i===2)ensure(document.querySelector('.epArt').textContent.includes('木桥'),'换字')
        if(i===6)ensure(!document.querySelector('.epWave'),'无声时波纹应停')
        if(i%2===0)act(8)
        act(3)
        if(i===2)ensure(document.querySelector('.epArt').textContent.includes('石桥'),'还原')
        ensure(current().textContent.includes(d.finale.people[actor][1]),'亲笔动作')
        act(4)
        $('leave').click();step(4)
        if(i===10){
          $('receipt').click()
          ensure(+$('who').value===actor&&+current().dataset.end===9,'不递回函')
          $('receipt').click()
        }
        ensure(+current().dataset.end===i&&$('take').querySelector('span').textContent===d.finale.finish[i][2],'物件')
        ensure($('leave').innerText===d.finale.finish[i][3],'目标')
        $('take').click();step(4);$('leave').click();step(5)
        ensure(!document.querySelector('[data-act="4"]'),'不能自动重交')
        act(6)
        ensure(current().innerText.includes(d.finale.people[actor][0]),'出身后记')
        if(i===2)ensure(document.querySelector('.epArt').textContent.includes('木桥'),'被人读错')
        if(i===11&&t.mode==='water')ensure(current().innerText.includes('没有脚步'),'三晨附页')
        if(i<9){
          ensure(current().innerText.includes(t.mode.toLowerCase().includes('solo')?'只署':'两种笔迹'),'署名')
          if(t.mode.startsWith('swap'))ensure(current().innerText.includes(d.variants[i][8]),'另法后记')
        }
        checked++
        act(0)
      }
    }
    return checked
  })
  assert.equal(count,136)
  const open=async key=>{
    await p.evaluate(s=>{history.replaceState(null,'','#'+s);go()},key)
  }
  const act=n=>p.locator('[data-act="'+n+'"]').first().click()
  const hold=async()=>{ for(const k of [1,2,3,4])await act(k) }
  await open('read/10')
  await p.locator('.prose a[href="#end/2/scene"]').click()
  await p.waitForSelector('.epRight[data-step="0"]')
  await open('end/2')
  await p.locator('.previewLink').click()
  await p.waitForSelector('.epRight[data-step="0"]')
  await hold()
  const token=p.locator('#take'),drop=p.locator('#leave')
  await token.dragTo(p.locator('.epText'))
  assert.equal(await token.getAttribute('aria-pressed'),'false')
  await token.click()
  await p.keyboard.press('Escape')
  assert.equal(await drop.getAttribute('aria-disabled'),'true')
  await act(8)
  await act(3)
  await act(4)
  await token.dragTo(drop)
  await act(6)
  assert.match(await p.locator('.epText').innerText(),/老师/)
  await open('end/10/scene')
  await hold()
  await token.click()
  await p.locator('#receipt').click()
  assert.equal(await drop.getAttribute('aria-disabled'),'true')
  await token.focus()
  await p.keyboard.press('Enter')
  await drop.focus()
  await p.keyboard.press('Space')
  assert.match(await p.locator('.epText h2').innerText(),/三点的车/)
  await act(6)
  assert.doesNotMatch(await p.locator('.epText').innerText(),/第一堂课/)
  await open('end/11/M')
  await p.locator('[data-stop="M08"]').waitFor()
  await p.locator('.roadinfo a[href="#end/11/scene/water"]').click()
  await p.waitForSelector('.epRight[data-step="0"]')
  assert.equal(await p.locator('#ledger').inputValue(),'4')
  await act(9)
  // 不能留人、反复做同一条件、跳过上一晨的取证。只有三联都取过才盖章。
  for(const n of [1,2,3]){
    for (const wrong of ['stayWater','tryWater']){
      await p.locator('#'+wrong).click()
      assert.equal(await p.locator('#pickWater').count(),0)
      assert.equal(await p.locator('#stampWater').count(),0)
    }
    await p.locator('#moveTongue').click()
    await p.locator('#tryWater').click()
    assert.equal(await p.locator('#tryWater').count(),0)
    assert.equal((await p.locator('.epArt text').allTextContents()).includes(n===2?'当':'次'),true)
    await p.locator('#pickWater').click()
  }
  await p.locator('#stampWater').click()
  assert.match(await p.locator('.epFine').innerText(),/章已经盖好/)
  console.log('终章预演',count,'组通过。已核对撤回、拖错、键盘、递票与三晨取证。')
}

async function checkWidths(p) {

  for(const width of [1440,1080,941,820,390,320]){
   await p.setViewportSize({width,height:width<500?844:920})
   const bad=await p.evaluate(()=>{
     const errors=[]
     const parts=[
      ...d.land.map((_,idx)=>'map/'+firstRoom(idx)),
      'aspect/听','lists/items','lists/skills','learn/听雨辨律法','gate/C','case/Q42','end/6',
      'end/8/L','end/0/A','end/11/M','end/3/other','read/6','read/8','read/10','town/1','town/0',
      'end/2/F/swapSolo','end/6/K/solo','end/10/scene','end/11/scene/water','end/8/scene/swapSolo',
      'map/D01/1','map/J05/2','map/H16/3','map/L04/2','map/M08/3','tree/7/8'
     ]
     for(const part of parts){
      history.replaceState(null,"","#"+part)
      go()
      if (arg==='scene') {
        for (const next of [1,2,3,4]) {
          document.querySelector('[data-act="'+next+'"]').click()
          if (document.documentElement.scrollWidth>innerWidth+2) errors.push([part,next,document.documentElement.scrollWidth])
        }
      }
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
    await checkFinales(p)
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
