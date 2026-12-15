// 只在评审图录中使用。演练留在当前页面内存，不载入游戏、存档或远端资源。
function tripMode(i,choice) {
  const name = i === 11 && arg === 'M' ? 'water' : choice;
  return d.otherTrips[i+'/'+name] ? name : 'base';
}
function tripOf(i,mode) {
  return d.otherTrips[i+'/'+mode] || d.travel[i];
}
function tripHref(i,k,mode) {
  return 'end/'+i+'/'+k+(mode==='base'?'':'/'+mode);
}
function tripOptions(i) {
  if(i===11) return [['base','秦代交楼'],['water','战国 · 交给水']];
  if(i>=9) return [];
  return [['base','原题 · 同行'],['solo','原题 · 独立'],['swap','换题 · 同行'],['swapSolo','换题 · 独立']];
}
function tripTabs(i,mode,stage) {
  const variants = tripOptions(i);
  if(!variants.length) return '';
  const tab = ([m,t]) => {
    const trip = tripOf(i,m);
    const k = trip.stages.some(s=>s.k===stage) ? stage : trip.stages.at(-1).k;
    return ref(tripHref(i,k,m),t+'　'+trip.count+' 间','btn'+(m===mode?' here':''));
  };
  return '<div class="row method">'+variants.map(tab).join('')+'</div>';
}
function tripChecks(i,t) {
  if(!t.finish) return '';
  const witness = t.finish[0][4]!==0;
  let html = '<h3 class="billTitle">这趟拿到的牌 · 终局两关</h3>';
  if(witness) {
    html+='<p>先亲验两案，再分别请两位不同的熟人各作证 6 小时。例如先同顾文素、陈九各合作三次。</p>'+
      d.story[4][1][i].slice(1,3).map((q,j)=>{
        const c=d.cases.find(row=>row[0]===q);
        return '<p class="small">'+ref('case/'+q,q+' '+c[1])+'　'+(j?'陈九':'顾文素')+' 到 '+roomLink(c[5])+' 见证</p>';
      }).join('');
  } else {
    html+='<p>例中两门都到四级。实际署名只要求其中一门四级，另一关仍要够分。用料只来自本趟已开的屋。</p>';
  }
  for(const [id,a,n,score,bonus,hand] of t.finish){
    html+=`<div class="op"><div class="row">${roomLink(id)}　${point(a,n)} <b>${bonus?(score-bonus)+' ＋ 见证 3 ＝ ':'配得 '}${score}　·　${score===n?'刚好够分':'多 '+(score-n)+' 分'}</b></div>
      <div>${handList(hand)}</div>
      <p class="small">${R[id].skill} ${witness?'一级':'四级'}，本关 6 小时。下一关重新备牌。</p>
      ${witness?'':'<details><summary>这趟如何练到四级</summary>'+track(t.study[id])+'</details>'}</div>`;
  }
  return html;
}

// 每条只存演出用的短动词。长文本、选择与去向直接取自《终章推演》。
const beats = [
  ['换过借据','先收回工牌','让木手应一声','木样','门房'],
  ['托人临时换愿','把灯一盏盏撤下','再点一盏灯','愿单','灯下'],
  ['请顾文素在门内发问','换掉村名的一个字','把原稿收回夹层','借书案','桥头'],
  ['摘花，隔日添把伞','遮去画边','把归路接回来','卖花人的伞','画外'],
  ['请人改闸','把一只脚移到界外','擦去界线','轮轴','山界'],
  ['把梨换成酸果','试一试掌心的温度','把醒签夹回枕下','对枕','梦外'],
  ['请戏班改最后一拍','止住钟与水','再放一次旧带','空钩','余音'],
  ['用木手抄下那一行','移走替身，亲自改稿','把烟盒纸收回去','掌纹','旧路'],
  ['抽出副签','只遮住工资簿','把签放回去','邮戳','名字'],
  ['去站牌下领票','上车，先攥住票','走下车','靠窗的座位','山弯'],
  ['回信，等那枚戳落下','把留底夹进车票','把回函取出来','回函','县城'],
  ['核对交接单','只留下山居钥匙','把钥匙带回山居','钥匙板','交班']
];

// 玩家已经确认后，给一小段动作，停在决定给生活带来的那个变化上。
const settled=[
  '车门要关了。站牌下面，有一个和我一样的人抬起手，朝车里摆了两下。',
  '很远的地方，有人轻声叫我的名字。刚吹灭一盏灯，又亮起一盏。',
  '她的指尖压住了纸角。再睁开眼睛，我已经站在桥上了。这一回，改字的人在纸外。',
  '画轴一卷，外面的人走光了。雨还没有停。',
  '车到山背，我还能感觉到后轮下面那粒小石子。',
  '她就睡在我旁边。还有一点时间，她就要醒了。',
  '又有人把这支曲子哼错了。我醒过来的时候，听见了一阵碗碟响。',
  '回镇的车刷了好几次漆。我每次都坐同一个位子，司机换了人。',
  '签上最后一笔淡下去。顾文素叫了声“哎”，朝我递过一支笔。',
  '山弯过去了。司机伸手调了一下镜子，山上的窗子也从镜子里消失了。',
  '车开了。夹板上压着两张纸，我手里还捏着记下地址的那一联。',
  '新来的人在门口摸了半天。那个门闩，我头一回也没找着。'
];

// 简化小景只为比较前后两次的变化。静音和减少动态时保留同样的可见证据。
function epArt(i,step,ledger,water=null){
  const shift=step>=2, done=step>=5, last=step===6, ink='#143535',paper='#f4e3b4',gold='#d8ac65';
  const times=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
  const box=(x,y,w,h,c,rad=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${c}"/>`;
  const path=(v,c,edge='none',s=1)=>`<path d="${v}" fill="${c}" stroke="${edge}" stroke-width="${s}" stroke-linejoin="round"/>`;
  const line=(v,c,w=2)=>path(v,'none',c,w);
  const ball=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const group=(x,y,v,s=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${v}</g>`;
  const txt=(x,y,t,c=ink,n=19)=>`<text x="${x}" y="${y}" font-family="var(--serif)" font-size="${n}" text-anchor="middle" fill="${c}">${t}</text>`;
  const stamp=(x,y,t)=>group(x,y,box(-17,-18,34,36,'#a13924',2)+box(-14,-15,28,30,'#c05130')+txt(0,7,t,'#f8e6ae',21),.84,-5);
  const ripples=(x,y,n,col)=>group(x,y,times(n,j=>`<ellipse class="epWave" rx="${18+j*19}" ry="${3+j*5}" fill="none" stroke="${col}" opacity="${.95-j*.14}" stroke-width="2.5" style="animation-delay:-${j*.52}s"/>`));
  const beam=(x,y,w)=>box(x,y,w,13,'#172d2a')+box(x+1,y,w-2,3,'#cfb37a');
  const birds=times(4,k=>group(186+49*k,98-[5,22,10,27][k],line('M-16 -5Q-4 -5 0 2Q5 -7 16 -7',ink,2.4),[.55,.88,.72,.45][k],-4));
  const hills=`<rect width="840" height="480" fill="url(#epSky)"/>`+
    ball(585,118,67,'#da8856')+path('M0 192L88 150L142 41L193 145L235 121L302 175L389 66L487 156L520 105L628 220L715 98L743 140L800 60L840 76V444H0Z','#88a592')+
    path('M0 214L61 193L191 118L248 184L312 196L374 172L528 219L634 131L678 163L721 141L840 192V480H0Z','#587f72')+
    path('M0 184Q90 135 207 255H591L703 193L840 132V480H0Z','#305e57')+
    line('M-20 126H243 M85 134H273 M502 106H762M620 96H879M320 190H520','#f6efc988',3)+
    box(0,254,840,226,'url(#epRiver)')+times(34,k=>line('M'+(k*151%830)+' '+(k*17%184+259)+'h'+(k*13%73+11),'#e1e9c355',2))+birds;
  const pine=group(0,0,path('M-5 366Q65 325 80 216L122 192L196 205L240 179L200 193L133 178L154 109L140 63L135 113L110 161L78 120L18 95L47 124L81 170L54 198Q56 276 -5 308Z',ink)+
    [[6,94,83],[110,56,66],[210,113,49],[241,166,63],[76,137,47],[22,190,75]].map(([x,y,r])=>
      group(x,y,`<ellipse rx="${r}" ry="${r*.25}" fill="#173c36"/>`+ball(9,-r*.22,r*.32,'#214b41')+`<ellipse cx="${-r*.4}" cy="${-r*.21}" rx="${r*.46}" ry="${r*.26}" fill="#214b41"/>`,1,-7)).join(''));
  const pier=path('M0 318L74 286L191 274L260 291L318 322L236 340L133 334L46 380H0ZM840 298L709 271L634 280L579 305L715 321L840 352Z','#254b43');
  const roof=(x,y,s,color='#243f38')=>group(x,y,path('M-95 0Q-52 5 -40 -22H40Q52 5 95 0L61 10H-61Z',color,paper,1.3)+line('M-41 -22H41',gold,3),s);
  const house=(x,y,s)=>group(x,y,box(-60,0,120,67,'#cba779')+box(-15,20,30,47,ink)+[-45,21].map(x=>box(x,20,24,24,'#784a35')+box(x+3,23,18,18,'#f7cb75')+line('M'+(x+12)+' 20v24M'+x+' 32h24',ink,1.8)).join('')+roof(0,0,1),s);
  const village=pier+house(123,243,.58)+house(195,256,.39)+house(675,233,.69)+house(749,212,.98);
  const book=(x,y,scale,words,seal='阅')=>group(x,y,
    box(-135,6,270,115,'#783e2d',5)+box(-132,-1,264,114,'#c99a59',4)+
    path('M0 0Q-38 -18 -125 -9L-130 103Q-35 93 0 110L0 0Q45 -18 125 -9L130 103Q40 96 0 110Z',paper,'#866f42',2)+
    line('M0 0V110','#996c45',2)+times(5,k=>times(2,n=>line('M'+(n?95-k*15:-30-k*15)+' '+(13+k%3*3)+'v'+(k%2?54:69),'#98886077',2)))+
    box(82,6,24,83,'#f9edc9')+Array.from(words).map((w,j)=>txt(94,24+j*18,w,ink,16)).join('')+stamp(-96,74,seal),scale);
  const slip=(x,y,t,a=0,c=paper)=>group(x,y,box(-40,-63,80,126,c,1)+line('M-33 -57H33V57H-33Z','#bd9352',1.8)+
    times(3,j=>line('M'+(-20+j*11)+' -42v'+(49+11*j),'#79644977',2.4))+Array.from(t).map((w,k)=>txt(19,-26+k*21,w,ink,17)).join('')+stamp(-19,34,'印'),1,a);
  const lamp=(x,y,s=1,on=true)=>group(x,y,
    (on?ball(0,-29,98,'url(#epHalo)'):'')+box(-24,17,48,8,ink,2)+box(-16,7,32,12,'#995332')+
    path('M-25 -9H25L15 10H-15Z',gold,ink,2)+line('M0 -10V-27',ink,4)+
    (on?`<g class="epFlame">${path('M2 -9Q-19 -14 3 -51Q2 -34 11 -29Q20 -14 2 -9','#f9af43')+path('M0 -10Q-6 -13 1 -29Q15 -15 0 -10','#fff5a9')}</g>`:''),s);
  const shelf=group(0,0,times(3,j=>group(0,j*123,box(6,0,166,113,'#153233')+beam(0,111,179)+times(6,k=>{
    const col=['#456862','#813927','#9a7a48','#365358','#2a5b51','#b88e5b'][(k+j)%6],h=61+(k*13+j*17)%40;
    return group(20+k*23,108-h,box(0,0,20,h,col,2)+box(5,6,9,21,'#e1bc84')+box(0,h-11,20,3,'#deb675aa'),1,k===5?-6:0);
  })))+box(0,-10,11,410,'#162a27')+box(170,-10,11,410,'#162a27'));
  // 在读者接手之前，可以把字楔拨回去。最后再摸才会发现没用了。
  const wooden=i===2&&(step===2||last);
  const bridge=wooden?
    group(0,0,line('M157 267H679M157 285H679','#955934',6)+times(15,k=>box(173+34*k,255,7,41,'#6a4328'))+box(152,293,544,13,'#693f29')+
      times(30,k=>box(153+k*18,292,15,4,'#e2af6a'))+times(5,k=>line('M'+(210+k*104)+' 305v44m-27 -44l27 21 29 -21','#502e20',7))):
    path('M153 294Q431 140 689 291V336H569C559 209 319 209 298 336H153Z','#bba177',ink,3)+
       line('M153 281Q431 129 689 278M152 290Q431 139 689 288','#574c38',4)+
       times(18,k=>{const t=k/17;return line('M'+(154+t*532)+' '+(281-300*t*(1-t))+'v-15',ink,4)})+
       times(11,k=>{const t=k/10*Math.PI;return line('M'+(434+139*Math.cos(t))+' '+(336-106*Math.sin(t))+'l'+(11*Math.cos(t))+' '+(-12*Math.sin(t)),'#7c775d',3)});
  const desk=box(0,368,840,112,'#6d4030')+box(0,380,840,80,'#845136')+beam(0,366,840)+
    line('M0 448H840 M0 397H840M0 430H840','#643b2c',2)+beam(0,456,840);
  const walls=box(0,0,840,400,'#30514a')+box(181,0,478,367,'#85927a')+
    line('M0 23H840M0 349H840','#233f3a',7);
  const windowView=walls+ball(420,191,185,'#a88a5e')+ball(420,191,181,ink)+
    `<g clip-path="url(#epMoon)">${group(96,30,hills+village+(i===2?bridge:'')+pine,.72)}</g>`+
    group(0,7,shelf)+group(659,7,shelf)+desk;
  const night=box(0,0,840,480,'url(#epNight)')+times(45,k=>ball(12+k*137%819,17+(k*97)%257,k%4===0?2:1,'#eed88faa'));
  let v=windowView;
  const mist=times(6,k=>line('M'+(k*119-25)+' '+(k*57+68)+'h'+(k*17+106),'#dae7bc55',4));
  const tea=group(0,0,path('M-34 -15H34Q26 12 10 14H-10Q-29 10 -34 -15','#cbdbb9',ink,2)+line('M-29 -6H30','#205750',4)+box(-13,15,26,4,paper));
  const ticket=(x,y,n,a)=>group(x,y,box(-91,-42,182,84,'#e1bd80',3)+line('M-83 -34H83V34H-83ZM43 -34V34','#a9482a',2)+
    txt(-18,-5,'乌 溪　客 运','#772e25',18)+txt(-17,21,n,'#502f21',15)+stamp(63,0,'讫'),1,a);
  const old=ball(-6,3,35,'#c7a670')+path('M-40 1Q-44 -42 -7 -43Q27 -43 34 -2L29 10L20 -13Q-5 -3 -28 -17L-34 12Z',last?'#e1dcc5':ink)+
    path('M-68 139Q-66 37 -23 29Q0 45 14 29Q54 41 59 139Z','#975137',ink,3)+line('M-27 35L-5 72L18 35',paper,7)+
    line('M-22 0h8M3 0h8M-8 22h7',ink,3);
  const coach=group(0,0,box(0,0,840,416,'#22514e')+box(11,14,818,353,ink,18)+
    `<g clip-path="url(#epCoach)">${hills+village+(last&&i===7?line('M180 369L623 321L720 236',paper,12):pine)}</g>`+
    box(538,17,14,348,ink)+box(541,24,3,331,gold)+path('M730 15V70L784 162L734 340H828V15Z','#954d32')+
    line('M761 18L805 174L771 350M779 17L811 169L797 350','#d48b4b',3)+box(766,158,56,19,gold,2)+
    group(125,242,old,1.32)+beam(0,367,840)+box(0,383,840,97,'#6a392a')+beam(0,451,840));
  const wheel=ball(0,0,128,ink)+ball(0,0,119,'#c28d54')+ball(0,0,108,'#264e49')+
    times(14,k=>group(0,0,box(-4,-114,8,113,'#bb7e45')+box(-19,-127,42,14,'#daa564'),1,360*k/14))+
    ball(0,0,31,ink)+ball(0,0,24,gold)+ball(0,0,12,ink);
  const nameBoard=walls+box(47,30,746,311,'#172e2c',5)+box(57,42,726,288,'#835336',4)+
    times(13,k=>{const x=93+k*54,h=123+(k*41%62),drop=i===8?(k===12&&(step===1||done)):k===12&&!done;
       return line('M'+x+' 63v245','#603f2e',2)+ball(x,92,7,gold)+(drop?'':group(x,98,
          line('M-11 0Q-16 -23 0 -18Q15 -23 13 0L0 37Z','#e7c288',2)+
          (i===8?box(-17,28,34,152,k===12?'#dbc08a':'#d7a562')+times(4,l=>box(-5,47+l*23,10,15,'#744534')):
          ball(0,52,21,ink)+ball(0,52,12,'#855838')+box(-6,69,12,h-65,ink)+box(0,h-15,19,15,ink)+box(0,h-36,15,12,ink)+box(-24,h+5,48,22,paper)+txt(0,h+21,String(k+1),ink,14)),1,0));})+
    desk;
  if(water){
    // L06 没有旁白判分。看签的正反、木舌挡住的位置、凳面一层灰。
    const {tongue,record,morning}=water;
    const flipped=record&&!tongue;
    const pin=flipped?21:0;
    const ring=(x,y,n)=>ball(x,y,n,'#233c37')+ball(x,y,n-5,'#c19353')+ball(x,y,n-12,'#603c24');
    const wood=(x,y,w,h)=>box(x,y,w,h,'#7c4830',4)+box(x+1,y+1,w-2,5,'#cd9458',2)+box(x+3,y+h-8,w-5,5,'#523826');
    const stool=group(123,281,wood(0,0,158,29)+wood(17,25,18,112)+wood(124,25,18,112)+wood(22,87,108,13)+
      path('M0 0L22 -17H172L158 0Z','#bca77d')+times(38,k=>ball(26+k*49%130,-14+k*7%13,1.3,'#ecdbaf')));
    const ladle=group(523,240,wood(-179,-12,298,23)+
      path('M59 -38H222L200 14Q191 43 114 40Q70 33 60 5Z','#b06c3f','#523826',4)+
      path('M53 -41H226V-29H53Z','#ddac6a')+
      (flipped?'':path('M68 -45Q95 -58 138 -46Q177 -55 210 -45Z','#79ab97'))+
      box(-201,-82,48,152,'#d7ad64',5)+box(-194,-71,34,132,flipped?'#ad4128':paper,4)+
      txt(-178,-12,flipped?'次':'当',flipped?'#ffe5ae':ink,25)+txt(-178,17,'日',flipped?'#ffe5ae':ink,23),1,pin);
    v=night+times(6,k=>box(k*170-14,64,140,278,'#294a43',73))+
      box(0,359,840,121,'url(#epRiver)')+box(18,357,284,103,'#4e6254')+beam(12,356,293)+
      box(511,112,25,305,'#735339',3)+box(512,111,5,305,'#c89e5e')+
      box(476,405,95,24,'#514c38',4)+stool+
      wood(13,42,668,31)+wood(663,43,24,66)+
      times(3,k=>ball(676,122+k*27,3+k,'#b3ddc6'))+
      times(3,k=>group(151+k*52,142,box(-15,-33,30,77,k<morning||k===morning&&record==='right'?gold:'#1e3836',3)+
        txt(0,12,'一二三'[k],k<morning||k===morning&&record==='right'?ink:paper,21)))+
      (flipped?path('M739 284Q742 349 744 416L724 415Q732 344 723 284Z','#8dcdb2')+ripples(730,419,4,paper):'')+
      ladle+ring(523,240,28)+wood(tongue?666:780,263,156,22)+box(791,247,24,55,'#865230',5)+
      box(799,248,8,56,gold)+
      (tongue?line('M677 268h49','#fae2ac',4):box(555,425,135,12,'#405950')+wood(563,409,118,18));
  }else if(i===2){
    v=windowView+group(84,412,lamp(0,0,1.3))+group(718,419,tea,1.4)+book(420,311,1.18,wooden?'木桥':'石桥','家')+
      group(607,391,box(-21,-37,42,73,'#573825',2)+box(-17,-34,34,61,'#bf8049')+txt(0,4,wooden?'木':'石',ink,25),1,7)+
      (last?stamp(469,373,'改'):'');
  }else if(i===0){
    const hand=group(467,410,box(-41,-29,128,59,'#bd8246',18)+box(72,-30,82,61,'#d7a667',6)+times(4,k=>
        box(119,-24+k*13,92-k*12,10,'#b6723e',4)+ball(130,-19+k*13,4,'#e9b869'))+ball(52,0,16,'#754029')+ball(52,0,8,'#e1bc77'),1.26,shift?-10:0);
    v=windowView+hand+slip(213,356,'借据',-12)+(step===1||done?slip(done?553:323,360,'工牌',6,'#d9aa67'):'')+
      (last?ticket(332,354,'二人',7):'');
  }else if(i===1){
    v=night+times(3,k=>group(164+k*254,110,box(-90,0,180,254,'#713825')+box(-72,0,144,236,'#3a2f21')+
      roof(0,0,1.34,'#1c413d')+box(-26,40,52,138,k===1?'#a04830':'#8c5f3b',10)+
      times(3,j=>box(-4,63+j*28,8,17,gold))+beam(-96,247,192)))+desk+
      times(3,k=>lamp(164+k*254,405,1.84, step===1?k===1:!shift||done))+
      slip(420,225,done?'平安':'托请',2,'#f1cb85');
  }else if(i===3){
    const petals=times(15,k=>group(k*47-33,290-32*Math.sin(k*1.6),line('M0 0v144','#426a4e',3)+
      times(5,l=>ball(Math.sin(l*1.26)*11,Math.cos(l*1.26)*11,8,k%2?'#f7d8ac':'#df7e67'))+ball(0,0,6,gold)));
    v=box(0,0,840,480,'#764329')+group(58,38,hills+village+pine+petals,.86)+
      times(56,k=>line('M'+(85+71*k%654)+' '+(68+(k*103%327))+'l-5 23','#f2f4d0aa',2))+
      group(480,237,old,.78)+group(484,180,
      line('M0 0v99','#433628',5)+path('M-101 0Q-55 -41 0 -58Q55 -41 101 0Z','#bd3d24','#7b4426',3)+
      times(7,k=>line('M0 -55L'+(-75+k*25)+' 0','#e8a65a',2)),1,step===1?-12:8)+
      (done?'':path('M279 422L395 276L373 276L184 422Z','#e3c490'))+
      times(2,k=>group(54+k*732,24,box(-21,0,42,427,'#d7b87d',7)+box(-27,-9,54,23,ink,6)+box(-27,413,54,23,ink,6)))+
      (shift?times(32,k=>ball(12+k*113%815,10+k%2*432,3,'#f8f2d8')):'');
  }else if(i===4){
    v=hills+village+group(278,300,wheel,.99,shift?-9:9)+box(592,164,45,286,'#baa373')+
      times(15,k=>line('M594 '+(179+17*k)+'h'+(k%3?14:32),'#584632',3))+box(609,189,34,70,paper)+txt(626,232,'界',ink,24)+
      ripples(487,393,5,'#eddba9')+(shift?'':ripples(721,370,4,'#d5e4ce'));
  }else if(i===5){
    v=night+ball(420,154,107,'#f1c982')+ball(384,134,91,'#254745')+mist+beam(0,354,840)+
      times(2,k=>group(221+k*400,318,box(-145,-18,290,74,'#814431',10)+box(-125,-56,250,74,'#e1d3ac',30)+
        times(2,j=>box(-100+j*189,-56,9,74,'#986d54'))+
        (shift?line('M-48 -95h96M-34 -88h68','#f2e5ad',3):ball(0,-95,30,k?'#b8bf65':'#c3c960')+line('M0 -115q3 -22 12 -23','#805238',5))))+
      box(406,0,28,480,'#19332f')+times(9,k=>line('M399 '+(34+k*49)+'h42',gold,2))+
      (done?'':slip(216,395,'醒',-11));
  }else if(i===6){
    v=night+box(0,293,840,187,'url(#epRiver)')+beam(36,38,768)+times(5,k=>group(133+k*144,55,
        line('M0 0v38q3 21 16 4','#c7aa72',5)+(k===2?'':path('M-53 169L-30 65Q0 23 30 65L53 169Q0 158 -53 169Z','#72937a','#f0c374',3)+
        line('M-44 133H44M-31 86H31M-41 139H41M0 73v47','#365854',4)+ball(0,179,8,gold))))+
      (shift&&!done?'':ripples(421,373,6,'#f8d591')+path('M373 315L398 410Q420 439 442 410L467 315Z','#d4c08266'));
    if(last)v=windowView+group(400,317,tea,3)+line('M302 188q39 -38 77 0v71M378 253h13',ink,10)+
      times(3,k=>ball(387,275+k*23,4,'#daebb3'))+ripples(477,427,4,paper);
  }else if(i===8||i===11){
    v=nameBoard+book(390,325,1,'值簿',i===8?'名':'交')+(done&&i===8?'':slip(615,365,i===8?'正签':'目录',11))+
      (ledger===4&&i===11?ripples(186,407,4,'#c5e1bd'):lamp(119,408,1.19));
  }else if(i===7&&!done){
    v=windowView+slip(582,350,'代签',16)+group(221,397,tea,1.22)+
      group(397,368,box(-80,-79,160,161,paper)+box(-72,-71,144,145,'#bdab80')+
        path('M-30 58L-42 6Q-59 -23 -45 -19L-29 -5L-28 -44Q-21 -56 -15 -45V-10L-12 -56Q-6 -62 0 -54V-10L6 -46Q15 -54 17 -38V-5L23 -27Q37 -39 33 -10L28 25L16 57Z',shift?'#8a382a':'#553b22')+line('M-27 2Q-4 14 7 43M-16 20Q5 7 25 7',gold,2),1,-7);
  }else{
    v=coach+ticket(422,395,i===7?'旧站 · 三点':'下午三点',-6)+
      (i===10?slip(541,379,'回函',9,'#e2cb99'):'')+(i===9?stamp(574,416,'收'):'');
  }
  return `<svg class="epArt" viewBox="0 0 840 480" role="img" aria-label="${water?'停日窟的水勺与空凳':beats[i][step>=5?4:3]}">
    <defs>
      <linearGradient id="epSky" x2="0" y2="1"><stop stop-color="#f6deb1"/><stop offset="1" stop-color="#90b6a4"/></linearGradient>
      <linearGradient id="epNight" x2="0" y2="1"><stop stop-color="#0d282c"/><stop offset="1" stop-color="#4f7661"/></linearGradient>
      <linearGradient id="epRiver" x2="0" y2="1"><stop stop-color="#578e81"/><stop offset="1" stop-color="#193f43"/></linearGradient>
      <radialGradient id="epHalo"><stop stop-color="#ffb534" stop-opacity=".5"/><stop offset="1" stop-color="#fc9634" stop-opacity="0"/></radialGradient>
      <clipPath id="epMoon"><circle cx="420" cy="191" r="172"/></clipPath>
      <clipPath id="epCoach"><rect x="28" y="24" width="784" height="333" rx="8"/></clipPath>
    </defs>${v}<rect x="6" y="6" width="828" height="468" fill="none" stroke="#f1cc7d" stroke-width="1.5" opacity=".58"/>
    </svg>`;
}

function epToken(i){
  const inner=[
    '<path d="M27 21v-4a9 9 0 0 1 18 0v4" fill="none" stroke="#fbe4b6" stroke-width="3"/><rect x="14" y="21" width="44" height="42" rx="4" fill="#b46b38"/><path d="M21 27h30v30H21z" fill="#edd095"/><text x="36" y="48">工</text>',
    '<path d="M20 6h32v61H20z" fill="#efd094"/><path d="M26 11h20v48H26z" fill="none" stroke="#9e5533" stroke-width="2"/><text x="36" y="43">名</text>',
    '<path d="M15 5h31l13 14v48H15Z" fill="#faeac4"/><path d="M46 5v15h13M25 14v36m7 -36v25m8 -14v23" stroke="#75543c" stroke-width="2" fill="none"/><rect x="43" y="46" width="10" height="11" fill="#a43920"/>',
    '<path d="M10 22L43 9L62 21L50 62L29 54L14 62Z" fill="#c6dabb"/><path d="M10 22L27 25L47 20L61 21M28 25L29 54M42 20L43 60" fill="none" stroke="#597970" stroke-width="3"/>',
    '<path d="M5 18L25 9L45 18L67 9V53L45 63L25 54L5 63Z" fill="#efd9a5"/><path d="M25 10v44m20 -37v46M9 49Q30 27 33 37T62 25" fill="none" stroke="#497b71" stroke-width="3"/>',
    '<path d="M27 5h18v60H27Z" fill="#cc9755"/><path d="M30 7h12v10H30Z" fill="#983a28"/><text x="36" y="49">醒</text>',
    '<path d="M15 31q2 -17 21 -20q20 3 21 20l5 22H10Z" fill="#aab692" stroke="#ebcc77" stroke-width="2"/><path d="M12 43H60M11 49H61M33 8Q36 0 40 8" stroke="#315847" stroke-width="3" fill="none"/><circle cx="36" cy="58" r="5" fill="#edc16e"/>',
    '<path d="M13 7H59V65L48 60L43 65L36 59L23 65L13 60Z" fill="#ecd7a8"/><path d="M20 17H50M20 23H50" stroke="#497b71" stroke-width="2"/><text x="36" y="50">代</text>',
    '<rect x="20" y="7" width="32" height="58" fill="#d49555"/><circle cx="36" cy="13" r="4" fill="#734334"/><path d="M27 19H45V60H27Z" fill="#efddae"/><text x="36" y="47">正</text>',
    '<g transform="rotate(-16 36 36)"><rect x="5" y="16" width="62" height="40" rx="3" fill="#e1af67"/><path d="M11 22H61V50H11ZM52 18V52" fill="none" stroke="#a3512c"/><text x="31" y="43">票</text></g>',
    '<rect x="9" y="9" width="52" height="46" fill="#f3e5b7" transform="rotate(13 35 33)"/><circle cx="47" cy="26" r="8" fill="none" stroke="#a93924" stroke-width="3"/><rect x="5" y="31" width="60" height="31" rx="2" fill="#e1b06b"/><text x="35" y="54">函</text>',
    '<g transform="rotate(34 36 36)" fill="#d5984f"><circle cx="36" cy="19" r="14" fill="none" stroke="#e9c278" stroke-width="7"/><path d="M32 32h8v13h14v8H40v6H49v7H32Z"/></g>'
  ][i];
  return `<svg aria-hidden="true" viewBox="0 0 72 72" fill="#7f3923" text-anchor="middle" font-family="var(--serif)" font-size="18" font-weight="bold">${inner}</svg>`;
}

function startScene(i,mode,profile){
  const f=d.finale, l=f.leads[i], t=f.tests[i];
  const titles=f.finish.map(x=>x[0]);
  const title=i<9?d.story[3][1][i][0].split('《')[1].split('》')[0]:f.finish[i][0];
  const pc=tripOf(i,mode), alt=mode.startsWith('swap'), solo=mode.toLowerCase().includes('solo');
  // 默认选择只为给每篇提供一个开场例子。可以把任何出身放在任一终局。
  let actor=[1,4,7,3,6,2,5,0,4,8,7,1][i];
  if(/^\d$/.test(profile)&&f.people[+profile])actor=+profile;
  let ledger=mode==='water'?4:i===11?2:0;
  let step=0, looseTicket=false;
  // 交水是独立的可选复验。图录把抵达卯时缩成一次动手，不能自动连过三晨。
  let water={morning:0,tongue:true,record:''}, sealed=false;
  const placeId=f.finish[i][1], place=R[placeId]?.name||site(placeId)?.[1];
  function render(focus){
    const handover=step===4, test=i<9;
    // 同一班车识别递到手上的东西。回函在口袋里不会替人报到。
    const dest=i===10&&looseTicket&&step>=4&&step<=6?9:i;
    const who=f.people[actor], cue=beats[dest], a=f.finish[dest], name=dest===i?title:a[0];
    const locLink=roomLink(placeId);
    const soloKind=solo?'独立署名':'两案同行复核';
    const act=(n,s,cl='epPrimary')=>`<button class="${cl}" data-act="${n}">${s}</button>`;
    const choices=(rows,selected,keep=()=>true)=>rows.map((r,j)=>keep(j)?`<option value="${j}" ${selected===j?'selected':''}>${esc(r[0])}</option>`:'').join('');
    let label='',headline='',line='',next='',after='';
    const trying=step===9, {morning,tongue,record}=water;
    const trialButton=(id,msg,primary=true)=>`<button class="${primary?'epPrimary':'epGhost'}" id="${id}">${msg}</button>`;
    if(trying){
      const names=['第一晨','第二晨','第三晨'];
      label='水勺三晨　／　'+roomLink('L06')+'　'+(names[morning]||'交副联');
      if(morning===3){
        headline='签翻过两次。凳上那一层灰，连个衣角印都没有。';
        line='我在轮班表旁边写下“暂免派人”。回工资柜盖章，才算把这份差事交出去。';
        next=trialButton('stampWater','去 A08 盖章');
      }else if(record==='right'){
        headline=tongue?'木舌挡住了。昨晚那一面，还朝着上头。':'咔哒。木签翻过去了，凳子上没有人。';
        line=['第一张联子湿了。换一处条件，看它还会不会自己翻。','这一联没有水渍。把刚才改过的地方复原，叫它再翻一次。','第三张也湿了。把三张联子并起来，看看这三天谁来坐过。'][morning];
        next=trialButton('pickWater','取走第'+'一二三'[morning]+'联');
      }else{
        headline=record==='stayed'?'我听见水响了。可我自己也在这间屋里。':
          record==='wrong'?(tongue?'水满了，勺柄却被什么卡住。':'它和昨天一样翻了。两张湿纸，分不出是谁动了手。'):
          ['最早那句“何必留人”，有人用一截木头把它挡住了。','要是勺柄落不下去，它还会替我交班吗？','再让它动一次。把凳子留空。'][morning];
        line=(tongue?'木舌还嵌在槽里。':'木舌在石上。')+' '+(record?'这一晨不作数，已经取过的联子还在。':'摆好后先离开。等到卯时，回来检查木签和凳面。');
        next=trialButton('moveTongue',tongue?'抽走木舌':'塞回木舌')+trialButton('tryWater','离室，等到卯时')+trialButton('stayWater','留在屋里等',false);
      }
      after=`<div class="epFine">${ref('end/11/scene/base/'+actor,'先按夜班轮值交楼')}　${act(0,'返回交楼预演','epGhost')}</div>`;
    }else if(step===0){
      label=test?'初见　／　'+roomLink(l[1]):'起意　／　'+roomLink(l[1]);
      headline=l[2];
      line=l[4];
      next=act(1,cue[0])+(mode==='water'?act(9,sealed?'重试水勺三晨':'先去停日窟试水勺','epGhost'):'');
      after=`<div class="epFine">${roomLink(l[3])}　${t[1]}${mode==='water'?(sealed?'。暂免派人的章已经盖好。':'。这里按已盖章的交接单预演，也可先试三晨。'):''}</div>`;
    }else if(step===1){
      label=test?'应答　／　'+cue[3]:'动身以前';
      headline=t[2];
      line=t[3];
      next=act(2,cue[1]);
      after=test?act(7,'要是它只重复旧事呢？','epGhost'):'';
    }else if(step===7){
      label='没有答上来　／　留作对照';
      headline='还不能把它记进书里。';
      line=t[5];
      next=act(1,'换过条件，再试');
      after='<p class="epFine">原件还在。重新演练不改存档。</p>';
    }else if(step===2){
      label=test?'反例　／　'+cue[4]:'还可以回头';
      headline=t[4];
      line=test?'收好这两次结果。还有一件事得我亲手做。':'山上的东西还在原位。现在仍然可以回去。';
      next=act(3,i===2?'把字楔换回「石」':'翻到自己的这一页');
      after=act(8,cue[2],'epGhost');
    }else if(step===3){
      label='出身　／　'+who[0];
      headline=who[1];
      line=test?(i===2?'桥又变回了石头，试过的两页都留下了。':'')+'我把应答和反例一起装订好，带去'+place+'。':f.rules[i-9][1]+'。';
      next=act(4,test?'合上书，去'+place:'去'+place);
      after=alt?`<div class="epFine">换法　${d.variants[i][3]}。${d.variants[i][6]}</div>`:'';
    }else if(handover){
      label='最后一手　／　'+locLink;
      headline=a[4];
      line='将「'+a[2]+'」拖至「'+a[3]+'」。松手以前还能取回。';
      next=(i===10?`<button class="epPrimary" id="receipt">${looseTicket?'把回函重新夹进车票':'把回函留在口袋里'}</button>`:'')+act(8,'先收回','epGhost');
      after='<div class="epFine">也可以依次点选物件和落点。此处只演练，预定在游戏里另存放手前的进度。</div>';
    }else if(step===5){
      label='落定　／　'+cue[4];
      headline='《'+name+'》';
      line=settled[dest];
      next=act(6,a[5])+act(6,'直接看尾声','epGhost');
    }else if(step===6){
      label='尾声　／　'+who[0];
      headline=mode==='water'?'司机问，明天轮到谁？我摇下车窗。山里一声滴答，没有脚步。':
               i===2&&actor===7?'石桥又成了木桥。我要动笔，页边却先落了一行字。“老师，这个地方我们去过。”':a[6];
      line=who[dest===10?3:test?4:2];
      if(i===7&&actor===7)line='几十年前问路的学生如今白了头。他还把红笔递给我。';
      if(dest===10&&actor===7)line='学生在纸上画了回家的桥，桥名写错了一个字。我拿起红笔，在那个字上轻轻圈了一下。';
      next=act(0,'再试一次')+ref('end/'+dest,'回结局条件','epGhost');
      let extra=test?solo?'扉页只署自己的名。':'扉页上有另两种笔迹，各写着一回亲眼见过的事。':
        dest===11?'交接单留在山居。':dest===10?'盖了戳的回函跟车票一起交出去了。':i===10?'口袋里的那封回信，始终没有递出去。':'山上的事情，留给了下一任。';
      if(alt) extra+=' '+d.variants[i][8];
      if(ledger>0&&mode!=='water')extra+=' '+f.ledger[ledger][2];
      if(mode==='water')extra+=' 后来的人领到一个轻一点的工资袋，里面多了一张水文表。';
      after=`<div class="epFine">${extra}</div>`;
    }else{
      label='这次先不走';
      headline=test?'那本书还在，手也还是自己的。':'东西收回来了。';
      line=test?'我把两次试验夹在灯下，想先回镇上看一眼那封信。':i===11?'钥匙没挂上去。明早还由我来开门。':'回楼以后，车照旧会来，已经办过的事情仍然算数。';
      next=act(3,'回到落定之前')+ref('end/'+(i===10?9:10)+'/scene/base/'+actor,i===10?'试着只递一张车票':'试走回信报到','epGhost');
      after='<div class="epFine">本次没有结算。切换预演会另起一份条件齐备的样例。</div>';
    }
    const nav=`<div class="sub">${titles.map((title,j)=>ref('end/'+j+'/scene',title,j===dest?'on':'')).join('')}</div>`;
    const method=tripOptions(i).map(([m,title])=>ref('end/'+i+'/scene/'+m+'/'+actor,title,'epMethod'+(m===mode?' here':''))).join('');
    const floor=`<div class="epFooter"><div>${ref(tripHref(i,'A',mode),'逐门行程 · '+pc.count+' 间')}　${ref('end/'+dest,'通关条件')}　${ref('read/10','读终章补案')}</div>
      <span>仅预演叙事和最后动作，不读取游戏存档</span></div>`;
    const dock=`<div class="epDock">
      <button id="take" class="epTake" aria-pressed="false">${epToken(dest)}<span>${a[2]}</span></button>
      <div class="epArrow" aria-hidden="true">→</div>
      <button id="leave" class="epLeave" aria-disabled="true">${a[3]}</button></div>`;
    const captions=['起意',test?'应答':'动身',test?'反例':'回头','亲笔','放手','落定','尾声'];
    const current=step===7?1:step===8?3:trying?0:step;
    const sideRooms=[[],['A02','A08','A09','D18'],['A02','A08','A10'],['A02','A08','L01','L04'],['A02','A08','A10','K04','L06','M01','M08']][ledger];
    const missed=sideRooms.filter(id=>!pc.stages.some(st=>st.rows.some(([s])=>s===id)));
    const ledgerNote=ledger&&step!==6?`<div class="epLedger">${f.ledger[ledger][0]}　·　${f.ledger[ledger][1]}。${missed.length?'按本例还需另访 '+missed.map(x=>roomLink(x)).join(' '):''}</div>`:'';
    const actorSelect=`<label>出身<select id="who" ${step>=4&&step<=6?'disabled':''}>${choices(f.people,actor)}</select></label>`;
    const ledgerSelect=`<label>第十三格<select id="ledger" ${mode==='water'||step>=4&&step<=6?'disabled':''}>${choices(f.ledger,ledger,j=>j<4&&(!j?i!==11:true)&&(j<3||pc.stages.some(s=>s.k==='L'))||mode==='water'&&j===4)}</select></label>`;
    $('view').innerHTML=nav+`<div class="epHeader"><div class="row"><span class="epSeal">试</span><h1>${name}</h1></div>
       <div class="epOptions">${actorSelect}${i===9?'':ledgerSelect}</div></div>
       <div class="epMain"><section class="epLeft">${epArt(dest,step===7?0:current,ledger,trying?water:null)}
        ${trying?`<div class="epCaption"><span>停日窟</span>取证　${morning} / 3　·　${tongue?'木舌在槽内':'木舌已抽出'}</div>`:handover?dock:`<div class="epCaption"><span>${place}</span>${current===6?'留给后来的人':current===5?a[5]:current===0?'从一件小事开始':current===3?who[0]+'　·　'+(test?soloKind:'山下'):current===2?cue[1]:cue[0]}</div>`}</section>
       <section class="epRight" data-step="${step}" data-end="${dest}">
        <div class="epTrack">${(trying?['第一晨','第二晨','第三晨','复核']:captions).map((c,m)=>`<span class="${m===(trying?morning:current)?'now':m<(trying?morning:current)?'past':''}">${c}</span>`).join('')}</div>
        <div class="epText" tabindex="-1" aria-live="polite">
           <div class="overline">${label}</div><h2>${headline}</h2><p>${line}</p>
        </div><div class="epActions">${next}${step>0&&step<5?act(step-1,'上一步','epGhost'):''}</div>${after}
       </section></div>
       ${trying?'':ledgerNote}${method?'<div class="epMethods"><span>预演前提</span>'+method+'<small>已完成所选路线的准备，换走法会重新开始</small></div>':''}${floor}`;
    // 换过物件和出身也要把当前结局留在手机屏内。
    const activeTab=$('view').querySelector('.sub .on');
    if(activeTab&&activeTab.parentNode.scrollWidth>activeTab.parentNode.clientWidth){
      const bar=activeTab.parentNode;
      bar.scrollLeft=activeTab.offsetLeft-bar.offsetLeft-(bar.clientWidth-activeTab.offsetWidth)/2;
    }
    $('who').onchange=e=>{actor=+e.target.value;render('who')};
    if($('ledger'))$('ledger').onchange=e=>{ledger=+e.target.value;render('ledger')};
    for(const btn of document.querySelectorAll('[data-act]'))btn.onclick=()=>{
      step=+btn.dataset.act;
      if(step===0||step===8||step===3)looseTicket=false;
      if(step===9)water={morning:0,tongue:true,record:''};
      render('text');
    };
    if(trying){
      if($('moveTongue'))$('moveTongue').onclick=()=>{water.tongue=!tongue;water.record='';render('text')};
      if($('stayWater'))$('stayWater').onclick=()=>{water.record='stayed';render('text')};
      if($('tryWater'))$('tryWater').onclick=()=>{water.record=tongue===(morning===1)?'right':'wrong';render('text')};
      if($('pickWater'))$('pickWater').onclick=()=>{water.morning++;water.record='';render('text')};
      if($('stampWater'))$('stampWater').onclick=()=>{sealed=true;step=0;render('text')};
    }
    if($('receipt'))$('receipt').onclick=()=>{looseTicket=!looseTicket;render('receipt')};
    if(handover)wireLastMove(()=>{step=5;render('text')});
    if(focus){
      const target=focus==='text'?document.querySelector('.epText'):$(focus);
      target.focus({preventScroll:true});
      const rect=target.getBoundingClientRect();
      if(innerWidth<=845&&focus==='text'){
        const scene=document.querySelector('.epMain').getBoundingClientRect();
        const actions=document.querySelector('.epActions').getBoundingClientRect();
        const top=handover?document.querySelector('.epDock').getBoundingClientRect().top:rect.top;
        if(top<0||actions.bottom>innerHeight-12){
          const offset=actions.bottom-scene.top<=innerHeight-14?scene.top:Math.min(top-16,actions.bottom-innerHeight+28);
          window.scrollBy(0,offset);
        }
      }else if(rect.y<0||rect.bottom>innerHeight) target.scrollIntoView({block:'center'});
    }
  }
  render();
}

function wireLastMove(finish){
  const piece=$('take'), drop=$('leave');
  let active=false, committed=false, start=null, moving=false;
  const set=v=>{
    active=v;
    piece.setAttribute('aria-pressed',String(v));
    drop.setAttribute('aria-disabled',String(!v));
  };
  const submit=()=>{
    if(!active||committed)return;
    committed=true;
    finish();
  };
  const restore=()=>{
    moving=false;
    start=null;
    piece.style.transform='';
    piece.classList.remove('moving');
    drop.classList.remove('over');
  };
  const over=e=>{
    const b=drop.getBoundingClientRect();
    return e.clientX>=b.x&&e.clientX<=b.right&&e.clientY>=b.y&&e.clientY<=b.bottom;
  };
  piece.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    piece.setPointerCapture(e.pointerId);
  };
  piece.onpointermove=e=>{
    if(!start||start.id!==e.pointerId)return;
    const x=e.clientX-start.x,y=e.clientY-start.y;
    if(!moving&&Math.hypot(x,y)<5)return;
    moving=true;set(true);piece.classList.add('moving');
    piece.style.transform=`translate(${x}px, ${y}px)`;
    drop.classList.toggle('over',over(e));
  };
  piece.onpointerup=e=>{
    if(!start||start.id!==e.pointerId)return;
    const held=moving, onTarget=held&&over(e);
    restore();
    if(onTarget)submit();
    else set(held?false:!active);
  };
  piece.onlostpointercapture=piece.onpointercancel=()=>{if(start){restore();set(false)}};
  piece.onclick=e=>{if(e.detail===0)set(!active)};
  drop.onclick=submit;
  piece.closest('.epDock').onkeydown=e=>{if(e.key==='Escape'){restore();set(false);piece.focus()}};
}
