'use strict';
// Articulated ink puppets. Positive x faces the player before reflection.
// Rasterise one pose to a shared pixel sheet, including the pins at the joints.
window.InkFlock=(()=>{
  const {sin,cos,round,abs,min,max,hypot,PI}=Math;
  const clip=(a,l,h)=>max(l,min(a,h)),stepTo=(x,y,d)=>x+clip(y-x,-d,d);
  const colors=s=>s.split(' ').map(code=>{
    const q=parseInt(code,16);
    return (0xff000000|((q&255)<<16)|(q&65280)|(q>>16))>>>0;
  });
  const [K,D,N,B,V,T,U,C,F]=colors('0a0818 17122c 251f45 35407a 625b9f 0d5269 0d9a9f 56e6d6 dbffff');
  const [W,R,S,H,A,G,Y,L]=colors('421730 892535 c33631 f35937 a35c2c d9892d ffbf43 fff3b0');
  const size=176,mid=84;
  let sheet,ctx,img,bits;
  function box(c,x,y,w=1,h=w){
    const l=max(0,mid+round(x)),r=min(size,mid+round(x)+w);
    if(l>=r)return;
    const t=mid+round(y);
    for(let j=max(0,t);j<min(size,t+h);j++)bits.fill(c,j*size+l,j*size+r);
  }
  function line(c,x,y,u,v,w=1){
    const n=max(1,round(max(abs(u-x),abs(v-y)))),a=w>>1;
    for(let k=0;k<=n;k++)box(c,x+(u-x)*k/n-a,y+(v-y)*k/n-a,w);
  }
  function oval(c,x,y,a,b=a){
    for(let k=-b;k<=b;k++){
      const hw=round(a*Math.sqrt(1-(k/(b+.14))**2));
      box(c,x-hw,y+k,2*hw+1,1);
    }
  }
  function poly(c,...points){
    const n=points.length;
    let low=100,high=-100;
    for(let i=1;i<n;i+=2){
      points[i]=round(points[i]);
      low=min(low,points[i]);high=max(high,points[i]);
    }
    for(let y=low;y<=high;y++){
      let l=101,r=-101;
      for(let i=0,j=n-2;i<n;j=i,i+=2){
        const a=points[i+1],b=points[j+1];
        if(a===b||y<min(a,b)||y>max(a,b))continue;
        const x=round(points[i]+(y-a)*(points[j]-points[i])/(b-a));
        l=min(l,x);r=max(r,x);
      }
      if(l<=r)box(c,l,y,r-l+1,1);
    }
  }
  function pin(x,y,r=4,tone=Y){
    oval(K,x,y,r);oval(G,x,y,r-1);oval(W,x,y,r-2);box(tone,x-1,y-1,2);box(L,x+1,y-2);
  }
  function tassel(x,y,len,t,c=H){
    for(let i=len;i>0;i--){
      const a=x-i*.13+sin(i*.27-t*7)*i*.21;
      box(K,a-2,y+i,5,2);box(R,a-1,y+i,3,1);box(c,a,y+i);
    }
    pin(x,y,3);
    box(Y,x-len*.13+sin(len*.27-t*7)*len*.21-1,y+len,3,1);
  }
  function feather(x,y,u,v,w,a,b,lite){
    const d=hypot(u-x,v-y)||1,tx=(u-x)/d,ty=(v-y)/d;
    const blade=(c,ww,len)=>{
      const m=x+.45*(u-x),n=y+.45*(v-y);
      poly(c,x,y,m-ty*ww,n+tx*ww,x+tx*len,y+ty*len,m+ty*ww,n-tx*ww);
    };
    blade(K,w,d);blade(a,w-1,d-3);
    line(b,x+tx*5,y+ty*5,u-tx*4,v-ty*4);
    line(lite,u-7*tx,v-7*ty,u-tx*4,v-ty*4,2);
  }
  function crow(m,t){
    const diving=m.state==='strike',alarm=m.state==='warn';
    const beat=sin(t*(alarm?24:15)),lift=diving?-4:beat*27;
    const x=diving?6:0,y=diving?6:0;
    // Far wing and tail streamers.
    for(let i=0;i<4;i++)feather(-1,0,6+6*i,-19-lift-i*2,7,N,B,C);
    for(let i=0;i<4;i++)feather(-4,4,-36-i*3,19-i*6+sin(t*9+i/2)*4,5,N,T,Y);
    for(let i=0;i<2;i++){
      const a=i*7,b=diving?14:4;
      line(K,a,5,a+2,16,4);line(G,a,5,a+2,16);
      line(K,a+2,16,a+b,18,3);line(Y,a+1,16,a+b,18);
      line(K,a+b,18,a+b,21,2);
    }
    oval(K,1,0,17,14);oval(T,1,-1,15,12);
    oval(N,-1,0,13,11);
    for(let i=0;i<4;i++)feather(5,1,9+3*i,-13+i*8,6,W,S,Y);
    line(G,-6,9,6,12,2);line(Y,6,12,14,8);
    pin(7,5,5);
    // White lacquer brow over an ember eye.
    for(let i=0;i<3;i++)feather(x+12,y-10,x-10+i*9,y-25-i*2,5,D,i===2?H:B,Y);
    oval(K,x+13,y-7,14,13);oval(N,x+14,y-8,12,10);
    poly(K,x+22,y-13,x+36,y-5,x+32,y+1,x+23,y-1);
    poly(Y,x+22,y-11,x+34,y-5,x+32,y-5,x+24,y-4);
    line(L,x+24,y-10,x+31,y-7);line(G,x+23,y-3,x+30,y-2);
    if(alarm)line(Y,x+22,y,x+30,y+4,2);
    poly(C,x+2,y-16,x+16,y-17,x+25,y-14,x+14,y-11);
    line(F,x+3,y-16,x+22,y-15);
    oval(K,x+17,y-8,6,5);oval(H,x+18,y-8,4,3);
    box(alarm?F:L,x+18,y-10,3,4);
    line(Y,x+6,y-7,x+15,y-3);box(H,x+8,y-3,3,2);
    // Near wing fans open on a pivot. Each long feather has an iridescent spine.
    const elbow=-22+beat*5,tip=diving?-32:-16-lift;
    for(let i=5;i>=0;i--){
      const a=elbow-10-i*5,b=tip+i*(diving?4:4.5)+4*sin(i*.52+t*11);
      feather(-8,-4,a,b,9-i*.25,i%2?N:D,T,i%2?Y:C);
      line(i%2?B:U,a+4,b+1,a+12,b+(b>0?-3:3),2);
      line(i%2?C:Y,a+5,b,a+9,b+(b>0?-1:1));
    }
    poly(K,-7,-10,elbow-5,tip,elbow,tip+13,-9,7,2,1);
    poly(T,-8,-9,elbow-4,tip+3,elbow+1,tip+10,-9,3);
    line(C,-8,-10,elbow-3,tip+3,2);line(Y,elbow,tip+10,-12,2);
    line(G,elbow,tip+5,-11,-6);pin(-7,-3,6,C);
  }
  function link(x,y,u,v,thick){
    line(K,x,y,u,v,thick+3);line(W,x,y,u,v,thick);line(A,x-1,y,u-1,v,thick-3);line(Y,x-2,y,u-2,v);
  }
  function puppet(m,t,u){
    const wind=m.state==='warn',slash=m.state==='strike',angle=wind?u:slash?1-u:0;
    const brace=m.shielded&&!slash?1-angle:0,recoil=sin(PI*m.ring/.14);
    const step=sin(m.stride),reach=slash?sin(u*PI):0;
    const x=round(8*reach-6*angle-4*recoil+brace),y=round(2*cos(t*3)+4*angle+4*reach+4*brace);
    for(const i of [-1,1]){
      const foot=round(i*(10+10*step+5*brace)),knee=round(foot*.4+(i===1?9:0));
      const floor=30-round(max(0,-i*cos(m.stride))*m.pace*5);
      link(0,6+y,knee,17,8);link(knee,17,foot,floor,7);pin(knee,17,4);
      box(K,foot-4,floor-4,13,7);box(A,foot-3,floor-2,9,3);box(Y,foot-3,floor+1,11,1);
    }
    // Cutout storm banner on a pivoting rod behind the shoulder.
    const pole=x-23,top=y-42;
    line(K,x-5,y+1,pole,top,4);line(G,x-5,y+1,pole,top);
    for(let i=0;i<24;i++){
      const a=pole+3-i,b=top+4+sin(t*7-.21*i)*min(3,i*.2);
      const h=round(17-abs(sin(i*.19))*4-i*.33);
      box(K,a,b-1,1,h+2);box(i%6?R:H,a,b,1,h);box(Y,a,b+h-1);box(G,a,b);
    }
    line(Y,pole+5,top+12,pole-2,top+10);
    pin(pole-6,top+10,4);
    pin(pole,top,4);
    link(x+7,y-5,x+20,y+3,6);pin(x+20,y+3,5);
    // Apron segments and waist.
    for(let i=-1;i<=1;i++){
      const a=i*9,b=i*15+step*3;
      poly(K,a-6,2+y,a+6,2+y,b+6,16,b-6,18);
      poly(i?R:S,a-5,4+y,a+5,4+y,b+4,15,b-4,16);
      line(Y,b-4,14,b+4,13);line(G,a,5+y,b,11);
    }
    poly(K,x-13,y-14,x+13,y-14,10,y+7,-10,y+7);
    poly(N,x-11,y-12,x+11,y-12,8,y+4,-8,y+4);
    for(let i=0;i<3;i++){
      const z=y-10+i*4;
      line(i===2?Y:H,x-10,z,x+1,z+4,2);line(i===2?Y:S,x+1,z+4,x+9,z,2);
    }
    box(K,-11,y+2,22,5);box(Y,-10,y+3,20,1);pin(2,y+4,4,C);
    // Painted opera mask, winged crown, two short plumes.
    const a=x+3,b=y-22;
    oval(K,a,b,15,14);oval(R,a,b,12,11);
    poly(L,a-5,b-8,a+11,b-9,a+12,b+6,a+7,b+11,a-3,b+6);
    line(H,a,b-3,a+6,b+1,4);line(K,a-1,b-3,a+5,b,2);box(Y,a+4,b-1,2);
    line(K,a+9,b,a+12,b-3,2);line(S,a+4,b+5,a+10,b+4,2);box(K,a+6,b+5,2);
    line(R,a-2,b,a+2,b+4,2);line(H,a+3,b+4,a+6,b+8);
    for(const i of [-1,1]){
      const tip=a+i*19,hi=b-21+round(sin(7*t)*2);
      poly(K,a+i*5,b-11,tip,hi-3,tip-4*i,b-6,a+i*7,b-2);
      poly(Y,a+i*7,b-10,tip-i*2,hi,tip-6*i,b-7);
      line(L,a+i*8,b-10,tip-i*3,hi+2);
    }
    oval(K,a-1,b-11,12,8);oval(R,a-1,b-11,10,6);box(K,a-15,b-9,31,4);box(G,a-14,b-9,29,2);
    line(Y,a-10,b-15,a+3,b-8,2);line(Y,a+3,b-8,a+10,b-15,2);
    pin(a+3,b-11,5,wind?F:C);tassel(a-12,b-3,11,t);
    // Forearm and crescent blade. First blow cuts down, second sweeps up.
    const phi=(m.second?1:-1)*(slash?1.3-u*2.02:wind?1.3*u:-.54)-brace*(1.82-.08*cos(t*4));
    const hand=x+14+reach*13+4*brace,hy=y+5-angle*13-4*brace,el=x-7;
    link(x-11,y-8,el,y+6,7);link(el,y+6,hand,hy,6);pin(el,y+6);
    pin(x-11,y-7,7);oval(D,x-11,y-7,4);line(H,x-14,y-7,x-9,y-7,2);
    const blade=(d,l)=>[hand+d*cos(phi)-l*sin(phi),hy+d*sin(phi)+l*cos(phi)];
    line(K,...blade(-10,0),...blade(9,0),5);line(Y,...blade(-10,0),...blade(9,0),2);
    line(K,...blade(6,-8),...blade(6,8),5);line(G,...blade(6,-7),...blade(6,7),3);
    poly(K,...blade(7,-5),...blade(34,-6),...blade(49,-13),...blade(39,2),...blade(7,5));
    poly(wind?H:B,...blade(8,-4),...blade(34,-5),...blade(46,-11),...blade(38,1),...blade(8,4));
    line(wind?L:C,...blade(8,3),...blade(38,0),2);line(F,...blade(38,0),...blade(45,-9));
    pin(hand,hy,5);
  }
  function fish(m,t){
    const wind=m.state==='warn',fin=sin(t*8);
    for(let i=0;i<3;i++){
      const dy=(i-1)*23+7*sin(t*8+1.2*i);
      feather(-15,0,-43-4*cos(t*9+i),dy,11,W,i===1?G:S,L);
      line(i===1?H:Y,-22,0,-40,dy*.84);
    }
    for(const i of [-1,1]){
      feather(-1,0,-15+3*fin,i*(25+2*fin),10,T,U,C);
      feather(-3,0,-25+3*fin,i*(19+2*fin),8,N,U,Y);
    }
    oval(K,0,0,24,18);oval(Y,0,0,22,16);oval(W,0,0,21,15);
    for(let i=0;i<5;i++){
      oval([R,S,H,Y,L][i],-1,0,19-3*i,14-2*i);
    }
    for(let i=-2;i<=1;i++){
      const x=i*7,y=round(13-i*i);
      line(A,x+2,-y,x-1,0,2);line(W,x-1,0,x+2,y,2);
      for(let k=-1;k<2;k++){
        const a=x+1+abs(k),b=k*7;
        line(K,a,b-3,a+3,b-1);line(R,a+3,b-1,a,b+2);
        box(L,a+1,b-1,2);
      }
    }
    oval(K,15,-1,12,14);oval(T,15,-1,10,12);
    oval(Y,17,-4,8);oval(K,17,-4,6);oval(wind?H:C,19,-4,4);box(F,19,-7,3);
    poly(K,23,-2,33,-4,31,1,24,3);line(Y,24,-1,31,-3,2);line(G,24,3,30,wind?7:3,2);
    pin(13,8);tassel(0,16,14,t);pin(0,15,4);
    feather(0,2,-17,9+6*fin,8,T,C,F);
    pin(-2,3,5,C);
    for(let i=0;i<11;i++){
      const y=round(5+sin(i*.4+t*5)*2);
      box(K,23+i,y,1,3);box(Y,23+i,y+1);
    }
  }
  function paint(g,m,t){
    if(!sheet){
      sheet=document.createElement('canvas');sheet.width=sheet.height=size;
      ctx=sheet.getContext('2d');img=ctx.createImageData(size,size);
      bits=new Uint32Array(img.data.buffer);
    }
    bits.fill(0);
    const u=clip(m.age/m.duration,0,1);
    ({crow,puppet,fish})[m.kind](m,t,u);
    if(m.flash>.054)for(let i=0;i<bits.length;i++)if(bits[i]&&bits[i]!==K)bits[i]=i%2?L:F;
    ctx.putImageData(img,0,0);
    g.drawImage(sheet,-mid,-mid);
  }

  const height={crow:68,puppet:32,fish:39};
  const palette={crow:'#60eed9',puppet:'#ff8751',fish:'#ffdb68'};
  const begin=(m,state,duration=1)=>{
    m.state=state;m.age=0;m.duration=duration;m.hit=false;
    m.start=m.x;m.from=m.y;
  };
  const blocked=(r,m,p)=>(r.tiles||[]).some(b=>(b.kind==='wall'||b.kind==='gate')&&b.h>0&&!b.gone&&
    b.y<m.ground-21&&b.y+b.h>m.ground-68&&b.x<max(p.x,m.x)&&b.x+b.w>min(p.x,m.x));
  const groundHeight=(m,t)=>m.ground-height[m.kind]+(m.kind==='crow'?7*sin(t*4):m.kind==='fish'?5*sin(t*5):0);
  // Brass is solid until the guard is broken. The open interval also covers the landing.
  const airborne=m=>m.state==='air'||m.state==='drop';
  const guarded=m=>!!m.elite&&!m.dead&&!m.armor&&!airborne(m)&&m.state!=='down';
  function moveReach(p,move,x,y){
    const dx=abs(x-p.x),dy=y-(p.y-40),front=(x-p.x)*p.face;
    if(move==='skill')return hypot(dx,dy)<200;
    if(move==='slam')return dx<110&&dy>=-155&&dy<58;
    if(move==='rise')return dx<=95&&front>=-24&&dy>=-118&&dy<62;
    if(move==='air')return dx<=95&&front>=-30&&abs(dy)<81;
    if(move==='rush')return dx<=125&&front>=-53&&abs(dy)<74;
    return dx<=86&&front>=-18&&abs(dy)<74;
  }
  return class InkFlock {
    constructor(r,spawns){
      this.r=r;this.shots=[];this.fx=[];this.lastTarget=null;this.guarded=false;
      this.list=spawns.map((o,i)=>{
        const hp=o.hp??(o.elite?156:o.kind==='crow'?55:o.kind==='puppet'?96:72);
        return {...o,ground:o.y,y:o.y-height[o.kind],home:o.x,hp,max:hp,face:-1,dead:false,
          state:'idle',duration:1,age:0,cool:.42,phase:i*2.35,stride:0,pace:0,flash:0,second:false,
          armor:0,shielded:!!o.elite,ring:0,vy:0,vx:0,juggles:0};
      });
    }
    aim(){
      const p=this.r.j.p;
      let best=null,score=Infinity;
      for(const m of this.list){
        const dx=abs(m.x-p.x),dy=abs(p.y-40-m.y);
        if(m.dead||dx>130||dy>(airborne(m)?155:108)||blocked(this.r,m,p))continue;
        const cost=dx+.27*dy-(airborne(m)&&!p.grounded?73:0);
        if(cost<score){best=m;score=cost;}
      }
      return best;
    }
    pick(x,y){
      return this.list.find(m=>!m.dead&&abs(x-m.x)<(m.kind==='puppet'?30:36)&&abs(y-m.y)<(m.kind==='crow'?30:38))||null;
    }
    spray(m,kind){
      const x=m.x+(kind==='shield'?m.face*24:0),y=kind==='shield'?m.y:m.ground;
      this.fx.push({x,y,kind,life:0,duration:kind==='shield'?.36:.29});
    }
    block(m){
      const r=this.r;
      m.ring=.14;r.freeze=max(r.freeze,.016);
      r.j.burst(m.x+27*m.face,m.y-5,'#ffe28a',6);
      sound.play('switch');
      // A repeated jab draws an early, telegraphed response instead of permanent hit stun.
      if(m.state==='idle')m.cool=0;
      if(m.state==='warn')m.age=max(m.age,min(m.duration-.08,m.age+.1));
    }
    damage(m,n,face,move='return'){
      if(m.dead)return;
      const {r}=this,j=r.j,air=airborne(m),smash=move==='slam';
      const heavy=smash||move==='rush'||move==='rise'||n>=27;
      if(guarded(m)){
        this.spray(m,'shield');m.armor=1.84;m.shielded=false;
        r.ripple(m.x+m.face*18,m.y,'#ffdf74',61);
        r.night?.flash?.(m.x,m.y-50,'破防','#ffeb98');
        sound.play('heavy');
      }
      m.hp=max(0,m.hp-n);m.flash=.107;m.face=-face;m.second=false;
      j.shake=max(j.shake,m.hp?smash?5.8:heavy?4:2:5);
      r.freeze=max(r.freeze,!m.hp||smash?.051:heavy?.033:.021);
      j.effect('number',m.x,m.y-26,.49,{damage:n});
      j.burst(m.x-13*face,m.y,palette[m.kind],heavy?11:6);
      sound.play(m.hp&&!heavy?'hit':'heavy');
      if(!m.hp){
        m.dead=true;begin(m,'gone',.48);
        if(smash)this.spray(m,'floor');
        r.ripple(m.x,m.y,palette[m.kind],58);r.inkWin(m.id,m.x,m.y);
      }else if(move==='rise'){
        begin(m,'air',.98);m.vy=-457;m.vx=face*42;m.juggles=0;
        this.spray(m,'floor');
      }else if(smash){
        begin(m,'drop',.23);m.vy=1020;m.vx=face*148;
      }else if(air||move==='air'){
        // Pet assists and a perfect-dodge bonus preserve the original launch or slam.
        if(move!=='assist'&&move!=='return'){
          begin(m,'air',.8);
          if(move==='air'&&m.juggles<3){
            m.juggles++;m.vy=-60;m.vx=face*26;
          }else{
            m.vy=max(m.vy,75);m.vx=face*110;
          }
        }
      }else{
        const knock=move==='rush'?35:heavy?24:move==='assist'?0:3;
        begin(m,'hurt',heavy?.29:.19);m.cool=.46;
        m.dest=clip(m.x+face*knock,m.left,m.right);m.heavy=heavy;
      }
    }
    hit(p,skill){
      this.lastTarget=null;this.guarded=false;
      const assist=p!==this.r.j.p&&!p.move;
      const move=skill?'skill':p.move||(assist?'assist':'light');
      let ok=false;
      for(const b of this.shots)if(!b.back&&!b.expired&&moveReach(p,move,b.x,b.y)){
        b.back=true;b.age=0;ok=true;
        this.r.ripple(b.x,b.y,'#fff2b2',28);sound.play('switch');
      }
      let closest=Infinity,guard=null;
      for(const m of this.list)if(!m.dead&&moveReach(p,move,m.x,m.y)&&!blocked(this.r,m,p)){
        const face=Math.sign(m.x-p.x)||p.face;
        if(guarded(m)&&(assist||move==='light'&&face!==m.face)){
          if(!assist)this.block(m);
          guard=m;continue;
        }
        const damage=move==='rise'?22:move==='slam'?(airborne(m)?47:33):move==='rush'?31:
          move==='air'?18:move==='skill'?44:[15,19,27][p.seq]||15;
        this.damage(m,damage,face,move);
        const dx=abs(m.x-p.x);
        if(dx<closest){this.lastTarget=m;closest=dx;}
        ok=true;
      }
      if(!ok&&guard){this.guarded=true;this.lastTarget=guard;return true;}
      return ok;
    }
    juggle(m,dt){
      const p=this.r.j.p;
      const floating=m.state==='air',chasing=floating&&m.juggles>0&&m.age<.14;
      m.vy+=dt*(chasing?365:1080);
      const pos=m.x+m.vx*dt;
      let x=clip(pos,m.left,m.right),y=m.y+m.vy*dt;
      if(chasing&&abs(x-p.x)>70&&abs(x-p.x)<125)x=clip(stepTo(x,p.x,dt*145),m.left,m.right);
      for(const b of this.r.tiles||[]){
        if(b.gone||!b.h||!b.w||!['stone','wall','gate'].includes(b.kind))continue;
        if(x<=b.x-17||x>=b.x+b.w+17)continue;
        if(m.y-24>=b.y+b.h&&y-24<b.y+b.h){y=b.y+b.h+24;m.vy=0;}
        if(m.x<=b.x-17&&y>b.y&&y-24<b.y+b.h)x=b.x-17;
        if(m.x>=b.x+b.w+17&&y>b.y&&y-24<b.y+b.h)x=b.x+b.w+17;
      }
      m.x=clip(x,m.left,m.right);m.y=y;
      if(m.vy>=0&&m.y>=m.ground-height[m.kind]){
        m.y=m.ground-height[m.kind];m.vy=m.vx=0;m.juggles=0;
        begin(m,'down',floating?.25:.46);m.cool=.48;
        this.spray(m,'floor');
        if(!floating){
          this.r.ripple(m.x,m.ground-5,'#ffd175',61);
          this.r.j.shake=max(this.r.j.shake,4);sound.play('heavy');
        }
      }
    }
    step(dt){
      const r=this.r,p=r.j.p;
      this.fx=this.fx.filter(f=>(f.life+=dt)<f.duration);
      for(const m of this.list){
        m.age+=dt;m.flash=max(0,m.flash-dt);m.cool=max(0,m.cool-dt);
        if(m.dead)continue;
        m.armor=max(0,m.armor-dt);m.ring=max(0,m.ring-dt);
        m.shielded=guarded(m);
        if(airborne(m)){this.juggle(m,dt);continue;}
        const t=r.tick+m.phase,u=min(1,m.age/m.duration),base=groundHeight(m,t);
        const distance=abs(p.x-m.x),dy=p.y-m.ground;
        if(distance>740&&m.state==='idle')continue;
        const near=distance<220&&dy<55&&dy>-117&&p.x>=m.left-84&&p.x<=m.right+84&&!blocked(r,m,p);
        const old=m.x;
        if(m.state==='down'){
          m.y=base+sin(PI*u)*8;
          if(u===1)begin(m,'idle');
        }else if(m.state==='hurt'){
          m.x=clip(m.start+(m.dest-m.start)*(1-(1-u)**3)-m.face*6*sin(min(u*1.2,1)*PI),m.left,m.right);
          m.y=m.from+(base-m.from)*u-sin(u*PI)*(m.heavy?14:5);
          if(u===1)begin(m,'idle');
        }else if(m.state==='warn'){
          if(m.kind==='crow')m.y=base-u*16;
          if(m.kind==='fish')m.y=base+6*u;
          if(u===1){
            begin(m,'strike',m.kind==='crow' ? .39 : m.kind==='puppet' ? .24 : .67);
            if(near)sound.play(m.kind==='fish'?'splash':'dash');
          }
        }else if(m.state==='strike'){
          if(m.kind==='crow'){
            m.x=m.start+(m.dest-m.start)*sin(u*PI/2);
            m.y=m.from+(base-m.from)*u+sin(u*PI)*49;
            if(!m.hit&&distance<39&&abs(p.y-36-m.y)<48&&!blocked(r,m,p)){
              r.hurt(9,m.x,m.y);m.hit=true;
            }
          }
          if(m.kind==='puppet'){
            m.x=m.start+(m.dest-m.start)*sin(u*PI/2);
            if(!m.hit&&u>.27&&u<.79&&(p.x-m.x)*m.face>=-10&&abs(p.x-m.x)<72&&abs(p.y-m.ground)<48&&!blocked(r,m,p)){
              r.hurt(m.second?16:12,m.x,m.y);m.hit=true;
            }
          }
          if(m.kind==='fish'){
            m.y=base-sin(u*PI)*45;
            if(!m.hit&&u>=.38&&near){
              const x=m.x+28*m.face,y=m.y;
              this.shots.push({x,y,owner:m,age:0,back:false,vx:(m.dest-x)/.8,vy:(m.ground-28-y)/.8-143});
              m.hit=true;
            }
          }
          if(u===1){
            if(m.kind==='puppet'&&!m.second&&near&&distance<112){
              m.second=true;m.face=Math.sign(p.x-m.x)||m.face;
              m.dest=clip(m.x+m.face*23,m.left,m.right);begin(m,'warn',.43);
            }else{
              begin(m,'idle');m.cool=m.kind==='fish'?1.35:1.08;m.second=false;
            }
          }
        }else{
          const dir=Math.sign(p.x-m.x)||m.face;
          const range=m.kind==='crow'?135:m.kind==='puppet'?75:190;
          const arrive=near?clip(p.x-dir*min(range*.7,84),m.left,m.right):
            clip(m.home+sin(t*1.6)*(m.kind==='puppet'?32:22),m.left,m.right);
          m.face=near?dir:abs(arrive-m.x)>.7?Math.sign(arrive-m.x):m.face;
          m.y=stepTo(m.y,base,dt*130);
          if(!near||distance>range*.72)m.x=stepTo(m.x,arrive,dt*(near?89:32));
          if(near&&distance<=range&&!m.cool&&dy>-74){
            const k=m.kind;
            begin(m,'warn',k==='fish' ? .76 : .63);
            m.dest=k==='fish'?p.x:k==='crow'?clip(p.x+dir*22,m.left,m.right):clip(m.x+dir*18,m.left,m.right);
            sound.play('warn');
          }
        }
        m.stride+=abs(m.x-old)*.165;m.pace=stepTo(m.pace,min(1,abs(m.x-old)/dt/35),dt*8);
      }
      for(const b of this.shots){
        const m=b.owner;b.age+=dt;
        if(m.dead||b.age>1.32){b.expired=true;continue;}
        if(b.back){
          const d=hypot(m.x-b.x,m.y-b.y)||1;
          b.vx=(m.x-b.x)/d*380;b.vy=(m.y-b.y)/d*380;
          if(d<=27){
            this.damage(m,44,-m.face);
            b.expired=true;
          }
        }else{
          b.vy+=357.5*dt;
          if(abs(p.x-b.x)<22&&abs(p.y-37-b.y)<38){
            r.hurt(11,b.x,b.y);b.expired=true;
          }
        }
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.y>m.ground||blocked(r,m,b))b.expired=true;
        if(b.expired)r.j.burst(b.x,b.y,'#e08bea',6);
      }
      this.shots=this.shots.filter(b=>!b.expired);
    }
    draw(g){
      const r=this.r,t=r.tick,x=r.j.camera||0,y=r.top||0;
      const rect=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(round(a),round(b),round(w),round(h));};
      g.save();
      for(const m of this.list){
        if(m.dead&&m.age>=m.duration||m.x<x-92||m.x>x+732||m.y<y-86||m.y>y+446)continue;
        const u=clip(m.age/m.duration,0,1);
        g.save();
        if(!m.dead){
          const w=m.kind==='puppet'?19:10;
          rect(m.x-w,m.ground-1,w*2,3,'#10082c99');
        }
        if(m.state==='warn'){
          let a=m.x,b=m.dest;
          if(m.kind==='fish'){a=b-20;b+=20;}
          if(m.kind==='puppet')b+=m.face*64;
          const left=min(a,b),length=max(abs(a-b),12);
          rect(left,m.ground-6,length,6,'#e2334f88');
          rect(left,m.ground-3,length,2,'#ff6d53');
          rect(a>b?left+length*(1-u):left,m.ground-3,u*length,2,'#fff593');
          const c=u>.75?'#fff9d1':'#ffbb52';
          const wx=m.x+34*m.face,wy=m.y-58;
          rect(wx-4,wy,9,17,'#290a23');rect(wx-1,wy+2,3,9,c);rect(wx-1,wy+13,3,2,c);
        }
        if(m.hp&&(m.hp<m.max||m.elite)){
          const w=m.elite?26:18,h=m.y-(m.elite?62:41);
          rect(m.x-w,h,2*w,5,'#0f0b1b');rect(m.x-w+1,h+1,(2*w-2)*m.hp/m.max,3,'#eb4053');
          rect(m.x-w+1,h+1,(2*w-2)*m.hp/m.max,1,'#ffbf83');
          if(m.elite){
            rect(m.x-w,h+5,2*w,4,'#0f0b1b');
            rect(m.x-w+1,h+5,(2*w-2)*(m.armor?m.armor/1.84:1),2,m.armor?'#78fef1':'#ffc73d');
          }
        }
        g.translate(round(m.x),round(m.y));g.scale(m.face,1);
        if(m.state==='strike'&&m.kind==='puppet'){
          for(let i=0;i<36;i++){
            const a=(m.second?-1:1)*(u*2.8-1.28-i*.028),w=66-i*.42;
            rect(cos(a)*w,sin(a)*w*.73,3,3,i<12?'#fff9cb':'#ff773e');
          }
        }
        if(airborne(m)){
          const dir=m.vy>0?-1:1,len=min(48,round(abs(m.vy)*.073));
          for(let i=-1;i<=1;i++){
            const top=dir*max(7,len-i*8);
            rect(i*14,dir*15+min(0,top),2,abs(top),i?'#b6ffe39e':'#ffedab');
          }
          g.rotate(-.33+clip(m.vy*.00078,-.38,.65));
        }else if(m.state==='down'){
          const squash=.32*(1-u)**2;
          g.translate(0,round(squash*height[m.kind]));g.scale(1+squash*.43,1-squash);
        }else if(m.state==='hurt'){
          g.rotate(-sin(u*PI)*(m.heavy?.38:.17));
        }else if(m.dead){
          g.globalAlpha=1-u;g.translate(-8*u,12*u*u-12*sin(u*PI));
          g.scale(1-u*.7,1-u*.86);
        }
        paint(g,m,t+m.phase);
        if(m.shielded){
          const hot=m.ring>.02,veil=hot?'#fff9bf':'#ffca43',x=34+round(2*sin(t*5)-5*sin(PI*m.ring/.14));
          for(let i=-27;i<=27;i+=2){
            const a=x-round(.013*i*i);
            rect(a-1,i,6,2,'#1f122f');rect(a,i,4,2,'#cc6524');rect(a+2,i,hot?3:1,2,veil);
            if(abs(i)<17)rect(a-5,i,4,2,'#f8be4877');
          }
          for(let k=-8;k<=8;k++){
            const n=8-abs(k);
            rect(x+2-n,k,2*n+1,1,'#170b27');
            if(n)rect(x+3-n,k,2*n-1,1,veil);
            if(n>2)rect(x+5-n,k,2*n-5,1,'#a84432');
          }
          rect(x+1,-4,3,8,'#fffeb8');rect(x,-1,5,3,'#ffe9a6');
        }
        g.restore();
        if(m.dead){
          for(let i=0;i<14;i++){
            const a=i*2.4,w=(28+i*2)*u;
            rect(m.x+w*cos(a),m.y+w*sin(a)-18*sin(PI*u),4*(1-u),6*(1-u),i%3===0?palette[m.kind]:'#1c102d');
          }
        }
      }
      for(const e of this.fx){
        const u=e.life/e.duration,shield=e.kind==='shield';
        g.save();g.globalAlpha=1-u*u;
        for(let i=0;i<12;i++){
          const angle=(i+.5)*PI/6,dir=i%2?1:-1;
          const x=e.x+u*(shield?sin(angle)*44:dir*(i*4+14));
          const y=e.y+(shield?u*cos(angle)*47:-sin(u*PI)*(6+i*2));
          rect(x-1,y-1,4,4,'#501e29');
          rect(x,y,i%3===0?5:3,3,shield?'#ffbc42':'#ac8061');rect(x,y,2,1,'#fff0b7');
        }
        g.restore();
      }
      for(const b of this.shots){
        const c=b.back?'#ffde62':'#e67eff';
        for(let i=5;i>=0;i--){
          const a=b.x-b.vx*i*.012,v=b.y-b.vy*i*.012;
          rect(a-3,v-3,7,6,i%2?c:'#1e112c');
        }
        rect(b.x-10,b.y-6,20,12,'#0a0619');rect(b.x-6,b.y-10,12,20,'#0a0619');
        rect(b.x-6,b.y-7,13,14,c);rect(b.x-7,b.y-4,15,8,c);
        rect(b.x-4,b.y-4,9,9,'#281638');rect(b.x-2,b.y-3,4,6,'#fff6fb');
      }
      g.restore();
    }
  };
})();
