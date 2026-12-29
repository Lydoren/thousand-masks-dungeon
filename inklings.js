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
  // The four travelling troupes have different silhouettes even before their wind-ups.
  const [P,M,J,Z]=colors('750e53 eb4a88 8b55cf ffc0d4');
  function opera(m,t,u){
    const accent=m.blue?C:H,cold=m.blue?T:R;
    const x=round(3-6*(m.state==='warn'?u:0)),y=-21+round(2*cos(t*3));
    for(const i of [-1,1]){
      for(let n=0;n<43;n++){
        const a=x+9*i-n-i*7,b=y-10-33*sin(n*.065)+sin(t*6-n*.2)*n*.09;
        box(K,a-1,b-1,4,5);box(n%5?accent:Y,a,b,2,3);
      }
    }
    puppet(m,t,u);
    // Jointed mask with a contrasting split brow and fluttering temple pompoms.
    oval(K,x,y,15,14);oval(cold,x+1,y,13,12);
    for(const i of [-1,1]){
      const a=x+3+i*6;
      line(accent,x+3+i*4,y-10,a+i*3,y+1,5);
      line(F,a+i*4,y-6,a-i*3,y,4);line(K,a+i*3,y-4,a-i*3,y,2);box(Y,a,y-3,2);
      line(K,a,y+1,x+3,y+8,3);line(L,a,y+2,a-i*3,y+7);
      pin(x+16*i,y-10,5,accent);tassel(x+14*i,y-6,18,t+i,accent);
    }
    line(K,x-2,y+6,x+8,y+6,3);line(L,x,y+6,x+6,y+6);
    line(Y,x-13,y-11,x+11,y-11,3);
    for(let n=-2;n<=2;n++)pin(x+7*n,y-18+abs(n)*2,5,n%2?Y:accent);
    pin(x,y-26,5,accent);
    if(m.state==='warn')feather(x+3,y+2,x+49-35*u,y-3-28*u,8,cold,accent,L);
  }
  function tide(m,t,u){
    const wind=m.state==='warn',strike=m.state==='strike';
    const lift=wind?u:strike?1-min(1,u*2):0;
    const k=round(3*cos(t*4)+4*(1-lift)),s=round(sin(m.stride)*6);
    for(const i of [-1,1]){
      const foot=i*(16+s);
      link(i*12,3,foot,32,12);pin(foot,23,6);
      box(K,foot-8,28,20,9);box(B,foot-7,30,18,5);line(C,foot-5,33,foot+9,33);
      feather(-9,k+6,-44-i*8,k+20+i*7+sin(t*6)*4,8,B,T,Y);
    }
    // Cast bronze cuirass, horned ox helm and a heavy iron anchor.
    oval(K,0,k,26,21);oval(B,0,k,24,19);
    for(let i=-2;i<3;i++)line(i%2?G:Y,-19,k+i*5,18,k+i*5,2);
    pin(2,k,13,C);
    for(const i of [-1,1]){
      const x=21*i;
      oval(K,x,k-10,14,13);oval(T,x,k-10,12,11);line(U,x-9,k-12,x+8,k-13,5);pin(x,k-9,6,C);
      line(K,x*.47,k-19,x,k-34,10);line(G,x*.47,k-19,x,k-34,8);
      poly(K,x-6,k-33,x+i*5,k-49,x+6,k-31);
      poly(Y,x-4,k-33,x+i*4,k-44,x+4,k-32);
    }
    oval(K,2,k-23,17,16);oval(G,2,k-23,15,14);oval(N,4,k-21,12,11);
    for(const i of [-1,1]){
      line(Y,4+i*3,k-23,4+i*12,k-29,4);line(H,4+i*3,k-21,4+i*7,k-23,3);
      box(F,4+i*4,k-23,2,2);
    }
    oval(K,6,k-14,10,6);oval(T,6,k-14,8,4);pin(6,k-11,4);
    const phi=wind||strike?.32-lift*1.87:-.66,ax=23+12*(1-lift),ay=k-14*lift;
    const pole=(d,h)=>[ax+cos(phi)*d-sin(phi)*h,ay+sin(phi)*d+cos(phi)*h];
    link(-19,k-6,-9,k+10,10);link(-9,k+10,ax,ay,10);
    line(K,...pole(-29,0),...pole(42,0),8);line(B,...pole(-29,0),...pole(42,0),5);
    line(C,...pole(-27,-2),...pole(34,-2),2);pin(ax,ay,7);
    for(const i of [-1,1]){
      poly(K,...pole(46,0),...pole(35,i*23),...pole(22,i*27),...pole(30,i*12),...pole(34,0));
      poly(T,...pole(44,0),...pole(33,i*22),...pole(25,i*24),...pole(32,i*12),...pole(35,0));
      line(wind?Y:C,...pole(43,0),...pole(33,i*21),3);
    }
    pin(...pole(37,0),7,C);pin(...pole(-29,0),7);
  }
  function spirit(m,t,u){
    const silk=m.kind==='apsara',lo=silk?R:T,hi=silk?H:U,glint=silk?Y:C;
    const y=round(2*sin(t*5)),swish=m.state==='strike'?sin(PI*u):0;
    if(silk){
      oval(K,0,y-19,23);oval(G,0,y-19,21);oval(Y,0,y-19,20);oval(R,0,y-19,18);
      for(let k=0;k<16;k++)box(L,19*cos(k*.393),y-19+19*sin(k*.393),2);
    }
    for(const i of [-1,1]){
      for(let k=62;k>5;k--){
        const h=y+sin(t*6-.105*k)*k*.31+i*(k*.37-6);
        box(K,-k,h-1,3,7);box(i>0?hi:J,-k,h,2,5);box(i>0?L:Z,-k,h,2,1);
      }
      const a=sin(t*5)*4;
      feather(-2,3,-27,a+16+6*i,8,lo,hi,L);
      link(0,6,-10+i*6,17,5);line(L,-10+i*6,17,-9+i*6,29,4);
      box(K,-12+i*6,29,12,4);box(glint,-11+i*6,30,10,2);
    }
    poly(K,-9,-10,11,-10,15,20,-31,19);
    poly(lo,-8,-8,9,-8,13,18,-27,17);
    for(let a=-2;a<=2;a++)line(hi,a*3,0,a*7-6,15,3);
    line(glint,-25,16,12,17,2);line(Y,-10,0,10,0,2);pin(0,0,4);
    for(const i of [-1,1]){
      const a=i*(22+6*swish),h=y-12-8*swish+4*sin(t*4+i);
      line(K,i*6,y-6,a,h,10);line(hi,i*6,y-6,a,h,8);line(glint,i*6,y-9,a,h-3,2);
      feather(a,h-1,a-6,h+22,9,lo,hi,glint);oval(L,a,h,4);
    }
    oval(K,0,y-20,13,14);oval(N,-2,y-22,11,11);oval(L,4,y-18,9,9);
    line(K,3,y-18,7,y-19,2);line(K,10,y-19,12,y-20);box(S,7,y-14,3,1);
    oval(K,-8,y-30,8);oval(B,-9,y-31,5);line(G,-9,y-29,11,y-27,3);pin(3,y-27,4);
    tassel(-9,y-19,16,t,glint);pin(-9,y-19,5,M);
    if(silk){
      for(let k=0;k<7;k++)feather(-2,y-26,k*4-13,y-44+abs(k-3)*3,4,G,Y,L);
      // Held pipa.
      oval(K,-9,4,9,10);oval(A,-9,4,7,8);pin(-9,4,4);
      line(K,-7,6,27,-13,6);line(Y,-7,6,27,-13,3);line(L,-9,4,26,-14);pin(27,-13);
      oval(L,14,-6,4,3);oval(L,-8,2,4,3);
    }else if(!m.out){
      const b=-39+round(5*sin(t*5)),w=m.state==='warn'?35-round(15*u):35;
      line(K,21,-7,10,b-9,4);line(Y,20,-8,9,b-9,2);
      for(let k=-4;k<4;k++){
        const a=10+k*w/4,z=10+(k+1)*w/4;
        poly(K,10,b-12,a-3,b+abs(k)+5,z+3,b+abs(k+1)+5);
        poly(k%2?P:S,10,b-10,a,b+abs(k)+3,z,b+abs(k+1)+3);
        line(Y,a,b+abs(k)+3,z,b+abs(k+1)+3);line(M,10,b-10,a,b+abs(k)+1);
      }
      pin(10,b-12);tassel(10-w,b+5,11,t,Z);
    }
  }
  const [jade,bambooLight,pale,ice,coral]=colors('286347 97d74a e6ff9a 87cdff ff9976');
  function hill(m,t,u){
    const bow=m.kind==='archer',reed=m.kind==='reed',guard=m.kind==='bamboo';
    const wind=m.state==='warn',strike=m.state==='strike',load=wind?u:strike?max(0,1-u*4):0;
    const lunge=strike?sin(PI*u):0,x=round(lunge*6-load*5),y=-2+round(2*cos(t*4)+load*4);
    const dark=guard?jade:reed?P:bow?B:T,lit=guard?bambooLight:reed?M:bow?ice:coral;
    // Jointed legs on land. The lantern fish carries a forked tail and a pearl.
    if(guard||bow){
      const s=sin(m.stride)*m.pace;
      for(const h of [-1,1]){
        const a=round(h*(12+9*s+load*4)),b=32-round(max(0,-h*cos(m.stride))*m.pace*6);
        link(x+h*4,y+6,a,b-3,8);
        box(K,a-6,b-4,17,8);box(dark,a-5,b-3,15,5);box(lit,a-5,b,13,2);
      }
    }else if(reed){
      for(const i of [-1,1]){
        link(i*5,y+12,i*10-5,32,6);box(K,i*10-10,30,14,5);line(F,i*10-7,32,i*10,32);
      }
    }else{
      let a=x,b=y;
      for(let k=1;k<=17;k++){
        const c=x+8-k*2.95,d=y+19*sin(k*.18)+sin(t*8-k*.18)*k*.57;
        if(k===17)for(const h of [-1,1])feather(c,d,c-21,d+h*17,10,R,lit,Y);
        oval(K,c,d,15-(k>>1));oval(k%4?dark:U,c,d,13-(k>>1));box(C,c,d-9+(k>>1),5,2);
        a=c;b=d;
      }
      pin(a,b,5);feather(-6,-7,-30,-28,12,R,lit,C);
    }
    for(const i of [-1,1])feather(x,y-6,-33,y+8+i*9+5*sin(t*6+i),7,dark,lit,L);
    oval(K,x,y,guard?22:16,20);oval(dark,x,y,guard?20:14,18);
    for(let k=-2;k<=2;k++){
      const a=x+5*k,b=a+k*5-4;
      poly(K,a-3,y+5,a+4,y+5,b+6,y+20,b-5,y+19);
      poly(dark,a-2,y+6,a+3,y+6,b+4,y+18,b-4,y+17);
      line(k%2?lit:Y,b-3,y+16,b+4,y+17,2);
    }
    if(guard)for(let i=-3;i<=3;i++){
      const a=x+i*6;box(K,a-4,y-13,8,20);box(jade,a-3,y-12,6,18);
      line(i%2?pale:bambooLight,a-2,y-11,a-2,y+4,2);box(A,a-2,y-4,4,2);
    }
    pin(x,y+4,6,Y);
    oval(K,x+2,y-22,15,15);oval(dark,x+2,y-22,13,13);oval(K,x+6,y-20,10,9);
    line(lit,x-2,y-16,x+13,y-15,5);
    for(const h of [2,11])line(wind?H:F,x+h,y-23,x+h+2,y-22,2);
    if(guard){
      for(const h of [0,2]){
        poly(h?jade:K,x-29+h,y-25,x,y-47+h,x+30-h,y-25,x,y-20-h);
      }
      for(let i=-3;i<=3;i++)line(i%2?bambooLight:pale,x,y-43,x+7*i,y-25,2);
      line(Y,x-26,y-26,x+26,y-26,2);pin(x,y-43,4);
    }else if(reed){
      for(let k=-3;k<=3;k++){
        const a=x+k*5,b=y-46+2*abs(k);
        line(F,a,b,a,y-30,3);pin(a,b,4,k%2?ice:F);
      }
      for(const h of [-1,1]){
        const a=x+h*16;
        feather(x+h*7,y-31,x+h*30,y-54,8,B,ice,F);tassel(a,y-25,22,t+h,F);pin(a,y-27,6,F);
      }
      line(F,x-14,y-30,x+15,y-30,3);
    }else if(bow){
      oval(K,x,y-32,18,8);oval(ice,x,y-32,16,6);box(F,x-15,y-33,30,4);
      feather(x-7,y-32,x-26,y-52,7,R,H,Y);pin(x-9,y-32,5);
      for(let i=0;i<3;i++){
        const a=-23-5*i;line(K,a,-32,x-10,y+3,4);line(Y,a,-32,x-10,y+3);
        feather(a+4,-26,a-4,-42,4,B,ice,F);
      }
    }else{
      for(let h=0;h<4;h++)feather(x-9,y-17-h*5,x-34+h*6,y-18-h*11,9,R,lit,L);
      pin(x+4,y-34,7,C);tassel(x-11,y-12,17,t,Y);
    }
    if(bow){
      const a=x+33,b=y-10,c=x+13-load*25+18*lunge;
      link(x+7,y-5,a,b,8);link(x-7,y-2,c,b,6);
      for(const h of [-1,1]){
        for(const edge of [true,false])for(let k=0;k<16;k++){
          const px=a-k*k*.078,py=b+h*k*2;
          if(edge)box(K,px-3,py-3,7);else box(Y,px-2,py-2,4);
        }
        line(F,a-18,b+h*30,c,b);
      }
      if(!strike){line(L,c,b,a+10,b,2);feather(a+5,b,a+19,b,5,R,H,L);}
      pin(a,b,5,ice);pin(c,b,4,ice);
    }else if(reed){
      link(x-7,y-5,x+22,y+4,8);link(x+9,y-7,x+19,y-9,8);
      line(Y,x+9,y-17,x+25,y-10,3);
      for(let k=0;k<5;k++){
        const a=x+17+4*k,b=y-21-k*6-5*load;
        line(K,a,b,a,y+9,5);line(k%2?Y:G,a,b+2,a,y+8,3);box(F,a-1,b+4,3,2);
      }
      line(K,x+15,y-9,x+36,y-9,7);line(R,x+16,y-9,x+35,y-9,5);pin(x+22,y-8,4,F);
      if(wind)for(let k=0;k<4;k++)pin(x+26+k*6,y-6+15*sin(t*6+k),3,F);
    }else{
      const a=x+10-15*load+lunge*14,b=y-3,angle=-.72+.67*lunge+load*.55;
      const pole=(d,h)=>[a+d*cos(angle)-h*sin(angle),b+d*sin(angle)+h*cos(angle)];
      link(x-8,y-6,...pole(-12,0),9);link(x+9,y-8,...pole(14,0),9);
      line(K,...pole(-42,0),...pole(41,0),7);line(guard?bambooLight:C,...pole(-41,0),...pole(40,0),4);
      for(let i=-3;i<=3;i++)line(G,...pole(i*12,-2),...pole(i*12,2),2);
      if(!guard)for(const h of [-1,1])feather(...pole(24,0),...pole(41,h*16),6,R,lit,F);
      feather(...pole(30,0),...pole(55,0),8,T,wind?H:lit,F);pin(...pole(30,0),5);
      if(guard)for(let i=-2;i<=2;i++){
        const a=x+13+i*4,b=y+abs(i)*3;
        box(K,a-3,b-20,7,41);box(jade,a-2,b-19,5,39);box(bambooLight,a-1,b-17,2,32);
        for(const h of [-1,1])box(Y,a-2,b+h*10,4,2);
      }
    }
  }
  const actors={crow,puppet,fish,opera,apsara:spirit,umbrella:spirit,tide,archer:hill,reed:hill,bamboo:hill,shark:hill};
  function paint(g,m,t){
    if(!sheet){
      sheet=document.createElement('canvas');sheet.width=sheet.height=size;
      ctx=sheet.getContext('2d');img=ctx.createImageData(size,size);
      bits=new Uint32Array(img.data.buffer);
    }
    bits.fill(0);
    const u=clip(m.age/m.duration,0,1);
    actors[m.kind](m,t,u);
    // Half-mix lacquer with warm light. Preserve the outline and mask pattern.
    if(m.flash>.082)for(let i=0;i<bits.length;i++){
      const c=bits[i];if(!c||c===K)continue;
      bits[i]=0xff58747f+((c&0xfefefe)>>>1);
    }
    ctx.putImageData(img,0,0);
    g.drawImage(sheet,-mid,-mid);
  }

  const height={crow:68,puppet:32,fish:39,opera:32,apsara:65,umbrella:45,tide:36,archer:35,reed:42,bamboo:35,shark:45};
  const palette={crow:'#60eed9',puppet:'#ff8751',fish:'#ffdb68',opera:'#ff8055',apsara:'#ffd765',umbrella:'#ff91c2',tide:'#50eeff',archer:'#88d9ff',reed:'#ff9de7',bamboo:'#ccff76',shark:'#ff9666'};
  const schools={
    opera:{hp:104,chief:258,range:148,name:'变脸刀客',title:'双相刀王'},
    apsara:{hp:94,chief:236,range:198,name:'飞天影',title:'飞天乐伎'},
    umbrella:{hp:98,chief:244,range:222,name:'纸伞灵',title:'回风伞姬'},
    archer:{hp:91,chief:221,range:273,name:'雪关弓手',title:'鸣镝将'},
    reed:{hp:102,chief:235,range:229,name:'银铃影',title:'回声笙王'},
    bamboo:{hp:129,chief:287,range:164,name:'竹甲卫',title:'千篾将'},
    shark:{hp:116,chief:254,range:186,name:'鲛灯使',title:'踏浪鲛将'},
    tide:{hp:142,chief:316,range:162,name:'锚卫',title:'镇潮铁将'}
  };
  const difficulty=r=>r.j.role?.difficulty??0;
  function setRank(m,d){
    if(m.rank===d)return;
    m.rank=d;
    if(d!==2){m.defiant=false;m.still=0;}
    const factor=m.id==='quill'?1:m.elite?[1,1.18,1.43][d]:[1,1.1,1.28][d];
    const cap=round(m.baseHP*factor);
    m.hp=m.dead?0:max(1,round(m.hp*cap/m.max));m.max=cap;
  }
  const begin=(m,state,duration=1)=>{
    m.state=state;m.age=0;m.duration=duration;m.hit=false;
    m.start=m.x;m.from=m.y;
  };
  const blocked=(r,m,p)=>(r.tiles||[]).some(b=>(b.kind==='wall'||b.kind==='gate')&&b.h>0&&!b.gone&&
    b.y<m.ground-21&&b.y+b.h>m.ground-68&&b.x<max(p.x,m.x)&&b.x+b.w>min(p.x,m.x));
  const groundHeight=(m,t)=>m.ground-height[m.kind]+(m.kind==='crow'||m.kind==='apsara'?7*sin(t*4):m.kind==='fish'||m.kind==='umbrella'||m.kind==='shark'||m.kind==='reed'?5*sin(t*5):0);
  // Brass is solid until the guard is broken. The open interval also covers the landing.
  const airborne=m=>m.state==='air'||m.state==='drop';
  const guarded=m=>(m.elite||m.kind==='bamboo'&&m.rank>0)&&!m.dead&&!m.defiant&&!m.armor&&!airborne(m)&&m.state!=='down'&&!m.exposed;
  function moveReach(p,move,x,y,add,launched=false){
    const dx=abs(x-p.x),dy=y-(p.y-40),front=(x-p.x)*p.face;
    if(move==='skill')return hypot(dx,dy)<200+add;
    if(move==='slam')return dx<110+add&&dy>=(launched?-216:-155)&&dy<58;
    if(move==='rise')return dx<=95+add&&front>=-24&&dy>=-118&&dy<62;
    if(move==='air')return dx<=95+add&&front>=-30&&abs(dy)<(launched?113:81);
    if(move==='rush')return dx<=125+add&&front>=-53&&abs(dy)<74;
    return dx<=86+add&&front>=-18&&abs(dy)<74;
  }
  return class InkFlock {
    constructor(r,spawns){
      this.r=r;this.shots=[];this.fx=[];this.lastTarget=null;this.guarded=false;
      this.list=spawns.map((o,i)=>{
        const school=schools[o.kind];
        const hp=o.hp??(o.elite?(school?.chief??156):(school?.hp??(o.kind==='crow'?55:o.kind==='puppet'?96:72)));
        const m={...o,patrolLeft:o.left,patrolRight:o.right,school,baseHP:hp,turn:0,pressure:0,lock:0,exposed:0,out:0,ground:o.y,y:o.y-height[o.kind],home:o.x,hp,max:hp,face:Math.sign(r.j.p.x-o.x)||-1,dead:false,
          state:'idle',duration:1,age:0,cool:.42,phase:i*2.35,stride:0,pace:0,flash:0,second:false,
          pivot:r.j.p.x,still:0,retreat:0,markCD:0,launchCD:0,evades:0,flank:0,seal:false,armor:0,shielded:!!o.elite,ring:0,vy:0,vx:0,juggles:0};
        setRank(m,difficulty(r));return m;
      });
    }
    aim(){
      const p=this.r.j.p,reach=this.r.j.role?.reach?.(p,false)||0;
      let best=null,score=Infinity;
      for(const m of this.list){
        const dx=abs(m.x-p.x),dy=abs(p.y-40-m.y);
        if(m.dead||dx>130+reach||dy>(airborne(m)?155:108)||blocked(this.r,m,p))continue;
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
      if(!m.blockHint){
        r.night?.flash?.(m.x,m.y-84,'挑空或绕背破盾','#fff0a3');
        m.blockHint=true;
      }
      r.j.burst(m.x+27*m.face,m.y-5,'#ffe28a',6);
      sound.play('switch');
      // A repeated jab draws an early, telegraphed response instead of permanent hit stun.
      if(m.state==='idle')m.cool=min(.1,m.cool);
    }
    damage(m,n,face,move='return',source){
      if(m.dead)return;
      setRank(m,difficulty(this.r));
      const {r}=this,j=r.j,p=j.p,air=airborne(m),smash=move==='slam';
      const heavy=smash||move==='rush'||move==='rise'||n>=27;
      const light=move==='light'||move==='assist';
      const behind=m.face===face&&(p.x-m.x)*m.face< -12&&!air&&move!=='assist';
      const riposte=move==='return'||(r.night?.counter||0)>0;
      const committed=m.state==='strike'||m.state==='warn';
      const punish=riposte||behind&&(!committed||abs(p.x-m.targetX)>28||m.rank<2)&&(committed||guarded(m));
      const veteran=m.school&&m.rank>0;
      if(punish){
        if(!m.exposed)r.night?.flash?.(m.x,m.y-62,riposte?'还击 · 破势':'背袭 · 破势','#92ffea');
        m.defiant=m.seal=false;m.exposed=max(m.exposed,.68);m.armor=max(m.armor,1.18);
        m.shielded=false;m.pressure=m.still=0;m.pivot=p.x;
      }
      // Only a real cut, not a remote skill tagged as a rush, can pierce a raised guard.
      const buckler=veteran&&guarded(m)&&!behind&&!riposte;
      const deflect=buckler&&(source&&source!=='rise'&&source!=='floor'||m.rank===2&&move==='skill'&&m.still>.65);
      if(deflect&&!m.ring)this.block(m);
      if(!deflect&&guarded(m)){
        this.spray(m,'shield');m.armor=1.84;m.shielded=false;
        r.ripple(m.x+m.face*18,m.y,'#ffdf74',61);
        r.night?.flash?.(m.x,m.y-50,'破防','#ffeb98');
        sound.play('heavy');
      }
      const avoid=veteran&&m.state==='evade'&&!riposte&&!behind;
      const braced=veteran&&!air&&committed&&!m.exposed&&
        (m.state==='strike'||m.age>m.duration*.48||m.elite&&(light||source||move==='skill'));
      // One clean launcher starts an aerial string. Repeating the launcher while
      // the victim is still bouncing cannot reset its airtime indefinitely.
      const stagger=m.elite&&m.rank===2&&move==='rise'&&m.launchCD>0;
      const stand=m.elite&&m.rank===2&&committed&&m.still>.82&&m.state==='strike'&&abs(m.x-p.x)<95;
      const resist=!punish&&(stand||stagger||m.defiant||avoid||deflect||braced&&(light||source||move==='skill'||m.rank===2&&move!=='rise'));
      if(m.exposed)n=round(n*(punish?1.45:1.22));
      else if(resist)n=max(1,n-64,round(n*(stagger||m.defiant||avoid?.16:deflect?.24:.54)));
      if(!m.lock)m.pressure=0;
      m.lock=1.06;
      if(!air&&!resist&&!punish)m.pressure+=heavy?1.5:1;
      m.hp=max(0,m.hp-n);m.flash=.107;
      if(!resist){m.face=-face;m.second=false;m.seal=false;}
      if(r.impact)r.impact.hit(m.x-13*face,m.y,n,face,move,!m.hp);
      else{
        j.shake=max(j.shake,m.hp?smash?5.8:heavy?4:2:5);
        r.freeze=max(r.freeze,!m.hp||smash?.051:heavy?.033:.021);
        j.burst(m.x-13*face,m.y,palette[m.kind],heavy?11:6);
      }
      j.effect('number',m.x+face*(m.elite?41:34),m.y-(m.school?51:38),.49,{damage:n});
      sound.play(m.hp&&!heavy?'hit':'heavy');
      if(!m.hp){
        m.dead=true;begin(m,'gone',.48);
        if(smash)this.spray(m,'floor');
        r.ripple(m.x,m.y,palette[m.kind],58);r.inkWin(m.id,m.x,m.y);
      }else if(resist){
        // A dull impact still deals chip damage, but cannot charge another art.
        return m.defiant||avoid||stand||stagger||deflect?'guarded':'hit';
      }
      else if(veteran&&!air&&!m.exposed&&!m.retreat&&!punish&&m.pressure>=(m.rank===2?3.5:5)){
        this.reposition(m,p,true);
      }else if(move==='rise'){
        m.launchCD=1.24;begin(m,'air',.98);m.vy=-457;m.vx=face*42;m.juggles=0;
        this.spray(m,'floor');
      }else if(smash){
        begin(m,'drop',.23);m.vy=1020;m.vx=face*148;
      }else if(air||move==='air'){
        // Pet assists and a perfect-dodge bonus preserve the original launch or slam.
        if(move!=='assist'&&move!=='return'){
          begin(m,'air',.8);
          if(move==='air'&&m.juggles<(m.elite&&m.rank===2?2:3)){
            m.juggles++;m.vy=-60;m.vx=face*26;
          }else{
            m.vy=max(m.vy,75);m.vx=face*110;
          }
        }
      }else{
        const knock=(move==='rush'?35:heavy?24:move==='assist'?0:5)*(m.elite?.8:1);
        begin(m,'hurt',heavy?.29:.19);m.cool=.46;
        m.dest=clip(m.x+face*knock,m.left,m.right);m.heavy=heavy;
      }
    }
    hit(p,skill){
      this.lastTarget=null;this.guarded=false;
      const assist=p!==this.r.j.p&&!p.move;
      const move=skill?'skill':p.move||(assist?'assist':'light');
      const role=p===this.r.j.p?this.r.j.role:null,extra=role?.reach?.(p,skill)||0;
      let ok=false;
      for(const b of this.shots)if(!b.back&&!b.expired&&moveReach(p,move,b.x,b.y,extra)&&!blocked(this.r,b.owner,p)){
        if(b.chord)continue;
        if(b.surf){
          if(move==='slam'||skill){b.expired=true;ok=true;this.r.ripple(b.x,b.y,'#89ffef',38);}
          continue;
        }
        b.back=true;b.age=0;ok=true;
        this.r.ripple(b.x,b.y,'#fff2b2',28);sound.play('switch');
      }
      let closest=Infinity,guard=null;
      for(const m of this.list)if(!m.dead&&moveReach(p,move,m.x,m.y,extra,airborne(m))&&!blocked(this.r,m,p)){
        const face=Math.sign(m.x-p.x)||p.face;
        if(guarded(m)&&!this.r.night?.counter&&(assist||move==='light'&&face!==m.face)){
          if(!assist)this.block(m);
          guard=m;continue;
        }
        const damage=move==='rise'?22:move==='slam'?(airborne(m)?47:33):move==='rush'?31:
          move==='air'?18:move==='skill'?44:[15,19,27][p.seq]||15;
        const result=this.damage(m,max(1,round(damage*(role?.power?.(p,skill)??1))),face,move);
        if(result==='guarded'){guard=m;continue;}
        const dx=abs(m.x-p.x);
        if(dx<closest){this.lastTarget=m;closest=dx;}
        ok=true;
      }
      if(!ok&&guard){this.guarded=true;this.lastTarget=guard;return true;}
      return ok;
    }
    // Take turns at the front. The second fighter can move to a flank while the
    // first winds up, but never cues a second strike in the same reaction window.
    partner(m){
      return this.list.find(o=>o!==m&&o.school&&!o.dead&&abs(o.ground-m.ground)<31&&abs(o.x-m.x)<385&&
        (o.state==='warn'||o.state==='strike'&&o.age<.25||o.state==='evade'&&o.force));
    }
    reposition(m,p,force=false){
      const dir=Math.sign(p.x-m.x)||m.face;
      const far=['archer','umbrella','reed','apsara'].includes(m.kind);
      const reach=far?191:m.kind==='tide'?106:96;
      const back=clip(p.x-dir*reach,m.left,m.right),cross=clip(p.x+dir*reach,m.left,m.right);
      const flank=(cross-p.x)*dir>48&&abs(cross-m.x)<245;
      const swap=flank&&(!far||abs(back-m.x)<49||m.evades%2===1);
      const goal=swap?cross:back;
      m.pressure=m.lock=0;m.retreat=m.rank===2?1.7:2.35;
      m.force=force;m.face=dir;m.evades++;
      if(abs(goal-m.x)<27){
        if(!this.partner(m))this.prepare(m,p);
        return;
      }
      m.dest=goal;m.flip=swap;m.armor=0;
      begin(m,'evade',swap?.45:.31);
      if(swap)sound.play('dash');
    }
    recover(m){
      const elite=m.elite,rank=m.rank;
      const clean=m.seal&&m.connected||m.still>1.3;
      m.seal=m.defiant=false;m.exposed=(elite?.91:.56)*(rank===2?.86:1);
      if(clean&&rank===2){
        m.exposed=.22;m.retreat=0;
      }
      m.armor=max(m.armor,m.exposed+.12);m.shielded=false;
      m.cool=rank===2?.75:rank?1.07:1.4;
      begin(m,'idle');
    }
    prepare(m,p,follow=false){
      const rank=m.rank,u=m.turn,dx=p.x-m.x,dir=Math.sign(dx)||m.face;
      m.face=dir;m.follow=follow;m.pressure=0;m.targetX=p.x;m.connected=false;
      const urgent=m.elite&&m.hp<m.max*.48;
      let time=.77;
      m.dest=clip(p.x,m.left,m.right);
      // A planted opponent invites a gong strike at the last position. The
      // seal never tracks and can be interrupted from the back or parried.
      m.seal=!follow&&m.rank>0&&m.elite&&!m.markCD&&m.still>=(rank===2?1.15:2.5);
      if(m.seal){
        m.dest=p.x;m.markCD=rank===2?2.96:3.5;m.still=0;m.defiant=true;
        m.retireTo=clip(m.x-m.face*(rank===2?91:52),m.left,m.right);
        time=rank===2?1.07:1.21;
      }else if(m.kind==='opera'){
        m.blue=follow||u%2===1;
        m.dest=clip(p.x+dir*(m.blue?28:-9),m.left,m.right);
        time=follow?.55:m.blue?.69:.79;
      }else if(m.kind==='apsara'){
        m.dest=clip(p.x+m.face*clip((p.vx||0)*.16*m.face,-31,31),m.left,m.right);
        time=follow?.65:.87;
      }else if(m.kind==='umbrella'){
        m.dest=p.x+dir*48;time=follow?.52:.77;
      }else if(m.kind==='archer'||m.kind==='reed'){
        m.dest=m.x+dir*(m.kind==='archer'?322:251);
        time=follow?.63:m.kind==='archer'?.82:.96;
      }else if(m.kind==='bamboo'){
        m.dest=clip(m.x+dir*min(follow?100:122,max(0,abs(dx)-48)),m.left,m.right);
        time=follow?.57:.92;
      }else if(m.kind==='shark'){
        m.dest=clip(p.x+dir*(follow?0:35),m.left,m.right);
        time=follow?.66:.82;
      }else if(m.kind==='tide'){
        m.dest=clip(m.x+dir*min(62,max(0,abs(dx)-49)),m.left,m.right);
        time=follow?.68:.93;
      }
      if(!follow)m.turn++;
      if(rank===2&&m.elite&&m.still>1.45)m.defiant=true;
      // Attack destination is locked before the cue. Changing rank affects only the next cue.
      begin(m,'warn',max(.38,time*[1.18,1,.86][rank]-(urgent?.06:0)));
      m.lock=0;
      sound.play('warn');
    }
    schoolStep(m,p,near,u,dt,base){
      const r=this.r,d=abs(p.x-m.x),rank=m.rank,kind=m.kind,elite=m.elite;
      const fast=rank===2,low=elite&&m.hp<m.max*.48,combo=fast||low||elite&&rank===1;
      if(m.state==='evade'){
        const e=.5-.5*cos(u*PI);
        m.x=m.start+(m.dest-m.start)*e;
        m.y=m.from+(base-m.from)*e-sin(PI*u)*(m.flip?71:21);
        if(u===1){
          m.face=Math.sign(p.x-m.x)||m.face;
          if(near&&!this.partner(m)&&p.y>m.ground-96)this.prepare(m,p);
          else{begin(m,'idle');m.cool=.15;}
        }
      }else if(m.state==='warn'){
        if(m.seal){
          const slide=min(1,u*2.4);
          m.x=m.start+(m.retireTo-m.start)*sin(slide*PI*.5);
          m.y=base-6*sin(PI*u)-22*sin(PI*slide);
          if(u===1)begin(m,'strike',.39);
          return;
        }
        if(kind==='apsara')m.y=base-u*49;
        if(kind==='umbrella'||kind==='reed')m.y=base-u*10;
        if(kind==='shark')m.y=base+u*23;
        if(u===1){
          begin(m,'strike',({opera:.34,apsara:.54,umbrella:.52,tide:.59,archer:.42,reed:.65,bamboo:.47,shark:.57})[kind]*(fast?.88:1));
          if(near)sound.play(kind==='tide'?'heavy':'dash');
        }
      }else if(m.state==='strike'){
        const q=sin(min(1,u*1.6)*PI*.5);
        if(m.seal){
          if(!m.hit){
            m.hit=true;r.ripple(m.dest,m.ground-8,'#ff7046',76);
            r.j.burst(m.dest,m.ground-4,'#ffc470',17);sound.play('heavy');
            if(abs(m.dest-p.x)<74&&abs(p.y-m.ground)<75&&!blocked(r,m,p)){
              m.connected=r.hurt(21,m.dest,m.ground-17);
            }
          }
          if(u===1)this.recover(m);
          return;
        }
        if(kind==='opera'){
          m.x=m.start+(m.dest-m.start)*q;
          const dx=(p.x-m.x)*m.face,reach=m.blue?65:76;
          if(!m.hit&&u>.14&&u<.82&&dx>=(m.blue?-45:-12)&&dx<reach&&abs(p.y-m.ground)<(m.blue?45:71)&&!blocked(r,m,p)){
            r.hurt(m.blue?15:13,m.x,m.y);m.hit=true;
          }
        }else if(kind==='apsara'){
          const h=min(1,u*1.63),fall=h*h;
          m.x=m.start+(m.dest-m.start)*q;
          m.y=m.from+(m.ground-27-m.from)*fall;
          if(!m.hit&&u>=.54){
            m.hit=true;r.ripple(m.x,m.ground-10,'#ffc85c',56);
            if(abs(p.x-m.x)<=52&&abs(p.y-m.ground)<55&&!blocked(r,m,p))r.hurt(17,m.x,m.ground-20);
          }
        }else if(kind==='archer'||kind==='reed'){
          const arrow=kind==='archer';
          if(!m.hit&&u>.13&&near){
            m.hit=true;
            const vx=m.face*(arrow?(fast?434:362):(fast?320:264));
            this.shots.push({x:m.x+24*m.face,y:m.ground-(arrow?43:26),age:0,owner:m,
              back:false,arrow,chord:!arrow,vx,vy:0});
            sound.play(arrow?'dash':'bell');
          }
          if(arrow){
            m.x=clip(m.start-m.face*47*q,m.left,m.right);
            m.y=base-20*sin(PI*u);
          }else m.y=base-12*sin(PI*u);
        }else if(kind==='bamboo'){
          m.x=m.start+(m.dest-m.start)*q;
          const forward=(p.x-m.x)*m.face;
          if(!m.hit&&u>.23&&u<.69&&forward>=-6&&forward<86&&abs(p.y-m.ground)<56&&!blocked(r,m,p)){
            m.hit=true;r.hurt(m.follow?14:19,m.x+31*m.face,m.y);
          }
        }else if(kind==='shark'){
          const arc=min(1,u*1.36);
          m.x=m.start+(m.dest-m.start)*q;
          m.y=m.from+(base-m.from)*arc-sin(PI*arc)*90;
          if(!m.hit&&arc===1){
            m.hit=true;this.spray(m,'floor');r.ripple(m.x,m.ground-4,'#65ffff',59);
            if(abs(p.x-m.dest)<55&&abs(p.y-m.ground)<69&&!blocked(r,m,p))r.hurt(18,m.x,m.y);
            sound.play('splash');
          }
        }else if(kind==='umbrella'){
          m.y=base-sin(u*PI)*31;
          if(!m.hit&&u>=.17&&near){
            const len=clip(abs(m.dest-m.x),105,262);
            const x=m.x+m.face*18,y=m.ground-38;
            this.shots.push({x,y,from:x,owner:m,age:0,back:false,vx:m.face*len*2,vy:0,
              parasol:true,range:m.face*len,flight:fast?.94:1.2});
            m.out++;
            m.hit=true;sound.play('weave');
          }
        }else{
          m.x=m.start+(m.dest-m.start)*q;
          if(!m.hit&&u>=.46){
            m.hit=true;r.j.shake=max(r.j.shake,5);r.ripple(m.x,m.ground,'#50faee',74);
            this.spray(m,'floor');sound.play('heavy');
            for(const face of [-1,1])this.shots.push({x:m.x,y:m.ground-14,owner:m,age:0,back:false,
              vx:face*(fast?376:310),vy:0,surf:true,range:elite?216:162});
          }
        }
        if(u===1){
          m.defiant=false;
          if(!m.follow&&near&&d<max(207,m.school.range)&& (kind==='opera'&&(!m.blue||combo)||combo&&(kind!=='umbrella'||fast))&&!this.partner(m))this.prepare(m,p,true);
          else this.recover(m);
        }
      }else{
        const side=Math.sign(p.x-m.x)||m.face;
        const range=m.school.range;
        const mate=near&&this.partner(m);
        const back=kind==='umbrella'||kind==='archer'||kind==='reed';
        const sweet=mate?163:back?171:kind==='apsara'?113:56;
        const goal=near?clip(p.x-side*sweet,m.left,m.right):clip(m.home+sin(r.tick*1.1+m.phase)*35,m.left,m.right);
        if(!m.exposed)m.face=near?side:abs(goal-m.x)>1?Math.sign(goal-m.x):m.face;
        m.y=stepTo(m.y,base,dt*180);
        if(m.exposed)return;
        const same=mate&&(mate.x-p.x)*(m.x-p.x)>0;
        if(near&&rank&&!m.retreat&&d<118&&(same||back&&d<70||!mate&&m.turn&&m.turn%2===1)){
          this.reposition(m,p);return;
        }
        if(!near||abs(d-sweet)>9)m.x=stepTo(m.x,goal,dt*(near?(fast?166:rank?135:107):29));
        if(near&&!mate&&d<range&&!m.cool&&p.y>m.ground-93)this.prepare(m,p);
      }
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
        setRank(m,difficulty(r));
        m.age+=dt;m.flash=max(0,m.flash-dt);m.cool=max(0,m.cool-dt);
        if(m.dead)continue;
        // The temporary boards in a challenge are walkable for both sides.
        // Restore the street patrol when somebody leaves the ring.
        const duel=r.j.role?.duel;
        if(duel?.alive?.includes(m.id)){
          m.left=duel.x-406;m.right=duel.x+406;m.arena=true;
        }else if(m.arena){
          m.arena=false;m.left=m.patrolLeft;m.right=m.patrolRight;
          m.x=clip(m.x,m.left,m.right);m.defiant=m.seal=false;
          begin(m,'idle');
        }
        m.armor=max(0,m.armor-dt);m.ring=max(0,m.ring-dt);
        m.lock=max(0,m.lock-dt);m.exposed=max(0,m.exposed-dt);
        m.shielded=guarded(m);
        m.launchCD=max(0,m.launchCD-dt);m.retreat=max(0,m.retreat-dt);m.markCD=max(0,m.markCD-dt);
        if(m.school&&m.rank&&m.elite){
          if(abs(p.x-m.pivot)>70||abs(p.y-m.ground)>97||abs(p.x-m.x)>355||r.night?.counter>0){
            m.still=0;m.pivot=p.x;
          }else m.still+=dt;
        }
        if(airborne(m)){this.juggle(m,dt);continue;}
        const t=r.tick+m.phase,u=min(1,m.age/m.duration),base=groundHeight(m,t);
        const distance=abs(p.x-m.x),dy=p.y-m.ground;
        if(!m.arena&&distance>740&&m.state==='idle')continue;
        const near=(m.arena||distance<(m.school?(m.rank?345:260):220))&&dy<55&&dy>-117&&p.x>=m.left-84&&p.x<=m.right+84&&!blocked(r,m,p);
        if(m.school&&m.state==='warn'&&!near&&abs(dy)>210){m.defiant=false;begin(m,'idle');m.cool=.36;}
        const old=m.x;
        // The master counter begins after a launch has landed. It can still take damage,
        // but only timed defense or a returned projectile interrupts the first exchange.
        const rally=!m.rallied&&m.hp*2<=m.max;
        const rooted=m.still>1.32&&!m.markCD&&m.turn>0&&distance<322;
        if(m.rank===2&&m.school&&m.elite&&(rally&&distance<245||rooted)&&near&&!m.exposed&&!this.partner(m)&&m.state!=='warn'&&m.state!=='strike'&&m.state!=='evade'){
          if(rally)m.rallied=true;
          m.defiant=true;m.shielded=false;m.exposed=0;m.armor=0;m.y=base;
          this.prepare(m,p);m.duration=max(.78,m.duration);
          r.ripple(m.x,m.y,'#ffae45',67);
          r.night?.flash?.(m.x,m.y-48,m.seal?'锣印 · 离圈':'金身 · 架招反击','#fff297');
        }
        if(m.state==='down'){
          m.y=base+sin(PI*u)*8;
          if(u===1)begin(m,'idle');
        }else if(m.state==='hurt'){
          m.x=clip(m.start+(m.dest-m.start)*(1-(1-u)**3)-m.face*6*sin(min(u*1.2,1)*PI),m.left,m.right);
          m.y=m.from+(base-m.from)*u-sin(u*PI)*(m.heavy?14:5);
          if(u===1)begin(m,'idle');
        }else if(m.school)this.schoolStep(m,p,near,u,dt,base);
        else if(m.state==='warn'){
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
              begin(m,'idle');m.cool=(m.kind==='fish'?1.35:1.08)*(m.id==='quill'?1:[1,.91,.74][m.rank]);m.second=false;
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
            begin(m,'warn',(k==='fish'?.76:.63)*(m.id==='quill'?1:[1,.94,.82][m.rank]));
            m.dest=k==='fish'?p.x:k==='crow'?clip(p.x+dir*22,m.left,m.right):clip(m.x+dir*18,m.left,m.right);
            sound.play('warn');
          }
        }
        m.stride+=abs(m.x-old)*.165;m.pace=stepTo(m.pace,min(1,abs(m.x-old)/dt/35),dt*8);
      }
      for(const b of this.shots){
        const m=b.owner;b.age+=dt;
        if(b.expired||m.dead||b.age>1.32){b.expired=true;continue;}
        if(b.back){
          const d=hypot(m.x-b.x,m.y-b.y)||1;
          b.vx=(m.x-b.x)/d*380;b.vy=(m.y-b.y)/d*380;
          if(d<=27){
            this.damage(m,b.parasol?62:b.arrow?53:44,Math.sign(m.x-b.x)||-m.face);
            b.expired=true;
          }
        }else if(b.arrow||b.chord){
          const arrow=b.arrow;
          if(b.age*abs(b.vx)>(arrow?298:227)){b.expired=true;continue;}
          if(abs(p.x-b.x)<(arrow?20:27)&&abs(p.y-m.ground)<(arrow?68:49)&&!blocked(r,m,p)){
            r.hurt(arrow?13:16,b.x,b.y);b.expired=true;
          }
        }else if(b.surf){
          if(b.age*abs(b.vx)>b.range||b.x<m.left-70||b.x>m.right+70)b.expired=true;
          if(!b.expired&&abs(p.x-b.x)<26&&abs(p.y-m.ground)<38&&!blocked(r,m,p)){
            r.hurt(18,b.x,b.y);b.expired=true;
          }
        }else if(b.parasol){
          const q=min(1,b.age/b.flight);
          b.x=b.from+b.range*sin(q*PI);b.y=m.ground-38-12*sin(q*PI*2);
          if(!b.touched&&abs(p.x-b.x)<25&&abs(p.y-34-b.y)<33&&!blocked(r,m,p)){
            r.hurt(14,b.x,b.y);b.touched=true;
          }
          if(q===1||blocked(r,m,b))b.expired=true;
          continue;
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
      this.shots=this.shots.filter(b=>{if(b.expired&&b.parasol)b.owner.out=max(0,b.owner.out-1);return !b.expired;});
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
          const w=m.kind==='puppet'||m.kind==='opera'?19:m.kind==='tide'?26:10;
          rect(m.x-w,m.ground-1,w*2,3,'#10082c99');
        }
        if(m.state==='warn'){
          let a=m.x,b=m.dest;
          if(m.kind==='fish'){a=b-20;b+=20;}
          if(m.kind==='apsara'){a=b-52;b+=52;}
          if(m.kind==='shark'){a=b-55;b+=55;}
          if(m.kind==='bamboo')b+=m.face*86;
          if(m.kind==='opera'){a-=m.face*(m.blue?45:12);b+=m.face*(m.blue?65:76);}
          if(m.kind==='tide'){
            const radius=m.elite?216:162;
            a=max(m.left-70,b-radius);b=min(m.right+70,b+radius);
          }
          if(m.kind==='puppet')b+=m.face*64;
          if(m.seal){a=m.dest-74;b=m.dest+74;}
          const left=min(a,b),length=max(abs(a-b),12);
          rect(left,m.ground-6,length,6,'#e2334f88');
          if(m.seal){
            for(let k=0;k<36;k++){
              const angle=k*PI/18+t*2;
              rect(m.dest+cos(angle)*74-2,m.ground-7+sin(angle)*10,4,3,k%3?'#ff9946':'#ffffd2');
              rect(m.dest+cos(angle)*(1-u)*61,m.ground-10-(1-u)*54+sin(angle)*8,3,3,'#ffea84');
            }
          }
          if(m.school){
            for(const h of [left,left+length]){
              rect(h-2,m.ground-22,5,20,'#2d0d24');
              rect(h-1,m.ground-20,3,18,'#ff7242');
              rect(h-2,m.ground-23,5,4,'#ffea88');
            }
            rect(left,m.ground-9,length,3,'#580d23');
            rect(left,m.ground-9,length*u,2,'#ff6937');
          }
          rect(left,m.ground-3,length,2,'#ff6d53');
          rect(a>b?left+length*(1-u):left,m.ground-3,u*length,2,'#fff593');
          const c=u>.75?'#fff9d1':'#ffbb52';
          const wx=m.x+(m.school?43:34)*m.face,wy=m.y-58;
          rect(wx-4,wy,9,17,'#290a23');rect(wx-1,wy+2,3,9,c);rect(wx-1,wy+13,3,2,c);
        }
        if(m.hp&&(m.hp<m.max||m.elite||m.school&&m.state==='warn')){
          const w=m.elite?26:18,h=m.y-(m.school?(m.kind==='opera'?83:m.kind==='tide'&&m.state==='warn'?81:66):m.elite?62:41);
          if(m.school&&(m.elite||m.state==='warn'||m.exposed)){
            const warning=({opera:m.blue?'蓝 · 回斩':'赤 · 前斩',apsara:'坠击 · 离圈',umbrella:'回伞 · 击回',tide:'震地 · 跳起',archer:'鸣镝 · 击回',reed:'笙波 · 跳过',bamboo:'穿刺 · 绕背',shark:'踏浪 · 离圈'})[m.kind];
            const label=m.seal?'锣印 · 离圈':m.defiant?'金身 · '+(m.state==='warn'?warning.split(' · ')[1]:'架招'):m.state==='warn'?warning:m.exposed?'破绽 · 追击':m.elite?m.school.title:m.school.name;
            g.font='bold 11px "KaiTi","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='bottom';
            g.lineWidth=3;g.strokeStyle='#140b23';g.strokeText(label,round(m.x),round(h-3));
            g.fillStyle=m.state==='warn'?'#ffe292':m.exposed?'#6effff':'#ffedcb';
            g.fillText(label,round(m.x),round(h-3));
          }
          rect(m.x-w,h,2*w,5,'#0f0b1b');rect(m.x-w+1,h+1,(2*w-2)*m.hp/m.max,3,'#eb4053');
          rect(m.x-w+1,h+1,(2*w-2)*m.hp/m.max,1,'#ffbf83');
          if(m.state==='warn'&&m.school){
            rect(m.x-w-1,h+10,w*2+2,4,'#260c1a');rect(m.x-w,h+11,2*w*u,2,u>.72?'#fffcbd':'#ff7733');
          }
          if(m.elite||m.kind==='bamboo'&&m.rank){
            rect(m.x-w,h+5,2*w,4,'#0f0b1b');
            rect(m.x-w+1,h+5,(2*w-2)*(m.armor?m.armor/1.84:1),2,m.armor?'#78fef1':'#ffc73d');
          }
        }
        g.translate(round(m.x),round(m.y));g.scale(m.face,1);
        if(m.state==='strike'&&(m.kind==='puppet'||m.kind==='opera')){
          for(let i=0;i<36;i++){
            const a=(m.second?-1:1)*(u*2.8-1.28-i*.028),w=66-i*.42;
            rect(cos(a)*w,sin(a)*w*.73,3,3,i<12?'#fff9cb':m.blue?'#5ffffd':'#ff773e');
          }
        }
        if(m.state==='evade'){
          for(let i=0;i<6;i++){
            const x=(m.start-m.x)*.16-i*3;
            rect(x,-21+i*8,(m.start>m.dest?1:-1)*(12+i*4),2,i%2?'#85fff599':'#ffd58099');
          }
          g.rotate((m.flip?.55:-.45)*sin(u*PI));
        }else if(airborne(m)){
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
        if(m.defiant&&!m.dead){
          for(let k=0;k<12;k++){
            const a=t*4+PI*k/6;
            rect(cos(a)*39-2,sin(a)*33-4,4,8,k%2?'#ff9132':'#fff98a');
          }
        }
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
        if(b.chord){
          const dir=Math.sign(b.vx);
          for(let j=0;j<3;j++)for(let i=-9;i<=9;i++){
            const c=i*.125,h=17+j*6,x=b.x+dir*(h*cos(c)-j*14),y=b.y+h*sin(c);
            rect(x-2,y-2,5,5,'#210c34');rect(x-1,y-1,3,3,j===1?'#fe8fc3':'#abf9ff');
          }
          rect(b.x-4,b.y-4,9,9,'#cf4378');rect(b.x-2,b.y-2,5,5,'#fffa9c');
          continue;
        }
        if(b.arrow){
          const d=Math.sign(b.vx),color=b.back?'#ffce53':'#9ceeff';
          rect(b.x-14,b.y-2,29,5,'#0e1133');rect(b.x-13,b.y-1,27,2,color);
          for(let i=-5;i<=5;i++){
            rect(b.x+d*(15-abs(i)),b.y+i,4,1,color);
            rect(b.x-d*(10+abs(i)),b.y+i,5,1,'#ff795b');
          }
          rect(b.x-d*25-8,b.y,16,1,color);continue;
        }
        if(b.surf){
          const d=Math.sign(b.vx),phase=t*21;
          for(let k=0;k<19;k++){
            const h=round(1+(15+5*sin(phase+k*.37))*sin(k*.17));
            rect(b.x-k*d*2,b.y+14-h,3,h,'#143263');rect(b.x-k*d*2,b.y+14-h,3,3,k%2?'#9dfef1':'#58dbda');
            if(k%4===1)rect(b.x-k*d*2,b.y+8-h,2,2,'#e7ffff');
          }
          continue;
        }
        if(b.parasol){
          g.save();g.translate(round(b.x),round(b.y));g.rotate(t*(b.back?-17:17));
          for(let k=0;k<8;k++){
            g.rotate(PI*.25);
            rect(-6,-18,13,17,'#210d2a');rect(-5,-17,11,16,b.back?'#226790':k%2?'#ec3d75':'#922b6e');
            rect(0,-15,1,14,'#fff5cc');rect(-6,-18,13,2,b.back?'#61ffff':'#ffce68');
          }
          rect(-4,-4,9,9,'#1d0b2a');rect(-2,-2,5,5,'#ffdf72');
          g.restore();continue;
        }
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
