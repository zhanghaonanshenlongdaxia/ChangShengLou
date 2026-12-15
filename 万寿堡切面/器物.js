const inks=['#354b55','#854b3d','#365c54','#c39250','#b55d43','#475475','#725065','#766546']
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
const path=(d,fill='none',stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`
const circ=(x,y,r,fill='none',stroke='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const group=(x,y,z,body)=>`<g transform="translate(${x} ${y}) scale(${z})">${body}</g>`
const lines=(d,c,w=1.6)=>path(d,'none',c,w)
function seal(type,C='#ead7a6'){
 if(typeof carver!=='undefined'&&markInk[type])return carver.badge(type,C)
 let f=d=>lines(d,C,1.8)
 return ({识:circ(24,24,16,'none',C,2)+f('M9 24Q24 7 39 24Q24 41 9 24 M24 7V0M24 41V48')+circ(24,24,5,C),
 巧:f('M6 17L24 6L42 17V32L24 43L6 32Z M6 17L24 28L42 17M24 28V43M15 12L33 23V32M15 23V32L33 12'),
 听:f('M7 21V27 M13 16V32 M19 7V41 M25 13V35 M31 17V31 M37 9V39 M43 22V26')+circ(25,24,22,'none',C,.8),
 和:seq(6,i=>`<g transform="rotate(${i*60} 24 24)">${f('M24 24Q9 12 24 3Q39 12 24 24')}</g>`)+circ(24,24,4,C)})[type]
}
function tome(i,view='front'){
 const r=rooms[i],e=r.e,n=r.n,C=i?inks[(i*3+Math.max(0,e))%8]:'#495f6a',G='#e6c989',P='#f3e6c3',K='#202c33',red='#b94936',txt=r.book
 const title=`<text x="39" y="12" font-size="${Math.min(7.5,35/txt.length)}" font-weight="bold" font-family="SimSun,serif" text-anchor="middle" fill="${K}">${[...txt].map((t,j)=>`<tspan x="38.7" y="${11+j*Math.min(8,33/txt.length)}">${t}</tspan>`).join('')}</text>`
 const print=cardPrint.covers[txt]||(typeof carver!=='undefined'?group(0,0,.75,itemPicture({name:r.artifact,cat:4,source:r.id})):seal(r.attr,G))
 if(view==='spine')return rect(2,2,16,63,C,2)+rect(2,6,16,2,G)+rect(4,12,12,30,P)+rect(2,59,16,2,G)+seq(3,i=>rect(7,15+i*8,6,4,K))+rect(8,36,5,5,red)+group(3,43,.29,print)
 if(view==='flat')return rect(0,0,66,15,C,2)+rect(5,3,61,9,P)+lines('M8 7H65M15 10H65','#cdb993',.8)+rect(11,0,4,15,C)+rect(42,0,15,15,C)+group(43,1,.27,print)
 return rect(3,3,47,63,K,2)+rect(3,1,46,63,P,2)+rect(0,0,48,62,C,1)+rect(2,0,4,62,'#14212b55')+
 (e===0||e<0?rect(8,5,21,2,G)+rect(8,10,14,1,G)+seq(4,j=>rect(9,17+4*j,16,1,'#eee8cd77'))+rect(8,52,16,4,'#e1aa70'):
 e===1?lines('M5 4H44V58H5Z M8 7H41V55H8Z',G,.9)+circ(21,27,12,'none',G,1):
 lines('M6 5V58 M1 5H8M1 22H8M1 40H8M1 58H8',P,1.4)+lines('M7 53Q12 47 17 51T32 48 M8 56Q13 50 18 54T33 51',G,.9))+
 group(8.7,e===1?16:e===2?17:28,.46,print)+rect(32,4,13.5,50,P)+title+rect(32,45,13.5,13.5,red)+group(32.8,45.8,.25,seal(r.attr,P))
}
// 房间原物保留年代特征，同名的日用工具和消耗材料另有轮廓。
function itemPicture(t,placed=false){
 if(t.keepsake)return keepsakeArt(t.name)
 if(t.name==='茶盏'&&t.recipe==='P08')return object('茶盏')+lines('M25 12H39M32 12V16M7 27Q32 6 57 27Z','#2e4a4b',3)+rect(4,56,56,4,'#a08247',2)
 const token=t.source===undefined?null:{
   曲尺:'折叠测绘尺',铜壶:'提梁长嘴壶',镜片:'棱镜残片',墨水:'蘸水笔墨瓶',线轴:'绣架纺锤',铜铃:'古铜甬钟'
 }[t.name]
 const body=object(token||t.icon||t.name,placed,t)
 return t.patterned&&rooms[t.madeAt]?carver.weave(body,rooms[t.madeAt]):body
}
function object(v,placed=false,item){
 const D='#223139',C='#528178',T='#9cb6ac',P='#f4e4bc',G='#d2a35a',R='#a64534',W='#935c3c'
 const L=(d,k=D,w=2)=>lines(d,k,w),Q=(x,y,r,k)=>circ(x,y,r,k,D,1.4),B=(x,y,w,h,k)=>rect(x,y,w,h,k,2)
 const dial=Q(32,28,21,D)+Q(32,28,18,G)+Q(32,28,15,P)+seq(12,i=>`<g transform="rotate(${i*30} 32 28)">${rect(31,14,2,3,D)}</g>`)
 let fig
 switch(v){
 case '折叠测绘尺':fig=path('M4 51L25 7L59 51H46L27 25L15 51Z',G,D,2)+B(5,46,54,10,W)+Q(26,16,5,P)+seq(9,i=>rect(11+5*i,46,2,i%2?4:7,P));break
 case '提梁长嘴壶':fig=L('M18 37V14Q34 -6 50 14V37',D,4)+path('M21 25H48L56 44 49 55H23L14 37 4 22 17 26Z',W,D,2)+B(17,21,34,6,G)+Q(34,18,4,G)+L('M23 34L31 42 39 34 47 42M22 48H49',G,3);break
 case '棱镜残片':fig=path('M9 10L45 4 56 26 39 57 19 50 23 38Z',T,D,2)+path('M9 10L45 4 23 38M38 52L55 26 40 34Z',P)+L('M20 17L45 4 42 29 23 38M42 29L56 26',C,2.4);break
 case '蘸水笔墨瓶':fig=path('M16 23H32V30L45 40V55H4V40L16 30Z',C,D,2)+B(12,21,24,6,G)+B(7,40,35,12,D)+L('M24 28L52 7',W,5)+path('M30 22Q29 5 61 3L52 15 44 14 46 18Z',P,D,2);break
 case '绣架纺锤':fig='<g transform="rotate(32 32 32)">'+B(29,0,6,63,W)+path('M16 13Q32 5 48 13V38L32 51 16 38Z',C,D,2)+seq(5,i=>L('M17 '+(16+i*5)+'l29 3',P,2))+B(8,38,48,7,G)+'</g>'+L('M39 21Q59 45 45 56',R,3);break
 case '古铜甬钟':fig=B(27,4,10,14,G)+path('M14 16Q32 10 50 16L56 57Q32 44 8 57Z',C,D,2)+L('M14 21H50M11 45H53M29 22V45M35 22V45',G,2)+seq(3,i=>Q(20,27+i*6,2.7,G)+Q(44,27+i*6,2.7,G));break
 case '药罐':fig=path('M13 18H51L46 27Q60 37 51 54Q31 63 13 54Q5 37 18 27Z',C,D,2)+B(8,14,48,7,G)+B(22,7,20,7,W)+B(9,24,46,3,P)+Q(32,41,12,P)+L('M32 34V49M25 42H39M27 35L37 48',R,2.4);break
 case '墨水':fig=B(14,22,36,37,D)+B(21,10,22,16,D)+B(18,6,28,10,G)+B(17,30,30,19,P)+L('M22 35H29M22 40H26M21 54H31',T)+path('M38 31Q26 46 38 46Q50 46 38 31Z',D);break
 case '蜡绳':fig=Q(32,32,26,W)+Q(32,32,20,G)+Q(32,32,15,W)+Q(32,32,10,G)+Q(32,32,5,D)+L('M11 18Q29 3 48 18Q60 30 47 45L61 59',P,4);break
 case '竹节':fig='<g transform="rotate(32 32 32)">'+B(19,5,26,54,C)+B(23,8,6,44,T)+B(16,31,32,6,G)+B(17,5,30,6,P)+B(21,6,22,4,D)+'</g>';break
 case '山茶':return object('茶',placed)
 case '热饭':return object('饭',placed)
 case '茶饼':fig=Q(32,34,26,D)+Q(32,31,26,W)+Q(32,31,21,P)+Q(32,31,15,C)+B(27,11,10,40,R)+L('M30 19H34M32 17V26M30 25L34 21M30 32H34M30 37H34M32 33V43',P,1.4);break
 case '铜片':fig=path('M6 45L15 25L43 12L51 16L59 37L33 52Z','#c27a51',D,2)+path('M6 45L15 25L29 29L33 52Z',G,D,2)+path('M15 25L43 12L51 16L29 29Z',P,D,2)+L('M36 37L48 31M38 43L50 37',P,2);break
 case '青石':fig=path('M5 42L16 21L37 12L55 26L59 43L40 53H16Z',C,D,2)+path('M16 21L34 33L37 12Z',P)+path('M5 42L34 33L16 21Z',T)+path('M34 33L55 26L59 43L40 53Z','#35515e')+L('M15 35L33 39L46 32',P,2);break
 case '檐下风铃':fig=L('M12 16L32 2L52 16',D,2)+B(5,15,54,6,W)+L('M14 21V39M32 21V54M50 21V39',D,2)+B(10,25,8,18,G)+B(28,26,8,19,G)+B(46,25,8,18,G)+Q(32,55,6,T);break
 case '白粥':fig=path('M6 28H58Q52 53 38 54H25Q11 52 6 28Z',T,D,2)+B(19,53,26,5,C)+path('M6 28a26 7 0 1 0 52 0a26 7 0 1 0 -52 0',P,D,2)+L('M18 29h5M31 25h5M40 30h5',G,2)+L('M18 42H46',C,3);break
 case '粗茶':fig=path('M5 26H59L43 50H21Z',W,D,2)+B(20,50,24,5,D)+B(3,25,58,5,G)+B(9,24,46,3,'#765335')+L('M13 34H51',P,2);break
 case '焙米茶':fig=Q(49,33,12,G)+Q(49,33,7,D)+path('M7 17H48L45 51Q29 57 11 51Z',P,D,2)+B(5,16,45,5,'#394e6d')+B(10,45,36,4,'#394e6d')+L('M28 42V25M19 30L28 38L37 30M19 24L28 32L37 24',W,2);break
 case '桂花盖碗':fig=B(7,51,50,5,G)+B(20,48,25,5,D)+path('M6 25H58Q53 49 32 49Q11 49 6 25Z',P,D,2)+path('M9 24Q32 5 55 24Z',C,D,2)+Q(32,13,5,G)+B(5,24,54,4,G)+seq(5,j=>circ(32+6*Math.cos(j*1.257),37+6*Math.sin(j*1.257),3,R));break
 case '桂花':fig=L('M19 57Q42 47 43 13',C,3)+path('M32 46Q10 51 9 36Q30 29 32 46M34 42Q37 22 58 30Q53 47 34 42',C,D,1.3)+seq(3,i=>group([17,36,48][i],[23,14,49][i],1,seq(4,j=>Q(7*Math.cos(j*1.57),7*Math.sin(j*1.57),5.5,G))+circ(0,0,3,R)));break
 case '木直尺':fig='<g transform="rotate(-36 32 32)">'+rect(0,23,64,18,'#c89452',2)+seq(12,i=>rect(4+i*5,23,1.5,i%3?6:11,D))+L('M2 40H62',W,2)+'</g>';break
 case '缠丝软尺':fig=path('M6 49Q44 52 44 24H57Q59 46 36 57L6 58Z',P,D,2)+Q(26,29,21,R)+Q(26,29,15,P)+Q(26,29,9,W)+Q(26,29,4,G)+seq(6,i=>rect(10+i*5,50,2,6,W));break
 case '桂花香囊':fig=L('M21 21Q14 -4 32 14Q50 -4 43 21M27 46V60M32 46V62M37 46V60',G,3)+path('M19 13H45L41 21Q70 52 32 53Q-6 52 23 21Z',R,D,2)+B(19,19,26,4,G)+seq(5,j=>circ(32+7*Math.cos(j*1.257),37+7*Math.sin(j*1.257),4,P))+Q(32,37,3,G);break
 case '朱批笺':case '山中随笔':case '铅印小报':{
  let press=v==='铅印小报',red=v==='朱批笺'
  fig=rect(9,4,46,56,D,2)+rect(11,6,42,52,red?'#ebd1a2':P)
  if(press)fig+=B(14,9,36,10,D)+B(15,23,16,12,C)+seq(4,j=>rect(33,23+j*4,16,2,W))+seq(3,j=>rect(15,40+j*5,34,2,D))
  else if(red)fig+=seq(5,j=>rect(17+j*7,12,2,29,W))+L('M20 17L28 27L40 11M29 32L43 29',R,2)+B(15,42,9,10,R)
  else fig+=B(17,11,26,3,C)+seq(6,j=>rect(16,21+5*j,j%3===2?20:32,1.7,C))+L('M28 51L35 47L40 52L46 49',R)
  break
 }
 case '玉璧':fig=circ(32,32,18,'none',C,14)+circ(32,32,21,'none',G,1.3)+circ(32,32,14,'none',T,2)+L('M31 8Q41 13 32 22V54L28 61H37L32 54',R,2.4);break
 case '封印':fig=B(12,21,40,36,R)+B(16,25,32,27,P)+B(21,28,21,20,R)+Q(32,14,9,G)+L('M24 33H39M27 39H37M32 29V46',P);break
 case '字模':fig=seq(3,j=>B(5+18*j,41-7*j,17,18,D)+B(6+18*j,34-7*j,15,16,T)+L('M'+(10+18*j)+' '+(38-7*j)+'h7m-3 -2v9'));break
 case '电键':fig=B(3,46,57,9,W)+B(20,32,11,15,D)+L('M6 38L52 22',G,5)+B(40,15,17,9,D)+Q(25,33,5,G)+B(46,39,7,9,D);break
 case '磁带':fig=B(4,17,56,38,D)+B(7,20,50,24,T)+Q(20,32,7,P)+Q(44,32,7,P)+B(16,47,32,5,G);break
 case '朱砂':fig=path('M6 42L18 24L25 30L34 11L43 15L46 32L52 27L58 42Z',R,D,2)+L('M35 14L30 33M19 26L21 33M44 21L42 34','#f09d71',3)+path('M4 39H60L46 55H18Z',W,D,2)+B(5,39,54,4,G);break
 case '牛皮纸':fig=path('M8 11H44L56 22V58H8Z','#bf874e',D,2)+path('M44 11L56 22H44Z',G,D,2)+L('M8 35H55M29 12V58',P)+Q(29,35,6,R);break
 case '竹纸':fig=seq(3,j=>B(5+j*4,25-j*5,43,33,D)+B(6+j*4,26-j*5,41,31,P))+L('M19 21V42M23 21V42M28 21V42',T,1.5);break
 case '木料':fig=seq(3,j=>B(5+j*4,44-j*15,44,13,W)+B(6+j*4,44-j*15,38,10,G)+Q(49+j*4,50-j*15,6,'#ebb97b')+L('M'+(10+j*4)+' '+(49-j*15)+'h15',W));break
 case '点名带':fig=Q(32,32,28,D)+Q(32,32,24,T)+seq(3,i=>'<g transform="rotate('+120*i+' 32 32)">'+Q(32,17,7,D)+'</g>')+Q(32,32,6,G)+B(37,44,21,9,R)+L('M41 48H54',P);break
 case '第十三张照':fig=B(8,5,48,55,P)+B(12,9,40,40,D)+Q(32,24,9,T)+path('M16 45Q32 17 48 45Z',T)+B(37,52,11,4,R);break
 case '留春园戏票':fig=B(11,3,42,58,R)+B(15,6,34,52,P)+group(17,10,.64,seal('听',R))+seq(6,i=>B(16+5*i,44,3,2,W))+B(24,49,16,5,R);break
 case '松脂':fig=path('M6 48L19 17L34 7L42 25L54 21L60 46L38 57L16 55Z','#bd7137',D,2)+path('M19 18L32 10L28 36L12 44M39 39L52 26L56 43Z',G);break
 case '溪螺':fig=Q(32,32,25,P)+path('M5 32L8 59L36 56Z',T,D,2)+L('M9 35Q10 10 34 10Q58 13 54 35Q52 53 33 49Q17 46 21 29Q27 16 39 22Q47 27 38 36Q32 40 30 31',C,4);break
 case '残拓':fig=path('M10 6H54V47L44 43L35 58L24 51L10 56Z',P,D,2)+B(16,12,32,30,D)+L('M21 19H43M29 15V37M40 23L24 35',P);break
 case '灯':fig=B(19,54,29,6,D)+B(30,29,7,28,G)+path('M13 30Q17 5 34 8Q53 9 56 30Z',C,D,2)+B(12,28,45,5,G)+Q(34,33,5,'#ffec93')+L('M49 32V48',G,1.3)+Q(49,50,2,G);break
 case '铜壶':fig=Q(46,37,11,G)+Q(46,37,7,D)+L('M17 29C13 -2 48 -2 44 29',D,4)+path('M17 29L6 20L1 21L11 39L14 44Q14 61 43 55Q59 48 45 26Z',G,D,2)+path('M19 48H49L43 54H25Z',W)+B(15,24,32,5,P)+Q(31,21,4,W);break
 case '蓝边碗':fig=path('M4 23H60L49 47H15Z',P,D,2)+B(16,47,32,6,'#426793')+rect(4,23,56,6,'#426793',1)+seq(4,i=>circ(17+10*i,38,4,'none','#426793',2));break
 case '茶':case '茶盏':case '饭':fig=(v==='饭'?Q(31,32,18,P):'')+path('M5 30H59Q52 55 39 55H24Q9 50 5 30Z',P,D,2)+B(20,54,24,4,C)+B(6,30,52,4,C)+L('M15 42Q22 36 32 45T49 39',C)+ (v==='茶'?B(10,28,44,4,W)+(placed?'':L('M24 23Q29 19 24 14T25 6M36 21Q42 16 37 10',P)):'');break
 case '线轴':fig=B(17,12,30,44,R)+B(12,8,40,6,G)+B(12,53,40,6,G)+seq(8,i=>L('M19 '+(19+4*i)+'l26 -3','#edab82',1.2))+L('M46 35Q49 59 61 53',R,3);break
 case '座钟':fig=B(13,44,38,10,W)+B(8,52,48,6,D)+dial+L('M32 17V28L41 33')+Q(32,28,2,R);break
 case '罗盘':fig=path('M21 3H43L61 21V43L43 61H21L3 43V21Z',W,D,2)+Q(32,32,25,G)+seq(8,i=>'<g transform="rotate('+45*i+' 32 32)">'+L('M27 11H37M28 15H36',D,2)+'</g>')+Q(32,32,13,P)+path('M20 44L28 28L44 20L36 36Z',R,D)+Q(32,32,3,D);break
 case '镜片':fig=L('M32 33L52 56',D,8)+L('M32 33L52 56',W,5)+Q(26,25,21,G)+Q(26,25,17,T)+L('M15 27L28 14M19 33L32 20',P,3);break
 case '妆镜':fig=B(9,27,5,29,W)+B(50,27,5,29,W)+B(5,54,54,6,D)+Q(32,26,21,G)+Q(32,26,17,T)+L('M21 27L34 14M25 33L38 20',P,3)+Q(11,28,4,R)+Q(53,28,4,R);break
 case '相机':fig=B(4,21,56,32,D)+B(17,14,19,10,D)+B(5,21,54,9,T)+Q(31,37,14,G)+Q(31,37,10,D)+Q(29,34,4,'#7caaa8')+B(46,24,9,4,D)+B(10,17,5,4,R);break
 case '收音机':fig=L('M12 22V13H53V26M45 13L55 3',D)+B(3,22,58,34,D)+B(5,24,54,28,v==='磁带'?T:W)+Q(19,38,10,D)+Q(19,38,5,P)+(v==='磁带'?Q(44,38,10,D)+Q(44,38,5,P):B(32,28,22,7,P)+seq(5,j=>B(33+j*4,39,2,9,G)));break
 case '曲尺':fig=path('M7 8H19V44H58V56H7Z',G,D,2)+seq(7,j=>rect(22+j*5,45,1.4,6,W));break
 case '邮戳':fig=B(12,47,40,11,D)+B(16,39,32,10,R)+B(25,17,14,26,W)+Q(32,17,11,v==='电键'?G:R)+B(20,44,24,2,G)+B(15,52,34,3,P);break
 case '齿轮':fig=seq(12,j=>`<g transform="rotate(${j*30} 32 33)">${B(28,6,8,9,G)}</g>`)+Q(32,33,22,v==='玉璧'?C:G)+Q(32,33,15,D)+Q(32,33,10,T)+Q(32,33,5,D);break
 case '留声机':fig=B(7,49,47,9,W)+B(11,44,36,6,D)+L('M45 45V31H34',W,5)+path('M45 33Q31 34 14 42L7 9Q30 10 45 33',G,D,2)+L('M8 9L15 41',D,4);break
 case '鼓':fig=B(9,15,46,37,R)+B(6,14,52,7,P)+B(6,46,52,7,P)+seq(6,j=>Q(12+j*8,25,1.7,G))+L('M15 58L49 3M49 58L15 3',W,3);break
 case '铜铃':fig=Q(32,12,6,G)+Q(32,51,6,G)+path('M10 49Q18 41 18 28Q19 13 32 15Q48 15 47 32Q47 42 55 49Z',G,D,2)+L('M18 29H45M17 39H47',W,2)+B(7,48,49,4,W);break
 case '香炉':fig=Q(11,36,8,G)+Q(53,36,8,G)+B(16,44,6,15,W)+B(42,44,6,15,W)+Q(32,35,20,C)+B(11,26,42,5,G)+(placed?'':L('M30 23Q22 16 32 10L32 3',P,3));break
 case '书匣':case '纸':fig=seq(3,j=>B(6+3*j,36-8*j,47,15,D)+B(9+3*j,39-8*j,44,9,j===2&&v==='书匣'?R:P))+rect(21,19,5,33,C);break
 case '米':case '米袋':fig=path('M22 18L18 9L45 8L41 19Q70 58 47 58H16Q-2 53 22 18Z',P,D,2)+L('M19 18H46',R,4)+L('M32 28V49M22 39H42M24 31L40 47M40 31L24 47',W);break
 case '茶叶':case '叶':case '叶片':fig=path('M34 54Q3 51 9 21Q39 27 34 54M33 44Q25 13 56 6Q60 33 33 44',C,D,2)+L('M34 59Q31 36 50 17M34 56L16 32',P);break
 case '砚台':case '墨':fig=B(5,28,54,27,D)+B(9,31,46,17,'#485359')+L('M12 44L51 10',G,5)+path('M15 40L3 52L19 47Z',D);break
 default:if(typeof carver!=='undefined')return carver.figure(item?.name||v,item?.family||lookupLot(item||{name:v})?.[1],rooms[item?.source]?.code||item?.recipe||'')
 fig=path('M21 17H43V26Q53 33 52 41L48 57H16L12 41Q12 29 21 26Z',v==='墨水'?D:T,D,2)+B(19,11,26,8,G)+rect(20,34,24,15,P)+circ(32,41,5,R)
 }
 return fig
}
function face(i){
 if(i>4&&typeof carver!=='undefined')return carver.portraitOf(i)
 const skin=['#e6bb8f','#f3caa5','#d8a980','#ecc6ac','#e3b17e'][i],k='#202e36',coat=['#57716d','#97534b','#475d79','#886178','#488577'][i]
 return circ(32,31,30,'#ddcb9c')+path('M7 58Q9 39 32 38Q55 39 57 58Z',coat)+rect(27,30,10,17,skin)+path('M19 18Q17 38 32 41Q46 40 45 17Z',skin)+path(['M17 28L14 12L26 6L47 10L46 28L40 17L22 20Z','M16 28Q8 5 32 5Q57 5 47 34L34 13L19 23L19 43L13 43Z','M16 25L14 12L20 6H44L50 12V23L44 16H19Z','M13 45Q8 8 26 6Q54 0 49 45L43 40L41 16L20 20L19 41Z','M14 28Q7 6 29 7L48 11L48 29L41 15Q26 26 17 19Z'][i],k)+lines('M23 26h4M36 26h4M30 34h5',k,1.7)+lines('M22 43L34 52L43 43','#f2dcbc',3)+(i===1?circ(25,26,5,'none',k)+circ(39,26,5,'none',k)+lines('M30 26H34',k):i===2?lines('M12 14H52','#aaa287',6)+lines('M26 33L32 32L38 33',k,3):i===3?circ(39,8,7,k):'')
}

