'use strict';
// All world coordinates use the same 1672 × 941 artboard as the reference paintings.
const halls = [
  { id:'wood', name:'机关城', boss:'镇坊木魁', mask:'panel', art:'榫卯', color:'#6cf4dd',
    move:'榫卯锁', lesson:'榫头扣入卯眼，锁住一群木俑', win:'一榫一卯，水车重转', next:'前往古窑' },
  { id:'kiln', name:'青瓷窑', boss:'赤焰窑灵', mask:'porcelain', art:'陶瓷', color:'#ffb15b',
    move:'淬火釉', lesson:'窑火凝成瓷甲，挡下一击', win:'一窑烟火，瓷器新生', next:'前往织坊' },
  { id:'silk', name:'织锦坊', boss:'无相织主', mask:'brocade', art:'织锦', color:'#ff98dd',
    move:'经纬阵', lesson:'经纬交织，锦线连击全场', win:'经纬相织，锦绣回乡', next:'重返古镇' }
];
const runes = [
  [['合榫','收招聚敌'],['回春','回复生命']],
  [['回响','面技再击'],['淬体','生命上限提升']],
  [['开窑','收招迸火'],['护釉','受伤减轻']],
  [['风箱','面技更快'],['复燃','每套连击回血']],
  [['飞梭','闪身追击'],['金缕','面技附护盾']],
  [['织影','收招增伤'],['续锦','回满生命']]
];
const verbs = { strike:'连击', dash:'闪身', skill:'面技' };
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const dir=(a,b)=>Math.sign(b.x-a.x)||a.face;
const distance=(a,b)=>Math.hypot(b.x-a.x,(b.y-a.y)*1.55);
const decrease=(a,keys,dt)=>{ for(const k of keys) a[k]=Math.max(0,a[k]-dt); };

class Dungeon {
  constructor() {
    this.ai=new MirrorMind();
    this.runes=new Set();
    this.max=120;
    this.hp=this.max;
    this.combo=0;
    this.best=0;
    this.tick=0;
    this.start(0,0);
  }
  start(stage,room,retry=false) {
    this.stage=stage; this.room=room;
    this.hall=halls[stage];
    this.awaitMove=stage===0 && room===0;
    if(!room || retry) this.hp=this.max;
    if(retry) this.retries=(this.retries||0)+1;
    else this.retries=0;
    this.p={x:444,y:696,face:1,walk:0,moving:false,cd:0,pose:0,seq:0,chain:0,
      skill:0,dash:0,slide:0,inv:0,pain:0,armor:stage>=2?1:0,frame:0};
    this.time=0; this.freeze=0; this.shake=0; this.combo=0; this.decay=0;
    this.clear=0; this.effects=[]; this.delayed=[]; this.aiText='';this.aiTimer=0;
    this.mobs=[]; this.waves=0;
    this.intro=3;
    this.note=room===0?this.hall.move+' · '+this.hall.lesson:
      room===1?'清退两波守卫，夺回工坊':'避开红色预警 · 领主会模仿你的连招';
    if(room===2) {
      this.spawn(1220,686,true);
      sound.play('boss');
    } else {
      this.spawn(1095,674);
      this.spawn(1400,631);
      if(room===1) this.spawn(119,627,false,true);
    }
  }
  spawn(x,y,boss=false,elite=false) {
    const base=boss?[540,755,1000][this.stage]:[82,116,150][this.stage]+this.room*16;
    const hp=Math.round(base*(elite?1.45:1));
    this.mobs.push({x,y,boss,elite,hp,max:hp,face:x<this.p.x?1:-1,walk:0,
      moving:false,stun:0,flash:0,attack:0,wait:boss?1.55:1+Math.random()*.55,
      cast:null,queue:[],turn:0,z:0,vz:0,push:0,dead:0,enraged:false,lock:0});
  }
  upgrade(index) {
    const key=runes[this.stage*2+this.room][index][0];
    this.runes.add(key);
    if(key==='淬体') { this.max+=32; this.hp+=32; }
    if(key==='续锦') this.hp=this.max;
    this.hp=Math.min(this.max,this.hp+(key==='回春'?48:14));
    this.start(this.stage,this.room+1);
    this.note=key+' · '+runes[this.stage*2+this.room-1][index][1]+'　'+this.note;
  }
  fx(type,x,y,duration,props={}) {
    this.effects.push({type,x,y,t:duration,total:duration,...props});
  }
  label(str,x,y,color='#ffe6a1',size=36) {
    this.fx('label',x,y,.69,{str,color,size});
  }
  impact(x,y,color,heavy) {
    for(let i=0;i<(heavy?14:6);i++) {
      const a=Math.random()*Math.PI*2,v=120+Math.random()*540;
      this.fx('spark',x,y,.16+Math.random()*.23,{vx:v*Math.cos(a),vy:v*Math.sin(a),color});
    }
    this.shake=Math.max(this.shake,heavy?9:3);
    this.freeze=Math.max(this.freeze,heavy?.043:.018);
  }
  closest() {
    const p=this.p;
    return this.mobs.filter(m=>m.hp>0).sort((a,b)=>distance(a,p)-distance(b,p))[0];
  }
  hurt(m,amount,force=0,launch=false) {
    if(m.hp<=0) return;
    const p=this.p;
    const dmg=Math.round(amount*(1+this.retries*.12));
    m.hp=Math.max(0,m.hp-dmg); m.flash=.095;
    if(!m.boss) {
      if(!m.cast && !m.elite) m.stun=.16;
      if(launch) {m.vz=510;m.stun=.42;}
      m.push=force*dir(p,m);
    }
    this.decay=1.55; this.combo++; this.best=Math.max(this.combo,this.best);
    const y=m.y-(m.boss?222:142)-m.z;
    this.label(String(dmg),m.x+(Math.random()-.5)*86,y-48,launch?'#ffb54f':'#fff6d8',launch?56:42);
    this.impact(m.x,y,this.hall.color,launch);
    if(!m.hp) {
      m.dead=.45; m.cast=null; m.queue=[];
      sound.play('death');
      this.fx('burst',m.x,y,.45,{color:this.hall.color});
    }
  }
  act(kind,aim) {
    if(this.clear) return;
    const p=this.p, target=this.closest();
    if(!target) return;
    const d=distance(p,target), range=d>310?'far':'near';
    if(kind==='dash') {
      if(p.dash>0 || p.slide>0) return;
      this.awaitMove=false;
      p.dash=1.32;p.slide=.18;p.inv=.36;p.pose=.21;p.frame=7;
      const face=aim.x||aim.y?aim.x:dir(p,target);
      if(face) p.face=Math.sign(face);
      p.dx=face*1930; p.dy=aim.y*1060;
      const chasing=this.runes.has('飞梭');
      for(const m of this.mobs) {
        if(m.hp && Math.abs(m.y-p.y)<126 && (m.x-p.x)*p.face>=-105 && (m.x-p.x)*p.face<485)
          this.hurt(m,chasing?42:13,140,chasing);
      }
      this.ai.learn('dash',range); sound.play('dash');
      return;
    }
    if(p.slide>0) return;
    if(kind==='skill') {
      if(p.skill>0) return;
      this.awaitMove=false;
      p.face=dir(p,target); p.skill=this.cooldown();p.pose=.42;p.cd=.39;p.inv=.37;p.frame=5;
      this.ai.learn('skill',range);sound.play('skill');
      if(this.stage===1||this.runes.has('金缕')) p.armor=1;
      this.label(this.hall.move,p.x,p.y-265,this.hall.color,50);
      this.fx('craft',p.x,p.y,.72,{color:this.hall.color,stage:this.stage});
      for(const m of this.mobs) {
        if(!m.hp) continue;
        this.hurt(m,[45,57,46][this.stage],0);
        if(this.stage===0&&!m.boss) {
          m.lock=1.2;m.stun=1.15;m.cast=null;
        }
        // 传回木作技艺后，后两关的面技也能短暂定住普通守卫。
        if(this.stage>=1&&!m.boss) {m.stun=.68;m.cast=null;m.wait=.75;}
        if(this.stage===2||this.runes.has('回响')) this.delayed.push({m,t:.3,amount:26});
      }
      return;
    }
    if(p.cd>0 || d>(target.boss?307:228) || Math.abs(p.y-target.y)>116) return;
    p.face=dir(p,target);p.seq=p.chain>0?(p.seq+1)%3:0;p.chain=.92;
    const last=p.seq===2;
    p.frame=[4,5,6][p.seq];p.pose=last?.28:.205;p.cd=last?.42:.27;
    this.fx('arc',p.x,p.y,.25,{face:p.face,seq:p.seq});
    this.ai.learn('strike',range);
    sound.play(last?'heavy':'hit');
    if(last && this.runes.has('复燃')) this.hp=Math.min(this.max,this.hp+4);
    for(const m of this.mobs) {
      if(!m.hp) continue;
      const gather=last&&this.runes.has('合榫');
      const wide=last&&this.runes.has('开窑');
      const inRange=Math.abs(m.y-p.y)<(wide?164:119)&&(m.x-p.x)*p.face>=-105&&
        (m.x-p.x)*p.face<(wide?428:m.boss?330:250);
      if(gather && !m.boss && distance(m,p)<660) m.lock=.38;
      if(!inRange) continue;
      const dmg=last?33+(wide?11:0)+(this.runes.has('织影')?19:0):p.seq===1?21:17;
      this.hurt(m,dmg,last?405:45,p.seq===1||last);
      if(wide) this.fx('burst',m.x,m.y-90,.33,{color:'#ff872b'});
    }
  }
  cooldown() {return this.runes.has('风箱')?3.4:4.6;}
  drive(dt,input) {
    const p=this.p;
    decrease(p,['cd','chain','pose','skill','dash','slide','inv','pain'],dt);
    let {x,y}=input;
    if(p.slide>0) {
      this.fx('trail',p.x,p.y,.16,{face:p.face});
      p.x+=p.dx*dt;p.y+=p.dy*dt;
    } else {
      const m=this.closest();
      if(input.hit&&m) {
        if(!x&&!y && (distance(p,m)>(m.boss?280:212)||Math.abs(p.y-m.y)>95)) {
          const heading=Math.atan2((m.y-p.y)*1.45,m.x-p.x);
          x=Math.cos(heading);y=Math.sin(heading);
        }
        this.act('strike',input);
      }
      p.moving=Math.hypot(x,y)>.07;
      if(p.moving && p.pose<.10) {
        p.x+=x*560*dt;p.y+=y*310*dt;p.walk+=dt;
        if(Math.abs(x)>.08)p.face=Math.sign(x);
      }
    }
    p.x=clamp(p.x,130,1540);p.y=clamp(p.y,605,805);
  }
  plan(m) {
    const p=this.p, gap=distance(p,m);
    let action='strike', echo=false;
    if(m.boss) {
      if(!m.queue.length) {
        m.turn++;
        if(m.turn%2===0||m.enraged) {
          const guess=this.ai.predict(gap>310?'far':'near');
          m.queue=guess.sequence.slice(0,this.stage+1);
          this.aiText='照影学招 · '+m.queue.map(s=>verbs[s]).join(' → ');
          this.aiTimer=1.2+m.queue.length*1.08;
        } else action=['dash','skill','strike'][this.stage];
      }
      if(m.queue.length) { action=m.queue.shift();echo=true; }
    } else if(this.stage===1 && m.turn++%2===0) action='skill';
    else if(this.stage===2) action='dash';
    const duration=(m.boss?1.05:.92)-this.stage*.075-(m.enraged?.12:0);
    const rx=action==='skill'?(m.boss?274:138):action==='dash'?Math.abs(m.x-p.x)/2+165:m.boss?205:137;
    const ry=action==='skill'?123:action==='dash'?65:85;
    m.face=dir(m,p);
    m.cast={action,t:duration,total:duration,echo,rx,ry,
      x:action==='dash'?(m.x+p.x)/2:p.x,y:p.y,to:clamp(p.x+m.face*102,130,1540)};
    if(m.boss) sound.play('warn');
  }
  resolve(m) {
    const p=this.p, c=m.cast;
    m.cast=null; m.attack=.32;m.wait=m.queue.length?.22:m.boss?1.12:1.65;
    if(c.action==='dash') {m.x=c.to;m.y=c.y;}
    if(c.action==='strike' && distance(m,c)>340) {m.x=clamp(c.x-m.face*180,105,1567);m.y=c.y;}
    this.fx('blast',c.x,c.y,.38,{rx:c.rx,ry:c.ry,color:c.echo?'#dca0ff':'#ff6a33'});
    const hit=((p.x-c.x)/c.rx)**2+((p.y-c.y)/c.ry)**2<=1;
    if(p.inv || !hit) return;
    if(p.armor) {
      this.label('釉甲抵挡',p.x,p.y-235,'#99f8ff');p.armor=0;p.inv=.5; sound.play('pick');return;
    }
    const dmg=Math.round((m.boss?17+this.stage*4:m.elite?13:8+this.stage*2)*
      (this.runes.has('护釉')?.72:1)*Math.max(.5,1-.15*this.retries));
    this.hp=Math.max(0,this.hp-dmg);p.inv=.62;p.pain=.19;
    this.impact(p.x,p.y-140,'#ff742c',true);sound.play('hurt');
    this.label('−'+dmg,p.x,p.y-248,'#ff8e66',50);
  }
  guard(m,dt) {
    decrease(m,['wait','attack','stun','flash','lock'],dt);
    m.z=Math.max(0,m.z+m.vz*dt);
    m.vz=m.z?m.vz-1500*dt:0;
    if(!m.hp) {m.dead=Math.max(0,m.dead-dt);return;}
    const p=this.p;
    if(m.boss && !m.enraged && m.hp<=m.max*.5) {
      m.enraged=true;m.wait=.4;m.queue=[];m.cast=null;this.intro=2.5;
      this.note='领主已学会你的「'+this.ai.style()+'」 · 变招破局';
      this.fx('burst',m.x,m.y-170,.65,{color:'#ffa6fa'});sound.play('boss');
    }
    if(m.lock) {
      m.x+=(clamp(p.x+p.face*164,110,1560)-m.x)*dt*10;
      m.y+=(p.y-m.y)*dt*10;
    } else {
      m.x=clamp(m.x+m.push*dt,105,1567);m.push*=Math.exp(-7*dt);
    }
    m.moving=false;
    if(m.cast) {
      m.cast.t-=dt;
      if(m.cast.t<=0)this.resolve(m);
    } else if(!m.stun&&!m.attack) {
      m.face=dir(m,p);
      const gap=distance(m,p), reach=m.boss?306:this.stage===1?328:185;
      if(!m.wait && (gap<reach || m.queue.length || (m.boss&&gap<570))) this.plan(m);
      else if(gap>reach-40) {
        const angle=Math.atan2((p.y-m.y)*1.4,p.x-m.x);
        const speed=m.boss?192:128+this.stage*33+(m.elite?70:0);
        m.x+=Math.cos(angle)*speed*dt;m.y+=Math.sin(angle)*speed*.68*dt;
        m.walk+=dt;m.moving=true;
      }
    }
  }
  update(delta,input) {
    const dt=Math.min(.05,delta);
    this.tick+=dt;
    this.shake=Math.max(0,this.shake-dt*58);
    if(this.freeze>0) {this.freeze-=dt;return;}
    if(input.x||input.y||input.hit)this.awaitMove=false;
    if(this.awaitMove)return;
    this.time+=dt;
    decrease(this,['aiTimer','intro','decay'],dt);
    if(!this.decay)this.combo=0;
    for(const f of this.effects) f.t-=dt;
    this.effects=this.effects.filter(f=>f.t>0);
    for(const d of this.delayed) if((d.t-=dt)<=0)this.hurt(d.m,d.amount);
    this.delayed=this.delayed.filter(d=>d.t>0);
    if(!this.clear)this.drive(dt,input);
    for(const m of this.mobs)this.guard(m,dt);
    if(!this.hp)return 'defeat';
    this.mobs=this.mobs.filter(m=>m.hp||m.dead);
    if(!this.mobs.length) {
      this.clear+=dt;
      if(this.clear>.55) {
        if(this.room===1 && !this.waves) {
          this.spawn(126,618);this.spawn(1530,736);this.spawn(1320,645,false,true);
          this.waves++;this.clear=0;this.intro=1.6;this.note='第二波 · 两侧来敌';
        } else return this.room===2?'reward':'choice';
      }
    }
  }
}
