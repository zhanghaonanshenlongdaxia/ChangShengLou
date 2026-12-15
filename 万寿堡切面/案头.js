const hallMarks=(()=>{
const aff=Archive.aspects.map(([a,shape,label,source,action])=>[a,shape+' · '+label,action+'。'+source+'。',aspectColors[a].slice(1)])
const seals = {
 人物:['M9 10a4 4 0 1 1 6 0q-3 3-6 0ZM2 21q0-7 7-7l3 4 3-4q7 0 7 7ZM9 14l6 7','谁来做这件事','开门要有人在场。可以自己上阵，也可以请镇上的人帮忙。'],
 属性:['M12 2 22 12 12 22 2 12ZM12 7l4 5-4 5-4-5Z','随身的本领','每人一次只带一张属性卡。办完事归还，同一个人不能叠用。'],
 技艺:['M6 17 17 3q2-2 4 1l-11 14ZM6 17q-3 0-4 5 7 1 8-4M13 8l4 3M14 20h8','可以反复使用','从书里学来的本事。用过会归还，回到学会它的屋里，能用心得和回忆精进。'],
 心得:['M4 3h12l4 4v14H4ZM15 3v6h5M8 8h3m-3 5h8m-8 4h5','习得的方法','与技艺有一相相合，就能填一格心得。同一条只算一次，研习成功才消耗。'],
 回忆:['M3 11a9 9 0 1 1 3 8M3 5v6h6M9 11a3.5 3.5 0 1 1 3 4','亲身的经历','每段填一格回忆。相同经历换个载体仍只算一段，用过后还可再去重温。'],
 书卷:['M3 4Q8 2 12 6Q16 2 21 4V20Q16 18 12 21Q8 18 3 20ZM12 6v15','可以研读','首读可得心得和回忆，重读只找回原来的回忆。点心得可领会技艺。'],
 器物:['M8 2h8l-1 6q9 5 2 13H7Q0 13 9 8ZM9 8h6M6 14h12M7 18h10','可以拿取','可摆放在房间里，也可以交给办事的人。只在合适的器物槽里出分。'],
 材料:['M5 21q-5-14 16-18-1 19-16 18Zm-2 1L16 9M9 16v-6m0 6h7','制作原料','在合适的工作台按配方放入。确认做成物品后，原料才会用掉。'],
 饮食:['M2 12h20q-1 8-10 8T2 12ZM8 22h8M8 9q-3-2 0-5m5 5q-3-4 0-7m5 7q-3-2 0-5','一人一份','交给这次办事的人，作为食物或饮品助力。点数只对这一次有效。'],
 自己:['M3 11 12 3l9 8M6 9v12h12V9M10 21v-6h4v6','住在山居','随时可以回山居整理行囊。请了帮手时，只由其中一人出面。'],
 常驻:['M8 4h8v6l3 5H5l3-5ZM12 15v7','会回到手里','用来协助开门后归还。不能拿去充当心得或回忆。'],
 未开枝:['M12 22V10q-8 0-9-7 7 0 9 7Zm0 5q1-9 10-10 0 8-10 10ZM4 21h16','还可落印一次','拖入智慧树同系且等级足够的空槽，点下方「翻牌」。升级不会重置印记。'],
 可研习:['M4 18l8-8 8 8M4 11l8-8 8 8M12 10v12','回听雨轩研习','在窗下书案放入两页不同的心得、三段不同的回忆。每份都要带「听」或「脉」。'],
 已满级:['M3 10l5 5 12-11M3 17l5 5 12-11','已到八级','技艺已达最高级。尚未落印时，可选古樟同相的任意空席。'],
 音律:['M9 17V6L21 3V14M9 10l12-3M9 17a3.5 3 0 1 1-7 1 3.5 3 0 0 1 7-1M21 14a3.5 3 0 1 1-7 1 3.5 3 0 0 1 7-1','听来的回忆','一段曲子或一声异响也算回忆。同一曲换一盘磁带，仍只能用一回。'],
 见闻:['M2 12Q12-2 22 12Q12 26 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0','亲眼所见','像水痕、重影这样的见闻也能用来研习。看它的性相是否合得上。'],
 一次:['M5 2h14M5 22h14M7 2v5l5 5-5 5v5M17 2v5l-5 5 5 5v5','用一份，少一份','确认完成才会消耗。在此之前取下卡片或退出，东西都还在。'],
 已读:['M5 2h14v20l-7-5-7 5ZM8 9l3 3 5-6','已经读过','书中技艺已经学会，重读不会再获得一张同名技艺。'],
 清代:['M2 9q6 0 10-6 4 6 10 6ZM5 11h14m-12 0v8m5-8v8m5-8v8M3 21h18','留春园','书斋、绣楼和戏台共用一座园子。沿着廊下的落水声，能找到听雨轩。'],
 民国:['M3 21V10h18v11M2 7h20L12 2ZM7 13v5m5-5v5m5-5v5M2 21h20','实业馆','玻璃廊后有蜡筒、字模和旧底片。堪舆馆留下了院中水路的记载。'],
 现代:['M3 7h18v14H3ZM6 7l13-5M6 11h6v6H6ZM16 12h2m-2 4h2','调查站','广播站和测绘室都在这一带。失踪前，调查员反复听过一段空白录音。'],
 饮品:['M3 9h15v3q0 8-8 8t-7-8ZM18 10q8 2 0 6M6 22h8M8 6q-3-2 0-4m5 4q-3-2 0-4','递给办事的人','放进饮品槽。食物和饮品各有自己的位置。'],
 可携:['M4 8h16l2 13H2ZM8 8V5q4-6 8 0v3M4 13h16M11 12h2v3h-2Z','带在身边','可以带到别处助力。带走一件工具，原房间的工作台仍留在原处。'],
 证物:['M9 15a6 6 0 1 1 1 0ZM14 14l7 7M7 9h5m-2-2v5','留下的物证','可用来对照别处的线索。有专门的证物槽时，才能计入点数。'],
}
const icon = (tag)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+seals[tag][0]+'"/></svg>'
const mark=a=>markInk[a]
Object.assign(seals,{
 一日:['M12 2V5M12 19v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0','朝暮之间','次日卯时淡去。'],
 一季:['M5 20Q1 8 21 3Q20 21 5 20M3 22 17 8M9 16v-6m0 6h7','长存回忆','换季时淡去。'],
 食材:['M12 22V2M12 9Q4 10 4 3Q10 3 12 9M12 16Q20 17 20 9Q14 9 12 16M12 20Q5 21 4 14Q10 14 12 20','可供烹煮','热茶、饭食与点心的原料。'],
 木材:['M4 20h16l-5-7h4l-6-10L5 13h4ZM12 20v2','可削锯的料','木料可用来制器或生火。'],
 金属:['M2 17l4-9 10-5 6 9-4 9H5ZM6 8l12 4 4 0M18 12l-3 9','可锻之材','铜片悬在风中，轻轻相碰就能发声。'],
 石料:['M2 18 7 7 15 3 22 15 17 21H6ZM7 7l7 6 1-10M14 13l3 8M2 18l12-5','山中石材','质地坚实，可作底座与坠子。'],
 颜料:['M5 14Q5 10 12 2Q19 11 19 14A7 7 0 1 1 5 14ZM9 15Q9 18 12 18','研磨与着色','可用来制墨、写字、落款。'],
 已开枝:['M3 12l6 7L21 5','已落印','这门技艺已用过一次翻牌机会，仍可用于研习、开门和搜寻。']
})

seals.疲劳=['M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2ZM8 15q0 4 4 4','今日已用','明晨卯时恢复。也可在听雨酒馆付 3 元歇一小时，提前恢复。']
return {draw:k=>aff.some(a=>a[0]===k)?mark(k):icon(seals[k]?k:'器物'),color:k=>aff.find(a=>a[0]===k)?.[3],text:k=>aff.find(a=>a[0]===k)?.[1]||seals[k]?.[1]||'材料细类',desc:k=>aff.find(a=>a[0]===k)?.[2]||seals[k]?.[2]||'同类物品可从材料抽屉中找出。'}
})()
// 案头信息与操作窗。窗口以外的抽屉仍接收点按、拖放。
const sheetNote=document.createElement('aside')
sheetNote.id='sheetNote';sheetNote.hidden=true;document.body.append(sheetNote)
let noteHold,peekTimer,panelMove,panelXY,noteBase,pinnedId
// 放牌后候选列会重新排版。指针没动时，别让挪到指针下的下一张牌抢走说明。
let cardPointer
function chooseCard(e,id,slot,from){
 cardPointer=[e.clientX,e.clientY]
 // 停秒表等既能当工具也能当旁证，撤回必须找原槽，不能按默认类型重算。
 if(from==='slot'&&slot<0)slot=active?.put.indexOf(id)??-1
 if(slot>=0)return place(id,slot)
 const t=fetchItem(id)
 if(!active||!t)return
 active.noteId=id
 clearTimeout(peekTimer);clearTimeout(noteHold)
 noteInfo(noteBase=noteFor(t))
 clearLit()
 // 轻点只查牌，拖进哪个空位由玩家决定。
 if(active.put.includes(id))return
 for(const el of sheet.querySelectorAll('.slot[data-slot]')){
  const i=+el.dataset.slot
  if(!active.put[i]&&(active.kind==='practice'?practiceSlot(t,i):slotFor(t,i))===i)el.classList.add('slot-lit')
 }
}
function stationaryCard(e){
 if(!cardPointer)return false
 if(e.clientX===cardPointer[0]&&e.clientY===cardPointer[1])return true
 cardPointer=null
 return false
}
document.addEventListener('pointermove',stationaryCard)
function dismissItem(){
 clearTimeout(noteHold);clearTimeout(peekTimer)
 pinnedId=null
 sheetNote.classList.remove('pinned')
 noteInfo(null)
}
function pinItem(t,info){
 dismissItem()
 pinnedId=t.id
 sheetNote.classList.add('pinned')
 noteInfo(info)
 sheetNote.scrollTop=0
 if(allowed(t)){
  const picture=sheetNote.querySelector('.note-emblem')
  picture.classList.add('thing')
  picture.dataset.id=t.id
  picture.dataset.from='note'
 }
}
document.addEventListener('pointerdown',e=>{
 if(pinnedId&&!sheetNote.contains(e.target))dismissItem()
},true)
sheetNote.addEventListener('click',e=>{
 if(e.target.closest('.note-actions button')&&sheetNote.contains(e.target))dismissItem()
})
function paperMark(k,n=0){
 const color=hallMarks.color(k)
 return '<button class="paper-mark" data-mark="'+k+'" aria-label="'+k+(n?' '+n:'')+'"><i '+(color?'style="background:#'+color+'"':'')+'>'+hallMarks.draw(k)+'</i>'+(n?'<b>'+n+'</b>':'')+'</button>'
}
function marksFor(v){return Object.entries(values(v)).filter(([,n])=>n).map(([a,n])=>paperMark(a,n)).join('')}
function markDetail(k){
 if(k==='一季'||k==='一日')return hallClock.life(k==='一季')+'。淡去后可回原物处重温。'
 if(k==='心得')return '只从读书获得，永久保留。已学会对应技艺后也能当回忆用。'
 if(k==='技艺')return '主副相分别计点。可研习至八级，每门一生只落一次印。'
 if(k==='属性')return '看相性行计点。同名牌分开疲劳，次日卯时恢复。'
 if(k==='回忆')return '拖到人物、器物或饮食上，消耗这段回忆，增强对应相性至明晨。也可用于研读和研习。'
 return hallMarks.desc(k)
}
function noteInfo(data){
 if(!data){sheetNote.hidden=true;return}
 const {title,body,img,marks,by}=data;sheetNote.classList.toggle('worn',!!data.worn)
 sheetNote.hidden=false
 sheetNote.innerHTML='<div class="paper-card"><button id="noteX" aria-label="关闭说明">×</button><div class="note-head"><div class="note-emblem">'+img+'</div><div><h3>'+title+'</h3><p>'+body+'</p></div></div>'+(by?'<small>'+by+'</small>':'')+'<div class="note-line">'+marks+'</div></div><div class="paper-sub" hidden></div>'
 const card=sheetNote.querySelector('.paper-card')
 if(data.detail)card.querySelector('.note-line').insertAdjacentHTML('beforebegin','<p class="note-detail">'+data.detail+'</p>')
 if(data.actions)card.insertAdjacentHTML('beforeend','<div class="note-actions">'+data.actions+'</div>')
 $('noteX').onclick=()=>{if(active)delete active.noteId;noteBase=null;dismissItem()}
}
function attributeSource(t){
 if(t.cat!==1)return ''
 if(t.id==='a0')return (lives[S.life]?.name||'看守人')+'带入'
 const seat=camphor.seats.find(s=>s.key===t.branch)
 const stamp=S.oldStamps?.[t.teacher]
 const teacher=fetchItem(t.teacher)?.name
 return [stamp?'旧印':'古樟',seat?seat.theme+' '+(stamp?.need||seat.need)+' 级':'',teacher].filter(Boolean).join(' · ')
}
function noteFor(t){
 const r=rooms[t.source],cat=kinds[t.cat],family=itemFamily(t)
 const due=hallClock?.c.job?.deferred?.includes(t.id)
 if(away(t))return {title:t.name+'〔使用中〕',img:art(t,true),body:hallClock.c.job.label+'　'+(due?'结束即离去。':'完成后结算。'),by:[cat,attributeSource(t)].filter(Boolean).join(' · '),marks:marksFor(aspectMap(t))+paperMark(cat)}
 const mark=marksFor(availableScore(t))
 let tags=paperMark(cat)+(t.tired?paperMark('疲劳'):'')
 if(t.cat===5&&family)tags+=paperMark(family)
 if(t.paper)tags+=paperMark('证物')
 if(t.cat===7)tags+=paperMark(memoryLong(t)?'一季':'一日')
 if(t.cat===3&&S.study.includes(t.source))tags+=paperMark('已读')
 if(t.cat===2)tags+=paperMark(S.spent[t.id]?'已开枝':'未开枝')+(t.lv>=8?paperMark('已满级'):'')
 const text=t.brew?'壶里是'+t.brew.name+'，还能分 '+t.brew.remaining+' 盏。拖到空茶盏上分茶。':t.empty?'喝掉茶或用于同相开门后归还空盏。':t.cat===8?'《'+rooms[t.origin].book+'》的心得。'+(validNote(t)?'永存，可填同系心得或回忆槽。':'可领会「'+rooms[t.lesson].skill+'」。'):t.story||[roster[t.person]?.[3],'与出面人相合，可助开门。',S.spent[t.id]?'已开枝，仍能协助开门。':'可用同系回忆研习，或放入智慧树翻牌。',r?.text,r?'原物与《'+r.book+'》上的印记相同。':t.attr?'可带往别处，给开门人助力。':'可携带或摆在架上。',t.cat===5?materialNote(t.name):'', '放入开门人的食物或饮品槽，使用后消耗。',t.cat===7?hallClock.life(memoryLong(t))+(t.book!==undefined?'。重读《'+rooms[t.book].book+'》可重温。':'。可在原处重温。'):''][t.cat]
 const detail=t.cat===7?(heldForStudy(t)?'正在使用。':formatPoints(t.score)+'　拖到同相人物、器物或饮食上，消耗后增强至明晨。也可用于研读或研习。'):t.cat===0&&t.person?friendship(t.person)+'　明晨卯时回'+(contacts.find(v=>v[2]===t.person)?.[0]||'原处')+'。若在外搜寻，归来再走。':''
 const extra=t.boost?'「'+t.boost.name+'」'+t.boost.attr+' ＋'+t.boost.points+' 至明晨':''
 return {title:t.name+(t.tired?'〔疲劳〕':''),worn:t.tired,img:art(t,true),body:due?'已过期，暂留到本次事务结束。中止或失败时化灰。':t.tired?'今日已用。到明晨卯时复原，也可以去听雨酒馆歇息。':text||cat,by:[cat,family,attributeSource(t),r?.name,t.patterned?'原物纹样':'',extra].filter(Boolean).join(' · '),marks:mark+tags,detail}
}
function roomPaper(r){
 if(!r)return {title:'乌溪镇 · 便民摊',img:hallMarks.draw('饮食'),body:'镇上借一口炉子和半张案板，够做白粥、粗茶和木直尺。',marks:paperMark('饮食')+paperMark('器物')}
 return {title:r.name,by:r.id?eras[r.e]+' · '+years[r.e]:'看守人的住所',body:r.id?'屋里的「'+r.artifact+'」和《'+r.book+'》上刻着同一个印记。'+(bonded(r.id)?'书物已经合印。':'读过书，再把原物拖到「观物」，就能合印。'):'暂居的屋子只隔出一扇圆窗。桌边可以歇到明晨，架上的日志记着前任看守人最后几天的去向。',img:hallMarks.draw(r.attr),marks:[...r.pair].map(a=>paperMark(a)).join('')+paperMark('书卷')+paperMark('器物')}
}
function materialNote(name){
 const uses=Object.entries(workshops).filter(([id])=>+id===STALL||has(+id)).flatMap(([,w])=>w.recipes.filter(j=>j.needs.includes(name)).map(j=>j.name))
 return uses.length?'已开工位可制'+uses.slice(0,4).join('、')+'。':'可随身携带，或放在搁板上等待合适的工位。'
}
function previewItem(t){
 if(t&&!pinnedId){clearTimeout(peekTimer);clearTimeout(noteHold);noteInfo(noteFor(t))}
}
function showPaperMark(el){
 clearTimeout(noteHold)
 const k=el.dataset.mark
 if(sheetNote.hidden)noteInfo(noteBase||roomPaper(rooms[current]))
 const sub=sheetNote.querySelector('.paper-sub')
 sub.hidden=false
 sub.innerHTML='<i>'+hallMarks.draw(k)+'</i><div><h3>'+k+'　·　'+hallMarks.text(k)+'</h3><p>'+markDetail(k)+'</p></div>'
}
document.addEventListener('pointerover',e=>{
 const chip=e.target.closest('.paper-mark')
 if(chip)showPaperMark(chip)
 if(e.target.closest('#sheetNote'))clearTimeout(noteHold)
 const b=e.target.closest('.thing[data-id]')
 if(!b||b.contains(e.relatedTarget)||pinnedId||mouse||mapMode||exhibiting||stationaryCard(e))return
 clearTimeout(peekTimer);clearTimeout(noteHold)
 const t=fetchItem(b.dataset.id)
 if(t)peekTimer=setTimeout(()=>{if(!mouse)previewItem(t)},100)
})
document.addEventListener('pointerout',e=>{
 const b=e.target.closest('.thing[data-id],#sheetNote,.paper-mark')
 if(!b||b.contains(e.relatedTarget))return
 if(b.matches('.paper-mark')){const sub=sheetNote.querySelector('.paper-sub');if(sub)sub.hidden=true}
 if(b.matches('.thing'))clearTimeout(peekTimer)
 if(!e.relatedTarget?.closest?.('#sheetNote,.paper-mark,.thing')){
  clearTimeout(noteHold);if(!pinnedId)noteHold=setTimeout(()=>noteInfo(noteBase),700)
 }
})
document.addEventListener('click',e=>{const b=e.target.closest('.paper-mark');if(b)showPaperMark(b)})
function endPaper(){clearLit();
 cardPointer=null
 clearTimeout(peekTimer);clearTimeout(noteHold)
 noteBase=null;dismissItem();panelXY=null;panelMove=null
 veil.classList.remove('paper');document.body.classList.remove('at-paper')
 sheet.removeAttribute('style')
}
function paperSlot(label,id,index,kind,optional=false){
 const t=id&&fetchItem(id)
 return '<div class="paper-field"><span>'+label+(optional?' · 可选':'')+'</span><div class="slot" data-slot="'+index+'">'+(t?itemBtn(t,'slot'):'<i>'+hallMarks.draw(kind)+'</i>')+'</div></div>'
}
function rigidSlot(label,img,title){
 return '<div class="paper-field"><span>'+label+'</span><div class="still-card">'+img+'<small>'+title+'</small></div></div>'
}
function paperHeading(title,icon){
 return '<div class="paper-heading"><i>'+hallMarks.draw(icon)+'</i><h2>'+title+'</h2><button id="close" aria-label="关窗" onclick="closeSheet()">×</button></div>'
}
function atTable(){
 return active&&!veil.hidden&&sheet.matches('.paper-window')&&!!sheet.querySelector('.slot[data-slot],.still-card')
}
function openPaper(html,context,style=''){
 if(pinnedId)dismissItem()
 clearLit();clearTimeout(peekTimer);clearTimeout(noteHold)
 $('tip').style.display='none'
 if(!veil.classList.contains('paper'))panelXY=null
 veil.classList.add('paper');veil.hidden=false;document.body.classList.add('at-paper')
 sheet.className='paper-window '+style
 sheet.innerHTML=html
 sheet.scrollTop=0
 const selected=atTable()&&fetchItem(active.noteId)
 noteBase=selected?noteFor(selected):context;noteInfo(noteBase)
 if(panelXY)placePaper(panelXY.x,panelXY.y)
}
function paperWindow({title,icon,copy,hint,slots,checks,controls,context,head='',pool='',duration=0,lessons=''}){
 openPaper(paperHeading(title,icon)+head+
 '<div class="paper-columns"><div class="paper-copy"><p>'+copy+'</p><p>'+hint+'</p>'+lessons+'</div><div class="paper-slots">'+slots+'</div></div>'+
 (pool?'<div class="paper-tools">'+pool+'</div>':'')+
 '<div class="paper-check">'+checks+'</div><footer>'+endTime(duration)+controls+'</footer>',context,lessons?'practice-wide':'')
}
function placePaper(x,y){
 const w=sheet.offsetWidth,h=sheet.offsetHeight
 panelXY={x:Math.min(Math.max(4,x),innerWidth-w-4),y:Math.min(Math.max(3,y),innerHeight-h-4)}
 Object.assign(sheet.style,{left:panelXY.x+'px',top:panelXY.y+'px'})
}
sheet.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.paper-heading')||e.target.closest('button'))return
 const b=sheet.getBoundingClientRect()
 panelMove={id:e.pointerId,x:e.clientX-b.x,y:e.clientY-b.y}
 sheet.setPointerCapture(e.pointerId)
})
sheet.addEventListener('pointermove',e=>{if(panelMove&&e.pointerId===panelMove.id)placePaper(e.clientX-panelMove.x,e.clientY-panelMove.y)})
sheet.addEventListener('lostpointercapture',()=>panelMove=null)
window.addEventListener('resize',()=>{if(panelXY)placePaper(panelXY.x,panelXY.y)})
function folio(t){
 active={kind:'read',id:t.source,slots:['书卷','属性','技艺','回忆'],put:[t.id,null,null,null]}
 folioPanel()
}
function folioPanel(){
 const a=active,t=fetchItem(a.put[0]),r=rooms[t.source],known=S.study.includes(r.id),plan=bookPlan(r.id)
 const count=a.put.slice(1).filter(Boolean).length
 const cost=readingTime(r.id,count),score=bookScore(r.id,a.put.slice(1)),need=known?1:plan.need
 const slots=rigidSlot('研读',art(t,true),t.name)+(known?'':a.slots.slice(1).map((s,i)=>paperSlot(s,a.put[i+1],i+1,s,true)).join(''))
 const c=collation(r.id)
 const more=!known&&c.max>c.done
 const offsite=c.displaced.map(t=>'「'+t.name+'」在'+whereKept(t)).join('，')
 const ctrls=cmd('换摆法',`rotateBook('${t.id}')`)+
 (known&&fetchItem('s'+r.id)?cmd('查看技艺',`inspect('s${r.id}')`):'')+
 (more?cmd('核工图 ＋1 · 4 小时','matchChart('+r.id+')','',!c.seen||!c.home||hallClock.busy()):'')+
 cmd((known?'重读':'开始研读')+' · '+timeLabel(cost),'readFolio()','yes',score<need||hallClock.busy())
 const hint=known?'重读只重温「'+plan.memory+'」，不再获得心得。':
 '首读得 '+plan.pages.length+' 页心得。自带 1 点。'+(!c.home&&need>2?offsite+'。书和原物放在'+r.name+'才有对读加分。':c.bonus?'原物对读加 '+c.bonus+' 点。':need>1?'拖「'+r.artifact+'」到观物，可得同相回忆。':'')+
 '每张同相辅助省半小时。属性疲劳，回忆消耗。'
 const checks=(known?'重温':paperMark(plan.attr)+' '+score+' / '+need+(score<need?'　缺 '+(need-score)+' 点':''))+'　'+paperMark('回忆')+plan.memory+marksFor(plan.score)
 const context={img:art(t,true),title:'《'+r.book+'》 · '+plan.rank+' 级',body:(known?'首读心得已领完。':'首读心得　'+plan.pages.map(p=>p.name).join('、')+'。')+'<br>回忆　'+plan.memory+' · '+plan.rare+' · '+(plan.long?'一季':'一日'),by:r.name+' · '+(known?'已读':'初读需 '+plan.attr+' '+need),marks:marksFor(aspectMap(t))+paperMark('书卷')+paperMark('回忆')}
 paperWindow({duration:cost,title:'研读 · '+r.book,icon:'书卷',copy:(r.plan.excerpt?'「'+r.plan.excerpt+'」<br>':'')+r.text.replace(/\n+/g,'<br>'),hint,slots,checks,controls:ctrls,context})
 if(t.loc){
  const book=sheet.querySelector('.still-card')
  book.classList.add('thing')
  book.dataset.id=t.id
  book.dataset.from='folio'
 }
}
function readFolio(){
 if(active?.kind!=='read')return
 const a=active
 if(a.put.slice(1).some((id,j)=>id&&slotFor(fetchItem(id))!==j+1))return
 study(a.id,false,...a.put.slice(1))
}
function talkPanel(){
 const a=active,[house,name,i,,,,,line]=contacts[a.id],p=roster[i],t=fetchItem(a.put[0]),v=townState()
 const response=t?'「'+t.name+'」'+(t.cat===5?'归作'+itemFamily(t)+'。'+materialNote(t.name):'，'+(t.cat===6?'能为开门人添一分力。':'可以带去别间屋里。'))+(tradeItem(t)?' 镇上收 '+salePrice(t)+' 元。':''):p[3]+'　可以递来一件器物、材料或饮食，问问用途。'
 const friend=has(1)&&familiar(i),card=a.put[1]
 const slots=rigidSlot(a.letter?'收信人':'交谈',art({cat:0,person:i}),name)+
  (a.letter?'':paperSlot('问物',a.put[0],0,'器物',true))+(friend?paperSlot('相邀',card,1,'属性',true):'')
 const terms=!has(1)?'解锁收发室后可相邀。':friend?'可用一张与任一专长相合的属性牌抵工钱，用后疲劳。':'一起开门或搜寻满 '+friendAt+' 次，可用属性牌抵工钱。'
 const fee=!has(1)?'先开收发室':card?'凭交情相邀':v.cash<inviteFee?'还缺 '+(inviteFee-v.cash)+' 元':'邀请 · '+inviteFee+' 元'
 const controls='<span>随身 '+v.cash+' 元</span>'+(a.letter?cmd('换人','hire('+a.postal+')'):a.id<4?cmd('进店','shop('+a.id+')'):'')+
  cmd(fee,'invite('+i+(card?",'"+card+"'":'')+')','yes',!has(1)||(card?!canInviteWith(i,fetchItem(card)):v.cash<inviteFee))
 const checks='<span>专长</span>'+marksFor(personPoints(i))
 const context={title:house,img:art({cat:0,person:i}),body:line,by:name+' · '+p[1],marks:paperMark('人物')+paperMark(attrs[p[2].indexOf(Math.max(...p[2]))])}
 paperWindow({title:a.letter?'致'+name+' · '+house:'与'+name+'交谈',icon:'人物',copy:a.letter?p[3]:response,
  hint:'<b>'+friendship(i)+'</b>'+(has(1)?'　明晨卯时回镇':'')+'<br>'+terms,slots,checks,controls,context})
}
function makePanel(a,j){
 const desk=workshops[a.id],stock=owned(),room=rooms[a.id],pot=a.kind==='tea'
 const controls=desk.recipes.map((b,n)=>cmd(b.name,'startWork('+a.id+','+n+')',n===a.n&&!pot?'yes':'')).join('')
 const head='<div class="paper-recipes">'+controls+(teaHouses[a.id]?cmd('沏一壶','teaPanel('+a.id+')',pot?'yes':''):'')+
  (room?cmd('工图','blueprint('+a.id+')')+cmd('备料 · '+timeLabel(minutesToStock(a.id)),'restock('+a.id+')','',!bonded(a.id)):'')+'</div>'
 const craft=!!(j.special&&fetchItem(a.put[a.tech])?.lv>=5)
 const slots=(pot?rigidSlot('铜壶',art(fetchItem('kettle'),true),'铜壶'):'')+a.slots.map((n,k)=>{
  const label=k<a.person&&n==='茶叶'&&j.pot?'茶叶或茶饼':n
  const mark=k<a.person?'材料':k===a.person?'人物':n
  return paperSlot(label,a.put[k],k,mark,k===a.put.length-1)
 }).join('')
 const needRead=j.special&&!S.study.includes(a.id)
 const missing=j.needs.filter((_,k)=>!stock.some(t=>workSlot(t,a,j)===k))
 const amount=pot?teaPortions[fetchItem(a.put[j.needs.indexOf('茶叶')])?.name]||'两至三':1
 const hint=needRead?'先读《'+room.book+'》，再按工图制作。':
  j.skill&&!fetchItem('s'+bySkill[j.skill].id)?'需要「'+j.skill+'」，可读《'+bySkill[j.skill].book+'》领会。':
  missing.length?'缺 '+missing.map(name=>whereGood(name)).join('，')+'。':
  '由一人主持。可选一张与成品相合的属性省半小时，用后疲劳。'
 const options=stock.filter(t=>{const i=workSlot(t,a,j);return i>=0&&!a.put[i]&&!a.put.includes(t.id)})
 const pool=[...new Map(options.map(t=>[t.cat===5?t.name:t.id,t])).values()].map(t=>itemBtn(t,'pool')).join('')
 const info=pot?'铜壶能分 '+amount+' 盏。茶叶两盏，茶饼三盏，辅料每壶只用一份。':
  j.special?room.plan.chart+'　'+room.plan.verb+'。'+(S.notes.tried?.[a.id]?room.plan.later:room.plan.view):
  '取'+j.needs.join('、')+'，在'+desk.name+'制成一份'+j.name+'。'+(j.price?'镇上回收 '+j.price+' 元。':'')
 paperWindow({duration:workTime(j,a),title:desk.name+' · '+j.name,icon:j.food?'饮食':'器物',copy:info,hint:(j.skill?'本门技艺　'+j.skill+'<br>':'')+hint,slots,head,
  pool:pool?'<span>可放</span>'+pool:'',
  checks:'<span>'+j.family+' · '+j.name+'</span>'+marksFor(j.score)+(craft?cmd(a.patterned?'原物纹样':'沿用原色','active.patterned=!active.patterned;tableDraw()'):''),
  controls:(needRead?cmd('去读书',`inspect('b${a.id}')`):'')+cmd((pot?'冲泡':'开始制作')+' · '+timeLabel(workTime(j,a)),'resolveTable()','yes',!workInputsValid(a,j)||hallClock.busy()),
  context:roomPaper(room)})
}
function whereGood(name){
 const source=lookupLot({name})?.[3]
 const r=byCode[source]
 return name+'（'+(r?r.name+'低柜':source||'在山下寻访')+'）'
}
function echoPanel(a){
 if(!roomReady(a.id)||current!==a.id)return closeSheet()
 const r=rooms[a.id],[verb,key,out]=stations[a.id],t=owned().find(v=>v.name===key),x=a.put[0]
 paperWindow({duration:PLAN.echo,title:r.name+' · '+verb,icon:'证物',copy:'「'+r.artifact+'」上有一处印记，像是刻意留给另一件东西的。',hint:t?'将「'+key+'」放入证物格。原物和证物都会保留。':'先去'+({6:'现代放映室寻找磁带',10:'现代广播站复听',20:'民国晒相间对焦'})[r.id],
 slots:rigidSlot('原物',art(fetchItem('o'+a.id),true),r.artifact)+paperSlot(key,x,0,'证物'),
 pool:!x&&t?'<span>可选证物</span>'+itemBtn(t,'pool'):'',checks:'<span>查证</span>'+paperMark(r.attr)+paperMark('证物'),
 controls:cmd(verb+' · '+timeLabel(PLAN.echo),'resolveTable()','yes',!x),context:roomPaper(r)})
}

// 槽位预览与放牌使用同一份匹配规则。
function clearLit(){
 document.querySelectorAll('.slot-lit,.fits-here').forEach(n=>n.classList.remove('slot-lit','fits-here'))
}
function revealSlot(slot,choose=false){
 const idx=+slot.dataset.slot
 if(!active||!Number.isInteger(idx))return
 clearLit()
 let fits=owned().filter(t=>(active.kind==='practice'?practiceSlot(t,idx):slotFor(t,idx))===idx&&!active.put.includes(t.id))
 if(choose&&fits.length){
  const first=fits.find(t=>!t.loc)||fits[0]
  if(first.cat===5)S.materialFilter=''
  tab(trayKind(first))
 }
 const ids=new Set(fits.map(t=>t.id))
 // 悬停只发光。明确点槽后，才把候选带到列表第一排，松开鼠标时不会突然换位。
 if(choose){
  const pool=sheet.querySelector(':scope>.paper-tools,:scope>.slots~.loose')
  if(pool){
   for(const e of pool.querySelectorAll('.thing'))e.classList.toggle('at-front',ids.has(e.dataset.id))
   if(fits.length)pool.scrollTop=0
  }
 }
 slot.classList.add('slot-lit')
 for(const e of document.querySelectorAll('.thing[data-id]'))if(ids.has(e.dataset.id))e.classList.add('fits-here')
 for(const b of document.querySelectorAll('#dock .rail button:not(.selected)')){
  if(fits.some(t=>!t.loc&&b.textContent.trim().startsWith(trayKind(t))))b.classList.add('fits-here')
 }
 if(veil.classList.contains('paper')){
  const label=active.slots[idx]
  const line=active.kind==='practice'?bySkill[fetchItem(active.skill).name].pair:active.kind==='read'?bookPlan(active.id).attr:active.kind==='trip'&&idx?tripAspect(active):active.kind==='door'?cases(rooms[active.id],active.wall,active.route).attr:null
  const cls=active.kind==='work'?'材料':active.kind==='tavern'?'属性':label==='问物'||label==='工具'?'器物':['开门人','同行人'].includes(label)?'人物':label
  const tags=[...new Set(fits.map(t=>kinds[t.cat]))]
  const hint=active.kind==='practice'?'与「'+line+'」任一相合，内容不可重复。首读新书得心得，学会对应技艺后可代替回忆。':active.kind==='tavern'?'只有变灰的疲劳属性能放进这里。':active.kind==='read'?'需要同属「'+line+'」的'+label+'。疲劳牌今天不可用。':'点牌查看，拖到此处放下。槽里的牌点一下取回。'
  noteInfo({title:label+' · '+fits.length+' 件可选',body:hint,by:fits.slice(0,5).map(t=>t.name).join('、'),img:hallMarks.draw(cls),marks:(line?[...line].map(a=>paperMark(a)).join(''):'')+(tags.length?tags:[cls]).map(t=>paperMark(t)).join('')})
 }
}
sheet.addEventListener('pointerover',e=>{
 const slot=e.target.closest('.slot[data-slot]')
 if(slot&&!slot.contains(e.relatedTarget)&&!slot.querySelector('.thing')&&!stationaryCard(e))revealSlot(slot)
})
sheet.addEventListener('pointerout',e=>{
 const slot=e.target.closest('.slot[data-slot]')
 if(slot&&!slot.contains(e.relatedTarget)&&!slot.dataset.selected){
  clearLit()
  noteInfo(noteBase)
 }
})
sheet.addEventListener('click',e=>{
 const slot=e.target.closest('.slot[data-slot]')
 if(slot&&!slot.querySelector('.thing')){
  sheet.querySelectorAll('.slot[data-selected]').forEach(v=>delete v.dataset.selected)
  slot.dataset.selected=1;revealSlot(slot,true)
 }
})

