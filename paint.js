'use strict';
const amber='#ffd16a',paper='#fff3cc',ink='#080c22';
const btns={left:[33,320,24],right:[94,320,24],dash:[472,322,21],skill:[526,321,22],rise:[609,249,20],strike:[593,313,29],jump:[558,268,19]};
const controls=[['left','A'],['right','D'],['dash','K'],['skill','L'],['strike','J'],['jump','空格'],['rise','U']];
const atlasPoints=[[146,177],[320,99],[495,173],[320,195],[320,281]];
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
class Scene {
  constructor(canvas,art) {
    const g=this.g=canvas.getContext('2d',{alpha:false});
    g.imageSmoothingEnabled=false;
    this.art=art;
    this.backdrops=[];
  }
  rect(x,y,w,h,c){
    this.g.fillStyle=c;this.g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  text(s,x,y,size=14,c=paper,max=620,align='center'){
    const g=this.g;
    x=Math.round(x);y=Math.round(y);
    g.font='bold '+size+'px "KaiTi","STKaiti","Microsoft YaHei",sans-serif';
    g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
    g.lineWidth=size>17?3:2;g.strokeStyle='#080a19';g.strokeText(s,x,y+1,max);
    g.fillStyle=c;g.fillText(s,x,y,max);
  }
  box(x,y,w,h,c=ink,edge=amber) {
    for(const [i,fill] of ['#040719','#8a4b20',edge,'#4d2e27',c].entries()) {
      this.rect(x+5,y+i,w-10,h-i*2,fill);this.rect(x+i,y+5,w-i*2,h-10,fill);
    }
    for(const dx of [x+5,x+w-11])for(const dy of [y+5,y+h-11]){
      this.rect(dx,dy,6,6,'#96551c');this.rect(dx+1,dy+1,3,3,edge);
    }
  }
  tag(str,x,y,w,c=amber,size=13,bg='#030b1eef'){
    this.rect(x-w/2,y-10,w,21,bg);this.rect(x-w/2-2,y-8,2,17,bg);this.rect(x+w/2,y-8,2,17,bg);
    this.rect(x-w/2+3,y+10,w-6,1,'#8a613d');
    this.text(str,x,y,size,c,w-6);
  }
  circle(x,y,r,c) {
    const g=this.g;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  field(j){
    const g=this.g, cam=Math.round(j.camera),lift=Math.round(j.lift),t=j.t,z=j.z;
    if(!this.backdrops[z]) {
      const buffer=document.createElement('canvas');
      buffer.width=640;buffer.height=360;
      const b=buffer.getContext('2d');
      b.drawImage(this.art[maps[z]],0,0,640,360);
      b.fillStyle='#010f2646';b.fillRect(0,0,640,360);
      this.backdrops[z]=buffer;
    }
    const bg=this.backdrops[z];
    // Far skyline, reflections and paving move at different speeds.
    const tiles=(scroll,y,h,destY=y,height=h)=>{
      const n=Math.floor(scroll/640),shift=Math.floor(scroll)-640*n;
      for(let i=0;i<=1;i++){
        g.save();g.translate(i*640-shift,0);
        if((i+n)%2){g.translate(640,0);g.scale(-1,1);}
        g.drawImage(bg,0,y,640,h,0,destY,640,height);g.restore();
      }
    };
    // Keep the unique moon and fox carving ahead of the repeated architecture.
    const scroll=z===TOWN?cam*.14:z===2||z===VAULT?(cam+640-j.area.width)*.27:cam*.30;
    const sky=Math.round(lift*.14);
    if(sky)this.rect(0,0,640,sky,'#060b1d');
    tiles(scroll,0,251,sky);tiles(cam,251,109,251+sky);
    g.save();g.translate(0,sky);
    if(z===TOWN)drawFestival(g,j,cam);
    for(let i=0;i<35;i++){
      const x=(i*251+2304-cam*.65+Math.sin(i+t)*15)%670-15;
      const y=232-(i*109+t*(i%7+5))%189;
      this.rect(x,y,i%3===0?2:1,2,i%3===0?'#fff7bdbb':'#9dffe38c');
    }
    this.rect(0,250,640,2,'#140f23c0');
    for(let i=0;i<15;i++) {
      const x=(i*107+2400-cam*.3+Math.sin(i+t*2)*3)%655;
      this.rect(x,226+i%6*4,2+(i%6),1,i%2?'#f9d66799':'#8ceeff9c');
    }
    g.translate(-cam,lift-sky);
    if(!reduce.matches&&j.shake>0)g.translate(Math.round(j.shake*Math.cos(j.t*201)),Math.round(j.shake*Math.sin(j.t*175)));
    for(const a of j.area.platforms){
      if(a.left>cam+640||a.right<cam)continue;
      const w=a.right-a.left,x=a.left,y=a.y;
      for(const dx of [x+18,x+w-20]) {
        this.rect(dx-5,y,10,280-y,'#121029');
        this.rect(dx-3,y,5,278-y,'#724032');this.rect(dx-3,y+14,1,262-y,'#f39952');
        this.rect(dx-7,y+18,14,4,'#301836');this.rect(dx-6,y+18,12,1,amber);
        this.rect(dx-8,270,16,9,'#212339');this.rect(dx-6,270,12,2,'#858391');
      }
      this.rect(x-3,y,w+6,14,'#110f27');this.rect(x-1,y+1,w+2,3,'#ffc55f');this.rect(x,y+4,w,6,'#913e2c');
      for(let k=0;k<w-6;k+=13){
        this.rect(x+3+k,y+5,6,4,'#54212d');this.rect(x+4+k,y+6,3,2,'#dc8549');
        this.rect(x+k,y-3,12,3,'#15132c');this.rect(x+k+1,y-2,10,2,'#497086');this.rect(x+k+2,y-2,8,1,'#9dbfc0');
      }
      for(const side of [x-5,x+w-5]){
        this.rect(side,y-5,10,15,ink);this.rect(side+1,y-4,8,12,'#cc7d33');this.rect(side+2,y-4,6,2,amber);
        this.rect(side+3,y,4,5,'#652632');this.rect(side+4,y+1,2,2,paper);
      }
    }
    for(const it of j.area.list) {
      if(it.x<cam-85||it.x>cam+725||it.type==='part'&&j.data.items.includes(it.stage))continue;
      const on=it.type==='lamp'?j.data.lights.includes(z+'-'+it.x):j.opened(it);
      g.save();g.translate(it.x,it.y);
      const active=j.near===it;
      const front=it.type==='student'||it.type==='npc'||it.type==='part'||it.type==='chest';
      if(!front)drawProp(g,it.type,it.stage,on,t);
      const top={gate:it.y<170?67:125,shop:107,part:46}[it.type];
      if(it.type==='gate'||it.type==='shop'&&!on||it.type==='part'&&!active){
        const label=it.type==='gate'?places[it.stage]:it.type==='part'?goods[z]:['水车','古窑','织机'][it.stage];
        this.tag(label,0,-top,label.length*12+16,on?amber:'#e1d9b9',12);
      }
      if(!front&&active) {
        const py=-(top||40)-(active&&['gate','part','shop'].includes(it.type)?21:7)+Math.sin(t*5)*2;
        const c=active?'#fff9c5':amber;
        this.rect(-6,py,13,3,c);this.rect(-4,py+3,9,2,c);this.rect(-2,py+5,5,2,c);
      }
      g.restore();
    }
    j.streets.draw(g,cam,false);
    j.roofs.draw(g,cam);
    if(j.aim){
      const tx=j.aim.x,ty=j.aim.y+Math.sin(t*7)*3;
      for(let i=0;i<4;i++)this.rect(tx+i*2-8,ty-7+i*2,16-i*4,2,'#a7fffd');
    }
    for(const m of j.mobs)if(m.wind) {
      const w=m.wind;
      const c=w.echo?'#f282ff':'#ff5532';
      this.rect(w.x-w.rx,258,w.rx*2,25,c+'66');
      this.rect(w.x-w.rx,282,w.rx*2,2,c);
      this.rect(w.x-w.rx,278,w.rx*2*Math.min(1,m.phase),3,paper);
      if(w.echo){
        g.save();g.globalAlpha=.38;g.translate(Math.round(m.x+m.face*56),GROUND);
        g.scale(m.face,1);drawFighter(g,{action:w.move,phase:m.phase*.32,seq:0},t);g.restore();
      }
    }
    for(const f of j.fx)if(f.kind==='trail')this.effect(f,t);
    for(const m of j.mobs){
      if(m.x<cam-140||m.x>cam+780)continue;
      const x=Math.round(m.x),y=Math.round(m.y);
      this.rect(x-21,GROUND-1,42,4,'#09081899');
      g.save();g.translate(x,y);g.scale(m.face,1);
      if(m.dead)g.globalAlpha=m.dead/.48;
      drawMonster(g,m,t+m.id*.46);
      if(m.hit>.06){g.globalAlpha=.5;g.globalCompositeOperation='lighter';drawMonster(g,m,t);}
      g.restore();
      if(m.lock)this.tag('锁',x,y-77,22,'#6bffe5');
      if(m.hp&&m.show>0&&!m.boss){
        this.rect(x-19,y-82,38,5,ink);this.rect(x-18,y-81,36*m.hp/m.max,3,'#fe5a47');
      }
    }
    const p=j.p;
    this.rect(p.x-22,p.grounded?p.y:GROUND,44,4,'#09081899');
    g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.face,1);
    if(p.inv&&p.inv<.45&&p.action!=='dash'&&Math.floor(p.inv*18)%2)g.globalAlpha=.65;
    drawFighter(g,p,t,j.data.mask);
    g.restore();
    for(const it of j.area.list){
      if(it.x<cam-48||it.x>cam+688)continue;
      const {type,stage}=it;
      const child=type==='student',npc=type==='npc',part=type==='part',chest=type==='chest';
      if(!(child||npc||chest||part)||part&&j.data.items.includes(stage))continue;
      const on=child?j.data.taught.includes(stage):j.opened(it);
      const active=j.near===it;
      g.save();g.translate(it.x,it.y);
      if(npc||child){
        if(p.x<it.x)g.scale(-1,1);
        if(!child)g.scale(1.18,1.18);
        if(child&&on)g.translate(0,-Math.round(Math.max(0,Math.sin(t*5+stage))**6*3));
        drawProp(g,'npc',child?4+stage:stage,on,t);
      }else drawProp(g,type,stage,on,t);
      if((active||npc||child&&!on||chest&&!on)&&!j.guide){
        const h=part||chest?43:child?53:stage===3?61:80;
        const py=-h+Math.sin(t*5)*2,c=active?'#fff9c5':amber;
        this.rect(-6,py,13,3,c);this.rect(-4,py+3,9,2,c);this.rect(-2,py+5,5,2,c);
      }
      g.restore();
    }
    j.streets.draw(g,cam,true);
    if(j.guide&&j.near!==j.guide.target)this.kite(j);
    if(j.saying&&j.saying.until>t&&Math.abs(p.x-j.saying.x)<180){
      const voice=j.saying,at=clamp(voice.x,cam+94,cam+546);
      const w=voice.line.length*12+18;
      this.tag(voice.line,at,163,w,paper,12,'#171326ec');
      this.rect(at-4,174,8,2,'#ffc368');this.rect(at-2,176,4,2,'#ffc368');
    }
    if(p.shield){g.strokeStyle='#94f6ff';g.lineWidth=2;g.beginPath();g.arc(p.x,p.y-42,51,0,Math.PI*2);g.stroke();}
    for(const f of j.fx)if(f.kind!=='trail')this.effect(f,t);
    j.role.draw?.(this);
    g.restore();
    if(j.fire>0)j.fireworks(this,4.8-j.fire);
  }
  kite(j){
    const {x,y,left,target}=j.guide,t=j.t,g=this.g;
    const dir=target.x<j.p.x?-1:1;
    g.save();g.translate(Math.round(x),Math.round(y+Math.sin(t*4)*5));g.scale(dir,1);
    g.globalAlpha=Math.min(1,left*2);
    for(const s of [-1,1]){
      for(let a=0;a<31;a++){
        const u=a/31;
        this.rect(-6-a,Math.sin(a*.29-t*9)*3+u*13+3*s,2,2,s===1?amber:'#f05138');
      }
      const h=Math.round(14+Math.sin(t*12)*3);
      for(let a=0;a<h;a++){
        const w=12-Math.floor(a*9/h),offset=5-a-w;
        this.rect(offset-1,a*s,w+2,1,ink);
        this.rect(offset,a*s,w,1,a<3?'#ef6337':a<h-3?'#ffda6a':'#38cdb2');
        this.rect(offset+3,a*s,2,1,paper);
      }
    }
    this.rect(-7,-3,19,7,ink);this.rect(-7,-2,17,5,'#44f3d5');
    this.rect(6,-3,5,4,paper);this.rect(8,-2,2,2,ink);this.rect(11,0,4,2,amber);
    g.restore();
  }
  effect(f,time) {
    const g=this.g,k=f.t/f.total;
    g.save();g.translate(Math.round(f.x),Math.round(f.y));
    if(f.kind==='spark') {
      g.globalAlpha=Math.min(1,f.t*5);
      this.rect(0,0,3,2,f.c);this.rect(1,-1,1,4,paper);
    }else if(f.kind==='trail'){
      g.globalAlpha=.27*k;g.scale(f.face,1);drawFighter(g,{action:'dash',phase:1-k},time);
    }else if(f.kind==='number'){
      g.globalAlpha=Math.min(1,k*2);this.text(f.damage,0,(k-1)*42,18,f.damage>30?amber:paper);
    }else if(f.kind==='swipe'){
      g.scale(f.face,1);g.globalAlpha=Math.min(1,k*2);
      const color=['#ffb844','#77ffff','#ffd888'][f.seq];
      for(let i=0;i<43;i++){
        const a=i*.054-1.05+(f.seq===1?-.51:.01)+(1-k)*.36;
        const r=48+f.seq*9+14*(1-k);
        this.rect(Math.cos(a)*r,Math.sin(a)*r*.81,1+5*Math.sin(i/43*Math.PI),3,color);
        this.rect(Math.cos(a)*(r+3),Math.sin(a)*r*.81,2,2,'#ffffec');
      }
    }else if(f.kind==='blast'){
      g.globalAlpha=k;
      for(let n=-f.rx;n<f.rx;n+=5)this.rect(n,0,4,-(1+Math.cos(n))*(1-k)*45,f.echo?'#f282ff':'#ff8434');
    }else if(f.kind==='wave'){
      const r=210*(1-k),color=accents[f.mask]||'#7ffaff';g.globalAlpha=Math.min(1,k*2);
      if(f.mask===2)for(let i=-3;i<=3;i++){
        g.strokeStyle=i%2?'#ffe7a8':'#ff75ca';g.lineWidth=2;g.beginPath();g.moveTo(-325,i*18);g.lineTo(325,-i*18);g.stroke();
      }
      else for(let n=0;n<90;n++){
        const a=n*Math.PI/45;this.rect(Math.cos(a)*r,Math.sin(a)*r*.35+16,4,3,color);
        if(n%4===0)this.rect(Math.cos(a)*r*.86,Math.sin(a)*r*.29+12,6,f.mask===1?-45*k:-9,amber);
      }
    }
    g.restore();
  }
  hud(j,input,mobile) {
    const g=this.g,p=j.p,d=j.data;
    const boss=j.mobs.find(m=>m.boss&&m.hp&&Math.abs(m.x-p.x)<276);
    this.box(23,10,157,21);this.rect(55,16,117*j.hp/j.max,9,'#e13037');this.rect(55,16,117*j.hp/j.max,3,'#ff7361');
    this.rect(48,32,105,11,'#100f21');this.rect(49,33,103,9,'#c67b29');this.rect(50,34,101,7,ink);
    this.rect(51,35,99*(1-p.cd/(4.2-d.perfect.length*.25)),5,'#44f8cd');
    g.drawImage(this.art.portrait,6,5,51,48);
    j.role.hud(this,mobile);
    if(d.mask!==-1)this.text((mobile?'':'Q ')+skills[d.mask],58,52,12,amber,92,'left');
    this.box(181,8,67,30);this.text(mobile?'游记':'B 游记',214,24,14,amber);
    this.box(253,5,134,33,'#231228');
    this.text(places[j.z],320,22,20,amber);
    this.box(425,8,80,30,j.guide?'#254b57':ink);this.text(mobile?'纸鸢':'R 纸鸢',465,24,15,amber);
    this.box(513,8,74,30);this.text(mobile?'舆图':'M 舆图',550,24,15);
    this.box(593,8,38,31);this.rect(605,16,4,14,amber);this.rect(615,16,4,14,amber);
    const message=this.hint(j);
    if(boss) {
      this.tag(beasts[j.z],320,53,112);
      this.rect(220,65,200,6,ink);this.rect(221,66,198*boss.hp/boss.max,4,'#fa4b62');
      if(j.echoTime>0)this.tag(j.echo,320,83,201,'#ffd3fa');
    }else if(message)this.tag(message,320,55,Math.min(450,message.length*13+28),j.tipTime>0?amber:paper,13);
    if(j.counter>0)this.tag('极限闪身 · 反击！',518,92,148,amber);
    if(j.combo>1&&j.chainTime>0)this.text(j.combo+' 连击',587,68,18,amber);
    if(!mobile){
      const tip=j.z===TOWN||j.z===VAULT?'A D 移动    空格 跳跃    F 互动    C 摸猫    R 问路':'A D 移动  空格 跳  F 互动  U 挑 / 砸  J 连击  K 闪  L 技';
      this.tag(tip,320,342,403,'#ffeabe',12);
    }
    if(mobile)for(const [key] of controls){
      const [x,y,r]=btns[key],held=input[key];
      this.circle(x,y,r+2,'#09061be6');this.circle(x,y,r,held?'#fff6b5':'#ffce66');
      this.circle(x,y,r-2,held?'#bc4c26':'#111329ed');
      const col=held?paper:amber;
      if(key==='rise')this.text(p.grounded?'挑':'砸',x,y,15,amber);
      else if(key==='left'||key==='right'||key==='jump'){
        g.save();g.translate(x,y);g.rotate(key==='left'?Math.PI:key==='jump'?-Math.PI/2:0);
        for(let n=-9;n<=9;n++)this.rect(5-Math.abs(n),n,5,2,col);
        g.restore();
      }else if(key==='skill'){
        if(p.cd)this.text(p.cd.toFixed(1),x,y,15);
        else for(let i=0;i<75;i++)this.rect(x+Math.cos(i*.15)*i*.165-1,y+Math.sin(i*.15)*i*.165-1,3,3,col);
      }else if(key==='dash'){
        if(p.dash)this.text(p.dash.toFixed(1),x,y,14);
        else for(let n=-9;n<=9;n++){this.rect(x+2-Math.abs(n)*.7,y+n,4,2,col);this.rect(x+10-Math.abs(n)*.7,y+n,4,2,col);}
      }else{
        g.save();g.translate(x,y);g.rotate(.55);
        for(let n=0;n<4;n++)this.rect(n*6-12,-12+(n%3===0?2:0),5,11,col);
        this.rect(-10,0,21,7,col);this.rect(-8,7,17,6,col);this.rect(-13,-4,6,9,col);
        g.restore();
      }
    }
    if(j.near){
      const label=(mobile?'触碰 · ':'F  ')+j.caption(j.near);
      this.box(242,mobile?300:289,156,32,'#811c21');
      this.text(label,320,mobile?316:305,15,paper,136);
    }else if(!mobile&&j.z===TOWN&&j.time<7)this.tag('F 交谈 / 进门     M 查看舆图',320,308,202);
    if(j.fade>0)this.rect(0,0,640,360,'rgba(7,11,30,'+j.fade*2.5+')');
  }
  hint(j) {
    if(j.hover&&j.area.list.includes(j.hover)&&!j.aim&&!j.tipTime&&!(j.hover.type==='part'&&j.data.items.includes(j.z))){
      const it=j.hover;
      return (j.near===it?'点击互动 · ':'点击走近 · ')+j.caption(it);
    }
    if(j.roofs.running||j.roofs.active&&j.roofs.hint())return j.roofs.hint();
    if(j.tipTime>0)return j.tip;
    if(j.roofs.hint())return j.roofs.hint();
    if(j.guide){
      const it=j.guide.target;
      const way=Math.abs(it.x-j.p.x)<53?(it.y<j.p.y?'往上跳':it.y>j.p.y?'在下方':'就在这里'):it.x>j.p.x?'向东 →':'← 向西';
      return '纸鸢引路 · '+j.caption(it)+'  '+way;
    }
    const d=j.data,z=j.z;
    if(z===TOWN){
      if(d.ruins?.awake&&j.time<5)return '若有旧物，修好工坊后就能教镇上的孩子了';
      if(d.lotus.length===9&&!d.letter)return '外公的信，交给小满吧';
      if(d.fixed.length===3&&!d.finished)return '三坊灯火已亮，找小满看灯';
      if(j.time<7)return d.cat?'和小满去寻灯 · 点击场景能走近查看':'点小满登船 · 摸摸橘猫，它认得路';
      if(d.fixed.length)return '工坊 '+d.fixed.length+'/3  ·  带手记或秘境旧物找学徒';
      return '往西追萤，往东探洞 · 点游记看看新发现';
    }
    if(z===VAULT)return d.bells<3?'找小满敲编钟 · 试着记住五音':'回镇找小满放烟花 · 东边有三条近路';
    if(d.fixed.includes(z))return d.made[z]<3?'再试试新花样 · 或去高台找找手记':'东边有守护兽 · 闪身避开重击可反击';
    if(d.items.includes(z))return ['往东修好水车','带青釉石回西边古窑','带彩丝梭回西边织机'][z];
    return j.time<6?'可跳上木台，也可越过守卫':'寻访'+keepers[z]+' · 找回'+goods[z];
  }
  panel(state,j,talk,perfect,mobile){
    const g=this.g;
    if(state!=='talk')this.rect(0,0,640,360,'#010421af');
    if(state==='atlas') {
      g.drawImage(this.art.atlas,72,40,496,278);
      const [x,y]=atlasPoints[Math.min(4,j.z)];
      if(j.z<RIVER)this.tag('所在',x+51,y-24,44,'#8bffe5',12);
      this.box(99,267,138,35,j.z===RUINS?'#206066':'#891e23');this.text((mobile?'':'7  ')+'百工秘境',168,285,16);
      this.box(404,267,134,35,j.z===RIVER?'#206066':'#891e23');this.text((mobile?'':'6  ')+'月桥渡 登船',471,285,14);
      for(const [i,[a,b]] of atlasPoints.entries()){
        if(i===4&&!j.data.seen.includes(4))this.tag('未发现',a,b+19,62,'#c8bddb',11);
        if(!mobile)this.tag(i+1,a-38,b+19,16);
        if(j.data.fixed.includes(i))this.tag('亮',a+36,b+19,21);
      }
      this.text('点选地点    工坊 '+j.data.fixed.length+'/3   手记 '+j.data.memo.length+'/5   传艺 '+j.data.taught.length+'/3   兽印 '+j.data.boss.length+'/3',320,333,14);
      this.tag('返回',599,24,59);
    }
    if(state==='talk'){
      const k=Math.min(3,talk.stage),options=talk.choices;
      this.box(6,226,628,128,'#081333');
      const pupil=apprentices.indexOf(talk.author.split(' · ')[0]);
      if(pupil>=0){
        g.save();g.translate(70,343);g.scale(2.25,2.25);
        drawProp(g,'npc',pupil+4,j.data.taught.includes(pupil),j.t);g.restore();
      }else if(talk.author.includes('手记')){
        g.save();g.translate(70,325);g.scale(2.1,2.1);drawProp(g,'chest',k,true,j.t);g.restore();
      }else g.drawImage(this.art.portraits,k%2*256,Math.floor(k/2)*256,256,256,12,231,117,117);
      this.text(talk.author,144,246,18,amber,430,'left');
      talk.lines.forEach((line,i)=>this.text(line,144,270+i*22,15,paper,468,'left'));
      if(options)this.text('×',607,246,22,amber);
      if(options)options.forEach(([name],i)=>{
        const x=i?433:217;
        this.box(x-90,307,180,35,i?'#193654':'#811825');
        this.text((mobile?'':i+1+'  ')+name,x,325,15,paper,164);
      });
      else this.text(mobile?'轻点继续 ▸':'F  继续 ▸',561,329,14,amber);
    }
    if(state==='reward') {
      this.box(139,35,362,282,'#071026');
      this.box(228,29,184,40,'#811525');
      this.text(j.data.made[j.z]>1?j.pattern:['榫卯归位','陶瓷归位','织锦归位'][j.z],320,49,23,amber);
      g.drawImage(this.art.masks,j.z*224,0,224,224,246,71,148,148);
      this.text(['榫卯相扣，水车重转','窑火复燃，青瓷出窑','经纬重连，锦绣归乡'][j.z],320,224,18);
      this.text((perfect?'巧夺天工 · ':'')+(j.data.made[j.z]===1?skills[j.z]+'已习得，密道已通':'亲制 '+j.pattern+' · 第 '+j.data.made[j.z]+' 件'),320,249,14,amber);
      this.box(214,267,212,39,'#941822');this.text('继续探索',320,286,19);
    }
    if(state==='defeat'||state==='pause') {
      this.box(155,65,330,230);
      this.text(state==='pause'?'暂 歇':'歇一歇',320,102,27,amber);
      const info=j.ruins?(mobile?['按方向攀爬或潜水，点青鱼灯飞跃','挑空接击，空中点砸，冲后点击突刺']:['W S 爬梯　空格跳　E 飞索　F 互动　Q 换面','U 挑 / 砸　J 连击　K 闪身　L 面技　C 摸狮']):j.river?['滑动水面或用方向键掌舵','绕过礁石，点亮九盏灯开启竞渡']:state==='defeat'?['守卫可以绕过，手艺和发现仍保留','回到入口，恢复全部体力']:mobile?
        ['左右移动，按 ↑ 起跳，靠近后点交互','拳头连击，双箭头闪身，旋涡施展面技']:
        ['A D 移动　空格起跳　S 下落　F 交互','J 连击　K 闪身　L 面技　M 舆图'];
      info.forEach((s,i)=>this.text(s,320,141+i*24,14,paper,302));
      if(state==='pause'&&!j.river)this.text(j.ruins?'打开路线，点已亮起的灯传送':mobile?'点纸鸢问路，再点一次更换去处':'R 纸鸢问路，再按一次更换去处',320,185,12,amber);
      this.tag(this.muted?'开声音':'静音',246,207,75);this.tag('回到首页',384,207,88);
      this.box(226,240,188,39,'#8f1620');
      this.text(state==='pause'?'继续探索':'返回入口',320,260,18);
    }
  }
}
