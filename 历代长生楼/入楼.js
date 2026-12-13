const $=id=>document.getElementById(id),R=window.rooms,all=['song','ming','han'],names=Object.keys(R),registry=window.roster
let c,s,room='map',panel='',timer,audio,wind,vol,muted=false,choices={},log=''
const button=(txt,fn,cls='',disabled=false)=>'<button class="'+cls+'" '+(disabled?'disabled':'')+' onclick="'+fn+'">'+txt+'</button>'
const call=(txt,id,t='',cls='',off=false)=>button(txt,"act('"+id+"','"+t+"')",cls,off)
function hint(txt){$('hint').textContent=txt;$('hint').className=panel?'front':'';clearTimeout(timer);timer=setTimeout(()=>$('hint').textContent='',2900)}
function sound(){
 if(muted)return
 if(!audio){
 audio=new AudioContext();vol=audio.createGain();vol.gain.value=.5;vol.connect(audio.destination)
 let src=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 src.buffer=buf;src.loop=true;wind=audio.createBiquadFilter();wind.type='lowpass'
 let g=audio.createGain();g.gain.value=.085;src.connect(wind).connect(g).connect(vol);src.start()
 }
 audio.resume();wind.frequency.setTargetAtTime(({song:3100,kitchen:1200,han:320,ming:1800,map:3900})[room],audio.currentTime,.25)
}
function note(freq,dur=.4,at=0){if(!audio||muted)return
 for(let k of [1,2.01,3.54]){let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+at
 o.frequency.value=freq*k;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16/k,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur/k);o.connect(g).connect(vol);o.start(t);o.stop(t+dur+.02)}}
function melody(){note(725,.19);note(725,.19,.23);note(525,1.3,.62)}
function choose(){
 if(audio)vol.gain.value=0
 $('start').innerHTML='<small>一九九六年　夏　　山南</small><h1>长生楼</h1>选一份入楼的缘由<section>'+registry.map((r,i)=>button('<em>'+r.trade+'　'+r.age+' 岁</em><b>'+r.name+'</b>'+r.intro+'<strong>「'+r.sign+'」＋2　'+r.gift+'</strong><em>'+r.bag.join('、')+'　→　'+r.end.title+'</em>','begin('+i+')')).join('')+'</section><small>历代试篇　　选择出身开始新局，会重置本局进度　　建议戴耳机</small>'+ (s?button('继续本局',"$('start').close();if(audio&&!muted)vol.gain.value=.5"):'')
 $('start').showModal()
}
$('start').oncancel=e=>{if(!s)e.preventDefault();else if(audio&&!muted)vol.gain.value=.5}
function begin(i){
 c=registry[i];s={items:[c.gift,...c.bag],mem:[c.memory],cards:[{name:c.sign,from:'出身'}],rank:{},used:{},lessons:{},open:{},puzzle:{},cash:12,stock:{米:2,茶叶:2,热饭:1,浓茶:1,竹纸:1,松楔:1,蜡绳:1},get food(){return !!(this.stock.热饭||this.stock.荷叶饭)},get tea(){return !!(this.stock.浓茶||this.stock.一壶山茶)}}
 choices={};$('start').close();if(audio&&!muted)vol.gain.value=.5;go(c.start);hint('靠近物件可察看　　按住 Alt 寻物')
}
function go(k){hideDesk();$('hint').textContent='';room=k;panel='';log='';sound();draw()}
function show(k){hideDesk();$('hint').textContent='';panel=k;log='';draw();$('panel').scrollTop=0}
function draw(){
 let r=R[room]
 $('stage').style.backgroundImage='url("../美术设定/'+(s?.hatch&&room==='kitchen'?'04-取饭口':r.img)+'.png")'
 if(!s)return
 $('spots').innerHTML=[...r.spots,...(all.includes(room)?[({song:["刷印案",67,71,"work"],ming:["木工案",72,76,"work"],han:["校音台",32,81,"work"]})[room]]:[])].map(([n,x,y,a])=>'<button class="mark '+((a==='door'&&s.open[room]||a==='book'&&s.rank[room]||a==='puzzle'&&s.puzzle[room])?'done':'')+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+n+'" onclick="spot(\''+a+'\')"><span>'+n+'</span></button>').join('')
 scatter();$('head').innerHTML='<div>'+r.name+' <small>'+r.year+'　雨</small></div><div>'+button(muted?'开声音':'静音','mute()')+button('全楼',"go('map')")+button('换出身','choose()')+'</div>'
 $('tray').innerHTML=[['身世',c.name,'story'],['技能',Object.keys(s.rank).length+' 张','tree'],['手记','查阅','help'],['买卖',s.cash+' 元','trade']].map(([t,n,a])=>call(t,a)).join('')
 $('panel').hidden=!panel
 if(panel==='door'&&!s.open[room]&&s.puzzle[room]){openDesk('door');return}
 if(panel)$('panel').innerHTML=button('×',"show('')",'','').replace('<button','<button id="close" aria-label="关闭"')+'<small>长生楼　／　'+r.name+'</small>'+render(r)+'<p class="note">'+(panel==='confirm'?'':log)+'</p>'
}
function mute(){muted=!muted;if(!muted)sound();if(audio)vol.gain.value=muted?0:.5;draw()}
function remember(m){if(!s.mem.includes(m))s.mem.push(m);if(m==='碗沿三响')melody();else note(room==='han'?178:485,1.5);hint('记下「'+m+'」　同种回忆只留一份')}
function spot(a){show('');
 if(names.includes(a))return go(a)
 if(a==='mem'||a==='rice')return remember(a==='rice'?'饭香':R[room].mem)
 if(['meal','tea','work'].includes(a))return workAt(a)
 else show(a)
 draw()
}
function pass(req){
 let [t,k,n]=req.split(':')
 if(t==='rank')return (s.rank[k]||0)>=Number(n)
 if(t==='item')return s.items.includes(k)
 if(t==='memory')return s.mem.includes(k)
 if(t==='card')return s.cards.some(x=>x.name===k)
 if(['food','tea'].includes(t))return s[t]
 return !!s[t]?.[k]
}
function describe(req){
 let [t,k,n]=req.split(':'),r=R[k]
 return (pass(req)?'✓ ':'○ ')+({rank:r?.skill+'达到'+n+'级',item:k,memory:'回忆「'+k+'」',card:'属性「'+k+'」',open:'开启'+r?.door,puzzle:'解开'+r?.name+'谜题',food:s.stock.热饭||!s.stock.荷叶饭?'热饭':'荷叶饭',tea:s.stock.浓茶||!s.stock.一壶山茶?'浓茶':'一壶山茶'})[t]
}
function story(){
 return '<h2>'+c.trade+'　'+c.name+'</h2><p>'+c.intro+'</p>'+[...c.acts,c.end].map((e,i)=>{
 let done=e.give?s.items.includes(e.give):s.won
 return '<article><b>'+R[e.at].name+'　'+(e.label||e.title)+'</b><p>'+e.needs.map(describe).join('　')+'</p>'+(done?'已完成　'+(e.give||e.text):room!==e.at?call('前往','go',e.at):call(e.action||'亲手完成','storyAct',i,'',!e.needs.every(pass)))+'</article>'
 }).join('')
}
function skillName(k){return R[k]?.skill||R[k.split('_')[0]].branch[+k.split('_')[1]]}
function tree(){
 let out='<h2>传艺谱</h2><p>每门技能终身只可开枝一次。二级择一支，得到三级新技和一张属性卡。旧技仍能用。每条支线的四级新技可争最后一席。</p>'
 for(let k of all){
 let r=R[k],lv=s.rank[k],pick=s.used[k],child=k+'_'+pick
 out+='<article><b>'+r.skill+'　'+(lv?lv+' 级':'未学')+'</b>　'+call(r.name,'go',k,'off')
 if(lv){
 out+='<p>心得「'+r.lesson+'」 '+s.lessons[k]+' 页</p>'
 if(lv<2)out+=call('耗一页心得和一张回忆升二级','up',k,'',!s.mem.length)
 else if(pick===undefined)out+=r.branch.map((b,j)=>call('开枝　'+b+' ＋「'+[r.attr,r.other][j]+'」','branch',k+'_'+j)).join('')
 else{
 out+='<p>已落印 → '+skillName(child)+' '+s.rank[child]+' 级　'+(s.used[child]?'已开枝':'')+'</p>'
 if(s.rank[child]===3)out+=call('一页心得和两种回忆升四级','up',child,'',s.mem.length<2)
 else if(!s.master)out+=call('占末席　听物 ＋「'+[r.other,r.attr][pick]+'」','master',child)
 }
 }
 out+='</article>'
 }
 return out+'<p>回忆按收录顺序消耗，点「回忆」可调整。'+(s.master?'末席已定，听物可代替任一门四级手艺。':'开枝要再确认一次。')+'</p>'
}
function opts(k){
 let r=R[k],p=choices[k]??={who:0,tool:false,mat:false,token:false,food:false,tea:false,m:'',card:false}
 return p
}
function score(k){
 let r=R[k],p=opts(k),tier=all.indexOf(k)+1
 const a=p.who===1?'和':r.attr
 let skill=s.master?4:(s.rank[k+'_'+s.used[k]]||s.rank[k]||0)
 let values={底值:p.who===2?2*tier+1:tier,技能:p.who===2||p.manual&&!p.placed?0:skill,工具:+p.tool,独制品:p.fine&&s.stock[jobs.find(j=>j.fine&&j.at===k).name]?2:0,材料:+(p.mat&&s.stock[r.mat]>0),信物:+p.token,饭:+(p.food&&s.food),茶:+(p.tea&&s.tea),回忆:s.mem.includes(p.m)?(p.m===r.bonus?2:1):0,属性:p.card&&s.cards.some(x=>x.name===a)?2:0}
 return {a,values,total:Object.values(values).reduce((a,b)=>a+b,0),skill,ready:p.who===2||!!skill&&(!p.manual||p.placed)}
}
function door(r){
 let p=opts(room),{a,values,total,ready,skill}=score(room)
 if(s.open[room])return '<h2>'+r.door+'已开</h2><p>'+s.open[room]+'</p><blockquote>'+['库底有一张旧纸。举到光下，能看见一栋少半边楼梯的房子。','梯子尽头是一口倒挂的钟。朝底下看，有人用水纹记谱。','失踪的钟里装着一只蓝边碗，底下写着一个活人的名字。'][all.indexOf(room)]+'</blockquote>'+call('查身世','story')

}
function add(item,n=1){s.stock[item]=(s.stock[item]||0)+n}
function enough(j){return (!j.skill||score(j.skill).skill>=(j.level||1))&&Object.entries(j.needs).every(([x,n])=>s.stock[x]>=n)}
function trade(){
 return '<h2>山下往来　'+s.cash+' 元</h2><p>现有　'+inventory()+'</p>'+shops.map((shop,i)=>'<h3>'+shop.name+'</h3>'+Object.entries(shop.goods).map(([v,n])=>call(v+' '+n+'元','buy',i+':'+v,'off',s.cash<n)).join('')).join('')+
 '<h3>来信与自制</h3>'+jobs.map((j,i)=>'<article><b>'+j.name+'</b>　'+(j.pay?j.client+' 收 '+j.pay+' 元':j.fine?'独制品　用于本室判定 ＋2':'自用')+'<p>'+Object.keys(j.needs).join('、')+(j.skill?'　'+R[j.skill].skill+'系 '+(j.level||1)+' 级':'')+'</p>'+
 (room===j.at?call('到案前'+j.kind,'workOrder',i):call('去'+R[j.at].name,'go',j.at))+(j.pay&&s.stock[j.name]?call('交货收款','sell',i):'')+'</article>').join('')+call('替乡邮员分信，挣 2 元','odd')+'<p>试篇允许重复接单。正式版按集日结算。</p>'
}
function inventory(){return Object.entries(s.stock).filter(([x,n])=>n).map(([x,n])=>x+'×'+n).join('、')||'空'}
function render(r){
 switch(panel){
 case 'trade':return trade()
 case 'story':return story()
 case 'tree':return tree()+call('调整回忆顺序','memo')+call('查看属性','cards')
 case 'bag':return '<h2>行囊</h2><div class="packs">'+[...s.items,...Object.keys(s.stock).filter(n=>s.stock[n]>0)].map(n=>{let i=tokens.indexOf(n);return '<button class="loose" data-prop="view" data-i="'+i+'">'+(i>=0?sprite(i):sprite(9))+'<span>'+n+(s.stock[n]?' ×'+s.stock[n]:'')+'</span></button>'}).join('')+'</div>'+call('去买卖','trade')
 case 'cards':return '<h2>属性卡</h2>'+s.cards.map(x=>'<article>「'+x.name+'」 ＋2　'+x.from+'</article>').join('')+'<p>出身一张，三次开枝各一张，末席一张。上限五张。只可借用，不能买卖。</p>'
 case 'memo':return '<h2>回忆</h2><p>先用排在前面的。点名称可移到队首。音律也算回忆，可再次听取。</p>'+s.mem.map(m=>call(m,'front',m)).join('')+'<p>窗影在印坊，松脂香在木样堂，井底余音在候音室。碗沿三响与饭香在灶间。</p>'
 case 'help':return '<h2>入楼手记</h2>'+call('随身','bag')+call('属性','cards')+call('回忆','memo')+'<p>点「身世」查专属任务。随时从「全楼」去各处。三间古屋的外间都可进，内室另有机关和门槛。</p><p>读书学技能，或在内室门前奉茶拜师。点陈设收回忆。进传艺谱升级，选择开枝方向。开门时先放人或器物，再放技能、工具等。拖出槽位可收回，也可以点卡放入。落印之后，同一门手艺再也不能开第二次枝。</p><p>解对机关，再点内室。可强化物件、自己上阵，或请当地师傅。热饭、浓茶各加一，合适的回忆加二。主角走「和」，物件和师傅用门上的属性。</p><p>去灶间做饭泡茶，点「买卖」接单、补货、做高级物件。所有进度仅保留在当前页面。</p>'+call('个人目标','story')
 
 case 'book':return '<h2>'+r.book+'</h2><blockquote>'+r.read+'</blockquote>'+ (s.rank[room]?'已习「'+r.skill+'」。再读不会增加心得。'+call('翻传艺谱','tree'):call('研习'+r.skill+'　得两页心得','learn'))
 case 'puzzle':return '<h2>察物</h2><p>'+r.puzzle+'</p>'+(s.puzzle[room]?call('机关已解，查看门槛','door'):r.answers.map((a,i)=>call(a,'answer',i)).join(''))
 case 'door':return s.open[room]?door(r):'<h2>'+r.door+'</h2><p>门上的机关还没解开。先观察房间里的线索。</p>'+call('查看机关','puzzle')+(!s.rank[room]?call('奉茶，请'+r.npc+'传艺','teach','','',!s.tea):'')
 case 'confirm':return '<h2>落印不可改</h2><p>'+log+'</p>'+call('确认落印','commit')+call('再想想','tree')
 }
}
function act(a,t){
 let r=R[room],p=all.includes(room)?opts(room):null,top=$('panel').scrollTop
 log=''
 if(a==='go')return go(t)
 if(a==='workOrder')return openDesk(+t)
 if(a==='learn'&&!s.rank[room]){s.rank[room]=1;s.lessons[room]=2;panel='tree';note(435)}
 else if(a==='up'){
 let k=t.split('_')[0],n=s.rank[t]===1?1:2
 if(![1,3].includes(s.rank[t])||!s.lessons[k]||s.mem.length<n)return
 s.mem.splice(0,n);s.lessons[k]--;s.rank[t]++;note(565)
 }else if(a==='branch'||a==='master'){
 let [k,j]=t.split('_'),m=a==='master',id=m?t:k
 if(s.used[id]!==undefined||s.rank[id]<(m?4:2)||(m&&s.master))return
 s.pending={id,k,j:Number(j),m,t,attr:[R[k].attr,R[k].other][m?1-j:j]}
 panel='confirm';log=skillName(id)+' 将永久落印。获得「'+(m?'听物':skillName(t))+'」及「'+s.pending.attr+'」属性卡。'+(m?'本局末席仅此一个。':'另一分支本局关闭。')
 }else if(a==='commit'&&s.pending&&panel==='confirm'){
 let {id,k,j,m,t,attr}=s.pending
 if(s.used[id]!==undefined)return
 s.used[id]=m?true:j
 if(m){s.master=true;s.rank.master=4}else s.rank[t]=3
 s.cards.push({name:attr,from:skillName(id)});s.pending=null;panel='tree';note(314,1)
 }else if(a==='front'){s.mem.splice(s.mem.indexOf(t),1);s.mem.unshift(t);if(t==='碗沿三响')melody()}
 else if(a==='answer'){if(+t===r.key){s.puzzle[room]=true;note(476);panel='door'}else log='再看一眼实物，试错不扣东西。'}
 else if(a==='teach'&&!s.rank[room]&&s.tea){
 add(s.stock.浓茶?'浓茶':'一壶山茶',-1);s.rank[room]=1;s.lessons[room]=2;hideDesk();panel='tree';note(433)
 }else if(a==='who'){p.who=+t;p.card=false}
 else if(a==='toggle')p[t]=!p[t]
 else if(a==='memory')p.m=p.m===t?'':t
 else if(a==='unlock'){
 let x=score(room)
 if(!x.ready||x.total<r.need||!s.puzzle[room]||s.open[room])return
 for(let k of Object.keys(x.values))if(x.values[k]&&['饭','茶','材料'].includes(k))add(({饭:s.stock.热饭?'热饭':'荷叶饭',茶:s.stock.浓茶?'浓茶':'一壶山茶',材料:r.mat})[k],-1)
 if(x.values.回忆)s.mem.splice(s.mem.indexOf(p.m),1)
 s.open[room]=[r.item,c.name,r.npc][p.who]+'　'+x.a+' '+x.total+' / '+r.need
 note(167,1.8);note(334,1,.28)
 }else if(a==='storyAct'){
 let j=[...c.acts,c.end][+t];if(j.at!==room||!j.needs.every(pass))return
 if(j.give&&!s.items.includes(j.give))s.items.push(j.give)
 if(j.effect==='hatch')s.hatch=true
 if(j.title)s.won=true
 melody()
 }else if(a==='buy'){
 let [i,v]=t.split(':'),n=shops[i]?.goods[v];if(Number.isFinite(n)&&s.cash>=n){s.cash-=n;add(v);hint('购得'+v);note(470,.18)}
 }else if(a==='make'){
 let j=jobs[t];if(room===j.at&&enough(j)){for(let [x,n] of Object.entries(j.needs))add(x,-n);add(j.name);hint('已做好'+j.name);note(567)}
 }else if(a==='sell'){
 let j=jobs[t];if(j.pay&&s.stock[j.name]>0){add(j.name,-1);s.cash+=j.pay;hint('收到 '+j.pay+' 元')}
 }else if(a==='odd'){s.cash+=2;hint('分完一袋信，挣了 2 元')}
 else return show(a)
 draw();$('panel').scrollTop=panel==='confirm'?0:top
}
window.addEventListener("DOMContentLoaded",()=>{draw();choose()})


