function table(id,wall){
 let r=rooms[id];if(!available(r)||has(id)||wall===S.seals.includes(r.e)||!wall&&!S.puzzles.includes(id))return
 active={kind:'door',id,wall,slots:['开门人','手艺','属性','工具','食物','饮品'],put:Array(6).fill(null)}
 tableDraw()
}
function slotFor(t){
 if(!active||!t||away(t))return -1
 if(active.kind==='tea')return t.cat===5&&teaPortions[t.name]?0:-1
 if(active.kind==='muse')return t.cat===1&&!restNeeded(t)?0:-1
 if(active.kind==='practice')return practiceSlot(t)
 if(heldForStudy(t))return -1
 if(active.kind==='tavern')return t.cat===1&&t.tired?0:-1
 if(restNeeded(t))return -1
 if(active.kind==='read'&&S.study.includes(active.id))return -1
 if(active.kind==='read')return (t.cat!==8||validNote(t))&&t.attr===rooms[active.id].attr?({1:1,2:2,7:3,8:3})[t.cat]??-1:-1
 if(active.kind==='talk'){
  if(t.cat===1&&canInviteWith(village[active.id][2],t))return 1
  return !active.letter&&[4,5,6].includes(t.cat)?0:-1
 }
 if(active.kind==='trip')return hallClock.c.job?.site===active.id?-1:tripSlot(t,wilds[active.id][1])
 if(active.kind==='echo')return t.name===active.slots[0]?0:-1
 if(active.kind==='work'){
  const j=workRecipe(active.id,active.n)
  return j&&t.cat===5?j.needs.indexOf(t.name):-1
 }
 if(t.empty&&!itemScore(t,rooms[active.id].attr))return -1
 if([1,2].includes(t.cat)&&t.attr!==rooms[active.id].attr)return -1
 if(t.cat===4)return (t.attr||t.boost)&&itemScore(t,rooms[active.id].attr)?3:-1
 if(t.cat===6)return (t.food||t.icon)==='饭'?4:5
 return ({0:0,1:2,2:1})[t.cat]??-1
}
function returnTable(){if(active)tableDraw();else closeSheet()}
function tableDraw(){
 if(active.kind==='tea')return drawTea()
 if(active.kind==='muse')return furniturePanel()
 if(active.kind==='practice')return practicePanel()
 if(active.kind==='tavern')return tavernPanel()
 if(active.kind==='read')return folioPanel()
 if(active.kind==='talk')return talkPanel()
 if(active.kind==='trip')return tripPanel()
 if(active.kind==='work')return workPanel(active)
 let a=active,r=rooms[a.id],wall=a.wall,door=a.kind==='door',x=door?tally(r,wall,a.put):null
 if(a.kind==='echo')return echoPanel(a)
 if(!door)return
 const can=x.pass
 let h=''
 h+=heading((wall?eras[r.e]+'　界门':r.name)+'　／　'+r.attr+' '+x.total+' / '+x.need,
 wall&&r.e?'可提前试门。前区每一组书物合印 ＋2，开门人及随身增益最多 10 点。':'先放一位开门人，主角或受邀的帮手均可。强化卡与工具需同门上属性相合。',r.attr)
 h+=`<div class="meter"><div style="width:${Math.min(100,x.total/x.need*100)}%"></div></div><div class="pair"><div>${r.e?'前区根基 '+x.base+'　':''}${!a.put[0]?'请放入开门人':can?'门闩松动，可以开了':'还差 '+(x.need-x.total)+' 点'}${wall&&r.e?'　'+eras[r.e-1]+' '+countEra(r.e-1)+'/8 组':''}</div><div>${cmd('看合印','ledger()')}</div></div>`
 h+='<div class="slots">'+a.slots.map((n,j)=>`<div class="slot" data-slot="${j}">${a.put[j]?itemBtn(fetchItem(a.put[j]),'slot')+'<small>＋'+x.nums[j]+'</small>':n}</div>`).join('')+'</div>'
 h+=`<div class="pair"><div>拖「${r.attr}」回忆到人或物上可加分。饭茶用完消耗，属性牌疲劳至明晨。</div>${cmd(wall?'开启界门':'开门','resolveTable()','yes',!can)}</div>`
 let list=owned().filter(t=>slotFor(t)>=0&&!a.put.includes(t.id))
 let rows=[];for(let t of list.sort((a,b)=>slotFor(a)-slotFor(b))){
 let q=!t.boost&&rows.find(p=>!p.t.boost&&p.t.name===t.name&&p.t.cat===t.cat)
 if(q)q.n++;else rows.push({t,n:1})
 }
 h+='<div class="loose">'+rows.map(q=>itemBtn(q.t,'pool',q.n)).join('')+'</div>'
 h+='<p class="by">可从抽屉或上方候选中拖牌，点已放入的牌可取回。'+(wall?'界门与内部房门各开一次。':'')+'</p>'
 dialog(h,true,roomPaper(r))
}
function place(id,to=-1){
 if(!active)return
 const t=fetchItem(id)
 if(!t)return
 if(away(t))return notice('这张牌正在外出搜寻')
 active.noteId=id
 clearTimeout(peekTimer);clearTimeout(noteHold)
 noteInfo(noteBase=noteFor(t))
 const slot=active.kind==='practice'?practiceSlot(t,to):slotFor(t)
 if(active.kind==='practice'&&slot<0)return notice('请放入不同内容的同系心得或回忆。')
 if(slot<0&&t?.tired)return notice('此牌已疲劳，明早恢复，或去乌溪镇听雨酒馆歇脚。')
 if(slot<0)return notice('这件物品用不上')
 if(to!==-1&&slot!==to){notice('试试放进「'+active.slots[slot]+'」');return}
 active.put[slot]=active.put[slot]===id?null:id;fx(t,true);tableDraw()
}
function resolveTable(){
 if(!active)return
 let a=active,r=rooms[a.id]
 if(a.kind==='echo'){
 if(!a.put[0]||!roomReady(a.id)||current!==a.id||slotFor(fetchItem(a.put[0]))!==0||!owned().includes(fetchItem(a.put[0])))return
 S.echoes??=[];if(S.echoes.includes(a.id))return
 runHallJob({kind:'echo',room:a.id,label:stations[a.id][0]+' · '+r.name,minutes:PLAN.echo});return
 }
 if(a.kind==='door'){
 if(has(a.id)||!available(r)||a.wall===S.seals.includes(r.e)||!a.wall&&!S.puzzles.includes(a.id)||!tally(r,a.wall,a.put).pass)return
 if(a.put[2]){if(restNeeded(fetchItem(a.put[2])))return;tire(a.put[2])}
 for(let id of a.put.slice(4))if(id)serveCup(id)
 if(a.wall){if(!S.seals.includes(r.e))S.seals.push(r.e)}else S.open.push(a.id)
 const greeting=helpedBy(fetchItem(a.put[0]))
 closeSheet();paint();at(a.id);tone(233,.8);tone(349,.7,.08,.19);tone(466,.7,.085,.38)
 notice((a.wall?'界门已开。再叩门，解开第一间屋的机关。':r.name+'　已开启。点书研读，拖起原物细看。')+greeting)
 }else if(a.kind==='work')finishWork(a)
}
function pourSound(){
 hiss(1200,.9,.16);for(let i=0;i<9;i++)tone(530+i*55,.09,.04,.072*i)
}
function ledger(){
 dialog(heading('书物合印','各区八室。读书与验物不分先后。同一间两项齐全才得一印。')+
 eras.map((n,e)=>'<h3>'+n+'　'+countEra(e)+'/8　'+(e<2?'下一道界门 '+gateNeed(e+1):'试篇终区')+'</h3>'+
 rooms.filter(r=>r.e===e).map(r=>cmd(r.name+'　'+(!has(r.id)?'未开':bonded(r.id)?'已合印':S.study.includes(r.id)?'缺物':S.seen.includes(r.id)?'缺书':'待查'),(has(r.id)?'closeSheet();at('+r.id+');roomNotes('+r.id+')':'closeSheet();enter('+r.id+')'))).join('')).join('')+
 cmd('返回','returnTable()'),true)
}
function help(){
 dialog(heading('看守人手记','一九九六年　／　按住空处拖动画面，滚轮缩放。')+
 '<p>点上方日期查看时历，空格暂停，卯时回到一倍速，T 开智慧树。普通回忆在次日卯时淡去，长存回忆留到换季。把原物拖到「观物」可重温。属性牌出力后疲劳，明晨卯时复原。想当天再用，可到乌溪镇听雨酒馆付三元歇一小时。读书、观物、搜寻与制作开始后，点环形计时器可以中止。操作窗内照常计时，想慢慢选牌可按空格暂停。</p><p>大地图向西到乌溪镇，向东到山岭与河滩。点镇上招牌进店，点人像交谈。搜寻需同行人、当地相性的属性和技艺，可选带同相工具。一趟六小时，随行人物、卡牌和工具都要等归来才能再用。到原地拾取收获，只有投入的属性会疲劳。点上方「山居」看住处，点「现代」看调查站。全堡远景下先点界门靠近，再点它选人。开现代界门可用人物、盘点法和一件带「识」的器物，或用人物和「识」属性牌。点日期查看出身对应的线索。开过界门，第一间屋仍要单独解谜，选人开门。</p><p>书上红菱表示尚未读过。读完书，把同室的原物拖到右侧「观物」，办完就能合印。点击屋底匾额可找书查物。起步可到乌溪镇便民摊煮粥、泡粗茶、做木直尺。解锁收发室后，可发信或到镇上花 '+inviteFee+' 元请人。与同一人开门或搜寻满 '+friendAt+' 次，可用属性牌相邀，用后疲劳。帮手明晨卯时回镇。正在计时的帮手和回忆会留到结算，失败或中止时过期的回忆化灰，新得的回忆算当天的。灶台和工位只在对应房间里使用，点案头的铜牌或把材料拖到原物或铜牌上。现代伙房能做饭泡茶，机修间能做工具。不同年代各有自己的做法。开到区域东端任一房便能试探下一区。首读新书得一至四页永存心得，再读只重温该书的回忆。点心得可领会尚未学会的技艺。点技艺研习升级，或拖到智慧树同系空位，点槽下的「翻牌」。技艺盖印归还，再点一次牌背即可获得属性牌。每门只收一张技艺牌，只可落印一次。</p><p>点一下固定说明。拖起器物、材料或饮食，松在右侧临时出现的落点，研究或尝用后留下一日回忆。把回忆拖到人物、器物或饮食上，增强对应相性至明晨。把属性拖到听窗、观火、击鼓等铜牌上也能得到回忆。乌溪供销社卖茶饼。便民摊、柴灶、焙茶炉、迎客茶案可以沏一壶，壶拖到空盏上分茶。茶饼分三盏，茶叶分两盏。<br>物件拖到亮起的搁板上随处摆放，拖回下方收起。点书可换摆法。四屉分别上下拉黄铜把手或点击开合。数字键 1–8 筛选，0 复原。双击房间聚焦，Esc 关闭或回全堡。「代序图」查看时代位置、解锁次序及规划房尺寸。「看剖面」只读预览。</p>'+
 cmd('看合印','ledger()')+cmd('回到住处','closeSheet();at(0)')+cmd(ambience.enabled()?'暂停动景':'开启动景','ambience.toggle();help()')+
 '<p>另有一件怪事。带放映室的磁带去找广播站的收音机。<br>每区共八间，六印加满配开门人即可越区。启声后有物音。进度自动保存在当前浏览器。此文件仅供切面试验。</p><a href="三种画风.html">同室三稿</a>　<a href="图录.html">书物图录</a>　'+cmd('重开试验','restart()'))
}
function restart(){if(confirm('重置当前出身的自动进度？其他出身和手动存档保留。')){S=startLife(init(),activeLife);loadSkills();storyDay(1);current=0;closeSheet();hallClock.reset();if(S.life)hallClock.c.season=2;S.time=hallClock.c;hallClock.render();paint();at(0)}}
function pickupTip(t){
 if(!t)return ''
 return t.name+(itemFamily(t)?' · '+itemFamily(t):'')+(t.cat===7?' · '+hallClock.life(memoryLong(t)):'')+(t.attr?'　'+t.attr:'')+(t.cat===3?'　点读 · 拖动摆放':t.cat===0?'　'+attrs.map(k=>k+scorePerson(t,k)).join(' '):'')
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
  const index=drawers.findIndex(types=>types.includes(kinds[t.cat]))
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
 tab(kinds[t.cat])
 const tray=$('dock').querySelector('[data-i="'+drawers.findIndex(types=>types.includes(kinds[t.cat]))+'"] .inside')
 const item=[...tray.querySelectorAll('.thing')].find(el=>el.dataset.id===t.id||(S.stack&&!t.empty&&fetchItem(el.dataset.id)?.name===t.name))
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
function boostError(m,t){
 if(away(t)||heldForStudy(m))return '这张牌正在使用'
 if(t.boost)return t.name+' 已有「'+t.boost.name+'」，卯时后可再用'
 const need=active?.kind==='door'?rooms[active.id].attr:active?.kind==='trip'?wilds[active.id][1]:null
 if(need&&m.attr!==need)return '此处需要「'+need+'」回忆'
 return ''
}
function showBoost(g,el,x,y){
 const m=fetchItem(g.id),t=boostTarget(el),tip=$('tip')
 let text='拖到人物、器物或饮食上 · '+m.attr+' ＋'+(m.points||1)+' 至明晨'
 if(t){
  const error=boostError(m,t)
  const base=t.cat===0?scorePerson(t,m.attr):itemScore(t,m.attr)
  text=error||t.name+' · '+m.attr+' '+base+' → '+(base+(m.points||1))+' 至明晨　消耗「'+m.name+'」'
  if(!error)el.closest('.slot,.thing')?.classList.add('aim')
 }
 tip.textContent=text
 tip.style.display='block'
 tip.style.left=Math.max(4,Math.min(x-tip.offsetWidth/2,innerWidth-tip.offsetWidth-4))+'px'
 tip.style.top=(y<110?y+55:y-100)+'px'
}
function boostWithMemory(m,t){
 const error=boostError(m,t)
 if(error)return notice(error)
 if(!owned().includes(t)||!owned().includes(m)||!asMemory(m))return
 t.boost={name:m.name,attr:m.attr,points:m.points||1}
 delete S.items[m.id]
 if(t.loc)roomItems(t.loc[0])
 drawDock();save()
 if(active)tableDraw()
 else previewItem(t)
 fx(t,true)
 notice(t.name+' · '+m.attr+' ＋'+t.boost.points+'，明晨卯时散去')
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
 else if(active){let aim=hover?.closest('.slot');if(aim&&+aim.dataset.slot===(active.kind==='practice'?practiceSlot(fetchItem(g.id),+aim.dataset.slot):slotFor(fetchItem(g.id))))aim.classList.add('aim')}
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
 if(!g.drag||sl)chooseCard(e,g.id,sl&&g.drag?+sl.dataset.slot:-1)
 return
 }
 if(g.from==='pool'||g.from==='slot'){
 let sl=target?.closest('.slot')
 if(!g.drag||sl||g.from==='slot')chooseCard(e,g.id,sl&&g.drag?+sl.dataset.slot:-1)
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

