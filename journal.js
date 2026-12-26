// 百工游记。每一跨页都是旅途中随手记下的见闻，直接读取当前存档。
;(() => {
  'use strict';
  const black='#372623', sepia='#72421e', red='#a42e1e', teal='#175349', gold='#ffe7ac';
  const headings=['镇上','夜渡','木作','制瓷','织锦','拾遗'];
  const patterns=[['菱花纹','回字纹','卷云纹'],['葵花纹','莲瓣纹','水波纹'],['菱花锦','山川锦','繁星锦']];
  const lines=['船板合榫，擦过礁石也无妨。','釉色映光，远远便能接到灯。','新锦作帆，能更快再加速。'];
  const hints=['去水车西边的木台取榫头。','青釉石落在窑东边的高台。','梭子挂在东边最高的织架上。'];
  const techniques=['上下调准榫头，敲两锤合木。','金区蓄热，见提示再松手。','认准锦样，选线再引梭。'];
  const count=m=>m.toString(2).split('1').length-1;
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const round=Math.round;
  function shape(g,fill,x,y,w,h){
    g.fillStyle=fill;g.fillRect(round(x),round(y),w,h);
  }
  function write(g,str,x,y,size=15,color=black,width=230,align='center'){
    g.font='bold '+size+'px "KaiTi","STKaiti","Songti SC","Microsoft YaHei",serif';
    g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
    g.fillText(str,x,y,width);
  }
  function star(g,x,y,c,r=4){
    for(let i=-r;i<=r;i++)shape(g,c,x-r+Math.abs(i),y+i,2*(r-Math.abs(i))+1,1);
  }
  function seal(g,x,y,capt){
    g.save();g.translate(x,y);g.rotate(.07);
    shape(g,red,-11,-13,22,28);shape(g,red,-13,-11,26,24);
    g.strokeStyle=gold;g.lineWidth=1;g.strokeRect(-10.5,-11.5,21,25);
    write(g,capt[0],0,-4,12,gold);write(g,capt[1],0,7,12,gold);
    for(let i=0;i<12;i++)shape(g,'#ffeab784',-11+(i*17)%23,(i*67)%25-11,1,1);
    g.restore();
  }
  function title(g,x,str,mark){
    write(g,str,x-5,66,23,black,185);
    if(mark)seal(g,x+97,64,mark);
    shape(g,'#b88647',x-96,82,192,1);
    star(g,x-97,82,sepia,2);star(g,x+97,82,sepia,2);
  }
  function button(g,x,label,focus){
    const y=243,c=focus?red:teal;
    shape(g,'#4826204a',x-77,y-11,156,29);
    shape(g,c,x-75,y-16,150,30);shape(g,c,x-79,y-12,158,22);
    g.strokeStyle='#fbd49d';g.lineWidth=1;g.strokeRect(x-74.5,y-13.5,149,25);
    for(const side of [-1,1])star(g,x+side*69,y-1,gold,2);
    write(g,label,x,y,15,'#fff1ce',126);
  }
  const palette={
    '#':'#48202b','+':'#864129','s':'#b45b23','o':'#f7982d','g':'#ffcc55',
    'c':'#fff3cf','r':'#b62824','m':'#df6251','w':'#fffdf2','b':'#193d48',
    't':'#238b82','p':'#65d4ba','a':'#d0eee4','l':'#875087','v':'#df91c1'
  };
  const pictures={
    cat:[
      '    ##         ##   ','    #o##  ### #o#   ','    #cmg##ogs#gr#   ','    #cmogosogogm#   ',
      '   #socccogogoccg#  ','   #gccc#ccccc#cc#  ','   #occw#ccmcc#wc#  ','  ++cmmcc#ccc#cmc++ ',
      ' +  #ccccc###ccc#  +','     ##ccccccc##    ',' ##  #trr###rrt#    ','#go##oo##ggg##oo#   ',
      '#oo#sgooc#g#ccog#   ',' #oogogcccccccgo#   ','  ##ooscccccccso#   ','    #ccco#ooo#cc#   ',
      '    #############   '
    ],
    ship:[
      '                      ##     ','                    #sgg#    ','                #+   #g#     ',
      '      ########## +   #s#     ','    ##ossossoos+# +  #m#     ','   #+gggggggggggg+# ###      ',
      '   #++soooo+osso++#  # #    #','   #g+s+oss+o+so+s#  # # ###o',
      '   #g+r+ogr+o+ro+g#  # ##go+ ','#  #g+o+ogg+g+go+g# ###ggo+  ',
      'o##gossoooosoosooo##ggoss#   ',' +oogggooooogggggggsoos+#    ',
      '  #++ssoosssooooosss++#      ','  ###################        ',
      '  tt  pp t  ppppppp ttt  t   ','    ptttttt ppp   pppp       '
    ],
    bell:[
      '       ##       ','      #gg#      ','     #goos#     ','    ##s++s##    ',
      '   #googggos#   ','  #+ssooosss+#  ','  #oggggggggs#  ','  #s++tpt+++s#  ',
      '  #go#pap#sog#  ','  #s++tpt+++s#  ',' #gossssssssog# ','#s+googggoog++s#',
      ' ##ss++++++ss## ','   ###gggg###   ','      #gg#      ','       #r#      ',
      '      #rmr#     ','      mrrm#     '
    ],
    blossom:[
      '     #     ','    #g#    ',' #  #c#  # ','#m##gcg##m#',' #rmgcggr# ',
      '  #rgggm#  ','##t#rrr#t##','  #ptttp#  ','   #####   '
    ]
  };
  function sketch(g,id,x,y,scale){
    const rows=pictures[id];
    const startX=x-rows[0].length*scale/2,startY=y-rows.length*scale/2;
    rows.forEach((line,i)=>{
      for(let k=0;k<line.length;k++)if(palette[line[k]])shape(g,palette[line[k]],startX+k*scale,startY+i*scale,scale,scale);
    });
  }
  function sprite(g,kind,s,x,y,scale=1,open=true){
    g.save();g.translate(x,y);g.scale(scale,scale);drawProp(g,kind,s,open,.7);g.restore();
  }
  function caption(g,x,msg){write(g,msg,x,210,15,teal,223);}
  function step(g,x,y,label,done){
    star(g,x,y,done?red:sepia,5);
    if(!done)star(g,x,y,'#ffe4ad',3);
    write(g,label,x+13,y,15,done?teal:sepia,200,'left');
  }
  function focus(g,x,y,width){
    shape(g,'#b4793636',x,y-11,width,21);
    shape(g,red,x-2,y-11,3,21);
  }
  function sheet(){
    const c=document.createElement('canvas');c.width=640;c.height=360;
    return c;
  }
  class Journal {
    constructor(journey){
      this.j=journey;
      this.page=0;
      this.zone=journey.z<5?journey.z:3;
      this.treasure=journey.data.trinkets.at(-1)??3;
      this.names=Streets.names;
      this.front=sheet();this.back=sheet();
      this.flip=0;this.direction=1;this.cached='';
    }
    pageTurn(n){
      const to=(this.page+n+headings.length)%headings.length;
      if(to===this.page)return;
      this.page=to;this.direction=n<0?-1:1;this.flip=this.cached&&!motion.matches?1:0;
      [this.front,this.back]=[this.back,this.front];
      this.cached='';
      sound.play('switch');
    }
    pick(offset){
      if(this.page===5)this.zone=(this.zone+offset+5)%5;
      else if(this.page===0)this.treasure=(this.treasure+offset+5)%5;
      else return;
      sound.play('click');
    }
    destinations(){
      const d=this.j.data;
      const cave=d.seen.includes(4);
      if(this.page===0){
        const pending=[0,1,2].find(z=>!d.fixed.includes(z));
        const next=pending??3;
        const cat=d.cat&&(this.treasure!==4||cave)?this.treasure:3;
        return [[next,pending===undefined?'回镇看灯':'去'+places[next]],[cat,!d.cat?'回镇摸摸团子':this.treasure===4&&!cave?'去镇东找古门':'去'+places[cat]]];
      }
      if(this.page===1)return [[5,d.lotus.length===9?'去赛船':'登上乌篷船'],cave?[4,'去藏影窟']:[3,'去镇东找古门']];
      if(this.page===5){
        const place=this.zone===4&&!cave?3:this.zone;
        return [[place,place!==this.zone?'去镇东找古门':'去'+places[place]]];
      }
      const z=this.page-2;
      const canTeach=d.fixed.includes(z)&&canDemonstrate(d,z)&&!d.taught.includes(z);
      return [[z,'去'+places[z]],[3,canTeach?'回镇传艺':'回百工镇']];
    }
    key(code){
      if(code==='Escape'||code==='KeyB')return 'close';
      if(['KeyD','ArrowRight','Space'].includes(code))this.pageTurn(1);
      if(['KeyA','ArrowLeft'].includes(code))this.pageTurn(-1);
      if(['KeyW','ArrowUp'].includes(code))this.pick(-1);
      if(['KeyS','ArrowDown'].includes(code))this.pick(1);
      if(['Digit1','Enter','KeyF'].includes(code))return this.destinations()[0][0];
      if(code==='Digit2')return this.destinations()[1]?.[0];
    }
    tap(x,y){
      if(x>555&&y<46)return 'close';
      if(y>296){
        if(x<167)this.pageTurn(-1);
        if(x>473)this.pageTurn(1);
        return;
      }
      if(this.page===5&&x>61&&x<295&&y>88&&y<220){
        this.zone=Math.min(4,Math.floor((y-88)/26));sound.play('click');return;
      }
      if(this.page===0&&x>=65&&x<290&&y>88&&y<167)return Math.floor((x-65)/75);
      if(this.page===0&&x>342&&x<576&&y>157&&y<220){
        this.treasure=Math.floor((x-342)*5/234);sound.play('click');return;
      }
      if(y>220&&y<275){
        if(x>87&&x<269)return this.destinations()[0][0];
        if(x>364&&x<546)return this.destinations()[1]?.[0];
      }
      if(x<59)this.pageTurn(-1);
      if(x>583)this.pageTurn(1);
    }
    home(g,d){
      const done=d.fixed.length;
      title(g,178,'百工夜游',done===3?'重燃':'游记');
      for(let z=0;z<3;z++){
        const x=102+z*75,l=d.fixed.includes(z);
        sprite(g,'shop',z,x,140,.52,l);
        write(g,places[z],x,154,14,l?teal:sepia,70);
        if(l)star(g,x+27,112,red,4);
      }
      write(g,'重开工坊 '+done+'/3　传艺 '+d.taught.length+'/3',178,184,17);
      caption(g,178,done===3?'小满在镇里等你看灯。':'点上面的工坊，想去哪家都行。');
      title(g,457,'团子的宝匣',d.trinkets.length===5?'锦衣':'寻珍');
      sketch(g,'cat',380,122,3);
      if(d.trinkets.length===5)seal(g,398,146,'百花');
      write(g,d.cat?'小猫藏物 '+d.trinkets.length+'/5':'小满身边有只橘猫。',490,108,15,black,155);
      write(g,!d.cat?'摸摸它，它认得路。':d.trinkets.length===5?'一身新锦，好精神！':'跟它走，等它刨土。',490,134,15,teal,155);
      for(let s=0;s<5;s++){
        const x=366+s*46,found=d.trinkets.includes(s);
        if(this.treasure===s)focus(g,x-19,180,39);
        write(g,['木','瓷','锦','镇','窟'][s],x,181,16,found?red:sepia,40);
        if(found)star(g,x,164,red,3);
      }
      const i=this.treasure;
      caption(g,457,d.trinkets.includes(i)?'已拾得 · '+this.names[i]:d.cat?places[i]+'还藏着一件宝贝。':'集齐五件，给团子披上百花锦。');
    }
    water(g,d){
      const lit=d.lotus.length,cave=d.seen.includes(4),won=d.bells>=3;
      title(g,178,'月桥渡',lit===9?'竞渡':'灯信');
      sketch(g,'ship',105,124,3);
      write(g,'河灯 '+lit+' / 9',223,106,17,black,133);
      write(g,d.record?'最快 '+d.record.toFixed(2)+' 秒':lit===9?'九盏齐，试试竞渡':'驾船靠近花灯',225,132,14,teal,133);
      for(let i=0;i<9;i++){
        const x=78+i*25;
        if(d.lotus.includes(i))sketch(g,'blossom',x,165,2);
        else {star(g,x,165,sepia,5);star(g,x,165,'#ffe7ba',4);}
      }
      write(g,lit===9?'外公的信'+(d.voyages?'　竞渡 '+d.voyages+' 回':''):lit>=3?'外公的字条':'点亮三盏，找找灯里的字条。',178,189,15,red);
      caption(g,178,d.letter?'小满，轮到你把灯传给别人了。':lit===9?'回镇把信交给小满。':lit>=3?'给小满，留一盏灯。':'点亮九盏，还能赛船。');
      title(g,457,'藏影窟',won?'和鸣':'寻音');
      sketch(g,'bell',383,126,3);
      write(g,'五音回响',491,111,18,black,158);
      write(g,'应答 '+d.bells+' / 3',491,137,16,teal,145);
      write(g,won?'编钟齐鸣，山谷有了回声。':cave?'去洞口找小满，听一听钟声。':'百工镇东边，屋顶藏着一道门。',457,178,15);
      caption(g,457,won?'回镇找小满放烟花。':cave?'看亮起的顺序，依次敲钟。':'沿着两层木台跳上去。');
    }
    craft(g,d,z){
      const done=d.fixed.includes(z),given=d.taught.includes(z),has=canDemonstrate(d,z);
      const n=d.made[z];
      title(g,178,places[z],d.perfect.includes(z)?'妙手':done?'开张':'访师');
      sprite(g,'shop',z,112,155,.64,done);
      write(g,keepers[z]+'的手艺',224,109,16,black,147);
      write(g,'花样 '+Math.min(n,3)+'/3　制成 '+n+' 件',223,133,14,teal,145);
      for(let k=0;k<3;k++){
        const x=102+k*75;
        if(k===n%3)focus(g,x-32,177,64);
        write(g,patterns[z][k],x,178,15,n>k?teal:sepia,70);
        if(n>k)star(g,x,160,red,3);
      }
      caption(g,178,!d.items.includes(z)?hints[z]:techniques[z]);
      title(g,457,'手艺有传人',given?'传艺':'师徒');
      sprite(g,'npc',z,388,151,.95,true);
      sprite(g,'npc',3,436,151,.96,given);
      write(g,apprentices[z],516,109,17,black,90);
      write(g,given?'已出师':'盼着拜师',515,135,15,teal,115);
      step(g,359,169,'旧匣 · '+legends[z][0],has);
      step(g,359,191,beasts[z]+'的兽印',d.boss.includes(z));
      caption(g,457,given?lines[z]:!has?'去高台开旧匣，找回手记。':done?'带着旧物回镇找'+apprentices[z]+'。':'修好工坊，就能回镇传艺。');
    }
    notes(g,d){
      const z=this.zone,got=d.memo.includes(z);
      title(g,178,'屋脊追萤','竞时');
      for(let i=0;i<5;i++){
        const y=101+26*i;
        if(z===i)focus(g,68,y,222);
        write(g,places[i],104,y+1,15,black,66);
        for(let n=0;n<5;n++){
          const x=148+n*13;
          star(g,x,y,d.glow[i]&(1<<n)?red:sepia,4);
          if(!(d.glow[i]&(1<<n)))star(g,x,y,'#ffe7ba',3);
        }
        const time=d.times[i];
        write(g,time?time.toFixed(2)+' 秒':count(d.glow[i])+'/5',246,y+1,14,teal,69);
      }
      title(g,457,'旧匣拾遗',d.memo.length===5?'全卷':'手记');
      sprite(g,'chest',z,383,139,1.15,got);
      write(g,got?legends[z][0]:'待寻的残页',484,105,17,red,150);
      write(g,places[z]+' · 手记 '+d.memo.length+'/5',484,131,15,teal,165);
      const note=got?legends[z].slice(1):['这页还空着。','找找'+places[z]+'高处的旧匣。'];
      note.forEach((s,i)=>write(g,s,457,164+24*i,15));
      caption(g,457,d.times[z]?'追萤成功，金萤已伴你同行。':d.glow[z]===31?'回到西边第一只萤火处计时。':'碰一碰屋顶的金萤，跳台会亮。');
      write(g,'点左页地名，翻看各地手记',457,244,14,sepia,214);
    }
    paint(g,img,mobile){
      const d=this.j.data;
      g.imageSmoothingEnabled=true;g.drawImage(img,0,0,640,360);g.imageSmoothingEnabled=false;
      if(this.page===0)this.home(g,d);
      else if(this.page===1)this.water(g,d);
      else if(this.page===5)this.notes(g,d);
      else this.craft(g,d,this.page-2);
      this.destinations().forEach(([z,label],i)=>{
        button(g,i?457:178,(mobile?'':(i+1)+'  ')+label,this.j.z!==z);
      });
    }
    draw(painter,dt,mobile){
      const g=painter.g;
      // 记录页的内容变化再重绘纸面，翻页时只变换两张已排好的跨页。
      const stamp=[this.j.z,this.page,this.zone,this.treasure,mobile,JSON.stringify(this.j.data)].join('|');
      if(this.cached!==stamp){
        this.paint(this.front.getContext('2d'),painter.art.book,mobile);
        this.cached=stamp;
      }
      this.flip=Math.max(0,this.flip-dt/.255);
      g.save();g.drawImage(this.front,0,0);
      if(this.flip>0){
        const forward=this.direction>0,f=this.flip;
        const k=Math.cos((1-f)*Math.PI);
        const stationary=forward?38:320;
        g.drawImage(this.back,stationary,30,282,261,stationary,30,282,261);
        const oldSide=k>0;
        const x=forward===oldSide?320:38;
        const w=round(Math.abs(k)*282),left=x===320?320:320-w;
        const shadow=(1-Math.abs(k))*30;
        shape(g,'#33170324',x===320?left+w:round(left-shadow),39,round(shadow),243);
        if(w){
          g.drawImage(oldSide?this.back:this.front,x,30,282,261,left,30,w,261);
          g.globalAlpha=.29*(1-Math.abs(k));
          shape(g,'#3c1808',left,30,w,261);g.globalAlpha=1;
        }
      }
      painter.tag('返回',599,24,57);
      painter.tag(mobile?'◀  上一页':'A  上一页',90,333,111);
      painter.tag(mobile?'下一页  ▶':'D  下一页',550,333,111);
      const hint=this.page===0||this.page===5?'　'+(mobile?'轻点选阅':'W S 选阅'):'';
      painter.tag((this.page+1)+' / 6　'+headings[this.page]+hint,320,333,229,'#fff0c5',14);
      g.restore();
    }
  }
  window.Journal=Journal;
})();
