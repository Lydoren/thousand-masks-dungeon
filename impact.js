'use strict';
// 所有击火都停在碰撞发生的世界坐标。打停只停角色，火星仍会飞散。
window.ImpactFX=(()=>{
  const {sin,cos,round,abs,max,min}=Math;
  const limit=u=>max(0,min(1,u));
  const paper='#fffcdc',gold='#ffd05a',rust='#ee5c2f';
  const inks=['#ffa54a','#84e6ff','#ffbd66','#ffe27a','#62ffce','#ff8535'];
  const cut=[0,.97,.09,1.19,.62,.94];
  // 一根中粗两端细的像素线。场景有缩放时依然对齐到世界像素。
  function shard(g,x,y,a,back,reach,radius,color){
    const u=cos(a),v=sin(a),n=max(1,Math.ceil((back+reach)*max(abs(u),abs(v))));
    g.fillStyle=color;
    for(let i=0;i<=n;i++){
      const d=(back+reach)*i/n-back;
      const w=round(radius*(1-abs(d)/max(.1,d<0?back:reach)));
      g.fillRect(round(x+u*d)-w,round(y+v*d)-w,2*w+1,2*w+1);
    }
  }
  function blow(g,e){
    const {age,a,heavy,w,tint}=e;
    const life=limit(1-age/(heavy?.162:.124)),q=limit(age/.06);
    if(!life)return;
    const length=(heavy?41:28)*(.64+.37*q),r=heavy?3:2;
    // 刃口的切线留得稍久些；枪尖沿刺入方向贯穿，扇骨分出两道细芒。
    g.globalAlpha=limit(life*1.65);
    const slash=w>0&&w<5,span=length*(slash?1.27:.77);
    shard(g,0,0,a,span*(1-q*.51),span*(1.04+q*.31),r*life,tint);
    if(w===4)for(const side of [-1,1])shard(g,side*6,2,a+side*.18,span*.5,span*.67,0,tint);
    if(w===2)shard(g,7,-4,a,span*.46,span*.83,0,gold);
    if(q<1){
      const k=1-q,b=length*k*.55;
      shard(g,0,0,a+1.45,b,b*1.12,r*k,gold);
      shard(g,0,0,a-.83,b,b*.81,r*k+1,rust);
      shard(g,0,0,a+1.45,b*.83,b*.75,k,paper);
    }
    shard(g,0,0,a,span*.72*life,span*(.97+.18*q),r*.48*life,paper);
  }
  function dust(g,e){
    const u=e.age/e.life,dist=(e.heavy?51:16)*(1-(1-u)**3);
    g.globalAlpha=.88*(1-u);
    if(e.heavy){
      for(const side of [-1,1]){
        const x=side*dist;
        shard(g,x,-2,side>0?-.03:3.17,dist*.56,8,1,gold);
        shard(g,x*.8,-4,side>0?-.12:3.26,dist*.54,3,0,paper);
      }
    }
    // 脚掌扬尘从地面外翻，底部留一条平整的暗线。
    for(let i=0;i<(e.heavy?7:3);i++){
      const x=round(dist*(i%2&&e.heavy?1:-1)*(.43+.15*i));
      const y=round(-1-u*(5+(i*5)%12)),r=1+round((1-u)*(2+i%4));
      g.fillStyle='#77635b';g.fillRect(x-r,y-r,2*r+1,r+1);
      g.fillStyle='#dca171';g.fillRect(x-r+1,y-r-1,r+1,2);
    }
  }
  return class ImpactFX{
    constructor(r){
      this.r=r;this.marks=[];this.lock=0;this.serial=0;
      this.reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    }
    mark(x,y,face,heavy,w,a,ground=false,small=false){
      const reduced=this.reduced?.matches;
      const life=ground&&!heavy?.155:heavy?.31:.223;
      const e={x:round(x),y:round(y),age:0,life,face:face||1,w,tint:inks[w],a,heavy,ground,sparks:[]};
      const count=reduced?2:small?3:heavy?12:7;
      const seed=++this.serial*1.71;
      if(!ground||heavy)for(let i=0;i<count;i++){
        // 每颗碎屑只在生成时采样，抽帧与暂停不会改变方向。
        const wave=sin(i*23.5+seed),speed=(heavy?269:212)*(1+.46*cos(seed+i*8.43));
        const angle=ground?-1.56+wave*1.28:
          (i%4===0?3.14:a*.47-.38)+wave*(i%2?.69:1.31);
        e.sparks.push({vx:cos(angle)*speed,vy:sin(angle)*speed,
          life:life*(.76+.23*wave),c:i%3===0?rust:i%2?gold:e.tint});
      }
      if(this.marks.length>=10)this.marks.shift();
      this.marks.push(e);
    }
    swing(p){
      this.contact=p.action==='strike'?window.drawFighter?.contact?.(p):null;
      if(!p.grounded)return;
      const w=p.swingWeapon??this.r.j.role?.weapon??0,slam=p.move==='slam';
      const hammer=w===5&&p.move==='light'&&p.seq!==1;
      if(slam||hammer){
        const x=hammer&&this.contact?this.contact.x:p.x+p.face*(hammer?79:32);
        this.mark(x,p.y,p.face,true,w,0,true);
        this.r.j.shake=max(this.r.j.shake||0,slam||p.seq===2?2.1:1.1);
      }else if(p.move==='rise'||p.move==='rush'||p.move==='light'&&(p.seq===2||p.plant>5)){
        this.mark(p.x-p.face*24,p.y,p.face,false,w,0,true);
      }
    }
    hit(x,y,n,face,move,dead){
      const r=this.r,j=r.j,p=j.p;
      const direct=p.move===move&&p.hit,assist=move==='assist';
      const w=assist?0:(direct?p.swingWeapon:undefined)??p.weapon??j.role?.weapon??0;
      if(direct&&this.contact&&face===p.face){
        const dx=(this.contact.x-x)*face;
        if(abs(dx)<22)x+=face*max(-8,min(10,dx));
        y+=max(-19,min(19,this.contact.y-y));
      }
      const slam=move==='slam',fin=direct&&p.seq===2;
      const heavy=!!dead||slam||fin||move==='rise'||move==='return'||move==='rush'||n>=31||w===5;
      const a=slam?1.35:move==='rise'?-1.18:move==='rush'?-.11:
        direct&&p.seq===1?(w===2?-.38:-.92):fin&&w===0?-.14:cut[w];
      // 连弩、多目标和同帧反击共用一次打停，不能叠加成硬直。
      const group=this.lock>0;
      this.mark(x,y,face,heavy,w,a,false,group||assist);
      if(group)return;
      this.lock=.092;
      const stop=assist?.014:slam||fin&&w===5?.074:dead?.066:heavy?.054:w===4?.025:.034;
      const push=assist?.58:slam||fin&&w===5?4.2:heavy?2.9:1.28;
      r.freeze=max(r.freeze||0,stop);
      j.shake=max(j.shake||0,push);
    }
    step(dt){
      this.contact=null;
      this.lock=max(0,this.lock-dt);
      for(let i=this.marks.length-1;i>=0;i--){
        const e=this.marks[i];
        if((e.age+=dt)>=e.life)this.marks.splice(i,1);
      }
    }
    draw(s){
      const g=s.g;
      for(const e of this.marks){
        const t=e.age;
        g.save();g.translate(e.x,e.y);g.scale(e.face,1);
        if(e.ground)dust(g,e);
        for(const p of e.sparks){
          if(t>p.life)continue;
          const x=p.vx*(t+.025),y=p.vy*(t+.025)+430*t*t;
          if(e.ground&&y>0)continue;
          g.globalAlpha=limit((1-t/p.life)*2);
          const a=Math.atan2(p.vy+860*t,p.vx);
          shard(g,x,y,a,(e.heavy?10:6)*(1-t/p.life),1.5,t<.06?1:0,p.c);
          if(t<.075){g.fillStyle=paper;g.fillRect(round(x),round(y),2,1);}
        }
        if(!e.ground)blow(g,e);
        g.restore();
      }
    }
  };
})();
