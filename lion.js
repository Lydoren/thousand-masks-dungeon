'use strict';
// 阿绒 · The fur, costume and articulated face use a one-pixel grid.
// Cache the embroidered pieces. Feet, ears, jaw and tail have independent rhythms.
window.LittleLion=(()=>{
  const {abs,cos,sin,round:R,min,max,sqrt,PI,sign,exp}=Math;
  const X=-2340,Y=816;
  const clip=(a,x=0,y=1)=>max(x,min(y,a)),mix=(x,y,k)=>x+(y-x)*k;
  const colors=s=>s.split(' ').map(c=>'#'+c);
  const ink='#140e25',black='#060a1b',spark='#fffbea',
    cream=colors('49304e 997175 dca77a f7d099 ffe9c1 fffce3 fffff5'),
    gold=colors('531f25 933920 d26922 f3a127 ffd652 fff397 fffff2'),
    red=colors('3b0c2a 731327 b41e2b e63321 ff5f29 ff9536 ffe596'),
    jade=colors('0d1532 133759 107376 2acabc 80ffdf cffff2 ffffff'),
    purple=colors('090c22 161332 30204c 49296a 7343a4 c578ca ffacbb');
  const cache=new Map();
  let g;
  function box(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(R(x),R(y),w,h);
  }
  function dot(x,y,c){box(x,y,1,1,c);}
  function line(x,y,u,v,c,w=1){
    const n=max(1,R(max(abs(u-x),abs(v-y)))),off=(w-1)*.5;
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(R(x+(u-x)*i/n-off),R(y+(v-y)*i/n-off),w,w);
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const d=R(w*sqrt(1-i*i/((h+.24)**2)));
      box(x-d,y+i,2*d+1,1,c);
    }
  }
  function disk(x,y,r,c){oval(x,y,r,r,c);}
  function piece(key,x,y,paint){
    let c=cache.get(key);
    if(!c){
      c=document.createElement('canvas');
      c.width=c.height=100;
      const target=g;
      g=c.getContext('2d');g.translate(50,50);paint();g=target;cache.set(key,c);
    }
    g.drawImage(c,R(x)-50,R(y)-50);
  }
  function light(x,y,r,c,strength){
    g.save();g.globalAlpha*=strength;g.globalCompositeOperation='lighter';
    g.translate(R(x),R(y));g.scale(r/48,r/48);
    piece('light'+c,0,0,()=>{
      const v=g.createRadialGradient(0,0,1,0,0,48);
      v.addColorStop(0,c);v.addColorStop(.54,c+'4f');v.addColorStop(1,c+'00');
      g.fillStyle=v;g.fillRect(-48,-48,96,96);
    });
    g.restore();
  }
  function star(x,y,r,c){
    box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);dot(x,y,spark);
  }
  function jewel(x,y,r,p){
    for(let i=-r;i<=r;i++){
      const w=r-abs(i);
      box(x-w,y+i,w*2+1,1,p[1]);box(x-w,y+i,w+1,1,p[i<0?5:2]);box(x,y+i,w+1,1,p[i<0?4:3]);
    }
    dot(x,y,p[6]);
  }
  function tufts(x,y,r,c=cream){
    disk(x,y,r,ink);disk(x,y,r-1,c[2]);disk(x,y-1,r-2,c[4]);box(x-1,y-r+1,3,1,c[5]);
  }
  function ear(){
    disk(0,0,6,ink);disk(0,-2,5,ink);
    disk(0,-1,5,cream[3]);disk(0,-2,4,cream[5]);
    disk(0,0,4,red[2]);disk(0,-1,3,red[4]);
    box(-1,-2,4,3,red[1]);box(-2,-1,3,3,red[2]);
    box(-2,-4,3,1,red[6]);box(2,-3,1,2,gold[5]);dot(-2,0,gold[5]);
    box(-5,-5,3,2,ink);box(-4,-5,2,2,cream[5]);
  }
  function face(){
    // White fleece lining and cheeks surround a lacquered red lion head.
    oval(-1,0,17,13,ink);oval(-1,0,16,12,red[2]);
    for(const [x,y,r] of [[-12,-6,6],[-14,0,6],[-15,5,5],[-12,9,5],[-8,11,4],[11,7,5],[13,0,4],[10,-7,5],[-4,-9,6],[4,-9,6]])tufts(x,y,r);
    oval(0,-2,15,10,red[1]);oval(0,-3,14,9,red[3]);
    oval(0,-7,10,4,red[4]);
    // Floating fringe and three rows of scalloped eyebrows.
    for(const s of [-1,1]){
      const x=1+s*8;
      for(const [u,v,r] of [[x,-7,5],[x+s*4,-5,4],[x-s*4,-6,4]]){
        disk(u,v,r,red[0]);disk(u,v,r-1,cream[3]);disk(u,v-1,r-2,cream[5]);
      }
      line(x-3,-6,x+3,-6,red[4],2);
      box(x-1,-8,4,2,red[4]);box(x,-8,3,1,red[6]);dot(x+1,-6,cream[5]);
      disk(x,-1,7,ink);disk(x,-1,6,red[1]);disk(x,-2,6,red[3]);disk(x,-1,5,gold[4]);disk(x,-1,4,black);
      box(x-2,-7,4,1,gold[6]);dot(x+4,-4,gold[5]);
      box(x-2,5,4,1,red[2]);line(x-2,6,x+2,6,red[4]);
    }
    // Curved horn, pearl and the small forehead mirror.
    box(-2,-17,7,5,ink);line(0,-15,-3,-19,ink,4);
    box(-4,-21,4,2,ink);line(2,-14,-3,-19,gold[3],3);
    line(2,-15,-1,-19,gold[5]);box(-2,-19,3,1,gold[6]);box(-2,-14,7,1,gold[1]);
    disk(1,-11,5,red[0]);disk(1,-11,4,gold[2]);disk(1,-12,3,gold[5]);disk(1,-11,3,ink);
    jewel(1,-11,2,jade);box(0,-5,3,2,gold[4]);dot(1,-3,gold[6]);
    // Muzzle, nose and whiskers.
    oval(1,8,11,4,red[0]);
    for(const s of [-1,1]){
      const x=1+s*5;
      oval(x,7,5,3,cream[2]);oval(x,7,4,2,cream[5]);oval(x+3*s,7,2,1,cream[4]);
      dot(x+2*s,7,cream[2]);dot(x,8,cream[2]);dot(x,6,cream[2]);
      line(1+8*s,7,1+11*s,6,cream[5]);
    }
    oval(1,4,5,3,red[0]);oval(1,3,4,2,red[4]);oval(1,4,3,1,red[2]);
    box(-2,3,2,1,ink);box(2,3,2,1,ink);box(0,1,3,1,gold[5]);line(1,5,1,7,red[1]);
    line(1,8,-1,9,red[1]);line(1,8,3,9,red[1]);
    // An embroidered swirl on the near cheek.
    disk(-14,5,4,red[1]);disk(-14,5,3,gold[3]);disk(-14,5,2,red[3]);
    box(-14,4,2,1,gold[5]);dot(-13,5,gold[6]);dot(-15,6,gold[5]);
  }
  function chin(){
    for(let x=-6;x<=6;x+=3)tufts(x,abs(x)<4?3:2,3);
    oval(0,0,9,4,ink);oval(0,1,8,3,red[2]);oval(0,0,7,3,red[0]);
    oval(0,1,4,1,'#ff7771');box(-1,1,3,1,'#ffb694');
    box(-6,-1,2,2,spark);box(5,-1,2,2,spark);
  }
  function eye(x,y,state){
    if(state==='blink'||state==='love'){
      oval(x,y,4,4,cream[4]);box(x-3,y,7,1,red[1]);
      if(state==='love'){
        box(x-2,y-2,5,2,ink);dot(x-3,y-1,ink);dot(x+3,y-1,ink);box(x-2,y,5,1,cream[4]);box(x-2,y+2,4,1,red[4]);
      }
    }else{
      disk(x,y,4,cream[5]);disk(x+1,y,3,jade[1]);disk(x+1,y-1,2,black);
      box(x-1,y-2,2,2,cream[6]);dot(x+2,y-1,cream[6]);
      box(x,y+2,3,1,jade[3]);dot(x+1,y+2,jade[5]);
      if(state==='brave')line(x-4,y-3,x+3,y-1,red[1],2);
      if(state==='sad')line(x-3,y-1,x+3,y-3,red[1],2);
    }
  }
  function coat(){
    oval(0,0,14,10,ink);oval(-1,-1,12,8,red[2]);oval(-2,-2,10,7,red[3]);
    for(let n=-10;n<=10;n+=5)tufts(n,5+R(cos(n*.2)),4);
    for(let n=-8;n<=7;n+=5){
      disk(n,1,5,red[0]);disk(n,1,4,gold[3]);disk(n,0,4,red[3]);
      line(n-2,1,n,3,red[5]);line(n,3,n+2,1,gold[3]);
    }
    oval(0,-4,12,6,red[1]);oval(-1,-5,11,5,red[3]);oval(-3,-6,8,3,red[4]);
    line(-11,-6,-4,-2,gold[2],3);line(-11,-7,-4,-3,gold[5]);
    jewel(-6,-2,3,gold);jewel(-6,-2,1,jade);
    dot(-7,4,red[6]);dot(-10,-6,gold[6]);
  }
  function paw(){
    oval(0,0,4,3,ink);oval(0,0,3,2,cream[2]);oval(1,-1,2,1,cream[5]);
    box(-2,-2,2,3,cream[4]);box(-2,-4,5,2,red[2]);box(-2,-4,5,1,gold[4]);
    dot(0,1,cream[1]);dot(2,1,cream[1]);
  }
  function bell(){
    disk(0,1,3,ink);disk(0,1,2,gold[2]);disk(0,0,2,gold[4]);
    box(-1,-1,2,1,gold[6]);box(-2,1,5,1,gold[1]);dot(0,2,ink);
  }
  function puff(){
    tufts(-2,1,5);tufts(2,0,5);tufts(-1,-3,4);
    disk(0,0,4,red[1]);disk(0,0,3,red[4]);
    box(-1,-2,3,1,gold[5]);box(1,-1,1,2,gold[4]);dot(0,1,cream[6]);
  }
  function cloud(){
    for(const [x,y,r] of [[-13,0,5],[-6,-4,6],[1,0,6],[9,-1,7],[15,0,4]]){
      disk(x,y,r,jade[1]);disk(x,y-1,r-1,jade[3]);disk(x+1,y-2,r-3,jade[5]);
    }
    line(-21,1,8,1,jade[2],2);line(-16,-1,8,-1,jade[4]);
    line(-23,0,-19,-2,jade[3]);line(-26,4,-14,4,jade[3]);line(-30,6,-24,6,jade[5]);
  }
  function cub(t,walk,run,pose,sit,fly,faceDir){
    const happy=pose==='pet'||pose==='free';
    const leap=pose==='attack',fright=pose==='trap',sleep=pose==='sleep';
    const beat=happy?sin(t*18):sin(t*4);
    const bob=R(beat*(happy?1.7:.75)-run*3*abs(sin(walk)));
    g.save();g.scale(faceDir,1);
    const rump=-12+bob+R(sit*3),crown=-26+bob+R(sit*5)+(leap?1:0);
    if(fly>.18&&!leap&&!fright){
      g.save();g.globalAlpha*=fly;piece('cloud',-1,4+sin(t*5),cloud);g.restore();
    }
    // Cloth-covered tail bends in two segments, then the pompon lags behind the stride.
    const swing=sin(t*(happy?16:6)+.9);
    const tx=-20-R(run*5)-R(2*swing),ty=rump-9-R(4*swing)+R(run*5)+R(sit*4);
    for(let i=0;i<6;i++){
      const k=i/5,x=mix(-15,tx,k),y=mix(rump,ty,k)-3*sin(k*PI);
      disk(x,y,3,ink);disk(x,y,2,i%2?gold[4]:red[3]);
    }
    piece('puff',tx,ty,puff);
    const feet=(far)=>{
      for(const s of [-1,1]){
        const stride=walk+PI*Number(far)+(s<0?PI:0);
        const x=R(s*9-4+(far?3:0)+run*6*cos(stride)+s*(leap?6:sit*3));
        const y=R(-3-run*max(0,5*sin(stride))-(leap?7:0)-fly*2);
        line(s*9-5,rump+4,x,y-1,ink,6);
        line(s*9-5,rump+4,x,y-1,far?red[1]:red[3],4);
        piece('paw',x,y,paw);
      }
    };
    feet(true);piece('coat',-4,rump,coat);feet(false);
    const hx=5+(leap?4:0)+R(beat*.6),hy=crown+(sleep?4:0);
    const wiggle=R((happy?2:1)*sin(13*t+1));
    for(const s of [-1,1])piece('ear',hx+s*13,hy-10+wiggle*s+(fright?2:0)+R(sit),ear);
    const jaw=R(happy?1.5+beat:run+Number(sin(t*2.3)>.74));
    piece('chin',hx+1,hy+10+jaw,chin);
    piece('face',hx,hy,face);
    const state=happy?'love':sleep||t%3.13<.105?'blink':leap?'brave':fright?'sad':'normal';
    for(const s of [-1,1])piece(state,hx+1+s*8,hy-1,()=>eye(0,0,state));
    const bx=hx-14+R(sin(t*6+run)),by=hy+12;
    line(hx-14,hy+8,bx,by,gold[1]);piece('bell',bx,by,bell);
    g.restore();
  }
  function cage(){
    // The translucent amber chamber behind the captive.
    oval(0,0,35,35,black);oval(0,-1,34,34,gold[3]);oval(0,0,33,34,red[1]);
    oval(0,-1,31,33,red[2]);oval(0,-1,29,32,red[4]);
    oval(0,0,27,30,gold[3]);oval(0,-2,24,31,gold[4]);oval(0,-1,22,30,gold[5]);
    for(const s of [-1,1]){
      for(let i=-32;i<=32;i++){
        const u=s*R(31*sqrt(1-(i/35)**2));
        box(u,i,2,1,gold[1]);dot(u-s,i,gold[5]);
        if(i%3===0)dot(u-s*3,i,gold[3]);
        const k=s*R(23*sqrt(1-(i/33)**2));
        dot(k,i,red[3]);dot(k-s,i,gold[6]);
      }
      line(s*8,-35,0,-43,ink,3);line(s*8,-35,0,-43,gold[3],1);
      for(const y of [-35,35]){
        box(-20,y-4,41,9,black);box(-19,y-3,39,7,red[1]);
        box(-18,y-3,37,2,gold[4]);box(-18,y+2,37,1,gold[2]);
        for(let i=-15;i<=15;i+=6)jewel(i,y,2,gold);
      }
      for(let i=0;i<3;i++){
        const x=(14-i*3)*s;
        box(x,39,2,5,red[2]);dot(x,42,gold[4]);
      }
    }
    jewel(0,-40,4,gold);jewel(0,-40,2,jade);
  }
  function inkBands(){
    for(const s of [-1,1]){
      for(let k=0;k<2;k++){
        const points=k?[[-28,9],[-20,16],[3,22],[27,16]]:[[-30,-10],[-19,-23],[9,-24],[26,-14]];
        for(let n=1;n<points.length;n++){
          const [x,y]=points[n-1],[u,v]=points[n];
          line(x*s,y,u*s,v,black,5);line(x*s,y-1,u*s,v-1,purple[2],2);
          line(x*s,y-2,u*s,v-2,purple[4]);
        }
      }
      oval(29*s,0,5,16,purple[0]);oval(28*s,0,3,17,purple[1]);
      for(let n=0;n<4;n++){
        const u=(29+sin(n*3))*s,v=-13+n*8;
        line(u,v,u+4*s,v+5,purple[4],2);dot(u+2*s,v+1,purple[6]);
        line(28*s,v,23*s,v+6,purple[0],3);
      }
      for(let n=0;n<3;n++){
        const x=s*(24-n*4),y=21+n*4;
        line(x,y,x+6*s,y+10,purple[0],4);
        line(x+6*s,y+10,x+3*s,y+14,purple[1],2);
        dot(x+4*s,y+9,purple[4]);
      }
      line(31*s,-7,35*s,-22,black,3);line(35*s,-22,29*s,-26,black,3);
      line(34*s,-20,30*s,-25,purple[4]);dot(30*s,-26,purple[5]);
    }
    jewel(0,22,9,purple);jewel(0,22,6,purple);
    box(-3,19,7,6,black);box(-2,17,5,3,purple[1]);box(-1,18,3,2,purple[4]);
    box(-2,20,5,4,purple[4]);box(-1,20,3,1,purple[6]);box(0,21,1,3,black);
  }
  function prison(t,hit,blink){
    light(0,-46,76,'#ff842b',.44+.1*sin(4*t));
    g.save();g.translate(R(blink*4*sin(91*t)),R(-47+sin(t*3)*2));
    piece('cage',0,0,cage);
    g.save();g.translate(4,19);cub(t,0,0,'trap',.56,0,-1);g.restore();
    piece('bands',0,0,inkBands);
    if(hit){
      const crack=[[-6,-36],[1,-30],[-4,-26],[0,-19],[-4,-15],[-2,-14]];
      for(let s of [-1,1])for(let i=1;i<crack.length;i++){
        const [x,y]=crack[i-1],[u,v]=crack[i];
        line(x*s,y*s,u*s,v*s,gold[4],3);line(x*s,y*s,u*s,v*s,spark);
      }
      light(0,21,23,'#ff9a3b',.8);
    }
    if(blink>0)light(0,0,64,'#ffca45',blink);
    for(let i=0;i<12;i++){
      const x=R(35*sin(t*1.7+5*i)),y=39-((t*18+i*41)%73);
      if(i%4===0)star(x,y,1,gold[4]);
      else box(x,y,2,2,purple[4]);
    }
    g.restore();
  }
  function heart(x,y){
    piece('heart',x,y,()=>{
      box(-4,-2,9,3,ink);box(-3,-3,3,2,ink);box(1,-3,3,2,ink);
      box(-3,-2,3,3,'#ff3563');box(1,-2,3,3,'#ff3563');
      for(let i=0;i<4;i++){
        box(i-3,i,7-2*i,1,ink);box(i-3,i-1,7-2*i,1,'#ff3563');
      }
      box(-2,-2,2,1,'#ffe9e9');dot(-3,-1,'#ffccd9');
    });
  }
  function paper(t){
    if(t>.95)return;
    const k=1-t/.95;
    g.save();g.globalAlpha*=min(1,k*3);
    light(0,-39,98,'#ffac49',k*.8);
    for(let i=0;i<35;i++){
      const a=2.4*i,d=16+t*(43+i%8*11),x=cos(a)*d,y=-46+sin(a)*d*.76-98*t+129*t*t;
      if(i%5===0)star(x,y,R(2*k)+1,gold[6]);
      else{
        const n=R(2+2*k);
        line(x,y,x+3*sin(i+t*23),y+4*cos(i+14*t),i%2?red[4]:gold[4],n);
        dot(x,y,spark);
      }
    }
    g.restore();
  }
  return class LittleLion{
    constructor(r){
      this.r=r;const p=r.j.p;
      this.x=r.d.lion?this.target(p):X;this.y=r.d.lion?p.y:Y;
      this.vx=0;this.vy=0;this.face=-1;this.stride=0;
      this.age=10;this.idle=0;this.fond=0;this.fly=0;this.blink=0;
      this.sit=0;this.pose='idle';this.hits=0;this.attack=null;
    }
    free(){
      this.x=X;this.y=Y;this.face=-1;this.age=0;this.idle=0;
      this.pose='free';this.fond=0;this.attack=null;
      this.releaseSide=sign(X-this.r.j.p.x)||1;
    }
    pet(){
      if(!this.r.d.lion)return;
      this.fond=1.13;this.idle=0;this.pose='pet';
    }
    pounce(x,y){
      if(!this.r.d.lion||this.age<.32)return;
      this.attack={x,y:y+20,ox:this.x,oy:this.y,t:0};
      this.face=sign(x-this.x)||this.face;this.pose='attack';this.idle=0;
    }
    target(p){
      const tiles=this.r.tiles;
      const side=p.face||1;
      if(!tiles||!p.grounded||abs(p.vx)>32)return p.x-54*side;
      const safe=x=>tiles.some(b=>!b.gone&&b.w>0&&abs(b.y-p.y)<2&&x>b.x+8&&x<b.x+b.w-8)&&
        !tiles.some(b=>!b.gone&&b.h>0&&b.y<p.y&&b.y+b.h>p.y-37&&x>b.x-20&&x<b.x+b.w+20&&
          !['wood','bridge','lift'].includes(b.kind));
      for(const offset of [-57,57,-40,40])if(safe(p.x+offset*side))return p.x+offset*side;
      return p.x-42*side;
    }
    step(dt){
      const r=this.r,p=r.j.p;
      if(!r.d.lion){
        if(r.cageHits>this.hits){this.blink=1;this.hits=r.cageHits;}
        this.blink=max(0,this.blink-5*dt);return;
      }
      this.age+=dt;
      this.fond=max(0,this.fond-dt);
      if(abs(this.x-p.x)>490||abs(this.y-p.y)>425){
        this.x=this.target(p);this.y=p.y;this.vx=this.vy=0;
        this.attack=null;this.age=2;this.fond=0;
      }
      if(!this.attack&&this.age<.62){
        const k=this.age/.62;
        this.x=mix(X,p.x+this.releaseSide*50,k*k);this.y=mix(Y-26,p.y,k)-64*sin(k*PI);
        this.face=sign(p.x-this.x)||this.face;
        return;
      }
      if(this.attack){
        const a=this.attack;
        a.t+=dt;
        const out=a.t<.23,u=clip(out?a.t/.23:(a.t-.23)/.36);
        this.x=out?mix(a.ox,a.x,u*(2-u)):mix(a.x,this.target(p),u*u*(3-2*u));
        this.y=(out?mix(a.oy,a.y,u):mix(a.y,p.y,u))-sin(PI*u)*(out?34:49);
        if(a.t<.59)return;
        this.attack=null;this.vx=this.vy=0;
      }
      const target=this.target(p),dx=target-this.x,dy=p.y-this.y;
      const active=abs(p.vx)>8||abs(dx)>10||!p.grounded||this.fond;
      this.idle=active?0:this.idle+dt;
      const wantAir=abs(dy)>26||!p.grounded||abs(dx)>121;
      this.fly=clip(this.fly+(wantAir?6:-5)*dt);
      const ease=1-exp(-dt*14);
      this.vx+=ease*(clip(dx*8,-405,405)-this.vx);
      this.vy+=ease*(clip(dy*11,-515,590)-this.vy);
      this.x+=dt*this.vx;this.y+=dt*this.vy;
      if(abs(dx)<.49){this.x=target;this.vx=0;}
      if(abs(dy)<.66){this.y=p.y;this.vy=0;}
      this.stride+=abs(this.vx)*dt*.14;
      if(abs(this.vx)>23)this.face=sign(this.vx);
      else if(this.fond||this.idle>.45)this.face=sign(p.x-this.x)||this.face;
      this.sit+=ease*((this.idle>2?1:0)-this.sit);
      this.pose=this.fond?'pet':this.idle>5&&this.idle%10>5?'sleep':'idle';
    }
    shadow(ctx,time,swing,pose){
      g=ctx;g.save();g.imageSmoothingEnabled=false;
      cub(time,time*14,Math.max(.4,swing),pose,0,0,1);
      g.restore();
    }
    draw(ctx){
      const r=this.r,t=r.tick;
      if(Math.abs(this.x-r.j.camera-320)>435||Math.abs(this.y-r.top-180)>325)return;
      g=ctx;g.save();g.imageSmoothingEnabled=false;
      if(!r.d.lion){
        g.translate(X,Y);prison(t,this.hits,this.blink);g.restore();return;
      }
      if(this.age<.95){g.save();g.translate(X,Y);paper(this.age);g.restore();}
      const run=clip(abs(this.vx)/185),pet=this.fond;
      g.translate(R(this.x),R(this.y));
      if(!this.attack&&this.age>.62&&this.fly<.32)oval(0,0,16,1,'#0e0a2399');
      if(pet)g.translate(0,-R(7*abs(sin(pet*9))*pet));
      if(this.attack){
        for(let i=0;i<5;i++){
          const x=-this.face*(15+7*i);
          box(x,-21+9*sin(2*i+t*20),11,2,i%2?gold[4]:gold[6]);
        }
        light(0,-24,43,'#ff8128',.55);
      }
      cub(t,this.stride,run,this.pose,this.sit,this.fly,this.face);
      if(pet){
        const k=1-pet/1.13;
        for(let i=0;i<3;i++)if(k>i*.14&&k<i*.14+.68){
          heart((i-1)*10+sin(t*6+i)*2,-55-34*(k-i*.14));
        }
      }
      if(this.pose==='sleep'){
        const u=t%1;
        g.globalAlpha*=1-u;
        box(14*this.face,-42-u*14,3,3,cream[5]);
        box(19*this.face,-48-u*14,2,2,cream[3]);
      }
      g.restore();
    }
  };
})();
