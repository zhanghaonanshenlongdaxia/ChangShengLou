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
function heading(t,s){return '<button id="close" onclick="closeSheet()">×</button><h2>'+t+'</h2><p class="by">'+s+'</p>'}
function dialog(h,wide=false){endPaper();sheet.className=wide?'wide':'';sheet.innerHTML=h;sheet.scrollTop=0;veil.hidden=false;$('tip').style.display='none'}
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
 dialog(heading(r.name+'　／　门上刻字',eras[r.e]+'　'+r.attr+' '+req(r,false))+'<blockquote>'+r.question+'</blockquote>'+answers.join(''))
}
function answer(id,ok){
 if(!ok)return notice('锁芯没有动。再看看刻字。')
 if(!S.puzzles.includes(id))S.puzzles.push(id)
 paint();table(id,false)
}
function hire(){
 if(!roomReady(1)||!atWork(1))return
 dialog(heading('山下的来客','试篇中可免费请人。专长 4 点，开门时再加工具、饭茶与技艺。')+
 roster.slice(1).map(([name,job,stats,line],k)=>`<div class="guest"><div>${art({cat:0,person:k+1})}</div><div><b>${job}　${name}</b>　 ${attrs.map((a,i)=>a+stats[i]).join('　')}<br>${line}</div>${cmd(S.players.includes(k+1)?'已到':'相请','invite('+(k+1)+')','',S.players.includes(k+1))}</div>`).join('')+cmd('返回','returnTable()'))
}
function invite(i){
 if(exhibiting||mapMode||!has(1))return notice('先打开调查站的收发室，来客才能进堡。')
 if(!S.players.includes(i)){S.players.push(i);S.items['p'+i]={id:'p'+i,person:i,name:roster[i][0],cat:0};save();drawDock()}
 returnTable()
}
function roomNotes(id){
 if(exhibiting){at(id);return}
 if(!roomReady(id))return
 if(!atWork(id))at(id)
 let r=rooms[id]
 dialog(heading(r.name,id?eras[r.e]+'　／　'+(bonded(id)?'书物已合印':'查阅书与原物，各一次'):'桌上压着一把旧钥匙。东边是调查站。')+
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
function inspect(id){
 let t=fetchItem(id)
 if(!t||exhibiting||mapMode||!owned().includes(t))return
 if(t.cat===3)return folio(t)
 const r=rooms[t.source],maker=t.madeAt===STALL?'乌溪镇 · 便民摊':rooms[t.madeAt]?.name
 let h=heading(t.name,kinds[t.cat]+(itemFamily(t)?' · '+itemFamily(t):'')+(r||maker?'　／　'+(r?.name||maker):'')),foot=''
 h+='<div class="illustr">'+art(t,true)+'</div>'
 if(t.cat===4&&r){
 h+='<blockquote>'+r.name+'里留下的'+t.name+'。<br>它和《'+r.book+'》上的印记相同。<br>查验留下「'+memoryName(r.id)+'」 · '+r.attr+' 1。</blockquote>'
 if(stations[r.id]&&roomReady(r.id)){
 const [verb,key,output,line]=stations[r.id]
 h+='<p>'+((S.echoes||[]).includes(r.id)?line:'试把「'+key+'」带到这里。')+'</p>'
 foot+=cmd('去'+r.name+verb,'echoDesk('+r.id+')')
 }
 if(workshops[r.id]&&t.loc?.[0]===r.id&&roomReady(r.id)){
  foot+=cmd('用'+workshops[r.id].name,'startWork('+r.id+')')
 }
 foot+=cmd((S.seen.includes(r.id)?'重温回忆':'查验原物')+' · 45 分','study('+r.id+',true)','yes')
 }else if(t.cat===0){
 h+='<blockquote>'+roster[t.person][3]+'</blockquote>'+attrs.map(a=>a+scorePerson(t,a)).join('　')
 if(!t.person)h+='<p>每读三间的书，四项各长一点。最高四点。</p><p>收发室开门后，可在那里发信请人，也可到乌溪镇当面邀请。</p>'
 }else if(t.cat===2){
 const i=+id.slice(1),lv=t.lv||1
 h+='<blockquote>'+t.attr+'　＋'+lv+'　／　'+lv+' 级</blockquote><p>'+(S.spent[id]?'已落印于「'+S.seats[id]+'」，仍可研习、开门。':'可放入「'+t.attr+'」系不高于 '+lv+' 级的空位，一局只能落印一次。')+'</p>'
 if(lv<4){
  h+='<p>升至 '+(lv+1)+' 级需 '+(lv===3?2:1)+' 页心得和 '+lv+' 种不同的同系回忆。心得可以代替回忆，内容不可重复。</p>'
  foot+=cmd('去'+rooms[i].name+'研习',`openPractice('${id}')`,'yes',hallClock.busy()||!roomReady(i))
  if(!roomReady(i))h+='<p>解锁「'+rooms[i].name+'」后可在原处研习。</p>'
 }
 foot+=cmd('智慧树',`showTreeFor('${id}')`)+cmd('看原书',`inspect('b${i}')`)
 }else if(t.cat===8){
 const r=rooms[t.lesson],known=validNote(t)
 h+='<blockquote>'+t.attr+'　／　心得 · 永存</blockquote><p>首读《'+rooms[t.origin].book+'》所得。'+(known?'已经掌握「'+r.skill+'」，可用于同系研习，也可抵一段回忆。用后消耗，同一轮不得重复。':'用这一页领会「'+r.skill+'」。每门技艺只得一张，同门其余心得可用于研习或当作回忆。')+'</p>'
 foot+=known?cmd('查看技艺',`inspect('s${t.lesson}')`):cmd('领会「'+r.skill+'」 · 1 小时',`learnNote('${id}')`,'yes',hallClock.busy())
 }else if(t.cat===1){
 h+='<blockquote>属性　'+t.attr+(t.tired?' · 疲劳':restNeeded(t)?' · 使用中':' ＋2')+'</blockquote><p>'+(t.tired?'这张属性牌今天用过了。明晨卯时恢复，或在乌溪镇听雨酒馆花 3 元歇一小时。':'开门时加 2，辅助研读能缩短时间。完成后当天疲劳，卯时复原。')+'</p>'
 if(t.tired)foot+=cmd('去听雨酒馆','tavern()','yes')
 }
 else if(t.cat===7)h+='<blockquote>'+t.attr+' '+(t.points||1)+'　／　'+(t.rare||'')+'回忆</blockquote><p>'+hallClock.life(memoryLong(t))+'。可用于同系研习或开枝。'+(t.book!==undefined?'重读《'+rooms[t.book].book+'》可以重温。':t.experience?'来自'+t.experience+'。':'回到原物处可重温。')+'</p>'
 else{
 h+='<blockquote>'+(t.empty?'分盏茶饮 · '+t.attr+' '+t.points+' · 喝完或用于开门后归还空盏。':t.story|| (t.attr?t.attr+' ＋1　／　工具':t.cat===6?'开门 ＋1　／　用后消耗':t.fee?'旧邮局收稿　'+t.fee+'元。每读三本新书可寄一篇。':t.name==='铜壶'?'在便民摊、伙房、标本室或月门厅沏茶。把壶拖到空盏上就能分茶。':'可摆在架上，也能随身带走。'))+'</blockquote>'
 if(t.madeAt!==undefined&&!t.fee)h+='<p>随身携带可到镇上出售，也可以放上任意已开房间的搁板。</p>'
 }
 const thought=researchOf(t)
 if(thought){
  const m=thought,known=!m.consume&&hasMemory(m.name)
  h+='<p>回忆　'+m.name+' · '+m.attr+' 1 · 一日<br>'+(known?'已持有这段回忆。':m.consume?'会消耗一份「'+t.name+'」。中止会退回。':'研究后保留原物。')+'</p>'
  foot+=cmd(m.verb+(m.consume?'一份':'')+' · '+m.minutes+' 分',`observe('${id}')`,'yes',known||hallClock.busy())
 }
 foot+=teaChoices(t)
 if(allowed(t)&&t.loc)foot+=cmd('收进随身',`setPlace(fetchItem('${id}'),null);closeSheet()`)
 dialog(h+'<footer>'+foot+'</footer>')
}
function study(i,obj=false,cost=60,helper=null,skill=null,memory=null){
 if(!roomReady(i)||hallClock.busy())return
 const r=rooms[i]
 if(!owned().includes(fetchItem((obj?'o':'b')+i)))return
 if(!obj){
  const score=bookScore(i,[helper,skill,memory])
  if(!score||(!S.study.includes(i)&&score<bookPlan(i).need))return notice('未达到书卷要求')
 }
 runHallJob({helper,memory,kind:obj?'look':'read',room:i,label:obj?'查验 · '+r.artifact:'研读 · '+r.book,minutes:obj?45:cost})
}
function finishStudy(i,obj){
 if(!roomReady(i))return
 const r=rooms[i],a=obj?S.seen:S.study,prior=bonded(i),first=!a.includes(i)
 if(first)a.push(i)
 if(obj){
  const name=memoryName(i)
  if(!owned().some(v=>v.cat===7&&v.name===name))add(7,name,{attr:r.attr,origin:i})
  tone(r.attr==='听'?660:349,.52)
 }
 const reward=obj?{type:'回忆',text:'回忆 · '+memoryName(i)}:bookReward(i,first)
 paint();tab(reward.type)
 return reward.text+(i&&!prior&&bonded(i)?'　书物合印 ＋2':'')
}
