// 每份档案用固定键保存。skill 指向书目，room 指向要合印的房间。
const lives={
 student:{name:'落榜青年',talent:'过目',skill:1,room:4,color:'#426473',
  story:'第三回落榜，我没敢回家。替同学卸完一车书，他说山上还缺个认字的。',clue:'图纸上两步宽的走廊，为什么要走七步？',
  result:'把图对着光，虚线后面还有一道题。那是我第三回考试时，留白的最后一道。',memory:'卷末空白',kit:['旧试卷','铅笔','错题本']},
 worker:{name:'下岗工人',talent:'听机',skill:7,room:2,color:'#446171',
  story:'厂子关门那天，是我拉的总闸。半夜醒来，总觉得车间还有一台机器没停。',clue:'山脚的车一过，座钟就往回跳。拆开看看。',
  result:'我认得那段齿音。总闸拉下以后，厂里剩下的，就是这一声。',memory:'末班机声',kit:['剪角工牌','卡尺','油布']},
 doctor:{name:'失意医生',talent:'辨息',skill:3,room:6,color:'#668980',
  story:'那天我守着病床数了一夜的呼吸。后来只要闻到消毒水味，脚就迈不进病房。',clue:'每天报时前，收音机里有人在吸气。听清那一口气。',
  result:'报时员停了。我在沙沙声里数到第七下，有人替他把那口气呼了出来。',memory:'第七息',kit:['听诊器','旧病例','怀表']},
 artist:{name:'落魄画师',talent:'取形',skill:10,room:3,color:'#99553e',
  story:'靠画招牌和遗像过了三年。上个月，一个活人找上门，问我怎么知道他年轻时的样子。',clue:'找找放映室里被剪走的那张脸。',
  result:'把白片叠在一起，那张脸就有了眉眼。左边眉梢缺的一笔，是我的老毛病。',memory:'缺笔的眉',kit:['调色盒','废稿','鬃刷']},
 reporter:{name:'小报记者',talent:'对证',skill:9,room:8,color:'#536278',
  story:'我追了半年失踪案，报社只肯登一篇山里闹鬼的故事。我想把失踪者的姓名找回来。',clue:'核对资料库的工资单。多领的一份钱去了哪里？',
  result:'第十三个签名压在照片背面。我翻开退稿信，这个名字被编辑用红笔圈过。',memory:'第十三笔',kit:['相机','退稿信','底片']},
 actor:{name:'退班戏子',talent:'接腔',skill:20,room:3,color:'#994643',
  story:'戏园改了仓库，散伙饭上我唱到最后一句。等了半天，也没人来接我的腔。',clue:'放映室的白片里，谁在台下清嗓子？',
  result:'咳了两声，停了半拍。戏班里只有师父这样给我递板。',memory:'开嗓前半拍',kit:['铜哨','戏单','半本曲谱']},
 trader:{name:'破产商人',talent:'议价',skill:8,room:5,color:'#845634',
  story:'最后一船货折半卖了，还是还不上账。听说山里有本旧账簿，能查到一笔死账的下落。',clue:'伙房只报了三个人的饭钱，第四副碗筷给谁？',
  result:'碗底刻着铺子的旧字号。那笔账的债主，竟在这里吃了三十年的饭。',memory:'第四副碗筷',kit:['旧算盘','欠条','戳记']},
 teacher:{name:'失业教师',talent:'传习',skill:15,room:1,color:'#495f55',
  story:'新来的老师把我半辈子的讲义称斤卖了。县里叫我上山编书目，好歹还有人愿意读。',clue:'收发室里，那封寄给下一任看守人的信是谁写的？',
  result:'收信人那一栏，写着我教的第一届学生的名字。落款处却是我自己的笔迹。',memory:'第一册点名簿',kit:['旧讲义','眼镜','蓝墨水']}
}
const lifeKey='wanshou-current-life',lifeStore=id=>'wanshou-courtyard-04'+(lives[id]?'-'+id:'')
let activeLife=''
try{
 const id=localStorage.getItem(lifeKey)
 if(Object.hasOwn(lives,id)||id==='keeper')activeLife=id
}catch{}
const temporaryLife=location.hash.match(/^#temporary-([a-z]+)$/)?.[1]
if(!activeLife&&(temporaryLife==='keeper'||Object.hasOwn(lives,temporaryLife)))activeLife=temporaryLife
function startLife(s,id){
 const v=lives[id]
 if(!v)return s
 const r=rooms[v.skill]
 s.life=id
 s.time={season:2}
 Object.assign(s.items.p0,{name:v.name,story:v.story+'<br>'+rooms[v.room].name+' · '+v.clue})
 Object.assign(s.items.a0,{name:v.talent,attr:r.attr,lifeIcon:v.kit[0]})
 s.items['s'+r.id]={id:'s'+r.id,cat:2,attr:r.attr,name:r.skill,lv:1}
 v.kit.forEach((name,j)=>{
  const key='kit'+j
  s.items[key]={id:key,cat:4,name,attr:j===1?'识':r.attr,keepsake:id,story:j===0?v.story:v.clue}
 })
 s.journal=[{id:'arrival',day:1,title:v.name+' · 上山',body:v.story+'<br>去'+rooms[v.room].name+'读《'+rooms[v.room].book+'》，再观'+rooms[v.room].artifact+'。'+v.clue}]
 s.filters=['属性','技艺','器物','材料']
 return s
}
function finishLifeClue(i){
 const v=lives[S.life]
 if(!v||i!==v.room||!bonded(i)||S.journal.some(e=>e.id==='first-clue'))return ''
 const attr=rooms[v.skill].attr
 add(7,v.memory,{attr,points:2,long:true,story:v.result,lifeIcon:v.kit[2]})
 S.journal.push({id:'first-clue',day:townState().day,title:v.memory,body:v.result})
 S.items.p0.story=v.story+'<br>'+v.result
 return '　记起「'+v.memory+'」 · '+attr+' 2，留至换季'
}
function portrait(id){
 const v=lives[id],k='#202e36',paper='#f5dfb2',skin='#ecc195'
 const hair={
 student:'M15 27L13 12 27 5 48 10 46 27 40 16 21 21Z',
 worker:'M13 25L14 12 19 8H45L50 12V25L44 18H20Z',
 doctor:'M15 28Q10 6 30 5Q52 4 48 27L40 16 33 12 19 21Z',
 artist:'M11 18Q8 9 28 5Q52 4 51 18L45 31 41 16 22 21 15 34Z',
 reporter:'M11 40Q8 7 28 6Q53 3 51 42L44 38 41 15 33 23 30 17 20 24 19 40Z',
 actor:'M14 30Q8 5 31 5Q57 5 46 34L43 21Q36 21 31 13L20 21Z',
 trader:'M14 24Q10 5 32 6Q51 5 49 24L44 20 38 15H24L19 20Z',
 teacher:'M12 37Q8 7 32 5Q55 6 50 38L44 35 42 17Q35 24 21 18L18 35Z'
 }[id]
 return circ(32,32,31,'#dfc894')+path('M6 60Q9 40 31 39Q54 40 58 60Z',v.color)+rect(27,34,10,14,skin)+path('M17 16Q17 40 32 43Q47 41 47 16Z',skin)+path(hair,k)+lines('M22 27h5M37 27h5M29 35h6',k,1.7)+lines('M21 43L32 51 43 43',paper,3)+
 (['student','teacher','doctor'].includes(id)?circ(25,27,5,'none',k)+circ(39,27,5,'none',k)+lines('M30 27H34',k):'')+
 ({worker:lines('M12 14H52','#819898',7)+rect(29,10,6,6,paper),doctor:lines('M15 44Q14 61 24 55L27 50M44 44L49 54',k,2)+circ(49,54,3,paper,k),artist:path('M9 17Q2 7 33 4L54 11 49 16Z',v.color),actor:circ(40,8,7,k)+circ(44,11,4,'#c9412e')+lines('M25 25L19 22M39 25L45 22','#a14335',2),trader:path('M21 36L31 31 42 36 32 34Z',k)+rect(28,48,8,10,k),reporter:rect(22,48,20,12,k)+circ(32,54,5,'#90acae',paper),teacher:lines('M17 14L21 9M46 10L50 18','#b9b8af',3)}[id]||'')
}
function keepsakeArt(n){
 const ink='#21353b',gold='#d9ac60',rust='#a44532',jade='#4b7971',paper='#f7e7bd'
 const stroke=(d,c=ink,w=2)=>lines(d,c,w)
 const box=(x,y,w,h,c)=>rect(x,y,w,h,c,2,ink,2)
 const icon=({相机:'相机',蓝墨水:'蘸水笔墨瓶',戳记:'邮戳',戏单:'留春园戏票'})[n]
 if(icon)return object(icon)
 switch(n){
 case '听诊器':return stroke('M14 9Q9 32 22 32T32 9M22 32V42Q22 57 36 54T49 26',ink,4)+circ(49,22,9,jade,ink,2)+circ(49,22,4,paper)
 case '调色盒':return box(6,12,52,40,rust)+seq(6,i=>circ(16+16*(i%3),24+16*(i>2),6,[gold,paper,jade,ink,'#cb7550','#5582a0'][i],ink))
 case '剪角工牌':return path('M7 14H46L57 25V50H7Z',jade,ink,2)+box(12,21,15,21,paper)+circ(20,29,5,ink)+stroke('M31 25H45M31 31H50M31 38H42',paper)
 case '卡尺':return stroke('M9 49L51 7M14 44L4 34M30 28L20 18M14 44L27 57M31 27L44 40',ink,6)+stroke('M9 49L51 7',gold,3)
 case '怀表':return circ(32,10,7,'none',ink,3)+circ(32,36,22,gold,ink,2)+circ(32,36,17,paper,ink)+stroke('M32 22V36H44')
 case '眼镜':return stroke('M12 30L23 10M52 30L39 10M28 34H36')+circ(17,35,12,'#b7d3c7',ink,3)+circ(47,35,12,'#b7d3c7',ink,3)
 case '旧算盘':return box(4,11,56,42,'#794331')+box(8,15,48,34,ink)+seq(6,i=>stroke('M'+(12+8*i)+' 15v34',gold)+seq(3,j=>circ(12+8*i,21+j*9+(i*j%3)*3,3,paper)))+rect(6,26,52,3,rust)
 case '底片':return box(5,16,54,32,ink)+box(11,22,18,19,jade)+box(34,22,18,19,rust)+seq(8,i=>rect(9+6*i,17,3,3,paper)+rect(9+6*i,44,3,3,paper))
 case '铜哨':return path('M7 22H53L57 32H37Q36 53 16 46Q4 42 7 22Z',gold,ink,2)+circ(21,34,7,rust,ink)+rect(33,22,7,6,ink)
 case '油布':return path('M5 22L39 11 60 41 22 52Z',jade,ink,2)+stroke('M14 25L34 20L52 38L23 46M25 17L41 46',gold,3)
 case '铅笔':case '鬃刷':return stroke('M17 45L51 10',ink,10)+stroke('M17 45L51 10',n==='铅笔'?gold:rust,6)+path(n==='铅笔'?'M13 41L7 56L21 48Z':'M12 39Q2 41 4 59Q20 59 23 48Z',n==='铅笔'?paper:'#945933',ink,2)
 }
 const [color,label]=({旧试卷:[paper,'卷'],错题本:[jade,'错'],旧病例:[paper,'医'],废稿:[gold,'稿'],退稿信:[paper,'退'],半本曲谱:[rust,'曲'],欠条:[gold,'欠'],旧讲义:['#426078','讲']})[n]||[paper,'文']
 return box(12,6,40,52,color)+rect(16,7,3,50,ink)+box(25,11,21,21,paper)+sign(label,35,27,15,rust)+stroke('M25 39H45M25 45H40',color===paper?ink:paper)+rect(41,49,6,6,rust)
}
function installRegister(){
 const dlg=$('register'),button=document.createElement('button')
 button.textContent='出身'
 document.querySelector('header .right').prepend(button)
 const show=()=>{
  if(exhibiting)return notice('请先返回游玩')
  if(!veil.hidden)closeSheet()
  dismissItem()
  let selected=S.life||'student'
  const saved={}
  for(const id of [...Object.keys(lives),'keeper']){
   try{saved[id]=JSON.parse(localStorage.getItem(lifeStore(id)))}catch{}
  }
  const rows=Object.entries(lives).map(([id,v])=>{
   const note=saved[id]?'第 '+(saved[id].town?.day||1)+' 日':v.talent+' · '+rooms[v.skill].attr
   return `<button data-life="${id}"><svg viewBox="0 0 64 64">${portrait(id)}</svg>
    <span>${v.name}<small>${note}</small></span></button>`
  }).join('')
  const legacy=!firstArrival&&!S.life?'返回看守人':saved.keeper?'继续原看守人':'快速试玩'
  dlg.innerHTML=`<section><div class="county-seal">烏溪<br>縣誌</div>
   <small>一九九六年　秋　／　萬壽堡</small><h1>入堡登记簿</h1>
   <p>清点旧藏，月钱二百八十元，包吃住。</p><div class="roll">${rows}</div>
   <footer><button id="quick-start">${legacy}</button><small>各自存档，互不覆盖</small></footer>
   </section><article></article>`
  function choose(id){
   if(!firstArrival&&(S.life||'keeper')===id){dlg.close();return}
   try{
    if(!firstArrival){save();if(warning)throw Error()}
    localStorage.setItem(lifeKey,id)
    location.reload()
   }catch{
    if(firstArrival){
     location.hash='temporary-'+id
     location.reload()
    }else dlg.querySelector('footer small').textContent='无法保存，请开启本地存储'
   }
  }
  function display(id){
   selected=id
   const v=lives[id],r=rooms[v.skill],goal=rooms[v.room],done=saved[id]?.journal?.some(e=>e.id==='first-clue')
   dlg.querySelectorAll('[data-life]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.life===id))
   const kit=v.kit.map(n=>'<div><svg viewBox="0 0 64 64">'+keepsakeArt(n)+'</svg>'+n+'</div>').join('')
   const talent=art({cat:1,name:v.talent,attr:r.attr,lifeIcon:v.kit[0]})
   const action=S.life===id?'返回万寿堡':saved[id]?'继续此程':'签字，进万寿堡'
   dlg.querySelector('article').innerHTML=`
    <small>乌溪县　·　临时聘书</small><h2>${v.name}</h2><p>${v.story}</p>
    <div class="keeps">${kit}</div>
    <div class="talent">${talent}<div>${v.talent}　${r.attr} 2<small>盘点法　·　${r.skill}</small></div></div>
    <div class="letter"><b>${done?'已合印':'第一桩事'}　／　${goal.name}</b><p>${done?v.result:v.clue}</p></div>
    <button id="sign-life">${action}　→</button>`
   $('sign-life').onclick=()=>choose(selected)
  }
  $('quick-start').onclick=()=>choose('keeper')
  dlg.querySelectorAll('[data-life]').forEach(n=>n.onclick=()=>display(n.dataset.life))
  display(selected)
  dlg.showModal()
 }
 button.onclick=show
 dlg.oncancel=e=>{if(firstArrival)e.preventDefault()}
 window.addEventListener('keydown',e=>{if(dlg.open)e.stopImmediatePropagation()},true)
 if(firstArrival&&!exhibiting&&!mapMode){panorama();show()}
}
