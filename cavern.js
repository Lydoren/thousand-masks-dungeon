'use strict';
const ruinSkies=['wheel','forge','skyloom','','shrine'];
const drawCavern=(()=>{
  const {round,sin,cos,abs,max,min}=Math;
  const buffers=[],glows=new Map();
  function halo(g,x,y,r,c){
    if(!glows.has(c)){
      const a=document.createElement('canvas');a.width=a.height=96;
      const h=a.getContext('2d'),v=h.createRadialGradient(48,48,1,48,48,48);
      v.addColorStop(0,c+'a0');v.addColorStop(.25,c+'64');v.addColorStop(1,c+'00');
      h.fillStyle=v;h.fillRect(0,0,96,96);glows.set(c,a);
    }
    g.drawImage(glows.get(c),round(x-r),round(y-r),r*2,r*2);
  }
  function sky(r,s,x,y){
    const g=s.g,t=r.tick;
    g.save();
    let sum=0;
    for(const n of [4,2,1,0]){
      const a=r.layers[n];
      if(!a)continue;
      if(!buffers[n]){
        const b=document.createElement('canvas');
        b.width=756;b.height=426;
        b.getContext('2d').drawImage(s.art[ruinSkies[n]],0,0,756,426);
        buffers[n]=b;
      }
      const u=round(52+46*sin(x*.0031+n*2)),v=round(31+26*sin((y-557)*.005));
      g.globalAlpha=a/(sum+a);sum+=a;
      g.drawImage(buffers[n],-u,-v);
    }
    g.globalAlpha=1;
    s.rect(0,0,640,360,'#030c2033');
    const hot=r.area===1,night=r.area===2;
    // Transparent falling spray, ember drift and floating silk follow different parallax planes.
    for(let k=0;k<73;k++){
      const q=(k*199.543-x*(.19+k%4*.075)+t*(hot?6:-7)+sin(t+k)*10+1902)%676-18;
      const v=(k*63.87-y*.23+t*(hot?-17:night?10:14)*(1+k%3)+45000)%396-16;
      g.globalAlpha=.52+.38*cos(k*91+t*(1+k%4));
      if(night){
        s.rect(q,v,3,1,'#fff4ee');s.rect(q-1,v+1,3,1,'#ff9cf5');
      }else if(hot){
        s.rect(q,v,2,3,k%3?'#ffd876':'#ff712c');s.rect(q,v+3,1,3,'#ff6724');
      }else{
        s.rect(q,v,k%4?1:2,2,k%3?'#a9ffff':'#ffdd77');
        if(k%10===0)halo(g,q,v,7,'#37ffed');
      }
    }
    g.restore();
  }
  function hiddenRooms(r,s,x,y){
    const g=s.g;
    for(const a of r.niches){
      if(a.x>x+640||a.x+a.w<x||a.y>y+360||a.y+184<y)continue;
      const right=a.x>2000;
      g.save();g.translate(a.x,a.y);
      // A concealed recess opens under a ragged edge of blue-black rock.
      g.globalAlpha=.4;
      s.rect(0,0,a.w,184,'#11112d');
      g.globalAlpha=1;
      for(let i=0;i<a.w;i+=8){
        const h=8+round(14*(1+sin(i*125)));
        s.rect(i,0,8,h,'#11122e');s.rect(i,0,8,h-6,'#070c20');
        s.rect(i,h-2,5,2,'#467479');
      }
      const v=round(a.w*a.veil),k=right?a.w-v:0;
      if(v){
        s.rect(k,0,v,184,'#070c20');
        for(let i=0;i<31;i++){
          const w=round(v*(.21+.15*cos(i*13)));
          s.rect(right?k:k+v-w,i*6,w,6,i%3?'#15172f':'#11213a');
          s.rect(right?k:k+v-2,i*6,2,6,'#2f3c56');
        }
        if(a.veil<1)halo(g,right?k:k+v,100,54,'#ffc569');
      }
      g.restore();
    }
  }
  function vents(r,s){
    const t=r.tick,g=s.g;
    for(const {x,level,warning} of r.vents){
      s.rect(x-22,1187,44,7,'#201121');s.rect(x-21,1188,42,2,level||warning?'#ff9727':'#823c24');
      for(let i=-18;i<=18;i+=6){
        s.rect(x+i,1186,3,7,'#322432');
        if(level||warning){
          const h=round(level*(41+sin(t*19+i*4)*15)+3+(3*i+60*t)%9);
          s.rect(x+i-2,1188-h,6,h,'#fc4819');s.rect(x+i-1,1190-h,3,h-3,'#ffb630');
          s.rect(x+i-2,1191-h*.6,5,h*.6,'#fff098');
          s.rect(x+i-1,1185-h-((t*75+i+60)%13),2,2,'#ffdc59');
        }
      }
      if(warning||level>.1)halo(g,x,1185,39+38*level,'#ff7224');
    }
  }
  function mechanism(r,s,x,y){
    const g=s.g,t=r.tick,d=r.d;
    if(x<1250&&x+640>883&&y<393){
      s.tag('锦纹',1000,260,42,'#ffc682',12);
      for(let i=0;i<3;i++){
        const a=1047+i*34;
        s.circle(a,260,15,'#050820f0');s.circle(a,260,13,i<d.echo?'#009878':'#452443');
        relicGlyph(g,patterns[i],a,260,18,true);
        if(i===d.echo)s.rect(a-9,276,18,2,amber);
      }
    }
    if(x<2120&&x+640>1700&&y+360>696&&y<816){
      for(let i=0;i<3;i++){
        const o=r.byId['v'+i],c=o.on?'#93fff4':amber;
        s.tag(['→','↓','←'][i],o.x,713,32,c,19);
        if(o.on){
          for(let k=0;k<11;k++){
            const u=(k*12+t*95)%124;
            s.rect(o.x-60+u,802+sin(u*.18-t*6)*1.4,8,2,'#94fff7');
          }
        }
      }
    }
    if(!d.seals.includes(1)&&x<1700&&x+640>1460&&y+360>1090){
      const half=d.heat?15:21;
      s.tag('压风箱  '+d.heat+' / 2',1564,1060,108);
      s.rect(1508,1074,112,14,ink);s.rect(1512,1078,104,6,'#983b30');
      s.rect(1564-half,1078,half*2,6,'#ffc341');
      s.rect(1510+r.needle()*104,1073,4,16,'#fffce3');
    }
    if(x<2500&&x+640>2240&&y+360>678&&y<816&&!d.awake){
      for(let i=0;i<3;i++){
        const a=2345+31*i;
        s.circle(a,676-round(r.ascend*55),14,'#15112d');
        relicGlyph(g,i,a,676-round(r.ascend*55),17,d.seals.includes(i));
      }
    }
  }
  function effects(r,s){
    const t=r.tick,g=s.g;
    g.save();
    for(const f of r.parts){
      g.globalAlpha=min(1,f.life*3);
      s.rect(f.x-1,f.y-1,f.size+2,f.size+2,ink);s.rect(f.x,f.y,f.size,f.size,f.color);
      s.rect(f.x,f.y,f.size,1,'#fed385');
    }
    for(const f of r.rings){
      const v=f.age/.45,a=(2-v)*v*f.r;
      g.globalAlpha=1-v;
      for(let k=0;k<68;k++){
        const angle=k*.0924;
        s.rect(f.x+cos(angle)*a,f.y+sin(angle)*a,2,3,k%3?f.c:paper);
      }
    }
    g.restore();
    for(const f of r.j.fx)if(f.kind!=='trail')s.effect(f,t);
    if(r.bloom>0){
      for(let i=0;i<52;i++){
        const a=(1-r.bloom%1)*120+i*19;
        const w=r.j.p.x+sin(i*82)*180;
        s.rect(w,r.j.p.y-a%256,2+i%3,3,i%3?'#ffd25a':'#ff9ced');
      }
    }
  }
  function treasure(r,s){
    const a=r.loot;
    if(!a)return;
    const t=r.tick-a.time;
    if(t>1.85)return;
    const g=s.g,k=min(1,t*2.7),y=round(a.y-20-(2-k)*k*103+sin(t*8)*3);
    g.save();g.globalAlpha=min(1,(1.85-t)*2);g.translate(round(a.x),y);
    halo(g,0,0,45,'#ffe27c');
    for(let n=0;n<12;n++)s.rect(cos(t+n*.524)*24,sin(t+n*.524)*24,2,2,paper);
    if(a.id==='feather'){
      for(let u=-15;u<16;u++){
        const b=sin(u*.24-t*6)*5;
        s.rect(u,b-5,2,10,'#592356');s.rect(u,b-4,2,8,'#ffbb4f');s.rect(u,b-3,2,6,'#d62258');
        if(u%5===0)s.rect(u,b-1,2,2,'#fff0b7');
      }
    }else if(a.id==='hammer'){
      g.rotate(.65);s.rect(-3,-10,6,26,ink);s.rect(-2,-6,4,21,'#eba638');
      s.rect(-12,-10,24,11,ink);s.rect(-11,-9,22,9,'#7590b8');s.rect(-11,-9,22,3,paper);s.rect(-3,-10,6,11,amber);
    }else if(a.id==='lacquer'||a.id==='moon')relicGlyph(g,a.id==='moon'?2:1,0,0,26,true);
    else if(a.id==='fish'){
      for(let n=-6;n<=6;n++)s.rect(-10+abs(n),n,19-abs(n)*2,1,n<0?amber:'#cd5234');
      s.rect(3,-3,3,3,ink);s.rect(-14,-5,5,11,'#f69136');s.rect(-6,0,5,2,paper);
    }else if(a.id==='spindle'){
      g.rotate(.4);for(let n=-4;n<=4;n++)s.rect(-17+abs(n)*2,n,34-abs(n)*4,1,abs(n)>2?amber:'#8c3254');
      s.rect(-5,-4,10,9,'#ffa1dc');s.rect(-3,-4,2,9,paper);
    }else{
      const seal=a.id==='seal';
      s.box(-14,-12,28,24,seal?'#aa211e':'#f5c182');
      if(seal)s.text('匠',0,0,15,paper);
      else for(let n=-8;n<=8;n++)s.rect(n,-abs(n)*.6,2,2,'#9b3833');
    }
    g.restore();
  }
  // Paper swallows live on the eaves. Approaching the roost sends a flock up into the scroll.
  function swallows(r,s,x,y){
    const p=r.j.p,t=r.tick,g=s.g;
    if(!r.roosts)r.roosts=[[360,544],[665,636],[1034,392],[1885,460],[2286,300],[2095,1192],[2581,816],[1195,1104]];
    for(const a of r.roosts){
      if(a[0]<x-190||a[0]>x+830||a[1]<y-70||a[1]>y+530)continue;
      if(Math.hypot(a[0]-p.x,a[1]-p.y)<106&&(!a[2]||t-a[2]>7)){a[2]=t;a[3]=p.x<a[0]?1:-1;}
      for(let n=0;n<3;n++){
        const elapsed=a[2]?clamp(t-a[2]-n*.07,0,4.7):0;
        const lift=sin(Math.PI*elapsed/4.7),dir=(a[3]||1)*(elapsed>2.35?-1:1);
        const px=a[0]-n*13+lift*(135+n*16)*(a[3]||1),py=a[1]-5-lift*(127+n*17+14*sin(elapsed*4+n));
        const wing=elapsed&&elapsed<4.7?round(6*sin(t*17-n)):-2;
        g.save();g.translate(round(px),round(py));g.scale(dir,1);
        s.rect(-5,-1,10,4,'#10213c');s.rect(-3,0,7,2,'#ffe6a0');s.rect(2,-3,4,4,'#182d54');s.rect(6,-1,2,1,amber);
        s.rect(-9,-2,5,2,'#152342');s.rect(-7,1,4,1,'#152342');
        for(let i=0;i<6;i++)s.rect(-1-i,round(i*wing/5)-1,3,2,i<4?'#4673a2':'#0f233c');
        g.restore();
      }
    }
  }
  function pupils(r,s,x,y){
    const {d,j,tick:t}=r,g=s.g;
    if(y<390||y>816||x<1680)return;
    for(const i of d.seals){
      const u=2302+i*69,v=816;
      const linked=j.data.taught.includes(i);
      g.save();g.translate(u,v);g.globalAlpha=linked?1:.68;
      halo(g,0,-31,38,ruInk[i]);drawProp(g,'npc',4+i,linked,t+i);g.restore();
      if(d.chests.includes('seal')&&linked)s.tag(apprentices[i],u,v-63,36,amber,11);
    }
  }
  function cave(r,s){
    const j=r.j,p=j.p,g=s.g,t=r.tick,x=round(j.camera),y=round(r.top);
    const shake=reduce.matches?0:j.shake;
    sky(r,s,x,y);
    g.save();g.translate(-x+round(sin(t*155)*shake),-y+round(cos(t*191)*shake*.68));
    const visible=b=>b.x+b.w>=x-50&&b.x<=x+690&&b.y+b.h>=y-54&&b.y<=y+402&&b.w>0&&b.h>0;
    const theme=(x,y)=>ruinSkies[region(x,y)];
    for(const b of r.tiles){
      if(b.kind==='wood'&&b.y===544&&y>532)continue;
      if(!visible(b)||b.kind==='edge'||b.kind==='crate'||b.gone)continue;
      if(b.kind==='gate'){
        g.save();g.beginPath();g.rect(b.x-5,b.y,b.w+10,184);g.clip();
        Masonry.draw(g,{...b,y:b.y-b.lift,h:184},theme(b.x,b.y),t);g.restore();
      }else Masonry.draw(g,b,theme(b.x,b.y),t);
    }
    for(const l of r.ladders)if(l.x>x-30&&l.x<x+670&&l.y+l.h>=y&&l.y<y+380)Masonry.ladder(g,l,theme(l.x,l.y),t);
    if(y>723)vents(r,s);
    mechanism(r,s,x,y);
    hiddenRooms(r,s,x,y);
    pupils(r,s,x,y);
    const foreground=[];
    for(const o of r.objects){
      if(o.x<x-84||o.x>x+724||o.y<y-30||o.y>y+504)continue;
      if(o.id==='feather'&&!r.ghost||o.kind==='chest'&&r.niches.some(a=>a.prize===o.id&&a.veil>.44))continue;
      g.save();
      if(o.id==='feather')g.globalAlpha=r.ghost;
      if(o.near&&['valve','gong','chest','lever'].includes(o.kind)&&abs(o.x-p.x)<48)foreground.push(o);
      else {
        if(o.kind==='heart')g.translate(0,-round(r.ascend*82));
        drawRelic(g,o,t);
      }
      if(!o.on&&!o.near&&['lever','chest'].includes(o.kind)){
        const v=round(o.y-(o.kind==='chest'?52:78)+sin(t*4)*3);
        for(let i=0;i<5;i++)s.rect(o.x-5+i,v+i,11-2*i,1,i<2?paper:amber);
      }
      g.restore();
    }
    swallows(r,s,x,y);
    if(p.grounded)s.rect(p.x-20,p.y,40,4,'#04071bab');
    for(const f of j.fx)if(f.kind==='trail')s.effect(f,t);
    g.save();g.translate(round(p.x),round(p.y));g.scale(p.face,1);
    if(r.shield>0&&round(t*18)%2)g.globalAlpha=.66;
    drawFighter(g,p,t,j.data.mask);g.restore();
    for(const o of foreground)drawRelic(g,o,t);
    treasure(r,s);
    const w=r.wisp;
    halo(g,w.x,w.y,27,'#50eddb');
    s.kite({guide:{x:w.x,y:w.y,left:1,target:r.mark||{x:p.x+10*p.face}},p,t});
    if(r.mark){
      const o=r.mark;
      const dir=Math.atan2(o.y+(o.h||0)-w.y-35,o.x-w.x);
      for(let i=0;i<10;i++){
        const n=(i*12+t*62)%120;
        const a=w.x+cos(dir)*(n+20),b=w.y+sin(dir)*(n+20);
        s.rect(a,b,3,2,'#ffe677');
      }
    }
    effects(r,s);
    g.restore();
    if(r.flash&&!reduce.matches)s.rect(0,0,640,360,'rgba(255,234,180,'+min(.38,r.flash*1.9)+')');
  }
  function task(r,m){
    const p=r.j.p,d=r.d,o=r.near;
    const f=m?'触碰':'F',jump=m?'跳':'空格',hit=m?'击':'J';
    if(o){
      const name=({town:'回百工镇',silk:'去织锦坊',wood:'去水车坊',fire:'去青瓷窑'})[o.id];
      if(name)return f+'  '+name;
      if(o.kind==='chest')return f+'  '+(o.on?'再看'+findings[o.id][0]:'开启旧匣');
      if(o.kind==='heart')return f+'  '+(d.awake?'回镇传艺':d.seals.length===3?'唤醒狐面':'查看缺失的匠印');
      if(o.kind==='lever'&&!o.on)return f+'  '+(o.id==='bridge'?'拉杆架桥':'白针进金色时压风箱');
      if(o.kind==='valve'&&!d.seals.includes(0))return f+'  转动水口，对准上方箭头';
      if(o.kind==='gong'&&!d.seals.includes(2))return f+'  按上方锦纹依次敲锣';
    }
    if(r.closeWall)return '按住 '+hit+'  破开石壁  '+r.closeWall.hits+' / 3';
    if(p.action==='hang')return (m?'↑':'W')+' 翻上去    反向 + '+jump+' 蹬墙';
    if(p.action==='climb')return (m?'↑ ↓':'W S')+' 攀爬　'+jump+' 跳离';
    if(r.closeLadder)return p.y<=r.closeLadder.y+1?(m?'↓ 下梯':'S 下梯'):(m?'↑ 攀梯':'W 攀梯');
    if(p.y===632&&p.x<185)return (m?'向右跑跳上高台':'按住 D 跑向右侧，再按空格跳上高台');
    if(p.x>395&&p.x<809&&p.y<460&&!d.open.includes('joint'))return '向右推木榫，卡入地面的卯槽';
    if(p.x>810&&p.x<1264&&p.y<470&&!d.seals.includes(2))return '从左到右读锦纹，靠近铜锣敲响';
    if(p.x<470&&p.y>675&&!d.broken.includes('veil'))return m?'左边攀梯 · 右边长按击破墙':'← 靠近按 W 攀梯       靠近按住 J 破墙 →';
    if(p.x>775&&p.x<941&&abs(p.y-816)<15)return '靠近井口的木梯，可以下到窑底';
    if(p.x>1540&&p.x<1750&&p.y>700&&p.y<866)return d.seals.includes(0)?'站上升降台，去高阁找宝匣':'右侧水阀能启动这座升降台';
    if(p.x>990&&p.x<1490&&p.y>990&&!d.seals.includes(1))return (m?'点冲':'按 K 冲刺')+' 躲过窑火，也能跳上木架';
    if(p.x<490&&p.x>262&&p.y>1090&&!d.chests.includes('lacquer'))return '朝左上方跳，够到石沿就能翻身';
    if(p.x>=2350&&p.x<2561&&abs(p.y-816)<5)return '靠近长梯，可以下到窑底';
    return '';
  }
  function chart(r,s){
    const a=x=>round(80+x*.1695),b=y=>round(55+y*.151);
    const {d,j}=r;r.pins=[];
    s.box(43,40,554,243,'#050e21f8');
    s.text('百工秘境  ·  石壁 '+d.broken.length+'/5　藏匣 '+d.chests.length+'/8　匠印 '+d.seals.length+'/3',320,62,14,amber);
    for(const l of r.ladders)s.rect(a(l.x),b(l.y),2,b(l.y+l.h)-b(l.y),'#b67c60');
    for(const tile of r.tiles){
      if(tile.y<110||!tile.h||!tile.w||tile.kind==='edge'||tile.gone)continue;
      const barrier=tile.kind==='wall'||tile.kind==='gate';
      s.rect(a(tile.x),b(tile.y),max(3,round(tile.w*.17)),barrier?round(tile.h*.15):3,barrier?'#cb7454':'#99a7cb');
    }
    for(const o of r.objects){
      const x=a(o.x),y=b(o.y)-7;
      if(o.kind==='beacon'){
        if(o.on)r.pins.push([o.id,x,y]);
        s.circle(x,y,8,o.on?'#854944':'#2e344b');
        s.circle(x,y,5,o.on?'#ffdf7a':'#7b7c97');
      }else if(o.kind==='chest'&&!o.on&&!r.niches.some(a=>a.prize===o.id&&a.veil))s.rect(x-3,y-2,6,4,'#ffcf7c');
    }
    for(const [i,x,y] of [[0,1900,816],[1,1564,1192],[2,1060,392]])relicGlyph(s.g,i,a(x),b(y)-12,17,d.seals.includes(i));
    s.text('织楼',181,85,12,ruInk[2]);s.text('水渠',405,151,12,ruInk[0]);s.text('窑底',298,213,12,ruInk[1]);
    s.text('狐面',a(2376),b(816)-18,12);
    if(r.mark)s.text('◆',a(r.mark.x),b(r.mark.y)-14,15,amber);
    s.text('▼',a(j.p.x),b(j.p.y)-17,14,'#4dfef1');
    s.text('点亮灯传送　·　蓝色是你的位置　·　点空白收起',320,261,13,paper);
  }
  function hud(r,s,i,m){
    const j=r.j,d=r.d,p=j.p,g=s.g;
    s.box(23,10,151,21);
    s.rect(53,16,112*j.hp/j.max,9,'#d33544');s.rect(53,16,112*j.hp/j.max,3,'#ff756b');
    s.rect(42,30,112,11,'#08152c');s.rect(44,31,109,9,'#c77b32');s.rect(45,32,107,7,ink);
    s.rect(46,33,105*(1-min(1,p.dash/.56)),5,'#36e6df');
    g.drawImage(s.art.portrait,6,4,51,48);
    s.tag(ruinsNames[r.area],252,22,93,paper,15);
    for(let n=0;n<3;n++){
      const a=313+n*19;
      s.circle(a,22,10,d.seals.includes(n)?amber:'#101129ed');s.circle(a,22,8,ink);
      g.globalAlpha=d.seals.includes(n)?1:.54;relicGlyph(g,n,a,22,13,d.seals.includes(n));g.globalAlpha=1;
    }
    s.tag(m?'纸鸢':'R 纸鸢',401,22,55,amber,13);
    s.tag(m?'路线':'Tab 路线',470,22,69,amber,13);
    s.tag(m?'舆图':'M 舆图',551,22,64,amber,13);
    s.box(594,7,38,31);s.rect(606,15,4,14,amber);s.rect(616,15,4,14,amber);
    if(j.tipTime>0)s.tag(j.tip,320,61,min(468,j.tip.length*13+30),paper,13);
    if(r.chart){chart(r,s);return;}
    const q=task(r,m);
    if(q){
      const interact=r.near||r.closeWall||r.closeLadder;
      const color=interact?'#6d2121ed':'#050e21df';
      s.tag(q,320,305,min(q.length*13+34,m?297:460),interact?'#ffebae':paper,13,color);
    }
    if(!m){
      if(j.time<11||!(p.action==='run'||p.action==='climb'))s.tag('A D 移动　 W S 攀梯　 空格 跳　 K 冲刺　 J 出击　 F 互动',320,341,396,'#fbe9c2',12,'#061027d9');
    }else{
      for(const [k,[x,y,n]] of Object.entries(ruinControls)){
        const lit=i[k];g.save();g.globalAlpha=lit?1:.87;
        s.circle(x,y,n+2,'#091123');s.circle(x,y,n,lit?paper:amber);
        s.circle(x,y,n-2,lit?'#a3411d':k==='strike'?'#682022':'#0a1938');
        s.text(({left:'◀',right:'▶',up:'▲',down:'▼',jump:'跳',strike:'击',dash:'冲'})[k],x,y,k==='strike'?22:16,lit?paper:amber);
        g.restore();
      }
    }
  }
  return (r,s,i,m,play)=>{cave(r,s);if(play)hud(r,s,i,m);};
})();
