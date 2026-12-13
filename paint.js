'use strict';
const W=1672,H=941;
const gold='#ffd383', ivory='#fff2d0';
const heroFrames=[
  [0,0,370,427,242],[448,8,428,405,239],[899,7,355,411,232],[1350,8,395,406,233],
  [0,484,442,378,249],[448,431,405,430,241],[878,457,449,417,173],[1352,531,417,336,248]
];
const enemyFrames=[
  [20,53,410,338],[469,21,388,370],[890,63,442,332],[1390,62,380,335],
  [2,447,436,405],[456,467,416,383],[878,417,448,427],[1340,457,434,397]
];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
class Painter {
  constructor(canvas,images) {
    this.g=canvas.getContext('2d',{alpha:false});
    this.img=images;
  }
  ellipse(x,y,rx,ry,fill,stroke,line=2) {
    const g=this.g;
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke();}
  }
  text(str,x,y,size,color=ivory,align='center',font='KaiTi, STKaiti, "Noto Serif CJK SC", serif') {
    const g=this.g;
    g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;
    g.font='bold '+size+'px '+font;g.lineWidth=Math.max(3,size/9);g.lineJoin='round';
    g.strokeStyle='#041011cc';g.strokeText(str,x,y);
    g.fillText(str,x,y);
  }
  strip(str,y,size=33,color=ivory) {
    const g=this.g, w=Math.min(1480,str.length*size+148);
    const fill=g.createLinearGradient((W-w)/2,0,(W+w)/2,0);
    for(const [pos,a] of [[0,0],[.09,.85],[.5,.95],[.91,.85],[1,0]]) fill.addColorStop(pos,'rgba(4,15,15,'+a+')');
    g.fillStyle=fill;g.fillRect((W-w)/2,y-size*.89,w,size*1.78);
    this.text(str,W/2,y,size,color);
  }
  sprite(image,frame,x,y,scale,face,angle=0,blink=false) {
    const g=this.g,[sx,sy,w,h,anchor]=frame;
    g.save();g.translate(x,y);g.scale(face*scale,scale);g.rotate(angle);
    const offset=-(anchor||w/2);
    g.drawImage(image,sx,sy,w,h,offset,-h,w,h);
    if(blink) {
      g.globalCompositeOperation='lighter';
      g.globalAlpha*=.76;g.drawImage(image,sx,sy,w,h,offset,-h,w,h);
    }
    g.restore();
  }
  player(game) {
    const p=game.p,g=this.g;
    const walk=p.moving?[1,2,3,2][Math.floor(p.walk*11)%4]:0;
    const frame=p.pose?p.frame:walk;
    this.ellipse(p.x,p.y,136,13,'#000a');
    g.save();
    if(p.inv&&!p.slide)g.globalAlpha=.68;
    this.sprite(this.img.hero,heroFrames[frame],p.x,p.y+5+Math.sin(game.tick*4)*2,
      (.61+(p.y-680)*.00032),p.face,p.pain?-.14:0,p.pain>0);
    if(p.armor) {
      this.ellipse(p.x,p.y-120,140,151,'#6afaff14','#affffaaf',4);
      this.ellipse(p.x,p.y-120,146,158,null,'#abdfff65',2);
    }
    g.restore();
  }
  monster(m,game) {
    const g=this.g,stage=game.stage, x=m.x,y=m.y;
    let idx=m.boss?[4,6,7][stage]:[0,5,7][stage];
    if(idx===0)idx=m.flash?3:m.cast?1:m.attack?2:0;
    const frame=enemyFrames[idx];
    const step=m.moving?Math.sin(m.walk*13):0;
    const scale=(m.boss?385:m.elite?282:228)/frame[3]*(1+(m.y-680)*.0019);
    const float=stage===2?23+Math.sin(game.tick*4+x/200)*11:0;
    const bob=Math.abs(step)*11+Math.sin(game.tick*4+x/180)*2;
    const fy=y+2-m.z-bob-float;
    const push=m.cast?-14:m.attack?36:0;
    g.save();
    if(!m.hp)g.globalAlpha=m.dead/.45;
    this.ellipse(x,y,m.boss?174:112,11,'#000a');
    this.sprite(this.img.enemy,frame,x+push*m.face,fy,scale,-m.face,
      !m.hp?(m.dead-.45)*1.9:m.cast?.10:m.attack?-.20:step*.055,m.flash>0);
    if(m.enraged) {
      const fog=g.createRadialGradient(x,y-25,1,x,y-25,209);
      fog.addColorStop(0,'#ee27864a');fog.addColorStop(1,'#ee278600');
      this.ellipse(x,y-25,209,204,fog);
    }
    if(!m.boss && m.hp && (m.hp<m.max||m.elite)) {
      const at=fy-frame[3]*scale-20;
      g.fillStyle='#100e0dda';g.fillRect(x-74,at,148,13);
      g.fillStyle=m.elite?gold:'#ed5945';g.fillRect(x-71,at+3,142*m.hp/m.max,7);
      if(m.elite)this.text('精英',x,at-18,25,gold);
    }
    if(m.lock) {
      g.strokeStyle='#a4fff1'; g.lineWidth=7;
      for(let n=-1;n<=1;n+=2) {
        g.beginPath();g.moveTo(x-77*n,y-9);g.lineTo(x+77*n,y-158);g.stroke();
      }
    }
    g.restore();
  }
  danger(m) {
    const g=this.g,c=m.cast,t=1-c.t/c.total;
    const color=c.echo?'#ffa0ff':'#ff6342';
    this.ellipse(c.x,c.y,c.rx,c.ry,'#ec231b60',color,5);
    this.ellipse(c.x,c.y,c.rx*t,c.ry*t,'#ff69316e','#ffddb3',2);
    if(c.echo) {
      g.save();g.globalAlpha=.5;
      this.sprite(this.img.hero,heroFrames[{strike:4,dash:7,skill:5}[c.action]],
        m.x+m.face*140,m.y-34,.65,m.face);
      g.restore();
    }
  }
  effect(f) {
    const g=this.g,a=f.t/f.total,t=1-a,b=f.total-f.t;
    g.save();g.translate(f.x,f.y);g.globalAlpha=Math.min(1,2.1*a);
    if(f.type==='label') this.text(f.str,0,-t*111,f.size,f.color);
    if(f.type==='trail') {
      g.globalAlpha=.31*a;this.sprite(this.img.hero,heroFrames[7],0,0,.61,f.face);
    }
    if(f.type==='spark') {
      g.translate(f.vx*b,f.vy*b+350*b*b);g.rotate(Math.atan2(f.vy,f.vx));
      g.fillStyle=f.vy>0?gold:f.color;g.fillRect(-25*a,-2,47*a,5*a);
    }
    if(f.type==='arc') {
      g.scale(f.face,1);g.translate(16,-136);g.rotate([-.25,-.86,.20][f.seq]);
      g.globalCompositeOperation='lighter';
      const reach=(f.seq===2?335:267)+t*38;
      const wind=g.createLinearGradient(-24,0,reach,0);
      wind.addColorStop(0,'#ffc35500');wind.addColorStop(.72,'#ffa42870');wind.addColorStop(1,'#ffe3a8ec');
      g.scale(1,f.seq===1?-1:1);g.rotate(t*.42);
      g.fillStyle=wind;
      g.beginPath();g.moveTo(-12,-134);
      g.bezierCurveTo(190,-161,reach+95,-38,reach-65,109);
      g.bezierCurveTo(reach+38,-16,155,-149,-12,-134);g.fill();
      g.strokeStyle=wind;
      for(let j=0;j<4;j++) {
        g.lineWidth=(j%2?1.4:3.5)*a;
        g.beginPath();g.moveTo(69+j*7,-119-j*9);
        g.bezierCurveTo(215,-117-j*4,reach+42+j*14,-8,reach-53,63+j*15);g.stroke();
      }
    }
    if(f.type==='blast'||f.type==='burst') {
      const r=(f.rx||172)*(.35+t);
      this.ellipse(0,0,r,(f.ry||158)*(.35+t),f.color+'32',f.color,11*a);
      for(let i=0;i<15;i++){
        g.rotate(2.4);g.fillStyle=i%2?ivory:f.color;g.fillRect(r*.5,-3,100*a,6*a);
      }
    }
    if(f.type==='craft') {
      g.globalCompositeOperation='lighter';
      g.lineWidth=6*a;g.strokeStyle=f.color;
      const r=115+560*Math.sqrt(t);
      this.ellipse(0,0,r,r*.32,f.color+'19',f.color,7*a);
      this.ellipse(0,0,r*.83,r*.28,null,ivory,3*a);
      if(f.stage===0) {
        g.scale(1,.35);g.rotate(t*2);
        for(let i=0;i<24;i++) {
          g.rotate(Math.PI/12);g.strokeRect(-17,r*.79,34,75);
        }
      } else if(f.stage===1) {
        for(let i=0;i<17;i++) {
          const x=Math.sin(i*7)*r;
          g.fillStyle=i%2?f.color+'71':'#ffa3669c';
          g.beginPath();g.moveTo(x-27,0);g.lineTo(x,-(70+(i%5)*65)*a);g.lineTo(x+15,0);g.fill();
        }
      } else {
        for(let i=-7;i<=7;i++) {
          g.strokeStyle=i%2?gold:f.color;g.lineWidth=2+3*a;
          g.beginPath();g.moveTo(-1750,-200+i*27);g.lineTo(1750,-170-i*27);g.stroke();
          g.beginPath();g.moveTo(i*155,-880);g.lineTo(i*165+260,200);g.stroke();
        }
      }
    }
    g.restore();
  }
  hud(game,input) {
    const g=this.g,p=game.p,background=this.img[game.hall.id];
    // Redraw the interactive parts of the painted HUD above characters.
    for(const [x,y,r] of [[142,786,116],[1242,822,66],[1392,822,66],[1562,812,91]]) {
      g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.clip();
      g.drawImage(background,0,0,W,H);g.restore();
    }
    const life=clamp(game.hp/game.max,0,1);
    g.fillStyle='#231614';g.fillRect(156+life*377,47,(1-life)*377,18);
    g.fillStyle='#092121';g.fillRect(156+195*(1-p.skill/game.cooldown()),75,195*p.skill/game.cooldown(),14);
    if(input.joy) {
      this.ellipse(142,786,36,36,'#2a2620');
      this.ellipse(142+input.x*71,786+input.y*71,34,34,'#b28c56','#ffeab2',3);
    }
    for(const [x,remaining] of [[1242,p.dash],[1392,p.skill]])if(remaining>0){
      this.ellipse(x,822,60,60,'#000b');
      this.text(remaining.toFixed(1),x,822,40,ivory,'center','Georgia,serif');
    }
    if(!game.awaitMove) {
      this.text(['前殿','内坊','镇守'][game.room]+'  '+(game.room+1)+' / 3',171,126,27,gold,'left');
      if(game.combo>=2) this.text(game.combo+' 连击',1605,176,48,gold,'right');
    }
    const boss=game.mobs.find(m=>m.boss);
    if(boss) {
      const color=boss.enraged?'#e261ad':'#f15931';
      this.text(game.hall.boss+(boss.enraged?' · 照影':''),836,118,31);
      g.fillStyle='#10090c';g.fillRect(541,143,590,16);
      g.fillStyle=color;g.fillRect(544,146,584*boss.hp/boss.max,10);
      if(game.aiTimer>0)this.strip(game.aiText,200,34,'#ffd1fa');
    }
    if(game.awaitMove) {
      this.strip('击退守卫，寻回三张百工面具',202,38,gold);
      const mobile=matchMedia('(pointer: coarse)').matches;
      this.strip(mobile?'摇杆移动　按住拳头连击':'WASD 移动　长按 J 追击',805,35);
      this.strip(mobile?'疾影闪身　旋涡施展面技':'K 闪身　L 面技　Esc 暂停',869,31,gold);
    } else if(game.intro>0) {
      if(game.room===0&&game.stage>0) this.strip(game.stage===1?'木面相助 · 面技能定住守卫':'瓷面相助 · 开局获得釉甲',199,32);
      const lines=game.note.split('　');
      lines.forEach((line,i)=>this.strip(line,857+(i-lines.length+1)*57,32,gold));
    }
    else if(game.room===2) this.strip('照影所学 · '+game.ai.style(),854,31,'#ffdbb2');
    else this.strip(game.hall.move+' · '+['锁住群敌','瓷甲护身','锦线连击'][game.stage],861,29,gold);
    if(p.pain) {
      const fill=g.createRadialGradient(W/2,H/2,210,W/2,H/2,905);
      fill.addColorStop(0,'#cc1a0900');fill.addColorStop(1,'#de27097b');
      g.fillStyle=fill;g.fillRect(0,0,W,H);
    }
  }
  draw(game,input) {
    const g=this.g;
    g.drawImage(this.img[game.hall.id],0,0,W,H);
    g.save();
    if(!motion.matches && game.shake)g.translate(game.shake*Math.sin(game.tick*118),game.shake*Math.cos(game.tick*109)*.75);
    if(!motion.matches) {
      for(let i=1;i<44;i++) {
        const x=(i*391+game.tick*(11+i%25))%W, y=590-(i*231+game.tick*(23+i%47))%585;
        g.fillStyle='rgba(255,215,135,'+(.36+.27*Math.sin(game.tick*2+i))+')';g.fillRect(x,y,i%4+1,i%4+1);
      }
    }
    for(const m of game.mobs)if(m.cast)this.danger(m);
    for(const f of game.effects)if(f.type==='trail')this.effect(f);
    const cast=[game.p,...game.mobs].sort((a,b)=>a.y-b.y);
    for(const item of cast)if(item===game.p)this.player(game);else this.monster(item,game);
    for(const f of game.effects)if(f.type!=='trail')this.effect(f);
    g.restore();
    this.hud(game,input);
  }
}
