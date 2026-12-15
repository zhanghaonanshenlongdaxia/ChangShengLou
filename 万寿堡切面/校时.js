// 校时房。分针和票夹只在案上摆放，关窗前没有提交就不扣牌。
const lastBus=(()=>{
 const actions=['setHand','checkSlip','callBus']
 const cue=['校时 · 拨分针','对票 · 缺了一站','接线 · 隔日车铃']
 const stories=[
  '我以为顶多是根松了的针。拨回十二，钟倒是好了。司机的副票上，乌溪和县城之间少了一站。',
  '我没敢把手放开。三点整，针底下洇出一行字。“今日上车一人，明日下车一人。”',
  '今天车没来。我把线又往里塞了塞。电台那头的人清了清嗓子，问我，“今天还走吗？”'
 ]
 const keys=()=>actions.slice(0,S.notes.compared?3:S.notes.fixed?2:1)
 const links=(all=false)=>keys().slice(all?0:-1).map(k=>cmd(cue[actions.indexOf(k)],`verifyAt('A02','${k}')`)).join('')
 const supported=(code,key)=>code==='A02'&&actions.includes(key)
 function spec(key){
  if(!keys().includes(key))return
  const i=actions.indexOf(key),n=S.notes,echo=i===2
  const rules=[exactItem('o2')]
  let why=''
  if(!echo){
   const a=i?'时':'巧'
   rules.push(requireRelic('T07'),askFor(a+'相技艺',t=>t.cat===2&&basePower(t,a)>0,'技艺'))
   if(!fetchItem('T07'))why='带烟盒纸去镇上的候车亭，向司机取一张副票。'
  }else{
   rules.push(exactItem('s6','调谐技法','技艺'),requireProduct('A06作'),requireRelic('T16'))
   if(n.busDay===townState().day)why='今天的那一声已经留过了。明晨再试。'
   else if(!has(6))why='先打开广播站，在那儿学会无线电台调谐技法。'
   else if(!fetchItem('T16'))why=n.mail?.T16?'报时副带会在下一个卯时送到。':'到广播站转录整点报时。下一次卯时再来。'
  }
  const clue=['夹上司机副票。拨动这里的分针，转到十二。','拿带「时」的技艺校对。每到三点，票上就少了一站。','昨天的副带接到座钟上。每天一次，只留一段，到换季。']
  return {title:cue[i],dial:i===0,rules,why,minutes:echo?180:60,
   copy:i===0?'分针停在了十一。':i===1?'售票员说，从来没有过这一站。':'昨天两声喇叭中间，好像有人在叫我。',
   hint:clue[i],reward:echo?'隔日车铃 时1引1':''}
 }
 function face(aligned){
  const marks=Array.from({length:60},(_,j)=>`<path d="M56 12v${j%5?2:6}" transform="rotate(${6*j} 56 56)" stroke="${j%5?'#7b907d':'#ebcf92'}" stroke-width="${j%5?1:2}"/>`).join('')
  return `<svg class="bus-clock" viewBox="0 0 112 112" tabindex="0" role="slider" aria-label="拨动分针，转到十二" aria-valuemin="0" aria-valuemax="59" aria-valuenow="${aligned?0:55}">
   <circle cx="56" cy="56" r="52" fill="#1d3535" stroke="#ba8c59" stroke-width="2"/>
   <circle cx="56" cy="56" r="47" fill="#16292a" stroke="#bea47c"/>
   ${marks}<circle cx="56" cy="15" r="5" fill="#f3c45a"/>
   <path d="M50 56H80" fill="none" stroke="#ddc48f" stroke-linecap="round" stroke-width="5"/>
   <path d="M56 26v14 M56 72v14M26 56h14" stroke="#708074"/>
   <g class="long-hand" transform="rotate(${aligned?0:330} 56 56)">
   <path d="M56 65V20" fill="none" stroke="#f49261" stroke-width="3"/>
   <path d="M56 14L51 25H61Z" fill="#f49261"/></g><circle cx="56" cy="56" r="4" fill="#f1cc8b"/>
   </svg>`
 }
 function bind(a){
  const dial=sheet.querySelector('.bus-clock')
  if(!dial)return
  let value=+dial.getAttribute('aria-valuenow')
  function set(minute){
   minute=(minute+60)%60
   if(value!==minute)tone(minute?800:1130,.055,.04)
   value=minute
   dial.setAttribute('aria-valuenow',value)
   dial.querySelector('.long-hand').setAttribute('transform',`rotate(${6*value} 56 56)`)
  }
  function move(e){
   const b=dial.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
   if(Math.hypot(x,y)<10)return
   set(Math.round(Math.atan2(x,-y)*30/Math.PI))
  }
  function stop(snap){
   if(active!==a)return
   if(snap&&(value<=1||value===59))set(0)
   a.aligned=value===0
   if(a.aligned){tone(310,.5);tone(465,.36,.065,.09)}
   const b=sheet.querySelector('footer button.yes')
   b.disabled=!verificationReady(a,spec(a.key))
  }
  dial.onpointerdown=e=>{e.preventDefault();dial.setPointerCapture(e.pointerId);move(e)}
  dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId))move(e)}
  dial.onpointerup=e=>{move(e);stop(true)}
  dial.onpointercancel=()=>{set(a.aligned?0:55);stop(false)}
  dial.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Home:-value}[e.key]
   if(step!==undefined){e.preventDefault();set(value+step);stop(false)}
  }
 }
 function horn(){
  for(const t of [0,.38]){
   tone(233,.32,.1,t)
   tone(293,.27,.078,t+.02)
   tone(466,.2,.04,t)
  }
 }
 function finish(job){
  const i=actions.indexOf(job.key),n=S.notes,day=townState().day
  n.abnormalDay??=day
  if(i===0)n.fixed=true
  if(i===1)n.compared=true
  if(i===2){
   n.busDay=day
   // 同季复做只刷新这一份。过季已经散掉时才另发，已用去的也能再忆。
   const old=owned().find(t=>t.cat===7&&t.name==='隔日车铃')
   if(old)old.long=true
   else remember('隔日车铃 时1引1 季',{experience:'校时房 · 接线'})
   tab('回忆');horn()
  }
  resonance.onCard(['巧','时','引'][i],'o2')
  return stories[i]+(i===2?'　留下「隔日车铃」时 1、引 1。':'')
 }
 // 第三天两声短鸣。提早校过表的人看见票根变化，不会被强制切走镜头。
 function signal(before,after){
  const when=1440*2+540
  if(before>=when||after<when)return
  const body=S.notes.fixed?'表针没退，司机的副票还缺着乌溪后面那一站。':'山下中巴按了两声喇叭。校时房的钟，像是往后退了一格。'
  recordFact('bus-third-day','十五点整',body)
  hallClock.notify(body)
  horn()
 }
 return {links,supported,spec,face,bind,finish,signal}
})()
