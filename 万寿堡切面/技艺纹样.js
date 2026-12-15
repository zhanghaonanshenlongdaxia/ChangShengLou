// 三个旧区的前八门和盘点法沿用牌绘。其余按房号刻手势、工具与动作。
// 每幅画在 48 × 48 的方心内。最下方两枚相性章始终由牌脚另画。
const skillCuts=(()=>{
 const ink='#172e36',paper='#fff1cc',gold='#ffbc50',red='#e26342',blue='#6fc5bb',sky='#b7dffc',plum='#dd9cb8'
 const cut=(d,c=paper,w=1.8)=>path(d,c,ink,w)
 const pen=(d,c=ink,w=2)=>lines(d,c,w)
 const dot=(x,y,r,c=gold)=>circ(x,y,r,c,ink,1.8)
 const ring=(x,y,r,c=paper,w=2.3)=>circ(x,y,r,'none',c,w)
 const bar=(x,y,w,h,c=gold)=>rect(x,y,w,h,ink,1.3)+rect(x+1.6,y+1.6,w-3.2,h-3.2,c,.8)
 const oval=(x,y,w,h,c=paper)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+ink+'" stroke-width="1.7"/>'
 const rot=(a,body,x=24,y=24)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+body+'</g>'
 const wheel=(n,x,y,body)=>seq(n,i=>rot(i*360/n,body,x,y))
 const kite=(x,y,s,c=paper)=>group(x,y,s,path('M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9Z',c))
 const flame=(x,y,s=1)=>group(x,y,s,cut('M-3 -13Q7 -9 5 -2L9 -6Q15 9 0 11Q-16 9 -8 -6L-5 0Q0 -7 -3 -13Z',red)+path('M0 10Q-6 7 0 -3Q7 7 0 10',gold))
 const drop=(x,y,s=1,c=blue)=>group(x,y,s,cut('M0 -11Q3 -6 7 0C11 13 -10 14 -7 0Z',c)+pen('M-4 1Q-4 5 0 6',paper,1.6))
 const bud=(x,y,s=1,c=paper)=>group(x,y,s,wheel(5,0,0,oval(0,-6,4.2,6,c))+dot(0,0,3.8,gold))
 const bow=(x,y,s=1,c=paper)=>group(x,y,s,cut('M-16 -5H16Q14 8 4 9H-4Q-14 8 -16 -5Z',c)+bar(-8,8,16,5,gold)+oval(0,-5,16,4,blue))
 const head=(x,y,s=1,c=gold)=>group(x,y,s,cut('M-11 13Q-10 2 0 2Q10 2 11 13Z',c)+dot(0,-4,6,paper))
 const bird=(x,y,s=1,c=paper)=>group(x,y,s,cut('M-16 -5Q-5 -6 0 2Q5 -9 16 -9L3 4L-1 9L-4 3Z',c))
 const sound=(x,y,s=1,c=gold)=>group(x,y,s,pen('M0 -6Q6 0 0 6 M5 -10Q15 0 5 10',c,2.7))
 const curl=(x,y,s=1,c=paper)=>group(x,y,s,pen('M-3 10C-13 -6 13 0 1 -12M4 10Q2 7 7 2',c,2.6))
 const basin=(x,y,s=1)=>group(x,y,s,oval(0,0,18,6,blue)+oval(0,0,10,3,paper)+pen('M-4 0H4'))
 const slant=(x,y,s=1,c=gold)=>group(x,y,s,cut('M-11 6L5 -12L10 -7L-6 11L-13 13Z',c)+cut('M-11 6L-6 11L-13 13Z')+pen('M1 -7L6 -2',ink,2.5))
 const steps=(x,y,s=1,c=gold)=>group(x,y,s,cut('M-5 9Q-4 2 -7 -4C-9 -16 7 -16 7 -7Q7 0 4 10Z',c)+bar(-5,7,10,7,paper))
 const seal=(x,y,s=1,c=red)=>group(x,y,s,bar(-8,-8,16,16,c)+pen('M-4 -1V-4H4V0H-1V4M-4 4V2M4 2V4',paper,1.6))
 const ridge=(x,y,s=1,c=blue)=>group(x,y,s,cut('M-20 8L-11 -7L-4 1L4 -11L19 8Z',c)+pen('M-6 7L4 -5L7 -1',paper))
 const face=(x,y,s=1,c=paper)=>group(x,y,s,cut('M-11 -8Q0 -15 11 -7L9 6L1 13H-2L-10 5Z',c)+pen('M-7 -1L-3 0M3 0L7 -1M-2 6H2'))
 const leaf=(x,y,s=1,c=blue)=>group(x,y,s,cut('M-8 9Q-14 -7 10 -11Q12 10 -8 9Z',c)+pen('M-12 13L5 -6',paper,2.2))
 const moon=(x,y,s=1,c=paper)=>group(x,y,s,cut('M1 -10A10 10 0 1 0 10 4Q-4 6 1 -10Z',c))
 const toll=(x,y,s=1,c=gold)=>group(x,y,s,dot(0,-10,3)+dot(0,10,4,red)+cut('M-13 8Q-9 5 -9 -3Q0 -16 9 -3Q9 5 13 8Z',c)+pen('M-9 3H9'))
 const tide=(x,y,s=1,c=paper)=>group(x,y,s,pen('M-19 0Q-14 -5 -8 0T4 0T16 0M-12 6Q-8 3 -3 6T8 6',c,2.3))
 const art={
  // 调查站。契缝、传菜、灶声、三脚架。
  A09:()=>rot(-9,bar(6,7,23,31,paper)+pen('M11 13H24M11 19H22M11 25H19'))+rot(7,bar(22,9,20,31,paper)+pen('M27 15H36M27 21H37'))+seal(23,30,1.14),
  A10:()=>oval(24,30,22,10,gold)+bow(24,13,.65)+bow(12,27,.64)+bow(35,27,.64,plum)+pen('M13 24L3 7M16 23L6 4',paper,2.1),
  A11:()=>flame(20,35,.93)+cut('M4 13H32L28 25H9Z')+oval(18,13,14,4,gold)+pen('M11 25L6 33M28 25L33 33',ink,3)+sound(35,15,.9),
  A12:()=>pen('M24 24L8 44M24 24V44M24 24L40 44',ink,5)+pen('M24 24L8 44M24 24V44M24 24L40 44',gold)+bar(5,8,38,21,blue)+dot(23,18,11,paper)+dot(23,18,7,ink)+kite(27,14,.77),
  // 实业馆。红灯下的底片、棱镜折光、揭膜的一角、脉搏和秒针。
  B09:()=>bar(16,3,14,8)+cut('M16 10H30L39 26H7Z',red)+pen('M7 27L3 39M39 27L45 39',gold)+dot(23,22,5)+rot(-7,bar(10,32,28,12,ink)+bar(13,34,10,8,plum)+bar(25,34,10,8,red)),
  B10:()=>cut('M24 4L43 38H5Z',blue)+cut('M24 4L29 37H43Z',sky)+pen('M1 17L20 26L44 9',paper,3)+pen('M20 26L45 17',gold,3)+pen('M20 26L46 25',red,3),
  B11:()=>cut('M3 32L19 15L46 22L37 42H10Z',sky)+cut('M9 29L15 10Q24 6 39 15L34 32Q28 27 9 29Z')+cut('M13 17L17 4Q26 12 39 9L34 19Q20 21 13 17Z',blue)+pen('M17 37H31',ink,2.4),
  B12:()=>dot(24,6,5)+dot(24,26,18,paper)+pen('M24 14V26L33 31',ink,2.8)+pen('M3 29H12L16 23L20 34L24 26H45',red,3),
  // 留春园。香、衣、戏、曲谱与茶席。
  C09:()=>rot(-8,bar(5,5,27,37,paper)+pen('M10 12H26M10 19H26M10 26H20',red)+seal(14,32,.62))+bar(23,31,22,11,red)+pen('M28 32L25 12M33 32V7M38 32L42 11',gold,2.5)+curl(26,7,.46),
  C10:()=>pen('M18 8Q21 0 27 6Q30 9 24 13L5 22H43L24 13',gold,3)+cut('M15 17L5 22L1 32L10 34L13 28V44H35V28L38 34L47 32L43 22L33 17L24 24Z',plum)+pen('M15 17L34 34H14L32 18',paper,2.6),
  C11:()=>bar(6,7,33,8,red)+pen('M10 14V42M34 14V42',ink,6)+cut('M13 15L21 23L13 36ZM31 15L24 25L31 36Z',gold)+pen('M44 38Q21 47 21 28L16 33M21 28L26 33',paper,2.8),
  C12:()=>rot(-7,bar(8,3,32,42,paper)+pen('M17 5V43M30 5V43',red,1.6)+pen('M21 10H27M24 11V16M20 17H28M20 26H24V22M24 26H28M20 32H27L22 38',ink,2.4)+dot(12,16,2.5,red)+dot(35,28,2.5,red)),
  C13:()=>bar(8,4,26,23,gold)+bar(12,8,18,16,red)+pen('M7 17V43M36 17V43M6 32H37',ink,4)+bar(4,24,36,7,paper)+cut('M29 34L34 40L46 23L35 45Z',blue),
  C14:()=>pen('M10 4V42',ink,4)+cut('M11 5Q17 0 28 8L24 18Q16 12 11 18Z',red)+rot(21,steps(33,14,.76),33,14)+rot(-24,steps(22,34,.79,paper),22,34)+kite(41,32,.65),
  C15:()=>rot(-21,bow(18,12,.87,gold),18,12)+pen('M31 12Q40 16 34 31M26 14Q20 16 14 33',paper,2.4)+bow(13,34,.67)+bow(35,34,.67,sky),
  C16:()=>cut('M15 35V9L24 3L33 9V35Z',red)+bar(20,9,8,22,paper)+bar(9,34,30,8,gold)+flame(8,29,.65)+flame(40,29,.65),
  C17:()=>cut('M4 8L29 6L34 25Q26 38 14 29Z',ink)+cut('M6 5L20 6Q24 23 43 23Q46 41 23 44Q6 38 6 5Z',plum)+pen('M10 9Q13 30 35 31',paper,2.8)+bird(34,12,.69,gold),
  C18:()=>dot(24,24,14,red)+wheel(4,24,24,bar(16,2,16,7,paper))+bud(24,24,.82)+pen('M4 14V31M44 14V31',gold),
  // 木样堂。同是量木，拿一对木人看比例，拿两套牙尺考尺寸，拿相叠的样板做比对。
  D01:()=>head(17,24,1.53)+head(36,33,.79,blue)+pen('M26 9L40 23V16M40 23H33',paper,2.4),
  D02:()=>pen('M4 13H29L35 7L42 13L36 18L43 24L37 30H28V43',gold,3)+bar(5,22,18,8,paper)+bar(5,32,8,7,sky)+bar(15,32,8,7,paper)+bar(13,3,8,5),
  D03:()=>dot(19,24,17,gold)+ring(19,24,12,ink,1.5)+ring(18,23,7,ink,1.5)+dot(18,23,2,red)+sound(35,23,.95,paper),
  D04:()=>cut('M4 4H21V16L31 12V34L21 30V43H4Z',gold)+cut('M44 4H27V10L36 6V40L27 36V43H44Z',paper)+pen('M10 10V22M11 27V38M40 12V35',red,1.5),
  D05:()=>wheel(7,24,24,cut('M20 13V7L24 2L28 7V13Z',gold))+dot(24,24,10,red)+ring(24,24,6,paper),
  D06:()=>rot(-18,bar(3,14,30,19,red)+dot(13,23,12,gold)+dot(13,23,6,ink)+pen('M13 21H44',paper,2.3)+pen('M40 17L45 22L40 26',paper)),
  D07:()=>bar(10,12,28,30,red)+seq(3,i=>group(0,i*12,1,cut('M3 15L24 3L45 15L39 18H9Z',[gold,paper,blue][i]))),
  D08:()=>rot(-9,bar(4,6,30,33,gold)+bud(19,22,1.04,red))+pen('M30 8Q43 10 43 23',paper,2.4)+bud(34,32,1,sky),
  D09:()=>rot(-27,bar(5,9,38,28,gold)+pen('M8 16Q17 12 23 19T40 15M8 30Q17 22 22 27T40 25',ink,1.55)+oval(25,22,6,3,red))+kite(34,9,.95),
  D10:()=>seq(3,i=>group(i*10,3+i*5,1,cut('M3 5Q12 17 20 7L19 17Q9 25 3 14Z',i===1?paper:sky)))+drop(38,37,.72)+drop(13,33,.84,sky),
  D11:()=>rot(-16,bar(6,7,27,29,blue)+pen('M11 16H21V30H27',ink,2.5))+rot(11,bar(18,13,23,30,gold)+pen('M22 18H31V34H37',red,3))+pen('M8 40H15M4 35L8 40L4 44',paper),
  D12:()=>dot(31,16,12,gold)+bar(5,9,24,29,ink)+seq(2,i=>seq(2,j=>rect(8+10*i,12+12*j,8,10,sky)))+path('M28 22L44 36L29 45L15 34Z',paper)+pen('M28 22L35 40M22 35L38 30',red),
  D13:()=>path('M3 8L22 4L16 32L4 43ZM45 8L27 4L32 32L44 43Z',ink)+pen('M22 5L17 32M27 5L31 32',gold,2.4)+bow(24,34,.93)+curl(26,16,.63),
  D14:()=>rot(-25,bar(6,20,36,19,gold)+oval(10,29.5,5,10,paper)+ring(10,29,2.7,red,1.4)+pen('M17 25H27M20 32H37'))+curl(18,11,.77)+leaf(34,34,.78),
  D15:()=>bar(8,19,7,24,gold)+bar(33,19,7,24,gold)+cut('M3 21V13Q24 21 45 13V21Q24 30 3 21Z')+pen('M25 2V15M19 9L25 15L30 9',red,4)+pen('M4 42H44',ink,3),
  D16:()=>rot(25,bar(3,9,42,12,paper)+seq(7,i=>rect(6+i*5,11,2,i%3?4:8,ink))+bar(3,27,42,12,gold)+seq(5,i=>rect(6+i*8,29,2,i%2?4:8,red))),
  D17:()=>head(12,21,.9,blue)+head(36,21,.9,red)+head(24,27,1.23,paper)+pen('M7 8H17M31 8H41M14 4L18 8L14 12M34 4L30 8L34 12',gold),
  D18:()=>bar(5,4,36,40,paper)+cut('M18 37L9 22L14 20L18 25L16 12H20L22 19V8H26L27 19L29 11H33L32 23L35 17H38L34 35Z',red)+pen('M20 27Q25 23 30 26M23 32L29 29',paper),
  // 元代水轮与宋代印坊。流向、翻面、留白都画在动作里。
  E01:()=>dot(24,25,15,blue)+wheel(6,24,25,pen('M24 25V10L30 7',ink,3.8))+dot(24,25,5)+pen('M45 25Q42 -3 13 6L5 13M5 4V13H14',paper,3),
  E02:()=>moon(14,13,1.04)+rot(21,steps(30,25,1.18),30,25)+tide(24,36,1.08),
  E03:()=>cut('M4 13H44L36 38H12Z',gold)+oval(24,13,20,6,paper)+pen('M5 16L35 4',red,3)+pen('M15 23H24M16 28H20M17 33H24',ink),
  E04:()=>ridge(23,16,1.1)+path('M28 14Q13 23 22 28Q33 34 8 44H27Q42 35 28 28Q19 22 28 14Z',sky)+kite(27,12,1,gold),
  E05:()=>oval(23,34,20,8,ink)+bar(5,20,36,13,sky)+oval(23,20,18,6,paper)+pen('M14 21V10H32V4',ink,4)+leaf(34,12,.73)+leaf(35,34,.84,gold),
  E06:()=>dot(11,26,10,blue)+bar(11,20,29,12,gold)+oval(38,26,6,12,paper)+dot(38,26,3,red)+pen('M6 9H41M23 4V14M23 36V44',paper,2.5),
  E07:()=>bar(6,6,34,37,paper)+head(17,21,.78,blue)+pen('M27 13H36M27 19H34M11 35H20')+seal(32,32,1.08),
  E08:()=>rot(-14,cut('M8 40L5 23C1 -2 48 -2 43 23L40 40H30L34 21C35 11 13 10 14 21L18 40Z',gold)+seq(3,i=>rot(-70+70*i,dot(24,9,2,ink),24,24)))+leaf(24,33,.64),
  E09:()=>pen('M8 7Q19 4 22 13L16 22',paper,3)+rot(16,toll(19,27,1.13),19,27)+sound(35,21,.94)+pen('M32 38H45L41 34M45 38L41 42',paper),
  E10:()=>ridge(22,35,1.08)+pen('M4 6L15 17V9M15 17H7M44 6L33 17V9M33 17H41',paper,2.8)+rot(17,steps(24,21,1)),
  F01:()=>rot(-7,bar(3,6,24,32,gold)+bird(15,22,.64,red))+rot(9,bar(21,11,23,32,paper)+bird(32,27,.64,blue)),
  F02:()=>seq(3,i=>group(0,-i*10,1,cut('M4 26L26 21L44 25V39L18 44L4 39Z',[red,blue,gold][i])+cut('M17 33L44 27V38L17 43Z')+pen('M21 37L37 33',ink,1.4))),
  F03:()=>dot(34,12,9)+pen('M2 14Q25 23 46 14',ink,3)+cut('M6 16L23 19L22 42L6 38Z')+cut('M26 19L42 16L44 36L29 40Z',sky)+pen('M9 12V21M39 12V21',red,4),
  F04:()=>cut('M10 31Q5 16 17 10H38Q32 17 38 25Q44 35 32 41Z',gold)+pen('M15 17Q24 19 29 24Q22 26 19 33',red)+leaf(37,12,.73)+bud(12,30,.76),
  F05:()=>rot(13,bar(5,9,31,34,ink)+pen('M11 17H29M14 11V23M20 17V25M13 25H27V31H13Z',gold,2.6))+drop(35,13,1.01,sky)+tide(25,34,1),
  F06:()=>bar(5,5,36,38,paper)+pen('M12 12V27M19 11V38M35 10V32',ink,2.5)+pen('M26 15V37M23 28H30',red,2.5)+slant(34,13,.83),
  F07:()=>rot(-8,bar(4,21,40,21,ink)+pen('M10 31H36M10 36H24',blue))+rot(22,bar(19,3,10,20,gold)+bar(8,15,32,15,paper)+seq(6,i=>pen('M'+(12+i*5)+' 21v8',red))),
  F08:()=>rot(-14,bar(6,6,36,29,gold)+bar(10,10,28,21,paper)+seq(6,i=>rect(12+i*4,12,1.25,17,blue)))+tide(24,38,1.05,sky),
  F09:()=>pen('M6 38Q17 5 38 11M5 45Q24 14 43 17',paper,2.6)+slant(20,18,1.09)+slant(31,30,1.09,red),
  F10:()=>oval(24,36,21,8,sky)+drop(24,21,1.55,ink)+pen('M6 21H13M35 21H42',gold,2.6),
  F11:()=>cut('M4 9H19V23H33V9H44V41H4Z',gold)+pen('M10 16V35M17 30H38M25 25V36',ink,2.6)+cut('M17 3H35V17H17Z',red)+pen('M21 10H31M26 6V14',paper),
  F12:()=>bar(3,9,19,30,ink)+bar(26,9,19,30,paper)+pen('M8 16H17V23H10V33M15 28H19',gold,2.5)+pen('M40 16H31V23H38V33M33 28H29',red,2.5)+pen('M24 5V43',sky,1.7),
  F13:()=>bar(8,5,33,38,blue)+bar(26,9,11,19,paper)+pen('M14 6V41M7 10H16M7 19H16M7 28H16M7 37H16',paper,2.4)+pen('M13 39Q-3 15 24 33L45 6',gold,2.35),
  F14:()=>bar(6,5,32,36,paper)+seal(17,17,.92)+seal(28,30,.99)+ring(30,22,10,ink,3)+pen('M36 29L44 41',gold,5),
  F15:()=>bar(4,10,39,26,paper)+pen('M10 17V31M16 15V26M22 18V32')+seal(32,26,.76)+rot(-32,bar(30,5,9,37,gold),34,22)+kite(10,8,.79),
  F16:()=>bird(23,16,1.27)+rot(10,bar(12,22,28,19,paper)+pen('M14 24L26 32L38 24')+dot(26,33,3,red))+pen('M4 26H9M2 31H9',gold),
  F17:()=>cut('M4 14H35L31 37L38 42H9L4 37Z')+pen('M11 21H22M11 27H19M11 33H18',blue)+slant(31,17,1.14,red)+pen('M21 29Q24 37 32 32',ink,2.3),
  F18:()=>cut('M3 19Q15 16 24 24Q35 16 45 19V39Q34 34 24 42Q14 34 3 39Z')+pen('M24 24V41M8 25L19 28M30 30L41 26')+moon(19,10,.88,gold)+kite(34,11,.82),
  // 五代香窖与唐代画窟。香靠烟路、香材与受香的物件区分，画靠色块。
  G01:()=>bar(6,22,36,6,paper)+cut('M4 28H44L37 43H11Z',gold)+flame(24,36,.68)+curl(17,12,.76)+curl(30,11,.83,sky),
  G02:()=>rot(36,cut('M17 7Q28 1 36 8L31 33L23 43L12 34Z',gold)+oval(26,8,10,5,paper)+pen('M20 15L17 31M26 14L21 36',ink))+drop(38,33,.93),
  G03:()=>seq(3,i=>group(0,12*i,1,oval(24,10,19,6,[paper,gold,blue][i])+seq(5,j=>circ(12+6*j,10,1.35,ink))))+pen('M11 41V44M24 41V46M37 41V44',gold),
  G04:()=>cut('M17 5L4 13L9 25L15 21L11 37H37L34 21L40 25L44 13L31 5L24 11Z',blue)+pen('M17 6L30 21M30 7L15 23',paper,2.4)+curl(23,35,.89,gold),
  G05:()=>bar(7,29,34,11,gold)+pen('M12 38L9 44M36 38L39 44',ink,4)+pen('M18 29V6H38V24H24V12H32V18M12 19H6V10H11',paper,2.8),
  G06:()=>moon(12,13,.96,sky)+moon(36,13,.96,gold)+bow(24,32,1.07,plum)+pen('M9 17Q19 27 24 20Q30 28 38 17M24 20V32',paper,2.3),
  G07:()=>oval(24,30,21,11,gold)+oval(24,28,16,8,paper)+pen('M16 28L21 25L26 30L32 27',ink)+rot(29,bar(20,2,7,27,red))+seq(4,i=>circ(11+i*3,15-i*3,i%2?1.4:2,sky)),
  G08:()=>cut('M5 22L17 12H31L43 22L39 41H9Z',plum)+cut('M22 18Q1 12 12 4Q22 4 25 14Q33 -1 39 9Q41 17 26 19Z',gold)+pen('M9 24L38 39M9 38L39 24',paper,2.5)+seal(24,30,.76),
  H01:()=>face(24,23,1.53,gold)+cut('M24 5L40 13L36 31L24 41Z',red)+pen('M29 22L35 19M25 31H29',ink,2.6)+kite(7,13,.9),
  H02:()=>rot(19,bar(7,5,11,37,paper)+bar(24,8,9,29,gold))+pen('M26 18L13 28M24 24L11 34',red,2.6)+sound(35,21,.85),
  H03:()=>cut('M4 30L8 16L21 11L25 30L13 36Z',blue)+cut('M17 32L24 10L32 5L43 25L33 38Z',gold)+cut('M14 43L20 27L32 23L40 40Z',red)+pen('M32 6L30 19L42 25M9 17L15 25L21 14'),
  H04:()=>bar(4,8,40,32,red)+seq(4,i=>pen('M6 '+(12+i*8)+'h36',paper,1.75))+cut('M9 35L18 17L24 35Z',gold)+cut('M23 27L32 9L38 27Z',gold)+kite(18,16,.84),
  H05:()=>bar(8,7,34,35,paper)+seq(4,i=>pen('M11 '+(14+i*7)+'h28',blue,1.65))+pen('M17 30V13L31 9V25',ink,3.2)+oval(13,30,5,4,red)+oval(27,25,5,4,gold),
  H06:()=>bar(5,4,33,38,gold)+bar(8,7,27,30,paper)+ridge(22,25,.66)+steps(28,27,.56,red)+rot(24,steps(38,35,.76),38,35),
  H07:()=>cut('M6 9H42L36 40H12Z',sky)+path('M9 19Q20 24 39 19L36 39H12Z',blue)+path('M12 32L37 28L35 39H13Z',ink)+oval(24,9,18,4,paper)+kite(28,20,.89),
  H08:()=>rot(-14,bar(7,8,32,33,red)+bud(23,25,1.05,gold))+cut('M31 4L44 14L34 25L22 15Z',gold)+kite(36,11,.78),
  H09:()=>rot(-13,bar(5,6,33,37,paper)+bud(21,22,.95,plum))+seq(6,i=>circ(30+i*2,15+i*4,1.25,ink))+oval(34,30,10,8,gold)+bar(29,17,10,11,red),
  H10:()=>head(18,23,1.2,red)+pen('M13 21L31 28L35 19',gold,4)+cut('M19 18L43 7V22Z',gold)+sound(35,32,.74),
  H11:()=>cut('M4 24Q17 5 35 20L45 13L42 35L34 29Q15 44 4 24Z',sky)+dot(13,22,2.4,ink)+pen('M18 16Q25 23 18 32M23 18Q30 23 23 31',blue,2.2)+cut('M23 38Q33 49 40 36L31 29Z',gold),
  H12:()=>bud(18,19,1.36,plum)+pen('M18 33L12 43M15 38L6 35',blue,3)+dot(34,32,10,paper)+pen('M34 25V32L39 35',red,2.6),
  H13:()=>bar(4,11,40,26,paper)+bar(2,7,7,34,gold)+bar(39,7,7,34,gold)+ridge(24,27,.72)+dot(17,20,4,red),
  H14:()=>rot(-23,steps(18,21,1.18),18,21)+pen('M7 39C44 48 10 5 42 13Q49 22 32 26',plum,4.6)+kite(35,10,.81),
  H15:()=>wheel(4,24,24,oval(24,11,8,8,ink))+seq(4,i=>rot(i*90,circ(24,11,6.1,[gold,red,blue,sky][i]),24,24))+bud(24,24,.82),
  H16:()=>bird(28,11,1.03,gold)+pen('M4 41C47 46 7 11 39 21Q53 31 30 32',paper,3.5)+ridge(15,35,.61),
  // 隋渠、魏晋石室。以水位与器械分辨工艺，以虚实和成双的物件辨梦。
  I01:()=>cut('M4 13H19L24 19L29 13H44L40 22L33 24V37H15V24L8 22Z',gold)+bar(17,7,14,9,paper)+pen('M24 7V2M24 19V33',ink,2.4)+drop(7,32,.68)+drop(41,32,.68),
  I02:()=>pen('M12 5H30V34',paper,3)+dot(13,9,6,gold)+cut('M21 39L25 29H35L40 39L29 44Z',gold)+tide(23,18,1.05,sky),
  I03:()=>bar(5,9,8,33,gold)+bar(35,9,8,33,gold)+bar(10,9,28,21,red)+pen('M14 15H34M14 23H34',ink)+pen('M24 22V2M19 7L24 2L29 7',paper,2.75)+tide(24,36,.87),
  I04:()=>moon(30,13,1.19,gold)+cut('M2 32Q16 16 31 25L24 29Q39 29 46 20Q44 40 23 43Z',blue)+pen('M5 33Q17 23 28 26L21 30M10 36Q21 39 34 35',paper,2.5),
  I05:()=>pen('M3 10Q25 23 45 9M24 16L13 34',paper,2.6)+cut('M4 31Q25 37 44 29L36 40H13Z',gold)+head(29,23,.71,red),
  I06:()=>rot(7,bar(16,3,14,42,paper)+seq(6,i=>rect(18,7+i*6,i%2?5:9,2,ink)))+tide(24,31,1.15,sky)+pen('M34 10H44M39 5V24M34 19L39 24L44 19',gold,2.4),
  I07:()=>dot(24,25,17,blue)+wheel(6,24,25,pen('M24 25V8L29 7',ink,3.8))+dot(24,25,4)+rot(46,steps(13,16,.91,paper),13,16)+drop(38,34,.81),
  I08:()=>cut('M12 25L13 11L24 4L35 11L36 25Z',ink)+flame(24,17,.69)+tide(24,28,1.11,sky)+pen('M38 40H9L15 34M9 40L16 45',gold,2.6),
  J01:()=>cut('M3 24Q22 31 40 24L44 41Q21 37 6 42Z',plum)+moon(14,15,1.08)+pen('M23 15Q30 9 37 18L31 17M37 18L36 12',gold,2.45),
  J02:()=>seq(2,j=>seq(2,i=>bar(3+i*21,8+j*15,21,15,(i===j)?paper:blue)))+rot(23,bar(18,7,19,32,ink)+pen('M22 14H33M26 11V23M31 17V34M22 23H30',gold,2.5)),
  J03:()=>cut('M4 8L34 3L43 17L39 40L5 44Z',sky)+pen('M12 14H24M14 19V29M10 23H21M23 27L13 36',ink,2.55)+slant(33,22,.96,red),
  J04:()=>rot(8,bar(7,8,34,32,ink)+pen('M12 15H25V27H13ZM12 33H32',paper,2))+bar(25,4,11,15,red)+oval(30,22,12,10,paper)+oval(30,28,11,5,gold),
  J05:()=>cut('M3 9L24 13L45 9V40L24 36L3 40Z',plum)+pen('M24 12V36')+head(13,26,.78,paper)+head(35,26,.78,sky)+moon(23,12,.78,gold),
  J06:()=>cut('M14 22L40 3L45 23Z',gold)+bar(8,24,18,7,red)+bar(14,30,7,12,paper)+flame(17,16,.84)+steps(35,34,.75),
  J07:()=>oval(24,38,21,6,gold)+head(23,24,1.05,blue)+pen('M3 16Q6 10 12 14M45 16Q42 10 36 14M5 24Q9 18 13 22M43 24Q39 18 35 22',paper,2.15)+kite(23,8,.75),
  J08:()=>rot(-13,bar(5,9,28,34,gold)+pen('M9 19L15 12H22L11 24M10 26H24V34H10Z',ink,2.5))+tide(25,32,1.04)+drop(35,11,.95,sky),
  J09:()=>oval(12,33,10,8,plum)+oval(36,33,10,8,gold)+pen('M7 32Q13 37 17 32M31 32Q36 37 41 32')+bud(24,14,.91)+pen('M12 21H8V11M36 21H40V11',paper),
  J10:()=>rot(-8,bar(4,21,36,19,plum)+bar(8,25,28,11,paper))+drop(20,12,.9,sky)+sound(35,15,.85)+tide(26,34,.79,blue),
  J11:()=>rot(5,bar(12,3,24,28,paper)+pen('M17 9V20M22 8V23M30 7V16')+seal(29,20,.54))+cut('M7 21H41L36 42H13Z',blue)+pen('M11 26H37',gold,2.1),
  J12:()=>cut('M23 4A20 20 0 0 0 23 44L17 30L23 24L16 16Z',ink)+cut('M28 4Q57 23 28 44L22 30L29 24L22 16Z',paper)+moon(12,23,.72,sky)+dot(35,22,5,red),
  // 汉代钟潭、秦地脉与守泉地。保留器物的时代特征。
  K01:()=>pen('M4 6H44M20 6V22Q12 30 9 21',ink,4)+pen('M20 8V21Q14 28 10 21',gold,2.4)+rot(38,bar(30,18,6,26,paper)+bar(24,16,19,10,red),32,26)+sound(35,21,.78),
  K02:()=>toll(23,18,1.31,blue)+pen('M13 18H33M20 14V22M26 14V22',gold,2)+tide(24,33,1.1,sky)+pen('M24 28V44M19 39L24 44L29 39',ink,2.4),
  K03:()=>rot(-9,seq(5,i=>group(5+i*8,i*4,1,bar(0,5,8,36-i*4,i%2?paper:gold)+oval(4,5,3.8,2,ink)))+bar(4,26,41,7,red)),
  K04:()=>pen('M23 4V20Q23 34 15 27',gold,3.7)+sound(33,14,.91)+rot(180,sound(14,32,.9,sky),14,32)+dot(33,34,8,red)+kite(33,34,.68),
  K05:()=>rot(18,oval(24,23,14,20,paper)+seq(4,i=>pen('M'+(13+3*i)+' 29q0 -'+(31-5*i)+' '+(11-3*i)+' -'+(19-4*i)+'t'+(11-3*i)+' '+(20-3*i),red,1.65)))+seal(35,34,.94),
  K06:()=>rot(-33,bar(8,7,7,34,paper)+bar(20,7,7,15,gold)+bar(20,30,7,11,gold)+bar(32,7,7,34,paper))+dot(24,24,5.75,red),
  K07:()=>bar(2,5,44,6,gold)+seq(3,i=>group(3+14*i,8+i*4,.95,pen('M7 0V10',paper)+cut('M0 19L5 9L13 12L15 25L9 21L6 15Z',blue)))+rot(45,bar(22,25,6,21,red)+dot(25,27,6,gold),26,29),
  K08:()=>bar(8,5,31,13,gold)+drop(17,24,.6,sky)+cut('M8 27H40L35 44H13Z',blue)+bar(28,13,6,25,paper)+pen('M25 35H37M28 20H32M28 25H32',ink),
  K09:()=>rot(32,cut('M9 34L14 3L21 6L20 34Z',gold)+cut('M24 34V8L32 3L35 34Z',paper)+bar(9,31,26,10,red))+sound(35,25,.89),
  K10:()=>seq(4,i=>bar(4+i*10,8+(i%2)*7,9,22,i===2?red:paper))+pen('M4 40H45',ink,2.8)+dot(28,40,4)+kite(28,8,.95),
  K11:()=>cut('M14 12H34L32 20Q49 34 33 43H15Q-1 35 16 20Z',red)+bar(11,10,26,7,gold)+pen('M24 2V24L20 20M24 24L28 20',paper,2.35)+pen('M11 31Q24 38 37 31',blue,3.5),
  K12:()=>basin(24,31,1.11)+pen('M5 18H13L17 11L21 25L26 4L30 21L34 16H43',gold,2.8)+pen('M10 40Q23 45 38 40',paper,2),
  K13:()=>rot(-9,seq(5,i=>bar(3+i*8,6+(i%2)*4,9,36-(i%2)*6,i===2?paper:gold))+pen('M4 14H43M4 32H43',red,2.4)+seq(5,i=>pen('M'+(7+i*8)+' 19v'+(4+i),ink,1.7))),
  K14:()=>bar(6,23,36,14,blue)+oval(24,36,18,6,blue)+oval(24,23,18,7,gold)+oval(24,23,12,4,ink)+sound(29,10,.82)+rot(180,sound(17,11,.82,sky),17,11),
  L01:()=>rot(-13,bar(5,10,38,27,gold)+pen('M12 12V34M35 12V34M6 22H42M6 26H42',ink)+seal(23,24,1.12))+kite(34,8,.86),
  L02:()=>dot(29,15,12,red)+pen('M2 12H17M3 19H22M5 34H18',paper,2.3)+rot(27,toll(27,30,.98),27,30),
  L03:()=>seq(3,i=>group(0,-i*9,1,cut('M4 33L24 24L44 33L24 43Z',[red,gold,paper][i])))+rot(40,seal(24,15,.71),24,15),
  L04:()=>rot(-8,bar(10,4,27,40,gold)+pen('M18 10V26M26 9V37M19 31H31',ink,2.5))+cut('M5 33L38 8L44 13L12 39L3 41Z',paper)+pen('M17 37L43 17',red,2.8),
  L05:()=>pen('M5 41L18 6L43 35L5 41L34 27L18 6',ink,4.6)+pen('M5 41L18 6L43 35L5 41L34 27L18 6',paper,2.1)+dot(18,7,4,red)+dot(6,40,4)+dot(42,35,4),
  L06:()=>bar(4,20,40,19,gold)+seq(4,i=>pen('M'+(10+i*8)+' 24l-3 10',ink,2.3))+dot(24,13,10,red)+pen('M40 23L37 35',paper,3.2)+kite(39,12,.84),
  M01:()=>ridge(23,22,1.1)+cut('M5 34Q14 18 26 31T43 33L39 42H9Z',ink)+drop(23,32,.92,sky)+kite(34,12,.69),
  M02:()=>bar(7,4,10,34,sky)+dot(12,34,8,red)+pen('M12 12V34',red,3)+bow(32,33,.88,blue)+curl(32,13,.83),
  M03:()=>cut('M3 34L11 21L30 19L40 39H5Z',blue)+pen('M8 33L16 25L22 26L26 34',paper)+bar(8,3,7,20,gold)+dot(12,17,7,red)+drop(36,16,.91,sky),
  M04:()=>cut('M5 6H30L37 14V43H5Z',ink)+face(19,24,1.07,blue)+rot(18,face(32,19,1.1),32,19)+kite(37,34,.82,gold),
  M05:()=>oval(16,36,14,6,gold)+pen('M16 35V9',red,3.1)+curl(15,9,.64)+bird(33,19,.78)+pen('M26 30H44L38 25M44 30L38 35',sky,2.25),
  M06:()=>rot(150,steps(14,15,.89,sky),14,15)+rot(20,steps(34,33,.9),34,33)+pen('M7 29Q7 42 21 41L17 36M21 41L16 45M41 18Q41 5 27 6L32 2M27 6L32 11',paper,2.25),
  M07:()=>bow(14,29,.77,ink)+bow(34,32,.77,ink)+flame(14,17,.81)+flame(34,24,.52)+kite(29,7,.76,gold),
  M08:()=>tide(23,37,1.1,sky)+rot(11,bar(16,4,16,34,paper)+dot(24,10,2.3,red)+pen('M24 16V31M20 22H28',red))+bud(36,25,.79,plum)
 }
 // 不缓存带状态的整牌。只复用每门技艺不随级别变化的画心。
 return Object.fromEntries(Object.entries(art).map(([code,draw])=>[code,draw()]))
})()
