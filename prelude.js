'use strict';
// 序章复用正篇的 120 Hz 碰撞、武器节奏和打击反馈。重温时独立运行，不回写当前装备和坐标。
class Prelude {
  constructor(owner,replay){
    this.owner=owner;this.replay=replay;
    const saved=replay?null:owner.data.prologue;
    this.hero=saved?.hero??owner.role.hero;
    this.weapon=saved?.weapon??(replay?owner.role.weapon:[1,4,5,2][this.hero]);
    this.jobs=[0,3,1,2];
    this.time=this.age=this.cam=this.freeze=this.flash=this.guard=this.wind=0;
    this.done=false;this.paused=false;this.stage='choice';this.note='';this.clock=0;
    this.lantern=!!saved?.lantern;this.check=saved?.check||0;
    this.friends=[0,1,2,3].filter(i=>i!==this.hero);
    this.controls={left:[37,312,'◀'],right:[101,312,'▶'],dash:[474,316,'冲'],jump:[535,307,'跳'],strike:[600,309,'击']};
    if(saved?.started)this.enter(this.check);
  }
  save(finished=false){
    if(this.replay)return;
    const j=this.owner;
    j.data.prologue={started:true,hero:this.hero,weapon:this.weapon,check:this.check,lantern:this.lantern,finished};
    Object.assign(j.role.d,{hero:this.hero,weapon:this.weapon,job:this.jobs[this.hero]});
    j.hp=j.max=j.role.health();j.save();
  }
  end(skip=false){
    this.done=true;this.skip=skip;
    if(!this.replay)this.save(true);
  }
  pause(){
    this.paused=!this.paused;this.pending={};this.aim=null;
    sound.scene(this.paused?'pause':this.check?'river':'town');
  }
  say(text,t=2){this.clock=t;this.note=text;}
  enter(check,retry=false){
    this.check=check;this.friends=[0,1,2,3].filter(i=>i!==this.hero);
    this.age=this.freeze=this.wind=this.guard=0;
    this.pending={};this.aim=null;
    this.stage=!check?'yard':check>3?'boat':'run';
    this.obstacles=[{x:1040,hp:1},{x:2120,hp:2}];
    this.goals=[800,1570,2480];
    const x=[142,420,865,1635,2705][check];
    this.p={x,y:278,hero:this.hero,weapon:this.weapon,grounded:true,face:1};
    this.j={p:this.p,role:{weapon:this.weapon},shake:0};
    this.impact=new ImpactFX(this);
    this.mover=new Climber(this.p,(k,p)=>this.motion(k,p));
    this.cam=!check?0:check>3?2440:x-180;
    this.wave=x-(retry?380:248);
    this.waterDelay=retry?1.6:1.05;
    this.mistakes=retry?(this.mistakes||0)+1:0;
    const tile=(x,end,y=278,kind='stone')=>({x,y,w:end-x,h:kind==='wood'?16:97,kind});
    this.deck=[tile(0,1210),tile(1314,1810),tile(1916,3010),tile(925,1124,185,'wood'),
      tile(1670,1800,187,'wood'),tile(1840,1982,123,'wood'),tile(2035,2190,188,'wood')];
    this.beams=[655,1480,1990,2345].map(x=>({x,t:-1}));
    this.flash=check?.23:.12;
    this.master=x+327;this.tether=0;
    sound.scene(check?'river':'town');
    if(!check)this.say('陆九川　'+actors[this.hero][0]+'，先敲响这面渡江鼓！',3.8);
    else if(retry)this.say('师父一篙捞住了你！再来，别怕。',2);
    else if(check===1){sound.play('splash');this.say('堤破了！往右跑，把三个同门都带上船！',3);}
    else this.say(check>3?'陆九川　拉紧缆绳，接住他们！':'师父在下游等你！',2.4);
    this.save();
  }
  motion(k,p){
    if(k==='jump'||k==='dash'||k==='walljump')sound.play('dash');
    if(k!=='strike'&&k!=='skill')return;
    const range=87+armory[this.weapon][3];
    const near=x=>Math.abs(p.x-x)<range&&(x-p.x)*p.face>=-25&&Math.abs(p.y-278)<100;
    this.impact.swing(p);
    const target=this.stage==='yard'&&near(313)?{x:313}:this.stage==='run'&&this.obstacles.find(o=>o.hp&&near(o.x));
    if(!target){sound.play('dash');return;}
    this.mover.confirm(p.move);
    this.impact.hit(target.x,232,36,p.face,p.move,false);this.flash=.05;sound.play('heavy');
    if(this.stage==='yard'){
      this.stage='staff';this.age=0;this.wind=1.48;this.attempts=0;
      this.say('陆九川　看我肩膀。亮红时，架住这一篙！',1.8);sound.play('bell');
    }else {
      target.hp-=p.move==='rush'||p.move==='slam'?2:1;
      if(target.hp<=0){this.wave-=62;sound.play('wood');}
    }
  }
  interact(){
    if(this.stage==='staff'){if(!this.guard){this.guard=.32;sound.play('wood');}return;}
    if(this.stage==='boat'){
      if(this.tether>=3){if(this.age>1.1)this.end();return;}
      this.pull=.38;this.tether++;this.age=0;
      this.say(['一！　抓住我。','二！　再用力！','师父问　人齐了没？'][this.tether-1],1.16);
      sound.play(this.tether===3?'boat':'wood');return;
    }
    const x=this.goals[this.check-1];
    if(this.stage!=='run'||Math.abs(this.p.x-x)>93||Math.abs(this.p.y-278)>82)return;
    this.impact.mark(x,238,1,false,4,.35);sound.play('pick');
    const id=this.friends[this.check-1];
    this.say(actors[id][0]+'　'+['我会游水，去接下一个！','我来牵绳，你在前面开路！','我数过了，连你一共四个！'][this.check-1],1.7);
    this.check++;this.wave=Math.min(this.p.x-265,this.wave-96);
    this.waterDelay=.73;this.mistakes=0;this.save();
  }
  key(k){
    if(k==='Escape'||k==='KeyP'){this.pause();return;}
    if(k==='KeyX'){this.end(true);return;}
    if(this.paused){if(k==='Enter'||k==='Space')this.pause();return;}
    if(this.stage==='choice'){
      if(['Enter','KeyF','Space','KeyJ'].includes(k)){this.enter(0);return;}
      let hero=this.hero;
      if(/^Digit[1-4]$/.test(k))hero=+k.slice(-1)-1;
      if(k==='KeyD'||k==='ArrowRight')hero=(hero+1)%4;
      if(k==='KeyA'||k==='ArrowLeft')hero=(hero+3)%4;
      if(['KeyQ','KeyS','ArrowDown'].includes(k))this.weapon=(this.weapon+1)%6;
      if(['KeyW','ArrowUp'].includes(k))this.weapon=(this.weapon+5)%6;
      if(this.hero!==hero){this.hero=hero;this.weapon=[1,4,5,2][hero];}
      sound.play('wood');return;
    }
    if(k==='KeyF'||k==='Enter'||k==='KeyG'||this.stage==='boat'&&['Space','KeyJ'].includes(k))this.interact();
  }
  tap(x,y){
    if(x>540&&y<43){this.key('KeyX');return;}
    if(this.paused||this.stage!=='choice'&&x>473&&y<43){this.pause();return;}
    if(this.stage==='choice'){
      if(y<37&&x>427){this.enter(0);return;}
      if(y>279){
        if(x>471)this.enter(0);
        else if(x<356){this.weapon=clamp(Math.floor((x-10)/57),0,5);sound.play('wood');}
        else this.key('KeyQ');
      }else if(y>32)this.key('Digit'+(1+Math.min(3,Math.floor(x/160))));
      return;
    }
    if(this.stage==='boat'){this.interact();return;}
    if(y>=280&&x>150&&x<445){
      if(this.stage==='yard')this.aim=313;
      else if(this.stage==='staff'||Math.abs(this.goals[this.check-1]-this.p.x)<93)this.interact();
      else if(this.stage==='run')this.aim=this.p.x+295;
      return;
    }
    for(const [key,[a,b]] of Object.entries(this.controls))if(Math.hypot(x-a,y-b)<33)return key;
    if(this.stage==='staff'){this.interact();return;}
    const wx=x+this.cam;
    if(this.stage==='yard'){this.aim=313;return;}
    const barrier=this.obstacles.find(o=>o.hp&&Math.abs(wx-o.x)<62);
    this.aim=barrier?barrier.x:wx;
    if(y<190)return 'jump';
  }
  step(dt,input){
    if(this.paused||this.done)return;
    this.time+=dt;this.age+=dt;
    if(this.stage==='choice')return;
    this.impact.step(dt);
    for(const k of ['clock','flash','guard','freeze','waterDelay','pull'])this[k]=Math.max(0,(this[k]||0)-dt);
    this.j.shake=Math.max(0,this.j.shake-28*dt);
    if(this.freeze)return;
    if(this.stage==='boat'){
      if(this.tether===3&&this.age>6.3)this.end();
      return;
    }
    const p=this.p,i={...input},run=this.stage==='run',goal=this.goals[this.check-1];
    if(i.x)this.aim=null;
    if(this.aim!=null){
      const dx=this.aim-p.x,ob=this.obstacles.find(o=>o.hp>0&&o.x<=this.aim+32&&o.x>p.x&&o.x-p.x<76&&p.y>194);
      if(ob||this.aim===313&&Math.abs(dx)<70){p.face=ob?1:Math.sign(dx)||1;i.hit=true;}
      else if(Math.abs(dx)>12)i.x=Math.sign(dx);else this.aim=null;
      if(goal&&Math.abs(p.x-goal)<67&&this.aim>=goal-60)this.aim=null;
    }
    const wall=(x,y=-200,h=650)=>({kind:'edge',x,y,w:42,h});
    const blocks=[...this.deck,wall(-26),wall(run?(goal?goal-32:2890):this.stage==='yard'?302:349)];
    if(run){for(const o of this.obstacles)if(o.hp)blocks.push(wall(o.x-18,198,80));}
    else if(this.stage!=='yard')this.aim=null;
    this.mover.update(dt,i,this.pending,blocks,[],{weapon:this.weapon});
    if(this.stage==='staff'){
      this.master=nudge(this.master,p.x+111,dt*279);
      this.wind-=dt;
      if(this.wind<=0){
        const defended=this.guard>0||p.inv>0||p.y<224;
        if(!defended&&!this.attempts++){
          this.wind=1.32;this.say('再试一次，等红光贴近再招架。',1.2);sound.play('wood');
        }else{
          this.impact.hit(p.x+26,p.y-48,34,-1,'return',false);
          this.stage='storm';this.age=0;this.flash=.105;
          this.say(defended?'好！……等等，怎么有水声？':'陆九川收了篙。远处传来一声巨响。',1.15);
          sound.play('heavy');
        }
      }
    }
    if(this.stage==='storm'&&this.age>1.06){this.enter(1);return;}
    if(!run)return;
    this.cam=clamp(p.x-181,0,2440);
    if(!this.waterDelay)this.wave=Math.max(p.x-326,this.wave+dt*Math.max(75,151-this.mistakes*22));
    for(const b of this.beams){
      if(b.t<0&&p.x>b.x-178)b.t=0;
      if(b.t<0||b.t>1.4)continue;
      b.t+=dt;
      if(!b.hit&&b.t>.76&&b.t<.94&&Math.abs(p.x-b.x)<46&&!p.inv){
        b.hit=true;p.inv=.6;p.vx=-215;this.freeze=.114;this.j.shake=5;
        this.say('屋梁要塌，冲刺穿过红光！',1.4);sound.play('hurt');
      }
    }
    if(!this.lantern&&Math.abs(p.x-1910)<42&&p.y<153){
      this.lantern=true;this.say('师父的鱼灯 · 往后能替你挡一次重伤。',2.3);
      sound.play('bell');this.save();
    }
    if(p.y>345||p.x<this.wave+12){
      sound.play('splash');
      if(this.check>3)this.enter(4);else this.enter(this.check,true);
    }else if(this.check===4&&p.x>=2690)this.enter(4);
  }
  select(s,m){
    const g=s.g,t=this.time;
    g.drawImage(s.art.birth,0,0,640,360);
    const left=[9,166,321,477];
    for(let i=0;i<4;i++){
      const a=left[i],on=i===this.hero,c=on?'#fff7a6':'#dba55c';
      if(!on)s.rect(a,35,154,240,'#06091f68');
      else {
        for(const k of [0,2]){
          g.strokeStyle=k?'#fff9c0':'#ffb32b';g.lineWidth=2;g.strokeRect(a+k,34+k,154-2*k,241-2*k);
        }
        for(let n=0;n<21;n++)s.rect(a+6+((n*47)%143),265-((n*61+t*34)%212),2,2,n%2?paper:amber);
      }
      s.tag(actors[i][1]+' · '+trades[this.jobs[i]][0],a+77,210,139,c,12,on?'#802520ef':'#070c1dd9');
      s.box(a+25,232,104,37,on?'#881d14':'#201127',c);
      s.text(actors[i][0],a+77,250,19,c);
      s.tag(''+(i+1),a+16,49,21,c,13);
    }
    s.rect(11,282,345,62,'#0a0d21');
    for(let k=0;k<6;k++){
      const a=13+k*57,on=k===this.weapon;
      s.box(a,285,54,57,on?'#99281a':'#171124',on?'#fff8c6':'#ac7238');
      weaponIcon(s,k,a+27,306);s.text(armory[k][0],a+27,330,12,on?paper:amber);
    }
    s.rect(355,285,120,56,'#080d21d9');
    s.text(armory[this.weapon][1],415,300,16,amber);
    s.text(armory[this.weapon][2],415,325,12,paper,116);
    s.tag(m?'点选人物与兵器':'A D 选人 · Q 换兵器',96,18,161,amber,12);
    s.tag(m?'点按拜师':'回车 拜师',478,18,94,paper,12);
    s.tag(this.replay?'退出重温':'跳过序章',585,18,79,amber,12);
  }
  elder(s,x,y,angle,dir=-1){
    const g=s.g,t=this.time,{round:R,abs,sin,cos,min,max,PI}=Math;
    const K='#100e21',B='#172640',N='#124456',J='#197177',A='#4cb9ad',I='#a0efd6';
    const D='#48202a',M='#893d27',O='#c16a2f',G='#f4a639',L='#ffda72',W='#fff4bf';
    const S='#616486',F='#b1c0cf',P='#fffbea',V='#911c31',Q='#f53e29',U='#ff8751';
    g.save();g.translate(R(x),R(y));g.scale(dir,1);
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),-R(y),w,h);};
    // 按像素扫描线绘制。所有局部坐标都从脚底向上量。
    function line(x,y,a,b,c,r=0){
      const n=max(1,Math.ceil(max(abs(a-x),abs(b-y))));
      g.fillStyle=c;
      for(let i=0;i<=n;i++)g.fillRect(R(x+(a-x)*i/n)-r,-R(y+(b-y)*i/n)-r,2*r+1,2*r+1);
    }
    function poly(c,...p){
      let lo=200,hi=-200;
      for(let i=1;i<p.length;i+=2){lo=min(lo,p[i]);hi=max(hi,p[i]);}
      for(let v=Math.ceil(lo);v<=hi;v++){
        let l=200,r=-200;
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          if((p[i+1]>v)===(p[j+1]>v))continue;
          const u=p[i]+(p[j]-p[i])*(v-p[i+1])/(p[j+1]-p[i+1]);
          l=min(l,u);r=max(r,u);
        }
        if(l<=r)rect(l,v,R(r)-R(l)+1,1,c);
      }
    }
    const boat=this.stage==='boat',rock=boat?sin(t*3.6):0;
    const a=angle+rock*.23,back=max(0,-a),push=max(0,(a-.24)/1.15);
    const lean=R(push*9-back*5+rock*3),h=R(sin(t*3.8)+back*3-push*5);
    const armX=R(24+push*11+back*4),armY=R(44+h+back*20+push*4+rock*5);
    const u=sin(a),v=cos(a),pole=(d,k=0)=>[armX+u*d+v*k,armY+v*d-u*k];
    // 前腿屈膝，后腿蹬直，绑腿落在同一条地平线。
    for(const f of [-1,1]){
      const b=f*19,d=f*15+8+lean*.5;
      line(f*5,31+h,d,20,B,7);line(d,20,b,6,K,5);
      line(d,20,b,6,f===1?S:B,4);
      for(let i=0;i<3;i++){
        const m=b+(d-b)*(.22+i*.25);
        line(m-3,9+i*3,m+3,11+i*3,i===2?G:F);
      }
      poly(K,b-6,8,b+3,9,b+8,5,b+11,6,b+9,0,b-7,0);
      line(b-5,3,b+8,3,M);line(b-4,2,b+8,2,G);line(b+3,6,b+8,5,S);
    }
    function sleeve(ax,ay,bx,by,cx,cy){
      line(ax,ay,bx,by,K,8);line(bx,by,cx,cy,K,6);
      line(ax,ay,bx,by,N,7);line(bx,by,cx,cy,J,5);
      line(ax,ay+5,bx,by+5,A,1);line(bx,by+4,cx,cy+4,I);
      const d=cx*.74+bx*.26,e=cy*.74+by*.26;
      line(d,e,d,e,D,5);line(d,e,d,e,O,4);line(d-2,e+4,d+3,e+3,L);
    }
    sleeve(lean+4,50+h,lean+16,34+h,...pole(-16));
    // 墨青袍摆分叉，露出朱红里衬和双道织金滚边。
    g.save();g.translate(0,-h);
    poly(K,lean-12,58,lean+10,58,15,30,27,16,2,13,-14,12,-36,19);
    poly(V,-17,29,11,20,-12,14,-33,19);
    poly(N,lean-10,57,lean+9,56,12,33,24,18,2,15,-18,18,-30,21);
    poly(J,lean+5,54,lean+10,54,9,35,23,18,11,17,1,33);
    poly(A,lean+8,52,3,31,13,17,17,18,7,32);
    line(-29,21,2,16,G);line(2,16,23,19,L);line(-9,30,-23,20,B,1);
    line(-12,34,12,36,K,3);line(-12,34,12,36,V,2);line(-11,36,11,38,Q);
    line(5,35,8,36,G,3);line(6,35,7,36,W,1);
    // 蓑衣的长草由背脊垂下，外层短草压住内层。
    g.save();g.translate(lean,0);
    for(let layer=0;layer<2;layer++){
      for(let i=0;i<=19;i++){
        const k=i/19,b=R(-45+53*k+3*sin(i*8)+sin(t*5+i*.5)*(1-k)*3+layer*(13-9*k));
        const e=R(24+20*k+3*cos(i*19)+layer*8);
        line(-7+10*k,57,b,e,K,2);
        line(-7+10*k,58,b,e+1,[M,O,D,M][i%4],1);
        line(-8+10*k,57,b-1,e+3,i%3===1?L:layer?G:O);
      }
    }
    line(-23,50,-4,54,D,1);line(-23,51,-4,55,G);
    for(let i=0;i<6;i++)rect(-22+i*3,52+i*.6,1,3,W);
    // 绛色帽缨随转身向后抛。
    for(let j=1;j>=0;j--){
      for(let i=0;i<50;i++){
        const k=i/50,b=R(63+k*(j?-14:4)+sin(t*6-6*k+j)*k*6),z=-8-i;
        const width=R(5-4*k**4);
        rect(z,b+1,1,width+2,K);rect(z,b,1,width,j?V:Q);
        if(!j)rect(z,b,1,1,U);
      }
    }
    // 侧脸、眉峰和两束随风分开的白髯。
    poly(K,-11,72,13,74,15,66,19,62,15,60,13,53,-7,55,-14,64);
    poly(M,-8,71,12,71,14,66,17,62,12,61,11,56,-7,57);
    poly('#f5ae72',2,68,12,67,13,65,17,62,12,62,10,59,4,60);
    line(6,66,12,65,K);rect(10,66,2,3,K);rect(11,66,1,1,W);
    line(3,69,12,67,P,1);line(12,67,15,68,F);
    line(-7,65,-5,61,S,4);line(-8,67,-6,61,F,2);
    for(let i=0;i<7;i++){
      const z=-4+i*2,b=R(1+i*2+sin(t*4-i*.42)*3),e=R(36+abs(i-4)*3);
      poly(K,z-3,62,z+3,61,b+2,e+4,b,e-1,b-4,e+7);
      poly(i%2?F:S,z-2,62,z+2,61,b+1,e+4,b,e+1,b-3,e+7);
      line(z,59,b,e+5,i>2?P:F);
    }
    line(6,58,13,58,D);line(11,61,19,57,F);line(10,62,17,59,P);
    line(9,61,4,57,P,1);line(6,56,1,54,F);
    // 斗笠留一线背光，竹骨从红结向檐口散开。
    poly(K,-34,72,-7,90,1,91,32,71,31,68,-11,70,-31,68);
    poly(M,-31,72,-6,89,0,89,29,71,-8,73);
    poly(O,-17,74,-4,89,0,89,29,71,12,73);
    poly(G,-4,88,0,89,25,73,9,75);
    for(let i=-29;i<=26;i+=5)line(-3,87,i,73+R(2*cos(i*.09)),i<0?D:M);
    line(-32,71,-6,74,O,1);line(-6,74,30,70,G,1);
    line(-32,72,-6,75,L);line(-6,75,29,71,W);
    line(-9,86,2,86,V,1);line(-7,87,2,87,Q);line(-5,90,-2,90,K,2);
    line(-5,90,-2,90,G,1);rect(-5,91,3,1,W);
    g.restore();g.restore();
    // 竹篙用同一组局部轴驱动双拳和铜箍，收势时篙尾点地。
    const end=boat?-65:max(-53,-armY/v);
    line(...pole(end),...pole(72),K,3);line(...pole(end),...pole(72),M,2);
    line(...pole(end,1),...pole(72,1),G,1);line(...pole(end,2),...pole(72,2),L);
    for(const d of [end+3,-25,6,27,49,69]){
      line(...pole(d,-3),...pole(d,3),K,1);line(...pole(d+1,-3),...pole(d+1,3),G);
      line(...pole(d+2,0),...pole(d+2,3),W);
    }
    sleeve(lean-8,50+h,lean+4,35+h+back*13,armX,armY);
    g.save();g.translate(lean,-h);
    poly(K,-26,42,-16,56,-7,58,1,55,3,46,-5,49,-14,44);
    for(let i=0;i<11;i++){
      const b=i*2.4-23,e=45+3*sin(i*4)+i*.36;
      line(-11+i*.47,56,b,e,M,1);
      line(-11+i*.47,56,b,e+1,i%2?O:G);
    }
    line(-15,55,-6,56,L);line(-15,54,-6,55,O);
    line(-8,43,-4,40,A);line(-7,40,-3,37,B);
    g.restore();
    for(const d of [-16,0]){
      const [b,e]=pole(d);
      line(b-1,e,b+1,e,K,4);line(b-1,e,b+1,e,M,3);
      if(!d){
        line(b-7,e,b-7,e,D,5);line(b-7,e,b-7,e,G,4);
        line(b-7,e,b-7,e,N,3);line(b-7,e,b-7,e,O,2);
        line(b-9,e+3,b-6,e+4,W);rect(b-8,e+1,3,2,L);rect(b-7,e,1,1,P);
      }
      line(b-2,e+1,b+2,e+1,'#ef9960',1);line(b-2,e+3,b+2,e+3,W);
      line(b,e-1,b+3,e-1,D);
    }
    g.restore();
  }
  pupil(s,x,y,h,size=.68,face=-1){
    const g=s.g;g.save();g.translate(Math.round(x),Math.round(y));g.scale(size*face,size);
    drawFighter(g,{action:'idle',hero:h,weapon:0,face,walk:0,seq:0,phase:0},this.time+h);g.restore();
  }
  drum(s){
    const on=this.stage==='staff',t=this.time;
    for(let i=-1;i<=1;i+=2){
      s.rect(308+i*19,215,10,64,ink);s.rect(310+i*19,215,5,61,'#b45524');
    }
    for(const [n,c] of [[32,ink],[29,'#8f1f24'],[24,'#e88732'],[21,'#fff4bd'],[17,'#ffa544'],[9,'#d44519']])s.circle(313,221,n,c);
    for(let k=0;k<12;k++)s.circle(313+26*Math.sin(k*.524),221+26*Math.cos(k*.524),1.7,amber);
    if(!on)s.text('▼',313,165+3*Math.sin(t*5),18,amber);
  }
  yard(s){
    const t=this.time,a=this.age,staff=this.stage==='staff';
    const angle=staff?clamp(1.5-this.wind*6,-.83,1.39):this.stage==='storm'?1.39*(1-clamp((a-.12)*3,0,1)):.14;
    s.rect(0,256,740,24,'#35212b');
    for(let n=0;n<20;n++){s.rect(n*39,226,8,55,ink);s.rect(n*39+1,224,6,54,'#984332');s.rect(n*39-1,223,10,4,amber);}
    s.rect(0,234,700,6,'#7d221a');s.rect(0,234,700,2,'#f89e48');
    Masonry.draw(s.g,{kind:'stone',x:0,y:278,w:640,h:90},'shrine',t);
    if(this.stage==='yard')this.drum(s);
    this.elder(s,this.master,278,angle);
    if(staff){
      const danger=this.wind<.34;
      s.tag(danger?'架！':'起势',this.master,155,64,paper,15,danger?'#ca2625':'#3a1826');
      s.rect(this.master-34,169,68,5,ink);
      s.rect(this.master-34,169,68*(1-this.wind/1.5),5,danger?'#ff352b':amber);
      if(this.guard)for(let n=-12;n<=12;n++)s.rect(this.p.x+42-n*n*.13,this.p.y-42+n*3,4,4,'#a9ffff');
    }else s.tag('师父 · 陆九川',this.master,155,108,amber,13);
    if(this.stage==='storm')s.rect(0,0,640,360,'rgba(2,12,43,'+Math.min(.86,a*.75)+')');
  }
  rain(s){
    const t=this.time;
    for(let n=0;n<106;n++){
      const x=(n*199.9-t*127+90000)%675,y=(n*127.35+t*(365+n%7*29))%380-12;
      s.rect(x,y,1,5,'#a6dfff95');s.rect(x-1,y+5,1,4,'#c8f4ff80');
    }
  }
  foam(s,x,y,w){
    const t=this.time;
    for(let k=0;k<w;k+=6){
      const a=Math.sin(k*.06+t*5),b=Math.sin(k*.16-t*8);
      const h=Math.round(y+4*b+a*6);
      s.rect(x+k,h,7,118,'#082745');
      s.rect(x+k,h,7,9+4*b,'#246f9b');s.rect(x+k,h,7,3,'#88e4ff');
      s.rect(x+k,h+23+3*a,8,2,'#175188');
      if(k%24===0)s.rect(x+k,h-2,16,3,paper);
    }
  }
  flood(s){
    const t=this.time,cam=this.cam,g=s.g,p=this.p;
    for(const b of this.deck)if(b.x+b.w>cam-25&&b.x<cam+670)Masonry.draw(g,b,'wheel',t);
    for(const b of this.beams)if(b.t>=0&&b.t<1.05){
      const y=Math.min(264,-15+Math.max(0,b.t-.39)*670);
      s.rect(b.x-42,274,84,4,'#ef5126');s.rect(b.x-38,44,76,230,'#ff232228');
      s.text('！',b.x,103,23,'#ff8454');
      g.save();g.translate(b.x,y);g.rotate(-.29+b.t*.48);s.rect(-52,-18,104,23,ink);s.rect(-52,-16,104,16,'#834233');
      s.rect(-51,-13,102,4,'#e99145');g.restore();
    }
    for(const o of this.obstacles)if(o.hp>0){
      for(let n=0;n<5;n++){
        g.save();g.translate(o.x,269-n*15);g.rotate(n%2?.23:-.23);
        s.rect(-34,-8,68,18,ink);s.rect(-32,-7,64,14,'#783621');s.rect(-32,-6,64,4,'#de8b42');
        s.rect(-23,-6,4,14,'#331325');s.rect(24,-6,4,14,'#331325');g.restore();
      }
      s.text('裂',o.x,236,23,amber);
    }
    if(!this.lantern){
      const y=86+5*Math.sin(t*4);
      for(let a=0;a<9;a++)s.rect(1890+a,y-a,29-2*a,2*a+1,a<2?'#fff6a5':'#ff803b');
      s.rect(1918,y-6,6,12,amber);s.rect(1894,y-2,3,3,ink);s.text('鱼灯',1910,y-23,12,amber);
    }
    for(const [i,x] of this.goals.entries())if(i>=this.check-1&&x-cam<725){
      this.pupil(s,x,278,this.friends[i],.76);s.tag(actors[this.friends[i]][0]+'！',x,189+3*Math.sin(t*4),66,amber,13,'#5b1223');
    }
    for(const x of [1210,1810])if(x>cam&&x<cam+620)s.text('跳 ↗',x-6,225,16,paper);
    this.foam(s,cam,318,646);
    if(p.x>2290)this.elder(s,2760,278,.3);
  }
  breaker(s){
    const t=this.time,actual=this.wave-this.cam,x=actual<47?47+actual*.093:actual;
    for(let i=0;i<45;i++){
      const u=90+i*6,z=x-(1-i/45)**2*80+Math.sin(i*.38+t*8)*8;
      s.rect(-6,u,z+5,7,'#093555');s.rect(z-47,u,48,7,'#12759c');
      s.rect(z-27,u,25,7,'#46b3ce');s.rect(z-8,u,15,7,'#d5fbff');
      if(i%3===0)s.rect(z+15+12*Math.cos(i+t*6),u-5,4,5,'#c2f4ff');
    }
    for(let i=0;i<58;i++)s.rect(171+i*5,43,4,3,2780*i/58<this.wave?'#ff6445':'#558baf');
    for(const a of this.goals)s.circle(171+a*.104,44,3.2,amber);
    s.circle(171+this.p.x*.104,44,4.3,'#faffef');
  }
  ferry(s){
    const g=s.g,t=this.time,n=this.tether,end=n===3,age=end?this.age:0;
    const x=264+Math.sin(t*2)*3+Math.max(0,age-.6)*31,y=272+Math.sin(t*3)*6;
    this.foam(s,0,253,642);
    Masonry.draw(g,{kind:'stone',x:-28,y:254,w:249,h:111},'wheel',t);
    this.elder(s,184-Math.max(0,age-1.45)*45,254,.47,age>1.3?-1:1);
    for(let k=0;k<16;k++)s.rect(x+k*3,y+k*3,335-k*6,4,k===0?amber:k<5?'#9e4a2a':k%4?'#422030':'#190f23');
    s.rect(x-12,y-13,21,15,'#922625');s.rect(x+323,y-13,24,15,'#922625');
    this.pupil(s,x+68-(this.pull?7:0),y,this.hero,.97);
    for(let k=0;k<3;k++){
      const aboard=k<n;
      this.pupil(s,aboard?x+140+k*67:30+k*52,aboard?y:252,this.friends[k],aboard?.83:.6,aboard?-1:1);
    }
    if(age<1.3){
      for(let i=0;i<130;i++){
        const u=i/130;
        s.rect(198+u*(x-137),206+u*28+Math.sin(u*Math.PI)*(this.pull?3:13),3,3,'#ffcf7a');
      }
    }
    this.foam(s,0,321,642);
    this.rain(s);
    if(end){
      s.rect(0,0,640,360,'rgba(0,6,19,'+clamp((age-1.45)*.42,0,.91)+')');
      if(age>1.05)s.text('“师父，您还没上船！”',320,age>2.6?128:91,22,paper);
      if(age>2.6)s.text('他把缆绳解开，转身又往水里走。',320,171,16,amber);
      if(age>3.7)s.text('十年后，江心学堂又响起了那面渡江鼓。',320,221,16,'#b4eefc');
    }
  }
  prompt(m){
    const x=this.p.x,w=this.stage;
    if(w==='yard')return m?'按住右方向靠近，点「击」敲鼓':'按 D 靠近，按 J 敲响渡江鼓';
    if(w==='staff')return m?'见红点这里招架，或点「冲」躲开':'见红按 G 招架，或用 K 闪身';
    if(w==='storm')return '快跑，去渡口！';
    if(w==='boat')return this.tether===3?this.age<=1.1?'三！　师父，人齐了！':(m?'点按启程':'F 启程'):(m?'点这里拉绳':'按 F 拉绳')+'　同门上船 '+this.tether+'/3';
    if(Math.abs(x-this.goals[this.check-1])<93)return (m?'点这里伸手':'F 伸手')+'，拉住'+actors[this.friends[this.check-1]][0];
    if(this.obstacles.some(o=>o.hp&&x>o.x-164&&x<o.x))return m?'长按「击」清障，或跳上木架':'按住 J 劈开路障，或跳上木架';
    if([1210,1810].some(a=>x>a-144&&x<a+90))return m?'跑到边缘，按住「跳」越过断桥':'边缘按住空格跳过断桥 · K 空中冲刺';
    if(this.check===4)return '三个人都跟上了，去找师父 →';
    return (m?'按住向右，点冲躲避落木':'D 向右跑　K 冲过落木')+'　→ '+actors[this.friends[this.check-1]][0];
  }
  draw(s,m){
    const g=s.g,t=this.time,w=this.stage,p=this.p,run=w==='run',boat=w==='boat',storm=run||boat;
    if(w==='choice')this.select(s,m);
    else{
      const shake=reduce.matches?0:this.j.shake;
      g.save();g.translate(Math.round(shake*Math.cos(t*66)),Math.round(shake*Math.sin(t*93)));
      g.drawImage(storm?s.art.torrent:s.art.courtyard,storm?-Math.round(this.cam*.064)-5:-5,-7,storm?846:657,storm?418:370);
      if(boat)this.ferry(s);
      else {
        g.save();g.translate(-Math.round(this.cam),0);
        if(run)this.flood(s);else this.yard(s);
        s.rect(p.x-23,p.y-2,46,4,'#08071290');
        g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.face,1);
        p.guardTime=this.guard;drawFighter(g,p,t);g.restore();
        this.impact.draw(s);g.restore();
        if(run){this.rain(s);this.breaker(s);}
        else for(let n=0;n<29;n++)s.rect((n*47+t*27+5*Math.sin(n+t))%648,(n*61+t*27)%318,4,2,n%2?'#ffdaab':'#ffa0a2');
      }
      g.restore();
      if(this.flash&&!reduce.matches){g.save();g.globalAlpha=Math.min(.45,this.flash*3);s.rect(0,0,640,360,paper);g.restore();}
      s.tag(boat?'月桥渡 · 离岸':run?'渡江 · 同门 '+(this.check-1)+'/3':'十年前 · 百工镇',80,21,141,paper,14);
      s.tag('暂停',506,21,49,amber);s.tag(this.replay?'退出重温':'跳过序章',585,21,82,amber,12);
      if(this.clock>0)s.tag(this.note,320,run?p.y<190?227:69:65,Math.min(452,this.note.length*15+28),paper,14,'#090e24ee');
      else if(!storm&&w==='yard')s.tag(actors[this.hero][1]+' · '+actors[this.hero][4],320,62,242,amber);
      if(!boat&&m)for(const [a,b,txt] of Object.values(this.controls)){
        s.circle(a,b,27,ink);s.circle(a,b,25,amber);s.circle(a,b,23,txt==='击'?'#6c101e':'#0c1939');
        s.text(txt,a,b,18,amber);
      }
      const text=this.prompt(m);
      const cx=m&&!boat?285:320,d=Math.min(boat||!m?215:142,text.length*8.1+21);
      s.box(cx-d,293,d*2,39,'#171326ed');
      s.text(text,cx,312,15,paper,d*2-18);
      if(!boat&&!m)s.text('A D 移动　 空格 跳跃　 J 攻击　 K 冲刺　 F 互动',320,347,12,paper);
    }
    if(this.paused){
      s.rect(0,0,640,360,'#00091ac4');s.box(197,124,246,106);
      s.text('暂停',320,157,23,amber);s.text(m?'触碰继续':'Esc 继续　 X 跳过序章',320,198,14);
    }
  }
}
