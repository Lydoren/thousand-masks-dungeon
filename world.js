'use strict';
const GROUND=278, TOWN=3, VAULT=4, RIVER=5, RUINS=6;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const nudge=(x,to,v)=>x+clamp(to-x,-v,v);
const places=['水车坊','青瓷窑','织锦坊','百工镇','藏影窟','月桥渡','百工秘境'];
const maps=['wood','kiln','silk','town','cave','river','shrine'];
const skills=['榫卯锁','青瓷甲','经纬阵'];
const goods=['轮轴榫头','青釉石','彩丝梭'];
const keepers=['木伯','陶师傅','织娘','小满'];
const beasts=['镇坊木魁','赤焰窑灵','无相织主'];
const accents=['#86ffe2','#ff9f51','#ffa8ef','#ffcf66','#aab6ff'];
const crafts=[
  ['木头咬住木头，水车才能转。','东边石台落了个榫头，替我捎来吧。'],
  ['火候差一分，这一窑都要重来。','去东边的高台取青釉石，再来试试手。'],
  ['织锦要一上一下，才压得住花。','我的梭子落在东边最高的织架上了。']
];
const legends=[
  ['一枚旧榫','榫头凸出，卯眼凹进。','水车的轮子就靠它们相扣。'],
  ['试釉残片','这一片是师傅留的火候记号。','釉色深浅，跟釉料和窑火都有关系。'],
  ['半幅锦样','经线绷在机上，纬线来回穿梭。','织娘把河面上的月光也织进去了。'],
  ['一张学徒贴','水车、窑火、织机，先学哪一样都好。','工坊的烟火，要靠愿意学的人接下去。'],
  ['狐面底款','翻过面具，背面刻着十几个名字。','原来每个接手的学徒，都成了师傅。']
];
const apprentices=['阿禾','小陶','阿锦'];
const heirlooms=['fish','letter','spindle'];
const heirNames=['木游鱼','徒弟的信','一柄旧梭'];
const canDemonstrate=(d,z)=>d.memo.includes(z)||d.ruins?.chests.includes(heirlooms[z]);
const lessons=[
  ['水车转动，河灯顺着水渠漂到你脚边。','阿禾照你的样子，给小船也做了一副木榫。'],
  ['小陶把第一只茶盏送到茶铺。','“这回火候正好，等师傅来尝头一口！”'],
  ['阿锦照着半幅锦样，接出了整条河。','“明年过节，让我来织屋檐下的彩旗吧。”']
];
const key='masks.pixel.journey.1';
const blank=()=>({items:[],fixed:[],memo:[],taught:[],boss:[],perfect:[],lights:[],seen:[RUINS],mask:-1,zone:RUINS,x:180,y:816,finished:false,
  glow:[0,0,0,0,0],times:[0,0,0,0,0],made:[0,0,0],trinkets:[],cat:false,lotus:[],bells:0,voyages:0,record:0,letter:false});
function loadJourney(saveKey){
  try {
    const d=JSON.parse(localStorage.getItem(saveKey));
    if(d&&Number.isInteger(d.zone)&&places[d.zone]&&Array.isArray(d.fixed)){
      if(!d.made)d.made=[0,1,2].map(i=>Number(d.fixed.includes(i)));
      return {...blank(),...d};
    }
  }catch{}
  return blank();
}
function locationData(z,d){
  const list=[],platforms=[],spawns=[];
  function add(type,x,stage=z,y=GROUND,extra={}){list.push({type,x,stage,y,...extra});}
  function plank(left,right,y){platforms.push({left,right,y});}
  function gate(x,to,tx,y=GROUND){add('gate',x,to,y,{tx});}
  if(z===RUINS)return {width:2832,list,platforms,spawns};
  if(z===RIVER)return {width:2520,list,platforms,spawns};
  if(z===TOWN){
    gate(480,0,216);gate(862,1,214);gate(1214,2,222);
    add('npc',647,3);add('lamp',754);add('lamp',1133);
    for(const s of d.fixed)add('student',[185,1074,1367][s],s);
    add('shop',282,0);add('shop',1000,1);add('shop',1440,2);
    plank(45,215,187);plank(235,350,223);add('chest',112,3,187);
    plank(1315,1450,202);plank(1500,1636,153);gate(1571,4,196,153);
    return {width:1680,list,platforms,spawns};
  }
  if(z===VAULT){
    gate(91,3,1410);add('npc',368,3);add('lamp',620);
    plank(480,620,208);plank(683,855,145);plank(928,1041,211);
    add('chest',775,4,145);
    [0,1,2].forEach((s,i)=>gate(1125+i*180,s,[1310,610,960][i]));
    return {width:1584,list,platforms,spawns};
  }
  gate(84,3,[486,854,1208][z]);
  add('npc',327);
  add('lamp',415);
  const craftX=[1220,508,815][z];
  add('shop',craftX);
  if(z===0){
    plank(542,843,205);plank(929,1070,148);
    add('part',717,z,205);add('chest',1010,z,148);
    plank(1384,1552,201);gate(1480,4,1114,201);
  }else if(z===1){
    plank(676,817,193);plank(861,1038,138);
    add('chest',957,z,138);
    plank(1180,1465,200);add('part',1372,z,200);
    plank(1510,1636,144);gate(1577,4,1280,144);
  }else {
    plank(464,651,199);add('chest',553,z,199);
    plank(967,1100,199);gate(1036,4,1465,199);
    plank(1220,1365,208);plank(1420,1632,142);add('part',1518,z,142);
  }
  // The far door joins the workshops into a ring. Even the guardian can be bypassed.
  gate(2190,(z+1)%3,189);
  plank(1710,1850,192);plank(1920,2015,163);
  add('lamp',2085);
  spawns.push([z===0?614:775,false],[z===2?1410:1114,false],[1880,true]);
  return {width:2280,list,platforms,spawns};
}
class Journey {
  constructor(slot=1){
    this.slot=slot;
    this.saveKey=slot===1?key:'masks.pixel.journey.2';
    this.data=loadJourney(this.saveKey);
    this.ai=new MirrorMind();this.kite=new KiteMind();
    this.t=0; this.fx=[]; this.combo=0;
    this.pending={};this.visit(this.data.zone,this.data.x,true,this.data.y);
  }
  save(){
    if(this.ruins)this.ruins.checkpoint();
    this.data.zone=this.z;
    this.data.x=Math.round(this.p.x);this.data.y=Math.round(this.p.y);
    try{
      localStorage.setItem(this.saveKey,JSON.stringify(this.data));
      localStorage.setItem('masks.pixel.slot',String(this.slot));this.saved=true;
    }catch{this.saved=false;}
  }
  visit(zone,x,entry=false,y=GROUND) {
    const d=this.data;
    if(this.ruins)this.ruins.checkpoint();
    this.ruins=null;
    this.z=zone; this.area=locationData(zone,d);this.guide=null;
    if(!d.seen.includes(zone))d.seen.push(zone);
    this.mobs=this.area.spawns.filter(([,boss])=>!boss||!d.boss.includes(zone)).map(([here,boss],id)=>{
      const max=boss?400:76;
      return {id,stage:zone,x:here,origin:here,y:GROUND,vx:0,vy:0,face:-1,boss,hp:max,max,action:'idle',phase:0,
        delay:.6,queue:[],turn:0,wind:null,hit:0,dead:0,run:0,lock:0,show:0};
    });
    this.p={x:clamp(x,32,this.area.width-32),y:GROUND,face:1,vx:0,vy:0,action:'idle',phase:0,walk:0,
      seq:0,timer:0,cd:0,inv:.55,flinch:0,chain:0,grounded:true,coyote:.1,dash:0,extra:1,drop:0,shield:0,hit:false};
    const perch=this.area.platforms.find(a=>a.left-6<=x&&a.right+6>=x&&y<=a.y);
    if(perch)this.p.y=perch.y;
    if(zone===RIVER)this.p.y=y;
    this.lift=Math.max(0,177-this.p.y);
    this.max=100+d.memo.length*8+(d.boss.length+d.taught.length)*10;
    this.hp=entry||zone>=TOWN?this.max:Math.min(this.max,this.hp+20);
    this.camera=clamp(this.p.x-309,0,this.area.width-640);
    this.fx=[];this.pending={};this.shake=0;this.combo=0;this.fade=.34;
    this.tip='';this.tipTime=0;this.echoTime=0;this.time=0;
    this.saying=null;this.hover=null;this.aim=null;this.fire=0;this.thrill=0;this.counter=0;
    this.streets=new Streets(this);
    this.roofs=zone>=RIVER?null:new Roofs(this);
    this.river=zone===RIVER?new NightRiver(this):null;
    if(zone===RUINS)this.ruins=new Expedition(this);
    this.near=this.closest();
    this.save();
    sound.scene(zone===TOWN?'title':this.ruins?.score()||maps[zone]);
    if(!entry)sound.play('pick');
  }
  toast(msg,duration=2.6){this.tip=msg;this.tipTime=duration;}
  changeMask(){
    const d=this.data;
    if(!d.fixed.length){this.toast('修好一座工坊，就能换上它的面具');return;}
    const i=(d.fixed.indexOf(d.mask)+1)%d.fixed.length;
    d.mask=d.fixed[i];this.save();this.burst(this.p.x,this.p.y-60,accents[d.mask],10);
    this.toast(skills[d.mask]+' · '+['定住木俑','抵挡一次攻击','远距离织出锦阵'][d.mask]);
    sound.play('switch');
  }
  askKite(){
    const d=this.data,list=[];
    for(const it of this.area.list){
      const s=it.stage,here=this.z;
      if(it.type==='part'&&!d.items.includes(s))list.push([it,3]);
      if(it.type==='shop'&&d.items.includes(s)&&!this.opened(it)&&here<3)list.push([it,6]);
      if(it.type==='chest'&&!this.opened(it))list.push([it,2.3]);
      if(it.type==='gate'&&this.opened(it)) {
        if(!d.seen.includes(s))list.push([it,s===VAULT?2.5:2]);
        else if(s<3&&!d.fixed.includes(s))list.push([it,1.6]);
        else if(s===TOWN&&here!==TOWN)list.push([it,d.fixed.length===3?2.4:1]);
      }
      if(it.type==='npc'&&here===VAULT&&d.bells<3)list.push([it,2]);
      if(it.type==='student'&&!d.taught.includes(s))list.push([it,canDemonstrate(d,s)?4:1.2]);
      if(it.type==='npc'&&here===TOWN&&d.fixed.length===3&&!d.finished)list.push([it,4]);
    }
    const asked=this.guide?.asked||[];
    const remaining=list.filter(([it])=>!asked.includes(it));
    if(asked.length&&!remaining.length){this.guide=null;this.toast('纸鸢已收回',1.25);return;}
    const target=this.kite.choose(remaining,this.p.x);
    if(!target){this.toast('这里已走遍啦，打开舆图去别处看看');return;}
    this.guide={target,x:this.p.x,y:this.p.y-60,left:24,asked:asked.concat(target)};
    this.tipTime=0;sound.play('kite');
  }
  fly(dt){
    const guide=this.guide;
    if(!guide)return;
    if((guide.left-=dt)<0){this.guide=null;return;}
    const it=guide.target,p=this.p;
    const x=p.x+clamp(it.x-p.x,-157,157),y=Math.max(84-this.lift,Math.min(p.y-67,it.y-69));
    const k=1-Math.exp(-dt*6);
    guide.x+=(x-guide.x)*k;guide.y+=(y-guide.y)*k;
  }
  closest(){
    const p=this.p;
    let choice=null,min=69;
    for(const it of this.area.list) {
      if(it.type==='lamp'||(it.type==='part'&&this.data.items.includes(it.stage)))continue;
      const gap=Math.hypot(it.x-p.x,(it.y-p.y)*1.42);
      if(gap<min){min=gap;choice=it;}
    }
    return choice;
  }
  opened(it) {
    if(it.type==='gate'&&(it.stage===VAULT||this.z===VAULT&&it.stage<3))return this.data.fixed.includes(this.z===VAULT?it.stage:this.z)||this.z===TOWN;
    if(it.type==='shop')return this.data.fixed.includes(it.stage);
    if(it.type==='chest')return this.data.memo.includes(it.stage);
    return true;
  }
  caption(it){
    const z=it.stage;
    switch(it.type) {
      case 'gate':return this.opened(it)?places[z]:'封闭的密道';
      case 'student':return canDemonstrate(this.data,z)&&!this.data.taught.includes(z)?'教'+apprentices[z]+['合榫','烧瓷','织锦'][z]:apprentices[z];
      case 'npc':return this.z===VAULT?'敲响编钟':z===3&&this.data.fixed.length===3&&this.z===3?'与小满看灯':keepers[z];
      case 'part':return '拾取'+goods[z];
      case 'shop':return this.opened(it)?this.z===TOWN?skills[z]+' · 换面':['再合一榫','再烧一窑','再织一匹'][z]:this.z===3?'查看工坊':['修水车','烧青瓷','织新锦'][z];
      case 'chest':return this.opened(it)?'重读手记':'旧匣';
    }
  }
  interact(target){
    this.aim=null;this.hover=null;
    const it=target||this.closest(),d=this.data;
    if(!it){this.toast('走近灯下的人或物，再按交互',1.5);return;}
    const z=it.stage;
    if(it.type!=='gate'||this.opened(it))this.kite.learn(it.type);
    if(this.guide?.target===it)this.guide=null;
    sound.play('click');
    if(it.type==='gate'){
      if(this.opened(it))this.visit(z,it.tx);
      else this.toast('修好'+places[this.z===VAULT?z:this.z]+'，这条近路就通了');
    } else if(it.type==='part'){
      d.items.push(z);this.save();
      this.burst(it.x,it.y-20,accents[z],16);
      this.toast('拾得'+goods[z]+'  ·  '+['向右找水车','回左边的窑炉','回左边的织机'][z]);
      sound.play('pick');
    } else if(it.type==='chest'){
      if(!this.opened(it)){d.memo.push(z);this.max+=8;this.hp=Math.min(this.max,this.hp+8);this.save();sound.play('pick');}
      return {type:'talk',author:legends[z][0]+' · 手记 '+d.memo.length+'/5',lines:legends[z].slice(1),stage:z};
    } else if(it.type==='shop') {
      if(this.opened(it)&&this.z<3)return {type:'craft',stage:z};
      if(this.opened(it)) {
        d.mask=z;this.save();this.toast('换上面具 · '+skills[z]+'　'+['锁住身边守卫','凝釉抵挡一次伤害','放出交错的锦线'][z]);
      } else if(this.z===TOWN)return {type:'talk',author:keepers[z],stage:z,
        lines:[['旧水车再转一圈，河灯就能漂回镇上。','有人把没烧完的盏，留在了冷窑里。','阿锦想给小满做面风帆，机上还差一梭。'][z],crafts[z][1]],
        choices:[['去'+places[z],z],['再看看','back']]};
      else if(!d.items.includes(z))this.toast('缺少'+goods[z]+' · '+['西边河边的木台','东侧石台上方','东边最高的织架'][z],4);
      else return {type:'craft',stage:z};
    } else if(it.type==='student'){
      const knows=d.taught.includes(z);
      if(!canDemonstrate(d,z))return {type:'talk',author:apprentices[z],stage:3,choices:[['去找手记',z],['稍后再来','back']],lines:[
        '我也想学'+['做木榫','烧青瓷','织新锦'][z]+'，可师傅的手记找不着了。',
        '听说'+places[z]+'的高台上有个旧匣，你见过吗？'
      ]};
      if(!knows)return {type:'talk',stage:3,author:apprentices[z],student:z,at:it.x,
        lines:[['木榫总是松，船放进水里就散了。','上回火候没掌准，我这回能试着烧一只盏吗？','这半幅锦里，是不是藏着咱们的月桥？'][z],
          d.ruins?.chests.includes(heirlooms[z])?'你在地宫找到了'+heirNames[z]+'！能教教我吗？':'你带了师傅的手记！能教教我吗？'],
        choices:[[['示范合榫','示范控火','示范引梭'][z],'teach'],['等一会儿','back']]};
      return {type:'talk',author:apprentices[z]+' · 薪火相传 '+d.taught.length+'/3',stage:3,lines:lessons[z]};
    } else if(it.type==='npc'){
      if(this.z===TOWN){
        const all=d.fixed.length===3;
        const msg=d.lotus.length===9&&!d.letter?['是外公的字！「小满，轮到你把灯传给别人了。」','明晚，我带阿禾他们一起做灯。']:
          all?[d.taught.length===3?'师傅们坐下喝茶了，今晚学徒们来点灯。':'你听，水车、窑火、织机，全响起来了！','一起去桥上看看吧。']:
          d.lotus.length>=3?['这纸条上的字，我在外公留下的船桨上见过。','水上还有灯。我们再去找找看？']:
          ['我是小满。外公做的九盏灯，都被雨冲散了。','要一起去捞灯吗？你也可以先去逛逛三座工坊。'];
        return {type:'talk',author:'小满',stage:3,lines:msg,letter:d.lotus.length===9,
          choices:[all?['去看万家灯火','final']:['登船寻灯',RIVER],
            d.bells>=3?['一起放烟花','fire']:all?['再去泛舟',RIVER]:['先逛逛','back']]};
      }
      if(this.z===VAULT)return {type:'talk',author:'小满',stage:3,
        lines:['这排钟以前是开市的信号，敲响它，镇上就开灯会。','跟着我敲三回，听不清就看光。'],
        choices:[['我来试试','chimes'],['四处看看','back']]};
      const hints=['新做的榫头把船板咬紧了，擦碰礁石也不怕。','让灯盏映着釉色，远远就能接到河灯。','新帆已经挂好了，撑船时能更快再加速。'];
      const fixed=d.fixed.includes(z),found=d.items.includes(z);
      return {type:'talk',author:keepers[z],stage:z,
        lines:fixed?[hints[z],d.taught.includes(z)?apprentices[z]+'自己就能开工了。':(canDemonstrate(d,z)?'带着旧物，回镇去找':'找到高台的手记，带给镇上的')+apprentices[z]+'吧。']:
        found?['真的找回'+goods[z]+'了！','趁现在，咱们去试一试。']:crafts[z],
        choices:[[fixed?'去看新花样':found?'去动手':'请带路','lead'],[fixed?'回百工镇':'我自己找',fixed?TOWN:'back']]};
    }
  }
  teach(talk){
    const z=talk.student,d=this.data;
    if(d.taught.includes(z))return;
    d.taught.push(z);this.max+=10;this.hp=this.max;this.save();
    this.burst(talk.at,GROUND-32,accents[z],24);sound.play('win');
    this.toast(d.ruins?.chests.includes('seal')?'匠章上多了一个名字 · '+apprentices[z]+'　体力上限 +10':lessons[z][0]+'  体力上限 +10',4.5);
    this.saying={x:talk.at,until:this.t+5,line:['我的小船能下水了！','第一杯茶，给师傅。','你看，我把桥织上去了！'][z]};
  }
  aimFor(x,y,it=null){
    this.aim={x:clamp(x,25,this.area.width-25),y,it,left:4.2};
  }
  approach(dt,input){
    const a=this.aim,p=this.p;
    if(!a)return input;
    if(input.x||input.jump||input.hit||input.down||(a.left-=dt)<0){
      this.aim=null;return input;
    }
    let tx=a.x;
    if(a.it&&a.y<p.y-115&&!this.data.fixed.includes(2)){
      const base=this.area.platforms.find(b=>b.y>p.y-112&&b.y<p.y-28&&Math.min(Math.abs(b.left-a.x),Math.abs(b.right-a.x))<225);
      if(base)tx=clamp(a.x,base.left+12,base.right-12);
    }
    const dx=tx-p.x;
    if(a.it&&p.grounded&&a.y<p.y-44&&Math.abs(dx)<(tx===a.x?132:34))this.press('jump');
    if(a.it&&this.data.fixed.includes(2)&&!p.grounded&&p.extra&&p.vy>-120&&a.y<p.y-6)this.press('jump');
    if(a.it&&a.y>p.y+45&&Math.abs(dx)<44&&p.grounded)return {...input,down:true};
    const stop=Math.abs(dx)<15;
    if(stop&&!a.it)this.aim=null;
    return {...input,x:stop?0:Math.sign(dx),jump:!!a.it&&a.y<p.y};
  }
  fireworks(s,t){
    for(let h=0;h<9;h++){
      const age=t-h*.42;if(age<0||age>=1.03)continue;
      const x=65+(h*223)%510,y=75+(h*89)%73;
      const k=1-Math.pow(1-age,3);
      s.g.save();s.g.globalAlpha=Math.min(1,(1.03-age)*2);
      for(let i=0;i<40;i++){
        const a=i*Math.PI/20,r=(i%2?39:63)*k;
        s.rect(x+Math.cos(a)*r,y+Math.sin(a)*r*.75+age*age*36,3,3,i%3?accents[h%5]:paper);
      }
      s.g.restore();
    }
  }
  complete(perfect){
    const d=this.data,z=this.z;
    d.made[z]++;
    if(!d.fixed.includes(z))d.fixed.push(z);
    d.mask=z;
    if(perfect&&!d.perfect.includes(z))d.perfect.push(z);
    this.hp=this.max;this.p.cd=0;this.save();
    this.burst(this.p.x,this.p.y-42,accents[z],32);
    this.toast(d.fixed.length===3?'三坊重燃 · 回百工镇找小满看灯':'密道已通 · 也可打开舆图去别处',3.8);
    sound.play('win');
  }
  burst(x,y,c,count=8){
    for(let i=0;i<count;i++){
      const a=i*2.34,r=Math.random()*130+65;
      this.fx.push({kind:'spark',t:.24+Math.random()*.24,x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r-32,c});
    }
  }
  effect(kind,x,y,t,data={}){
    this.fx.push({kind,x,y,t,total:t,...data});
  }
  press(key){this.pending[key]=.16;}
  begin(action,duration){
    const p=this.p;p.action=action;p.duration=duration;p.timer=duration;p.phase=0;p.hit=false;
  }
  strike(type) {
    const p=this.p,d=this.data,mask=d.mask;
    const skill=type==='skill',heavy=p.seq===2;
    let n=0,far=false;
    if(skill) {
      p.cd=4.2-d.perfect.length*.25;
      if(mask===1)p.shield=1;
      this.effect('wave',p.x,p.y-34,.52,{mask});
      sound.play('skill');
    }else this.effect('swipe',p.x,p.y-38,.17,{face:p.face,seq:p.seq});
    for(const m of this.mobs) {
      if(!m.hp)continue;
      const dist=Math.abs(m.x-p.x),ry=Math.abs((m.y-(m.boss?53:33))-(p.y-39));
      if(skill?dist>(mask===2?325:186):((m.x-p.x)*p.face< -23||dist>(m.boss?106:84)||ry>(m.boss?82:65)))continue;
      far ||= dist>107;n++;
      const damage=this.counter>0&&!skill?50:skill?(mask===2?72:mask===0?50:37):[15,21,32][p.seq];
      m.hp=Math.max(0,m.hp-damage);m.hit=.11;m.show=3;
      if(!m.boss) {
        m.action='hurt';m.stun=skill&&mask===0?1.45:.21;m.phase=0;m.wind=null;
        m.vx=(Math.sign(m.x-p.x)||p.face)*(skill&&mask===0?0:heavy?297:61);
        if(!skill&&p.seq===1)m.vy=-284;
        if(m.stun>1)m.lock=m.stun;
      }
      const y=m.y-(m.boss?74:42);
      this.burst(m.x,y,skill?(accents[mask]||'#9effff'):'#ffd861',heavy?16:8);
      this.effect('number',m.x,y-23,.48,{damage});
      this.combo=this.chainTime>0?this.combo+1:1;this.chainTime=1.25;
      if(!m.hp){
        m.dead=.48;m.wind=null;sound.play('death');
        if(m.boss){
          this.kite.learn('boss');this.data.boss.push(this.z);this.max+=10;this.hp=Math.min(this.hp+35,this.max);this.save();
          this.toast(beasts[this.z]+'赠你匠印 · 体力上限 +10');
        }
      }
    }
    if(n) {
      if(!skill)this.counter=0;
      this.ai.learn(type,far?'far':'near');
      this.shake=heavy||skill?3:1;
      sound.play(heavy||skill?'heavy':'hit');
    }
  }
  drive(dt,controls){
    const p=this.p,keys=this.pending;
    for(const k of ['timer','cd','inv','flinch','chain','dash','drop','coyote'])p[k]=Math.max(0,p[k]-dt);
    if(p.grounded){p.coyote=.1;p.extra=this.data.fixed.includes(2)?1:0;}
    if(keys.jump && (p.coyote||p.extra) && p.action!=='dash') {
      if(!p.coyote)p.extra--;
      p.coyote=0;p.grounded=false;p.vy=-463;keys.jump=0;
      this.burst(p.x,p.y,'#d5faff',5);this.begin('jump',.13);
    }
    if(controls.down&&p.grounded&&p.y<GROUND){p.drop=.18;p.grounded=false;p.coyote=0;}
    const free=p.timer===0||['jump','land','fall','run','idle'].includes(p.action);
    if(controls.x&&free)p.face=Math.sign(controls.x);
    if(keys.dash>0&&!p.dash) {
      keys.dash=0;
      if(this.mobs.some(m=>m.wind&&m.action==='wind'&&m.phase>.64&&Math.abs(p.x-m.wind.x)<m.wind.rx)){
        this.counter=1.6;this.thrill=.38;
        this.burst(p.x,p.y-48,'#ffe789',23);sound.play('bell');
      }
      if(controls.x)p.face=Math.sign(controls.x);
      p.dash=.86;p.inv=.29;p.vy=0;
      this.begin('dash',.19);this.ai.learn('dash',this.mobs.some(m=>m.hp&&Math.abs(m.x-p.x)<120)?'near':'far');
      sound.play('dash');
    } else if(keys.skill>0&&!p.cd&&p.action!=='dash'&&(free||p.hit)) {
      keys.skill=0;this.begin('skill',.435);p.inv=.36;
    } else if((controls.hit||keys.strike>0)&&free) {
      keys.strike=0;
      const target=this.mobs.filter(m=>m.hp&&Math.abs(m.x-p.x)<94).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
      if(target&&!controls.x)p.face=Math.sign(target.x-p.x)||p.face;
      p.seq=p.chain?(p.seq+1)%3:0;p.chain=.57;
      this.begin('strike',[.216,.251,.316][p.seq]);
    }
    for(const key in keys) keys[key]=Math.max(0,keys[key]-dt);
    const attacking=p.timer&&(p.action==='strike'||p.action==='skill');
    if(p.timer)p.phase=(1-p.timer/p.duration)*(p.action==='jump'?.57:1);
    if(attacking&&!p.hit&&p.phase>=.34){
      p.hit=true;this.strike(p.action);
    }
    if(p.action==='dash'&&p.timer) {
      p.vx=p.face*(890-590*p.phase);p.vy=0;
      if((p.trail||0)<=0){this.effect('trail',p.x,p.y,.14,{face:p.face});p.trail=.027;}
      p.trail-=dt;
    } else {
      const impulse=attacking&&p.action==='strike'&&p.phase<.38?p.face*128:0;
      const speed=controls.x*(attacking?100:238)+impulse;
      p.vx=nudge(p.vx,speed,dt*(p.grounded?2650:1750));
      if(!p.grounded)p.vy+=dt*(controls.jump&&p.vy<0?955:1250);
    }
    p.x=clamp(p.x+p.vx*dt,25,this.area.width-25);
    const old=p.y;
    p.y+=p.vy*dt;p.grounded=false;
    let floor=GROUND;
    if(!p.drop)for(const a of this.area.platforms){
      if(p.x>=a.left-6&&p.x<=a.right+6&&old<=a.y+.2&&p.y>=a.y&&p.vy>=0)floor=Math.min(floor,a.y);
    }
    if(p.y>=floor&&p.vy>=0) {
      if(p.vy>330&&!p.timer){this.begin('land',.085);this.burst(p.x,floor,'#e8c48a',4);}
      p.y=floor;p.vy=0;p.grounded=true;
    }
    if(!p.timer){
      p.walk=(p.walk+Math.abs(p.vx)*dt/135)%1;
      p.action=!p.grounded?p.vy<0?'jump':'fall':Math.abs(p.vx)>8?'run':'idle';
      p.phase=p.grounded?p.walk:p.vy<0?.57+.43*clamp(1+p.vy/336,0,1):clamp(p.vy/350,0,1);
    }
  }
  plan(m){
    const p=this.p, gap=Math.abs(p.x-m.x);
    let move=this.z===1?'skill':this.z===2?'dash':'strike',echo=false;
    if(m.boss){
      if(!m.queue.length&&(m.turn++%2===0||m.hp<m.max/2)){
        m.queue=this.ai.predict(gap>108?'far':'near').sequence.slice();
        this.echo='照影学招 · '+m.queue.map(a=>({strike:'拳',dash:'闪',skill:'技'})[a]).join(' → ');
        this.echoTime=1.15+m.queue.length*.88;
      }
      if(m.queue.length){move=m.queue.shift();echo=true;}
    }
    m.face=Math.sign(p.x-m.x)||m.face;
    const duration=m.boss?.66:.77;
    const rx=move==='dash'?gap/2+45:move==='skill'?85:m.boss?68:48;
    m.wind={x:move==='dash'?(m.x+p.x)/2:p.x,rx,to:p.x+m.face*24,move,duration,echo};
    m.action='wind';m.phase=0;
    if(m.boss)sound.play('warn');
  }
  enemy(m,dt) {
    const p=this.p;
    for(const k of ['hit','delay','lock','show'])m[k]=Math.max(0,m[k]-dt);
    if(!m.hp){m.action='dead';m.dead-=dt;m.phase=clamp(1-m.dead/.48,0,1);return;}
    m.y=Math.min(GROUND,m.y+m.vy*dt);
    m.vy=m.y<GROUND?m.vy+dt*1160:0;
    m.x=clamp(m.x+m.vx*dt,32,this.area.width-32);m.vx*=Math.exp(-6*dt);
    const gap=Math.abs(p.x-m.x);
    if(m.action==='hurt'){
      m.phase=Math.min(1,m.phase+dt/m.stun);
      if(m.phase>=1)m.action='idle';
    }else if(m.action==='wind'){
      m.phase+=dt/m.wind.duration;
      if(m.phase>=1){m.action='strike';m.phase=0;}
    }else if(m.action==='strike'){
      m.phase+=dt/.34;
      if(m.phase>=.18&&m.wind){
        const w=m.wind;m.wind=null;
        if(w.move==='dash')m.x=clamp(w.to,43,this.area.width-43);
        this.effect('blast',w.x,GROUND,.3,{rx:w.rx,echo:w.echo});
        if(!p.inv&&Math.abs(p.x-w.x)<w.rx&&p.y>GROUND-(w.move==='skill'?72:55)){
          p.inv=.72;
          if(p.shield){p.shield=0;this.toast('瓷甲护身',1);sound.play('pick');}
          else {
            this.hp=Math.max(0,this.hp-(m.boss?17:8));this.shake=4;
            this.burst(p.x,p.y-38,'#ff594a');sound.play('hurt');
            if(!p.timer)this.begin('hurt',.19);
            p.vx=m.face*174;
          }
        }
      }
      if(m.phase>=1){m.action='idle';m.delay=m.queue.length?.08:m.boss?.78:1.2;}
    }else {
      m.face=Math.sign(p.x-m.x)||m.face;
      const chasing=gap<(m.boss?248:199)&&Math.abs(m.origin-p.x)<325;
      const reach=m.boss?131:this.z===1?122:61;
      if(chasing&&gap<reach&&!m.delay&&p.y>GROUND-64)this.plan(m);
      else {
        let dx=chasing?(gap>reach*.71?m.face:0):Math.abs(m.origin-m.x)>5?Math.sign(m.origin-m.x):0;
        if(dx){
          m.face=dx;m.action='run';m.phase=(m.run+dt*1.64)%1;m.run=m.phase;
          m.x+=dx*(m.boss?96:82)*dt;
        }else m.action='idle';
      }
    }
  }
  update(dt,input){
    this.t+=dt;this.time+=dt;
    if(!this.ruins)this.fly(dt);
    for(const k of ['fade','tipTime','echoTime','chainTime'])this[k]=Math.max(0,(this[k]||0)-dt);
    this.shake=Math.max(0,this.shake-39*dt);
    if(!this.ruins)this.streets.step(dt);
    this.fire=Math.max(0,this.fire-dt);this.thrill=Math.max(0,this.thrill-dt);this.counter=Math.max(0,this.counter-dt);
    if(this.ruins)this.ruins.step(dt,input);
    else if(this.river)this.river.step(dt,input);
    else{
    const control=this.approach(dt,input);
    this.roofs.before(dt,control);this.drive(dt,control);this.roofs.after(dt,control);
    const height=Math.max(0,185-this.p.y);
    this.lift+=(height-this.lift)*(1-Math.exp(-12*dt));
    for(const m of this.mobs)this.enemy(m,this.thrill?dt*.22:dt);
    this.mobs=this.mobs.filter(m=>m.hp>0||m.dead>0);
    }
    for(const f of this.fx) {
      f.t-=dt;
      if(f.kind==='spark'){f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy+=390*dt;}
    }
    this.fx=this.fx.filter(f=>f.t>0);
    if(this.river||this.ruins)return;
    const before=this.near;
    this.near=this.closest();
    const it=this.near;
    if(it&&it!==before&&this.time>.8&&this.p.grounded&&['npc','student'].includes(it.type)&&!this.guide&&(!this.saying||this.saying.until<this.t)){
      const z=it.stage,d=this.data;
      const line=it.type==='student'?(d.taught.includes(z)?['河灯又漂来了！','喝碗茶再走吧！','快看那串锦旗。'][z]:'师傅的手记找到了吗？'):
        this.z===TOWN?(d.bells===3?'一起放烟花吧！':d.lotus.length===9?'那封信……是给我的吗？':'要去河上捞灯吗？'):
        this.z===VAULT?'嘘，听听这口钟。':
        d.fixed.includes(z)?['水车转得正好。','来看看这窑新釉。','再织一幅吧。'][z]:
        d.items.includes(z)?'你找到它啦！':['榫头掉哪儿去了？','只差一块青釉石。','梭子还在东边架上。'][z];
      this.saying={line,x:it.x,until:this.t+2.5};
    }
    const desired=clamp(this.p.x-309+this.p.vx*.12,0,this.area.width-640);
    this.camera+=(desired-this.camera)*(1-Math.exp(-8.7*dt));
    if(this.time>.1) {
      for(const it of this.area.list)if(it.type==='lamp'&&Math.abs(it.x-this.p.x)<37&&!this.data.lights.includes(this.z+'-'+it.x)){
        this.data.lights.push(this.z+'-'+it.x);this.hp=this.max;this.burst(it.x,it.y-56,'#ffd566',16);
        this.toast('点灯 · 体力恢复',1.3);this.save();
      }
    }
  }
}
