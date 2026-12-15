// 在试玩页上执行规则。路线来自图录，试算不替换游戏里的点数、相性与门槛函数。
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const url=pathToFileURL(path.join(root,'万寿堡切面','入堡.html')).href
const html=fs.readFileSync(path.join(root,'策划','十六相性','全堡图录.html'),'utf8')
const doc=JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1])
async function each(browser,task,viewport={width:1440,height:910}){
 const page=await browser.newPage({viewport})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('request',req=>{if(!req.url().startsWith('file:'))errors.push(req.url())})
 page.setDefaultTimeout(7500)
 try{
  await page.goto(url)
  await page.click('#quick-start')
  await page.waitForFunction(()=>!document.querySelector('#register').open&&localStorage.getItem('wanshou-current-life-16'))
  await page.evaluate(()=>{if(!hallClock.c.paused)hallClock.rate(0)})
  await task(page)
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
async function trails(page){
 const checks=await page.evaluate(({log,tours})=>{
  const faults=new Set(),distinct=new Set()
  let ordinary=0,crossed=0
  function fail(...msg){faults.add(msg.join(' '))}
  const seed={file0:fetchItem('file0')}
  const pupils=Object.fromEntries(Archive.people.map(([n],i)=>[n,i+1]))
  const suits=Object.fromEntries(Archive.aspects.map(([a,,n])=>[n,a]))
  function handOf(r,wall,a,hand,proof){
   const route=pathsFor(r,wall).findIndex(p=>p[0]===a)
   if(route===-1)throw Error('路线不合 '+r.code+' '+a)
   S.items={...seed}
   const put=Array(7).fill(null),targets=[]
   for(const [kind,name,n] of hand){
    let t
    if(kind==='人')t={cat:0,name,person:name==='本人'?0:pupils[name]}
    if(kind==='属')t={cat:1,name,attr:suits[name]}
    if(kind==='技'){
     const v=bySkill[name],lv=Archive.levels.findIndex(row=>values(skillPoints(v.pair,+row[0]))[a]===n)+1
     t={cat:2,name,lv}
    }
    if(['器','食','饮'].includes(kind))t=makeGood(name,{recipe:byProduct.get(name)?.[0]})
    if(kind==='忆')t={cat:7,name}
    indexCard(t)
    const real=basePower(t,a)
    if(real!==n)fail(name,kind,a,'期望',n,'牌面',real)
    if(kind==='忆'){
     const target=targets.shift()
     if(!target||!shares(t,target).includes(a))fail('不能增强',name,target?.name,a)
     else target.boost={name,attr:a,points:real}
    }else{
     if(kind==='人'||kind==='器')targets.push(t)
     const j='人技属器食饮'.indexOf(kind)
     t.id='hand'+j
     S.items[t.id]=t
     put[j]=t.id
     if(doorSlot(t,r,wall,route,j)!==j)fail('不入槽',name,kind,a,route,t.family)
    }
   }
   if(proof){
    put[6]=giveGood(byCode[proof].plan.out,{recipe:proof+'作',madeAt:byCode[proof].id})
    const plain=tally(r,wall,put,route)
    if(plain.nums[6])fail('未破题就加分',r.code)
   }
   return tally(r,wall,put,route,put[6])
  }
  for(const trip of tours){
   S.open=[0];S.study=[];S.seen=[];S.seals=[0]
   for(const stage of trip.stages){
    for(const [key,,a,need,total,hand] of stage.rows){
     const r=byCode[key]
     if(!available(r)||has(r.id))fail('相邻',key)
     const v=handOf(r,false,a,hand)
     if(!v.pass||v.hand!==total||v.need!==need+12*r.e)fail(key,a,v.total,v.need,total,need)
     for(const list of [S.open,S.study,S.seen])list.push(r.id)
     distinct.add(key);ordinary++
    }
    if(stage.gate){
     const [a,need,total,ink,hand]=stage.gate
     const r=byCode[String.fromCharCode(stage.k.charCodeAt(0)+1)+'01']
     if(!available(r))fail('未触界门',stage.k)
     const x=handOf(r,true,a,hand)
     if(x.total!==total||x.need!==need||x.base!==ink+12*(r.e-1)||!x.pass)fail(stage.k,a,x.total,total,x.need,ink)
     S.seals.push(r.e);crossed++
    }
   }
  }
  for(const [e,row] of log.entries()){
   const r=byCode[String.fromCharCode(66+e)+'01'],g=Archive.gates[e]
   S.open=row.route.map(key=>byCode[key].id)
   S.seen=S.open.slice();S.study=S.open.slice()
   for(const [hand,a,proof] of [[row.normal,g[4]],[row.alt,g[5],g[6]]]){
    if(proof)S.open=S.seen=S.study=row.steps.map(key=>byCode[key].id)
    const x=handOf(r,true,a,hand,proof)
    if(!x.pass||x.total<Number(g[3]))fail('标准路线',row.k,a,x.hand,x.total,x.need,x.limit)
    S.study=S.open.slice(0,row.t-1)
    if(handOf(r,true,a,hand,proof).pass)fail('少一枚合印过界',row.k,a)
    S.study=S.open.slice()
   }
   S.open=S.seen=S.study=row.steps.map(key=>byCode[key].id)
   const x=handOf(r,true,g[4],row.noattr)
   if(!x.pass)fail('不用属性',row.k,x.total,x.need)
  }
  return {ordinary,visited:distinct.size,crossed,total:tours.length,faults:[...faults].slice(0,20)}
 },{tours:[...doc.travel,...Object.values(doc.otherTrips)],log:doc.log})
 console.log('图录路线与试玩门槛',checks)
 assert.deepEqual(checks.faults,[])
}
async function booksAndTree(page){
 const result=await page.evaluate(tree=>{
  // 保留真实的仓库、取值和扣料函数，只关闭批量检验中不需要的重绘、提示与声音。
  paint=tab=hiss=tone=()=>{}
  const count=cat=>Object.values(S.items).filter(t=>t.cat===cat).length
  function ok(value,msg){if(!value)throw Error(msg)}
  let charts=0,steps=0,prices=0
  ok(camphor.seats.filter(camphor.visible).length===16,'起步的树梢')
  for(const [tier,e] of [1,2,3,5,7,9].entries()){
   S.seals.push(e)
   ok(camphor.seats.filter(camphor.visible).length===(tier+3)*8,'树梢未展开 '+e)
  }
  for(const r of rooms){
   const i=r.id,b=bookPlan(i),before=S.serial
   if(i)S.open.push(i)
   const obj=fetchItem('o'+i),book=fetchItem('b'+i)
   ok(owned().includes(obj)&&owned().includes(book),'原书原物 '+r.code)
   finishStudy(i,true)
   const m=fetchItem('u'+(before+1))
   ok(m.name===r.plan.seen.split(' ')[0]&&basePower(m,b.attr),'观物 '+r.code)
   while(collation(i).done<collation(i).max){finishChart(i);charts++}
   ok(bookScore(i,[null,null,m.id])>=b.need,'原物和工图仍然不够 '+r.code)
   delete S.items[m.id]
   const n=count(8),nm=count(7)
   finishStudy(i,false)
   ok(bonded(i)&&count(8)===n+r.plan.lessons.length&&count(7)===nm+1,'首次研读 '+r.code)
   ok(b.pages.length>0&&b.pages.length<=4,'心得页数 '+r.code)
   const pages=owned().filter(t=>t.cat===8&&t.origin===i)
   const getMemory=()=>owned().find(t=>t.cat===7&&t.book===i)
   ok(getMemory()?.name===b.memory&&getMemory().score===b.score&&memoryLong(getMemory())===b.long,'书忆 '+r.code)
   finishStudy(i,false)
   ok(count(8)===n+pages.length&&count(7)===nm+1,'同日重读 '+r.code)
   delete S.items[getMemory().id]
   finishStudy(i,false)
   ok(count(8)===n+pages.length&&getMemory()?.name===b.memory,'消耗后重读 '+r.code)
   const first=pages[0],job={page:first.id,lesson:i}
   ok(first.lesson===i,'本书首篇 '+r.code)
   if(i)finishLearning(job)
   ok(fetchItem('s'+i)?.name===r.skill,'技艺 '+r.code)
   finishLearning(job)
   ok(count(2)===i+1,'重复技艺 '+r.code)
  }
  const pagesBefore=count(8)
  const missing=owned().filter(t=>t.cat===8&&!validNote(t))
  ok(!missing.length,'未成为永久回忆 '+missing.map(t=>t.name))
  const pickNote=name=>owned().find(t=>t.cat===8&&t.name===name)
  for(const row of tree.seats){
   const id='s'+bySkill[row.skill].id,skill=fetchItem(id)
   const seat=camphor.seats.find(t=>t.theme===row.branch&&t.need===row.lv)
   ok(seat&&skill,'树席或技艺遗失')
   if(row.lv>1)ok(camphor.validate(hallTree(),id,seat.key,row.a),'等级过低却可翻牌')
   for(const step of row.steps){
    if(step.lv>=5){
     const prop=['awayMade','proof','traced','reply'][step.lv-5]
     delete S.notes[prop]
     ok(trainingBlock(skill),'缺少 '+prop+' 仍可研习')
     S.notes[prop]=prop==='traced'?[id]:true
    }
    const ids=step.pages.map(n=>{
     const title=pickNote(n)
     ok(title,'心得用尽 '+n)
     return title.id
    })
    for(const code of step.mem){
     const i=byCode[code].id
     bookReward(i,false)
     const m=owned().find(t=>t.cat===7&&t.book===i)
     ok(memoryLong(m),'非季忆 '+code)
     ids.push(m.id)
    }
    ok(canPractice(skill,ids,skill.lv),'研习失败 '+row.skill+step.lv)
    const dup=add(8,fetchItem(ids[0]).name,{lesson:fetchItem(ids[0]).lesson,origin:fetchItem(ids[0]).origin})
    ok(!canPractice(skill,[...ids.slice(0,-1),dup],skill.lv),'同名内容重复投入')
    delete S.items[dup]
    finishPractice({ids,skill:id,level:skill.lv})
    ok(skill.lv===step.lv&&!ids.some(fetchItem),'结算 '+row.skill)
    steps++;prices+=step.pages.length
   }
   ok(!camphor.validate(hallTree(),id,seat.key,row.a),'不能落印 '+row.skill)
   ok(coverBranch(id,seat.key,row.a)===id&&S.covered[id]&&fetchItem(id)===skill,'扣牌 '+row.skill)
   ok(!coverBranch(id,seat.key,row.a),'重复扣牌')
   const attr=fetchItem(revealBranch(id,seat.key))
   ok(attr?.name===row.card&&attr.score===row.score,'属性牌 '+row.skill+' '+attr?.score+' / '+row.score)
   ok(!revealBranch(id,seat.key),'重复揭牌')
  }
  ok(prices===tree.spend&&pagesBefore-count(8)===tree.spend,'心得开支不符')
  ok(count(1)===65&&Object.keys(S.seats).length===64&&count(2)===161,'树席总数')
  return {skills:count(2),attrs:count(1),variants:new Set(owned().filter(t=>t.cat===1).map(t=>t.name)).size,charts,steps,prices,remaining:count(8),bytes:JSON.stringify(worldSnapshot()).length}
 },doc.tree)
 assert.equal(result.variants,16)
 console.log('全书领会、按同一套库存练满 64 席',result)
}

async function allDesks(page){
 const stats=await page.evaluate(()=>{
  tone=hiss=tab=paint=tableDraw=roomItems=()=>{}
  const goods=new Set(),makers=new Set(),faults=[]
  for(const [a,rows] of lots)for(const lot of rows){
   const [name,family,score,code]=lot
   if(family==='私物'||lot[4].match(/^T\d+/))continue
   const v=byProduct.get(name)
   const t=family==='原物'?fetchItem('o'+byCode[code].id):indexCard(makeGood(name,v?.[1]===code?{recipe:v[0]}:{}))
   if(t?.score!==score||t.family!==family)faults.push(['物品',name,code,t?.score,score,t?.family])
  }
  for(const [a] of Archive.basic){
   const t=indexCard(makeGood(a)),m=researchOf(t),b=byGood.get(a)
   if(m?.name!==b[6]||m.attr!==b[7]||m.consume!==b[8].includes('耗'))faults.push(['日用',a,m])
  }
  for(const r of rooms.slice(1)){
   current=r.id;focusMode='room'
   if(workRecipe(r.id,0))faults.push('未开工位 '+r.code)
   S.open.push(r.id)
   const {ma,mb}=r.plan
   if(fetchItem('ma'+r.id).name!==ma.slice(1)||fetchItem('mb'+r.id).name!==mb.slice(1))faults.push('屋料 '+r.code)
   S.items['s'+r.id]={id:'s'+r.id,cat:2,attr:r.attr,name:r.skill,lv:1}
  }
  for(const [key,code,parts,name,family,score,hours,price,skill] of Archive.recipes){
   const i=byCode[code]?.id??STALL,where=workshops[i]
   current=i;focusMode=i===STALL?'town':'room'
   const n=where.recipes.findIndex(t=>t.key===key),j=workRecipe(i,n)
   startWork(i,n)
   const a=active,keys=parts.split('＋').map(label=>giveGood(label))
   if(skill!=='—')keys.push('s'+bySkill[skill].id)
   for(const id of keys){
    const t=fetchItem(id),slot=workSlot(t)
    if(slot<0)faults.push(['配料不匹配',key,t.name,t.cat,slot])
    else a.put[slot]=id
   }
   if(workInputsValid(a,j))faults.push('无需主持人 '+key)
   a.put[a.person]='p0'
   if(j.special&&workInputsValid(a,j))faults.push('未读书可做专作 '+key)
   if(j.special)S.study.push(i)
   if(!workInputsValid(a,j)||workTime(j,a)!==Number(hours)*60)faults.push('工位 '+key)
   const attr=add(1,nameOfAttr(score[0]),{attr:score[0]})
   if(workSlot(fetchItem(attr))!==a.put.length-1)faults.push('助作 '+key)
   a.put[a.put.length-1]=attr
   if(!workInputsValid(a,j)||workTime(j,a)!==Number(hours)*60-30)faults.push('助作计时 '+key)
   deliverWork({room:i,recipe:key})
   const product=fetchItem('u'+S.serial)
   if(product?.name!==name||product.score!==score||product.family!==family||product.madeAt!==i||product.recipe!==key||salePrice(product)!==(Number(price)||0))faults.push(['产物',key,name,product?.score,product?.family,salePrice(product),price])
   const m=researchOf(product)
   const record=lookupLot(product)[6].split(' · ').at(-1)
   if(/\d$/.test(record)?!m||m.name+' '+m.score!==record:!!m)faults.push(['产物回忆',key,m,record])
   goods.add(product?.name);makers.add(i)
  }
  return {goods:goods.size,makers:makers.size,faults:faults.slice(0,12)}
 })
 console.log('工位与配方',stats)
 assert.deepEqual(stats.faults,[])
 assert.equal(stats.goods,222)
 assert.equal(stats.makers,161)
}

// 全部地点已开放的测试存档。用同一组库存检查证物归属、复用和可达的高阶技艺。
async function allActions(page){
 const stats=await page.evaluate(()=>{
  tone=hiss=tab=paint=tableDraw=roomItems=drawDock=save=()=>{}
  const n=S.notes
  S.open=rooms.map(r=>r.id)
  S.study=[...S.open];S.seen=[...S.open];S.seals=Archive.land.map((_,i)=>i)
  const day=townState()
  day.day=22;hallClock.c.t=21*1440+540
  S.items.p1={id:'p1',person:1,cat:0,name:roster[1][0]}
  for(const r of rooms){
   const id='s'+r.id
   S.items[id]=indexCard({id,cat:2,lv:8,name:r.skill})
  }
  for(const [key,code,,,family]of Archive.recipes)deliverWork({recipe:key,room:byCode[code]?.id??STALL})
  const ok=(v,msg)=>{if(!v)throw Error(msg)}
  let steps=0
  function run(code,key,opts={}){
   const r=byCode[code],i=r?.id
   current=i
   focusMode=r?'room':code==='W03'?'wild':'town'
   const spec=verificationSpec(code,key)
   const stamp=code+' '+key+' '
   ok(spec,stamp+'没有动作')
   ok(!spec.why,stamp+spec.why)
   const a=active={id:i,code,key,rules:spec.rules,kind:'verify',put:spec.rules.map(()=>null)}
   const supply=owned()
   for(const [j,rule]of a.rules.entries()){
    if(rule.optional&&!opts.skill)continue
    const t=rule.optional?fetchItem(opts.skill):supply.find(t=>!a.put.includes(t.id)&&rule.match(t))
    ok(t&&verificationSlot(t,j)===j,stamp+rule.name+' 不可入槽')
    a.put[j]=t.id
   }
   ok(verificationReady(a,spec),stamp+' 不可开始')
   const job={key,code,room:i,label:spec.title,reserved:a.put.filter(Boolean)}
   active=null
   if(spec.leave)current=0
   const result=finishVerification(job)
   ok(result&&!result.startsWith('原件有变'),stamp+' 未完成')
   steps++
  }
  for(const r of rooms.slice(1)){
   run(r.code,'try');run(r.code,'margin')
   ok(minutesToStock(r.id)===120,r.code+' 备料')
  }
  for(const r of rooms.slice(1))run(r.plan.visit,'to'+r.code)
  ok(n.awayMade&&Object.keys(n.visits).length===160,'实际回访')
  run('C07','rain');run('C07','well')
  run('B04','Q01');run('F02','journal')
  ok(n.proof==='Q01'&&n.mail.offer,'私簿')
  const courier=()=>{day.day+=8;hallClock.c.t+=8*1440;deliverPackets(hallClock.c)}
  courier()
  // A10 的回访已消耗第一份饭团，留座另做一份。
  deliverWork({recipe:'A10作',room:byCode.A10.id})
  for(const [k,name,,score,code]of Archive.relics){
   if(k==='T38')continue
   if(!fetchItem(k))run(code,k)
   if(n.mail?.[k])courier()
   ok(fetchItem(k)?.name===name&&fetchItem(k).score===score,k+' 缺少凭证')
  }
  for(const [key,,,,,code]of Archive.cases){
   if(key==='Q32'){giveGood('山茶');giveGood('山茶')}
   run(code,key)
   if(responseTests[key]){
    run(code,'away'+key);run(code,'fail'+key)
    ok(n.reply===key,'离场反例 '+key)
   }
  }
  for(const r of rooms){
   const q=Archive.cases.find(row=>{
    const target=byCode[row[5]]
    return target.e!==r.e&&[...target.pair].some(a=>r.pair.includes(a))
   })
   ok(q,r.code+' 缺少复验案')
   if(q[0]==='Q32'){giveGood('山茶');giveGood('山茶')}
   run(q[5],q[0],{skill:'s'+r.id})
   ok(n.traced?.includes('s'+r.id),r.code+' 复验未记')
  }
  return {steps,marks:Object.keys(n.margin).length,cases:Object.keys(n.cases).length,visits:Object.keys(n.visits).length,trained:n.traced.length,letters:owned().filter(t=>t.relic).length}
 })
 console.log('技艺另用、回访、物证与跨代复验',stats)
 assert.equal(stats.trained,161)
 assert.equal(stats.cases,43)
 assert.equal(stats.letters,37)
}

async function busStory(page){
 const p=page
 await p.evaluate(()=>{
  S.open.push(1,2,6);S.study=[1,2,6];S.seen=[1,2,6]
  for(const id of [2,6])S.items['s'+id]=indexCard({id:'s'+id,cat:2,lv:1,name:rooms[id].skill})
  deliverWork({recipe:'A06作',room:6});paint()
  visitSite('Z07');verifyAt('Z07','T07')
 })
 const link=await p.evaluate(()=>owned().find(t=>t.recipe==='A06作').id)
 const submit=async minutes=>{
  await btn.click()
  if(minutes)assert.equal(await p.evaluate(n=>{
   const job=hallClock.c.job
   if(job.minutes!==n||!job.reserved.every(id=>away(fetchItem(id))))return false
   hallClock.advance(n)
   return !hallClock.busy()
  },minutes),true)
 }
 const carry=async(ids)=>{for(const [i,id] of ids.entries())await p.dragAndDrop('.paper-tools [data-id="'+id+'"]','#sheet [data-slot="'+i+'"]',{timeout:3000})}
 const btn=p.locator('#sheet footer button.yes')
 await carry(['file3']);await submit(0)
 await p.evaluate(()=>{at(2);verifyAt('A02','setHand')})
 await carry(['o2','T07','s0'])
assert(await btn.isDisabled())
const b=await p.locator('.bus-clock').boundingBox()
await p.mouse.move(b.x+b.width*.33,b.y+b.height*.18);await p.mouse.down()
await p.mouse.move(b.x+b.width*.5,b.y+b.height*.12,{steps:10});await p.mouse.up()
assert(await btn.isEnabled())

 await submit(60)
 await p.evaluate(()=>verifyAt('A02','checkSlip'))
 await carry(['o2','T07','s2']);await submit(60)
 assert(await p.evaluate(()=>S.notes.compared))
 await p.evaluate(()=>{hallClock.advance(60-hallClock.c.t%60);at(6);verifyAt('A06','T16')})
 await carry(['o6']);await submit(60)
 assert(await p.evaluate(()=>!fetchItem('T16')&&!!S.notes.mail.T16))
 await p.evaluate(()=>{hallClock.advance(1440-dayMinute());at(2);verifyAt('A02','callBus')})
 await carry(['o2','s6',link,'T16']);await submit(180)
 const check=()=>p.evaluate(()=>owned().filter(t=>t.name==='隔日车铃').map(t=>[t.id,t.long,aspectMap(t)]))
 const first=await check()
 assert.equal(first.length,1);assert.deepEqual(first[0].slice(1),[true,{时:1,引:1}])
 await p.evaluate(()=>verifyAt('A02','callBus'))
 assert.match(await p.locator('#sheet').innerText(),/明晨再试/)
 await p.evaluate(()=>hallClock.advance(1440-dayMinute()+541))
 assert(await p.evaluate(()=>S.journal.some(e=>e.id==='bus-third-day'&&e.day===3)))
 await carry(['o2','s6',link,'T16']);await submit(180)
 assert.deepEqual(await check(),first)
 await p.evaluate(()=>hallClock.advance(4*1440))
 assert.deepEqual(await check(),[])
 console.log('三点的车 · 实拖分针、用巧与时校票、跨晨领带、用引接线、同季不叠加')
}

async function actualUI(page){
 const p=page
 await p.evaluate(()=>{
  S.open.push(1);S.study.push(1)
  S.items.s1=indexCard({id:'s1',name:rooms[1].skill,cat:2,lv:1})
  tab('技艺')
 })
 await p.click('#dock .sift')
 assert.equal(await p.locator('#dock-aspects button').count(),17)
 await p.click('#dock-aspects button:has-text("名")')
 assert.equal(await p.locator('#dock [data-id="s0"]').count(),0)
 assert.equal(await p.locator('#dock [data-id="s1"]').count(),1)
 await p.click('#cs-wisdom');await p.waitForSelector('.tree-ink',{state:'detached'})
 const card=p.locator('#dock [data-id="s1"]'),slot=p.locator('[data-tree="识名1"]')
 const drop=async(target,fx)=>{
  const a=await card.boundingBox(),b=await target.boundingBox()
  await p.mouse.move(a.x+20,a.y+22);await p.mouse.down()
  await p.mouse.move(b.x+fx*b.width,b.y+b.height*.48,{steps:10});await p.mouse.up()
 }
 await slot.click()
 assert.equal(await p.locator('#dock .fits-here').count(),2)
 await p.click('#sky-hint [data-candidate=s1]')
 assert.equal(await p.locator('#sky-flip').count(),0)
 assert.equal(await card.evaluate(el=>el.classList.contains('fits-here')),true)
 await drop(slot,.16)
 assert.match(await p.innerText('#sky-hint p'),/过目/)
 await p.dragAndDrop('[data-tree="识名1"]','#dock .tray[data-i="1"]')
 assert.equal(await p.locator('#sky-flip').count(),0)
 await drop(slot,.84)
 assert.match(await p.innerText('#sky-hint p'),/认主/)
 await p.click('#sky-flip')
 assert.equal(await p.evaluate(()=>S.spent.s1),'名')
 await slot.click()
 assert.deepEqual(await p.evaluate(()=>aspectMap(owned().find(t=>t.teacher==='s1'))),{名:2})
 assert.match(await p.evaluate(()=>noteFor(owned().find(t=>t.teacher==='s1')).by),/古樟 · 鉴照 1 级 · 邮戳鉴定术/)
 assert.match(await p.evaluate(()=>noteFor(fetchItem('a0')).by),/看守人带入/)
 assert.equal(await p.evaluate(()=>!!S.items.s1&&!hallClock.busy()),true)
 await p.click('#sky-close');await p.waitForSelector('#longSky',{state:'detached'})
 await p.evaluate(()=>{
  S.seals=Archive.land.map((_,i)=>i)
  S.open=rooms.map(r=>r.id)
  for(const r of rooms){
   const id='s'+r.id
   S.items[id]=indexCard({id,cat:2,name:r.skill,lv:8})
  }
  tab('技艺')
 })
 await p.click('#cs-wisdom');await p.waitForSelector('.tree-ink',{state:'detached'})
 assert.equal(await p.locator('[data-tree]').count(),64)
 for(const [width,height]of [[1920,1080],[1366,768],[1280,720],[900,630],[667,375],[390,844]]){
  await p.setViewportSize({width,height})
  await p.click('#sky-nav [data-zoom="center"]')
  const covered=await p.evaluate(()=>[...document.querySelectorAll('[data-tree]')].filter(el=>{
   const b=el.querySelector('.sky-border').getBoundingClientRect()
   return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('[data-tree]')!==el
  }).map(t=>t.dataset.tree))
  assert.deepEqual(covered,[],width+'×'+height+' 席位被遮挡')
 }
 const before=await p.getAttribute('#sky-motion','transform')
 await p.locator('[data-tree="镇引8"]').click()
 assert.notEqual(await p.getAttribute('#sky-motion','transform'),before)
 await p.setViewportSize({width:1280,height:720})
 await p.click('#sky-nav [data-zoom="center"]')
 await p.click('[data-tree="识名8"]')
 const last=p.locator('#sky-hint .twig-index button:not(.unknown)').last()
 const id=await last.getAttribute('data-candidate')
 await last.click()
 const vis=await p.locator('#dock [data-id="'+id+'"]').evaluate(el=>{
  const r=el.getBoundingClientRect()
  return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.thing')===el
 })
 assert(vis)
 console.log('抽屉按副相筛选、双向拖放、撤牌、手工揭牌、64 席在 6 种尺寸的命中区域通过')
}


async function gateAndCards(page){
 const p=page
 await p.evaluate(()=>{
 S.seals=[0]; S.open=rooms.filter(r=>r.e<=0).map(r=>r.id)
 S.study=S.seen=S.open.slice(0,10)
 for(const i of [1,2,6])S.items['s'+i]=indexCard({id:'s'+i,cat:2,lv:2,name:rooms[i].skill})
 deliverWork({room:2,recipe:'A02作'})
 at(9);enter(9)
}); await p.click('#sheet [data-route="1"]');
 const id=await p.evaluate(()=>owned().find(t=>t.recipe==='A02作').id)
 const pool=id=>'#sheet .loose [data-id="'+id+'"]'
 const slot=n=>'#sheet [data-slot="'+n+'"]'
 const witness=()=>p.evaluate(()=>tally(rooms[active.id],true,active.put,active.route,active.witness).nums[6])
 await p.click(pool('p0'))
 assert.equal(await p.evaluate(()=>active.put[0]),null)
 assert.match(await p.locator('#sheetNote').innerText(),/看守人/)
 await p.dragAndDrop(pool('p0'),slot(0))
 assert.equal(await p.evaluate(()=>active.put[0]),'p0')
 assert.equal(await p.evaluate(id=>{
  const product=fetchItem(id)
  return [null,1].every(madeAt=>doorSlot({...product,madeAt},rooms[active.id],true,1,6)!==6)
 },id),true)
 await p.dragAndDrop(pool(id),slot(6))
 assert.equal(await witness(),0)
 const trial=p.locator('#sheet .witness .yes')
 await trial.click()
 assert.equal(await witness(),3)
 await p.click(slot(6)+' [data-id]')
 assert.equal(await witness(),0)
 await p.dragAndDrop(pool(id),slot(6))
 assert.equal(await witness(),0)
 await trial.click()
 await p.click('#sheet [data-route="0"]')
 assert.equal(await p.evaluate(id=>active.put.length===6&&!active.witness&&!active.put.includes(id),id),true)
 await p.click('#sheet [data-route="1"]')
 assert.equal(await witness(),0)
 assert.equal(await p.evaluate(id=>!!fetchItem(id),id),true)
 console.log('民国界门 · 点人物查牌、拖动入槽、限定制作出处、手动破题、撤回与改道清分')
}


// 从快速试玩的新档起步。按玩家的入口解谜、放牌和开工，只用时钟快进替代现实中的等候。
// 不写入牌、不补钱、不直接调用结算，也不提前改门、合印和时刻。
async function modernJourney(page){
 const stats=await page.evaluate(()=>{
  const must=(v,n)=>{if(!v)throw Error(n+' · '+($('msg').textContent||'')+' · 第'+townState().day+'天 '+dayMinute())}
  const item=name=>owned().find(t=>t.name===name)
  const id=name=>{must(item(name),name+'未取得');return item(name).id}
  const job=kind=>{
   const j=hallClock.c.job
   must(j?.kind===kind,kind+'未开工')
   must(j.reserved.every(k=>!owned().includes(fetchItem(k))),'投入仍可用')
   const shelves=j.reserved.filter(k=>fetchItem(k)?.loc)
   must(shelves.every(k=>!document.querySelector('.room [data-id="'+k+'"]')),'使用中的物件未离架')
   hallClock.advance(j.minutes)
   must(!hallClock.busy(),kind+'未结束')
   must(shelves.every(k=>!fetchItem(k)?.loc||document.querySelector('.room [data-id="'+k+'"]')),'用完没有归位')
  }
  const next=()=>hallClock.advance(1440-dayMinute())
  const read=(key,studyWith=null)=>{
   const i=byCode[key].id;at(i)
   study(i,true);job('look')
   const h=studyWith&&fetchItem(studyWith)
   const m=owned().find(t=>t.origin===i&&t.cat===7)
   const b=bookPlan(i)
   must(b.rank===1||h||m&&power(m,b.attr),'缺同相回忆 '+key+' '+b.attr)
   study(i,false,null,h?.id,b.rank===1||h?null:m.id);job('read')
   must(bonded(i),'未合印 '+key)
   if(!fetchItem('s'+i)){
    const page=owned().find(t=>t.cat===8&&t.lesson===i)
    must(page,'找不到心得 '+key)
    learnNote(page.id);job('learn')
    must(fetchItem('s'+i),'未领会 '+key)
   }
  }
  const open=(code,hand,wall=false,route=0)=>{
   const r=byCode[code],i=r.id
   must(available(r),'未接壤 '+code)
   enter(i)
   if(!wall)answer(i,true)
   if(route)changePath(route)
   for(const k of hand)place(k)
   const x=tally(r,wall,active.put,active.route)
   must(x.pass,'开门失败 '+code+' '+JSON.stringify([active.put,hand,x.nums,x.total,x.need]))
   resolveTable()
   must(wall?S.seals.includes(r.e):has(i),'未开 '+code)
  }
  const make=code=>{
   const r=byCode[code],i=r.id,j=workshops[i].recipes.findIndex(t=>t.special)
   at(i);startWork(i,j)
   for(const k of ['ma'+i,'mb'+i,'p0','s'+i])place(k)
   resolveTable();job('work')
   return id(r.plan.out)
  }
  const boost=(source,k,a)=>{
   observe(source);job('observe')
   const v=fetchItem(k),m=item(researchOf(fetchItem(source)).name)
   must(m,'缺观物回忆 '+source)
   boostWithMemory(m,v,a)
   must(v.boost?.name===m.name,'未增强 '+k)
  }
  read('S00')
  openPractice('s0')
  place(id('逐格勾销'),0);place(id('清册背面'),1);beginPractice();job('practice')
  must(fetchItem('s0').lv===2,'盘点法没升级')
  coverBranch('s0','巧火1','巧')
  const hand=revealBranch('s0','巧火1')
  must(hand&&fetchItem(hand).name==='合手','落印')
  const basic=['p0','s0','pen']
  open('A01',basic,true);open('A01',basic)
  read('A01')
  const clip=make('A01')
  open('A02',['p0','s0',hand]);read('A02')
  const watch=make('A02')
  open('A05',['p0','kettle','tea','meal']);read('A05')
  next()
  boost('seed4',watch,'巧')
  study(2,true);job('look');boostWithMemory(item('少了一格'),fetchItem('p0'),'巧')
  const gears=['p0','s0',hand,watch]
  open('A07',gears);read('A07','s0')
  next()
  boost('seed4',watch,'巧')
  study(2,true);job('look');boostWithMemory(item('少了一格'),fetchItem('p0'),'巧')
  open('A12',gears);read('A12','s0')
  next()
  boost('seed0','p0','和')
  open('A10',['p0','s5','kettle','lunch']);read('A10','s5')
  const strong=['p0','s0','a0',clip]
  open('A09',basic);read('A09')
  invite(2)
  open('A11',['p2','s5','kettle'],false,1);read('A11','s5')
  next()
  boost('kettle','cup','听')
  invite(3)
  boost('cup','p3','听')
  open('A03',['p3','cup'])
  open('A06',['p3','cup'])
  read('A03');read('A06','s3')
  next()
  boost('seed7',clip,'识')
  open('A04',strong);read('A04','s0')
  next()
  invite(1)
  open('A08',['p1',...strong.slice(1)]);read('A08','s1')
  next()
  must(countEra(0)===12,'现代未完成')
  open('B01',strong,true)
  return [countEra(0),S.seals,owned().filter(t=>t.cat===2).length,townState().day,townState().cash,S.notes.awayMade]

 })
 assert.deepEqual(stats.slice(0,3),[12,[0,1],13])
 assert.deepEqual(stats[5],{name:'重戳夹',from:'A01',at:'B01'})
 await page.reload()
 assert.deepEqual(await page.evaluate(()=>[countEra(0),S.seals,owned().filter(t=>t.cat===2).length,townState().day,townState().cash,S.notes.awayMade]),stats)
 console.log('快速试玩 · 现代十二间按序开门、书物合印、领会、研习、落印、制作、强化、邀请和跨代应用，读档保留。第'+stats[3]+'天进民国，余'+stats[4]+'元')
}


async function impressions(page){
 const align=await page.evaluate(()=>{
 const set=new Set(),warn=[],extra=[];
function addNote(txt,from){
 const [name,score]=txt.split(' '),m=byMemory.get(name)
 if(!m)extra.push(name)
 else if(m[1]!==score)warn.push([from,name,score,m[1]])
 set.add(name)
}
for (const r of rooms){
 const v=r.plan
 for(const spec of [v.seen,v.echo,v.memo])addNote(spec,r.code)
 for(const id of ['ma','mb'])if(r.id){const t=fetchItem(id+r.id);const v=researchOf(t); addNote(v.name+' '+v.score,t.name)}
}
for(const [x,n]of Object.entries(caseRows))addNote(n[8],x)
for(const j of Archive.jobs)addNote(j[8],j[0])
for (const [k,d,r] of Archive.basic){const m=researchOf(indexCard(makeGood(k)));if(m)addNote(m.name+' '+m.score,k)}
for (const [key,code,,name] of Archive.recipes){const m=researchOf(indexCard(makeGood(name,{recipe:key,madeAt:byCode[code]?.id??-1})));if(m)addNote(m.name+' '+m.score,name)}
addNote('隔日车铃 时1引1','A02');addNote('隔席低音 听1','Z04')
return {kinds:set.size,extra,warn,missed:[...byMemory.keys()].filter(k=>!set.has(k))}

 })
 assert.deepEqual(align,{kinds:658,extra:[],warn:[],missed:[]})
 await page.click('#sound')
 const coverage=await page.evaluate(()=>{
  const ok=(v,n)=>{if(!v)throw Error(n)}
  const effects=new Set(),routes=new Set()
  ok(on,'未启声')
  for(const a of attrs){
   aspectGuide(a)
   const card=nameOfAttr(a),point=attributePoints(a,8)
   ok(sheet.querySelector('.guide button[aria-pressed=true]').textContent.includes(card),'手记缺少'+card)
   effects.add(resonance.markOf(a))
   const t=indexCard({id:'trial'+a,cat:1,name:card,score:point})
   ok(Object.keys(aspectMap(t)).length===2&&power(t,a)===3,'属性 '+card)
   S.items[t.id]=t
  }
  closeSheet()
  S.open=rooms.map(r=>r.id)
  for(const r of rooms){
   const t=indexCard({id:'s'+r.id,name:r.skill,cat:2,lv:8})
   if(r.id>24)ok(skillCuts[r.code]&&cardPrint.draw(t).includes(skillCuts[r.code]),'缺少画心 '+r.code)
   S.items[t.id]=t
  }
  ok(Object.keys(skillCuts).length===136,'画心总数')
  ok(noteFor(fetchItem('s0')).marks.includes('已满级')&&markDetail('已满级').includes('最高级'),'八级印记')
  for(const [i,w]of wilds.entries())for(const [route,a]of w[6].entries()){
   const t=fetchItem('trial'+a),v=rooms.find(r=>r.attr===a),skill=fetchItem('s'+v.id)
   const put=['p0',t.id,skill.id,null]
   active={kind:'trip',id:i,route,put}
   const x=tripScore()
   ok(pathKnown(i)&&x.ready&&x.value>=w[7],'配牌不够 '+w[0]+a)
   t.tired=true
   ok(!tripScore().ready,'疲劳可搜寻 '+w[0]+a)
   delete t.tired
   put[2]=null
   ok(!tripScore().ready,'无技艺可搜寻 '+w[0]+a)
   routes.add(a)
  }
  return [routes.size,effects.size]
 })
 assert.deepEqual(coverage,[16,16])
 console.log('回忆 658 种逐项核对，新增 136 幅技艺画心、16 枚相印、八处野外十六条搜寻路线通过')
}


async function loadedDesks(page){
 const p=page
 await p.evaluate(()=>{
  S.open=rooms.map(r=>r.id)
  S.study=S.open.slice()
  S.seen=S.open.slice()
  S.seals=plots.map((_,e)=>e)
  for(const r of rooms)S.items['s'+r.id]=indexCard({id:'s'+r.id,cat:2,lv:6,name:r.skill})
  for(const a of attrs)add(1,nameOfAttr(a),{attr:a,score:attributePoints(a,7)})
  S.notes={cases:{Q01:true}}
  paint()
  issueRelic('T07')
 })
 for(const [width,height]of [[1024,768],[1280,720],[1366,768],[1440,910]]){
  await p.setViewportSize({width,height})
  const bad=await p.evaluate(()=>{
   const errors=[]
   const test=(label,fn)=>{
    closeSheet();fn()
    if(sheet.scrollWidth>sheet.clientWidth+1)errors.push([label,'横向溢出'])
    const foot=sheet.querySelector('footer')?.getBoundingClientRect()
    if(!foot)return
    const hide=[...sheet.querySelectorAll('.slot,.paper-check')].some(s=>s.getBoundingClientRect().bottom>foot.top+1)
    if(hide||foot.bottom>innerHeight-115)errors.push([label,'控制区遮挡'])
   }
   test('校时',()=>{at(2);verifyAt('A02','setHand')})
   test('制作',()=>{at(5);startWork(5,workshops[5].recipes.length-1)})
   test('沏茶',()=>{at(17);teaPanel(17)})
   test('复验',()=>{at(12);verifyAt('B04','Q01')})
   test('合印',()=>ledger(3))
   test('六升七',()=>openPractice('s4'))
   if(!sheet.textContent.includes('堪舆馆')||!sheet.textContent.includes('Q01'))errors.push(['跨代复验','未指向已办的案子'])
   return errors
  })
  assert.deepEqual(bad,[],width+'px '+JSON.stringify(bad))
 }
 await p.evaluate(()=>{closeSheet();at(2);verifyAt('A02','setHand');sheet.querySelector('.paper-tools').scrollTop=999})
 const source=p.locator('#sheet .paper-tools [data-id=o2]')
 await p.click('#sheet [data-slot="0"]')
 assert(await source.evaluate(el=>el.classList.contains('fits-here')&&el.classList.contains('at-front')&&el.closest('.paper-tools').scrollTop===0))
 assert.equal(await p.evaluate(()=>active.put[0]),null)
 await p.dragAndDrop('#sheet .paper-tools [data-id=o2]','#sheet [data-slot="0"]')
 assert.equal(await p.evaluate(()=>active.put[0]),'o2')
 console.log('后期工位 · 四种桌面尺寸，候选单独滚动，点槽提到首排、拖动入槽、指明跨代复验地点')
}

async function roomHitTargets(page){
 // 在代序图打开时重绘已合印的房间。回屋后所有通往工位或实体卡的落点都应可用。
 await page.evaluate(()=>{
  S.seals=Archive.land.map((_,i)=>i)
  S.open=rooms.map(r=>r.id)
  S.study=[...S.open];S.seen=[...S.open]
  panorama(true);paint()
  useFurniture(0)
  if(active?.kind==='muse')throw Error('代序图误开工位')
 })
 for(const [width,height]of [[1440,910],[1280,720],[1024,768]]){
  await page.setViewportSize({width,height})
  const {counts,faults}=await page.evaluate(()=>{
   mapMode=true;paint()
   const faults=[],counts={targets:0,rooms:0}
   for(const r of rooms){
    if(!available(r))continue
    at(r.id)
    const root=$('r'+r.id),all=Array.from(root.querySelectorAll('.thing,.bench,.plaque'))
    if(all.filter(n=>n.matches('.bench')).length!==(r.id?2:1))faults.push(['missing',r.code])
    for(const el of all){
     const b=(el.matches('.bench')?el.querySelector('span'):el).getBoundingClientRect()
     const x=b.left+b.width/2,y=b.top+b.height/2,hit=document.elementFromPoint(x,y)
     if(!el.contains(hit))faults.push([r.code,el.dataset.id||el.textContent,hit?.closest('button')?.getAttribute('class')||hit?.closest('.room')?.id||hit?.tagName,x.toFixed(),y.toFixed()])
     counts.targets++
    }
    counts.rooms++
   }
   return {counts,faults}
  })
  assert.deepEqual(faults,[],width+' × '+height)
  assert.equal(counts.rooms,161)
  assert.equal(counts.targets,1331)
 }
 console.log('代序图返回 · 3 种窗口，161 间的 1331 个实物、工位、家具和匾额落点通过')
}

async function main(){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
 try{
  for(const task of [roomHitTargets,loadedDesks,impressions,modernJourney,gateAndCards,actualUI,busStory,allActions,allDesks,booksAndTree,trails]){
   if(process.argv.length===2||process.argv.slice(2).includes(task.name))await each(browser,task)
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
