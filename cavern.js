'use strict';
const ruinSkies=['wheel','forge','skyloom','','shrine','market','stage','pool','under','coral','crown','shu','sand','rainlane','docks','beacon','miao','bamboo','ocean'];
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
    for(const n of [4,2,1,0,5,6,7,8,9,10,11,12,13,14,15,16,17,18]){
      const a=r.layers[n];
      if(!a)continue;
      if(!buffers[n]){
        const b=document.createElement('canvas');
        b.width=756;b.height=426;
        b.getContext('2d').drawImage(s.art[ruinSkies[n]],0,0,756,426);
        buffers[n]=b;
      }
      const u=round(n===5?44+37*sin((x+2688)*.002):52+46*sin(x*.0031+n*2)),v=round(n===5?8+9*sin(y*.005):31+26*sin((y-557)*.005));
      g.globalAlpha=a/(sum+a);sum+=a;
      g.drawImage(buffers[n],-u,-v);
    }
    g.globalAlpha=1;
    s.rect(0,0,640,360,'#030c2033');
    const hot=r.area===1||r.area===6||r.area===10||r.area===12,night=r.area===2||r.area===5;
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
      if(b.kind==='wood'&&(b.y===544||b.y===549)&&y>b.y-12)continue;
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
    if(!r.wilds.active()){
      if(!r.lands.side())r.deep.draw(s,x,y,halo);
      r.lands.draw(s,x,y,halo);
    }
    r.wilds.draw(s,x,y,halo);
    theatre.props(r,s,x,y,halo);
    swallows(r,s,x,y);
    if(j.data.prologue?.lantern&&!j.data.prologue.spent&&!j.role.duel&&!r.wilds.ride){
      const u=round(p.x-p.face*(46+sin(t*2)*4)),v=round(p.y-76+sin(t*4)*6);
      g.save();g.translate(u,v);g.scale(p.face,1);halo(g,0,0,22,'#ff772a');
      for(let k=-6;k<7;k++){
        s.rect(k,-5+abs(k)*.5,1,11-abs(k),k%3?'#ff8133':'#ffce56');
        s.rect(-12+abs(k)*.62,k,4,1,'#ffc855');
      }
      s.rect(3,-2,2,2,ink);s.rect(4,-3,1,1,paper);g.restore();
    }
    if(p.grounded)s.rect(p.x-20,p.y,40,4,'#04071bab');
    for(const f of j.fx)if(f.kind==='trail')s.effect(f,t);
    g.save();g.translate(round(p.x),round(p.y));g.scale(p.face,1);
    if(r.shield>0&&round(t*18)%2)g.globalAlpha=.66;
    drawFighter(g,p,t,j.data.mask);g.restore();
    for(const o of foreground)drawRelic(g,o,t);
    treasure(r,s);
    const w=r.wisp;
    if((p.x>=0||r.wilds.active())&&!r.deep.wet()&&!r.night.flock.aim()&&!j.role.duel||r.mark){
    halo(g,w.x,w.y,27,'#50eddb');
    s.kite({guide:{x:w.x,y:w.y,left:1,target:r.mark||{x:p.x+10*p.face}},p,t});
    if(r.mark){
      const o=r.deep.path?.[0]||r.mark;
      const dir=r.deep.wet()?Math.atan2(o.y-p.y,o.x-p.x):Math.atan2(o.y+(o.h||0)-w.y-35,o.x-w.x);
      for(let i=0;i<10;i++){
        const n=(i*12+t*62)%120;
        const a=w.x+cos(dir)*(n+20),b=w.y+sin(dir)*(n+20);
        s.rect(a,b,3,2,'#ffe677');
      }
    }
    }
    effects(r,s);
    theatre.front(r,s,x,y,halo);
    if(!r.wilds.active()){r.deep.front(s,halo);r.lands.front(s,halo);}
    r.wilds.front(s,halo);
    j.role.draw?.(s);r.impact.draw(s);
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
    if(r.closeLadder&&p.y<=r.closeLadder.y+1&&r.night.hold)return m?'点青鱼灯飞上屋顶　↓ 下梯':'E 借鱼灯飞上屋顶　 S 下梯';
    if(r.closeLadder)return p.y<=r.closeLadder.y+1?(m?'↓ 下梯':'S 下梯'):(m?'↑ 攀梯':'W 攀梯');
    if(p.y===632&&p.x>=0&&p.x<185)return (m?'向右跑跳上高台':'按住 D 跑向右侧，再按空格跳上高台');
    if(p.x>395&&p.x<809&&p.y<460&&!d.open.includes('joint'))return '向右推木榫，卡入地面的卯槽';
    if(p.x>810&&p.x<1264&&p.y<470&&!d.seals.includes(2))return '从左到右读锦纹，靠近铜锣敲响';
    if(p.x>=0&&p.x<470&&p.y>675&&!d.broken.includes('veil'))return m?'左边攀梯 · 右边长按击破墙':'← 靠近按 W 攀梯       靠近按住 J 破墙 →';
    if(p.x>775&&p.x<941&&abs(p.y-816)<15)return '靠近井口的木梯，可以下到窑底';
    if(p.x>1540&&p.x<1750&&p.y>700&&p.y<866)return d.seals.includes(0)?'站上升降台，去高阁找宝匣':'右侧水阀能启动这座升降台';
    if(p.x>990&&p.x<1490&&p.y>990&&!d.seals.includes(1))return (m?'点冲':'按 K 冲刺')+' 躲过窑火，也能跳上木架';
    if(p.x<490&&p.x>262&&p.y>1090&&!d.chests.includes('lacquer'))return '朝左上方跳，够到石沿就能翻身';
    if(p.x>=2350&&p.x<2561&&abs(p.y-816)<5)return '靠近长梯，可以下到窑底';
    return '';
  }
  function roadChart(r,s,z){
    const l=r.lands,d=l.d,p=r.j.p;
    const left=z.sign<0?z.start-2368:z.start;
    const u=x=>round(88+(x-left)*.196),v=y=>round(63+y*.14);
    const seen=d.traced?.[z.id]||0;
    s.text(ruinsNames[z.id]+'　·　'+z.name+(l.solved(z)?' 已完成':'')+'　 旧物 '+(3-l.need(z).length)+'/3　 路段 '+(seen.toString(2).split('1').length-1)+'/12',320,59,14,amber);
    for(let i=0;i<12;i++){
      const k=z.sign<0?11-i:i;
      s.rect(88+38.68*i,76,38,213,seen&1<<k?'#112a3e':'#0b182b');
    }
    for(const h of r.ladders)if(h.x>left&&h.x<left+2368&&h.y<2150)s.rect(u(h.x),v(h.y),3,v(h.y+h.h)-v(h.y),'#dba873');
    for(const b of r.tiles){
      if(b.y>=2150||b.x<left||b.x>=left+2368||b.gone||!b.h||b.kind==='edge')continue;
      const gate=b.kind==='gate'||b.h>100;
      s.rect(u(b.x),v(b.y),Math.max(2,b.w*.196),gate?b.h*.14:3,gate?'#ca5749':b.kind==='lift'?'#7ef0ff':b.kind==='wood'?'#a17353':'#7a9ac0');
    }
    for(const o of l.things){
      if(o.z!==z)continue;
      const x=u(o.x),y=v(o.y);
      if(o.kind==='actor')s.text(z.actor,x,y-12,12,paper);
      if(o.kind==='wind')s.text('↑',x,y-10,15,'#72fffc');
      if(o.kind==='ship')s.text('船',x,y-13,13,'#77ffdf');
      if(o.kind==='relic'&&!l.found(o)){
        const known=seen&1<<clamp(Math.floor((o.x-z.start)*z.sign/197.34),0,11);
        s.text(known?'◆':'?',x,y-10,14,'#ff9bd5');
      }
    }
    z.objects.forEach((o,k)=>s.text(l.seats(o)?'✓':String(k+1),u(o.x),v(o.y)-10,14,l.seats(o)?'#74ffe0':amber));
    if(r.mark)s.text('◎',u(r.mark.x),v(r.mark.y)-12,20,amber);
    s.text('▼',u(p.x),v(p.y)-24,16,'#6cfff7');

  }
  function wildChart(r,s){
    const l=r.wilds,z=l.zone(),left=(z.id-17)*3700,p=r.j.p,trace=l.d.traced[z.id]||0;
    const u=x=>round(89+(x-left)*.123),v=y=>round(74+(y-2150)*.125);
    s.text(z.name+'  ·  '+z.title+(l.done(z.id)?' 已完成':'')+'　 旧物 '+l.d.pages.length+'/4　 驿道 '+l.d.cracks.length+'/4',320,60,14,z.color);
    for(let i=0;i<12;i++)s.rect(89+38*i,76,37,211,trace&1<<i?'#163044':'#0b162b');
    for(const h of r.ladders)if(h.y>=2150&&h.x>=left&&h.x<left+3700)s.rect(u(h.x),v(h.y),2,v(h.y+h.h)-v(h.y),'#c49d68');
    for(const b of r.tiles){
      if(b.y<2150||b.kind==='edge'||!b.w||b.gone||b.x+b.w<left||b.x>=left+3700)continue;
      const x=Math.max(left,b.x),end=Math.min(left+3700,b.x+b.w);
      s.rect(u(x),v(b.y),Math.max(2,u(end)-u(x)),b.h>100?b.h*.125:3,b.h>100?'#e87b5e':b.kind==='wood'?'#aa7947':'#849dbc');
    }
    for(const o of l.things)if(o.id===z.id&&o.y>2150&&l.present(o)){
      const seen=trace&1<<clamp(Math.floor((o.x-left)/310),0,11);
      const label=({arch:'门',keeper:z.actor,tunnel:'驿',letter:'◆',crack:'?',spring:'↑',wind:'↑',boat:'舟',loom:'编'})[o.kind];
      if(seen||o.kind==='arch')s.text(label||'◇',u(o.x),v(o.y)-8,11,amber);
    }
    const next=l.target();
    if(next)s.text('◎',u(next.x),v(next.y)-14,20,'#ffbfc2');
    s.text('▼',u(p.x),v(p.y)-25,16,'#83fffa');
  }
  function chart(r,s,m){
    const a=x=>round(78+(x+2688)*.095),b=y=>round(y>1192?230+(y-1192)*.073:57+y*.145);
    const {d,j}=r;r.pins=[];
    s.box(21,40,598,296,'#060e22f8');
    s.tag(m?'点下方地名走访四境':'1 – 4  走访四境',273,21,164,paper,13);
    if(r.wilds.active())wildChart(r,s);
    else if(r.lands.zone())roadChart(r,s,r.lands.zone());
    else{
    s.text('最高 '+(d.night.best||0)+' 连　灯火 '+d.night.glow+'　影偶 '+d.night.cuts.length+'/3　藏匣 '+d.chests.length+'/8　匠印 '+d.seals.length+'/3　裂墙 '+d.broken.length+'/7',320,60,14,amber);
    for(const l of r.ladders)if(l.x>=-2688&&l.x<=2832&&l.y<2150)s.rect(a(l.x),b(l.y),2,b(l.y+l.h)-b(l.y),'#b67c60');
    for(const tile of r.tiles){
      if(tile.x< -2688||tile.x>=2832||tile.y>1192||tile.y<110||!tile.h||!tile.w||tile.kind==='edge'||tile.gone)continue;
      const barrier=tile.kind==='wall'||tile.kind==='gate';
      s.rect(a(tile.x),b(tile.y),max(2,round(tile.w*.095)),barrier?round(tile.h*.145):3,barrier?'#cb7454':'#7083a6');
    }
    r.deep.chart(s,a,b);
    for(const o of r.objects){
      if(o.x< -2688||o.x>2832||o.y>=2150||o.y>1250&&!o.on)continue;
      const x=o.id==='home'?333:a(o.x),y=o.id==='home'?141:b(o.y)-7;
      if(o.kind==='beacon'){
        if(o.on)r.pins.push([o.id,x,y]);
        s.circle(x,y,7,o.on?'#854944':'#2e344b');s.circle(x,y,4,o.on?'#ffdf7a':'#7b7c97');
      }else if(o.kind==='chest'&&!o.on&&!r.niches.some(a=>a.prize===o.id&&a.veil))s.rect(x-2,y-2,5,4,'#ffcf7c');
    }
    prizes.forEach(([x,y],i)=>{if(!d.night.cuts.includes(i))s.text('◆',a(x),b(y)-8,10,'#ff93ac');});
    for(const [label,x,y,c] of [['悬灯街',95,127,amber],['影戏台',215,147,amber],['墨龙潭',282,210,'#6ef3ea'],['织楼',394,86,ruInk[2]],['暗渠',516,150,ruInk[0]],['窑底',464,210,ruInk[1]],['照影崖',354,124,paper]]){
      s.text(label,x,y,12,c);
    }
    if(r.mark&&!r.lands.side())s.text('◆',a(r.mark.x),b(r.mark.y)-14,15,amber);
    if(!r.lands.side())s.text('▼',a(j.p.x),b(j.p.y)-17,14,'#4dfef1');
    }
    for(const [i,z] of r.lands.zones.entries()){
      const x=i<2?49:604,y=i%2?198:121;
      s.rect(x-13,y-33,26,66,r.area===z.id?'#9a3422':'#183045');
      [...ruinsNames[z.id]].forEach((a,k)=>s.text(a,x,y-22+k*15,12,r.d.lands.done.includes(z.id)?'#80ffe6':amber));
      r.pins.push([z.key,x,y]);
    }
    for(const [i,z] of r.wilds.portals.entries()){
      const x=79+86*i,lit=d.lit.includes('wild'+z.id);
      s.tag((i+1)+' '+z.name,x,313,82,lit?z.color:paper,12,r.area===z.id?'#832820':'#10223e');
      r.pins.push(['pass'+z.id,x,313]);
    }
    if(d.night.old){s.tag('回到旧址',432,313,84,amber);r.pins.push(['legacy',432,313]);}
    else {s.tag('照影崖',432,313,81,amber);r.pins.push(['home',432,313]);}
    s.tag('回悬灯街',542,313,89,amber);r.pins.push(['market',542,313]);
  }
  function hud(r,s,i,m){
    const j=r.j,d=r.d,p=j.p,g=s.g,w=r.night,n=w.s;
    s.box(23,9,141,21);s.rect(52,15,103*j.hp/j.max,9,'#d33544');s.rect(52,15,103*j.hp/j.max,3,'#ff756b');
    s.rect(44,30,90,9,ink);
    s.rect(47,32,84*(1-min(1,p.dash/.56)),5,'#36e6df');
    g.drawImage(s.art.portrait,6,3,50,47);
    if(n.glow||n.bought.length||d.lion){
      s.circle(152,39,5,'#b96322');s.circle(152,39,3,'#ffdd56');
      s.text(n.glow,162,40,12,amber,32,'left');
    }
    if(j.time<3||w.lastArea!==r.area){w.lastArea=r.area;w.nameTime=j.time+1.9;}

    s.tag(m?'纸鸢':'R 纸鸢',401,22,55,amber,13);
    s.tag(m?'路线':'Tab 路线',470,22,69,amber,13);
    s.tag(m?'舆图':'M 舆图',551,22,64,amber,13);
    s.box(594,7,38,31);s.rect(606,15,4,14,amber);s.rect(616,15,4,14,amber);
    if(r.chart){chart(r,s,m);return;}
    j.role.hud(s,m);
    w.boss.hud(s);
    if(j.tipTime>0)s.tag(j.tip,320,w.boss.active?94:63,min(490,j.tip.length*13+30),paper,13);
    if(w.chainLife&&w.chain>1){
      const tint=w.arts?.size>=3?'#80fff4':amber;
      s.text(w.chain+' 连击',566,69,18,tint);
      s.rect(531,84,70,3,'#170e24');s.rect(531,84,70*w.chainLife/1.16,3,tint);
      for(let a=0;a<3;a++)s.rect(531+24*a,89,22,3,a<w.arts?.size?tint:'#463850');
    }
    if(p.x<0&&(n.style||p.cd)){
      s.text(p.cd?nightArts[n.style]+' '+p.cd.toFixed(1):(m?'':'Q ')+nightArts[n.style],86,51,12,p.cd?'#c0cef0':amber);
    }
    const q=r.wilds.caption(m)||(j.role.duel?(m?'招架迎击　按挑破盾　攒气放绝技':'G 招架　U 挑空　H 职业技　Y 兵器技　T 绝技'):r.lands.side()?r.lands.caption(m)||(w.flock.aim()?(m?'挑 · 击 · 砸　架招可反击':'G 招架　U 挑空　H 职业技　Y 兵器技'):r.closeLadder?task(r,m):''):r.deep.caption(m)||(p.y>1260?'':w.caption(m)||task(r,m)));
    if(q&&!w.boss.active&&!w.line){
      const interact=r.wilds.action()||r.lands.action()||r.deep.action()||r.near||r.closeWall||r.closeLadder||w.spot||w.hold;
      s.tag(q,320,304,min(q.length*13+40,m?270:428),interact?'#ffebae':paper,13,interact?'#651c22ee':'#050e21db');
    }
    if(!m){
      const first=p.x<0&&j.time<13;
      if(r.deep.wet()){s.tag('W A S D 游动　 K 破浪　 J 拓印　 向上冲出井口',320,341,358,'#b0fff4',12);return;}
      if((first||!p.action||j.time<5||p.action==='idle'||w.boss.active)&&!(p.y>1260&&w.flock.aim())){
        const text=r.wilds.active()?'W S 攀爬　空格 跳　K 冲　J 击　F 互动　R 寻路':j.role.duel?'看蓄力出招 · K 闪身接 J 突刺　 空中按 U 重砸':p.y>1260?'U 挑空　 J 追击　 空中 U 下砸　 K 闪身后 J 突刺':p.x>=0?'A D 移动　W S 爬　空格 跳　U 挑 / 砸　K 冲　J 击　F 互动':
          w.boss.active?'U 挑空　 J 连击　 K 闪身接 J 突刺　 L '+nightArts[n.style]+'　空格 跳':
          'A D 走　W S 爬　空格 跳　U 挑 / 砸　J 击　K 冲　L '+nightArts[n.style]+'　 F 互动';
        s.tag(text,320,341,425,'#fbe9c2',12,'#051124da');
      }
    }else{
      for(const [k,[x,y,z]] of Object.entries(ruinControls)){
        const lit=i[k];g.save();g.globalAlpha=lit?1:.86;
        s.circle(x,y,z+2,'#091123');s.circle(x,y,z,lit?paper:amber);
        s.circle(x,y,z-2,lit?'#a3411d':k==='strike'?'#682022':'#0a1938');
        const icon=({left:'◀',right:'▶',up:'▲',down:'▼',rise:r.deep.wet()?'潜':p.grounded?'挑':'砸',jump:r.deep.wet()?'浮':'跳',strike:r.deep.wet()?'拓':'击',dash:'冲',skill:p.cd?p.cd.toFixed(1):'技'})[k];
        s.text(icon,x,y,k==='strike'?22:16,lit?paper:amber);
        g.restore();
      }
    }
  }
  return (r,s,i,m,play)=>{cave(r,s);if(play)hud(r,s,i,m);};
})();
