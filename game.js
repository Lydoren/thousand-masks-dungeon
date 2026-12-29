'use strict';
(() => {
  const frame=document.getElementById('frame'),canvas=frame.querySelector('canvas');
  const art=document.getElementById('art'),main=document.getElementById('main'),guide=document.getElementById('guide');
  const ui=document.body.dataset,images={},painter=new Scene(canvas,images);
  let rotated=false,mobile=matchMedia('(pointer:coarse)').matches,ready=false;
  let journey,craft,talk,perfect,book,chimes,folio,rescue,muted=false;
  const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',ArrowDown:'down',
    ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyJ:'strike',KeyK:'dash',ShiftLeft:'dash',KeyL:'skill',KeyU:'rise'};
  const held=new Map(),input={};
  const side=document.getElementById("side"),slot=document.getElementById('slot'),firstLine=guide.textContent;
  const memory=document.getElementById('memory');
  let prelude;
  const played=()=>!!(journey.data.prologue?.finished||journey.data.ruins?.visited||journey.data.seen.length>1);
  const choose=['KeyF','Space','Enter','KeyJ'];
  function layout(){
    const {clientWidth:w,clientHeight:h}=document.documentElement;
    rotated=h>w;
    const width=Math.min(Math.max(w,h),Math.min(w,h)*640/360);
    frame.style.width=width+'px';
    frame.style.height=(width*360/640)+'px';
    frame.style.setProperty('--rotation',rotated?'90deg':'0deg');
  }
  layout();
  addEventListener('resize',layout);
  function sync(){
    for(const k of Object.values(keys))input[k]=false;
    for(const k of held.values())input[k]=true;
    input.x=Number(input.right)-Number(input.left);
    input.hit=input.strike;
    input.up=held.has('KeyW')||held.has('ArrowUp')||[...held.values()].includes('up');
  }
  function clear(){
    held.clear();sync();
    if(journey){journey.pending={};journey.aim=null;if(journey.ruins)journey.ruins.auto=null;}
  }
  function release(id){
    const was=held.get(id);
    held.delete(id);sync();
    if(was==='craft'&&ui.state==='craft')craft.up(typeof id==='number'?'Pointer':id);
  }
  function press(id,key){
    if(!key||held.get(id)===key)return;
    held.set(id,key);sync();
    if(['jump','strike','skill','dash','rise'].includes(key)){
      if(ui.state==='prelude')prelude.pending[key]=.16;
      else journey.press(key);
    }
  }
  function music(){
    if(document.hidden||['pause','defeat'].includes(ui.state))sound.scene('pause');
    else if(ui.state==='prelude')sound.scene(prelude.paused?'pause':prelude.check?'river':'town');
    else if(ui.state==='final')sound.scene('end');
    else if(ui.state==='title'||journey.z===TOWN)sound.scene('title');
    else sound.scene(journey.ruins?.score()||maps[journey.z]);
  }
  function setState(state){
    clear();journey.hover=null;canvas.style.cursor='';ui.state=state;ui.zone=journey.z;
    if(state==='book')book=new Journal(journey);
    if(state==='chimes')chimes=window.chimes=new Chimes(journey);
    if(state==='title'||state==='final'){
      const final=state==='final';
      const url=images[final?'final':'opening'].src;
      if(art.src!==url)art.src=url;
      art.alt=final?'百工重燃 · 手艺有传人，万家有灯火':'千面地宫 · 失落的百工';
      if(!final){
        const d=journey.data,moved=d.ruins?.visited||d.seen.length>1||d.cat||d.memo.length||d.glow.some(Boolean);
        let other=false;
        try{other=!!localStorage.getItem('masks.pixel.journey.'+(3-journey.slot));}catch{}
        side.textContent=journey.z===RUINS?'逛百工镇':'续游'+places[journey.z];
        memory.hidden=false;
        memory.textContent=played()?'重温序章':'直接探索';
        slot.hidden=!journey.saved||!(moved||other);
        guide.textContent=!journey.saved?'浏览器未开启存档 · 本次进度临时保留':moved?
          d.ruins?.night?.old&&!d.ruins.night.started?'新夜市已开 · 旧址可从路线图返回':'存档 '+journey.slot+'　影偶 '+(d.ruins?.night?.cuts.length||0)+'/3　工坊 '+d.fixed.length+'/3':d.prologue?.started?'继续序章 · '+(d.prologue.check?'渡江救人':'初试身手'):firstLine;
        slot.textContent=other?'切换到存档 '+(3-journey.slot):'另开存档';
      }
      main.ariaLabel=final?'再入地宫':'进入地宫';
    }
    music();
  }
  function beginPrelude(replay){
    prelude=window.prelude=new Prelude(journey,replay);
    setState('prelude');
  }
  function settle(){
    if(!prelude.done)return;
    const {replay,skip,lantern}=prelude;
    prelude=window.prelude=null;
    if(replay){
      const d=journey.data;
      const gained=lantern&&!skip&&!d.prologue?.lantern;
      if(gained){
        d.prologue={...d.prologue,finished:true,lantern:true};
        journey.save();
      }
      setState('title');
      if(gained)guide.textContent='师父的鱼灯已带回 · 探索时能替你挡一次重伤';
      // 移动端结束触摸后还会合成一次点击，避免它落到刚重现的首页按钮。
      memory.disabled=true;setTimeout(()=>memory.disabled=false,300);
      return;
    }
    if(journey.z!==RUINS)travel(RUINS);
    setState('play');
    if(!skip){
      const r=journey.ruins;
      if(lantern){r.night.gain(journey.p.x,journey.p.y-60,5);journey.save();}
      journey.toast('十年后 · 江心困着十二个孩子。这次，咱们一起撑船。',4.2);
      journey.data.prologue.intro=1;journey.save();
    }
  }
  function start(other=false,direct=false){
    if(!ready)return;
    sound.unlock();sound.play('click');
    if(ui.state==='title'){
      if(!other&&!direct&&!played()){beginPrelude(false);return;}
      if(!other&&journey.z!==RUINS)travel(RUINS);
      else if(other&&journey.z===RUINS)travel(TOWN);
    }
    if(!journey.hp)journey.visit(journey.z,spawn(journey.z),true);
    setState('play');
  }
  memory.addEventListener('click',()=>{
    if(!ready||ui.state!=='title')return;
    if(!played()){
      if(journey.data.prologue)journey.data.prologue.finished=true;
      start(false,true);journey.save();return;
    }
    sound.unlock();sound.play('click');beginPrelude(true);
  });
  main.addEventListener('click',()=>start());
  side.addEventListener('click',()=>start(true));
  slot.addEventListener('click',()=>{
    if(!ready||ui.state!=='title'||slot.hidden)return;
    journey.save();
    if(!journey.saved)return;
    journey=window.journey=new Journey(3-journey.slot);setState('title');
  });
  const spawn=z=>z===TOWN?710:z===VAULT?196:z===RIVER?145:216;
  function interact(target){
    if(journey.ruins){journey.ruins.use();return;}
    if(journey.river){travel(TOWN);return;}
    const action=journey.interact(target);ui.zone=journey.z;
    journey.near=journey.closest();
    if(!action)return;
    if(action.type==='talk')talk=action;
    if(action.type==='craft')craft=window.activeCraft=new Craft(action.stage,journey.data.made[action.stage]%3);
    setState(action.type);
  }
  function travel(i){
    if(i===VAULT&&!journey.data.seen.includes(i)){
      setState('play');journey.toast('去百工镇东边的屋顶找古门',3.4);return;
    }
    setState('play');
    journey.visit(i,spawn(i),false,i===RIVER?251:GROUND);ui.zone=i;
    if(i===RIVER)sound.play('boat');
  }
  function decide(i){
    const j=journey,d=j.data;
    if(talk.letter){d.letter=true;j.save();}
    const action=talk.choices?.[i]?.[1];
    sound.play('click');
    if(typeof action==='number'){travel(action);return;}
    if(action==='final'){d.finished=true;j.save();setState('final');return;}
    if(action==='chimes'){setState('chimes');return;}
    resume();
    if(action==='fire'){j.fire=4.8;sound.play('win');j.toast('小满 · 听！五口钟都醒啦。',3);}
    if(action==='teach')j.teach(talk);
    if(action==='lead'){
      const type=d.items.includes(j.z)?'shop':'part';
      const target=j.area.list.find(a=>a.type===type);
      j.guide={target,x:j.p.x,y:j.p.y-60,left:26,asked:[target]};j.tipTime=0;sound.play('kite');
    }
  }
  function select(result){
    if(typeof result==='number')travel(result);
    if(result==='close')resume();
  }
  function resume(){
    if(ui.state==='defeat')journey.visit(journey.z,spawn(journey.z),true);
    if(ui.state==='reward'&&journey.z===2)journey.toast('织锦轻身 · 跳起后再跳一次，可登更高处',4);
    setState('play');
  }
  function openFolio(type){
    if(journey.ruins)journey.ruins.chart=false;
    journey.role.pending=null;
    folio=new Folio(journey,type);setState('folio');sound.play('click');
  }
  function decidePage(action){
    if(!action)return;
    if(action==='close'){resume();return;}
    if(action==='rescue'){
      if(journey.role.count!==4)return;
      rescue=window.rescue=new Rescue(journey);setState('rescue');sound.play('boat');return;
    }
    if(!journey.ruins)travel(RUINS);
    if(action==='duel'){
      journey.ruins.warp(sagas[folio.chapter][0]);journey.role.challenge(folio.chapter);
    }else journey.ruins.warp(action);
    resume();
  }
  function finishBoat(){
    if(rescue.won&&!rescue.saved){
      rescue.saved=true;
      if(!journey.role.d.ending)journey.role.earn(180,'归来');
      journey.role.d.ending++;journey.save();
    }
    if(rescue.finished){
      if(rescue.won){journey.ruins?.warp('market');journey.toast('十二个孩子，一个没少。街坊请你们回去唱一出团圆戏。',4.6);resume();}
      else openFolio(1);
    }
  }
  function toggleSound(){
    painter.muted=muted=!muted;sound.setMuted(muted);
    if(!muted){sound.unlock();sound.play('pick');}
    try{localStorage.setItem('masks.pixel.muted',String(muted));}catch{}
  }
  addEventListener('keydown',e=>{
    const k=e.code,s=ui.state;
    if(e.altKey||e.ctrlKey||e.metaKey||!ready)return;
    if(s==='title'&&(e.target===slot||e.target===side||e.target===memory)&&(k==='Space'||k==='Enter'))return;
    if(s==='prelude'){
      e.preventDefault();if(e.repeat)return;
      const was=prelude.stage,paused=prelude.paused;
      prelude.key(k);
      if(!paused&&!prelude.paused&&was!=='choice'&&was!=='boat'&&keys[k])press(k,keys[k]);
      if(paused!==prelude.paused)clear();
      settle();return;
    }
    if(s==='folio'||s==='rescue'){
      e.preventDefault();if(e.repeat)return;
      if(s==='folio')decidePage(folio.key(k));
      else if(k==='Escape'){rescue.finished=true;finishBoat();}
      else rescue.key(k);
      return;
    }
    if(s==='play'&&!journey.river&&['KeyI','KeyO','KeyG','KeyH','KeyY','KeyT'].includes(k)){
      e.preventDefault();if(e.repeat)return;
      if(k==='KeyI'||k==='KeyO')openFolio(Number(k==='KeyO'));
      else if(!journey.ruins?.chart)journey.role.request(artKeys.indexOf(k.slice(-1)));
      return;
    }
    if(!(s==='play'&&journey.ruins&&['KeyE','Tab','KeyH'].includes(k))&&!keys[k]&&!['KeyF','KeyR','KeyM','KeyB','KeyC','KeyQ','KeyP','Escape','Enter'].includes(k)&&!/^Digit[1-7]$/.test(k))return;
    e.preventDefault();
    if(e.repeat)return;
    if(s==='title'||s==='final'){if(choose.includes(k))start();return;}
    if(s==='play'){
      const r=journey.ruins;
      if(r&&(k==='Tab'||r.chart&&k==='Escape')){r.chart=!r.chart;clear();}
      else if(r?.chart&&/^Digit[1-4]$/.test(k)){r.warp('pass'+(14+Number(k.slice(-1))));clear();}
      else if(r?.chart&&k!=='KeyP'&&k!=='KeyM')return;
      else if(r&&k==='KeyE')r.night.hook();
      else if(r&&k==='KeyC')r.night.pet();
      else if(r&&k==='KeyR')r.hint();
      else if(k==='KeyM')setState('atlas');
      else if(k==='KeyP'||k==='Escape')setState('pause');
      else if(k==='KeyB')setState('book');
      else if(k==='KeyR')journey.river?journey.river.race():journey.askKite();
      else if(k==='KeyQ'&&r)r.night.swap();
      else if(k==='KeyQ'&&!journey.river)journey.changeMask();
      else if(k==='KeyC'&&!journey.river&&!r){
        if(journey.streets.cat)journey.streets.pet();
        else journey.toast('小满身旁有只橘猫，回百工镇去找它吧');
      }
      else if(k==='KeyF'||k==='Enter')interact();
      else press(k,keys[k]);
    }else if(s==='atlas'){
      if(/^Digit[1-7]$/.test(k))travel(Number(k.slice(-1))-1);
      else if(['KeyM','Escape','KeyF'].includes(k))resume();
    }else if(s==='book')select(book.key(k));
    else if(s==='chimes')select(chimes.key(k));
    else if(s==='talk'){
      if(k==='Digit1'||choose.includes(k))decide(0);
      else if(k==='Digit2'&&talk.choices)decide(1);
      else if(k==='Escape')resume();
    }else if(s==='craft'){
      if(k==='Escape'&&!craft.finish)resume();
      else {held.set(k,'craft');craft.down(k);}
    }else if(choose.includes(k)||k==='Escape'||k==='KeyP')resume();
  });
  addEventListener('keyup',e=>release(e.code));
  function point(e){
    const r=canvas.getBoundingClientRect();
    return rotated?[(e.clientY-r.top)*640/r.height,(r.right-e.clientX)*360/r.width]:
        [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height];
  }
  function hotspot(j,wx,wy){
    return j.area.list.find(it=>it.type!=='lamp'&&!(it.type==='part'&&j.data.items.includes(it.stage))&&
          Math.abs(it.x-wx)<(it.type==='shop'?67:it.type==='gate'?49:28)&&
          wy<it.y+6&&wy>it.y-({gate:140,shop:119,part:58,chest:57,npc:85,student:64}[it.type]));
  }
  function tap(e){
    if(!ready||e.button!==0)return;
    e.preventDefault();
    if(e.pointerType!=='mouse')mobile=true;
    canvas.setPointerCapture(e.pointerId);
    const [x,y]=point(e),s=ui.state;
    if(s==='prelude'){
      const paused=prelude.paused,key=prelude.tap(x,y);
      if(paused!==prelude.paused)clear();
      if(key)press(e.pointerId,key);settle();return;
    }
    if(s==='folio'){decidePage(folio.tap(x,y));return;}
    if(s==='rescue'){rescue.tap(x,y);return;}
    if(s==='play'){
      const j=journey,wx=x+Math.round(j.camera),wy=y-Math.round(j.lift);
      if(y<47&&x>=590){setState('pause');return;}
      if(!j.river&&!j.ruins?.chart){
        if(y<48&&x<52){openFolio(0);return;}
        if(j.ruins&&y<44&&x>171&&x<363){openFolio(x>253?1:0);return;}
        if(mobile&&!j.ruins?.deep.wet())for(const [i,[a,b]] of artButtons.entries())if(Math.hypot(x-a,y-b)<23){j.role.request(i);return;}
      }
      if(j.ruins){
        if(y<47&&x>=511)setState('atlas');
        else if(y<47&&x>=433){j.ruins.chart=!j.ruins.chart;clear();}
        else if(y<47&&x>=369&&!j.ruins.chart)j.ruins.hint();
        else if(y<65&&x<165&&!j.ruins.chart)j.ruins.night.swap();
        else {
          const k=j.ruins.tap(x,y,mobile);
          if(k)press(e.pointerId,k);
        }
        return;
      }
      if(j.river){
        if(y<49&&x>=486)travel(TOWN);
        else if(y<49&&x>=380)j.river.race();
        else if(mobile&&x>520&&y>300)j.press('strike');
        else {held.set(e.pointerId,'boat');j.river.target(wx,y);}
        return;
      }
      if(y<47&&x>=504)setState('atlas');
      else if(y<47&&x>=418)j.askKite();
      else if(y<49&&x>178&&x<252)setState('book');
      else if(y<60&&x<178)j.changeMask();
      else if(j.near&&y>282&&x>228&&x<412)interact();
      else {
        if(mobile)for(const [k,[a,b,r]] of Object.entries(btns)){
          if(Math.hypot(x-a,y-b)<r+6){j.aim=null;press(e.pointerId,k);return;}
        }
        if(j.streets.tap(wx,wy)){j.aim=null;return;}
        const near=hotspot(j,wx,wy);
        if(near){
          if(Math.hypot(j.p.x-near.x,(j.p.y-near.y)*1.42)<69)interact(near);
          else j.aimFor(near.x,near.y,near);
        }else if(j.mobs.some(m=>m.hp&&Math.abs(m.x-wx)<47&&wy<m.y&&wy>m.y-99)){
          j.p.face=Math.sign(wx-j.p.x)||j.p.face;press(e.pointerId,'strike');
        }else if(y>=65){
          j.aimFor(wx,GROUND);
          if(wy<j.p.y-50){j.press('jump');held.set(e.pointerId,'leap');}
        }
      }
    }else if(s==='atlas'){
      if(x>554&&y<54)resume();
      else if(x>88&&x<245&&y>259&&y<310)travel(RUINS);
      else if(x>402&&x<549&&y>259&&y<310)travel(RIVER);
      else {
        const i=atlasPoints.findIndex(([a,b])=>Math.abs(x-a)<78&&Math.abs(y-b)<42);
        if(i>=0)travel(i);
      }
    }else if(s==='book')select(book.tap(x,y));
    else if(s==='chimes')select(chimes.tap(x,y));
    else if(s==='craft'){
      if(y<52&&x>540&&!craft.finish)resume();
      else if(![...held.values()].includes('craft')){held.set(e.pointerId,'craft');craft.down('Pointer',x,y);}
    }else if(s==='pause'||s==='defeat'){
      if(y>185&&y<230&&x>191&&x<303)toggleSound();
      else if(y>185&&y<230&&x>324&&x<443){journey.save();setState('title');}
      else if(y>230&&y<296&&x>197&&x<443)resume();
    }else if(s==='talk'){
      if(!talk.choices)resume();
      else if(y>300&&y<352&&x>=115&&x<313)decide(0);
      else if(y>300&&y<352&&x>=337&&x<531)decide(1);
      else if(y<222||x>578)resume();
    }else if(s==='reward')resume();
  }
  canvas.addEventListener('pointerdown',tap);
  canvas.addEventListener('pointermove',e=>{
    const k=held.get(e.pointerId);
    if(ui.state==='prelude')return;
    if(journey?.ruins&&ui.state==='play'){
      const [x,y]=point(e);
      if(['left','right','up','down'].includes(k)&&mobile)press(e.pointerId,journey.ruins.direction(x,y));
      canvas.style.cursor='pointer';return;
    }
    if(e.pointerType==='mouse'&&ui.state==='play'&&ready){
      const [x,y]=point(e),j=journey;
      const wx=x+Math.round(j.camera),wy=y-Math.round(j.lift);
      const cat=j.streets.cat;
      const stroke=cat&&Math.abs(wx-cat.x)<24&&Math.abs(wy-cat.y+22)<32;
      j.hover=!stroke&&hotspot(j,wx,wy);
      const use=stroke||j.hover||j.near&&y>282&&x>228&&x<412||y<47&&(x<250||x>417);
      canvas.style.cursor=use?'pointer':j.river?'crosshair':'default';
    }
    if(k==='craft'&&ui.state==='craft')craft.move(...point(e));
    if(k==='boat'&&journey.river){
      const [x,y]=point(e);
      journey.river.point={x:clamp(x+journey.camera,120,2400),y:clamp(y,192,314)};
    }
    if(k==='left'||k==='right'||k==='down'){
      const [x,y]=point(e);
      press(e.pointerId,y>347?'down':x<63?'left':'right');
    }
  });
  canvas.addEventListener('pointerleave',()=>{if(journey)journey.hover=null;});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>release(e.pointerId));
  addEventListener('contextmenu',e=>e.preventDefault());
  function suspend(){
    if(!ready)return;
    if(ui.state==='prelude'&&!prelude.paused)prelude.pause();
    if(ui.state==='play')setState('pause');
    if(ui.state==='craft')craft.up();
    clear();journey.save();
  }
  addEventListener('pagehide',suspend);
  addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();music();});

  const step=1/120;
  let prev=0,remaining=0,lastSave=0;
  function render(now){
    const delta=Math.min(.075,Math.max(0,(now-prev)/1000));prev=now;
    const j=journey;
    if(!document.hidden&&ui.state!=='title'&&ui.state!=='final'){
      remaining+=delta;
      while(remaining>=step){
        if(ui.state==='play'){
          j.update(step,input);
          if(j.ruins?.exit!=null)travel(j.ruins.exit);
          if(j.ruins?.rescue){j.ruins.rescue=false;decidePage('rescue');}
          if(j.ruins)sound.step(j.ruins.ambient,step);
          else sound.step(j,step);
          if(j.aim?.it&&j.near===j.aim.it&&j.p.grounded&&j.hp)interact(j.aim.it);
          if(!j.hp){sound.play('death');setState('defeat');}
        }else if(ui.state==='prelude'){prelude.step(step,input);settle();}
        else if(ui.state==='rescue'){rescue.step(step,input);finishBoat();}
        else if(ui.state==='chimes')chimes.update(step);
        else if(ui.state==='craft'){
          craft.update(step);
          if(craft.done){
            perfect=craft.perfect;j.pattern=craft.pattern;j.complete(perfect);setState('reward');
          }
        }
        remaining-=step;
      }
      if(ui.state==='play'&&now-lastSave>2000){j.save();lastSave=now;}
      if(ui.state==='prelude')prelude.draw(painter,mobile);
      else if(ui.state==='folio')folio.draw(painter,delta);
      else if(ui.state==='rescue')rescue.draw(painter,mobile);
      else if(ui.state==='book')book.draw(painter,delta,mobile);
      else if(ui.state==='chimes')chimes.draw(painter,mobile);
      else{
        if(j.ruins)j.ruins.draw(painter,input,mobile,ui.state==='play');
        else if(j.river)j.river.draw(painter,mobile);
        else painter.field(j);
        if(ui.state==='play'){if(!j.river&&!j.ruins)painter.hud(j,input,mobile);}
        else if(ui.state==='craft'){
          craft.draw(painter.g);
          if(!craft.finish)painter.tag('返回',599,24,59);
        }else painter.panel(ui.state,j,talk,perfect,mobile);
      }
    }
    requestAnimationFrame(render);
  }
  async function boot(){
    try{muted=localStorage.getItem('masks.pixel.muted')==='true';}catch{}
    painter.muted=muted;if(muted)sound.setMuted(true);
    images.opening={src:art.src};
    await Promise.all(['birth','courtyard','torrent','market','faces','portrait',...maps,'beacon','miao','bamboo','ocean','flood','shu','sand','rainlane','docks','under','coral','crown','stage','pool','wheel','forge','skyloom','atlas','masks','final','portraits','chimes','book'].map(name=>{
      const img=images[name]=new Image();img.src='assets/'+name+'.webp';return img.decode();
    }));
    let current=1;
    try{if(localStorage.getItem('masks.pixel.slot')==='2')current=2;}catch{}
    journey=window.journey=new Journey(current);
    setState('title');ready=true;main.disabled=false;
    requestAnimationFrame(render);
  }
  boot().catch(()=>{guide.textContent='资源加载失败，请刷新页面重试';});
})();
