'use strict';
// A single connected map. All distances, including the moving floors, are world pixels.
const ruinsNames=['水轮暗渠','窑底火塘','云上织楼','百工镇','照影崖','悬灯街','影戏台','墨龙潭','沉灯古城','珊瑚船冢','铸剑遗庭','蜀道悬楼','鸣沙画窟','江南伞巷','东海船坞','北境雪关','苗岭萤谷','云梦竹海','鲛灯海市'];
const patterns=[2,0,1], outlets=[1,2,3];
const findings={
  feather:['云锦带','空中再跳一次，能登上更高的楼台。'],
  hammer:['破岩锤','石壁一击即碎，冲刺也能撞开。'],
  lacquer:['隔火釉','窑火不再烫伤你。'],
  spindle:['一柄旧梭','梭背刻着「第一匹锦，留给教我的人」。'],
  fish:['木游鱼','轮轴里藏着一条会摆尾的玩具鱼。'],
  moon:['绣月样','十七个名字，合在一起才绣成一轮月。'],
  letter:['徒弟的信','师父，河对岸的孩子，也学会做水车了。'],
  seal:['无名匠章','最后一格留着空白，等你带出下一位徒弟。']
};
const ruinControls={left:[32,296,22],right:[119,296,22],up:[76,252,21],down:[76,335,21],
  rise:[603,244,21],dash:[491,324,22],skill:[478,263,23],jump:[542,261,24],strike:[600,310,30]};
const region=(x,y)=>y>=2150?(x<-3700?15:x<0?16:x<3700?17:18):x<-2688?(x<-5056?12:11):x>2832?(x>5200?14:13):y>1260?(x< -1620?10:x<438?8:9):x< -20?(y>948?7:x< -1610?5:6):y>953?1:y<530?(x<1780?2:0):x<1290||x>2250?4:0;
const ruInk=['#73fff1','#ff975c','#ffb4fb','','#88eeff'];
class Expedition {
  constructor(j){
    this.j=j;
    const d=j.data;
    const previous=d.ruins;
    this.d=d.ruins=Object.assign({broken:[],chests:[],seals:[],lit:['home'],valves:[0,0,2],
      open:[],box:540,heat:0,safe:[-2490,816],visited:false,echo:0,awake:false},d.ruins);
    this.d.night=Object.assign({ink:[],pots:[],cuts:[],glow:0,bought:[],style:0,act:0,show:false,dragon:0,pet:false},this.d.night);
    // Existing explorers retain their old landing as a fast travel pin.
    if(previous&&!previous.night&&this.d.safe){
      this.d.night.old=this.d.safe.slice();this.d.safe=[-2490,816];
    }
    if(!this.d.lit.includes('market'))this.d.lit.unshift('market');
    this.tiles=[];this.ladders=[];this.objects=[];this.byId={};this.vents=[];
    this.parts=[];this.rings=[];
    this.niches=[
      ['alcove','spindle',0,208,169],['kilnwall','hammer',276,1008,270],
      ['ash','letter',2638,1008,194],['moonwall','moon',2594,69,238]
    ].map(([wall,prize,x,y,w])=>({wall,prize,x,y,w,veil:this.d.broken.includes(wall)||this.d.chests.includes(prize)?0:1}));this.freeze=0;this.trail=0;
    this.chart=false;this.mark=null;this.markTime=0;this.wisp={x:0,y:0};
    this.ascend=0;this.tick=0;this.ghost=0;this.loot=null;this.shield=0;this.flash=0;this.bloom=0;
    this.build();
    const p=j.p;
    [p.x,p.y]=this.d.safe;
    this.mover=new Climber(p,(type,hero,detail)=>this.event(type,hero,detail));
    this.wisp.x=p.x+47;this.wisp.y=p.y-91;
    this.power={};this.powerUp();
    this.impact=new ImpactFX(this);this.deep=new Depths(this);this.night=new LanternWalk(this);
    this.area=region(p.x,p.y);
    this.ambient={z:this.ambience(),p,data:d,area:j.area};
    this.layers=[];this.layers[this.area]=1;
    this.resetCamera();
    this.syncObjects();
    this.nearest();
  }
  build(){
    const s=this.d;
    let n=0;
    const block=(kind,x,y,w,h,id='b'+(++n))=>{
      const b={kind,x,y,w,h,id,hits:0,dx:0,dy:0};
      this.tiles.push(b);return b;
    };
    const stone=(x,r,y,h=33)=>block('stone',x,y,r-x,h);
    const wood=(x,r,y)=>block('wood',x,y,r-x,14);
    const wall=(x,y,id)=>{if(!s.broken.includes(id))block('wall',x,y-184,64,184,id);};
    const gate=(x,y,id)=>{
      const b=block('gate',x,y-184,50,184,id);
      b.floor=y;b.lift=s.open.includes(id)?184:0;b.h=184-b.lift;b.y=y-184;
      return b;
    };
    const ladder=(x,y,end)=>this.ladders.push({x,y,h:end-y});
    const item=(kind,id,x,y,value=0)=>{
      const o={kind,id,x,y,value,on:false,near:false,type:kind};
      this.objects.push(o);this.byId[id]=o;return o;
    };
    block('edge',-7504,-100,80,2290);block('edge',7568,-100,80,2290);
    block('edge',-7424,-100,14992,100);
    this.hatches=[];
    const hatch=(x,y)=>{
      const b=stone(x-70,x+70,y,y===816?33:44);
      b.hatch=this.hatches.length+1;this.hatches.push(b);
    };
    stone(-2688,-2342,816);hatch(-2272,816);stone(-2202,-1790,816);wood(-1790,-1650,816);stone(-1650,-820,816);
    wood(-820,-722,816);stone(-722,0,816);
    wood(-2688,-2500,647);ladder(-2595,647,816);
    wood(-2688,-2390,300);wood(-2450,-2260,549);wood(-2170,-2030,468);wood(-1940,-1810,371);
    wood(-1760,-1550,470);wood(-1502,-1330,545);ladder(-1460,545,816);
    wood(-1324,-1130,483);wood(-1060,-870,552);wood(-830,-683,469);
    wood(-628,-444,355);wood(-372,-250,430);wood(-190,-22,523);
    wall(-2100,816,'lantern');gate(-959,816,'theatre');stone(-959,-909,553,79);
    item('beacon','market',-2649,647);item('beacon','curtain',-1592,816);
    item('beacon','rain',-468,816);
    stone(-2688,-2342,1192,44);hatch(-2272,1192);
    stone(-2202,-1300,1192,44);hatch(-1230,1192);stone(-1160,0,1192,44);ladder(-1720,816,1192);ladder(-770,816,1192);
    wood(-1600,-1460,1076);wood(-1340,-1190,995);
    stone(-2176,-2074,987,21);wall(-2152,1192,'wellwall');
    wood(-2500,-2360,1097);
    item('beacon','lake',-881,1192);
    if(this.d.night.old){
      const [x,y]=this.d.night.old;
      this.byId.legacy={id:'legacy',x,y};
      if(!this.d.lit.includes('legacy'))this.d.lit.push('legacy');
    }
    // The cliff: a ladder and a breakable seal are both visible before the first input.
    stone(0,810,816);wood(810,934,816);stone(934,1260,816);
    stone(1584,2440,816);wood(2440,2560,816);stone(2560,2832,816);
    wood(0,186,632);ladder(91,632,816);wood(238,375,544);ladder(310,392,544);
    wall(476,816,'veil');stone(646,804,636,26);
    item('chest','feather',703,816);
    item('door','town',716,636);
    item('beacon','home',156,632);
    item('beacon','well',1035,816);
    item('lever','bridge',1187,816);
    this.bridge=block('bridge',1260,816,s.open.includes('bridge')?324:0,18,'span');
    // Upper gallery. A sliding mortise, then three bells linked to the loom.
    stone(0,268,392);wood(268,364,392);stone(364,1438,392);wood(1438,1584,392);
    wall(169,392,'alcove');item('chest','spindle',80,392);
    item('beacon','loft',406,392);
    this.box=block('crate',s.box-22,348,44,44,'cube');
    item('crate','cube',s.box,392);
    item('plate','joint',698,392);
    stone(810,860,0,208);gate(810,392,'joint');
    patterns.forEach((_,i)=>item('gong','gong'+i,946+i*115,392,i));
    stone(1264,1314,0,208);gate(1264,392,'loom');
    item('door','silk',1370,392);
    ladder(1512,392,816);
    // The east lift carries the player to a broken balcony and the moon cache.
    this.lift=block('lift',1616,816,116,18,'lift');
    wood(1790,1910,460);stone(1980,2150,380);wood(2200,2300,300);
    stone(2365,2832,253);wall(2530,253,'moonwall');
    item('chest','fish',2060,380);item('chest','moon',2728,253);
    // Feed the wheel by redirecting the stream. It powers the lift and retracts a portcullis.
    outlets.forEach((_,i)=>item('valve','v'+i,1774+i*131,816,s.valves[i]));
    stone(2142,2192,578,54);gate(2142,816,'mill');
    item('beacon','arch',2251,816);
    item('heart','mask',2376,816);
    item('door','wood',2598,816);
    gate(2668,816,'vault');stone(2668,2718,253,379);
    item('chest','seal',2773,816);
    // A long fall is a route, never an instant death. Both ends have return ladders.
    stone(0,630,1192,44);hatch(700,1192);stone(770,2120,1192,44);hatch(2190,1192);stone(2260,2832,1192,44);
    stone(-2688,-1620,1560,63);
    item('beacon','anvil',-2490,1560);
    stone(-1620,2832,2020,50);
    // Vertical ribs leave channels on alternating sides. Gaps are wide enough for a dashing swimmer.
    this.reefs=[[-1480,-1360,1510,290],[-1150,-780,1630,48],[-869,-770,1236,285],
      [-602,-484,1570,450],[-315,98,1435,46],[-20,312,1785,58],[334,426,1236,350],
      [582,860,1620,58],[988,1114,1490,530],[1320,1615,1720,51],[1690,1770,1236,308],
      [1860,2046,1838,55],[2280,2392,1530,490],[2570,2832,1436,53]]
      .map(([x,x2,y,h])=>stone(x,x2,y,h));
    ladder(870,816,1192);ladder(2500,816,1192);
    wall(546,1192,'kilnwall');stone(496,610,980,28);
    item('chest','hammer',412,1192);
    stone(0,268,1008);item('chest','lacquer',100,1008);
    item('beacon','ember',965,1192);
    for(const [x,off] of [[1090,.1],[1230,1.35],[1400,.4],[1876,1.65],[2006,0]])this.vents.push({x,off,level:0});
    wood(1140,1201,1104);wood(1304,1372,1061);
    item('lever','kiln',1564,1192);
    gate(1710,1192,'kiln');stone(1710,1760,849,159);
    item('door','fire',1818,1192);
    item('beacon','east',2330,1192);
    wall(2574,1192,'ash');item('chest','letter',2740,1192);
    stone(2574,2638,906,102);
    this.wilds=new Wilds(this,{block,stone,wood,wall,gate,ladder,item});
    this.lands=new Lands(this,{block,stone,wood,wall,gate,ladder,item});
  }
  ambience(){return this.area>10?[2,1,3,0,4,2,0,3][this.area-11]:this.area>=8?this.area===10?1:0:this.area===7?4:this.area===6?2:this.area===5?3:this.area;}
  score(){return this.area===5?'title':maps[this.ambience()];}
  hurt(n,x,y){return this.night.hurt(n,x,y);}
  inkWin(id,x,y){this.night.inkWin(id,x,y);}
  dragonWin(){this.night.dragonWin();}
  powerUp(){
    const d=this.d;
    this.power.double=d.chests.includes('feather')||this.j.data.fixed.includes(2);
    this.power.smash=d.chests.includes('hammer');
    this.power.cool=d.chests.includes('lacquer')||this.j.data.fixed.includes(1);
  }
  standable(b,x,y){
    return ['wood','stone','bridge'].includes(b.kind)&&b.w>10&&x>b.x+3&&x<b.x+b.w-3&&Math.abs(y-b.y)<1;
  }
  checkpoint(){
    const {x,y,grounded}=this.j.p;
    if(!grounded||!this.tiles.some(b=>this.standable(b,x,y)))return;
    const cx=Math.round(x),cy=Math.round(y);
    if(this.tiles.some(b=>['crate','wall','gate','stone'].includes(b.kind)&&b.h>0&&b.y<cy&&b.y+b.h>cy-72&&b.x<cx+16&&b.x+b.w>cx-16))return;
    this.d.safe=[cx,cy];
  }
  resetCamera(){
    const j=this.j,p=j.p;
    j.camera=clamp(p.x-(p.x===-2490?198:300),-7424,6928);
    this.top=clamp(p.y-(this.deep.wet()?204:270),0,3660);this.focus=p.y;
    this.wisp.x=p.x+44;this.wisp.y=p.y-92;
    const next=region(p.x,p.y);
    if(next!==this.area){
      this.area=next;this.layers=[];this.layers[next]=1;this.ambient.z=this.ambience();
      sound.scene(this.score());
    }
  }
  warp(id){
    const z=this.wilds.portals.find(a=>'pass'+a.id===id);
    if(z){
      if(!this.d.lit.includes('wild'+z.id)){
        this.wilds.transit(z.ox,z.oy,z.home+' · 走进灯门，前往'+z.name);
        return;
      }
      id='wild'+z.id;
    }
    const j=this.j,p=j.p,o=this.byId[id];
    if(!o||!this.d.lit.includes(id)&&!this.lands.zones.some(z=>z.key===id))return;
    if(!this.d.lit.includes(id)){this.d.lit.push(id);o.on=true;}
    j.role.clear();
    this.night.reset();this.deep.reset();this.wilds.ride=null;this.wilds.weaving=false;this.chart=false;this.mark=null;this.auto=null;j.pending={};
    Object.assign(p,{x:id==='home'?180:id==='market'?-2490:o.x,y:['home','market'].includes(id)?816:o.y,grounded:true,vx:0,vy:0,action:'idle',timer:0,phase:0,drop:0,face:1});
    this.mover=new Climber(p,(type,hero,detail)=>this.event(type,hero,detail));
    this.loot=null;this.parts=[];this.rings=[];j.fx=[];j.tipTime=0;
    this.resetCamera();this.nearest();this.night.focus();j.hp=j.max;this.shield=1;j.save();
    this.ripple(p.x,p.y-40,'#9effff',110);this.flash=.26;sound.play('kite');
  }
  syncObjects(){
    const d=this.d;
    for(const o of this.objects){
      switch(o.kind){
        case 'chest':o.on=d.chests.includes(o.id);break;
        case 'beacon':o.on=d.lit.includes(o.id);break;
        case 'plate':case 'lever':o.on=d.open.includes(o.id);break;
        case 'gong':o.on=d.seals.includes(2)||patterns.slice(0,d.echo).includes(o.value);break;
        case 'valve':o.on=o.value===outlets[Number(o.id.slice(1))];break;
        case 'door':o.on=true;break;
        case 'heart':o.on=d.awake;break;
      }
    }
  }
  ripple(x,y,c,r=68){
    this.rings.push({x,y,c,r,age:0});this.j.burst(x,y,c,12);
  }
  unlock(id){
    if(this.d.open.includes(id))return;
    this.d.open.push(id);
    this.j.shake=4;sound.play('switch');this.syncObjects();
  }
  imprint(i,o){
    const j=this.j,d=this.d;
    if(d.seals.includes(i))return;
    d.seals.push(i);
    this.unlock(['mill','kiln','loom'][i]);
    if(!j.data.items.includes(i))j.data.items.push(i);
    this.ripple(o.x,o.y-50,ruInk[i],165);this.bloom=1.3;
    this.flash=.2;sound.play('win');
    j.toast(['水轮复转，升降台启动','火候正好，窑火平息','锦纹接上，织楼侧门开启'][i]+' · 带'+goods[i]+'回'+places[i],4);
    if(d.seals.length===3){this.mark=this.byId.mask;this.markTime=12;}
  }
  event(type,p,detail){
    const j=this.j;
    this.night?.motion(type);
    switch(type){
      case 'strike':case 'skill':this.attack(p,type==='skill');break;
      case 'dash':sound.play('dash');break;
      case 'climb':case 'grab':sound.play('wood');break;
      case 'double':this.ripple(p.x,p.y,'#ffaef2',45);sound.play('weave');break;
      case 'walljump':case 'vault':sound.play('dash');j.burst(p.x,p.y-24,'#a0eefd',5);break;
      case 'land':if(detail<180)break;
      case 'jump':j.burst(p.x,p.y-4,'#accaca',4);break;
    }
  }
  attack(p,skill){
    const j=this.j;
    this.impact.swing(p);
    let struck=this.night.hit(p,skill);
    if(this.wilds.active()){
      if(this.wilds.attack(p,skill))struck=true;
    }else if(this.lands.attack(p,skill)||this.deep.attack(p))struck=true;
    for(const b of this.tiles){
      if(b.kind!=='wall'||b.gone||p.y<b.y||p.y-63>b.y+b.h)continue;
      const x=clamp(p.x,b.x,b.x+b.w);
      if((x-p.x)*p.face<0||Math.abs(x-p.x)>(skill?110:82))continue;
      this.smash(b,x,p.y-43);struck=true;
    }
    const o=this.near;
    if(!struck&&o?.kind==='gong'&&!o.on){this.use(o);struck=true;}
    if(!struck)sound.play('dash');
  }
  smash(b,x,y){
    if(b.gone)return;
    b.hits+=this.power.smash?3:1;
    const j=this.j,broken=b.hits>=3;
    j.shake=broken?8:3.8;this.freeze=broken?.064:.035;
    this.flash=broken?.13:.05;
    this.ripple(x,y,'#ffca61');sound.play(broken?'heavy':'hit');
    for(let i=0;i<(broken?43:8);i++){
      this.parts.push({x:broken?b.x+Math.random()*b.w:x,y:broken?b.y+Math.random()*b.h:y,
        vx:Math.random()*345-172,vy:-80-220*Math.random(),life:.4+Math.random()*.6,
        size:Math.floor(3+Math.random()*8),color:['#263052','#583b38','#e28437','#fff1a1'][i%4]});
    }
    if(!broken)return;
    b.gone=true;this.d.broken.push(b.id);j.kite.learn('wall');
    if(this.auto?.object===b)this.auto=null;
    j.toast(({lantern:'墨线断了！前面有人在收拾戏箱。',wellwall:'石缝深处有一枚金色的影偶。',veil:'墙后传来一阵织梭声',alcove:'织娘把梭子藏在了这里',kilnwall:'凿石声从废窑深处传来',moonwall:'月光从锦样的针脚里透了出来',ash:'灰里藏着一封信'})[b.id],2.3);
    j.save();
  }
  nearest(){
    const p=this.j.p;
    this.near=null;this.closeWall=null;this.closeLadder=null;
    let best=66;
    for(const o of this.objects){
      o.near=false;
      if(o.kind==='plate'||o.kind==='crate'||o.kind==='beacon'&&o.on)continue;
      const r=Math.hypot(o.x-p.x,(o.y-p.y)*1.33);
      if(r<best){this.near=o;best=r;}
    }
    if(this.near)this.near.near=true;
    for(const b of this.tiles)if(b.kind==='wall'&&!b.gone&&p.y>b.y+8&&p.y<=b.y+b.h+60&&Math.abs(p.x-b.x-b.w/2)<114)this.closeWall=b;
    for(const l of this.ladders)if(Math.abs(p.x-l.x)<35&&p.y<=l.y+l.h+5&&p.y>=l.y-5)this.closeLadder=l;
  }
  use(o=this.near){
    const j=this.j,d=this.d;
    if(this.wilds.use())return;
    if(!o){
      if(this.deep.fallUntil>this.tick)return;
      if(!this.wilds.active()&&(this.lands.use()||!this.lands.side()&&this.deep.use()||this.night.use()))return;
      if(this.closeWall){j.p.face=Math.sign(this.closeWall.x+32-j.p.x);j.press('strike');}
      else if(this.closeLadder)this.auto={object:this.closeLadder,down:j.p.y<=this.closeLadder.y+10};
      else this.hint();
      return;
    }
    switch(o.kind){
      case 'door':
        this.exit=({town:TOWN,wood:0,fire:1,silk:2})[o.id];return;
      case 'chest':{
        const [name,line]=findings[o.id];
        const apprentice=heirlooms.indexOf(o.id);
        const taught=j.data.taught.map(i=>apprentices[i]).join('、');
        if(!o.on){
          d.chests.push(o.id);this.loot={id:o.id,x:o.x,y:o.y,time:this.tick};this.powerUp();this.ripple(o.x,o.y-23,'#ffdb7e',103);
          j.hp=j.max;sound.play('pick');this.bloom=.75;
        }
        const caption=apprentice>=0?'  · 可带给'+apprentices[apprentice]:'';
        j.toast(o.id==='seal'&&taught?'匠章背面，刻上了'+taught+'的名字。':name+' · '+line+caption,4.3);break;
      }
      case 'valve':{
        if(d.seals.includes(0)){j.toast('水流已经接通。西边的升降台通往高阁。');return;}
        const i=Number(o.id.slice(1));
        o.value=d.valves[i]=(o.value+1)%4;sound.play('wood');
        if(o.value===outlets[i]){this.ripple(o.x,o.y-32,ruInk[0],43);sound.play('splash');}
        if(d.valves.every((v,k)=>v===outlets[k]))this.imprint(0,o);
        break;
      }
      case 'lever':{
        if(o.on){j.toast(o.id==='bridge'?'木桥已架好，桥上的梯子通往织楼':'炉温已经稳定，往东去找陶师傅。');return;}
        if(o.id==='bridge'){this.unlock('bridge');j.toast('木桥伸向对岸，顺着长梯可以爬上织楼。');}
        else if(Math.abs(this.needle()-.5)<(d.heat?.145:.205)){
          d.heat++;sound.play('fire');this.ripple(o.x,o.y-37,'#ffac57');
          if(d.heat>=2)this.imprint(1,o);
          else j.toast('第一火稳了 · 再等指针回到金色',1.6);
        }else{j.toast('盯住火候，白针进金色时再压一次',1.5);sound.play('fail');}
        break;
      }
      case 'gong':{
        if(d.seals.includes(2)){j.toast('织楼已开门。锦样里藏着一轮月。');return;}
        if(o.value===patterns[d.echo])d.echo++;
        else {d.echo=Number(o.value===patterns[0]);j.toast('锦纹断了 · 照上方纹样从左到右重敲',1.75);}
        this.ripple(o.x,o.y-42,['#65ffed','#ff9f54','#ffbaff'][o.value]);
        sound.play('bell');
        if(d.echo===3)this.imprint(2,o);
        break;
      }
      case 'heart':{
        if(d.seals.length<3){
          j.toast('狐面还缺'+['水轮','窑火','织锦'].filter((_,i)=>!d.seals.includes(i)).join('、')+'匠印。纸鸢会为你指路。',3.2);
          this.hint(true);return;
        }
        if(!d.awake){
          d.awake=true;this.unlock('vault');this.ripple(o.x,o.y-59,'#ffe087',240);
          this.flash=.45;this.bloom=3;sound.play('win');
          j.toast('狐面睁眼了。东边库门后，留着给下一代的匠章。',5);
        }else {this.exit=TOWN;return;}
        break;
      }
    }
    j.kite.learn(o.kind);this.syncObjects();this.nearest();j.save();
  }
  needle(){return .5+.48*Math.sin(this.tick*3.45);}
  hint(sealsOnly=false){
    const j=this.j,d=this.d,p=j.p;
    if(!sealsOnly&&(this.wilds.guide()||this.lands.guide()||this.night.guide()))return;
    const list=[];
    const add=(o,priority)=>{
      if(!o||o===this.mark&&this.markTime>0&&!sealsOnly)return;
      list.push([o,priority-Math.abs(o.y-p.y)*.002-Math.abs(o.x-p.x)*.00075]);
    };
    if(!d.seals.includes(0))add(outlets.map((_,i)=>this.byId['v'+i]).find(o=>!o.on),4);
    if(!d.seals.includes(1))add(this.byId.kiln,4);
    if(!d.seals.includes(2))add(d.open.includes('joint')?this.byId['gong'+patterns[d.echo]]:this.byId.cube,4);
    if(!sealsOnly){
      if(!d.awake&&d.seals.length===3)add(this.byId.mask,9);
      for(const o of this.objects)if(o.kind==='chest'&&!o.on)add(o,3.2);
      for(const b of this.tiles)if(b.kind==='wall'&&b.y<2150&&!b.gone){b.type='wall';add(b,4.1);}
      if(!d.open.includes('bridge'))add(this.byId.bridge,3.7);
    }
    const goal=j.kite.choose(list,p.x)||this.byId.town;
    this.mark=goal;this.markTime=12;
    const name=({chest:'有只旧匣',wall:'石壁在发光',lever:goal.id==='kiln'?'压风箱稳住窑火':'拉杆能架桥',valve:'让水口对准箭头',gong:'按纹样敲锣',crate:'推木榫入卯',heart:'唤醒狐面',door:'回镇把手艺传下去'})[goal.kind];
    const place=ruinsNames[region(goal.x,goal.y+(goal.h||0))];
    if(!sealsOnly)j.toast('纸鸢 · '+place+'，'+name,2.45);
    sound.play('kite');
  }
  direction(x,y){
    const a=x-76,b=y-296;
    return Math.abs(b)>Math.abs(a)?b<0?'up':'down':a<0?'left':'right';
  }
  tap(x,y,mobile){
    const p=this.j.p;
    if(this.chart){
      for(const [id,a,b] of this.pins||[]){
        if((this.lands.zones.some(z=>z.key===id)?Math.abs(x-a)<18&&Math.abs(y-b)<34:b===313?Math.abs(x-a)<43&&Math.abs(y-b)<15:Math.hypot(x-a,y-b)<13)){this.warp(id);return;}
      }
      this.chart=false;return;
    }
    if(mobile){
      for(const [key,[cx,cy,r]] of Object.entries(ruinControls))if(Math.hypot(x-cx,y-cy)<r+7)return key;
      if(x<148&&y>234)return this.direction(x,y);
    }
    if(this.deep.fallUntil>this.tick&&y>283&&y<329&&x>169&&x<460)return;
    if(y>283&&y<329&&x>169&&x<460&&(this.near||this.closeWall||this.closeLadder||this.wilds.caption(mobile)||this.lands.caption(mobile)||this.deep.caption(mobile)||this.night.caption(mobile))){this.use();return;}
    const wx=x+this.j.camera,wy=y+this.top;
    if(this.wilds.tap(wx,wy)||!this.wilds.active()&&(this.lands.tap(wx,wy)||!this.lands.side()&&this.deep.tap(wx,wy))||this.night.tap(wx,wy))return;
    if(Math.abs(wx-2376)<48&&Math.abs(wy-(764-this.ascend*82))<52){
      if(this.near===this.byId.mask)this.use();else this.auto={object:this.byId.mask};
      return;
    }
    if(wx>=465&&wx<776&&wy>332&&wy<=400&&Math.abs(p.y-392)<28&&p.x<this.d.box){
      this.auto={object:{x:765,kind:'point'}};return;
    }
    for(const l of this.ladders)if(Math.abs(l.x-wx)<24&&wy>=l.y-7&&wy<=l.y+l.h+5){
      this.auto={object:l,down:p.y<=l.y+10||p.action==='climb'&&wy>p.y};return;
    }
    for(const o of this.objects){
      if(o.kind==='beacon'||o.kind==='crate'||o.kind==='plate')continue;
      if(Math.abs(o.x-wx)<39&&wy>o.y-95&&wy<o.y+7){
        if(o===this.near)this.use(o);else this.auto={object:o};
        return;
      }
    }
    const b=this.tiles.find(b=>b.kind==='wall'&&wx>=b.x-5&&wx<=b.x+b.w+5&&wy>b.y-15&&wy<b.y+b.h+6);
    if(b){this.auto={object:b};return;}
    if(y<49)return;
    this.auto={object:{x:wx,kind:'point'}};
    if(wy<p.y-66&&!(p.y===632&&p.x<142&&wx>218))this.j.press('jump');
  }
  steer(i,dt){
    const a=this.auto,j=this.j,p=j.p;
    if(!a){
      if(!this.d.lion&&!i.x&&!i.jump&&(i.hit||j.pending.strike)&&p.grounded&&p.y===816&&p.x< -2403&&p.x>=-2504){
        if(!p.timer&&!p.dash&&p.x< -2450){p.face=1;j.press('dash');}
        return {...i,x:1,hit:true};
      }
      return i;
    }
    a.age=(a.age||0)+dt;
    if(i.x||i.up||i.down||i.hit||i.jump||i.dash||a.age>5.5){this.auto=null;return i;}
    const o=a.object,b=o.kind==='wall',dx=o.x+(b?32:0)-p.x;
    if(p.grounded&&p.y===632&&p.x>=142&&p.x<196&&o.x>=240&&o.x<=380)j.press('jump');
    if(p.grounded&&p.y===392&&this.d.open.includes('joint')&&Math.abs(this.d.box-p.x)<70&&(this.d.box-p.x)*dx>0)j.press('jump');
    if(a.night)return this.night.steer(a,i);
    if(!o.kind){
      if(Math.abs(dx)>12&&p.action!=='climb')return {...i,x:Math.sign(dx)};
      if(a.down?p.y>=o.y+o.h-1:p.y<=o.y+1){this.auto=null;return i;}
      return {...i,up:!a.down,down:a.down,jump:!a.down};
    }
    if(b&&this.closeWall===o){p.face=Math.sign(dx)||1;return {...i,hit:true};}
    if(o===this.near){this.auto=null;this.use(o);return i;}
    if(Math.abs(dx)>8)return {...i,x:Math.sign(dx)};
    this.auto=null;return i;
  }
  mechanics(dt,i){
    const {d,j,box,bridge,lift}=this,p=j.p;
    const side=Math.sign(d.box-p.x);
    if(!d.open.includes('joint')&&i.x===side&&Math.abs(p.x-d.box)<=40&&p.y>350&&p.y<=392&&p.grounded){
      d.box=clamp(d.box+side*102*dt,468,698);
      if(d.box>=693){
        d.box=698;this.unlock('joint');this.ripple(d.box,380,'#ffe796');
        j.toast('榫入卯，闸门升起。前面三口锣上刻着锦纹。',3);j.save();
      }
    }
    this.byId.cube.x=d.box;box.x=d.box-22;
    for(const b of this.tiles)if(b.kind==='gate'&&b.h&&d.open.includes(b.id)){
      b.lift=Math.min(184,b.lift+dt*166);
      b.h=184-b.lift;
    }
    if(d.open.includes('bridge'))bridge.w=Math.min(324,bridge.w+dt*255);
    const y=lift.y;
    if(d.seals.includes(0)){
      this.travelTime=(this.travelTime||0)+dt;
      lift.y=816-432*clamp((1-Math.cos(this.travelTime*1.04))*.65-.125,0,1);
    }
    lift.dy=lift.y-y;
    this.tiles=this.tiles.filter(b=>!b.gone);
    // Keep the first chamber hidden until the seal is broken or climbed over.
    if(p.x>545||d.broken.includes('veil'))this.ghost=Math.min(1,this.ghost+dt*2.8);
    for(const a of this.niches){
      if(!a.veil)continue;
      if(a.veil<1||d.broken.includes(a.wall)||p.x>a.x&&p.x<a.x+a.w&&p.y>a.y&&p.y<=a.y+190){
        a.veil=Math.max(0,a.veil-dt*1.8);
      }
    }
    for(const v of this.vents){
      const phase=(this.tick+v.off)%3.1;
      v.level=d.seals.includes(1)?0:clamp(Math.min((phase-.99)*7,(2.32-phase)*5),0,1);
      v.warning=phase>.38&&phase<1.04&&!d.seals.includes(1);
      if(p.y<1210&&v.level>.45&&Math.abs(p.x-v.x)<26&&p.y>=1192-v.level*58&&!this.power.cool&&!p.inv&&!this.shield){
        p.vy=-310;p.grounded=false;p.inv=.88;this.shield=1.25;
        j.shake=4;j.hp=Math.max(0,j.hp-22);sound.play('hurt');
        j.toast('看地缝的火星，趁火退下或冲刺穿过。',2);
        if(!j.hp){this.warp(d.lit.at(-1));j.toast('宫灯护住了你，刚才的发现都还在。',3);}
      }
    }
  }
  step(dt,input){
    const j=this.j,p=j.p,d=this.d;
    if(this.chart)return;
    if(!d.visited)d.visited=true;
    if(j.data.prologue?.intro===1&&j.time>4.25&&!j.tipTime&&this.area===5&&p.x<-2310){
      j.data.prologue.intro=2;
      j.toast('← 石门通苗岭　·　向右救阿绒　·　打开四海召集同门',4.6);
    }
    this.tick+=dt;
    this.ascend=nudge(this.ascend,Math.abs(p.x-2376)<94&&Math.abs(p.y-816)<130?1:0,dt*3.4);
    for(const k of ['markTime','trail','bloom','flash','shield','freeze'])this[k]=Math.max(0,this[k]-dt);
    if(!this.markTime)this.mark=null;
    const i=this.steer(input,dt);
    this.impact.step(dt);
    this.mechanics(dt,i);
    // 骑乘、编桥和水下游动需要独占本帧的移动输入。
    const busy=this.freeze||this.wilds.step(dt,i)||(!this.wilds.active()&&
      (this.lands.step(dt,i)||!this.lands.side()&&this.deep.step(dt,i)));
    if(!busy&&!this.night.reel(dt,i)){
      this.night.face(i);
      if(!i.x&&this.closeWall&&(i.hit||j.pending.strike))p.face=Math.sign(this.closeWall.x+32-p.x)||1;
      this.power.weapon=j.role.weapon;this.power.wings=!!this.deep.d.wings;
      this.mover.update(dt,i,j.pending,this.tiles.filter(b=>b.w>0&&b.h>0),this.ladders,this.power);
    }
    this.night.step(dt,i);
    if(p.action==='dash'&&!this.trail){
      this.trail=.028;j.effect('trail',p.x,p.y,.145,{face:p.face});
    }
    if(p.y>4040)this.warp('home');
    this.nearest();
    if(this.closeWall&&this.power.smash&&p.action==='dash')this.smash(this.closeWall,p.x,p.y-32);
    for(const o of this.objects)if(o.kind==='beacon'&&!o.on&&Math.abs(o.x-p.x)<40&&Math.abs(o.y-p.y)<55){
      if(j.data.prologue?.lantern&&j.data.prologue.spent){
        j.data.prologue.spent=false;j.toast('新灯照亮了师父的鱼灯。它又能替你挡下一次重伤。',3);
      }
      d.lit.push(o.id);o.on=true;j.hp=j.max;this.ripple(o.x,o.y-46,'#ffdb8d');
      sound.play('pick');j.save();
    }
    if(this.mark&&(this.near===this.mark||this.mark.gone||this.mark.on&&this.mark.kind!=='door'))this.mark=null;
    for(const f of this.parts){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=785*dt;f.life-=dt;}
    this.parts=this.parts.filter(f=>f.life>0);
    this.rings=this.rings.filter(f=>(f.age+=dt)<.45);
    const next=region(p.x,p.y);
    if(next!==this.area){
      this.area=next;this.ambient.z=this.ambience();
      sound.scene(this.score());
    }
    for(const n of [0,1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18])this.layers[n]=nudge(this.layers[n]||0,Number(n===this.area),dt*1.85);
    const aiming=!!this.mark&&this.markTime>0;
    const w=this.wisp,target=(!this.wilds.active()&&this.deep.steer())||this.mark;
    const dx=aiming?target.x-p.x:(this.near?80:44)*p.face,dy=aiming?target.y-p.y:-8;
    const ratio=aiming?Math.min(1,114/Math.max(1,Math.hypot(dx,dy))):1;
    w.x+=(p.x+dx*ratio-w.x)*(1-Math.exp(-5*dt));
    w.y+=(p.y-(this.deep.wet()?36:90)+dy*ratio-w.y)*(1-Math.exp(-5*dt));
    // Decouple the lens from brief jumps but keep tall climbs and long falls in view.
    const wet=this.deep.wet();
    const track=wet||p.grounded||p.action==='climb'||p.action==='hang';
    const height=(track||this.night.line)?p.y:clamp(this.focus,p.y-12,p.y+80);
    this.focus+=(height-this.focus)*(1-Math.exp(-(track?10:15)*dt));
    const boss=this.night.boss;
    const left=boss.active?clamp(p.x-320+clamp((boss.x-p.x)*.64,-134,134),-885,-125):
      clamp(p.x-300+clamp(p.vx*.22,-48,48)+102*clamp(1-Math.abs(p.x+2490)/176,0,1),-7424,6928);
    j.camera+=(left-j.camera)*(1-Math.exp(-7.9*dt));
    const lead=p.vy>155?clamp(p.vy*.14,0,68):0;
    const top=clamp(this.focus-(wet?205:270)+(wet?clamp(p.vy*.15,-43,43):lead),0,3660);
    this.top=clamp(this.top+(top-this.top)*(1-Math.exp(-10.5*dt)),p.y-309,p.y-114);
    this.top=clamp(this.wilds.ride?p.y-173:this.top,0,3660);
  }
  draw(...args){drawCavern(this,...args);}
}
