'use strict';
// All moving scenery is drawn in world coordinates, on either side of the player.
const theatre=(()=>{
  const {sin,cos,round,min,max,abs}=Math;
  const tint=document.createElement('canvas');tint.width=212;tint.height=140;
  const cut=tint.getContext('2d');
  function puppet(s,x,y,p,t,scale,face,golden){
    cut.clearRect(0,0,212,140);cut.save();cut.translate(106,124);
    drawFighter(cut,p,t,-1);cut.restore();
    cut.globalCompositeOperation='source-in';cut.fillStyle=golden?'#ffd37e':'#391328';cut.fillRect(0,0,212,140);
    cut.globalCompositeOperation='source-over';
    const g=s.g;g.save();g.translate(round(x),round(y));g.scale(face*scale,scale);
    g.drawImage(tint,-106,-124);g.restore();
  }
  function thread(s,x,y,tx,ty,bow,c){
    const steps=round(Math.hypot(tx-x,ty-y)*.65);
    for(let i=0;i<steps;i++){
      const a=i/steps;
      s.rect(x+(tx-x)*a,y+(ty-y)*a+bow*sin(a*Math.PI),2,2,c);
    }
  }
  function stage(r,s,x,y,halo){
    const w=r.night,n=w.s,g=s.g,p=r.j.p,t=r.tick,ready=n.act>0;
    if(y>848||y+360<535||x+640< -1540||x> -956)return;
    lampProp(g,'projector',-1453,816,t,ready);
    for(const [px,lit] of [[-1420,ready],[-1090,n.show||w.spot?.name==='shadow']]){
      s.rect(px-36,810,72,7,'#39172c');s.rect(px-34,809,68,4,lit?'#ffc870':'#946432');
      for(let i=-29;i<=29;i+=14)s.rect(px+i,810,3,3,paper);
      if(lit)halo(g,px,805,53,'#ff882d');
    }
    if(!ready)return;
    thread(s,-1450,768,-1090,809,17,'#ffac6488');
    const k=n.act-1,playing=n.show&&w.stageSong>0;
    const phase=(t*1.24)%1,motion=playing?p.action:['jump','strike','dash','idle'][k];
    const h=playing?clamp(816-p.y,0,90):k===0?round(sin(phase*Math.PI)*63):0;
    const u=playing?clamp((p.x+1210)*.3,-76,76):k===2?phase*105-55:3;
    const q=playing?p:{action:motion,phase,seq:1,walk:phase};
    const gx=-1255+u,gy=795-h;
    halo(g,gx,gy-63,97,'#ffb137');
    g.save();g.globalAlpha=.85;
    if(!playing||n.cuts.length<3){
      thread(s,gx,gy-46,-1401,816,5,'#33101e');
      thread(s,gx+21,gy-31,-1371,816,15,'#45122a');
    }
    const golden=playing&&n.cuts.length===3;
    if(!golden)puppet(s,gx,gy,q,t,1.23,playing?p.face:1,false);
    g.restore();
    if(golden){
      const cx=round(-1346+34*sin(t*2.1));
      const cy=784-round(h*.53+8*sin(t*7));
      thread(s,cx,cy-45,-1382,816,5,'#3f1a24');
      halo(g,cx,cy-40,84,'#ff9e18');
      cut.clearRect(0,0,212,140);cut.save();cut.translate(106,102);
      w.lion.shadow(cut,t,w.beat*2,p.action==='strike'?'attack':'free');cut.restore();
      cut.globalCompositeOperation='source-atop';
      cut.fillStyle='#ffab0e95';cut.fillRect(0,0,212,140);
      cut.globalCompositeOperation='source-over';
      g.save();g.translate(round(cx),cy);g.scale(2,2);
      g.drawImage(tint,-106,-102);g.restore();
    }
    if(!n.show&&w.spot?.name!=='shadow'){
      const sign=round(700+5*sin(t*4));
      s.tag('站到这里',-1090,sign,71,amber,12);
      for(let i=0;i<6;i++)s.rect(-1096+i,sign+15+i,13-i*2,1,paper);
    }
    if(n.show){
      for(let i=0;i<6;i++){
        const u=-1590+i*62;
        g.save();g.translate(u,round(813-max(0,sin(t*6+i))**4*7));
        g.scale(.8,.8);drawProp(g,'npc',4+i%3,true,t+i);g.restore();
      }
    }
  }
  function props(r,s,x,y,halo){
    const g=s.g,w=r.night,t=r.tick,p=r.j.p,n=w.s;
    const visible=(u,v,a=60)=>u>x-a&&u<x+640+a&&v>y-32&&v<y+360+a;
    const upper=(u,v)=>{for(let h=0;h<5;h++)s.rect(u+h-5,v+h+sin(t*4)*3,11-2*h,1,amber);};
    if(visible(-1935,816,110)){
      lampProp(g,'cart',-1948,816,t,w.spot?.name==='cart');
      if(!n.invited&&!n.show&&p.x> -2090)upper(-1938,706);
    }
    if(visible(w.actor.x,816,130)){
      const a=w.actor.x;
      g.save();g.translate(round(a+33),round(815-(n.invited&&a< -1356?abs(sin(t*13))*6:0)));
      g.scale(1.19,1.19);drawProp(g,'npc',3,true,t);g.restore();
      if(!r.j.tipTime&&p.y>720&&p.y<850&&abs(p.x-a)<169&&a< -1490){
        const msg=n.invited?'跟我来，戏台还能用！':'借两团灯火，我给你做张面具。';
        s.tag(msg,a+34,686,msg.length*12+20,'#fff1cd',12,'#331027e8');
      }
    }
    stage(r,s,x,y,halo);
    if(visible(-697,1192,103)){
      lampProp(g,'drum',-697,1192,t,w.boss.active);
      if(!w.boss.active)upper(-697,1102);
    }
    for(const [i,[u,v]] of nightPots.entries()){
      if(!visible(u,v)||n.pots.includes(i))continue;
      lampProp(g,'pot',u,v,t,nearNight(p,u,v,70));
    }
    for(const [i,[u,v]] of prizes.entries()){
      if(!visible(u,v)||n.cuts.includes(i))continue;
      const a=round(v-46+sin(3*t+i)*6);
      halo(g,u,a,49,'#ffbe4b');
      g.save();g.translate(u,a);g.rotate(.7854);
      s.box(-16,-16,32,32,'#951c2c','#fff795');g.restore();
      s.text(['翅','睛','尾'][i],u,a,14,paper);
      for(let n=0;n<6;n++)s.rect(u+cos(t+n*1.047)*28,a+sin(t+n*1.047)*28,2,2,paper);
    }
    for(const o of w.fish){
      const u=o.x,v=o.y-73;
      if(!visible(u,v,45))continue;
      const lit=o===w.hold;
      if(lit){
        halo(g,u,v,58,'#53fdeb');
        for(let n=0;n<25;n++)s.rect(u+cos(t+n*.251)*29,v+sin(t+n*.251)*25,2,2,'#aafff5');
      }
      lampProp(g,'fish',u,v,t+u*.13,lit);
    }
    if(w.line){
      const o=w.line.to;
      thread(s,p.x,p.y-51,o.x,o.y-80,6,'#18203d');
      thread(s,p.x,p.y-53,o.x,o.y-82,6,'#7efcff');
    }
    if(w.boss.active)w.boss.draw(g);
    w.flock.draw(g);
    if((r.d.lion||visible(-2340,816,120)))w.lion.draw(g);
    if(!r.d.lion&&visible(-2340,816,120)){
      const k=round(sin(t*4)*3);
      halo(g,-2341,761,36,'#ffa942');
      upper(-2340,696);
      if(p.x< -2415&&t<7)s.tag('救救我！',-2340,673+k,68,paper,12,'#491d2bee');
    }
  }
  function front(r,s,x,y,halo){
    const w=r.night,j=r.j,g=s.g,t=r.tick,p=j.p;
    if(w.guard>0){
      for(let k=0;k<38;k++)s.rect(p.x+cos(k*.165+t)*44,p.y-40+sin(k*.165+t)*52,3,3,'#65f9fa');
    }
    for(const a of w.fly)if(a.age>a.delay){
      halo(g,a.x,a.y,15,'#ff9e2f');s.rect(a.x-2,a.y-3,5,7,amber);s.rect(a.x-1,a.y-2,3,4,paper);
    }
    for(const a of w.notes){
      g.save();g.globalAlpha=min(1,4*a.life);
      s.text(a.label,a.x,a.y-30*(1.12-a.life),15,a.c);g.restore();
    }
    if(w.confetti>0){
      g.save();g.globalAlpha=min(1,w.confetti*2);
      for(let i=0;i<65;i++){
        const u=x+(i*29.32+11*cos(i+3*t))%640,v=y+(i*53.62+t*(58+i%6*17))%360;
        s.rect(u,v,2+round(sin(5*i+t*11)*2),5,['#ffd25c','#ed502d','#6efff8'][i%3]);
      }
      g.restore();
    }
    if(x< -70&&y>491&&y<=922){
      const water=y>840?1221:862;
      if(water===862&&y>602)return;
      g.save();
      for(let k=0;k<49;k++){
        const u=(k*179-t*14-x*.4+9000)%700;
        const v=water+(k*79)%55;
        s.rect(x+u,v,round(8+sin(t*3+k)*6),1,k%3?'#72c7dd77':'#ffe29b88');
      }
      g.restore();
    }
  }
  return {props,front};
})();
