'use strict';
// 四域的里程都从靠近悬灯街的一头起算，向各自的远方递增。
// 屋脊、街面、井下和旧库互通，封门只守住旧库的一件遗物。
class Lands {
  constructor(r,{block,stone,wood,gate,ladder,item}){
    this.r=r;
    this.d=r.d.lands=Object.assign({done:[],relics:[],taught:[],seen:[],faces:[1,0,1],
      rings:[],oil:0,pegs:[],cracks:[]},r.d.lands);
    this.zones=[
      {id:11,key:'shu',start:-2688,sign:-1,color:'#ff9a56',name:'三变开台',actor:'阿棠',
        task:'转动三张脸谱，给水手发信号',
        ask:'铜锣都叫洪水冲走了。借高台的三张脸，替我传号！',
        line:'赤脸起锚，青脸转舵，金脸靠岸。船上看见了！',
        relics:[['凤翎','十年前，师父曾拿这根翎子试风向。'],['醒木','一拍上灯，两拍清场。第三拍，叫孩子先走。'],['旧戏单','台下写着一排人名。那是陆九川救回来的人。']]},
      {id:12,key:'sand',start:-5056,sign:-1,color:'#ffd37e',name:'飞天续带',actor:'小石',
        task:'借风登高，跳过三处断带',
        ask:'陆师父把旧航路藏进了画里的飘带。借风上去，接好三处断线！',
        line:'从渡口，绕开暗礁，直抵学堂。画里的路回来了！',
        relics:[['石青','画工把最亮的蓝留给了水最深的地方。'],['线坠','坠上刻着水尺。陆九川用它量过每一处浅滩。'],['摹本','旧航路的尽头，有孩子画的一个家。']]},
      {id:13,key:'rainlane',start:2832,sign:1,color:'#7cfff1',name:'桐油纸伞',actor:'青竹',
        task:'在金格里扎骨、糊纸、刷油',
        ask:'雨里看不见滩石。帮我做一把不怕水的红伞，插在石头上！',
        line:'红伞撑起来了！沿亮处的外沿走，别让礁石擦破船底！',
        relics:[['篾尺','每一根长骨都照这把尺削。尾端有双小小的牙印。'],['纸样','旧纸上画的船歪歪扭扭，掌舵人的手很稳。'],['旧伞柄','伞柄上刻着小字，等你回家。']]},
      {id:14,key:'docks',start:5200,sign:1,color:'#9bd7ff',name:'榫合出海',actor:'阿桨',
        task:'跳起砸实屋顶、街面和井下三榫',
        ask:'学堂的孩子还在等！街上、井下和高架各有一枚木榫，帮我砸紧！',
        line:'榫头全咬紧了。陆师父，今天换我来掌舵！',
        relics:[['木楔','船上没有闲木。小小一根楔子，堵住过漏水的洞。'],['罗盘','盘背朝向江心的那根针旁，刻着九川二字。'],['救生绳','绳上打了十几个结。小手也能抓稳。']]}
    ];
    this.things=[];this.lifts=[];this.ferries=[];this.doors=[];
    this.hops=null;this.cool=0;this.launch=0;
    this.names=['赤','青','金'];this.jobs=['扎骨','糊纸','刷油'];this.join=['船身','龙骨','桅座'];
    // Keep the underwater boundary at the submerged town. The old sword court continues west.
    block('edge',2832,1236,36,892);
    for(const z of this.zones){
      const {id,sign,start}=z,zone=id-11;
      const at=u=>start+sign*u;
      const slab=(a,b,y,h=33)=>stone(Math.min(at(a),at(b)),Math.max(at(a),at(b)),y,h);
      const deck=(a,b,y)=>wood(Math.min(at(a),at(b)),Math.max(at(a),at(b)),y);
      const stair=(u,y,end)=>ladder(at(u),y,end);
      const add=(kind,u,y,index=0)=>{
        const o={kind,type:kind,z,index,x:at(u),y};this.things.push(o);return o;
      };
      item('beacon',z.key,at(144),816);
      z.actorSpot=add('actor',281,816);
      z.objects=[];z.treasures=[];
      // Rest stops at both ends, independent roof and tunnel routes past the sentries.
      const main=id===14?deck:slab;
      main(0,418,816);main(418,804,816);
      if(id!==13){deck(804,924,816);stair(870,816,1192);}
      main(924,1368,816);main(1470,1912,816);
      if(id===11)deck(1368,1470,816);
      if(id===14)deck(1368,1470,737);
      if(id!==12){deck(1912,2040,816);stair(1976,816,1192);}
      main(2040,2368,816);
      slab(0,310,1192);deck(310,424,1192);
      if(id===12)add('wind',367,1560);
      else stair(367,1192,1560);
      if(id===13){
        // Two ferry landings: the boat carries the player beneath the suspended shop.
        slab(424,563,1192);slab(948,1120,1192);
        const b=block('lift',at(563),1166,181,16);
        this.ferries.push({b,left:at(563),range:204});
      }else if(id===11){
        slab(424,591,1192);deck(650,821,1100);slab(788,1120,1192);
        deck(585,903,1344);stair(641,1344,1560);
      }else if(id===14){
        deck(424,1120,1192);
      }else{
        slab(424,1120,1192);
      }
      slab(1120,1810,1192);deck(1810,1928,1192);
      if(id===14)deck(1580,1770,1474);
      stair(1869,1192,1560);slab(1928,2368,1192);
      for(const [a,b] of [[0,804],[804,1562],[1562,2368]])slab(a,b,1560,46);
      for(const u of [836,1532]){
        const key=z.key+u;
        if(this.solved(z)&&!r.d.open.includes(key))r.d.open.push(key);
        const x=at(u)-25;stone(x,x+50,1225,151);
        this.doors.push(gate(x,1560,key));add('door',u,1560);
      }
      // A stone lintel covers the archive below the wooden deck and the ferry.
      if(id===13||id===14)slab(810,1120,1225,24);
      if(id===12)deck(1070,1304,1465);
      if(id===13){deck(942,1108,1468);deck(1118,1304,1378);deck(1312,1470,1468);}
      if(id===14){deck(946,1120,1466);deck(1215,1440,1466);}
      // First cache lies off the roof, second inside a cracked recess, third under both locks.
      z.treasures.push(add('relic',[2080,1668,1910,1290][zone],[222,214,220,218][zone],zone*3),
        add('relic',2225,1192,zone*3+1),add('relic',1184,[1560,1465,1378,1560][zone],zone*3+2));
      const crack=add('crack',2110,1192);
      if(!this.d.cracks.includes(id)){
        crack.tile=block('stone',crack.x-24,1012,48,180);
        slab(2070,2150,990,22);
      }
      deck(216,778,410);if(id===11||id===14)stair(390,410,816);
      const lift=(u,from,to,cycle)=>{
        const b=block('lift',at(u)-59,from,118,16);
        this.lifts.push({b,from,to,cycle});
      };
      if(id===11){
        // Three sleeve changes, visible together even at phone resolution.
        for(let i=0;i<3;i++)z.objects.push(add('face',960+146*i,816,i));
        deck(828,1090,340);deck(1150,1500,410);
        lift(1585,721,317,5);
        deck(1695,1890,410);stair(1800,410,816);
        deck(1920,2050,316);deck(2058,2290,222);
        deck(1520,1710,1086);deck(1305,1465,998);
        deck(493,613,1466);deck(660,800,1376);
      }else if(id===12){
        // A wind eye sends the player through the first loop of the mural.
        add('wind',407,816);z.wind=add('wind',1060,816);add('wind',2180,816);
        for(const [u,y] of [[1060,410],[1296,312],[1544,214]])z.objects.push(add('ring',u,y,z.objects.length));
        deck(822,1176,410);deck(1188,1418,312);deck(1432,1708,214);
        deck(1755,1956,312);deck(1990,2252,410);
        deck(122,306,640);deck(402,613,1092);deck(672,808,998);
        lift(650,1490,1330,3.8);
      }else if(id===13){
        z.objects.push(add('parasol',1110,816));
        z.wind=add('wind',1312,816);
        lift(316,756,410,5.2);lift(870,1140,342,6.4);
        deck(1052,1508,410);deck(1570,1740,315);deck(1792,2036,220);
        deck(2125,2320,418);stair(2230,418,816);
        deck(1920,2074,1096);deck(1650,1810,1003);
        deck(430,570,1466);deck(607,748,1372);
      }else{
        for(const [u,y] of [[1200,816],[788,1192],[920,410]])z.objects.push(add('peg',u,y,z.objects.length));
        deck(799,1020,410);stair(963,410,816);
        deck(1030,1170,314);deck(1192,1424,218);
        deck(1494,1703,326);deck(1762,2252,410);stair(2112,410,816);
        deck(185,329,666);deck(440,557,586);deck(690,750,508);deck(266,615,1088);deck(1770,1900,1394);
        z.ship=add('ship',2208,816);
      }
    }
  }
  side(){
    if(this.r.wilds?.active())return 0;
    const x=this.r.j.p.x;
    return x<-5056?12:x<-2688?11:x>5200?14:x>2832?13:0;
  }
  zone(){return this.zones[this.side()-11];}
  solved(z){return this.d.done.includes(z.id);}
  found(o){return this.d.relics.includes(o.index);}
  need(z){return z.treasures.filter(o=>!this.found(o));}
  seats(o){
    const d=this.d;
    return o.kind==='face'?d.faces[o.index]===o.index:o.kind==='peg'?d.pegs.includes(o.index):
      o.kind==='parasol'?d.oil===3:o.kind==='ring'?d.rings.includes(o.index):false;
  }
  intro(z){
    if(!this.solved(z))return z.ask;
    if(this.d.taught.includes(z.id))return ['阿棠带着小戏班排起了新戏。','小石正在把旧航路描给孩子们。','青竹教孩子糊一把遮雨的小伞。','阿桨把掌舵的手势教给了学徒。'][z.id-11];
    return this.need(z).length?'旧库的两扇门都开了。找齐屋脊、井下和库里的三件旧物，再来找我。':'把这三件旧物留给我吧，我想把师父那天救人的事讲给孩子们。';
  }
  note(o){
    if(!o)return '';
    switch(o.kind){
      case 'face':return '上戏台，转成「'+this.names[o.index]+'」脸';
      case 'wind':return '在飘带风眼跳起，借风登高';
      case 'ring':return '沿断带向左跳，穿过光环';
      case 'parasol':return '走到纸伞前，白针进金区时'+this.jobs[this.d.oil];
      case 'peg':return ['街上的船身','井底的龙骨','楼上桅座'][o.index]+'，跳起下砸';
      case 'relic':return ['从街面上楼，跳上最高处','井下发光的石缝里，挥击破墙','在井底沿木梯再下一层，去库里找'][o.index%3];
      case 'actor':return '带三件旧物回去找'+o.z.actor;
      default:return '';
    }
  }
  guide(){
    const z=this.zone();if(!z)return false;
    const {r}=this,p=r.j.p;
    let target,line;
    if(this.d.done.length===4&&!r.j.role.d?.ending&&r.mark!==this.zones[3].ship){
      r.mark=this.zones[3].ship;r.markTime=16;
      r.j.toast(z.id===14?'纸鸢 · 船在最东边！站到船边，接孩子们回家。':'纸鸢 · 四地已就绪。点路线，去东海船坞最东边登船！',3.5);
      sound.play('kite');return true;
    }
    if(!this.solved(z)){
      const list=z.objects.filter(o=>!this.seats(o)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
      if(z.id===12)target=p.y>520?z.wind:z.objects.find(o=>!this.seats(o));
      else target=list[0];
      if(z.id===14&&target&&Math.abs(target.y-p.y)>122)line=(target.y>p.y?'沿木梯下到井里':'沿木梯爬上高架')+'，砸实'+this.join[target.index];
    }else{
      const options=this.need(z).filter(o=>o!==r.mark);
      target=r.j.kite.choose(options.map(o=>[o,3-Math.abs(p.y-o.y)*.001]),p.x)||this.need(z)[0];
      if(!target&&!this.d.taught.includes(z.id))target=z.actorSpot;
    }
    if(!target){r.j.toast('旧物都交到'+z.actor+'手里了。打开路线图，看看别处的灯。',2.6);return true;}
    r.mark=target;r.markTime=17;r.j.toast('纸鸢 · '+(line||this.note(target)),3.6);sound.play('kite');return true;
  }
  prize(o){
    const {r,d}=this,j=r.j;
    if(this.found(o))return;
    d.relics.push(o.index);
    const [name,note]=o.z.relics[o.index%3];
    r.ripple(o.x,o.y-43,'#ffc753',83);r.night.gain(o.x,o.y-38,1);
    j.kite.learn('chest');j.toast(name+'  '+(3-this.need(o.z).length)+'/3 · '+note,4);sound.play('pick');
    if(r.mark===o)r.mark=null;
    j.save();
  }
  finish(z){
    if(this.solved(z))return;
    const {r,d}=this,j=r.j;
    d.done.push(z.id);r.mark=null;r.auto=null;
    for(const u of [836,1532])r.unlock(z.key+u);
    j.hp=j.max;r.night.confetti=3;r.flash=.18;r.bloom=1;
    r.ripple(j.p.x,j.p.y-53,z.color,143);sound.play('win');
    j.kite.learn('gong');j.role.earn(80,z.name);
    j.toast(d.done.length===4?'四处都准备好了。快去东海船坞最东边，登船救人！':z.actor+' · '+z.line,4.5);j.save();
  }
  turn(o){
    const {z,index:i}=o,{r,d}=this;
    if(this.cool>0||this.seats(o))return;
    this.cool=.13;d.faces[i]=(d.faces[i]+1)%3;o.flip=r.tick;
    r.ripple(o.x,o.y-82,z.color,52);sound.play(this.seats(o)?'bell':'wood');
    if(z.objects.every(t=>this.seats(t)))this.finish(z);
    else if(this.seats(o)){r.mark=null;r.j.toast(this.names[i]+'脸就位。还差 '+z.objects.filter(t=>!this.seats(t)).length+' 张。',1.8);}
    r.j.save();
  }
  needle(){return .5+.48*Math.sin(this.r.tick*(1.91+.35*this.d.oil));}
  width(){return Math.min(.28,.204-this.d.oil*.03+(this.miss||0)*.033);}
  oil(o){
    const {r,d}=this;
    if(this.cool||this.seats(o))return;
    this.cool=.38;
    if(Math.abs(this.needle()-.5)>this.width()){
      this.miss=(this.miss||0)+1;
      sound.play('fail');r.j.toast('等白针走进金色，再轻轻按一下。',1.55);return;
    }
    this.miss=0;d.oil++;
    r.ripple(o.x,o.y-76,o.z.color,70);sound.play('weave');
    if(d.oil===3)this.finish(o.z);
    else r.j.toast(this.jobs[d.oil-1]+'好了 · 下一手'+this.jobs[d.oil],1.6);
    r.j.save();
  }
  soar(o){
    const {r}=this,p=r.j.p;
    if(this.launch||p.action==='climb'||!p.grounded)return;
    r.mover.jump('jump');p.vy=-1132;p.vx=0;p.x=o.x;
    this.launch=.87;r.auto=null;r.j.pending={};
    r.ripple(o.x,o.y-25,o.z.color,90);sound.play('kite');
  }
  pulse(o){
    const {r,d}=this,{z,index:i}=o;
    if(this.seats(o))return;
    if(o.kind==='peg')d.pegs.push(i);else d.rings.push(i);
    const n=z.objects.filter(t=>this.seats(t)).length;
    r.mark=null;r.ripple(o.x,o.y-38,z.color,75);
    sound.play(o.kind==='peg'?'heavy':'weave');
    if(n===3)this.finish(z);
    else r.j.toast((o.kind==='peg'?this.join[i]+'归位':'飘带接上了')+'  '+n+'/3 · '+this.note(z.objects.find(t=>!this.seats(t))),3);
    r.j.save();
  }
  chip(o,strong){
    if(!o.tile||o.tile.gone)return;
    const {r,d}=this;
    const b=o.tile;
    b.hits+=strong||r.power.smash?3:1;
    const full=b.hits>=3;
    r.j.shake=full?6:3;r.ripple(o.x,o.y-55,o.z.color,full?106:50);
    sound.play(full?'heavy':'hit');
    if(!full)return;
    b.gone=true;d.cracks.push(o.z.id);
    for(let k=0;k<20;k++)r.parts.push({x:o.x+Math.random()*48-24,y:o.y-Math.random()*151,vx:Math.random()*268-134,vy:-Math.random()*167,life:.56,size:6,color:k%2?'#955653':'#6b748f'});
    r.j.kite.learn('wall');r.j.toast('墙里藏着一件旧物。',1.6);r.j.save();
  }
  attack(p,skill){
    if(!this.side())return false;
    const front=(o,dist)=>Math.abs(o.x-p.x)<dist&&Math.abs(o.y-p.y)<67&&(skill||p.move==='slam'||(o.x-p.x)*p.face>=-31);
    const crack=this.things.find(o=>o.kind==='crack'&&o.tile&&!o.tile.gone&&front(o,114));
    if(crack){this.chip(crack,skill||p.move==='slam'||p.move==='rush');return true;}
    const o=this.action();
    if(!o||this.seats(o))return false;
    if(o.kind==='face'){this.turn(o);return true;}
    if(o.kind==='peg'&&p.move==='slam'){this.pulse(o);return true;}
    return false;
  }
  action(){
    const z=this.zone();if(!z)return;
    const p=this.r.j.p;
    const can=o=>{
      switch(o.kind){
        case 'relic':case 'ring':return false;
        case 'crack':return o.tile&&!o.tile.gone;
        case 'door':return !this.solved(z);
        case 'wind':return z.id===12||this.solved(z);
        default:return true;
      }
    };
    return this.things.find(o=>o.z===z&&Math.abs(o.x-p.x)<(o.kind==='door'||o.kind==='crack'?103:66)&&Math.abs(o.y-p.y)<41&&can(o));
  }
  use(){
    const o=this.action();if(!o)return false;
    const {r,d}=this,{z}=o,j=r.j,p=j.p;
    r.auto=null;
    switch(o.kind){
      case 'actor':
        if(this.solved(z)&&!this.need(z).length&&!d.taught.includes(z.id)){
          d.taught.push(z.id);r.night.gain(o.x,o.y-48,5);r.night.confetti=3;j.max=j.role.health();j.hp=j.max;
          j.kite.learn('student');sound.play('win');r.ripple(p.x,p.y-42,z.color,118);
          j.toast(z.actor+' · 旧物我收好啦。今后这门手艺，我会一直教下去。',4.2);j.save();
        }else {j.toast(z.actor+' · '+this.intro(z),4.2);sound.play('wood');}
        break;
      case 'door':j.toast('先帮'+z.actor+'完成「'+z.name+'」，两侧库门都会打开。',3.2);break;
      case 'crack':p.face=Math.sign(o.x-p.x)||1;this.chip(o,false);break;
      case 'face':
        if(this.seats(o))j.toast(this.solved(z)?z.line:'这张已经变好了。再找旁边的脸谱。',2.5);
        else this.turn(o);
        break;
      case 'peg':
        if(this.seats(o))j.toast(this.join[o.index]+'已经扣牢。',1.9);
        else if(p.grounded&&!this.hops){
          this.hops={o,t:r.tick+.17};r.mover.jump('jump');p.vx=0;p.x=o.x;
        }
        break;
      case 'parasol':
        if(!this.solved(z))this.oil(o);else this.soar(o);
        break;
      case 'wind':this.soar(o);break;
      case 'ship':
        if(d.done.length===4)r.rescue=true;
        else j.toast('阿桨 · 还缺'+this.zones.filter(a=>!this.solved(a)).map(a=>a.name).join('、')+'，乡亲们等着你！',3.4);
        break;
    }
    return true;
  }
  tap(x,y){
    if(!this.side())return false;
    const z=this.zone(),o=this.things.find(o=>o.z===z&&o.kind!=='relic'&&o.kind!=='ring'&&
      !(o.kind==='crack'&&(!o.tile||o.tile.gone))&&!(o.kind==='wind'&&z.id===13&&!this.solved(z))&&
      !(o.kind==='door'&&this.solved(z))&&Math.abs(x-o.x)<(o.kind==='ship'?111:o.kind==='parasol'?82:o.kind==='face'?60:47)&&y>o.y-187&&y<o.y+8);
    if(!o)return false;
    if(this.action()===o)return this.use();
    const p=this.r.j.p;
    if(Math.abs(o.y-p.y)<50)this.r.auto={object:{kind:'point',x:o.x},land:o};
    else this.guide();
    return true;
  }
  caption(m){
    const z=this.zone();if(!z)return '';
    const r=this.r,p=r.j.p,d=this.d,o=this.action(),f=m?'触碰':'F';
    const count=3-this.need(z).length;
    if(o)switch(o.kind){
      case 'actor':return f+(this.solved(z)&&count===3&&!d.taught.includes(z.id)?' 将三件旧物托付给':' 找')+z.actor+'　旧物 '+count+'/3';
      case 'door':return f+' 旧库上锁 · 询问开门办法';
      case 'crack':return f+' 破石壁　'+o.tile.hits+'/3';
      case 'face':return this.seats(o)?(this.solved(z)?'号令已发 · 井底旧库已开':'已对准 · 找另一张脸谱'):f+' 变脸 → '+this.names[o.index]+'　'+z.objects.filter(t=>this.seats(t)).length+'/3';
      case 'wind':return f+' 借风登高';
      case 'peg':return this.seats(o)?this.join[o.index]+'已归位':f+' 砸紧'+this.join[o.index]+(m?'　或跳起点砸':'　或跳起按 U');
      case 'parasol':return this.solved(z)?f+' 撑伞御风':f+' 白针到金格时'+this.jobs[d.oil]+'　'+d.oil+'/3';
      case 'ship':return d.done.length===4?f+' 登船 · '+(r.j.role.d?.ending?'重温救援':'救下学堂的孩子'):f+' 查看出海准备 · '+d.done.length+'/4';
    }
    if(r.closeLadder||p.action==='hang'||p.action==='climb'||r.night?.flock?.aim())return '';
    if(z.id===13&&p.y===816&&Math.abs(p.x-3696)<230)return m?'跑跳过断桥，或等升降伞':'跑到桥边按空格跳过，或等升降伞';
    if(z.id===13&&p.y>1190&&p.y<1240&&p.x>3320&&p.x<3790)return '乘伞台回街面，或向左走找木梯';
    if(p.y>1240)return this.solved(z)?'旧库门已开 · 留意青灯':'旧库的钥匙藏在'+z.actor+'的手艺里';
    if(p.y>=1120&&p.y<=1240)return z.id===14&&!d.pegs.includes(1)?'龙骨在井底，跳起下砸':'留意石缝里的金光　·　旧库还在下方';
    if(z.id===12&&p.y<519&&!this.solved(z))return '跳过三个飘带光环　'+d.rings.length+'/3';
    if(d.done.length===4&&!r.j.role.d?.ending&&z.id===14&&p.y>750)return p.x>z.ship.x?'← 回到船边登船救人':'去码头尽头登船，救下孩子们 →';
    if(this.solved(z))return count===3?(d.taught.includes(z.id)?'':(z.sign<0?'向右':'向左')+'回去找'+z.actor+'传艺'):'屋上、井下和旧库各一件旧物　'+count+'/3';
    const aim=z.objects.find(a=>!this.seats(a));
    return aim&&p.x>aim.x?'← '+z.task:z.task+' →';
  }
  step(dt,i){
    const r=this.r,p=r.j.p,z=this.zone(),d=this.d;
    for(const o of this.lifts){
      const y=o.b.y;
      if(r.j.role?.duel&&Math.abs(o.b.x-r.j.role.duel.x)<320){o.b.y=o.to;o.b.dy=0;continue;}
      o.b.y=o.from+(o.to-o.from)*clamp((1-Math.cos(r.tick*2*Math.PI/o.cycle))*.68-.18,0,1);
      o.b.dy=o.b.y-y;
    }
    for(const {b,left,range} of this.ferries){
      const x=b.x,y=b.y;
      b.x=left+range*(.5+.5*Math.sin(r.tick*1.5));b.dx=b.x-x;
      b.y=1163+7*Math.sin(r.tick*2.84);b.dy=b.y-y;
    }
    this.cool=Math.max(0,this.cool-dt);this.launch=Math.max(0,this.launch-dt);
    if(!z){this.hops=null;return false;}
    const section=clamp(Math.floor((p.x-z.start)*z.sign/197.34),0,11);
    d.traced??={};d.traced[z.id]=(d.traced[z.id]||0)|(1<<section);
    if(!r.j.role?.duel&&!d.seen.includes(z.id)){
      d.seen.push(z.id);
      r.j.toast(z.actor+' · '+z.ask,4.15);
    }
    if(this.hops&&r.tick>=this.hops.t){
      if(!p.grounded&&Math.abs(this.hops.o.x-p.x)<65)r.j.press('rise');
      this.hops=null;
    }
    if(r.auto?.land&&this.action()===r.auto.land)this.use();
    if(r.j.pending.jump&&!this.launch){const o=this.action();if(o?.kind==='wind')this.soar(o);}
    if(z.id===12)for(const o of z.objects){
      if(!this.seats(o)&&Math.hypot(o.x-p.x,o.y-p.y)<61)this.pulse(o);
    }
    for(const o of z.treasures){
      if(this.found(o))continue;
      if(Math.hypot(o.x-p.x,o.y-p.y)<43)this.prize(o);
    }
    return false;
  }
  draw(s,x,y,halo){LandArt.draw(this,s,x,y,halo);}
  front(s,halo){LandArt.front(this,s,halo);}
}

// Static ornaments are drawn once on a small, integral pixel grid. All movement,
// sparks and labels stay in world space so the camera can pass through each room.
const LandArt=(()=>{
  const {floor,round,sin,cos,abs,min,max,sqrt,PI}=Math;
  const K='#100e24',D='#442237',B='#9f4826',O='#e18a34',Y='#ffd458',W='#fff8ce',
    C='#72ffed',T='#0e817f',J='#225681',R='#db2a34',A='#ff7047',H='#6b1c33';
  const colors=[R,T,O],light=[A,C,Y],cache=new Map();
  let g;
  function dot(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(round(x),round(y),w,h);
  }
  function line(x,y,u,v,c,w=1){
    const n=max(1,round(max(abs(x-u),abs(y-v)))),h=w>>1;
    for(let i=0;i<=n;i++)dot(x-h+(u-x)*i/n,y-h+(v-y)*i/n,w,w,c);
  }
  function disk(x,y,a,b,c){
    for(let h=-b;h<=b;h++){
      const k=round(a*sqrt(1-h*h/((b+.12)*(b+.12))));
      dot(x-k,y+h,k*2+1,1,c);
    }
  }
  function trim(x,y,w,h){
    dot(x,y,w,h,K);dot(x+1,y+1,w-2,h-2,D);dot(x+1,y+1,w-3,h-3,B);
    dot(x+1,y+1,w-2,1,Y);dot(x+1,y+2,1,h-3,O);
  }
  function gem(x,y,n,c){
    for(let i=-n;i<=n;i++){const w=n-abs(i);dot(x-w,y+i,w*2+1,1,i<0?W:c);}
    dot(x,y,1,2,W);
  }
  function tassel(x,y,n){
    gem(x,y,4,Y);dot(x-3,y+4,7,n,H);dot(x-2,y+4,4,n,R);dot(x-2,y+5,2,n-1,A);
    dot(x-3,y+7,7,2,Y);
  }
  function stamp(key,x,y,paint,w=150,h=204){
    let canvas=cache.get(key);
    if(!canvas){
      canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const old=g;g=canvas.getContext('2d');g.translate(w/2,h-12);
      paint();g=old;cache.set(key,canvas);
    }
    g.drawImage(canvas,round(x-w/2),round(y-h+12));
  }
  function face(k){
    const lo=colors[k],hi=light[k];
    for(const s of [-1,1]){
      for(let i=0;i<31;i++){
        const u=s*(19+i),v=-29-19*sin(i*.068);
        dot(u,v-1,2,6,K);dot(u,v,2,3,i%7>3?Y:lo);
      }
      disk(s*27,0,7,10,K);disk(s*27,0,5,8,Y);
      tassel(s*32,9,17);
    }
    disk(0,0,30,33,K);disk(0,-1,28,31,Y);disk(0,0,27,30,D);
    disk(0,1,25,28,lo);disk(0,4,22,24,hi);disk(0,7,20,22,lo);
    for(const s of [-1,1]){
      // Raised eyebrows, white cheeks and divided forehead markings.
      for(let i=0;i<17;i++){
        const x=s*(4+i),q=round((i/16)**1.7*10);
        dot(x,-8-q,1,8,W);dot(x,-6-q,1,7,K);
        dot(x,6+round(sin(i*.27)*3),1,round(14-i*.56),W);
        dot(x,8+round(sin(i*.32)*3),1,5,K);
      }
      disk(s*12,1,9,6,K);disk(s*12,1,6,3,W);disk(s*11,1,3,3,K);
      dot(s*11,0,2,2,Y);line(s*3,-5,s*5,9,K,2);
      line(s*5,-17,s*9,-22,k===1?Y:W,3);
    }
    gem(0,-16,6,k===2?R:Y);
    line(0,-8,0,6,hi,3);disk(0,10,6,3,K);dot(-3,9,7,2,W);
    disk(0,17,11,5,K);dot(-6,15,13,3,hi);dot(-5,16,11,1,W);
    line(-6,23,0,27,K,2);line(6,23,0,27,K,2);
    trim(-27,-37,54,9);
    for(let i=-2;i<=2;i++){const x=i*10,y=-39-(2-abs(i))*4;disk(x,y,6,6,K);disk(x,y,5,5,lo);gem(x,y,3,Y);}
  }
  function parasol(phase){
    trim(-2,-103,6,103);trim(-7,-20,15,7);
    disk(0,-108,4,4,Y);dot(-2,-116,4,9,K);
    for(let x=-64;x<=64;x++){
      const y=round(-105+(x/64)**2*27),bottom=round(-72+cos(x*.245)*2);
      if(phase>0){
        dot(x,y-2,1,bottom-y+5,K);
        const c=phase===1?'#efd8ae':phase===2?'#ce2732':'#ed3037';
        dot(x,y,1,bottom-y,abs(x)>50?(phase===1?O:H):c);
        if(abs(x)<54)dot(x,y+2,1,3,phase===1?W:A);
        dot(x,bottom-4,1,2,Y);
      }
    }
    for(let i=-5;i<=5;i++){
      const x=i*12.6,b=-72+cos(x*.245)*2;
      line(0,-106,x,b,phase>0?B:K,3);
      line(0,-106,x,b,phase===1?O:Y);
      if(i%2)tassel(x,b+4,10);
    }
    line(-64,-78,0,-105,K,3);line(0,-105,64,-78,K,3);
    line(-64,-78,0,-105,Y);line(0,-105,64,-78,Y);
    if(phase>=2)for(const f of [-43,-24,21,36]){
      const y=-84+3*sin(f);
      for(let i=0;i<5;i++)disk(f+cos(i*1.256)*3,y+sin(i*1.256)*3,1,1,W);
      dot(f-1,y-1,3,3,Y);
    }
  }
  function ship(repaired){
    trim(-3,-146,7,128);trim(37,-118,6,103);
    for(const [dx,w,h] of [[-3,63,90],[38,46,65]]){
      const top=-35-h;
      for(let k=0;k<6;k++){
        const y=top+k*h/6,b=round(w*(.64+.32*sin(k*.48)));
        if(repaired||k===5){
          for(let i=0;i<h/6;i++){
            const u=round(dx-b+4*sin(i*.25));
            dot(u,y+i,b,1,H);dot(u+2,y+i,b-4,1,R);
            dot(u+6,y+i,5,1,A);
          }
        }
        trim(dx-b-4,y-3,b+9,5);
      }
      gem(dx,top-10,4,Y);
    }
    for(let i=0;i<=27;i++){
      const n=round(105-i*1.4);
      dot(-n,-28+i,n*2,1,K);dot(-n+4,-28+i,n*2-8,1,i%7===0?O:B);
    }
    trim(-110,-33,220,10);
    for(const s of [-1,1]){
      line(s*76,-22,s*111,-49,K,10);line(s*76,-22,s*111,-49,O,6);
      line(s*74,-25,s*111,-52,Y,2);gem(s*111,-51,5,Y);
    }
    for(let i=-3;i<=3;i++)gem(i*19,-16,4,Y);
  }
  function keepsake(k){
    // The chest is a brocade pouch. Its chased emblem identifies the keeper.
    disk(0,0,21,21,K);disk(0,-1,19,19,Y);disk(0,0,18,18,B);disk(0,0,16,16,H);
    if(k===0){
      for(let i=-4;i<=4;i++)line(0,10,i*3,-12+abs(i)*2,i%2?Y:W,2);
      gem(0,8,4,Y);
    }else if(k===1){
      trim(-9,-10,19,20);dot(-6,-8,13,15,W);
      for(let i=0;i<12;i++)dot(-6+i,sin(i*.5)*3,2,2,T);
    }else if(k===2){
      for(let i=-12;i<=12;i++)dot(i,-10+floor(i*i/20),1,10-floor(i*i/20),abs(i)%4?A:Y);
      trim(-2,0,5,13);
    }else{
      disk(0,0,12,12,K);disk(0,0,11,11,W);
      line(7,-7,0,0,R,5);line(-7,7,0,0,T,5);
    }
    tassel(0,22,9);
  }
  function post(o,land,s,t,halo){
    const {z,index:i}=o,{d}=land;
    const x=round(o.x),y=round(o.y),on=land.seats(o),solved=land.solved(z);
    const near=abs(land.r.j.p.x-x)<68&&abs(land.r.j.p.y-y)<54;
    g.save();g.translate(x,y);
    switch(o.kind){
      case 'actor':{
        const visit=d.taught.includes(z.id),dx=near?(Math.sign(x-land.r.j.p.x)||-z.sign)*42:0;
        halo(g,dx,-39,46,z.color);
        g.save();g.translate(dx,0);g.scale(-z.sign*1.36,1.36);
        drawProp(g,'npc',[2,6,3,4][z.id-11],visit,t);
        g.restore();
        s.tag(z.actor+(visit?' ✓':''),dx,-89,visit?55:42,z.color,12);
        if(!solved)gem(dx,-113+sin(t*4)*3,5,Y);
        break;
      }
      case 'face':{
        const k=d.faces[i];
        stamp('stage',0,0,()=>{
          for(const sign of [-1,1]){
            trim(sign*45-5,-136,11,137);trim(sign*45-8,-25,17,21);
            tassel(sign*54,-112,27);
          }
          trim(-57,-133,114,12);trim(-43,-39,86,12);trim(-59,-7,118,8);
          for(let m=-4;m<=4;m++)gem(11*m,-127,3,Y);
        });
        halo(g,0,-78,70,on?'#37fddd':light[k]);
        g.save();g.translate(0,-78+round(sin(t*2+i)*2));
        const q=(t-(o.flip??-1))/.34;
        if(q<1)g.scale(.15+.85*abs(cos(PI*q)),1);
        stamp('face'+k,0,44,()=>{g.translate(0,-44);face(k);});
        g.restore();
        s.tag(on?land.names[i]+' · 成':land.names[k]+' → '+land.names[i],0,-159,61,on?C:W,13);
        break;
      }
      case 'parasol':{
        halo(g,0,-75,90,'#ff7343');
        stamp('parasol'+d.oil,0,0,()=>parasol(d.oil));
        trim(-68,-26,136,12);trim(-56,-14,10,14);trim(46,-14,10,14);
        if(!solved){
          s.tag(land.jobs[d.oil]+'  '+d.oil+'/3',0,-165,92,W,13);
          s.box(-85,-150,170,20,K,B);
          const w=round(154*land.width());
          dot(-w,-145,w*2,10,O);dot(-w,-145,w*2,4,Y);
          const a=round((land.needle()-.5)*154);
          dot(a-3,-151,7,22,K);dot(a-1,-151,3,22,W);
        }else s.tag('御风',0,-139,49,C,13);
        break;
      }
      case 'wind':{
        if(z.id===13&&!solved)break;
        halo(g,0,-43,63,z.color);
        for(let k=0;k<36;k++){
          const v=(t*80+k*11)%130,u=sin(t*3+k*8)*37;
          dot(u,-v,2,4,k%3?z.color:W);
        }
        for(let k=0;k<3;k++)for(let a=-11;a<=11;a++){
          const v=-78+abs(a)*.8+15*k-6*sin(t*5);
          dot(a,v,2,4,k===1?W:C);
        }
        for(const a of [-31,31]){trim(a-7,-26,14,26);gem(a,-28,7,Y);}
        break;
      }
      case 'ring':{
        halo(g,0,-50,68,on?'#63f7da':'#ff954f');
        for(let k=0;k<57;k++){
          const a=k*PI*2/57+t*.21;
          dot(cos(a)*34-2,sin(a)*44-51,5,5,K);
          dot(cos(a)*34-2,sin(a)*44-52,4,4,on?C:k%4?Y:W);
        }
        if(!on)gem(0,-50+sin(4*t)*6,9,Y);
        s.tag(on?'已接':'断带 '+(i+1),0,-118,59,on?C:W,12);
        break;
      }
      case 'peg':{
        halo(g,0,-56,61,on?'#57feff':'#ff9944');
        trim(-42,-16,84,18);trim(-34,-35,68,22);
        const h=on?34:71;
        trim(-12,-h,24,h);trim(-21,-h-8,42,12);gem(0,-h+4,4,on?C:Y);
        for(const a of [-29,29]){trim(a-7,-47,14,45);gem(a,-36,4,Y);}
        if(!on)for(let k=0;k<8;k++)dot(-9+k,-95+k+sin(t*5)*4,19-2*k,2,Y);
        s.tag(land.join[i]+(on?' · 成':''),0,on?-111:-124,on?76:48,on?C:W,13);
        break;
      }
      case 'ship':{
        const h=solved?round(sin(t*2)*3):0;
        stamp('ship'+solved,0,h,()=>ship(solved),244,176);
        if(solved)for(let k=0;k<42;k++)dot(k,-146+sin(k*.21+t*3)*4,1,13-floor(k*.24),k%6?R:Y);
        if(d.done.length===4)s.tag('登船救人',0,-175,82,amber,14);
        break;
      }
      case 'crack':
        if(o.tile&&!o.tile.gone){
          halo(g,0,-94,52,'#f99728');
          for(let h=1;h<173;h+=3){
            const q=sin(h*.09)*10+sin(h*.33)*4;
            dot(q-3,-h,8,4,B);dot(q-2,-h,5,4,Y);dot(q,-h,2,4,W);
          }
          for(let a=0;a<o.tile.hits;a++)line(0,-55-55*a,22-40*a,-39-55*a,Y,3);
        }
        break;
      case 'door':
        halo(g,0,-158,34,solved?'#65f9ff':'#ff623e');gem(0,-158,8,solved?C:R);
        if(!solved)s.tag('旧库',0,-54,43,W,12);
        break;
      case 'relic':
        if(!land.found(o)){
          const h=-48+round(sin(3*t+i)*5);
          halo(g,0,h,55,'#ffb63d');stamp('relic'+z.id,0,h+37,()=>{g.translate(0,-37);keepsake(z.id-11);});
          s.tag(z.relics[i%3][0],0,h-46,66,W,12);
        }
        break;
    }
    g.restore();
  }
  function draw(land,s,x,y,halo){
    if(x+640<-7580||x>-2490&&x+640<2640)return;
    const r=land.r,t=r.tick;
    g=s.g;
    const visible=(u,v)=>u>x-133&&u<x+773&&v>y-34&&v<y+556;
    // Unspool the route along the mural, knot by knot.
    if(x<-5056&&y<440){
      const rings=land.zones[1].objects;
      for(let i=0;i<2;i++){
        const a=rings[i],b=rings[i+1],on=land.seats(a)&&land.seats(b);
        if(a.x<x-44||b.x>x+684)continue;
        for(let k=0;k<119;k++){
          if(!on&&k%13>5)continue;
          const q=k/119,u=a.x+(b.x-a.x)*q,v=a.y+(b.y-a.y)*q-49+sin(t*3+q*9)*24*sin(q*PI);
          dot(u,v,3,9,K);dot(u,v,3,7,on?T:B);dot(u,v+2,3,2,on?C:Y);
        }
      }
    }
    for(const {b} of land.ferries)if(visible(b.x+90,b.y)){
      for(let n=0;n<24;n++){
        const size=round(104-n*1.42);
        dot(b.x+90-size,b.y+6+n,size*2,1,n%7===0?Y:D);
      }
      for(let k=0;k<2;k++){
        const sign=k*2-1,u=b.x+90+sign*84;
        line(u,b.y+13,u+sign*20,b.y-17,K,8);line(u,b.y+13,u+sign*20,b.y-17,O,4);
        gem(u+sign*20,b.y-21,6,Y);
      }
    }
    for(const {b,to} of land.lifts)if(visible(b.x+59,b.y)){
      const u=b.x+59,v=b.y;
      for(const sign of [-1,1]){
        const a=u+sign*46;
        dot(a,max(to-54,y),2,max(0,min(v,y+360)-max(to-54,y)),O);
        trim(a-5,v-14,10,16);
        gem(a,v-15,4,Y);
      }
      if(b.x>2832){
        g.save();g.translate(round(u),round(v+88));g.scale(.65,.65);
        stamp('parasol3',0,0,()=>parasol(3));g.restore();
      }
    }
    for(const o of land.things)if(visible(o.x,o.y))post(o,land,s,t,halo);
    if(visible(6120,816)&&abs(r.j.p.y-816)<55){
      if(!land.d.pegs.includes(1))s.tag('↓ 龙骨',6070,682,57,W,12);
      if(!land.d.pegs.includes(2))s.tag('↑ 桅座',6163,682,57,W,12);
    }
    if(visible(3696,816)){
      for(let k=0;k<8;k++)dot(3630+20*k,800-88*sin(k*PI/7),4,4,k===floor(t*7)%8?W:Y);
    }
    // Once the warning reaches the river, red umbrellas remain on the rocks.
    if(land.d.done.includes(13)&&x>2150&&x<5300&&y>750)for(const u of [3290,3920,4510,4810]){
      if(!visible(u,1192))continue;
      g.save();g.translate(u,1192);g.scale(.73,.73);
      stamp('parasol3',0,0,()=>parasol(3));g.restore();
    }
  }
  function front(land,s,halo){
    const z=land.zone();if(!z)return;
    const r=land.r,x=round(r.j.camera),y=round(r.top),t=r.tick;
    g=s.g;g.save();
    // Highlights sit in front of the fighter so the next press is always readable.
    const o=land.action();
    if(o&&o.kind==='face'){
      const k=land.d.faces[o.index];
      for(const sign of [-1,1])gem(o.x+sign*43,o.y-99+sin(t*5)*4,5,light[k]);
    }
    if(o?.kind==='peg'&&!land.seats(o)){
      const x=o.x,y=o.y;
      trim(x-28,y-20,56,20);trim(x-10,y-44,20,40);trim(x-15,y-47,30,9);gem(x,y-30,4,Y);
    }
    if(z.id===13||z.id===14){
      const sea=z.id===14?862:1226;
      if(y+380>sea&&y<sea+66){
        dot(x-6,sea,655,39,'#0a344b98');
        for(let n=0;n<66;n++){
          const u=x+((n*177+t*25-x*.2+6000)%682)-22;
          const v=sea+sin(t*4+n)*4+(n%5)*6;
          dot(u,v,6+n%14,2,n%4?'#4bc8db':'#dfffff');
        }
      }
      if(z.id===13&&y<950){
        for(let i=0;i<58;i++){
          const a=x+((i*91.73+t*24-x*.37+9800)%647),b=y+((i*53+t*255-y*.67+9000)%384)-14;
          dot(a,b,1,9,'#aee5ff66');dot(a+1,b+8,1,6,'#c1f4ff55');
        }
      }
    }else if(z.id===12){
      for(let i=0;i<44;i++){
        const u=x+(i*219-t*59-x*.18+999000)%660-10,v=y+(i*119+sin(i+t)*13-y*.53+8000)%367;
        dot(u,v,3+i%6,1,'#ffda7fa6');
      }
    }else{
      for(let i=0;i<20;i++){
        const u=x+(i*177+t*9-x*.28+8000)%660-10,v=y+(i*67+t*23-y*.32+8000)%375;
        dot(u,v,4,2,'#ff98c7');dot(u+round(sin(t*3+i)*2),v-1,3,1,'#ffe1dd');
      }
    }
    g.restore();
  }
  return {draw,front};
})();
