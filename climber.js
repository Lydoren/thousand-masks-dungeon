'use strict';
// 行走、梯绳和攀沿共用脚底坐标。单向板只接住从上方落下的脚。
window.Climber=(()=>{
  const HALF=16,H=72,EPS=.01;
  const soft=b=>b.kind==='wood'||b.kind==='lift'||b.kind==='bridge';
  const over=(b,x,r=soft(b)?10:HALF)=>x+r>b.x+EPS&&x-r<b.x+b.w-EPS;
  const through=(b,y)=>y>b.y+EPS&&y-H<b.y+b.h-EPS;
  const ease=v=>v*v*(3-2*v);
  const approach=(x,y,v)=>x+Math.max(-v,Math.min(v,y-x));
  // 拳、剑、枪、刀、扇、锤各有起手节奏。每套收尾留出看清对手反击的空隙。
  const tempos=[
    [.206,.232,.322],[.222,.247,.331],[.229,.258,.343],
    [.238,.266,.365],[.19,.214,.296],[.274,.302,.407]
  ];
  const duration={air:[.21,.218,.26],rise:.30,rush:.264,skill:.4,slam:.228};
  const contact={light:.34,air:.32,rise:.32,rush:.30,skill:.34};
  const windup=.083,recover=.145;
  const smooth=x=>ease(Math.max(0,Math.min(1,x)));
  // 位移曲线分两段，出招时蹬地，触敌刹住，收势时后脚跟进。
  const travel=f=>.43*smooth((f-.04)/.30)+.57*smooth((f-.485)/.47);

  return class Climber {
    constructor(p,emit=()=>{}){
      this.p=p;this.emit=emit;
      this.ladder=null;this.edge=null;
      this.wall=0;this.kicked=0;this.wallTime=0;
      this.reach=0;this.commit=0;this.airDash=false;this.stride=0;
      this.rushTime=this.floatTime=this.airHits=0;
      this.rising=this.confirmed=this.flying=false;
      this.combo=null;
      this.dropY=-Infinity;
      Object.assign(p,{vx:0,vy:0,walk:0,phase:0,timer:0,action:'idle',move:null,hit:false,
        coyote:0,dash:0,cd:0,drop:0,chain:0,extra:0,seq:0,inv:p.inv||0,face:p.face||1});
    }
    begin(action,duration=0,move=null){
      const p=this.p;
      p.action=action;p.move=move;p.phase=0;p.hit=false;p.timer=p.duration=duration;
      this.confirmed=p.recoil=false;
      p.plant=p.follow=0;
    }
    // 只有确实打中敌人才能借势跃起。每次离地最多两次借力滞空。
    confirm(move,target=null){
      const p=this.p;
      if(!move||move!==p.move||!p.hit||this.confirmed)return;
      this.confirmed=p.recoil=true;
      this.foe=move==='light'?target:null;
      if(move==='rise'){
        p.vy=-464;p.grounded=false;p.coyote=0;
        this.rising=true;this.reach=.19;
      }else if(move==='air'&&!p.grounded&&this.airHits<2){
        this.airHits++;this.floatTime=.13;this.rising=false;p.vy=-56;
      }
    }
    strike(powers){
      const p=this.p;
      p.hit=true;
      this.emit(p.action,p,{move:p.move,down:this.down,smash:!!powers.smash});
    }
    combat(i,k,powers){
      const p=this.p,air=!p.grounded;
      const dash=p.action==='dash'&&p.timer;
      const plunge=air&&(k.rise||i.down&&(i.hit||k.strike));
      const rush=this.rushTime&&k.strike&&!plunge;
      // 命中后点按可以更早变招；按住则前两击顺势相接，最后一击必须收招。
      const light=p.move==='light',last=light&&p.seq===2;
      const cancel=p.move&&p.hit&&p.phase>=(this.confirmed?(last?.71:.57):(last?.86:.77));
      const follow=p.move==='rise'&&this.confirmed&&p.phase>=.715;
      const repeat=light&&!last&&this.confirmed&&p.phase>=(p.seq?.89:.84);
      const go=!p.timer||p.action==='land';
      if(dash&&(!rush||p.phase<.38))return;
      if(!dash&&!go&&!cancel)return;
      let move;
      if(plunge)move='slam';
      else if(k.rise)move='rise';
      else if(k.skill&&!p.cd)move='skill';
      else if(rush)move='rush';
      else if(k.strike||i.hit&&(go||follow||repeat))move=air?'air':'light';
      if(!move)return;
      if(dash&&this.flying)p.vy=Math.max(-330,p.vy);
      if(i.x&&!this.commit)p.face=i.x;
      if(move==='skill'){k.skill=0;p.cd=1.2;}
      else {k.strike=0;k.rise=0;}
      this.rushTime=0;
      this.down=!!i.down||move==='slam';
      const chain=move==='light'||move==='air';
      p.seq=chain&&p.chain&&this.combo===move?(p.seq+1)%3:0;
      if(move!=='light'||!p.chain)this.foe=null;
      p.chain=chain?.58:0;this.combo=move;
      if(move==='slam'){p.vy=0;this.floatTime=0;this.rising=false;}
      const w=p.swingWeapon=p.weapon??powers.weapon??window.journey?.role?.weapon??0;
      const span=move==='light'?tempos[w][p.seq]:move==='air'?duration.air[p.seq]:duration[move];
      this.begin(move==='skill'?'skill':'strike',span,move);
      this.drive=0;
      this.catchup=0;
    }
    jump(kind){
      const p=this.p;
      this.floatTime=this.rushTime=0;this.rising=false;
      p.grounded=false;p.coyote=0;p.drop=0;
      p.vy=kind==='double'?-476:-506;
      if(kind==='double')p.extra=0;
      if(kind==='walljump'){
        p.face=-this.wall;p.vx=p.face*258;
        this.kicked=this.wall;this.commit=.135;
      }
      this.wallTime=0;this.reach=.20;this.edge=this.ladder=null;
      this.begin('jump');this.emit(kind,p);
    }
    free(x,y){
      return !this.blocks.some(b=>!soft(b)&&over(b,x)&&through(b,y));
    }
    // 横木每 16 像素一根。以路程驱动动作，倒爬时手脚会循原轨迹回落。
    climb(dt,i,k){
      const p=this.p,dir=Number(!!i.down)-Number(!!i.up);
      if(!this.ladder&&dir&&!this.reach&&(!p.timer||p.action==='land')&&!p.drop&&
        !(i.hit||k.strike||k.rise||k.skill||k.dash)){
        const l=this.ladders.find(l=>Math.abs(l.x-p.x)<35&&
          p.y>=l.y-(dir>0?4:-1)&&p.y<=l.y+l.h+(dir<0?4:-1)&&this.free(l.x,p.y));
        if(l){
          this.ladder=l;p.vx=p.vy=p.coyote=this.wallTime=this.commit=0;
          p.grounded=false;this.kicked=0;this.airDash=false;p.extra=this.double;
          this.begin('climb');
          if(i.up)k.jump=0;
        }
      }
      const l=this.ladder;
      if(!l)return false;
      const leap=k.jump&&(!i.up||this.wasUp);
      if(leap||k.dash||i.hit||k.strike||k.skill||k.rise||(!dir&&i.x)){
        this.ladder=null;this.reach=.19;
        if(i.x)p.face=i.x;
        if(leap){k.jump=0;this.jump('jump');}
        else if(!dir&&i.x)p.coyote=.085;
        return false;
      }
      k.jump=0;
      p.x=approach(p.x,l.x,dt*380);
      const bottom=l.y+l.h,prev=bottom-p.y;
      const y=Math.max(l.y,Math.min(bottom,p.y+dir*dt*112));
      if(!this.free(p.x,y)){p.vy=0;return true;}
      p.y=y;
      p.vy=dir*112;
      const d=bottom-p.y;
      p.phase=((d+8)%32)/32;
      if(Math.floor(prev/32)!==Math.floor(d/32))this.emit('climb',p);
      if((dir<0&&p.y<=l.y+1)||(dir>0&&p.y>=bottom-1)){
        p.y=dir<0?l.y:bottom;
        p.vy=0;this.ladder=null;p.grounded=true;this.begin('idle');
      }
      return true;
    }
    // 攀沿前同时检查头顶和落脚点，避免窄缝把角色夹进实心地形。
    catchEdge(b,side){
      const p=this.p;
      if(this.reach||p.timer||p.vy<0||p.y<b.y+20||p.y>b.y+71)return;
      const x=p.x+side*(HALF+Math.min(18,b.w/2));
      if(!this.free(x,b.y)||!this.free(p.x,b.y)||!this.free(p.x,b.y+68))return;
      this.edge={x,y:b.y,start:p.x,side,time:0};
      p.coyote=p.vy=p.vx=0;p.face=side;p.grounded=false;
      this.begin('hang');this.emit('grab',p);
    }
    hang(dt,i,k){
      const p=this.p,e=this.edge;
      if(!e)return false;
      e.time+=dt;
      if(p.action==='hang'){
        if(i.down||i.x===-e.side){
          this.edge=null;this.reach=.23;
          if(k.jump){this.wall=e.side;k.jump=0;this.jump('walljump');}
          else {this.wallTime=0;this.emit('drop',p);}
          return false;
        }
        p.y=approach(p.y,e.y+68,dt*260);
        if(i.up||k.jump||(i.x===e.side&&e.time>.105)){
          k.jump=0;e.depth=p.y-e.y;e.time=0;
          this.begin('vault');this.emit('vault',p);
        }
      }else{
        const t=p.phase=Math.min(1,e.time/.265);
        p.y=e.y+e.depth*(1-ease(Math.min(1,t/.64)));
        p.x=e.start+(e.x-e.start)*ease(Math.max(0,(t-.64)/.36));
        if(t===1){
          this.edge=null;p.grounded=true;this.wallTime=0;
          this.begin('idle');p.vx=i.x*106;
        }
      }
      return true;
    }
    update(dt,i,k,blocks,ladders,powers={}){
      const p=this.p;
      this.blocks=blocks.filter(b=>b.h>0&&b.w>0&&!b.gone);
      this.ladders=ladders;this.double=Number(!!powers.double);
      for(const f of ['timer','dash','cd','chain','inv','coyote','drop'])p[f]=Math.max(0,p[f]-dt);
      this.wallTime=Math.max(0,this.wallTime-dt);
      this.reach=Math.max(0,this.reach-dt);
      this.commit=Math.max(0,this.commit-dt);
      this.rushTime=Math.max(0,this.rushTime-dt);
      this.floatTime=Math.max(0,this.floatTime-dt);
      if(p.action==='dash'&&this.flying&&!p.timer)p.vy=Math.max(-330,p.vy);
      if(p.timer){
        if(p.move==='slam'){
          if(!p.hit)p.timer=Math.max(recover,p.timer);
          p.phase=p.hit?1-.39*p.timer/recover:.58*(p.duration-p.timer)/windup;
        }else p.phase=1-p.timer/p.duration;
      }else {p.move=null;p.recoil=false;}
      if(!this.hang(dt,i,k)&&!this.climb(dt,i,k))this.move(dt,i,k,powers);
      this.wasUp=i.up;
      for(const f in k)k[f]=Math.max(0,k[f]-dt);
    }
    move(dt,i,k,powers){
      const p=this.p,from=p.x;
      let support;
      if(p.grounded){
        support=this.blocks.find(b=>Math.abs(p.y-b.y+(b.dy||0))<EPS&&over(b,p.x-(b.dx||0)));
        if(support){
          p.x+=support.dx||0;p.y=support.y;
          p.extra=this.double;p.coyote=.11;
          this.kicked=0;this.airDash=false;this.wallTime=0;
          this.airHits=this.floatTime=0;this.rising=false;
        }else p.grounded=false;
      }
      if(k.jump&&!(p.action==='dash'&&p.timer)){
        if(i.down&&support&&soft(support)){
          k.jump=0;p.drop=.19;p.grounded=false;p.coyote=0;
          p.vy=90;this.dropY=p.y;this.reach=.23;this.emit('drop',p);
        }else if(p.coyote){k.jump=0;this.jump('jump');}
        else if(this.wallTime&&this.wall!==this.kicked){k.jump=0;this.jump('walljump');}
        else if(p.extra){k.jump=0;this.jump('double');}
      }
      if(!p.timer&&i.x&&!this.commit)p.face=i.x;
      if(k.dash&&!p.dash&&!this.airDash){
        k.dash=0;this.commit=0;this.airDash=true;
        if(i.x)p.face=i.x;
        this.rushTime=.29;this.floatTime=0;this.rising=false;
        this.flying=!!powers.wings&&!p.grounded;
        p.vy=0;p.dash=.56;p.inv=.24;
        this.begin('dash',.158);this.emit('dash',p);
      }else this.combat(i,k,powers);
      const active=p.timer>0,attacking=active&&p.move;
      const dash=active&&p.action==='dash';
      const slam=attacking==='slam'&&!p.hit;
      const strike=attacking&&!p.hit&&!slam&&p.phase>=contact[p.move]-1e-6;
      // 慢帧也停在刃口真正贴上对手的姿势，过掉的时间保留在计时器中。
      if(strike)p.phase=contact[p.move];
      let step;
      if(dash){
        p.vx=p.face*(830-390*p.phase);
        // 斜飞在一帧中点取速，收尾限速，避免慢帧使惯性跳高翻倍。
        const mid=Math.min(1,p.phase+dt*.5/p.duration);
        p.vy=this.flying?-1380+1050*mid:0;
      }else if(slam){
        p.vx=approach(p.vx,i.x*74,dt*3800);
        p.vy=p.timer>recover?0:865;
      }else{
        if(attacking==='rush')p.vx=p.face*372*(1-p.phase);
        else if(attacking==='rise'&&!p.hit){
          const pos=10*smooth(p.phase/contact.rise);
          step=p.face*(pos-this.drive);this.drive=pos;p.vx=0;
        }else if(attacking==='light'&&p.grounded&&!this.commit){
          const speed=p.swingWeapon===5?133:178;
          const pos=speed*p.duration*travel(p.phase);
          step=(pos-this.drive)*i.x;this.drive=pos;
          // 只有命中活着的对手才略跟上击退。按住前进时在近身处收脚，冲刺仍能穿身。
          const m=this.foe,gap=m&&(m.x-p.x)*p.face;
          if(m&&!m.dead&&gap>0&&Math.abs(m.y-(p.y-40))<76){
            const stride=(p.seq===2?10:5)*smooth((p.phase-.51)/.32);
            if(!i.x&&p.hit&&this.confirmed&&support){
              const distance=Math.min(stride-this.catchup,Math.max(0,gap-[59,80,99,77,68,72][p.swingWeapon]));
              if(over(support,p.x+p.face*distance,0))step=p.face*distance;
            }else if(i.x===p.face)step=p.face*Math.min(Math.abs(step),Math.max(0,gap-43));
            this.catchup=stride;
          }
          // 保持镜头前视量平稳；步伐只通过下方的碰撞检测位移一次。
          p.vx=approach(p.vx,i.x*speed,dt*3100);
        }else if(!this.commit){
          const speed=attacking&&p.grounded?(p.phase<.54?0:188):224;
          p.vx=approach(p.vx,i.x*speed,dt*(p.grounded?3400:1910));
        }
        const gravity=this.floatTime?360:this.rising?1080:p.vy<0?(i.jump||p.vy<-380?1035:1390):1370;
        p.vy=Math.min(610,p.vy+dt*gravity);
      }

      let side=0,surface;
      let x=p.x+(step??p.vx*dt);
      for(const b of this.blocks){
        if(soft(b)||!through(b,p.y))continue;
        const left=b.x-HALF,right=b.x+b.w+HALF;
        if(p.x<=left+EPS&&x>=left){x=left;side=1;surface=b;}
        if(p.x>=right-EPS&&x<=right){x=right;side=-1;surface=b;}
      }
      if(attacking==='light'&&p.grounded){
        if(p.hit)p.follow+=(x-p.x)*p.face;
        else p.plant+=(x-p.x)*p.face;
      }
      p.x=x;
      if(side){
        p.vx=0;
        // 保留碰壁帧，贴墙起冲也能触发破岩锤。
        if(dash)p.timer=Math.min(.042,p.timer);
        if(!p.grounded&&surface.kind==='stone'&&i.x===side&&!i.down){
          this.wall=side;this.wallTime=.09;
          this.catchEdge(surface,side);
          if(this.edge)return;
          if(!active&&p.vy>0)p.vy=Math.min(p.vy,112);
        }
      }
      if(strike)this.strike(powers);
      let y=p.y+p.vy*dt,landed=false;
      for(const b of this.blocks){
        if(!over(b,x))continue;
        const dy=b===support?0:b.dy||0;
        if(soft(b)&&p.drop&&Math.abs(b.y-this.dropY)<26)continue;
        if(p.y<=b.y-dy+EPS&&y>=b.y){y=b.y;landed=true;}
        else if(!soft(b)&&p.y-H>=b.y+b.h-dy-EPS&&y-H<b.y+b.h){
          y=b.y+b.h+H;p.vy=Math.max(0,p.vy);this.flying=false;
        }
      }
      p.y=y;
      if(landed){
        if(slam){
          p.timer=recover;p.phase=.61;p.grounded=true;
          this.strike(powers);
        }
        if(!p.grounded&&p.vy>202){
          this.emit('land',p,p.vy);
          if(!p.timer&&!i.x)this.begin('land',.105);
        }
        p.vy=0;
      }
      p.grounded=landed;
      if(!p.timer){
        if(p.grounded){
          const pushing=i.x&&this.blocks.some(b=>b.kind==='crate'&&through(b,p.y)&&
            Math.abs(b.x+b.w/2-p.x-i.x*(HALF+b.w/2))<3);
          const walk=Math.abs(p.x-from)/(pushing?76:122);
          p.walk=(p.walk+walk)%1;
          this.stride+=walk;
          if(this.stride>=.5){this.stride-=.5;this.emit('step',p);}
          p.action=pushing?'push':Math.abs(p.vx)>6?'run':i.down?'crouch':'idle';
          p.phase=p.walk;
        }else if(this.wallTime>.08&&p.vy>=0){
          p.action='slide';p.phase=(p.y%52)/52;
        }else{
          p.action=p.vy<0?'jump':'fall';
          p.phase=p.vy<0?Math.max(0,1+p.vy/506):Math.min(1,p.vy/455);
        }
      }
    }
  };
})();
