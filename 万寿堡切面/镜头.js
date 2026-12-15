let exhibiting=false,focusMode='all',region=-1,mapMode=false
const camera=$('camera'),freeH=()=>innerHeight-(exhibiting||mapMode?40:Math.max(40,$('dock').offsetHeight))
function pose(){
 // 固定的山图与建筑共用这块取景框
 let w=innerWidth/scale,h=innerHeight/scale
 let x=Math.max(-6600,Math.min(16600-w,-tx/scale))
 let y=Math.max(-6200,Math.min(9800-h,-ty/scale))
 tx=-x*scale;ty=-y*scale
 camera.setAttribute('viewBox',[x,y,w,h].join(' '))
 let zoom=scale/2
 camera.dataset.level=zoom<.23?'far':zoom<.55?'mid':'near'
 camera.dataset.countryZoom=scale<.23?'far':'near'
}
function center(x,y,z){scale=Math.max(.016,z);tx=innerWidth*.5-x*scale;ty=freeH()*.5+22-y*scale;pose()}
function magnify(f,x=innerWidth/2,y=freeH()*.5){
 let z=Math.max(Math.min(innerWidth/22200,freeH()/7100),Math.min(5.2,scale*f));tx=x-(x-tx)*z/scale;ty=y-(y-ty)*z/scale;scale=z;pose()
}
function focusBuilding(x,y,z){center(x/2,y/2,2*z)}
function badge(){
 let r=rooms[current],home=focusMode==='room'&&!current
 document.body.dataset.focus=focusMode
 $('place').textContent=({town:'乌溪镇',wild:'山野',county:'乌溪全境'})[focusMode]||(focusMode==='all'?(mapMode?'十三代地籍':'万寿堡'):focusMode==='region'?eras[region]:r.name)
 $('nav').innerHTML=cmd('大地图',"goOut('county')",focusMode==='county'?'active':'')+cmd('小镇',"goOut('town')",focusMode==='town'?'active':'')+cmd('野外',"goOut('wild')",focusMode==='wild'?'active':'')+cmd('全堡','panorama()',focusMode==='all'&&!mapMode?'active':'')+cmd('代序图','atlas()',mapMode?'active':'')+cmd('山居','at(0)',home?'active':'')+
 plots.slice(0,3).map((p,e)=>cmd(p.era+' <small>'+countEra(e)+'/'+p.num+'</small>','overview('+e+')',focusMode!=='all'&&(focusMode==='region'?region:r.e)===e?'active':'')).join('')+
 '<select id="era-jump" aria-label="前往朝代" onchange="overview(+this.value)"><option disabled selected>诸代</option>'+plots.map((p,e)=>'<option value="'+e+'" '+(focusMode==='region'&&region===e?'selected':'')+'>'+p.era+' · '+p.name+'　'+countEra(e)+'/'+p.num+'</option>').join('')+'</select>'+cmd('合印','ledger()')
 $('preview').textContent=exhibiting?'返回游玩':'看剖面'
 document.body.classList.toggle('showcase',exhibiting)
 $('world').classList.toggle('atlas',mapMode)
 $('world').classList.toggle('detail',mapMode&&estate>=0)
 landKey();dockMetric()
}
function panorama(show=false){
 focusMode='all';mapMode=show
 badge()
 if(mapMode)return frameRooms(10300,6530,19200,9650,54)
 if(exhibiting||S.open.some(i=>rooms[i].e>=7))return frameRooms(10300,5790,19500,11300)
 // 全堡取景将塔尖与石埠放在导航和抽屉之间。
 const top=$('nav').getBoundingClientRect().bottom+8
 const z=Math.min(innerWidth/10040,Math.max(100,freeH()-top)/4540)
 center(5060,2270+(22-top/2)/z,z)
}
function atlas(){if(mapMode)panorama();else atlasAll()}
function frameRooms(x,y,w,h,foot=8){
 const top=$('nav').getBoundingClientRect().bottom+12
 const avail=Math.max(100,freeH()-top-foot)
 const z=Math.min((innerWidth-86)/w,avail/h,1.8)
 // 取景绕开日晷、导航和抽屉。只改摄影机，所有世界坐标保持不变。
 focusBuilding(x,y+(22+(foot-top)/2)/z,z)
}
function overview(e){
 const p=plots[e]
 if(!p)return
 region=e;focusMode='region';mapMode=false;document.body.classList.remove('survey')
 badge();frameRooms(p.x,p.y,p.w+32,p.h+32)
}
function at(id){
 const r=rooms[id]
 if(!r)return
 if(id>24&&!exhibiting&&!available(r))return overview(r.e)
 current=id;focusMode='room';mapMode=false;document.body.classList.remove('survey')
 if(!$('r'+id))paint()
 document.querySelectorAll('.focus').forEach(n=>n.classList.remove('focus'));$('r'+id)?.classList.add('focus')
 badge();frameRooms(r.x+r.w/2,r.y+r.h/2,r.w+18,r.h+12)
 if(!exhibiting)save()
}
function refocus(){if(['county','town','wild'].includes(focusMode))goOut(focusMode);else if(mapMode&&estate>=0)zoomEstate(estate);else if(focusMode==='all')panorama(mapMode);else if(focusMode==='region')overview(region);else at(current)}
function exhibit(){
 exhibiting=!exhibiting;paint()
 if(exhibiting){panorama()}
 else {current=S.current;panorama()}
}
function sealedRock(r,live){
 const {w,h,e,id}=r,rand=jitter(id*53),x=w/2,y=h*.58
 const stone=['#694b44','#405253','#4b5359','#395859','#505154','#45554e'][e-7]
 const accent=live?'#c39d64':'#777866',gateW=Math.min(285,w*.5),q=gateW/2
 const shape=`M${-q} 0v${-h*.44}q${q} ${-h*.41} ${gateW} 0V0Z`
 return rect(0,0,w,h,stone)+seq(9,k=>{
  const a=rand()*w,b=rand()*h
  return path(`M${a} ${b}l${-Math.min(a,93)} ${Math.min(h-b,108)}H${Math.min(w,a+115)}Z`,k%2?'#101e2222':'#dfdcc20e')
 })+group(x,h-30,1,path(shape,ink,'#958764',13)+seq(7,j=>rect(-q+15+(gateW-24)*j/7,-h*.445,17,h*.445,stone)))+
 lines(`M20 ${h-24}H${w-20}M20 24H${w-20}`,accent,7)+
 circ(x,y-48,43,stone,accent,5)+group(x-24,y-72,1,carver.badge(r.attr,'#dbc79a'))
}
function outside(r){
 let {e,w,h,n,id}=r,wall=!n&&!S.seals.includes(e),live=available(r),doorW=Math.min(175,w*.26),dh=Math.min(276,h*.61)
 let q=w/2-doorW/2,j=h-dh-28
 let color=e===2?'#8f4735':e===1?'#dad7bf':'#b0c1ad',c=e===2?'#5c3229':e===1?'#465356':'#465c57'
 let body=rect(0,0,w,h,ink)+rect(8,8,w-16,h-16,color)+rect(8,h*.74,w-16,h*.24,e===2?'#773a30':e===1?'#8b978d':'#788f7e')
 let f=jitter(id*7)
 body+=seq(14,k=>rect(f()*(w-68)+4,40+f()*(h-70),24+f()*42,11+f()*12,k%2?'#152f3712':'#fffad023',3))
 body+=rect(0,4,w,26,c)+rect(0,32,w,12,D)+rect(0,45,w,34,'#1c373c1a')
 for(let i=0;i<2;i++){
 let x=i?w-q:0,ww=Math.max(83,q-82),wh=Math.min(h*.43,212),k=id===14?7:4
 body+=rect(x+39,j+20,ww,wh,c)+rect(x+47,j+28,ww-16,wh-16,(id+i)%3?'#657471':'#d9b677')+
 seq(k,a=>rect(x+41+ww*a/k,j+22,6,wh-5,c))+seq(3,a=>rect(x+44,j+23+a*wh/3,ww-10,6,c))+rect(x+23,j+wh+18,ww+31,13,c)
 if(e===2)body+=rect(x+15,28,21,h-55,c)+lantern(x+q*.5,33,49)
 }
 body+=rect(q-11,j-15,doorW+22,dh+18,c)+rect(q,j,doorW,dh,'#273b3d')+seq(2,i=>rect(q+6+i*doorW/2,j+4,doorW/2-11,dh-8,live?'#985838':'#64584b')+circ(w/2-10+i*20,j+dh*.53,6,G))
 if(e===1)body+=path(`M${q-11} ${j-12}q${doorW/2+11} -126 ${doorW+22} 0Z`,c)
 body+=rect(0,h-28,w,28,c)+rect(0,h-27,w,5,D)
 if(id===20)body+=group(w/2-156,98,2.4,mural(r))+seq(2,k=>group(k?w-212:72,131,1,rect(0,0,124,602,'#6f302a')+seq(6,l=>rect(5+l*20,24,7,532,'#a85b3f'))))
 if(id===2)body+=group(w/2-55,46,.86,mural(r))
 if(id===14)body+=group(w/2-117,80,1,panes(234,204,id))
 body+=facade(r)
 if(e>=7)body=sealedRock(r,live)
 let label=wall?eras[e]+' · 界门':r.name
 let text=live?(wall?'试探界门':'叩门'):wall?'先到前区尽头':'从相邻房间进入'
 return `<button class="door ${live?'ready':''}" aria-label="${label}" onclick="visitDoor(${id})"><svg viewBox="0 0 ${w} ${h}">${body}</svg>
 <b class="knob"><i>${wall?'界门':r.name}</i><strong>${label}</strong><span>　${wall?pathsFor(r,true).map(x=>x[0]).join(" / ")+" "+req(r,true):r.plan.need}</span><small>${text}</small></b></button>`
}
function visitDoor(i){if(scale<.46||!available(rooms[i])){at(i);if(!available(rooms[i]))notice(blockedDoorHint(rooms[i]));return}enter(i)}
function paint(){
 // 原有楼面、屋顶、山壁留在底图里。只有已开房间与触碰到的入口需要另画剖面。
 const inside=new Map()
 for(const t of Object.values(exhibiting?init().items:S.items)){
  if(!t.loc||!exhibiting&&away(t))continue
  const i=t.loc[0]
  if(!inside.has(i))inside.set(i,[])
  inside.get(i).push(t)
 }
 for(const r of rooms){
  const i=r.id,visible=has(i)||exhibiting,reachable=available(r),wall=!r.n&&!S.seals.includes(r.e)
  let el=$('r'+i)
  if(i>24&&!visible&&!reachable){el?.remove();continue}
  if(!el){
   world.insertAdjacentHTML('beforeend',`<div class="room era${r.e}" data-r="${i}" id="r${i}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`)
   el=$('r'+i)
  }
  const key=exhibiting?'sample':visible?'room'+bonded(i):'door'+wall+reachable
  const changed=key!==el.dataset.state
  if(changed){
   el.dataset.state=key
   el.innerHTML=visible?`<svg class="art" viewBox="0 0 ${r.w} ${r.h}">${interior(r)}</svg>`+
    surfaces(r).map((b,j)=>`<div class="target" data-l="${j}" style="left:${b.x}px;top:${b.y-55}px;width:${b.len}px"></div>`).join('')+
    (exhibiting?'':workButton(r))+`<button class="plaque" onclick="${exhibiting?'at('+i+')':'roomNotes('+i+')'}">${r.name}${exhibiting?'':!i?' · 歇宿':bonded(i)?' · 合印':' · 搜寻'}</button>`:outside(r)
  }
  el.classList.toggle('focus',focusMode==='room'&&i===current)
  if(visible)renderShelf(el,inside.get(i)||[],changed)
 }
 drawDock();badge();trailBadges();if(!exhibiting)save()
}
world.addEventListener('click',e=>{
 let room=e.target.closest('.room')
 if(!room||mapMode||e.target.closest('button'))return
 if(exhibiting||scale<1.10)at(+room.dataset.r)
})

function facade(r){
 let {e,id,w,h}=r,s='',base=e===2?'#773e30':e===1?'#35494a':'#435b59',glow='#dbb775'
 function lattice(x,y,width,height,n,lit){
 let dx=width/n
 return group(x,y,1,rect(-9,-12,width+18,height+26,base)+rect(0,0,width,height,lit?glow:'#82928a')+
 seq(n,k=>rect(k*dx,0,6,height,base)+rect(k*dx+5,9,dx-6,height*.32,'#f9ebce34'))+
 rect(0,height*.31,width,5,base)+rect(0,height*.81,width,5,base)+rect(-27,height+9,width+54,11,base))
 }
 if([3,5,7,8,11,13,16,19,23,24].includes(id)){
 s=rect(21,62,w-42,h-101,e===2?'#a6553f':e===1?'#d1ceba':'#adc1af')
 let count=[8,23,11].includes(id)?3:2
 for(let j=0;j<count;j++){
 let a=(w-66)/count
 s+=lattice(58+j*a,h*.27,a-51,h*.45,id===23?6:4,(j+id)%3===1)
 }
 if(e===2)s+=seq(2,k=>lantern(k?w-40:40,27,42))
 if(id===8||id===16)s+=seq(2,k=>rect(0,h-67+k*33,w,9,base))+seq(12,k=>rect(29+k*(w-43)/12,h-95,8,95,base))
 if(id===5)s+=rect(40,84,54,24,base)+rect(120,84,54,24,base)+rect(200,84,54,24,base)
 }
 if([9,14,17,21].includes(id)){
 let rr=Math.min(w*.33,h*.36)
 s+=rect(13,52,w-26,h-85,id===21?'#944737':'#dbd6bc')+group(w/2,h*.536,1,
 circ(0,0,rr,base,'#b9a375',8)+circ(0,0,rr-16,id===17?'#364744':glow)+
 seq(7,k=>{let a=(k-3)*.233*rr,b=Math.sqrt((rr-15)**2-a*a);return rect(a-4,-b,8,b*2,base)+rect(-b,a-4,b*2,8,base)}))
 if(id===14)s+=group(w*.49,h*.51,1.24,mural(r))
 }
 if(id===20){
 s+=rect(12,40,w-24,h-57,'#502f2b')+rect(80,98,w-160,h-154,'#a34c3b')+rect(180,153,w-360,h-236,'#65372d')+
 seq(6,k=>lattice(230+k*150,224,116,384,3,k===1||k===4))+
 seq(4,k=>rect(75+[0,105,w-288,w-184][k],45,38,h-69,'#b0573d')+rect(69+[0,105,w-288,w-184][k],81,51,54,'#cf9e5e'))+
 seq(2,k=>lantern(k?w-157:157,61,154))+
 rect(0,83,w,32,base)+rect(0,105,w,8,D)+rect(w*.5-136,69,272,95,ink)+sign('留 春 園',w/2,135,51,G)+
 seq(2,k=>rect(0,h-104+k*55,w,14,'#bb7550'))+seq(16,j=>rect(46+j*82,h-120,14,116,'#bb7550'))
 }
 if(id===6)s+=group(48,75,.79,mural(r))
 if(id===12)s+=group(w/2-66,56,1,mural(r))
 if(id===10)s+=rect(32,115,142,38,base)+rect(w-175,115,142,38,base)
 if(e===2)s+=seq(2,j=>rect(j?w-29:5,23,24,h-36,base))+seq(Math.floor(w/56),j=>rect(17+j*56,37,29,17,'#ba834e'))
 return s+path(`M6 22H${w-4}V66H70V${h-24}H6Z`,'#23393b13')
}
function paperGrain(){
 let cn=document.createElement('canvas'),g=cn.getContext('2d'),f=jitter(452)
 cn.width=cn.height=190
 let px=g.createImageData(190,190)
 for(let i=0;i<px.data.length;i+=4){
 let v=f()>.5?235:33
 px.data[i]=v;px.data[i+1]=v;px.data[i+2]=v;px.data[i+3]=f()*16
 }
 g.putImageData(px,0,0);$('view').style.setProperty('--grain','url('+cn.toDataURL()+')')
}

