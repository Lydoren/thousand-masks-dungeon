'use strict';
const sagas=[
  ['shu','蜀道悬楼','三变开台','转三张脸谱，向船上传号。',0,
    ['十年前，沈照在戏台上扯破了第一张脸。','台下笑声一片。师父却站起来，叫了声好。','后来沈照才知道，那晚师父已经看不清台上。'],
    ['锣让水冲走了，沈照一步跨上栏杆。','赤脸起锚，青脸转舵，金脸靠岸！','对岸几十把船桨，齐刷刷地举了起来。','台下的阿棠踮起脚，拼命地喊了一声好。']],
  ['sand','鸣沙画窟','飞天续带','借风穿过彩环，接回旧航线。',3,
    ['燕绯总爱把师父画在飞天身后，画一双翅膀。','“画船吧。我这身骨头飞不高，船能多带几个人。”','她气得一笔抹掉了那双翅膀。'],
    ['飘带接上，竟是江湾里一条失传的水路。','线尽头有条小船。船上四个小人，没画船夫。','燕绯蘸了石青，给船添了四把桨。','“这回有人划了。您坐好。”']],
  ['rainlane','江南伞巷','桐油纸伞','抓住火候，扎骨、糊纸、刷油。',1,
    ['青禾最恨下雨。每逢雨天，她便把门口的伞收了。','只有一把不收，伞柄上还留着她幼年的牙印。','她等一个人回来，说一句“你又忘了带伞”。'],
    ['最后一层桐油亮起来，青禾把旧伞插上滩石。','邻里推开门。一把、两把，红伞顺着江湾撑开。','“青禾，你的伞留给谁？”','“留给回家的人。今儿有十二个。”']],
  ['docks','东海船坞','榫合出海','砸紧街面、井底、高架三处木榫。',2,
    ['秦烈的第一把锤，是师父用半截船桨削的。','师父没回来那年，他关了船坞，把锤锁进箱底。','“我造的船，怎么偏偏少带回一个人？”'],
    ['最后一榫咬紧，秦烈听见一排小锤也落了下来。','阿桨领着徒弟们，连夜又钉出了六条小船。','“师兄，这次你敢一个人走，我们可不答应。”','秦烈抹了把脸。“开门！七船，一起下水！”']]
];
const rolesKeys=['hero','job','weapon','difficulty'];
const artKeys=['G','H','Y','T'];
const artButtons=[[434,337],[377,337],[320,337],[263,337]];
const grade=['行旅','游侠','宗师'];
function frameArt(s,index,x,y,w,h,head=false){
  const img=s.art.faces,sw=Math.floor(img.width/4)-5,sh=img.height;
  const srcW=head?sw*.78:sw,srcH=Math.min(sh-2,srcW*h/w);
  const ox=index*img.width/4+(sw-srcW)/2+2,oy=(sh-srcH)*(head?.27:.30);
  s.g.drawImage(img,Math.floor(ox),Math.floor(oy),Math.floor(srcW),Math.floor(srcH),x,y,w,h);
}
function weaponIcon(s,i,x,y){
  const g=s.g,c='#fcca6c',l='#fff0bd',h='#bf6134';
  g.save();g.translate(x,y);
  if(i===0){
    for(let k=-2;k<2;k++){s.rect(k*5,-8+Math.abs(k)*2,4,14,c);s.rect(k*5,-8+Math.abs(k)*2,4,4,l);}
    s.rect(-8,5,16,4,h);s.rect(-11,-1,13,4,l);
  }else if(i===4){
    for(let a=-5;a<=5;a++){g.save();g.rotate(a*.21);s.rect(-1,-7,2,16,h);s.rect(-1,-11,3,13,c);s.rect(-1,-11,2,4,l);g.restore();}
  }else{
    g.rotate(.8);s.rect(-1,-11,3,25,h);s.rect(-1,-10,1,22,c);
    if(i===5){s.rect(-9,-10,19,9,c);s.rect(-8,-10,17,2,l);s.rect(-10,-10,3,10,h);s.rect(8,-10,3,10,h);}
    else if(i===2){for(let n=0;n<9;n++)s.rect(-Math.floor(n/3),-16+n,1+Math.floor(n/3)*2,1,l);s.rect(-5,-7,6,4,'#fc5636');}
    else{
      s.rect(-6,3,13,3,c);
      for(let n=0;n<17;n++)s.rect((i===3?Math.round(Math.sin(n*.2)*4):0)-1,-14+n,n<2?1:i===3?5:3,1,l);
    }
  }
  g.restore();
}
class Folio{
  constructor(j,type){
    this.j=j;this.r=j.role;this.type=type;this.line=0;
    const index=j.ruins?.lands.side()-11;
    this.chapter=index>=0?index:Math.max(0,sagas.findIndex((z,k)=>!this.done(k)));
    this.after=this.done(this.chapter);this.t=0;
  }
  done(i){return this.j.data.ruins?.lands?.done?.includes(i+11)||false;}
  select(i){
    this.chapter=(i+4)%4;this.after=this.done(this.chapter);sound.play('wood');
  }
  jump(){
    this.j.role.d.story=true;return sagas[this.chapter][0];
  }
  key(k){
    if(k==='Escape'||k==='KeyI'&&this.type===0||k==='KeyO'&&this.type===1)return 'close';
    if(k==='KeyV'&&this.type)return 'duel';
    if(k==='Tab'||k==='KeyI'||k==='KeyO'){this.type=1-this.type;return;}
    const dir=['KeyD','ArrowRight'].includes(k)?1:['KeyA','ArrowLeft'].includes(k)?-1:0;
    const num=Number(k.slice(-1))-1;
    if(this.type){
      if(dir)this.select(this.chapter+dir);
      else if(num>=0&&num<4)this.select(num);
      else if(k==='KeyR'&&this.done(this.chapter))this.after=!this.after;
      else if(k==='KeyT'&&this.r.count===4)return 'rescue';
      else if(['KeyF','Enter','Space'].includes(k))return this.jump();
      return;
    }
    if(['KeyW','ArrowUp'].includes(k))this.line=(this.line+3)%4;
    else if(['KeyS','ArrowDown'].includes(k))this.line=(this.line+1)%4;
    else if(['KeyF','Enter','Space'].includes(k))return 'close';
    const key=rolesKeys[this.line],size=[4,4,6,3][this.line];
    if(dir)this.r.change(key,(this.r.d[key]+size+dir)%size);
    else if(num>=0&&num<size)this.r.change(key,num);
  }
  tap(x,y){
    if(y<43){
      if(x>584)return 'close';
      if(x>419)this.type=1-this.type;return;
    }
    if(this.type){
      if(y<162){this.select(clamp(Math.floor((x-8)/156),0,3));return;}
      if(x<298){
        if(this.r.count===4)return 'rescue';
        this.select(sagas.findIndex((_,i)=>!this.done(i)));return;
      }
      if(y>=295&&x>502)return this.jump();
      if(y>=295&&x>405)return 'duel';
      if(this.done(this.chapter))this.after=!this.after;
      else if(y>290)this.select(this.chapter+1);
      return;
    }
    const row=y<96?0:y<150?1:y<210?2:y>297?3:-1;
    if(row<0||x<281)return;
    const n=[4,4,6,3][row];this.line=row;
    this.r.change(rolesKeys[row],clamp(Math.floor((x-281)*n/349),0,n-1));
  }
  draw(s,dt){
    this.t+=dt;const g=s.g;
    s.rect(0,0,640,360,'#070e21');
    g.save();g.globalAlpha=.18;g.drawImage(s.art[this.type?'flood':'pool'],0,0,640,360);g.restore();
    s.box(1,1,638,358,'#071224a0','#ce9850');s.rect(6,41,629,2,'#b68139');
    for(let x=24;x<612;x+=66)for(let i=0;i<19;i++)s.rect(x+i*3,37-4*Math.cos(i*.36),3,1,'#9b784945');
    s.text(this.type?'四海录':'侠客谱',68,23,23,amber);
    s.text(this.type?'第十二盏灯　·　四方同行':'山河百戏　·　随时换装',267,22,13,'#bfdaea');
    s.tag(this.type?'I  侠客谱':'O  四海录',513,22,111,amber,14,'#1d3047');
    s.box(597,7,34,30,'#662729');s.text('×',614,22,22);
    if(this.type)this.story(s);else this.equip(s);
  }
  tile(s,x,y,w,h,on){
    s.box(x,y,w,h,on?'#7c211e':'#101b32',on?'#ffcf67':'#755843');
    if(on){s.rect(x+7,y+5,w-14,1,'#ed8748');s.rect(x+7,y+h-6,w-14,1,'#de7749');}
  }
  equip(s){
    const r=this.r,j=this.j,d=r.d,p=actors[r.hero],c=trades[r.job],w=armory[r.weapon];
    s.box(10,49,197,298,'#10192d');frameArt(s,r.hero,15,54,187,175);
    s.rect(15,188,187,41,'#080e20d9');s.text(p[0],53,204,20,amber);s.text(p[1],139,204,14);
    s.text('境界 '+r.level+'    阅历 '+(r.level===15?'圆满':d.xp%100+' / 100'),109,240,13,amber);
    s.rect(24,251,168,4,ink);s.rect(24,251,r.level===15?168:1.68*(d.xp%100),4,amber);
    const stat=(title,value,y,c)=>{s.text(title,50,y,13,c);s.text(value,132,y,14,paper);};
    stat('气血',j.hp+' / '+j.max,270,'#ff9f91');stat('普攻',Math.round(15*r.power({grounded:true},false))+'  ·  距 '+(86+r.reach({},false)),291,amber);
    stat('气势',d.qi+' / 100',312,'#98f2ed');s.text(p[4],108,333,12,'#f9ce8d',169);
    for(const [i,y] of [51,103,154,301].entries()){
      const n=[4,4,6,3][i],height=[44,42,51,44][i],width=349/n;
      const active=this.line===i;
      s.text(['侠客','行当','兵器','难度'][i],247,y+height/2,15,active?amber:'#eacdaa');
      if(active)s.text('›',219,y+height/2,22,amber);
      for(let k=0;k<n;k++){
        const x=281+k*width,mid=x+(width-4)/2,on=d[rolesKeys[i]]===k;
        this.tile(s,x,y,width-4,height,on);
        if(i===0){frameArt(s,k,x+6,y+6,31,31,true);s.text(actors[k][0],x+58,y+22,14,on?amber:paper);}
        if(i===1){s.text(trades[k][0],mid,y+21,15,on?amber:paper);}
        if(i===2){weaponIcon(s,k,mid,y+18);s.text(armory[k][0],mid,y+38,12,on?amber:paper);}
        if(i===3)s.text(grade[k]+' · '+['轻松','标准','高难'][k],mid,y+22,14,on?amber:paper);
      }
    }
    const desc=[[c[1],c[2],hues[d.job]],[w[1],w[2],amber],[p[2],p[3],hues[4]]];
    for(let i=0;i<3;i++){
      const [name,line,color]=desc[i],y=221+i*23;
      s.rect(218,y-10,406,21,i%2?'#0f1e34':'#16223b');s.rect(219,y-10,3,21,color);
      s.text(['H','Y','T'][i],239,y,14,color);
      s.text(name,297,y,14,color);s.text(line,348,y,13,paper,264,'left');
    }
    s.text(c[3]+'　·　G 招架　·　连击攒气，满百放绝技',421,288,12,'#a0cdf4');
  }
  story(s){
    const r=this.r,t=this.chapter,g=s.g,d=this.j.data.ruins?.lands;
    for(let i=0;i<4;i++){
      const x=10+i*156,z=sagas[i],active=i===t;
      this.tile(s,x,48,151,111,active);
      g.drawImage(s.art[z[0]],Math.round(x+5),53,141,78);
      s.text((this.done(i)?'◆ ':'')+z[1],x+75,144,14,this.done(i)?'#8dffda':active?amber:paper);
      if(active)s.text('◆',x+75,157,12,amber);
    }
    s.box(10,167,279,180);g.drawImage(s.art.flood,15,172,269,169);
    s.rect(15,172,269,64,'#050c1acb');
    const end=r.d.ending,ready=r.count===4;
    const intro=end?['江心学堂的灯又亮了。','孩子们说，明年换他们来掌舵。']:ready?['七条船都到齐了。','十二个孩子，还在江心等我们。']:['师父陆九川十年前救下我们，未归。','今夜墨潮又来，江心学堂困着十二个孩子。'];
    s.text(intro[0],149,192,13,amber,258);s.text(intro[1],149,216,12,paper,259);
    this.tile(s,47,298,207,38,ready);
    s.text(ready?(end?'T  重演 · 七船归来':'T  出船 · 一个都不能少'):'寻访四方  '+r.count+' / 4',150,317,15,amber);
    const z=sagas[t],solved=this.done(t),after=this.after&&solved;
    this.tile(s,297,167,331,180,false);
    s.text(actors[z[4]][0]+'  ·  '+z[2]+(after?'  下篇':'  上篇'),461,186,16,amber);
    (after?z[6]:z[5]).forEach((l,i)=>s.text(l,462,210+i*19,13,paper,312));
    const found=d?.relics.filter(k=>Math.floor(k/3)===t).length||0;
    s.text(!solved?z[3]:'手艺已复原　·　旧物 '+found+'/3'+(d?.taught.includes(11+t)?'　已授徒':''),462,286,12,'#8cebdd');
    this.tile(s,305,300,98,37,false);s.text(solved?(after?'R 上篇':'R 下篇'):'下一地 ›',354,318,14);
    this.tile(s,407,300,92,37,false);s.text('V 试武',453,318,14,'#ffbc78');
    this.tile(s,503,300,117,37,true);s.text('F 前往'+z[1],561,318,13,amber);
  }
}

Role.prototype.hud=function(s,m){
  const j=this.j,r=j.ruins,g=s.g;
  if(j.river||r?.chart)return;
  frameArt(s,this.hero,8,6,42,39,true);
  s.rect(51,39,82,5,ink);s.rect(52,40,.8*this.d.qi,3,this.d.qi>=100?amber:'#bd8aff');
  if(r){
    s.tag(m?'侠客':'I 侠客',211,21,66,amber,14,'#381927ef');
    const num=this.count;
    s.tag((m?'四海':'O 四海')+' '+num+'/4',307,21,101,num===4?'#a9ffed':paper,13,num===4?'#962720':'#11213aee');
    if(!r.night.boss.active&&j.tipTime<=0){
      if(this.duel)s.tag(grade[this.difficulty]+'  '+this.duel.round+'/'+(1+this.difficulty)+' 阵　'+this.duel.elapsed.toFixed(2)+' 秒　受击 '+this.duel.hits,320,63,258,amber);
      else if(j.time<6&&!this.d.story&&r.area===5)s.tag('江心学堂求救  ·  '+(m?'点四海':'按 O')+' 召集四位同门',320,63,307,amber);
      else if(this.eventTime>0&&this.chapter!=null&&r.area===this.chapter+11){
        const z=sagas[this.chapter],words=z[6],end=this.eventTime<3.7;
        if(this.eventTime>3.7&&words){
          s.rect(124,49,392,52,'#07112ce8');s.rect(124,49,392,1,amber);frameArt(s,z[4],127,52,47,46,true);
          const slot=this.eventTime>7.05?0:2;
          for(let a=0;a<2;a++)s.text(words[a+slot],344,65+a*21,13,a?amber:paper,328);
        }else if(end)s.tag(this.event,320,63,396,amber);
      }
      else if(j.time<r.night.nameTime)s.tag(ruinsNames[r.area],320,63,112,paper);
    }
  }
  if(this.levelTime>0||this.xpTime>0)s.tag(this.levelTime?'境界提升  '+this.level:this.toast,67,89,104,amber,13);
  if(this.show>0)s.tag(this.title,320,97,Math.max(88,this.title.length*14+18),this.tint,14);
  if(r?.deep.wet())return;
  const words=['招架',trades[this.job][1],armory[this.weapon][1],actors[this.hero][2]];
  if(!m&&(j.z===TOWN||j.z===VAULT)&&!this.rest)return;
  for(let i=0;i<4;i++){
    const delay=this.times[i],locked=i===3&&this.d.qi<100;
    const c=delay||locked?'#a4adc4':i===3?'#ffd456':i===1?hues[this.job]:paper;
    if(m){
      const [x,y]=artButtons[i];s.circle(x,y,22,ink);s.circle(x,y,20,c);s.circle(x,y,18,delay||locked?'#222a42':i===3?'#8b2224':'#0e2645');
      s.text(delay?delay.toFixed(1):locked?this.d.qi+'%':i===3?'绝':words[i],x,y,14,c,35);
    }else{
      const txt=delay?delay.toFixed(1)+'s':locked?this.d.qi+'%':words[i];
      const x=581,y=117+i*25;
      s.rect(x-45,y-10,93,21,'#05091bd9');s.rect(x-45,y-10,21,21,'#53332c');
      s.text(artKeys[i],x-34,y,13,amber);s.text(txt,x+11,y,12,c,63);
    }
  }
};
Role.prototype.draw=function(s){
  const g=s.g,p=this.j.p,{sin,cos,PI}=Math;
  if(this.ward||this.guard){
    const c=this.guard?amber:'#a6ffeb';
    for(let n=0;n<65;n++){
      const a=this.guard?n*.038-1.2:n*.098+this.j.t*3;
      s.rect(p.x+cos(a)*p.face*46,p.y-36+sin(a)*49,3,3,c);
    }
  }
  for(const f of this.fx){
    if(f.age<0)continue;
    const a=f.age/f.duration,c=hues[f.tone],u=f.range*a,F=f.kind;
    g.save();g.translate(Math.round(f.x),Math.round(f.y));g.scale(f.dir,1);
    g.globalAlpha=Math.min(1,(1-a)*4);
    const line=(x,y,b,h,w=3)=>{g.lineWidth=w+4;g.strokeStyle=c+'88';g.beginPath();g.moveTo(x,y);g.lineTo(b,h);g.stroke();g.lineWidth=w;g.strokeStyle=c;g.stroke();g.lineWidth=1;g.strokeStyle='#fffde0';g.stroke();};
    if(F==='fan'||F==='back'){
      const x=F==='fan'?u:f.range-u;g.translate(Math.round(x),Math.round(sin(a*PI)*22*(F==='back'?1:-1)));g.rotate(15*a);g.scale(2,2);weaponIcon(s,4,0,0);
    }else if(F==='fist'||F==='thrust'||F==='arrow'){
      const x=F==='arrow'?u:Math.min(1,a*4)*f.range,y=sin(f.seed*5)*14;
      line(F==='arrow'?x-68:18,y+3,x,y,3);line(x-16,y-7,x,y);line(x-16,y+7,x,y);
      if(F==='fist'){g.translate(x,y);g.scale(1.65,1.65);weaponIcon(s,0,0,0);}
    }else if(F==='cut'||F==='star'){
      const x=f.range*(f.seed%2?1:-1),h=F==='star'?128:57;
      line(-x,-h+Math.sin(f.seed)*44,x,67,4);
      for(let n=0;n<16;n++)s.rect(x*sin(n*12)*a,cos(n*68)*h*a,5,5,c);
    }else if(F==='floor'||F==='rise'){
      for(let k=-9;k<=9;k++){
        const x=k*f.range/9,h=sin(Math.max(0,a-Math.abs(k)*.04)*PI)*(46+37*cos(k*43));
        if(h>0)line(x,36,x*1.14,36-h,4);
      }
      s.rect(-f.range,32,2*f.range,5,c);
    }else{
      const swept=F==='crescent',x=swept?u:0,b=swept?49:f.range*Math.sqrt(a);
      for(let n=0;n<107;n++){
        const t=swept?-1.32+n*.024:n*.059;
        s.rect(x+cos(t)*b,sin(t)*(swept?61:b*.45),4,4,c);
        s.rect(x+cos(t)*(b-3),sin(t)*(swept?58:b*.45-3),2,3,paper);
      }
    }
    g.restore();
  }
};
