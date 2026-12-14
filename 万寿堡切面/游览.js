const veil=$('veil'),sheet=$('sheet'),world=$('world')
let tx=0,ty=0,scale=1,mouse,handling=false,active=null,ctx,on=false,timer
function paintTheme(){document.body.dataset.style=style;$('styleName').textContent=['青瓷与旧纸','星图蓝笺','朱印剪纸'][style]}
function switchStyle(){style=(style+1)%3;paintTheme();save();if(location.search)try{history.replaceState(null,'',location.pathname)}catch{}}
function soundSwitch(){ctx??=new AudioContext();ctx.resume();on=!on;$('sound').textContent=on?'静音':'启声';tone(440,.4)}
function tone(h,d=.2,v=.08,s=0){
 if(!on)return
 let t=ctx.currentTime+s,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=h;o.connect(g).connect(ctx.destination);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)
}
function hiss(h,d,v){
 if(!on)return
 let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(2*Math.random()-1)*v*Math.sin(i/a.length*Math.PI)
 let f=ctx.createBiquadFilter(),o=ctx.createBufferSource();o.buffer=b;f.type='bandpass';f.frequency.value=h;o.connect(f).connect(ctx.destination);o.start()
}
function fx(t,down=false){
 if(!on)return
 if(t.cat===3){hiss(2900,.21,.23);tone(down?106:168,.14)}
 else if(t.cat===6||['铜壶','铜铃','茶盏'].includes(t.name)){let f=t.name==='铜壶'?356:t.name==='铜铃'?860:1160;tone(f,.42);tone(1.47*f,.23,.031,.026)}
 else if(t.cat===5)hiss(1230,.15,.28)
 else tone((down?186:285)+t.cat*31,.16)
}
function notice(s){clearTimeout(timer);$('msg').textContent=s;$('msg').style.display='block';timer=setTimeout(()=>$('msg').style.display='none',2600)}
function cmd(label,doit,cls='',off=false){return `<button class="${cls}" onclick="${doit}" ${off?'disabled':''}>${label}</button>`}
function heading(t,s,icon='书卷'){return paperHeading(t,icon)+'<p class="by">'+s+'</p>'}
function dialog(h,wide=false,context=null){
 const placed=sheet.classList.contains('reference')&&veil.classList.contains('paper')
 if(!placed)endPaper()
 openPaper(h,context,'reference'+(wide?' wide':''))
}
function closeSheet(){endPaper();active=null;veil.hidden=true;sheet.replaceChildren();$('tip').style.display='none'}
function enter(id){
 if(exhibiting){at(id);return}
 let r=rooms[id];at(id)
 if(has(id))return roomNotes(id)
 if(!available(r))return notice(!canTouch(r.e)?'先开启前区东端的任意一间房':'从界门开始，贴着已开的房间走')
 if(!S.seals.includes(r.e))return table(id,true)
 if(S.puzzles.includes(id))return table(id,false)
 let answers=[cmd(r.right,'answer('+id+',true)'),cmd(r.wrong,'answer('+id+',false)')]
 if((id*71%11)<6)answers.reverse()
 dialog(heading(r.name+'　／　门上刻字',eras[r.e]+'　'+r.attr+' '+req(r,false),r.attr)+'<blockquote>'+r.question+'</blockquote>'+answers.join(''))
}
function answer(id,ok){
 if(!ok)return notice('锁芯没有动。再看看刻字。')
 if(!S.puzzles.includes(id))S.puzzles.push(id)
 paint();table(id,false)
}
function hire(){
 if(!roomReady(1)||!atWork(1))return
 active={kind:'hire',id:1,put:[]}
 dialog(heading('发信请人','随身 '+townState().cash+' 元　·　每人 '+inviteFee+' 元。与同一人合作满 '+friendAt+' 次，可用属性牌相邀。帮手次日卯时回镇。','人物')+
 roster.slice(1).map(([name,job,stats],k)=>{
  const i=k+1,j=village.findIndex(v=>v[2]===i),invited=S.players.includes(i)
  return `<div class="guest"><div>${art({cat:0,person:i})}</div><div><b>${job}　${name}</b>　${friendship(i)}<br>${attrs.map((a,n)=>a+stats[n]).join('　')}</div>${cmd(invited?'已受邀':'写信','talk('+j+',true)','',invited)}</div>`
 }).join('')+cmd('返回','closeSheet();roomNotes(1)'))
}
function canInviteWith(i,t){
 return has(1)&&familiar(i)&&!S.players.includes(i)&&t?.cat===1&&!restNeeded(t)&&!heldForStudy(t)&&owned().includes(t)
}
function invite(i,card=null){
 if(exhibiting||mapMode||!has(1))return notice('先打开调查站的收发室，来客才能进堡。')
 if(!i||!roster[i]||S.players.includes(i))return
 const v=townState(),id='p'+i,name=roster[i][0]
 if(card!==null){
  if(!canInviteWith(i,fetchItem(card)))return notice('请放入一张可用的属性牌。')
  tire(card)
 }else{
  if(v.cash<inviteFee)return notice('随身钱不够。')
  v.cash-=inviteFee
 }
 S.players.push(i)
 S.items[id]={id,person:i,name,cat:0}
 closeSheet();updateLocals();tab('人物')
 document.querySelector('#dock [data-id="'+id+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 notice(name+'应邀入堡，明晨卯时回镇。'+(card?'「'+fetchItem(card).name+'」已疲劳。':'余 '+v.cash+' 元。'))
}
function roomNotes(id){
 if(exhibiting){at(id);return}
 if(!roomReady(id))return
 if(!atWork(id))at(id)
 let r=rooms[id]
 dialog(heading(r.name,id?eras[r.e]+'　／　'+(bonded(id)?'书物已合印':'读过书，把原物拖到「观物」即可合印。'):'桌上压着一把旧钥匙。东边是调查站。',r.attr)+
 '<div class="loose">'+['b','o'].map(k=>itemBtn(fetchItem(k+id),'list')).join('')+'</div>'+
 (id?'<p>书　'+(S.study.includes(id)?'已读':'未读')+'　　原物　'+(S.seen.includes(id)?'已验':'未验')+'</p>':cmd('去收发室','closeSheet();enter(1)','yes'))+
 workNote(r)+(furnishing[id]?cmd(furnishing[id][1],'useFurniture('+id+')'):'')+(id===1?cmd('发信请人','hire()'):'')+(!id?cmd('歇到明早','nextDay()'):'')+cmd('手记','help()'))
}
const stations={
 6:['复听','磁带','点名带','念到第十三个名字时，那人答了两声到。第二声后面，有快门声。去民国晒相间听听。'],
 10:['对焦','点名带','第十三张照','按录音里的拍子按下快门。相纸上浮出一排空椅子，第十三把压着半张留春园的戏票。'],
 20:['接拍','第十三张照','留春园戏票','照着照片上的椅背，敲十二下，空一拍。台下有人答到。戏票背面是我的名字。明天再来，我想听听他会不会替我答第二声。']
}
function echoDesk(id){
 if(!roomReady(id)||!stations[id])return
 if(!atWork(id))at(id)
 let [verb,key,output,line]=stations[id]
 if((S.echoes||[]).includes(id)){notice(line);return}
 active={kind:'echo',id,slots:[key],put:[null]}
 tableDraw()
}
function echoSound(id){
 if(id===6){hiss(1290,.68,.14);tone(300,.32);tone(290,.32,.08,.56)}
 if(id===10){hiss(3000,.06,.5);tone(160,.11,.13,.06)}
 if(id===20){for(let j=0;j<12;j++)tone(107,.19,.15,.19*j);tone(330,.82,.086,2.52)}
}
// 单击固定原有说明，不覆盖场景。观物和收纳由松手位置决定。
function inspect(id){
 const t=fetchItem(id)
 if(!t||exhibiting||mapMode||!owned().includes(t))return
 if(!veil.hidden)closeSheet()
 if(t.cat===3)return folio(t)
 const info=noteFor(t),r=rooms[t.source],busy=hallClock.busy()
 let actions='',detail=info.detail||''
 if(t.cat===4&&r){
  info.body='与《'+r.book+'》上的印记相同。'
  detail='拖到「观物」，'+timeLabel(PLAN.look)+'后'+(S.seen.includes(r.id)?'重温':'留下')+'「'+memoryName(r.id)+'」。'
  if(stations[r.id]&&roomReady(r.id)){
   const [verb,key,,line]=stations[r.id]
   detail+='<br>'+((S.echoes||[]).includes(r.id)?line:'试把「'+key+'」带到这里。')
   actions+=cmd('去'+r.name+verb,'echoDesk('+r.id+')')
  }
  if(workshops[r.id]&&t.loc?.[0]===r.id&&roomReady(r.id))
   actions+=cmd('用'+workshops[r.id].name,'startWork('+r.id+')')
 }else if(t.cat===0){
  info.marks=attrs.map(a=>paperMark(a,scorePerson(t,a))).join('')+paperMark('人物')
  if(!t.person)detail='每读三间的书，四项各长一点，最高四点。可在收发室发信或到乌溪镇当面请人。'
 }else if(t.cat===2){
  const i=+id.slice(1),lv=t.lv||1
  info.body=S.covered[id]?'「'+S.seats[id]+'」上还扣着一张牌。回智慧树点牌背即可揭晓。':S.spent[id]?'已落印于「'+S.seats[id]+'」，仍可研习、开门。':'可放入「'+t.attr+'」系不高于 '+lv+' 级的空位，一局只能落印一次。'
  if(lv<4){
   detail='升至 '+(lv+1)+' 级需 '+(lv===3?2:1)+' 页心得和 '+lv+' 种不同的同系回忆。心得可以代替回忆，内容不可重复。'
   actions+=cmd('去'+rooms[i].name+'研习',`openPractice('${id}')`,'yes',busy||!roomReady(i))
   if(!roomReady(i))detail+='<br>解锁「'+rooms[i].name+'」后可在原处研习。'
  }
  actions+=cmd('智慧树',`showTreeFor('${id}')`)+cmd('看原书',`inspect('b${i}')`)
 }else if(t.cat===8){
  const lesson=rooms[t.lesson],known=validNote(t)
  detail=known?'用后消耗，同一轮不得重复。':'每门技艺只得一张。同门其余心得可用于研习或当作回忆。'
  actions=known?cmd('查看技艺',`inspect('s${t.lesson}')`):cmd('领会「'+lesson.skill+'」 · '+timeLabel(PLAN.learn),`learnNote('${id}')`,'yes',busy)
 }else if(t.cat===1){
  detail=t.tired?'酒钱 3 元，歇息一小时。':'开门时加 2，辅助研读能缩短时间。完成后当天疲劳，卯时复原。'
  if(t.tired)actions=cmd('去听雨酒馆','tavern()','yes')
 }else if(t.cat===7){
  detail=(t.experience?'来自'+t.experience+'。':'')+info.detail
 }else{
  const maker=t.madeAt===STALL?'乌溪镇 · 便民摊':rooms[t.madeAt]?.name
  if(maker)info.by+=' · '+maker
  if(t.fee)info.body='旧邮局收稿 '+t.fee+' 元。每读三本新书可寄一篇。'
  else if(t.madeAt!==undefined)detail='可带到镇上出售。'
  const m=researchOf(t)
  if(m){
   const known=!m.consume&&hasMemory(m.name)
   detail+=known?'已有「'+m.name+'」。':('拖到「'+(m.consume?m.verb:'观物')+'」留下「'+m.name+'」 · '+timeLabel(m.minutes)+'。'+(m.consume?'消耗一份，中止退回。':'保留原物。'))
   if(m.consume)actions+=cmd(m.verb+'一份 · '+timeLabel(m.minutes),`observe('${id}')`,'yes',busy)
  }
  actions+=teaChoices(t)
 }
 pinItem(t,{...info,detail,actions})
}
function study(i,obj=false,helper=null,skill=null,memory=null){
 if(!roomReady(i)||hallClock.busy())return
 const r=rooms[i]
 if(!owned().includes(fetchItem((obj?'o':'b')+i)))return
 if(!obj){
  const score=bookScore(i,[helper,skill,memory])
  if(!score||(!S.study.includes(i)&&score<bookPlan(i).need))return notice('未达到书卷要求')
 }
 runHallJob({helper,memory,kind:obj?'look':'read',room:i,label:obj?'观物 · '+r.artifact:'研读 · '+r.book,minutes:obj?PLAN.look:readingTime(i,[helper,skill,memory].filter(Boolean).length)})
}
function finishStudy(i,obj){
 if(!has(i))return
 const r=rooms[i],a=obj?S.seen:S.study,prior=bonded(i),first=!a.includes(i)
 if(first)a.push(i)
 if(obj){
  const name=memoryName(i)
  if(!owned().some(v=>v.cat===7&&v.name===name))add(7,name,{attr:r.attr,points:1,origin:i})
  tone(r.attr==='听'?660:349,.52)
 }
 const reward=obj?{type:'回忆',text:'回忆 · '+memoryName(i)+'　'+r.attr+' 1'}:bookReward(i,first)
 const extra=finishLifeClue(i)
 paint();tab(reward.type)
 return reward.text+(i&&!prior&&bonded(i)?'　书物合印 ＋2':'')+extra
}
