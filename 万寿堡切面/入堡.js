function table(id,wall){
 const r=rooms[id];if(!available(r)||has(id)||wall===S.seals.includes(r.e)||!wall&&!S.puzzles.includes(id))return
 active={kind:'door',route:0,id,wall,slots:['开门人','技艺','属性','工具','食物','饮品'],put:Array(6).fill(null)}
 tableDraw()
}
function changePath(route){
 const a=active
 if(a?.kind==='trip')return changeTrip(route)
 if(a?.kind!=='door'||!pathsFor(rooms[a.id],a.wall)[route])return
 if(a.route!==route)delete a.witness
 a.route=route
 const {proof}=cases(rooms[a.id],a.wall,route)
 a.slots=['开门人','技艺','属性','工具','食物','饮品']
 if(proof)a.slots.push('旁证')
 a.put=a.slots.map((_,j)=>doorSlot(fetchItem(a.put[j]),rooms[a.id],a.wall,route,j)===j?a.put[j]:null)
 delete a.noteId
 tableDraw()
}
function routeTabs(paths,route){
 return '<div class="route-tabs">'+paths.map(([a,n],j)=>
  `<button type="button" data-route="${j}" aria-pressed="${j===route}" onclick="changePath(${j})"><i style="background:${aspectColors[a]}">${markInk[a]}</i>${a} ${n}</button>`).join('')+'</div>'
}
function slotFor(t,requested=-1){
 if(!active||!t||away(t))return -1
 if(active.kind==='verify')return verificationSlot(t,requested)
 if(active.kind==='door')return doorSlot(t,rooms[active.id],active.wall,active.route,requested)
 if(active.kind==='tea'||active.kind==='work')return workSlot(t)
 if(active.kind==='muse')return museFits(t,active.id)?0:-1
 if(active.kind==='practice')return practiceSlot(t)
 if(heldForStudy(t))return -1
 if(active.kind==='tavern')return t.cat===1&&t.tired?0:-1
 if(restNeeded(t))return -1
 if(active.kind==='read'&&S.study.includes(active.id))return -1
 if(active.kind==='read')return (t.cat!==8||validNote(t))&&basePower(t,bookPlan(active.id).attr)>0?({1:1,2:2,7:3,8:3})[t.cat]??-1:-1
 if(active.kind==='talk'){
  if(t.cat===1&&canInviteWith(contacts[active.id][2],t))return 1
  return !active.letter&&[4,5,6].includes(t.cat)?0:-1
 }
 if(active.kind==='trip')return hallClock.c.job?.site===active.id?-1:tripSlot(t,tripAspect(active))
 if(active.kind==='echo')return t.name===active.slots[0]?0:-1
 return -1
}
function returnTable(){if(active)tableDraw();else closeSheet()}
function tableDraw(){
 if(active.kind==='tea')return workPanel(active)
 if(active.kind==='verify')return verificationPanel()
 if(active.kind==='muse')return furniturePanel()
 if(active.kind==='practice')return practicePanel()
 if(active.kind==='tavern')return tavernPanel()
 if(active.kind==='read')return folioPanel()
 if(active.kind==='talk')return talkPanel()
 if(active.kind==='trip')return tripPanel()
 if(active.kind==='work')return workPanel(active)
 const a=active,r=rooms[a.id],wall=a.wall
 if(a.kind==='echo')return echoPanel(a)
 if(a.kind!=='door')return
 const x=tally(r,wall,a.put,a.route,a.witness),gate=wall&&r.e>0&&Archive.gates[r.e-1]
 const lead=gate?'合印 '+countEra(r.e-1)+' / '+gate[2]+'　根基 '+cap(r.e-1)+' ＋ '+(x.base-cap(r.e-1))+'　随行 '+x.hand+'，至多 '+x.limit:
  wall?'钥匙封已签收。试试本人、盘点法和山居架上的镜片。':r.plan.slip+'　·　'+r.plan.puzzle
 const tip=!x.key?'缺钥匙封':!x.unique?'只可增强一人一物，两段回忆不可重名':!a.put[0]?'请放入开门人':x.pass?'门闩松动':gate&&countEra(r.e-1)<+gate[2]?'还缺 '+(gate[2]-countEra(r.e-1))+' 枚合印':'还差 '+(x.need-x.total)+' 点'
 let h=paperHeading((wall?eras[r.e]+' · 界门':r.name)+'　'+x.attr+' '+x.total+' / '+x.need,x.attr)
 h+=routeTabs(pathsFor(r,wall),a.route)+'<p class="by">'+lead+'</p>'
 if(x.proof){
  const source=byCode[x.proof],applied=x.nums[6]===3
  const prompt=!a.put[6]?'放入「'+source.name+'」亲制的'+source.plan.out+'，可取旁证 ＋3。':
   applied?'旁证已合 ＋3　'+source.plan.out+'归还。':cmd('破题 ＋3','tryWitness()','yes')
  h+='<div class="witness">'+prompt+'<span>'+gate[7]+'</span></div>'
 }
 h+=`<div class="meter"><div style="width:${Math.min(100,x.total/x.need*100)}%"></div></div>`
 h+='<div class="slots">'+a.slots.map((n,j)=>`<div class="slot" data-slot="${j}">${a.put[j]?itemBtn(fetchItem(a.put[j]),'slot')+'<small>＋'+x.nums[j]+'</small>':n}</div>`).join('')+'</div>'
 h+=`<div class="pair"><span>${tip}</span><div>${cmd('看合印','ledger()')}${cmd(wall?'开启界门':'开门','resolveTable()','yes',!x.pass)}</div></div>`
 h+='<p class="by">拖「'+x.attr+'」回忆到人或物上可加分。饭茶消耗，属性疲劳至明晨。</p>'
 const list=owned().filter(t=>slotFor(t)>=0&&!a.put.includes(t.id))
 const rows=[]
 for(const t of list.sort((a,b)=>slotFor(a)-slotFor(b)||power(b,x.attr)-power(a,x.attr))){
  const q=!t.boost&&[5,6].includes(t.cat)&&rows.find(p=>!p.t.boost&&p.t.name===t.name&&p.t.score===t.score)
  if(q)q.n++;else rows.push({t,n:1})
 }
 h+='<div class="loose">'+rows.map(q=>itemBtn(q.t,'pool',q.n)).join('')+'</div>'
 dialog(h,true,roomPaper(r))
}
function place(id,to=-1){
 if(!active)return
 const t=fetchItem(id)
 if(!t)return
 if(away(t))return notice('这张牌正在使用中')
 active.noteId=id
 clearTimeout(peekTimer);clearTimeout(noteHold)
 noteInfo(noteBase=noteFor(t))
 const slot=active.kind==='practice'?practiceSlot(t,to):slotFor(t,to)
 if(active.kind==='practice'&&slot<0)return notice('请放入不同内容的同系心得或回忆。')
 if(slot<0&&t?.tired)return notice('此牌已疲劳，明早恢复，或去乌溪镇听雨酒馆歇脚。')
 if(slot<0)return notice('这件物品用不上')
 if(to!==-1&&slot!==to){notice('试试放进「'+active.slots[slot]+'」');return}
 if(active.put[slot]!==id&&active.put.includes(id))return notice('同一件东西只能放一处')
 if(active.kind==='door'&&slot===6)delete active.witness
 active.put[slot]=active.put[slot]===id?null:id;fx(t,true);tableDraw()
}
function tryWitness(){
 const a=active
 if(a?.kind!=='door'||!a.wall||a.route!==1||!a.put[6])return
 const r=rooms[a.id],t=fetchItem(a.put[6])
 if(!owned().includes(t)||doorSlot(t,r,true,1,6)!==6)return
 a.witness=t.id
 tableDraw()
 resonance.onCard(cases(r,true,1).attr,t.id)
}
function resolveTable(){
 if(!active)return
 let a=active,r=rooms[a.id]
 if(a.kind==='echo'){
 if(!a.put[0]||!roomReady(a.id)||current!==a.id||slotFor(fetchItem(a.put[0]))!==0||!owned().includes(fetchItem(a.put[0])))return
 S.echoes??=[];if(S.echoes.includes(a.id))return
 runHallJob({kind:'echo',room:a.id,reserved:[a.put[0]],label:stations[a.id][0]+' · '+r.name,minutes:PLAN.echo});return
 }
 if(a.kind==='door'){
 if(has(a.id)||!available(r)||a.wall===S.seals.includes(r.e)||!a.wall&&!S.puzzles.includes(a.id)||!tally(r,a.wall,a.put,a.route,a.witness).pass)return
 if(a.put[2]){if(restNeeded(fetchItem(a.put[2])))return;tire(a.put[2])}
 for(const id of a.put.slice(3,6))if(id)recordUse(fetchItem(id),r)
 if(a.witness&&a.witness===a.put[6])recordUse(fetchItem(a.witness),r)
 for(let id of a.put.slice(4,6))if(id)serveCup(id)
 if(a.wall){if(!S.seals.includes(r.e))S.seals.push(r.e)}else S.open.push(a.id)
 const greeting=helpedBy(fetchItem(a.put[0]))
 closeSheet();paint();at(a.id);tone(233,.8);tone(349,.7,.08,.19);tone(466,.7,.085,.38)
 notice((a.wall?'界门已开。再叩门，解开第一间屋的机关。':r.name+'　已开启。点书研读，拖起原物细看。')+greeting)
 }else if(a.kind==='work'||a.kind==='tea')finishWork(a)
}
function pourSound(){
 hiss(1200,.9,.16);for(let i=0;i<9;i++)tone(530+i*55,.09,.04,.072*i)
}
function ledger(e=-1){
 if(e<0)e=focusMode==='region'?region:focusMode==='room'?Math.max(0,rooms[current].e):Math.max(0,...S.seals)
 const p=plots[e],gate=Archive.gates[e],next=plots[e+1]?.list[0],n=countEra(e)
 const nav=plots.map((p,j)=>cmd(p.era+' '+countEra(j)+'/'+p.num,'ledger('+j+')',j===e?'yes':'')).join('')
 const group=p.list.map(({id,name,code})=>{
  const r=rooms[id],reachable=available(r)
  const state=bonded(id)?'合印':has(id)?S.study.includes(id)?'验物':S.seen.includes(id)?'读书':'待查':reachable?S.seals.includes(e)?'叩门':'界门':'未至'
  return cmd('<small>'+code+'</small> '+(reachable||exhibiting?name:'封存')+'　'+state,'closeSheet();enter('+id+')',bonded(id)?'done':'',!reachable&&!exhibiting)
 }).join('')
 let passage=''
 if(gate){
  const [_,from,target,need,a,b,item,verb]=gate
  passage='<p>通往'+eras[e+1]+'　'+a+' / '+b+' '+need+'　·　合印 '+n+' / '+target+'　·　'+from.split(' ').map(labelOf).join(' 或 ')+'</p>'+
   '<p class="by">底分 '+cap(e)+'　合印加 '+(bonus(e+1,true)-cap(e))+'　随行上限 '+(need-cap(e)-12)+'。'+b+' 路可带「'+byCode[item].plan.out+'」。'+verb+'。</p>'+
   cmd(S.seals.includes(e+1)?'已通往'+plots[e+1].era:'试下一界','closeSheet();enter('+next.id+')','yes',!canTouch(e+1))
 }
 dialog(heading('书物合印　·　'+eras[e],p.year+'　开门、读书、验原物三件齐备，记一枚合印。')+
  '<div class="ledger-tabs">'+nav+'</div><div class="ledger-rooms">'+group+'</div>'+passage+
  cmd('看本区','closeSheet();overview('+e+')')+cmd('返回','returnTable()'),true)
}
function aspectGuide(a='识'){
 const row=aspectRows[a],line=Archive.branches.find(v=>v[1].includes(a)),v=Archive.wild.find(v=>v[2].includes(a))
 const stock=owned(true).filter(t=>t.cat===2&&basePower(t,a)>0)
 const skills=stock.map(t=>cmd(t.name+' '+basePower(t,a),`inspect('${t.id}')`,'',away(t))).join('')
 dialog(heading('十六相　／　'+line[0]+'枝','两相同枝，入席时要选其中一相。点印看用法。',a)+
  '<div class="route-tabs guide">'+attrs.map(b=>`<button aria-pressed="${a===b}" onclick="aspectGuide('${b}')"><i style="background:${aspectColors[b]}">${markInk[b]}</i>${b}　${nameOfAttr(b)}</button>`).join('')+
  '</div><div class="aspect-sample">'+resonance.markOf(a)+'<div>'+row[2]+'　·　'+row[4]+'<small>'+row[5]+'</small>留忆　'+row[3]+'</div></div><p>可去'+v[0]+'搜寻　·　额外发现需 '+a+v[5]+'。</p>'+
  '<h3>已会技艺　'+a+'</h3>'+(skills||'<p>还没读到这一门。</p>')+
  cmd('回手记','help()')+cmd('古樟','closeSheet();hallClock.wisdom()','yes'),true)
 resonance.play(a)
}
function help(){
 dialog(heading('看守人手记','一九九六年　／　拖曳空处移动镜头，滚轮缩放，空格暂停，T 开智慧树。')+
 (S.suspended||[]).map(id=>cmd('揭开旧印 · '+fetchItem(id).name,`claimLegacy('${id}')`)).join('')+cmd('十六相','aspectGuide()','yes')+cmd('看合印','ledger()')+cmd('回到住处','closeSheet();at(0)')+cmd(ambience.enabled()?'暂停动景':'开启动景','ambience.toggle();help()')+
 '<h3>先从山居出发</h3><p>身上有钥匙封。把本人、盘点法、镜片放到现代界门对应的槽位，识正好够 4 点。进界后，收发室还要解门签、请人叩门。在相性印之间切换，可以另找办法。悬停卡槽会照亮可用的牌。</p>'+
 '<h3>书与物</h3><p>红菱标着未读书。首读给一至四页心得和回忆，重读只留回忆。把原物拖到右侧「观物」。每间屋的书物对上，记一枚合印。点门下匾额看工图，能找齐原料、制作专作、试技艺或带案证去别处对照。物件可拖到亮起的搁板上，也可拖回抽屉。点书可换摆法。</p>'+
 '<h3>技艺与古樟</h3><p>点心得领会对应技艺。已会这一门，余下的同名心得可作永存回忆。点技艺研习，投入有一相相同、内容各异的心得和回忆。每门技艺一局只能落印一次。拖进相合且不超过技艺等级的空席，选定一面，翻牌后点牌背领属性。技艺仍可研习、开门和制作。</p>'+
 '<h3>人情和日用</h3><p>到便民摊借灶、泡茶、做木直尺。其他工位要先开房。茶饼沏三盏，茶叶两盏，把壶拖到空盏上。收发室开后花 3 元请人，合作三次可用一张同相属性相邀。卯时帮手离开。外出需要人、同相属性和技艺，工具自选。六小时后回原地拾取。酒馆抹桌赚 3 元。</p>'+
 '<h3>卯时换日</h3><p>属性用后疲劳，到早晨六点恢复，也可到听雨酒馆付三元歇一小时。把回忆拖给人或物增强对应相性，增益至明早。日忆到下个卯时消散，季忆在换季时消散。已开工的牌锁到结算，取消后补烧已到期的旧牌。点左上计时环可中止。点日期查看时历，进度按出身自动保存在本机。</p>'+
 '<a href="../策划/十六相性/全堡图录.html" target="_blank" rel="noopener">全堡图录（含剧透）</a>　'+cmd('重开试验','restart()'))
}
function restart(){if(confirm('重置当前出身的自动进度？其他出身和手动存档保留。')){S=startLife(init(),activeLife);loadSkills();storyDay(1);current=0;closeSheet();hallClock.reset();hallClock.c.season=2;hallClock.c.t=630;S.time=hallClock.c;hallClock.render();paint();at(0)}}
function pickupTip(t){
 if(!t)return ''
 return t.name+(itemFamily(t)?' · '+itemFamily(t):'')+(t.cat===7?' · '+hallClock.life(memoryLong(t)):'')+'　'+formatPoints(availableScore(t))+(t.cat===3?'　点读 · 拖动摆放':'')
}
function surfaceUnder(x,y){
 let el=document.elementFromPoint(x,y),rr=el?.closest('.room')
 if(!rr)return null
 let r=rooms[+rr.dataset.r];if(!has(r.id))return null
 const dx=(x-tx)*2/scale-r.x,dy=(y-ty)*2/scale-r.y
 let l=surfaces(r).findIndex(b=>dx>b.x-9&&dx<b.x+b.len+9&&dy>b.y-63&&dy<b.y+9)
 return l<0?null:{r,l,x:dx-surfaces(r)[l].x,el:rr.querySelector('[data-l="'+l+'"]')}
}
// 仅在拖动实物时显出观物落点。预览和拖动不预扣物件。
const studyDrop=$('studyDrop')
function beginItemDrag(g,t){
 if(!allowed(t)||!['room','bag','note','list','folio'].includes(g.from))return
 dismissItem()
 if(t.loc){
  const index=drawers.findIndex(types=>types.includes(trayKind(t)))
  g.tray=$('dock').querySelector('[data-i="'+index+'"]')
  g.tray?.classList.add('receiving')
 }
 if(t.cat===3||!veil.hidden&&g.from!=='list')return
 const original=t.cat===4&&t.source!==undefined
 const m=original?{name:memoryName(t.source),minutes:PLAN.look,attr:rooms[t.source].attr}:researchOf(t)
 if(!m)return
 g.observe=original?'original':'ordinary'
 const verb=m.consume?m.verb:'观物'
 g.blocked=hallClock.busy()?'先等手头的事办完':!original&&!m.consume&&hasMemory(m.name)?'已记住「'+m.name+'」':''
 studyDrop.classList.toggle('blocked',!!g.blocked)
 studyDrop.innerHTML='<i>'+hallMarks.draw(m.consume?kinds[t.cat]:'识')+'</i><div><b>'+verb+' · '+timeLabel(m.minutes)+'</b><small>'+(g.blocked||m.name+(m.consume?' · 消耗一份':''))+'</small></div>'
 studyDrop.hidden=false
}
function stow(t){
 if(away(t))return
 if(!veil.hidden)closeSheet()
 if(t.cat===5)S.materialFilter=''
 setPlace(t,null)
 tab(trayKind(t))
 const tray=$('dock').querySelector('[data-i="'+drawers.findIndex(types=>types.includes(trayKind(t)))+'"] .inside')
 const item=[...tray.querySelectorAll('.thing')].find(el=>el.dataset.id===t.id||(S.stack&&alike(t,fetchItem(el.dataset.id))))
 if(item){
  item.scrollIntoView({block:'nearest',inline:'nearest'})
  item.animate([{filter:'drop-shadow(0 0 7px #ffe699)'},{filter:'none'}],{duration:480})
 }
 fx(t,true)
}
// 回忆只在明确落到人或物上时消耗。研读、研习等专用槽仍按原规则放牌。
function boostTarget(el){
 const card=el?.closest('.thing[data-id]')||el?.closest('.slot')?.querySelector('.thing[data-id]')
 const t=fetchItem(card?.dataset.id)
 if(t&&[0,4,6].includes(t.cat))return t
}
function enhanceOptions(m,t){
 const route=active?.kind==='door'?cases(rooms[active.id],active.wall,active.route).attr:active?.kind==='trip'?tripAspect(active):null
 return shares(m,t).filter(a=>!route||a===route)
}
function boostError(m,t){
 if(heldForStudy(t)||heldForStudy(m)||active?.put?.includes(m.id))return '这张牌正在使用'
 if(t.brew)return '壶中的茶须先分一盏'
 if(!enhanceOptions(m,t).length)return '回忆须与目标和当前路线有同一相'
 if(active?.kind==='door'&&active.put.includes(t.id)){
  if(active.put[6]===t.id)return '旁证只取破题的三点，增强请用在随行槽'
  const a=cases(rooms[active.id],active.wall,active.route).attr
  const rest=active.put.slice(0,6).map(fetchItem).filter(v=>v!==t&&v?.boost?.attr===a)
  if(rest.some(v=>v.boost.name===m.name))return '同一段回忆不能重复计分'
  if(t.cat!==0&&rest.some(v=>v.cat!==0))return '一次只能增强一人一物'
 }
 return ''
}
function showBoost(g,el,x,y){
 const m=fetchItem(g.id),t=boostTarget(el),tip=$('tip')
 let text='拖到同相的人或物上 · '+formatPoints(aspectMap(m))+' 至明晨'
 if(t){
  const error=boostError(m,t)
  text=error||t.name+' · '+enhanceOptions(m,t).map(k=>k+' '+power(t,k)+' → '+(basePower(t,k)+basePower(m,k))).join(' 或 ')+(t.boost?'　替换「'+t.boost.name+'」':'　消耗「'+m.name+'」')
  if(!error)el.closest('.slot,.thing')?.classList.add('aim')
 }
 tip.textContent=text
 tip.style.display='block'
 tip.style.left=Math.max(4,Math.min(x-tip.offsetWidth/2,innerWidth-tip.offsetWidth-4))+'px'
 tip.style.top=(y<110?y+55:y-100)+'px'
}
function boostWithMemory(m,t,chosen){
 if(!owned().includes(t)||!owned().includes(m)||!asMemory(m))return
 const error=boostError(m,t)
 if(error)return notice(error)
 const options=enhanceOptions(m,t)
 if(!chosen&&(options.length>1||t.boost)){
  const was=t.boost?'会失去「'+t.boost.name+'」的增强。':''
  const card={...noteFor(t),body:was+'选一相，消耗「'+m.name+'」，增强到明晨。',
   actions:options.map(a=>cmd(a+' ＋'+basePower(m,a),`boostWithMemory(fetchItem('${m.id}'),fetchItem('${t.id}'),'${a}')`,'yes')).join('')+cmd('取消','dismissItem()')}
  if(active){noteInfo(card);noteBase=card}else pinItem(t,card)
  return
 }
 const attr=chosen||options[0]
 if(!options.includes(attr))return
 t.boost={name:m.name,attr,points:basePower(m,attr)}
 delete S.items[m.id]
 if(t.loc)roomItems(t.loc[0])
 drawDock();save()
 if(active)tableDraw()
 else previewItem(t)
 resonance.onCard(attr,t.id)
 notice(t.name+' · '+attr+' ＋'+t.boost.points+'，明晨卯时散去')
}
function before(e){
 let id=e.target.closest('.thing')?.dataset.id,t=fetchItem(id)
 if(!t||away(t)||mouse||exhibiting)return
 e.preventDefault();let el=e.target.closest('.thing')
 mouse={id,type:'item',p:e.pointerId,x:e.clientX,y:e.clientY,el,from:el.dataset.from};fx(t);$('tip').style.display='none'
}
function move(e){
 let x=e.clientX,y=e.clientY
 if(!mouse){
 let el=e.target.closest('.thing'),tip=$('tip')
 if(el&&!exhibiting&&!veil.classList.contains('paper')&&!veil.hidden){tip.textContent=pickupTip(fetchItem(el.dataset.id));tip.style.display='block';tip.style.left=Math.max(2,Math.min(x+12,innerWidth-tip.offsetWidth-12))+'px';tip.style.top=Math.max(4,y-56)+'px'}else tip.style.display='none'
 return
 }
 let g=mouse
 if(e.pointerId!==g.p)return
 let dx=x-g.x,dy=y-g.y
 if(!g.drag&&Math.hypot(dx,dy)<5)return
 g.drag=true
 if(g.type==='pan'){tx=g.tx+dx;ty=g.ty+dy;pose();return}
 if(g.type==='rail'){pull(g,y);return}
 if(!g.ghost){
 let t=fetchItem(g.id),el=g.el.cloneNode(true)
 el.classList.add('ghost');el.removeAttribute('data-id');el.style.cssText='width:74px;height:90px';el.querySelector('small')?.remove()
 document.body.append(el);g.ghost=el;g.el.style.opacity='.32'
 if(asMemory(t)&&g.from==='bag'&&(veil.hidden||['door','trip'].includes(active?.kind))){
  g.enhance=true
  dismissItem()
  for(const node of document.querySelectorAll('.thing[data-id]')){
   const recipient=boostTarget(node)
   if(recipient&&!boostError(t,recipient))node.classList.add('can-boost')
  }
 }
 if(!active||g.from==='folio')beginItemDrag(g,t)
 if(allowed(t)&&veil.hidden)document.body.classList.add('moving')
 }
 g.ghost.style.left=x+'px';g.ghost.style.top=y+'px'
 document.querySelectorAll('.aim').forEach(x=>x.classList.remove('aim'))
 const hover=document.elementFromPoint(x,y)
 if(g.enhance)showBoost(g,hover,x,y)
 else if(g.observe&&studyDrop.contains(hover))studyDrop.classList.add('aim')
 else if(active){let aim=hover?.closest('.slot');if(aim&&+aim.dataset.slot===(active.kind==='practice'?practiceSlot(fetchItem(g.id),+aim.dataset.slot):slotFor(fetchItem(g.id),+aim.dataset.slot)))aim.classList.add('aim')}
 else if(hover?.closest('.bench')&&[1,5].includes(fetchItem(g.id)?.cat))hover.closest('.bench').classList.add('aim')
 else surfaceUnder(x,y)?.el.classList.add('aim')
 if(veil.hidden&&y<innerHeight-$('dock').offsetHeight&&(x<38||x>innerWidth-38)){tx+=x<38?12:-12;pose()}
}
function release(e){
 let g=mouse;if(!g||e.pointerId!==g.p)return
 const droppedOnStudy=g.observe&&studyDrop.contains(document.elementFromPoint(e.clientX,e.clientY))
 studyDrop.hidden=true
 g.tray?.classList.remove('receiving')
 if(g.enhance){
  $('tip').style.display='none'
  document.querySelectorAll('.can-boost').forEach(el=>el.classList.remove('can-boost'))
 }
 mouse=null;document.body.classList.remove('moving')
 document.querySelectorAll('.aim').forEach(x=>x.classList.remove('aim'))
 if(g.ghost){g.ghost.remove();g.el.style.opacity=''}
 if(e.type==='pointercancel'){if(g.rail)drawDock();return}
 if(g.type==='pan'){
 if(g.drag){handling=true;setTimeout(()=>handling=false,60)}
 return
 }
 if(g.type==='rail'){finishPull(g);return}
 let t=fetchItem(g.id),target=document.elementFromPoint(e.clientX,e.clientY)
 if(!t)return
 if(g.enhance){
  const recipient=boostTarget(target)
  if(recipient)return boostWithMemory(t,recipient)
  const neighbor=fetchItem(target?.closest('#dock .thing')?.dataset.id)
  if(neighbor?.cat!==t.cat)return
 }
 if(droppedOnStudy){
  if(g.blocked||hallClock.busy())return notice(g.blocked||'先等手头的事办完')
  if(!veil.hidden)closeSheet()
  return g.observe==='original'?study(t.source,true):observe(t.id)
 }
 if(g.drag&&t.loc&&['folio','list'].includes(g.from)&&target?.closest('#dock'))return stow(t)
 if(g.from==='folio'||g.from==='note'&&!g.drag)return
 if(atTable()&&['bag','room'].includes(g.from)){
 const sl=target?.closest('.slot')
 if(!g.drag||sl)chooseCard(e,g.id,sl&&g.drag?+sl.dataset.slot:-1,g.from)
 return
 }
 if(g.from==='pool'||g.from==='slot'){
 let sl=target?.closest('.slot')
 if(!g.drag||sl||g.from==='slot')chooseCard(e,g.id,sl&&g.drag?+sl.dataset.slot:-1,g.from)
 return
 }
 if(!g.drag)return inspect(t.id)
 if(g.from==='list')return
 let bench=target?.closest('.bench')
 if(bench&&t.cat===1&&furnishing[bench.dataset.muse??bench.dataset.bench])return useFurniture(+(bench.dataset.muse??bench.dataset.bench),g.id)
 if(bench?.dataset.bench!==undefined&&t.cat===5)return +bench.dataset.bench===STALL?visitStall(t):dropIngredient(+bench.dataset.bench,t)
 const targetItem=fetchItem(target?.closest('.thing')?.dataset.id)
 if(t.cat===5&&teaPortions[t.name]&&targetItem?.id==='kettle')return teaPanel(teaStation(),t)
 if(t.id==='kettle'&&targetItem?.name==='茶盏')return pourAtCup(t,targetItem)
 if(t.name==='茶盏'&&targetItem?.id==='kettle')return pourAtCup(targetItem,t)
 let neighbor=target?.closest('[data-from="bag"]')
 if(g.from==='bag'&&neighbor&&g.id!==neighbor.dataset.id&&!(t.name==='铜壶'&&fetchItem(neighbor.dataset.id).name==='茶盏')){
 let arr=Object.keys(S.items).filter(k=>k!==g.id);arr.splice(arr.indexOf(neighbor.dataset.id),0,g.id)
 S.items=Object.fromEntries(arr.map(k=>[k,S.items[k]]));S.sort=false;drawDock();save();return
 }
 if(!allowed(t))return notice('人物、属性、回忆与技艺请放在案头使用')
 let other=fetchItem(target?.closest('.thing')?.dataset.id)
 if(t.cat===5&&other?.cat===4&&other.loc&&other.loc[0]===other.source&&workshops[other.source])return dropIngredient(other.source,t)
 if(t.name==='铜壶'&&other?.name==='茶盏')return pourAtCup(t,other)
 if(target?.closest('#dock'))return stow(t)
 let spot=surfaceUnder(e.clientX,e.clientY)
 if(!spot)return notice('松在亮起的搁板、桌案或地板上')
 let v=findPlace(t,spot.r,spot.l,spot.x)
 if(!v)return notice('这段放不下了，试试另一层')
 setPlace(t,v);fx(t,true)
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||mouse)return
 if(e.target.closest('.thing')&&!exhibiting)return before(e)
 let rail=e.target.closest('.handle')
 if(!rail&&!e.target.closest('#view'))return
 mouse={p:e.pointerId,type:rail?'rail':'pan',rail,origin:rail?.closest(".tray").offsetHeight,x:e.clientX,y:e.clientY,tx,ty}
})
document.addEventListener('pointermove',move);document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
document.addEventListener('click',e=>{
 if(handling){e.preventDefault();e.stopImmediatePropagation();return}
 let el=e.target.closest('.thing')
 if(el&&e.detail===0&&!exhibiting&&!mapMode){if(['slot','pool'].includes(el.dataset.from)||active&&veil.classList.contains('paper')&&['bag','room'].includes(el.dataset.from))place(el.dataset.id);else inspect(el.dataset.id)}
 if(e.target===veil)closeSheet()
},true)
$('view').addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0011),e.clientX,e.clientY)},{passive:false})
$('view').addEventListener('dblclick',e=>{let r=e.target.closest('.room');if(r&&veil.hidden)at(+r.dataset.r)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(pinnedId){dismissItem();return}if(veil.hidden){if(exhibiting)exhibit();else panorama()}else closeSheet()};if(exhibiting||mapMode)return;if(veil.hidden&&e.key==='0')tab('全部');if(veil.hidden&&/^[1-8]$/.test(e.key))tab(kinds[+e.key-1])})
window.addEventListener('resize',()=>{drawDock();refocus()})
window.addEventListener('blur',()=>{if(mouse)release({pointerId:mouse.p,type:'pointercancel'})})
moveCollection();hallClock=installHallTime();paintTheme();paperGrain();$('land').innerHTML=mountainTown()+county()+ledges()+waterworks();landscapeControls();paint();goOut('county')
if(location.hash==='#atlas')atlasAll();if(location.hash==='#section')exhibit()
installRegister()

