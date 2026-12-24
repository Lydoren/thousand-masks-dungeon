'use strict';

// 三座工坊共用画框和输入接口，各自保留独立的手艺步骤。
window.Craft = (() => {
  const {round, min, max, abs, sin, cos, PI} = Math;
  const gold='#ffb52c', light='#ffeb9e', white='#fff9db', jade='#95ffda';
  const names=['榫卯合木','控火烧瓷','穿梭织锦'];
  const wood=['#271127','#4d1e23','#752f21','#98401e','#bd581e','#e57b23','#ffac37','#ffd263','#fff3ac'];
  const patterns=[['菱花纹','回字纹','卷云纹'],['葵花纹','莲瓣纹','水波纹'],['菱花锦','山川锦','繁星锦']];
  const glazes=[
    ['#153365','#22539e','#54b6d1','#90e1e5','#d3ffff','#fff9d8'],
    ['#0b4244','#176050','#409d80','#7ccea4','#cbf1c4','#fcffd1'],
    ['#132257','#203c85','#547ec7','#87b3e5','#d3efff','#fff8e5']
  ];
  const silk=[
    ['A','朱红','#781330','#bd2032','#f0533f'],
    ['S','湖青','#113f57','#08637b','#1ab0ae'],
    ['D','绛紫','#471752','#7e3689','#cb6ac0']
  ];
  const samples=[[0,1,2,1,0],[1,2,0,2,1],[2,0,1,0,2]];
  const strokes=[[.5,.62],[.43,.59],[.55,.37]];
  const firings=[[.30,.55,.80],[.27,.60,.83],[.34,.54,.77]];
  const confirm=['KeyJ','KeyF','Space','Enter'];
  const sound=name=>window.sound?.play(name);
  const clamp=v=>min(1,max(0,v));
  const soft=v=>v*v*(3-2*v);
  function box(g,x,y,w,h,c) {
    g.fillStyle=c;
    g.fillRect(round(x),round(y),round(w),round(h));
  }
  function lines(g,c,w,...points) {
    for(let i=0;i<points.length-2;i+=2) {
      const x=points[i],y=points[i+1],dx=points[i+2]-x,dy=points[i+3]-y;
      const steps=max(1,abs(dx),abs(dy));
      if(!dx||!dy) box(g,min(x,x+dx),min(y,y+dy),abs(dx)+w,abs(dy)+w,c);
      else for(let n=0;n<=steps;n++)box(g,x+n*dx/steps,y+n*dy/steps,w,w,c);
    }
  }
  function inset(g,x,y,w,h,c,step=4) {
    box(g,x+step,y,w-2*step,h,c);
    box(g,x,y+step,w,h-2*step,c);
  }
  function frame(g,x,y,w,h,base) {
    for(const [i,c] of ['#070711','#c26b1c','#ffe779','#4a2616',base].entries())
      inset(g,x+i,y+i,w-i*2,h-i*2,c,6);
  }
  function label(g,str,x,y,size,c,limit=336) {
    g.textAlign='center'; g.textBaseline='middle';
    g.font='bold '+size+'px "KaiTi","STKaiti","Microsoft YaHei",serif';
    g.fillStyle='#070612';g.fillText(str,x+1,y+2,limit);
    g.fillStyle=c;g.fillText(str,x,y,limit);
  }
  function arrow(g,x,y,c) {
    box(g,x-9,y-2,13,4,c);
    for(let i=0;i<7;i++)box(g,x+i+1,y-6+i,1,13-2*i,c);
  }
  function spark(g,x,y,n,c) {
    box(g,x-n,y,n*2+1,1,c);
    box(g,x,y-n,1,n*2+1,c);
    box(g,x-1,y-1,3,3,c);
  }
  // 静态木纹和回纹仅绘制一次。动态内容在其上单独绘制。
  let panel;
  function background(g) {
    box(g,0,0,640,360,'rgba(1,4,16,.59)');
    if(!panel) {
      panel=document.createElement('canvas');
      panel.width=372;panel.height=258;
      const p=panel.getContext('2d');p.translate(-134,-48);
      frame(p,140,55,360,243,'#10102a');
      for(let y=61;y<292;y++) {
        for(let x=146;x<488;x+=11) {
          const k=sin(y*.8+sin(x*.061)*1.2+sin((y+x)*.032))+cos(x*.04+y);
          if(k>.5) box(p,x,y,10,1,k>1.5?'#191731':'#14142d');
        }
      }
      for(const d of [1,-1]) {
        p.save();p.translate(d===1?0:640,0);p.scale(d,1);
        for(const e of [1,-1]) {
          p.save();p.translate(142,e===1?57:296);p.scale(1,e);
          lines(p,'#9b4d18',3,0,13,0,5,11,5,11,12,6,12,6,9);
          lines(p,'#ffda68',2,0,13,0,5,11,5,11,12,6,12,6,9);
          lines(p,'#ffda68',2,5,5,5,0,19,0,19,8,14,8,14,4);
          p.restore();
        }
        lines(p,gold,2,226,81,234,81,234,76,226,76,226,87,235,87);
        p.restore();
      }
    }
    g.drawImage(panel,134,48);
  }
  function plank(g) {
    // An end-grain section, the matching tenon, and oblique longitudinal grain.
    for(const right of [false,true]) {
      g.save();
      g.translate(right?640:0,0);g.scale(right?-1:1,1);
      for(let x=0;x<81;x++) {
        const y=95+round(x*.29),b=159+x;
        for(let j=0;j<16;j++) {
          const idx=(j*11+x*3)%17;
          if(x<9 && idx>x*2)continue;
          const bright=round(3*x/80)+(j<4?3:4);
          const shade=(j+round(1.3*sin(x*.15+j*.57))+(idx===1?1:0))%5===1;
          box(g,b,y+j,1,1,wood[min(8,bright-(shade?1:0))]);
        }
        for(let j=16;j<61;j++) {
          if(x<11 && (x+j*7)%16>x*1.55)continue;
          const hue=sin((j+.8*sin(x*.12+j))*.43)+cos(j*.78);
          const base=round(x*.035+1.45+hue*.74);
          box(g,b,y+j,1,1,wood[max(1,base)]);
        }
        box(g,b,y+15,1,2,wood[x<28?5:8]);
      }
      for(let x=0;x<33;x++) {
        const top=134-round(x*.45),dx=239+x;
        box(g,dx,top,1,46,wood[right?5:2]);
        for(let k=0;k<46;k++){
          const ring=round(Math.hypot(x-4,(k-25)*.75));
          if(ring%5===0||ring%9===3)box(g,dx,top+k,1,1,wood[right?3:1]);
        }
        box(g,dx,top,1,2,wood[8]);
        if(right && x>7) {
          box(g,dx,top+9,1,28,'#231122');
          box(g,dx,top+33,1,4,wood[4]);
          box(g,dx,top+36,1,2,wood[7]);
        }
      }
      lines(g,wood[6],1,239,134,239,179);
      if(!right) {
        for(let i=0;i<33;i++) {
          const y=141+round(i*.25);
          box(g,249+i,y,1,24,wood[5]);
          for(const n of [4,10,13,18,22]) box(g,249+i,y+n,1,1,wood[3+(i+n)%2]);
          box(g,249+i,y,1,2,wood[8]);
        }
        for(let j=0;j<20;j++) {
          const t=141-round(j*.47);
          for(let k=0;k<33;k++)box(g,249+k+j,t+round(k*.25),1,1,wood[6+(j%3?1:0)]);
          box(g,281+j,t+8,1,24,wood[2+(j*11)%3]);
          box(g,281+j,t+8,1,1,wood[8]);
        }
      }
      g.restore();
    }
  }
  // 两块木料分开缓存。升降左侧榫头时，右侧卯眼留在基准线上。
  let timber;
  function woodPuzzle(g,progress,lift,variant) {
    if(!timber) {
      timber=document.createElement('canvas');
      timber.width=338;timber.height=100;
      const p=timber.getContext('2d');p.translate(-151,-94);
      plank(p);
    }
    g.drawImage(timber,0,0,159,100,151+round(progress*49),94+round(lift),159,100);
    g.drawImage(timber,179,0,159,100,330-round(progress*44),94,159,100);
    for(const d of [1,-1]){
      g.save();
      g.translate(d>0?215+round(progress*49):425-round(progress*44),147+(d>0?round(lift):0));
      g.scale(d,1);
      for(const [dy,c] of [[2,wood[1]],[0,wood[7]]]){
        g.save();g.translate(0,dy);
        if(!variant){
          lines(g,c,2,-10,-3,0,-9,10,3,0,9,-10,-3);
          lines(g,c,2,-3,-1,0,-3,3,1,0,3,-3,-1);
        }else if(variant===1){
          lines(g,c,2,-14,-11,8,-5,8,9,-8,5,-8,-5,2,-2,2,3,-3,2);
        }else{
          lines(g,c,2,-13,0,-7,-2,-4,-8,2,-6,6,2,11,4,6,7,-6,4,-3,0,0,1);
        }
        g.restore();
      }
      g.restore();
    }
    if(progress>.84) {
      // Close the cutaway as the two pieces meet, then highlight the seam.
      g.save();g.globalAlpha=clamp((progress-.84)/.16);
      for(let x=288;x<=356;x++) {
        const shade=x<322?0:1;
        const hue=sin(x*.27)*.8;
        box(g,x,119,1,16,wood[6+shade]);
        for(let n=0;n<4;n++)box(g,x,120+n*4+hue,1,1,wood[5+shade]);
        box(g,x,134,1,2,wood[8]);
        for(let j=0;j<9;j++){
          const tint=shade+3+j%2;
          box(g,x,136+j*5,1,5,wood[tint]);
          box(g,x,136+j*5+hue,1,1,wood[tint-1]);
        }
      }
      lines(g,'#5b2318',2,321,119,321,144,305,144,305,164,321,164,321,179);
      lines(g,light,1,323,119,323,146,307,146,307,163,323,163,323,179);
      g.restore();
    }
    if(abs(lift)>.45){
      const y=151+round(lift);
      for(let x=302;x<369;x+=7)box(g,x,151,4,1,jade);
      box(g,290,y-1,17,3,light);
      box(g,363,150,19,3,jade);
      g.save();g.translate(327,y);g.rotate(lift>0?-PI/2:PI/2);
      arrow(g,0,0,gold);g.restore();
    }else if(!progress)arrow(g,320,150,gold);
  }
  function kiln(g,t,heat,variant) {
    const glaze=glazes[variant];
    // Fire rises from the kiln floor, behind the glazed vessel.
    for(const side of [-1,1]) {
      g.save();g.translate(320,0);g.scale(side,1);
      for(let y=0;y<7;y++){
        const x=126-abs(y-3)*4;
        for(let n=0;n<3;n++) {
          const offset=x-n*20-(y%2)*10;
          box(g,offset,114+y*10,19,9,wood[max(1,3-n+(y%3===1?1:0))]);
          box(g,offset,114+y*10,17,2,wood[3+n]);
        }
      }
      g.restore();
    }
    for(let j=-18;j<=18;j++){
      const h=(10+heat*37)*(1+.39*sin(j*.71+t*13)+.2*sin(j*1.84-t*17));
      for(let i=0;i<3;i++) {
        const n=h*(1-i*.34);
        box(g,318+j*5,185-n,6,n,['#9d281f','#f2581e','#ffc42d'][i]);
      }
      const v=(j*23+600+t*55)%80;
      box(g,320+j*5+sin(j+v*.21)*6,183-v,1,2,v>43?'#c94d29':light);
    }
    box(g,206,184,228,5,wood[2]);box(g,213,184,214,2,gold);
    box(g,285,179,70,6,wood[5]);
    for(let j=0;j<67;j++) {
      const neck=[11,8,14][variant];
      const width=j<18?round(neck+5*Math.exp(-j*.4)):round(neck+[16,20,16][variant]*Math.pow(sin((j-18)*PI/51),.71));
      const left=320-width, y=112+j;
      box(g,left-2,y,width*2+4,1,'#131837');
      box(g,left,y,width*2,1,glaze[2]);
      box(g,left+3,y,width*1.55,1,glaze[3]);
      box(g,left+width*.55,y,width*.83,1,glaze[4]);
      if(j>21&&j<42)box(g,left+width*.45,y,3,1,glaze[5]);
      if([0,1,6,15,17,23,25,57,60,61,65].includes(j))box(g,left,y,width*2,1,glaze[1]);
    }
    if(!variant) {
      for(let k=0;k<8;k++) {
        const a=k*PI/4;
        lines(g,glaze[1],3,320,154,320+round(sin(a)*10),154+round(cos(a)*10));
        box(g,317+cos(a)*10,151+sin(a)*10,6,6,glaze[1]);
      }
      box(g,317,151,6,6,glaze[4]);
    }else if(variant===1) {
      for(const d of [-1,1]) {
        g.save();g.translate(320,165);g.scale(d,1);
        lines(g,glaze[1],2,0,0,12,-2,20,-12,10,-10,5,-4);
        lines(g,glaze[1],2,0,0,11,-10,12,-19,4,-13);
        lines(g,glaze[1],2,0,0,5,-13,0,-23);
        g.restore();
      }
    }else {
      for(let i=-20;i<20;i++){
        for(let r=0;r<3;r++)box(g,320+i,144+r*7+3*sin(i*.3+r*.5),1,3,glaze[1]);
      }
    }
    if(heat>.5)spark(g,305,141,3+round(2*sin(t*12)),white);
  }
  function loom(g,rows,pos,variant) {
    for(let x=220;x<=420;x+=4){
      const n=(x/4)%2;
      box(g,x,113+n*3,1,70,n?'#d9954e':'#786ba8');
      box(g,x+1,113,1,70,'#533660');
    }
    for(const x of [205,425]){
      box(g,x,105,11,84,wood[2]);
      box(g,x+1,105,6,81,wood[4]);
      box(g,x+3,105,1,80,wood[6]);
      for(const y of [109,175])inset(g,x-2,y,15,11,wood[6],2);
    }
    for(const y of [108,179]) {
      box(g,195,y,250,9,wood[2]);box(g,195,y+1,250,5,wood[5]);box(g,195,y+1,250,1,wood[7]);
    }
    const sample=samples[variant];
    for(let j=0;j<=min(rows,4);j++) {
      const y=167-j*12,cloth=silk[sample[j]];
      for(let k=0;k<100;k++){
        if(rows===j&&(j%2?k<pos*100:k>=pos*100))continue;
        const x=220+k*2, d=abs(k%10-5);
        box(g,x,y,2,12,cloth[2]);
        box(g,x,y+1,2,10,cloth[4]);
        box(g,x,y+2,2,8,cloth[3]);
        if(variant===0){
          for(const s of [-1,1])box(g,x,y+5+s*(4-d),2,2,d===3?white:gold);
          if(!d)box(g,x,y+5,2,2,light);
        }else if(variant===1){
          const a=2+round(abs((k+j*5)%10-5)*1.2);
          box(g,x,y+a,2,2,light);box(g,x,y+a+2,2,1,gold);
        }else{
          const n=4-abs(d-4);
          box(g,x,y+5-Math.floor(n/2),2,2+n,light);
          if(d===4)box(g,x,y+1,2,10,gold);
        }
        if(k%2===0)box(g,x,y,1,12,'#ffe0c336');
      }
    }
    if(rows===5)return;
    const sx=220+200*pos,sy=173-rows*12;
    for(let k=-20;k<=20;k++) {
      const h=round(8-abs(k)*.38);
      box(g,sx+k,sy-h,1,2*h+1,'#381d33');
      if(h>1)box(g,sx+k,sy-h+1,1,2*h-1,wood[6]);
    }
    box(g,sx-9,sy-3,18,7,silk[sample[rows]][3]);
    box(g,sx-9,sy-3,18,2,light);
  }
  function gauge(g,pos,target,radius) {
    frame(g,179,196,282,25,'#24122c');
    const x=round(185+270*target), r=round(270*radius);
    for(let i=-r;i<=r;i++) {
      if(x+i<184||x+i>456) continue;
      const band=abs(i)/r;
      box(g,x+i,200,1,17,band<.5?'#ffd35d':band<.8?'#efa324':'#ab5d23');
      if(band>.6)for(let j=0;j<17;j++)
        if((j*7+i*11+400)%13<(band-.6)*16)box(g,x+i,200+j,1,1,'#35152a');
    }
    const at=round(185+270*pos);
    inset(g,at-5,192,10,33,'#0c0a19',2);
    inset(g,at-3,194,6,29,white,1);
    box(g,at-2,211,4,10,'#f8c77f');
  }
  function button(g,x,width,text,pressed=false,palette=silk[0],focus=false) {
    const y=pressed?255:253,left=x-width/2;
    frame(g,left,y,width,36,palette[2]);
    inset(g,left+5,y+5,width-10,26,pressed?palette[2]:palette[3],3);
    if(!pressed)box(g,left+8,y+5,width-16,3,palette[4]);
    if(focus) {
      box(g,left+8,y+1,width-16,2,white);
      spark(g,left+6,y+7,3,white);spark(g,left+width-7,y+28,3,light);
    }
    label(g,text,x,y+19,18,white,width-15);
  }
  function sampleBar(g,variant,row) {
    frame(g,179,194,282,29,'#24122c');
    for(const [j,id] of samples[variant].entries()){
      const x=216+j*52,chosen=j===row,done=j<row,c=silk[id];
      inset(g,x-25,197,50,23,done?jade:chosen?white:'#311b46',3);
      inset(g,x-23,199,46,19,done?'#124d50':chosen?c[4]:c[3],2);
      if(done)lines(g,jade,2,x-16,208,x-13,211,x-9,205);
      if(chosen)for(let i=0;i<6;i++)box(g,x-5+i,189+i,11-2*i,1,light);
      label(g,c[1],done?x+6:x,209,14,done?jade:white,34);
    }
  }
  // 锤落后木屑从接缝弹出，火候到位时和换梭时也沿用同一组粒子。
  function flecks(g,x,y,life,c){
    const f=1-life/.4;
    if(f>=1)return;
    g.save();g.globalAlpha=clamp((1-f)*2);
    for(let i=0;i<13;i++){
      const dx=sin(i*3.84)*f*48;
      const dy=-(22+(i%6)*10)*f+44*f*f;
      box(g,x+dx,y+dy,i%2+1,2,i%3?c:white);
    }
    g.restore();
  }
  function mallet(g,life) {
    const f=1-life/.4;
    g.save();
    g.globalAlpha=clamp((1-f)*4);
    g.translate(320,124-round(12*sin(f*PI)));
    g.rotate(-.55*sin(f*PI));
    // 锤面落在接缝上缘，黄铜箍与木柄随锤头一起反弹。
    lines(g,wood[0],7,-41,-5,-1,-5);
    lines(g,wood[4],4,-40,-4,-1,-4);
    lines(g,wood[7],1,-39,-4,-1,-4);
    inset(g,-11,-14,22,25,wood[0],2);
    box(g,-9,-12,18,21,wood[3]);
    box(g,-8,-12,12,21,wood[5]);
    box(g,-7,-12,3,21,wood[6]);
    for(const dy of [-10,3]){
      box(g,-10,dy,20,4,wood[2]);
      box(g,-10,dy,18,3,gold);
      box(g,-8,dy,9,1,light);
    }
    g.restore();
  }
  const soakTime=.38;
  class Craft {
    constructor(stage,variant=0){
      this.stage=stage;
      this.variant=variant;
      this.pattern=patterns[stage][variant];
      this.key=this.drag=null;
      this.held=this.done=this.perfect=false;
      this.time=this.finish=this.delay=this.flash=this.glint=this.hint=0;
      this.misses=this.assist=this.step=0;
      this.precise=true;
      this.height=[2,-3,3][variant];
      this.lift=this.height*5;
      this.depth=this.soak=this.rows=this.thread=0;
      this.pos=stage===1 ? .09 : 0;
      this.resetTarget();
    }
    resetTarget(){
      if(this.stage===0){
        this.target=strokes[this.variant][this.step];
        this.radius=.145-.025*this.step+.025*this.assist;
        this.angle=-1.3;
        this.pos=.5+.46*sin(this.angle);
      }else if(this.stage===1){
        this.target=firings[this.variant][this.step];
        this.radius=.105-.01*this.step+.012*this.assist;
      }
    }
    win(){
      this.perfect=!this.misses&&this.precise;
      this.finish=.001;
      this.held=false;
      this.key=null;
    }
    miss(){
      this.misses++;
      this.assist=min(3,this.assist+1);
      this.flash=.22;
      this.hint=1.25;
      sound('warn');
    }
    adjust(by){
      if(!this.height)return;
      const h=this.height;
      this.selected=by<0?0:1;
      this.height=min(3,max(-3,h+by));
      if(h*this.height<=0){
        this.height=0;
        this.delay=.24;
        this.glint=.4;
        this.hint=0;
        sound('switch');
      }else if(this.height!==h)sound('click');
    }
    hammer(){
      if(this.height||this.delay)return;
      const delta=abs(this.pos-this.target);
      if(delta>this.radius){
        this.miss();
        this.delay=.32;
        return;
      }
      if(delta>this.radius*.7)this.precise=false;
      this.step++;
      this.assist=this.hint=0;
      this.glint=.4;
      this.delay=.4;
      sound('wood');
      if(this.step===2)this.win();
    }
    vent(){
      if(this.soak>=soakTime&&abs(this.pos-this.target)<=this.radius){
        if(abs(this.pos-this.target)>this.radius*.8)this.precise=false;
        this.step++;
        this.assist=this.hint=0;
        this.glint=.4;
        sound('bell');
        if(this.step===3)this.win();
        else this.resetTarget();
      }else{
        this.tooHot=this.pos>this.target+this.radius;
        this.miss();
        this.resetTarget();
      }
      this.soak=0;
    }
    weave(id){
      if(this.thread||this.delay)return;
      if(id!==samples[this.variant][this.rows]){
        this.miss();
        this.delay=.28;
        return;
      }
      this.thread=.001;
      this.hint=0;
      sound('weave');
    }
    down(code='KeyJ',x,y){
      if(this.key||this.finish)return;
      const pointer=code==='Pointer',buttonRow=y>=245&&y<=296;
      const action=pointer?buttonRow&&abs(x-320)<82:confirm.includes(code);
      if(this.stage===0){
        if(this.height){
          if(pointer&&x>148&&x<304&&y>97&&y<194){
            this.drag={y,height:this.height};
          }else if(pointer&&buttonRow&&abs(x-320)<128){
            this.adjust(x<320?-1:1);
          }else if(['KeyW','ArrowUp','KeyA','ArrowLeft'].includes(code))this.adjust(-1);
          else if(['KeyS','ArrowDown','KeyD','ArrowRight'].includes(code))this.adjust(1);
          else return;
        }else if(action||(pointer&&x>=160&&x<=480&&y>98&&y<225))this.hammer();
        else return;
      }else if(this.stage===1){
        if(!action&&!(pointer&&x>188&&x<452&&y>101&&y<225))return;
        this.hint=0;
        this.soak=0;
        sound('fire');
      }else{
        let id=pointer&&buttonRow&&x>=155&&x<=485?Math.floor((x-155)/110):-1;
        if(code==='KeyA'||code==='ArrowLeft')id=0;
        if(code==='KeyS'||code==='ArrowDown'||code==='KeyW'||code==='ArrowUp')id=1;
        if(code==='KeyD'||code==='ArrowRight')id=2;
        if(id<0)return;
        this.weave(id);
        this.selected=id;
      }
      if(!this.finish){
        this.key=code;
        this.held=true;
      }
    }
    move(x,y){
      if(!this.drag||!this.height)return;
      const next=this.drag.height+round((y-this.drag.y)/6);
      this.adjust(next-this.height);
    }
    up(code='KeyJ',x,y){
      if(!this.key||(arguments.length&&this.key!==code))return;
      if(this.drag&&Number.isFinite(y))this.move(x,y);
      this.key=this.drag=null;
      this.held=false;
      if(this.stage===1&&!this.finish)this.vent();
    }
    update(dt){
      if(this.done)return;
      this.time+=dt;
      this.flash=max(0,this.flash-dt);
      this.glint=max(0,this.glint-dt);
      this.hint=max(0,this.hint-dt);
      if(this.delay){
        this.delay=max(0,this.delay-dt);
        if(!this.delay&&!this.finish&&this.stage===0)this.resetTarget();
      }
      if(this.stage===0){
        this.lift+=(this.height*5-this.lift)*min(1,dt*23);
        this.depth+=([0,.84,1][this.step]-this.depth)*min(1,dt*16);
        if(!this.finish&&!this.height&&!this.delay){
          this.angle+=dt*(1.88+this.step*.2-this.assist*.16);
          this.pos=.5+.46*sin(this.angle);
        }
      }else if(this.stage===1&&!this.finish){
        if(this.held){
          const inside=abs(this.pos-this.target)<=this.radius;
          this.pos=min(.985,this.pos+dt*(inside ? .175-.018*this.assist : .395));
          if(abs(this.pos-this.target)<=this.radius){
            if(this.soak<soakTime&&this.soak+dt>=soakTime)sound('switch');
            this.soak+=dt;
          }else this.soak=0;
        }else{
          const floor=this.step?firings[this.variant][this.step-1]-.06:.09;
          this.pos=max(floor,this.pos-dt*(this.pos>this.target ? .56 : .21));
        }
      }else if(this.thread){
        this.thread+=dt;
        const f=soft(clamp(this.thread/.52));
        this.pos=this.rows%2?1-f:f;
        if(f===1){
          this.thread=0;
          this.rows++;
          this.glint=.4;
          if(this.rows===5)this.win();
        }
      }
      if(this.finish){
        this.finish+=dt;
        if(this.finish>1.02)this.done=true;
      }
    }
    drawWood(g){
      woodPuzzle(g,this.depth,this.lift,this.variant);
      if(this.glint&&this.step)mallet(g,this.glint);
      flecks(g,320,156,this.glint,gold);
      if(this.height){
        gauge(g,.5+this.height*.14,.5,.075);
        for(let j=-3;j<=3;j++){
          if(j===this.height||!j)continue;
          box(g,319+j*38,204,2,9,'#976147');
        }
        const up=this.height>0;
        button(g,256,116,'W  上抬',this.held&&!this.drag&&this.selected===0,silk[0],up);
        button(g,384,116,'S  下移',this.held&&!this.drag&&this.selected===1,silk[0],!up);
        label(g,'榫头偏'+(up?'低，向上抬':'高，向下移')+abs(this.height)+'格对准卯眼',320,237,16,white);
        return '按 W / S 调整榫头，也可直接上下拖动左边木料';
      }
      gauge(g,this.pos,this.target,this.radius);
      if(this.finish)return;
      const ready=!this.delay&&abs(this.pos-this.target)<=this.radius;
      let msg='白针进入金区，按 J '+(this.step?'敲紧榫头':'轻敲入卯');
      if(this.hint&&!ready)msg='等白针进金区再敲，别急';
      if(this.delay&&!this.hint)msg=this.step?'榫头咬合，再敲一锤':'对齐了！准备敲入';
      label(g,msg,320,237,16,ready?jade:white);
      button(g,320,124,this.step?'J  敲紧':'J  轻敲',this.held||!!this.delay,silk[0],ready);
      return '找准时机敲两锤，越接近金区中心越好';
    }
    drawKiln(g){
      kiln(g,this.time,this.pos,this.variant);
      flecks(g,320,151,this.glint,light);
      gauge(g,this.pos,this.target,this.radius);
      if(this.finish)return;
      const ready=this.soak>=soakTime,tooHot=this.pos>this.target+this.radius;
      let msg=['预热','升温','熔釉'][this.step]+' · 按住添火，白针进金区后稳住';
      let text='按住 J 添火';
      if(this.hint)msg=this.tooHot?'火太旺了，降温后再试':'松早了，等金区下方的亮条蓄满';
      if(this.held){
        text=tooHot?'松手散热':ready?'现在松手':this.soak?'继续按住':'正在添火';
        if(tooHot)msg='火旺了，松手让窑温回落';
        else if(ready)msg=this.step===2?'釉色已成，松手出窑！':'火候正好，松手锁住窑温！';
        else if(this.soak)msg='保持按住，等下方亮条蓄满';
      }
      const x=185+270*this.target,w=270*this.radius;
      box(g,x-w,222,w*2,4,'#55374a');
      box(g,x-w,222,w*2*clamp(this.soak/soakTime),4,ready?jade:light);
      if(ready){
        spark(g,x-w,224,3,white);spark(g,x+w,224,3,white);
      }
      label(g,msg,320,238,16,ready?jade:white);
      button(g,320,144,text,this.held,silk[0],ready);
      return '分三次添火，看到「现在松手」就松开 J 或按钮';
    }
    drawSilk(g){
      loom(g,this.rows,this.pos,this.variant);
      sampleBar(g,this.variant,this.rows);
      flecks(g,220+200*this.pos,185-this.rows*12,this.glint,light);
      if(this.finish)return;
      const current=samples[this.variant][this.rows],s=silk[current];
      let msg='照锦样选'+s[1]+'丝，按 '+s[0]+' 引梭';
      if(this.hint)msg='丝线不对，选亮框里的'+s[1]+'丝';
      if(this.thread)msg=this.rows%2?'回梭向左，交错压住经线':'引梭向右，纬线穿过经线';
      label(g,msg,320,237,16,this.thread?light:white);
      for(let i=0;i<3;i++)button(g,210+i*110,102,silk[i][0]+'  '+silk[i][1],
        this.held&&i===this.selected,silk[i],this.hint&&current===i);
      return '从左到右读锦样，按 A / S / D 或点彩丝织满五梭';
    }
    draw(g){
      g.save();
      g.imageSmoothingEnabled=false;
      background(g);
      const top=g.createLinearGradient(0,66,0,94);
      top.addColorStop(0,'#fff07a');top.addColorStop(1,'#ff9c22');
      label(g,names[this.stage],320,82,34,top,144);
      const status=[this.height?'对榫':this.step+'/2 锤',this.step+'/3 火',this.rows+'/5 梭'][this.stage];
      label(g,this.pattern,192,82,14,light,54);
      label(g,status,448,82,14,light,54);
      g.save();
      if(this.flash)g.translate(round(this.flash*14*cos(this.time*73)),0);
      const help=this.stage===0?this.drawWood(g):this.stage===1?this.drawKiln(g):this.drawSilk(g);
      g.restore();
      if(this.finish){
        const msg=['榫头入卯，严丝合缝','窑火凝釉，青瓷出窑','经纬交错，花纹成锦'][this.stage];
        label(g,msg,320,237,17,light);
        button(g,320,124,this.perfect?'巧夺天工':'完工',false,silk[0],true);
        for(let k=0;k<12;k++){
          const a=k*2.4,d=70+25*cos(a)+42*soft(clamp(this.finish*3));
          spark(g,320+cos(a)*d,144+sin(a)*d*.33,round(2+sin(this.time*11+k)),k%2?white:gold);
        }
      }else{
        inset(g,128,308,384,30,'rgba(8,7,23,.90)',6);
        label(g,help,320,324,15,light,364);
      }
      g.restore();
    }
  }
  return Craft;
})();
