// 两相共用一席。空位编号与奖励方向分开，翻面后保留原技艺的使用权。
const camphor=(()=>{
 const lines=Archive.branches.map(row=>row[1]),themes=Archive.branches.map(row=>row[0])
 const inks=['#9ce0d4','#ffc074','#9bcef0','#b3dc90','#cfb6f7','#76cdb1','#ffa797','#efcd87']
 const seats=lines.flatMap((line,i)=>Archive.levels.map(([need])=>({
  key:line+need,line,need:+need,branch:i,theme:themes[i]
 })))
 const positions=lines.map((_,i)=>{
  const k=Math.min(i,7-i),dir=i<4?-1:1
  const p=[[505,372,222,80][k],[654,582,509,429][k]]
  return [p,...Array.from({length:8},(_,n)=>{
   const x=[608,438,261,87][k]+(n?Math.min(3,n)*[31,18,14,4][k]:0)
   return [x+Math.round(22*Math.sin(2.72*n+.6+i*1.1)),p[1]-126-n*144+Math.round(14*Math.sin(i*9+n*2.7))]
  })].map(([x,y])=>[x*dir,y])
 })
 function height(){
  // B、C、D、F、H、J 解锁更高的席位。灰金旧印可提前看见。
  return 2+[1,2,3,5,7,9].filter(e=>S.seals.includes(e)).length
 }
 const visible=s=>s.need<=height()||Object.values(S.seats||{}).includes(s.key)
 const accepts=(skill,s)=>[...s.line].filter(a=>skill?.line.includes(a))
 function validate(skills,key,place,side){
  const skill=skills.find(v=>v.key===key),s=seats.find(s=>s.key===place)
  if(!s||!visible(s))return '请选已经长出的空席。'
  if(!skill?.live)return '还未学会这门技艺。'
  if(skill.away||skill.training)return '手头的事办完，才能把技艺放上古樟。'
  if(skill.spent||skill.seat)return '每门技艺一生只落一次印。'
  if(skills.some(a=>a.seat===place))return '此席已经落印。'
  const sides=accepts(skill,s)
  if(!sides.length||side&&!sides.includes(side))return '需含「'+(side||s.line.split('').join('」或「'))+'」。'
  return skill.lv<s.need?'此席至少要 '+s.need+' 级。':''
 }
 function preview(s,skill,el,x){
  const options=accepts(skill,s)
  if(options.length<=1)return options[0]
  const b=el.getBoundingClientRect()
  return s.line[+(x>b.left+b.width/2)]
 }
 function empty(s,hue){
  const stamps=[...s.line].map((a,i)=>`<g data-side="${a}" transform="translate(${i?21:-21} 19)">
   <circle r="17.5" fill="${aspectColors[a]}" stroke="${hue}" stroke-width="1.5"/>
   <g color="#fff4cc">${markInk[a].replace('<svg ','<svg x="-14" y="-14" width="28" height="28" ')}</g></g>`).join('')
  return `<g class="empty-face">
   <path d="M-39-29v-11h12M39-29v-11H27M-39 30v11h12M39 30v11H27" fill="none" stroke="${hue}" stroke-width="2"/>
   <path d="M-24-21H-4M-14-31v20" stroke="${hue}" stroke-width="3.6"/>
   <text x="15" y="-11" font-size="26" text-anchor="middle" fill="${hue}">${s.need}</text>${stamps}</g>`
 }
 function gate(i,hue){
  return `<path class="gate-fill" d="M0 -35L54 -23V17L0 37L-54 17V-23Z" stroke="${hue}" stroke-width="2" fill="#192d28"/>
   <text text-anchor="middle" y="9" font-size="26" fill="${hue}">${themes[i]}</text>`
 }
 function face(v,a,pick,stage){
  const can=a&&accepts(a,v)
  return '<div class="twig-pair">'+[...v.line].map((k,i)=>{
   const taken=v.placed?.reward===k
   const focused=taken||pick===k
   const locked=v.placed?!taken:a&&!can.includes(k)
   return `<div class="${focused?'growing':locked?'muted':''}" data-choice="${k}">
    <i style="background:${aspectColors[k]}">${markInk[k]}</i>
    <div><strong>${nameOfAttr(k)}</strong><small>${formatPoints(attributePoints(k,v.need))}</small></div></div>`
  }).join('')+'</div>'
 }
 function hint(v,a,side,staged,err){
  if(v.placed?.covered)return '点枝上的牌背，揭开这张属性牌。'
  if(v.placed)return '所得属性已入屉。原技艺仍可研习、开门和制作。'
  if(staged)return '将得「'+nameOfAttr(side)+'」。点槽下「翻牌」落印，或将技艺拖回。'
  if(err)return err
  if(!a)return '从下方拖入技艺。两边都相合时，松手的一侧决定所得属性。'
  if(side)return '松手预放，选「'+nameOfAttr(side)+'」。翻牌前可改。'
  const can=accepts(a,v)
  return can.length===2?'左右两边都能放。拖到想要的那一边，翻牌前可以改。':'拖入本席，可得「'+nameOfAttr(can[0])+'」。'
 }
 function caption(nodes){
  const n=nodes.filter(t=>t.placed).length
  return '八枝　'+height()+' / 8 级　落印 '+n+' / 64'
 }
 return {lines,inks,themes,positions,seats,visible,accepts,height,validate,preview,empty,gate,face,hint,caption}
})()
