// 靠近镜头时才读得到的器具、陈设和木作
function folios(x,y,w,seed){
 let f=jitter(seed+30),t='',c=['#b99561','#6e8782','#b77055','#e0cba3','#898867','#536875']
 for(let a=1;a<w-12;){
 let h=24+f()*21,b=6+f()*7
 t+=rect(a,-h,b-1,h,c[Math.floor(f()*6)])+rect(a+1,-h+6,b-3,3,'#ecdbb9')+rect(a+1,-6,b-3,1,'#362f29');a+=b
 }
 return group(x,y,1,t)
}
function panes(w,h,e){
 let s=rect(0,0,w,h,B)+rect(7,7,w-14,h-14,F)+rect(9,h*.6,w-18,h*.37,'var(--water)')+circ(w*.69,h*.32,Math.min(w,h)*.135,'var(--sun)')
 return s+group(9,h*.19,1,mountain(w-23,h*.56,'var(--hill)',e+6))+seq(3,j=>drift('water',rect(w*.17+w*.21*j,h*(.78+j*.06),w*.15,2,F),e+j,8))+seq(3,j=>rect(w*(j+1)/4-2,5,4,h-10,C))+rect(3,h*.33,w-6,5,C)+rect(3,h*.67,w-6,5,C)+rect(-7,h-4,w+14,10,B)
}
function central(r,x,y,w,h){
 let id=r.id,s='',k=Math.min(w/200,h/186),mx=x+w/2,my=y+h/2
 const framed=(col=P)=>rect(-7,-7,214,199,B)+rect(-3,-3,206,191,D)+rect(0,0,200,185,col)
 const symbol=(size=1)=>group(100-64*size,92-64*size,size,mural(r))
 if(id===20){
 return group(mx,my,k,rect(-116,-91,232,189,B)+rect(-108,-83,216,169,'#d7b988')+group(-104,-43,1,mountain(202,123,'#a39067',7))+circ(37,-34,19,'#b85c43')+
 group(0,-112,1,drift('paper',group(0,112,1,path('M-136 -112Q-76 6 -133 100L-88 100Q-78 73 -91 12Q-28 -73 -33 -109Z M136 -112Q76 6 133 100L88 100Q78 73 91 12Q28 -73 33 -109Z','#923827')+
 path('M-139 -115Q-115 -24 0 -89Q115 -24 139 -115Z','#ab4934')+
 lines('M-126 -101Q-57 -66 -90 15L-105 99M126 -101Q57 -66 90 15L105 99M-137 -100Q-115 -20 0 -85Q115 -20 137 -100','#d9ae6b',2)),7,1.52))+
 rect(-141,-120,282,13,B)+seq(11,i=>rect(-132+25*i,-109,12,6,D))+group(-20,-108,.31,mural(r))+group(-87,-5,.92,pine(1,72,.71,C,4)))
 }
 if([0,5,9,13,17,18,21,23].includes(id)){
 if([0,17,21,23].includes(id)){
 let z=Math.min(w/281,h/281)
 s=group(mx-451*z,my-210*z,z,garden(77+id))
 if(id===17)s+=group(x+9,y+h,.94,deco(0,0,1.2))
 return s
 }
 s=group(x,y+15,1,panes(w,h-24,id))
 if(id===5)s+=seq(4,j=>group(x+14+j*32,y+13,1,drift('hang',lines('M0 0V57',B,2)+oval(0,61,9,15,J),j,4)))
 if(id===18)s+=group(mx-43,y-8,1,drift('paper',rect(-3,-8,92,h+9,D)+rect(3,0,80,h-11,P)+group(13,17,.47,mural(r))+seq(6,l=>rect(10+l*11,116,7,49,C)),id,1.1))
 if(id===9)s+=drift('reflection',lines(`M${x+12} ${my+20}l74 -87M${x+30} ${my+25}l72 -87`,P,4),9,9)
 if(id===13)s+=group(mx-53,my-32,.83,object('字模'))+rect(x+5,y+h-48,w-10,32,C)
 return s
 }
 switch(id){
 case 1:s=framed()+seq(4,j=>rect(11,10+j*42,178,38,C)+seq(5,l=>rect(17+l*35,15+j*42,28,27,B)+path(`M${18+l*35} ${35+j*42}v-11l21 -5v16Z`,(j+l)%3?P:D)))+group(84,46,1,drift('hang',rect(-2,0,4,43,D)+path('M-8 39H8V65L0 59L-8 65Z',J),1,6));break
 case 2:s=rect(50,-10,100,206,B)+rect(58,3,84,180,C)+rect(74,49,52,124,ink)+drift('pendulum',rect(99,60,3,91,G)+circ(100,148,15,D))+group(29,-21,1.12,mural(r));break
 case 3:s=framed()+rect(3,3,194,179,B)+rect(9,8,182,169,P)+group(9,60,1,mountain(175,106,'var(--hill)',3))+pine(40,166,.85,C,3)+rect(-12,-7,224,6,D)+rect(-12,187,224,6,D)+circ(135,53,21,'#b26850')+drift('film',rect(9,8,182,169,'#ffecb3'));break
 case 4:s=framed()+symbol(1.33)+group(166,12,1,drift('hang',lines('M0 0V114',D,2)+path('M0 137L-7 121L0 113L7 121Z',G,B,1),4,3.8))+seq(2,j=>circ(7+j*186,7,3,B));break
 case 12:s=framed()+symbol(1.33)+group(100,92,1,drift('needle',path('M0 -69L6 0L0 65L-6 0Z',B)+path('M0 -69L6 0H-6Z',J)+circ(0,0,4,G),12,19));break
 case 6:s=framed(C)+rect(9,8,182,60,ink)+group(43,-11,.86,mural(r))+seq(2,j=>group(11+j*91,81,1,rect(0,0,84,95,B)+circ(42,44,32,D)+circ(42,44,26,C)+seq(12,l=>rect(24,22+l*4,36,2,B))));break
 case 7:s=rect(2,7,196,160,P)+rect(-4,1,208,10,B)+symbol()+seq(3,j=>rect(8,144+j*12,185,4,B));break
 case 8:case 24:s=rect(-3,-13,206,212,B)+seq(3,j=>folios(0,48+j*62,198,id+j)+rect(-4,49+j*62,208,6,D))+rect(97,-9,7,200,C)+group(id===8?149:37,54,1,drift('hang',rect(-2,0,4,35,G)+path('M-6 34H6V68L0 61L-6 68Z',J,D,1),id,5))
 if(id===24)s+=lines('M164 -9L108 206M197 -9L141 206',D,6)+seq(7,k=>rect(162-k*8,6+31*k,28,5,D));break
 case 10:s=rect(-8,-8,216,201,'#483131')+rect(1,1,198,182,'#834739')+seq(2,k=>group(0,k*84,1,lines('M0 0Q89 33 200 0',P,2)+seq(3,j=>group(11+62*j,j===1?15:9,.43,drift('hang',object('第十三张照')+rect(0,0,5,16,D),j*2+k,4)))+group(93,20,.82,mural(r))));break
 case 11:s=rect(-6,0,212,182,C)+rect(0,6,200,170,P)+symbol(1.28)+drift('dial',path('M79 23Q100 17 111 21L103 69L93 70Z M121 161Q100 167 89 163L97 115L107 114Z','#f3e8b960')+circ(100,82,3,G),0,59)+lines('M178 49L111 95M176 44V129',D,6)+circ(112,95,9,G);break
 case 14:s=panes(200,185,3)+seq(3,j=>deco(30+j*65,194,.81+j*.19,j))+rect(-8,191,216,6,B);break
 case 15:s=panes(200,185,2)+drift('paper',rect(45,-2,110,197,P)+seq(6,l=>seq(10,j=>rect(132-l*15,18+j*14,7,9,(l+j)%4?B:C)))+rect(55,146,11,16,J),15,1.35);break
 case 16:s=framed(C)+seq(3,j=>circ(38+61*j,41,21,P)+group(38+j*61,51,1,drift('needle',lines(`M0 0l${j*10-8} -21`,B,3),j,13)))+rect(9,77,182,87,P)+group(35,58,1,mural(r));break
 case 19:s=rect(-12,22,224,151,B)+rect(0,31,200,134,P)+group(37,34,1,mural(r))+drift('thread',path('M74 98L89 92H111L126 98L111 104H89Z',D,B,2)+rect(93,95,14,6,G),0,48)+seq(2,i=>rect(i*210-10,0,11,187,C)+rect(-18,10+164*i,236,10,D));break
 case 22:s=circ(100,88,84,B)+circ(100,88,77,D)+circ(100,88,71,'var(--water)')+drift('reflection',lines('M48 98L104 32M55 120L129 35',P,4),22,12)+rect(95,165,10,26,D)+rect(48,182,104,9,B);break
 default:s=framed()+symbol()
 }
 return group(mx-100*k,my-92*k,k,s)
}
function woodwork(r,b){
 let {h,w,cw,ch,id,rev}=r,fy=h-42,dx=b[3].x,dw=b[3].len,dy=b[3].y,cx=b[0].x-10,cy=fy-ch
 let s=rect(cx,cy,cw,ch,B)+rect(cx+7,cy+6,cw-14,ch-13,'var(--recess)')+rect(cx-8,cy-5,cw+16,8,B)+rect(cx,cy+3,cw,3,D)
 for(let j=0;j<3;j++){
 let l=b[j];s+=rect(l.x-4,l.y,l.len+8,7,B)+rect(l.x,l.y,l.len,2,D)
 let side=(j+id)%2?l.x+3:l.x+l.len-46

 }
 if([2,5,10,17,18,23].includes(id)){
 s=seq(3,k=>{
 let u=b[k]
 return rect(u.x-5,u.y,u.len+10,9,B)+rect(u.x,u.y,u.len,3,D)+seq(2,z=>rect(u.x+6+z*(u.len-20),u.y+9,7,16,C))
 })
 }
 let rest=fy-b[2].y-15
 if(rest>14)s+=seq(id%2?3:2,j=>{
 let len=(cw-18)/(id%2?3:2)
 return rect(cx+10+j*len,fy-rest-4,len-3,rest-2,C)+rect(cx+len/2+j*len,fy-rest/2-9,15,4,D)
 })
 s+=rect(dx-8,dy,dw+16,11,B)+rect(dx-6,dy,dw+12,3,D)+seq(2,j=>rect(dx+j*(dw-9),dy+9,9,fy-dy-9,B))
 if([1,5,6,7,10,13,16,20,21,24].includes(id)){
 s+=rect(dx+7,dy+11,dw-14,fy-dy-13,id===20?J:C)
 if(id===5)s+=path(`M${dx+20} ${fy}v-24a23 23 0 0 1 46 0v24Z`,B)+group(dx+42,fy-4,1,drift('flame',path('M-14 0q5 -13 14 -33q18 24 11 33Z','#ed984e')+path('M-6 0Q-7 -8 2 -19Q9 -5 5 0Z','#ffe4a0')))
 else if(id===20)s+=seq(5,k=>group(dx+27+93*k,dy+21,1,seal(attrs[k%4],D)))
 else s+=seq(3,k=>rect(dx+14+k*(dw-24)/3,dy+18,(dw-30)/3,fy-dy-28,B)+rect(dx+27+k*(dw-24)/3,dy+24,15,5,G))
 }else s+=rect(dx+7,dy+10,dw-14,17,C)+rect(dx+dw/2-7,dy+15,14,4,D)+rect(dx+8,dy+36,dw-16,5,B)
 for(let j of [4,5,8]){
 let u=b[j];if(!u)continue
 s+=rect(u.x-6,u.y,u.len+12,8,B)+rect(u.x-3,u.y,u.len+6,3,D)
 if(j!==5)s+=path(`M${u.x} ${u.y+8}h23l-23 20M${u.x+u.len} ${u.y+8}h-23l23 20`,C)
 else s+=rect(u.x,u.y+8,u.len,fy-u.y-10,B)+seq(2,k=>rect(u.x+5+k*(u.len-4)/2,u.y+12,u.len/2-8,44,C)+rect(u.x+u.len/4-5+k*u.len/2,u.y+27,11,5,G))
 }
 return s
}
function interior(r){
 let b=surfaces(r),{id,h,w,e,rev,cw,ch}=r,fy=h-42
 let left=rev?b[4].x+b[4].len:b[0].x+cw,right=rev?b[0].x:b[4].x
 let s=rect(0,0,w,h,B)+rect(13,15,w-26,h-47,A)+rect(13,fy-h*.27,w-26,h*.27,E)+rect(15,fy-h*.27,w-30,5,C)
 s+=seq(Math.floor(w/105),j=>rect(34+105*j,22,1,h-72,'#38423e13'))+rect(14,22,w-28,32,'#17252414')
 s+=central(r,left+7,66,right-left-14,b[3].y-79)+woodwork(r,b)
 let f=b[4],y=b[8]?.y||f.y
 if(y>237&&id!==20)s+=group(f.x+f.len*.5-39,72,1,frame(-3,-3,86,100)+rect(4,4,72,86,P)+group(8,12,.5,id?mural(r):pine(54,145,1,C,4)))
 if(id===0||[9,15,19,21].includes(id))s+=deco(b[0].x+cw*.44,fy-ch-5,.72)
 if(e<=0&&id)s+=rect(w*.5-2,23,4,38,B)+rect(w*.5-59,58,118,6,B)+rect(w*.5-55,64,110,3,P)+drift('light',rect(w*.5-55,64,110,4,'#fffada'),id)
 else s+=lantern(left+5,9,35)+lantern(right-5,9,35)
 if(e===2)s+=seq(Math.floor(w/41)-1,k=>rect(k*41+35,22,24,9,D))
 s+=rect(3,6,w-6,12,B)+rect(10,18,w-20,4,D)+rect(10,fy,w-20,5,D)+seq(2,k=>rect(k?w-28:17,21,10,fy-21,C)+rect(k?w-67:12,22,55,14,B)+rect(k?w-48:12,36,36,14,B))
 s+='<g class="stars">'+seq(22,k=>circ(43+(k*119)%Math.floor(w-80),55+(k*53)%Math.floor(h-135),1.6,G))+'</g><g class="paper">'+seq(16,k=>rect(w*.22+k*w*.035,24,w*.019,11,J))+'</g>'
 return s
}
