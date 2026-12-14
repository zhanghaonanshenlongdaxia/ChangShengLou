const $=v=>document.getElementById(v)
const STORE=lifeStore(activeLife)
const kinds=['人物','属性','技艺','书卷','器物','材料','饮食','回忆','心得']
const materials=['茶叶','米','竹纸','朱砂','线轴','木料','牛皮纸','墨水']
const cardColors=['#445f68','#994939','#384e66','#47745c']
const tools=['镜片','曲尺','铜铃','茶盏']
const memories=['窗影','松脂香','碗沿三响','雨气']
function init(){
 let a={open:[0],seals:[],puzzles:[],study:[],seen:[],spent:{},players:[0],items:{},serial:0,heights:[1,1,1,1],filters:[null,null,null,null],tab:'全部',stack:true,dock:1,current:0,style:0,sort:false}
 function put(id,cat,name,extra={}){a.items[id]={id,cat,name,...extra}}
 put('p0',0,'看守人',{person:0});put('a0',1,'识',{attr:'识'})
 for(let r of rooms){
 const h=r.id
 put('b'+h,3,r.book,{source:h,loc:[h,0,9],form:'front'})
 put('o'+h,4,r.artifact,{source:h,loc:[h,h===0?3:4,h===0?156:85],icon:r.artifact})
 if(h){
 const v=materials[(h+2*r.e)%8]
 put('m'+h,5,v,{icon:v,loc:[h,5,12]})
 if(r.n%2===0&&r.artifact!==tools[attrs.indexOf(r.attr)])put('t'+h,4,tools[attrs.indexOf(r.attr)],{attr:r.attr,loc:[h,1,32]})
 }else{
 put('kettle',4,'铜壶',{loc:[0,4,35]});put('cup',4,'茶盏',{attr:'和',loc:[0,4,105]})
 put('meal',6,'热饭',{icon:'饭',loc:[0,3,44]})
 put('pen',4,'镜片',{attr:'识',loc:[0,1,71]})
 put('s0',2,rooms[0].skill,{attr:'识',lv:1})
 }
 }
 ;['米','米','茶叶','茶叶','木料','线轴','墨水','竹纸','朱砂'].forEach((v,i)=>put('seed'+i,5,v))
 put('tea',6,'山茶',{icon:'茶'});put('food',6,'热饭',{icon:'饭'})
 if(typeof furnish==="function")furnish(a)
 return a
}
let S
try{S=JSON.parse(localStorage.getItem(STORE))}catch{}
const firstArrival=!S&&!activeLife
if(!S)S=startLife(init(),activeLife)
let current=S.current,style=Number(new URLSearchParams(location.search).get('style')??S.style)
if(![0,1,2].includes(style))style=0
let visibleTip,warning=false
function save(){if(firstArrival||typeof exhibiting!=='undefined'&&exhibiting)return;S.current=current;S.style=style;try{localStorage.setItem(STORE,JSON.stringify(S))}catch{if(!warning){notice('本机无法保存，当前仅保留本次进度');warning=true}}}
function add(cat,name,data={}){const id='u'+(++S.serial);S.items[id]={id,cat,name,...data};return id}
function fetchItem(id){return S.items[id]}
const owned=(all=false)=>Object.values(S.items).filter(x=>(all||!away(x))&&(!x.loc||S.open.includes(x.loc[0])))
function has(h){return S.open.includes(h)}
function bonded(h){return S.study.includes(h)&&S.seen.includes(h)}
function countEra(e){return rooms.filter(r=>r.e===e&&bonded(r.id)).length}
function canTouch(e){return e===0||rooms.some(r=>r.e===e-1&&[3,7].includes(r.n)&&has(r.id))}
function available(r){
 if(r.e<0||has(r.id))return true
 if(!S.seals.includes(r.e))return r.n===0&&canTouch(r.e)
 return r.n===0||rooms.some(a=>near(a,r)&&has(a.id))
}
function bonus(e,wall){
 if(e===0)return 0
 return cap(e-1)+Math.min(wall?16:12,countEra(e-1)*2)
}
function req(r,wall){return wall?gateNeed(r.e):cap(r.e)+bands[r.n]}
function memoryBonus(t,a){return t?.boost?.attr===a?t.boost.points:0}
function scorePerson(p,a){
 if(!p)return 0
 const base=p.person?roster[p.person][2][attrs.indexOf(a)]:Math.min(4,2+Math.floor(S.study.filter(i=>i>0).length/3))
 return base+memoryBonus(p,a)
}
// 饭茶原有的通用一点照旧。回忆只对本相出分，分茶后每盏按自己的相性计。
function itemScore(t,a){
 if(!t)return 0
 const base=t.cat===6&&!t.empty?1:(t.attr||rooms[t.source]?.attr)===a?t.points||1:0
 return base+memoryBonus(t,a)
}
function cases(r,wall){
 let base=bonus(r.e,wall),need=req(r,wall),attr=r.attr
 return {base,need,attr}
}
function tally(r,wall,placed){
 let {base,need,attr}=cases(r,wall),total=0
 let nums=placed.map((id,i)=>{
 let it=fetchItem(id)
 if(!it||away(it)||restNeeded(it))return 0
 if(i===0)return scorePerson(it,attr)
 if(i===1||i===2)return it.attr===attr?(i===2?2:it.lv||1):0
 return itemScore(it,attr)
 })
 total=nums.reduce((a,b)=>a+b,base)
 if(wall&&r.e>0)total=Math.min(total,base+10)
 return {base,need,attr,nums,total,pass:!!nums[0]&&total>=need&&!placed.some(id=>away(fetchItem(id)))}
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
 body=rect(1,1,62,80,'#b49763',3)+rect(3,3,58,76,'#ebdfbf',2)+rect(5,5,54,55,'#c7c6a9')+group(6,7,.8,itemPicture(t))+rect(5,60,54,17,'#3a5250')+sign(t.brew?t.brew.remaining+'盏':t.attr?'工具':t.source!==undefined?rooms[t.source].name:'日用',32,72,10,'#ffeaca')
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
 const long=[2,7,8].includes(t.cat)&&t.name.length>4
 const labelClass=!long?'':t.name.length===5?'five-chars':'two-lines'
 const label=labelClass==='two-lines'?SeasonClock.nameBreak(t.name).join('<br>'):t.name
 return `<button type="button" ${away(t)?'disabled title="随队外出"':''} class="thing ${away(t)?'on-trip':''} ${labelClass} ${t.tired?'spent-ash':restNeeded(t)?'tiring':''} ${n>1?'pile':''} ${where==='room'&&t.cat===3&&!S.study.includes(t.source)?'marked':''}" ${attr} ${css} data-id="${t.id}" data-family="${t.cat===7?(memoryLong(t)?'一季':'一日'):itemFamily(t)}" aria-label="${t.name}${t.tired?' · 疲劳':''}" data-from="${where}">${art(t,false,where!=='room')}${where==='room'?'':'<small>'+label+'</small>'}${n>1?'<sup>'+n+'</sup>':''}</button>`
}
function roomItems(i){
 let x=$('r'+i)
 if(!x||!has(i))return
 x.querySelectorAll('.thing').forEach(t=>t.remove())
 x.insertAdjacentHTML('beforeend',owned().filter(t=>t.loc&&t.loc[0]===i).map(t=>itemBtn(t,'room')).join(''))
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



