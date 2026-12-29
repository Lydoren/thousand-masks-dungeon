'use strict';
// A single lower loop. Each seam keeps its one-way lip, including after a reload.
class Depths {
  constructor(r){
    this.r=r;
    this.d=r.d.depths=Object.assign({holes:[],seen:[],turn:[3,2,1],spar:0},r.d.depths);
    this.stamps=[[-1040,1886,'鱼'],[172,1586,'莲'],[2070,1645,'燕']];
    this.reset();
    for(const b of r.hatches)if(this.d.holes.includes(b.hatch))this.open(b);
  }
  reset(){
    this.way=this.fx=this.drop=null;this.jet=this.pulse=this.cool=0;
    this.swimming=false;this.fallUntil=0;this.path=null;
  }
  wet(){const p=this.r.j.p;return p.y>1260&&p.x>=-1620&&p.x<=2832;}
  open(b){
    b.kind='wood';b.h=14;
    if(!this.d.holes.includes(b.hatch))this.d.holes.push(b.hatch);
  }
  seam(){
    const p=this.r.j.p;
    return this.r.hatches.find(b=>Math.abs(p.y-b.y)<9&&Math.abs(p.x-b.x-70)<72);
  }
  well(){
    const p=this.r.j.p;
    return this.r.hatches.find(b=>b.y===1192&&Math.abs(p.x-b.x-70)<75&&p.y>1259&&(b.x<-1620?p.grounded&&p.y===1560:p.y<1440));
  }
  break(b){
    const r=this.r,j=r.j,p=j.p;
    if(b.kind!=='wood'){
      this.open(b);r.flash=.14;r.freeze=.065;j.shake=6;sound.play('heavy');
      r.ripple(b.x+70,b.y,'#7fefff',104);
      for(let i=0;i<22;i++)r.parts.push({x:b.x+Math.random()*126,y:b.y,vx:Math.random()*210-105,vy:-Math.random()*237,life:.72,size:3+i%6,color:['#1e3050','#f5bc65','#3abbc6'][i%3]});
      j.kite.learn('wall');j.save();
    }
    // Apply the drop after the landing tick, when the mover has finished resolving contacts.
    this.drop=b;this.fallUntil=r.tick+.71;r.auto=null;
  }
  descend(){
    const r=this.r,p=r.j.p,b=this.drop;this.drop=null;
    p.x=clamp(p.x,b.x+20,b.x+b.w-20);
    Object.assign(p,{grounded:false,coyote:0,drop:.24,vy:175,vx:0,timer:0,action:'fall',y:b.y+3});
    r.mover.dropY=b.y;r.mover.reach=.25;r.j.pending={};
  }
  up(b){
    const r=this.r,j=r.j,p=j.p;
    this.open(b);this.reset();r.auto=null;
    p.x=b.x+70;p.y=b.y-1;p.grounded=false;
    r.mover=new Climber(p,(...a)=>r.event(...a));p.vy=-357;p.action='jump';j.pending={};
    r.ripple(p.x,p.y,'#a8fff9',90);sound.play('splash');j.save();
  }
  attack(p){
    if(!['slam','rush','rise','air'].includes(p.move))return false;
    this.fx={x:p.x,y:p.y,face:p.face,move:p.move,t:0};
    if(p.move!=='slam')return false;
    const b=this.seam();if(b)this.break(b);
    const j=this.r.j;
    j.shake=Math.max(j.shake,4);this.r.ripple(p.x,p.y-4,'#ffbe63',70);
    sound.play('heavy');return true;
  }
  reward(id){
    const r=this.r;
    if(id!=='smith')return;
    this.d.spar++;r.j.hp=r.j.max;
    r.j.toast(this.d.spar===1?'得「回火」 · 此后每第五次连击回气补血，可在剑架旁再战。':'试剑 '+this.d.spar+' 回 · 向右出剑庭能潜入水城。',3.7);
    sound.play('win');
  }
  stamp(){
    const p=this.r.j.p;
    return this.stamps.findIndex(([x,y],i)=>this.d.turn[i]&&Math.hypot(x-p.x,y+35-p.y)<90);
  }
  print(i){
    if(this.cool||i<0||!this.d.turn[i])return;
    const r=this.r,j=r.j,d=this.d,[x,y,name]=this.stamps[i];
    this.cool=.22;d.turn[i]=(d.turn[i]+1)%4;r.ripple(x,y,'#85f7ff',65);
    if(!d.turn[i]){
      r.night.gain(x,y,2);j.hp=j.max;j.kite.learn('cut');sound.play('win');
      r.mark=null;
      if(d.turn.every(n=>!n)){
        d.wings=true;r.bloom=2;r.flash=.22;
        j.toast('三版合印！夜市挂起了花布，空中按 K 可乘风斜飞。',4.2);
      }else j.toast('印下「'+name+'」纹 · '+d.turn.filter(n=>!n).length+'/3　按纸鸢找下一块花版。',2.8);
    }else sound.play('wood');
    j.save();
  }
  atLoft(){
    const p=this.r.j.p;
    return p.y===300&&p.x>=-2688&&p.x<=-2390;
  }
  ink(){
    const d=this.d,r=this.r,j=r.j;
    if(!d.wings){j.toast('阿锦 · 找齐井下的鱼、莲、燕三块花版，我就能印出整匹布了。',3.5);return;}
    d.print=(d.print||0)%3+1;
    r.ripple(-2560,247,'#75fff4',125);r.night.confetti=3;j.hp=j.max;
    r.mark=null;j.kite.learn('cut');sound.play('weave');
    j.toast('阿锦 · 我也会印了！'+['鱼纹护心，面技回血。','莲纹聚气，面技更快恢复。','燕纹护身，面技短暂免伤。'][d.print-1],3.8);
    j.save();
  }
  // Distances are measured at the swimmer's feet. Expand the reef by the collision box
  // and route through visible corners instead of pointing the kite into solid stone.
  passage(start,end){
    const blocks=this.r.reefs.map(b=>[b.x-20,b.y,b.x+b.w+20,b.y+b.h+66]);
    const clear=(a,b)=>!blocks.some(([l,t,h,v])=>{
      let lo=0,hi=1;
      for(const [u,s,f,z] of [[a.x,b.x,l,h],[a.y,b.y,t,v]]){
        if(u===s){if(u<=f||u>=z)return false;continue;}
        const x=(f-u)/(s-u),y=(z-u)/(s-u);
        lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
        if(hi<=lo)return false;
      }
      return true;
    });
    if(clear(start,end))return [end];
    const pts=[start,end];
    for(const [l,t,h,v] of blocks)for(const x of [l-19,h+19])for(const y of [t-19,v+19]){
      if(x>-1595&&x<2810&&y>1310&&y<2013)pts.push({x,y});
    }
    const prev=[],dist=pts.map(()=>Infinity),used=new Set();
    dist[0]=0;
    for(;;){
      let k=-1,low=Infinity;
      for(let i=0;i<pts.length;i++)if(!used.has(i)&&dist[i]<low){low=dist[i];k=i;}
      if(k<0)return [end];
      if(k===1)break;
      used.add(k);
      for(let q=1;q<pts.length;q++){
        if(used.has(q))continue;
        const len=low+Math.hypot(pts[k].x-pts[q].x,pts[k].y-pts[q].y);
        if(len<dist[q]&&clear(pts[k],pts[q])){dist[q]=len;prev[q]=k;}
      }
    }
    const steps=[];
    for(let k=1;k;k=prev[k])steps.unshift(pts[k]);
    return steps;
  }
  steer(){
    const r=this.r,p=r.j.p;
    if(!r.mark||!this.wet()){this.path=null;return;}
    if(this.target!==r.mark||!this.path||this.refresh<r.tick){
      this.path=this.passage(p,{x:r.mark.x,y:r.mark.y+34});
      this.target=r.mark;this.refresh=r.tick+.42;
    }
    while(this.path.length>1&&Math.hypot(this.path[0].x-p.x,this.path[0].y-p.y)<23)this.path.shift();
    return this.path[0];
  }
  guide(){
    const r=this.r,p=r.j.p;
    if(p.y<1260){
      if(p.x<-1550&&this.d.wings&&!this.d.print){
        r.mark={x:-2540,y:300};r.markTime=16;
        r.j.toast('纸鸢 · 从西边青鱼灯的木台向左跳，空中冲刺，找阿锦印布。',4.2);
        return true;
      }
      return false;
    }
    const dest=this.stamps.find((o,i)=>this.d.turn[i]);
    if(dest){r.mark={x:dest[0],y:dest[1]};r.j.toast('纸鸢 · 找到「'+dest[2]+'」花版，转动白点对准顶端金印。',3);}
    else{
      const b=r.hatches.slice(1).sort((a,b)=>Math.abs(a.x+70-p.x)-Math.abs(b.x+70-p.x))[0];
      r.mark={x:b.x+70,y:1313};r.j.toast('纸鸢 · 沿着青色气泡向上游，能回到地面。',3);
    }
    r.markTime=18;sound.play('kite');return true;
  }
  rack(){
    const p=this.r.j.p;return this.d.spar&&p.y===1560&&Math.abs(p.x+2570)<74&&this.r.d.night.ink.includes('smith');
  }
  action(){return this.atLoft()||this.seam()||this.well()||this.rack()||this.wet()&&this.stamp()>=0;}
  use(){
    const r=this.r,b=this.seam();
    if(this.atLoft()){this.ink();return true;}
    if(b){this.break(b);return true;}
    if(this.well()){this.up(this.well());return true;}
    if(this.rack()){
      const m=new InkFlock(r,spawns.filter(o=>o[0]==='smith').map(([id,kind,x,y,left,right])=>({id,kind,x,y,left,right,elite:true,hp:156+Math.min(120,this.d.spar*22)})));
      const f=r.night.flock;
      f.list=f.list.filter(o=>o.id!=='smith').concat(m.list);r.d.night.ink=r.d.night.ink.filter(o=>o!=='smith');
      r.j.hp=r.j.max;r.j.save();sound.play('boss');return true;
    }
    if(this.wet()){
      if(this.stamp()>=0)this.print(this.stamp());else this.guide();
      return true;
    }
    return false;
  }
  tap(x,y){
    if(this.atLoft()&&x<-2420&&y>160&&y<=310){this.ink();return true;}
    if(this.wet()){
      const goal={x,y:clamp(y+32,1310,2013)};
      this.swimSteps=this.passage(this.r.j.p,goal);this.way=this.swimSteps.shift();
      if(this.stamp()>=0&&Math.hypot(x-this.stamps[this.stamp()][0],y-this.stamps[this.stamp()][1])<65)this.print(this.stamp());
      return true;
    }
    const b=this.r.hatches.find(b=>Math.abs(x-b.x-70)<69&&Math.abs(y-b.y)<24);
    if(b&&b===this.seam()){this.break(b);return true;}
    if(this.rack()&&Math.abs(x+2570)<52&&y>1450)return this.use();
    return false;
  }
  caption(m){
    const r=this.r,p=r.j.p,b=this.seam(),f=m?'点这里':'F';
    if(this.atLoft())return f+(this.d.wings?(this.d.print?' 换印花 · '+['鱼纹回血','莲纹回气','燕纹护身'][this.d.print-1]:' 教阿锦印花，给面具添上新本领'):' 听阿锦讲花版');
    if(this.d.wings&&!this.d.print&&p.y===549&&p.x<-2210)return m?'向左跳，空中点冲飞上晒布台':'← 向左跳　空中按 K 飞上晒布台';
    if(this.d.wings&&!this.d.print&&p.x<-2330&&p.y===816)return m?'左侧爬梯，借鱼灯飞上晒布台':'← 爬梯借鱼灯，去街顶教阿锦印布';
    if(this.wet()){
      if(this.well())return '↑ 游出井口　·　'+f+' 破水';
      if(this.stamp()>=0)return (m?'点拓':'J')+' 转花版，白点对准金印';
      if(p.x<-1430&&p.y>1559)return '沿石壁向上游　←　铸剑遗庭';
      return (m?'方向游动　冲加速　纸鸢找花版':'按 R 寻花版，托起夜市的蓝花布')+'　'+this.d.turn.filter(n=>!n).length+'/3';
    }
    if(p.y>1260){
      if(this.rack())return f+' 试剑　·　再战执盾人';
      const a=r.night.flock.aim();
      if(a&&!p.grounded)return m?'按住击追打 · 点砸落地':'按住 J 追打 · 再按 U 砸地';
      if(a)return a.shielded?(m?'挑破盾 · 按住击 · 砸':'U 挑空破盾　按住 J 追击　空中 U 下砸'):(m?'冲后点击突刺':'K 闪身　接 J 突刺　L 面技');
      if(this.well())return f+' 回到井底　·　向右潜入水城 →';
      return this.d.spar?'← 剑架试剑　　　水城 →':'← 宫灯补血　　　执盾人 · 水城 →';
    }
    if(b&&p.grounded&&!r.closeWall&&(r.d.lion||b.hatch!==1))return b.kind==='wood'?f+' 下暗道　·　直走可过桥':(m?'跳起点砸，或点这里破板':'裂板 · 跳起按 U 砸穿　或 F 下探');
    if(!p.grounded&&r.hatches.some(b=>p.y<b.y&&p.y>b.y-170&&Math.abs(p.x-b.x-70)<69))return m?'点砸击穿裂板':'空中按 U 砸穿裂板';
    return '';
  }
  step(dt,i){
    const r=this.r,j=r.j,p=j.p,k=j.pending;
    if(this.fx&&(this.fx.t+=dt)>.25)this.fx=null;
    if(this.drop){this.descend();return true;}
    if(p.y>1260){
      const sector=Math.floor((p.x+2688)/345);
      if(!this.d.seen.includes(sector))this.d.seen.push(sector);
    }
    if(!this.wet()){
      if(this.swimming){this.reset();r.mover=new Climber(p,(...a)=>r.event(...a));p.vx=-172;}
      if(i.down&&p.grounded&&this.seam()?.kind==='wood'){this.break(this.seam());return true;}
      return false;
    }
    if(!this.swimming){
      this.swimming=true;r.auto=null;p.vx=0;p.vy=132;p.grounded=false;p.phase=0;
      p.action='swim';p.timer=0;p.x=Math.max(-1598,p.x);p.y=Math.max(p.y,1310);
      r.ripple(p.x,p.y-38,'#91fff0',74);sound.play('splash');
      if(!this.d.dove){this.d.dove=true;j.toast('水下没有时限 · 找三块花版，转正纹样，替夜市印一匹布。',4);}
    }
    for(const a of ['jet','cool','pulse'])this[a]=Math.max(0,this[a]-dt);
    for(const a of ['dash','inv','cd'])p[a]=Math.max(0,p[a]-dt);
    let dx=i.x,dy=Number(i.down||i.rise)-Number(i.jump||i.up);
    if(dx||dy)this.way=null;
    if(this.way){
      if(Math.hypot(this.way.x-p.x,this.way.y-p.y)<15)this.way=this.swimSteps.shift();
      if(this.way){dx=(this.way.x-p.x)/262;dy=(this.way.y-p.y)/231;}
    }
    const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;
    if(Math.abs(dx)>.15)p.face=Math.sign(dx);
    const b=this.well();
    if(b&&dy<-.48&&p.y<1340){this.up(b);return true;}
    if(k.dash&&!p.dash){
      this.jet=.29;p.dash=.54;this.vx=(dx||(!dy?p.face:0))*605;this.vy=dy*605;sound.play('splash');
    }
    if(k.strike||k.skill||i.hit&&!this.cool){
      if(this.stamp()>=0)this.print(this.stamp());
      else if(!this.cool){this.cool=.42;this.pulse=.42;r.ripple(p.x,p.y-38,'#a3fffc',114);sound.play('splash');}
    }
    j.pending={};p.phase=(p.phase+dt*1.65)%1;
    p.vx=this.jet?this.vx:nudge(p.vx,dx*262,dt*2160);
    p.vy=this.jet?this.vy:nudge(p.vy,dy*231+3*Math.sin(r.tick*3),dt*1950);
    let x=clamp(p.x+p.vx*dt,-1660,2810),y=clamp(p.y+p.vy*dt,1310,2013);
    if(p.y>1555)x=Math.max(-1600,x);
    if(x<-1600)y=Math.min(y,1555);
    for(const h of r.reefs){
      if(p.y>h.y&&p.y-66<h.y+h.h&&x+20>h.x&&x-20<h.x+h.w){
        x=p.x<h.x?h.x-20:h.x+h.w+20;p.vx=0;
      }
    }
    for(const h of r.reefs){
      if(x+20<=h.x||x-20>=h.x+h.w||y<=h.y||y-66>=h.y+h.h)continue;
      y=p.y<=h.y?h.y:h.y+h.h+66;p.vy=0;
    }
    p.x=x;p.y=y;
    if(this.way&&!this.swimSteps.length&&Math.hypot(p.x-this.way.x,p.y-this.way.y)<80&&this.stamp()>=0){this.print(this.stamp());this.way=null;}
    return true;
  }
  motif(s,x,y,i,c){
    const rows=[['000110000','101111100','111110110','011111111','111111110','101111100','000110000'],
      ['000010000','010111010','011010110','101101101','111010111','011111110','000111000'],
      ['110000011','111000111','011101110','001111100','000110000','000101000','001000100']][i];
    rows.forEach((row,v)=>{for(let u=0;u<9;u++)if(row[u]==='1')s.rect(x-9+u*2,y-7+v*2,2,2,c);});
  }
  draw(s,x,y,halo){
    const r=this.r,p=r.j.p,t=r.tick,g=s.g,d=this.d;
    const {sin,cos,round,abs}=Math,cyan='#6efff9';
    const visible=(a,b,w=80)=>a>x-w&&a<x+640+w&&b>y-w&&b<y+360+w;
    if(x<-2290&&x>-3320&&y<=310){
      g.save();g.translate(-2560,300);
      for(const u of [-80,80]){s.rect(u-3,-110,7,110,'#521f29');s.rect(u-3,-110,2,110,'#c17441');}
      s.rect(-89,-106,178,7,'#603125');s.rect(-89,-106,178,2,amber);
      for(let i=0;i<3;i++){
        const a=-44+i*43,h=54+sin(t*3+i)*4;
        s.rect(a-19,-101,38,h,d.wings?'#134a95':'#947657');
        s.rect(a-15,-97,30,2,paper);s.rect(a-15,h-109,30,2,paper);
        if(d.wings)this.motif(s,a,-75,i,d.print===i+1?amber:paper);
      }
      g.translate(Math.abs(p.x+2624)<82&&p.y<395?72:-73,0);drawProp(g,'npc',6,!!d.print,t);
      s.tag('阿锦',0,-71,46,amber,12);g.restore();
    }
    if(d.wings&&x<-780&&y<780){
      for(let u=-2610;u<-780;u+=218)if(visible(u,645,180)){
        g.save();g.translate(u,594);
        s.rect(-24,0,48,5,'#c37846');
        for(let k=0;k<11;k++){
          const a=Math.round(sin(t*3+k*.42+u)*k*.33);
          s.rect(a-19,k*9+4,38,9,'#153d85');for(const q of [-16,14])s.rect(q+a,k*9+4,2,9,'#70b7db');
          if(k%3===1)this.motif(s,a,k*9+9,d.print?d.print-1:(k-1)/3%3,'#f0fcfd');
        }
        g.restore();
      }
    }
    for(const b of r.hatches){
      const u=b.x+70,v=b.y,open=b.kind==='wood';
      if(!visible(u,v,175))continue;
      halo(g,u,v+11,57,open?'#2ecde7':'#ff722b');
      for(let k=-60;k<=60;k+=12){
        s.rect(u+k-5,v-2,10,3,open?'#41c4c4':'#ee844e');
        if(!open)for(let h=0;h<7;h++)s.rect(u+k+round(sin(k+h)*3),v+h*4,3,5,h<4?'#ffd572':'#673843');
      }
      for(let k=0;k<3;k++)for(let h=0;h<6;h++)s.rect(u-6+h,v+k*9+h+5+sin(t*4)*3,13-2*h,2,k===0?paper:cyan);
      if(!open)for(let a=0;a<11;a++)s.rect(u-61+(a*29)%124,v-(t*23+a*21)%36,2,2,amber);
      if(b.y>1100&&p.y>1250)for(let a=0;a<16;a++)s.rect(u+sin(a*21+t)*43,1254+(a*23-t*106+14000)%137,3,4,cyan);
    }
    if(y<913)return;
    if(visible(-2570,1560,124)){
      g.save();g.translate(-2570,1560);
      for(let z=-27;z<28;z+=54){s.rect(z-3,-66,7,66,'#411b22');s.rect(z,-66,2,58,'#cf7c41');}
      for(let z=-3;z<=3;z+=3){
        g.save();g.translate(z*6,-14);g.rotate(z*.058);
        s.rect(-4,-70,8,72,ink);s.rect(-2,-69,4,69,'#88baca');s.rect(0,-67,2,63,paper);
        s.rect(-9,-70,18,4,amber);s.rect(-2,-85,4,15,'#e4492d');s.rect(-3,-86,6,3,amber);g.restore();
      }
      for(const z of [-22,-53]){s.rect(-36,z,72,7,'#461a21');s.rect(-32,z,64,2,'#e59b47');}
      if(d.spar)s.tag('试剑 '+d.spar,0,-120,68);
      g.restore();
    }
    if(x<-2340)return;
    g.save();g.beginPath();g.rect(-1620,1236,4452,850);g.clip();
    for(let k=0;k<42;k++){
      const u=x+((k*67-x*.2+t*4+8600)%681),v=y+(k*53-t*(14+8*(k%4))-y*.31+900000)%390;
      g.globalAlpha=.26+.2*sin(k+2*t);s.circle(u,v,k%3+1,cyan);s.circle(u,v,k%3,'#0d325c');s.rect(u,v-1,1,1,paper);
    }
    g.globalAlpha=1;
    for(let k=0;k<12;k++){
      const u=x+(k*77+t*31-x*.35+46221)%740-38,v=y+118+sin(k*9)*13+sin(k+t*2)*5+k%3*63;
      const flee=abs(p.x-u)<100&&abs(p.y-35-v)<66;
      g.save();g.translate(round(u+(flee?sin(t*14)*8:0)),round(v));g.scale(k%3===0?-1:1,1);
      s.rect(-6,-2,11,4,'#f4ae4c');s.rect(-4,-3,6,2,paper);s.rect(3,-2,2,2,ink);
      s.rect(-10,-3+round(sin(t*7+k)),4,5,'#ed5539');g.restore();
    }
    for(let u=-1350;u<=2735;u+=390){
      if(!visible(u,1992,110))continue;
      for(let n=0;n<8;n++)for(let k=0;k<10+n%5;k++){
        const q=u+n*10+sin(t+n+k*.4)*k*.5;
        s.rect(q,2018-6*k,4,7,u<438?'#189e97':'#b94263');
        if(k%3===1)s.rect(q+(k%2?-5:3),2017-6*k,6,3,u<438?cyan:'#ff9854');
      }
    }
    this.stamps.forEach(([u,v,name],i)=>{
      if(!visible(u,v,132))return;
      const on=!d.turn[i],c=on?cyan:amber;
      halo(g,u,v,75,on?'#36fffc':'#ff8736');
      g.save();g.translate(u,round(v+sin(t*3)*3));
      s.circle(0,0,36,ink);s.circle(0,0,33,'#9c6238');s.circle(0,0,31,'#1e2442');
      for(let k=0;k<16;k++)s.rect(cos(k*Math.PI/8)*28-2,sin(k*Math.PI/8)*28-2,4,4,c);
      s.rect(-5,-39,10,7,c);s.rect(-3,-32,6,4,c);
      g.save();g.rotate(d.turn[i]*Math.PI/2);s.circle(0,-23,4,'#ffffff');
      g.scale(2,2);this.motif(s,0,0,i,on?cyan:paper);g.restore();
      s.tag(name+'纹'+(on?' · 已印':'花版'),0,53,76,c,12);g.restore();
    });
    g.restore();
    if(visible(-1620,1475,290)){
      for(let k=0;k<79;k++)s.rect(-1620+sin(t*3+.34*k)*4,1240+k*4,3,5,k%3?cyan:'#bfffff');
      s.tag('水城 →',-1617,1442,77,cyan);
    }
    if(this.wet()&&this.jet)for(let n=1;n<=16;n++)s.rect(p.x-p.vx*n*.012,p.y-33-p.vy*n*.012+sin(n*27+t*13)*15,4,3,cyan);
  }
  front(s,halo){
    const r=this.r,n=r.night,p=r.j.p,f=this.fx,g=s.g;
    if(n.counter>0)halo(g,p.x,p.y-35,56,'#39eae7');
    if(this.wet()&&this.stamp()>=0){
      const i=this.stamp(),[x,y]=this.stamps[i],v=Math.max(this.r.top+97,y-96);
      g.save();g.translate(Math.round(x),Math.round(v));s.circle(0,0,26,ink);s.circle(0,0,24,'#265182');s.rect(-4,-28,8,6,amber);
      g.rotate(Math.PI*.5*this.d.turn[i]);s.circle(0,-18,4,'#ffffff');this.motif(s,0,0,i,paper);g.restore();
    }
    if(!f)return;
    const {sin,cos}=Math,k=f.t/.25;
    g.save();g.translate(f.x,f.y);g.scale(f.face,1);g.globalAlpha=1-k;
    const c=f.move==='rise'?'#45fff0':f.move==='slam'?'#ff7233':'#ffc46f';
    if(f.move==='slam'||f.move==='rush'){
      for(let a=0;a<31;a++){
        const l=25+(a*11%37)+k*89;
        const u=l*(f.move==='slam'&&a%2?-1:1);
        const v=f.move==='slam'?-k*(a*39%77):-38+sin(a*83)*19;
        s.rect(u-6,v,a%3?9:23,2+a%2,a%3?c:paper);
      }
    }else{
      for(let h=0;h<72;h++){
        const a=1.04-h*.04-k*1.7,dist=61+27*k;
        const x=cos(a)*dist+16,y=sin(a)*dist-53;
        const w=2+sin(h/72*Math.PI)*8;s.rect(x-w/2,y-w/2,w,w,c);
        s.rect(x+cos(a)*5,y+sin(a)*5,4,4,paper);
      }
    }
    g.restore();
  }
  chart(s,a,b){
    const d=this.d,cyan='#73ffe5';
    s.rect(77,237,525,56,'#081a32');
    for(let k=0;k<16;k++)if(d.seen.includes(k)){
      s.rect(a(-2688+345*k),237,33,56,k<3?'#50232f':'#134863');
    }
    for(const o of this.r.reefs)if(d.seen.includes(Math.floor((o.x+2688)/345)))s.rect(a(o.x),b(o.y),Math.ceil(o.w*.095),Math.ceil(o.h*.073),'#7896ac');
    for(const o of this.r.hatches)s.text(o.kind==='wood'?'↕':'◆',a(o.x+70),b(o.y)+2,13,o.kind==='wood'?cyan:amber);
    s.text(d.seen.some(n=>n<3)?'剑庭':'？',142,254,12,'#ffd997');
    s.text(d.dove?'水城':'？',307,253,12,cyan);s.text(d.seen.some(n=>n>=9)?'船冢':'？',493,253,12,cyan);
    if(d.dove)this.stamps.forEach(([x,y,name],i)=>s.text(name,a(x),b(y),12,d.turn[i]?amber:'#8de4e1'));
  }
}
