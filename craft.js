'use strict';

// 工坊以真实秒数计时。一次按住只对应一次主动操作，持续按住可请求辅助。
window.Craft = (() => {
  const {round, min, max, abs, sin, cos, PI} = Math;
  const gold='#ffb52c', light='#ffeb9e', white='#fff9db', shadow='#150f1f';
  const names=['榫卯合木','控火烧瓷','穿梭织锦'];
  const wood=['#271127','#4d1e23','#752f21','#98401e','#bd581e','#e57b23','#ffac37','#ffd263','#fff3ac'];
  const glaze=['#153365','#22539e','#54b6d1','#90e1e5','#d3ffff','#fff9d8'];
  const labels=['合榫','添火','引梭'];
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
        for(let i=0;i<5;i++)box(p,177+i*10,81,10,2,wood[i+3]);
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
  // Cache the two movable timber halves; the beam on the right stays in place.
  let timber;
  function woodPuzzle(g,progress) {
    if(!timber) {
      timber=document.createElement('canvas');
      timber.width=338;timber.height=100;
      const p=timber.getContext('2d');p.translate(-151,-94);
      plank(p);
    }
    g.drawImage(timber,0,0,159,100,151+round(progress*49),94,159,100);
    g.drawImage(timber,179,0,159,100,330-round(progress*44),94,159,100);
    if(progress>.72) {
      // Close the cutaway as the two pieces meet, then highlight the seam.
      g.save();g.globalAlpha=clamp((progress-.72)/.28);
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
    if(!progress)arrow(g,320,150,gold);
  }
  function kiln(g,t,heat) {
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
      const width=j<18?round(11+5*Math.exp(-j*.4)):round(11+16*Math.pow(sin((j-18)*PI/51),.71));
      const left=320-width, y=112+j;
      box(g,left-2,y,width*2+4,1,'#131837');
      box(g,left,y,width*2,1,glaze[2]);
      box(g,left+3,y,width*1.55,1,glaze[3]);
      box(g,left+width*.55,y,width*.83,1,glaze[4]);
      if(j>21&&j<42)box(g,left+width*.45,y,3,1,glaze[5]);
      if([0,1,6,15,17,23,25,57,60,61,65].includes(j))box(g,left,y,width*2,1,glaze[1]);
    }
    for(let k=0;k<8;k++) {
      const a=k*PI/4;
      lines(g,glaze[1],3,320,154,320+round(sin(a)*10),154+round(cos(a)*10));
      box(g,317+cos(a)*10,151+sin(a)*10,6,6,glaze[1]);
    }
    box(g,317,151,6,6,glaze[4]);
    if(heat>.5)spark(g,305,141,3+round(2*sin(t*12)),white);
  }
  function loom(g,rows,pos) {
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
    for(let j=0;j<3;j++) {
      const y=159-j*19;
      for(let k=0;k<50;k++){
        if(rows<=j && (rows<j||(!j||j===2?k/50>pos:k/50<pos)))continue;
        const x=220+k*4;
        const d=abs((k+1)%10-5);
        box(g,x,y,4,19,j===1?'#78477f':'#9b273a');
        box(g,x,y+2,4,15,j===1?'#a65393':'#dc413d');
        box(g,x,y+1,4,1,gold);
        for(const s of [-1,1])box(g,x,y+8+s*(6-d*1.5),4,3,d===3?white:gold);
        if(k%2===0)box(g,x,y,1,19,'#ec9c6799');
      }
    }
    const sx=220+200*pos,sy=166-min(rows,2)*19;
    for(let k=-20;k<=20;k++) {
      const h=round(8-abs(k)*.38);
      box(g,sx+k,sy-h,1,2*h+1,'#381d33');
      if(h>1)box(g,sx+k,sy-h+1,1,2*h-1,wood[6]);
    }
    box(g,sx-9,sy-3,18,7,'#b62336');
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
  class Craft {
    constructor(stage){
      this.stage=stage;
      this.held=false;
      this.time=this.holdTime=this.misses=this.finish=this.hint=this.flash=0;
      this.done=this.perfect=false;
      this.pos=stage===2?0:.14;
      this.target=[.5,.7,0][stage];
      this.radius=[.145,.13,.085][stage];
      this.rows=this.thread=this.idle=this.queue=0;
      this.seamless=true;
      this.angle=-.86;
    }
    win(perfect) {
      if(this.finish)return;
      this.perfect=perfect;
      this.finish=.001;
      this.held=false;
    }
    down() {
      if(this.held||this.finish)return;
      this.held=true;
      this.holdTime=0;
      if(this.stage===0) {
        const d=abs(this.pos-this.target);
        if(d<=this.radius)this.win(!this.misses&&d<.068);
        else if(++this.misses>=3)this.win(false);
        else {this.flash=.32;this.hint=1.4;this.radius+=.07;}
      } else if(this.stage===1) {
        this.pos=min(.89,this.pos+.09);
      } else {
        if(this.thread>0) {
          if(this.thread<.48)this.seamless=false;
          this.queue=min(2,this.queue+1);
        } else {
          if(this.idle>.46)this.seamless=false;
          this.startRow();
        }
      }
    }
    startRow(){
      this.thread=.001;
      this.idle=0;
      this.target=this.rows%2?0:1;
    }
    up() {
      if(!this.held)return;
      this.held=false;
      if(this.finish||this.stage!==1)return;
      const err=abs(this.pos-this.target);
      if(err<=this.radius)this.win(!this.misses&&err<.069);
      else if(++this.misses>=4)this.win(false);
      else {this.flash=.24;this.hint=1.5;this.radius=min(.23,this.radius+.03);}
    }
    update(dt) {
      if(this.done)return;
      this.time+=dt;
      this.flash=max(0,this.flash-dt);
      this.hint=max(0,this.hint-dt);
      if(this.finish) {
        this.finish+=dt;
        this.pos+=(this.target-this.pos)*min(1,dt*14);
        if(this.finish>.96)this.done=true;
        return;
      }
      if(this.held)this.holdTime+=dt;
      if(this.stage===0) {
        this.angle+=dt*(1.85-this.misses*.3);
        this.pos=.5+.47*sin(this.angle);
        if(this.held&&this.holdTime>1.2)this.win(false);
      } else if(this.stage===1) {
        const rate=!this.held?-.1:this.holdTime>1.95?-.38:.33;
        this.pos=max(.14,min(.95,this.pos+dt*rate));
        if(this.holdTime>2.4&&this.held)this.win(false);
      } else if(this.thread>0) {
        this.thread+=dt;
        const cursor=soft(clamp(this.thread/.65));
        this.pos=this.rows%2?1-cursor:cursor;
        if(this.thread>=.65) {
          this.thread=0;this.rows++;
          if(this.rows>=3)this.win(this.seamless);
          else if(this.queue){this.queue--;this.startRow();}
        }
      } else if(this.rows) {
        this.idle+=dt;
        if(this.held&&this.idle>.32) {
          this.seamless=false;this.startRow();
        }
      }
    }
    draw(g) {
      g.save();
      g.imageSmoothingEnabled=false;
      background(g);
      const top=g.createLinearGradient(0,66,0,94);
      top.addColorStop(0,'#fff07a');top.addColorStop(1,'#ff9c22');
      label(g,names[this.stage],320,82,34,top,144);
      const t=this.time, f=soft(clamp(this.finish*3));
      if(this.stage===0) {
        g.save();
        g.translate(round(this.flash*8*cos(t*75)),0);
        woodPuzzle(g,f);g.restore();
      }
      if(this.stage===1) kiln(g,t,this.pos);
      if(this.stage===2) loom(g,this.rows,this.pos);
      gauge(g,this.pos,this.target,this.radius);
      let msg=['对准金色区域，按下合榫','按住添火，进入金区时松开','轻点引梭，抵达另一端再点'][this.stage];
      if(this.hint)msg=this.stage===0?'再试一次，金区已放宽':this.pos>.7?'火旺，降温后再按':'火候未到，再按久一些';
      if(this.stage===1&&this.held)msg=this.pos>.83?'火旺，稍候窑温回落':this.pos>.7-this.radius?'已到火候，松手出窑':'按住添火，进入金区时松开';
      if(this.stage===2&&this.rows)msg='已织 '+this.rows+' / 3 梭　'+(this.thread?'等待梭子靠岸':'点击换层，反向穿梭');
      let tool=this.stage===1&&this.held?'出窑':labels[this.stage];
      if(this.finish) {
        msg=['榫头入卯，严丝合缝','窑火凝釉，青瓷出窑','经纬交错，花纹成锦'][this.stage];
        tool=this.perfect?'巧夺天工':'完工';
        for(let k=0;k<12;k++){
          const a=k*2.4,d=70+25*cos(a)+42*f;
          spark(g,320+cos(a)*d,144+sin(a)*d*.33,round(2+sin(t*11+k)),k%2?white:gold);
        }
      }
      label(g,msg,320,238,16,this.finish?light:white);
      const y=253+(this.held?2:0);
      frame(g,261,y,118,36,this.finish?'#873025':'#89132a');
      inset(g,267,y+5,106,18,this.held?'#84132a':'#ae1826',3);
      label(g,tool,320,y+19,this.perfect?18:23,white,100);
      g.restore();
    }
  }
  return Craft;
})();
