'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const screen=$('screen'), art=$('art'), main=$('main'), notice=$('notice');
  const images={}, keys=new Set(), held=new Map(), input={x:0,y:0,hit:false,joy:false};
  const painter=new Painter($('world'),images);
  let state='title', game, last=0, muted=false, rotated=false, drag=null, tapped=0, waiting=false;
  function layout() {
    const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
    rotated=h>w;
    const width=Math.min(Math.max(w,h),Math.min(w,h)*W/H);
    screen.style.width=width+'px';screen.style.height=width*H/W+'px';
    screen.style.setProperty('--rotation',rotated?'90deg':'0deg');
  }
  layout();addEventListener('resize',layout);
  function preload(id) {
    if(images[id])return images[id].ready;
    const img=images[id]=new Image();
    img.ready=new Promise(resolve=>{
      img.onload=()=>resolve(true);
      img.onerror=()=>{delete images[id];resolve(false);};
    });
    img.src='assets/'+id+'.webp';
    return img.ready;
  }
  const base=['wood','hero','enemy','choice','pause','defeat'];
  Promise.all(base.map(preload)).then(()=>{
    ['panel','kiln','porcelain','silk','brocade','end'].forEach(preload);
  });
  function resetInput() {
    keys.clear();held.clear();drag=null;tapped=0;
    Object.assign(input,{x:0,y:0,hit:false,joy:false});
    for(const el of document.querySelectorAll('.held'))el.classList.remove('held');
  }
  function change(next) {
    state=next;document.body.dataset.state=state;
    document.body.dataset.stage=game?.stage??0;
    document.body.dataset.room=game?.room??0;
    resetInput();
    notice.hidden=true;
    const play=state==='play', dialog=['pause','defeat'].includes(state);
    const panel=dialog||state==='choice'||state==='reward';
    $('controls').hidden=!play;
    $('veil').hidden=!panel;
    $('tools').hidden=!dialog;
    $('mobileHelp').hidden=state!=='pause'||!matchMedia('(pointer: coarse)').matches;
    $('options').hidden=state!=='choice';
    $('explain').hidden=true;
    main.hidden=play||state==='choice';
    art.hidden=play;art.classList.toggle('panel',panel);
    let label='',desc='';
    if(state==='reward') {
      notice.textContent=['木匠带着榫样修好了水车，下一程面技附带定身','窑匠教会学徒施釉，下一程瓷甲护身','织娘把新花样传给学徒，三座工坊重新开张'][game.stage];
      notice.hidden=false;
    }
    if(play) {
      label=game.hall.name+' · '+['前殿','内坊','镇守'][game.room];
      desc=game.awaitMove?'WASD 移动，长按 J 连击，K 闪身，L 面技，Esc 暂停。击败守卫寻回三面百工面具。':game.note;
      painter.draw(game,input);
    } else {
      const id=state==='reward'?game.hall.mask:state;
      art.src='assets/'+id+'.webp';
      if(state==='choice') {
        const row=game.stage*2+game.room;
        desc='择一纹样，进入下一室';
        runes[row].forEach(([title,body],i)=>{
          const b=$('option'+i);
          b.setAttribute('aria-label',title+'，'+body);
          b.textContent='';
          if(row) {
            const span=document.createElement('span'),small=document.createElement('small');
            span.textContent=title;small.textContent=body;
            span.append(small);b.append(span);
          }
        });
      } else if(state==='reward') {
        desc=game.hall.art+'归位，'+game.hall.win;
        label=game.hall.next;
      } else {
        [label,desc]={
          title:['进入地宫','千面地宫 · 失落的百工'],
          end:['再入地宫','百工重燃。手艺有传人，万家有灯火。'],
          pause:['继续闯关','暂歇。移动 WASD，连击 J，闪身 K，面技 L。'],
          defeat:['再战一次','惜败。闪身避开地上红圈，从本房间重新挑战。']
        }[state];
      }
      art.alt=desc;
    }
    main.setAttribute('aria-label',label);
    $('live').textContent=desc+' '+label;
    sound.scene(play?game.hall.id:state==='end'?'end':state==='title'?'title':'pause');
    if(state==='reward'||state==='end')sound.play('win');
    if(state==='defeat')sound.play('fail');
    if(state==='choice')sound.play('pick');
    if(document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
    last=performance.now();
  }
  async function advance() {
    if(waiting||main.hidden)return;
    sound.unlock();sound.play('click');
    if(state==='title'||state==='end') {
      waiting=true;
      const timer=setTimeout(()=>{notice.textContent='正在点亮工坊…';notice.hidden=false;},280);
      const ok=await Promise.all(base.map(preload));
      clearTimeout(timer);waiting=false;
      if(ok.includes(false)) {
        notice.textContent='画卷未能加载，请重新进入';notice.hidden=false;return;
      }
      game=new Dungeon();
    } else if(state==='reward') {
      if(game.stage===2){change('end');return;}
      waiting=true;
      const ok=await preload(halls[game.stage+1].id);
      waiting=false;
      if(!ok){notice.hidden=false;notice.textContent='下一幅画卷未能加载，请重试';return;}
      game.start(game.stage+1,0);
    } else if(state==='defeat')game.start(game.stage,game.room,true);
    change('play');
  }
  function pause() {
    if(state==='pause')advance();
    else if(state==='play'){sound.play('click');change('pause');}
  }
  function choose(index) {
    if(state!=='choice')return;
    sound.unlock();sound.play('pick');
    game.upgrade(index);change('play');
  }
  main.onclick=advance;$('pause').onclick=pause;
  $('home').onclick=()=>{game=null;change('title');};
  $('mute').onclick=()=>{
    muted=!muted;sound.setMuted(muted);
    $('mute').setAttribute('aria-pressed',String(muted));
    $('mute').setAttribute('aria-label',muted?'打开声音':'关闭声音');
    sound.play('click');
  };
  const details=[
    ['每次收招牵引附近守卫','回复 48 点生命'],
    ['面技额外造成一次伤害','生命上限增加 32'],
    ['收招时窑火向外迸发','受到的伤害降低 28%'],
    ['面技冷却缩短到 3.4 秒','每套连击回复 4 点生命'],
    ['闪身击飞沿途敌人','经纬阵附带一次护盾'],
    ['收招额外造成 19 点伤害','立即回复全部生命']
  ];
  for(let i=0;i<2;i++) {
    const button=$('option'+i);
    button.onclick=()=>choose(i);
    button.onmouseenter=button.onfocus=()=>{
      if(state!=='choice')return;
      $('explain').textContent=details[game.stage*2+game.room][i];$('explain').hidden=false;
    };
    button.onmouseleave=button.onblur=()=>{$('explain').hidden=true;};
  }
  function sample() {
    const down=(...codes)=>Number(codes.some(k=>keys.has(k)));
    const x=drag?drag.x:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const y=drag?drag.y:down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    const size=Math.max(1,Math.hypot(x,y));
    input.x=x/size;input.y=y/size;input.joy=!!drag;
    input.hit=!!(keys.has('KeyJ')||keys.has('Space')||Array.from(held.values()).includes('attack')||tapped>0);
    return input;
  }
  function fire(action) {
    if(state!=='play')return;
    if(action==='attack')tapped=.16;
    else game.act(action,sample());
  }
  const actions={KeyJ:'attack',Space:'attack',KeyK:'dash',KeyL:'skill',ShiftLeft:'dash'};
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const code=e.code;
    if(code==='Escape' || code==='KeyP'){
      if(!e.repeat)pause();
      return;
    }
    if(state!=='play') {
      if(e.repeat || document.activeElement instanceof HTMLButtonElement)return;
      if(code==='Enter'||code==='Space') {e.preventDefault();advance();}
      if(code==='Digit1'||code==='Digit2') choose(Number(code.at(-1))-1);
      return;
    }
    if(!actions[code]&&!code.startsWith('Arrow')&&!['KeyW','KeyA','KeyS','KeyD'].includes(code))return;
    e.preventDefault();
    if(e.repeat)return;
    sound.unlock();keys.add(code);
    if(actions[code])fire(actions[code]);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  function steer(e) {
    if(!drag||drag.id!==e.pointerId)return;
    const box=screen.getBoundingClientRect();
    const x=rotated?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width;
    const y=rotated?(box.right-e.clientX)/box.width:(e.clientY-box.top)/box.height;
    const dx=x*W-142,dy=y*H-786;
    drag.x=Math.abs(dx)<12?0:dx/71;drag.y=Math.abs(dy)<12?0:dy/71;
  }
  for(const id of ['joystick','attack','dash','skill']) {
    const b=$(id);
    b.onpointerdown=e=>{
      if(state!=='play'||e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);sound.unlock();
      held.set(e.pointerId,id);
      if(id==='joystick'){drag={id:e.pointerId};steer(e);}
      else {b.classList.add('held');fire(id);}
    };
    b.onpointermove=steer;
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
      held.delete(e.pointerId);
      if(![...held.values()].includes(id))b.classList.remove('held');
      if(drag?.id===e.pointerId)drag=null;
    };
    if(id!=='joystick')b.onclick=e=>{if(e.detail===0)fire(id);};
  }
  addEventListener('blur',()=>{if(state==='play')pause();else resetInput();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(state==='play')pause();sound.setMuted(true);}
    else sound.setMuted(muted);
  });
  screen.oncontextmenu=e=>e.preventDefault();
  function frame(now) {
    if(state==='play') {
      const dt=clamp((now-last)/1000,0,.05);
      const next=game.update(dt,sample());tapped=Math.max(0,tapped-dt);
      painter.draw(game,input);
      if(next)change(next);
    }
    last=now;requestAnimationFrame(frame);
  }
  change('title');
  requestAnimationFrame(frame);
})();
