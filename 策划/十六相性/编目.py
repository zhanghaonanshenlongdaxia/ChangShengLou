"""从设计表生成离线查阅页。只读游戏内的地籍和印记，不接触存档。
标准库 Python 3.10+，在仓库中运行 python 策划/十六相性/编目.py
--check 验证且不写文件。--data 在指定目录另存 JSON，方便接表。
"""
from pathlib import Path
import ast
import argparse
import collections
import html
import json
import re
from math import ceil

here=Path(__file__).resolve().parent
root=here.parents[1]
def read(path):
    return path.read_text(encoding="utf-8")
def source(name):
    return read(root/"万寿堡切面"/name)
def check(test, note):
    if not test:
        raise ValueError(note)
def js_array(name,key):
    # 现有地图的矩形数据是纯字面量，永远不执行游戏脚本。
    txt=source(name).split("const "+key+"=")[1]
    end=next(m.end() for m in re.finditer(r"\]",txt)
             if txt[:m.end()].count("[")==txt[:m.end()].count("]"))
    return ast.literal_eval(txt[:end])
def tables(path):
    out=[]
    rows=[]
    for line in read(path).splitlines()+[""]:
        if line.startswith("|"):
            cells=[s.strip() for s in line.strip("|").split("|")]
            if len(rows)>0:
                check(len(cells)==len(rows[0]), f"{path.name} 列错误 {line}")
            rows.append(cells)
        elif rows:
            out.append((rows[0],rows[2:]))
            rows=[]
    return out
def table(file,col):
    t=tables(here/(file+".md"))
    found=[rows for header,rows in t if header[0]==col]
    check(found,file+' 缺 '+col)
    return sum(found,[])
def keynum(e,i):
    return chr(65+e)+str(i).zfill(2)
def unique(rows,key,label):
    c=collections.Counter(row[key] for row in rows)
    check(max(c.values())==1,label+" 重名 "+str([x for x,v in c.items() if v>1]))

order="识巧听和火香脉时身名影梦镇引愿蜕"
def points(s):
    pairs=re.findall(r"(["+order+r"])(\d+)",s)
    check(pairs and "".join(a+b for a,b in pairs)==s,s+" 的相性格式有误")
    check(len(set(a for a,b in pairs))==len(pairs),s+" 相性重复")
    return {a:int(b) for a,b in pairs}
def values(pair,p=1,q=1):
    return pair[0]+str(p)+pair[1]+str(q)
def memory(s):
    a=s.split()
    points(a[1])
    return a[0],a[1],a[2] if len(a)>2 else "日"
def positions():
    wings=js_array("地籍.js","wings")
    base=js_array("山图.js","ground")
    land=js_array("地籍.js","landBook")
    # 旧主案的第十三期未绘入试玩地籍，单独从房录取尺寸，不写回场景。
    extra=tables(here/"房录/M-战国守泉地.md")[5][1]
    shapes=[]
    roomnames=[]
    for layer,x,y,h,widths,names in extra:
        check(len(names.split())==len(widths.split()),layer+" 分间数不符")
        shapes.append([layer,int(x),int(y),int(h),*map(int,widths.split())])
        roomnames.extend(names.split())
    if len(land)==12:
        land.append(["战国","守泉地","前342—前243",8," ".join(roomnames)])
        wings.append(shapes)
    check(len(land)==13 and len(wings)==13,"缺战国室")
    coords={}
    for e,(era,title,period,total,names) in enumerate(land):
        if e<3:
            dx,dy=[(1800,3110),(5210,2220),(7500,2450)][e]
            for i in range(8):
                idx=e*8+i+1
                x,y,w,h=base[idx]
                coords[keynum(e,i+1)]=[x+dx,y+dy-360,w,h,"原切面",None]
        j=0
        for wing,x,y,h,*widths in wings[e]:
            for w in widths:
                coords[keynum(e,j+(9 if e<3 else 1))]=[x,y,w,h,wing,names.split()[j]]
                x+=w
                j+=1
        check(j==len(names.split()) and total==j+(8 if e<3 else 0),era+" 房数")
    return coords,land

def connections(coords):
    def old(i):
        return keynum((i-1)//8,(i-1)%8+1)
    edges=set(tuple(sorted((old(a),old(b)))) for a,b in js_array("山图.js","passages"))
    edges.add(("F06","F10"))
    for a,(x,y,w,h,*_) in coords.items():
        for b,(u,v,s,z,*_) in coords.items():
            if a>=b or a[0]!=b[0] or a[0]<"D" and int(b[1:])<=8:
                continue
            if ((u+s==x or x+w==u) and min(y+h,v+z)-max(y,v)>=160) or (
                 (v+z==y or y+h==v) and min(x+w,u+s)-max(x,u)>=160):
                edges.add((a,b))
    return sorted(edges)

codes=dict(zip("纸胶金玻片线墨食木茶蜡石竹布花皮香土油水陶草贝漆",
    "纸张 胶料 金属 玻璃 片基 线绳 墨彩 食材 木材 茶料 蜡材 石料 竹材 布料 花材 皮料 香料 土料 油料 水样 陶料 草材 贝材 漆料".split()))
feels=dict(zip(codes,"薄纸透光 胶边回黏 金声短促 窗边折色 齿孔漏光 绞线痕 墨痕洇开 入口一粒 木节纹路 干茶回甘 蜡面指痕 石头的阴面 竹节里的气 布边跳线 手心花粉 皮面余温 袖中气味 河岸土腥 水面薄油 指上清凉 空陶轻响 草叶折痕 贝壳里的远声 漆面照人".split()))
prod=dict(zip("器衣食饮稿信陈材","工具 衣物 食物 饮品 稿件 信物 陈设 材料".split()))
def world():
    coords,land=positions()
    edges=connections(coords)
    rooms={}
    pilot=tables(here/"案头簿.md")
    for e,filename in enumerate(sorted((here/"房录").glob("*.md"))):
        a,b,c,d,hints=[rows for head,rows in tables(filename)[:5]]
        check(len(a)==len(b)==len(c)==len(d)==len(hints)==land[e][3],filename.name)
        for i,(m,n,f,g,witness) in enumerate(zip(a,b,c,d,hints),1):
            id,name,slip,puzzle,need=m
            _,book,req,skill,pair,lessons,memo=n
            _,obj,seen,main,verb,chart,side,act,echo=f
            _,ma,mb,product,later=g
            _,view,excerpt,tryout,visit=witness
            check(id==n[0]==f[0]==g[0]==witness[0]==keynum(e,i),id+" 表号错位")
            check(visit in coords or re.fullmatch("S00|Z0[1-7]|W0[1-8]",visit),id+" 再访坐标错误 "+visit)
            x,y,w,h,wing,plotname=coords[id]
            check(not plotname or name==plotname,id+" 与地籍不符")
            old=0
            if e<3 and i<=8:
                old=e*8+i
                p,q=[t[1][old] for t in pilot]
                check(p[1:]==[name+"《"+book+"》",req,skill,pair,lessons,memo] and
                      q[1:5]==[name,need,puzzle,obj+" → "+seen],id+" 与案头簿不符")
            check(len(set(pair))==len(pair)==2 and set(pair)<=set(order),id+" 双相")
            check(req[0] in pair and req[0] in points(memory(seen)[1]),id+" 原物不能对读")
            grade=next(iter(points(req).values()))
            check(1<=grade<=8 and len(lessons.split("、"))==min(4,grade),id+" 书页数")
            check(memory(memo)[1]==(pair[0]+"1" if grade==1 else values(pair,min(grade-1,3),2 if grade>=6 else 1))
                  and memory(memo)[2]==("季" if grade>=3 else "日"),id+" 书忆")
            cost=points(need.replace("/",""))
            check(len(cost)==2 and min(cost.values())>e*12,id+" 门路")
            check(ma[0] in codes and mb[0] in codes and product[0] in prod,id+" 分类")
            stock="6/3/4" if w<640 else "9/4/6" if w<820 else "12/6/8" if w<1000 else "16/8/10"
            power=min(4,2+int(e>=2)+int(e>=6))
            strength=power if product[0] in "器衣" else min(3,power) if product[0] in "食饮" else 2
            sub=1 if product[0] in "稿信陈材" or e<2 else 2
            val=values(pair,strength,sub)
            subtype={"长纤纸":"纸张","三筛细香":"香料","沉青色泥":"颜料","雨后山青":"颜料"}
            category=subtype[product[1:]] if product[0]=="材" else prod[product[0]]
            price="—" if product[0]=="信" else 6+2*strength+sub+4*int(product[0]=="稿")
            hours=3 if product[0] in "食饮" else 4 if product[0]=="稿" else 5
            rooms[id]=dict(id=id,name=name,e=e,slip=slip,puzzle=puzzle,need=need,book=book,req=req,
                  skill=skill,pair=pair,lessons=lessons.split("、"),memo=memo,obj=obj,seen=seen,main=main,
                  verb=verb,chart=chart,side=side,act=act,echo=echo,ma=ma,mb=mb,out=product[1:],
                  category=category,score=val,price=price,hours=hours,later=later,stock=stock,
                  view=view,excerpt=excerpt,tryout=tryout,visit=visit,
                  wing=wing,rect=[x,y,w,h],old=old,near=sorted(b if a==id else a for a,b in edges if id in (a,b)))
    check(set(rooms)==set(coords) and len(rooms)==160,"房数与地籍不符")
    for key in ["name","book","skill","obj","out","slip","chart","view","excerpt","tryout"]:
        unique(rooms.values(),key,key)
    check(set(''.join(r["need"] for r in rooms.values()))>=set(order),"小门缺相")
    for r in rooms.values():
        r["bringin"]=[k for k,t in rooms.items() if t["visit"]==r["id"]]
    return rooms,land,edges

def content():
    rooms,land,edges=world()
    town=tables(here/"山下与日课.md")
    story=tables(here/"故事与通关.md")
    rule=tables(here/"数值与智慧树.md")
    jobs,side,sites,people,wild,clock,events=[row for h,row in town]
    gates,branches,bookcost,levels=[t[1] for t in rule[:4]]
    check(set(''.join(r[4]+r[5] for r in gates))==set(order),"界门缺相")
    aspects=tables(root/"长生楼游戏策划案-v0.4.md")[1][1]
    check("".join(row[0] for row in aspects)==order,"相性顺序")
    check(sorted("".join(row[1] for row in branches))==sorted(order),"古樟缺枝")
    cases=table("四十三案","案")
    record=tables(here/"物证与行路.md")
    relics,abnormal,baggage,days,tours,variants=[x[1] for x in record]
    check(len(baggage)==len(story[3][1])==9 and len(abnormal)==4,"终局物件表或入门异常不全")
    unique(relics,1,"剧情物")
    basic=table("日用谱","品名")
    extra=table("日用谱","编号")
    art={}
    for file in sorted((root/"美术设定/十六相性初稿/单色印记").glob("*.svg")):
        a=file.stem.split("-")[1]
        art[a]=re.sub(r' color="#\w+"| width="100"| height="100"','',read(file)).strip()
    check(len(art)==16 and set(art)==set(order),"相性原图")
    docs=[]
    skills=[]
    stuff=[]
    recipes=[]
    mems=[]
    lessons={}
    def remember(s,loc,how):
        name,v,term=memory(s)
        mems.append([name,v,term,loc,how])
    def item(name,cat,v,loc,how,sell,detail):
        if v!="—":
            points(v)
        stuff.append([name,cat,v,loc,how,str(sell),detail])
    def book(id,name,req,skill,pair,pages,rec):
        docs.append([name,"主书",req,id,skill,"、".join(pages)])
        skills.append([skill,pair,id,name,values(pair),values(pair,4,3),values(pair,8,5)])
        for p in pages:
            if p not in lessons:
                lessons[p]=dict(skill=skill,pair=pair,where=[])
            check(bool(set(pair)&set(lessons[p]["pair"])),id+" 重录错相 "+p)
            lessons[p]["where"].append(id)
        check(lessons[pages[0]]["skill"]==skill,id+" 首项不能领会")
        remember(rec,id,"读《"+name+"》")
    book("S00","看守人日志","识1","盘点法","识巧",["逐格勾销"],"清册背面 识1 日")
    remember("窗影 识1","S00","查灯")
    remember("风穿窗棂 听1","S00","听窗")
    remember("隔席低音 听1","Z04","弦桌")
    remember("隔日车铃 时1引1 季","A02","引来隔日中巴")
    item("灯","原物","识1火1","S00","书桌","—","查验留窗影")
    for r in sorted(rooms.values(),key=lambda r:r["old"] or 999):
        book(r["id"],r["book"],r["req"],r["skill"],r["pair"],r["lessons"],r["memo"])
    for id,r in rooms.items():
        pair=r["pair"]
        docs.append([r["slip"],"门签",r["need"].split("/")[1][0]+"1",id,"门外","解谜 · "+r["puzzle"]])
        docs.append([r["chart"],"工图",pair[0]+"1",id,r["main"],r["ma"][1:]+"＋"+r["mb"][1:]+" → "+r["out"]])
        remember(r["seen"],id,"查"+r["obj"])
        remember(r["echo"],id,r["side"]+" · "+r["act"])
        item(r["obj"],"原物",memory(r["seen"])[1],id,r["main"],"—","查验 · "+r["seen"])
        for j,k in enumerate(["ma","mb"]):
            t=r[k][0]
            sense=feels[t]+" "+dict(zip(codes,"识和听影影巧名和巧香火脉听身香身香脉火脉和香听镇"))[t]+"1"
            mat=r[k][1:]
            consume=t in "茶花香墨胶蜡油水草漆土食"
            item(mat,codes[t],pair[j]+"1",id,"低柜 · 备料",1,
                 "制"+r["out"]+"。"+("试样耗一份" if consume else "观察归还")+" · "+sense)
            remember(sense,id,"研究"+mat)
        kind=r["category"]
        detail=r["later"]
        if kind in ["食物","饮品","工具","衣物","陈设","纸张","香料","颜料"]:
            # 与上手时同一次触感共享内容，不能靠拆成品多凑回忆种数。
            sense=r["echo"]
            remember(sense,id,("食用" if kind in ["食物","饮品"] else "研究")+r["out"])
            detail+=" · "+sense
        item(r["out"],kind,r["score"],id,r["verb"],r["price"],detail)
        recipes.append([id+"作",id,r["ma"][1:]+"＋"+r["mb"][1:],r["out"],kind,r["score"],str(r["hours"]),
                        str(r["price"]),r["skill"],r["later"]])
    for n,case,id,title,alternative,target,do,result,m in cases:
        check(id in rooms and target in rooms and id!=target,n+" 案证地点不通")
        docs.append([title,"案证",m.split()[1][0]+"1",id,n+" "+case,target+" · "+do])
        remember(m+" 季",target,n+" "+case)
    for name,kind,pts,where,buy,sell,mem,aspect,how in basic:
        item(name,kind,pts,where,"配发或取得" if buy=="—" else "购入 "+buy,sell,how+" · "+mem+" "+aspect+"1")
        remember(mem+" "+aspect+"1",where,how+" "+name)
    skillsByName={a[0]:a for a in skills}
    for biography in jobs:
        who,talent,pts,skill,*kit,first,mem=biography
        check(skill in skillsByName and first in rooms and bool(set(points(pts))&set(skillsByName[skill][1])),who+" 开局互不相合")
        for t in kit:
            name,v=t.split()
            item(name,"私物",v,"S00",who,"—","个人工具，终局留底")
        remember(mem+" 季",first,who+" 首案")
    for i,(tag,name,kind,sign,where,via,uses,keep) in enumerate(relics,1):
        check(tag==f"T{i:02d}" and (where in rooms or where in {s[0] for s in sites}),tag+" 物证地点错误")
        check(name not in {x[0] for x in stuff},name+" 重复登记")
        item(name,kind,sign,where,tag+" "+via,"—",uses+"。"+keep)
    stock={row[0] for row in basic}|{r[x][1:] for r in rooms.values() for x in ["ma","mb"]}|{r["out"] for r in rooms.values()}
    for number,id,materials,product,kind,score,hours,price,skill,sense in extra:
        check(id in rooms or id=="Z06",number+" 工位错误")
        check(skill=="—" or skill in skillsByName,number+" 技艺错误")
        check(set(materials.split("＋"))<=stock,number+" 无材料 "+str(set(materials.split("＋"))-stock))
        detail=sense+" "+("听" if number=="P08" else score[0])+"1"
        remember(detail,id,"尝用"+product)
        item(product,kind,score,id,number+" · "+materials,price,detail)
        stock.add(product)
    for w,when,t,aa,b,p in wild:
        drops=set(aa.split("＋")+[b])
        check(drops<=stock,w+" 掉落未定义")
        check(drops=={r[0] for r in basic if w in r[3].split("、")},w+" 与日用谱出处不一致")
    check([j[0] for j in jobs]==[x[0] for x in side]==[x[0] for x in story[6][1]],"开局、私事与收尾出身错位")
    check(len({c[1] for c in people[:4]})==4 and all(c[3]=="A01" for c in people[:4]),"常驻帮手条件错误")
    check(sorted("".join(w[2] for w in wild).replace("/",""))==sorted(order),"野外漏相")
    check(len(cases)==43 and len(jobs)==8 and len(story[3][1])==9 and len(story[5][1])==3,"主线数量")
    check(len(sites)+len(rooms)==168 and len(skills)==161 and len(docs)==524,"目标数量")
    check(not any(x[1]=="材料" for x in stuff),"出现未分种类的材料")
    unique(skills,0,"技艺")
    for name,*_ in skills:
        check(2<=len(name)<=8 and name[-1] in "法术学经诀道",f"技艺牌名不合规 {name}")
    unique(docs,0,"文献")
    unique(cases,0,"案号")
    unique(extra,0,"日用编号")
    check(len(set(x[k][1:] for x in rooms.values() for k in ["ma","mb"]))==320,"专材同名")
    ret=dict(rooms=rooms,basic=basic,land=land,edges=edges,sites=sites,people=people,jobs=jobs,side=side,
             wild=wild,clock=clock,events=events,gates=gates,branches=branches,levels=levels,
             cases=cases,aspects=aspects,art=art,docs=docs,skills=skills,items=stuff,recipes=recipes+extra,
             mems=mems,lessons=lessons,story=story,town=town,rule=rule,record=record,baggage=baggage,
             relics=relics,abnormal=abnormal,days=days,tours=tours,variants=variants)
    return ret

def bag(d,opened,attributes=False,advanced=False):
    """保守估计。只计已开的屋、一级技艺和固定日常来源，不靠随机掉落。"""
    cards={a:{c:{} for c in ["人","技","属","器","食","饮","忆"]} for a in order}
    def add(cat,name,v):
        for a,num in points(v).items():
            cards[a][cat][name]=num
    add("人","本人","识2巧2听2和2")
    add("器","镜片","识1影1")
    add("器","茶盏","和1听1")
    add("器","铜壶","火1和1")

    # 下方不使用开局赠予的饭茶一次性存量，开灶后才算可持续供应。
    for name,where,nums,via,_ in d["people"]:
        if ("A01" if where.startswith("Z") else where) in opened:
            add("人",name,nums)
    known=set()
    for title,pair,id,book,one,_,maxed in d["skills"]:
        if id=="S00" or id in opened:
            add("技",title,one)
            known.add(title)
    # 连续路线的六张属性各用一门技艺，分属不同枝。旁证核算只选择单张属性。
    if attributes:
        for a,sign,title,*_ in d["aspects"]:
            tech={"识":"盘点法","巧":"齿轮装配法","听":"录音鉴识学","和":"分餐法","蜕":"揭膜法","镇":"档案学"}.get(a)
            if (advanced and cards[a]["技"]) or tech in known:
                add("属",title,a+"2")
    stock={row[0] for row in d["basic"] if row[4]!="—"}
    if "F17" in opened:
        stock.add("旧契尾纸")
    for id in opened:
        room=d["rooms"][id]
        stock.update([room["ma"][1:],room["mb"][1:]])
    allowed={"工具":"器","衣物":"器","食物":"食","饮品":"饮","器物":"器"}
    for number,id,materials,product,kind,score,hours,price,skill,sense in d["recipes"]:
        if (id=="Z06" or id in opened) and (skill=="—" or skill in known) and set(materials.split("＋"))<=stock:
            stock.add(product)
            if kind in allowed:
                add(allowed[kind],product,score)
    # 只取原物、重读、常用器材的记忆，不使用一次性的出身记忆或案证奖励。
    add("忆","窗影","识1")
    add("忆","清册背面","识1")
    for n,cat,v,src,buy,sell,mem,a,how in d["basic"]:
        if buy!="—":
            add("忆",mem,a+"1")
    for id in sorted(opened):
        r=d["rooms"][id]
        for mem in [r["seen"],r["memo"]]:
            name,v,_=memory(mem)
            add("忆",name,v)
    for n,id,ma,p,cat,sc,h,price,tech,m in d["recipes"]:
        if p in stock and n.startswith("P"):
            add("忆",m,("听" if n=="P08" else sc[0])+"1")
    return cards

def best(cards,aspect,avoid=""):
    hand=[]
    slots=cards[aspect]
    if not slots["人"]:
        return 0,[]
    for slot in slots:
        take=2 if slot=="忆" and any(n!=avoid for n in slots["器"]) else 1
        ranked=sorted(((-v,n) for n,v in slots[slot].items() if n!=avoid))
        hand.extend([[slot,name,-neg] for neg,name in ranked[:take]])
    return sum(a[2] for a in hand),hand
def frontier(d,opened,e):
    return [r for id,r in d["rooms"].items() if r["e"]==e and id not in opened and
            (id.endswith("01") or set(r["near"])&opened)]
def proof(d):
    # 起点不计任何私物、开局特技或永久属性。每一步都重新要求相合的实物。
    rooms=d["rooms"]
    opened=set()
    log=[]
    subset=set()
    for e,(_,_,_,n,_) in enumerate(d["land"]):
        steps=[]
        for _ in range(n):
            seen=frontier(d,opened,e)
            cards=bag(d,opened)
            choices=[]
            for r in seen:
                a=r["need"][0]
                req=points(r["need"].split("/")[0])[a]-12*e
                net,hand=best(cards,a)
                if net>=req:
                    choices.append((req,r["id"],net,hand))
            check(choices, "无属性保底失败 "+str([(r["id"],r["need"],best(cards,r["need"][0])) for r in seen]))
            req,id,net,hand=min(choices)
            opened.add(id)
            steps.append(id)
            rooms[id]["proof"]=[req,net,hand]
        if e+1==len(d["land"]):
            break
        k,exits,t,gate,route,other,evidence,clue=d["gates"][e]
        t,gate=int(t),int(gate)
        limit=gate-(e+1)*12
        check(t==ceil(n*.75) and 12*(t-1)//t+limit+12*e<gate,"界门目标 "+k)
        check(gate>max(max(points(rooms[id]["need"].replace("/","")).values()) for id in steps),"区间倒挂 "+k)
        check(evidence in steps and set(exits.split())<=set(steps),k+" 前沿错误")
        bonus=min(16,n*12//t)
        easy,em=best(bag(d,opened),route)
        check(easy+bonus+12*e>=gate,k+" 不升技保底失败 "+str((easy,em)))
        # 针对门槛最早的一组实际相邻屋，限定只带六门已落印的一阶技艺所发的牌。
        # 保持上代留下的空屋，连续穿过十二道界门。
        priority=d["routes"][k]
        check(len(priority)==t and len(set(priority))==t and set(priority)&set(exits.split()),k+" 路线件数或前沿")
        for id in priority:
            check(id in steps and id in [r["id"] for r in frontier(d,subset,e)],id+" 前往界门不能邻接")
            cards=bag(d,subset,True)
            check(any(best(cards,a)[0]>=need-12*e for a,need in points(rooms[id]["need"].replace("/","")).items()),
                  id+" 最早路线房间不可过")
            subset.add(id)
        top=bag(d,subset,True)
        if k=="D":
            check("D17" in subset and d["lessons"]["试探回握"]["skill"]=="分身术","明末缺分身术进阶页")
            top["蜕"]["技"]["分身术"]=2
        if k=="K":
            # 既有一级盘点法。日志的逐格勾销与清册背面在山居即可把它升为二级。
            top["识"]["技"]["盘点法"]=2
        score,model=best(top,route)
        check(score>=limit,k+" 最早界门分数缺口 "+str((score,model)))
        extra,alt=best(bag(d,opened,True,True),other,rooms[evidence]["out"])
        check(extra+3+bonus+12*e>=gate,k+" 另一相性无解 "+str((extra,alt)))
        log.append(dict(k=k,minimum=limit,normal=model,alt=alt,noattr=em,base=e*12,t=t,n=n,
                    full=gate-e*12-bonus,route=priority,steps=steps))
    check(len(opened)==len(rooms),"有孤立区")
    return log

def route_table():
    paths=[
        "1 5 12 10 11 7 6 3 8",
        "1 2 3 4 5 6 7 8 11",
        "1 2 3 4 5 6 7 8 13 12 9 16 15 18",
        "1 2 3 5 4 6 7 10 11 12 13 14 17 18",
        "1 2 3 4 5 6 7 9",
        "1 2 3 4 5 6 7 8 9 10 11 12 13 16",
        "1 2 3 4 5 6",
        "1 2 3 4 6 7 8 9 10 12 13 15",
        "1 2 3 4 5 6",
        "1 2 3 4 5 6 7 8 11",
        "1 2 3 4 5 6 7 8 9 10 13",
        "1 2 3 4 6",
    ]
    return {chr(65+e):[keynum(e,int(j)) for j in path.split()] for e,path in enumerate(paths)}

def allocate(d,targets,allowed):
    """给同一套库存中的多门技艺排学习材料。边容量 1 防同轮重复。"""
    owned={src:(title,pair) for title,pair,src,*_ in d["skills"] if src in allowed}
    reserve=collections.Counter(r["lessons"][0] for r in d["rooms"].values() if r["id"] in allowed)
    spare={n:sum(src in allowed for src in v["where"])-reserve[n] for n,v in d["lessons"].items()}
    check(min(spare.values())>=0,"没有留足领会所需页")
    repeatable=[(r["id"],*memory(r["memo"])[:2]) for r in d["rooms"].values()
                if r["id"] in allowed and r["memo"].endswith(" 季")]
    want={}
    can={}
    chosen={}
    recipes={src:[] for src in targets}
    for src,limit in targets.items():
        name,pair=owned[src]
        can[src]=sorted((p for p,v in d["lessons"].items() if spare[p] and set(v["pair"])&set(pair)),
                        key=lambda p:(-spare[p],p))
        memories={n:id for id,n,v in repeatable if set(points(v))&set(pair)}
        for lv in range(2,limit+1):
            count,times=map(int,d["levels"][lv-1][3:5])
            check(len(memories)>=times,name+" 缺可重读季忆")
            want[src,lv]=count
            chosen[src,lv]=[]
            recipes[src].append(dict(lv=lv,pages=chosen[src,lv],mem=list(memories.values())[:times]))
    owners=collections.defaultdict(list)
    def assign(job,seen,visited):
        if job in seen:
            return False
        seen.add(job)
        # 先占用空闲的页，再经其他轮调换。移动已分的页必须同时补齐原来的轮次。
        for p in sorted(can[job[0]],key=lambda p:len(owners[p])>=spare[p]):
            if p in visited or p in chosen[job]:
                continue
            visited.add(p)
            if len(owners[p])==spare[p]:
                old=next((x for x in owners[p] if assign(x,seen,visited)),None)
                if old is None:
                    continue
                chosen[old].remove(p)
                owners[p].remove(old)
            owners[p].append(job)
            chosen[job].append(p)
            return True
        return False
    for job in sorted(want,key=lambda x:(len(can[x[0]]),-want[x])):
        for _ in range(want[job]):
            check(assign(job,set(),set()),str(job)+" 同局没有可分的心得页")
    # 独立检查分配结果，不能因为汇总页数充足就放过跨轮重用。
    used=collections.Counter()
    for (src,lv),pages in chosen.items():
        check(len(set(pages))==len(pages)==want[src,lv] and set(pages)<=set(can[src]),src+" 页重复或错相")
        used.update(pages)
    check(all(q<=spare[p] for p,q in used.items()),"分配时透支书页")
    return recipes,sum(used.values()),sum(spare.values())-sum(used.values())

def tree_check(d):
    prices,plan,effects=[t[1] for t in tables(here/"古樟开枝.md")]
    book={src:(name,pair) for name,pair,src,*_ in d["skills"]}
    check(len(prices)==len(plan)==len(effects)==len(d["branches"])==8,"古樟席位数")
    totals=[0,0,0]
    for i,(_,when,primary,secondary,*bills) in enumerate(prices):
        if i:
            totals=[x+int(y) for x,y in zip(totals,d["levels"][i][3:6])]
        check(list(map(int,bills))==totals and int(primary)==2+int(i>=4) and
              int(secondary)==int(i>=2)+int(i>=6),"树席累计或点数不符")
    target={}
    seats=[]
    for row,branch,effect in zip(plan,d["branches"],effects):
        key,pair=branch[:2]
        check(key==row[0]==effect[0] and len(row)==9,key+" 树谱不一致")
        for lv,entry in enumerate(row[1:],1):
            src,a=entry[:3],entry[3:]
            check(src in book and src not in target and len(a)==1 and a in pair and a in book[src][1],entry+" 落印重复或不允许")
            target[src]=lv
            b=pair.replace(a,"")
            card=branch[2+pair.index(a)]
            name,own=book[src]
            value=a+prices[lv-1][2]+(b+prices[lv-1][3] if lv>=3 else "")
            seats.append(dict(branch=key,src=src,lv=lv,skill=name,pair=own,a=a,score=value,card=card))
    check(len(target)==64,"缺树席")
    program,spend,remain=allocate(d,target,{"S00",*d["rooms"]})
    check(spend==368 and remain==56,"每格一次的余量错误")
    for s in seats:
        s["steps"]=program[s["src"]]
    d["tree"]=dict(seats=seats,prices=prices,effects=effects,spend=spend,remain=remain,
        counts=sum(len(x["mem"]) for row in program.values() for x in row),
        hours=sum(int(d["levels"][x["lv"]-1][5]) for row in program.values() for x in row))

def extras(d):
    rooms=d["rooms"]
    # 同一回忆键只对应一个点数和时限。
    tree_check(d)
    by_memory={}
    for name,v,term,*_ in d["mems"]:
        check(by_memory.setdefault(name,(v,term))==(v,term),name+" 的回忆定义冲突")
    d["memoryCount"]=len(by_memory)
    # 强制保留全门类领会所需首项。对每门独立尝试七轮升级。
    reserve=collections.Counter()
    for r in rooms.values():
        reserve[r["lessons"][0]]+=1
    pool={p:len(v["where"])-reserve[p] for p,v in d["lessons"].items()}
    d["spare"]=sum(pool.values())
    learning={}
    for name,pair,src,*_ in d["skills"]:
        c={k:v for k,v in pool.items() if v and set(d["lessons"][k]["pair"])&set(pair)}
        memories=sorted({n for n,v,term,loc,how in d["mems"] if term=="季" and how.startswith("读《") and set(points(v))&set(pair)})
        sequence=[]
        total=sum(c.values())
        for level in d["levels"][1:]:
            a,b=int(level[3]),int(level[4])
            pick=sorted((p for p in c if c[p]>0),key=lambda p:(-c[p],p))[:a]
            check(len(pick)==a and len(memories)>=b,name+" 升级余量不足")
            for p in pick:
                c[p]-=1
            sequence.append(pick)
        learning[name]=[total,len(memories),sequence,memories[:7]]
    d["learning"]=learning
    # 各门第二路是否有不用门内物的解法。先排除该门，再在可达集合内试选。
    for id,r in rooms.items():
        e=r["e"]
        seen={i for i,j in rooms.items() if j["e"]<e}
        # 不能把“地图上接得上”当作可以取得房内物件。
        while opts:=[x for x in frontier(d,seen,e) if x["id"]!=id]:
            pack=bag(d,seen)
            more=[x["id"] for x in opts if best(pack,x["need"][0])[0]>=
                  points(x["need"].split("/")[0])[x["need"][0]]-e*12]
            if not more:
                break
            seen.update(more)
        check(r in frontier(d,seen,e),id+" 另一相到不了门前")
        c=bag(d,seen,True,True)
        a,v=list(points(r["need"].replace("/","")).items())[1]
        if id=="A01":
            # 记者在签收时有底片。
            who=next(x for x in d["jobs"] if x[0]=="小报记者")
            c[a]["人"][who[0]]=points(who[2])[a]
            label,values_=who[6].split()
            c[a]["器"][label]=points(values_)[a]
        num,hand=best(c,a)
        check(num>=v-e*12,id+" 第二条路缺点 "+str(hand))
        r["altproof"]=[v-e*12,num,hand]
    # 几种终局能否在写明的时代内自证。按专门培养一门到四级计算，两关可分别准备。
    tests=[]
    d["endLearning"]=[]
    d["alternatives"]=[]
    for idx,ending in enumerate(d["story"][3][1]):
        last=ending[0].split("·")[-1].strip()
        e=next(i for i,row in enumerate(d["land"]) if row[0].startswith(last))
        available={id for id,r in rooms.items() if r["e"]<=e}
        opts=d["story"][4][1][idx]
        check(opts[0]==ending[0].split("《")[0],"复验路线与结局错位")
        title,must,works,extra,how,finish=d["baggage"][idx]
        check(title==opts[0],title+" 行李与结局错位")
        sites={x[0] for x in d["sites"]}
        check({*extra.split(),finish}<=available|sites,title+" 终局地点在更晚的时代")
        for word in works.split("、"):
            src=next((x for x in rooms.values() if x["out"]==word),None)
            check(src and src["id"] in available,title+" 缺少当时可做的 "+word)
        if must!="—":
            for name in must.split("、"):
                check(any(n==name and (loc in available or loc in sites or "山居" in loc or loc=="司机交付")
                          for n,cat,v,loc,*etc in d["items"]),title+" 缺少 "+name)
        for q in opts[1:3]:
            case=next(c for c in d["cases"] if c[0]==q)
            check(case[2] in available and case[5] in available,q+" 到达时代晚于结局")
        trials=re.findall(r"([A-M]\d\d) (\S+?)过(["+order+"]) (\d+)",ending[2])
        check(len(trials)==2,ending[0]+" 缺关")
        cards_used,paid,left=allocate(d,{test[0]:4 for test in trials},available|{"S00"})
        check(paid==8,"终局两技各四级的心得用量")
        d["endLearning"].append(dict(plan=cards_used,paid=paid,left=left))
        for id,tech,a,n in trials:
            check(id in available and rooms[id]["skill"]==tech and a in rooms[id]["pair"],ending[0]+" 工位错位 "+tech)
            cards=bag(d,available,False)
            # 独立署名两门均练至四级，不占属性位。同行复核改用一级本技另加 3。
            lv=4
            power=int(d["levels"][lv-1][1 if rooms[id]["pair"][0]==a else 2])
            cards[a]["技"]={tech:power}
            num,hand=best(cards,a)
            check(num>=int(n) and num-power+1+3>=int(n),ending[0]+" 过不了 "+tech+" "+str(hand))
            tests.append([ending[0].split("《")[0],id,a,int(n),lv,num,hand])
        # 每条仙路的一关可改用另一门手艺，沿用同一位角色、同一区域边界与同一种结尾。
        way,old,id,tech,mark,product,*_=d["variants"][idx]
        a,n=next(iter(points(mark).items()))
        check(way==title and old in [q[0] for q in trials],way+" 替代关未对齐")
        check(id in available and rooms[id]["skill"]==tech and a in rooms[id]["pair"]
              and rooms[id]["out"]==product,way+" 替代专作或技艺不对")
        partner=next(q[0] for q in trials if q[0]!=old)
        plan,cost,remaining=allocate(d,{partner:4,id:4},available|{"S00"})
        check(cost==8 and len(plan)==2,way+" 替代关分配错误")
        cards=bag(d,available,False)
        power=int(d["levels"][3][1 if rooms[id]["pair"][0]==a else 2])
        cards[a]["技"]={tech:power}
        net,hand=best(cards,a)
        check(min(net,net-power+4)>=n,way+" 换法无法完成")
        d["alternatives"].append(dict(id=id,pair=partner,ch=a,n=n,total=net,hand=hand,plan=plan))
    check(len(tests)==18 and len(d["alternatives"])==len(d["variants"])==9,"仙路不足")
    check(set(order)=={t[2] for t in tests}|{t["ch"] for t in d["alternatives"]},"终局还有相性没有操作")
    d["trials"]=tests
    dist=[]
    for a,*_ in d["aspects"]:
        dist.append([a,sum(x[1][0]==a for x in d["skills"]),sum(x[1][1]==a for x in d["skills"]),
                sum(a in x["need"] for x in rooms.values()),sum(a in x[2] for x in d["items"]),
                sum(a in x[0] for x in by_memory.values()),sum(a in (x[4],x[5]) for x in d["gates"]),
                sum(x[2]==a for x in tests),sum(x["ch"]==a for x in d["alternatives"])])
    d["dist"]=dist

def finale(d):
    """推演直接使用策划表。最后地点和两案照原行李核对，线索不额外设门槛。"""
    rules,leads,test,finish,people,ledger,guards=[r for _,r in tables(here/"终章推演.md")]
    paths=[s[0] for s in d["tours"]]
    check(len(paths)==12 and len(set(paths))==12,"收场重名")
    for rows in (leads,test,finish):
        check([s[0] for s in rows]==paths,"终章与行路次序不一致")
    places=set(d["rooms"])|{s[0] for s in d["sites"]}
    check([s[1] for s in finish]==[s[-1] for s in d["baggage"]]+["Z07","Z07","A09"],"最后地点与行李不一致")
    check(set(s[1] for s in finish)<=places and all({s[1],s[3]}<=places for s in leads),"终章地点缺失")
    check([s[0] for s in people]==[s[0] for s in d["jobs"]]+["快速看守人"],"未覆盖所有出身")
    check(len(rules)==4 and len(ledger)==5 and len(guards)>=12,"缺结局边界")
    for idx,rows in enumerate(zip(leads,test,finish)):
        check(all(s.strip() for row in rows for s in row),"终章空缺 "+paths[idx])
        latest=max((d["rooms"][p]["e"] for p in (rows[0][1],rows[0][3],rows[2][1])
                    if p in d["rooms"]),default=0)
        if idx<9:
            era=d["story"][3][1][idx][0].split("·")[-1].strip()
            check(latest<=next(i for i,row in enumerate(d["land"]) if row[0].startswith(era)),paths[idx]+" 先知")
    d["finale"]=dict(rules=rules,leads=leads,tests=test,finish=finish,people=people,ledger=ledger)

def itinerary(d):
    """从每局现有地点和合印出发。原题和换题、独立和同行分别计算。"""
    rooms=d["rooms"]
    cases={r[0]:r for r in d["cases"]}
    by_skill={r[0]:r[2] for r in d["skills"]}
    # 只从工位、人物与回忆的实际出处反查。无须为了试分先开完最后一代。
    recipe={r[3]:r for r in d["recipes"]}
    mats={r[k][1:]:id for id,r in rooms.items() for k in ("ma","mb")}
    assets={r[1]:r[4] for r in d["relics"]}
    shared={"A02","A03","A04","A07","A08","A10","A11","B03","B04","B11","F02"}
    special=[{"C06","A09"},{"C04"},{"F01"},{"F08"},set(),set(),{"A09"},{"C06","A05"},{"A02"}]
    def small_hand(cards,target):
        # 先保住可反复用的牌。要留两段记忆时，第二段必须有一件工具能承接。
        hand=cards.copy()
        for kind in ("忆","食","饮","属","器","技"):
            for card in sorted([c for c in hand if c[0]==kind],key=lambda c:c[2]):
                if total(hand)-card[2]<target:
                    continue
                if kind=="器" and sum(x[0]=="忆" for x in hand)>1:
                    continue
                hand.remove(card)
        check(total(hand)>=target and hand[0][0]=="人","出门牌缺位")
        return hand
    def supply(label,need):
        if label in ("茶盏","铜壶","镜片") or any(label==n[0] and n[4]!="—" for n in d["basic"]):
            return
        if label in mats:
            need.add(mats[label])
        elif label=="旧契尾纸":
            need.add("F17")
        else:
            rec=recipe[label]
            need.add(rec[1])
            if rec[8]!="—":
                need.add(by_skill[rec[8]])
            for ing in rec[2].split("＋"):
                supply(ing,need)
    def prereqs(hand,need):
        for slot,name,v in hand:
            if slot in "食饮器":
                supply(name,need)
            elif slot=="人" and name!="本人":
                need.add(next(s[1] for s in d["people"] if s[0]==name))
            elif slot=="忆":
                # 优先取能复现的读书、原物来源，日用回忆由合用配方提供。
                src=next((x for x in d["mems"] if x[0]==name and x[3] in rooms),None)
                if src:
                    need.add(src[3])
                elif name not in ("窗影","清册背面") and not any(x[6]==name and x[4]!="—" for x in d["basic"]):
                    supply(next(x[3] for x in d["recipes"] if x[9]==name),need)
    def route_requirements(index,mode,checks,partner):
        if index==9:
            return {"A01","A02"},0
        if index==10:
            return shared|{"D01","D17"},5
        if index==11:
            # 县里只查到秦卷。额外的水文表需要三晨试验，不是交楼门槛。
            base={"A08","A02","A03","A07","A09","A10","B11","L01"}
            if mode=="water":
                return base|{"K04","L06","M01","M08"},12
            return base,11
        title,pack,products,steps,_,last=d["baggage"][index]
        req=shared|set(steps.split())|{last}|special[index]
        for word in pack.split("、"):
            if word in assets:
                req.add(assets[word])
        for item in products.split("、"):
            supply(item,req)
        if partner:
            for q in d["story"][4][1][index][1:3]:
                req.update([cases[q][2],cases[q][5]])
                if q=="Q11":
                    req.add("A05")  # 蓝边碗
        for _,id,a,n,lv,num,hand in checks:
            req.add(id)
            prereqs(hand,req)
        period=d["story"][3][1][index][0].split("·")[-1].strip()
        return req&rooms.keys(),next(i for i,row in enumerate(d["land"]) if row[0].startswith(period))

    # 同一次核算中，多条仙路可共享同一段过界历程。
    cache={}
    def pack_for(active):
        key=tuple(sorted(active))
        if key not in cache:
            pack=bag(d,active,True)
            cache[key]={a:best(pack,a) for a in order}
        return cache[key]
    d["travel"]=[]
    d["otherTrips"]={}
    journeys=[(i,"base") for i in range(12)]+[(11,"water")]
    journeys.extend((i,mode) for i in range(9) for mode in ("solo","swap","swapSolo"))
    for i,mode in journeys:
        partner=i<9 and mode in ("base","swap")
        swapped=mode in ("swap","swapSolo")
        checks=d["trials"][2*i:2*i+2]
        if swapped:
            alt=d["alternatives"][i]
            ix=next(j for j,r in enumerate(checks) if r[1]==d["variants"][i][1])
            checks[ix]=[checks[ix][0],alt["id"],alt["ch"],alt["n"],4,alt["total"],alt["hand"]]
        required,stop=route_requirements(i,mode,checks,partner)
        label=(d["baggage"][i][0] if i<9 else d["story"][5][1][i-9][0])
        check(max(rooms[r]["e"] for r in required)<=stop,label+" 要借后代的屋")
        check(label==d["tours"][i][0],"结局流程错位 "+label)
        required.update(x for x in re.findall(r"\b[A-M]\d\d\b"," ".join(d["tours"][i])) if x in rooms)
        active=set()
        plan=[]
        for e in range(stop+1):
            letter=chr(65+e)
            main=d["routes"][letter] if e<stop else []
            seek={r for r in required if r.startswith(letter)}
            chain=[]
            across=None
            while True:
                ready=pack_for(active)
                # 已获得上代的底分，此处只验本区带牌和合印分。
                missing=seek-active
                if not missing:
                    if e==stop:
                        break
                    _,ends,t,gate,a,_,_,_=d["gates"][e]
                    if not set(ends.split())&active:
                        missing=set(ends.split())
                    amount,hand=ready[a]
                    ink=min(16,12*len(chain)//int(t))
                    score=e*12+ink+min(amount,int(gate)-e*12-12)
                    if not missing and score>=int(gate):
                        hand=small_hand(hand,int(gate)-e*12-ink)
                        across=[a,int(gate),e*12+ink+min(total(hand),int(gate)-e*12-12),ink,hand]
                        break
                reachable=frontier(d,active,e)
                # 与目标相距几扇门。若眼前分数不够，先去同区可到的屋子。
                dist={s:0 for s in sorted(missing)}
                queue=collections.deque(dist)
                while queue:
                    z=queue.popleft()
                    for neighbor in rooms[z]["near"]:
                        if neighbor not in dist and neighbor not in active:
                            dist[neighbor]=dist[z]+1
                            queue.append(neighbor)
                options=[]
                for r in reachable:
                    key=r["id"]
                    rank=main.index(key) if key in main else len(main)
                    for a,n in points(r["need"].replace("/","")).items():
                        net,h=ready[a]
                        req=n-e*12
                        if net>=req:
                            options.append((dist.get(key,100),rank,req,key,a,net,h))
                check(options,label+" 断在 "+letter+" 区，未到 "+str(sorted(missing))+" "+str(sorted(active)))
                _,_,req,key,a,net,h=min(options)
                note="沿路"
                if key in required:
                    note="取证"
                elif missing:
                    note="接路"
                elif len(chain)>=int(d["gates"][e][2]):
                    note="补印"
                actual=small_hand(h,req)
                chain.append([key,note,a,req,total(actual),actual])
                active.add(key)
            plan.append(dict(k=letter,rows=chain,gate=across))
        check(required<=active,label+" 漏经过的屋子")
        trip=dict(name=label,stages=plan,count=len(active),mode=mode,idx=i,
                  key=sorted(required),stop=d["land"][stop][0])
        if i<9:
            # 两门技艺、心得分配、制作和签字均只认这一局实际到过的地点。
            pile=bag(d,active,True)
            trip["finish"]=[]
            if not partner:
                bill,paid,_=allocate(d,{z[1]:4 for z in checks},active|{"S00"})
                check(paid==8,label+" 行程内分配不足")
                trip["study"]=bill
            for _,id,a,n,lv,num,hand in checks:
                local=0
                load=[]
                for c,name,value in hand:
                    expected=1 if c=="技" else value
                    check(pile[a][c].get(name,0)>=expected,label+" 未取到 "+name)
                    actual=expected if partner else value
                    local+=actual
                    load.append([c,name,actual])
                bonus=3 if partner else 0
                check(local+bonus>=n,label+" 本趟分不够")
                trip["finish"].append([id,a,n,local+bonus,bonus,load])
        if mode=="base":
            d["travel"].append(trip)
        else:
            d["otherTrips"][str(i)+"/"+mode]=trip
    check(len(d["travel"])==12 and len(d["otherTrips"])==28,"行程漏算")

def study_and_fees(d):
    """单独估算自学、过期补看及逐门付费。计时用游戏小时，只出现整点与半点。"""
    for key,r in d["rooms"].items():
        aspect=r["req"][0]
        n=points(r["req"])[aspect]
        memo,pts,expiry=memory(r["seen"])
        local=min(2,max(0,n-2))
        turns=max(0,n-4)
        used=int(n>1)
        checked=1+local+turns+points(pts)[aspect]*used
        check(checked==n and expiry=="日",key+" 不能只用本屋原物自学")
        # 现场线索不省时间，真正放进研读槽的回忆省半小时。原物仍在房里。
        hours=3+n-used/2
        r["study"]=dict(memo=memo,local=local,turns=turns,used=used,read=hours,
                        sum=6+turns*4+hours)

    def tally(sec,now,trained,know):
        begin=now
        again,tuition=0,0
        hands=[]
        aids={}
        for key,_,_,_,_,hand in sec["rows"]:
            r=d["rooms"][key]
            s=r["study"]
            # 对照组只在需要另花四小时核图时，才用一张已经学过的一级技艺。
            tech=know.get(r["req"][0]) if trained and s["turns"] else None
            if tech:
                aids[key]=tech
            first=s["read"]-(0.5 if tech else 0)
            hands.append(hand)
            now+=3
            available=now//24
            now+=4*(s["turns"]-int(bool(tech)))
            if s["used"] and now//24>available:
                # 恰在卯时结束，旧日忆亦已到期，但工图上的笔记还在。
                now+=3
                again+=1
            now+=first+3
            tuition+=first
            for a in r["pair"]:
                know[a]=r["skill"]
        if sec["gate"]:
            hands.append(sec["gate"][-1])
        visits=sum(hand[0][1]!="本人" for hand in hands)
        check(all(h[0][0]=="人" for h in hands),"缺开门人")
        if trained:
            sec["aids"]=aids
            sec["cost"].update(quick=now-begin,recheck=again,assists=len(aids))
        else:
            sec["cost"]=dict(hours=now-begin,repeat=again,read=tuition,fee=3*visits)
        return now
    for t in d["travel"]+list(d["otherTrips"].values()):
        for trained in (False,True):
            now=0
            know={a:"盘点法" for a in "识巧"}
            for stage in t["stages"]:
                now=tally(stage,now,trained,know)
        c=t["cost"]={k:sum(s["cost"][k] for s in t["stages"]) for k in t["stages"][0]["cost"]}
        check(c["hours"]==sum(d["rooms"][row[0]]["study"]["sum"]
              for s in t["stages"] for row in s["rows"])+3*c["repeat"],t["name"]+" 工时账不平")
        check(c["quick"]==c["hours"]-4.5*c["assists"]+3*(c["recheck"]-c["repeat"]),
              t["name"]+" 技艺节省时数不平")

def total(hand):
    return sum(row[2] for row in hand)
def cards_text(hand):
    return "＋".join(n+str(v) for slot,n,v in hand)
def report(d):
    lines=[]
    def add(s):
        lines.extend([s,""])
    def tab(header,rows):
        head=header.split()
        for row in [head,["---"]*len(head),*rows]:
            check(len(row)==len(head),"报告列数")
            lines.append("| "+" | ".join(map(str,row))+" |")
        lines.append("")
    add("# 十六相性 · 纸面核算记录")
    add("[主案](../../长生楼游戏策划案-v0.4.md)　·　[打开交互图录](全堡图录.html)　·　[规则](数值与智慧树.md)")
    add("以本目录的房录、日用谱、故事与通关、案卷和现有地图作为输入。下列数字是设计数据的可行性核算。没有改动或模拟当前四相试玩版的运行逻辑。不能据此推断玩家通关时长、理解难度、视觉完成度或每一种分配都同样强。")
    add("## 内容清点")
    tab("项 数量 口径",[
        ["堡内空间",len(d["rooms"]),"原十二代 152 间对地籍，战国 8 间对补卷，另有山居 1 处、镇上 7 处。野外八处另列"],
        ["固定陈列",len(d["rooms"])*3,"每屋主工位、副家具与一组收纳，按实际位置数，不代表这么多美术模型"],
        ["房间间通路",len(d["edges"]),"只算区内，每条双向边记一次，含宋代东西盖廊"],
        ["文献",len(d["docs"]),"161 本主书、320 件门签与工图、43 件案证，读主书才发心得"],
        ["技艺",len(d["skills"]),"山居 1 门与堡内 160 门"],
        ["心得",sum(len(v["where"]) for v in d["lessons"].values()),str(len(d["lessons"]))+" 种内容，重录页不能在同一轮重复出力"],
        ["房内专材",320,"每间两种材料，按全名去重，不含通用与野外材料"],
        ["房内专作",160,str(sum(r["category"]=="工具" for r in d["rooms"].values()))+" 种是随身工具，另有衣、食、饮、信物等"],
        ["实物条目",len(d["items"]),str(len(set(a[0] for a in d["items"])))+" 个不同品名。含每屋原物、材料、成品、通用物、私物、日用制品及下项物证。书另算"],
        ["其中剧情物",len(d["relics"]),"按经手册编号。记录发放、动作和交还方式。已收录在日用谱的凭证不再计数"],
        ["配方",len(d["recipes"]),"每屋一件专作，加日用谱。茶壶的每次分盏不重复计方"],
        ["回忆",d["memoryCount"],"按名称去重。同名的点数和时限校验一致。只统计有来源的内容，不把心得算进来"],
    ])
    add("## 十六相的去处")
    tab("相 技艺主相 技艺副相 门路 实物 回忆 界门 常规关 换法",d["dist"])
    add("双相牌计入两个去处，但一次判定只取一相。最初四相照顾入门。中后段要求辨出同一件事里的两条路，七身居考身或蜕，香窖可用火或香，停日窟要愿或时。十六相各自至少出现于一道界门和一种终局做法。")
    add("## 一条连续过界的路")
    add("从山居出发，每区按下表顺序解门签、开屋、观原物、读完并领会。用的是实际相连的屋子。每区只取目标数，前面跳过的屋子不补开。古樟可用盘点法、齿轮装配法、录音鉴识学、分餐法、揭膜法和档案学分别落在识、巧、听、和、蜕、镇的一级槽。明进元时用试探回握和谁替谁醒把分身术练到二级。汉进秦时用逐格勾销和清册背面把盘点法升到二级。只取开门判定，不把已填私簿、个人结局或别支剧情视为必要条件。")
    rows=[]
    for g,r in zip(d["gates"],d["log"]):
        steps=" → ".join(s[1:] for s in r["route"])
        rows.append([r["k"],str(r["t"])+"/"+str(r["n"]),steps,g[4]+str(r["minimum"]),g[3]])
    tab("区 合印 房号先后 随行要到 界门",rows)
    add("### 主路实物")
    add("最后两项回忆分别给出面人和工具。随行超过计分上限时按上限结算。组合取当前能准备的较高值，允许先去掉多余的消耗品。合印计算见数值稿。")
    tab("区域 相性 组合 牌面 计入",[ [r["k"],g[4],cards_text(r["normal"]),total(r["normal"]),r["minimum"]] for g,r in zip(d["gates"],d["log"]) ])
    add("### 留下冷门牌也能走吗")
    add("另一轮从第一间开始，所有技艺只领会不升级，全程不投属性，不用任何出身私物，也不进要求属性的野外。逐间按普通门第一相找出一条开遍 160 间的顺序，到界门时用满区合印抵分。此路线用于检查熟人、制品和回忆能否补救误投。它会多花时间。")
    tab("区 所需随行 可配随行 例子",[ [r["k"],r["full"],total(r["noattr"]),cards_text(r["noattr"])] for r in d["log"]])
    add("### 换人、换物再过一次")
    add("此列按该区开满、单独选择这个字的属性测算。每条路线独立验算，不假定所有冷门属性可以同时持有。专作放到旁证位加 3。若已超过满区所需，可以把随行牌省下。")
    tab("区 相 额外展品 随行与回忆 随行含旁证 需随行",[
        [g[0],g[5],d["rooms"][g[6]]["out"],cards_text(r["alt"]),min(r["minimum"],total(r["alt"])+3),r["full"]]
        for g,r in zip(d["gates"],d["log"])])
    add("普通门的两条路线则分开查。第一条按上文不投属性的连续开门顺序。第二条暂时移走目标屋，收集上代与本区仍可达的全部来源，单独允许取一次相合属性。收发室名路只为有相应行囊的出身举例。每间具体用牌见图录的纸面核算栏。")
    add("## 心得与技能")
    add(f"快速试玩只留盘点法，先为其余每门留一页领会，余 {d['spare']} 页。正式出身另带一技，多余 1 页。每门从一级到八级要用 14 页心得。若全部回忆另取，光看页数最多能养 30 门八级。每门单独分七轮试算，同轮心得不重、每段回忆直接合相。可支配的合相页最少有 {min(t[0] for t in d['learning'].values())} 页，各门可重读取得的不同季忆至少 {min(t[1] for t in d['learning'].values())} 种。此数假设开遍全图，不能拿来保证刚过第一道门就能升级，也不保证任意三十门能同时到顶。")
    t=d["tree"]
    add("## 一份余页，八枝同开")
    add(f"按[古樟开枝](古樟开枝.md)的落位，64 门各占一席，分别练到所需级别。预留领会后，实际分派 {t['spend']} 页，还有 {t['remain']} 页，不重用同一页。逐轮查过同相和去重，重读各本书共需 {t['counts']} 段季忆。单算这些技艺的研习合计 {t['hours']} 小时。不把这种填法和最早过界路线合并，不要求登仙前把树练满。")
    add("## 九条仙路，各两关")
    add("仅取到该路线所写年代为止的房间。指定技艺按四级演算，两关不靠属性牌。同行复核列把对应技艺退回一级，换两案和两位熟人的签字加 3。每个结局单独结账，两门四级共付八页心得，先为当时能取得的所有技艺各留一页。两条证明都须另做剧情实验与个人最后一步。")
    both=[]
    for ending,id,a,n,lv,num,hand in d["trials"]:
        power=next(t[2] for t in hand if t[0]=="技")
        both.append([ending,id,a+str(n),cards_text(hand),num,num-power+4])
    tab("路线 桌 要求 可准备的四级组合 独立 复核",both)
    add("### 每条仙路可换一关")
    add("一次只选两关。准备的作品、改变的条件和结尾回声见[物证与行路](物证与行路.md)。下表按换过的两门一起分配心得，各到四级。同行时两门都能只用一级。")
    tab("路线 原桌 新桌 新门槛 四级组合 独立 复核",[[x[0],x[1],x[2],x[4],cards_text(v["hand"]),v["total"],
        v["total"]-next(t[2] for t in v["hand"] if t[0]=="技")+4] for x,v in zip(d["variants"],d["alternatives"])])
    add("## 一局里能连续走到哪里")
    add("下表列的是十二局独立的可达样例。每间都沿通道开门、解题、合印，取走可用的一级技艺。界门有余量就少用饭茶。六张属性按[物证与行路](物证与行路.md)落印。九条仙路采用两案同行复核。每条只动用本趟已经能取得的牌、普通货物与可再备的材料。如数交还只算到秦，备用的水勺附页另记。列出的间数不含山居、镇子和野外，也不代表最少需要开几间。")
    tab("结局 走到 堡屋 逐区间数",[[w["name"],w["stop"],w["count"],"　".join(s["k"]+str(len(s["rows"])) for s in w["stages"])] for w in d["travel"]])
    add("图录的「结局」页可以逐代查看具体开屋顺序、净分、随行牌和过界组合。走法偏保守，朋友在次日到、缺的东西隔日重做、属性累了再等卯时。门签、工位、人物私事、改掉试验条件和最后的选择仍要按各册的步骤亲自完成。")
    add("### 换一道题或换一种署名")
    add("下面是九条仙路各四局，共 36 份开屋样例。按本趟的用牌重算工位、人物与材料来源。同行两案核对案证来源和复验处。独立署名只要求一门指定技艺到四级，示例两门均练至四级，各局只在已开房里分配八页升级心得。门数相同的两局也可能路过不同的屋。")
    tab("仙路 同行 独立 另法同行 另法独立 同行要验 替换后两处工位",[
        [v["name"],v["count"],*[d["otherTrips"][str(i)+"/"+mode]["count"] for mode in ("solo","swap","swapSolo")],
         "、".join(d["story"][4][1][i][1:3]),"、".join(k+" "+a+str(n) for k,a,n,*_ in d["otherTrips"][str(i)+"/swap"]["finish"])]
        for i,v in enumerate(d["travel"][:9])])
    base=d["travel"][11]
    water=d["otherTrips"]["11/water"]
    add(f'普通交楼的这一局开 {base["count"]} 间，到秦卷为止。另一局开 {water["count"]} 间，另去战国，回 K04 与 L06 验三晨，再回 A08。两局都要在 A09 交钥匙。加上提前离开与报到，两组一共 40 份行程，仍是 12 种收场。具体动作及手记线索见[终章推演](终章推演.md)。')
    add("## 逐门行程的时间和钱")
    add("如果一路只肯用屋里现成的物件，要为自学付出多少时间？选快速开局的看守人，从一个卯时起，单列堡屋的观物、核图、首读和领会。每间先查原物 3 小时。二阶起投这段日忆，首读省半小时。五阶起，原地线索 2 点以外每缺 1 点先核图 4 小时。若核图间跨过卯时，另用 3 小时再观一次。已开读的旧回忆受保护。每本再用 3 小时领会。只用本屋的东西，途中不插别的活。")
    add("下面的时长用游戏小时。总工时已含首读与补看，折日按每 24 小时折一日。若每扇小门和界门请到的帮手都另付一次 3 元，得到最右栏的请人预算。当天连开、自己补分和熟人代邀都能省下这笔钱。它不含见证、探险、吃喝等支出，和书案工时分开算。")
    add("再用完全相同的开屋次序走一遍。遇到五阶以上的书，若之前学过相合技艺，就投最近学过的一门一级技艺，每次少核一道图，首读再减半小时。按新时刻另算换日补看。图录的「逐门行程」里标出能借用的具体技艺。")
    tab("结局 首读时 补看次数 自学总时 折日 借技次数 借技后总时 逐门请人",[
        [t["name"],f'{c["read"]:g}',c["repeat"],f'{c["hours"]:g}',f'{c["hours"]/24:.1f}',
         c["assists"],f'{c["quick"]:g}',str(c["fee"])+" 元"]
        for t in d["travel"] for c in [t["cost"]]])
    add("已有高阶同相技艺时，把空位留给那张牌。八阶书若只有原物，需要另做四道笔记，用 16 小时。带上相合的 4 点技艺便省去四道，再省半小时首读。若连开三扇门都想找同一个人，先凑齐三套用物，当天一起开。按同一人 3 元算，省下的 6 元够在酒馆恢复两张牌。")
    add("这笔账单独量出一项玩法的负担。没有加入在山居读日志、搜寻、制物、委托、等信及终局试验的时间，不能用折日数推算通关日期。")
    add("## 三处最需要实测")
    add("1. 需要两段日忆的早期配法，材料够而人可能等到过夜。记录玩家是看不懂增强、找不到柜子，还是时间真不够。\n2. 晚期会不会只请顾文素。若同一位帮手连续承担三代以上的大多数开门，先改善冷门工位和早期取材，再调总门槛。\n3. 人仙四验要多跑几处。记下回访时出现新证据的次数，删掉只有搬运而无变化的往返。")
    add("核算器只在自学工时表中处理原物日忆过期。整局的钱包、计时、其他卡牌过期、剧情演出和操作仍需实测。开门核算允许反复备料、回读、等卯时和按规则请人。改表后在仓库中运行 `python 策划/十六相性/编目.py` 重建本页和离线图录。加 `--check` 只检查，不写入。")
    return "\n".join(lines)

def prose(src,keymap):
    """仅处理设计稿使用的 Markdown 子集，生成不依赖网络的阅读页。"""
    def fmt(line):
        def link(m):
            name,path=m.groups()
            source,_,anchor=path.partition("#")
            file=source.split("/")[-1]
            room=re.match(r"^([A-M])-",file)
            if room:
                dest="map/"+room[1]+"01"
            elif file=="全堡图录.html":
                dest=anchor or "map/A01"
            elif file=="十六相性.png":
                dest="aspect/识"
            elif file in keymap:
                dest="read/"+keymap[file]
            else:
                return name
            return f'<a href="#{dest}">{name}</a>'
        line=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',link,html.escape(line))
        line=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',line)
        line=re.sub(r'`([^`]+)`',r'<code>\1</code>',line)
        return line
    markup=[]
    table_on=False
    for line in src.splitlines()+[""]:
        if line.startswith("|"):
            cells=line.strip("|").split("|")
            if all(re.fullmatch(r"\s*:?-+:?\s*",cell) for cell in cells):
                continue
            celltag="td" if table_on else "th"
            if not table_on:
                markup.append('<div class="scroll"><table>')
            table_on=True
            markup.append("<tr>"+"".join(f"<{celltag}>{fmt(x.strip())}</{celltag}>" for x in cells)+"</tr>")
        else:
            if table_on:
                markup.append("</table></div>")
                table_on=False
            h=re.match(r"^(#+) (.*)",line)
            if h:
                n=len(h.group(1))
                markup.append(f"<h{n}>"+fmt(h.group(2))+f"</h{n}>")
            elif line:
                markup.append("<p>"+fmt(line)+"</p>")
    return "".join(markup)

def playbook(d):
    """试玩版和图录共用房录，排除解法推演、终章剧透和长篇排版。"""
    keys="aspects art branches levels gates land basic sites people jobs side wild clock events skills lessons mems items recipes cases relics docs".split()
    book={key:d[key] for key in keys}
    book["rooms"]={code:{k:v for k,v in row.items() if k not in ("proof","altproof")}
                   for code,row in d["rooms"].items()}
    return "// 由 策划/十六相性/编目.py 从策划表生成。请修改源表后重新编目。\nconst Archive="+json.dumps(
        book,ensure_ascii=False,indent=1,separators=(",",":"))+";\n"

def main():
    parser=argparse.ArgumentParser(description="房录校验及设计图录生成")
    parser.add_argument("--check",action="store_true",help="只读核对图录与表格是否同步")
    parser.add_argument("--data",type=Path,help="可选 JSON 导出目录")
    args=parser.parse_args()
    check(not(args.data and args.check),"--check 不写文件，请去掉 --data")
    d=content()
    play=playbook(d)
    d["routes"]=route_table()
    d["log"]=proof(d)
    extras(d)
    finale(d)
    itinerary(d)
    study_and_fees(d)
    audit=report(d)
    sources=[root/"长生楼游戏策划案-v0.4.md"]+[here/(s+".md") for s in
        ["故事与通关","山下与日课","数值与智慧树","日用谱","四十三案","核算记录","案头簿","物证与行路","古樟开枝","终章推演"]]
    keys={path.name:str(i) for i,path in enumerate(sources)}
    d["pages"]=[prose(audit if i==6 else read(p),keys) for i,p in enumerate(sources)]
    raw=json.dumps(d,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
    tpl=read(here/"图录模板.htm")
    for token,file in (("{{CLOSING_STYLE}}","终章预演.css"),("{{CLOSING_JS}}","终章预演.js")):
        check(tpl.count(token)==1,"终章脚本位置 "+file)
        tpl=tpl.replace(token,read(here/file))
    check(tpl.count("{{DATA}}")==1,"模板数据位置")
    outputs={"核算记录.md":audit,"全堡图录.html":tpl.replace("{{DATA}}",raw),"../../万寿堡切面/十六相簿.js":play}
    for dest,text in outputs.items():
        path=here/dest
        if args.check:
            check(path.exists() and read(path)==text,dest+" 已过期，请重新生成")
        else:
            path.write_text(text,encoding="utf-8",newline="\n")
    if args.data:
        args.data.mkdir(parents=True,exist_ok=True)
        (args.data/"全堡数据.json").write_text(json.dumps({k:v for k,v in d.items()
                if k not in ["art","pages"]},ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"通过 · {len(d['rooms'])} 屋 / {len(d['edges'])} 条通路 / {len(d['docs'])} 件文献 / {len(d['items'])} 条物件 / {len(d['recipes'])} 方 / {len(d['skills'])} 门技艺 / {len(d['trials'])} 道终局判定，{len(d['variants'])} 种换法 / {len(d['travel'])} 结局，{len(d['travel'])+len(d['otherTrips'])} 条行程")
if __name__=="__main__":
    main()
