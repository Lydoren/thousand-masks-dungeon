'use strict';
// 悬灯街 · Brushes use integral pixels. Woodwork and lacquer ornaments are baked once.
window.lampProp=(()=>{
  const {sin,cos,abs,max,round:r,sqrt,PI}=Math;
  const palette=s=>s.split(' ').map(c=>'#'+c);
  const night='#090b20',light='#fffee0',
    jade=palette('06263a 0e4256 0d797f 13ada6 42edca 9ffff1 ecffdd'),
    water=palette('101633 19274b 265373 3b889a 72c5bb b4f4d6 fffbde'),
    wood=palette('1b0c23 40192a 6d2f25 a75524 d8792e eea750 ffd492'),
    gold=palette('3b1620 773523 b65c25 e49125 ffc445 ffeb8e fffcd0'),
    silk=palette('260c27 530d28 89162a c72426 eb3c28 ff793d ffc062');
  let ctx;
  const cache=new Map();
  function box(x,y,w,h,c){
    ctx.fillStyle=c;ctx.fillRect(r(x),r(y),w,h);
  }
  function dot(x,y,c){box(x,y,1,1,c);}
  function line(x,y,u,v,c,n=1){
    const len=max(1,r(max(abs(x-u),abs(y-v)))),d=(n-1)*.5;
    ctx.fillStyle=c;
    for(let j=0;j<=len;j++)ctx.fillRect(r(x-d+j*(u-x)/len),r(y-d+j*(v-y)/len),n,n);
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const b=r(w*sqrt(1-(i/(h+.24))**2));box(x-b,y+i,2*b+1,1,c);
    }
  }
  function disk(x,y,n,c){oval(x,y,n,n,c);}
  function jewel(x,y,n,p){
    for(let i=-n;i<=n;i++){
      const b=n-abs(i);
      box(x-b,y+i,b+1,1,p[i>0?2:5]);box(x,y+i,b+1,1,p[i>=0?3:4]);
    }
    dot(x,y,p[6]);
  }
  function beam(x,y,w,h,p=wood){
    const v=h>w;
    box(x,y,w,h,night);box(x+1,y+1,w-2,h-2,p[1]);box(x+1,y+1,v?w-3:w-2,v?h-2:h-3,p[3]);
    box(x+1,y+1,v?1:w-2,v?h-2:1,p[5]);
  }
  function ring(x,y,n,p=gold){
    disk(x,y,n,night);disk(x,y-1,n-1,p[5]);disk(x,y,n-1,p[2]);disk(x,y,n-2,p[0]);
    box(x-1,y-n+1,3,1,p[6]);
  }
  function tassel(x,y,n=9){
    line(x,y,x,y+3,night,3);jewel(x,y+2,2,gold);
    box(x-2,y+4,5,n-4,silk[0]);box(x-1,y+4,3,n-4,silk[3]);box(x-1,y+5,1,n-5,silk[5]);
    box(x-2,y+5,5,1,gold[4]);dot(x+1,y+n-1,silk[6]);
  }
  function star(x,y,n,c=gold[5]){
    box(x-n,y,n*2+1,1,c);box(x,y-n,1,n*2+1,c);dot(x,y,light);
  }
  function render(id,x,y,paint){
    let c=cache.get(id);
    if(!c){
      c=document.createElement('canvas');c.width=128;c.height=144;
      const target=ctx;ctx=c.getContext('2d');ctx.translate(64,99);
      paint();ctx=target;cache.set(id,c);
    }
    ctx.drawImage(c,r(x)-64,r(y)-99);
  }
  function shine(x,y,n,c,alpha){
    ctx.save();ctx.translate(r(x),r(y));ctx.scale(n/42,n/42);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=alpha;
    render('glow'+c,0,0,()=>{
      const v=ctx.createRadialGradient(0,0,0,0,0,42);
      v.addColorStop(0,c);v.addColorStop(.4,c+'7d');v.addColorStop(1,c+'00');
      ctx.fillStyle=v;ctx.fillRect(-42,-42,84,84);
    });
    ctx.restore();
  }
  // Battle drum on a mortised stool with two silk-bound mallets.
  function drum(){
    for(const s of [-1,1]){
      line(-21*s,-5,25*s,-39,night,8);line(-21*s,-5,25*s,-39,wood[2],6);
      line(-21*s,-7,25*s,-41,wood[4],2);
      line(19*s,-27,31*s,-53,night,4);line(19*s,-27,31*s,-53,gold[4],2);
      disk(31*s,-54,4,night);disk(31*s,-54,3,silk[2]);disk(30*s,-55,2,silk[4]);
      box(30*s-1,-56,2,1,silk[6]);line(31*s,-49,31*s,-37,silk[1],3);
      line(31*s,-49,31*s,-40,silk[4]);dot(31*s,-48,gold[4]);
      beam(21*s-7,-6,15,6);beam(21*s-4,-9,9,4,gold);
      beam(27*s-4,-33,9,23);beam(27*s-5,-32,11,5,gold);
      tassel(30*s,-25,14);
    }
    beam(-27,-14,55,6);beam(-34,-23,69,9);
    for(const x of [-30,-24,24,30])jewel(x,-19,2,gold);
    disk(0,-39,29,night);disk(0,-39,28,silk[1]);disk(0,-40,27,silk[3]);
    disk(0,-41,27,gold[3]);disk(0,-42,27,gold[5]);
    disk(0,-41,26,silk[1]);disk(0,-41,25,silk[3]);disk(0,-42,24,silk[4]);
    disk(0,-41,22,silk[0]);disk(0,-41,21,gold[3]);disk(0,-41,20,gold[1]);
    disk(0,-41,19,gold[4]);disk(0,-42,18,gold[5]);disk(0,-42,16,'#ffdda3');
    for(let i=0;i<28;i++){
      const a=i*PI/14,x=r(24*cos(a)),y=-41+r(24*sin(a));
      disk(x,y,1,gold[1]);dot(x,y-1,light);dot(x,y,gold[4]);
    }
    // Painted spiral and cloud scrolls.
    for(let i=0;i<115;i++){
      const t=i*.102,n=1+i*.122;
      const x=cos(t)*n,y=-41+sin(t)*n;
      disk(x,y,i<90?2:1,silk[2]);dot(x,y-1,silk[4]);
    }
    for(let s of [-1,1]){
      const x=11*s,y=-41+10*s;
      line(x-5*s,y+3*s,x+2*s,y-3*s,silk[3],2);disk(x,y,3,silk[3]);disk(x,y,2,gold[5]);dot(x,y,silk[2]);
    }
    jewel(0,-41,4,silk);jewel(0,-41,2,gold);
    beam(-10,-16,21,8,gold);beam(-7,-14,15,5,silk);
    jewel(0,-12,5,gold);jewel(0,-12,3,jade);
  }
  function fish(){
    // A jade carp lantern: faceted paper scales across a bamboo armature.
    for(const s of [-1,1]){
      line(3,6*s,-4,13*s,night,4);line(-4,13*s,-11,11*s,night,4);
      line(-9,10*s,2,6*s,jade[2],4);line(-9,10*s,-4,12*s,jade[4],2);
      line(-3,11*s,0,8*s,gold[5],2);
    }
    oval(3,0,17,11,night);oval(3,-1,16,10,gold[4]);
    oval(3,0,16,10,jade[1]);oval(3,0,15,9,jade[3]);oval(4,1,14,8,jade[4]);
    oval(4,2,13,6,jade[5]);
    for(const [x,y] of [[-7,-2],[-7,3],[-3,-5],[-3,0],[-3,5],[1,-5],[1,0],[1,5],[5,-5],[5,0],[5,5]]){
      line(x,y-2,x-2,y,jade[2]);line(x-2,y,x,y+2,jade[2]);
      box(x-1,y-1,1,2,jade[5]);dot(x,y-1,light);dot(x,y,jade[4]);
    }
    for(const y of [-7,7]){
      line(-4,y,8,y,jade[5]);dot(0,y,gold[4]);
    }
    line(6,-8,8,1,jade[1],2);line(8,1,6,8,jade[1],2);
    line(6,-7,8,0,gold[5]);line(8,0,6,7,gold[5]);
    disk(13,-2,5,jade[1]);disk(13,-2,4,gold[4]);disk(13,-2,3,gold[5]);
    disk(14,-2,2,night);dot(14,-3,light);
    line(13,5,19,3,jade[1]);line(16,4,20,3,gold[5]);dot(20,2,night);
    line(17,4,21,6,gold[5]);box(20,7,2,1,gold[3]);
    line(1,-11,1,-15,gold[1],3);ring(1,-16,3);jewel(1,-11,2,jade);
    for(const s of [-1,1]){
      line(2,3,2+s*4,6,jade[2]);line(2,4,2+s*3,7,light);
    }
    box(-13,-4,4,9,night);box(-12,-3,2,7,gold[4]);box(-11,-3,1,7,gold[6]);
  }
  function tail(){
    for(const s of [-1,1]){
      line(0,0,-6,7*s,night,4);line(-6,7*s,-9,9*s,night,3);
      line(-6,5*s,-6,0,night,5);line(0,0,-6,7*s,jade[2],3);
      line(-7,6*s,-5,1*s,jade[4],3);line(-8,8*s,-2,2*s,jade[5]);
      dot(-9,9*s,gold[5]);box(-6,2*s,3,1,jade[1]);
    }
  }
  function wheel(){
    ring(0,0,12,wood);ring(0,0,9,wood);
    for(let k=0;k<8;k++){
      const x=cos(k*PI/4),y=sin(k*PI/4);
      line(0,0,8*x,8*y,wood[3],2);line(0,0,8*x,8*y-1,wood[4]);
      dot(10*x,10*y,gold[5]);
    }
    ring(0,0,5,gold);jewel(0,0,2,silk);
  }
  function cart(){
    // Backlit silk screen, small paper cut-outs, double eaves and brocade valance.
    line(35,-17,53,-31,night,5);line(35,-18,53,-32,wood[3],3);beam(47,-35,9,5,gold);
    beam(-42,-76,85,56);beam(-46,-70,93,7,gold);
    box(-36,-65,73,34,silk[1]);box(-32,-65,65,33,gold[2]);box(-30,-64,61,33,gold[4]);
    for(let x=-26;x<=26;x+=26){
      box(x-2,-63,5,31,gold[5]);box(x-1,-62,1,31,gold[6]);
    }
    // Suspended animal-shaped puppets. No live figures on the stall.
    line(-14,-64,-14,-32,wood[3]);line(14,-64,14,-32,wood[3]);
    oval(-14,-39,7,4,silk[1]);disk(-11,-45,4,silk[1]);
    line(-14,-47,-20,-53,silk[1],3);line(-12,-46,-14,-55,silk[1],3);
    disk(-21,-43,2,silk[2]);box(-9,-39,3,2,silk[1]);box(-19,-36,5,2,silk[1]);
    dot(-10,-46,light);jewel(-15,-40,2,silk);
    for(const s of [-1,1]){
      oval(14+s*5,-46,4,5,silk[1]);oval(14+s*4,-39,3,3,silk[2]);
      jewel(14+s*5,-46,2,gold);dot(14+s*4,-39,gold[5]);
      line(14,-46,14+s*3,-51,silk[1]);
    }
    box(13,-47,3,10,silk[1]);beam(-3,-62,7,31);
    for(const s of [-1,1]){
      const a=s*36;
      beam(a-3,-72,7,48);beam(a-4,-69,9,5,gold);beam(a-4,-37,9,5,gold);
      for(let u=0;u<10;u++){
        const w=10-u;
        box((29-u)*s-(s===-1?w:0),-63+u,w,1,u%4?silk[3]:silk[2]);
      }
      line(s*30,-61,s*29,-42,silk[1],6);line(s*30,-61,s*29,-43,silk[3],4);
      line(s*28,-61,s*27,-43,gold[4]);jewel(s*29,-44,3,gold);
      line(s*29,-42,s*26,-35,silk[3],5);line(s*29,-42,s*31,-36,silk[2],3);
      line(s*46,-72,s*46,-61,gold[3],2);
      oval(s*46,-57,7,9,night);oval(s*46,-57,6,8,silk[3]);
      oval(s*46,-57,4,8,silk[5]);oval(s*46,-57,2,8,gold[4]);
      beam(s*46-4,-67,9,4,gold);beam(s*46-4,-51,9,4,gold);tassel(s*46,-48,10);
    }
    beam(-42,-29,85,14);beam(-45,-33,91,5,gold);
    beam(-43,-19,87,5,gold);
    for(let i=-2;i<=2;i++){
      beam(15*i-6,-28,13,9,silk);jewel(15*i,-24,3,gold);
    }
    for(let s of [-1,1]){
      ctx.save();ctx.translate(s*28,-12);wheel();ctx.restore();
    }
    for(let n=0;n<=13;n++){
      const length=25+2*n;
      box(-length,-86+n,2*length+1,1,n===0?night:n===1?gold[4]:n>10?silk[2]:silk[4]);
      for(let i=-4;i<=4;i++){
        const x=r(i*length/4);
        box(x-1,-86+n,3,1,silk[1]);dot(x,-86+n,silk[5]);
      }
    }
    for(const s of [-1,1]){
      line(s*25,-86,s*43,-75,silk[0],4);line(s*25,-86,s*43,-76,gold[4]);
      line(s*42,-74,s*54,-79,night,4);line(s*42,-74,s*54,-79,gold[3],2);
      jewel(s*53,-81,3,gold);
    }
    beam(-52,-75,105,6,gold);beam(-28,-89,57,5,gold);
    jewel(0,-86,6,gold);jewel(0,-86,4,silk);jewel(0,-86,2,jade);
    for(let x=-39;x<=39;x+=13){
      disk(x,-68,6,silk[0]);disk(x,-69,6,gold[4]);disk(x,-70,6,silk[2]);
      jewel(x,-67,2,gold);dot(x,-64,gold[5]);
    }
    beam(-50,-73,101,4,silk);
  }
  function projector(){
    beam(-24,-6,49,6);beam(-21,-9,43,5,gold);beam(-18,-15,37,8);beam(-22,-17,45,5,gold);
    for(const s of [-1,1]){
      const x=s*13;
      beam(x-3,-33,7,18);jewel(x,-10,2,gold);
      ring(s*17,-31,6,gold);jewel(s*17,-31,3,silk);
    }
    oval(-4,-18,16,5,gold[0]);oval(-4,-18,14,4,gold[3]);box(-17,-19,28,2,gold[5]);
    oval(-5,-33,15,14,night);oval(-5,-33,14,13,wood[2]);oval(-5,-34,13,12,gold[3]);
    disk(-5,-34,11,gold[0]);disk(-5,-34,10,silk[3]);disk(-5,-34,9,gold[4]);
    oval(-5,-33,6,9,gold[5]);oval(-5,-32,4,7,gold[6]);
    for(let x=-13;x<=3;x+=16)beam(x-2,-44,5,21);
    line(3,-39,19,-47,night,12);line(3,-40,19,-48,wood[3],9);line(3,-43,18,-50,gold[4],3);
    for(let n=0;n<8;n++){
      const x=13+n;
      line(x-2,-49-n,x+5,-42,gold[2],3);
      dot(x-2,-50-n,gold[4]);
    }
    line(16,-57,26,-40,night,5);line(16,-57,26,-40,gold[4],3);
    line(17,-56,26,-41,gold[6]);line(18,-56,27,-42,jade[5],2);
    beam(-20,-47,31,5,gold);beam(-16,-50,23,5);
    for(let i=0;i<6;i++)box(-12+i,-50-i,15-2*i,1,gold[i>3?3:1]);
    ring(-5,-57,4,gold);jewel(-5,-57,2,jade);
    line(-23,-30,-24,-46,night,4);line(-23,-30,-24,-46,gold[3],2);
    line(-24,-46,-19,-45,gold[3],3);line(-23,-30,-17,-30,gold[4],3);
    jewel(-3,-11,5,gold);jewel(-3,-11,3,jade);
  }
  function pot(){
    for(const s of [-1,1]){
      oval(10*s,-20,4,5,night);oval(10*s,-20,3,4,gold[4]);oval(10*s,-20,2,3,gold[1]);
    }
    beam(-8,-5,17,5,water);
    oval(0,-14,12,13,night);oval(0,-14,11,12,water[2]);oval(-1,-15,10,11,water[4]);
    oval(-2,-16,8,10,water[5]);oval(-3,-16,6,9,water[6]);
    box(-8,-26,17,4,night);box(-7,-28,15,6,water[2]);box(-6,-28,11,6,water[4]);
    beam(-10,-31,21,5,water);oval(0,-30,10,2,night);oval(0,-30,9,1,water[4]);
    box(-8,-30,17,1,water[1]);box(-7,-29,14,1,water[5]);box(-8,-26,17,1,gold[4]);box(-8,-23,17,1,water[1]);
    box(-9,-22,19,2,water[3]);box(-8,-7,17,1,water[1]);box(-7,-6,15,1,gold[4]);
    for(const x of [-8,7]){jewel(x,-14,3,water);jewel(x,-14,1,gold);}
    jewel(-1,-14,6,water);jewel(-1,-14,4,jade);jewel(-1,-14,2,gold);
    line(-8,-19,-9,-16,light,2);dot(-9,-14,light);
  }
  const sprites={drum,fish,cart,projector,pot};
  return (g,kind,x,y,t,on)=>{
    if(!sprites[kind])return;
    ctx=g;ctx.save();ctx.imageSmoothingEnabled=false;
    const drift=sin(t*3.4+x*.3),pulse=.5+.5*sin(t*5.3);
    ctx.translate(r(x),r(y));
    if(kind==='fish'){
      ctx.translate(r(1.7*drift),r(2.4*sin(t*2.8+x)));
      shine(2,0,45,jade[3],on?.7:.34+.12*drift);
      render('tail',-12,r(2.4*sin(t*7)),tail);
      render(kind,0,0,fish);
      render('silk',-5+r(2*drift),10,()=>tassel(0,0,10));
      shine(2,-1,19,jade[4],.15+.11*pulse);
      for(let n=0;n<4;n++){
        const k=(t*.68+.25*n)%1;
        dot(-18-k*13,7*sin(n*11+t*4),jade[4]);
        if(k>.3&&k<.6)star(-18-k*13,7*sin(n*11+t*4),1,jade[5]);
      }
      if(on)star(0,-17,2+pulse,jade[6]);
    }else{
      render(kind,0,0,sprites[kind]);
      if(kind==='cart'){
        for(const s of [-1,1]){
          shine(s*46,-57,21,silk[5],.33+.12*drift*s);
          dot(s*46-1,-60+r(drift),light);
        }
        shine(0,-47,39,gold[4],on?.48:.2+.03*drift);
      }else if(kind==='projector'){
        shine(-5,-33,28,gold[3],.44+.08*drift);
        box(-6,-34+r(2*drift),3,4,light);
        if(on){
          ctx.save();const a=ctx.globalAlpha*.24;
          for(let i=0;i<83;i++){
            ctx.globalAlpha=a*(1-i/83);
            const u=49+i*.52,h=r(5+i*.17);
            box(22+i,-u-h,1,h*2,i<21?gold[6]:gold[4]);
          }
          ctx.restore();
          for(let n=0;n<15;n++){
            const q=62*((t*.43+n*.423)%1);
            dot(22+q,-48-q*.52+(3+q*.13)*sin(n*6.1+t*1.8),gold[5]);
          }
          shine(22,-49,35,gold[5],.4+.25*pulse);
        }else shine(22,-49,15,jade[4],.27);
      }else if(kind==='drum'){
        if(on)shine(0,-41,34,gold[4],.16+.2*pulse);
        const ph=t*2.2;
        star(r(24*cos(ph)),-41+r(24*sin(ph)),1,light);
      }
      if(on){
        const [u,v]=kind==='drum'?[30,48]:kind==='pot'?[12,16]:kind==='cart'?[39,65]:[21,39];
        for(let n=0;n<3;n++){
          const k=(t*.72+n*.33)%1;
          const px=u*cos(n*3+t*2),py=-v-17*k;
          if(k>.3&&k<.75)star(px,py,1,gold[5]);else dot(px,py,gold[4]);
        }
      }
    }
    ctx.restore();
  };
})();
