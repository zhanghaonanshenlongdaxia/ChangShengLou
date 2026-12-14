// 乌溪镇与野外也是实地坐标，和堡共用同一取景框。
const village=[
 ['乌溪供销社','吴茗',4,-4100,3140,910,690,'米、茶和吃食。镇上的早点铺也收你做的饭。',[['米',2],['茶叶',3],['白粥',6],['粗茶',7],['桂花',4],['茶饼',5]]],
 ['九记工料铺','陈九',2,-2770,2860,950,825,'楼里老木头多。有锯痕的是旧料，没锯痕的才是河水带下来的。',[['木料',3],['线轴',3],['竹纸',4],['朱砂',5],['牛皮纸',3],['墨水',4],['铜片',4],['青石',2]]],
 ['旧邮局','顾文素',1,-1560,3090,932,905,'有镇志上没写的事，就记下来寄给县报。给他们三行有来历的文字，比一篇鬼话管用。'],
 ['听雨茶馆','邱蘅',3,-511,2820,860,730,'我在东滩拾过一枚螺壳。明明是条山溪，壳里竟听得见潮声。']
]
const wilds=[
 ['荒松岭','巧',11080,2140,'从老松根下找断枝与松脂。',['木料','茶叶','松脂']],
 ['白石滩','听',13450,4120,'退水留下漂木，石缝里有螺壳。',['木料','朱砂','溪螺']],
 ['废纸坊','识',14440,2350,'廊下的纸还没湿透，先找带印记的纸。',['竹纸','牛皮纸','残拓']]
]
const price={铜片:2,青石:1,檐下风铃:15,白粥:3,粗茶:5,木直尺:7,桂花:2,焙米茶:9,桂花盖碗:13,镜片:11,曲尺:9,铜铃:10,茶盏:9,缠丝软尺:11,桂花香囊:16,热饭:8,山茶:6,木料:2,米:1,茶叶:2,线轴:2,朱砂:3,竹纸:2,牛皮纸:2,墨水:2,松脂:8,溪螺:9,残拓:10}
function tradeItem(t){
 return !t.empty&&!t.loc&&price[t.name]&&([5,6].includes(t.cat)||t.cat===4&&t.madeAt!==undefined)
}
function townState(){
 S.town??={cash:18,day:1,reported:0,met:[],finds:[],tales:[]}
 if(!Number.isFinite(S.town.cash))S.town.cash=18
 S.town.cooperation??={}
 return S.town
}
const inviteFee=3,friendAt=3
function collaborations(i){return townState().cooperation[i]||0}
function familiar(i){return collaborations(i)>=friendAt}
function friendship(i){
 return familiar(i)?'熟识 · 合作 '+collaborations(i)+' 次':'合作 '+collaborations(i)+' / '+friendAt
}
function helpedBy(t){
 if(t?.cat!==0||!t.person||!S.players.includes(t.person))return ''
 const i=t.person,n=collaborations(i)+1
 townState().cooperation[i]=n
 return n===friendAt?'　与'+t.name+'熟识了，往后可用属性牌相邀。':''
}
function updateLocals(){
 for(const el of document.querySelectorAll('#county [data-local]')){
  el.hidden=S.players.includes(+el.dataset.local)
 }
}
function townHouse(k,w,h){
 let body='',lightwall=['#dbd0aa','#9fa697','#e2d9be','#b76a4c'][k],wood=k===3?'#6a392e':'#354c4b'
 body+=rect(-w/2,-h,w,h,wood)+rect(14-w/2,-h+26,w-28,h-32,lightwall)
 body+=rect(-w/2,-h+26,w,39,'#14231c35')+rect(-w/2,-109,w,86,wood)
 if(k===1)body+=rect(-403,-h-208,86,245,wood)+rect(-419,-h-239,115,41,stone)
 if(k===2)body+=flag(340,-h-70,.93)
 body+=eaves(-w/2,-h,w,169,ink,'#a5a18a',k===3)
 body+=rect(-103,-330,206,330,wood)+rect(-91,-310,182,302,'#192e33')+rect(-85,-306,69,298,'#865839')+circ(-28,-148,7,light)
 for(let j of [-1,1]){
 let x=j===-1?-w*.5+48:151,ww=w*.5-194
 body+=rect(x,-331,ww,224,wood)+rect(x+11,-318,ww-22,198,k===1?'#8faaa1':'#e6b975')+seq(4,l=>rect(x+l*ww/4,-329,9,214,wood))+rect(x,-261,ww,11,wood)+rect(x-9,-117,ww+18,18,wood)
 if(k>=1)body+=seq(3,l=>rect(x+3+l*ww/3,-h+91,ww/3-14,125,wood)+rect(x+10+l*ww/3,-h+97,ww/3-29,112,'#93a698'))
 if(k===3)body+=lantern(j*362,-h+33,209)
 }
 body+=eaves(-w*.5+7,-401,w-14,104,wood,D)+rect(-w/2-24,-11,w+48,24,stone)+rect(-153,9,306,25,'#85918a')+rect(-181,34,362,20,slate)
 if(k===0)body+=seq(3,i=>group(-410+93*i,-115,2.1,object(['米','茶叶','米'][i])))
 if(k===1)body+=group(174,-220,3.54,object('木料'))
 if(k===2)body+=rect(-375,-197,107,204,'#33675a')+rect(-392,-190,142,18,ink)+rect(-360,-156,75,13,ink)+sign('郵',-324,-64,51,light)
 if(k===3)body+=group(-397,-166,2.8,object('铜壶'))
 return body
}
// 便民摊借九记工料铺门前的空地，招牌和桌案共用同一个落点。
const stallSpot=[-3140,3160]
function marketStall(){
 let s=oval(0,177,359,26,'#35464444')+seq(2,j=>rect(j?249:-270,-121,21,304,'#594333'))
 s+=path('M-246 -195H246L330 -100H-330Z','#9a4f3a')+seq(4,j=>path(`M${-185+j*123} -195h58L${-83+j*164} -100h-81Z`,'#ded1a6'))
 s+=rect(-329,-100,658,26,ink)+rect(-218,-154,436,117,ink)+rect(-209,-145,418,99,'#b59d73')+rect(-205,-141,410,91,ink)+sign('便 民 摊',0,-70,72,'#f8eaca')
 s+=rect(-302,72,604,24,'#644736')+rect(-304,68,608,11,'#aa8455')+rect(-250,96,500,81,'#7b5541')
 s+=group(-239,-46,1.98,object('铜壶'))+group(-82,-22,1.5,object('蓝边碗'))+group(84,-38,1.8,object('木料'))
 return group(...stallSpot,1,s)
}
function county(){
 let t='',f=jitter(108)
 t+=path('M-6450 2200L-4800 2010L-3300 1640L-1210 1870L-277 2520L143 3110L-75 4290L-3350 4760L-6200 3980Z','#526e64')
 t+=seq(23,j=>cedar(-5520+j*206,2090+f()*310,1+f()*1.5,j%2?'#49645b':'#3e5e56',j))
 t+=seq(8,j=>group(-4990+545*j,2040+f()*440,.57,townHouse(j%4,875,651)))
 t+=path('M-6190 2990L-4440 2430L-1900 2510L-401 2450L225 3140L-336 3700L-3521 4220L-5440 3790Z','#98a88a')
 t+=path('M-5550 3260L-4120 2830L-2810 2910L-1820 2750L-518 2730L0 3160L-153 3380H-4520Z','#b6ad91')
 t+=masonry(-5100,3380,5070,628,'#6a7c71')+footbridge(-5130,3810,4930,522,7)
 t+=seq(33,j=>boulder(-5460+166*j,4300+f()*137,251+f()*323,212+f()*200,slate,j+8))
 t+=cedar(-4880,3310,2.8,ink,8)+cedar(-3410,2850,1.97,slate,26)+cedar(-972,2780,1.47,slate,5)
 for(let [,,i,x,y,w,h] of village)t+=group(x,y,1,townHouse(i===4?0:i===2?1:i===1?2:3,w,h))
 t+=marketStall()
 t+=group(-1680,4760,1,eddies(-305,7,1.12)+eddies(505,24,.87)+drift('boat',path('M-448 -101Q-310 58 347 0L516 -104Q116 -49 -448 -101Z',ink)+path('M-212 -76Q-177 -361 131 -265L238 -79Z','#9b8054')+rect(-50,-181,144,107,ink)+drift('oar',lines('M277 -240L510 17',slate,20))))
 // 山径下到旧纸坊，走到尽头是石滩
 t+=path('M9930 3430L10350 3310L11100 3500L11610 4250L11000 4530H9850Z','#3e5652')
 t+=path('M9520 3460L9850 2280L10980 1480L13640 1900L15300 1370L17800 1800V4490L13700 4810L11400 4190Z','#486359')
 t+=seq(34,k=>cedar(9840+k*190,2310+f()*646,1+f()*2.2,k%2?'#294b47':'#537360',k+4))
 t+=path('M9580 3480L10690 2410L13050 2590L15100 2090L16200 2250V4400L13010 4620L10940 4080Z','#7f987d')
 t+=lines('M9610 3440Q10900 3250 11500 2650T13600 2700L14500 2390M12800 2640Q11500 2910 13170 3970','#b9ac8b',116)
 t+=group(14440,2350,1.27,townHouse(1,930,661))
 t+=cedar(10540,3100,3.8,ink,14)+cedar(11660,2500,2.2,'#34574b',22)+cedar(12040,2710,1.63,slate,9)
 t+=path('M10150 3950Q11500 3250 13260 3510T16640 3550L16500 4420Q13200 5310 10150 3950Z','#c6bd9f')
 t+=seq(70,i=>boulder(10700+f()*4780,3790+f()*494,f()*215+48,47+f()*147,['#899384','#677f74','#455f5b'][i%3],i))
 t+=seq(15,i=>boulder(11400+305*i,4560+f()*330,421,120+f()*230,slate,2+i))
 t+=cataract(15130,2360,120,1810)+paddle(15164,2500,307)
 t+=seq(32,i=>group(12620+f()*3100,3450+f()*250,.6+f()*.5,seq(3,k=>oval(k*57,47*f(),87,44,['#465e55','#687e59','#8c986d'][k]))))
 t+=seq(13,k=>lines('M'+(10600+f()*4000)+' '+(4520+f()*430)+'q180 27 440 -2','#deddb388',9))
 t+=seq(15,k=>boulder(-4480+k*160,3660+f()*90,300,120+f()*67,slate,k+53))
 t+=riverBridge(9040,3430,1040,850,2)
 return t
}
function landscapeControls(){
 const box=(x,y,b,cl='',click='')=>`<button class="site ${cl}" style="left:${x+6000}px;top:${y}px" onclick="${click}">${b}</button>`
 let s=village.map(([a,b,i,x,y,w,h],j)=>box(x,y-415,a,'shop','shop('+j+')')+box(x+80,y-42,`<svg viewBox="0 0 64 64">${face(i)}</svg><span>${b}</span>`,'local','talk('+j+')')).join('')
 s+=`<button class="site shop bench stall" data-bench="${STALL}" style="left:${stallSpot[0]+6000}px;top:${stallSpot[1]}px" title="便民摊 · 借灶做工" aria-label="便民摊" onclick="visitStall()"></button>`
 s+=box(-552,3080,'听雨酒馆','shop wine','tavern()')
 s+=wilds.map(([a,b,x,y],i)=>box(x,y,a,'wild','trail('+i+')')).join('')
 s+=box(-2380,2600,'乌溪镇','halo','goOut("town")')+box(12980,3130,'松岭与白石滩','halo','goOut("wild")')+box(5060,2370,'万寿堡','halo','panorama()')
 $('county').innerHTML=s
 document.querySelectorAll('#county .local').forEach((el,j)=>el.dataset.local=village[j][2])
 trailBadges()
}
function trailBadges(){
 updateLocals()
 const v=townState()
 document.querySelectorAll('#county .site.wild').forEach((el,i)=>{
  const count=v.finds.filter(t=>t.i===i).length
  el.textContent=wilds[i][0]+(count?' · 待拾 '+count:'')
 })
}
function goOut(where){
 if(exhibiting){exhibiting=false;current=S.current;paint()}
 mapMode=false;focusMode=where;region=-1;badge()
 let [x,y,w,h]=where==='county'?[5000,2460,22300,5350]:where==='town'?[-2310,2760,5750,3700]:[12700,2980,6570,4410]
 center(x,y,Math.min((innerWidth-24)/w,(freeH()-72)/h))
}
function talk(j,letter=false){
 const [,name,i]=village[j],v=townState()
 if(letter&&(!roomReady(1)||!atWork(1)))return
 if(away(fetchItem('p'+i)))return hallClock.notify(name+'随队外出，归来后再聊。')
 if(S.players.includes(i))return hallClock.notify(name+'已受邀。')
 if(!v.met.includes(i)){v.met.push(i);save()}
 active={kind:'talk',id:j,letter,slots:['问物','属性'],put:[null,null]}
 talkPanel()
}
function shop(j){
 active={kind:'shop',id:j,put:[]}
 let [name,person,i,,,,,,goods]=village[j],v=townState()
 const gone=S.players.includes(i)
 let h=heading(name,'第 '+v.day+' 天　·　随身 '+v.cash+' 元',goods?'器物':'人物')+cmd(gone?person+'已受邀':'找'+person+'说话','talk('+j+')','',gone)
 if(goods){
 h+='<h3>货架</h3><div class="loose">'+goods.map(([n,c],k)=>`<button class="merch" onclick="buy(${j},${k})" ${v.cash<c?'disabled':''}>${art({cat:5,name:n})}<small>${n}　${c}元<br>${workshops[STALL].recipes.find(item=>item.name===n&&item.food)?'饮食':SeasonClock.type(n)}</small></button>`).join('')+'</div>'
 h+='<h3>卖掉随身的一件</h3>'
 let stock=owned().filter(tradeItem)
 h+=[...new Set(stock.map(t=>t.name))].map(n=>cmd(n+' ×'+stock.filter(t=>t.name===n).length+'　售 '+price[n]+'元',`sell(${j},'${n}')`)).join('')||'<p>没有可出售的随身物。</p>'
 }else if(j===2){
 let n=S.study.filter(x=>x>0).length-v.reported
 let papers=owned().filter(t=>t.fee&&!t.loc)
 h+='<blockquote>《乌溪杂报》收山中见闻。每读三本新书可寄一篇。带上收发室、铅字房或砚田斋做好的稿件。</blockquote><p>新读 '+n+' 本　·　可寄 '+Math.floor(n/3)+' 篇</p>'
 h+=papers.map(t=>cmd('寄出'+t.name+'　'+t.fee+'元',`reportNews('${t.id}')`,'yes',n<3)).join('')||'<p>随身还没有稿件。</p>'
 }else h+=cmd('听雨酒馆 · 恢复属性','tavern()')+'<blockquote>喝过一盏茶，在靠窗的长凳上睡到明早。山里又有东西可寻。</blockquote>'+cmd('歇到明早　2元','nextDay(true)','yes',v.cash<2)
 dialog(h)
}
function buy(j,k){
 let v=townState(),[n,c]=village[j][8][k]
 if(v.cash<c)return
 v.cash-=c
 const food=workshops[STALL].recipes.find(item=>item.name===n)?.food
 add(food?6:5,n,{icon:n,food});S.materialFilter='';tab(food?'饮食':'材料');shop(j);tone(642)
}
function sell(j,n){
 let t=owned().find(t=>t.name===n&&tradeItem(t))
 if(!t||!price[n])return
 delete S.items[t.id];townState().cash+=price[n];drawDock();save();shop(j);tone(814)
}
function reportNews(id){
 let v=townState(),t=fetchItem(id)
 if(!t?.fee||away(t)||t.loc||!roomReady(t.madeAt)||S.study.filter(x=>x>0).length<v.reported+3)return
 delete S.items[id];v.cash+=t.fee;v.reported+=3;drawDock();save();shop(2)
}
function nextDay(pay=false){
 let v=townState();if(pay&&v.cash<2)return
 if(pay)v.cash-=2
 closeSheet();hallClock.advance(hallClock.remain(false));save()
}
function trail(i){
 if(!wilds[i]||mapMode||exhibiting)return
 active={kind:'trip',id:i,slots:['同行人','属性','技艺','工具'],put:Array(4).fill(null)}
 tripPanel()
}
function tripSlot(t,a){
 if(!t||restNeeded(t)||heldForStudy(t))return -1
 if(t.cat===0)return 0
 if(t.cat===4&&(t.attr||t.boost)&&itemScore(t,a)>0)return 3
 return t.attr===a&&[1,2].includes(t.cat)?t.cat:-1
}
function tripScore(){
 const a=wilds[active.id][1],stock=owned()
 const [person,power,skill,tool]=active.put.map((id,j)=>{
  const t=fetchItem(id)
  return stock.includes(t)&&tripSlot(t,a)===j?t:null
 })
 const ready=!!(person&&power&&skill&&(!active.put[3]||tool))
 const value=scorePerson(person,a)+(power?2:0)+(skill?.lv||0)+itemScore(tool,a)
 return {ready,value,power}
}
function tripPanel(){
 const v=townState(),i=active.id,[name,a,,,line,loot]=wilds[i]
 const job=hallClock.c.job,here=job?.kind==='trip'&&job.site===i
 const finds=v.finds.filter(k=>k.i===i)
 let h=paperHeading(name+(here?' · 搜寻中':' · 搜寻'),a)
 if(finds.length){
  const groups=[...new Set(finds.map(t=>t.name))]
  h+='<div class="trip-finds"><span>待拾取</span>'+groups.map(n=>{
   const group=finds.filter(t=>t.name===n)
   return '<button class="merch" onclick="pick('+i+','+group[0].serial+')">'+art({cat:5,name:n})+'<small>'+n+' ×'+group.length+'</small></button>'
  }).join('')+cmd('全部拾起','pick('+i+')','yes')+'</div>'
 }
 const context={title:name,img:hallMarks.draw(a),body:line,by:'带一位同行人，放入「'+a+'」属性和同系技艺。可另带同相工具。',marks:paperMark(a)+paperMark('人物')+paperMark('属性')+paperMark('技艺')}
 if(here){
  const cards=job.reserved.map((id,j)=>rigidSlot(active.slots[j],art(fetchItem(id),true),fetchItem(id).name)).join('')
  h+='<div class="paper-slots trip-slots">'+cards+'</div><div class="trip-away"><time id="trip-left"></time>归来后可拾取。点左上方的计时环可中止。</div>'
  openPaper(h,context,'trip')
  tickTrail(hallClock.c)
  return
 }
 const {ready,value}=tripScore(),stock=owned()
 const pool=stock.filter(t=>tripSlot(t,a)>=0&&!active.put.includes(t.id)).sort((x,y)=>x.cat-y.cat)
 const anyPower=stock.some(t=>tripSlot(t,a)===1)
 const tired=stock.some(t=>t.cat===1&&t.attr===a&&t.tired)
 const hint=job?(job.kind==='trip'?wilds[job.site][0]+'搜寻中，归来后再出发。':'请先完成手头的事。'):!anyPower?(tired?'「'+a+'」已疲劳，可去酒馆恢复。':'需要可用的「'+a+'」属性卡。'):
  !stock.some(t=>tripSlot(t,a)===2)?'需先学会「'+a+'」系技艺。':'搜寻后，只有属性卡会疲劳。'
 const slots=active.slots.map((k,j)=>paperSlot(k,active.put[j],j,['人物','属性','技艺','器物'][j],j===3)).join('')
 h+='<div class="trip-goal">'+paperMark(a,value)+'<span>'+a+' 达到 6 点，额外找到「'+loot[2]+'」。</span></div>'+
  '<div class="paper-slots trip-slots">'+slots+'</div>'+
  (pool.length?'<div class="paper-tools">'+pool.map(t=>itemBtn(t,'pool')).join('')+'</div>':'')+
  '<footer><span>'+hint+'</span>'+cmd('搜寻 · '+timeLabel(PLAN.trip),'explore()','yes',!ready||!!job)+'</footer>'
 openPaper(h,context,'trip')
}
function tickTrail(c){
 const remaining=$('trip-left')
 if(remaining&&c.job?.kind==='trip')remaining.textContent='还需 '+hallClock.duration(c.job.end-c.t)
}
function explore(){
 if(active?.kind!=='trip'||mapMode||exhibiting)return
 const {ready,value,power}=tripScore()
 if(!ready||hallClock.busy())return
 const i=active.id
 runHallJob({kind:'trip',site:i,value,day:townState().day,helper:power.id,reserved:active.put.filter(Boolean),
  label:'搜寻 · '+wilds[i][0],minutes:PLAN.trip})
}
function updateTrail(job){
 for(const id of job.reserved){
  const t=fetchItem(id)
  if(t?.loc)roomItems(t.loc[0])
 }
}
function finishTrip(job){
 const v=townState(),{site:i,value,day}=job,loot=wilds[i][5]
 const greeting=helpedBy(fetchItem(job.reserved[0]))
 const got=[loot[(day+i)%2],loot[(day+i+1)%2]]
 if(value>=6)got.push(loot[2])
 if(i===1)got.push('青石')
 v.findSerial??=v.finds.reduce((max,t)=>Math.max(max,t.serial),0)
 for(const name of got)v.finds.push({name,i,serial:++v.findSerial})
 updateTrail(job);drawDock();trailBadges();hiss(i===1?1500:700,.54,.24)
 if(focusMode==='wild'&&veil.hidden&&!mouse&&!pinnedId&&$('cs-cover').hidden&&!document.body.classList.contains('skyopen'))trail(i)
 return wilds[i][0]+' · 搜寻归来，'+got.length+' 件物品待拾取'+greeting
}
function pick(i,id){
 let v=townState(),got=v.finds.filter(t=>t.i===i&&(id===undefined||id===t.serial))
 if(!got.length)return
 S.materialFilter=''
 for(let t of got)add(5,t.name,{icon:t.name})
 v.finds=v.finds.filter(t=>!got.includes(t));tab('材料')
 trailBadges();tripPanel()
 notice('拾得　'+got.map(t=>t.name).join('、'));tone(526)
}
