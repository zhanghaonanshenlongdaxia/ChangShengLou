// 把实物、书封和技艺画在同一套木刻坐标里。大轮廓取物形，纹样与动作随出处变化。
const carver=(()=>{
 const ink='#192e36',paper='#f7e6bd',wheat='#f4bf66',red='#bb4937',jade='#5cb5a2',white='#fff4d3'
 const dyes=['#b54b3a','#408b83','#b37e3c','#625184','#7e984d','#4383a4','#97466a','#aa6337']
 const tint=['#ffde97','#7acfc2','#ced8a4','#ffa57a','#c4bcf1','#ece1b6','#accee5']
 const absKey=s=>Array.from(s).reduce((a,c)=>(Math.imul(a,31)+c.codePointAt(0))>>>0,7)
 const turn=(d,body,x=32,y=32)=>`<g transform="rotate(${d} ${x} ${y})">${body}</g>`
 const ring=(x,y,r,c=ink,w=2)=>circ(x,y,r,'none',c,w)
 const tile=(x,y,w,h,c)=>rect(x,y,w,h,ink,2)+rect(x+2,y+2,w-4,h-4,c,1)
 const star=(x,y,s,c)=>group(x,y,s,path('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9',c))
 const fill=(d,color)=>path(d,color,ink,2)
 const curve=(d,c=ink,w=2)=>lines(d,c,w)
 const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${ink}" stroke-width="1.8"/>`
 const repeat=(n,body,x=32,y=32)=>seq(n,i=>turn(i*360/n,body,x,y))
 const template={
  纸张:'paper',文具:'book',留底:'photo',凭证:'card',契据:'paper',账簿:'book',信笺:'letter',图纸:'chart',稿件:'paper',手稿:'paper',封套:'letter',曲谱:'book',书匣:'box',织物:'cloth',布料:'cloth',皮料:'cloth',衣物:'coat',
  油料:'jar',水样:'bottle',胶料:'jar',漆料:'jar',树脂:'cut',墨彩:'bowl',颜料:'bowl',土料:'cut',茶料:'leaf',香料:'aroma',蜡材:'wax',食材:'pouch',花材:'bud',草材:'leaf',贝材:'shell',陶料:'jar',片基:'photo',玻璃:'prism',石料:'stone',木材:'log',竹材:'bamboo',金属:'metal',线绳:'cord',纤维:'cord',饮品:'drink',食物:'cake',录音:'tape',相片:'photo',钥匙:'key'
 }
 const shapes=[
 [/壶|漏箭|更漏/,'jug'],[/铃|钟/,'bell'],[/秤|量勺|水瓢|香匙|斛|砚瓢/,'spoon'],[/盏|杯|碗|碟|钵|水盂|茶托|盘|盆/,'dish'],[/人面|面具|画胎/,'mask'],[/灯|龛|烛/,'lamp'],[/瓶|罐|香熏|烟罩/,'jar'],[/木人|陶乐手|俑/,'person'],[/手模|掌片|指节/,'hand'],[/镜|透镜/,'mirror'],[/棱|光片/,'prism'],[/相机|取景/,'camera'],
 [/框|窗|花格|屏风|纸屏|帘/,'frame'],[/架|撑|踏板|梯/,'stand'],[/家门|屋|门院|屋脊|瓦/,'house'],[/轮|磨芯|磨盘/,'wheel'],[/绳|带尾|络头|结|墨线|引声线/,'cord'],[/印章|封检|空印|灰印|印面|藏印/,'stamp'],[/钥匙/,'key'],[/匣|函|箱|墨斗|屉/,'box'],[/条|尺|规|木签|竹签|拍板|木牌|字楔|签|筹/,'rule'],
 [/书刀|笔|锯|针|条|棕擦|棕刷|影刷|软刷|扑子/,'brush'],[/丝|衣|领|衫|襟|袖|帘/,'coat'],[/幡|旗/,'flag'],[/枕|垫|席|草座/,'pillow'],[/履|鞋/,'shoe'],[/管|筒|浮箭|哨|簧|木轴|双口/,'pipes'],[/杖|槌|扳手|钩|铜锤|弓/,'hook'],[/印契|契|版|纸|回信|拓|谱|本|序|簿|册|书|票|帖|简|图|字|跋|卷/,'book'],
 [/袋|包|囊|筐/,'pouch'],[/座牌|牌|座|木主|封/,'card'],[/花|愿叶/,'bud'],[/榫|母模|木样|比样/,'joint'],[/石|磬|泥|鳞|苔/,'stone'],[/绷子|箍|盘|扣|环|坠/,'ring'],[/木|销|楔|梁|版|柱/,'log'],[/夹|板|型/,'clip']
 ]
 // 过界时要能隔着抽屉认出整件物品。每一幅留出上下两像素，不叠数值。
 const proofArt={
  停秒表:()=>ring(32,10,7,ink,2.4)+tile(26,9,12,10,wheat)+turn(38,tile(27,8,11,7,red),32,35)+
   circ(32,36,24,wheat,ink,2.6)+circ(32,36,20,paper,ink,1.8)+repeat(12,rect(31,18,2,4,ink),32,36)+
   ring(32,46,5,ink,1.4)+curve('M32 46v-3 M32 36l10 -4',ink,2.6)+curve('M32 39V19',red,2)+circ(32,36,2.5,ink),
  分影片:()=>turn(-12,tile(7,7,35,46,'#224c57')+rect(11,12,26,34,'#7abcd2')+circ(22,25,7,ink)+path('M12 43Q21 20 34 43Z',ink))+
   turn(8,tile(23,11,34,45,paper)+rect(26,14,28,34,'#7b6775')+circ(41,25,7,wheat)+path('M29 45Q39 20 51 45Z',paper)+
    seq(4,i=>rect(28+i*6,50,4,3,ink)))+curve('M31 8L22 54',white,2),
  三户香簿:()=>turn(-5,tile(10,9,47,50,wheat)+tile(8,6,46,49,'#923d32')+
   curve('M15 7V53M10 15h10M10 31h10M10 47h10',paper,1.8)+seq(3,i=>group(23+9*i,13,1,
    rect(0,i===1?-5:0,7,33,paper,1)+curve('M3 5v10',ink,1.2)+rect(1,i===1?22:27,5,4,red)))),
  七节木样:()=>ring(32,14,11,ink,2)+circ(32,14,9,wheat)+tile(24,22,16,19,'#b67342')+
   curve('M30 14h1m5 0h1',ink,2)+curve('M12 13L16 28 26 25M38 26L48 35 56 24 M29 38L17 47 12 57 M36 39L44 46 45 58',ink,8)+
   curve('M12 13L16 28 26 25M38 26L48 35 56 24 M29 38L17 47 12 57 M36 39L44 46 45 58',wheat,5)+
   [[16,28],[26,25],[38,26],[48,35],[32,37],[17,47],[44,46]].map(([x,y])=>circ(x,y,3,red,ink,1.2)).join(''),
  双向浮尺:()=>turn(33,tile(25,2,14,60,wheat)+seq(11,j=>rect(27,6+5*j,j%2?4:8,1.7,ink)))+
   curve('M4 37Q11 33 18 37T32 37T46 37T60 37M6 48Q13 44 20 48T34 48T48 48',ink,5)+
   curve('M4 37Q11 33 18 37T32 37T46 37T60 37M6 48Q13 44 20 48T34 48T48 48',jade,2.5)+
   path('M7 25h10v-6l9 8-9 7v-5H7ZM56 21H46v-6L36 23l10 7v-5h10Z',red),
  无主藏印:()=>turn(12,tile(8,18,36,37,red)+rect(13,23,26,27,paper)+curve('M23 23v9h-5v12M29 49V36h6V24',red,3)+
   tile(6,5,40,16,'#447567')+curve('M12 15H39',jade,2))+turn(-12,tile(32,34,25,24,paper)+ring(44,46,8,red,2)),
  留衣香饼:()=>fill('M9 49V19L22 8H42L55 19V49H42V56H22V49Z','#704865')+curve('M22 8L42 26M42 8L22 26',paper,2)+
   circ(33,38,19,'#97562d',ink,2)+ring(33,38,14,wheat,1.6)+repeat(6,path('M33 26L36 32L33 35L30 32Z',wheat),33,38)+
   circ(33,38,3,ink)+curve('M35 17Q28 14 35 10T35 3',white,2.2),
  画内归路:()=>turn(-6,tile(13,6,39,51,paper)+tile(7,3,51,7,'#985f40')+tile(7,55,51,7,'#985f40')+
   circ(38,23,8,red)+path('M15 40L29 17L39 35L44 28L50 40V53H15Z','#365e59')+
   path('M25 54Q46 45 30 40T30 30Q27 35 38 39T39 54Z',wheat)+star(20,18,.54,ink)),
  随水灯:()=>curve('M5 53Q12 50 19 53T33 53T47 53T60 53M14 59H48',ink,2.8)+
   fill('M3 35L30 41L60 34L49 48H17Z','#447869')+fill('M17 37L9 16L32 32L55 16L47 37L32 44Z','#c85347')+
   fill('M31 39Q13 28 27 16L28 23Q36 14 32 4Q52 19 42 34Z',wheat)+path('M32 36Q26 32 36 21Q42 36 32 36Z',white),
  两面梦枕:()=>turn(-8,fill('M4 10Q32 17 58 10L53 34L59 52Q32 47 5 54L9 32Z','#60608d')+
   curve('M9 16Q32 22 53 16M10 48Q32 41 54 46',paper,1.5)+
   path('M32 19Q12 16 15 34Q18 47 32 43Q16 33 32 19Z',wheat)+
   curve('M32 19V43',paper)+circ(42,31,7,paper)+star(49,23,.5,paper)),
  压声结:()=>curve('M24 43L20 58M37 43L43 59',ink,6)+curve('M24 43L20 58M37 43L43 59',red,3)+
   seq(4,j=>turn(j*90,path('M25 28Q18 5 32 5T39 28L28 39',ink,ink,7)+curve('M25 28Q18 5 32 5T39 28L28 39','#da6550',4),32,28))+
   turn(45,tile(23,19,18,18,wheat),32,28)+circ(32,28,4,ink),
  回山绳规:()=>fill('M7 45L21 19 28 30 39 12 57 45Z','#397669')+curve('M16 28L21 19 27 30M32 24L39 12 46 24',paper,2)+
   ring(32,32,25,ink,7)+ring(32,32,25,wheat,4)+repeat(12,curve('M30 5l4 4',ink,1.65))+
   curve('M4 52Q13 55 18 43Q37 44 37 39T59 32',red,3)+circ(18,43,4,paper,ink,2)
 }
 // 第一座调查站，接触最早的一批工具。
 const bureau={
  重戳夹:()=>turn(-10,tile(8,10,47,45,paper)+curve('M16 20h18M16 27h25M16 34h17',ink)+
   ring(32,38,12,red,2.4)+ring(39,38,12,red,2.4)+curve('M15 27V10Q20-1 24 10V24Q21 29 19 24V10','#4e7362',3)),
  对孔轮:()=>ring(32,32,28,ink,3)+circ(32,32,26,'#496773')+repeat(6,circ(32,16,6,paper,ink,2))+
   ring(32,32,6,wheat,3)+curve('M32 32L51 13',red,2),
  透墙折尺:()=>turn(33,tile(12,9,13,51,wheat)+seq(9,i=>rect(15,13+5*i,i%2?7:4,2,ink))+
   turn(-77,tile(12,9,13,45,paper)+seq(7,i=>rect(15,14+5*i,i%2?7:4,2,ink)),18,15)+circ(18,15,4,red,ink,1.4)),
  引声线:()=>curve('M10 19C0 73 60 59 45 30C40 19 17 26 20 40S61 62 55 15',ink,6)+
   curve('M10 19C0 73 60 59 45 30C40 19 17 26 20 40S61 62 55 15',jade,2.8)+
   [4,48].map((x,i)=>group(x,i*4,1,tile(0,11,13,17,i?red:paper)+tile(4,3,6,12,wheat))).join(''),
  单齿扳手:()=>turn(40,fill('M29 56V30Q14 15 26 4V17H38V4Q50 11 36 29L38 56Q33 62 29 56Z','#94b0ac')+ring(33,54,2.4)+curve('M28 34H38',red,4)),
  双号索引夹:()=>turn(4,tile(8,12,49,45,paper)+tile(11,7,43,23,'#577970')+rect(18,4,19,7,wheat)+
   tile(6,23,49,35,'#b35942')+tile(11,29,17,22,paper)+tile(32,29,17,22,paper)+curve('M16 34h7l-4 12M36 34h7l-4 12',ink,2)),
  掌纹取景框:()=>tile(4,9,56,46,ink)+rect(8,13,48,38,'#74aa9e')+curve('M15 25v-6h7M42 19h8v6M15 39v6h7M49 39v6h-7',paper,2)+
   curve('M22 39V29Q32 9 42 29V38 M27 42V31Q32 17 37 31V41 M32 43V31',ink,2.4),
  空白蜡筒:()=>fill('M14 13Q32 0 50 13V51Q32 65 14 51Z','#ac744c')+oval(32,13,18,8,wheat)+oval(32,13,10,4,ink)+
   seq(6,i=>curve('M16 '+(24+i*5)+'q16 8 32 0',i===4?red:paper,1.3)),
  怀中表:()=>turn(19,proofArt.停秒表())+curve('M14 12Q18 0 33 8T60 27',ink,3.8)+curve('M14 12Q18 0 33 8T60 27',wheat),
  四檐水尺:()=>tile(26,4,12,55,wheat)+seq(9,j=>rect(27,10+5*j,j%2?4:8,1.5,ink))+
   seq(2,j=>group(0,j*15,1,fill('M4 23Q15 20 24 10L32 16L40 10Q49 20 60 23L54 29H10Z',j?'#56837c':'#76b8af')))+
   curve('M4 33V42M60 33V42M10 46V53M54 46V53',ink,3)
 }
 function weave(body,r){
  const key=r.code,rad=absKey(key)%4+4
  const trail=repeat(rad,curve('M32 7q-8 4 0 9q8-5 0-9',paper,1.8))
  return '<g data-weave="'+key+'">'+group(0,0,1,ring(32,32,27,aspectColors[r.pair[1]],5)+
   ring(32,32,26,wheat,1.5)+trail)+group(5,5,.84,body)+'</g>'
 }
 function figure(name,family,source='',override=''){
  if(proofArt[name])return proofArt[name]()
  if(bureau[name])return bureau[name]()
  if(name==='晨间花露')return tile(24,7,16,9,wheat)+fill('M24 16H40V26Q64 53 41 57H23Q0 53 24 26Z',jade)+group(32,40,1,repeat(5,oval(0,-6,3,6,paper),0,0)+circ(0,0,4,wheat))
  if(name==='藏书家印单')return tile(12,4,40,56,paper)+seq(4,i=>tile(18+16*(i%2),14+18*Math.floor(i/2),13,14,red)+curve('M'+(21+16*(i%2))+' '+(19+18*Math.floor(i/2))+'h6v5',paper,1.4))
  if(name==='三圈相交图')return tile(7,6,50,53,paper)+ring(32,25,13,ink)+ring(23,39,13,red)+ring(41,39,13,jade)+circ(32,34,3,ink)
  const n=absKey(name+source),a=dyes[n%dyes.length],b=tint[(n>>>6)%tint.length],c=[wheat,white,jade][(n>>>10)%3]
  const zig=(n%5)+3,off=(n>>>13)%9
  const pat=(x,y,s=.7)=>group(x,y,s,repeat(zig,fill('M29 23L32 15 35 23 32 29Z',c))+circ(32,32,5,a,ink,1.4))
  const flower=(x,y,s)=>group(x-32*s,y-32*s,s,pat(0,0,1))
  const kind=override||template[family]||shapes.find(([re])=>re.test(name))?.[1]||['tablet','disc','float','splint','clip','chart'][n%6]
  const score=seq(3,i=>curve('M21 '+(22+7*i)+'h'+(12+((n>>i*3)&7)),ink,2))
  const check=seq(6,i=>rect(15+i*6,27,1.7,i%2?7:4,ink))
  const crest=flower(32,34,.78)
  const flank=fill('M12 54L14 17Q30 9 50 17L52 54Z',a)+tile(10,48,44,8,c)
  const band=curve('M13 40H51',b,3)+curve('M17 44H47',ink,2)
  let pic
  switch(kind){
   case 'key':pic=tile(9,8,46,49,a)+seq(2,i=>group(15+19*i,i*6+12,1,circ(7,7,6,c,ink,2)+ring(7,7,2)+curve('M7 14V34M8 32H14M8 27H12',c,4)));break
   case 'card':pic=turn(-8,tile(10,13,44,43,b)+tile(16,19,32,24,paper)+flower(31,30,.59)+curve('M19 48H43',ink)+curve('M29 17Q21 3 35 5T34 17',a,3));break
   case 'paper':case 'chart':pic=turn(-8,tile(11,7,39,50,b))+turn(4,tile(15,9,38,49,paper)+curve('M21 16H45',a,3)+score+(kind==='chart'?curve('M23 45l7 -6 6 4 9 -10',a):rect(34,42,11,10,red)));break
   case 'letter':pic=turn(7,tile(12,5,39,42,paper)+score)+tile(5,20,54,35,b)+curve('M6 22L32 42L58 22M6 53L24 36M39 37L57 53')+circ(32,38,6,red,ink);break
   case 'photo':pic=turn(-9,tile(10,7,45,51,paper)+tile(14,11,37,35,a)+path('M16 43L24 29L31 34L38 23L49 43Z',b)+circ(23+off,21,5,wheat)+curve('M23 51H41',ink));break
   case 'book':pic=turn(6,tile(10,7,44,52,paper)+tile(9,5,43,50,a)+curve('M16 7V53M10 15H20M10 30H20M10 46H20',c)+tile(34,9,13,27,paper)+flower(30,40,.64));break
   case 'tape':pic=tile(3,14,58,37,a)+tile(7,18,50,21,b)+seq(2,j=>circ(20+j*24,28,8,ink)+circ(20+j*24,28,3,c))+curve('M18 45H45',paper,3);break
   case 'coat':pic=fill('M21 8L10 15L2 36L12 42L18 33L16 57H48L46 33L52 42L62 36L54 15L43 8L32 14Z',a)+curve('M21 10L45 37M43 10L19 37V55M18 39H46',b,3)+flower(35,45,.4);break
   case 'pillow':case 'cloth':pic=turn(-8,fill('M9 10Q32 17 56 10Q51 31 56 54Q31 49 9 54Q13 30 9 10Z',b)+tile(14,17,36,29,a)+flower(32,31,.85)+seq(6,i=>rect(11+7*i,51,3,7,c)));break
   case 'shoe':pic=turn(-28,fill('M6 28Q4 14 29 18L47 20Q62 25 58 41Q57 54 28 47Q4 47 6 28Z',a)+oval(39,33,13,10,b)+curve('M17 23L19 41M23 20L25 43',c,3));break
   case 'joint':pic=fill('M5 8H40V22L53 18V46L40 42V56H5Z',b)+fill('M60 7H43V18L56 14V49L43 46V57H60Z',a)+curve('M11 20H32M11 27H26M11 34H33',a);break
   case 'house':pic=tile(11,29,42,27,b)+tile(26,35,12,21,a)+fill('M3 32Q17 28 24 11H40Q47 27 61 32L57 38Q32 32 7 38Z',a)+curve('M9 30H54M29 15H35',wheat,2);break
   case 'clip':pic=tile(12,12,41,46,paper)+tile(8,19,48,17,a)+tile(23,6,18,21,b)+ring(32,15,4)+score+rect(30,43,14,7,red);break
   case 'frame':pic=tile(6,7,53,49,b)+tile(11,12,43,39,a)+curve('M12 32H52M32 13V50M12 16L49 50M51 15L14 48',c,2)+flower(32,32,.74);break
   case 'stand':pic=curve('M10 57L21 8M54 57L43 8',ink,8)+curve('M10 57L21 8M54 57L43 8',a,5)+seq(3,i=>tile(9-i*2,11+i*16,46+i*4,9,b));break
   case 'stamp':pic=circ(32,14,10,a,ink,2)+tile(22,19,20,12,b)+tile(12,25,40,22,a)+tile(8,45,48,10,red)+curve('M21 38H42M28 31V43M37 31V43',wheat);break
   case 'pouch':pic=fill('M17 8L32 12L47 8L42 20Q74 58 37 58H23Q0 57 11 35L22 20Z',a)+curve('M16 19H47',c,4)+flower(32,39,.84);break
   case 'wax':pic=seq(3,j=>group(9+15*j,(j===1?4:11),1,tile(0,12,15,38,[a,b,c][j])+curve('M7 12V6')+rect(3,17,3,22,'#fff8')));break
   case 'bottle':case 'jar':pic=fill('M22 14H42V23Q64 31 48 56H16Q0 31 22 23Z',kind==='bottle'?jade:a)+tile(18,9,28,9,b)+band+flower(32,38,.68);break
   case 'cut':case 'prism':case 'stone':pic=fill('M6 43L14 18L32 7L55 19L60 42L42 54L18 54Z',b)+fill('M6 43L26 30L55 19L47 38L42 54L18 54Z',a)+curve('M15 18L26 30L42 54M26 30L35 11M44 39L58 42',c);break
   case 'shell':pic=fill('M30 55Q1 42 5 25Q11 4 32 10Q53 4 59 25Q62 41 36 55Z',b)+seq(5,j=>curve('M33 53L'+(11+10*j)+' '+(16+(j-2)**2*2),a));break
   case 'aroma':pic=tile(13,40,38,16,a)+seq(4,j=>turn(32,oval(32,36-j*7,16-j*2,6,c)))+curve('M28 22Q20 14 30 6M39 23Q31 16 40 10',paper,2);break
   case 'leaf':case 'bud':pic=curve('M17 58Q23 31 48 12',ink,4)+fill('M20 50Q10 51 9 26Q25 23 24 41Q31 28 54 37Q41 55 20 50Z',jade)+fill('M28 34Q14 8 49 5L53 16Q38 35 28 34Z',b)+(kind==='bud'?flower(39,20,.89):curve('M18 55L45 11',paper));break
   case 'bamboo':case 'log':pic=seq(3,j=>turn(-24+j*6,group(7+j*15,(j===1?1:6),1,tile(0,6,16,46,[a,b,wheat][j])+oval(8,7,7,4,c)+curve('M4 13V45M12 21V42',ink,1.1)+(kind==='bamboo'?tile(-1,23,18,7,jade):''))));break
   case 'metal':pic=seq(3,i=>group(7+i*2,39-i*12,1,fill('M0 5L13 -3H45L33 5V13H0Z',b)+fill('M33 5L45 -3V5L33 13Z',a)+curve('M4 6H29',white)));break
   case 'cord':pic=curve('M32 48Q24 62 8 55M14 20Q38 5 55 16',b,3)+repeat(4,oval(32,32,10,23,a))+ring(32,32,14,c,3)+circ(32,32,7,b,ink);break
   case 'cake':pic=oval(32,45,28,10,jade)+seq(3,j=>group((j-1)*13,j===1?-16:0,1,tile(19,31,26,13,b)+oval(32,30,12,6,wheat)+curve('M29 29H35M32 27V33',a)));break
   case 'drink':case 'dish':case 'bowl':pic=tile(22,50,20,8,b)+fill('M5 28H59Q51 57 32 53Q13 54 5 28Z',a)+oval(32,27,27,6,c)+flower(32,42,.53)+(kind==='drink'?curve('M22 20Q31 15 24 8M36 19Q28 11 39 5',paper,2.4):'');break
   case 'wheel':case 'ring':case 'disc':pic=circ(32,32,25,a,ink,2)+circ(32,32,18,ink,b,2)+repeat(zig+1,curve('M32 13V31',c,3))+circ(32,32,7,b,ink,2);break
   case 'person':pic=circ(32,13,9,b,ink,2)+curve('M29 36L24 57M35 36L41 57M18 45L21 26L44 26L51 39',ink,8)+curve('M29 36L24 57M35 36L41 57M18 45L21 26L44 26L51 39',b,4)+tile(23,21,18,21,a)+star(32,31,.7,wheat);break
   case 'hand':pic=fill('M20 55L7 29L15 25L22 34V11L28 10L32 32L31 5H38L40 31L43 10H50L49 32L52 20L58 21L48 55Z',b)+flower(34,40,.75);break
   case 'mask':pic=fill('M7 10Q32 17 57 10L52 41Q32 72 12 41Z',b)+fill('M14 20L27 25L32 15L37 25L50 20L39 35H25Z',a)+curve('M18 28L25 31M45 28L38 31M28 45L35 45');break
   case 'camera':pic=tile(18,9,24,16,b)+tile(3,18,58,33,a)+circ(32,34,17,c,ink,2)+circ(32,34,12,ink)+circ(38,30,4,white)+rect(8,23,9,5,wheat);break
   case 'bell':pic=ring(32,10,6)+circ(32,52,6,wheat,ink)+fill('M10 48Q18 40 17 24Q31 3 47 24Q46 40 54 48Z',a)+crest+tile(7,44,50,8,b);break
   case 'jug':pic=ring(37,23,17,ink,5)+fill('M19 27L50 24Q63 42 46 55H21Q8 45 4 22L20 34Z',a)+tile(19,20,30,9,b)+flower(37,40,.63);break
   case 'lamp':pic=tile(15,50,34,8,a)+tile(20,21,24,29,wheat)+curve('M26 26V46M38 26V46M31 12V4',ink)+fill('M8 24L24 10H40L56 24Z',a)+star(31,35,.9,white);break
   case 'pipes':pic=turn(14,seq(4,j=>group(7+j*12,[8,2,6,12][j],1,tile(0,6,12,40-j,b)+oval(6,7,5,3,ink)))+tile(5,25,53,8,a));break
   case 'flag':pic=curve('M16 5V60',ink,6)+curve('M16 4V58',wheat,3)+fill('M17 9Q33 1 57 12L49 24L56 39Q32 32 17 38Z',a)+flower(33,22,.75);break
   case 'brush':case 'spoon':case 'hook':pic=turn(38,tile(27,4,10,45,b)+tile(24,30,16,10,a)+(kind==='spoon'?oval(32,48,13,10,c):kind==='hook'?curve('M32 39Q29 64 48 52',ink,6):fill('M25 40Q26 51 18 59Q43 58 38 40Z',a)));break
   case 'rule':pic=turn(-38,tile(3,22,58,20,wheat)+check+ring(10,31,3)+rect(8,36,47,2,a));break
   case 'mirror':pic=turn(30,tile(28,38,9,23,a)+circ(32,25,21,wheat,ink,2)+circ(32,25,16,jade,ink)+curve('M20 26L32 14M25 31L40 16',paper,3));break
   case 'box':pic=tile(7,18,50,36,b)+tile(5,15,54,15,a)+tile(26,24,12,13,wheat)+ring(32,29,2)+curve('M16 32V50M48 32V50',a,4);break
   default:pic=flank+crest
  }
  // 物主的压纹只留在器身内。主形不承载点数或状态标记。
  const x=22+off+(n%13)/7,y=29+(n>>>20)%8+(n%7)/5
  const glint=kind==='paper'||kind==='card'||kind==='book'?curve('M'+x+' 39h'+(off+5),a,1.6):star(x,y,.21+off*.02,white)
  return turn(((n>>>15)%15)-7,pic+glint)
 }
 function badge(a,c=paper){
  if(!markInk[a])return ''
  return `<g color="${c}">${markInk[a].replace('<svg ','<svg x="0" y="0" width="48" height="48" ')}</g>`
 }
 function card(t){
  const n=absKey(t.name||t.attr),a=t.attr||'识',tone=aspectColors[a]
  if(t.cat===1){
   const motif={火:'lamp',香:'aroma',脉:'prism',时:'wheel',身:'person',名:'card',影:'mirror',梦:'pillow',镇:'house',引:'flag',愿:'bud',蜕:'shell'}[a]
   if(!motif)return ''
   return circ(24,24,23,ink,wheat,1)+group(1,1,.72,figure(nameOfAttr(a),Object.keys(template).find(k=>template[k]===motif),a,motif))+star(39,9,.65,paper)
  }
  const r=t.cat===2?bySkill[t.name]:t.cat===8?rooms[t.lesson]:rooms[t.book??t.origin]||byCode[byMemory.get(t.name)?.[3]]
  const src=r?.code||t.name
  if(t.cat===8)return group(4,4,.59,turn((n%29)-14,figure(r?.artifact||t.name,'原物',src+t.name)))+
   curve(['M8 40L23 38 26 41 35 36','M9 35Q15 45 34 39','M10 40H26M16 37L24 42','M10 40L21 36 32 41'][n%4],red,1.3)+rect(37,37,5,6,red)
  if(t.cat===7){
   const y=30+(n%10)
   const horizon=path('M4 28L13 '+(9+(n%14))+'L22 23L32 '+(10+(n%7))+'L46 29Q24 47 4 28Z',tone)+circ(12+(n%20),13,7,wheat)
   return horizon+group(6,7,.55,figure(t.name,'瞬间',src))+curve('M5 '+y+'h10m3 2h13m2 -2h8',paper,1.8)
  }
  if(skillCuts[src])return skillCuts[src]
  const emblem=itemPicture({cat:4,name:r.artifact,source:r.id})
  const sweep=['M3 32Q7 48 26 44','M3 23Q12 2 38 7','M1 39L39 3M5 45L43 9','M4 24Q22 51 44 24','M6 38Q21 37 29 9','M7 5L39 42'][n%6]
  return curve(sweep,ink,3.8)+curve(sweep,paper,2)+group(2,2,.69,turn((n%31)-15,emblem))+star(n%2?7:41,9+(n%10),.73,white)
 }
 function stamp(t,typeStamp){
  const entries=Object.entries(aspectMap(t)).slice(0,2)
  if(!entries.length)return ''
  // 卡脚只看类型、技艺等级和印记。每相点数在右上信息行逐项列出。
  const kind=t.cat===2?sign(t.lv||1,12,71,14,wheat):group(12,66,1,typeStamp)
  return rect(3,56,54,19,ink,2)+rect(3,56,54,1,wheat)+kind+curve('M21 60V72','#86775a',1)+
   entries.map(([a,n],j)=>{
    const x=entries.length===1?31:23+j*17
    return `<g data-aspect="${a}" aria-label="${a} ${n}">${rect(x,58,16,16,aspectColors[a],2)+group(x+.6,58.4,.31,badge(a,paper))}</g>`
   }).join('')
 }
 function portraitOf(i){
  const k=i-5,b=dyes[k],hair=['#504b4b',ink,'#514c43','#352b2a',ink,'#696260','#403a33',ink][k]
  const skin=['#d99b6f','#ebc199','#e2af93','#cc926b','#d39972','#ebc7a6','#ecbc96','#efc4a4'][k]
  const band=curve('M21 45L32 52L44 43',paper,2.4)
  const base=circ(32,32,31,tint[k%tint.length])+path('M6 59Q10 41 32 40Q53 41 58 59Z',b)+rect(27,37,10,10,skin)+band+oval(32,26,15,17,skin)+curve('M23 27h4M36 27h4M30 35h5',hair)
  const top=[fill('M12 17L15 8L44 4L51 13L46 18Z',b)+tile(16,15,36,5,hair),path('M14 40Q9 4 32 6Q54 3 49 40L42 18L29 12L19 28L21 42Z',hair)+star(18,17,.5,wheat),circ(18,13,9,hair)+path('M15 28Q10 8 30 7Q49 3 48 25L35 12L22 24Z',hair)+circ(46,34,3,red),path('M16 27L12 12L32 5L50 10L49 25L40 15L19 20Z',hair)+curve('M12 14L52 11',paper,4),fill('M3 20L28 5H37L61 21Z',wheat)+curve('M23 37L31 42L41 36',hair,3),ring(25,27,6)+ring(39,27,6)+path('M12 23Q25 1 47 19Q39 -3 20 7Z',hair),path('M13 25Q12 5 31 7Q51 2 47 24L37 14L21 19Z',hair)+path('M23 37L31 40L41 36L36 48H30Z',hair),path('M13 46Q2 7 32 5Q58 8 49 47L42 21L24 13L19 43Z',hair)+circ(45,12,7,hair)+star(41,16,.5,white)]
  return base+top[k]
 }
 return {figure,badge,card,stamp,portraitOf,weave}
})()
