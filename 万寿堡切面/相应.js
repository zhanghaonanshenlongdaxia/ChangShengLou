// 十六相的短反馈。声部只走游戏内的启声开关，图形可以单独看懂。
const resonance=(()=>{
 const sound={
  识:[.17,2600,[740,.28,0],[988,.38,.16]],
  巧:[.06,1610,[157,.12,0],[235,.16,.13],[469,.1,.132]],
  听:[0,0,[636,1.3,0],[963,1.14,.005],[1284,.58,.04],[636,.77,.42]],
  和:[0,0,[294,.85,0],[440,.98,.17],[588,.82,.39]],
  火:[.42,581,[133,.08,.08],[251,.09,.16],[176,.13,.35]],
  香:[.54,2240,[525,.61,.09],[788,.64,.27]],
  脉:[0,0,[96,1.05,0],[145,.68,.26],[315,.49,.59]],
  时:[.05,1990,[650,.086,0],[545,.072,.22],[650,.086,.66]],
  身:[.28,1240,[133,.2,.17],[198,.25,.29]],
  名:[.13,471,[127,.22,.07],[256,.19,.076],[702,.17,.22]],
  影:[.08,3760,[226,.076,0],[921,.055,.024],[226,.075,.22],[921,.055,.244]],
  梦:[.82,1480,[392,1.14,.1],[523,.86,.27],[784,.88,.62]],
  镇:[.11,242,[91,.46,.12],[182,.29,.12],[213,.24,.14]],
  引:[0,0,[144,.12,.02],[178,.13,.24],[211,.14,.42],[611,.45,.58]],
  愿:[0,0,[1318,.34,0],[1987,.18,.012],[1760,.26,.1],[294,.19,.24]],
  蜕:[.12,3200,[1180,.13,0],[526,.24,.063],[788,.55,.31]]
 }
 function play(a){
  if(!on||!sound[a])return
  const [noise,hz,...bells]=sound[a]
  if(noise)hiss(hz,noise,.12)
  bells.forEach(([f,d,s],i)=>tone(f,d,.047/(1+i*.36),s))
 }
 const mark=(part,shape)=>`<g class="${part}">${shape}</g>`
 const stroke=(d,c='currentColor',w=1.8)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 const wash=(d,c='currentColor')=>`<path d="${d}" fill="${c}"/>`
 const rim=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.8"/>`
 const pale='#ffedbd',rust='#ed8755'
 const mote=(x,y)=>circ(x,y,1.8,pale)
 const p=stroke('M34 22H64L73 31V77H34Z M64 22V31H73 M41 39H61M41 47H67M41 55H55')
 const frame=stroke('M30 27H70V74H30ZM38 36H62M38 43H59M38 50H55')
 const cen=(a,k='ember')=>mark(k,group(34,34,2/3,carver.badge(a,pale)))
 const craft={
  识:()=>mark('apartL',p)+mark('apartR',p)+mark('etch',stroke('M39 64H48V69H52V64H65',pale,2.4)),
  巧:()=>mark('joinL',stroke('M20 31H45V43H56V57H45V69H20ZM26 37H38',pale,3))+
    mark('joinR',stroke('M80 31H50V38H61V62H50V69H80ZM74 62H67','currentColor',3))+mark('glow',stroke('M42 26L37 19 M54 25L59 18 M50 74V83')),
  听:()=>mark('pendulum',group(30,18,.84,carver.badge('听',pale)))+
    seq(3,j=>mark('ripple r'+j,'<ellipse cx="50" cy="68" rx="33" ry="9" fill="none" stroke="currentColor" stroke-width="2"/>')),
  和:()=>mark('breatheA',stroke('M12 41Q29 19 50 41T88 41',pale,3))+mark('breatheB',stroke('M12 59Q29 37 50 59T88 59','currentColor',3))+mote(50,50),
  火:()=>mark('ember',frame+wash('M31 54L39 66L47 63L64 73H31Z',rust))+mark('flicker',group(33,34,.72,carver.badge('火',pale)))+
    mark('sparks',mote(36,41)+mote(55,30)+mote(63,38)),
  香:()=>stroke('M22 67H58L51 77H29ZM28 63H53',pale,2.5)+mark('smoke',stroke('M41 61C22 49 67 49 48 36Q33 21 65 15','currentColor',2.4))+
    mark('drift',stroke('M49 61C67 50 40 48 59 33Q78 22 71 13',pale,1.5)),
  脉:()=>stroke('M16 48L49 23L84 48 M26 42V65M74 42V65 M18 67H82',pale,2.4)+
    mark('etch',stroke('M49 26V43L38 53V64L28 75M49 37L62 47V60L71 67M49 44V70L56 80','currentColor',3)),
  时:()=>rim(50,50,31)+seq(12,i=>`<g transform="rotate(${i*30} 50 50)">${stroke('M50 24V28',pale,2.5)}</g>`)+
    mark('tick',stroke('M50 50L50 31',pale,3))+stroke('M50 50L37 56',pale,3)+mote(50,50),
  身:()=>stroke('M35 32L43 28Q50 42 57 28L65 32L62 72H38Z M42 28L60 57M58 28L40 53',pale,2.4)+
    mark('apartL',stroke('M37 33L23 40 26 60 41 54Z','currentColor',3))+mark('apartR',stroke('M63 33L77 40 74 60 59 54Z','currentColor',3)),
  名:()=>frame+mark('stamp',stroke('M38 46H62V57H38Z M43 46Q39 25 50 24T57 46',pale,3))+mark('etch',stroke('M38 63H61M44 58V68M52 59L57 67',rust,3)),
  影:()=>mark('joinL',rim(50,50,24))+mark('joinR',stroke('M24 50A26 26 0 0 1 76 50A26 26 0 0 1 24 50Z',pale,3))+
    cen('影','glow')+mark('flash',wash('M43 32L47 20 51 32 64 36 51 40 47 53 43 40 30 36Z',pale)),
  梦:()=>mark('breatheA',stroke('M23 39Q50 49 77 39L72 66Q50 74 28 66Z M30 51Q49 65 70 51',pale,2.4))+
    mark('rain',stroke('M26 14L21 23 M41 22L37 29 M53 16L49 25 M68 21L63 30M80 14L76 23'))+mark('etch',stroke('M34 58L43 52 54 62 65 56')),
  镇:()=>mark('paper-shake',p)+mark('lock',group(27,30,.96,carver.badge('镇',pale))),
  引:()=>seq(3,i=>mark('step step'+i,circ(18+i*13,74-i*9,2.4+i*.5,pale)))+
    stroke('M49 46H77Q74 58 66 59V69H72V73H54V69H60V59Q53 58 49 46Z',pale,2)+mark('lean',wash('M63 44Q46 38 62 17Q63 30 69 33Q75 43 63 44Z',rust)),
  愿:()=>stroke('M20 53H80Q76 74 50 74T20 53Z M39 78H61',pale,2.4)+mark('coin',rim(50,36,12)+stroke('M47 33H53V39H47Z'))+
    mark('etch',stroke('M28 61Q41 55 54 61T72 60',rust,3)),
  蜕:()=>mark('husk',group(28,30,.94,carver.badge('蜕','#c6bd92')))+mark('leave',group(28,30,.94,carver.badge('蜕',pale)))+
    mark('glow',stroke('M53 27L57 38 50 44 55 57 47 66',rust,2))
 }
 const motion=()=>ambience.enabled()&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 function markOf(a){
  return `<svg class="resonance" data-resonance="${a}" viewBox="0 0 100 100" aria-hidden="true" color="${aspectColors[a]}" stroke-linejoin="round" stroke-linecap="round">
   <circle cx="50" cy="50" r="44" fill="#102928" fill-opacity=".92" stroke="${aspectColors[a]}" stroke-width="2"/>
   <circle cx="50" cy="50" r="40" fill="none" stroke="#f6db92" stroke-width=".8" opacity=".7"/>
   <g color="${['#bdebd5','#ffbd6c','#b2cfff','#c8eb98','#f49261','#ffbfda','#8be3e7','#f9dc89','#f0b582','#a4bcff','#d7bbff','#d5a5fa','#b3dc90','#85d3ff','#ff997d','#ebe492'][attrs.indexOf(a)]}">${craft[a]()}</g></svg>`
 }
 function at(a,el){
  if(!craft[a])return
  play(a)
  if(!motion()||!el?.isConnected)return
  const p=el.getBoundingClientRect()
  if(!p.width||!p.height||p.right<0||p.bottom<0||p.left>innerWidth||p.top>innerHeight)return
  const jewel=document.createElement('span')
  jewel.className='imprint-echo'
  const x=p.x+p.width/2,y=p.y+p.height/2
  jewel.style.left=Math.max(50,Math.min(innerWidth-50,x))+'px'
  jewel.style.top=Math.max(57,Math.min(innerHeight-50,y>150?p.y-38:p.bottom+40))+'px'
  jewel.innerHTML=markOf(a)
  document.body.append(jewel)
  setTimeout(()=>jewel.remove(),1480)
 }
 function onCard(a,id){
  const matches=[...document.querySelectorAll(`.thing[data-id="${id}"]`)]
  const el=matches.find(e=>e.closest('.slot'))||matches.find(e=>e.closest('#dock'))||matches[0]
  at(a,el)
 }
 return {at,onCard,play,markOf}
})()
