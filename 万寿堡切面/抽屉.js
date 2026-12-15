const drawers=[['人物','属性'],['技艺','心得','回忆'],['书卷','器物','凭证'],['材料','饮食']]
const trayKind=t=>t.paper?'凭证':kinds[t.cat]
let dockAspect=''
function filterAspect(a){
 dockAspect=attrs.includes(a)?a:''
 drawDock()
 for(const el of $('dock').querySelectorAll('.inside'))el.scrollTop=0
}
function aspectChoice(){
 return `<button type="button" class="sift" aria-expanded="false" aria-label="按相性筛选" onclick="toggleAspects(this)">${dockAspect?dockAspect+'相':'全相'}</button>
 <div id="dock-aspects" hidden><button onclick="filterAspect('')" aria-pressed="${!dockAspect}">全部相性</button>${attrs.map(a=>`<button aria-pressed="${dockAspect===a}" title="${nameOfAttr(a)}" onclick="filterAspect('${a}')"><i style="background:${aspectColors[a]}">${hallMarks.draw(a)}</i>${a}</button>`).join('')}</div>`
}
function toggleAspects(button,show=$('dock-aspects').hidden){
 $('dock-aspects').hidden=!show
 button.setAttribute('aria-expanded',show)
}
document.addEventListener('pointerdown',e=>{
 if($('dock-aspects')&&!$('dock-aspects').hidden&&!e.target.closest('#dock-aspects,.sift'))toggleAspects($('dock').querySelector('.sift'),false)
},true)
function alike(t,u){
 return !t.empty&&!u.empty&&!t.boost&&!u.boost&&!away(t)&&!away(u)&&t.cat===u.cat&&t.name===u.name&&t.score===u.score&&t.recipe===u.recipe&&t.family===u.family&&!!t.patterned===!!u.patterned
}
const rackHeights=()=>[33,119,Math.min(212,innerHeight*.38),Math.min(328,innerHeight*.58)]
function drawDock(){
 if(pinnedId)dismissItem()
 S.heights??=[1,1,1,1]
 S.filters??=Array(4).fill(null)
 const dock=$('dock'),old=Array.from(dock.querySelectorAll('.inside'),n=>n.scrollTop)
 let all=owned(true).filter(t=>!t.loc&&(!dockAspect||power(t,dockAspect)>0))
 if(S.sort)all.sort((a,b)=>a.cat-b.cat||a.name.localeCompare(b.name,'zh'))
 let h=rackHeights()
 dock.innerHTML=drawers.map((cats,i)=>{
 let items=all.filter(t=>cats.includes(trayKind(t))),tab=S.filters[i]||['人物','技艺','书卷','材料'][i]
 let rows=[]
 for(let t of items){
 if(tab&&trayKind(t)!==tab)continue
 if(t.cat===5&&S.materialFilter&&itemFamily(t)!==S.materialFilter)continue
 let f=S.stack&&[5,6].includes(t.cat)&&rows.find(q=>alike(t,q.t))
 if(f)f.n++;else rows.push({t,n:1})
 }
 let buttons=cats.map(c=>`<button class="${tab===c?'selected':''}" onclick="filterTray(${i},'${c}')">${c} <em>${items.filter(t=>trayKind(t)===c).length}</em></button>`).join('')
 return `<section class="tray" data-i="${i}" style="height:${h[S.heights[i]]}px"><div class="rail">${buttons}${tab==='材料'?materialFilter():''}<button class="handle" aria-label="抽拉${cats.join('')}" title="单击或拖动抽屉"><i></i></button><button onclick="extend(${i})" title="开合">${S.heights[i]?'﹀':'︿'}</button></div><div class="inside">${rows.map(q=>itemBtn(q.t,'bag',q.n)).join('')||'<span>◇</span>'}</div></section>`
 }).join('')+`<aside>${aspectChoice()}${cmd(S.stack?'拆叠':'叠放','toggleStack()')}${cmd(S.sort?'手排':'整理','organize()')}${cmd(S.heights.some(Boolean)?'全收':'展开','resizeDock(S.heights.some(Boolean)?0:1)')}</aside>`
 dock.querySelectorAll('.inside').forEach((n,j)=>n.scrollTop=old[j]||0)
 const staged=document.querySelector("#sky-flip")?.dataset.skill
 if(staged)dock.querySelector(`[data-id="${staged}"]`)?.classList.add("tree-staged")
 dockMetric()
}
function dockMetric(){
 let h=$('dock').offsetHeight
 document.documentElement.style.setProperty('--dock',Math.min(119,h)+'px')
}
function tab(k,manual=false){
 if(!manual)dockAspect=""
 let i=drawers.findIndex(x=>x.includes(k))
 if(i<0){S.filters.fill(null);S.materialFilter='';S.heights.fill(1)}
 else{S.filters[i]=k;S.heights[i]=Math.max(1,S.heights[i])}
 S.tab=k;drawDock();save()
}
function filterTray(i,k){tab(k,true);$('dock').querySelectorAll('.inside')[i].scrollTop=0}
function organize(){S.sort=!S.sort;drawDock();save()}
function toggleStack(){S.stack=!S.stack;drawDock();save()}
function extend(i){S.heights[i]=S.heights[i]?0:1;drawDock();save()}
function resizeDock(v){S.dock=v;S.heights.fill(v);drawDock();save()}
function pull(g,y){
 let h=Math.max(33,Math.min(rackHeights()[3],g.origin+g.y-y))
 g.rail.parentNode.parentNode.style.height=h+'px'
}
function finishPull(g){
 let tray=g.rail.closest('.tray'),i=+tray.dataset.i,h=rackHeights()
 S.heights[i]=g.drag?h.reduce((a,v,j)=>Math.abs(v-tray.offsetHeight)<Math.abs(h[a]-tray.offsetHeight)?j:a,0):(S.heights[i]+1)%4
 drawDock();save()
}
