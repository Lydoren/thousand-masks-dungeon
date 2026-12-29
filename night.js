'use strict';
// The lantern quarter shares the cliff's physics, camera, inventory and clock.
const stageMoves=['跳起','出拳','冲刺'];
const nightArts=['振墨','狮焰','回春','龙吟'];
const shadowPieces=['云翅','金睛','长尾'];
const prizes=[[-1885,371],[-2395,1097],[-527,355]];
const nightPots=[[-2534,647],[-2144,468],[-1807,816],[-1142,483],[-1935,1192],
  [-1554,1076],[-371,816],[-137,523],[349,816],[672,636],[270,1192],[1836,460]];
const handholds=[[-2356,549],[-2115,468],[-1898,371],[-1700,470],[-1400,545],[-762,469],[-522,355],[-123,523],[-1278,995]];
const spawns=[
  ['quill','crow',-2195,816,-2438,-2134],
  ['drum','puppet',-1165,483,-1310,-1147],
  ['fin','fish',-1934,1192,-2050,-1770],
  ['plume','crow',-1530,1192,-1650,-1310],
  ['wick','fish',-344,816,-619,-186],
  ['spring','puppet',-1854,371,-1930,-1822],
  ['watch','puppet',-114,816,-182,-28],
  ['kite','crow',-506,355,-622,-451],
  ['smith','puppet',-2040,1560,-2440,-1740,true,156],
  ['warp','crow',1080,392,899,1234],
  ['douse','fish',1454,1192,1140,1650],
  ['reed','fish',1940,816,1740,2110],
  ['blade','puppet',2430,253,2380,2512,false,106]
];
// Patrols occupy different levels; the roofs and lower roads remain traversable.
for(const [index,[origin,sign,kind]] of [[-2688,-1,'opera'],[-5056,-1,'apsara'],[2832,1,'umbrella'],[5200,1,'tide']].entries()){
  for(const [k,[lo,hi,y,monster]] of [[490,793,816,kind],[1510,1820,816,kind],[1160,1550,1192,index%2?'fish':'puppet'],[350,716,410,index%2?'crow':'apsara']].entries()){
    const a=origin+sign*lo,b=origin+sign*hi;
    spawns.push(['road'+index+k,monster,(a+b)/2,y,Math.min(a,b),Math.max(a,b),k===1]);
  }
}
const nearNight=(p,x,y,w=68,h=48)=>Math.abs(p.x-x)<w&&Math.abs(p.y-y)<h;
class LanternWalk {
  constructor(r){
    this.r=r;this.s=r.d.night;
    this.lion=new LittleLion(r);r.cageHits=0;
    this.boss=new InkDragon(r);
    const roster=spawns.concat(r.wilds.spawns.map(({kind,x,y,left,right,elite},k)=>['wildInk'+k,kind,x,y,left,right,elite]));
    this.flock=new InkFlock(r,roster.filter(a=>!this.s.ink.includes(a[0])).map(([id,kind,x,y,left,right,elite,hp])=>({id,kind,x,y,left,right,elite,hp})));
    this.chain=this.chainLife=this.counter=this.cool=this.guard=this.confetti=this.slow=0;
    this.line=null;this.treat=0;this.dance=0;this.beat=0;
    this.fly=[];this.notes=[];this.spot=null;this.stageSong=0;
    this.actor={x:this.s.show?-1356:-1935,y:816,age:0};
    this.statues=[
      {x:-1935,y:816,name:'cart'},{x:-1420,y:816,name:'light'},{x:-1090,y:816,name:'shadow'},
      {x:-697,y:1192,name:'drum'}
    ];
    this.fish=handholds.map(([x,y])=>({x,y,name:'line'}));
    this.focus();
  }
  reset(){
    this.boss.cancel();this.line=null;this.follow=null;this.slow=0;this.counter=0;this.chainLife=0;this.fly=[];
    this.spot=null;this.notes=[];this.stageSong=0;this.confetti=0;
  }
  guide(){
    const r=this.r,p=r.j.p,d=r.d,n=this.s;
    if(r.lands.side())return false;
    if(r.deep.guide())return true;
    if(p.x>=0)return false;
    const options=[];
    if(!d.lion)options.push([-2340,816,'救出醒狮，靠近墨线按住出击键','lion']);
    if(!n.show)options.push(n.act?[-1090,816,'站上右侧金台，跟着影偶做动作','shadow']:[-1420,816,'在戏台的灯前留下一道影子','light']);
    if(!n.bought.length)options.push([-1935,816,'带两团灯火到戏箱换面技','cart']);
    if(!n.dragon)options.push([-697,1192,'从戏台右侧沿长梯下去，敲鼓唤龙','drum']);
    prizes.forEach(([x,y],i)=>{if(!n.cuts.includes(i))options.push([x,y,['从西边爬梯，借鱼灯飞上最高的屋檐','街心下井，向左破开井底石壁','从戏台右边借鱼灯上屋顶'][i],'cut']);});
    if(!options.length)return false;
    const list=options.map(([x,y,label,type])=>[{x,y,label,type},type==='lion'?8:type==='light'||type==='shadow'?5:3.5]);
    const choices=list.filter(([o])=>o.x!==r.mark?.x);
    const goal=r.j.kite.choose(choices.length?choices:list,p.x);
    r.mark=goal;r.markTime=12;sound.play('kite');r.j.toast('纸鸢 · '+goal.label,3.4);
    return true;
  }
  flash(x,y,label,c='#ffe8a2'){
    this.notes.push({x,y,label,c,life:1.12});
  }
  gain(x,y,n){
    this.s.glow+=n;
    for(let i=0;i<n*2;i++)this.fly.push({x,y,age:0,delay:i*.045,vx:Math.sin(i*2.4+1)*92,vy:-67-i*9});
    this.flash(x,y-14,'灯火 +'+n);
  }
  inkWin(id,x,y){
    const r=this.r;
    if(!id.startsWith('guest')&&!this.s.ink.includes(id))this.s.ink.push(id);
    this.gain(x,y,2);r.deep.reward(id);r.j.role.win(id);
    r.j.role.earn(id==='smith'||/^road.1$/.test(id)?56:17,'交手');r.j.kite.learn('ink');
    r.j.hp=Math.min(r.j.max,r.j.hp+9);
    r.j.save();
  }
  dragonWin(){
    const r=this.r,n=this.s;
    n.dragon++;r.j.role.earn(105,'降龙');this.gain(-420,1108,6);
    n.style=3;this.confetti=4;
    r.j.hp=r.j.max;r.j.save();sound.play('win');
    r.j.toast(n.dragon===1?'墨龙回到影幕 · 习得「龙吟」，出招时还能护体':'墨龙谢幕 · 已合演 '+n.dragon+' 场',4);
  }
  hurt(n,x,y){
    const r=this.r,j=r.j,p=j.p;
    if(p.action==='dash'||p.inv>.02&&p.dash>.32){
      if(!this.slow){
        this.slow=.55;this.counter=1.12;r.ripple(p.x,p.y-40,'#79ffff',65);
        this.flash(p.x,p.y-96,'闪身 · 反击','#82fff5');p.cd=0;sound.play('switch');
      }
      return false;
    }
    if(r.shield||this.guard||p.inv||this.line)return false;
    if(j.role.parry(x))return false;
    n=j.role.incoming(n);if(j.role.duel)j.role.duel.hits++;
    j.hp=Math.max(0,j.hp-n);r.shield=.88;p.inv=.45;j.shake=4;
    j.burst(p.x,p.y-38,'#ff6947',10);sound.play('hurt');
    this.flash(p.x,p.y-71,'−'+n,'#ff745e');this.chainLife=0;
    if(!j.hp&&j.data.prologue?.lantern&&!j.data.prologue.spent&&!j.role.duel){
      j.data.prologue.spent=true;j.hp=Math.ceil(j.max*.35);r.shield=1.85;
      r.ripple(p.x,p.y-46,'#ffbc53',138);sound.play('bell');
      j.toast('“拉紧了。”师父的鱼灯替你挡了一击。点亮新宫灯可以重燃。',4.2);
      j.save();return true;
    }
    if(!j.hp){
      const was=this.boss.active;
      const pin=was&&r.d.lit.includes('lake')?'lake':r.d.lit.filter(id=>id!=='legacy').slice().sort((a,b)=>{
        const dist=id=>Math.hypot(r.byId[id].x-p.x,r.byId[id].y-p.y);
        return dist(a)-dist(b);
      })[0];
      r.warp(pin||'market');j.toast('宫灯接住了你。按冲刺闪过来招，能马上反击。',3);
    }
    return true;
  }
  motion(type){
    const r=this.r,p=r.j.p;
    if(this.boss.active&&['dash','strike','skill'].includes(type)){
      this.boss.mind.learn(type,Math.abs(p.x-this.boss.x)<110?'near':'far');
    }
    if(this.dance<4&&this.s.show&&this.stageSong&&p.x> -1600&&p.x< -925&&['jump','dash','strike','skill'].includes(type)&&this.beat<.12){
      this.beat=.48;
      if(type!==this.lastDance){
        this.dance++;this.lastDance=type;this.confetti=1.18;
        r.ripple(p.x,p.y-49,['#92ffe1','#ffcf56','#ffa0cb'][this.dance%3],76);
        sound.play('bell');
        if(this.dance===4){
          this.s.performances=(this.s.performances||0)+1;
          this.gain(-1240,704,this.s.cuts.length===3?4:2);this.confetti=4.8;
          sound.play('win');r.j.toast('满堂彩！小满学会了这段戏。谢幕 '+this.s.performances+' 次',3.1);r.j.save();
        }
      }
    }
    if(type==='step'&&this.s.show&&p.x<0&&p.x>-1640&&p.y===816)r.j.burst(p.x,p.y-8,'#ffc658',2);
    if(this.s.act&&nearNight(p,-1090,816,77,45)&&!this.s.show){
      const i=this.s.act-1;
      if(type===['jump','strike','dash'][i]){
        this.s.act++;
        r.ripple(-1090,769,'#ffcc47',82);sound.play('bell');
        if(this.s.act>3){
          this.s.show=true;r.unlock('theatre');this.confetti=4.5;this.stageSong=0;
          this.gain(-1090,711,3);
          r.j.kite.learn('shadow');r.j.toast('帘门开了！回灯前能合演，向右下井能见到墨龙。',3.9);
          sound.play('win');
        }
        r.j.save();
      }
    }
  }
  target(){
    const p=this.r.j.p,o=this.boss.target();
    if(o&&Math.abs(o.x-p.x)<210)return o;
    return this.flock.aim();
  }
  face(i){
    const r=this.r,p=r.j.p;
    if(i.x||p.timer||!(i.hit||r.j.pending.rise||r.j.pending.strike||r.j.pending.skill))return;
    const a=this.target();
    if(a)p.face=Math.sign(a.x-p.x)||1;
    else if(!r.d.lion&&nearNight(p,-2340,816,106,76))p.face=Math.sign(-2340-p.x)||1;
  }
  hit(p,skill){
    const r=this.r,j=r.j,style=this.s.style;
    let any=false;
    const front=(x,y)=>Math.abs(p.y-y)<(skill?135:66)&&Math.abs(p.x-x)<(skill?185:96)&&(skill||(x-p.x)*p.face>=-25);
    if(!r.d.lion&&front(-2340,816)){
      any=true;r.cageHits+=skill?2:1;
      r.freeze=.05;j.shake=4;j.burst(-2340,769,'#ffb641',18);sound.play('hit');
      if(r.cageHits>=2){
        r.d.lion=true;this.lion.free();r.ripple(-2340,753,'#ffd063',101);
        this.confetti=1.3;j.save();j.kite.learn('lion');sound.play('win');
        if(r.auto?.object?.name==='cage')r.auto=null;
        j.toast('救出阿绒！它会扑向敌人。点它，或按 C 摸摸头。',3.35);
      }
    }
    nightPots.forEach(([x,y],id)=>{
      if(this.s.pots.includes(id)||!front(x,y))return;
      this.s.pots.push(id);any=true;
      this.gain(x,y-27,1);j.hp=Math.min(j.max,j.hp+12);r.ripple(x,y-20,'#ff8743',40);
      sound.play('wood');j.save();
    });
    if(skill){
      j.effect('wave',p.x,p.y-38,.38,{mask:[0,1,2,0][style]});sound.play('skill');
      this.flash(p.x,p.y-90,nightArts[style]);
      if(style===2)j.hp=Math.min(j.max,j.hp+12);
      if(style===3)this.guard=.78;
      p.cd=style===0?1.6:style===1?1.1:2.5;
      const print=r.deep.d.print;
      if(print===1){j.hp=Math.min(j.max,j.hp+7);r.ripple(p.x,p.y-44,'#6effe9',71);}
      if(print===2)p.cd*=.65;
      if(print===3)this.guard=Math.max(this.guard,.55);
    }
    const target=this.target(),hit=this.flock.hit(p,skill),boss=this.boss.hit(p,skill);
    if(this.flock.guarded&&!boss)return true;
    if(hit||boss){
      if(boss||this.flock.lastTarget){
        r.mover.confirm(p.move,this.flock.lastTarget||this.boss.target());j.role.connect();
        if(this.counter>0){
          this.counter=0;
          const enemy=this.flock.lastTarget;
          if(boss&&this.boss.hp)this.boss.damage(36);
          else if(enemy&&!enemy.dead)this.flock.damage(enemy,29,p.face,'return');
          this.flash(p.x,p.y-105,'回马一击','#ffec7f');r.flash=.14;r.freeze=.09;
        }
      }
      this.chain=this.chainLife?this.chain+1:1;this.chainLife=1.16;
      if(this.chain===1){this.arts=new Set();this.charged=false;}
      this.arts.add(p.move||'light');
      if(this.chain>(this.s.best||0))this.s.best=this.chain;
      if(this.arts.size===3&&!this.charged){
        this.charged=true;p.cd=0;p.dash=0;
        this.flash(p.x,p.y-95,'三式 · 面技就绪','#ffea88');r.ripple(p.x,p.y-34,'#7dffef',92);
      }
      if(r.d.depths.spar&&this.chain%5===0){
        j.hp=Math.min(j.max,j.hp+12);p.cd=0;
        this.flash(p.x,p.y-85,'回火 +12','#a5ffee');
      }
      if(r.d.lion&&!this.cool&&target){
        this.lion.pounce(target.x,target.y);this.cool=1.82;
        this.follow={x:target.x,y:target.y,delay:.23};
      }
      if(skill&&style===1)this.follow={x:p.x+p.face*62,y:p.y-40,delay:.25};
      if(this.slow||skill&&style===3)r.ripple(p.x,p.y-54,'#94fff4',137);
      return true;
    }
    return any||skill;
  }
  pet(){
    const r=this.r;
    if(!r.d.lion){r.j.toast('阿绒被墨线困在悬灯街的灯笼里。');return;}
    this.lion.pet();sound.play('cat');
    if(!this.treat){
      this.treat=13;const restore=Math.min(16,r.j.max-r.j.hp);r.j.hp+=restore;
      this.flash(this.lion.x,this.lion.y-60,restore?'♥ +'+restore:'♥','#ffd5dc');this.s.pet=true;
      r.j.kite.learn('lion');r.j.save();
    }
  }
  swap(){
    const n=this.s,j=this.r.j;
    const a=[0,...n.bought];if(n.dragon)a.push(3);
    if(a.length===1){j.toast('击退墨影或击碎陶罐，带灯火找悬灯街的小满。');return;}
    n.style=a[(a.indexOf(n.style)+1)%a.length];sound.play('switch');
    j.toast('换上「'+nightArts[n.style]+'」 · '+['震开身边墨影','火焰追加一击','出招恢复体力','出招同时护体'][n.style],2.5);j.save();
  }
  canHook(o){
    const p=this.r.j.p,dx=o.x-p.x,dy=p.y-o.y;
    if(dy<48||dy>218||Math.abs(dx)>278||Math.hypot(dx,dy)>376)return false;
    // Reject any flight whose body would clip through an intact wall or a solid floor.
    const pieces=this.r.tiles.filter(b=>b.h>0&&b.w>0&&!b.gone&&['stone','gate','wall'].includes(b.kind)&&b.x<Math.max(o.x,p.x)+17&&b.x+b.w>Math.min(o.x,p.x)-17);
    for(let i=0;i<=18;i++){
      const u=i/18,x=p.x+dx*u,y=p.y-dy*u-54*Math.sin(Math.PI*u);
      if(pieces.some(b=>x>b.x-16&&x<b.x+b.w+16&&y>b.y+.1&&y<b.y+b.h+72))return false;
    }
    return true;
  }
  hook(to=this.hold){
    const r=this.r,p=r.j.p;
    if(this.line)return;
    if(!to||!this.canHook(to)){r.j.toast('站到青鱼灯下方，等灯环亮起再借力。',1.7);return;}
    r.auto=null;
    this.line={x:p.x,y:p.y,to,age:0};r.j.pending={};
    r.mover.ladder=null;r.mover.edge=null;r.mover.reach=.18;
    p.grounded=false;p.timer=0;p.vx=p.vy=0;p.face=Math.sign(to.x-p.x)||1;
    sound.play('kite');
  }
  reel(dt,i){
    const l=this.line;
    if(!l)return false;
    const r=this.r,p=r.j.p,q=clamp((l.age+=dt)/.46,0,1);
    const u=q*q*(3-2*q);
    p.action='jump';p.phase=q;
    p.x=l.x+(l.to.x-l.x)*u;p.y=l.y+(l.to.y-l.y)*u-54*Math.sin(u*Math.PI);
    if(q===1){
      this.line=null;p.grounded=true;p.action='idle';p.extra=Number(r.power.double);
      p.drop=0;r.ripple(p.x,p.y-5,'#6efff8',55);sound.play('pick');
    }
    return true;
  }
  focus(){
    const p=this.r.j.p;
    this.spot=this.statues.find(o=>nearNight(p,o.x,o.y,70,46))||null;
    if(this.boss.active)this.spot=null;
    this.hold=null;
    if(p.x>=0||this.line)return;
    for(const o of this.fish)if(this.canHook(o)&&(!this.hold||Math.abs(o.x-p.x)<Math.abs(this.hold.x-p.x)))this.hold=o;
  }
  use(){
    const r=this.r,j=r.j,p=j.p,n=this.s,o=this.spot;
    if(this.line)return true;
    if(this.stageSong>0&&n.show&&nearNight(p,-1240,801,326,152)&&this.dance<4){
      j.press(['jump','strike','dash','skill'][this.dance]);return true;
    }
    if(!o){
      if(!r.d.lion&&nearNight(p,-2340,816,210,64)&&!r.closeLadder&&!r.closeWall){
        r.auto={object:{name:'cage',x:-2340,y:816},night:true};return true;
      }
      if(this.hold&&r.closeLadder&&p.y<=r.closeLadder.y+1){this.hook();return true;}
      if(r.closeWall||r.closeLadder)return false;
      if(this.hold){this.hook();return true;}
      if(r.d.lion&&nearNight(p,this.lion.x,this.lion.y,79,51)){this.pet();return true;}
      return false;
    }
    r.auto=null;r.mark=null;
    if(o.name==='drum'){
      this.boss.start();this.battleAge=0;
      j.hp=j.max;j.tipTime=0;this.guard=1.15;this.chainLife=0;this.treat=0;
    }else if(o.name==='cart'){
      const next=n.bought.length+1;
      if(next<3&&n.glow>=2){
        n.glow-=2;n.bought.push(next);n.style=next;
        j.toast('小满 · 这张'+nightArts[next]+'面送你。'+(next===1?'出招会打出第二段火焰！':'挥拳的同时能疗伤。'),3.3);
        r.ripple(o.x,o.y-60,'#ffb558',89);sound.play('pick');
      }else if(next<3)j.toast('小满 · 借我两团灯火补戏箱吧。陶罐里、墨影身上都有！',3.5);
      else this.swap();
      if(!n.invited){n.invited=true;this.actor.age=.01;}
    }else if(n.show){
      this.stageSong=12;this.confetti=2;this.dance=0;this.lastDance=null;sound.play('win');
      j.toast(n.cuts.length===3?'金狮登台！换着动作演四招，赢得满堂彩。':'换着动作演四招！找到三片影偶后，金狮也会登台。',2.4);
    }else if(o.name==='light'){
      n.act=1;sound.play('switch');r.ripple(o.x,o.y-39,'#ffea81',68);
      j.toast('小满 · 让影子留在灯前，你站到右边的金台上！',3.3);
    }else if(n.act)j.press(['jump','strike','dash'][n.act-1]);
    else j.toast('先到左边的灯前，留一道影子。',2);
    j.kite.learn(o.name);j.save();return true;
  }
  caption(m){
    const r=this.r,p=r.j.p,n=this.s;
    const f=m?'触碰':'F',key=(a,b)=>m?b:a;
    if(this.line||this.boss.active)return '';
    if(this.stageSong>0&&n.show&&nearNight(p,-1240,801,326,152)&&this.dance<4)return '跳、击、冲、技 · 换招合演　'+this.dance+'/4';
    if(!r.d.lion&&nearNight(p,-2340,816,124,75))return '按住 '+key('J','击')+' 解救阿绒　'+r.cageHits+'/2';
    if(r.near||r.closeLadder&&!this.spot||r.closeWall)return '';
    if(this.spot){
      const id=this.spot.name;
      if(id==='drum')return f+' 敲鼓 · '+(n.dragon?'再战墨龙':'唤醒墨龙');
      if(id==='cart')return f+(n.bought.length<2?'  用 2 团灯火换「'+nightArts[n.bought.length+1]+'」':'  换面技');
      if(n.show)return f+'  让影偶跟着我演';
      if(id==='light')return n.act?'去右边金台，照着影子做动作 →':f+'  借灯留影';
      return n.act?(m?'点「'+['跳','击','冲'][n.act-1]+'」':'照着做　'+['空格','J','K'][n.act-1]+' '+stageMoves[n.act-1])+'　'+n.act+'/3':'← 先在左边灯前留影';
    }
    if(this.hold&&!r.closeWall&&!(p.x< -2190&&p.y===816))return key('E 借力飞向青鱼灯','点亮起的青鱼灯飞过去');
    if(!r.d.lion&&p.x<-2190&&p.y>=740&&p.y<=835)return m?'点灯笼救阿绒　·　向左攀梯':'按住 J 救阿绒　·　向左也能攀梯';
    if(this.flock.aim()&&!p.grounded)return key('长按 J 空中追打　U 砸地','按住击追打 · 点砸落地');
    if(this.flock.aim())return key('U 挑空　按住 J 追打　空中 U 砸地','挑 → 长按击追打 → 空中砸');
    if(p.x>=-1610&&p.x< -1480&&p.y===816&&!n.show)return '右边有盏投影灯，走近后留影 →';
    if(p.x< -1005&&p.x> -1410&&p.y===816&&!n.show)return n.act?'→ 到右边的金台演一段':'← 先去灯前留影';
    if(p.x>=-2688&&p.x< -2000&&p.y===816&&r.d.lion&&r.d.broken.includes('lantern'))return '右边有辆戏车，可以找小满换面技 →';
    if(p.x>=-2688&&p.x< -2000&&p.y===816&&r.d.lion)return key('靠近裂墙按住 J　 C 摸摸阿绒','长按击破墙 · 点阿绒摸摸头');
    if(p.x>=-175&&p.x<0&&p.y===816)return '前方照影崖 · 寻回三枚匠印 →';
    if(p.x< -80&&p.x> -620&&p.y===816)return '← 井下能敲鼓唤龙　　　照影崖 →';
    return '';
  }
  tap(x,y){
    const r=this.r,p=r.j.p;
    if(this.line)return true;
    const act=(object)=>{r.auto={object,night:true};return true;};
    if(this.boss.active){
      const b=this.boss.target();
      if(b&&Math.hypot(b.x-x,b.y-y)<116)return act({...b,name:'boss'});
    }
    if(!r.d.lion&&Math.abs(x+2340)<48&&y>702&&y<826)return act({name:'cage',x:-2340,y:816});
    const a=this.flock.pick(x,y);if(a)return act(a);
    if(r.d.lion&&Math.abs(x-this.lion.x)<29&&y<=this.lion.y&&y>=this.lion.y-50){this.pet();return true;}
    for(const l of this.fish)if(Math.abs(l.x-x)<34&&Math.abs(l.y-73-y)<30){this.hook(l);return true;}
    for(const o of this.statues)if(Math.abs(o.x-x)<50&&y<o.y+8&&y>o.y-94){
      if(this.spot===o)this.use();else return act(o);return true;
    }
    for(const [i,[u,v]] of nightPots.entries())if(!this.s.pots.includes(i)&&Math.abs(x-u)<24&&y>v-44&&y<v+5)return act({name:'pot',i,x:u,y:v});
    return false;
  }
  steer(a,i){
    const r=this.r,p=r.j.p,o=a.object;
    if(o.name==='boss'){
      const b=this.boss.target();if(b)Object.assign(o,b);else{r.auto=null;return i;}
    }
    if(o.dead||o.name==='cage'&&r.d.lion||o.name==='pot'&&this.s.pots.includes(o.i)){
      r.auto=null;return i;
    }
    const dx=o.x-p.x,dir=Math.sign(dx);
    if(this.statues.includes(o)){
      if(this.spot===o){r.auto=null;this.use();return i;}
    }else if(Math.abs(dx)<60){
      if(o.shielded&&!p.timer)r.j.press('rise');
      p.face=dir||1;return {...i,hit:true};
    }
    return {...i,x:dir};
  }
  step(dt,i){
    const r=this.r,j=r.j,p=j.p,n=this.s;
    if(!n.started&&p.x<0&&!r.wilds.active())n.started=true;
    for(const k of ['chainLife','guard','slow','counter','treat','cool','confetti','stageSong','beat'])this[k]=Math.max(0,this[k]-dt);
    this.focus();this.lion.step(dt);
    const flow=r.freeze?0:this.slow?.34:1;
    if(flow)this.flock.step(dt*flow);
    if(this.boss.active){
      this.battleAge+=dt;
      if(p.x< -820||p.x>10||p.y<942||p.y>1250){this.boss.cancel();j.toast('墨龙潜回潭底，敲鼓还能再战。');}
      else if(flow)this.boss.step(dt*flow);
    }
    if(this.follow&&(this.follow.delay-=dt)<=0){
      const a=this.follow;this.follow=null;
      const mimic={x:a.x,y:a.y+40,seq:0,face:p.face};
      this.flock.hit(mimic,false);
      if(this.boss.active)this.boss.hit(mimic,false);
      r.ripple(a.x,a.y,'#ffbd67',42);
    }
    if(this.actor.age>0||n.invited||n.show||n.act){
      this.actor.age+=dt;this.actor.x=nudge(this.actor.x,-1356,dt*115);
    }
    for(const [id,[x,y]] of prizes.entries())if(!n.cuts.includes(id)&&nearNight(p,x,y,43,48)){
      n.cuts.push(id);j.kite.learn('cut');r.ripple(x,y-39,'#ffcf50',92);
      sound.play('pick');j.save();
      j.toast(n.cuts.length===3?'金狮影偶拼好了！回戏台点灯，让它登场。':'影偶 · '+shadowPieces[id]+'  '+n.cuts.length+'/3　收齐后回戏台演金狮。',3.2);
    }
    this.fly=this.fly.filter(f=>{
      if((f.age+=dt)<f.delay)return true;
      f.vy+=200*dt;
      const a=clamp((f.age-f.delay-.16)*2.8,0,1);
      f.x+=dt*f.vx+(p.x-f.x)*a*dt*17;f.y+=dt*f.vy+(p.y-50-f.y)*a*dt*17;
      return f.age-f.delay<.78;
    });
    this.notes=this.notes.filter(f=>(f.life-=dt)>0);
  }
}
