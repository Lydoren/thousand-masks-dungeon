'use strict';
// The three arts are independent. A cast queues impacts in world space so that
// a dodge can cancel recovery without making a weapon trail teleport.
const actors=[
  ['沈照','狐面传人','照影千锋','六影追斩，短暂无敌','连击聚气更快'],
  ['青禾','伞坊长女','杏林春雨','治愈四成气血，挡下追击','所有回春技增强'],
  ['秦烈','船坞铁匠','撼海惊雷','三重震地，击溃周围敌人','体魄强健，气血加二十'],
  ['燕绯','行脚画师','飞天散花','远近落下五片星火','空中招式增伤']
];
const trades=[
  ['游侠','踏雪','前方两道追击剑气','近击增伤'],
  ['武生','擂鼓','挑飞近敌，余震落地','受击减伤'],
  ['机关师','连弩','架起连弩，射出五箭','兵器技回得快'],
  ['药师','艾灸','回气血并以药雾护体','招式冷却缩短']
];
const armory=[
  ['拳套','寸劲','贴身四连打',0,1],
  ['直剑','凌波','剑气贯穿前方',23,1.04],
  ['长枪','破阵','远距离连续刺击',44,.93],
  ['横刀','卷刃','两侧旋斩破围',17,1.1],
  ['铁扇','回风','扇刃飞出再回旋',10,.93],
  ['重锤','开山','锤落地面掀起震波',20,1.17]
];
const hues=['#6cfff3','#ff9a46','#ffe692','#a3f794','#ffb4ff'];
class Role{
  constructor(j){
    this.j=j;
    const d=this.d=j.data.role=Object.assign({hero:0,job:0,weapon:0,xp:0,difficulty:1,qi:50,bests:{},ending:0},j.data.role);
    for(const [k,n] of [['hero',4],['job',4],['weapon',6],['difficulty',3]])if(!Number.isInteger(d[k])||d[k]<0||d[k]>=n)d[k]=0;
    this.times=[0,0,0,0];this.clear();
  }
  get hero(){return this.d.hero;}
  get weapon(){return this.d.weapon;}
  get job(){return this.d.job;}
  get difficulty(){return this.d.difficulty;}
  get level(){return Math.min(15,1+Math.floor(this.d.xp/100));}
  get legacy(){return (this.j.data.ruins?.lands?.taught?.length||0);}
  get count(){return (this.j.data.ruins?.lands?.done?.length||0);}
  health(){
    const d=this.j.data;
    return 100+d.memo.length*8+(d.boss.length+d.taught.length)*10+(this.level-1)*3+(this.hero===2?20:0)+this.legacy*4;
  }
  clear(){
    this.endDuel();this.fx=[];this.pending=null;this.ward=this.guard=this.show=this.lock=this.rest=0;
  }
  endDuel(){
    const r=this.j.ruins;
    if(this.duel&&r?.night){
      r.tiles=r.tiles.filter(b=>!b.arena);
      const f=r.night.flock;
      f.list=f.list.filter(o=>!o.guest);f.shots=f.shots.filter(o=>!o.owner?.guest);
    }
    this.duel=null;
  }
  challenge(i){
    const j=this.j,r=j.ruins,w=r.night,z=r.lands.zones[i],f=w.flock;
    const id='road'+i+'1',row=spawns.find(a=>a[0]===id);
    const [,kind,,y,left,right]=row;
    const x=z.start+z.sign*1765;
    const m=new InkFlock(r,[{id,kind,x,y,left,right,elite:true}]).list[0];
    f.list=f.list.filter(o=>o.id!==id);f.list.push(m);f.shots=[];f.fx=[];
    Object.assign(j.p,{x:z.start+z.sign*1522,y:816,face:z.sign});
    r.resetCamera();r.nearest();w.focus();r.shield=.38;
    this.times.fill(0);this.d.qi=50;
    this.duel={id,i,rank:this.difficulty,round:1,alive:[id],elapsed:0,hits:0,x:z.start+z.sign*1650};
    r.tiles.push({kind:'wood',arena:true,x:this.duel.x-468,y:816,w:936,h:14,dx:0,dy:0});
    const best=this.d.bests[id+this.difficulty];
    j.toast(m.school.title+' · '+(best?'最快 '+best.toFixed(2)+' 秒':['一场定胜负','连战两阵','三阵连战 · 末阵双敌'][this.difficulty]+'，看准蓄力招架'),1.75);
  }
  nextRound(){
    const d=this.duel,r=this.j.ruins,z=r.lands.zones[d.i],f=r.night.flock;
    const idx=(d.i+d.round-1)%4,reinforce=d.round===3;
    const add=(k,u,elite)=>({id:'guest'+k,kind:['opera','apsara','umbrella','tide'][k],x:z.start+z.sign*u,
      y:816,left:d.x-166,right:d.x+166,elite,guest:true});
    const ahead=(this.j.p.x-d.x)*z.sign<0;
    const party=[add(idx,ahead?1792:1514,true)];
    if(reinforce)party.push(add((idx+1)%4,ahead?1514:1792,false));
    d.alive=party.map(m=>m.id);d.wait=0;
    const wave=new InkFlock(r,party);f.list.push(...wave.list);
    for(const m of wave.list)r.ripple(m.x,m.y,'#ffcf74',68);
    this.j.toast(wave.list[0].school.title+(reinforce?'  ·  留意夹击！':'  ·  迎战！'),1.1);sound.play('boss');
  }
  win(id){
    const d=this.duel;if(!d||!d.alive.includes(id))return;
    d.alive=d.alive.filter(o=>o!==id);if(d.alive.length)return;
    if(d.round<=d.rank){
      d.round++;d.wait=1.52;
      this.j.toast('下一阵 · '+(d.round===3?'两面夹击，别忘了招架':'游侠换手，准备迎战'),1.35);
      return;
    }
    const k=d.id+d.rank,old=this.d.bests[k],time=d.elapsed;
    this.d.bests[k]=old?Math.min(old,time):time;
    this.endDuel();
    this.j.toast((d.hits?'试武得胜':'无伤得胜')+'　'+time.toFixed(2)+' 秒　'+(!old||time<old?'新纪录':'最佳 '+old.toFixed(2)+' 秒'),5);
    this.j.ruins.night.confetti=2;sound.play('win');
  }
  change(k,v){
    if(this.d[k]===v)return;
    if(k==='difficulty'&&this.duel){this.endDuel();this.j.toast('切换难度，本场停止计时');}
    const j=this.j,ratio=j.hp/j.max;
    this.d[k]=v;j.max=this.health();j.hp=Math.max(1,Math.round(j.max*ratio));
    j.save();sound.play('wood');
  }
  earn(n,source){
    const j=this.j,before=this.level;
    this.d.xp+=n;this.d.qi=Math.min(100,this.d.qi+10);
    if(before<this.level){
      const prior=j.max;j.max=this.health();j.hp=Math.min(j.max,j.hp+j.max-prior);
      this.levelTime=2.5;sound.play('bell');
    }
    this.toast='阅历 +'+n;this.xpTime=1.35;
    if(source!=='交手')j.save();
  }
  power(p,skill){
    const rank=1+(this.level-1)*.021+this.legacy*.025;
    return rank*armory[this.weapon][4]*(this.job===0&&!skill?1.10:1)*
      (this.hero===3&&!p.grounded?1.25:1)*(this.weapon===5&&p.move==='slam'?1.2:1);
  }
  reach(p,skill){return skill?0:armory[this.weapon][3];}
  incoming(n){return Math.max(1,Math.round(n*[.7,1,1.45][this.difficulty]*(this.job===1?.81:1)));}
  connect(){
    this.d.qi=Math.min(100,this.d.qi+(this.hero===0?10:7));
    this.rest=2.3;
  }
  parry(x){
    if(this.ward>0)return true;
    if(!this.guard)return false;
    this.guard=0;this.ward=.66;this.times[0]=.33;this.d.qi=Math.min(100,this.d.qi+24);
    const j=this.j,p=j.p;
    p.face=Math.sign(x-p.x)||p.face;p.dash=p.cd=0;
    this.announce('振刀 · 还击',0);
    this.add('ring',0,205,37,.32,0,true);
    if(j.ruins){j.ruins.night.slow=.5;j.ruins.night.counter=1.05;}else{j.thrill=.44;j.counter=1.2;}
    j.shake=4;sound.play('heavy');return true;
  }
  announce(label,color){
    this.show=.94;this.title=label;this.tint=hues[color];
  }
  request(index){this.pending={index,left:.25};}
  heal(amount){
    const j=this.j,gain=Math.min(j.max-j.hp,Math.round(j.max*amount*(this.hero===1?1.35:1)));
    j.hp+=gain;if(gain)j.effect('number',j.p.x,j.p.y-78,.8,{damage:'+'+gain});
  }
  cast(index){
    const j=this.j,p=j.p,d=this.d,r=j.ruins;
    if(this.times[index]||index===3&&d.qi<100){
      if(index===3&&d.qi<100)this.announce('近身命中攒满气势',2);
      return;
    }
    if(index===0){
      this.times[0]=1.04;this.guard=.29;this.announce('架势',0);sound.play('wood');return;
    }
    const a=r?.night.target()||j.mobs?.filter(m=>m.hp&&Math.abs(m.y-p.y)<110).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(a&&Math.abs(a.x-p.x)<270)p.face=Math.sign(a.x-p.x)||p.face;
    this.times[index]=[1,5.5,3.85,1.6][index]*(d.job===3?.84:index===2&&d.job===2?.69:1)*(1-this.count*.035);
    this.lock=.155;
    if(!p.timer&&p.grounded){
      Object.assign(p,{action:'skill',timer:.205,duration:.205,move:'skill',phase:0,hit:true,vx:0});
      if(r)r.mover.commit=0;
    }
    const add=(...args)=>this.add(...args);
    sound.play(index===3?'win':'skill');
    if(index===1){
      this.announce(trades[d.job][1],d.job);
      switch(d.job){
        case 0:add('crescent',0,225,28,.29,0);add('crescent',.17,310,33,.35,0);break;
        case 1:add('rise',0,138,29,.25,1,true);add('floor',.34,182,41,.31,2,true);break;
        case 2:for(let k=0;k<5;k++)add('arrow',k*.18,366,15,.36,2);break;
        case 3:this.heal(.21);this.ward=1.2;add('ring',0,127,17,.68,3,true);break;
      }
    }else if(index===2){
      this.announce(armory[d.weapon][1],2);
      switch(d.weapon){
        case 0:for(let k=0;k<4;k++)add('fist',k*.083,113,16,.18,k%2);break;
        case 1:add('crescent',0,388,49,.47,0);break;
        case 2:for(let k=0;k<3;k++)add('thrust',k*.14,237,21,.18,1);break;
        case 3:add('ring',0,148,31,.25,1,true);add('ring',.18,165,28,.27,2,true);break;
        case 4:add('fan',0,318,26,.43,4);add('back',.43,318,30,.43,4);break;
        case 5:add('floor',.13,220,63,.36,2,true);break;
      }
    }else{
      d.qi=0;this.ward=1.12;this.announce(actors[d.hero][2],4);
      if(d.hero===0)for(let k=0;k<6;k++)add('cut',k*.109,205,23,.23,k%2?4:0,true);
      if(d.hero===1){this.heal(.40);this.ward=2.6;add('ring',0,270,79,.65,3,true);}
      if(d.hero===2)for(let k=0;k<3;k++)add('floor',k*.24,173+56*k,48,.37,k%2?2:1,true);
      if(d.hero===3)for(let k=0;k<5;k++)add('star',k*.163,323,26,.28,4,true);
      j.shake=4;
    }
    this.rest=2.2;
  }
  add(kind,delay,range,amount,duration,tone,wide=false){
    const p=this.j.p;
    this.fx.push({x:p.x,y:p.y-39,dir:p.face,kind,age:-delay,range,amount,duration,tone,wide,hits:new Set(),seed:this.fx.length});
  }
  impact(f,progress){
    const j=this.j,r=j.ruins,w=r?.night,b=w?.boss,face=f.dir;
    const projectile=['arrow','crescent','fan','back'].includes(f.kind);
    const hit=(m,y)=>{
      if(f.hits.has(m)||!m.hp||m.dead||Math.abs(y-f.y)>(f.wide?168:86))return false;
      const dx=(m.x-f.x)*face,l=Math.abs(dx);
      if(l>f.range||!f.wide&&dx< -22)return false;
      if(projectile&&Math.abs(f.range*progress-l)>41)return false;
      if(!projectile&&progress<.18)return false;
      if(r&&r.tiles.some(t=>t.h>0&&!t.gone&&['gate','wall','stone'].includes(t.kind)&&
        t.x<Math.max(f.x,m.x)&&t.x+t.w>Math.min(f.x,m.x)&&t.y<f.y&&t.y+t.h>f.y))return false;
      f.hits.add(m);return true;
    };
    const n=Math.round(f.amount*(1+.021*(this.level-1)+.025*this.legacy));
    if(w){
      const move=f.kind==='rise'?'rise':f.kind==='floor'?'slam':'rush';
      for(const m of w.flock.list)if(hit(m,m.y)){
        w.flock.damage(m,n,Math.sign(m.x-f.x)||face,move,f.kind);
      }
      if(b.active&&hit(b,b.y)){
        b.damage(n,move,f.kind,face);
      }
    }else for(const m of j.mobs)if(hit(m,m.y-37)){
      m.hp=Math.max(0,m.hp-n);m.hit=.11;m.show=3;
      j.burst(m.x,m.y-45,hues[f.tone],9);j.effect('number',m.x,m.y-70,.44,{damage:n});
      if(m.boss)j.stagger(m,Math.round(n*.65));
      else{m.stun=.26;m.action='hurt';m.wind=null;m.vx=face*98;if(f.kind==='rise')m.vy=-420;}
      if(!m.hp){m.dead=.48;m.wind=null;this.earn(m.boss?66:12,'交手');sound.play('death');
        if(m.boss&&!j.data.boss.includes(j.z)){j.data.boss.push(j.z);j.max=this.health();j.save();}
      }
    }
  }
  step(dt){
    const j=this.j,p=j.p,r=j.ruins;
    if(j.river||r?.chart||r?.freeze)return;
    if(this.duel){
      this.duel.elapsed+=dt;
      if(this.duel.wait>0&&(this.duel.wait-=dt)<=0)this.nextRound();
      if(Math.abs(p.x-this.duel.x)>470||Math.abs(p.y-816)>360){
        this.endDuel();j.toast('已离开擂台 · 四海录可重试');
      }
    }
    if(this.eventTime>0)this.eventTime-=dt;
    if(r&&this.count!==this.noted){
      if(this.noted!==undefined&&this.count>this.noted){
        this.event=this.count===4?'四方同门已到齐！打开四海录，出船救人。':'四海录 · 新的下篇已解锁，打开四海录回望故人。';
        this.eventTime=12;
        this.chapter=r.d.lands.done.at(-1)-11;
      }
      this.noted=this.count;
    }
    for(const key of ['show','guard','ward','lock','rest','levelTime','xpTime'])this[key]=Math.max(0,(this[key]||0)-dt);
    for(let k=0;k<4;k++)this.times[k]=Math.max(0,this.times[k]-dt);
    if(this.pending){
      if((this.pending.left-=dt)<=0||r?.deep.wet()||['climb','hang','vault'].includes(p.action))this.pending=null;
      else if(!this.lock&&(!p.timer||p.hit||p.action==='dash'||!this.pending.index)){
        const action=this.pending.index;this.pending=null;this.cast(action);
      }
    }
    for(const f of this.fx){
      f.age+=dt;if(f.age<0)continue;
      const k=Math.min(1,f.age/f.duration);
      this.impact(f,f.kind==='back'?1-k:k);
    }
    this.fx=this.fx.filter(f=>f.age<f.duration);
  }
}
