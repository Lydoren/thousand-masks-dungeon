'use strict';
/* 月桥渡。船心在世界坐标，灯火和礁石随水面做微小起伏。 */
window.NightRiver=(()=>{
  const {sin,cos,abs,round,PI}=Math;
  const locations=[[370,251],[595,206],[845,290],[1090,223],[1280,265],[1520,312],[1740,240],[1990,206],[2290,294]];
  const rocks=[[524,303],[795,192],[1030,306],[1260,186],[1450,234],[1720,315],[1945,278],[2220,211]];
  function dot(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h);}
  function poly(g,fill,...a){
    g.fillStyle=fill;g.beginPath();g.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill();
  }
  function line(g,x,y,a,b,w,c){
    g.beginPath();g.moveTo(round(x),round(y));g.lineTo(round(a),round(b));g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  function glow(g,x,y,r,c){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c+'cf');grad.addColorStop(.36,c+'44');grad.addColorStop(1,c+'00');
    g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function lotus(g,x,y,t,lit){
    g.save();g.translate(round(x),round(y+2*sin(t*3+x)));
    const bright=lit?'#76ffe5':'#ff944c',rim=lit?'#25a794':'#b93856';
    glow(g,0,-6,lit?17:29,bright);
    for(let i=0;i<6;i++){
      const dy=i*3+4;
      dot(g,4*sin(i+t*6)-8+i,dy,17-i*2,1,i%2?bright:rim);
    }
    poly(g,'#352340',-17,-7,-5,-4,0,-17,5,-4,17,-7,11,0,-11,0);
    for(const d of [-1,1]){
      g.save();g.scale(d,1);
      poly(g,rim,-2,-1,2,-10,15,-7,10,-1);
      poly(g,bright,-1,-1,3,-6,14,-7,7,-4);
      poly(g,'#fff3b2',1,-4,5,-12,9,-5);
      g.restore();
    }
    poly(g,bright,-6,-6,0,-15,6,-6,1,-1);poly(g,'#ffffec',-3,-6,0,-12,3,-6,0,-3);
    if(!lit){
      const py=-26+2*sin(t*5);
      dot(g,-5,py,11,2,'#ffe486');dot(g,-3,py+2,7,2,'#ffe486');dot(g,-1,py+4,3,2,'#ffe486');
    }
    g.restore();
  }
  function rock(g,x,y,t){
    g.save();g.translate(x,round(y));
    poly(g,'#07122c',-27,0,-22,-9,-9,-20,9,-19,21,-12,25,0);
    poly(g,'#324457',-23,-2,-17,-9,-5,-17,6,-17,17,-13,22,-3);
    poly(g,'#657b80',-21,-6,-6,-18,9,-16,12,-13,0,-10,-5,-6);
    poly(g,'#15263e',-3,-2,3,-8,11,-12,14,-8,17,-1);
    line(g,-14,-12,-5,-17,3,'#92c575');line(g,-6,-17,8,-16,3,'#629269');
    for(let i=0;i<9;i++)dot(g,i*7-33+sin(i*4+t*4)*4,i%3-1,6,1,i%3===2?'#cdfafa':'#6ab5c8');
    g.restore();
  }
  function skiff(g,j,r){
    const p=j.p,t=j.t,x=round(p.x),y=round(p.y+sin(t*2.8)*2);
    g.save();g.translate(x,y);g.scale(p.face,1);
    for(let i=0;i<12;i++){
      const span=round((1-i/14)*92);
      dot(g,-span+sin(i*5+t*4)*6-12,2+i*2,span*2,2,i%2?'#050d237e':'#08203b63');
      dot(g,53+sin(i+t*8)*4,3+i*2,13-i,1,i%3?'#ffb33399':'#fee380cc');
    }
    for(let i=0;i<29;i++){
      const phase=(i*.23+t*1.25)%1;
      dot(g,62-phase*223,2+sin(i*13)*phase*16,round(9*phase)+1,1,i%3?'#b0fffb99':'#ebf8ffcf');
    }
    if(!reduce.matches)g.rotate(.012*sin(t*3)-p.vy*.0003);
    // Woven bamboo canopy, steered by the same oar angle as the hero's hands.
    poly(g,'#120c21',-91,-13,-86,-52,-76,-64,-39,-64,-27,-55,-23,-13);
    for(let i=-81;i<=-32;i+=5){
      dot(g,i,-52,4,36,'#583626');dot(g,i,-51,1,36,'#c48039');
    }
    for(let i=0;i<15;i++){
      const d=round(Math.sqrt(1-((15-i)/15)**2)*10);
      dot(g,-78-d,-63+i,39+d*2,1,i%3?'#8d5125':'#d5943b');
    }
    for(let i=-79;i<=-36;i+=14)line(g,i,-63,i-5,-48,3,'#2d1d2a');
    dot(g,-77,-45,32,22,'#24121e');dot(g,-74,-42,26,16,'#ff9a31');
    for(let i=0;i<4;i++)dot(g,-74+7*i,-42,2,16,'#643121');
    dot(g,-74,-35,26,2,'#643121');glow(g,-59,-35,27,'#ffab37');
    g.save();g.translate(4,-17);g.scale(.83,.83);
    drawFighter(g,p,t,j.data.mask);g.restore();
    poly(g,'#0a0b1a',-110,-30,-76,-20,44,-20,76,-36,67,-11,46,0,-82,0);
    poly(g,'#673019',-103,-25,-77,-16,47,-16,72,-31,60,-11,40,-3,-80,-3);
    for(let i=0;i<3;i++){
      const h=-18+5*i,col=['#fdc369','#a06138','#43202a'][i];
      line(g,-102+i*6,h-9,-77,h,2,col);line(g,-77,h,46,h,2,col);line(g,46,h,73-i*5,h-13,2,col);
    }
    for(let x=-74;x<50;x+=14)dot(g,x,-14,2,3,'#dd9642');
    line(g,55,-27,59,-57,3,'#4f2125');line(g,58,-55,78,-55,3,'#d3863a');
    dot(g,72,-54,1,8,'#ffbf56');glow(g,72,-37,25,'#fc8021');
    dot(g,65,-45,15,16,'#d34119');dot(g,67,-44,11,14,'#ff9b24');dot(g,69,-43,6,12,'#fff9ae');
    dot(g,66,-47,13,2,'#f3c260');dot(g,66,-29,13,2,'#f3b24c');dot(g,71,-27,2,8,'#eb4414');
    const swing=sin(p.phase*2*PI),px=3+swing*45,py=9+Math.min(0,cos(p.phase*2*PI))*14;
    line(g,18,-65,px,py,4,'#221326');line(g,18,-65,px,py,2,'#ce9253');
    line(g,px+(18-px)*.21,py-16,px,py,6,'#75412a');
    if(py>2)for(let i=0;i<6;i++)dot(g,px+i*4-10,py+sin(i+t*21)*3,5,1,'#acfaff');
    g.restore();
  }
  return class NightRiver {
    constructor(j){
      this.j=j;this.cool=0;this.boost=0;this.lag=0;this.time=0;this.elapsed=0;
      const d=j.data;
      this.lamps=locations.map(([x,y],i)=>({x,y,lit:d.lotus.includes(i)}));
      this.count=d.lotus.length;this.run=false;
      const p=j.p;p.x=clamp(p.x,120,2400);p.y=clamp(p.y,192,314);
      p.grounded=false;p.action='row';p.phase=.25;
    }
    target(x,y){
      const a=this.lamps.find(a=>Math.abs(a.x-x)<39&&Math.abs(a.y-y-10)<36);
      this.point=a?{x:a.x,y:a.y}:{x:clamp(x,120,2400),y:clamp(y,192,314)};
      this.j.streets.tap(x,y);
    }
    race(){
      if(this.j.data.lotus.length<9)return;
      this.run=true;this.point=null;this.elapsed=0;this.count=0;
      this.lamps.forEach(a=>a.lit=false);
      Object.assign(this.j.p,{x:142,y:252,vx:0,vy:0,face:1});
      this.j.camera=0;this.boost=0;this.lag=0;
      this.j.toast('九灯竞渡 · 点齐河灯，试试最快纪录',2);
      sound.play('boat');
    }
    step(dt,controls){
      const j=this.j,p=j.p,d=j.data;
      this.time+=dt;
      for(const k of ['cool','boost','lag','cd'])this[k]=Math.max(0,(this[k]||0)-dt);
      if(this.run)this.elapsed+=dt;
      let dx=controls.x,dy=Number(controls.down)-Number(controls.jump);
      if(dx||dy)this.point=null;
      if(this.point){
        const ax=this.point.x-p.x,ay=this.point.y-p.y;
        dx=clamp(ax/36,-1,1);dy=clamp(ay/21,-1,1);
        if(Math.hypot(ax,ay)<7)this.point=null;
      }
      if((j.pending.strike||j.pending.dash)&&!this.cd){
        this.boost=.51;this.cd=d.fixed.includes(2)?1.1:1.7;
        sound.play('boat');j.burst(p.x-56*p.face,p.y,'#91edff',9);
      }
      j.pending={};
      if(dx>.15||dx<-.15)p.face=Math.sign(dx);
      const speed=this.lag?77:this.boost?380:185;
      p.vx=nudge(p.vx,speed*(dx||(this.boost?p.face:0)),dt*1110);
      p.vy=nudge(p.vy,dy*136,dt*970);
      p.x=clamp(p.x+p.vx*dt,120,2400);p.y=clamp(p.y+p.vy*dt,192,314);
      p.phase=(p.phase+dt*(.24+Math.abs(p.vx)*.005))%1;
      if(!this.cool)for(const [x,y] of rocks){
        if(abs(x-p.x)<36&&abs(y-p.y)<18){
          this.cool=1;this.lag=d.fixed.includes(0)?.17:.75;this.boost=0;
          const dir=p.y>y?1:-1;p.vy=dir*120;p.vx*=.18;
          j.burst(x,y,'#d1fcff',10);sound.play('splash');break;
        }
      }
      for(const [i,a] of this.lamps.entries()){
        if(a.lit||Math.hypot(p.x-a.x,(p.y-a.y)*1.45)>(d.fixed.includes(1)?61:41))continue;
        a.lit=true;this.count++;sound.play('bell');j.burst(a.x,a.y-12,'#ffe576',18);
        if(!this.run){
          d.lotus.push(i);j.save();
          if(this.count===3)j.toast('灯上有行小字「给小满，留一盏灯」',4);
          if(this.count===6)j.toast('船底刻着和水车上一样的榫纹',3);
        }
        if(this.count===9){
          if(this.run){
            d.voyages++;const s=Math.round(this.elapsed*100)/100;
            const record=!d.record||s<d.record;
            if(record)d.record=s;
            j.toast((record?'新纪录！':'九灯竞渡 · ')+s+' 秒   最快 '+d.record+' 秒',5);
          }else j.toast('九灯相连 · 回去把外公的信交给小满吧',5);
          this.run=false;this.finish=4;this.point=null;this.boost=0;sound.play('win');j.save();
        }
      }
      this.finish=Math.max(0,(this.finish||0)-dt);
      j.camera+=(clamp(p.x-280+p.vx*.32,0,1880)-j.camera)*(1-Math.exp(-6*dt));
    }
    draw(s,mobile){
      const j=this.j,p=j.p,g=s.g,t=j.t,cam=round(j.camera);
      g.save();
      const offset=round((940-cam)*.19);
      for(let i=-1;i<=1;i++){
        g.save();g.translate(i*640+offset,0);
        if(i){g.translate(640,0);g.scale(-1,1);}
        g.drawImage(s.art.river,0,0,640,360);g.restore();
      }
      g.translate(-cam,0);j.streets.draw(g,cam,false);
      for(let i=0;i<104;i++){
        const x=i*79%2530,y=188+i*53%167;
        if(x<cam-25||x>cam+660)continue;
        dot(g,x+sin(t*3+i)*6,y,7+i%21,1,i%4?'#94ffff55':'#ffda795e');
      }
      for(const [x,y] of rocks)if(x>cam-36&&x<cam+678)rock(g,x,y,t);
      for(const a of this.lamps)if(a.x>cam-33&&a.x<cam+673)lotus(g,a.x,a.y,t,a.lit);
      if(this.point){
        const {x,y}=this.point;g.strokeStyle='#c0ffff';g.beginPath();g.ellipse(x,y,19+sin(t*7)*6,6,0,0,PI*2);g.stroke();
      }
      skiff(g,j,this);
      for(const f of j.fx)s.effect(f,t);
      j.streets.draw(g,cam,true);g.restore();
      if(!reduce.matches)for(let i=0;i<126;i++){
        const y=(i*887+t*(218+i%5*51))%367,x=(i*1499+1220-y*.14-cam*.29)%652;
        line(g,x,y,x-1,y+5+i%6,1,'#badeff52');
        if(y>190&&i%5===0)dot(g,x,y,4,1,'#c9ffffba');
      }
      if(this.finish)j.fireworks(s,4-this.finish);
      s.box(9,8,115,33);lotus(g,29,29,t,true);
      s.text(this.count+' / 9',80,25,18,amber);
      s.box(266,6,108,32);s.text('月桥渡',320,23,20,amber);
      if(this.run)s.tag(this.elapsed.toFixed(1)+' 秒',182,24,87);
      s.box(490,8,96,31);s.text(mobile?'靠岸':'F 靠岸',538,24,15);
      s.box(594,8,37,31);s.text('Ⅱ',613,24,15);
      const hint=this.count===9?'九灯已亮 · 可以回镇，也可以挑战竞渡':this.time<4?'靠近粉色河灯将它点亮，绕开礁石':'';
      if(j.tipTime>0||hint)s.tag(j.tipTime>0?j.tip:hint,320,56,338,amber);
      if(this.count===9){
        s.box(392,8,90,31,'#821c23');s.text(mobile?'再赛一程':'R 竞渡',437,24,14);
      }
      s.tag(mobile?'点水面行船 · 拖动转向':'W A S D 划船  ·  J 加速  ·  F 靠岸',mobile?116:320,341,mobile?190:292);
      if(mobile){s.box(537,308,92,39,'#811c21');s.text(this.cd?this.cd.toFixed(1):'加速',583,328,16);}
      else if(this.cd)s.tag('蓄力 '+this.cd.toFixed(1),564,338,98);
    }
  };
})();
