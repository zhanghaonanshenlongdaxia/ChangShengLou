// 主案中的十二处建筑群。已实装房间直接取游戏坐标，其余格位为可单独核对的方案。
const landBook=[
 ['现代','调查站','1958—1996',12,'门房 食堂 旧灶间 器材室'],
 ['民国','实业馆','1916—1948',12,'暗房 玻璃阁 水盘间 问诊室'],
 ['清','留春园','1683—1908',18,'湿座戏园 衣箱房 乐工房 抄谱间 座签库 靠旗房 花厅 神龛堂 水袖间 歇班屋'],
 ['明','木样堂','1421—1638',18,'木样堂 悬梯阁 量材房 榫卯间 合院厅 墨斗房 放样间 雕花铺 锯料棚 屋脊阁 样板库 窗棂坊 夹墙室 桧木仓 上梁台 抄尺房 七身居 匠籍房'],
 ['元','水轮坊','1284—1351',10,'水轮坊 夜磨房 粮斗间 逆流渠 石磨房 轮轴阁 粮簿室 驿马棚 挂铃门 客僧寮'],
 ['宋','印书院','1041—1267',18,'双禽印坊 夹版库 晒纸窗 梨木间 洗版房 校书阁 棕擦间 纸槽 抄本院 墨池 补版室 反字房 装帧铺 藏印柜 题跋堂 借阅室 退稿间 残页库'],
 ['五代十国','香窖','923—957',8,'烘衣房 沉香窖 筛香室 衣笼间 熏炉室 配香案 香灰库 旧衣堂'],
 ['唐','画窟','713—887',16,'壁画廊 朱柱乐堂 矿彩间 弦床室 誊谱房 入画门 研色池 贴金窟 粉本库 乐俑厅 龙纹龛 落花庭 起稿室 舞衣间 设色堂 飞天阁'],
 ['隋','水渠','593—616',8,'分水阁 沉尺池 木闸房 观潮台 两岸亭 水尺室 翻水窟 暗渠'],
 ['魏晋南北朝','石室','263—557',12,'石窟书房 覆壁廊 白壁堂 拓碑室 同梦阁 石灯龛 入定室 洗砚池 蒲团房 听泉室 隐士居 留梦窟'],
 ['汉','候音潭','前112—公元176',14,'候音室 沉钟窟 校音台 空钩间 漆案室 乐师堂 编磬廊 候水台 铜簧室 记拍间 余音窟 试声池 竹简库 回声井'],
 ['秦','地脉','前220—前208',6,'封检房 旧驿道 验封堂 印泥库 绳规室 停日窟']
]
// 一段由同一承重台支撑的房间。房间宽度以现有家具和人物为单位，不能以房数均分。
const wings=[
 [['西门院',2490,4630,540,650,750],['门房下院',2410,5170,600,850,630]],
 [['玻璃顶楼',9880,2550,610,700,770],['摄影西厢',9130,4270,570,610],['印务东厢',11610,4270,570,670]],
 [['后戏园',14200,2260,660,620,600,580],['乐工廊',14120,2920,610,645,680,605],['西厢上层',12670,4160,550,660,680],['西厢下层',12670,4710,670,700,640]],
 [['山脊木样堂',5350,2140,650,970,610,680],['悬梯楼',4640,2790,590,790,635,720,765,620],['营造院',3870,3380,540,630,680,850,720,610,810],['南坡工房',3870,3920,610,930,1020,1310,1040]],
 [['轮轴阁',16170,4400,760,840,670,620],['碾房',16170,5160,730,650,960,730],['河岸粮库',16170,5890,590,640,630,680,590]],
 [['西书库',5910,4530,620,800,720,740],['抄本院',5910,5150,500,750,815,695],['临水下院',5910,5650,620,740,700,820],['东印坊',9130,4840,720,970,610,740,830],['刷版间',9130,5560,570,660,615,700,560,615]],
 [['戏园后窖',12670,5380,590,970,770,790,970],['夹岩香室',12670,5970,560,740,810,1020,930]],
 [['石壁画廊',12520,6790,602,1290,660,730,670],['乐坊',11880,7392,660,790,680,880,960,720,640],['下层窟群',11880,8052,590,700,675,990,780,840,685]],
 [['上游木闸',16910,6620,655,820,660,820],['分水渠',16910,7275,690,650,740,860],['沉池',16910,7965,690,1080,795]],
 [['古栈廊',2130,6380,505,680,795,640,770,835],['岩居',1760,6885,545,885,710,625],['梦室',1470,7430,605,685,599,570,610]],
 [['前殿',4650,6950,580,772,906,1090,710],['编钟层',4150,7530,710,740,770,1080,750,660],['水庭',3920,8240,555,850,960,710,775,990]],
 [['关隘',9380,7020,715,770,945],['驿道',9040,7735,640,710,700,640],['地脉尽头',9340,8375,610,1200]]
]
// 与分间共用立面坐标。实墙在房间背后承托错层，只在层间、房侧和基座露出。
const solidWalls=[
 [3870,4530,2040,1240,'#9b9f88'],[2410,5770,680,500,'#758676'],
 [2410,6270,3500,400,'#687468'],
 [9880,3160,1470,480,'#b2b299'],[9740,3640,1870,630,'#b8b59f'],
 [14120,3530,1930,630,'#987560'],[14010,4160,2160,1220,'#855941'],
 [16170,6480,2540,175,'#536359']
]
const plots=Archive.land.map(([era,name,year,num],e)=>{
 const list=rooms.filter(r=>r.e===e).map(({id,code,name,x,y,w,h,plan})=>({id,code,name,x,y,w,h,wing:plan.wing}))
 if(list.length!==num)throw Error(era+' 房数与楼册不符')
 const left=Math.min(...list.map(r=>r.x)),top=Math.min(...list.map(r=>r.y))
 const w=Math.max(...list.map(r=>r.x+r.w))-left,h=Math.max(...list.map(r=>r.y+r.h))-top
 return {era,name,year,num,list,x:left+w/2,y:top+h/2,w,h}
})
// 题签只标位置。通关次序由楼册编号决定。
const pins=[[4050,5590],[10700,3640],[14880,3590],[6040,3060],[17700,5320],[9160,5440],[14240,6030],[14380,7640],[18040,7720],[2960,7230],[6470,7940],[10130,8050],[10300,9870]]
function plotLayer(){
 return plots.map(({era,name,list,num},j)=>{
  const boxes=list.map((p,i)=>{
   const open=has(p.id),found=open||exhibiting||available(rooms[p.id])
   const label=found?p.name:'封存'
   const font=Math.min(78,p.h*.18,p.w*.85/label.length)
   return `<button data-estate="${j}" class="plot ${open?'built':found?'next':''}" style="top:${p.y}px;left:${p.x}px;width:${p.w}px;height:${p.h}px;font-size:${font}px" onclick="selectPlot(${j},${i})" title="${era} · ${label}"><small>${p.code}　${p.wing}</small><span>${label}</span><small>${exhibiting?p.w+' × '+p.h:bonded(p.id)?'已合印':open?'已开':found?'可探':'未至'}</small></button>`
  }).join('')
  const pos=pins[j]
  return boxes+`<button class="district ${S.seals.includes(j)?'built':''}" style="left:${pos[0]}px;top:${pos[1]}px" onclick="zoomEstate(${j})"><i>${String(j+1).padStart(2,'0')}</i> ${era} · ${name} <small>${num}间</small></button>`
 }).join('')
}
let estate=-1,atlasState=''
function landKey(){
 const p=plots[estate]
 document.body.classList.toggle('survey',mapMode)
 $('key').hidden=!mapMode
 if(!mapMode)return
 const state=[exhibiting,...S.open,'/',...S.seals,'/',...S.seen,'/',...S.study].join(',')
 if(atlasState!==state){
  world.querySelectorAll('.plot,.district').forEach(el=>el.remove())
  world.insertAdjacentHTML('beforeend',plotLayer())
  atlasState=state
 }
 for(const el of world.querySelectorAll('.plot'))el.classList.toggle('lit',+el.dataset.estate===estate)
 $('key').innerHTML=p?cmd('‹ 全图','atlasAll()')+'<b>'+p.era+' · '+p.name+'</b>　'+p.year+'　'+countEra(estate)+' / '+p.num+' 印　'+
  cmd('上一代','zoomEstate('+(estate-1)+')','',!estate)+cmd('下一代','zoomEstate('+(estate+1)+')','',estate===plots.length-1)+cmd('看实景','overview('+estate+')'):
  '编号为解锁次序　·　十三代 '+(rooms.length-1)+' 间　<span>点击放大</span>　墨青已开，琥珀可探'
}
function atlasAll(){estate=-1;panorama(true)}
function zoomEstate(j){
 const p=plots[j]
 if(!p)return
 mapMode=true;focusMode='all';estate=j;badge()
 frameRooms(p.x,p.y,p.w,p.h,54)
}
function selectPlot(j,i){
 if(j!==estate)return zoomEstate(j)
 const p=plots[j].list[i]
 if(exhibiting||available(rooms[p.id])){at(p.id);return}
 notice(blockedDoorHint(rooms[p.id]))
}
