const desk=$('desk'),tokens=['线装书','铜壶','茶盏','热饭','竹简','营造图','茶叶','米','柴','竹纸','墨斗','校音槌','棕擦','松楔','蜡绳','松烟墨','照相机','旧曲尺','铜哨','长柄饭勺','引路印','界尺','应声铃','校音槌','双禽笺','扣云榫','听泉坠','粗布','荷叶饭','一壶山茶','旧版小考','折脚书架']
let task=null,deck=[],inlay={},grab=null,fire=0,lockPour=false
function noise(f,d,v,at=0,q=.65){
 if(muted||!audio)return
 let n=audio.createBufferSource(),l=Math.ceil(d*audio.sampleRate),b=audio.createBuffer(1,l,audio.sampleRate),w=b.getChannelData(0)
 for(let i=0;i<l;i++)w[i]=(Math.random()*2-1)
 n.buffer=b;let g=audio.createGain(),filter=audio.createBiquadFilter(),t=audio.currentTime+at
 filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.035,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(filter).connect(g).connect(vol);n.start(t)
}
function fx(i,drop=false){
 let t=drop?.65:1
 if(i===16){noise(1600,.08,.51);noise(970,.125,.36,.065);note(264,.07,.07)}
 else if(i===18){noise(2150,.19,.085);note(920*t,.15)}
 else if(i===22||i===26){note(i===22?564:1123,1.15);note(i===22?771:1405,.7,.07)}
 else if([17,19,20,21,23,25,31].includes(i)){note((160+i*6)*t,.15);noise(315+i*7,.13,.28);if(i===25)note(233,.11,.08)}
 else if(i===1){note(423*t,.25);note(912*t,.33,.06);noise(540,.36,.15)}
 else if([0,5,9,24,30].includes(i)){noise(2200+i*190,.34,.19);noise(4200,.21,.08,.08);if(drop)note(108,.13)}
 else if(i===4||i===8||i===13){for(let j=0;j<3;j++)note((181+i*13+j*35)*t,.09,.04*j);noise(730,.14,.12)}
 else if(i===11)note(163,1.9)
 else if([2,3,6,15].includes(i)){note((1380-i*43)*t,.34);note((2100-55*i)*t,.25,.07)}
 else {noise(1600+110*i,.23,.14);note((295+13*i)*t,.1)}
}
function water(){
 noise(1720,1.55,.18);noise(640,1.35,.17,.13)
 for(let i=0;i<18;i++)note(470+i*23+Math.random()*110,.064,.05*i)
 note(1465,.5,1.03)
}
function sprite(i){let img=i>=16?' extra':'';i=i%16;return '<i class="obj'+img+'"  style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'}
function prop(id,i,x,y,w,label){
 return '<button class="held" data-prop="'+id+'" data-i="'+i+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%" aria-label="'+label+'" title="'+label+'">'+sprite(i)+'</button>'
}
function scatter(){
 let decor=''
 if(all.includes(room))decor=prop('book',({han:4,song:0,ming:5})[room],...({han:[20,77,11],song:[29,68,10],ming:[57,77,12]})[room],R[room].book)
 if(room==='kitchen')decor='<div class="flame" id="flame"></div>'+prop('pot',1,92,44,10,'提壶，拖至茶盏')+prop('cup',2,84.8,53,5.6,'茶盏')+prop('wood',8,35,85,11,'添柴')+prop('rice',7,23,53,8,'米袋')+prop('bowl',3,68,69,6.6,'蓝边碗')
 $('spots').insertAdjacentHTML('beforeend',decor)
}
function hideDesk(){desk.hidden=true;task=null;deck=[];inlay={};$('stage').classList.remove('working')}
function workAt(a){openDesk(a==='meal'?7:a==='tea'?8:jobs.findIndex(j=>j.at===room))}
function openDesk(k){
 $('hint').textContent='';$('panel').hidden=true;panel='';desk.hidden=false;task=k;inlay={};deck=[];$('stage').classList.add('working')
 let r=R[room],n=0
 function card(slot,title,i=-1,value=true){deck.push({slot,title,i,value,id:n++})}
 if(k==='door'){
 choices[room]={who:0,m:'',manual:true}
 ;[r.item,c.name,r.npc].forEach((v,i)=>card('主位',v,i===0?tokens.indexOf(v):-1,i))
 let sk=score(room).skill
 if(sk)card('技艺',(s.master?'听物':s.used[room]!==undefined?r.branch[s.used[room]]:r.skill)+' '+sk)
 card('工具',r.tool,tokens.lastIndexOf(r.tool))
 if(s.stock[r.mat])card('材料',r.mat,tokens.indexOf(r.mat))
 card('信物',c.gift,tokens.indexOf(c.gift))
 if(s.food)card('食物',s.stock.热饭?'热饭':'荷叶饭',s.stock.热饭?3:28)
 if(s.tea)card('饮品',s.stock.浓茶?'浓茶':'山茶',s.stock.浓茶?2:29)
 for(let m of s.mem)card('回忆',m,-1,m)
 for(let x of new Set(s.cards.map(o=>o.name)))card('属性',x+' ＋2',-1,x)
 let fine=jobs.find(j=>j.at===room&&j.fine)
 if(s.stock[fine.name])card('独制',fine.name,tokens.indexOf(fine.name))
 }else{
 let j=jobs[k]
 for(let x of Object.keys(j.needs))if(s.stock[x])card(x,x,tokens.indexOf(x))
 if(j.skill&&score(j.skill).skill)card('技艺',r.skill+' '+score(j.skill).skill)
 if(j.needs.茶叶)card('注水','铜壶',1)
 if(j.needs.米)card('生火','柴',8)
 }
 lay()
}
function place(id,to,drag=false){
 let d=deck[id];if(!d)return
 if(inlay[d.slot]===d){if(to!==d.slot)delete inlay[d.slot]}
 else if(to&&d.slot!==to){hint('这件要放到「'+d.slot+'」');return}
 else if(!drag||to)inlay[d.slot]=d
 if(d.i===1&&inlay[d.slot])water();else fx(d.i,true)
 lay()
}
function cardHTML(d,put=false){
 return '<button class="slip '+(d.i<0?'written':'')+'" data-key="'+d.id+'" data-i="'+d.i+'" aria-label="'+d.title+'" title="'+d.slot+'　'+d.title+'">'+(d.i<0?'<em>'+d.slot+'</em>':sprite(d.i))+'<span>'+d.title+'</span></button>'
}
function doorState(){
 const p=opts(room),I=inlay
 p.who=I.主位?.value??0;p.placed=!!I.技艺;p.m=I.回忆?.value||''
 for(let [k,n] of Object.entries({tool:'工具',mat:'材料',token:'信物',food:'食物',tea:'饮品',fine:'独制'}))p[k]=!!I[n]
 p.card=I.属性?.value===(p.who===1?'和':R[room].attr)
 return score(room)
}
function lay(){
 let r=R[room],j=jobs[task],gate=task==='door',x=gate?doorState():null
 let slots=gate?['主位','技艺','工具','材料','信物','食物','饮品','回忆','属性','独制']:[...Object.keys(j.needs),...j.skill?['技艺']:[],...j.needs.茶叶?['注水']:[],...j.needs.米?['生火']:[]]
 let ok=gate?inlay.主位&&x.ready&&x.total>=r.need:enough(j)&&slots.every(n=>inlay[n])
 let head=gate?r.door+'　'+x.a+' '+(inlay.主位?x.total:0)+' / '+r.need:j.name
 let desc=gate?(!inlay.主位?'主位放器物、自己或帮手。其余槽按需搭配。':!x.ready?'缺技艺。可请师傅上阵。':inlay.属性&&!opts(room).card?'属性不合，这一张不计分。':Object.entries(x.values).filter(([a,b])=>b).map(([a,b])=>a+' '+b).join('　')):'放好所需物件。'+(j.skill?'需要'+r.skill+'系 '+(j.level||1)+' 级。':'')+(!enough(j)?'缺料去买卖，缺手艺去读书。':'')
 desk.innerHTML='<div class="mat"><button class="exit" onclick="show(\'\')">收起　×</button><h2>'+head+'</h2><p>'+desc+'</p><div class="slots">'+slots.map(k=>'<div data-slot="'+k+'">'+(inlay[k]?cardHTML(inlay[k],true):'<span>'+k+'</span>')+'</div>').join('')+'</div><div class="tools">'+(gate?(!s.rank[room]?call('奉茶拜师','teach','','',!s.tea):''):jobs.map((x,i)=>x.at===room&&task!==i?button(x.name,'openDesk('+i+')'):'').join(''))+button(gate?'试着开门':j.kind,'finishWork()','yes',!ok)+'</div></div><div class="shelf">'+deck.filter(d=>inlay[d.slot]!==d).map(d=>cardHTML(d)).join('')+'</div>'
}
function finishWork(){
 let k=task
 if(k==='door'){if(!inlay.主位)return;doorState();hideDesk();panel='door';act('unlock');return}
 let j=jobs[k];if(!enough(j))return
 hideDesk();act('make',k)
 if(j.needs.米){fire=6;noise(388,1,.28)}
}
function flameSound(){
 if(!s||muted||room!=='kitchen'||document.hidden)return
 noise(210,.65,fire>0?.25:.12);if(Math.random()<.57||fire>0)noise(1400+Math.random()*1900,.05,.22)
 if(fire>0)fire--
}
setInterval(flameSound,270)
function pour(){
 if(lockPour)return
 if(!s.stock.茶叶){hint('茶叶罐空了，去何记取些茶叶。');return}
 let k=$('[pot]')||document.querySelector('[data-prop=pot]'),cup=document.querySelector('[data-prop=cup]')
 if(!k||!cup)return
 lockPour=true;add('茶叶',-1);add('浓茶');water();k.classList.add('pouring');cup.classList.add('steaming')
 setTimeout(()=>{k.classList.remove('pouring');lockPour=false;if(cup.isConnected)hint('一盏浓茶　已装入行囊')},1150)
}
function useProp(o,el,x,y){
 let id=o.dataset.prop
 if(id==='book'){fx(+o.dataset.i,true);spot('book');return}
 if(id==='pot'){
 if(!el||el.closest('[data-prop=cup]')||(x>81&&x<88&&y>46&&y<59))pour()
 else {fx(1,true);hint('把壶嘴移到青瓷盏上方')}
 }else if(id==='cup')workAt('tea')
 else if(id==='wood'){
 if(!el||(x>36&&x<56&&y>62)){fire=12;$('flame').classList.add('bright');setTimeout(()=>$('flame')?.classList.remove('bright'),2600);noise(160,.64,.4);hint('火旺了，点灶台做饭')}
 else fx(8,true)
 }else if(id==='rice')workAt('meal')
 else if(id==='bowl'){remember('碗沿三响');draw()}
}
document.addEventListener('pointerdown',e=>{
 let o=e.target.closest('[data-key],[data-prop]')
 if(!o||grab||e.button!==0)return
 e.preventDefault();sound();fx(+o.dataset.i);let g=o.cloneNode(true)
 g.classList.add('ghost');g.removeAttribute('data-prop');g.removeAttribute('data-key');g.style.width=Math.max(65,o.offsetWidth)+'px';g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'
 document.body.append(g);o.style.opacity=.18
 grab={o,g,x:e.clientX,y:e.clientY,id:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 if(!grab||e.pointerId!==grab.id)return
 let {o,g}=grab;g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'
 let hit=document.elementFromPoint(e.clientX,e.clientY)
 document.querySelectorAll('.ready').forEach(t=>t.classList.remove('ready'))
 let slot=hit?.closest('[data-slot]');if(slot&&deck[o.dataset.key]?.slot===slot.dataset.slot)slot.classList.add('ready')
 if(o.dataset.prop==='pot')g.style.rotate=hit?.closest('[data-prop=cup]')?'-32deg':'0deg'
})
function release(e){
 if(!grab||e.pointerId!==grab.id)return
 let {o,g,x,y}=grab;grab=null;g.remove();o.style.opacity=''
 document.querySelectorAll('.ready').forEach(t=>t.classList.remove('ready'))
 if(e.type==='pointercancel'||!o.isConnected)return
 let drag=Math.hypot(e.clientX-x,e.clientY-y)>6
 let t=drag?document.elementFromPoint(e.clientX,e.clientY):null
 if(o.dataset.prop){
 let box=$('stage').getBoundingClientRect();useProp(o,t,100*(e.clientX-box.x)/box.width,100*(e.clientY-box.y)/box.height)
 }else place(+o.dataset.key,t?.closest('[data-slot]')?.dataset.slot,drag)
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
document.addEventListener('click',e=>{let b=e.target.closest('[data-prop],[data-key]');if(b&&e.detail===0){if(b.dataset.prop)useProp(b,null);else place(+b.dataset.key)}})
document.addEventListener('keydown',e=>{if(e.key==='Alt')document.body.classList.add('reveal');if(e.key==='Escape'&&!$('start').open)show('')})
document.addEventListener('keyup',()=>document.body.classList.remove('reveal'))
window.addEventListener('blur',()=>document.body.classList.remove('reveal'))

