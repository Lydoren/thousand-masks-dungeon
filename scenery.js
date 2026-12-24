'use strict';
// Fixed pixel grids. Only frames that have actually appeared enter the sprite cache.
window.drawProp = (() => {
  const {sin,cos,PI,round,max,min,floor} = Math, TAU=2*PI;
  const colors = s => s.split(' ').map(c=>'#'+c);
  const brass=colors('160f20 683423 ad5629 e38d34 ffbd44 ffe58c fff4c7'),
    wood=colors('100e20 32192a 63322d 97432b bd6834 e79845 ffcd6b'),
    tile=colors('0b0e22 171732 232c48 365375 5580a3 99c3cf d8f5eb'),
    red=colors('210e20 5b1730 8b1832 c52931 fa472e ff963b fff1b4'),
    blue=colors('111331 1c245e 2852a2 338ed1 91dbff cdf8ff ffffff'),
    jade=colors('081626 0c303c 125361 178278 2dcebc 7affee defffd'),
    fire=colors('260e29 79132b b8291c f95015 ff9420 ffdd39 fff9ca'),
    pink=colors('190e29 421039 782156 b53480 ec5895 ff92bc ffe7cd'),
    silk=colors('190d27 301441 492269 81349b b96cec e9a7ff fff4fe'),
    white=colors('101227 29243c 544354 866272 b7a2ac f7decf fffbea'),
    skin=colors('1e1320 612432 a74e38 d17751 ffaa68 ffd194 fff1cb');
  const ink=tile[0], cache=new Map(), sides=[-1,1];
  let g;
  function box(x,y,w,h,c) {
    if(w<=0||h<=0)return;
    g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));
  }
  function d(x,y,c,w=1,h=w){box(x,y,w,h,c)}
  function line(x,y,u,v,c,w=1){
    const n=max(1,round(max(Math.abs(u-x),Math.abs(v-y)))),s=(w-1)/2;
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(round(x-s+(u-x)*i/n),round(y-s+(v-y)*i/n),w,w);
  }
  function oval(x,y,w,h,c) {
    g.fillStyle=c;
    for(let i=-h;i<=h;i++){
      const r=round(w*Math.sqrt(1-(i/(h+.26))**2));
      g.fillRect(round(x)-r,round(y)+i,2*r+1,1);
    }
  }
  function diamond(x,y,r,p) {
    for(let i=-r;i<=r;i++){
      const w=r-Math.abs(i);
      box(x-w,y+i,w*2+1,1,p[1]);
      box(x-w+1,y+i,w*2-1,1,p[i<0?4:2]);
      box(x-w+1,y+i,w,1,p[i<0?6:3]);
    }
    d(x,y,p[6]);
  }
  function bar(x,y,w,h,p) {
    box(x,y,w,h,p[0]);box(x+1,y+1,w-2,h-2,p[2]);
    box(x+1,y+1,w-2,max(1,h-4),p[3]);
    box(x+1,y+1,w-2,1,p[5]);
    box(x+1,y+1,round(w*.26),1,p[6]);
    if(h>6)box(x+1,y+2,w-2,2,p[4]);
    if(w>12){
      d(x+2,y+2,p[1],1,h-4);d(x+w-4,y+2,p[4],1,h-4);
    }
  }
  function post(x,y,w,h,p) {
    box(x,y,w,h,p[0]);box(x+1,y+1,w-2,h-2,p[2]);
    box(x+2,y+1,w-4,h-2,p[3]);box(x+1,y+1,1,h-2,p[5]);
    box(x+2,y+4,1,h-8,p[4]);box(x+w-2,y+1,1,h-2,p[1]);
  }
  function glow(x,y,r,c,amount=.6) {
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
    g.globalAlpha=amount;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;
  }
  function ember(x,y,c,t,count=5,h=25) {
    for(let i=0;i<count;i++) {
      const v=(t/TAU+i*.37)%1;
      const a=x+sin(i*37+t)*8+sin(t*2+i)*4;
      d(a,y-h*v,c[i%2?4:5],1,v<.5?2:1);
    }
  }
  function lantern(x,y,on,t,p=red) {
    const a=x+round(sin(t)*.8);
    line(x,y-6,a,y+2,ink,2);
    if(on)glow(a,y+7,20,fire[4],.63+.1*sin(t*4));
    bar(a-4,y-1,9,3,brass);
    oval(a,y+7,6,7,ink);
    oval(a,y+7,5,6,on?p[3]:p[1]);
    oval(a,y+7,3,6,on?fire[4]:p[2]);
    if(on)d(a-1,y+2,fire[5],2,11);
    for(let j of sides) d(a+4*j,y+4,on?p[4]:p[3],1,7);
    bar(a-4,y+13,9,3,brass);
    d(a-1,y+16,p[3],3,6);d(a-1,y+16,p[5],1,5);
    d(a-1,y+17,brass[5],3,1);
    if(on)glow(a,y+7,9,fire[5],.45);
  }
  function lamp(stage,on,t) {
    post(-9,-64,5,59,wood);
    bar(-11,-10,9,5,brass);bar(-12,-6,12,6,tile);
    line(-6,-50,3,-62,ink,3);line(-6,-50,3,-62,brass[3]);
    bar(-12,-65,25,5,wood);diamond(-7,-66,3,brass);
    d(8,-66,brass[5],4,2);
    lantern(5,-55,on,t,stage===2?pink:red);
  }
  function chest(stage,on,t) {
    const p=[wood,blue,silk,red,jade][stage]||wood;
    if(on) {
      bar(-15,-24,31,12,brass);
      box(-12,-22,25,9,p[0]);box(-11,-21,23,7,p[1]);
    }
    else {
      bar(-16,-21,33,10,p);bar(-15,-23,31,5,p);
      d(-14,-19,p[4],29,2);
    }
    if(!on)for(const s of sides)post(s*10-2,-22,5,11,brass);
    bar(-16,-14,33,14,p);bar(-16,-15,33,4,brass);
    if(on) {
      box(-14,-16,29,5,ink);
      for(let i=-10;i<12;i+=3)diamond(i,-14+(i%3),2,brass);
      glow(0,-14,18,brass[5],.75);ember(1,-14,brass,t,5,17);
    }
    for(const s of sides) {
      post(s*10-2,-11,5,10,brass);d(s*10,-8,brass[6]);
      bar(s*12-4,-5,9,5,brass);
    }
    diamond(0,-10,5,brass);d(-1,-11,on?jade[3]:ink,3,2);d(0,-10,ink,1,4);
    if(!on) {
      const x=round(12*sin(t));
      d(x-2,-18,brass[6],5,1);d(x,-20,brass[6],1,5);
    }
  }
  function stepBase(w){
    bar(5-w,-10,2*w-9,6,tile);bar(-w,-5,2*w+1,5,tile);
    for(let k=-w+12;k<w-6;k+=15){d(k,-4,tile[1],1,3);d(k-7,-9,tile[1],1,3)}
  }
  function fox(x,y,p){
    for(const s of sides){
      line(x+s*10,y-10,x+s*7,y-1,ink,5);
      line(x+s*10,y-10,x+s*7,y-1,white[5],3);
      line(x+s*10,y-7,x+s*7,y-2,p[3]);
    }
    for(let i=-5;i<=7;i++){
      const w=i<0?8:9-i;
      box(x-w-1,y+i,2*w+3,1,ink);box(x-w,y+i,2*w+1,1,white[4]);
      box(x-w+1,y+i,2*w-1,1,white[i>3?5:6]);
    }
    for(const s of sides) {
      line(x+s*7,y-3,x+s*2,y+1,p[3],2);
      line(x+s*6,y-1,x+s*3,y+1,ink);
      d(x+s*4,y,p[5]);
      d(x+s*5,y+2,p[3],1,2);
    }
    diamond(x,y-4,2,p);d(x-1,y+4,ink,3,1);d(x,y+5,p[2]);
  }
  function gate(stage,on,t) {
    const p=[jade,fire,pink,brass,silk][stage]||jade;
    const support=stage===4?silk:stage===3?red:wood;
    const light=on?p:tile;
    stepBase(43);
    box(-29,-76,59,66,ink);
    for(let i=0;i<5;i++)box(-26+2*i,-71+2*i,53-i*4,60-i*2,light[1-i%2]);
    for(const s of sides) {
      post(22*s-2,-69,5,58,brass);
      post(28*s-5,-77,11,72,support);
      bar(s*28-7,-21,15,6,brass);bar(s*28-8,-16,17,10,tile);
      bar(s*28-7,-73,15,7,brass);
      for(let i=0;i<3;i++)diamond(s*28,-61+i*17,3,p);
      line(s*15,-69,s*25,-57,wood[0],6);
      line(s*15,-69,s*25,-57,brass[4],2);
    }
    if(on) {
      glow(0,-35,32,p[4],.52);
      for(let j=0;j<4;j++)for(let i=0;i<42;i++){
        const f=i/42, a=f*3+t*2+(PI/2)*j;
        const x=sin(a)*(20-f*16),y=cos(a)*(24-20*f);
        d(x,-37+y,p[f<.55?3:4],f<.68?1:2,2);
      }
      for(let i=0;i<12;i++) {
        const a=i*2.4+t;
        d(15*sin(a),-35+21*cos(a),p[5],1,i%3===0?3:1);
      }
      for(let i=0;i<3;i++)oval(0,-12-i,17-4*i,1,p[3+i]);
      for(let i=0;i<6;i++) {
        const y=-11-round(46*((t/PI+i*.19)%1));
        d(17*sin(i*43+t)+1,y,p[4],1,3);
      }
      diamond(0,-37,5,p);glow(0,-37,8,p[5]);
    } else {
      for(let i=-3;i<=3;i++)post(i*6-3,-66,7,56,wood);
      for(const j of [-53,-23])bar(-22,j,45,5,brass);
      line(-21,-52,21,-22,tile[0],5);line(-21,-52,21,-22,tile[4],2);
      line(21,-52,-21,-22,tile[0],5);line(21,-52,-21,-22,tile[4],2);
      diamond(0,-37,9,brass);gemLock(0,-38);
    }
    bar(-37,-81,75,10,support);bar(-40,-84,81,6,brass);
    for(let x=-36;x<36;x+=6)d(x,-75,brass[4],3,3);
    // Upturned, tiled eaves with gilded ridge ornaments.
    for(let i=-44;i<=44;i++){
      const a=Math.abs(i);
      const y=-102+round(21*(1-(1-min(a,30)/30)**2))-round(max(0,a-30)**2/18);
      const end=-79-round(max(0,a-24)**2/43);
      d(i,y,ink,1,end-y+2);d(i,y+1,tile[2],1,end-y);
      d(i,y+1,brass[4],1,2);
      d(i,y+3,tile[4],1,1);
      if(i%4===0)d(i,y+4,tile[4],1,end-y-4);
      d(i,end-2,brass[3],1,2);d(i,end-2,brass[5],1,1);
      if(i%4===0)d(i,end,brass[5],1,1);
    }
    for(const s of sides){
      line(41*s,-87,43*s,-96,ink,4);line(41*s,-87,43*s,-96,brass[5]);
      diamond(42*s,-94,2,brass);lantern(39*s,-66,on,t+s*.5,stage===4?silk:red);
    }
    diamond(0,-104,6,brass);
    bar(-17,-83,35,14,brass);bar(-15,-82,31,12,support);
    if(stage===4)fox(0,-76,silk);
    else {
      diamond(0,-76,8,brass);diamond(0,-76,5,p);
      for(const s of sides)diamond(s*11,-76,2,light);
    }
  }
  function gemLock(x,y){
    oval(x,y,4,5,ink);oval(x,y,3,4,brass[5]);
    oval(x,y,2,3,ink);bar(x-5,y,11,7,brass);d(x-1,y+2,ink,3,2);d(x,y+3,ink,1,3);
  }
  function mill(on,t) {
    stepBase(55);
    const p=on?wood:tile;
    const y=-46;
    post(-45,-54,9,47,wood);post(36,-54,9,47,wood);
    bar(-55,-58,111,7,wood);
    if(on){
      for(let i=0;i<13;i++){
        const f=(t/PI+i*.191)%1;
        const x=47+round(sin(i*5)*6);
        line(x,-51+f*37,x,-46+f*37,jade[i%3+2],2);
        d(x,-46+f*37,jade[5],1,2);
      }
      glow(0,y,46,brass[4],.34);
    }
    for(let j=0;j<3;j++){
      const radius=[37,35,33][j];
      for(let i=0;i<240;i++){
        const a=i*TAU/240;
        d(radius*cos(a),y+radius*sin(a),p[j===1?3:0],3);
      }
    }
    for(let i=0;i<12;i++){
      const a=(on?t/3:0)+TAU*i/12,x=cos(a),v=sin(a);
      const X=x*35,Y=y+v*35;
      line(0,y,X,Y,ink,6);line(0,y,X,Y,p[2],4);
      line(0,y-1,X,Y-1,p[5],2);
      line(39*x-5*v,y+39*v+5*x,39*x+5*v,y+39*v-5*x,ink,7);
      line(39*x-5*v,y+39*v+5*x,39*x+5*v,y+39*v-5*x,p[3],5);
      line(39*x-5*v,y+39*v+5*x-2,39*x+5*v,y+39*v-5*x-2,p[5],1);
      diamond(X,Y,2,brass);
    }
    oval(0,y,12,12,ink);oval(0,y,10,10,p[4]);oval(0,y,8,8,p[1]);
    for(let i=0;i<6;i++) {
      const a=(on?t/3:0)+i*PI/3;
      d(7*cos(a),y+7*sin(a),brass[5],2);
    }
    for(const s of sides) {
      line(0,y,s*20,-9,ink,8);line(0,y,s*20,-9,p[3],6);line(0,y-2,s*20,-11,p[5],2);
    }
    diamond(0,y,10,brass);diamond(0,y,6,on?jade:tile);
    if(on)for(let i=0;i<2;i++)ember(32+i*9,-8,jade,t+i,5,13);
  }
  function pot(x,y,s,p) {
    for(let j=0;j<s*3;j++) {
      const w=j<s*1.5?round(s*(.93+.2*sin(j*PI/s)-j*.1/s)):round(s*.43);
      box(x-w,y-j,w*2+1,1,p[0]);box(x-w+1,y-j,w*2-1,1,p[3]);box(x-w+2,y-j,w,1,p[5]);
    }
    const q=round(s*.8);
    bar(x-q,y-s*3,2*q+1,4,p);diamond(x,y-s,round(s*.56),p);
  }
  function kiln(on,t) {
    const p=on?wood:tile;
    stepBase(54);
    post(-24,-79,16,40,p);bar(-26,-82,20,6,p);bar(-25,-71,18,6,p);
    post(8,-75,18,31,p);bar(6,-76,22,7,p);bar(6,-68,22,6,brass);
    if(on) {
      ember(18,-73,fire,t,5,18);
      for(let i=0;i<6;i++){
        const f=(t/TAU+i*.17)%1;
        g.globalAlpha=.55*(1-f);
        oval(-17+sin(7*f)*3,-78-f*16,4+floor(f*4),4,tile[5]);
      }
      g.globalAlpha=1;
    }
    for(let j=0;j<11;j++){
      const w=round(42*Math.sqrt(1-(j/10.55)**2)),y=-12-j*5;
      box(-w-1,y-2,w*2+3,7,ink);box(-w,y-1,w*2+1,5,p[2]);
      for(let i=-w;i<w;i+=10){
        const x=i+5*(j%2);
        d(x,y-1,p[4],min(w-x,9),3);d(x,y-1,p[5],min(w-x,9),1);
      }
    }
    bar(-19,-68,39,8,p);bar(-45,-38,91,5,brass);
    oval(0,-26,24,25,ink);oval(0,-26,22,23,brass[3]);
    oval(0,-25,19,21,ink);box(-19,-25,39,16,ink);
    if(on){
      glow(0,-25,34,fire[4],.47);
      for(let i=0;i<10;i++){
        const x=i*3.5-16,h=13+6*sin(t*3+i*4)+sin(t*5+i)*5;
        for(let j=0;j<h;j++) {
          const r=round((1-j/h)*4);
          d(x+sin(j/3+t*4)*2-r,-11-j,fire[round(5-2*j/h)],2*r+1,1);
        }
      }
      ember(3,-21,fire,t,10,21);
    } else {
      for(let i=0;i<5;i++)bar(-16+i*7,-17+i%2,7,8,wood);
    }
    pot(0,-14,8,on?blue:tile);
    if(on)glow(0,-16,22,fire[5],.4);
    bar(-27,-13,55,6,brass);
    pot(-41,-8,7,on?blue:tile);pot(37,-8,8,on?blue:tile);
    pot(47,-7,4,on?jade:tile);pot(-50,-7,4,on?jade:tile);
  }
  function loom(on,t){
    const p=on?wood:tile;
    stepBase(54);
    for(let x=-38;x<=38;x+=2)
      line(x,-73,x*.91,-21,on?[pink[3],silk[4],brass[5],red[3]][(x+38)/2%4]:tile[3]);
    for(const i of sides) {
      post(i*42-5,-82,10,75,p);bar(i*42-8,-84,16,6,brass);
      diamond(i*42,-85,4,on?pink:tile);
      bar(i*42-6,-19,13,8,brass);
      for(let j=0;j<4;j++)diamond(i*42,-37-j*9,2,brass);
    }
    bar(-52,-78,105,9,p);bar(-49,-69,99,5,brass);
    for(let x=-36;x<39;x+=6)diamond(x,-74,2,brass);
    bar(-46,-54+round(on?sin(t*2)*4:0),93,5,p);
    const offset=on?round(t*12/TAU):0;
    for(let y=0;y<30;y++){
      const w=31+floor(y*.17);
      const j=(y+offset)%12;
      for(let x=-w;x<=w;x++){
        const f=Math.abs(((x+60)%12)-6)+Math.abs(j-6);
        const color=f===6||f===0?brass[5]:f===5||f===7?brass[3]:f<6?pink[2+(x+y)%2+1]:silk[3];
        d(x,-38+y,on?color:tile[2+Number(f===6)]);
      }
      d(-w,-38+y,brass[4],2,1);d(w-1,-38+y,brass[4],2,1);
    }
    bar(-45,-19,91,10,p);
    for(const s of sides) {
      oval(43*s,-14,7,7,ink);oval(43*s,-14,5,5,brass[4]);
      diamond(43*s,-14,4,p);
      for(let i=0;i<4;i++){
        const a=PI*i/2+(on?t*2:0);
        line(s*43,-14,s*43+cos(a)*4,-14+sin(a)*4,p[1]);
      }
      lantern(s*50,-58,on,t+s,pink);
    }
    const x=on?round(sin(t)*29):-30;
    line(x,-41,-34,-39,brass[5]);
    for(let i=-9;i<=9;i++){
      const w=4-round(Math.abs(i)*.4);
      d(x+i,-41-w,ink,1,w*2+1);d(x+i,-41-w+1,brass[5],1,w*2-1);
    }
    diamond(x,-41,3,on?red:tile);
    if(on)glow(x,-41,9,pink[5],.38);
  }
  function npc(stage,on,t) {
    const child=stage>=3, girl=stage===2,old=stage===0;
    const p=[jade,red,silk,jade,wood,red,silk][stage]||jade;
    const y=(child?-22:-31)+round(sin(t)),face=y-9;
    const hair=old?white:tile;
    // Feet and split hems.
    for(const s of sides){
      post(s*5-3,y+9,7,-y-10,old?wood:tile);
      bar(s*5-4,-5,10,5,tile);
    }
    if(girl){
      oval(-3,face+4,11,12,ink);oval(-3,face+4,10,11,silk[1]);
      for(let i=0;i<26;i++) d(-12+sin(i*.15+t)*2,face+i,silk[2],4,1);
    }
    const len=girl?26:old?24:child?15:20;
    for(let i=0;i<len;i++){
      const w=round(8+i/len*(girl?4:1));
      d(-w,y+i,ink,2*w+1,1);d(1-w,y+i,p[2],2*w-1,1);d(3-w,y+i,p[3],w+3,1);
      if(i===len-2)d(-w+1,y+i,brass[4],2*w-1,1);
    }
    line(-5,y,4,y+9,white[5],2);line(6,y,0,y+12,brass[5],2);
    if(stage===1){
      box(-5,y+5,13,13,wood[2]);d(-4,y+5,wood[4],3,12);
      d(-2,y+11,brass[4],7,1);
    }
    line(-8,y+10,8,y+9,ink,4);line(-8,y+10,8,y+9,red[3],2);
    diamond(2,y+9,2,brass);
    const hand=y+9+round(sin(t+2))-(on?3:0);
    line(-7,y+4,-10,y+11,ink,6);line(-7,y+4,-10,y+11,p[4],4);
    line(-9,y+11,-6,y+13,skin[4],3);
    line(6,y+4,11,hand,ink,6);line(6,y+4,11,hand,p[3],4);
    if(old){
      line(13,-1,14,y+1,ink,3);line(13,-1,14,y+1,wood[5]);
      bar(11,y,7,6,wood);d(12,y-2,brass[5],3,2);
    } else if(girl){
      bar(8,hand-7,9,12,pink);bar(7,hand-8,11,4,brass);
      line(9,hand-3,-6,y+14,brass[5]);
    } else if(stage===4){
      if(on){
        line(4,hand-6,18,hand-6,wood[2],5);bar(7,hand-6,9,5,brass);
        line(10,hand-7,10,hand-16,wood[5]);
        for(let i=0;i<8;i++)d(11,hand-15+i,jade[4],i+1,1);
      }else{line(12,hand,14,hand-10,wood[4],2);bar(9,hand-12,10,5,wood);}
    } else if(stage===5){
      if(on)pot(12,hand-1,3,blue);
      else oval(13,hand-3,5,4,wood[4]);
    } else if(stage===6){
      bar(8,hand-10,10,14,pink);bar(7,hand-11,12,4,brass);
      if(on){diamond(13,hand-4,3,brass);diamond(13,hand+1,2,jade);}
    } else if(child){
      line(12,hand,12,hand-13,brass[5]);
      for(let i=0;i<4;i++){
        const a=t*3+i*PI/2;
        line(12,hand-13,12+cos(a)*5,hand-13+sin(a)*5,[red[4],brass[5],jade[5],pink[4]][i],3);
      }
    } else pot(12,hand+1,3,blue);
    d(10,hand,skin[2],5,5);d(11,hand,skin[5],3);
    if(old||girl){
      oval(-3,face-9,5,5,ink);oval(-3,face-9,4,4,old?white[5]:silk[2]);
      d(-5,face-12,old?white[6]:silk[4],3,2);
      line(-8,face-9,2,face-10,brass[4]);
    }
    oval(0,face,10,10,ink);oval(0,face,9,9,hair[old?4:1]);
    oval(2,face+2,7,7,skin[3]);oval(3,face+1,6,6,skin[5]);
    d(-7,face+2,skin[3],3,4);d(-6,face+2,skin[5],2,2);
    d(-5,face-5,hair[old?6:2],14,3);
    d(-6,face-2,hair[old?5:1],3,5);
    d(0,face-3,hair[old?6:2],3,3);
    for(const x of [0,6]){
      d(x,face+2,ink,2,cos(t)<-.94?1:3);
      if(old) d(x-1,face,white[6],4,2);
    }
    d(3,face+6,skin[2],2,1);
    if(old){
      for(let i=0;i<11;i++){
        const w=6-floor(i*.5);
        d(2-w,face+6+i,white[3],w*2,1);d(4-w,face+6+i,white[5],w,1);
      }
      line(3,face+5,-2,face+8,white[6],2);line(4,face+5,8,face+7,white[6],2);
      d(3,face+8,white[3],2,1);
    } else if(stage===1){
      oval(0,face-5,9,6,red[2]);oval(-1,face-6,8,4,red[3]);
      line(-10,face-3,9,face-4,red[5],2);
      diamond(3,face-4,2,brass);
      line(-8,face-4,-15,face+3,red[3],3);line(-9,face-5,-14,face-7,red[3],3);
    } else if(girl) {
      diamond(-9,face-7,4,pink);diamond(-5,face-9,3,brass);
      d(-9,face-4,brass[5],1,10);d(-10,face+4,pink[5],2,3);
      d(-2,face+5,pink[5],2,1);
    } else {
      oval(-6,face-8,4,4,ink);d(-7,face-8,red[4],5,2);
      if(stage===4){bar(-13,face-7,26,4,wood);bar(-7,face-12,14,7,wood);}
      if(stage===5){line(-9,face-5,8,face-6,red[4],3);diamond(5,face-6,2,brass);}
      if(stage===6){oval(6,face-8,4,4,ink);diamond(-7,face-6,3,pink);diamond(6,face-7,3,pink);}
      d(-1,face+5,skin[4],2,1);
    }
  }
  function part(stage,t) {
    const p=[brass,jade,pink][stage],y=-17+round(2*sin(t));
    glow(0,y,19,p[4],.53+.13*sin(t*2));
    ember(0,y+9,p,t,5,25);
    if(stage===0) {
      post(-4,y-10,9,21,wood);
      bar(-13,y-3,26,7,wood);
      for(let s of sides){
        post(7*s-2,y-5,5,11,brass);
        d(-2,y+s*6,wood[4],4,1);
      }
      diamond(0,y,4,brass);
    } else if(stage===1) {
      for(let j=-8;j<=8;j++){
        const w=j<0?11+min(0,j+3):11-j;
        box(-w,y+j,2*w+1,1,j===-8?jade[1]:jade[0]);
        box(-w+1,y+j,2*w-1,1,j<-4?jade[5]:j<0?jade[4]:jade[2]);
        box(-w+1,y+j,w-round(j/3),1,j<-4?jade[6]:j<0?jade[3]:jade[4]);
        if(j>-7&&j<7)box(-4+floor(j/2),y+j,max(1,6-j),1,j<1?jade[5]:jade[3]);
      }
      line(-8,y-3,-5,y-6,jade[6]);line(-2,y-1,3,y-1,jade[6]);
    } else {
      for(let j=-5;j<=5;j++){
        const w=14-2*Math.abs(j);
        box(-w,y+j,w*2+1,1,ink);
        box(-w+1,y+j,w*2-1,1,j<-3?brass[5]:j<0?brass[3]:brass[2]);
      }
      [red,pink,silk,blue,jade].forEach((pal,i)=>{
        line(-4+i*2,y-5,-6+i*2,y+5,pal[3],2);line(-4+i*2,y-4,-5+i*2,y+1,pal[5]);
      });
      for(let s of sides)d(s*9,y,brass[6],2,1);
    }
    if(sin(t*2)>.35) {
      box(6,y-9,1,5,p[6]);box(4,y-7,5,1,p[6]);
    }
  }
  const sizes={part:[48,42],gate:[124,118],shop:[144,98],chest:[44,40],npc:[40,60],lamp:[54,74]};
  function render(type,stage,on,t) {
    if(type==='part')part(stage,t);
    else if(type==='shop') {
      if(stage===0)mill(on,t);
      if(stage===1)kiln(on,t);
      if(stage===2)loom(on,t);
    } else if(type==='gate') gate(stage,on,t);
    else if(type==='npc')npc(stage,on,t);
    else if(type==='lamp')lamp(stage,on,t);
    else chest(stage,on,t);
  }
  return function drawProp(ctx,type,stage=0,on=false,time=0){
    if(!sizes[type])return;
    const [w,h]=sizes[type];
    // Mechanical parts turn at 24 fps. Smaller ornaments use a lower frame budget.
    const fps=type==='shop'||type==='gate'?24:12;
    const dynamic=on||type!=='shop';
    const frame=dynamic?floor(time*fps)%(fps*2):0;
    const t=frame*PI/fps;
    // Unlit lanterns each have just three possible positions.
    let pose=frame;
    if(!on&&type==='gate')pose=3*round(sin(t-.5)*.8)+round(sin(t+.5)*.8);
    if(!on&&type==='lamp')pose=round(sin(t)*.8);
    if(!on&&type==='chest')pose=round(12*sin(t));
    const key=type+':'+(type==='lamp'?Number(stage===2)*2:stage)+':'+Number(on)+':'+pose;
    let sprite=cache.get(key);
    if(!sprite) {
      sprite=document.createElement('canvas');
      sprite.width=w;sprite.height=h;
      g=sprite.getContext('2d');g.translate(w/2,h);
      render(type,stage,on,t);
      if(!on && type==='shop') {
        g.globalCompositeOperation='source-atop';
        g.fillStyle='#12234566';g.fillRect(-w/2,-h,w,h);
      }
      cache.set(key,sprite);
    }
    ctx.drawImage(sprite,-w/2,-h);
  };
})();


// Each restored workshop changes a different layer of the town.
window.drawFestival = (() => {
  const {sin,cos,round,floor,min,max}=Math;
  const art=new Map();
  const silk=[
    ['#4c1339','#9b1936','#f53a40','#ff9454'],
    ['#161e48','#114c5e','#1aa8a1','#5ff1ca'],
    ['#34153e','#691f57','#c33b95','#ff96bf']
  ];
  const lamps=[[109,145,.45,1],[156,122,.86,0],[198,172,.17,2],[236,119,.34,0],
    [441,138,.27,1],[477,164,.75,0],[520,138,.39,2],[408,166,.07,1]];
  const ripples=[124,226,252,299,327,357,400,473,505,551,604];
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  function tile(key,w,h,paint){
    if(!art.has(key)){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const b=c.getContext('2d');
      b.translate(w>>1,h>>1);
      const dot=(x,y,w,h,col)=>{b.fillStyle=col;b.fillRect(x,y,w,h);};
      paint(b,dot);
      art.set(key,c);
    }
    return art.get(key);
  }
  function halo(b,r){
    const grad=b.createRadialGradient(0,0,0,0,0,r);
    grad.addColorStop(0,'#ffcb478c');grad.addColorStop(.48,'#ff802843');grad.addColorStop(1,'#ff481200');
    b.fillStyle=grad;b.fillRect(-r,-r,2*r,2*r);
  }
  function skyLamp(size){
    return tile('sky'+size,36,36,(b,d)=>{
      const w=size+2,h=2*w-1;
      halo(b,9+size*4);
      d(-w+1,-h-1,w*2-1,1,'#9a3328');
      d(-w,-h,w*2+1,h+1,'#ae2d26');
      d(-w+1,-h,w*2-1,h+3,'#f65a21');
      d(-w+1,-h,w*2-1,1,'#ffad44');
      d(-w+2,-h+2,w*2-3,h+2,'#ff9a25');
      d(-w+2,-1,w*2-3,5,'#ffce43');
      if(size) d(-w+1,-h+1,1,h-1,'#ff8238');
      d(-w+1,2,2*w-1,1,'#cf3d17');
      d(-1,0,3,3,'#fff6a2');d(0,-1,1,5,'#fffbd7');
      d(-w+2,4,w*2-3,1,'#ba341d');
      d(0,5,1,1,'#ffde61');
    });
  }
  function riverLamp(pink){
    return tile('lotus'+pink,36,36,(b,d)=>{
      halo(b,14);
      const petal=pink?'#f95e81':'#ff8733';
      d(-7,0,15,2,'#632641');d(-5,2,11,1,'#c44421');
      d(-3,-4,7,5,'#e64c2c');d(-2,-4,5,4,'#ffce4f');d(-1,-5,3,5,'#fff8ad');
      d(0,-6,1,5,'#fffde2');
      for(const s of [-1,1])for(let k=0;k<3;k++){
        d(s*(7-k),k-2,1,3,petal);d(s*(6-k),k-2,1,1,'#ffbc68');
        d(s*(4-k),k-2,1,4-k,petal);
      }
      d(-4,1,9,1,'#ffc741');d(-2,0,5,1,'#fff397');
    });
  }
  function river(g,t,scroll){
    // Lamp reflections line up with the lights on the far bank.
    for(const [i,light] of ripples.entries()){
      const x=light-scroll;
      if(x<-10)continue;
      const top=light<180||light>520?235:216;
      for(let k=0;k<6;k++){
        const f=(t*.36+i*.13+k/6)%1;
        const y=round(top+f*(248-top));
        const pulse=sin(k*11+t*3+i),w=round(2+(1+pulse)*(1+f*4));
        g.fillStyle=pulse>.56?'#fff7aaad':'#ffb44184';
        g.fillRect(x+round(sin(t*2+i+f*4)*3-w/2),y,w,1);
      }
    }
    for(let i=0;i<6;i++){
      const deep=i%2===0;
      const x=round(47+(i*81+t*8)%484)-scroll;
      if(x<-16||x>656)continue;
      const y=round((deep?227:237)+sin(t*2.1+i)*1.2);
      const fade=min(1,(x+scroll-47)/24,(531-x-scroll)/24,
        deep?(x+scroll-165)/35:1,deep?(506-x-scroll)/25:1);
      if(fade<=0)continue;
      g.globalAlpha=fade;
      g.drawImage(riverLamp(i%3===0),x-18,y-18);
      for(let k=0;k<4;k++){
        g.fillStyle=k%2?'#ffb840ba':'#ffeb83ea';
        g.fillRect(x-4+k+round(sin(i+t*4+k)*2),y+4+k*2,8-k*2,1);
      }
    }
    g.globalAlpha=1;
  }
  function nightSky(g,t,scroll){
    for(const [i,[anchor,base,phase,size]] of lamps.entries()){
      const f=(phase+t*(.043+i%3*.009))%1;
      const x=round(anchor-scroll*.34+sin(t*.81+i*5)*6+cos(t*.27+i)*9);
      const y=round(base-(base-12)*f);
      g.globalAlpha=(.78+size*.1)*min(1,f*7,(1-f)*6);
      g.drawImage(skyLamp(size),x-18,y-18);
    }
    g.globalAlpha=1;
  }
  function pennant(kind,bend){
    return tile('flag'+kind+':'+bend,24,26,(b,d)=>{
      const p=silk[kind];
      for(let k=0;k<17;k++){
        const w=min(6,17-k),x=round(k*bend/16),y=k-10;
        d(x-w,y,w*2+1,1,p[0]);
        d(x-w+1,y,w*2-1,1,p[k<2?1:2]);
        if(k===1||k===10||k>=12)d(x-w+1,y,w*2-1,1,k===1||k===14?'#ffda72':'#d77430');
        if(k>1&&k<10){
          d(x-w+1,y,2,1,p[3]);d(x+w-2,y,2,1,p[1]);
          const q=3-Math.abs(k-6);
          if(q>=0){d(x-q,y,1,1,'#ffed8c');d(x+q,y,1,1,'#ffd260');}
          if(k===6)d(x,y,1,1,'#fffccc');
        }
      }
      d(bend,7,1,4,'#e75628');d(bend-1,8,3,1,'#ffcd63');
    });
  }
  function bunting(g,t,scroll){
    for(const side of [-1,1]){
      const inner=(side<0?245:433)-round(scroll*.13);
      const len=side<0?inner+6:646-inner;
      const height=u=>round(-3+(side<0?78:70)*u+34*sin(u*2.95)+sin(t*1.7+u*4)*1.4);
      // Short horizontal runs keep the cord one native pixel wide.
      let prev=height(0),start=0;
      for(let i=1;i<=len;i++){
        const y=height(i/len);
        if(y!==prev||i===len){
          g.fillStyle='#341029';g.fillRect(inner+side*start,prev,side*(i-start),3);
          g.fillStyle='#ea9d47';g.fillRect(inner+side*start,prev+1,side*(i-start),1);
          prev=y;start=i;
        }
      }
      for(let i=0;i<5;i++){
        const u=.32+i*.147,x=inner+side*round(len*u),y=height(u);
        const bend=round(sin(t*2.3+i+side)*2)+1;
        g.drawImage(pennant((i+(side<0?1:0))%3,bend),x-12,y-11);
        g.fillStyle='#fff092';g.fillRect(x-2,y,5,2);
      }
    }
  }
  return function drawFestival(g,j,cam){
    const fixed=j.data.fixed;
    if(!fixed.length)return;
    const t=motion.matches?0:j.t,scroll=floor(cam*.14);
    g.save();
    if(fixed.includes(0))river(g,t,scroll);
    if(fixed.includes(1))nightSky(g,t,scroll);
    if(fixed.includes(2))bunting(g,t,scroll);
    g.restore();
  };
})();
