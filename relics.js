'use strict';
// 百工秘境 · 机关与藏品。以落脚点为原点，分开缓存器身、可动部件与光晕。
(() => {
  const {round:R,abs,PI,sin,cos,min,max,sqrt}=Math;
  const palette=s=>s.split(' ').map(c=>'#'+c);
  const ink='#0a0d21',
    gold=palette('3c1c29 7d3921 c46727 ef9a32 ffcc58 ffee9f fffbd7'),
    slate=palette('121328 23203e 353458 4c5274 657ca0 98c2ce d7faf3'),
    oak=palette('250f25 501d26 7e3326 a55429 d37d35 f0ad51 ffd78e'),
    silk=palette('370e29 711431 a11b31 d73533 ff5831 ff9f41 ffe89b'),
    water=palette('071c30 0e3949 126064 1eaaa3 46eddb 97fff6 f4ffef'),
    fire=palette('2f0c28 75162b cd3021 ff6922 ffaa27 ffe761 fffad3'),
    moon=palette('1f103b 452260 853d9f be69ea eab1ff fdd9ff ffffff'),
    bone=palette('1b1a37 403a5f 756681 a599ae d5cad2 f4e5da ffffe3'),
    elements=[water,fire,moon];
  const cache=new Map(), states=new WeakMap();
  let g;
  function rect(x,y,w,h,c){
    if(w<=0||h<=0)return;
    g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h));
  }
  function dot(x,y,c,s=1){rect(x,y,s,s,c);}
  function line(x,y,u,v,c,w=1){
    const n=max(1,R(max(abs(u-x),abs(v-y)))),d=(w-1)*.5;
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(R(x-d+(u-x)*i/n),R(y-d+(v-y)*i/n),w,w);
  }
  function oval(x,y,w,h,c){
    const k=h+.25;
    for(let i=-h;i<=h;++i){
      const a=R(w*sqrt(1-i*i/(k*k)));
      rect(x-a,y+i,a*2+1,1,c);
    }
  }
  function disk(x,y,r,c){oval(x,y,r,r,c);}
  function gem(x,y,r,p){
    for(let i=-r;i<=r;++i){
      const a=r-abs(i);
      rect(x-a,y+i,a*2+1,1,p[i<0?4:1]);
      rect(x-a+1,y+i,a,1,p[i<=0?6:3]);
      rect(x+1,y+i,a-1,1,p[i<=0?3:2]);
    }
    dot(x,y,p[5]);
  }
  function poly(c,...points){
    let top=Infinity,end=-Infinity;
    for(let i=1;i<points.length;i+=2){
      top=min(top,points[i]);end=max(end,points[i]);
    }
    for(let y=top;y<end;y++){
      const crosses=[];
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        const a=points[i+1],b=points[j+1];
        if((a>y)!==(b>y))crosses.push(R(points[i]+(y-a)*(points[j]-points[i])/(b-a)));
      }
      crosses.sort((a,b)=>a-b);
      for(let i=0;i<crosses.length;i+=2)rect(crosses[i],y,crosses[i+1]-crosses[i]+1,1,c);
    }
  }
  function both(fn){
    fn();g.save();g.scale(-1,1);fn();g.restore();
  }
  function beam(x,y,w,h,p){
    rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,p[1]);rect(x+1,y+1,w-2,h-3,p[3]);
    rect(x+1,y+1,w-2,1,p[5]);rect(x+2,y+1,R(w/3),1,p[6]);
    if(h>5){rect(x+2,y+2,w-4,1,p[4]);rect(x+w-4,y+2,2,h-4,p[2]);}
  }
  function pillar(x,y,w,h,p){
    rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,p[1]);rect(x+1,y+1,w-4,h-2,p[3]);
    rect(x+1,y+1,1,h-3,p[5]);rect(x+2,y+2,1,h-6,p[4]);rect(x+w-3,y+2,1,h-5,p[2]);
  }
  function coin(x,y,r,p=gold){
    disk(x,y,r,ink);disk(x,y,r-1,p[1]);disk(x,y-1,r-2,p[5]);
    disk(x,y,r-2,p[3]);disk(x,y,r-3,p[2]);
    rect(x-1,y-1,3,3,p[0]);dot(x-2,y-2,p[6]);dot(x+1,y+2,p[5]);
  }
  function sprite(key,fn,w=128,h=128,ox=64,oy=110){
    if(!cache.has(key)){
      const layer=document.createElement('canvas');layer.width=w;layer.height=h;
      const prev=g;g=layer.getContext('2d');g.translate(ox,oy);
      fn();g=prev;cache.set(key,layer);
    }
    return cache.get(key);
  }
  function part(key,fn,x=0,y=0){g.drawImage(sprite(key,fn),R(x)-64,R(y)-110);}
  function glow(x,y,r,c,a){
    const halo=sprite('glow'+c,()=>{
      const fill=g.createRadialGradient(0,0,0,0,0,48);
      fill.addColorStop(0,c);fill.addColorStop(.44,c+'70');fill.addColorStop(1,c+'00');
      g.fillStyle=fill;g.fillRect(-48,-48,96,96);
    },96,96,48,48);
    g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';
    g.drawImage(halo,R(x-r),R(y-r),r*2,r*2);g.restore();
  }
  function sparkle(x,y,p,k){
    const a=R(1+2*k);
    rect(x-a,y,2*a+1,1,p[4]);rect(x,y-a,1,2*a+1,p[5]);dot(x,y,p[6]);
  }
  function sparks(t,y,w,h,p,n){
    for(let i=0;i<n;++i){
      const v=(t*(.36+.045*(i%4))+.38*i)%1;
      const x=R(w*sin(5*i+t*.87)+2*cos(t*3+i));
      if(v<.11||v>.84)dot(x,y-h*v,p[3]);
      else if(i%3===0&&v>.3&&v<.6)sparkle(x,y-h*v,p,0);
      else rect(x,y-h*v,1,2,p[5]);
    }
  }
  function emblem(i,on){
    const p=elements[i];
    return sprite('glyph'+i+on,()=>{
      const a=p[on?4:3],b=p[on?5:4],c=p[on?6:5];
      if(i===0){
        poly(a,6,0,12,8,11,11,8,13,4,13,1,11,0,8);
        poly(b,6,0,6,5,3,9,4,12,1,10,1,7);
        line(4,4,2,7,c);line(2,8,3,10,c);rect(5,11,3,1,c);
        line(10,8,8,10,p[2]);dot(9,6,b);
      }else if(i===1){
        poly(a,5,0,9,3,10,7,12,4,12,10,10,12,8,13,4,13,1,11,0,8,2,4,3,7,6,4);
        poly(b,5,0,9,4,7,5,6,8,3,10,4,7,6,4);
        poly(c,4,12,4,10,7,7,9,11,8,13,6,13);
        dot(2,2,b);dot(10,1,c);
      }else{
        disk(6,6,6,a);disk(6,5,5,b);
        g.globalCompositeOperation='destination-out';disk(8,4,5,p[0]);
        g.globalCompositeOperation='source-over';line(2,3,4,1,c);line(1,5,2,8,c);line(5,11,8,11,c);
        rect(8,3,5,1,c);rect(10,1,1,5,c);dot(7,6,b);
      }
    },13,13,0,0);
  }
  window.relicGlyph=(ctx,type,x,y,size,on)=>{
    const w=max(1,R(size));
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(emblem(type,!!on),R(x-w/2),R(y-w/2),w,w);ctx.restore();
  };
  function plinth(w,on){
    beam(-w,-7,w*2,7,slate);beam(3-w,-11,w*2-6,5,gold);
    for(let x=9-w;x<w-6;x+=8)rect(x,-5,2,3,slate[1]);
    gem(0,-6,4,on?water:gold);
  }
  function leverBase(on){
    plinth(23,on);
    both(()=>{
      rect(8,-20,6,10,ink);beam(9,-18,9,8,slate);
      rect(10,-16,5,1,gold[3]);rect(16,-10,2,2,gold[6]);
    });
    const p=on?water:silk;
    disk(0,-18,11,ink);disk(0,-18,10,gold[2]);disk(0,-18,9,gold[5]);
    disk(0,-18,8,slate[1]);disk(0,-18,6,p[2]);
    for(let a=0;a<8;a++)dot(9*cos(a*.785),-18+9*sin(a*.785),a%2?gold[1]:gold[6]);
    coin(0,-18,6);
  }
  function leverArm(f){
    const a=f*.62,u=sin(a),v=-cos(a);
    const stick=(x,y,p,w)=>line(u*x,-18+v*x,u*y,-18+v*y,p,w);
    stick(0,34,ink,8);stick(0,34,gold[2],6);stick(6,34,gold[4],3);
    stick(22,35,ink,10);stick(22,35,silk[2],8);stick(22,35,silk[4],4);
    stick(22,23,gold[4],9);stick(34,35,gold[5],9);
    for(let i=25;i<34;i+=3)stick(i,i+1,silk[3],6);
    disk(36*u,-18+36*v,6,ink);disk(36*u,-18+36*v,5,gold[3]);
    disk(36*u,-19+36*v,3,gold[5]);dot(36*u-2,-21+36*v,gold[6],2);
  }
  function plate(on){
    beam(-34,-6,68,6,slate);
    const y=on?-7:-12,p=on?water:gold;
    beam(-28,y,56,on?7:8,p);rect(-25,y+3,50,on?3:4,p[1]);
    for(let i=-3;i<=3;i++)rect(i*7-2,y+3,4,2,p[4]);
    if(!on)rect(-4,-8,8,3,p[5]);
    both(()=>{
      beam(26,-8,8,7,gold);rect(28,-6,4,3,slate[0]);
      rect(28,-6,3,2,p[5]);
    });
    rect(-33,-2,66,2,ink);
  }
  function crate(){
    rect(-22,-44,44,44,ink);rect(-20,-42,40,40,oak[1]);
    for(let x=-17;x<18;x+=7){
      pillar(x,-41,8,38,oak);rect(x+2,-35,1,20,oak[3]);
      for(let i=0;i<6;i++)rect(x+1+(i*3)%5,-38+((i+1)*13+x+21)%26,1,i%3+2,oak[i%2?2:4]);
    }
    for(const s of [-1,1]){
      line(-17*s,-38,17*s,-6,oak[0],9);line(-17*s,-38,17*s,-6,oak[2],7);
      line(-17*s,-39,17*s,-7,oak[4],4);line(-17*s,-40,17*s,-8,oak[5]);
    }
    for(const x of [-22,15])pillar(x,-44,7,44,oak);
    for(const y of [-44,-7])beam(-22,y,44,7,oak);
    for(const x of [-21,13])for(const y of [-43,-9]){
      beam(x,y,8,8,gold);rect(x+2,y+2,4,4,oak[1]);rect(x+3,y+3,2,2,gold[4]);
      dot(x+3,y+3,gold[6]);
    }
    disk(0,-22,10,oak[0]);disk(0,-22,9,gold[4]);disk(0,-22,8,silk[1]);
    disk(0,-22,7,silk[2]);rect(-5,-23,10,2,gold[5]);rect(-1,-27,2,5,gold[5]);
    for(const s of [-1,1])line(s,-22,s*5,-18,gold[5],2);
    rect(-1,-21,2,5,gold[5]);
  }
  function eaves(w,y){
    beam(-w,y,w*2,6,oak);
    both(()=>{
      poly(ink,0,y-9,w-10,y-4,w+1,y-7,w-3,y+2,0,y+2);
      poly(slate[2],0,y-8,w-10,y-3,w-1,y-5,w-4,y,0,y);
      line(0,y-8,w-10,y-3,slate[5]);line(w-10,y-3,w-2,y-5,slate[4]);
      for(let x=2;x<w-5;x+=4)line(x,y-6+R(4*x/w),x+1,y-1,slate[1],2);
      rect(0,y,w-5,1,gold[4]);line(w-5,y,w,y-4,gold[4]);
      line(w-5,y-1,w-2,y-4,gold[6]);dot(w-1,y-8,gold[5]);
      for(let x=2;x<w-5;x+=5)dot(x,y+3,gold[3],2);
    });
    gem(0,y-7,4,gold);
  }
  function gongFrame(){
    both(()=>{
      pillar(24,-66,7,61,silk);beam(23,-18,9,5,gold);beam(23,-62,9,6,gold);
      beam(22,-13,11,8,slate);beam(20,-6,15,6,slate);gem(27,-39,3,gold);
      line(14,-64,11,-56,oak[0],4);line(14,-64,11,-56,gold[3],2);
      gem(14,-64,3,gold);
      line(11,-67,24,-54,gold[1],3);line(11,-67,24,-54,gold[4]);
    });
    eaves(34,-71);beam(-15,-67,30,4,gold);
    rect(-2,-21,4,9,silk[3]);gem(0,-14,3,gold);
    for(let i=-3;i<=3;++i)rect(i,-12,1,7-abs(i),silk[3+(i%2)]);
  }
  function gongFace(i,on){
    const p=elements[i];
    disk(0,-42,23,ink);disk(0,-42,21,gold[1]);disk(0,-43,20,gold[5]);
    disk(0,-42,19,gold[3]);disk(0,-42,17,gold[1]);
    for(let k=0;k<24;k++){
      const a=k*PI/12,u=sin(a),v=cos(a),c=gold[k%3?2:5];
      line(u*18,-42+v*18,u*20,-42+v*20,c,2);
      dot(u*20,-42+v*20,gold[6]);
    }
    disk(0,-42,16,gold[4]);disk(0,-42,15,p[1]);disk(0,-42,14,p[on?4:2]);
    disk(0,-42,13,p[0]);disk(0,-42,11,p[on?1:0]);
    g.imageSmoothingEnabled=false;g.drawImage(emblem(i,on),-10,-52,21,21);
    for(const a of [0,1,2,3])gem(18*sin(a*PI/2),-42+18*cos(a*PI/2),3,on?p:gold);
  }
  function wheelBase(on){
    plinth(21,on);
    disk(0,-32,28,ink);disk(0,-32,26,slate[2]);disk(0,-32,24,slate[1]);
    for(let i=0;i<4;i++){
      g.save();g.translate(0,-32);g.rotate(i*PI/2);
      beam(-7,-31,14,8,gold);rect(-4,-29,8,6,slate[0]);rect(-3,-28,6,4,water[2]);
      gem(17,-17,4,gold);g.restore();
    }
  }
  function wheel(){
    for(let i=0;i<8;i++){
      const a=i*PI/4,x=sin(a),y=cos(a);
      line(x*18,-32+18*y,x*24,-32+24*y,ink,8);
      line(x*18,-32+18*y,x*24,-32+24*y,gold[2],6);
      dot(x*24-2,-34+24*y,gold[4],4);dot(x*24-1,-34+24*y,gold[6],2);
    }
    disk(0,-32,24,ink);disk(0,-32,23,gold[2]);disk(0,-33,22,gold[4]);
    disk(0,-32,21,gold[3]);disk(0,-32,19,gold[1]);disk(0,-32,18,gold[4]);
    disk(0,-32,17,water[0]);disk(0,-32,15,water[1]);
    for(let i=1;i<=7;i++){
      const a=i*PI/4,y=-cos(a),x=sin(a);
      line(x*10,-32+y*10,x*16,-32+y*16,water[2],3);
      gem(x*21,-32+y*21,2,gold);
    }
    rect(-4,-51,9,20,water[0]);rect(-3,-50,7,19,water[4]);
    poly(water[0],0,-56,13,-40,-13,-40);
    poly(water[4],0,-54,10,-42,-10,-42);poly(water[6],0,-54,0,-42,-10,-42);
    rect(-2,-44,3,11,water[6]);
    disk(0,-32,8,ink);disk(0,-32,7,gold[4]);disk(0,-32,6,water[0]);
  }
  function chest(on){
    if(on){
      beam(-22,-43,44,25,gold);rect(-20,-41,40,21,silk[1]);
      rect(-18,-39,36,17,gold[2]);rect(-17,-38,34,15,oak[0]);
      gem(0,-31,5,silk);
    }else{
      beam(-23,-31,46,13,silk);beam(-20,-34,40,7,silk);
      rect(-21,-29,42,5,silk[3]);rect(-21,-27,42,1,silk[4]);
      both(()=>{pillar(11,-33,6,14,gold);gem(20,-25,3,gold);});
    }
    beam(-23,-21,46,20,oak);rect(-21,-15,42,11,silk[1]);rect(-20,-14,40,9,silk[2]);
    beam(-23,-6,46,5,gold);beam(-24,-23,48,7,gold);
    both(()=>{
      pillar(11,-17,6,13,gold);gem(14,-11,3,gold);gem(19,-10,2,gold);
      beam(14,-6,10,6,gold);
      rect(7,-14,2,8,silk[1]);dot(20,-20,gold[6],2);
    });
    if(on){
      rect(-21,-23,42,4,ink);
      rect(-18,-22,36,2,oak[0]);rect(-17,-20,34,1,silk[2]);
    }
    disk(0,-17,8,ink);disk(0,-17,7,gold[3]);disk(0,-17,6,gold[5]);disk(0,-17,5,gold[2]);
    gem(0,-17,5,on?slate:water);
    if(!on)rect(-1,-17,3,6,water[0]);
  }
  function door(id){
    rect(-31,-53,62,53,ink);disk(0,-55,31,ink);
    for(let i=-14;i<=14;i++){
      const a=i*PI/14,u=sin(a),v=-cos(a);
      if(v>.001)continue;
      line(21*u,-55+21*v,27*u,-55+27*v,slate[2],7);
      line(23*u,-55+23*v,29*u,-55+29*v,slate[3],4);
      dot(27*u-1,-57+27*v,slate[4],3);
    }
    // 门中缩景与工坊对应，远处也能凭剪影辨认去处。
    const p=id==='fire'?fire:id==='silk'?moon:water;
    disk(0,-55,23,gold[2]);disk(0,-55,22,ink);disk(0,-55,20,p[1]);
    rect(-20,-55,41,50,p[1]);
    for(let i=0;i<4;i++)rect(-20,-46+9*i,41,10,p[i+2]);
    if(id==='wood'){
      for(let i=0;i<4;i++)rect(-14+i*3,-62+i%2*5,2,39,water[2+i%2]);
      disk(9,-59,5,gold[6]);
      for(let i=0;i<2;i++){
        const y=-30-i*10;
        rect(6,y,14,10,slate[1]);poly(ink,2,y,12,y-7,20,y);
        for(let j=7;j<20;j+=4)rect(j,y+2,2,4,gold[4]);
      }
      for(let i=0;i<12;i++){
        const a=i*PI/6,b=(i+1)*PI/6,x=-4+13*sin(a),y=-36+13*cos(a);
        line(-4,-36,x,y,oak[0],2);line(x,y,-4+13*sin(b),-36+13*cos(b),gold[2],3);
        dot(x,y,gold[5],2);
      }
      coin(-4,-36,5);
    }else if(id==='fire'){
      for(let i=0;i<12;i++)dot(17*sin(i*5),-52+12*sin(i*2),gold[5]);
      oval(0,-30,17,20,slate[0]);oval(0,-30,15,18,bone[4]);
      beam(-10,-53,20,7,slate);beam(-12,-54,24,4,slate);
      for(let i=-1;i<=1;i++){
        gem(i*8,-41+abs(i*3),4,slate);rect(i*8-2,-42+abs(i*3),4,1,bone[5]);
      }
      oval(0,-23,11,12,slate[1]);oval(0,-23,9,10,fire[2]);
      oval(0,-23,7,8,fire[4]);poly(fire[6],-6,-19,-3,-28,0,-24,3,-29,6,-19);
    }else if(id==='silk'){
      disk(-4,-62,8,moon[6]);disk(0,-64,7,moon[1]);
      for(let i=-1;i<=1;i++){
        const x=i*13,y=-49-abs(i*6);
        rect(x-6,y,13,34,oak[1]);rect(x-4,y+1,9,9,gold[4]);
        rect(x-1,y+1,2,9,oak[2]);rect(x-5,y+5,11,1,silk[3]);
        poly(ink,x-7,y,x,y-6,x+7,y);
        rect(x-4,y+12,9,19,moon[1]);rect(x-3,y+12,7,19,silk[3]);
        gem(x,y+17,3,gold);rect(x-3,y+21,7,1,gold[4]);
      }
    }else{
      disk(-4,-50,8,gold[5]);disk(-4,-50,7,gold[6]);
      rect(-17,-49,13,1,gold[3]);rect(-10,-47,13,1,gold[4]);
      for(const [x,y] of [[-13,-31],[9,-35],[-2,-25]]){
        rect(x-5,y,11,20,slate[1]);
        for(let i=0;i<2;i++){
          const a=y-i*7;
          rect(x-4,a,9,7,slate[2]);poly(ink,x-7,a+1,x,a-5,x+7,a+1);
          rect(x-1,a-7,2,4,slate[1]);for(let j=-3;j<4;j+=3)rect(x+j,a+2,2,3,gold[5]);
        }
      }
    }
    for(let i=0;i<6;i++){
      const w=10+2*i;
      rect(-w,-20+2*i,2*w,2,slate[1]);rect(-w,-20+2*i,2*w,1,slate[4]);
    }
    both(()=>{
      pillar(20,-58,10,53,slate);pillar(18,-56,4,49,gold);
      for(let i=0;i<3;i++)beam(19,-53+15*i,13,5,slate);
      beam(17,-18,17,7,gold);beam(16,-13,18,8,slate);
      gem(25,-35,4,gold);
      line(30,-67,30,-53,gold[2],2);
      oval(30,-53,6,9,ink);oval(30,-53,5,8,silk[3]);oval(30,-53,3,8,fire[4]);
      rect(29,-58,2,12,fire[5]);beam(26,-63,8,4,gold);beam(26,-47,8,4,gold);
      rect(29,-43,3,7,silk[3]);rect(30,-43,1,8,silk[5]);
    });
    beam(-33,-7,66,7,slate);beam(-19,-10,38,5,slate);
    eaves(30,-87);beam(-13,-84,26,7,silk);gem(0,-80,6,gold);gem(0,-80,3,p);
  }
  function beacon(on){
    const p=on?fire:slate;
    pillar(-7,-33,14,24,slate);beam(-9,-23,18,6,gold);plinth(16,on);
    beam(-13,-31,26,9,gold);beam(-15,-34,30,6,slate);
    rect(-11,-56,22,23,ink);rect(-10,-54,20,19,p[2]);rect(-8,-54,16,19,p[3]);
    rect(-6,-54,12,19,p[4]);rect(-4,-52,8,16,p[5]);rect(-2,-48,4,12,p[6]);
    both(()=>{
      rect(6,-54,1,21,gold[1]);pillar(10,-56,4,24,oak);
      line(6,-48,1,-53,gold[2]);line(6,-40,1,-35,gold[2]);
    });
    beam(-13,-36,26,4,gold);eaves(16,-58);gem(0,-28,4,on?water:gold);
    if(!on)gem(0,-44,6,gold);
  }
  function fox(on){
    const p=on?bone:slate,q=on?water:gold,r=on?silk:gold;
    both(()=>{
      poly(ink,0,-71,11,-68,34,-92,37,-78,33,-53,34,-39,11,-19,0,-12);
      poly(p[2],0,-69,12,-65,33,-88,35,-75,31,-51,32,-40,11,-22,0,-14);
      poly(p[5],12,-61,33,-86,32,-68,28,-55);
      poly(r[2],17,-60,31,-81,29,-62,27,-51);
      poly(r[4],23,-59,30,-76,28,-65);
      poly(p[3],0,-67,12,-65,27,-55,31,-40,7,-19,0,-15);
      poly(p[5],0,-67,12,-64,24,-55,26,-41,12,-28,2,-27);
      poly(p[4],0,-65,8,-54,5,-39,0,-30);
      poly(p[6],0,-41,7,-31,13,-31,3,-19,0,-18);
      poly(p[1],3,-41,12,-49,24,-50,29,-56,26,-46,10,-39);
      poly(ink,3,-40,11,-46,24,-48,28,-51,22,-41,10,-37);
      poly(q[on?5:3],7,-41,13,-44,22,-46,19,-42,12,-39);
      line(12,-42,18,-44,q[6],2);
      poly(r[3],6,-48,16,-57,23,-58,17,-53,11,-51);
      poly(r[3],12,-34,22,-38,28,-43,22,-34,12,-30);
      line(19,-30,25,-36,gold[4],2);
      line(7,-58,11,-61,r[2],2);
      line(7,-54,16,-61,gold[4]);
      line(0,-21,5,-24,p[1]);line(0,-26,3,-29,ink,2);
      line(28,-40,34,-34,gold[4],2);coin(34,-33,5);
      line(38,-32,38,-24,gold[4]);gem(38,-26,3,gold);
    });
    rect(-3,-29,6,2,ink);gem(0,-57,6,gold);gem(0,-57,4,q);
    gem(0,-47,2,r);gem(0,-66,2,gold);
  }
  function amulet(on,t){
    const p=on?water:gold;
    glow(0,-53,54,p[3],on ? .7 : .26);
    part('halo'+on,()=>{
      disk(0,-51,42,ink);disk(0,-51,41,gold[4]);disk(0,-51,40,slate[0]);
      disk(0,-51,39,gold[2]);disk(0,-51,38,slate[1]);
      for(let i=0;i<40;i++){
        const a=i*PI/20,u=sin(a),v=cos(a);
        line(36*u,-51+v*36,40*u,-51+v*40,i%2?gold[2]:gold[5],2);
        if(i%5===0)gem(u*41,-51+41*v,5,p);
      }
    });
    const y=R(3*sin(t*2));
    g.save();g.translate(0,y);
    part('fox'+on,()=>fox(on));
    for(const s of [-1,1]){
      const x=38*s+R(2*sin(3*t+s));
      line(38*s,-24,x,-17,gold[4]);gem(x,-17,4,p);
      line(x,-13,x+s,-4,silk[2],4);line(x,-13,x+s,-6,silk[4],2);
      dot(x-1,-13,gold[5],2);
      if(on)glow(16*s,-43,13,p[4],.67+.19*sin(t*4));
    }
    g.restore();
    sparks(t,-9,46,91,p,on?16:5);
  }
  window.drawRelic=(ctx,o,t)=>{
    g=ctx;
    const {kind,near}=o,on=!!o.on,n=o.value||0;
    const state=on?1:0,key=kind==='valve'?n:state;
    let a=states.get(o);
    if(!a){a={key,at:-10,from:key};states.set(o,a);}
    if(a.key!==key){a.from=a.key;a.key=key;a.at=t;}
    const age=max(0,t-a.at),shift=1-min(1,age*4),pulse=.5+.5*sin(t*4);
    g.save();g.translate(R(o.x),R(o.y));g.imageSmoothingEnabled=false;
    if(near&&kind!=='heart'&&kind!=='plate')glow(0,-26,43,gold[3],.19+pulse*.12);
    if(kind==='lever'){
      const f=2*(key+(a.from-key)*shift*shift)-1;
      if(shift)leverArm(f);
      else part('handle'+on,()=>leverArm(f));
      part('lever'+on,()=>leverBase(on));
      if(near||on)glow(f*21,-47,13,gold[4],.26+pulse*.17);
    }else if(kind==='plate'){
      part(kind+on,()=>plate(on));
      if(on)glow(0,-5,24,water[4],.26+pulse*.12);
    }else if(kind==='crate'){
      part(kind,crate);
    }else if(kind==='gong'){
      const p=elements[n];
      part('rack',gongFrame);
      const sway=R(5*sin(38*age)*max(0,1-age*2));
      part(kind+n+on,()=>gongFace(n,on),sway);
      if(on||near||shift)glow(sway,-42,29,p[4],.09+.26*shift+(on ? .14 : .03)*pulse);
      if(on)sparks(t,-25,16,37,p,5);
    }else if(kind==='valve'){
      part('wheelBase'+on,()=>wheelBase(on));
      const spin=(a.from-n+4)%4;
      g.save();g.translate(0,-32);g.rotate((n+(spin===3?-1:spin)*shift*shift)*PI/2);
      part('wheel',wheel,0,32);g.restore();
      g.drawImage(emblem(0,true),-5,-37,11,11);
      if(on)glow(0,-32,31,water[4],.22+.13*pulse);
    }else if(kind==='door'){
      part(kind+o.id,()=>door(o.id));
      for(const s of [-1,1])glow(30*s,-53,16,fire[4],.36+.14*pulse);
      sparks(t,-10,15,53,gold,7);
    }else if(kind==='chest'){
      part(kind+on,()=>chest(on));
      if(!on){
        glow(0,-17,23,gold[3],.21+pulse*.15);
        sparkle(13*sin(t*1.6),-31,gold,pulse);sparks(t,-24,15,26,gold,5);
      }else if(age<1){
        g.save();g.globalAlpha*=min(1,2*(1-age));
        for(let i=-16;i<=16;i+=4)gem(i,-22+i%3-age*(26+i*.7),3,gold);
        gem(1,-25-age*44,6,water);g.restore();
        glow(0,-26-age*33,33,gold[5],.95-age*.87);sparks(t*3,-22,15,45,gold,12);
      }
    }else if(kind==='beacon'){
      part(kind+on,()=>beacon(on));
      if(on){glow(0,-44,39,fire[4],.59+pulse*.19);sparks(t,-37,12,39,fire,7);}
      else glow(0,-44,13,gold[3],.16+pulse*.15);
    }else if(kind==='heart')amulet(on,t);
    g.restore();
  };
})();
