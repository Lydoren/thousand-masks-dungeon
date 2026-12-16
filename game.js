'use strict';
(() => {
  const frame=document.getElementById('frame'),canvas=frame.querySelector('canvas');
  const art=document.getElementById('art'),main=document.getElementById('main'),guide=document.getElementById('guide');
  const ui=document.body.dataset,images={},painter=new Scene(canvas,images);
  let rotated=false,mobile=matchMedia('(pointer:coarse)').matches,ready=false;
  let journey,craft,talk,perfect,muted=false;
  const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',ArrowDown:'down',
    ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyJ:'strike',KeyK:'dash',ShiftLeft:'dash',KeyL:'skill'};
  const held=new Map(),input={};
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
  }
  function clear(){
    held.clear();sync();
    if(journey)journey.pending={};
  }
  function release(id){
    const was=held.get(id);
    held.delete(id);sync();
    if(was==='craft'&&ui.state==='craft'&&![...held.values()].includes('craft'))craft.up();
  }
  function press(id,key){
    if(!key||held.get(id)===key)return;
    held.set(id,key);sync();
    if(key==='craft')craft.down();
    else if(['jump','strike','skill','dash'].includes(key))journey.press(key);
  }
  function music(){
    if(document.hidden||['pause','defeat'].includes(ui.state))sound.scene('pause');
    else if(ui.state==='final')sound.scene('end');
    else if(ui.state==='title'||journey.z===TOWN)sound.scene('title');
    else sound.scene(journey.z===VAULT?'silk':maps[journey.z]);
  }
  function setState(state){
    clear();ui.state=state;ui.zone=journey.z;
    if(state==='title'||state==='final'){
      const final=state==='final';
      const url=images[final?'final':'opening'].src;
      if(art.src!==url)art.src=url;
      art.alt=final?'百工重燃 · 手艺有传人，万家有灯火':'千面地宫 · 失落的百工';
      if(!final&&journey.data.seen.length>1)guide.textContent='继续探索 · '+places[journey.z]+'　工坊 '+journey.data.fixed.length+'/3';
      main.ariaLabel=final?'再入地宫':'进入地宫';
    }
    music();
  }
  function start(){
    if(!ready)return;
    sound.unlock();sound.play('click');
    if(!journey.hp)journey.visit(journey.z,spawn(journey.z),true);
    setState('play');
  }
  main.addEventListener('click',start);
  const spawn=z=>z===TOWN?710:z===VAULT?196:216;
  function interact(){
    const action=journey.interact();ui.zone=journey.z;
    journey.near=journey.closest();
    if(!action)return;
    if(action.type==='talk')talk=action;
    if(action.type==='craft')craft=new Craft(action.stage);
    setState(action.type);
  }
  function travel(i){
    if(i===VAULT&&!journey.data.seen.includes(i)){
      setState('play');journey.toast('去百工镇东边的屋顶找古门',3.4);return;
    }
    setState('play');
    journey.visit(i,spawn(i));ui.zone=i;
  }
  function resume(){
    if(ui.state==='defeat')journey.visit(journey.z,spawn(journey.z),true);
    if(ui.state==='reward'&&journey.z===2)journey.toast('织锦轻身 · 跳起后再跳一次，可登更高处',4);
    setState('play');
  }
  function toggleSound(){
    painter.muted=muted=!muted;sound.setMuted(muted);
    if(!muted){sound.unlock();sound.play('pick');}
    try{localStorage.setItem('masks.pixel.muted',String(muted));}catch{}
  }
  addEventListener('keydown',e=>{
    const k=e.code,s=ui.state;
    if(e.altKey||e.ctrlKey||e.metaKey||!ready)return;
    if(!keys[k]&&!['KeyF','KeyR','KeyM','KeyP','Escape','Enter','Digit1','Digit2','Digit3','Digit4','Digit5'].includes(k))return;
    e.preventDefault();
    if(e.repeat)return;
    if(s==='title'||s==='final'){if(choose.includes(k))start();return;}
    if(s==='play'){
      if(k==='KeyM')setState('atlas');
      else if(k==='KeyR')journey.askKite();
      else if(k==='KeyP'||k==='Escape')setState('pause');
      else if(k==='KeyF'||k==='Enter')interact();
      else press(k,keys[k]);
    }else if(s==='atlas'){
      if(/^Digit[1-5]$/.test(k))travel(Number(k.slice(-1))-1);
      else if(['KeyM','Escape','KeyF'].includes(k))resume();
    }else if(s==='craft'){
      if(k==='Escape'&&!craft.finish)resume();
      else if(choose.includes(k))press(k,'craft');
    }else if(choose.includes(k)||k==='Escape'||k==='KeyP')resume();
  });
  addEventListener('keyup',e=>release(e.code));
  function point(e){
    const r=canvas.getBoundingClientRect();
    return rotated?[(e.clientY-r.top)*640/r.height,(r.right-e.clientX)*360/r.width]:
        [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height];
  }
  function tap(e){
    if(!ready||e.button!==0)return;
    e.preventDefault();
    if(e.pointerType!=='mouse')mobile=true;
    canvas.setPointerCapture(e.pointerId);
    const [x,y]=point(e),s=ui.state;
    if(s==='play'){
      if(y<47&&x>=590)setState('pause');
      else if(y<47&&x>=504)setState('atlas');
      else if(y<47&&x>=418)journey.askKite();
      else if(journey.near&&((y>282&&x>228&&x<412)||
        Math.abs(journey.near.x-journey.camera-x)<48&&Math.abs(journey.near.y+journey.lift-y-44)<60))interact();
      else if(mobile){
        for(const [k,[a,b,r]] of Object.entries(btns)){
          if(Math.hypot(x-a,y-b)<r+7){press(e.pointerId,k);break;}
        }
      }
    }else if(s==='atlas'){
      if(x>554&&y<54)resume();
      else {
        const i=atlasPoints.findIndex(([a,b])=>Math.abs(x-a)<78&&Math.abs(y-b)<42);
        if(i>=0)travel(i);
      }
    }else if(s==='craft'){
      if(y<52&&x>540&&!craft.finish)resume();
      else press(e.pointerId,'craft');
    }else if(s==='pause'||s==='defeat'){
      if(y>185&&y<230&&x>191&&x<303)toggleSound();
      else if(y>185&&y<230&&x>324&&x<443){journey.save();setState('title');}
      else if(y>230&&y<296&&x>197&&x<443)resume();
    }else if(s==='talk'||s==='reward')resume();
  }
  canvas.addEventListener('pointerdown',tap);
  canvas.addEventListener('pointermove',e=>{
    const k=held.get(e.pointerId);
    if(k==='left'||k==='right'){
      const [x,y]=point(e);
      press(e.pointerId,y>347?'down':x<63?'left':'right');
    }
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>release(e.pointerId));
  addEventListener('contextmenu',e=>e.preventDefault());
  function suspend(){
    if(!ready)return;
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
          if(!j.hp){sound.play('death');setState('defeat');}
        }else if(ui.state==='craft'){
          craft.update(step);
          if(craft.done){
            perfect=craft.perfect;j.complete(perfect);setState('reward');
          }
        }
        remaining-=step;
      }
      if(ui.state==='play'&&now-lastSave>2000){j.save();lastSave=now;}
      painter.field(j);
      if(ui.state==='play')painter.hud(j,input,mobile);
      else if(ui.state==='craft'){
        craft.draw(painter.g);
        if(!craft.finish){
          painter.tag('返回',599,24,59);
          painter.tag(mobile?'轻触操作 · 长按可请师傅帮忙':'按 J 操作 · 长按可请师傅帮忙',320,329,221);
        }
      }else painter.panel(ui.state,j,talk,perfect,mobile);
    }
    requestAnimationFrame(render);
  }
  async function boot(){
    try{muted=localStorage.getItem('masks.pixel.muted')==='true';}catch{}
    painter.muted=muted;if(muted)sound.setMuted(true);
    images.opening={src:art.src};
    await Promise.all([...maps,'portrait','atlas','masks','final'].map(name=>{
      const img=images[name]=new Image();img.src='assets/'+name+'.webp';return img.decode();
    }));
    journey=window.journey=new Journey();
    setState('title');ready=true;main.disabled=false;
    requestAnimationFrame(render);
  }
  boot().catch(()=>{guide.textContent='资源加载失败，请刷新页面重试';});
})();
