'use strict';
// 墨龙 · articulated shadow puppet. Bone positions follow the head, the paper cutouts
// are rasterised once at scene resolution, and the jaw, eyes and fins move separately.
window.InkDragon=(()=>{
  const {round:R,sin,cos,PI,max,min,abs,hypot,atan2}=Math;
  const lim=(n,l,h)=>max(l,min(n,h)),curve=q=>q*q*(3-2*q),lerp=(a,b,q)=>a+(b-a)*q;
  const base=1192,lo=-733,hi=-75,cache=[];
  const white='#fffdd4',gold='#ffda60',red='#ff5640',turq='#72ffee',black='#08071b';
  // Build hard-edged ink silhouettes without antialiasing.
  function art(enraged){
    const pal=('000000 08071b 15122c 2e2542 523052 72293a c36930 f0902a ffda60 fffdd4 '+
      (enraged?'530b29 8d1534 e43634 f7782b ffd970 511048 b12b48 f54719 ffbd23 fff584':
        '0e1d38 123761 11617b 169a9a 72ffee 690e38 aa1838 f13c2e ff9335 ffe695'))
      .split(' ').map(v=>0xff000000|parseInt(v.slice(4)+v.slice(2,4)+v.slice(0,2),16));
    let w,x0,y0,a;
    const span=(x,b,y,c)=>a.fill(pal[c],(R(y)+y0)*w+x0+R(x),(R(y)+y0)*w+x0+R(b)+1);
    function dot(x,y,c,r=0){
      for(let i=-r;i<=r;i++){const b=R(Math.sqrt(r*r-i*i));span(x-b,x+b,y+i,c);}
    }
    function line(c,r,...xy){
      for(let i=2;i<xy.length;i+=2){
        const [x,y,u,v]=xy.slice(i-2,i+2),d=max(1,abs(x-u),abs(y-v));
        for(let j=0;j<=d;j++)dot(lerp(x,u,j/d),lerp(y,v,j/d),c,r);
      }
    }
    // Even-odd fill supports concave horns, feather tips and cutout collars.
    function fill(c,...p){
      const ys=p.filter((v,i)=>i%2);
      for(let y=min(...ys);y<=max(...ys);y++){
        const cross=[];
        for(let i=0,k=p.length-2;i<p.length;k=i,i+=2){
          if((p[i+1]>y)===(p[k+1]>y))continue;
          cross.push(p[i]+(y-p[i+1])*(p[k]-p[i])/(p[k+1]-p[i+1]));
        }
        cross.sort((l,r)=>l-r);
        for(let i=0;i<cross.length;i+=2)span(cross[i],cross[i+1],y,c);
      }
    }
    function shape(c,...p){line(1,1,...p,p[0],p[1]);fill(c,...p);}
    const sprite=(width,height,x,y,fn)=>{
      const b=document.createElement('canvas');
      b.width=w=width;b.height=height;x0=x;y0=y;
      const g=b.getContext('2d'),image=g.createImageData(w,height);
      a=new Uint32Array(image.data.buffer);fn();g.putImageData(image,0,0);
      return {b,x,y};
    };
    function jewel(x,y,r,c=14){
      dot(x,y,1,r+2);dot(x,y,7,r+1);dot(x,y,1,r);dot(x,y,c,r-1);dot(x-1,y-1,9);
    }
    const ribs=[0,1,2].map(index=>sprite(66,86,31,49,()=>{
      // Dorsal sawteeth, five belly plates, overlapping indigo lamellae.
      shape(16,-14,-13,-6,-26,14,-37,8,-26,24,-30,16,-18,28,-21,20,-8,-4,1);
      fill(18,-10,-19,9,-33,5,-25,19,-28,6,-20,13,-21,-4,-13);
      line(8,0,-9,-20,13,-37,6,-25,23,-30);
      dot(0,0,1,21);dot(0,0,6,19);dot(0,0,7,18);
      line(9,0,-8,15,5,17,13,10);
      dot(0,-3,1,17);dot(0,-3,11,16);
      for(let i=-1;i<=1;i++){
        const y=i*8-3,x=abs(i)*-3;
        fill(1,x-11,y-5,x+5,y-5,x+14,y,x+5,y+6,x-11,y+3);
        fill(10,x-9,y-4,x+5,y-4,x+12,y,x+5,y+4,x-10,y+3);
        fill(12,x-5,y-3,x+5,y-3,x+11,y,x-4,y);
        line(i>0?6:13,0,x+1,y-4,x+6,y-4,x+12,y,x+6,y+4,x+1,y+4);
        line(i===-1?14:7,0,x+6,y-4,x+10,y-2);
      }
      if(index===0){
        line(1,2,-7,-18,4,-3,-5,12);line(8,0,-7,-18,4,-3,-5,12);jewel(4,-3,4);
      }
    }));
    const fin=sprite(88,78,20,38,()=>{
      shape(16,-5,0,4,-10,29,-21,41,-30,34,-12,21,-4,45,-6,62,-18,52,0,29,11,48,16,21,21,3,10);
      fill(18,-4,1,25,-17,38,-25,32,-13,14,-2,45,-4,59,-14,51,-2,22,9,38,16,15,18);
      line(8,1,0,0,17,3,29,1,48,-6);line(9,0,2,-3,23,-17,31,-20);
      jewel(5,1,5);
    });
    const paw=sprite(78,55,52,28,()=>{
      for(const [x,y] of [[-47,-13],[-41,0],[-28,10]]){
        shape(8,x,y+11,x+3,y,x+9,y-6,x+24,y-5,x+23,y+2,x+9,y+1);
        line(9,0,x,y+10,x+5,y,x+10,y-4,x+17,y-4);
        line(1,4,x+17,y-3,0,-4);line(12,2,x+17,y-4,0,-4);
        line(8,0,x+14,y-6,x+17,y);
      }
      shape(11,-17,-13,3,-15,14,-5,7,5,-2,6,-15,0);
      fill(13,-16,-12,4,-14,10,-7,-8,-5);
      line(8,1,-14,-8,-9,0,4,2);jewel(1,-6,5);
    });
    const jaw=sprite(86,65,63,21,()=>{
      shape(15,-49,5,-42,11,-27,13,-7,3,8,-3,17,9,2,19,-17,23,-36,21,-49,14);
      line(7,2,-47,12,-37,19,-15,20,6,10);
      line(8,1,-47,11,-37,17,-15,19,6,9);
      for(let i=0;i<5;i++){
        const x=-42+i*7,y=13-max(0,i-2)*3;
        fill(9,x,y,x+1,y-(i?6:10),x+5,y);
      }
      shape(17,-35,21,-24,31,-14,36,-18,29,7,33,1,26,14,24,-6,19,-19,21);
      line(19,0,-29,23,-22,29,-16,30);line(18,1,-19,24,-11,27,1,30);
    });
    const skull=sprite(162,126,70,81,()=>{
      // Antler silhouette and ribbons of flame sweeping away from the brows.
      shape(16,-14,-21,9,-38,25,-38,50,-50,44,-37,72,-45,54,-25,77,-27,60,-12,79,-7,46,2,61,13,27,12,43,30,17,23,-6,6);
      fill(17,-2,-21,47,-45,39,-31,65,-42,45,-18,72,-26,51,-11,65,-7,30,-2,56,11,21,8,38,27,11,17);
      line(18,1,4,-26,28,-28,47,-37);
      line(8,0,12,-20,38,-23,54,-33);line(18,1,10,-9,38,-13,60,-19);
      line(19,0,26,-4,44,-8,55,-8);line(7,0,16,8,45,8,51,10);
      line(8,0,4,11,21,14,36,25);
      for(const [dx,dy] of [[-22,-6],[3,0]]){
        for(const [c,r] of [[1,4],[6,3],[8,1]]){
          line(c,r,dx-2,dy-19,dx+12,dy-39,dx+33,dy-47,dx+48,dy-60);
          line(c,r-1,dx+13,dy-39,dx+13,dy-51,dx+9,dy-60);
          line(c,r-1,dx+30,dy-47,dx+30,dy-56,dx+28,dy-61);
        }
        line(9,0,dx+9,dy-61,dx+13,dy-52,dx+13,dy-43);
        line(9,0,dx+14,dy-40,dx+34,dy-48,dx+49,dy-62);
      }
      // Upper snout, scalloped lower lip and fangs.
      shape(11,-54,1,-51,-5,-34,-6,-26,-16,-23,-28,-15,-33,0,-29,14,-24,24,-12,25,5,13,16,1,19,-6,10,-20,8,-46,11,-54,8);
      fill(12,-47,-2,-31,-3,-21,-16,2,-23,12,-13,6,-3,-13,0,-31,2);
      shape(10,-57,3,-54,-5,-46,-7,-39,-4,-40,5,-52,9);
      line(13,1,-56,3,-52,-4,-46,-5,-41,-2);line(8,0,-55,3,-51,-2,-47,-2);
      dot(-48,1,1,3);dot(-49,0,9);
      fill(1,-48,9,-24,3,-7,4,4,14,-10,17,-32,13,-46,13);
      line(16,1,-39,8,-23,5,-8,7);
      for(let i=0;i<5;i++){
        const x=-44+i*7,y=i?6:8;
        fill(9,x,y,x+5,y-1,x+4,y+(i?6:11));
      }
      line(8,1,-54,7,-44,8,-29,5,-13,4,-5,5);
      line(9,0,-53,6,-44,7,-29,4);
      // Temple and scalp.
      shape(10,0,-12,22,-23,42,-29,33,-17,15,-7,30,-8,18,0,4,3);
      line(8,0,2,-13,28,-24,36,-25,23,-16);
      line(13,1,1,-6,14,-8,7,0);
      shape(13,-28,-13,-34,-26,-29,-24,-29,-36,-20,-29,-10,-34,-2,-31,17,-37,8,-26,22,-29,10,-20,-19,-13);
      line(14,1,-26,-19,-27,-27,-22,-23,-18,-27,-4,-28,9,-33);
      jewel(-15,-26,4,8);
      shape(1,-30,-13,-10,-20,4,-19,-5,-5,-17,-3,-27,-6);
      line(7,1,-27,-8,-22,-4,-11,-4,-5,-7);
      line(8,1,-31,-18,-25,-13,-16,-15,-5,-20,9,-22);
      line(9,0,-30,-18,-25,-14,-16,-16,-5,-21,9,-23);
      // Embossed ear and pivot pin.
      shape(12,-7,-2,7,-7,15,-1,11,4,36,6,23,11,31,20,6,15,-3,10);
      line(14,0,0,8,8,12,24,16,19,10);line(8,1,0,6,15,8,29,7);
      jewel(5,1,6,8);
    });
    const whisker=Array.from({length:12},(_,k)=>sprite(170,83,91,29,()=>{
      const a=PI*k/6;
      for(const [c,r,dy] of [[1,2,0],[8,1,0],[9,0,-1]]){
        const path=[];
        for(let i=0;i<=72;i++){
          const q=i/72,wave=sin(q*8-a);
          path.push(R(-48-24*sin(q*PI*2)+q*q*109),R(dy+4-12*sin(q*2*PI)+q*32+wave*(4+11*q)));
        }
        line(c,r,...path);
      }
    }));
    const spark=sprite(102,102,51,51,()=>{});
    const glow=spark.b.getContext('2d'),grad=glow.createRadialGradient(51,51,0,51,51,49);
    grad.addColorStop(0,'#ffefa8');grad.addColorStop(.35,enraged?'#ff4224a8':'#46f7daa0');grad.addColorStop(1,'#e8451900');
    glow.clearRect(0,0,102,102);glow.fillStyle=grad;glow.fillRect(0,0,102,102);
    return {ribs,fin,paw,skull,jaw,whisker,spark};
  }
  function blit(g,s,x=0,y=0,scale=1,angle=0){
    if(scale===1&&!angle){g.drawImage(s.b,R(x)-s.x,R(y)-s.y);return;}
    g.save();g.translate(R(x),R(y));g.rotate(angle);g.scale(scale,scale);
    g.drawImage(s.b,-s.x,-s.y);g.restore();
  }
  function disk(g,x,y,r,c){
    g.fillStyle=c;
    for(let i=-r;i<=r;i++){
      const w=R(Math.sqrt(r*r-i*i));
      g.fillRect(R(x)-w,R(y)+i,w*2+1,1);
    }
  }
  function bar(g,x,y,u,v,w,c){
    g.save();g.translate(R(x),R(y));g.rotate(atan2(v-y,u-x));g.fillStyle=c;
    g.fillRect(-1,-R(w/2),R(hypot(u-x,v-y))+2,w);g.restore();
  }
  function claw(g,b,dx,dy,q,scale){
    g.save();g.translate(R(dx),R(dy));g.scale(scale,scale);
    const x=20+9*sin(q),y=15+6*cos(q),u=-5+11*cos(q),v=y+19+6*sin(q);
    for(const [w,c] of [[14,black],[10,'#b96a2a'],[8,'#10213b']]){
      bar(g,0,0,x,y,w,c);bar(g,x,y,u,v,w,c);
    }
    disk(g,x,y,8,black);disk(g,x,y,6,gold);disk(g,x,y,5,'#571335');disk(g,x,y,3,turq);
    blit(g,b.paw,u,v,1,.26*sin(q));g.restore();
  }
  function eye(g,x,y,d){
    const closed=d.mode==='fall'||(d.age%3.4<.095&&d.mode==='rest');
    g.save();g.translate(x,y);g.globalAlpha=.62;
    blit(g,d.art.spark,0,0,.52);g.globalAlpha=1;
    if(!closed){
      disk(g,0,0,6,d.rage?'#ff650f':'#289e92');
      disk(g,-1,0,5,d.rage?gold:turq);
      g.fillStyle=white;g.fillRect(-4,-3,6,6);
      g.fillStyle=black;g.fillRect(-3,-4,3,9);g.fillStyle=white;g.fillRect(-4,-3,2,2);
    }else bar(g,-6,1,4,-1,2,gold);
    g.restore();
  }
  function train(d,g){
    const t=d.age,b=d.art,n=d.spine,m=d.mode,f=d.f;
    const tilt=m==='rain'?.25:m==='wind'?-.16:.065*sin(t*4);
    const gape=m==='rush'||m==='cast'||m==='rain'||m==='roar'?.41:.12+.055*sin(t*5);
    g.save();
    if(m==='enter')g.globalAlpha=min(1,d.prog*5);
    for(let k=n.length-1;k>=0;k--){
      const a=n[k],before=k?n[k-1]:d;
      if(m==='fall'){
        const fade=lim((d.prog-(1-k/n.length)*.6)*2.5,0,1);
        if(fade===1)continue;
        g.globalAlpha=1-fade;
        if(fade)blit(g,b.spark,a.x,a.y,.83);
      }
      const angle=atan2(a.y-before.y,a.x-before.x);
      if(k===3||k===13){
        g.save();g.translate(R(a.x),R(a.y));g.scale(-f,1);
        claw(g,b,27,-3,t*4+k+3,.71);g.restore();
      }
      const size=k<=8?1:1-(k-8)*.04;
      g.save();g.translate(R(a.x),R(a.y));g.rotate(angle);
      if(f>0)g.scale(1,-1);
      if(k===n.length-1)blit(g,b.fin,0,0,.8,.16*sin(t*9));
      blit(g,b.ribs[k%3],0,0,size);g.restore();
      if(k===3||k===13){
        g.save();g.translate(R(a.x),R(a.y));g.scale(-f,1);
        claw(g,b,4,9,t*4+k,k===3?1:.84);g.restore();
      }
    }
    if(m==='fall')g.globalAlpha=min(1,(1-d.prog)*3);
    g.translate(R(d.x-d.f*d.flash*57),R(d.y-d.flash*64));g.scale(-f,1);g.rotate(tilt);
    if(d.rage||d.flash){
      g.save();g.globalAlpha=d.flash?.48:.33;blit(g,b.spark,0,0,1.55);g.restore();
    }
    blit(g,b.jaw,0,0,1,-gape);blit(g,b.skull);
    blit(g,b.whisker[Math.floor(t*15)%12]);eye(g,-16,-10,d);
    if(d.flash>.081){g.globalAlpha=.41;blit(g,b.spark,-12,-3,1.18);}
    g.restore();
  }
  function danger(g,x1,x2,q,t){
    const a=R(x1),width=R(x2)-a;
    g.fillStyle='#100928bf';g.fillRect(a-2,base-13,width+4,15);
    g.fillStyle='#901634';g.fillRect(a,base-11,width,11);
    g.fillStyle='#ff4f31';g.fillRect(a,base-11,width*q,11);
    g.fillStyle='#ffe19a';g.fillRect(a,base-2,width,2);
    for(let i=0;i<width-6;i+=12)g.fillRect(a+i,base-9,6,1);
    for(const x of [a,a+width]){
      const y=R(base-25+sin(13*t)*3);
      g.fillStyle=black;g.fillRect(x-5,y-17,11,22);
      g.fillStyle=gold;g.fillRect(x-1,y-15,3,12);g.fillRect(x-1,y,3,3);
      for(let i=0;i<6;i++)g.fillRect(x-5+i,y+7+i,11-2*i,1);
    }
  }
  function ball(g,b,x,y,back){
    g.save();g.translate(R(x),R(y));blit(g,b.spark,0,0,.76);
    disk(g,0,0,14,black);disk(g,0,0,12,back?turq:gold);disk(g,0,0,10,back?'#2594ad':'#650e41');
    disk(g,0,0,7,black);disk(g,0,0,4,white);disk(g,-6,-5,2,white);
    g.restore();
  }
  function flood(d,g){
    // A crest is harmless while gathering. Its white lip is the collision edge.
    const u=d.crest(),f=d.f,t=d.age;
    if(u.ready){
      danger(g,min(d.bank,d.stop),max(d.bank,d.stop),d.prog/d.release,t);
      const h=R(44*d.prog/d.release);
      for(let k=0;k<14;k++){
        const x=R(d.bank-7*f+sin(k*.84+t*4)*9);
        g.fillStyle=k%2?red:gold;g.fillRect(x,base-R(k*h/14)-3,6,3);
      }
      return;
    }
    for(let i=0;i<(d.twins?2:1);i++){
      const x=u.x-i*f*276;
      if((x-d.bank)*f<0||(x-d.stop)*f>0)continue;
      const coat=i?'#174866':'#6a1930',tint=i?turq:red,light=i?'#d9ffff':gold;
      for(let k=30;k>=0;k--){
        const h=R(4+33*(1-k/31)**2+(3+3*k/30)*sin(k*.44+t*8)),a=R(x-k*f*3);
        const y=base-h;
        g.fillStyle=black;g.fillRect(a-2,y-2,8,h+2);
        g.fillStyle=coat;g.fillRect(a-1,y,7,h);
        g.fillStyle=tint;g.fillRect(a-1,y,7,min(9,h));
        g.fillStyle=light;g.fillRect(a-1,y,7,min(3,h));
        if(k%4===1)g.fillRect(a+1,y-8+(k%5),3,2);
      }
      // Curl over the hitbox and break into foam along the leading edge.
      for(let k=0;k<23;k++){
        const a=R(x+f*(k-1)),y=R(base-22-14*cos((k-8)*.115)-3*sin(t*8));
        g.fillStyle=coat;g.fillRect(a-2,y-2,5,min(40,base-y+2));
        g.fillStyle=tint;g.fillRect(a-2,y,5,7);
        g.fillStyle=light;g.fillRect(a-2,y,5,3);
        if(k%5===2){g.fillStyle=white;g.fillRect(a+R(sin(t*6)*4),y-6-k%4,3,3);}
      }
      blit(g,d.art.spark,x,base-25,.58);
    }
  }
  function showHazards(d,g){
    const {mode:m,age:t,prog:q,x,y,tx,f,art:b}=d;
    if(m==='flood')flood(d,g);
    if(d.scales){
      for(let i=0;i<7;i++){
        const a=t*1.87+i*PI*2/7;
        disk(g,R(x+cos(a)*51),R(y+sin(a)*41),5,black);
        disk(g,R(x+cos(a)*51),R(y+sin(a)*41),3,gold);
      }
    }
    if(m==='wind'){
      const a=min(x,tx)-33,h=max(x,tx)+33;
      danger(g,a,h,q,t);
      for(let u=a+12+(f*t*120+100000)%34;u<h;u+=34){
        g.fillStyle='#ff9f4a';for(let i=-5;i<=5;i++)g.fillRect(R(u-f*abs(i)),base-28+i,3,1);
      }
    }
    if(m==='rush'){
      for(let i=0;i<13;i++){
        const u=x-f*(28+(t*860+i*47)%137),v=R(y+sin(i*57)*39);
        g.fillStyle=i%3?'#fa9451':'#f7fd9d';g.fillRect(R(u),v,-f*(15+i),2);
      }
    }
    if(m==='rain'){
      for(const [i,u] of d.marks.entries()){
        const v=lim((q-.29-i*.08)/.5,0,1);
        if(v<1){
          danger(g,u-38,u+38,q,t);
          if(v)ball(g,b,lerp(x+f*45,u,v),lerp(y+12,base-8,v)-sin(v*PI)*88,false);
        }else{
          for(let j=-5;j<=5;j++){
            const h=R((60-abs(j)*7)*sin(1+(1-q)*5));
            g.fillStyle=j%2?red:black;g.fillRect(R(u+j*7),base-h,6,h);
          }
        }
      }
    }
    if(m==='draw'||m==='cast'){
      if(m==='draw'){
        const u=x+f*55,v=y+19;
        for(let i=0;i<12;i++){
          const radius=(1-q)*62+16;
          g.fillStyle=gold;g.fillRect(R(u+radius*cos(i*PI/6+t*6)),R(v+radius*sin(i*PI/6+t*6)),3,3);
        }
        ball(g,b,u,v,false);
      }
      for(const bead of [d.orb,d.echo]){
        if(!bead)continue;
        if(bead.delay>0){
          if(bead.delay<.84){
            const k=1-bead.delay/.84;
            blit(g,b.spark,bead.x,bead.y,k*.85);
            disk(g,bead.x,bead.y,R(10*k),black);disk(g,bead.x,bead.y,R(6*k),gold);
          }
        }else ball(g,b,bead.x,bead.y,bead.back);
      }
    }
    if(m==='rest'){
      for(let i=0;i<3;i++){
        const x1=x+sin(t*6+i*2.094)*31,y1=y-59+cos(t*6+i*2.094)*6;
        g.fillStyle=gold;g.fillRect(R(x1)-4,R(y1)-1,9,3);g.fillRect(R(x1)-1,R(y1)-4,3,9);
      }
    }
  }
  return class InkDragon{
    constructor(r){this.r=r;this.active=false;}
    get level(){return this.r.j.role?.difficulty??0;}
    capacity(){
      return R((this.encore?735:610)*[1,1.3,1.64][this.level]);
    }
    crest(){
      const ratio=(this.prog-this.release)/(1-this.release);
      return {x:lerp(this.bank,this.stop+(this.twins?276:0)*this.f,ratio),ready:ratio<0};
    }
    start(){
      if(this.active)return;
      const p=this.r.j.p,f=p.x< -400?-1:1;
      this.encore=!!this.r.d?.night?.dragon;
      this.mind=new MirrorMind();this.reading='';
      const hp=this.capacity();
      this.rank=this.level;this.previous='';this.station=p.x;this.repeat=0;this.still=0;this.ward=0;
      this.chain=false;this.anchor=p.x;this.planted=this.ranged=0;
      Object.assign(this,{f,x:lim(p.x-244*f,lo,hi),y:1192,active:true,
        age:0,turn:0,scales:false,rage:false,max:hp,hp,flash:0,orb:null,echo:null});
      this.art=cache[0]??=art(false);
      this.spine=Array.from({length:21},(_,i)=>({x:this.x-f*15*(i+1),y:base+32}));
      this.go('enter',1.05,this.x,1104);
      this.r.ripple(this.x,base-12,turq,90);sound.play('boss');
    }
    cancel(){this.active=false;this.echo=this.orb=null;}
    target(){return this.active&&this.hp>0?{x:this.x+10*this.f,y:this.y}:null;}
    go(mode,duration,tx=this.x,ty=this.y){
      Object.assign(this,{mode,duration,tx,ty,ox:this.x,oy:this.y,prog:0,contact:false});
    }
    next(){
      const p=this.r.j.p;
      const attacks=this.rage?['draw','wind','rain','wind']:this.encore?['wind','draw','rain']:['wind','rain'];
      const pattern=!this.rank?attacks:this.rage?['draw','flood','wind','rain','flood']:['wind','flood','rain','draw'];
      let mode=pattern[this.turn++%pattern.length];
      this.reading='';
      // Teach the first telegraphs unchanged. Adapt the next wind-up, never a committed strike.
      if((this.rage||this.encore||this.rank===2)&&this.turn%2===0&&this.mind.count>=4){
        const prediction=this.mind.predict(abs(p.x-this.x)<110?'near':'far');
        if(prediction.confidence>.43){
          const action=prediction.action;
          this.reading={strike:'连击',dash:'闪身',skill:'面技'}[action];
          mode={strike:'rain',dash:'draw',skill:'wind'}[action];
        }
      }
      if(this.rank){
        this.still=abs(p.x-this.station)<66?this.still+1:0;this.station=p.x;
        if(this.turn>1&&(this.still>=2||this.planted>2.8||this.ranged>=3)){
          mode=this.previous==='flood'?'rain':'flood';this.reading='守势';
        }else if(mode===this.previous){
          mode=pattern[this.turn%pattern.length];if(mode===this.previous)mode=mode==='flood'?'wind':'flood';
          this.reading='';
        }
        this.previous=mode;
      }
      // Back off before committing. The warning never follows the player's movement.
      this.nextMove=mode;this.chain=false;this.ranged=0;
      const side=p.x< -400?-1:1;
      const range=mode==='draw'?259:this.reading==='守势'?238:185;
      const across=lim(p.x+this.f*range,lo,hi);
      const flank=this.rank&&this.turn%2===0&&abs(across-p.x)>132;
      const standby=flank?across:lim(p.x-side*range,lo,hi);
      const flight=(this.rage?.74:.94)*[1,.86,.72][this.rank];
      this.go('float',max(flight,abs(standby-this.x)/675),standby,mode==='draw'?1116:1092);
    }
    updateMode(){
      const p=this.r.j.p;
      switch(this.mode){
        case 'enter':case 'roar':case 'rest':
          this.next();break;
        case 'float':{
          this.f=p.x<this.x?-1:1;
          const m=this.nextMove;
          if(m==='wind'){
            this.go('wind',this.chain?.73:(this.rage?.86:1.1)-(this.encore?.09:0)-this.rank*.062,lim(p.x+69*this.f,lo,hi),1145);
          }else if(m==='flood'){
            this.twins=this.rank===2&&this.rage;
            this.bank=this.x+this.f*12;this.stop=this.f>0?-3:-818;
            const warning=this.rank===2?.62:.8;
            const length=abs(this.stop-this.bank)+(this.twins?276:0);
            const time=warning+length/(this.rank===2?360:310);
            this.release=warning/time;this.spent=0;this.surge=false;
            this.go('flood',time);
          }else if(m==='rain'){
            const offsets=this.reading==='守势'?[0,108*this.f,-108*this.f]:this.rage?[-95,0,95]:[0];
            this.marks=offsets.map(dx=>lim(p.x+dx,-765,-50));
            this.go(m,1.68-.17*this.rank);this.spent=0;
          }else this.go(m,1.03);
          sound.play('warn');break;
        }
        case 'wind':
          this.go('rush',lim(abs(this.tx-this.x)/(this.rage?645:500),.34,.96)*(this.encore?.90:1),this.tx,1149);
          sound.play('dash');break;
        case 'flood':case 'rain':case 'rush':case 'cast':{
          this.echo=this.orb=null;
          // A missed charge can turn once. The second wind-up faces the new
          // target before the cue and never homes once the cue has appeared.
          if(this.mode==='rush'&&!this.chain&&this.rank===2&&(this.rage||this.planted>1.55)&&abs(this.x-p.x)>26){
            this.chain=true;
            if(abs(this.x-p.x)<126){
              // Coil clear of the corner before showing the returning charge.
              const wing=lim(p.x+(p.x< -400?195:-195),lo,hi);
              this.nextMove='wind';this.go('float',.55,wing,1085);
            }else{
              this.f=Math.sign(p.x-this.x);
              this.go('wind',.73,lim(p.x+this.f*78,lo,hi),1145);
              this.r.ripple(this.x,this.y,gold,59);sound.play('warn');
            }
            break;
          }
          const u=lim(p.x-this.f*69,lo,hi);
          const settle=this.mode==='rain'||this.mode==='flood';
          const retreat=this.rank&&(this.mode==='rush'||settle&&this.rank===2)&&this.planted>1.6;
          const x=retreat?lim(p.x+(p.x< -400?181:-181),lo,hi):
            settle?this.x+lim(u-this.x,-148,148):this.x;
          this.go('rest',(this.rage?1.68:2.02)*[1,.73,.61][this.rank],x,1140);break;
        }
        case 'draw':{
          this.orb={x:this.x+this.f*55,y:this.y+21,back:false,f:this.f,delay:0};
          // A second light enters from the far wing on repeat performances.
          // Leave the same counter window even if the hero hugs the stage edge.
          this.returned=0;
          if(this.encore||this.rank===2){
            const x=lim(p.x+this.f*184,-777,-37);
            const delay=max(.42,.78+(abs(this.orb.x-p.x)-abs(x-p.x))/253);
            this.echo={x,y:1154,back:false,f:-this.f,delay};
          }
          this.go('cast',this.echo?4.65:2.75);sound.play('skill');break;
        }
        case 'fall':
          this.active=false;this.r.dragonWin();break;
      }
    }
    flank(p){
      // Passing the hero on a rush does not count as the hero circling the head.
      return (p.x-this.x)*this.f< -23&&abs(p.x-this.station)>56;
    }
    damage(n,move='return',source,face=-this.f){
      if(!this.hp||!this.active)return;
      const r=this.r,j=r.j;
      const a=this.x+this.f*24;
      const rear=this.flank(j.p)&&move!=='assist';
      const reply=move==='return'||r.night?.counter>0;
      const ready=this.mode==='rest',ward=this.scales;
      if(source){
        this.ranged++;
        if(this.rank&&!reply&&!rear&&!ready){
          const hard=ward||this.ranged>2||this.planted>1.7;
          n=max(1,R(n*(hard?.24:.65)));
          if(hard&&!this.flash)r.ripple(a,this.y,gold,36);
        }
      }
      if(ward&&(reply||rear||source&&(!this.rank||ready))){
        this.scales=false;r.ripple(a,this.y,gold,82);
        r.night?.flash?.(this.x,this.y-48,'破鳞',gold);
      }
      if(this.rank&&rear&&!reply)n=R(n*1.33);
      if(r.night?.counter>0||rear)this.ranged=this.planted=0;
      this.hp=max(0,this.hp-n);this.flash=.106;
      if(r.impact)r.impact.hit(a,this.y,n,face,move,!this.hp);
      else{
        j.shake=max(j.shake,n>=32?3.2:1.35);
        r.freeze=max(r.freeze,n>=32?.051:.025);
        j.burst(a,this.y,this.rage?gold:turq,n>=32?14:7);
      }
      j.effect('number',a+this.f*22,this.y-48,.52,{damage:n});
      sound.play(n>=32?'heavy':'hit');
      if(!this.hp){
        this.echo=this.orb=null;this.go('fall',.82,this.x,1170);
        r.ripple(a,this.y,gold,156);sound.play('splash');
      }
    }
    hit(p,skill){
      if(!this.active||!this.hp)return false;
      const role=p===this.r.j.p?this.r.j.role:null;
      const move=skill?'skill':p.move||(p===this.r.j.p?'light':'assist');
      const wide=p.move==='rise'||p.move==='slam';
      const reach=(skill?200:p.move==='rush'?139:wide?118:97)+(role?.reach?.(p,skill)||0);
      for(const o of [this.orb,this.echo]){
        if(this.rank&&p!==this.r.j.p||!o||o.back||o.delay>0||abs(p.x-o.x)>reach||abs(p.y-40-o.y)>=75)continue;
        p.face=-o.f;o.back=true;
        this.r.ripple(o.x,o.y,turq,60);sound.play('heavy');
        return true;
      }
      if(skill?hypot(p.x-this.x,p.y-41-this.y)>reach:abs(p.x-this.x)>reach||abs(p.y-41-this.y)>(wide?143:84))return false;
      p.face=Math.sign(this.x-p.x)||p.face;
      // A rising cut or a rushing strike can intercept the committed charge.
      // In an encore the red dragon's scales also turn away frontal jabs.
      const edge=p.move==='rush'||p.move==='rise'||p.move==='slam';
      const check=this.mode==='wind'&&this.prog>=.36&&edge;
      const riposte=this.r.night?.counter>0||this.flank(p)&&p===this.r.j.p;
      const single=!skill&&!edge&&p.move!=='air';
      if(p===this.r.j.p)this.repeat=single?this.repeat+1:0;
      if(this.scales&&!riposte&&!edge&&!skill&&(single||!this.rank)){
        if(!this.flash){this.flash=.11;this.r.ripple(this.x,this.y,gold,28);sound.play('wood');}
        if(this.rank)this.damage(max(1,R(3*(role?.power?.(p,skill)??1))),move,null,p.face);
        return false;
      }
      if(this.scales||check){
        this.scales=false;
        this.r.ripple(this.x,this.y,gold,113);
        this.r.night?.flash(this.x,this.y-60,check?'截龙 · 破势':'破鳞',gold);
        this.r.flash=.12;
      }
      if(check||riposte&&this.mode==='wind')this.go('rest',1.85,this.x,1141);
      const raw=check?73:skill?44:({slam:46,rush:34,rise:29,air:24})[p.move]||[16,20,31][p.seq||0];
      const stale=this.rank&&single&&this.repeat>4;
      const factor=stale?(this.rank===2?.26:.44):1;
      const opening=this.mode==='rest'?1.28:this.mode==='roar'?.5:1;
      this.damage(max(1,R(raw*opening*factor*(role?.power?.(p,skill)??1))),move,null,p.face);
      return true;
    }
    step(dt){
      if(!this.active)return;
      const r=this.r,p=r.j.p;
      if(this.rank!==this.level){
        this.rank=this.level;
        const cap=this.capacity();this.hp=this.hp?max(1,R(this.hp*cap/this.max)):0;this.max=cap;
        if(!this.rank&&!this.encore)this.scales=false;
      }
      this.age+=dt;this.flash=max(0,this.flash-dt);
      if(abs(p.x-this.anchor)>67||r.night?.counter>0){this.anchor=p.x;this.planted=0;}
      else this.planted+=dt;
      if(this.scales&&this.rank&&(this.ward-=dt)<=0)this.scales=false;
      if(!this.rage&&this.hp>0&&this.hp<=this.max*.52){
        this.rage=true;this.scales=this.encore||this.rank>0;this.ward=4.75;this.art=cache[1]??=art(true);this.turn=0;this.echo=this.orb=null;
        const wing=this.rank?lim(p.x+(p.x< -400?225:-225),lo,hi):this.x;
        this.go('roar',1.14,wing,1073);
        r.ripple(this.x,this.y,red,124);sound.play('boss');
      }
      const q=this.prog=min(1,this.prog+dt/this.duration),m=this.mode,t=this.age,f=this.f;
      if(m==='wind'){
        this.x=lerp(this.ox,this.ox-f*15,curve(q));this.y=lerp(this.oy,1141,curve(q));
      }else if(m==='rush'){
        this.x=lerp(this.ox,this.tx,q);this.y=this.ty;
        if(!this.contact&&abs(p.x-this.x)<46&&p.y>1130){
          this.contact=true;r.hurt(this.rage?16:11,this.x,this.y);
        }
      }else if(m==='flood'){
        const u=this.crest();
        if(!u.ready){
          if(!this.surge){this.surge=true;sound.play('splash');r.j.shake=max(r.j.shake,4);}
          for(let i=0;i<(this.twins?2:1);i++){
            const x=u.x-i*f*276;
            if((this.spent&(1<<i))||(x-this.bank)*f<0||(x-this.stop)*f>0)continue;
            if(abs(x-p.x)<28&&p.y>1146){
              this.spent|=1<<i;r.hurt(this.rage?21:17,x,base-13);
            }
          }
        }
      }else if(m==='rain'){
        const i=this.spent;
        if(i<this.marks.length&&q>=.79+i*.08){
          const u=this.marks[i];this.spent++;
          r.j.burst(u,base-7,red,15);sound.play('splash');
          if(!this.contact&&abs(p.x-u)<=38&&p.y>1134){
            this.contact=true;r.hurt(14,u,base-22);
          }
        }
      }else if(m==='cast'){
        for(const key of ['orb','echo']){
          const o=this[key];
          if(!o)continue;
          if(o.delay>0){
            o.delay-=dt;
            if(o.delay<=0)sound.play('skill');
            continue;
          }
          o.x+=(o.back?Math.sign(this.x-o.x)*508:253*o.f)*dt;
          if(o.back&&abs(o.x-this.x)<35){
            this[key]=null;r.ripple(this.x,this.y,gold,100);this.returned++;
            this.damage(this.encore?64:92,'return',null,-o.f);
          }else if(o.x<-808||o.x>0)this[key]=null;
          else if(!o.back&&abs(o.x-p.x)<24&&abs(o.y-p.y+39)<47){
            this[key]=null;r.hurt(15,o.x,o.y);r.ripple(o.x,o.y,red,51);
          }
        }
        if(this.active&&this.hp>0&&!this.orb&&!this.echo){
          if(this.returned)this.go('rest',2.23-.23*this.rank,this.x,1141);
          else this.updateMode();
        }
      }else if(m==='rest'){
        const k=curve(min(1,q*4));
        this.x=lerp(this.ox,this.tx,k);this.y=lerp(this.oy,this.ty,k)+3*sin(t*4)*k;
      }else{
        this.x=lerp(this.ox,this.tx,curve(q));this.y=lerp(this.oy,this.ty,curve(q));
        if(m==='float')this.y-=sin(q*PI)*45;
        if(m==='fall'){
          const a=this.spine[20-Math.floor(q*20)];
          if(R(q*100)%4===2)r.j.burst(a.x,a.y,white,3);
        }
      }
      if(!this.active)return;
      this.updateSpine(dt);
      if(q>=1&&this.mode===m)this.updateMode();
    }
    updateSpine(dt){
      const t=this.age,f=this.f;
      let a=this;
      for(let i=0;i<this.spine.length;i++){
        const b=this.spine[i],u=i+1;
        const drift=sin(t*3.65-u*.44);
        const ax=-f*14,ay=i<4?-12:drift*25;
        const k=1-Math.exp(-dt*(i<4?21:11));
        const dx=lerp(b.x-a.x,ax,k);
        const dy=lerp(b.y-a.y,ay,k);
        const size=i<=10?16:16-(i-10)*.62;
        const h=hypot(dx,dy)||1;
        b.x=a.x+dx/h*size;
        const next=a.y+dy/h*size;
        b.y=next<1034?1034-17*Math.tanh((1034-next)/17):
          next>1126?1126+16*Math.tanh((next-1126)/16):next;
        a=b;
      }
    }
    draw(g){
      if(!this.active)return;
      g.save();train(this,g);showHazards(this,g);g.restore();
    }
    hud(s){
      if(!this.active)return;
      const m=this.mode,c=this.rage?'#ff7353':turq;
      const counter=this.encore||this.rank===2?'双珠 · 迎面连续出拳':'出拳打回墨珠';
      const tip=({enter:this.encore?'返场 · 留意双珠':'靠近龙首连击',float:'看清起势',wind:this.chain?'回身冲撞 · 闪身':'冲撞 · 跳起或闪身',rush:'跃过龙首',
        flood:this.twins?'双潮 · 连跳或闪身':'墨潮 · 跳过白浪',rest:this.rank&&this.repeat>4?'换招 · 挑空或面技':'破绽 · 近身连击',rain:'落墨 · 离开红线',roar:'墨龙化赤 · 留意墨珠',
        draw:counter,cast:(!this.orb||this.orb.back)&&(!this.echo||this.echo.back)?'反击成功':counter,fall:'墨散龙归'})[m];
      s.tag(this.scales?'金鳞护身':this.rage?'赤影墨龙':'戏台墨龙',173,63,71,c,14);
      s.rect(215,56,146,14,black);s.rect(217,58,142,10,'#7a3932');s.rect(218,59,140,8,'#281329');
      s.rect(218,59,140*this.hp/this.max,8,c);s.rect(218,59,140*this.hp/this.max,2,white);
      const lead=this.scales&&!['flood','rush','rain','cast','draw','wind'].includes(m)?'金鳞 · 挑空或面技':m==='wind'&&this.prog>.36?'突刺或挑空可截龙':this.reading&&m==='float'?'看破'+this.reading+' · '+({rain:'落墨',wind:'冲撞',draw:'墨珠',flood:'墨潮'})[this.nextMove]:tip;
      s.tag(lead,441,63,146,['wind','rain','cast','draw','flood'].includes(m)?gold:white,13);
    }
  };
})();
