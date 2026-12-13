// 动景只改造型内部的局部坐标。外层定位、窗框裁剪、物件拖放和镜头互不干涉。
function drift(kind,body,seed=0,amount=1){
 return `<g data-motion="${kind}" data-seed="${seed}" data-amount="${amount}" pointer-events="none">${body}</g>`
}
function eddies(x,y,k){
 return group(x,y,k,seq(3,i=>drift('ring','<ellipse rx="250" ry="32" fill="none" stroke="#dcf1d9" stroke-width="6"/>',i/3)))
}
let vaporIndex=0
function vapor(x,y,k,smoke=false){
 // 每段取不同延迟的风向，根部锚定在器口，向上逐渐消散。
 let strands=seq(smoke?2:1,j=>{
  let id='vapor'+(++vaporIndex),c=j?'#617875':'#fff9e0'
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="-96">
   <stop stop-color="${c}" stop-opacity="${j ? .4 : .9}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/>
   </linearGradient></defs>`+drift('smoke',`<path fill="url(#${id})"/>`,j,smoke?1:.7)
 })
 return group(x,y,k,strands)
}
function windowWeather(i){
 let s=seq(2,j=>group(415+80*j,135+j*36,j ? .68 : 1,drift('cloud',
  path('M-65 0Q-25 -5 -17 -7Q-9 -16 6 -10Q23 -23 44 -7L85 0Z','#fffbea99')+rect(-39,4,66,2,'#fffbea99'),i+j*2,42)))
 return s
}
function windowRain(){
 return seq(4,j=>drift('rain',seq(13,k=>
  `<path d="M${337+(k*53+j*19)%300} ${45-k*13%81}l-80 401" stroke="#fffdf3a6" stroke-width="1.25" stroke-dasharray="14 86"/>`
 ),j))
}
const ambience=(()=>{
 const pref=matchMedia('(prefers-reduced-motion: reduce)'),key='changshenglou.motion'
 let override=null,elapsed=0,last=null,raf=0
 try{override=localStorage.getItem(key)}catch{}
 const enabled=()=>override===null?!pref.matches:override==='on'
 const active=new Set(),props=new WeakMap()
 const sin=Math.sin,tau=2*Math.PI,round=n=>Math.round(n*100)/100
 function render(el,t){
  const [kind,p,a]=props.get(el),q=p*1.713,wind=.75*sin(t*1.17+.28*sin(q))+.38*sin(t*2.03+q)+.18*sin(t*3.1+q)
  let tr='',alpha
  function move(x,y=0){tr+=`translate(${round(x)} ${round(y)}) `}
  function turn(v,x=0,y=0){tr+=`rotate(${round(v)} ${x} ${y}) `}
  switch(kind){
   case 'bough':tr=`skewX(${round(a*wind)})`;break
   case 'hang':turn(a*wind);break
   case 'flag':tr=`skewY(${round(wind*4)}) scale(${round(.96+.07*sin(3*t+q))} 1)`;break
   case 'cloud':move(a*sin(.153*t+q),a*.024*sin(.31*t+q));break
   case 'water':move(a*(.75*sin(t*.92+q)+.25*sin(1.63*t+q)),.045*a*sin(1.9*t+q));alpha=.67+.32*sin(1.72*t+q);break
   case 'shine':move(a*sin(t*1.2+q),2*sin(q+t));alpha=.1+.84*Math.pow((1+sin(q+t*2.5))/2,2);break
   case 'ring':{
    const u=(t/3.2+p)%1
    tr='scale('+round(.22+u*1.04)+')';alpha=.44*sin(u*Math.PI)*(1-u);break
   }
   case 'boat':move(41*sin(t*.49),12*sin(t*1.68));turn(1.55*sin(t*1.68+.98));break
   case 'oar':turn(6*sin(1.68*t+1),365,-144);break
   case 'wheel':turn(t*a%360);break
   case 'fall':el.setAttribute('stroke-dashoffset',-Math.floor(t*a%320));break
   case 'rain':el.setAttribute('stroke-dashoffset',-Math.floor(t*(135+p*17)%100));break
   case 'flock':{
    move(705*sin(.147*t)-22*sin(t*.71+q),58*sin(.47*t+q)+52*sin(.26*t))
    tr+='scale(1 '+round(.69+.44*sin(3.71*t+q)*(.6+.4*sin(t*1.1+q)))+')';break
   }
   case 'birds':{
    let u=(t/22+p*.013)%1
    move(610-326*u,153+13*sin(6.28*u+q)+2*sin(t*2))
    let flap=4*sin(t*5+q)*(.55+.45*sin(t*1.4))
    el.firstElementChild.setAttribute('d',`M-11 ${-4+flap}Q-5 -6 0 0Q3 -7 11 ${-5+flap}`);break
   }
   case 'smoke':{
    let left=[],right=[]
    for(let i=0;i<=32;i++){
     let h=i/32,v=2.35*t-h*8+p*.74
     let x=a*h*(14*sin(v)+13*sin(t*.98-h*4)+6+p*7),width=(p ? .86 : 1.28)+2.4*h
     left.push(round(x-width)+' '+(-3*i))
     right.push(round(x+width)+' '+(-3*i))
    }
    el.firstElementChild.setAttribute('d','M'+left.concat(right.reverse()).join('L')+'Z');break
   }
   case 'flame':tr=`skewX(${round(5*sin(9*t)+4*sin(15*t))}) scale(1 ${round(.92+.09*sin(t*10)+.08*sin(17*t))})`;break
   case 'light':alpha=.53+.22*sin(t*2.38+q)+.11*sin(t*6.37+q)+.07*sin(t*13.21);break
   case 'pendulum':turn(8*sin(Math.PI*t),100,60);break
   case 'needle':turn(a*(sin(t*1.2+q)+.26*sin(t*4.68+q)));break
   case 'dial':turn(t*a%360,100,92);break
   case 'paper':tr=`skewX(${round(wind*a)})`;break
   case 'film':alpha=.12+.08*sin(21*t)+.04*sin(39*t);break
   case 'radio':tr='scale(1 '+round(.69+.23*sin(t*5+q)+.14*sin(t*8-q))+')';break
   case 'thread':move(a*sin(t*1.8),3*sin(3.6*t));break
   case 'reflection':move(a*sin(t*.85+q));alpha=.56+.37*sin(t*1.3+q);break
  }
  if(tr)el.setAttribute('transform',tr)
  if(alpha!==undefined)el.setAttribute('opacity',round(alpha))
 }
 function tick(now){
  if(last===null||now-last>=32){
   if(last!==null)elapsed+=Math.min(100,now-last)/1000
   last=now
   for(const el of active)render(el,elapsed)
  }
  raf=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(raf);last=null
  if(enabled()&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 // 镜头外的房间不刷新。重绘房间和搬动物件时，解绑已移出的图形。
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&target.isConnected&&props.has(target)){
    active.add(target);render(target,elapsed)
   }else active.delete(target)
  }
 },{rootMargin:'90px'})
 function watch(node,added){
  if(node.nodeType!==1)return
  function visit(el){
   if(added){
    props.set(el,[el.dataset.motion,+el.dataset.seed,+el.dataset.amount])
    render(el,elapsed);observer.observe(el)
   }else{observer.unobserve(el);active.delete(el);props.delete(el)}
  }
  if(node.hasAttribute('data-motion'))visit(node)
  node.querySelectorAll('[data-motion]').forEach(visit)
 }
 new MutationObserver(list=>{
  for(let m of list){
   m.removedNodes.forEach(n=>watch(n,false))
   m.addedNodes.forEach(n=>watch(n,true))
  }
 }).observe(document.body,{childList:true,subtree:true})
 pref.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 sync()
 return {enabled,toggle(){
  override=enabled()?'off':'on'
  try{localStorage.setItem(key,override)}catch{}
  sync()
 }}
})()
