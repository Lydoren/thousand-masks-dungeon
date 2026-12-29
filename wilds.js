'use strict';
// 四境共用一层山路。梯井通往旧河床，最高处还能横越两境的分水岭。
class Wilds {
  constructor(r,{stone,wood,block,ladder,item}){
    this.r=r;
    this.d=r.d.wilds=Object.assign({done:[],seen:[],taught:[],fires:[],notes:0,resin:[],lights:[],
      pages:[],cracks:[],traced:{}},r.d.wilds);
    this.portals=[
      {id:15,name:'北境雪关',home:'鸣沙画窟',ox:-5610,oy:816,x:-5340,y:3050,color:'#91eaff',
        actor:'燕叔',title:'雪夜鸣镝',ask:'雪埋了山口。上左右两座箭楼，把火箭射进风里的火笼。',story:'那天我爹也在山里。隔着大雪，他看见了咱们这两点火光。'},
      {id:16,name:'苗岭萤谷',home:'悬灯街',ox:-2640,oy:816,x:-2450,y:3050,color:'#c0ff8c',
        actor:'阿禾',title:'芦笙唤萤',ask:'妹妹在山里迷路了。往右走，照银饰上的花纹吹响三架芦笙。',story:'那首曲子少了最后一声。每次吹到这儿，妹妹总要抢着接上。'},
      {id:17,name:'云梦竹海',home:'照影崖',ox:336,oy:816,x:860,y:3050,color:'#6cffe1',
        actor:'篾婆',title:'经纬渡人',ask:'东头的桥冲没了。取三捆青篾，去断桥边找我的编架。',story:'十年前我编了一只背篓。陆九川背着它来回游，一趟驮一个娃。'},
      {id:18,name:'鲛灯海市',home:'东海船坞',ox:5630,oy:816,x:5160,y:3050,color:'#ffb085',
        actor:'小满',title:'千灯归港',ask:'阿爹的船还没回。右边码头有条大鱼灯，骑上去，带三盏小灯回家。',story:'阿爹进港时还提着一笼纸鱼。他说，怕你们找不到回家的路。'}
    ];
    this.things=[];this.lifts=[];this.spawns=[];
    const add=(kind,x,y,n=0,id=this.id(x))=>{
      const o={kind,type:kind,x,y,n,id,z:this.portals[id-15]};
      if(kind==='arch'&&n&&id===16)o.narrow=true;
      this.things.push(o);return o;
    };
    for(const z of this.portals){
      const {x,y,id}=z;
      z.door=add('arch',x,y,0,id);
      add('arch',z.ox,z.oy,1,id);
      item('beacon','wild'+id,x+128,y);
      z.npc=add('keeper',x-158,y);
    }
    const floor=(y,ranges,h=36)=>ranges.forEach(([a,b])=>stone(a,b,y,h));
    const decks=(...rows)=>rows.forEach(([a,b,y])=>wood(a,b,y));
    const ladders=(...rows)=>rows.forEach(t=>ladder(...t));
    const well=(x,width=136)=>{wood(x-width/2,x+width/2,3050);ladder(x,3050,3740);};
    const lift=(x,bottom,top,period,width=128)=>{
      const b=block('lift',x-width/2,bottom,width,16);
      this.lifts.push({b,bottom,top,period});
    };
    const patrol=(kind,left,right,y,elite=false)=>this.spawns.push({kind,x:Math.round((left+right)/2),left,right,y,elite});
    block('edge',-7504,2150,80,1770);block('edge',7568,2150,80,1770);
    block('edge',-7424,2080,14992,78);
    for(let x=-7424;x<7568;x+=624)stone(x,Math.min(x+624,7568),3740,100);
    // 北境。两塔相背，山道被积雪截断，峡谷间的吊篮也能从河床回到关上。
    floor(3050,[[-7424,-6978],[-6842,-6230],[-6230,-5600],[-5600,-5108],[-4972,-4550],[-4550,-3954],[-3816,-3700]]);
    well(-6910);well(-5040);lift(-3885,3680,2710,7,122);
    decks([-7424,-6690,2770],[-6580,-5990,2680],[-5980,-5720,2780],[-5680,-5500,2870],
      [-5520,-5400,2960],[-6700,-6450,2490],[-6410,-6120,2400],
      [-4850,-4690,2770],[-4790,-4030,2580],[-4000,-3550,2670],
      [-4620,-4410,2380],[-4370,-4160,2460],
      [-7350,-6960,3420],[-6950,-6540,3330],[-6320,-6100,3440],[-5300,-4750,3400],[-4680,-4250,3310]);
    ladders([-7150,2770,3050],[-6070,2680,3050],[-6490,2490,2680],[-4700,2580,3050],[-4490,2380,2580],
      [-6720,3330,3740],[-4350,3310,3740]);
    this.bows=[add('bow',-6290,2680,0),add('bow',-4350,2580,1)];
    for(const o of this.bows){o.dir=o.n?1:-1;o.target=o.x+o.dir*221;}
    this.breezes=[add('wind',-5790,3050),add('wind',-4140,3050)];
    patrol('archer',-6740,-6350,3050);patrol('puppet',-4530,-4040,3050);
    patrol('umbrella',-7360,-6790,2770);patrol('apsara',-6260,-5480,3740,true);
    // 萤谷。从寨门右行就能看见笙管，萤火沿着层层田埂向上流动。
    floor(3050,[[-3700,-3348],[-3212,-2840],[-2840,-2240],[-2240,-1540],[-1540,-1128],[-992,-504],[-504,0]]);
    well(-3280);well(-1060);
    decks([-3550,-3060,2670],[-3050,-2860,2760],[-2920,-2740,2850],[-2770,-2640,2940],
      [-3400,-2910,2450],[-2770,-2460,2540],[-2490,-2060,2630],
      [-1770,-1510,2790],[-1450,-1220,2710],[-1220,-1030,2620],[-1060,-860,2530],
      [-890,-400,2440],[-375,-130,2530],[-115,220,2620],
      [-3580,-3240,3330],[-3000,-2430,3430],[-2330,-2020,3350],[-1710,-1050,3460],[-920,-510,3540]);
    ladders([-3210,2450,2670],[-2110,2630,3050],[-1560,2790,3050],[-300,2530,3050],
      [-2880,3430,3740],[-1610,3460,3740]);
    this.song=[2,0,1,2];this.syllables=['鸟','鹿','泉'];
    this.pipes=this.syllables.map((v,k)=>add('pipe',-2050+151*k,3050,k));
    this.child=add('child',-740,2440);
    this.flowers=[add('spring',-1350,3050),add('spring',-2750,3050)];
    patrol('reed',-3650,-3390,3050);patrol('opera',-2960,-2630,3430);
    patrol('puppet',-2240,-1760,3740,true);patrol('fish',-955,-480,3050);
    patrol('crow',-3360,-2960,2450);
    // 云梦。原桥已断，跌落后可进竹窖，亦可在另一侧攀绳而出。
    floor(3050,[[0,402],[538,1120],[1120,1650],[1650,2180],[2180,2422],[2558,2900],[3480,3700]]);
    well(470);well(2490);
    decks([220,680,2620],[600,930,2720],[990,1250,2820],[1140,1360,2910],[1260,1440,2970],
      [1480,2140,2670],[2140,2380,2580],[2380,2680,2490],[2480,3110,2400],[3160,3460,2490],
      [3480,3840,2580],[1540,1980,3450],[2180,2800,3370],[2800,3010,3460],[3030,3450,3550],
      [3300,3650,3280],[200,740,3420],[760,1150,3510]);
    ladders([355,2620,3050],[1610,2670,3050],[3560,2580,3740],[1780,3450,3740]);
    this.bamboo=[add('bamboo',1390,3050,0),add('bamboo',1950,2670,1),add('bamboo',2650,3370,2)];
    this.loom=add('loom',2810,3050);
    this.span=block('bridge',2900,3050,this.done(17)?580:(this.d.woven||0)*145,17,'bambooSpan');
    patrol('puppet',60,338,3050);patrol('bamboo',1750,2250,3050);
    patrol('crow',2550,2990,2400,true);patrol('opera',780,1430,3740);
    patrol('tide',2740,3310,3740,true);
    // 鲛灯。上层船桅之间有整片可以骑灯鱼游走的天空。
    floor(3050,[[3700,3960],[3960,4222],[4358,4890],[4890,5570],[5570,6000],[6000,6212],[6348,6870],[6870,7568]]);
    well(4290);well(6280);
    decks([3850,4250,2670],[4230,4480,2580],[4520,5030,2490],[5050,5230,2580],
      [7160,7568,2690],[7250,7460,2470],[3880,4540,3400],[4590,4890,3490],
      [5480,5930,3420],[6020,6380,3330],[6580,6830,3430],[6880,7280,3340]);
    ladders([4140,2670,3050],[4650,2490,3050],[7370,2470,3050],[5770,3420,3740],[6980,3340,3740]);
    lift(5340,2970,2600,5);lift(6510,3650,3280,4.2,120);
    this.quays=[add('boat',5490,3050,0),add('boat',7070,3050,1)];
    this.fish=[add('fish',5850,2730,0),add('fish',6260,2430,1),add('fish',6750,2780,2)];
    patrol('fish',3760,4080,3050);patrol('shark',4530,4850,3050,true);
    patrol('apsara',4640,4970,2490);patrol('crow',7220,7490,2690);
    patrol('fish',4010,4430,3400);patrol('tide',5600,6000,3740,true);
    // 最旧的一条驿道。两头连到对岸的墙内，每一侧都能从背面凿开。
    this.passages=[[-7310,-7130],[-285, -470],[125,285],[7450,7260]].map(([x,c],n)=>{
      const door=add('tunnel',x,3740,n),seal=add('crack',c,3740,n);
      if(!this.d.cracks.includes(n))seal.tile=block('stone',c-24,3548,48,192);
      stone(c-54,c+54,3526,22);
      return door;
    });
    this.letters=[[-6240,2400,'鹿皮扳指','燕叔在里面刻了一行歪字，爹，今天轮到我守山。'],
      [-2640,2540,'一只银铃','铃舌被绳缠住了。阿禾说，走夜路，别吵醒背上的妹妹。'],
      [3020,2400,'小背篓','篓底一共十二道刻痕。篾婆说，她每接过一个孩子就添一道。'],
      [7350,2470,'褪色鱼灯','鱼腹里有张字条。陆师父，你叫我放灯，我放了整整十年。']]
      .map(([x,y,title,text],n)=>Object.assign(add('letter',x,y,n),{title,text}));
  }
  id(x){return x< -3700?15:x<0?16:x<3700?17:18;}
  active(){return this.r.j.p.y>=2150;}
  done(id){return this.d.done.includes(id);}
  zone(){return this.portals[this.id(this.r.j.p.x)-15];}
  present(o){
    const d=this.d;
    switch(o.kind){
      case 'bamboo':return !d.resin.includes(o.n);
      case 'letter':return !d.pages.includes(o.n);
      case 'crack':return o.tile&&!o.tile.gone;
      case 'fish':return !d.lights.includes(o.n);
      case 'wind':return this.done(15);
      case 'spring':return d.notes===4;
      case 'child':return !this.done(16);
      default:return true;
    }
  }
  action(){
    if(this.ride)return this.ride;
    const {p}=this.r.j;
    return this.things.find(o=>Math.abs(o.x-p.x)<(o.narrow?36:o.kind==='crack'?96:62)&&Math.abs(p.y-o.y)<43&&o.kind!=='fish'&&this.present(o));
  }
  transit(x,y,tip){
    const r=this.r,j=r.j,p=j.p;
    this.ride=this.flyTo=this.shot=null;this.weaving=false;
    r.chart=false;r.auto=r.mark=null;r.markTime=0;
    r.night.reset();r.deep.reset();j.role.clear();j.pending={};j.fx=[];
    r.parts=[];r.rings=[];r.loot=null;r.shield=1.2;
    Object.assign(p,{x,y,grounded:true,face:1,inv:.35});
    r.mover=new Climber(p,(type,hero,detail)=>r.event(type,hero,detail));
    r.resetCamera();r.nearest();r.night.focus();r.checkpoint();
    r.flash=.19;r.ripple(x,y-48,'#fff2b0',118);sound.play('kite');
    j.toast(tip,3.9);j.save();
  }
  win(o,text){
    const r=this.r,j=r.j;
    if(this.done(o.id))return;
    this.d.done.push(o.id);r.mark=null;r.night.confetti=2.2;r.flash=.15;
    r.ripple(o.x,o.y-55,o.z.color,175);j.role.earn(96,o.z.title);
    j.hp=j.max;j.toast(text,5);sound.play('win');j.save();
  }
  highlight(o,text){
    const r=this.r;
    r.mark=o;r.markTime=17;r.j.toast(text,3.8);sound.play('kite');
    return true;
  }
  target(){
    const d=this.d,p=this.r.j.p,z=this.zone();
    if(this.done(z.id)){
      const o=this.letters[z.id-15];
      if(this.present(o))return o;
      if(!d.taught.includes(z.id))return z.npc;
      const crack=this.things.find(a=>a.kind==='crack'&&a.id===z.id&&this.present(a));
      return crack||z.door;
    }
    switch(z.id){
      case 15:return this.bows.filter(o=>!d.fires.includes(o.n)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
      case 16:return this.pipes[this.song[d.notes]]||this.child;
      case 17:return this.bamboo.find(o=>this.present(o))||this.loom;
      case 18:return this.ride?this.fish.find(o=>this.present(o)):this.quays[Number(p.x>6280)];
    }
  }
  guide(){
    if(!this.active())return false;
    const o=this.target();if(!o)return false;
    let line;
    switch(o.kind){
      case 'bow':line=o.n?'右塔绳梯在东边断崖西侧，沿梯爬到最高的箭台。':'沿山路向西，爬上第一架高梯，至左塔拉弓。';break;
      case 'pipe':line='银饰上的顺序是「泉、鸟、鹿、泉」。下一声吹「'+this.syllables[o.n]+'」。';break;
      case 'child':line='踩亮谷中的萤花，顺着光点跳上山，接阿禾的妹妹回家。';break;
      case 'bamboo':line=['沿山道向右，斩断缠金线的竹子。','上山道中央的竹梯，往右找第二捆。','沿断桥前的井梯下去，半道向右跳进竹窖。'][o.n];break;
      case 'loom':line='三捆篾已齐。去断桥边，上编架，照编纹挑压。';break;
      case 'boat':case 'fish':line='登上大鱼灯。用方向键或触屏摇杆飞过三盏小灯。';break;
      case 'letter':line='还有一件「'+o.title+'」留在高处。找到它再回去见'+o.z.actor+'。';break;
      case 'keeper':line='把「'+this.letters[o.id-15].title+'」交给'+o.z.actor+'，听完那一夜的故事。';break;
      case 'crack':line='井底的金色裂缝后头，就是跨越两地的秘密驿道。';break;
      default:line='此地的故事已讲完。沿山路去下一境，也能由此回到'+o.z.home+'。';
    }
    return this.highlight(o,'纸鸢 · '+line);
  }
  aim(o){return Math.sin(this.r.tick*(o.n?2.9:2.15)+o.n);}
  fire(o){
    const r=this.r,j=r.j;
    if(this.d.fires.includes(o.n)){this.guide();return;}
    if(this.shot)return;
    const a=this.aim(o);j.p.face=o.dir;
    this.shot={o,a,start:r.tick};sound.play('dash');
  }
  arrow(){
    const {o,a}=this.shot,r=this.r,j=r.j;
    this.shot=null;
    if(Math.abs(a)>.45){j.toast('偏'+(a>0?'低':'高')+'了 · 等准星贴住火笼变金，再射一次。',2.4);sound.play('wood');return;}
    this.d.fires.push(o.n);r.mark=null;r.ripple(o.target,o.y-111,'#ffae58',109);
    if(this.d.fires.length===2)this.win(o,'两处烽火照亮了山口！雪关的风眼已开，站上去能乘风登楼。');
    else {j.toast('一座箭楼亮了！另一座在'+(o.n?'西边。':'东边。'),3);sound.play('fire');j.save();}
  }
  pipe(o){
    const r=this.r,d=this.d,j=r.j;
    if(d.notes===4){this.guide();return;}
    if(this.noteWait>0)return;
    this.noteWait=.3;
    const hit=this.song[d.notes]===o.n;
    d.notes=hit?d.notes+1:Number(o.n===this.song[0]);
    r.mark=null;r.ripple(o.x,o.y-74,o.z.color,60+10*d.notes);
    sound.play(hit?['wood','weave','bell'][o.n]:'fail');
    if(d.notes===4)j.toast('山上有回应！往右踩发光的萤花，跟着萤火去接妹妹。',4.2);
    else this.highlight(this.pipes[this.song[d.notes]],(hit?'银铃亮了':'走调啦')+' · 泉 鸟 鹿 泉　下一声「'+this.syllables[this.song[d.notes]]+'」');
    j.save();
  }
  launch(o){
    const r=this.r,p=r.j.p;
    if(!p.grounded||this.air>0)return;
    r.mover.jump('jump');p.vy=o.kind==='spring'?-1160:-1045;
    p.vx=0;p.x=o.x;r.auto=null;r.j.pending={};this.air=.85;
    r.ripple(o.x,o.y-25,o.z.color,110);sound.play('kite');
  }
  strike(o,strong){
    const {r,d}=this,j=r.j;
    if(o.kind==='bamboo'){
      d.resin.push(o.n);r.mark=null;
      j.toast('削出青篾　'+d.resin.length+'/3　'+(d.resin.length===3?'去东边的断桥编架。':'树梢和竹窖里还有。'),2.6);
    }else{
      o.tile.hits+=strong||r.power.smash?3:1;
      if(o.tile.hits>=3){
        d.cracks.push(o.n);o.tile.gone=true;j.kite.learn('wall');
        j.toast('石后有风。老驿道的另一头也许还通着。',2.8);
      }
    }
    const broken=o.kind==='bamboo'||o.tile.gone;
    r.j.shake=broken?6:3;r.freeze=broken?.055:.033;
    r.ripple(o.x,o.y-58,o.z.color,broken?96:48);sound.play(broken?'heavy':'hit');
    for(let i=0;i<(broken?24:7);i++)r.parts.push({x:o.x+Math.random()*32-16,y:o.y-Math.random()*120,
      vx:Math.random()*226-113,vy:-155*Math.random(),size:i%5+3,color:i%2?'#edc879':o.kind==='bamboo'?'#42b382':'#7f687a',life:.5});
    j.save();
  }
  weave(o){
    const {r,d}=this,j=r.j;
    if(d.resin.length<3||this.done(17)){this.guide();return;}
    // 一上一下，第二行反压前一行。每次落梭都把已成形的桥面伸出去。
    if(!this.weaving){
      this.weaving=true;this.lastKey=null;j.toast('按编纹「挑 压 压 挑」穿篾。上键挑，下键压，也可点编架两侧。',4);return;
    }
    j.toast('按 ↑ 挑起、↓ 压下，或点编架上方对应的字。',2);
  }
  stitch(v){
    if(!this.weaving)return;
    const {d,r}=this,j=r.j,n=d.woven||0;
    if(v!==[0,1,1,0][n]){sound.play('fail');j.toast('这道篾要'+(['挑起','压下'][1-v])+'。已编好的桥面会保留。',2);return;}
    d.woven=n+1;r.ripple(this.loom.x+26,this.loom.y-64,'#ffda7f',55);sound.play('wood');
    if(d.woven===4){
      this.weaving=false;
      this.win(this.loom,'竹桥接好了。学会「篾翼」 · 四境内下落时按住跳跃键，可张翼滑翔。');
    }else j.save();
  }
  mount(o){
    const r=this.r,p=r.j.p;
    this.ride={kind:'ride',id:18,x:o.x,y:o.y,z:o.z,dir:o.n?-1:1};
    r.auto=null;r.mark=null;r.j.pending={};r.mover.edge=r.mover.ladder=null;
    Object.assign(p,{x:o.x,y:o.y-30,vx:0,vy:-190,grounded:false,action:'jump',face:this.ride.dir,phase:0,move:null,timer:0});
    r.j.toast('左右飞行，上升或下降。穿过三盏小鱼灯，随时可再按交互落地。',3.2);
    r.ripple(o.x,o.y-40,o.z.color,85);sound.play('splash');
  }
  land(){
    const r=this.r,p=r.j.p;
    this.ride=null;r.mark=null;r.j.pending={};p.vx*=.45;p.vy=0;p.action='fall';p.inv=.36;
    sound.play('kite');
  }
  sail(dt,i){
    const r=this.r,j=r.j,p=j.p;
    if(p.x<5460||p.x>7100||p.y>3050||p.y<2240){this.ride=null;return false;}
    const vertical=(i.down?1:0)-(i.up||i.jump?1:0),dx=i.x||0;
    p.vx+=(dx*280-p.vx)*(1-Math.exp(-dt*8));
    p.vy+=(vertical*264-p.vy)*(1-Math.exp(-dt*8));
    p.x=clamp(p.x+dt*p.vx,5490,7070);p.y=clamp(p.y+dt*p.vy,2340,2990);
    p.face=Math.sign(dx)||p.face;p.inv=.35;p.phase=(p.phase+dt*.63)%1;
    this.ride.x=p.x;this.ride.y=p.y;j.pending={};
    for(const o of this.fish){
      if(!this.present(o)||Math.hypot(p.x-o.x,p.y-o.y)>68)continue;
      this.d.lights.push(o.n);r.ripple(o.x,o.y,o.z.color,104);r.mark=null;sound.play('pick');
      if(this.d.lights.length===3)this.win(o,'小鱼灯在海面排成了路。远处有人喊「小满，爹回来了！」');
      else {j.toast('鱼灯归队　'+this.d.lights.length+'/3',1.7);j.save();}
    }
    return true;
  }
  attack(p,skill){
    if(!this.active())return false;
    const o=this.things.find(a=>['crack','bamboo'].includes(a.kind)&&this.present(a)&&
      Math.abs(a.x-p.x)<(skill?155:108)&&Math.abs(a.y-p.y)<89&&(skill||p.move==='slam'||(a.x-p.x)*p.face>=-34));
    if(o){this.strike(o,skill||p.move==='slam'||p.move==='rush');return true;}
    const near=this.action();
    if(near?.kind==='bow'){this.fire(near);return true;}
    if(near?.kind==='pipe'){this.pipe(near);return true;}
    return false;
  }
  use(){
    const o=this.action();if(!o)return false;
    const {r,d}=this,j=r.j,p=j.p,z=o.z;
    r.auto=null;
    switch(o.kind){
      case 'arch':
        if(o.n)this.transit(z.x,z.y,z.actor+' · '+(this.done(z.id)?z.story:z.ask));
        else this.transit(z.ox,z.oy,'回到'+z.home+'。这道门随时都能再进。');
        break;
      case 'keeper':
        if(!this.done(z.id)){this.guide();break;}
        if(!d.pages.includes(z.id-15)){j.toast(z.actor+' · 山上还有一件「'+this.letters[z.id-15].title+'」，替我找回来吧。',4);break;}
        if(!d.taught.includes(z.id)){
          d.taught.push(z.id);j.kite.learn('student');j.role.earn(64,'传艺');r.night.gain(o.x,o.y-36,5);
          r.ripple(o.x,o.y-46,z.color,129);sound.play('win');j.save();
          j.toast(z.actor+' · '+z.story,5);break;
        }
        j.toast(z.actor+' · '+(d.taught.length===4?'四地的孩子都要学。明年这条路，让他们领着咱们走。':z.story),5);break;
      case 'bow':this.fire(o);break;
      case 'pipe':this.pipe(o);break;
      case 'wind':case 'spring':this.launch(o);break;
      case 'child':
        if(d.notes!==4)j.toast('小姑娘攥着一枚银铃。山下的芦笙响起时，她才肯探出头。',3.7);
        else {
          this.win(o,'妹妹接上最后一声。阿姐，我也会吹了，咱们回家吧。');
          this.transit(-2518,3050,'阿禾扑上来搂住妹妹。两只银铃终于又碰到一起。');
        }
        break;
      case 'bamboo':case 'crack':p.face=Math.sign(o.x-p.x)||1;this.strike(o,false);break;
      case 'loom':this.weave(o);break;
      case 'boat':this.mount(o);break;
      case 'ride':this.land();break;
      case 'tunnel':{
        const dest=this.passages[3-o.n];
        this.transit(dest.x,dest.y,'沿地下驿道来到'+dest.z.name+'。挥击裂墙就能出去。');break;
      }
      case 'letter':
        d.pages.push(o.n);j.role.earn(30,'故物');j.toast(o.title+' · '+o.text,4.8);
        r.mark=null;r.ripple(o.x,o.y-34,z.color,89);sound.play('pick');j.save();break;
    }
    return true;
  }
  tap(wx,wy){
    const r=this.r;
    if(this.weaving&&Math.abs(wx-this.loom.x)<110&&Math.abs(wy-this.loom.y+125)<50){
      this.stitch(Number(wx>this.loom.x));return true;
    }
    if(this.ride){this.flyTo={x:clamp(wx,5490,7070),y:clamp(wy,2340,2990)};return true;}
    const o=this.things.find(a=>this.present(a)&&a.kind!=='fish'&&Math.abs(a.x-wx)<(a.narrow?35:a.kind==='arch'?56:46)&&wy>a.y-148&&wy<a.y+14);
    if(!o)return false;
    if(this.action()===o)return this.use();
    if(Math.abs(r.j.p.y-o.y)<47)r.auto={object:{kind:'point',x:o.x},wild:o};
    else if(this.active())this.highlight(o,'纸鸢 · 顺着绳梯接近发光处，再触碰它。');
    else r.j.toast('沿着街道走到灯门前，就能穿过去。',2);
    return true;
  }
  caption(m){
    const {r,d}=this,p=r.j.p,o=this.action(),f=m?'触碰':'F';
    if(o)switch(o.kind){
      case 'arch':return f+(o.n?' 进入'+o.z.name:' 返回'+o.z.home);
      case 'keeper':return f+' 找'+o.z.actor+'　'+(this.done(o.id)&&d.pages.includes(o.id-15)&&!d.taught.includes(o.id)?'归还故物':o.z.title);
      case 'crack':return f+' 凿开风道　'+o.tile.hits+'/3';
      case 'tunnel':return f+' 沿旧驿道前往'+this.passages[3-o.n].z.name;
      case 'letter':return f+' 拾取'+o.title;
      case 'bow':return this.d.fires.includes(o.n)?'狼烟已起　'+d.fires.length+'/2':f+' 准星变金时放箭　'+d.fires.length+'/2';
      case 'wind':return f+' 借关口的风登楼';
      case 'spring':return f+' 踩萤花腾空';
      case 'pipe':return d.notes===4?(this.done(16)?'芦笙已合奏':'沿萤火往右上方走 →'):f+' 吹「'+this.syllables[o.n]+'」　泉 鸟 鹿 泉　'+d.notes+'/4';
      case 'child':return d.notes===4?f+' 牵她下山':'山下的芦笙还没响';
      case 'bamboo':return f+' 砍竹取篾　'+d.resin.length+'/3';
      case 'loom':return this.done(17)?'按住跳跃，下落时张开篾翼':this.weaving?(m?'点上方的挑或压':'↑ 挑　↓ 压')+'　挑 压 压 挑　'+(d.woven||0)+'/4':f+' 编竹桥　青篾 '+d.resin.length+'/3';
      case 'boat':return f+' 骑鱼灯　'+d.lights.length+'/3';
      case 'ride':return (m?'点天空飞行':'方向键飞行')+'　'+f+' 落地　鱼灯 '+d.lights.length+'/3';
    }
    if(!this.active())return '';
    if(r.closeLadder||p.action==='climb')return m?'按住上或下攀爬':'W 上攀　S 下梯　空格跳离';
    if(this.gliding)return '篾翼 · 松开跳跃收翼';
    if(p.y>3615)return '沿河床找金色裂墙，或攀绳回山路';
    const t=this.target();
    if(!t)return '';
    const dir=Math.abs(t.x-p.x)<120?Math.abs(t.y-p.y)<60?'':t.y>p.y?'↓':'↑':t.x>p.x?'→':'←';
    const task={letter:'山巅还有一件故物',keeper:'归还故物',bow:'登箭楼点烽火　'+d.fires.length+'/2',pipe:'吹响芦笙　下一声「'+this.syllables[t.n]+'」',child:'沿萤火接妹妹下山',bamboo:'砍竹取篾　'+d.resin.length+'/3',loom:'在断桥边编桥',boat:'骑鱼灯，照亮航道',crack:'井下的驿道有风'};
    return task[t.kind]?dir+' '+task[t.kind]:'沿山路去邻境，或从灯门回到'+t.z.home;
  }
  step(dt,i){
    const {r,d}=this,j=r.j,p=j.p;
    if(r.auto?.wild&&this.action()===r.auto.wild)this.use();
    this.gliding=false;
    if(!this.active()){
      this.ride=this.shot=this.flyTo=null;this.weaving=false;
      return false;
    }
    for(const {b,top,bottom,period} of this.lifts){
      const y=b.y;
      b.y=bottom+(top-bottom)*clamp((1-Math.cos(r.tick*2*Math.PI/period))*.65-.145,0,1);
      b.dy=b.y-y;
    }
    const z=this.zone();
    if(!d.seen.includes(z.id)){
      d.seen.push(z.id);
      if(!j.tipTime)j.toast(z.actor+' · '+z.ask,4);
    }
    const part=clamp(Math.floor((p.x-(z.id-17)*3700)/310),0,11);
    d.traced[z.id]=(d.traced[z.id]||0)|(1<<part);
    this.air=Math.max(0,(this.air||0)-dt);this.noteWait=Math.max(0,(this.noteWait||0)-dt);
    if(this.shot&&r.tick-this.shot.start>.375)this.arrow();
    this.span.w=Math.min(this.done(17)?580:(d.woven||0)*145,this.span.w+dt*390);
    if(this.ride){
      if(i.up||i.down||i.x||i.jump)this.flyTo=null;
      if(this.flyTo){
        const dx=this.flyTo.x-p.x,dy=this.flyTo.y-p.y;
        i={x:clamp(dx/55,-1,1),up:dy< -20,down:dy>20};
        if(Math.abs(dx)<13&&Math.abs(dy)<21)this.flyTo=null;
      }
      return this.sail(dt,i);
    }
    this.flyTo=null;
    if(this.weaving){
      if(this.action()!==this.loom||i.x||i.hit){this.weaving=false;}
      else{
        const key=i.down?1:i.up||i.jump?0:null;
        if(key!==null&&this.lastKey==null)this.stitch(key);
        this.lastKey=key;j.pending.jump=0;
      }
    }
    if(j.pending.jump&&!this.air){const o=this.action();if(o?.kind==='wind'||o?.kind==='spring')this.launch(o);}
    if(this.done(17)&&i.jump&&!i.down&&!p.grounded&&p.vy>95&&!p.timer&&p.action==='fall'){
      this.gliding=true;p.vy=95;
    }
    return false;
  }
  draw(s,x,y,halo){WildArt.world(this,s,x,y,halo);}
  front(s,halo){WildArt.near(this,s,halo);}
}
// 工艺道具在半分辨率的像素格内绘制并缓存。准星、风向、灯鱼和萤群则与物理状态同步。
const WildArt=(()=>{
  const {round,sin,cos,abs,sqrt,max,min,floor,PI}=Math;
  const K='#0f112a',N='#1d2444',P='#363c62',D='#56243a',M='#91422d',O='#d88135',Y='#ffce5d',
    W='#fff5c8',A='#ff8641',R='#e43234',T='#147677',L='#a6ff8a',C='#68ffed',B='#97deff',H='#405493';
  const cache=new Map();
  let g;
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h);}
  function line(x,y,u,v,c,w=1){
    const n=max(1,round(max(abs(u-x),abs(v-y))));
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n-(w>>1),y+(v-y)*i/n-(w>>1),w,w,c);
  }
  function oval(x,y,w,h,c){
    for(let a=-h;a<=h;a++){const k=round(w*sqrt(1-(a/(h+.1))**2));box(x-k,y+a,k*2+1,1,c);}
  }
  function jewel(x,y,r,c){
    for(let k=-r;k<=r;k++){const w=r-abs(k);box(x-w,y+k,w*2+1,1,k<0?W:c);}
    box(x,y,1,2,W);
  }
  function frame(x,y,w,h,c=M){
    box(x,y,w,h,K);box(x+1,y+1,w-2,h-2,c);box(x+1,y+1,w-2,1,Y);box(x+1,y+1,1,h-2,O);
  }
  function stamp(key,x,y,paint,size=2){
    let img=cache.get(key);
    if(!img){
      img=document.createElement('canvas');img.width=100;img.height=134;
      const old=g;g=img.getContext('2d');g.translate(50,99);paint();cache.set(key,img);g=old;
    }
    g.drawImage(img,round(x-50*size),round(y-99*size),100*size,134*size);
  }
  function pendant(x,y,c=R){
    box(x-1,y,3,12,D);box(x,y,1,12,c);jewel(x,y,3,Y);
    box(x-2,y+4,5,6,c);box(x-2,y+5,5,1,Y);box(x-1,y+6,1,4,A);
  }
  function arch(color){
    oval(0,-25,24,24,K);oval(0,-25,22,22,M);oval(0,-25,21,21,Y);oval(0,-25,20,20,P);
    oval(0,-25,19,19,K);oval(0,-25,18,18,color);oval(0,-25,17,17,N);
    for(let k=0;k<20;k++){
      const a=k*PI/10;
      jewel(20*cos(a),-25+20*sin(a),k%5?1:2,color);
    }
    for(const u of [-1,1]){
      frame(u*21-3,-47,7,45,D);
      box(u*21-1,-44,2,32,R);
      frame(u*21-4,-10,9,9,P);frame(u*21-4,-41,9,4);
      line(u*21,-19,u*17,-14,O,2);line(u*21,-24,u*17,-19,A,2);
      pendant(u*27,-39);
    }
    frame(-25,-51,51,6);
    for(let a=-32;a<=32;a++){
      const y=-50-round((a/32)**6*8)-round(max(0,14-abs(a))*.48);
      box(a,y,1,6,K);box(a,y+1,1,3,a%4===0?T:H);box(a,y+4,1,1,Y);
      if(a%4===0)box(a,y+5,1,2,O);
    }
    frame(-8,-54,17,7,P);jewel(0,-51,3,color);
    frame(-26,-4,53,4,P);frame(-17,-7,35,4,T);
  }
  function fish(){
    // 金线、红绡和一层层的竹骨。
    for(const d of [-1,1]){
      for(let k=0;k<22;k++){
        const h=round(k*.49+2),x=-12-k,y=d*round(k*.34);
        box(x,y-h+2,1,2*h+1,D);box(x,y-h+3,1,max(1,h*2-2),k%6?R:Y);
      }
      for(let k=-12;k<9;k++){
        const h=round(5*sin((k+12)*PI/21));
        box(k,d*12+2-h,1,2*h+2,D);box(k,d*12+3-h,1,2*h,k%4?R:Y);
      }
    }
    oval(0,1,23,12,K);oval(0,1,22,11,Y);oval(0,1,21,10,R);
    oval(0,3,20,7,A);oval(0,5,18,5,Y);oval(0,6,14,3,W);
    for(let i=-14;i<9;i+=5){
      for(let k=-7;k<9;k++)box(i+2*cos(k*.2),k,1,1,k%4?Y:W);
      for(let k=-4;k<6;k+=4)box(i,k,2,1,W);
    }
    oval(14,-1,8,7,A);oval(15,-2,5,5,D);oval(15,-2,4,4,W);oval(16,-2,2,3,K);box(16,-4,2,2,W);
    line(18,5,23,3,D,2);line(5,3,-4,11,D,4);line(5,3,-5,10,R,3);line(4,3,-4,9,Y);
    pendant(-13,12);pendant(12,12);
  }
  function reed(n){
    const c=[B,L,Y][n];
    for(let i=0;i<6;i++){
      const a=i*4-11,h=39+(5-i)*5;
      frame(a,-h,4,h-3,O);box(a+2,-h+3,1,h-9,Y);
      for(let k=10;k<h-5;k+=13)box(a,-h+k,4,2,M);
      box(a,-h+2,4,2,D);
    }
    frame(-16,-24,32,18,D);frame(-13,-20,26,10,N);frame(-18,-7,36,7,M);
    frame(-11,-45,22,5,D);
    for(let x=-9;x<11;x+=6)jewel(x,-15,2,c);
    line(-14,-19,-22,-12,Y,3);line(-22,-12,-23,-10,O,4);
    for(const u of [-1,1])pendant(u*15,-31,T);
  }
  function grove(){
    for(const side of [-1,0,1]){
      const x=side*8,h=68-11*abs(side),dx=side*4;
      line(x,-4,x+dx,-h,K,8);line(x,-4,x+dx,-h,T,6);line(x,-4,x+dx,-h,'#79c260',3);
      for(let k=5;k<h;k+=13){box(x+dx*k/h-4,-k,9,2,N);box(x+dx*k/h-4,-k,9,1,L);}
      for(let k=-3;k<=3;k++){
        const tx=x+dx+k*5,ty=-h+3*k*k;
        line(x+dx,-h+9,tx,ty,T,2);line(tx,ty,tx+k*2,ty+8,T,3);
        line(tx,ty,tx+k*2,ty+6,L);
      }
    }
    frame(-15,-32,31,8,R);box(-12,-29,24,2,Y);jewel(0,-29,4,W);
  }
  function rack(){
    for(const u of [-1,1])frame(u*17-2,-42,6,42);
    frame(-23,-33,46,22,N);
    for(let i=0;i<8;i++)for(let k=0;k<4;k++){
      const x=-19+i*5,y=-30+k*4,c=(i+k)%2;
      box(x,y,4,3,c?L:O);box(x,y,4,1,c?T:Y);
    }
    frame(-22,-40,44,6);frame(-22,-10,44,6);
  }
  function crossbow(){
    frame(-18,-8,36,8);frame(-4,-27,9,26);
    frame(-23,-26,43,6);frame(-18,-33,7,14);
    for(let k=-22;k<=22;k++){
      const x=19-round((k/22)**2*17);box(x-2,k-23,5,2,K);box(x-1,k-23,3,1,Y);
    }
    line(3,-45,-17,-24,W);line(-17,-24,3,-1,W);
    line(-21,-24,23,-24,O,2);jewel(23,-24,3,Y);
    oval(0,-20,6,6,K);oval(0,-20,4,4,M);jewel(0,-20,3,Y);
  }
  function cage(){
    frame(-12,-5,24,5,P);frame(-5,-52,10,48);frame(-10,-36,20,4,D);
    for(const u of [-1,1]){
      line(u*5,-30,u*13,-47,P,4);line(u*5,-30,u*13,-47,Y);
      line(u*7,-45,u*13,-63,K,4);line(u*7,-45,u*13,-63,O,2);
    }
    frame(-11,-48,22,5,P);frame(-14,-64,28,4,D);
    for(let k=-8;k<=8;k+=4)box(k,-61,2,15,M);
  }
  function item(o,a,s,t,halo){
    const z=o.z,c=z.color,p=a.r.j.p,d=a.d,live=a.done(z.id);
    const close=abs(p.x-o.x)<68&&abs(p.y-o.y)<49;
    g.save();g.translate(o.x,o.y);
    switch(o.kind){
      case 'arch':case 'tunnel':{
        const secret=o.kind==='tunnel';
        if(secret)g.scale(.84,.84);
        if(o.narrow)g.scale(.72,.88);
        halo(g,0,-55,88,c);stamp('wild-arch-'+z.id,0,0,()=>arch(c));
        halo(g,0,-50,39+4*sin(t*3),c);
        for(let k=0;k<8;k++){
          const b=t*.64+k*PI/4;
          jewel(cos(b)*28,-50+sin(b)*28,k%2?2:3,c);
        }
        jewel(0,-49+3*sin(t*3),8,c);
        s.tag(secret?'旧驿道':(o.n?z.name:z.home),0,-138,secret?60:81,c,13,'#0b152ee8');
        break;
      }
      case 'keeper':case 'child':{
        const child=o.kind==='child',dx=close?(Math.sign(o.x-p.x)||-1)*42:0,npc=child?5:[0,2,1,6][z.id-15];
        halo(g,dx,-42,47,c);
        g.save();g.translate(dx,0);g.scale(child?1:1.38,child?1:1.38);
        drawProp(g,'npc',npc,d.taught.includes(z.id),t);g.restore();
        if(z.id===15){
          frame(dx-15,-71,31,8,P);box(dx-13,-67,26,2,W);jewel(dx,-69,3,R);
          line(dx-13,-36,dx-26,-56,O,4);line(dx-26,-56,dx-13,-16,W,1);
          line(dx-21,-34,dx-13,-16,Y,2);
        }else if(z.id===16&&!child){
          for(let u=-3;u<=3;u++)jewel(dx+u*6,-68+abs(u)*2,3,B);
          for(const u of [-1,1]){
            line(dx,-69,dx+u*15,-79,B,2);jewel(dx+u*15,-79,3,W);
            line(dx+u*17,-62,dx+u*17,-49,B);jewel(dx+u*17,-48,2,W);
          }
          if(live){g.save();g.translate(dx+36,0);g.scale(-1,1);drawProp(g,'npc',5,true,t);g.restore();}
        }else if(z.id===17){
          for(let k=-25;k<=25;k++){
            const y=-76+abs(k)*.56,h=round(-57-y);
            box(dx+k,y,1,h,K);box(dx+k,y+2,1,h-3,k%5?O:M);box(dx+k,-60,1,2,Y);
          }
          line(dx-15,-57,dx-12,-34,'#e3deca',4);
          for(let k=0;k<3;k++)line(dx+17+k*2,-26,dx+20+k*7,-44+k*4,L,2);
        }else if(z.id===18){
          line(dx+15,-19,dx+36,-57,Y,2);
          line(dx+36,-57,dx+36,-38,O);
          halo(g,dx+36,-34,20,A);stamp('fish',dx+36,-34+2*sin(t*3),fish,.65);
        }
        s.tag(child?'阿铃':z.actor+(d.taught.includes(z.id)?' ✓':''),dx,child?-64:-92,57,c,12);
        if(!live)jewel(dx,child?-84:-114+sin(t*3)*3,5,Y);
        break;
      }
      case 'wind':case 'spring':{
        const spring=o.kind==='spring';
        halo(g,0,-14,54,c);
        for(let k=0;k<8;k++){
          const b=k*PI/4;
          oval(27*cos(b),-9+7*sin(b),8,5,k%2?T:c);
          const h=(t*106+k*22)%161;
          jewel(24*cos(k+t*3),-h,2,c);
        }
        jewel(0,-19+3*sin(t*3),8,c);s.tag(spring?'萤花 ↑':'风眼 ↑',0,-56,57,c,12);
        break;
      }
      case 'bow':{
        const done=d.fires.includes(o.n),u=o.dir*221;
        g.save();g.scale(o.dir,1);stamp('crossbow',0,0,crossbow);g.restore();
        stamp('cage',u,0,cage);
        if(done){
          halo(g,u,-118,81,'#ff8645');
          for(let k=0;k<23;k++){
            const h=(t*63+k*7)%59;
            oval(u+sin(k*4+h*.07)*h*.28,-103-h,round(7-h*.1),6,k%3?A:Y);
            if(h<33)oval(u+sin(k*4+h*.09)*5,-103-h,4,4,W);
          }
          for(let k=0;k<12;k++){const h=(t*55+k*12)%123;oval(u+h*.44,-147-h,5+round(h*.09),7,'#27304e70');}
        }else if(close){
          const av=a.aim(o)*66,q=abs(av)<30?Y:W;
          for(let k=0;k<=16;k++){
            const h=k/16,x=h*u,y=-50+(-61+av)*h-47*sin(h*PI);
            box(x-2,y-2,5,5,K);box(x-1,y-1,3,3,q);
          }
          const y=-111+av;
          for(const side of [-1,1]){
            box(u+side*15-6,y-3,13,7,K);box(u-3,y+side*15-6,7,13,K);
            box(u+side*15-4,y-1,9,3,q);box(u-1,y+side*15-4,3,9,q);
          }
          jewel(u,y,4,q);
        }
        s.tag(done?'已燃':'放箭',0,-116,47,done?C:Y,12);
        break;
      }
      case 'pipe':{
        const lit=a.song[d.notes]===o.n||d.notes===4;
        if(lit)halo(g,0,-84,65,L);
        stamp('reed'+o.n,0,0,()=>reed(o.n));
        s.tag(a.syllables[o.n],0,-151,34,lit?L:W,15,lit?'#095b52':'#102038');
        if(lit)jewel(0,-171+sin(t*4)*4,4,L);
        break;
      }
      case 'bamboo':stamp('grove',0,0,grove);halo(g,0,-55,40,Y);s.tag('青篾',0,-160,49,L,12);break;
      case 'loom':
        stamp('rack',0,0,rack);
        if(a.weaving){s.tag('↑ 挑',-44,-123,68,Y,15);s.tag('↓ 压',44,-123,68,C,15);}
        else s.tag(live?'已成桥':'编架',0,-108,60,c,12);
        break;
      case 'boat':
        if(!a.ride||abs(o.x-p.x)>120){
          halo(g,0,-48,69,A);g.scale(o.n?-1:1,1);stamp('fish',0,-50+4*sin(t*3),fish);
          g.scale(o.n?-1:1,1);s.tag('骑鱼灯',0,-116,68,Y,13);
        }
        break;
      case 'fish':{
        halo(g,0,0,70+4*sin(t*4),A);stamp('fish',0,4*sin(t*3),fish,1);
        for(let i=0;i<24;i++){const v=PI*i/12+t*.45;jewel(48*cos(v),48*sin(v),i%4?1:3,Y);}
        break;
      }
      case 'crack':{
        const k=o.tile.hits;
        for(let i=0;i<11;i++){
          const x=(i%2?8:-8),y=-8-i*16;line(x,y,-x,y-16,K,7);
          line(x,y,-x,y-16,Y,k+2);if((i+1)%3===0)line(-x,y-16,-x*3,y-23,O,2);
        }
        halo(g,0,-89,39,Y);jewel(0,-88,5,Y);break;
      }
      case 'letter':{
        const h=-39+5*sin(t*2.5);
        halo(g,0,h,60,Y);frame(-16,h-10,32,20,W);
        line(-14,h-7,0,h+2,M,2);line(0,h+2,13,h-7,M,2);jewel(0,h+2,4,R);
        s.tag(o.title,0,h-34,82,Y,12);break;
      }
    }
    g.restore();
  }
  function world(a,s,x,y,halo){
    g=s.g;
    const t=a.r.tick,p=a.r.j.p;
    const visible=(u,v,range=140)=>u>x-range&&u<x+640+range&&v>y-70&&v<y+576;
    g.save();
    if(a.active()){
      for(const {b,top} of a.lifts)if(visible(b.x,b.y)){
        for(const u of [b.x+10,b.x+b.w-10]){
          box(u,max(y,top-26),3,min(b.y,y+360)-max(y,top-26),O);
          frame(u-5,b.y-18,12,19);jewel(u,b.y-17,5,Y);
        }
      }
      if(a.span.w&&x<3480&&x+640>2900&&y<3070&&y+360>2960){
        const end=2900+round(a.span.w);
        for(let u=2900;u<end;u+=13){
          const w=min(11,end-u);
          box(u,3050,w,10,(u-2900)%26?O:'#8e6c35');
          box(u,3050,w,2,Y);box(u,3055,w,2,M);box(u,3058,w,2,O);
          if((u-2900)%65===0){
            frame(u-3,3018,7,32,T);jewel(u,3016,4,Y);frame(u-5,3042,11,7,D);
            for(let v=u;v<min(end,u+65);v+=3){
              const h=3024+12*sin((v-u)*PI/65);
              box(v,h,3,3,M);box(v,h,3,1,Y);
            }
          }
        }
        box(2900,3020,round(a.span.w),3,T);box(2900,3023,round(a.span.w),1,Y);
      }
      if(a.d.notes===4&&x< -500&&x+640> -1750){
        for(let i=0;i<42;i++){
          const v=(i/42+t*.135)%1,u=-1350+607*v,h=3034-590*Math.pow(v,.36)-8*sin(i+t*2.7);
          if(visible(u,h)){jewel(u,h,2,L);if(!(i%5))halo(g,u,h,19,L);}
        }
      }
      if(a.shot){
        const {o,a:v,start}=a.shot,k=min(1,(t-start)/.375),u=o.x+(o.target-o.x)*k,h=o.y-50+(-61+66*v)*k-47*sin(k*PI);
        line(u-o.dir*34,h+5,u,h,M,4);line(u-o.dir*34,h+4,u,h,Y,2);halo(g,u,h,27,A);jewel(u,h,5,Y);
      }
      if(a.ride){
        g.save();g.translate(round(p.x),round(p.y+22));g.scale(p.face>0?1:-1,1);
        halo(g,0,0,87,A);stamp('fish',0,0,fish,2.5);g.restore();
        for(let i=0;i<a.d.lights.length;i++){
          g.save();g.translate(round(p.x-p.face*(94+i*49)),round(p.y+15*sin(t*4+i)));g.scale(p.face>0?1:-1,1);
          stamp('fish',0,0,fish,.78);g.restore();
        }
      }
    }
    for(const o of a.things)if(visible(o.x,o.y,o.kind==='bow'?280:135)&&a.present(o))item(o,a,s,t,halo);
    g.restore();
  }
  function near(a,s,halo){
    if(!a.active())return;
    const r=a.r,p=r.j.p,t=r.tick,x=round(r.j.camera),y=round(r.top),z=a.zone();
    g=s.g;g.save();
    if(a.gliding){
      for(const u of [-1,1])for(let k=0;k<7;k++){
        const h=round(26+4*sin(t*6)),v=p.x+u*(35+k*7),w=p.y-48-h+k*3;
        line(p.x,p.y-35,v,w,K,5);line(p.x,p.y-35,v,w,k%2?Y:L,3);line(v,w,v+u*4,w-4,T,2);
      }
    }
    if(a.ride){
      const goal=a.fish.filter(o=>a.present(o)).sort((u,v)=>abs(u.x-p.x)-abs(v.x-p.x))[0];
      if(goal){
        const b=Math.atan2(goal.y-p.y,goal.x-p.x),dx=cos(b),dy=sin(b);
        for(let i=0;i<3;i++){
          const u=p.x+dx*(78+i*13),v=p.y+dy*(78+i*13);
          for(const d of [-1,1])line(u,v,u-dx*7+dy*6*d,v-dy*7-dx*6*d,i===floor(t*6)%3?W:Y,3);
        }
      }
    }
    const id=z.id;
    for(let i=0;i<(id===15?73:32);i++){
      const u=x-8+(i*217.85+t*(id===15?-63:20)-x*.22+999000)%663,
        v=y-8+(i*69.2+t*(id===15?87:id===16?5:id===17?34:-24)-y*.15+99000)%390;
      if(id===15)box(u,v,i%2+2,i%3+1,'#fbffffce');
      else if(id===16){
        const h=v+sin(t*2+i)*7;
        if(sin(t*3+i)>.2){box(u,h,3,3,L);if(i%3===0)halo(g,u,h,12,L);}
      }else if(id===17)line(u,v,u+7*sin(t+i),v+3,'#56b879b9',2);
      else {box(u,v,3,2,'#ffdc80bd');if(i%7===0)halo(g,u,v,12,Y);}
    }
    g.restore();
  }
  return {world,near};
})();
