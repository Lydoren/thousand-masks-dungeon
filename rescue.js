'use strict';
// The rescue is one continuous trip. A missed beat costs time and widens
// the next window, never a life or an earlier chapter.
class Rescue {
  constructor(j){
    this.j=j;
    this.allies=j.data?.ruins?.wilds?.done||[];
    this.lamp=!!j.data?.prologue?.lantern;
    this.name=actors[j.data?.prologue?.hero??j.role?.hero??0][0];
    this.people=[0,1,2,3].map(hero=>({hero,weapon:0,action:'row',phase:0,face:1}));
    this.order=[1,3,2,0];
    const who=j.role?.hero??0;
    this.order[this.order.indexOf(who)]=0;this.order[3]=who;
    this.rank=j.role?.difficulty??1;
    this.route=this.rank===2?[2,0,1,2,0,2,1]:[0,1,2,1,0,2];
    this.lane=1;this.drift=1;this.course=0;
    this.elapsed=this.stride=this.surge=this.shake=this.wrong=this.spark=this.wind=0;
    this.misses=this.retries=this.aboard=this.called=this.pins=this.oars=0;
    this.finished=this.won=false;this.background={};
    this.queue=[];this.next('red');
  }
  next(mode){
    this.mode=mode;this.age=0;this.wrong=0;this.retries=0;
    this.face=({red:0,blue:1,gold:2})[mode];
    if(mode==='sail'){
      this.target=this.route[this.course];this.progress=0;
      this.period=[3.8,3.16,2.68][this.rank]+(this.allies.includes(15)?.48:0);this.lane=this.drift=Math.round(this.drift);
    }
    if(mode==='peg'){this.beat=0;this.wait=.35;}
    if(mode==='sprint'){this.wait=.1;this.charge=0;}
    if(mode==='dock'||mode==='missing')this.wait=mode==='dock'?.85:this.allies.includes(16)?1.46:2.4;
  }
  error(){
    this.wrong=.84;this.misses++;this.retries++;this.shake=.25;sound.play('fail');
  }
  signal(n){
    if(n!==this.face){this.error();return;}
    this.spark=.33;this.surge=.68;sound.play('switch');
    this.flag=n;this.next(n===2?'dock':'sail');
  }
  key(code){
    if(this.finished)return;
    if(code.startsWith('Key'))code=code.slice(3);
    const n=Number(code.replace(/^Digit|^Numpad/,''))-1;
    const act=['J','F','Enter','Space'].includes(code);
    if(this.face!==undefined){
      if(n>=0&&n<=2)this.signal(n);
      else if(['A','S','D'].includes(code))this.signal(['A','S','D'].indexOf(code));
      else if(act)this.signal(this.face);
      return;
    }
    if(this.mode==='sail'){
      const d=['ArrowUp','W'].includes(code)?-1:['ArrowDown','S'].includes(code)?1:0;
      if(d||n>=0&&n<=2)this.lane=Math.max(0,Math.min(2,d?this.lane+d:n));
    }else if(act)this.pull();
  }
  tap(x,y){
    if(y<42&&x>558){this.finished=true;return;}
    if(this.face!==undefined){
      const n=Math.round((x-171)/149);
      if(n>=0&&n<=2&&y>247&&Math.abs(x-171-149*n)<75)this.signal(n);
    }else if(this.mode==='sail'){
      this.lane=y<193?0:y<246?1:2;
    }else this.pull();
  }
  hammer(){
    this.wait=.22;
    if(Math.abs(this.needle-.5)>this.radius){this.error();return;}
    this.spark=.28;this.surge=.34;this.shake=.18;this.retries=0;
    sound.play('heavy');this.pins++;
    if(this.pins===3){this.next('sprint');this.wait=.72;}
  }
  get needle(){return .5-.48*Math.cos(this.beat);}
  get radius(){return Math.min(.48,[.26,.185,.143][this.rank]+this.retries*.09+(this.allies.includes(17)?.065:0));}
  pull(){
    if(this.wait>0)return;
    if(this.mode==='dock'||this.mode==='missing'){
      this.wait=1.12;this.surge=.45;sound.play('wood');
      const count=this.mode==='missing'?1:Math.min(3,11-this.called);
      for(let i=0;i<count;i++)this.queue.push({id:this.called++,age:-i*.18});
    }else if(this.mode==='peg')this.hammer();
    else if(this.mode==='sprint'&&this.oars<6){
      this.wait=this.allies.includes(18)?.41:.58;this.surge=.53;this.oars++;sound.play('boat');
      if(this.oars===6){this.spark=.34;this.next('break');sound.play('skill');}
    }else if(this.mode==='home'&&this.age>=11.5)this.finished=true;
  }
  step(dt){
    if(this.finished)return;
    this.elapsed+=dt;this.age+=dt;
    for(const k of ['spark','wrong','wait','surge','shake'])this[k]=Math.max(0,(this[k]||0)-dt);
    const mode=this.mode;
    this.wind=mode==='home'?Math.max(0,1-this.age*.42):1;
    this.stride+=dt*(mode==='sail'?1.13:mode==='break'?3:.6)+dt*this.surge*2.2;
    this.drift+=Math.sign(this.lane-this.drift)*Math.min(Math.abs(this.lane-this.drift),dt*3.75);
    if(mode==='sail'){
      this.progress+=dt/(this.period+.55*Math.min(3,this.retries));
      if(this.progress>=1){
        if(Math.abs(this.target-this.drift)>.47){
          this.error();this.progress=.17;sound.play('splash');
        }else{
          this.course++;this.retries=0;this.surge=.52;this.spark=.16;sound.play('bell');
          if(this.course===3)this.next('blue');
          else if(this.course===this.route.length)this.next('gold');
          else{this.target=this.route[this.course];this.progress=0;}
        }
      }
    }else if(mode==='dock'||mode==='missing'){
      for(const c of this.queue){
        c.age+=dt;
        if(c.age>=.89){this.aboard++;sound.play('pick');this.spark=.09;}
      }
      this.queue=this.queue.filter(c=>c.age<.89);
      if(this.aboard===11&&mode==='dock'&&!this.queue.length){
        this.next('missing');sound.play('warn');
      }else if(this.aboard===12){this.next('peg');sound.play('boss');}
    }else if(mode==='peg')this.beat+=dt*[2.61,3.12,3.42][this.rank];
    else if(mode==='break'&&this.age>2.23){
      this.next('home');this.won=true;sound.play('win');
    }
  }
  draw(s,mobile){
    const g=s.g,t=this.elapsed,m=this.mode,age=this.age;
    const {sin,cos,round,min,max,abs,PI}=Math;
    const clip=x=>max(0,min(1,x)),ease=x=>{const p=clip(x);return p*p*(3-2*p);};
    const light='#fff4c3',gold='#ffc65a',aqua='#7efff3',red='#ff8060',night='#070c21',navy='#071733',ice='#edfaff';
    const colors=['#be3026','#147882','#c67c22'],names=['赤脸','青脸','金脸'],orders=['起锚','转舵','靠岸'];
    const faces=['赤','青','金'];
    const travelling=m==='sail',boarding=m==='dock'||m==='missing',repaired=m==='sprint'||m==='break'||m==='home';
    const home=m==='home',dawn=home?ease(age/2.2):0;
    const wave=m==='sprint'?this.oars/6:m==='break'?1:0;
    const storm=m==='peg'||m==='sprint'||m==='break';
    const factor=travelling?this.progress:0;
    const pix=(x,y,w,h,c)=>s.rect(x,y,w,h,c);
    const line=(x,y,u,v,w,c)=>{
      const n=Math.ceil(max(abs(u-x),abs(v-y))),d=w>>1;
      for(let i=0;i<=n;i++){const f=i/(n||1);pix(x+(u-x)*f-d,y+(v-y)*f-d,w,w,c);}
    };
    const path=(c,points)=>{
      g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(round(points[i]),round(points[i+1]));
      g.closePath();g.fillStyle=c;g.fill();
    };
    const glow=(x,y,r,c)=>{
      let lamp=this.background[c];
      if(!lamp){
        lamp=this.background[c]=document.createElement('canvas');lamp.width=lamp.height=64;
        const h=lamp.getContext('2d'),p=h.createRadialGradient(32,32,0,32,32,32);
        p.addColorStop(0,c+'cf');p.addColorStop(.4,c+'57');p.addColorStop(1,c+'00');
        h.fillStyle=p;h.fillRect(0,0,64,64);
      }
      g.drawImage(lamp,round(x-r),round(y-r),r*2,r*2);
    };
    const backdrop=k=>{
      if(!this.background[k]){
        const b=this.background[k]=document.createElement('canvas');
        b.width=704;b.height=396;b.getContext('2d').drawImage(s.art[k],0,0,704,396);
      }
      return this.background[k];
    };
    const star=(x,y,c)=>{
      pix(x-4,y,9,1,c);pix(x,y-5,1,11,c);pix(x-1,y-1,3,3,ice);
    };
    const lamp=(x,y)=>{
      glow(x,y,24,'#ff772e');pix(x-4,y-8,9,18,'#7c2025');pix(x-6,y-6,13,13,'#e94c18');
      pix(x-4,y-5,9,10,'#ffa222');pix(x-1,y-5,4,10,light);
      pix(x-5,y-8,11,2,gold);pix(x-5,y+6,11,2,gold);pix(x,y+8,2,7,'#dc4918');
    };
    const mask=(x,y,k,scale=1)=>{
      // Paint the mirrored face in steps so it remains legible on a tiny button or mast.
      g.save();g.translate(round(x),round(y));g.scale(scale,scale);
      path(night,[-11,-12,11,-12,14,-4,11,6,4,14,-4,14,-11,6,-14,-4]);
      path(colors[k],[-9,-11,9,-11,12,-4,9,5,3,12,-3,12,-9,5,-12,-4]);
      for(const a of [-1,1]){
        g.save();g.scale(a,1);
        path(ice,[2,-5,9,-10,8,-5,4,-2,11,-3,8,2,4,2,2,7]);
        path(night,[1,-3,7,-6,11,-6,9,-3,5,-2,4,1]);
        pix(5,-2,3,3,night);pix(5,-2,1,1,light);pix(6,4,2,2,gold);
        g.restore();
      }
      path(gold,[0,-12,3,-8,0,-4,-3,-8]);pix(-3,7,7,2,night);pix(-2,7,5,1,light);g.restore();
    };
    const child=(x,y,i)=>{
      const c=['#fb6545','#65e9cc','#f8b744','#cba1ff'][i%4];
      const foot=sin(t*5+i)*1.2;
      g.save();g.translate(round(x),round(y+foot));
      pix(-4,-6,3,6,night);pix(2,-6,3,6,night);pix(-6,-15,12,11,night);pix(-5,-14,10,9,c);
      pix(-3,-10,2,5,'#fff5cf');pix(-5,-8,10,2,'#693b30');
      pix(-6,-23,13,11,night);pix(-4,-21,9,8,'#ffd9a8');pix(-5,-22,7,3,night);
      pix(-3,-18,2,2,night);pix(2,-18,2,2,night);pix(-4,-15,2,1,'#ef8359');
      if(i%2===0){pix(-7,-26,5,6,night);pix(3,-26,5,6,night);pix(-6,-23,4,1,c);pix(4,-23,4,1,c);}
      else{pix(-2,-26,6,4,night);pix(-2,-24,6,1,c);}
      if(i===11){pix(-8,-14,10,11,night);pix(-7,-13,8,9,'#3977b9');pix(-6,-12,3,6,light);}
      else if(home||i>=this.called){
        const up=sin(t*6+i)>0?3:0;pix(5,-14-up,3,7,c);pix(5,-17-up,3,4,'#ffd9a8');
      }
      g.restore();
    };
    g.save();
    if(this.shake&&!reduce.matches)g.translate(round(sin(t*75)*this.shake*8),round(cos(t*93)*this.shake*12));
    const pan=clip(this.course/this.route.length);
    g.drawImage(backdrop('flood'),-round(10+49*pan),-16);
    pix(0,0,640,360,'#000a2536');
    if(home){
      g.save();g.globalAlpha=dawn;g.drawImage(backdrop('market'),-24,-19);
      pix(0,0,640,360,'#15112657');g.restore();
      for(let k=0;k<15;k++)lamp(16+(k*137)%610,290-((k*201+age*(10+k%4))%284));
    }
    g.save();g.globalAlpha=this.wind;
    for(let i=0;i<124;i++){
      const x=round((i*283.1-t*(75+i%3*19)+67000)%686-18),y=round((i*35.1+t*(173+i%4*38))%377-9);
      g.fillStyle=i%4?'#7fddff74':'#bceaffad';g.fillRect(x,y,1,4);g.fillRect(x-1,y+4,1,3);
    }
    if(this.spark&&!reduce.matches){g.globalAlpha*=this.spark*.42;pix(0,0,640,360,ice);}
    g.restore();
    // Flowing silk identifies the safe channel. Umbrella-topped reefs occupy the other two.
    const rush=travelling?2:storm?4:1;
    for(let i=0;i<90;i++){
      const x=round((i*127-t*(34+i%11)*rush+1000000)%702-28),y=150+(i*67)%192+sin(t*3+i)*3;
      pix(x,y,(i%7)*2+2,1+i%2,i%3?'#72caff7f':'#d7fffccc');
    }
    // Six small craft flank the larger rescue boat. Each stroke calls an escort
    // up through the surge; aboard the lead boat are four rowers and twelve pupils.
    const escort=(a,b,z)=>{
      g.save();g.translate(round(a),round(b));g.scale(z,z);
      pix(-18,-31,2,34,night);pix(-16,-29,7,5,'#f15737');
      line(-7,-19,13,5,2,'#e2bd73');lamp(-18,-18);
      path(night,[-31,-9,-15,-5,18,-5,31,-12,22,5,-21,5]);
      line(-24,-5,24,-5,2,gold);pix(-25,4,45,2,aqua);
      pix(-9,-16,9,11,'#673536');pix(-8,-21,7,6,night);
      pix(-6,-18,4,4,light);pix(-11,-22,12,3,'#dc8645');
      for(let l=0;l<4;l++)pix(-26-l*5,7+l*3,22-4*l,1,'#9adcff');
      g.restore();
    };
    if(home||m==='red'||storm){
      for(let i=0;i<6;i++){
        const x=home?[30,88,147,490,551,608][i]:m==='red'?334+54*i:29+72*i;
        const y=home?270+8*Math.abs(i-2.5):m==='red'?219+7*(i%2):217+20*(i%2);
        const u=m==='sprint'&&i<this.oars?sin(t+i)*8+34:0;
        escort(x+u+sin(t+i)*5,y+cos(t*3+i)*4,home?.79:.71);
      }
    }
    if(travelling){
      const gate=604-347*factor,gy=168+52*this.target;
      for(let v=0;v<3;v++){
        const y=168+52*v,here=v===this.target;
        pix(0,y-22,640,44,here?'#0b767272':'#04153377');
        for(let i=0;i<20;i++)pix(31*i+6,y+23,15,1,'#9fe7ff69');
        if(!here){
          const x=gate+sin(t*5+v)*2;
          path('#06112a',[x-35,y+13,x-16,y-5,x-9,y,x+9,y-16,x+33,y+13]);
          line(x-32,y+10,x-16,y-5,2,'#7089a1');line(x-6,y-1,x+10,y-16,2,'#9ca3a9');
          line(x-35,y+13,x+32,y+13,2,ice);
          pix(x-2,y-24,4,23,'#582520');pix(x,y-25,1,20,gold);
          glow(x,y-26,27,'#ff4b23');
          path('#821e2d',[x-22,y-17,x-15,y-25,x,y-33,x+15,y-25,x+22,y-17]);
          path('#ff432e',[x-21,y-21,x-14,y-28,x,y-34,x+14,y-28,x+21,y-21]);
          for(const n of [-2,-1,0,1,2])line(x,y-34,x+n*9,y-21,1,'#ffe28d');
          pix(x-1,y-37,3,5,gold);
        }
      }
      for(let i=0;i<87;i++){
        const k=gate-185+i*2,v=gy+sin(i*.13-t*5)*4;
        pix(k,v,2,3,gold);pix(k,v+4,2,2,'#ff7827');
      }
      glow(gate,gy,40,'#1ffff9');star(gate,gy,light);
      s.tag(['上','中','下'][this.target]+'路',gate,gy-14,41,gold,12);
      for(let i=0;i<3;i++)s.tag((i+1)+'',611,168+i*52,27,i===this.lane?gold:ice,14,i===this.lane?'#a3391c':'#051326bd');
    }
    const launch=ease(this.elapsed/1.15);
    let bx=travelling?153:178,by=travelling?168+52*this.drift:211;
    if(m==='red')bx-=25*(1-launch);
    if(boarding){bx=228+27*(m==='dock'?ease(age/.85):1);by=249;}
    if(storm){bx=248+wave*82;by=222+sin(t*3)*7;}
    if(m==='break')bx+=440*ease(age/2.25);
    if(home){bx=248+67*ease(age/2.4);by=278;}
    by+=sin(t*4)*2-this.surge*5;
    if(this.lamp||this.allies.includes(18)){
      const x=bx+105,y=by-72+sin(t*4)*5;
      glow(x,y,34,'#ffbf4d');line(bx+94,by-23,x,y,1,gold);
      for(let k=-9;k<=9;k++){
        pix(x+k,y-7+abs(k)*.58,1,15-abs(k),k%3?'#ff7b2d':gold);
        pix(x-18+abs(k)*.46,y+k,6,1,gold);
      }
      pix(x+5,y-3,3,3,night);pix(x+5,y-3,1,1,light);
    }
    const scale=travelling?.84:1;
    if(boarding){
      // A physical gangplank links the roof steps and the bow.
      const bank=406,bottom=217;
      line(bx+100,by-12,bank,bottom,9,'#2a1831');line(bx+100,by-15,bank,bottom-2,3,'#edb464');
      for(let i=0;i<5;i++){
        const x=387+i*41;pix(x-3,bottom,7,60,'#25142c');pix(x-3,bottom,2,53,'#ae7040');
      }
      pix(382,bottom-2,193,6,'#411626');pix(382,bottom-3,192,3,'#f6b561');lamp(572,188);
      for(let i=this.called;i<(m==='missing'?12:11);i++){
        const x=i===11?551:406+i*12;
        child(x,bottom-3,i);
        if(i===11&&m==='missing')glow(x,bottom-15,18,'#ffa22f');
      }
      if(m==='missing'&&this.called===11)s.tag('等一等！',548,162,76,gold,13,'#621b28ed');
    }
    if(storm){
      // Wall of ink. Its crest recedes as the six strokes are made.
      const x=493+wave*62;
      const h=m==='break'?ease(age/1.5):0;
      // A rolling crest with a hollow trough facing the players.
      const x0=x+sin(t*2)*8-32,y0=135+sin(t*3)*5+216*h;
      for(let i=0;i<120;i++){
        const f=i/119,a=x0+i*2,b=y0-50*sin(f*PI)+12*sin(f*9)+sin(f*36+t*4)*3;
        const top=clip(f*1.7),bottom=b+top*300+cos(f*6)*5;
        pix(a,b,3,bottom-b+3,'#061434');
        for(let q=1;q<=4;q++){
          const shift=sin(f*12+t*3+q)*4;
          pix(a,b+q*q*5*top+shift,3,4+q%3,q<3?'#16548a':'#14315b');
        }
        pix(a,b,3,4,'#55dfff');pix(a,b-4,3,5,ice);
        if(i%5===0)pix(a-4,b-16+sin(t*5+i)*9,3,3,ice);
      }
      for(let i=0;i<52;i++){
        const u=x0+13+sin(i*.12)*37+i*.34;
        const v=y0+8+i*4+sin(t*4+i*.3)*3;
        pix(u,v,123,7,'#061434');pix(u,v,6+i%4*6,4,'#194977');
        if(i%3===0)pix(u-7,v-1,8,2,'#55dfff');
      }
      for(let i=0;i<40;i++){
        const u=x0+55-52*cos(i*.032),v=y0-29+sin(i*.032)*20+i*.88;
        pix(u-7,v,11,8,'#226494');pix(u-5,v,5,3,ice);
      }
      if(m==='break'){
        glow(502,209,126,'#ffc859');
        for(let i=0;i<36;i++){
          const x=500+cos(i*31)*age*145,y=200+sin(i*31)*age*125+50*age*age;
          pix(x,y,8,4,i%3?ice:gold);
        }
      }
    }
    g.save();g.translate(round(bx),round(by));g.scale(scale,scale);
    g.rotate(sin(t*3)*.022+this.surge*(storm?-.12:-.05));
    for(let i=0;i<26;i++){
      const x=-(i*53+t*(54+this.surge*164))%130-64;
      pix(x,2+sin(i*25+t*4)*8,8+i%11,i%2+1,i%3?ice:aqua);
    }
    // Mortise beams, lacquered planks, curling bow and gilt dragon head.
    path(night,[-143,-27,-81,-16,98,-16,137,-37,125,-3,102,15,-95,15,-127,4]);
    path('#8c3922',[-140,-25,-81,-13,97,-13,134,-33,123,-4,100,12,-96,12,-126,1]);
    line(-134,-22,-89,-15,4,gold);line(-89,-15,100,-15,4,gold);
    line(100,-15,136,-34,4,gold);line(92,11,128,-6,2,'#402039');
    for(let i=-5;i<=5;i++){
      const x=i*19;pix(x-8,-12,17,23,'#4e201c');pix(x-7,-11,15,19,'#a6451d');
      pix(x-6,-10,13,2,'#ee9844');pix(x-6,5,13,2,'#7a1d17');
      pix(x-3,-5,6,6,'#401827');pix(x-1,-4,3,3,gold);
    }
    pix(-100,5,200,3,'#2e131c');pix(-97,8,194,2,gold);
    for(const i of [-1,0,1]){
      const x=i*63,k=i+1;
      pix(x-6,-16,12,26,night);pix(x-4,-17,8,24,m==='peg'&&k>=this.pins?'#ae3c2d':'#fda941');
      if(m==='peg'&&k===this.pins){glow(x,-6,31,'#ff8423');star(x,-6,light);}
      else{pix(x-3,-9,6,9,'#824324');pix(x-1,-7,2,5,light);}
    }
    path('#9e3815',[108,-20,109,-46,98,-52,119,-49,127,-66,130,-46,142,-38,142,-29,130,-28,119,-14]);
    path(gold,[107,-26,111,-41,99,-54,118,-45,121,-61,127,-44,141,-37,140,-33,128,-35,124,-27,134,-27,136,-22,122,-22,113,-12]);
    line(107,-42,98,-47,2,light);pix(117,-41,8,5,night);pix(120,-40,3,3,ice);
    pix(128,-36,12,2,'#e2702c');pix(135,-35,4,3,'#753933');
    for(let k=0;k<5;k++)line(108,-36+k*4,95,-48+k*5,2,k%2?red:gold);
    line(-106,-17,-106,-103,4,'#331829');line(-107,-17,-107,-103,1,gold);
    pix(-109,-106,7,5,gold);lamp(-106,-18);
    const k=this.flag??0;
    for(let i=0;i<17;i++){
      const u=-109-i*3,v=-97+sin(i*.36+t*7)*i*.27;
      pix(u,v,4,29,colors[k]);pix(u,v,4,2,gold);pix(u,v+27,4,2,gold);
    }
    mask(-132,-82,k,.8);
    for(let i=0;i<4;i++){
      const id=this.order[i],a=this.people[id],x=-75+i*48,phase=(this.stride+i*.11)%1;
      const rowing=travelling||m==='sprint'||m==='break'||m==='home'&&age<2;
      a.action=rowing?'row':boarding&&i===3?'push':m==='peg'&&id===2&&this.wait>0?'strike':'idle';
      a.phase=a.action==='strike'?1-this.wait/.22:phase;
      g.save();g.translate(x,-16);g.scale(.68,.68);drawFighter(g,a,t);g.restore();
      if(rowing){
        const a=sin(phase*2*PI),b=cos(phase*2*PI),u=x+15+a*24,v=-4+b*8;
        line(x+4+a*7,-49,u,v,4,'#451e21');line(x+4+a*7,-49,u,v,2,'#ffc077');
        line(u,v,u+a*11,v+16,6,'#b05c2e');line(u,v,u+a*11,v+16,2,'#ffbb59');
        if(b>.1)pix(u-9,v+14,18,3,ice);
      }
    }
    for(let i=0;i<this.aboard;i++)child(-87+i*15,-9,i);
    for(const c of this.queue){
      if(c.age<0)continue;
      const z=clip(c.age/.89),start=c.id===11?551:406+c.id*12;
      child((start-bx)*(1-z)+(-87+c.id*15)*z,(213-by)*(1-z)-9*z-23*sin(PI*z),c.id);
    }
    pix(-99,-13,198,4,'#35131c');pix(-99,-13,198,2,gold);
    for(let i=0;i<28;i++){
      const k=(t*1.45+i*.37)%1,u=117+23*k;
      pix(u,3-k*(1-k)*(22+wave*47+i%7*8),1+i%4,2,ice);
      pix(i*8-108,12+sin(t*6+i)*2,8+i%3,2,i%2?ice:'#6ee5ff');
    }
    g.restore();g.restore();
    const caption=(name,str)=>{
      const span=min(593,(name.length+str.length)*15+42);
      s.tag(name+'　'+str,320,62,span,light,14,'#0a1025ed');
    };
    const hint=(label,color=light,w=407)=>{
      s.box(320-w/2,313,w,37,'#051129ef',color);
      s.text(label,320,332,15,color,w-20);
    };
    s.tag(home?'百工同舟':'终章 · 七船归来',70,21,124,gold,15);
    s.tag(this.won?'归岸':'离开',597,21,65,ice,13);
    if(!home){
      s.tag(this.aboard===12?'学童已齐':'学童 '+this.aboard+' / 12',492,21,108,this.aboard===12?aqua:gold,14);
      for(let i=0;i<12;i++)pix(164+i*21,17,17,8,i<this.aboard?gold:'#112c52');
      for(let i=0;i<12;i++)pix(164+i*21,25,17,1,i<this.aboard?light:'#6899be');
    }
    if(this.face!==undefined){
      const a=this.face;
      if(!a)caption(this.name,this.lamp?'师父，您留下的灯还亮着。今天，换咱们去！':'十年前，师父来接我们。今天，换咱们去！');
      if(a===1)caption('青禾','前头是暗滩！看我的红伞，绕过去！');
      if(a===2)caption('燕绯','飘带尽头就是学堂。孩子们，都来窗边！');
      s.tag(this.wrong?'再看一眼号令，换张脸谱':'变脸传号　'+names[a]+' · '+orders[a],320,245,288,this.wrong?red:gold,15);
      for(let i=0;i<3;i++){
        const u=171+i*149,c=i===a?gold:'#a4bad4';
        s.box(u-70,263,140,64,i===a?'#6b211cf0':'#08182af5',c);
        mask(u-42,295,i,1.5);
        s.text((mobile?'':(i+1)+'  ')+names[i],u+19,284,16,c);
        s.text(orders[i],u+19,306,13,ice);
      }
      s.text(mobile?'点相应的脸谱传令':'按 1、2、3 选脸谱　·　F 请同伴传令',320,343,13,light);
    }else if(travelling){
      const left=this.course<3;
      if(this.allies.includes(15)&&this.course===0)caption('燕叔','雪关起了烽火，你们还有时间，稳住舵！');
      else caption(left?'燕绯':'青禾',left?'石壁上的飞天衣带，画的就是这条水路。':'伞底下全是礁石。跟住金线，别松手！');
      s.tag('航标 '+this.course+' / '+this.route.length,320,97,106,gold,13);
      hint(this.wrong?'擦到礁石！船速放缓，再对准金线':mobile?'点水面换航道 · 沿金线走，避开红伞':'W / S 换航道 · 走金线，避红伞　或按 1、2、3',this.wrong?red:light);
    }else if(boarding){
      const last=m==='missing';
      if(last&&this.allies.includes(16)&&age<1.46)caption('阿禾','听，窗子后面有人应我的芦笙！');
      else if(last&&age<1.75)caption('沈照','九、十、十一……还差一个！');
      else if(last)caption('孩子','我去拿先生的点名簿了！船上也要点名！');
      else caption('沈照',this.aboard>=8?'九、十、十一……还差一个！':'小手抓住绳结！一个跟一个，别怕。');
      const v=last&&age<1.75?'窗边还有个孩子！':this.called===12?'十二个，一个都没少！':(mobile?'点这里':'按 F')+(last?'　拉他上船！':'　拉绳接孩子　'+this.aboard+' / 12');
      hint(v,last?gold:ice,330);
    }else if(m==='peg'){
      if(this.allies.includes(17))caption('秦烈','篾婆用青篾扎住了龙骨，趁现在砸紧木榫！');
      else caption('秦烈','龙骨要散了！趁浪头落下，把木榫砸回去！');
      const left=163,w=314;
      s.tag(['船身','龙骨','桅座'][this.pins]+'　'+this.pins+'/3',320,271,122,gold,14);
      pix(left-3,288,w+6,18,night);pix(left,291,w,12,'#5b2d39');pix(left+w*(.5-this.radius),291,w*this.radius*2,12,gold);
      pix(left+this.needle*w-4,283,8,28,night);pix(left+this.needle*w-2,285,4,24,ice);
      hint(this.wrong?'稍等一拍，金区更宽了':'白针进入金区时'+(mobile?'点一下':'按 F')+'　·　砸紧木榫',this.wrong?red:light);
    }else if(m==='sprint'){
      if(this.allies.includes(18)&&this.oars<3)caption('小满','鱼灯都跟上了，顺着灯火一起划！');
      else caption(this.oars<3?'秦烈':'众人',this.oars<3?'一船冲不开！六条小船，跟我排成雁阵！':'一、二！一、二！把他们带回家！');
      for(let i=0;i<6;i++){
        pix(195+i*42,285,38,12,night);pix(197+i*42,287,34,8,this.oars>i?gold:'#495676');
      }
      hint((mobile?'连续点按':'连按 F')+'  迎浪划桨　'+this.oars+' / 6',this.wait>0?ice:gold,300);
    }else if(m==='break'){
      const word=['一','起','回','家','！'];
      word.forEach((q,i)=>{if(age>i*.175)s.text(q,203+i*57,119,45,light);});
    }else if(home){
      const lines=[
        ['十年前的江上','陆九川','人齐了没？'],
        ['那一夜，我们只数了上岸的孩子。',this.name,'师父……我们忘了数撑船的人。'],
        ['今夜，孩子在头船上翻开点名簿。','孩子','十三，十四，十五……十六！'],
        ['十二个孩子，四个撑船的人。','众人','师父，人齐了！'],
        ['明年开春，学堂里添了一堂造船课。','孩子','先生，这回，换我学掌舵吧。']
      ];
      const [a,b,c]=lines[age<2.6?0:age<5.6?1:age<8.4?2:age<11.5?3:4];
      s.tag(a,320,88,min(540,a.length*17+24),gold,16);
      s.tag(b+'　'+c,320,123,min(554,(c.length+b.length)*17+47),light,16);
      if(age>=11.5)hint((mobile?'点击':'F')+'　回到岸上，继续探索',gold,259);
    }
  }
}
