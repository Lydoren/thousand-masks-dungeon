'use strict';
const GROUND=278, TOWN=3, VAULT=4;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const nudge=(x,to,v)=>x+clamp(to-x,-v,v);
const places=['水车坊','青瓷窑','织锦坊','百工镇','藏影窟'];
const maps=['wood','kiln','silk','town','cave'];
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
const lessons=[
  ['水车转动，河灯顺着水渠漂到你脚边。','阿禾照你的样子，给小船也做了一副木榫。'],
  ['小陶把第一只茶盏送到茶铺。','“这回火候正好，等师傅来尝头一口！”'],
  ['阿锦照着半幅锦样，接出了整条河。','“明年过节，让我来织屋檐下的彩旗吧。”']
];
const key='masks.pixel.journey.1';
const blank=()=>({items:[],fixed:[],memo:[],taught:[],boss:[],perfect:[],lights:[],seen:[3],mask:-1,zone:TOWN,x:710,y:GROUND,finished:false});
function loadJourney(){
  try {
    const d=JSON.parse(localStorage.getItem(key));
    if(d&&Number.isInteger(d.zone)&&places[d.zone]&&Array.isArray(d.fixed))return {...blank(),...d};
  }catch{}
  return blank();
}
function locationData(z,d){
  const list=[],platforms=[],spawns=[];
  function add(type,x,stage=z,y=GROUND,extra={}){list.push({type,x,stage,y,...extra});}
  function plank(left,right,y){platforms.push({left,right,y});}
  function gate(x,to,tx,y=GROUND){add('gate',x,to,y,{tx});}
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
  constructor(){
    this.data=loadJourney();
    this.ai=new MirrorMind();this.kite=new KiteMind();
    this.t=0; this.fx=[]; this.combo=0;
    this.pending={};this.visit(this.data.zone,this.data.x,true,this.data.y);
  }
  save(){
    this.data.zone=this.z;
    this.data.x=Math.round(this.p.x);this.data.y=Math.round(this.p.y);
    try{localStorage.setItem(key,JSON.stringify(this.data));}catch{}
  }
  visit(zone,x,entry=false,y=GROUND) {
    const d=this.data;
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
    this.lift=Math.max(0,177-this.p.y);
    this.max=100+d.memo.length*8+(d.boss.length+d.taught.length)*10;
    this.hp=entry||zone>=TOWN?this.max:Math.min(this.max,this.hp+20);
    this.camera=clamp(this.p.x-309,0,this.area.width-640);
    this.fx=[];this.pending={};this.shake=0;this.combo=0;this.fade=.34;
    this.tip='';this.tipTime=0;this.echoTime=0;this.time=0;
    this.near=this.closest();
    this.save();
    sound.scene(maps[zone]&&zone<TOWN?maps[zone]:zone===TOWN?'title':'silk');
    if(!entry)sound.play('pick');
  }
  toast(msg,duration=2.6){this.tip=msg;this.tipTime=duration;}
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
      if(it.type==='student'&&!d.taught.includes(s))list.push([it,d.memo.includes(s)?4:1.2]);
      if(it.type==='npc'&&here===TOWN&&d.fixed.length===3&&!d.finished)list.push([it,4]);
    }
    const asked=this.guide?.asked||[];
    const remaining=list.filter(([it])=>!asked.includes(it));
    if(asked.length&&!remaining.length){this.guide=null;this.toast('纸鸢已收回',1.25);return;}
    const target=this.kite.choose(remaining,this.p.x);
    if(!target){this.toast('这里已走遍啦，打开舆图去别处看看');return;}
    this.guide={target,x:this.p.x,y:this.p.y-60,left:24,asked:asked.concat(target)};
    this.tipTime=0;sound.play('pick');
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
      case 'student':return this.data.memo.includes(z)&&!this.data.taught.includes(z)?'教'+apprentices[z]+['合榫','烧瓷','织锦'][z]:apprentices[z];
      case 'npc':return z===3&&this.data.fixed.length===3&&this.z===3?'与小满看灯':keepers[z];
      case 'part':return '拾取'+goods[z];
      case 'shop':return this.opened(it)?skills[z]+' · 换面':this.z===3?'查看工坊':['修水车','烧青瓷','织新锦'][z];
      case 'chest':return this.opened(it)?'重读手记':'旧匣';
    }
  }
  interact(){
    const it=this.closest(),d=this.data;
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
      if(this.opened(it)) {
        d.mask=z;this.save();this.toast('换上面具 · '+skills[z]+'　'+['锁住身边守卫','凝釉抵挡一次伤害','放出交错的锦线'][z]);
      } else if(this.z===TOWN)this.toast('前往'+places[z]+'，找回'+goods[z]);
      else if(!d.items.includes(z))this.toast('缺少'+goods[z]+' · '+['西边河边的木台','东侧石台上方','东边最高的织架'][z],4);
      else return {type:'craft',stage:z};
    } else if(it.type==='student'){
      const knows=d.taught.includes(z);
      if(!d.memo.includes(z))return {type:'talk',author:apprentices[z],stage:3,lines:[
        '我也想学'+['做木榫','烧青瓷','织新锦'][z]+'，可师傅的手记找不着了。',
        '听说'+places[z]+'的高台上有个旧匣，你见过吗？'
      ]};
      if(!knows){
        d.taught.push(z);this.max+=10;this.hp=this.max;this.save();
        this.burst(it.x,it.y-32,accents[z],24);sound.play('win');
        this.toast('手艺有传人 · 体力上限 +10');
      }
      return {type:'talk',author:apprentices[z]+' · 薪火相传 '+d.taught.length+'/3',stage:3,lines:lessons[z]};
    } else if(it.type==='npc'){
      if(this.z===TOWN&&d.fixed.length===3){d.finished=true;this.save();return {type:'final'};}
      const hints=['水车又转起来了，阿禾也来学接榫了。','新一窑的茶碗，留给学徒落款。','看，镇上孩子穿的是我们织的新锦。'];
      let lines=this.z===VAULT?['头顶的狐面下藏着匠人留下的旧匣。','从右边三道门，能回到修好的工坊。']:
        this.z===TOWN?['我叫小满。想去哪里，尽管挑！','东边屋顶有座古门。三坊亮灯后回来找我。']:
        d.fixed.includes(z)?[hints[z],'去高台上的古门看看，那里能通到藏影窟。']:
        d.items.includes(z)?['找到'+goods[z]+'了！去工坊试试手吧。','发光的地方就能动手。']:crafts[z];
      return {type:'talk',author:keepers[z],lines,stage:z};
    }
  }
  complete(perfect){
    const d=this.data,z=this.z;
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
      const damage=skill?(mask===2?72:mask===0?50:37):[15,21,32][p.seq];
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
    this.t+=dt;this.time+=dt;this.fly(dt);
    for(const k of ['fade','tipTime','echoTime','chainTime'])this[k]=Math.max(0,(this[k]||0)-dt);
    this.shake=Math.max(0,this.shake-39*dt);
    this.drive(dt,input);
    const height=Math.max(0,185-this.p.y);
    this.lift+=(height-this.lift)*(1-Math.exp(-12*dt));
    for(const m of this.mobs)this.enemy(m,dt);
    this.mobs=this.mobs.filter(m=>m.hp>0||m.dead>0);
    for(const f of this.fx) {
      f.t-=dt;
      if(f.kind==='spark'){f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy+=390*dt;}
    }
    this.fx=this.fx.filter(f=>f.t>0);
    this.near=this.closest();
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
