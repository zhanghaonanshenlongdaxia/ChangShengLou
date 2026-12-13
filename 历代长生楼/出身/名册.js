// 新增角色时，在数组末尾追加一条。字段和可用条件见《增补角色》。
window.roster = [
 {id:'lin', name:'林秋', trade:'照相学徒', age:23, sign:'识', gift:'照相机', bag:['二灶底片','外婆的饭票'], start:'song', memory:'窗影',
  intro:'外婆的信晚到了十七年。信里只有一张饭票，背后写着，来接我下班。底片上那扇取饭口，如今只剩一面墙。', 
  acts:[{at:'song',label:'印出旧照背面的双禽章',needs:['open:song'],give:'带印旧照'},{at:'kitchen',label:'把旧照与墙上的油印重合',needs:['item:带印旧照','memory:窗影'],give:'外婆的回执',effect:'hatch'}],
  end:{title:'接她下班',at:'kitchen',needs:['item:外婆的回执','open:ming','open:han'],action:'把相机交给外婆，请她给你拍一张长大后的照片',text:'相纸上，你终于比灶台高了。外婆脱下袖套，问你回家的车票买好了没有。'}},
 {id:'lu', name:'鲁青山', trade:'修祠木匠', age:41, sign:'巧', gift:'旧曲尺', bag:['拆楼契','师父的墨线'], start:'ming', memory:'松脂香',
  intro:'拆楼契上多了一层。师父失踪前留下半截墨线，线头一直通到木样里。你得先拆掉模型里多出的楼，才敢碰真梁。', 
  acts:[{at:'ming',label:'在缩样上找出第十三根梁',needs:['open:ming','rank:ming:2'],give:'多余的梁'},{at:'song',label:'把拆楼契拓在梁底',needs:['item:多余的梁','open:song'],give:'反写的营造图'}],
  end:{title:'拆楼留屋',at:'ming',needs:['item:反写的营造图','open:han','memory:松脂香'],action:'按反图抽走模型上的暗榫',text:'山里传来一声木响。多出来的那层楼落成一地刨花。师父正蹲在门槛上，低头解鞋带。'}},
 {id:'qiu', name:'邱喜莲', trade:'吹鼓手', age:35, sign:'听', gift:'铜哨', bag:['半本工尺谱','红穗'], start:'han', memory:'碗沿三响',
  intro:'师姐出殡那日，棺里有人替你把曲尾吹完了。昨夜山上又传来同一支调子，少的那一拍，正好够一个人吸气。', 
  acts:[{at:'han',label:'听空钩下的回声，写出休止',needs:['puzzle:han','memory:碗沿三响'],give:'空拍'},{at:'song',label:'把空拍印回曲谱',needs:['item:空拍','open:song'],give:'双人谱'}],
  end:{title:'留一口气',at:'han',needs:['item:双人谱','open:han','open:ming','memory:井底余音'],action:'在末拍放下铜哨，等另一人接句',text:'你第一次听见曲子的后半截。师姐唱完，笑着说，这回你懂得给别人留地方了。'}},
 {id:'he', name:'何满仓', trade:'掌勺人', age:52, sign:'和', gift:'长柄饭勺', bag:['旧祭簿','米票'], start:'kitchen', memory:'饭香',
  intro:'师兄寄来一本祭簿，上头竟是全村活人的名字。你这一栏底下，还留着一个等你签收的空碗。', 
  acts:[{at:'kitchen',label:'抄下仍在冒热气的三户名字',needs:['memory:饭香'],give:'晚饭名单'},{at:'han',label:'依钟声次序，把名字从祭簿上划去',needs:['open:han','item:晚饭名单'],give:'请客帖'}],
  end:{title:'开席',at:'kitchen',needs:['item:请客帖','open:song','open:ming','memory:碗沿三响','food','tea'],action:'撤下供桌，摆饭，斟茶，把供品分给活人',text:'第一位客人拎着两把凳子来。往后长生楼年年开席，桌边总有个位置留给赶夜路的人。'}}
]
