/* 长生楼 · 以卯初为日界。所有活动共享游戏分钟，存档不计离线时间。 */
window.SeasonClock=(()=>{
// 槽位有独立编号。每一格只接受同系且达到最低等级的未落印技艺。
function nameBreak(name){
 if(name.length<=4)return [name]
 const cut={'无线电台调谐技法':4,'古籍纸墨断代学':4,'电报码听译法':3}[name]||Math.floor(name.length/2)
 return [name.slice(0,cut),name.slice(cut)]
}
const grove=typeof camphor==='undefined'?null:camphor
const treeSeats=grove?.seats||['识','巧','听','和'].flatMap(line=>
 (line==='识'?[1,2,2,2,3,3,4]:[1,2,2,3,3,4]).map((need,i)=>({key:line+(i+1),line,need})))
function seatError(skills,key,place){
 if(grove)return grove.validate(skills,key,place)
 const v=skills.find(t=>t.key===key),s=treeSeats.find(t=>t.key===place)
 if(!s)return '请选树枝上的空位。'
 if(!v?.live)return '请先学会这门技艺。'
 if(v.away)return '「'+v.title+'」随队外出，归来后才能落印。'
 if(v.training)return '「'+v.title+'」正在研习。'
 if(v.spent||v.seat||skills.some(a=>a.title===v.title&&(a.seat||a.spent)))return '「'+v.title+'」已经落印，一门技艺只能入树一次。'
 if(skills.some(a=>a.seat===place))return '这个位置已经落印。'
 if(v.line!==s.line)return '此位只收「'+s.line+'」系技艺。'
 if(!(v.lv>=s.need))return '此位至少要 '+s.need+' 级。「'+v.title+'」目前 '+v.lv+' 级。'
 return ''
}
// 古樟传艺。木牌按书卷分枝，枝序只表示来处，不构成学习的前置条件。
const branchMarks=[["识","辨认真伪","<path fill-rule=\"evenodd\" d=\"M2 50Q26 20 50 22Q74 20 98 50Q74 80 50 78Q26 80 2 50Z M12 50Q50 9 88 50Q50 91 12 50Z\"/><path fill-rule=\"evenodd\" d=\"M50 30a20 20 0 1 1 0 40a20 20 0 1 1 0-40 M50 35a15 15 0 1 0 .1 0\"/><circle cx=\"43\" cy=\"50\" r=\"5.25\"/><circle cx=\"57\" cy=\"50\" r=\"5.25\"/><path fill-rule=\"evenodd\" d=\"M24 7L42 18L31 20Z M24 93L42 82L31 80Z\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill-rule=\"evenodd\" d=\"M24 7L42 18L31 20Z M24 93L42 82L31 80Z\"/></g><path fill-rule=\"evenodd\" d=\"M50 2L56 16H44Z M50 98L56 84H44Z\"/>"],["巧","拆合器物","<path fill-rule=\"evenodd\" d=\"M8 28L50 5L92 28L76 37L50 23L24 37Z M30 40L50 29L70 40L50 51Z M8 35L24 44V58L42 68V54L50 59L58 54V68L76 58V44L92 35V72L50 95L8 72Z M15 55V68L46 85V77L21 63V58Z M85 55V68L54 85V77L79 63V58Z\"/>"],["听","分辨余响","<path fill-rule=\"evenodd\" d=\"M39 21V15A11 11 0 1 1 61 15V21Q76 26 76 41Q77 57 86 66H14Q24 55 24 41Q24 26 39 21Z M45 19H55V14a5 5 0 1 0-10 0Z M36 32Q28 40 30 55H36Q34 42 41 35Z M46 51L50 44L54 51L50 58Z\"/><path fill-rule=\"evenodd\" d=\"M14 71H86L90 78H10Z\"/><circle cx=\"50\" cy=\"85\" r=\"6\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15 27Q4 39 9 52\"/><path fill-rule=\"evenodd\" d=\"M14 84Q26 86 39 93Q23 92 14 84Z\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15 27Q4 39 9 52\"/><path fill-rule=\"evenodd\" d=\"M14 84Q26 86 39 93Q23 92 14 84Z\"/></g>"],["和","化解相冲","<g transform=\"rotate(0 50 50)\"><path fill-rule=\"evenodd\" d=\"M50 3Q72 20 50 40Q28 20 50 3Z M50 13Q41.5 21 50 31Q58.5 21 50 13Z\"/></g><g transform=\"rotate(60 50 50)\"><path fill-rule=\"evenodd\" d=\"M50 3Q72 20 50 40Q28 20 50 3Z M50 13Q41.5 21 50 31Q58.5 21 50 13Z\"/></g><g transform=\"rotate(120 50 50)\"><path fill-rule=\"evenodd\" d=\"M50 3Q72 20 50 40Q28 20 50 3Z M50 13Q41.5 21 50 31Q58.5 21 50 13Z\"/></g><g transform=\"rotate(180 50 50)\"><path fill-rule=\"evenodd\" d=\"M50 3Q72 20 50 40Q28 20 50 3Z M50 13Q41.5 21 50 31Q58.5 21 50 13Z\"/></g><g transform=\"rotate(240 50 50)\"><path fill-rule=\"evenodd\" d=\"M50 3Q72 20 50 40Q28 20 50 3Z M50 13Q41.5 21 50 31Q58.5 21 50 13Z\"/></g><g transform=\"rotate(300 50 50)\"><path fill-rule=\"evenodd\" d=\"M50 3Q72 20 50 40Q28 20 50 3Z M50 13Q41.5 21 50 31Q58.5 21 50 13Z\"/></g><g transform=\"rotate(0 50 50)\"><circle cx=\"67.4\" cy=\"19.9\" r=\"3.7\"/></g><g transform=\"rotate(60 50 50)\"><circle cx=\"67.4\" cy=\"19.9\" r=\"3.7\"/></g><g transform=\"rotate(120 50 50)\"><circle cx=\"67.4\" cy=\"19.9\" r=\"3.7\"/></g><g transform=\"rotate(180 50 50)\"><circle cx=\"67.4\" cy=\"19.9\" r=\"3.7\"/></g><g transform=\"rotate(240 50 50)\"><circle cx=\"67.4\" cy=\"19.9\" r=\"3.7\"/></g><g transform=\"rotate(300 50 50)\"><circle cx=\"67.4\" cy=\"19.9\" r=\"3.7\"/></g><circle cx=\"50\" cy=\"50\" r=\"7\"/>"],["火","掌握火候","<path fill-rule=\"evenodd\" d=\"M44 3C73 19 63 36 73 43Q81 38 79 25C110 63 82 90 61 92C79 77 73 55 55 41C59 63 36 58 43 83Q19 70 34 46Q14 61 26 82C1 68 11 39 24 27Q24 42 33 42C35 30 53 24 44 3Z M40 96Q43 89 47 86Q49 73 58 65Q65 83 53 94Z\"/>"],["香","留香寻物","<path fill-rule=\"evenodd\" d=\"M27 67Q12 67 11 54H4Q5 75 29 74Z M73 67Q88 67 89 54H96Q95 75 71 74Z\"/><path fill-rule=\"evenodd\" d=\"M21 53H79Q79 80 67 82L72 94H61L56 85H44L39 94H28L33 82Q21 80 21 53Z M42 68L50 60L58 68L50 76Z M16 43H84V49H16Z\"/><path fill-rule=\"evenodd\" d=\"M46 39Q27 29 45 21Q59 14 48 3Q76 12 53 25Q39 30 52 39Z M29 39Q14 33 24 24Q29 19 25 14Q41 18 31 30Q28 32 35 39Z M70 39Q58 33 69 23Q75 18 70 11Q87 19 75 29Q70 34 77 39Z\"/>"],["脉","探山寻水","<path fill-rule=\"evenodd\" d=\"M2 60L32 14L48 39L65 8L98 59L68 55L64 36L59 48L52 54L39 51L31 34L22 54Z M6 68Q30 56 49 59Q14 72 49 79Q65 83 44 95L6 74Z M62 59Q42 69 67 72Q88 76 52 95L95 73L95 65Z\"/><circle cx=\"46\" cy=\"15\" r=\"5\"/>"],["时","校准时辰","<path fill-rule=\"evenodd\" d=\"M15 18H83L78 43L63 47L54 47L51 53L46 47H23Z M24 25H75L74 30H25Z M22 70H78V76H22Z M27 80H73L80 93H20Z M42 6H58V13H42Z\"/><path fill-rule=\"evenodd\" d=\"M50 54Q61 67 50 67Q39 67 50 54Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10 28V78M88 28V78M12 56H21M79 56H88\"/>"],["身","以物代身","<path fill-rule=\"evenodd\" d=\"M50 4A13 13 0 0 1 57 28V33L67 34L88 20L96 33L73 56L64 53L64 65L82 87L62 96L50 75L38 96L18 87L36 65L36 53L27 56L4 33L12 20L33 34L43 33V28A13 13 0 0 1 50 4Z M50 38L58 50L50 62L42 50Z M45 17L50 11L55 17L50 22Z\"/>"],["名","凭名认主","<path fill-rule=\"evenodd\" d=\"M17 76H83V82H17Z M10 87H90V94H10Z M24 71V26L39 13V9Q50 -1 61 9V13L76 26V71Z M32 66H68V29L50 15L32 29Z M38 60V32L50 23L62 32V60Z M46 35H54V55H46Z\"/><path fill-rule=\"evenodd\" d=\"M8 69V39H15V69Z M11 20Q20 29 11 35Q3 30 11 20Z\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill-rule=\"evenodd\" d=\"M8 69V39H15V69Z M11 20Q20 29 11 35Q3 30 11 20Z\"/></g>"],["影","摄取形影","<path fill-rule=\"evenodd\" d=\"M50 4A35 35 0 1 1 49.9 4Z M50 11A28 28 0 1 0 50.1 11Z M41 77H59L56 83L58 96H42L44 83Z\"/><path fill-rule=\"evenodd\" d=\"M50 15Q74 16 74 40Q73 61 48 63L56 55L54 50L46 50L45 42L40 40L46 31Q44 21 50 15Z\"/><path fill-rule=\"evenodd\" d=\"M30 19L33 27L40 30L33 33L30 42L27 33L19 30L27 27Z\"/>"],["梦","传递梦境","<path fill-rule=\"evenodd\" d=\"M59 3A27 27 0 1 0 79 42Q41 44 59 3Z M68 12L71 20L79 23L71 26L68 34L65 26L57 23L65 20Z M9 59Q50 72 91 59L84 86Q50 77 16 86Z M33 72L50 77L67 72L50 69Z M23 89Q50 84 77 89V95H23Z\"/><path fill-rule=\"evenodd\" d=\"M8 52Q1 39 15 34Q30 34 27 47Q19 37 15 44Q14 53 33 55L36 60Q16 58 8 52Z\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill-rule=\"evenodd\" d=\"M8 52Q1 39 15 34Q30 34 27 47Q19 37 15 44Q14 53 33 55L36 60Q16 58 8 52Z\"/></g>"],["镇","镇住异动","<path fill-rule=\"evenodd\" d=\"M48 13L36 4L28 16L10 12L13 28L3 36L12 49L5 66L19 67L25 82L36 75L38 67L29 69L27 57L37 60L46 54L39 49Q30 57 21 47Q12 38 16 31L43 38L48 47Z M23 22L40 25L42 31L27 28Z\"/><circle cx=\"29\" cy=\"43\" r=\"5.2\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill-rule=\"evenodd\" d=\"M48 13L36 4L28 16L10 12L13 28L3 36L12 49L5 66L19 67L25 82L36 75L38 67L29 69L27 57L37 60L46 54L39 49Q30 57 21 47Q12 38 16 31L43 38L48 47Z M23 22L40 25L42 31L27 28Z\"/><circle cx=\"29\" cy=\"43\" r=\"5.2\"/></g><path fill-rule=\"evenodd\" d=\"M50 24L44 15L50 6L56 15Z M42 56L50 51L58 56L50 64Z M44 66H56L63 81L50 96L37 81Z M50 73L45 81L50 87L55 81Z\"/>"],["引","循迹招引","<path fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M50 4V16M34 16H66M34 70H66\"/><path fill-rule=\"evenodd\" d=\"M30 22H70Q94 43 70 64H30Q6 43 30 22Z M44 27Q35 43 44 59H37Q25 43 37 27Z M56 27Q65 43 56 59H63Q75 43 63 27Z M50 74L58 81L63 96L50 92L37 96L42 81Z\"/><circle cx=\"50\" cy=\"81\" r=\"4\"/>"],["愿","应人所求","<path fill-rule=\"evenodd\" d=\"M50 3Q69 23 50 42Q31 23 50 3Z\"/><path fill-rule=\"evenodd\" d=\"M16 20Q35 20 44 45Q23 44 16 20Z M11 45Q32 42 46 57Q31 64 11 45Z M4 47Q12 66 40 68L47 76V96L14 76L6 64Z\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill-rule=\"evenodd\" d=\"M16 20Q35 20 44 45Q23 44 16 20Z M11 45Q32 42 46 57Q31 64 11 45Z M4 47Q12 66 40 68L47 76V96L14 76L6 64Z\"/></g>"],["蜕","脱去旧身","<path fill-rule=\"evenodd\" d=\"M37 33C18 22 3 35 8 85Q30 77 38 59Z M30 40L15 71Q14 44 30 40Z M22 11Q28 3 37 8L43 17L34 23L25 21Z\"/><path fill-rule=\"evenodd\" d=\"M44 21L31 29L44 32L46 59L50 68V30Z\"/><g transform=\"translate(100 0) scale(-1 1)\"><path fill-rule=\"evenodd\" d=\"M37 33C18 22 3 35 8 85Q30 77 38 59Z M30 40L15 71Q14 44 30 40Z M22 11Q28 3 37 8L43 17L34 23L25 21Z\"/><path fill-rule=\"evenodd\" d=\"M44 21L31 29L44 32L46 59L50 68V30Z\"/></g><path fill-rule=\"evenodd\" d=\"M47 6H53L57 12L50 19L43 12Z M40 62H60L64 72L50 96L36 72Z M43 70H57L55 76H45Z\"/>"]]
// 开关共用同一张墨迹图。收起时从当前帧反向回到树根。
let retireTree
function revealTree(box){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduced.matches){
  box.animate([{opacity:0},{opacity:1}],{duration:140})
  return done=>{const fx=box.animate([{opacity:1},{opacity:0}],{duration:120});fx.onfinish=done;return ()=>{fx.onfinish=null;fx.cancel();done()}}
 }
 const mask=document.createElement('canvas'),rim=document.createElement('canvas')
 const w=256,h=144
 mask.width=rim.width=w;mask.height=rim.height=h
 const ctx=mask.getContext('2d'),edge=rim.getContext('2d')
 const cut=ctx.createImageData(w,h),glow=edge.createImageData(w,h)
 const field=new Float32Array(w*h)
 const grains=Float32Array.from({length:4096},()=>Math.random()-.5)
 const sample=(x,y)=>grains[(x+67*y)&4095]
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  return (1-v)*((1-u)*sample(i,j)+u*sample(i+1,j))+v*((1-u)*sample(i,j+1)+u*sample(i+1,j+1))
 }
 for(let i=0;i<field.length;i++){
  const x=i%w,y=Math.floor(i/w)
  field[i]=Math.hypot((x/w-.4)*1.3,y/h-.82)+.42*noise(x/28,y/22)+.19*noise(x/8,y/7)+.09*noise(x/2,y/2)
  glow.data.set([255,207,112,0],4*i)
 }
 rim.className='tree-ink';box.append(rim)
 let id,last,p=0,closing
 function stop(){cancelAnimationFrame(id);rim.remove();box.style.maskImage='';closing?.()}
 function frame(now){
  p+=Math.min(74,now-(last??now))*(closing?-1/870:1/1050);last=now
  if(closing?p<=0:p>=1){p=closing?0:1;return stop()}
  const front=1.96*(1-(1-p)**1.35)-.3
  for(let i=0;i<field.length;i++){
   const d=front-field[i]
   cut.data[4*i+3]=255*(.5+d*8)
   glow.data[4*i+3]=214*(1-Math.abs(d-.025)*17)
  }
  edge.putImageData(glow,0,0);ctx.putImageData(cut,0,0)
  box.style.maskImage='url('+mask.toDataURL()+')'
  id=requestAnimationFrame(frame)
 }
 box.style.maskImage='linear-gradient(transparent,transparent)'
 id=requestAnimationFrame(frame)
 return done=>{
  closing=done;cancelAnimationFrame(id)
  if(!p||reduced.matches){stop();return}
  box.append(rim);last=performance.now()
  id=requestAnimationFrame(frame)
  return stop
 }
}
function wisdomTree(host,done,initial,notify){
 retireTree?.()
 host.openSkills?.()
 const box=document.createElement('section')
 box.id='longSky';box.setAttribute('aria-label','智慧树 · 古樟传艺')
 const skills=host.tree(),nodes=treeSeats.filter(s=>!grove||grove.visible(s)).map(s=>{
   const placed=skills.find(v=>v.seat===s.key)
   return {...s,placed,live:!!placed,spent:!!placed,title:placed?.title||s.line+' '+s.need,status:placed?'已落印':'至少 '+s.need+' 级'}
 })
 const lines=grove?.lines||['识','巧','听','和'],inks=grove?.inks||['#a6d9cd','#edba74','#bbcaef','#bfdf95']
 const themes=grove?.themes||['鉴照','造化','听微','调和']
 const groups=lines.map(k=>nodes.filter(n=>n.line===k))
 const symbol=k=>branchMarks.find(m=>m[0]===k)?.[2]||''
 // 每枝的入口、牌位及其分叉点。美术坐标以树心为中轴。
 const coords=grove?.positions||[
 [[-286,637],[-376,528],[-499,472],[-404,366],[-635,392],[-531,289],[-649,231],[-443,178]],
 [[-102,542],[-131,420],[-256,348],[-129,282],[-315,218],[-211,141],[-66,75],[-336,90]],
 [[109,547],[95,422],[227,364],[83,271],[332,239],[179,148],[294,72],[62,119]],
 [[294,637],[391,528],[511,469],[431,363],[636,396],[535,298],[668,231],[466,176]]]
 const stems=grove?lines.map(()=>[]):[
  [0,0,1,1,2,2,4,5],
  [0,0,1,1,2,3,5,4],
  [0,0,1,1,2,3,5,5],
  [0,0,1,1,2,2,4,5]]
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 let seed=812
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const path=(d,c,w=1,o=1,p='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" fill="none" '+p+'/>'
 const fill=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>'
 const at=(x,y,s='')=>'transform="translate('+x+' '+y+') '+s+'"'
 const g=(attrs,body)=>'<g '+attrs+'>'+body+'</g>'
 const disk=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>'
 const label=(w,size,y,color)=>'<text text-anchor="middle" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="600">'+w+'</text>'
 // 一根枝条由深色外缘、向阳面和一道木纹组成。
 function limb(x,y,u,v,r,k=0){
  const s=u<x?-1:1,dx=(u-x),dy=v-y
  const p=[x+dx*.33+k,y+dy*.1],q=[x+dx*.94-k,v-dy*.48]
  const line=(t)=>'M'+(x+t*r*.65)+' '+y+'C'+(p[0]+t*r*.75)+' '+(p[1]+t*r*s*.58)+' '+(q[0]+t*r*.42)+' '+(q[1]+t*r*s*.4)+' '+u+' '+v
  const d=line(-1)+'C'+(q[0]+r*.42)+' '+(q[1]+r*s*.4)+' '+(p[0]+r*.75)+' '+(p[1]+r*s*.58)+' '+(x+r*.65)+' '+y+'Z'
  return fill(d,'#47342a')+path(line(-1),'#d5a666',Math.max(1.25,r*.06),.82)+path(line(-.64),'#ad7542',r*.105,.62)+path(line(.14),'#281f1b',r*.1,.6)+path(line(.78),'#a97245',r*.06,.84)+path(line(.54),'#bb7f4a',1,.67)+path(line(-.31),'#322921',1.45,.64)
 }
 const back=seq(3,i=>{
  let d='M-10 908 L-10 660'
  for(let j=0;j<=42;j++){
   const h=690-Math.pow(Math.abs(j-21)/21,1.4)*340+i*119-rnd()*160
   d+='l0 0 L'+j*52+' '+h+' l16 17 10 -8'
  }
  return fill(d+' V930H-10Z',['#385b57','#254644','#142c2c'][i],.48)
 })
 const fog=seq(19,i=>{
  const x=rnd()*2010-200,y=260+rnd()*596
  return fill('M'+x+' '+y+'q48 -12 119 -10 q73 -10 84 -3 l238 6 q-91 8 -381 10Z','#93ac92',rnd()*.11)
 })
 const ground=seq(2,i=>{
  let d='M-1600 1000'
  for(let j=-16;j<=16;j++)d+=' L'+(j*100)+' '+(803+Math.abs(j)*8+i*26-rnd()*23)
  return fill(d+'V1200H-1600Z',i?'#122829':'#233935',.88)
 })
 const shrine=fill('M-34 790V727Q0 673 34 727V790Z','#201e1a')+
  fill('M-23 782V731Q0 692 23 731V782Z','#b44c29')+fill('M-17 781V733Q0 709 17 733V781Z','#f3ac48')+
  path('M-26 782V736Q0 686 26 736V782M-47 784H47M-54 794H58','#d6ae6e',4)+
  fill('M-42 733Q-18 721 0 699Q12 717 43 733L34 737H-34Z','#28261f')+
  path('M-43 730Q-22 727 0 702Q20 725 44 730M0 694V704','#f4c078',2)+
  path('M-9 737V782M0 737V782M9 737V782M-18 747H18M-18 772H18','#633a26',2.4)+disk(0,751,68,'url(#bloom)',.46)
 const trunk=fill('M-254 821Q-92 776 -109 689C-147 562 -34 570 -62 450L19 373L81 462C76 539 46 555 109 651Q83 778 243 818Q96 810 34 825L-78 803Z','url(#heartwood)')+
 fill('M-64 437Q-34 595 -100 634L-93 756C-60 654 3 620 -10 531Q-19 458 36 386L-6 361Z','#765036')+
 fill('M12 492Q68 398 17 348Q139 459 14 612Q-9 658 -6 705Q-55 617 12 492Z','#473528')+
 fill('M-74 772Q-106 673 -29 599Q-64 699 -45 755Z','#201e1b')+
 seq(25,i=>{
   const f=i/24,t=-88+f*165
   return path('M'+(t*2.7)+' '+(816-rnd()*12)+'Q'+t+' 777 '+t+' '+(713+rnd()*32)+'C'+(t-56)+' 620 '+(t+61)+' 602 '+(t*.76)+' '+(426+rnd()*138),i%4?'#281f1c':'#d19759',1+rnd()*4,.46)
 })
 const roots=seq(18,i=>{
  const s=i%2?1:-1,r=110+rnd()*360,v=793+rnd()*64,x=35+rnd()*67
  const d='M'+x+' '+(662+rnd()*100)+'Q'+(x+10)+' '+(v-30)+' '+(r*.57)+' '+(v-17)+' T'+r+' '+v
  return g('transform="scale('+s+' 1)"',fill(d+'Q'+(r*.65)+' '+(v+15)+' '+(x-12)+' '+(v-27)+'Z',i%3?'#473529':'#322824')+path(d,'#b7834e',2.6,.72)+path(d+' l-50 10','#deb66d',1,.67))
 })
 // 木刻叶片和拴在树梢的还愿布条。
 function spray(x,y,a,s,palette){
  const leaf=(x,y,a,l,c)=>'<use href="#cam-leaf" '+at(x,y,'rotate('+a+') scale('+l+')')+' fill="'+c+'"/>'
  return g(at(x,y,'rotate('+a+') scale('+s+')'),path('M0 0Q15 -23 10 -62','#ac9360',1.8)+
    seq(7,t=>leaf(t<2?6:11,-11-t*7,(t%2?1:-1)*(65-t*6+rnd()*22),.57+rnd()*.68,palette[Math.floor(rnd()*palette.length)])))
 }
 function votive(x,y,l,s){
  return g(at(x,y,'scale('+s+')'),' <g class="tree-prayer" style="animation-delay:-'+rnd()*4+'s">'+path('M0 -14V'+l,'#dda35c',1.6)+
  g(at(0,l),fill('M-5 0H6L4 57L-2 47L-6 55Z','#b14026')+fill('M-4 0H-1V46L-4 51Z','#de6137')+disk(0,2,4,'#ffcb71')+path('M0 11V17M0 21V27M0 30V35','#f8c874',2))+'</g>')
 }
 const crown=limb(-23,574,12,310,90,68)+limb(18,427,-59,290,43,-35)+limb(33,401,12,204,36,49)+limb(-23,385,-152,255,37,-30)+limb(33,376,118,262,42,37)+
  seq(17,i=>spray(-64+rnd()*138,213+rnd()*126,rnd()*220-116,.63+rnd()*.51,['#476859','#2b584c','#62825c','#234636']))+
  votive(0,315,114,1.04)
 const rope=path('M-108 662Q-25 722 102 654','#432f22',13)+
  path('M-108 662Q-25 722 102 654','#cf9d5a',6,1,'stroke-dasharray="4 2"')+
  seq(7,i=>g(at(i*29-89,685-(i-3)**2*2.35,'rotate('+(i-3)*-6+')'),fill('M-5 0H6L4 29L-5 21Z',i%2?'#dca95e':'#c24624')))
 let canopy='',branches='',pendants='',tokens='',gates=''
 const bark=grove?lines.map((_,i)=>[(i<4?-1:1)*38,632-28*Math.min(i,7-i),92-12*Math.min(i,7-i)]):[[0,664,116],[-22,627,102],[21,609,94],[16,682,109]]
 for(let i=0;i<lines.length;i++){
  const pts=coords[i],hue=inks[i],sign=i<lines.length/2?-1:1
  const palette=[['#628672','#4b7764','#296058','#9ea970'],['#63866a','#8e9b60','#bba962','#537762'],['#3c7263','#719572','#38655d','#a99e57'],['#587e57','#9a9e54','#4e805e','#38634e']][i%4]
  const [x0,y0]=pts[0],[bx,by,r]=bark[i]
  let wood=limb(bx-sign*24,by+36,x0+sign*17,y0-85,r,-sign*58),growth='',mark=''
  for(let j=1;j<=groups[i].length;j++){
   const t=groups[i][j-1],prev=stems[i][j]??j-1
   // 每添一段朝代，就从末梢再续上去。
   if(!pts[j]){const [u,v]=pts[j-1];pts.push([u+(j%2?69:-69),v-119])}
   const [x,y]=pts[j],[u,v]=pts[prev]
   t.x=x;t.y=y
   const wid=[0,58,39,34,23,26,18,14][j]||16
   wood+=limb(u,v+12,x,y-28,wid,sign*(j%2?8:-11))
   const b=x+(x-u)*.13
   wood+=limb(x,y+3,b+34*sign,y-65,13)+limb(x,y+3,x-sign*38,y-53,10)
   const bright=t.live
   canopy+=g(at(x,y-38),
    seq(8,w=>disk((rnd()-.5)*140,(rnd()-.5)*58,24+rnd()*49,['#173e36','#1c4138','#295244','#274938'][w%4],.82))+
    seq(grove?9:16,n=>spray((rnd()-.5)*183,(rnd()-.5)*92,rnd()*240-120,.41+rnd()*.55,palette)))
   if(j===4||j===2||j===6)pendants+=votive(x+sign*44,y-24,j===4?99:43,.86)
   if(bright)growth+=path('M'+u+' '+v+'Q'+x+' '+(v-19)+' '+x+' '+y,hue,3,.83)+disk(x,y,87,'url(#bloom)',.64)+spray(x+5,y-20,34,1,['#ddb458','#fbde91'])
   mark+=g('data-tree="'+t.key+'" data-min="'+t.need+'" data-affinity="'+t.line+'" class="sky-node'+(bright?' lit':' vacant')+(t.placed?.legacy?' old-stamp':'')+'" role="button" aria-label="'+seatLabel(t)+'" '+(placedBack(t)?'tabindex="0" ':'')+at(x,y)+' style="color:'+hue+'"',
     '<rect class="sky-border" x="'+(grove?-47:-35)+'" y="-48" width="'+(grove?94:70)+'" height="96" rx="8" stroke="'+hue+'" stroke-width="2.6" fill="#0b201f"/>'+
     (bright?branchFace(t.placed):grove?grove.empty(t,hue):
      '<g class="empty-face">'+path('M-28 -27V-41H-14M14 -41H28V-27M-28 25V41H-14M14 41H28V25',hue,2)+
      path('M0 -26V0M-13 -13H13',hue,4,.85)+g(at(-24,10,'scale(.23)'),'<g fill="currentColor">'+symbol(t.line)+'</g>')+g(at(13,0),label(t.need,26,31,hue))+'</g>'))
  }
  const key=lines[i]
  gates+=g('data-line="'+key+'" class="sky-gate" role="button" aria-label="'+themes[i]+' · '+key+'" '+at(x0,y0)+' style="color:'+hue+'"',
   grove?grove.gate(i,hue):'<path class="gate-fill" d="M0 -52L43 -30V24L0 58L-43 24V-30Z" stroke="'+hue+'" stroke-width="3" fill="#172c2a"/>'+
   g(at(-22,-34,'scale(.44)'),' <g fill="currentColor">'+symbol(key)+'</g>')+ label(key,26,34,hue))
  branches+=wood+growth;tokens+=g('data-thread="'+key+'"',mark)
 }
 const lights=seq(124,n=>g(at(rnd()*1740-866,rnd()*803+28),'<g class="tree-glow" style="animation-delay:-'+rnd()*6+'s">'+disk(0,0,1.1+rnd()*1.8,'#ffe492')+'</g>'))
 const lower=Math.min(0,...nodes.map(n=>n.y-60))
 box.innerHTML=`<svg id="sky-pane" aria-label="古樟传艺">
  <defs>
   <linearGradient id="heartwood"><stop stop-color="#392b26"/><stop offset=".35" stop-color="#96613a"/><stop offset=".57" stop-color="#523722"/><stop offset="1" stop-color="#332620"/></linearGradient>
   <radialGradient id="bloom"><stop stop-color="#ffce6d" stop-opacity=".85"/><stop offset="1" stop-color="#ffc466" stop-opacity="0"/></radialGradient>
   <path id="cam-leaf" d="M0 0Q-13 -23 3 -40Q11 -21 0 0L1 -28Z"/>
  </defs>
  <svg width="100%" height="100%" viewBox="0 0 2048 900" preserveAspectRatio="none">${back+fog}</svg>
  <g id="sky-motion">${ground+canopy+trunk+crown+branches+roots+rope+pendants+lights}
  <g id="sky-origin" role="button" aria-label="归根">${shrine}</g>${tokens+gates}</g></svg>
 <div class="sky-caption"><div>古<br>樟</div><section><strong>智 慧 树</strong><small>空槽 ${nodes.filter(t=>!t.spent).length}　落印 ${nodes.filter(t=>t.spent).length}　拖技艺入槽</small></section></div>
 <aside id="sky-hint"></aside>
 <div id="sky-nav"><button data-zoom="out" aria-label="缩小树冠">−</button><button data-zoom="center">全图</button><button data-zoom="in" aria-label="放大树冠">＋</button></div>
 <button id="sky-close">返回古堡　×</button>`
 document.body.append(box);document.body.classList.add('skyopen')
 if(grove){box.classList.add('eight-branches');box.querySelector('.sky-caption small').textContent=grove.caption(nodes)}
 const dissolveOut=revealTree(box)
 const plane=box.querySelector('#sky-motion'),svg=box.querySelector('#sky-pane'),hint=box.querySelector('#sky-hint')
 let chosen=skills.find(a=>a.key===initial&&a.live)||skills.find(a=>a.covered)||skills.find(a=>a.live&&!a.spent&&!a.away)||null
 let selected=nodes.find(s=>s.key===chosen?.seat)||nodes.find(s=>chosen&&!seatError(skills,chosen.key,s.key))||nodes[0],x,y,z,base,pan,held
 const pointers=new Map(),memoryBySkill=new Map()
 const belongs=(a,line)=>grove?[...line].some(k=>a.line.includes(k)):a.line===line
 let staged,flipButton,markedSlot
 function placedBack(v){return v.placed?.covered}
 function seatLabel(v){
  if(placedBack(v))return v.title+' · 点击揭晓属性'
  if(v.placed?.reward)return v.title+' · 已获得属性「'+v.placed.reward+'」'
  return (v.placed?v.title:v.line+'系空槽')+'，'+v.status
 }
 function branchFace(a){
  if(a.covered){
   // 双线回纹边、樟叶和树根，所有待揭属性共用同一牌背。
   return '<g class="tree-face face-down">'+
    '<rect x="-32" y="-45" width="64" height="90" rx="5" fill="#122629" stroke="#f6ce7b" stroke-width="2"/>'+
    path('M-26 -21V-31H-18V-39H18V-31H26V-21M-26 21V31H-18V39H18V31H26V21M0 -34L26 0L0 34L-26 0Z','#ad8149',1.8)+
    '<circle r="19" fill="#1c3936" stroke="#efc673" stroke-width="2"/>'+
    path('M0 13V-5M-8 12Q0 3 8 12M0 5L-9 -4M0 5L9 -4','#f2ca7b',1.9)+
    fill('M0 -3Q-9 -9 0 -16Q9 -9 0 -3M-4 1Q-14 3 -13 -8Q-4 -9 -4 1M4 1Q14 3 13 -8Q4 -9 4 1','#f2d394')+
    disk(0,-29,2.4,'#ffe9a8')+disk(0,29,2.4,'#ffe9a8')+'</g>'
  }
  if(a.reward)return '<g class="tree-face face-up">'+
    host.attributeArt(a.reward,grove?.seats.find(s=>s.key===a.seat)?.need).replace('<svg ','<svg x="-28" y="-44" width="56" height="72" ')+
    label(grove?nameOfAttr(a.reward):a.reward,16,43,'#ffecbf')+'</g>'
  return skillFace(a)+g(at(31,-39,'rotate(7)'),fill('M-14 -14H14V14H-14Z','#b03c22')+label('印',20,7,'#fff0c1'))
 }
 function skillFace(a){
  return host.skillArt?.(a.key).replace('<svg ','<svg x="-33" y="-44" width="66" height="88" ')||
   nameBreak(a.title).map((w,j)=>label(w,15,j*20-4,'#ffe9bd')).join('')
 }
 function pulseCards(v){
  for(const el of document.querySelectorAll('#dock [data-id]')){
   el.classList.toggle('fits-here',!!v&&!seatError(skills,host.cardKey(el.dataset.id),v.key))
  }
 }
 // 点槽保留选牌提示，拖放成功才把牌摆上树。
 function guide(slot=null,bySkill=false){
  markedSlot=slot
  box.classList.toggle('guiding',bySkill)
  if(slot)host.openSkills?.()
  pulseCards(slot)
  if(slot)document.querySelector('#dock .thing.fits-here')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function stage(v,a,side){
  box.querySelectorAll('[data-side].selected-side').forEach(el=>el.classList.remove('selected-side'))
  document.querySelector('#dock .tree-staged')?.classList.remove('tree-staged')
  flipButton?.remove();flipButton=null;staged=null
  box.querySelector('.staged')?.remove()
  if(v&&a&&!seatError(skills,a.key,v.key)){
   box.querySelector('[data-tree="'+v.key+'"]').insertAdjacentHTML('beforeend','<g class="staged">'+skillFace(a)+'</g>')
   if(host.cover){
    staged={v,a,side}
    document.querySelector('#dock [data-id="'+a.key+'"]')?.classList.add('tree-staged')
    flipButton=document.createElement('button')
    flipButton.id='sky-flip';flipButton.dataset.skill=a.key;flipButton.textContent='翻牌'
    flipButton.title='落印后，这门技艺不能再次入树'
    flipButton.onclick=()=>turn(v,a,false)
    box.append(flipButton);positionFlip()
    show(v)
   }
  }
 }
 function positionFlip(){
  if(!staged)return
  const {v}=staged
  flipButton.style.left=Math.max(32,Math.min(innerWidth-32,x+v.x*z))+'px'
  flipButton.style.top=y+(v.y+48)*z+4+'px'
  flipButton.style.width=Math.max(54,Math.min(96,70*z))+'px'
 }
 function returnCard(node,id,claimed){
  const item=document.querySelector('#dock .thing[data-id="'+id+'"]')
  if(!item)return
  item.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const end=item.querySelector('svg').getBoundingClientRect(),from=node.querySelector('.sky-border').getBoundingClientRect()
  const ghost=document.createElement('div')
  ghost.className='tree-return';ghost.innerHTML=host.skillArt(id)
  ghost.style.cssText='left:'+end.left+'px;top:'+end.top+'px;width:'+end.width+'px;height:'+end.height+'px'
  document.body.append(ghost)
  const dx=from.x+from.width/2-end.x-end.width/2,dy=from.y+from.height/2-end.y-end.height/2
  const flight=ghost.animate([
   {transform:'translate('+dx+'px,'+dy+'px) scale(1.05)',opacity:0},
   {transform:'translate('+dx+'px,'+(dy-14)+'px) scale(1.25) rotate(-5deg)',opacity:1,offset:.21},
   {transform:'none',opacity:1}
  ],{duration:540,delay:claimed?300:60,easing:'cubic-bezier(.36,.1,.22,1)',fill:'both'})
  flight.onfinish=flight.oncancel=()=>ghost.remove()
  item.animate([{opacity:.18},{opacity:1,filter:'drop-shadow(0 0 8px #f7d981)'},{opacity:1}],{duration:430,delay:claimed?760:510,fill:'backwards'})
 }
 function turn(v,a,claim){
  if(claim?!a.covered:staged?.v!==v||staged.a!==a)return
  const id=claim?host.reveal(a.key,v.key):host.cover(a.key,v.key,staged?.side)
  if(!id)return
  const node=box.querySelector('[data-tree="'+v.key+'"]')
  const old=node.querySelector('.tree-face,.staged')
  const previous=old?.innerHTML
  stage()
  Object.assign(a,host.tree().find(t=>t.key===a.key))
  Object.assign(v,{placed:a,live:true,spent:true,title:a.title,status:'已落印'})
  node.classList.remove('vacant');node.classList.add('lit')
  node.setAttribute('aria-label',seatLabel(v))
  if(a.covered)node.setAttribute('tabindex','0');else node.removeAttribute('tabindex')
  node.querySelectorAll('g').forEach(el=>el.remove())
  node.insertAdjacentHTML('beforeend',branchFace(a))
  const count=nodes.filter(t=>t.placed).length
  box.querySelector('.sky-caption small').textContent=grove?grove.caption(nodes):'空槽 '+(nodes.length-count)+'　落印 '+count+'　拖技艺入槽'
  chosen=a;show(v);pulseCards(null)
  if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   node.insertAdjacentHTML('beforeend','<g class="turn-old">'+previous+'</g>')
   const front=node.querySelector('.turn-old'),back=node.querySelector('.tree-face')
   const fold=front.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:160,easing:'ease-in',fill:'forwards'})
   fold.onfinish=()=>front.remove()
   back.animate([{transform:'scaleX(0)'},{transform:'scaleX(1.14)'},{transform:'scaleX(1)'}],{delay:160,duration:270,easing:'ease-out',fill:'backwards'})
  }
  returnCard(node,id,claim)
 }
 const draw=()=>{plane.setAttribute('transform','translate('+x+' '+y+') scale('+z+')');positionFlip()}
 function skyBounds(){
  const rack=document.getElementById('dock'),w=innerWidth,small=grove&&w<=720
  const portrait=small&&innerHeight>=w
  const top=portrait?Math.min(258,Math.floor(innerHeight*.3)):small?80:90
  const bottom=Math.min(innerHeight*.42,rack?.offsetHeight||120)
  const right=portrait||!grove&&w<720?w:hint.getBoundingClientRect().left
  return {top,right,h:Math.max(108,innerHeight-top-bottom)}
 }
 function fit(){
  const {top,right,h}=skyBounds()
  x=right*.497
  z=base=Math.max(grove ? .062 : .2,Math.min(right/(grove?1630:1517),(h+(grove?0:20))/(850-lower)))
  y=top+(h-(832+lower)*z)/2
  draw()
 }
 function nearSeat(v){
  if(!grove||z>=.25)return
  const {top,right,h}=skyBounds()
  z=.5
  x=right*.5-v.x*z
  y=top+h*.44-v.y*z
  draw()
 }
 function zoom(f,a=x,b=y){
  const old=z
  z=Math.min(Math.max(2.6,base*4),Math.max(base*.48,z*f))
  x=a-(a-x)*z/old;y=b-(b-y)*z/old
  // 预放后缩放要让牌和翻牌钮一起留在视野里。
  if(grove&&staged){
   const {v}=staged,{right,top,h}=skyBounds()
   const pad=Math.max(36,50*z)
   x=Math.max(pad,Math.min(right-pad,x+v.x*z))-v.x*z
   y=Math.max(top+48*z,Math.min(top+h-48*z-34,y+v.y*z))-v.y*z
  }
  draw()
 }

 function track(k){box.querySelectorAll('[data-thread]').forEach(g=>g.classList.toggle('dim',!!k&&!belongs({line:g.dataset.thread},k)))}
 function show(v,preview=false,side){
   if(!v)return
   if(grove&&staged?.v===v)side=staged.side
   const idx=lines.indexOf(v.line)
   if(!preview){
    if(selected!==v)stage()
    selected=v
   }
   const owned=skills.filter(a=>belongs(a,v.line)&&a.live)
   const fit=a=>!seatError(skills,a.key,v.key)
   const choice=v.placed||chosen
   const error=choice?seatError(skills,choice.key,v.key):''
   const why=grove?grove.hint(v,choice,side,staged?.v===v,error):staged?.v===v?'点槽下的「翻牌」盖印，技艺将回到抽屉。':choice&&!v.placed?error||choice.hint:choice?choice.hint:'从抽屉拖入一张未落印的同系技艺。'
   const ready=owned.filter(fit)
   const first=grove?(ready.length?ready.length+' 门':''):ready.map(a=>a.title).join('、')
   box.querySelectorAll('[data-tree]').forEach(g=>{
    g.classList.toggle('picked',g.dataset.tree===v.key)
    g.classList.toggle('valid',!!chosen&&!seatError(skills,chosen.key,g.dataset.tree))
   })
   hint.style.setProperty('--tone',inks[idx])
   const label=v.placed?v.title:v.line+' · '+v.need+' 级'
   const candidates=skills.filter(a=>belongs(a,v.line)&&(!grove||a.known))
   const valid=new Set(ready)
   if(grove)candidates.sort((a,b)=>Number(valid.has(b))-Number(valid.has(a))||Number(b.live)-Number(a.live))
   const list=candidates.map(a=>{
    const dim=!a.live||grove&&!v.placed&&!valid.has(a)
    return '<button data-candidate="'+a.key+'" class="'+(a.key===choice?.key?'inked':'')+(dim?' unknown':'')+'">'+a.title+(a.live?' '+a.lv+(a.spent?' 印':''):'')+'</button>'
   }).join('')
   const memoryOptions=!v.placed&&!error&&choice?.choices?.length&&choice.stock?.length?'<select id="branch-memory" aria-label="落印消耗的回忆">'+choice.stock.map(t=>'<option value="'+t.id+'">'+t.title+'</option>').join('')+'</select>':''
   const actions=!v.placed&&choice&&!error?(choice.choices||[]).map((w,j)=>'<button data-branch="'+j+'">'+w+'</button>').join(''):''
   const title=grove?(placedBack(v)?'待揭晓':v.placed?.reward?nameOfAttr(v.placed.reward):themes[idx]+' · '+v.need+' 级'):v.placed?.reward?'属性 · '+v.placed.reward:placedBack(v)?'待揭晓':label
   const icon=grove?markInk[side||v.placed?.reward||v.line[0]]:v.placed?.reward?host.attributeArt(v.placed.reward):'<svg viewBox="0 0 100 100" fill="currentColor">'+symbol(v.line)+'</svg>'
   hint.innerHTML='<header>'+icon+'<div><h2>'+title+'</h2><small>'+(grove?v.line:themes[idx])+' · '+(v.placed?'已落印 · '+v.placed.lv+' 级':staged?.v===v?'待翻牌':'最低等级 · 空槽')+'</small></div></header>'+
   (grove&&!placedBack(v)?grove.face(v,choice,side,staged):'')+(choice?'<h3>'+choice.title+'　'+choice.line+' '+choice.lv+' 级'+(choice.spent&&!v.placed?' · 已落印':'')+'</h3>':'')+
   '<p class="'+(error&&!v.placed?'seat-error':'')+'">'+why+'</p>'+
   '<section>'+memoryOptions+actions+(choice&&host.train?'<button data-train>查看技艺</button>':'')+'</section>'+
   '<div class="twig-index"><small>'+(v.placed?'同枝技艺':first?'可放 · '+first:'暂无合适技艺')+'</small><div>'+list+'</div></div>'+
   '<footer>槽底数字为最低等级。每门技艺只能落印一次。'+(host.cover?'翻牌不耗回忆。':'')+'</footer>'
   const memory=hint.querySelector('#branch-memory')
   if(memory){
    if(memoryBySkill.has(choice.key))memory.value=memoryBySkill.get(choice.key)
    memory.onchange=()=>memoryBySkill.set(choice.key,memory.value)
   }
   hint.querySelectorAll('[data-branch]').forEach(b=>b.onclick=()=>{
    const fail=seatError(host.tree(),choice.key,v.key)
    if(fail)return notify(fail)
    if(host.branch(choice.key,+b.dataset.branch,v.key,hint.querySelector('#branch-memory')?.value))done(choice.key)
   })
   const train=hint.querySelector('[data-train]')
   if(train)train.onclick=()=>{done(choice.key);host.train(choice.key)}
   hint.querySelectorAll('[data-candidate]').forEach(b=>b.onclick=()=>{
    const a=skills.find(q=>q.key===b.dataset.candidate)
    if(!a.live){
      hint.querySelector('p').textContent=a.hint
      hint.querySelector('section').innerHTML=host.source&&a.known?'<button data-source>查看书卷</button>':''
      const src=hint.querySelector('[data-source]')
      if(src&&a.page)src.textContent='查看心得'
      if(src)src.onclick=()=>{done(a.key);host.source(a.key)}
      return
    }
    if(grove)host.openSkills?.()
    choose(a)
    if(grove){
     const card=document.querySelector('#dock [data-id="'+a.key+'"]')
     card?.scrollIntoView({block:'nearest',inline:'nearest'})
     card?.classList.add('fits-here')
     hint.scrollTop=0
    }
   })
 }
 function choose(a){
  guide(null,true)
  stage()
  chosen=a
  const v=nodes.find(t=>t.key===a.seat)||(!seatError(skills,a.key,selected.key)?selected:null)||
    nodes.find(t=>!seatError(skills,a.key,t.key))||nodes.find(t=>belongs(a,t.line)&&!t.placed)||nodes.find(t=>belongs(a,t.line))
  show(v);track(a.line)
 }
 function gate(k){
   chosen=skills.find(a=>belongs(a,k)&&a.live&&!a.spent)||null
   const row=groups[lines.indexOf(k)]
   show(row.find(t=>!t.placed)||row[0]);track(k)
 }
 const cardFrom=el=>el?.closest?.('#dock [data-id]')
 function down(e){
   if(e.button!==0)return
   const card=cardFrom(e.target)
   if(card){
     e.stopImmediatePropagation();e.preventDefault()
     const key=host.cardKey(card.dataset.id),v=skills.find(v=>v.key===key)
     if(!v||!v.live){notify('在「技艺」页选一张已学的牌。');return}
     if(v.away){notify('技艺随队外出，归来后可用。');return}
     choose(v)
     if(v.spent||v.seat){notify('「'+v.title+'」已落印，不能再入树。');return}
     held={v,id:e.pointerId,x:e.clientX,y:e.clientY}
     return
   }
   if(!svg.contains(e.target))return
   if(grove&&staged&&e.target.closest('[data-tree]')?.dataset.tree===staged.v.key){
    held={v:staged.a,id:e.pointerId,x:e.clientX,y:e.clientY,fromSeat:true}
    e.preventDefault();e.stopImmediatePropagation();return
   }
   e.preventDefault();e.stopImmediatePropagation()
   pointers.set(e.pointerId,[e.clientX,e.clientY]);svg.setPointerCapture(e.pointerId)
   pan={x:e.clientX,y:e.clientY,ox:x,oy:y,target:e.target.closest('[data-tree],[data-line],#sky-origin')}
   if(pointers.size===2){pan.moved=true;pan.dist=dist()}
 }
 function dist(){const [a,b]=Array.from(pointers.values());return Math.hypot(a[0]-b[0],a[1]-b[1])||1}
 function mv(e){
  if(held&&held.id===e.pointerId){
   e.stopImmediatePropagation()
   if(!held.ghost&&Math.hypot(held.x-e.clientX,held.y-e.clientY)>5){
    const g=document.createElement('div');g.className='sky-ghost';g.innerHTML=host.skillArt?.(held.v.key)||held.v.title
    box.classList.add('carrying')
    box.classList.remove('guiding')
    stage()
    document.body.append(g);held.ghost=g
   }
   if(held.ghost){
    held.ghost.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px'
    const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tree]')
    if(grove){
     const n=nodes.find(t=>t.key===slot?.dataset.tree)
     const side=n&&grove.preview(n,held.v,slot,e.clientX)
     if(slot!==held.over||side!==held.side){
      box.querySelectorAll('.selected-side').forEach(el=>el.classList.remove('selected-side'))
      if(n&&side&&!seatError(skills,held.v.key,n.key))slot.querySelector('[data-side="'+side+'"]')?.classList.add('selected-side')
      if(n)show(n,true,side)
      held.side=side
     }
    }
    if(slot!==held.over){
     held.over?.classList.remove('over')
     slot?.classList.add('over')
     held.over=slot
    }
   }
   return
  }
  if(!pan||!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size>1){let d=dist();zoom(d/pan.dist,e.clientX,e.clientY);pan.dist=d;pan.moved=true;return}
  if(Math.hypot(e.clientX-pan.x,e.clientY-pan.y)>4)pan.moved=true
  if(pan.moved){x=pan.ox+e.clientX-pan.x;y=pan.oy+e.clientY-pan.y;draw()}
 }
 function up(e){
  const abort=e.type==='pointercancel'
  if(held&&held.id===e.pointerId){
   e.stopImmediatePropagation()
   const {v,ghost,over}=held;held=null;ghost?.remove()
   box.classList.remove('carrying');over?.classList.remove('over');over?.querySelector('.selected-side')?.classList.remove('selected-side')
   if(abort)return
   if(!ghost){choose(v);return}
   const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tree]')
   const target=nodes.find(s=>s.key===el?.dataset.tree)
   const fail=seatError(skills,v.key,target?.key)
   if(fail&&target)notify(fail)
   if(target){show(target);track(target.line);if(!fail)stage(target,v,grove?.preview(target,v,el,e.clientX))}
   else show(selected)
   return
  }
  if(!pointers.has(e.pointerId))return
  pointers.delete(e.pointerId)
  if(pointers.size) {const [px,py]=pointers.values().next().value;pan={x:px,y:py,ox:x,oy:y,moved:true};return}
  const action=pan;pan=null
  if(abort||!action||action.moved)return
  const t=action.target
  if(t?.dataset.tree){
   const v=nodes.find(n=>n.key===t.dataset.tree)
   const empty=host.cover&&!v.placed&&staged?.v!==v
   guide(empty?v:null)
   if(placedBack(v)){turn(v,v.placed,true);return}
   if(empty){chosen=null;nearSeat(v)}
   show(v);track(v.line)
  }else{
   guide()
   if(t?.dataset.line)gate(t.dataset.line)
   else{if(t?.id==='sky-origin')fit();show(selected);track(null)}
  }
 }
 svg.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0017),e.clientX,e.clientY)}
 svg.onkeydown=e=>{
  if(e.key!=='Enter'||e.repeat)return
  const v=nodes.find(n=>n.key===e.target.dataset.tree)
  if(v&&placedBack(v))turn(v,v.placed,true)
 }
 svg.onpointerover=e=>{
  if(pan||held||e.pointerType==='touch')return
  const el=e.target.closest('[data-tree],[data-line]')
  if(!el||el.contains(e.relatedTarget))return
  const {tree,line}=el.dataset
  if(tree){const v=nodes.find(n=>n.key===tree);pulseCards(v);if(!staged){show(v,true);track(v.line)}}
  if(line)track(line)
 }
 svg.onpointerout=e=>{
  const el=e.target.closest('[data-tree],[data-line]')
  if(el&&!el.contains(e.relatedTarget)){pulseCards(markedSlot);if(!pan&&!held){show(selected);track(markedSlot?.line)}}
 }
 box.querySelector('#sky-close').onclick=()=>done(selected.key)
 box.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>b.dataset.zoom==='center'?fit():zoom(b.dataset.zoom==='in'?1.32:1/1.32,innerWidth*.42,innerHeight*.45))
 fit();show(selected)
 let lastHeight=document.getElementById('dock')?.offsetHeight
 const watcher=grove&&new ResizeObserver(([entry])=>{
  if(Math.abs(entry.contentRect.height-lastHeight)>1&&!held&&!pan)fit()
  lastHeight=entry.contentRect.height
 })
 if(watcher)watcher.observe(document.getElementById('dock'))
 const handlers={pointerdown:down,pointermove:mv,pointerup:up,pointercancel:up,resize:fit}
 for(const [k,v] of Object.entries(handlers))window.addEventListener(k,v,true)
 const hide=()=>{
  document.querySelector('#dock .tree-staged')?.classList.remove('tree-staged')
  if(watcher)watcher.disconnect()
  pulseCards(null);held?.ghost?.remove()
  for(const [k,v] of Object.entries(handlers))window.removeEventListener(k,v,true)
  box.inert=true
  box.classList.add('tree-leaving')
  document.body.classList.replace('skyopen','sky-leaving')
  retireTree=dissolveOut(()=>{
   box.remove();document.body.classList.remove('sky-leaving');retireTree=null
  })
 }
 hide.refresh=()=>{
  const updated=host.tree()
  if(updated.some((v,i)=>v.seat!==skills[i].seat))return true
  updated.forEach((v,i)=>Object.assign(skills[i],v))
  if(staged&&seatError(skills,staged.a.key,staged.v.key))stage()
  if(markedSlot)pulseCards(markedSlot)
  show(selected)
  return false
 }
 return hide
}

 const $=id=>document.getElementById('cs-'+id),day=1440, seasons=['春','夏','秋','冬'],hours='卯辰巳午未申酉戌亥子丑寅'
 const art=(path)=>'<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
 const tree=art('M16 28V12M16 21L6 13M16 18L25 10M16 24L24 20M10 28H22M16 12Q10 7 16 2Q22 7 16 12ZM9 15Q1 15 3 8Q10 8 9 15ZM22 13Q20 5 29 5Q30 12 22 13ZM21 22Q22 16 29 18Q27 24 21 22ZM11 25Q4 27 3 20Q11 19 11 25Z')
 const tune=art('M4 8H12M18 8H28M4 16H19M25 16H28M4 24H8M14 24H28M12 8l3-3 3 3-3 3ZM19 16l3-3 3 3-3 3ZM8 24l3-3 3 3-3 3Z')
 const mat={'食材':['米','茶叶','茶饼','桂花','溪螺'],'木材':['木料','竹节','松木'],'金属':['铜片','铜料','铁片'],'石料':['青石','石片','矿石'],'颜料':['朱砂','墨水'],'纸张':['牛皮纸','竹纸'],'丝线':['线轴','蜡绳'],'香料':['松脂'],'拓片':['残拓']}
 function type(name){return Object.keys(mat).find(k=>mat[k].includes(name))||'杂料'}
 const pad=n=>String(n).padStart(2,'0')
 const dateOf=t=>Math.floor(t/day)
 const fresh=(d=1)=>({t:(d-1)*day,season:0,first:d-1,span:6,seconds:144,speed:1,paused:false,night:true,chime:true,job:null})
 function install(host){
  const c=Object.assign(fresh(host.day||1),host.data||{})
  const root=document.createElement('div')
  root.id='cs-root'
  root.classList.toggle('live-clock',!!host.livePanels)
  root.innerHTML=`<div id="cs-dusk"></div>
  <div id="cs-top">
    <button id="cs-wisdom" class="cs-medal" title="智慧树 · T" aria-label="智慧树">${tree}</button>
    <div class="cs-middle">
     <button id="cs-dial" aria-label="查看时间与回忆期限" title="时历 · 查看期限与等候">
     <span id="cs-date"></span><span id="cs-hour"></span>
     <svg viewBox="0 0 208 32" class="cs-sky">
      <path d="M7 25Q53 -9 104 18T201 25" stroke="#719487" stroke-width="1" fill="none" opacity=".65"/>
      <path d="M7 25Q104 -13 201 25" stroke="#ab9267" stroke-dasharray="2 3" fill="none"/>
      <path id="cs-fill" d="M7 25Q104 -13 201 25" pathLength="100" stroke="#f4d395" fill="none" stroke-width="1.45"/>
      ${Array.from({length:13},(_,i)=>'<circle cx="'+(7+i*194/12)+'" cy="'+(25-76*(i/12)*(1-i/12))+'" r="'+(i%3?1.25:2.1)+'" fill="#dcc18b"/>').join('')}
      <g id="cs-star"><circle r="8" fill="#ffe2a6" opacity=".23"/><circle r="5" fill="#ffda86"/><circle id="cs-moon" r="4.3" cx="2.4" cy="-1.8" fill="#183133"/></g>
     </svg></button>
     <div id="cs-speeds"><button data-rate="1" title="常速 · 1">1×</button><button id="cs-pause" aria-label="暂停" title="暂停或继续 · 空格">Ⅱ</button><button data-rate="4" title="快进 · 4">4×</button><button data-rate="12" title="飞逝 · 6">12×</button></div>
    </div>
    <button id="cs-menu" class="cs-medal" title="设置" aria-label="设置">${tune}</button>
  </div>
  <button id="cs-job" hidden aria-label="查看进行中的事务"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" stroke="#657464"/><circle id="cs-ring" cx="27" cy="27" r="23" stroke="#f4cc77" stroke-linecap="round" pathLength="100"/></svg><b id="cs-left"></b><span id="cs-task"></span></button>
  <div id="cs-toast" role="status" hidden></div>
  <div id="cs-cover" hidden><section id="cs-panel" role="dialog" aria-modal="true" aria-labelledby="cs-title"><div class="cs-heading"><h2 id="cs-title"></h2><button id="cs-x" aria-label="返回">×</button></div><div id="cs-body"></div></section></div>`
  document.body.append(root)
  if(host.livePanels){
   $('x').insertAdjacentHTML('beforebegin','<button id="cs-panel-pause"></button>')
   $('panel-pause').onclick=()=>rate(0)
  }
  let panel='',last=performance.now(),stamp='',toastTimer,focus,treePick,saveAt=0,ctx
  function notify(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3600)}
  function atDay(){return dateOf(c.t)}
  function remain(long){return (long?c.first+c.span:atDay()+1)*day-c.t}
  function duration(n){const mins=Math.max(0,Math.ceil(n));return (mins>=day?Math.floor(mins/day)+' 天 ':'')+(mins%day>=60?Math.floor(mins%day/60)+' 时 ':'')+(mins%60||mins<60?mins%60+' 分':'')}
  function life(long){return (long?'换季':'明晨')+'淡去，尚余 '+duration(remain(long))}
  function alarm(){if(!c.chime)return;try{ctx??=new AudioContext();ctx.resume();[523,784].forEach((v,i)=>{let osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.14;osc.type='sine';osc.frequency.value=v;osc.connect(gain);gain.connect(ctx.destination);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.054,t+.018);gain.gain.exponentialRampToValueAtTime(.0001,t+.8);osc.start(t);osc.stop(t+.9)})}catch{}}
  function busy(){return !!c.job}
  function hold(){return c.paused||(!host.livePanels&&!!panel)||document.hidden||!!host.hold?.()}
  function persist(){host.store?.(c)}
  function begin(job){
   if(busy()){notify('正在'+c.job.label+'，请先做完手上的事。');return false}
   if(!job.minutes||job.minutes<1)return false
   c.job={...job,start:c.t,end:c.t+job.minutes};stamp='';render();persist()
   if(c.paused)notify('时间暂停中。按空格或选择倍速继续。')
   return true
  }
  function advance(amount){
   if(!Number.isFinite(amount)||amount<=0)return
   const dest=c.t+amount
   const ash=[]
   let lost=0,seasonChanged=false,days=0,finished=false
   while(c.t<dest){
    const boundary=(atDay()+1)*day
    // 分段推进和整段相加可能相差极小的小数，抵达卯时或截止点时取精确值。
    const next=Math.min(boundary,c.job?.end??Infinity)
    const before=c.t
    c.t=next-dest<1e-8?next:dest
    host.passTime?.(before,c.t)
    if(c.t===boundary){
     c.speed=1
     days++;const season=atDay()>=c.first+c.span
     if(season){c.season=(c.season+1)%4;c.first=atDay();seasonChanged=true}
     lost+=host.dawn(season,c.job,atDay()+1,ash)||0
    }
    if(c.job&&c.t>=c.job.end){
     const job=c.job;c.job=null;stamp=''
     finished=true
     if(panel==='task')close()
     const result=host.finish(job,ash)
     if(result)notify(result)
     alarm();persist()
    }
   }
   if(ash.length)sunriseFx(ash)
   if(days){persist();notify((seasonChanged?'已入'+seasons[c.season]+' · ':'')+'第 '+(atDay()+1)+' 天，卯时已至'+(lost?' · '+lost+' 段回忆淡去':''))}
   if(host.livePanels&&(days||finished)){
    if(panel==='calendar')calendar()
    if(panel==='settings'&&days)settings()
    if(hideSky?.refresh()){close();wisdom()}
   }
   render()
  }
  function render(){
    const t=Math.floor(c.t%day),h=(6+Math.floor(t/60))%24
    const code=[atDay(),t,panel,c.speed,hold(),c.season,c.first,c.seconds,c.span,c.night,c.job?.end].join('_')
    if(stamp===code)return
    stamp=code
    $('date').textContent=seasons[c.season]+' · 第'+(atDay()-c.first+1)+'日'
    $('dial').title='入楼第 '+(atDay()+1)+' 天 · 时历与记事'
    $('hour').textContent=hours[Math.floor(t/120)]+'时　'+pad(h)+':'+pad(t%60)
    const p=t/day
    $('star').setAttribute('transform','translate('+(7+194*p)+' '+(25-76*p*(1-p))+')')
    $('moon').style.opacity=t>=720?'1':'0'
    $('fill').setAttribute('stroke-dasharray',p*100+' 100')
    $('dusk').style.opacity=c.night?Math.min(.34,Math.max(0,Math.sin((p-.45)*2*Math.PI)*.38)):0
    $('pause').textContent=hold()?'▶':'Ⅱ'
    $('pause').setAttribute('aria-label',c.paused?'继续':'暂停')
    if(host.livePanels&&panel){
     $('panel-pause').textContent=pad(h)+':'+pad(t%60)+(c.paused?'　▶ 继续':'　Ⅱ 暂停')
     if(panel==='calendar'){
      $('short').textContent=life(false)
      $('long').textContent=life(true)
     }
    }
    root.querySelectorAll('[data-rate]').forEach(el=>el.setAttribute('aria-pressed',!c.paused&&Number(el.dataset.rate)===c.speed))
    $('job').hidden=!c.job
    if(c.job){
      const frac=Math.max(0,(c.job.end-c.t)/c.job.minutes),left=Math.ceil((c.job.end-c.t)*c.seconds/day/c.speed)
      $('ring').setAttribute('stroke-dasharray',(frac*100)+' 100')
      $('left').textContent=hold()?'Ⅱ':left+'s'
      $('task').textContent=c.job.label
      $('job').title=c.job.label+' · 剩余 '+duration(c.job.end-c.t)+' · 点击查看'
      if(panel==='task')$('remaining').textContent=duration(c.job.end-c.t)
    }
    host.tick?.(c)
  }
  function rate(n){if(panel&&!host.livePanels)return;if(n){c.speed=n;c.paused=false}else c.paused=!c.paused;last=performance.now();render();persist()}
  function pulse(){const now=performance.now(),dt=Math.max(0,Math.min(1,(now-last)/1000));last=now
    if(!hold()){advance(dt*day/c.seconds*c.speed);if((saveAt+=dt)>5){saveAt=0;persist()}}else render()
  }
  function close(){if(hideSky){const fn=hideSky;hideSky=null;fn()}panel='';$('cover').hidden=true;last=performance.now();render();focus?.focus?.({preventScroll:true})}
  function open(which,title,body){
   if(hideSky)close()
   if(!panel)focus=document.activeElement
   panel=which;$('cover').hidden=false;$('title').textContent=title
   $('panel').dataset.sheet=which;$('body').innerHTML=body;$('body').scrollTop=0;$('x').focus({preventScroll:true});render()
  }
  function calendar(){
   const list=host.memories(),short=list.filter(m=>!m.long),long=list.filter(m=>m.long)
   const names=arr=>arr.map(m=>m.name).join('、')||'暂无'
   open('calendar','时历 · '+seasons[c.season]+'季第 '+(atDay()-c.first+1)+' 日',
    '<p>卯时换日，一季 '+c.span+' 天。此刻是入楼第 '+(atDay()+1)+' 天。</p>'+
    '<h3>一日 · <span id="cs-short">'+life(false)+'</span></h3><p>'+names(short)+'</p><h3>一季 · <span id="cs-long">'+life(true)+'</span></h3><p>'+names(long)+'</p>'+
    (host.fatigue?.().length?'<h3>明晨恢复</h3><p>'+host.fatigue().join('、')+'</p>':'')+
    (host.journal?.()||'')+
    '<div class="cs-note">等候会推进手上的事。卯时旧牌化灰，疲劳属性恢复。已开始研习的用料保留到结算。</div>'+
    '<div class="cs-buttons"><button id="cs-next">等到明晨</button><button id="cs-season">等到换季</button></div>')
   for(const name of ['next','season'])$(name).onclick=()=>{const skip=remain(name==='season');close();advance(skip)}
  }
  function jobPanel(){
    if(!c.job)return
    open('task','正在'+c.job.label,'<p>尚余 <span id="cs-remaining">'+duration(c.job.end-c.t)+'</span>。</p><p>'+(host.jobDetail?.(c.job)||'中止可收回未用的材料。')+'</p><div class="cs-buttons"><button id="cs-stop">中止事务</button><button id="cs-back">返回</button></div>')
    $('stop').onclick=()=>{const j=c.job;c.job=null;close();host.cancel(j);persist();render();notify('事务已中止，未到期的投入已归还。')}
    $('back').onclick=close
  }
  let hideSky
  function wisdom(prefer){
   if(hideSky){close();return}
   if(panel)close()
   panel='wisdom';render()
   hideSky=wisdomTree(host,k=>{treePick=k;close()},prefer||treePick,notify)
  }
  function settings(){
   const key='changshenglou-clock-'+host.key
   let data;try{data=JSON.parse(localStorage.getItem(key))}catch{}
   const option=(id,title,choices,val)=>'<label>'+title+'<select id="cs-'+id+'">'+choices.map(([v,t])=>'<option value="'+v+'" '+(val===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
   open('settings','设置 · 时序与存档',
    option('length','一日时长',[[72,'72 秒'],[144,'144 秒'],[288,'288 秒']],c.seconds)+
    option('span','每季天数',[3,6,9,12].filter(d=>d>atDay()-c.first).map(d=>[d,d+' 天']),c.span)+
    '<label>昼夜明暗<input id="cs-shade" type="checkbox" '+(c.night?'checked':'')+'></label><label>完成提示音<input id="cs-audio" type="checkbox" '+(c.chime?'checked':'')+'></label>'+
    '<div class="cs-note">空格暂停或继续。每天卯时自动回到 1×。点日期可查看回忆期限。'+(host.livePanels?'打开操作窗时照常计时。':'打开本页和智慧树时停表。')+'</div>'+
    '<div class="cs-buttons"><button id="cs-write">保存进度</button><button id="cs-read" '+(!data?'disabled':'')+'>读取进度</button><button id="cs-defaults">恢复默认设置</button></div><p id="cs-saved">'+(data?'上次保存　'+data.title:'尚未手动保存。')+'</p>')
   $('length').onchange=e=>{c.seconds=+e.target.value;persist()}
   $('span').onchange=e=>{c.span=+e.target.value;persist()}
   $('shade').onchange=e=>{c.night=e.target.checked;render();persist()}
   $('audio').onchange=e=>{c.chime=e.target.checked;persist();alarm()}
   $('defaults').onclick=()=>{Object.assign(c,{speed:1,night:true,chime:true,seconds:144,span:atDay()-c.first<6?6:c.span});persist();settings()}
   $('write').onclick=()=>{
    try{persist();const snapshot={schema:1,clock:c,world:host.snapshot(),title:$('date').textContent+'　'+$('hour').textContent}
     localStorage.setItem(key,JSON.stringify(snapshot));settings();$('saved').textContent='已保存　'+snapshot.title
    }catch{$('saved').textContent='浏览器无法保存，请检查本地存储。'}
   }
   $('read').onclick=()=>{
    if(!data||data.schema!==1||!data.world||!data.clock)return
    if(!confirm('读取上次保存的进度？未保存的变化会丢失。'))return
    close();Object.assign(c,data.clock);host.restore(data.world,c);treePick=null;stamp='';render();persist();notify('已读取进度')
   }
  }
  $('wisdom').onclick=()=>wisdom()
  $('menu').onclick=settings;$('dial').onclick=calendar
  $('x').onclick=close;$('job').onclick=jobPanel
  $('cover').onclick=e=>{if(e.target===$('cover'))close()}
  $('pause').onclick=()=>rate(0)
  root.querySelectorAll('[data-rate]').forEach(el=>el.onclick=()=>rate(+el.dataset.rate))
  window.addEventListener('keydown',e=>{
   if(panel){
    if(host.livePanels&&e.code==='Space'&&!e.repeat&&!e.target.matches('select,input,textarea')){e.preventDefault();rate(0)}
    if(e.key==='Escape'||(e.code==='KeyT'&&hideSky)){e.preventDefault();e.stopImmediatePropagation();close()}
    if(e.key==='Tab'){
     const a=[...$('panel').querySelectorAll('button:not(:disabled),[tabindex="0"],select,input')]
     if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus()}
     else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus()}
    }
    e.stopPropagation();return
   }
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches('select,input,textarea')||host.hold?.())return
   if(e.code==='Space'&&!e.target.matches('button:focus-visible')){e.preventDefault();rate(0)}
   if(e.code==='KeyT')wisdom()
  },true)
  addEventListener('pagehide',persist)
  document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)persist()})
  function reset(){Object.assign(c,fresh());stamp='';treePick=null;render();persist()}
  const api={c,advance,begin,busy,reset,notify,life,duration,remain,calendar,wisdom,render,settings,rate}
  render();setInterval(pulse,80);return api
 }
 // 卯时统一结算，先保留旧牌画面，向上烧去旧状态，显出恢复后的牌。
function sunriseFx(list){
 if(!list.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const prev=document.getElementById('dawn-cards');if(prev)prev.remove()
 document.querySelectorAll('.card-burn').forEach(el=>el.remove())
 const layer=document.createElement('div')
 layer.id='dawn-cards'
 layer.innerHTML=list.map(([old,next])=>'<div class="dawn-place"><div class="ash-print new-face">'+(next||'')+'</div><div class="ash-print old-face">'+old+'</div></div>').join('')
 const returning=list.filter(([,next])=>next).map(([,_,id])=>'#dock [data-id="'+CSS.escape(String(id))+'"]')
 if(returning.length){
  const veil=document.createElement('style')
  veil.textContent=returning.join(',')+'{visibility:hidden}';layer.append(veil)
  setTimeout(()=>veil.remove(),1310)
 }
 document.body.append(layer)
 layer.querySelectorAll('.old-face').forEach(el=>{burn(el);el.style.visibility='hidden'})
 setTimeout(()=>layer.classList.add('rise'),1450)
 setTimeout(()=>layer.remove(),2100)
}
function burn(el){
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const b=el.getBoundingClientRect()
 if(!b.width||!b.height)return
 const base=document.createElement('div'),card=el.cloneNode(true),canvas=document.createElement('canvas')
 const w=b.width,h=b.height,margin=60
 base.className='card-burn';base.style.cssText='position:fixed;pointer-events:none;z-index:210;left:'+b.left+'px;top:'+b.top+'px;width:'+w+'px;height:'+h+'px'
 card.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 canvas.width=(w+2*margin)*2;canvas.height=(h+2*margin)*2
 canvas.style.cssText='position:absolute;left:-60px;top:-60px;width:'+(w+2*margin)+'px;height:'+(h+2*margin)+'px'
 base.append(card,canvas);document.body.append(base)
 const ctx=canvas.getContext('2d');ctx.scale(2,2);ctx.translate(margin,margin)
 const embers=[],start=performance.now()
 function frame(time){
  const u=Math.max(0,Math.min(1,(time-start-160)/1000)),top=h*(1.09-u*1.25)
  ctx.clearRect(-margin,-margin,w+2*margin,h+2*margin)
  if(u<1){
   const pts=['0 0','100% 0']
   ctx.save();ctx.beginPath()
   for(let x=Math.ceil(w);x>=0;x--){
    const y=top+4*Math.sin(x*.27+u*5)+3*Math.sin(x*.76+u*6)+Math.sin(x*2+u*11)*2
    pts.push(x+'px '+y+'px');ctx.lineTo(x,y)
   }
   card.style.clipPath='polygon('+pts.join(',')+')'
   ctx.shadowBlur=14
   for(const [color,thick] of [['#c9420e',6],['#ff952e',3.3],['#ffeb95',1.45]]){
    ctx.shadowColor=color;ctx.strokeStyle=color;ctx.lineWidth=thick;ctx.stroke()
   }
   ctx.restore()
   if(u>0)for(let k=0;k<4;k++)embers.push({x:Math.random()*w,y:top,age:0,dx:(Math.random()-.45)*1.3,dy:Math.random()*1.5+.45,hot:Math.random()>.53,sz:Math.random()*1.6+.5})
  }else card.style.display="none"
  embers.forEach(p=>{
   p.x+=p.dx;p.y-=p.dy;p.age+=.034
   if(p.age>1)return
   ctx.globalAlpha=1-p.age;ctx.fillStyle=p.hot?'#ffd27b':'#9b9482';ctx.fillRect(p.x,p.y,p.sz*1.6,p.sz)
  })
  ctx.globalAlpha=1
  if(time-start<1700)requestAnimationFrame(frame);else base.remove()
 }
 requestAnimationFrame(frame)
}

 return {install,type,mat,sunriseFx,seatError,treeSeats,nameBreak}
})()

