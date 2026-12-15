const $=v=>document.getElementById(v)
const STORE=lifeStore(activeLife)
const kinds=['人物','属性','技艺','书卷','器物','材料','饮食','回忆','心得']
const cardColors=attrs.map(a=>aspectColors[a])
function init(){
 const a={version:16,open:[0],seals:[],puzzles:[],study:[],seen:[],spent:{},players:[0],items:{},serial:0,heights:[1,1,1,1],filters:[null,null,null,null],tab:'全部',stack:true,dock:1,current:0,style:0,sort:false,notes:{},time:{season:2,t:630}}
 function put(id,cat,name,extra={}){a.items[id]=indexCard({id,cat,name,...extra})}
 put('p0',0,'看守人',{person:0});put('a0',1,'过目',{attr:'识',score:'识2'})
 for(const r of rooms){
  const h=r.id
  put('b'+h,3,r.book,{source:h,form:'front'})
  put('o'+h,4,r.artifact,{source:h,icon:r.artifact})
  if(h){
   put('ma'+h,5,r.plan.ma.slice(1),{origin:h})
   put('mb'+h,5,r.plan.mb.slice(1),{origin:h})
  }
 }
 for(const [name,family,score,code,entry,content] of Archive.docs){
  const origin=byCode[code].id
  if(family==='工图')put('t'+origin,4,name,{paper:true,origin,family,score,story:content})
  if(family==='案证')put('q'+origin,4,name,{paper:true,origin,family,score,caseNo:entry.split(' ')[0],story:entry+'　'+content})
 }
 put('kettle',4,'铜壶',{loc:[0,4,35]});put('cup',4,'茶盏',{loc:[0,4,105]})
 put('meal',6,'热饭',{icon:'饭',loc:[0,3,44]})
 put('pen',4,'镜片',{loc:[0,1,71]})
 put('s0',2,rooms[0].skill,{lv:1})
 ;['米','米','茶叶','茶叶','木料','线轴','墨水','竹纸','朱砂'].forEach((v,i)=>put('seed'+i,5,v))
 put('tea',6,'山茶',{icon:'茶'});put('lunch',6,'热饭',{icon:'饭'})
 ;['钥匙封','工作簿','工作牌','烟盒纸','入堡手照','工资凭证'].forEach((n,j)=>put('file'+j,4,n,{paper:true}))
 furnish(a)
 return a
}
// 未进过的房间随房录复原，陈列过的房间保存每一个实例及其原位。
function worldSnapshot(s=S){
 const items=Object.fromEntries(Object.entries(s.items).filter(([,t])=>!t.loc||s.open.includes(t.loc[0])))
 return {...s,items}
}
function hydrate(s){
 const origin=init()
 for(const [key,t] of Object.entries(origin.items)){
  if(t.loc&&!s.open.includes(t.loc[0])&&!s.items[key])s.items[key]=t
 }
 s.notes??={}
 for(const t of Object.values(s.items))indexCard(t)
 return s
}
let S
try{S=JSON.parse(localStorage.getItem(STORE))}catch{}
const firstArrival=!S&&!activeLife
S=S?hydrate(S):startLife(init(),activeLife)
let current=S.current,style=Number(new URLSearchParams(location.search).get('style')??S.style)
if(![0,1,2].includes(style))style=0
let visibleTip,warning=false
function save(){
 if(firstArrival||typeof exhibiting!=='undefined'&&exhibiting)return
 S.current=current;S.style=style
 try{localStorage.setItem(STORE,JSON.stringify(worldSnapshot()));warning=false}
 catch{if(!warning){notice('本机无法保存，当前仅保留本次进度');warning=true}}
}
function add(cat,name,data={}){const id='u'+(++S.serial);S.items[id]=indexCard({id,cat,name,...data});return id}
function fetchItem(id){return S.items[id]}
function owned(all=false){
 const open=new Set(S.open)
 return Object.values(S.items).filter(x=>(!x.loc||open.has(x.loc[0]))&&(all||!away(x)))
}
function has(h){return S.open.includes(h)}
function bonded(h){return has(h)&&S.study.includes(h)&&S.seen.includes(h)}
function countEra(e){return rooms.filter(r=>r.e===e&&bonded(r.id)).length}
function canTouch(e){return e===0||!!Archive.gates[e-1]?.[1].split(' ').some(code=>has(byCode[code].id))}
function blockedDoorHint(r){
 if(!canTouch(r.e))return '先从'+Archive.gates[r.e-1][1].split(' ').map(labelOf).join('或')+'抵达界门'
 if(!S.seals.includes(r.e))return '先过本区界门'
 return '先开相邻的'+r.plan.near.map(labelOf).join('或')+'。'
}
function available(r){
 if(r.e<0||has(r.id))return true
 if(!S.seals.includes(r.e))return r.n===0&&canTouch(r.e)
 return r.n===0||r.plan.near.some(code=>has(byCode[code].id))
}
function bonus(e,wall){
 if(!wall||!e)return Math.max(0,cap(e))
 return cap(e-1)+Math.min(16,Math.floor(countEra(e-1)*12/Number(Archive.gates[e-1][2])))
}
function pathsFor(r,wall){
 if(!wall)return Object.entries(values(r.plan.need))
 if(!r.e)return [['识',4]]
 return Archive.gates[r.e-1].slice(4,6).map(a=>[a,gateNeed(r.e)])
}
function req(r,wall,route=0){return pathsFor(r,wall)[route][1]}
function scorePerson(p,a){return power(p,a)}
function itemScore(t,a){return power(t,a)}
function cases(r,wall,route=0){
 const [attr,need]=pathsFor(r,wall)[route]
 const proof=wall&&r.e>0&&route===1?Archive.gates[r.e-1][6]:null
 const limit=wall&&r.e>0?need-cap(r.e-1)-12:Infinity
 return {base:bonus(r.e,wall),need,attr,limit,proof}
}
function doorSlot(t,r,wall,route=0,requested=-1){
 if(!t||restNeeded(t)||heldForStudy(t))return -1
 const {attr,proof}=cases(r,wall,route)
 if(t.cat===0)return 0
 if(proof&&t.recipe===proof+'作'&&t.madeAt===byCode[proof].id&&(requested===6||!gear(t)||!power(t,attr)))return 6
 if(!power(t,attr))return -1
 if(t.cat===2)return 1
 if(t.cat===1)return 2
 if(gear(t))return 3
 if(t.cat===6)return t.food==='饭'?4:5
 return -1
}
function tally(r,wall,placed,route=0,witness=null){
 const x=cases(r,wall,route)
 const used=placed.filter(Boolean),choices=new Set(owned())
 const list=placed.map(fetchItem)
 const valid=used.length===new Set(used).size&&placed.every((id,i)=>!id||choices.has(list[i])&&doorSlot(list[i],r,wall,route,i)===i)
 const nums=list.map((t,i)=>!t||!choices.has(t)||doorSlot(t,r,wall,route,i)!==i?0:i===6?(witness===t.id?3:0):power(t,x.attr))
 const boosts=list.slice(0,6).filter(t=>t?.boost?.attr===x.attr)
 const unique=boosts.length<=2&&boosts.filter(t=>t.cat!==0).length<=1&&new Set(boosts.map(t=>t.boost.name)).size===boosts.length
 const hand=nums.reduce((s,n)=>s+n,0),total=x.base+Math.min(x.limit,hand)
 const key=!wall||r.e!==0||owned().some(t=>t.name==='钥匙封')
 return {...x,nums,total,hand,unique,key,pass:!!list[0]&&valid&&unique&&key&&total>=x.need}
}
function size(t){
 if(t.cat===3)return t.form==='spine'?[16,54]:t.form==='flat'?[66,15]:[41,54]
 if(t.cat===4&&t.source!==undefined)return [61,61]
 return t.cat===5?[40,40]:[50,50]
}
const sign=(txt,x,y,fs,color)=>`<text x="${x}" y="${y}" font-family="STZhongsong,SimSun" font-size="${fs}" text-anchor="middle" fill="${color}">${txt}</text>`
function art(t,large=false,card=true){
 let body='',box='0 0 64 64'
 if(t.cat===3){let f=large?'front':t.form;box=f==='spine'?'0 0 20 66':f==='flat'?'0 0 66 15':'0 0 50 66';body=tome(t.source,f)}
 else if(t.cat===0){
 box='0 0 66 84';body=rect(1,1,64,82,'#e1c999',5)+rect(4,4,58,76,'#314750',4)+group(4,6,.9,t.person===0&&lives[S.life]?portrait(S.life):face(t.person))+sign(t.person?roster[t.person][0]:'自己',33,74,12,'#f8eaca')
 }else if([1,2,7,8].includes(t.cat)){
 box='0 0 60 78'
 body=cardPrint.draw(t)
 }else if(card&&t.cat===4){
 box='0 0 64 82'
 body=rect(1,1,62,80,'#b49763',3)+rect(3,3,58,76,'#ebdfbf',2)+rect(5,5,54,55,'#c7c6a9')+group(6,7,.8,itemPicture(t))+rect(5,60,54,17,'#3a5250')+sign(t.brew?t.brew.remaining+'盏':t.source!==undefined?'原物':t.family||'日用',32,72,10,'#ffeaca')
 }else{
 let icon=t.icon||t.name
 body=itemPicture(t,!card)
 if(!card){
  if(icon==='香炉')body+=vapor(32,23,1.12,true)
  if((icon==='茶'||t.food==='茶')&&icon!=='桂花盖碗')body+=vapor(26,26,.47)+vapor(36,26,.32)
  if(icon==='饭'||t.food==='饭')body+=vapor(32,icon==='饭'?13:21,.4)
  if(icon==='铜壶')body+=vapor(4,20,.43)
  if(icon==='灯')body+=drift('light',seq(4,j=>circ(34,33,10+j*6,'#ffe49132')))
 }
 }
 return `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`
}
function itemBtn(t,where='bag',n=1,attr=''){
 let css=''
 if(where==='room'){
 let [i,l,x]=t.loc,b=surfaces(rooms[i])[l],[w,h]=size(t)
 css=`style="left:${b.x+x}px;top:${b.y-h}px;width:${w}px;height:${h}px"`
 }
 const long=t.name.length>4
 const labelClass=!long?'':t.name.length===5?'five-chars':'two-lines'
 const label=labelClass==='two-lines'?SeasonClock.nameBreak(t.name).join('<br>'):t.name
 return `<button type="button" ${away(t)?'disabled title="使用中" data-busy="'+(hallClock.c.job.kind==='trip'?'外出':'使用中')+'"':''} class="thing ${away(t)?'on-trip':''} ${labelClass} ${t.tired?'spent-ash':restNeeded(t)?'tiring':''} ${n>1?'pile':''} ${where==='room'&&t.cat===3&&!S.study.includes(t.source)?'marked':''}" ${attr} ${css} data-id="${t.id}" data-family="${t.cat===7?(memoryLong(t)?'一季':'一日'):itemFamily(t)}" aria-label="${t.name}${t.tired?' · 疲劳':''}" data-from="${where}">${art(t,false,where!=='room')}${where==='room'?'':'<small>'+label+'</small>'}${n>1?'<sup>'+n+'</sup>':''}</button>`
}
function whereKept(t){
 if(!t)return '保管中'
 if(away(t))return '使用中'
 return t.loc?rooms[t.loc[0]].name:'随身抽屉'
}
function traceObject(r,stock){
 const original=fetchItem('o'+r.id)
 if(!original||away(original)||original.loc?.[0]===r.id)return ''
 const l=r.id&&r.id%3===0?4:3,b=surfaces(r)[l],x=Math.min(b.len-61,r.off)
 if(stock.some(t=>t.loc[1]===l&&t.loc[2]<x+61&&t.loc[2]+size(t)[0]>x))return ''
 return `<span class="shelf-trace" style="left:${b.x+x}px;top:${b.y-61}px" title="${original.name} · ${whereKept(original)}">${art(original,false,false)}</span>`
}
function renderShelf(el,stock,changed){
 const r=rooms[+el.dataset.r]
 const key=whereKept(fetchItem('o'+r.id))+'|'+stock.map(t=>[t.id,t.loc,t.form,t.name,t.brew?.remaining,S.study.includes(t.source)].join('_')).join('|')
 if(!changed&&el.dataset.stock===key)return
 el.dataset.stock=key
 el.querySelectorAll('.thing,.shelf-trace').forEach(t=>t.remove())
 if(!exhibiting)el.insertAdjacentHTML('beforeend',traceObject(r,stock))
 el.insertAdjacentHTML('beforeend',stock.map(t=>itemBtn(t,'room')).join(''))
}
function roomItems(i){
 const el=$('r'+i)
 if(!el||!has(i)||exhibiting)return
 renderShelf(el,owned().filter(t=>t.loc&&t.loc[0]===i),true)
}
function allowed(t){return [3,4,5,6].includes(t.cat)}
function findPlace(t,r,l,x){
 const b=surfaces(r)[l],w=size(t)[0]
 const nearItems=owned(true).filter(u=>u.id!==t.id&&u.loc&&u.loc[0]===r.id&&u.loc[1]===l)
 let start=Math.round(Math.max(0,Math.min(x-w/2,b.len-w)))
 for(let d=0;d<=b.len;d++)for(let v of [start+d,start-d]){
 if(v<0||v+w>b.len)continue
 if(nearItems.every(u=>v+w+2<=u.loc[2]||v>=u.loc[2]+size(u)[0]+2))return [r.id,l,v]
 }
}
function setPlace(t,loc){
 if(away(t))return
 let prev=t.loc?.[0]
 if(loc)t.loc=loc;else delete t.loc
 if(prev!==undefined)roomItems(prev)
 if(loc)roomItems(loc[0])
 if(t.source!=null&&t.source!==prev&&t.source!==loc?.[0])roomItems(t.source)
 drawDock();save()
}
function rotateBook(id){
 let b=fetchItem(id),old=b.form
 b.form=({front:'spine',spine:'flat',flat:'front'})[old]
 if(b.loc){
 let [i,l,x]=b.loc,spot=findPlace(b,rooms[i],l,x+size(b)[0]/2)
 if(!spot){b.form=old;return notice('架上太挤，先把书拖进抽屉再换摆法')}
 b.loc=spot;roomItems(i)
 }
 closeSheet();save();drawDock();notice(({spine:'书脊朝外',flat:'横放',front:'封面朝外'})[b.form])
}



