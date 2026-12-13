
// 墙上只留与工作相关的图形，拿得起的原物保留完整轮廓。
function mural(r){
 let line=d=>lines(d,B,2.4),h=seq
 const motifs={
 post:line('M0 22H125V107H0Z M0 22L63 73L125 22 M0 107L48 62 M125 107L78 62')+circ(99,41,12,'none',J,3),
 clock:circ(64,64,55,B)+circ(64,64,51,P)+h(12,k=>'<g transform="rotate('+30*k+' 64 64)">'+rect(62,17,4,10,C)+'</g>')+lines('M64 24V64H96',B,5)+circ(64,64,5,J),
 film:rect(0,3,128,121,B)+h(9,k=>rect(5,9+k*13,7,6,P)+rect(115,9+k*13,7,6,P))+rect(17,11,94,105,P)+circ(65,62,38,'none',C,2)+line('M65 13V114 M18 62H111')+circ(65,62,14,J),
 draft:rect(4,4,120,120,C)+h(9,k=>lines('M10 '+(10+k*13)+'h108M'+(10+k*13)+' 10V118',D,1))+lines('M18 45V20H110V111H60V83H18V60 M60 20V61H85V111 M18 60H60',P,4)+lines('M18 84H58V111',J,4),
 kitchen:h(3,j=>lines('M'+(32+j*31)+' 57 q-16 -12 0 -26t0 -26',C,4))+path('M4 71H124Q64 157 4 71',B)+rect(41,111,46,6,J),
 radio:h(16,j=>{let v=7+37*(1+Math.sin(j*.79))/2;return group(3+8*j,64,1,drift('radio',rect(0,-v,4,v*2,j===7?J:C),j))})+line('M0 115H128'),
 gear:h(3,j=>group([32,94,77][j],[46,38,96][j],.8,drift('wheel',circ(0,0,33,'none',C,6)+h(8,i=>'<g transform="rotate('+i*45+')">'+rect(-5,31,10,9,C)+'</g>')+circ(0,0,12,B),j,j===1?-19:19))),
 library:h(13,j=>rect(5+j%4*31,9+Math.floor(j/4)*30,21,21,j===12?J:C,2)+rect(9+j%4*31,14+Math.floor(j/4)*30,12,4,P)),
 glass:h(6,k=>rect(2+k*21,8,18,112,k%2?C:'var(--hill)'))+lines('M10 80L64 26M52 107L117 42',P,5),
 photo:rect(8,5,112,118,B)+rect(13,10,102,92,P)+group(13,27,1,mountain(97,75,C,2))+circ(87,32,14,J)+rect(21,109,55,4,G),
 horn:h(9,k=>circ(64,64,9+k*6,'none',B,3))+circ(64,64,16,J)+circ(64,64,4,P),
 compass:h(4,j=>'<g transform="rotate('+j*45+' 64 64)">'+path('M64 0L72 64L64 128L56 64Z',j?C:J)+'</g>')+circ(64,64,37,'none',D,3)+circ(64,64,8,P),
 press:h(4,k=>rect(k%2*65,Math.floor(k/2)*65,61,61,k===3?J:B)+group(7+k%2*65,7+Math.floor(k/2)*65,1,seal(attrs[k]))),
 herb:line('M39 124Q43 69 84 1')+h(4,k=>group(75-k*10,26+k*24,1,path('M0 0Q-42 -9 -34 -27Q-7 -26 0 0M0 0Q13 -21 44 -15Q35 6 0 0',C))),
 desk:h(6,j=>h(7,k=>rect(8+j*19,6+k*16,10,8,j===2&&k===4?J:C)))+rect(101,86,14,24,J),
 wire:h(4,j=>h(4,k=>rect(5+k*31,23+j*26,(j+k)%3?12:24,10,j===3?J:B,4))),
 moon:circ(64,64,56,J)+circ(77,53,45,P),
 ink:path('M4 15Q52 39 110 0Q42 55 60 72L127 34Q109 75 13 126Q45 74 31 64L0 77Q35 31 4 15',B)+rect(99,95,20,26,J),
 silk:h(7,j=>lines('M0 '+(11+j*17)+'q14 -16 32 0t32 0t32 0t32 0',j%2?J:C,4))+h(5,j=>rect(9+j*26,0,2,128,D)),
 stage:path('M14 13Q64 35 114 13L106 73Q65 163 22 73Z',J)+path('M14 13L60 57L64 27L68 57L114 13L83 79H45Z',B)+path('M29 51L57 62Q41 76 29 51 M99 51L71 62Q87 76 99 51 M51 91H77L64 101Z',P),
 scent:h(3,j=>lines('M'+(27+j*34)+' 113q-34 -21 0 -48t0 -57',j===1?J:C,3))+rect(19,111,90,8,B),
 mirror:circ(64,64,56,'none',D,5)+path('M64 8Q3 64 64 120Q125 64 64 8',J)+line('M64 8V120 M14 41H38M92 88H115'),
 bell:h(3,j=>'<ellipse cx="'+[46,87,52][j]+'" cy="'+(39+j*33)+'" rx="39" ry="15" stroke="var(--c)" fill="none" stroke-width="2"/>')+h(2,j=>lines('M'+(46+41*j)+' 0v'+(37+33*j),J,3)),
 vault:group(0,0,2.65,seal('识',B))+circ(64,64,9,J)
 }
 return motifs[r.kind]||''
}
const A='var(--a)',B='var(--b)',C='var(--c)',D='var(--d)',E='var(--e)',F='var(--f)',G='var(--g)',P='var(--p)',J='var(--j)'
function mountain(w,h,c,n){
 let d='M0 '+h
 for(let x=0;x<=w+7;x+=7){
 let y=h*.53+h*(Math.sin(.021*x+n)+.48*Math.sin(x*.056+2*n)+.16*Math.sin(.28*x+n))*.18
 d+='L'+x+' '+Math.round(y)
 }
 return path(d+'V'+h+'H0Z',c)
}
function pine(x,y,k,col,seed){
 let z=path('M-3 0L-1 -63L9 -129L3 -76L9 -44L1 -24L3 0Z',col)
 for(let i=0;i<8;i++){
 let xx=10+Math.sin(i*8+seed)*(65-5*i),yy=-56-10*i
 z+=lines(`M3 ${yy+20} Q${xx} ${yy+15} ${xx} ${yy}`,col,2.4)
 for(let j=0;j<4;j++)z+=`<ellipse cx="${xx-16+j*11}" cy="${yy+Math.sin(j*3.5+i)*5}" rx="${17-i}" ry="${4+j%3*2}" fill="${col}"/>`
 }
 return group(x,y,k,drift('bough',z,seed,1.58))
}
function garden(i,wide=false){
 const id='w'+i
 function border(fill,c,w,s=0){return wide?path('M318 318V147L376 88H524L582 147V318Z',fill,c,w):circ(451,210,127+s,fill,c,w)}
 return `<defs><clipPath id="${id}">`+border(B,B,0)+'</clipPath></defs><g clip-path="url(#'+id+')">'+
 rect(316,73,272,272,F)+circ(498,151,35,'var(--sun)')+windowWeather(i)+
 group(314,116,1,mountain(290,160,'var(--mist)',i+4))+
 group(312,150,1,mountain(290,160,'var(--hill)',i+6))+
 rect(316,251,272,95,'var(--water)')+seq(12,k=>drift('water',rect(325+(k*43%191),256+k*6,(k*37%55)+20,1.8,F),k+i,13+k%3*6))+
 (i===100?windowRain():'')+pine(337,305,1.25,B,i)+pine(355,297,.71,B,i+9)+pine(557,274,.56,C,i+4)+
 seq(2,k=>group(k*25,12*k,1,drift('birds',lines('M-11 -3Q-6 -5 0 0Q5 -7 11 -4',B,k?1.35:1.75)+rect(-208,-1,416,2,'none'),i+40-k*.61)))+
 '</g>'+border('none',B,8,2)+border('none',D,2,135-127)
}
function deco(x,y,k,kind=0){
 return group(x,y,k,drift('bough',seq(9,i=>{
 let t=i-4,x=t*8,h=60+26*Math.sin(i*5+kind)
 return lines(`M0 0Q${x} -38 ${x} ${-h}`,D,1.4)+path(`M${x} ${-h+12}q-10 -12 -3 -20q9 7 3 20`,D)
 }),x,2.2)+path('M-11 -46H11L9 -34Q33 -23 15 0H-15Q-33 -23 -9 -34Z',C,B,2)+rect(-11,-46,22,4,G)+rect(-17,-18,34,2,G))
}
function frame(x,y,w,h){
 return rect(x,y,w,h,B)+rect(x+4,y+4,w-8,h-8,C)+rect(x+7,y+7,w-14,h-14,A)
}
function lantern(x,y,h){
 return group(x,y,1,drift('hang',rect(-1,0,2,h,B)+rect(-12,h-5,24,7,B)+path(`M-13 ${h}h26l7 10v30l-7 10h-26l-7 -10v-30Z`,J,B,2)+
 seq(3,i=>rect(-10+10*i,h,1,49,G))+rect(-12,h+50,24,6,B)+rect(-2,h+56,4,26,J)+circ(0,h+60,3,G),x,2.6))
}
function shelves(r){
 let a=boardPlan(r),dx=a[3].x,w=a[3].len
 let s=rect(46,102,224,317,B)+rect(55,112,205,286,C)+rect(60,119,197,245,'var(--recess)')+
 rect(36,96,244,10,B)+rect(43,106,230,3,D)+rect(38,92,240,4,D)
 for(let i=0;i<3;i++){let b=a[i]
 s+=rect(b.x-6,b.y,b.len+12,9,B)+rect(b.x-6,b.y,b.len+12,2,D)+rect(b.x,b.y+9,b.len,7,'#111a2026')
 }
 if(r.n%3===1)s+=seq(8,i=>rect(55+i%4*51,328+Math.floor(i/4)*34,49,32,B)+rect(61+i%4*51,334+Math.floor(i/4)*34,37,20,C)+rect(73+i%4*51,339+Math.floor(i/4)*34,13,6,P))
 else for(let i=0;i<2;i++)s+=frame(55+i*103,327,104,75)+rect(65+i*103,336,84,55,C)+circ(144+i*29,361,4,G)
 s+=rect(47,400,223,13,B)+rect(49,413,11,26,B)+rect(256,413,11,26,B)
 s+=rect(dx-7,367,w+14,11,B)+rect(dx-9,364,w+18,5,D)+rect(dx+8,378,w-16,23,C)+rect(dx+6,377,12,63,B)+rect(dx+w-18,377,12,63,B)+rect(dx+19,400,w-38,4,B)+rect(dx+w/2,376,3,25,B)+circ(dx+w/4,388,3.8,G)+circ(dx+.75*w,388,3.8,G)
 s+=rect(655,284,194,9,B)+rect(655,283,194,3,D)+path('M665 292h24l-24 23M838 292h-24l24 23',C)
 s+=rect(655,360,195,9,B)+rect(651,358,203,4,D)+rect(662,368,181,54,B)+rect(666,422,13,18,B)+rect(824,422,13,18,B)+seq(3,i=>rect(668+i*57,371,56,45,C)+rect(671+i*57,374,50,39,A)+circ(696+i*57,392,4,D))
 if(a.length>8)s+=rect(657,176,190,8,B)+rect(657,175,190,3,D)+path("M665 184h24l-24 23M838 184h-24l24 23",C)
 return s
}
function centerpiece(r){
 let i=r.id,e=r.e,q=r.n,t=''
 if(e<0||q===0||q===4||q===6){
 t=garden(i,e===1||q===4)
 if(e===0)t+=rect(447,85,8,q===4?232:252,B)+rect(321,208,260,6,B)
 if(q===6)t+=rect(321,207,260,5,B)
 }else{
 t=rect(320,91,263,211,B)+rect(326,97,251,199,F)+rect(326,248,251,49,'var(--water)')+circ(506,148,34,'var(--sun)')+group(326,120,1,mountain(250,132,'var(--hill)',i))+pine(360,250,.73,B,2)+seq(3,n=>rect(385+64*n,95,5,205,C))+seq(3,n=>rect(324,130+62*n,256,5,C))+rect(309,299,285,9,B)
 if(q===1||q===5||q===7){
 t+=rect(366,72,168,250,B)+rect(371,76,158,240,q===7?J:P)+rect(382,87,136,217,E)+rect(358,68,185,9,B)+rect(358,314,185,10,B)
 t+=group(395,109,.86,mural(r))+group(431,241,.8,seal(r.attr,B))
 }else t+=rect(371,112,159,164,B)+rect(376,118,149,152,P)+group(385,120,1,mural(r))+rect(390,253,122,3,D)
 }
 if(r.kind==='stage'||r.kind==='film')t+=path('M295 66Q373 172 291 337L332 340Q305 298 360 228Q402 168 379 66M605 66Q527 172 609 337L568 340Q595 298 540 228Q498 168 521 66',J)+path('M287 63Q364 168 448 74Q535 168 615 63',J)
 return t
}
function ornament(r){
 if(!r.id)return rect(709,78,87,141,D)+rect(716,86,73,118,P)+rect(701,73,104,6,B)+rect(701,219,104,6,B)+circ(757,112,15,J)+pine(754,201,.59,C,2)+rect(725,180,7,11,J)
 if([0,4,6].includes(r.n))return frame(690,78,124,136)+rect(699,87,106,118,P)+group(705,96,.74,mural(r))+rect(680,210,143,6,B)
 if(boardPlan(r).length>8)return seq(3,k=>group(683+52*k,59,.65,seal(attrs[(r.id+k)%4],C)))
 return frame(672,99,162,94)+rect(680,107,146,78,P)+group(684,103,.56,mountain(241,140,D,r.id))+circ(786,132,11,J)+rect(703,194,100,4,B)
}
function roomArt(r){
 let i=r.id,n=r.n,e=r.e
 let art=rect(0,0,900,488,B)+rect(17,21,866,424,A)+rect(19,318,862,120,E)+rect(18,318,864,5,C)+rect(18,325,864,2,D)+rect(18,437,864,18,B)+rect(18,438,864,5,D)
 art+=seq(10,j=>rect(38+j*90,42,1.2,276,'#57412312'))
 art+=rect(27,42,846,30,'#171f2312')+rect(30,57,843,3,'#151c1d12')
 art+=centerpiece(r)+ornament(r)
 if(e===1)art+=seq(2,k=>group(289+321*k,52,1,rect(-9,0,18,14,B)+rect(-3,10,6,320,C)+rect(-9,329,18,12,B)))
 if(e===2)art+=seq(6,k=>group(333+42*k,48,1,path('M0 0H35L17 24Z',J)+circ(17,9,3,G)))
 if(e===0)art+=rect(273,73,4,227,C)+rect(273,296,22,4,C)+rect(288,284,16,24,B)+rect(291,288,10,13,P)
 if(i===0||n===4)art+=deco(591,437,1.52,n)
 art+=shelves(r)
 if(e===0)art+=rect(127,34,4,24,B)+rect(70,57,120,8,B,2)+rect(72,64,116,4,P)
 else art+=lantern(307,38,31)+lantern(596,38,31)
 art+=rect(5,5,890,30,B)+rect(0,34,900,5,D)+rect(22,39,856,8,C)+rect(26,44,12,395,C)+rect(862,44,12,395,C)
 art+=seq(2,i=>`<g transform="translate(${900*i} 0) scale(${i?-1:1} 1)">`+path('M0 42H111V55H91V66H70V77H51V93H0',B)+rect(24,56,42,5,D)+rect(11,432,31,16,D)+'</g>')
 art+='<g class="stars">'+seq(42,j=>circ(56+(j*279+i*81)%794,85+(j*29)%226,j%3===0?2:1,G))+lines('M273 163L284 120L297 151M598 124L622 182L636 120',G,1)+'</g>'
 art+='<g class="paper">'+path('M34 48L149 48L146 63L104 65L93 83L50 90L38 161Z M866 48H751L754 63L796 65L807 83L850 90L862 161Z',J)+seq(10,k=>rect(327+k*26,47,13,12,J))+lines('M290 190L451 62L610 190L451 346Z',J,4)+'</g>'
 return mirrorRoom(r)?'<g transform="translate(900 0) scale(-1 1)">'+art+'</g>':art
}
function roof(w){
 return `<svg class="roof" viewBox="0 0 ${w} 118">`+path(`M-9 12Q74 55 206 30H${w-206}Q${w-74} 55 ${w+9} 12L${w-14} 100H14Z`,B)+path(`M-10 12Q74 55 206 30H${w-206}Q${w-74} 55 ${w+10} 12`,'none',D,6)+
 seq(Math.floor(w/19),k=>lines(`M${k*19} 96l${k*19<w/2?5:-5} -51`,C,5))+
 rect(3,96,w-6,9,D)+rect(16,105,w-32,11,B)+seq(Math.floor(w/21),k=>circ(9+21*k,99,5,B,D,1.2))+'</svg>'
}
function backdrop(){
 return '<svg viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice">'+rect(0,0,1600,960,F)+circ(263,196,99,'var(--sun)')+
 group(0,34,2,mountain(800,330,'var(--mist)',1))+group(0,155,2,mountain(800,390,'var(--hill)',5))+
 seq(31,i=>pine(i*54,730-(i*83%142),.9+i%4*.33,C,i))+rect(0,678,1600,360,C)+pine(40,700,4.6,B,21)+pine(1560,755,5.3,B,3)+
 lines('M133 133q13 -6 30 6q12 -23 36 -20M186 159q12 -4 19 6q3 -11 18 -13',B,4)+'</svg>'
}
