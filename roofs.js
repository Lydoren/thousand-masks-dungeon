/* 屋脊追萤。所有附加落脚点独立计算，不改地图原有的屋顶与交互点。 */
;(() => {
  'use strict';
  const { sin, cos, abs, round, PI } = Math;
  const full = 31;
  // 中心、顶面高度、宽、机关。镇西首颗借用旧屋檐。
  const tracks = [
    [[210,201,94], [376,127,94], [565,89,108,'wheel'], [770,69,104], [975,47,106]],
    [[210,201,94], [377,128,108,'fire'], [622,38,112], [818,65,108], [1025,20,106]],
    [[210,201,94], [374,135,108,'loom'], [571,74,124], [765,47,130,'loom'], [951,17,124]],
    [[188,187,0,'eaves'], [348,117,102], [522,87,105], [720,88,112,'lift'], [926,63,113]],
    [[208,201,94], [374,129,100], [564,82,106,'lift'], [748,30,112], [568,-51,105]]
  ];
  const limits = [15,16,17,15,18];
  const accents = ['#70f8d0','#ff9460','#ff9dda','#ffd374','#a9b7ff'];
  const dark = '#090c24', gold = '#ffbc43', light = '#fff9c5';
  const count = mask => mask.toString(2).replace(/0/g,'').length;
  const between = v => Math.max(0,Math.min(1,v));

  class Roofs {
    constructor(j) {
      this.j = j;
      this.z = j.z;
      const d = j.data;
      this.best = d.times[this.z] || 0;
      this.mask = d.glow[this.z] & full;
      this.limit = limits[this.z];
      this.pads = tracks[this.z].map(([x,y,w,kind],i) =>
        ({x,y,w,kind,i,cx:x,cy:y,oldY:y,flash:0}));
      this.clock = this.elapsed = this.show = this.flash = 0;
      this.running = this.active = false;
      this.canStart = true;
      this.next = 0;
      this.pulls = [];
      this.on = null;
      this.tail = {x:j.p.x, y:j.p.y-41};
    }
    // 搭乘机关时先随台移动，再交给原有的角色控制处理起跳、下穿和横移。
    before(dt,input) {
      const p = this.j.p;
      const t = this.clock += dt;
      this.flash = Math.max(0,this.flash - dt);
      for (const a of this.pads) {
        a.flash = Math.max(0,a.flash - dt);
        a.oldY = a.y;
        const lastX = a.x;
        if (a.kind === 'wheel') {
          a.x = a.cx + sin(t*1.58)*26;
          a.y = a.cy - cos(t*1.58)*21;
        } else if (a.kind === 'loom') {
          a.x = a.cx + sin(t*2.3+a.i*1.2)*(a.i===1?25:29);
        } else if (a.kind === 'lift') {
          a.y = a.cy + sin(t*1.88)*(this.z===4?24:28);
        }
        if (this.on === a && p.grounded) {
          p.x += a.x-lastX;
          p.y = a.y;
        }
      }
      this.startY = p.y;
    }
    // 第四颗唤出藏影窟上层的回程石，避免在第三段上升途中误触终点。
    visible(a) {
      return this.z!==4 || a.i!==4 || (this.running?this.next===4:!!(this.mask&8));
    }
    land() {
      const j = this.j, p = j.p, old = this.on;
      this.on = null;
      if (old?.kind === 'fire' && p.vy < -400 && !p.grounded) {
        p.vy = -642;
        old.flash = 0.42;
        j.burst(p.x,old.y-2,'#ff8b39',10);
        sound.play('fire');
      }
      if (p.drop || p.vy < 0 || p.grounded) return;
      for (const a of this.pads) {
        if (!a.w || (a.i && !this.active) || abs(p.x-a.x)>a.w/2+5 || !this.visible(a)) continue;
        if ((this.startY > a.oldY+0.5 && old!==a) || p.y<a.y-0.01) continue;
        const impact = p.vy;
        p.y = a.y; p.vy = 0; p.grounded = true;
        this.on = a;
        if (old !== a && impact > 225) {
          a.flash = 0.28;
          j.burst(p.x,p.y,accents[this.z],5);
          if (!p.timer) j.begin('land',0.075);
        }
        if (!p.timer) {
          p.action = abs(p.vx)>8?'run':'idle';
          p.phase = p.walk;
        }
        break;
      }
    }
    notify(message,seconds=2.8) {
      this.message = message;
      this.flash = seconds;
    }
    catchFly(a) {
      const j = this.j, z = this.z, d = j.data;
      this.pulls.push({x:a.x,y:a.y-34,age:0});
      a.flash = 0.33;
      if (z===4) sound.note(a.i);
      else sound.play('bell');
      if (!this.running) {
        this.mask |= 1<<a.i;
        d.glow[z] = this.mask;
        if (this.mask === full) {
          this.canStart = false;
          this.notify('五萤齐了！回到西侧首萤，开启限时追逐',4);
          sound.play('win');
        }
        j.save();
        return;
      }
      this.next++;
      if (this.next === 5) {
        this.running = false;
        this.canStart = true;
        const seconds = Math.max(0.01,round(this.elapsed*100)/100);
        const faster = !this.best || seconds < this.best;
        if (!this.best) this.tail = {x:j.p.x, y:j.p.y-38};
        if (faster) d.times[z] = this.best = seconds;
        j.hp = j.max;
        j.p.cd = 0;
        this.notify((faster?'新纪录 ':'追萤成功 ')+seconds.toFixed(2)+' 秒 · 体力回满，金萤随行',4);
        j.burst(j.p.x,j.p.y-38,light,18);
        sound.play('win');
        j.save();
      }
    }
    after(dt,input) {
      const j = this.j, p = j.p;
      this.land();
      for (let i=this.pulls.length-1; i>=0; i--) {
        const f = this.pulls[i];
        if ((f.age += dt) >= 0.235) {
          j.burst(p.x,p.y-38,gold,7);
          this.pulls.splice(i,1);
        }
      }
      if (this.best) {
        const k = 1-Math.exp(-dt*6.6);
        this.tail.x += (p.x-p.face*29-this.tail.x)*k;
        this.tail.y += (p.y-53+sin(this.clock*4)*4-this.tail.y)*k;
      }
      const first = this.pads[0], dx = abs(p.x-first.x);
      if (p.grounded && p.y>246) {
        this.active = false;
        this.canStart = true;
      }
      if (dx>110 || (!this.running && abs(p.y-first.y)>70)) this.canStart = true;
      if (this.running && (this.elapsed+=dt)>this.limit) {
        this.running = false;
        // 原地站到超时不会自动开下一局，要离开首萤再回来。
        this.canStart = dx>52;
        this.notify('萤火飞回西边了 · 碰首萤可再试');
        sound.play('switch');
      }
      // 脚下原本的主路线不受影响，只有跳到首萤高度才亮出上方的浮台。
      if (this.on || (dx<70 && abs(p.y-first.y)<55)) this.active = true;
      this.show = between(this.show+dt*(this.active ? 5 : -3.6));
      if (!this.active) return;
      for (const a of this.pads) {
        const u = p.x-a.x, v = p.y-a.y;
        // 横梭会在半空中错开落点，脚踩到它的边沿就能吸到本台的萤火。
        if ((this.on!==a && u*u + v*v > 52*52) || !this.visible(a)) continue;
        if (this.mask === full && a.i === 0 && this.canStart) {
          this.canStart = false;
          this.running = true;
          this.next = this.elapsed = this.flash = 0;
        }
        if (this.running ? a.i === this.next : !(this.mask & 1<<a.i)) this.catchFly(a);
      }
    }
    hint() {
      const p = this.j.p, dx = p.x-this.pads[0].x;
      if (this.running) {
        const next = this.active ? this.pads[this.next] : this.pads[0];
        const dir = abs(next.x-p.x)<45?'↑':next.x>p.x?'→':'←';
        return '追萤 '+this.next+'/5  ·  剩 '+(this.limit-this.elapsed).toFixed(1)+' 秒  '+dir;
      }
      if (this.flash>0) return this.message;
      if (abs(dx)<124 && this.mask===full) {
        return '碰首萤开跑 · '+this.limit+' 秒'+(this.best?'  最快 '+this.best.toFixed(2)+' 秒':'');
      }
      if (this.mask===full) return '';
      if (this.active) {
        const n = count(this.mask);
        const tip = this.on?.kind==='fire'?'踩着炉火长按跳跃':
          this.z===4 && this.mask===15?'向左回跳，追最后一颗':'长按跳跃，靠近金萤';
        return '屋脊金萤 '+n+'/5 · '+tip;
      }
      return abs(dx)<112?'向上跳，试试收集屋脊的五只金萤':'';
    }
    draw(g,cam) {
      const t = this.clock, p = this.j.p;
      g.save();
      const alpha = g.globalAlpha;
      const next = this.running ? this.next : this.pads.findIndex(a=>!(this.mask & 1<<a.i));
      if (this.show>0 && next>0) {
        g.globalAlpha = alpha*this.show;
        trail(g,this.pads[next-1],this.pads[next],t);
      }
      for (const a of this.pads) {
        if (a.x<cam-110 || a.x>cam+750 || (a.i && !this.show) || !this.visible(a)) continue;
        g.globalAlpha = alpha*(a.i?this.show:1);
        if (a.w) {
          if (!a.i) g.globalAlpha *= 0.49+this.show*0.51;
          drawPad(g,a,t,this.z);
          if (!a.i) g.globalAlpha = alpha;
        }
        const restart = !a.i && !this.running && this.mask===full;
        const lit = this.running ? a.i>=next : restart || !(this.mask & 1<<a.i);
        const x = round(a.x+sin(t*2.9+a.i)*4), y = round(a.y-34+cos(t*3.7+a.i)*4);
        if (lit) {
          if (this.running && a.i!==next) g.globalAlpha *= 0.39;
          fly(g,x,y,t+a.i,restart || this.running && a.i===next);
        } else if (this.mask!==full || this.running) gem(g,x,y,'#78edde');
      }
      g.globalAlpha = alpha;
      for (const f of this.pulls) {
        const u = f.age/0.235;
        fly(g,round(f.x+(p.x-f.x)*u),round(f.y+(p.y-38-f.y)*u-19*sin(u*PI)),t,false);
      }
      if (this.best) {
        const x = round(this.tail.x), y = round(this.tail.y);
        g.save();g.translate(x,y);g.scale(0.67,0.67);fly(g,0,0,t,false);g.restore();
      }
      g.restore();
    }
  }

  function rect(g,x,y,w,h,c) {
    g.fillStyle=c;
    g.fillRect(round(x),round(y),round(w),round(h));
  }
  function gem(g,x,y,c) {
    rect(g,x-4,y-1,9,3,dark);
    rect(g,x-1,y-4,3,9,dark);
    rect(g,x-3,y,7,1,c);
    rect(g,x,y-3,1,7,c);
    rect(g,x-1,y-1,3,3,light);
  }
  // 逐格绘制的金翅、萤腹与抛光边。椭圆光晕只在萤火周围叠加。
  function fly(g,x,y,t,target) {
    const wing = round(6+3*sin(t*24));
    const r = 29+round(3*sin(t*6));
    const halo = g.createRadialGradient(x,y,2,x,y,r);
    halo.addColorStop(0,'#fffa80ed');halo.addColorStop(0.46,'#ffaf397b');
    halo.addColorStop(1,'#ff853000');
    rect(g,x-r,y-r,r*2,r*2,halo);
    for(const k of [-1,1]) {
      for(let n=0;n<5;n++) {
        const cx=x+k*(4+2*n), cy=y-wing*n/4-3, h=[4,6,7,6,3][n];
        rect(g,cx-2,cy-1,4,h+2,'#662833');
      }
      for(let n=0;n<5;n++) {
        const cx=x+k*(4+2*n), cy=y-wing*n/4-3, h=[4,6,7,6,3][n];
        rect(g,cx-1,cy,2,h,gold);
        rect(g,cx-1,cy,2,n>1?3:1,light);
        if(n<3) rect(g,cx-1,y+1+n,2,3,n===2?light:'#f88c2a');
      }
      const a = t*2.8+k;
      rect(g,x+k*(16+3*sin(a)),y+8*cos(a),2,2,light);
    }
    rect(g,x-3,y-6,7,13,'#4c212b');
    rect(g,x-2,y+7,5,2,'#ac4424');
    rect(g,x-2,y-5,5,2,'#ffed94');
    rect(g,x-2,y-1,5,8,gold);
    rect(g,x-1,y,3,6,'#fffff0');
    rect(g,x,y+6,1,2,'#ffed69');
    if (target) {
      const a = y-20+2*sin(t*6);
      for (let i=0;i<3;i++) rect(g,x-6+2*i,a+i*2,13-i*4,2,i===2?gold:light);
    }
  }

  function trail(g,a,b,t) {
    const dx=b.x-a.x,dy=b.y-a.y;
    for(let i=0;i<10;i++) {
      const u = (i+t*2.8)%10/10;
      if(u<0.1 || u>0.91) continue;
      const x = a.x+dx*u, y = a.y-34+dy*u-sin(u*PI)*35;
      rect(g,x-1,y-1,4,4,'#ff98294f');
      rect(g,x,y,2,2,i%4===0?light:'#ffd56b');
    }
  }

  function drawPad(g,a,t,z) {
    const x=round(a.x), y=round(a.y), w=a.w, l=x-Math.floor(w/2), r=l+w;
    const c=accents[z];
    if(a.kind==='wheel') {
      const cy=a.cy+3;
      for(let i=0;i<8;i++) {
        const ang = t*1.58+i*PI/4;
        for(let j=1;j<=9;j++) {
          const u=a.cx+sin(ang)*3*j,v=cy-cos(ang)*2.4*j;
          rect(g,u-2,v-2,5,5,dark);rect(g,u-1,v-1,3,3,j>8?c:'#975238');
        }
      }
      gem(g,a.cx,cy,light);
    } else if (a.kind==='loom') {
      for(let i=0;i<3;i++) {
        rect(g,a.cx-78,y+5+i*3,156,1,i===1?'#fee69388':'#e90f9488');
        rect(g,x+(a.x>a.cx?-1:1)*(w/2+8+i*6),y+4+i*3,7,1,c);
      }
    } else if (a.kind==='fire') {
      for(let i=0;i<10;i++) {
        const u=x+i*9-42, h=round(7+6*sin(t*7+i*2));
        rect(g,u,y-h,5,h,'#ff5237c4');rect(g,u+1,y-h*.7,3,h*.7,'#ffd658');
      }
      for(let i=0;i<3;i++) {
        const v=y-16-7*i-(t*12)%6;
        rect(g,x-5,v,4,2,light);rect(g,x-2,v-2,5,2,gold);rect(g,x+3,v,4,2,light);
      }
    } else if (a.kind==='lift') {
      for (const k of [-1,1]) {
        for(let i=0;i<5;i++) rect(g,x+k*31,a.cy+34-(i*12+t*15)%60,2,4,c+'80');
      }
    }
    // 近侧檐瓦、背面阴影和两枚下垂的流苏。
    rect(g,l+9,y+9,w-18,6,dark);
    rect(g,l+13,y+12,w-26,2,z===4?'#374275':'#81343a');
    rect(g,l-2,y,w+4,11,dark);
    rect(g,l,y+1,w,3,a.flash>0?light:c);
    rect(g,l+3,y+5,w-6,4,z===4?'#565085':'#843929');
    for(let u=l+8;u<r-5;u+=12) {
      rect(g,u-3,y+6,7,2,dark);
      rect(g,u-1,y+6,3,1,gold);
      rect(g,u-5,y-3,11,3,dark);
      rect(g,u-4,y-2,9,2,'#51738b');
      rect(g,u-3,y-2,6,1,c);
    }
    for(const k of [-1,1]) {
      const h=k===1?r:l;
      rect(g,h-4,y-5,9,15,dark);
      rect(g,h-3,y-4,7,11,'#b9672d');
      rect(g,h-2,y-3,5,3,light);
      rect(g,h-1,y+1,3,4,gold);
      const q=h-k*13, v=y+18+round(1.7*sin(t*3+k));
      rect(g,q-1,y+11,2,v-y-9,gold);
      if (z===3) {
        rect(g,q-5,v,10,11,'#531729');
        rect(g,q-4,v+1,8,9,'#ff532a');
        rect(g,q-2,v+2,4,7,'#ffe676');
        rect(g,q-1,v+10,2,6,gold);
      } else {
        rect(g,q-3,v,6,5,dark);
        rect(g,q-2,v+1,4,3,c);
        rect(g,q-1,v+4,2,5,c);
      }
    }
    gem(g,x,y+8,light);
  }
  window.Roofs=Roofs;
})();
