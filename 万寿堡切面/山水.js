// 远山、堡墙、基岩和水面共享地籍坐标。固定种子保证换镜头时草木位置一致。
function jitter(s){return ()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
const ink='#263c42',slate='#405956',fog='#a9bdb3',stone='#899389',light='#e8dfc7',rust='#984e3e'
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
function ridge(k,y,fill){
 let f=jitter(k*23),d='M-6500 5200',p=0
 for(let x=-6500;x<17000;x+=25){
 p=p*.78+(f()-.5)*68
 let a=x/503+k,z=y-390*Math.sin(a)-203*Math.sin(a*2.7+k)-94*Math.sin(a*6.37)-52*Math.cos(a*11.3)+p
 d+='L'+x+' '+Math.round(z)
 }
 return path(d+'V5200Z',fill)
}
function cedar(x,y,z,c,seed=8){
 let f=jitter(seed+41),t=path('M-12 0L8 -131L-18 -222L28 -343L-3 -464L40 -346L5 -227L31 -130L10 0Z',c)
 for(let i=0;i<9;i++){
 let X=(i%2?-1:1)*(83+f()*165)*(1-i*.083),Y=-161-i*33-68*f()
 t+=lines('M9 '+(Y+104)+'Q'+X+' '+(Y+87)+' '+X+' '+Y,c,10-i*.65)
 for(let j=0;j<8;j++)t+=oval(X+(j-4)*20,Y+f()*21-Math.sin(j*.48)*23,22+32*f(),10+18*f(),c)
 }
 return group(x,y,z,drift('bough',t+oval(-3,-452,77,26,c),seed+x*.003,z>1?1.12:.7))
}
function boulder(x,y,w,h,col,n){
 let f=jitter(n+20),a=15+f()*30,b=55+f()*28
 return group(x,y,1,`<g transform="scale(${w/100} ${h/100})">`+path(`M0 0L6 -46L${a} -92L${b} -100L96 -56L100 0Z`,col)+path(`M0 0L6 -46L${a} -92L${b} -100L${a+5} -67L22 -8Z`,'#fff6d51b')+path(`M68 0L${b} -100L96 -56L100 0Z`,'#17293322')+'</g>')
}
function mistMap(){
 let f=jitter(259)
 let t=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#78979b"/><stop offset=".68" stop-color="#e4e6d9"/><stop offset="1" stop-color="#f8eaca"/></linearGradient>
 <linearGradient id="river" x2="0" y2="1"><stop stop-color="#b5c8bc"/><stop offset=".19" stop-color="#669493"/><stop offset=".55" stop-color="#315d62"/><stop offset="1" stop-color="#192f38"/></linearGradient>
 <linearGradient id="fog" x2="0" y2="1"><stop stop-color="#deebdf" stop-opacity="0"/><stop offset="1" stop-color="#e3e7d9"/></linearGradient>
 <linearGradient id="fall" x2="0" y2="1"><stop stop-color="#648d8b"/><stop offset="1" stop-color="#d4e4d7"/></linearGradient>
 </defs>`
 t+=rect(-7000,-7000,24000,9470,'url(#sky)')+circ(1720,738,373,'#fff3cf')
 function bank(row){
  return seq(14,j=>group(-6100+j*1650+row*810,605+row*567+185*Math.sin(j*19+row),.82+.24*Math.cos(17*j),
   drift('cloud',path('M-1300 0Q-850 -65 -485 -69Q-316 -194 -114 -158Q68 -288 407 -105Q632 -113 832 -49L1310 0Z',row?'#eef2dc44':'#fff9e480')+
   rect(-702,42,1260,19,'#fffce632',10)+rect(205,83,733,11,'#fffce642',6),j*.16+row,540-row*88)))
 }
 t+=bank(0)
 ;['#b5c7bf','#97b1ad','#789694','#526f73'].forEach((col,k)=>{
 let y=1080+k*490
 t+=ridge(7+k,y,col)+rect(-6500,y-400,23000,1000,'url(#fog)')
 if(k<2)t+=bank(k+1)
 })
 for(let j of [0,1])t+=seq(25,k=>cedar((j?10120:5)+(j?-1:1)*f()*1600,2950+f()*600,.6+f()*2,'#587474',k))
 t+=seq(7,k=>group(970+159*k,855-63*Math.sin(k)-k*20,.5+f()*.7,drift('flock',lines('M-46 -15Q-12 -20 0 7Q18 -19 46 -20','#465d60',7),k)))
 t+=rect(-6500,3070,23000,3480,'url(#river)')+rect(-6500,6540,23000,4000,'#192f38')
 // 河面按河段和流速分层，保留低对比底纹，亮鳞沿水面游动。
 for(let j=0;j<11;j++){
  const start=-6000+j*2110
  t+=seq(6,l=>drift('water',seq(18,k=>rect(start+f()*2110,3120+f()*2490,f()*229+36,3+f()*7,k%4?'#ecf7d84f':'#24494542',4)),j*13+l,66+l*13))
  t+=seq(5,l=>drift('shine',seq(5,k=>rect(start+f()*2110,4520+f()*913,33+f()*121,5+f()*4,'#deebce91',5)),j*7+l,83))
 }
 return t
}
function eaves(x,y,w,h,col=ink,trim='#aba581',ornate=false){
 let ex=ornate?125:73,mid=w*.5,base=-h
 let d=`M${-ex} -78Q${w*.12} -18 ${w*.23} ${base}H${w*.77}Q${w*.88} -18 ${w+ex} -78L${w+25} -7Q${mid} 32 -25 -7Z`
 let s=rect(0,-29,w,46,col)+path(d,col)+seq(Math.ceil(w/29),k=>{
 let a=k*29/w,xx=29*k,dist=Math.max(0,Math.abs(a-.5)-.27)
 return lines(`M${xx} ${-10-14*dist}l${(mid-xx)*.14} ${-h+24+dist*3*(h-70)}`,'#b3c9b635',5)
 })+lines(`M${-ex} -78Q${w*.12} -18 ${w*.23} ${base}H${w*.77}Q${w*.88} -18 ${w+ex} -78`,trim,10)+
 lines(`M-25 -8Q${mid} 28 ${w+25} -8`,trim,9)+rect(8,15,w-16,13,ornate?rust:col)
 if(ornate)s+=seq(2,k=>group(k?w*.77:w*.23,base,1,rect(-8,-43,16,44,col)+circ(0,-51,12,trim)))+seq(Math.floor(w/75),k=>rect(28+k*75,23,36,19,trim))
 return group(x,y,1,s)
}
function flag(x,y,k){
 return group(x,y,k,rect(0,-338,9,340,ink)+drift('flag',path('M8 -326Q91 -357 139 -301L215 -294Q119 -278 126 -220Q83 -264 8 -240Z','#a3503c'),x)+circ(5,-348,11,slate))
}
function turret(x,y,w,h,top){
 let s=path(`M-38 ${h}L10 0H${w-10}L${w+38} ${h}Z`,'#8e9382')+rect(30,0,w*.32,h,'#c6ba98')+seq(3,k=>rect(56+k*(w-130)/2,131,21,59,ink))
 if(top)s+=rect(22,-172,w-44,188,ink)+seq(4,k=>rect(38+k*(w-58)/4,-136,(w-100)/4,104,'#b89361'))+eaves(-8,-168,w+16,127,ink,'#a4a082')
 else s+=seq(5,k=>rect(k*w/5,-57,w/8,67,'#848675'))
 return group(x,y,1,s)
}
function footbridge(x,y,w,h,n){
 let slot=w/n
 let t=rect(0,-33,w,54,slate)+rect(0,-33,w,12,light)+lines('M0 -88H'+w,ink,10)+seq(Math.floor(w/84)+1,k=>rect(k*84,-112,11,101,ink))
 for(let i=0;i<n;i++)t+=group(i*slot,12,1,path(`M0 0H${slot}V${h}H${slot-45}V${h*.52}Q${slot*.5} ${-h*.23} 45 ${h*.52}V${h}H0Z`,slate)+lines(`M39 ${h}V${h*.52}Q${slot*.5} ${-h*.26} ${slot-39} ${h*.52}V${h}`,'#a4a386',13))
 return group(x,y,1,t)
}
function masonry(x,y,w,h,base){
 let f=jitter(x)
 return group(x,y,1,rect(0,0,w,h,base)+seq(Math.floor(w*h/6700),k=>rect(f()*(w-97),f()*(h-33),36+f()*65,14+f()*17,k%3?'#1e2e361a':'#e5e8ce22',5)))
}
function cataract(x,y,w,h){
 let f=jitter(w)
 return group(x,y,1,rect(0,0,w,h,'url(#fall)')+seq(17,i=>rect(w*f(),f()*h*.23,2+f()*12,h*(.42+.32*f()),i%4?'#f5f6df68':'#3e677155'))+seq(5,i=>drift('fall',`<path d="M${w*(i+.48)/5} 15v${h-21}" stroke="#f4fff5a8" stroke-linecap="round" stroke-width="${4+i%3*3}" stroke-dasharray="${78+i*17} ${242-i*17}"/>`,i,374+i*71))
 +drift('water',seq(11,j=>oval(-w*.1+w*f()*1.25,h-10+f()*26,w*(.1+.44*f()),12+f()*24,'#cde3da9c')),x,14)+eddies(w*.5,h+13,w/158))
}
function paddle(x,y,r){
 return group(x,y,r/300,drift('wheel',seq(20,i=>`<g transform="rotate(${18*i})">`+rect(-7,0,14,297,'#503f36')+rect(-25,267,50,45,'#9b7955')+'</g>')+circ(0,0,282,'none','#473e35',19)+circ(0,0,245,'none','#926b46',11)+circ(0,0,46,ink,'#b09566',11)+circ(0,0,14,light),0,-10))
}
function mountainTown(){
 let t=mistMap()
 t+=footbridge(-600,3150,2000,717,3)
 t+=path('M1170 3210L1490 2510L1820 2280L2170 1520L3030 1110L4200 834L4450 680L6110 1080L7430 1700L8510 2310L8740 3170L4220 3490Z','#52635a')
 t+=seq(19,j=>cedar(1770+j*331,2310-1100*Math.sin(j/18*3.14),.7+(j%4)*.26,'#405953',j))
 t+=masonry(2430,1220,2440,1440,'#989880')+masonry(3750,865,1690,1340,'#a9a38a')+seq(18,j=>rect(3730+j*94,799,57,79,'#a9a38a'))
 t+=turret(3900,745,284,1120,false)+turret(4200,514,380,1530,true)+flag(4530,362,.82)+turret(6120,939,353,1550,true)+flag(6380,781,.81)
 t+=turret(2620,1190,340,918,true)+flag(2640,1017,.78)
 t+=masonry(2690,1250,1170,870,'#9b9d87')+masonry(4580,1520,1630,1200,'#8e998a')+masonry(6600,1680,1380,1280,'#a59c84')
 t+=undercroft()
 t+=masonry(1260,3125,2820,220,'#687468')+masonry(4540,3010,1630,308,'#758579')+masonry(6460,3000,1960,321,'#615f57')
 t+=footbridge(4080,2560,500,340,1)+footbridge(6080,2540,452,310,1)
 t+=cedar(1560,2710,2.4,'#294a48',6)+cedar(1910,2590,1.9,'#49685a',13)+cedar(8500,2100,1.72,'#3c574c',12)+cedar(8790,2380,1.36,'#2e504c',21)+cedar(3990,2090,1.34,'#344e46',1)
 t+=group(0,0,.5,terraces()+gardens())
 t+=seq(3,k=>cedar(9650+k*413,4460,2.8+k*.9,ink,39+k))+cedar(28,3880,3.8,ink,11)
 t+=seq(12,i=>boulder(i*961-440,5160+(i%3)*88,950,350+(i%4)*130,'#243f42',i+11))
 return t
}

// 堡墙前的廊桥、崖松、潭边浅滩和吊索。
function ledges(){
 let f=jitter(171),s=''
 function railing(x,y,w,red=false){
 let col=red?'#824737':'#465956',n=Math.max(2,Math.floor(w/101))
 return group(x,y,1,rect(0,0,w,29,col)+rect(0,0,w,8,'#b7b08c')+rect(0,-65,w,10,col)+rect(0,-26,w,6,col)+seq(n+1,j=>rect(w*j/n-6,-90,12,97,col)+circ(w*j/n,-92,8,'#c4b686')))
 }
 s+=railing(4565,3068,1570)+railing(1336,3156,680)+railing(6500,3265,1540,true)
 s+=seq(2,k=>group(4090,1680+560*k,1,lines('M0 0Q180 152 431 10',ink,6)+seq(5,j=>group(65+j*68,35+31*Math.sin(j/4*3.14),1,path('M0 0H44L46 97L-2 104Z',[light,'#829595','#a49276'][j%3])))))

 s+=cedar(5730,3540,1.26,'#293f3e',17)+cedar(5950,3500,.8,'#466059',20)+cedar(1440,3490,.72,'#37584d',31)
 s+=lines('M5720 3490Q5780 3690 5460 3830T5170 4230M5730 3510Q5885 3710 5650 4000T5490 4300','#26393a',25)
 s+=seq(16,i=>group(4810+i*33,4226-i*51,1,rect(0,0,9,85,ink)+circ(5,0,10,'#b6ad8d')))+lines('M4812 4226L5312 3456',ink,12)
 for(let [x,y,w] of [[790,3760,720],[920,4330,650],[1160,3370,1070],[2750,3370,620],[5500,3475,1180],[7600,3330,1140],[8820,4150,510],[2000,4370,640],[3710,4400,340]]){
 let col=['#4a6860','#768460','#526e5a','#8e976a']
 s+=group(x,y,1,seq(29,k=>{let a=f()*w,b=32+f()*68;return oval(a,Math.sin(k*33)*17-12,b,b*.66,col[k%4])})+seq(13,k=>lines(`M${f()*w} 4q23 10 5 ${f()*120}`,col[k%4],9)))
 }
 s+=seq(17,i=>group(2130+i*133,4200+f()*240,1,drift('shine',rect(-62,0,158,5,'#bdcfb4')+rect(-11,11,101,5,'#81a192'),i,37)))
 s+=seq(22,i=>group(8480+f()*1080,4300+f()*280,1,oval(0,0,122,10,'#98b7ac')+boulder(-65,1,131,98*f()+23,'#33494c',i)))
 return s
}

// 崖壁上的风化石台。藤蔓自岩缝垂下，石台本身不随风摆动。
function rockShelf(x,y,w,seed){
 let f=jitter(seed)
 let s=path('M-54 18L41 -27H'+(w*.78)+'L'+(w+51)+' -4L'+(w-24)+' 56L'+(w*.3)+' 84L61 61Z','#243b3c')
 s+=path('M-54 18L41 -27H'+(w*.78)+'L'+(w+51)+' -4L'+(w*.67)+' 12L'+(w*.3)+' 37Z','#687463')
 let count=Math.ceil(w/71),long=Math.floor(f()*count)
 s+=seq(count,i=>{
  let len=i===long?195+f()*144:42+f()*121
  let stem='',dx=0,dy=0,phase=f()*6.28
  for(let j=0;dy<len;j++){
   let x=Math.sin(phase+j*1.14)*14,y=dy+31+f()*14
   let side=(j%2?1:-1)*(18+f()*12)
   stem+=lines(`M${dx} ${dy}Q${x} ${dy+16} ${x} ${y}`,'#455b47',5)
   stem+=path(`M${x} ${y}q${side} -7 ${side*.78} 29q${-side} -11 ${-side*.78} -29Z`,j%2?'#7b895b':'#63795b')
   dx=x;dy=y
  }
  return group(14+i*(w-28)/(count-1),0,1,drift('hang',stem,seed+i,1.8))
 })
 s+=seq(12,i=>oval(i*w/12,-15-f()*30,27+f()*52,19+f()*21,['#627859','#8d9765','#456353'][i%3]))
 return group(x,y,1,s)
}

// 普通游玩仅见水线上的石闸和封砖。继续沿用山体底层的岩柱，保留前景的水、石阶与瀑布。
function poolFace(){
 let x=2820,y=4150
 let s=path('M-411 0L-366 -274L-214 -448L109 -479L322 -341L382 0Z','#273c3e')
 s+=path('M-357 0L-328 -253L-168 -391L266 -347L312 -290L323 0Z','#1b3236')
 s+=seq(2,i=>group(i?187:-259,-314,1,rect(0,0,72,314,'#69746a')+rect(45,0,27,314,'#424f4e')+rect(-12,33,96,23,'#364c49')+rect(-13,272,99,42,'#58635b')))
 s+=rect(-304,-357,608,60,'#4d605b')+rect(-334,-377,668,22,'#85907a')+rect(-277,-297,554,22,ink)
 s+=seq(8,i=>rect(-168+i*42,-265,36,266,i%3?'#3f5049':'#46584e'))
 s+=seq(2,i=>rect(-174,-213+i*139,348,24,'#243838')+seq(6,j=>circ(j*60-150,-201+i*139,6,'#858267')))
 s+=rect(-19,-260,38,227,'#253c3c')+circ(0,-153,23,'#7f785a')+circ(0,-122,32,'none','#a59970',9)
 s+=path('M-310 -2L-297 -99L-201 -133L-151 -93L-100 0Z','#334847')+path('M112 0L153 -52L282 -81L334 0Z','#344948')
 return group(x,y,1,s)+rockShelf(2505,3766,349,109)+rockShelf(3630,3578,416,58)
}
function grottoFace(){
 let s=path('M-598 0L-460 -373L-386 -533L-153 -684L217 -659L441 -468L563 -151L646 0Z','#354b4a')
 s+=path('M-542 0L-408 -382L-184 -569L144 -608L352 -505L461 -256L478 0Z','#273d3f')
 // 半埋的券门，石缝随弧度收口。
 s+=path('M-331 0V-211a331 331 0 0 1 662 0V0Z','#6d7565')
 s+=path('M-284 0V-211a284 284 0 0 1 568 0V0Z','#293e40')
 s+=seq(13,i=>`<g transform="rotate(${i*14-84} 0 -211)">`+rect(-3,-544,6,51,'#354644')+'</g>')
 s+='<defs><clipPath id="grotto-brickwork">'+path('M-263 0V-211a263 263 0 0 1 526 0V0Z',ink)+'</clipPath></defs>'
 s+='<g clip-path="url(#grotto-brickwork)">'+seq(9,i=>{
  let y=-60-57*i
  return seq(5,j=>rect((i%2? -347:-280)+j*140,y,134,51,(i+j*3)%5?'#50605b':'#59675f'))
 })+'</g>'
 s+=rect(-35,-353,70,201,'#753e32')+rect(-26,-345,52,180,'#a35840')
 s+=lines('M-15 -330L-9 -318L0 -331L9 -318L15 -330M0 -313V-245L-13 -233M-16 -297H15L-14 -265H14L0 -245L14 -233M-15 -219H14M-12 -209L0 -193L12 -209M0 -226V-186','#d2b077',4)
 s+=seq(3,i=>rect(-317-i*34,-40+31*i,634+i*68,33,'#324849')+rect(-317-i*34,-40+31*i,634+i*68,12,'#778172'))
 s+=boulder(-668,64,494,271,'#3b5250',26)+boulder(235,65,344,187,'#394e4c',1)
 return group(6830,4330,1,s)+rockShelf(6430,3725,341,31)+rockShelf(7450,3890,506,17)
}

// 山腹按潭、石阶、画窟三处地形连为一体。
function undercroft(){
 let f=jitter(303)
 let t=path('M430 4400L830 3610L1380 3140L3750 3100L4390 2540L6320 2470L7350 2900L8490 2850L9290 3630L9610 4480Z','#394f50')
 t+=seq(62,k=>boulder(720+132*k,4390+f()*155,250+f()*519,757+f()*620,['#415452','#54655d','#35494a'][k%3],k+34))
 t+='<g class="cave-face">'+poolFace()+'</g><g class="cave-inside">'
 t+=path('M1640 4280L1720 3760L2070 3470L3100 3380H4060L4550 3570L4820 4120L4580 4330Z','#172f36')
 t+=rect(1830,3570,2500,67,ink)+rect(2080,3510,2040,46,'#596a5f')
 t+=seq(6,i=>group(2130+i*411,3620,1,rect(-39,0,81,616,'#3c514f')+rect(-65,8,134,41,'#627166')+rect(-72,540,146,67,'#5e7164')))
 t+=seq(5,i=>group(2310+i*403,3600+(i%2)*77,1,rect(-4,-82,8,190,'#b2a57a')+path('M-42 119Q0 68 42 119L68 270L97 315Q0 288 -97 315L-68 270Z','#568179','#adab80',9)+rect(-61,210,122,10,'#c7b583')+circ(0,164,22,'none','#a9ae8a',9)))
 t+='</g>'
 t+=path('M1350 4330L2030 4150L4400 4135L4990 4470L2110 4550Z','#3c7976')+seq(8,k=>drift('water',seq(10,j=>rect(1880+f()*2500,4170+f()*276,36+f()*121,5,'#b4d8c29a')),k,59))
 t+='<g class="cave-face">'+grottoFace()+'</g><g class="cave-inside">'
 t+=group(5790,4300,1,path('M0 0V-358Q0 -952 760 -952H2010Q2690 -948 2690 -371V0Z','#152e33')+path('M130 0V-312Q130 -834 745 -834H1930Q2560 -834 2560 -320V0Z','#805443','#b87d57',31)+path('M285 0V-365Q285 -706 862 -706H1830Q2375 -706 2375 -335V0Z','#ba9369')+circ(1330,-396,170,'#a15441')+seq(6,i=>group(490+i*316,-172+i%2*52,1,lines('M0 0Q126 -39 161 -182Q192 -250 246 -207L219 -128M133 -130L84 0M125 -104L170 0','#70473e',25)+lines('M14 -247Q166 -296 154 -178T57 -139','#8f5541',16)))+rect(0,-29,2690,48,ink))
 t+='</g>'
 t+=seq(16,i=>boulder(800+540*i,4480+f()*177,420+f()*380,138+f()*186,ink,i+2))
 t+=cataract(4290,2930,162,1294)+cataract(8770,2420,163,1780)
 t+=seq(9,i=>group(5360-i*77,3410+i*100,1,seq(5,k=>rect(-k*16,k*20,388,22,'#8e998a'))))
 return t
}

// 同一条地籍记录决定墙线、屋顶、窗距与分间图。
function terraces(){
 let art=''
 function arcade(x,y,w,h,n){
 let dx=w/n
 let t=rect(0,0,w,h,'#788476')+rect(0,0,w,26,'#414d4c')
 for(let j=0;j<n;j++){
 let a=j*dx+dx*.13,b=dx*.74,r=b*.5,k=h*.52
 t+=path(`M${a} ${h}V${k}a${r} ${r} 0 0 1 ${b} 0V${h}Z`,'#23393b','#b2ad90',12)
 }
 return group(x,y,1,t)
 }
 function wing(e,k,style,tile=0){
 let [,x,y,h,...widths]=wings[e][k],w=widths.reduce((a,b)=>a+b),pen=0
 let [wall,wood,shutter]={
 plaster:['#dfd7bf','#4c5751','#708377'],cedar:['#9b7958','#443e37','#635044'],
 red:['#a35a43','#643a30','#774030'],ash:['#a2aaa0','#455956','#687b72'],
 stone:['#687468','#394945','#435550'],white:['#c9c7af','#414f4b','#546863']
 }[style]
 let s=rect(0,0,w,h,wall)+rect(0,h*.8,w,h*.2,shutter)+rect(0,20,w,56,'#24303025')
 widths.forEach((v,j)=>{
 let broad=(e+j+k)%3===0,wh=h*.4,ww=v*(broad?.66:.43),left=(v-ww)*.5
 let t=rect(0,0,14,h,wood)
 if(style==='red'||style==='cedar')t+=rect(24,0,19,h,wood)+rect(24,59,v-21,23,wood)
 if((e===3&&k===2&&j===3)||(e===5&&k===0&&j===0)||(e===3&&k===3&&j===1)||(e===2&&k===2&&j===0)||(e===4&&k===0&&j===1)){
 let a=v*.25,r=v*.25
 t+=path(`M${a} ${h}V${h*.52}a${r} ${r} 0 0 1 ${r*2} 0V${h}Z`,wood)+rect(a+18,h*.51,r*2-36,h*.49,'#29413e')+
 rect(a+39,h*.57,r*2-78,h*.37,'#856344')+rect(v*.5-5,h*.52,12,h*.48,wood)+circ(v*.5-29,h*.73,9,'#ebc190')+circ(v*.5+29,h*.73,9,'#ebc190')
 }else if(e===3&&k===1&&j===1||e===2&&k===0&&j===0||e===0&&k===0&&j===1){
 let r=h*.31
 t+=circ(v*.5,h*.47,r,wood)+circ(v*.5,h*.47,r-19,'#95a99a')+group(v*.5-95,h*.73,1.08,pine(50,0,1.36,'#3d5854',j))
 }else if(style==='stone'){
 let a=v*.24,r=v*.23
 t+=path(`M${a} ${h-20}V${h*.51}a${r} ${r} 0 0 1 ${r*2} 0V${h-20}Z`,'#203738','#a09b81',13)+rect(a+57,h*.5,r*2-114,h*.41,'#384a45')
 }else{
 let n=broad?6:3
 t+=group(left,h*.27,1,rect(-15,-18,ww+30,wh+34,wood)+rect(0,0,ww,wh,(j+e*2+k)%4===1?'#d8b37c':shutter)+
 seq(n,i=>rect(i*ww/n,0,10,wh,wood))+rect(0,wh*.4,ww,9,wood)+rect(-32,wh+10,ww+64,15,wood))
 }
 if(k%2===1&&style!=='stone')t+=rect(20,h-88,v-8,12,wood)+seq(6,l=>rect(27+l*(v-32)/6,h-94,9,91,wood))
 s+=group(pen,0,1,t);pen+=v
 })
 s+=rect(0,1,w,18,wood)+rect(-5,h-25,w+10,25,wood)
 if(tile)s+=eaves(0,0,w,tile,ink,style==='red'?'#bc9f68':'#979d86',style==='red')
 return group(x,y,1,s)
 }
 // 山脊的主楼留在望台下方，两翼逐层向西退。
 art+=masonry(4000,3020,3700,2300,'#90947c')
 art+=wing(3,0,'plaster',279)+wing(3,1,'white',132)+wing(3,2,'plaster',0)+wing(3,3,'cedar',0)
 art+=group(3310,3700,1,cedar(0,680,2,'#34584d',1))+cedar(5310,4810,1.7,'#465c4b',15)
 art+=masonry(2430,5530,1320,610,'#758676')+wing(0,0,'ash',188)+wing(0,1,'white')+
 eaves(3060,5762,856,163)+eaves(3975,4870,640,137)+eaves(4570,4740,1010,194)+eaves(5550,5190,359,97)
 art+=rect(4140,4360,82,543,'#855f4d')+rect(4125,4337,113,36,'#664c43')+rect(4152,4390,9,383,'#b38963')
 art+=arcade(6030,6270,2190,524,5)+wing(5,0,'plaster',122)+wing(5,1,'white')+wing(5,2,'stone')
 art+=arcade(9120,6110,3200,512,6)+wing(5,3,'plaster')+wing(5,4,'cedar')
 art+=masonry(9160,3100,2930,1740,'#b2b299')+wing(1,0,'white',0)
 art+=group(9740,3110,1,eaves(0,670,178,90)+eaves(1600,695,272,95))
 art+=cedar(9360,4750,2.25,'#385745',6)+cedar(12140,4750,2.55,'#3b584e',1)
 // 东边的戏台越过矮墙，贴着水轮坊与晒台。
 art+=masonry(13120,2630,3060,3300,'#99846c')+wing(2,0,'red',408)+wing(2,1,'cedar')+
 wing(2,2,'plaster',203)+wing(2,3,'red')+eaves(14690,3515,1510,172,ink,'#c7a568',true)
 art+=wing(6,0,'red')+wing(6,1,'stone')
 art+=masonry(16300,4510,2130,2120,'#536359')+wing(4,0,'white',228)+wing(4,1,'cedar')+wing(4,2,'stone')
 art+=cedar(12940,4150,1.91,'#38574e',9)+cedar(16640,4240,2.24,'#36534b',11)
 art+=seq(3,k=>rect(8580,1330+350*k,60,184,slate))
 return art
}
function waterworks(){
 let t=cataract(8800,2600,146,1530)+paddle(8840,2900,317)
 t+=group(8560,3400,1,rect(-45,0,590,44,slate)+rect(15,35,398,413,'#33484b')+rect(48,66,327,326,'#63746c')+
 seq(4,k=>rect(57+86*k,68,31,323,'#3c4c49'))+cataract(45,355,329,498)+rect(-21,376,468,29,ink)+rect(35,283,359,27,'#36433d'))
 return t
}

function gardens(){
 let f=jitter(66)
 function gable(x,y,w,h){
 return group(x,y,1,path(`M0 0L${w*.5} ${-h}L${w} 0Z`,'#9fb5a7',ink,15)+seq(9,k=>{
 const v=(k+1)/10
 return rect(v*w-5,-2*h*Math.min(v,1-v),10,2*h*Math.min(v,1-v),slate)
 })+rect(-12,-7,w+24,24,ink)+lines(`M-39 17L${w*.5} ${-h-22}L${w+39} 17`,ink,23))
 }
 function maple(x,y,k){
 let s=path('M-29 0L-8 -184L-83 -308L-68 -331L2 -238L61 -431L67 -332L27 -168L15 0Z','#473f36')
 for(let j=0;j<7;j++){
 let a=Math.cos(j*2.7)*(200+f()*112),b=-298-f()*253
 s+=lines(`M0 -161Q${a} -228 ${a} ${b}`,'#493f35',14)
 s+=seq(13,m=>oval(a+f()*201-100,b+f()*83-53,32+f()*84,15+f()*39,['#ae5741','#874637','#b46d4a','#c18055'][m%4]))
 }
 return group(x,y,k,drift('bough',s,x,1.63))
 }
 let s=eaves(3710,3375,1480,312)+eaves(5200,3375,1450,190)+eaves(6650,3375,1290,108)
 s+=eaves(9410,2545,708,147)+gable(10140,2545,1455,493)+eaves(11600,2545,650,126)
 s+=eaves(9115,4880,614,141)+eaves(11605,4880,673,160)+eaves(13340,5410,1330,118)
 s+=seq(6,i=>lantern(13820+i*423,2272,128))+seq(4,i=>lantern(12830+i*838,5500,102))
 s+=group(14030,2260,1.3,rect(0,0,490,152,ink)+sign('留 春 園',248,111,102,'#e1bd78'))
 s+=cedar(3800,4660,2.88,'#314e44',76)+maple(3190,4650,1.7)+maple(12840,4200,1.95)+cedar(16430,4430,2.7,'#40564c',24)
 s+=group(8240,5060,1,seq(3,k=>rect(k*378,-253,23,263,ink))+lines('M0 -222Q186 -110 385 -222Q580 -112 777 -222',slate,11))
 s+=seq(14,l=>rect(2850+l*16,5660+l*32,220,34,slate)+rect(2850+l*16,5660+l*32,220,6,'#a99d7f'))
 s+=seq(10,l=>rect(9070+l*40,4740+l*27,240,28,slate)+rect(9070+l*40,4740+l*27,240,5,light))
 s+=seq(4,k=>group(1800+k*616,6640+Math.sin(k*2)*161,1,path('M0 228V0A160 160 0 0 1 320 0V228Z',ink,'#7c8476',20)+rect(61,26,198,200,'#4e6059')+rect(118,41,84,108,'#c19765')))
 return s
}
