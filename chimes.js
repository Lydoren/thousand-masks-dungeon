'use strict';
/* 记住亮起的钟。颜色、形状、位置和名称同步，不依赖音量。 */
window.Chimes=class Chimes {
  constructor(j){
    this.j=j;this.round=j.data.bells%3;
    this.x=[168,241,319,396,478];this.y=[169,162,159,158,155];
    this.col=['#4affe6','#ffc744','#ff5a87','#c799ff','#ff8938'];
    this.set();
  }
  set(){
    this.keys=[];this.errors=0;this.t=0;this.won=false;
    while(this.keys.length<3+this.round){
      const n=Math.floor(Math.random()*5);
      if(n!==this.keys.at(-1))this.keys.push(n);
    }
    this.repeat();
  }
  repeat(){
    this.n=0;this.preview=0;this.delay=.55;this.lit=-1;this.flash=0;this.miss=0;
  }
  ring(i){
    this.lit=i;this.flash=.54;
    sound.note(i);
  }
  update(dt){
    this.t+=dt;
    this.flash=Math.max(0,this.flash-dt);this.miss=Math.max(0,this.miss-dt);
    if(this.preview>=0&&(this.delay-=dt)<=0){
      if(this.preview===this.keys.length)this.preview=-1;
      else{this.ring(this.keys[this.preview++]);this.delay=.77;}
    }
  }
  choose(i){
    if(this.won){
      if(this.round===2)return 'close';
      this.round++;this.set();return;
    }
    if(i===-1){this.repeat();return;}
    if(this.preview>=0||i<0||i>4)return;
    this.ring(i);
    if(i===this.keys[this.n]){
      this.n++;this.miss=0;
      if(this.n===this.keys.length){
        this.won=true;this.j.data.bells=Math.max(this.j.data.bells,this.round+1);
        this.j.save();
      }
    }else{this.errors++;this.miss=1.3;}
  }
  key(k){
    if(k==='Escape')return 'close';
    if(k==='KeyR')return this.choose(-1);
    if(/^Digit[1-5]$/.test(k))return this.choose(Number(k.slice(-1))-1);
    if(this.won&&['Space','Enter','KeyF'].includes(k))return this.choose(0);
  }
  tap(x,y){
    if(y<54&&x>540)return 'close';
    if(this.won)return this.choose(0);
    if(y>298&&x>496)return this.choose(-1);
    if(y>94&&y<244){
      const i=this.x.findIndex(a=>Math.abs(x-a)<=38);
      if(i>=0)return this.choose(i);
    }
  }
  draw(s,mobile){
    const g=s.g;
    g.drawImage(s.art.chimes,0,0,640,360);
    s.tag('返回',593,24,63);
    s.tag('回响  '+(this.round+1)+' / 3',67,24,101);
    for(let i=0;i<5;i++){
      const x=this.x[i],y=this.y[i],c=this.col[i];
      const light=this.lit===i&&this.flash>0;
      const help=this.preview===-1&&this.errors>=2&&i===this.keys[this.n];
      if(i===0&&!light&&!help){
        const shade=g.createRadialGradient(x,y,6,x,y,60);
        shade.addColorStop(0,'#060b20b0');shade.addColorStop(1,'#060b2000');
        g.fillStyle=shade;g.fillRect(x-61,y-61,122,122);
      }
      if(light||help){
        g.save();
        const r=light?44+(1-this.flash/.54)*20:45+Math.sin(this.t*4)*4;
        const glow=g.createRadialGradient(x,y,4,x,y,r);
        glow.addColorStop(0,c+'df');glow.addColorStop(1,c+'00');
        g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
        g.lineWidth=2;g.strokeStyle=c;
        g.beginPath();g.ellipse(x,y,r*.72,r,0,0,Math.PI*2);g.stroke();
        s.tag('▼',x,107,30,c,18);g.restore();
      }
      s.tag((mobile?'':i+1+' ')+['宫','商','角','徵','羽'][i],x,226,46,light?paper:c,15);
    }
    const slots=this.preview<0?this.n:this.preview;
    for(let i=0;i<5;i++){
      const x=261+i*29;
      g.save();g.translate(x,267);g.rotate(Math.PI/4);
      s.rect(-7,-7,14,14,i>=this.keys.length?'#171523':i<slots?this.col[this.keys[i]]:'#ba9376');
      s.rect(-5,-5,10,10,i<slots?'#fffdda':'#141324');g.restore();
      if(i<this.n)s.text(['宫','商','角','徵','羽'][this.keys[i]],x,291,13,paper);
    }
    if(this.won){
      s.box(109,305,422,43,'#802326');
      s.text(this.round===2?'余音绕梁 · 回镇邀小满放烟花':'记住了！  轻点继续听下一串钟声',320,327,16,amber);
    }else{
      const tip=this.preview>=0?'看箭头记顺序，等钟声停下':this.miss?'这口钟没对上，从刚才那一口继续':mobile?'按照刚才的顺序轻点钟身':'按 1 至 5 或点钟，重现刚才的顺序';
      s.tag(tip,292,329,355,this.miss?'#ffb392':paper,15);
      s.box(501,309,109,38,'#73192a');s.text(mobile?'再听一遍':'R 重听',555,329,16);
    }
  }
};
