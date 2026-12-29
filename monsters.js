'use strict';
// Monster art is drawn onto a small reusable pixel buffer. One grid unit = one scene pixel.
// Limb anchors and the cloth splines change at display rate, independently of pathfinding.
window.drawMonster = (() => {
  const { round, sin, cos, min, max, PI, hypot } = Math;
  const wheel = 2 * PI;
  const inks = hex => hex.split(' ').map(s => {
    const n = parseInt(s, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0;
  });
  const WOOD = inks('160f1a 392030 73392a a55932 cf8040 f6b460 ffe69a');
  const GOLD = inks('1b1422 613324 a14e21 d47c21 f6b32b ffe574 fffbd6');
  const BLUE = inks('0e1228 212653 2b478a 547ac1 8cbddd d3f4ff ffffff');
  const CHAR = inks('120e20 23192c 472338 763439 99402b c97541 fdc975');
  const FIRE = inks('341224 852134 b72c2c f04d1b ff9023 ffdd54 fffbd4');
  const RED = inks('260e20 520e27 8c1732 c52831 fc4422 ff922f ffdd8c');
  const SILK = inks('130b25 220f44 44206c 752e97 b14bb7 ec69c5 ffd1f6');
  const JADE = inks('14112b 142449 154776 137b99 2cb3b2 52f4d4 d3fff9');
  const INK = WOOD[0];
  const buffer = document.createElement('canvas');
  const width = buffer.width = 280, height = buffer.height = 182;
  const surface = buffer.getContext('2d');
  const image = surface.createImageData(width,height);
  const pixels = new Uint32Array(image.data.buffer);
  const ox=127, oy=155;
  let unit = 1;

  function dot(x,y,c,w=1,h=w) {
    x=round(x*unit)+ox;y=round(y*unit)+oy;
    const l=max(x,0),r=min(x+round(w*unit),width);
    if(l>=r)return;
    for(let j=max(y,0),b=min(height,y+round(h*unit));j<b;j++) {
      const offset=j*width;
      for(let i=l;i<r;i++)pixels[offset+i]=c;
    }
  }
  function line(x,y,X,Y,c,t=1) {
    const n=max(1,round(max(Math.abs(x-X),Math.abs(y-Y))*unit)), d=(t-1)*.5;
    for(let i=0;i<=n;i++)dot(x-d+(X-x)*i/n,y-d+(Y-y)*i/n,c,t);
  }
  function oval(x,y,w,h,c) {
    const cx=ox+round(x*unit),cy=oy+round(y*unit),rx=round(w*unit),ry=max(1,round(h*unit));
    for(let i=-ry;i<=ry;i++){
      const j=cy+i;
      if(j<0 || j>=height)continue;
      const len=round(rx*Math.sqrt(1-(i/(ry+.27))**2));
      const l=max(0,cx-len),r=min(width,cx+len+1);
      if(l<r)pixels.fill(c,j*width+l,j*width+r);
    }
  }
  // Convex or y-monotone polygon, in local sprite coordinates.
  function poly(c,...points) {
    let top=height,bot=-1;
    for(let i=0;i<points.length;i+=2){
      points[i]=ox+round(points[i]*unit);
      const y=points[i+1]=oy+round(points[i+1]*unit);
      top=min(y,top);bot=max(y,bot);
    }
    for(let y=max(0,top);y<=min(height-1,bot);y++){
      let left=width,right=-1;
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        const y1=points[j+1],y2=points[i+1];
        if(y1===y2||y<min(y1,y2)||y>max(y1,y2))continue;
        const x=round(points[j]+(points[i]-points[j])*(y-y1)/(y2-y1));
        left=min(x,left);right=max(x,right);
      }
      if(left<=right&&right>=0&&left<width)pixels.fill(c,y*width+max(0,left),y*width+min(width,right+1));
    }
  }
  function gem(x,y,r,p,lit=1) {
    oval(x,y,r,r,p[0]);
    oval(x,y,r-1,r-1,p[1]);
    oval(x+.25,y-.6,r-1.5,r-1.75,p[2+lit]);
    if(r>=4)oval(x+.8,y-1,r*.52,r*.5,p[3+lit]);
    dot(x,y-r+1,p[4+lit],max(1,r*.45),1);
    if(lit)dot(x+.4*r,y-.5*r,p[6]);
  }
  function beam(x,y,X,Y,r,p,light=0) {
    const dx=X-x,dy=Y-y,n=hypot(dx,dy)||1;
    let a=dy/n,b=-dx/n;
    if(a<b){a=-a;b=-b;}
    const layer=(l,h,c)=>poly(c,x+a*l,y+b*l,x+a*h,y+b*h,X+a*h,Y+b*h,X+a*l,Y+b*l);
    layer(-r,r,p[0]);layer(1-r,r-1,p[1]);
    layer(2-r,r-1,p[2+light]);layer(0,r-1,p[3+light]);
    line(x+a*(r-1),y+b*(r-1),X+a*(r-1),Y+b*(r-1),p[4+light]);
    line(x+a*r,y+b*r,x-a*r,y-b*r,p[0]);
    if(r>=4) {
      line(x+a*(r-1)+dx*.2,y+b*(r-1)+dy*.2,x+a*(r-1)+dx*.42,y+b*(r-1)+dy*.42,p[5+light]);
      line(x-a*.7+dx*.4,y-b*.7+dy*.4,x-a*.7+dx*.77,y-b*.7+dy*.77,p[1+light]);
    }
  }
  function cord(x,y,len,amp,drift,t,size,p,trim) {
    const end=round(Math.abs(len)*unit);
    for(let i=end;i>=0;i--){
      const f=i/end, off=sin(t-6*f), xx=x-len*f;
      const yy=y+drift*f+amp*off*(.3+.7*f);
      const s=(.64+.28*Math.sin(f*PI))*(1-f**6)*size;
      dot(xx,yy-s-1,p[0],1,2*s+3);
      dot(xx,yy-s,p[off>0?2:3],1,2*s+1);
      dot(xx,yy-s,p[5],1,1);
      if(s>1.5)dot(xx,yy-s+1,p[4]);
      if(trim && s>1.6)dot(xx,yy+s-.3,GOLD[off>0?3:5]);
      if(trim && s>2 && i%7===0)dot(xx,yy,p[5]);
    }
  }
  function spark(x,y,length,t) {
    const h=length*(.77+.2*sin(t));
    for(let i=0;i<h;i++){
      const f=i/h,r=(1-f)*h*.42,X=x+sin(t+f*5)*(1+2*f);
      dot(X-r,y-i,FIRE[2],r*2+1,1.4);
      dot(X-r*.75,y-i,FIRE[3],r*1.5+1,1.2);
      if(f<.8)dot(X-r*.57,y-i,FIRE[4],r*1.12+1,1);
      if(f<.5)dot(X-r*.34,y-i,FIRE[5],r*.67+1,1);
      if(f<.28)dot(X-r*.22,y-i,FIRE[6],r*.44+1,1);
    }
    dot(x+cos(t*.5)*4,y-h-2,FIRE[4],1,2);
  }
  function wheelBack(x,y,t) {
    oval(x,y,16,16,INK);oval(x,y,15,15,WOOD[2]);oval(x,y,13,13,WOOD[0]);
    for(let i=0;i<10;i++){
      const a=i*wheel/10+t*.35,dx=cos(a),dy=sin(a);
      line(x,y,x+dx*13,y+dy*13,WOOD[3],2);
      beam(x+15*dx,y+15*dy,x+18*dx,y+18*dy,3,WOOD,1);
    }
    gem(x,y,8,GOLD);gem(x,y,5,WOOD);
  }
  function leg(x,y,front,step,lift,p,big) {
    const s=front?-1:1, b=big?1.21:1;
    const hipX=x+5*s,foot=14*s+step;
    const endY=-4-lift;
    const kx=(hipX+foot)*.5+6+lift*.45, ky=(y+endY)*.5-1-lift*.26;
    beam(hipX,y,kx,ky,4*b,p,front?1:0);
    beam(kx,ky,foot,endY,3*b,CHAR);
    gem(kx,ky,3.5*b,front?GOLD:CHAR,front?1:0);
    const sx=kx*.65+foot*.35,sy=ky*.65+endY*.35;
    beam(foot,endY,sx,sy,4*b,p,front?1:0);
    line(sx-3,sy,sx+3,sy-1,GOLD[front?4:2]);
    dot(sx,sy+1,p[front?6:4]);
    const f=foot-5*b,r=foot+8*b;
    poly(INK,f,endY-1,foot+3,endY-1,r,endY+1,r,endY+4,f,endY+4);
    poly(p[3],f+1,endY,foot+3,endY,r-1,endY+2,r-1,endY+3,f+1,endY+3);
    line(foot+3,endY,r-2,endY+2,p[front?6:5]);dot(foot+3,endY+1,p[1],1,3);
  }
  function puppetHat(x,y,t) {
    const tip=x+21, bottom=y-2;
    cord(x-5,y-13,20,2,6,t*1.7,2.2,RED,false);
    line(tip-4,bottom,tip-4,bottom+9,INK,2);
    gem(tip-4,bottom+5,2,GOLD);dot(tip-5,bottom+7,RED[1],3,7);dot(tip-4,bottom+7,RED[4],1,6);
    poly(INK,x-19,y-4,x-2,y-16,x+4,y-15,tip,bottom,x-19,y-2);
    poly(WOOD[3],x-17,y-5,x-2,y-14,x+3,y-14,tip-2,bottom-1);
    poly(WOOD[5],x-10,y-5,x-1,y-14,x+2,y-14,tip-2,bottom-1);
    poly(GOLD[5],x,y-14,x+1,y-14,x+9,y-5,x+1,y-6);
    for(let i=-2;i<=2;i++)line(x+i,y-13,x+i*6,y-5+i*.4,WOOD[2]);
    line(x-18,y-5,tip-2,y-3,WOOD[1],2);
    line(x-16,y-6,tip-2,y-4,WOOD[6]);line(x+6,y-5,tip-4,y-4,GOLD[6]);
    gem(x,y-15,2.5,GOLD);
  }
  function mask(x,y,t,blue,hot) {
    const p=blue?BLUE:WOOD;
    if(blue){
      cord(x-5,y-11,22,3,7,t,3.6,JADE,true);
      gem(x-3,y-11,5,BLUE);
      line(x-10,y-9,x+4,y-11,GOLD[4],2);
      poly(INK,x-8,y-8,x-12,y-16,x-2,y-12,x+6,y-18,x+5,y-8);
      poly(p[5],x-7,y-9,x-10,y-14,x-1,y-11,x+5,y-16,x+4,y-8);
      line(x-6,y-10,x+4,y-11,p[3]);dot(x+1,y-11,p[6],2);
    }
    poly(INK,x-9,y-7,x+6,y-10,x+10,y-3,x+10,y+6,x+7,y+10,x-4,y+9,x-8,y+6);
    poly(p[1],x-8,y-7,x+5,y-9,x+9,y-3,x+9,y+5,x+7,y+9,x-3,y+8,x-8,y+4);
    poly(p[3],x-6,y-7,x+4,y-8,x+8,y-4,x+8,y+4,x+6,y+7,x-2,y+7,x-6,y+2);
    poly(p[5],x,y-6,x+8,y-6,x+9,y+3,x+7,y+8,x+2,y+8);
    line(x+2,y+5,x+9,y+5,p[0]);dot(x+4,y+6,p[1],1,2);
    gem(x-6,y+1,3.5,GOLD);
    if(blue){
      line(x-4,y-6,x+5,y-2,BLUE[1],2);line(x+5,y-2,x+8,y-5,BLUE[1],2);
      poly(BLUE[6],x-6,y-7,x+8,y-9,x+5,y-3,x-3,y-5);
      gem(x+3,y-6,2,JADE);
      dot(x-3,y+3,JADE[3],2,2);
    }
    oval(x+5,y+1,3,3,INK);oval(x+5,y+1,2,2,blue?JADE[5]:GOLD[4]);
    dot(x+5,y,hot?RED[4]:GOLD[6],2,3);
    if(!blue)puppetHat(x,y,t);
  }
  function fist(x,y,p,big,hot) {
    const r=big?9:5;
    gem(x,y,r,p);
    for(let i=0;i<3;i++) {
      const xx=x+(i-1)*r*.58;
      const yy=y+(i===1?.07:.19)*r;
      beam(xx,yy-r*.36,xx+.5,yy+r*.64,r*.33,p,1);
      line(xx+1,yy-.9,xx+1,yy+1,p[5]);
    }
    gem(x+r*.67,y-r*.37,r*.45,big?GOLD:p);
    if(hot)line(x-r*.7,y-r*.47,x+r*.4,y-r*.65,GOLD[6],1.4);
  }
  function arm(x,y,handX,handY,front,p,big,hot,bend) {
    const dx=handX-x,dy=handY-y,len=max(1,hypot(dx,dy));
    const rise=Math.sqrt(max(0,(big?424:217)-len*len*.25));
    const ex=x+dx*.49-dy*rise/len,ey=y+dy*.49+dx*rise/len+bend;
    const k=big?1.83:1,decorate=big||front;
    beam(x,y,ex,ey,4*k,p,front?1:0);
    gem(ex,ey,3.6*k,CHAR);
    gem(ex,ey,1.9*k,GOLD);
    const fX=(ex*3+handX)/4,fY=(ey*3+handY)/4;
    beam(ex,ey,handX,handY,3.1*k,CHAR);
    beam(fX,fY,handX,handY,4.8*k,p,front?1:0);
    gem(x,y,5.6*k,p,front?1:0);
    if(decorate){
      gem(x,y,3.5*k,GOLD);
      gem(x,y,1.85*k,p===BLUE?JADE:CHAR);
      const ux=handX-ex,uy=handY-ey,n=hypot(ux,uy)||1;
      const across=(f,col)=>{
        const px=ex+ux*f,py=ey+uy*f,a=uy/n*k*4,b=-ux/n*k*4;
        line(px-a,py-b,px+a,py+b,col);
      };
      across(.32,GOLD[2]);across(.38,GOLD[5]);across(.73,p[1]);
      if(big)gem((ex+handX)*.5,(ey+handY)*.5,3,p===CHAR?FIRE:GOLD);
    }
    fist(handX,handY,p,big,hot);
  }
  function woodenBeast(x,y,hot) {
    // Bronze guardian brow, hooked tusks and segmented mane.
    for(let i=-2;i<=2;i++) {
      const cy=y+i*4;
      poly(INK,x-5,cy-5,x-21+i,cy-9,x-13,cy+2,x-5,cy+3);
      poly(WOOD[4],x-7,cy-4,x-19+i,cy-8,x-12,cy,x-6,cy+2);
      line(x-16+i,cy-7,x-10,cy-4,WOOD[6]);
    }
    oval(x,y,14,14,INK);oval(x,y,13,13,WOOD[2]);oval(x+3,y-2,11,10,WOOD[4]);
    for(const side of [-1,1]) {
      const a=x+3+side*6;
      poly(INK,a-3,y-8,a+3,y-9,a+side*8,y-19,a+side*9,y-11,a+2,y-5);
      line(a,y-9,a+side*6,y-15,GOLD[3],3);line(a,y-10,a+side*6,y-17,GOLD[5]);
      oval(a+1,y,6,5,INK);
      line(a-2*side,y+1,a+side*3,y-1,hot?FIRE[4]:GOLD[4],2);
      dot(a,y,GOLD[6],2);
      line(a-2*side,y-3,a+5*side,y-6,GOLD[2],4);
      line(a-2*side,y-4,a+5*side,y-7,GOLD[5],2);
    }
    gem(x+3,y-8,3.5,GOLD);gem(x+3,y-8,1.8,RED);
    gem(x-10,y+3,5,GOLD);gem(x-10,y+3,2.7,WOOD);
    oval(x+4,y+8,10,6,INK);oval(x+5,y+9,7,3,RED[2]);
    for(let i=-1;i<=1;i++)dot(x+5+i*4,y+5,WOOD[5],2,2);
    for(const s of [-1,1]) {
      const q=x+4+s*7;
      poly(WOOD[6],q-2,y+5,q+2,y+4,q,y+11);
      line(q-3*s,y+11,q-3*s,y+9,GOLD[6],1.4);
    }
    oval(x+5,y+3,5,2,WOOD[1]);line(x+3,y+1,x+7,y+1,GOLD[5]);
  }
  function body(x,y,big,stage,p,hot) {
    const b=big?1.7:1,hip=y+10*b;
    beam(x-4,hip,x+1,y-4,b*6,CHAR);
    oval(x,y,b*10,b*9,INK);oval(x,y,b*9,b*8,p[1]);
    oval(x+1,y-1,b*8,b*7,p[3]);oval(x+3,y-2,b*6,b*5,p[4]);
    line(x-4*b,y-6*b,x+7*b,y-6*b,p[6],1.5);
    if(big&&stage===1) {
      oval(x+4,y+4,12,11,INK);
      oval(x+4,y+4,10,9,FIRE[3]);oval(x+4,y+6,8,6,FIRE[5]);
      for(let i=-2;i<=2;i++){
        line(x+4+i*4,y+12,x+4+i*4,y-2,CHAR[0],2);
        dot(x+5+i*4,y+3,RED[4]);
      }
      line(x-5,y-3,x+13,y-3,GOLD[3],2);
    } else {
      gem(x+4,y,5*b,stage===0?GOLD:BLUE);
      gem(x+4,y,3*b,hot?FIRE:stage===0?WOOD:JADE);
    }
    const sash=stage===0?RED:JADE;
    line(x-10*b,hip-1,x+5*b,hip-3,sash[0],4);
    line(x-10*b,hip-2,x+5*b,hip-4,sash[3],2);
    line(x-10*b,hip-3,x+5*b,hip-5,sash[5]);
    const h=big?6:10;
    poly(INK,x-3,hip-3,x+5,hip-5,x+6,hip+h,x-4,hip+h+2);
    poly(sash[2],x-2,hip-2,x+4,hip-4,x+5,hip+h-1,x-3,hip+h+1);
    line(x-2,hip-1,x-3,hip+h,GOLD[4]);line(x+4,hip-3,x+5,hip+h-1,GOLD[5]);
    dot(x,hip+h-4,sash[5],2,2);
    gem(x,hip-3,3,GOLD);
  }
  function puppet(big,stage,t,move,swing,cosSwing,bounce,wind,punch,hurt,fall) {
    const p=stage===0?WOOD:big?CHAR:BLUE;
    const stride=move*(big?10:14);
    const hot=punch>.4||wind>.5;
    const shift=11*punch-5*wind-7*hurt-7*fall;
    const y=-23+bounce+2*wind+2*punch+14*fall;
    const bx=2+shift+3*move,by=y-(big?16:12)+3*wind+5*fall+hurt;
    const hx=bx+(big?8:5)+punch*4+2*move-hurt*5,hy=by-(big?9:13)-3*hurt+wind;
    if(stage===0&&big)wheelBack(bx-12,by-4,t);
    if(stage===0&&!big) {
      const kx=bx-16,ky=by-8;
      line(bx-4,by,kx,ky,INK,5);line(bx-4,by,kx,ky,GOLD[4],3);
      line(bx-4,by-1,kx,ky-1,GOLD[6]);
      for(const side of [-1,1]) {
        const C=kx-2+side*2,D=ky-1-side*(2.5+1.3*cos(t*3));
        gem(C,D,4.5,GOLD);oval(C,D,1.5,1.5,INK);
      }
    }
    if(big&&stage===1) {
      for(let i=0;i<3;i++){
        const a=bx-15+i*8,b=by-14-i*2+Math.sin(t+i);
        beam(a+4,by,a,b,5,CHAR,1);
        line(a-5,b+1,a+4,b+1,GOLD[3],2);
        spark(a,b,11+i*2,t*9+i*2);
      }
    }
    const hip=shift*.55;
    if(p===BLUE) {
      cord(bx-3,by+5,23,3,9,t*4,3.6,BLUE,true);
      cord(bx-5,by+7,18,2,14,t*4.7,1.8,JADE,false);
    }
    const limb=big?1.5:1;
    leg(hip,y,false,swing*stride,min(12,max(0,-cosSwing)*10*move),p,big);
    const farHand=bx+limb*(19+5*swing*move-6*punch);
    const farY=by+limb*(big?18:8)-wind*11-punch*5+5*sin(1.9*t)*.25;
    arm(bx+7,by-1,farHand,farY,false,p,big,hot,0);
    leg(hip,y,true,-swing*stride,min(12,max(0,cosSwing)*10*move),p,big);
    body(bx,by,big,stage,p,hot);
    if(!big) mask(hx,hy,t,stage===1,hot);
    else if(!stage) woodenBeast(hx,hy,hot);
    else {
      gem(hx+1,hy-5,10,CHAR);
      poly(INK,hx-9,hy-11,hx+11,hy-14,hx+12,hy-3,hx+4,hy+1,hx-5,hy-1);
      poly(CHAR[3],hx-8,hy-10,hx+10,hy-13,hx+11,hy-4,hx+5,hy,hx-4,hy-2);
      line(hx-6,hy-8,hx+10,hy-11,GOLD[3],2);
      line(hx-4,hy-6,hx+6,hy-4,INK,4);
      line(hx-4,hy-6,hx+6,hy-4,FIRE[4],2);dot(hx+2,hy-5,FIRE[6],3,2);
      line(hx+7,hy-4,hx+10,hy-7,FIRE[5],2);
      line(hx-9,hy-13,hx-1,hy-9,GOLD[5],2);
    }
    if(p===BLUE) {
      // Painted tile scales and a pair of kiln-blue cloud motifs.
      poly(INK,bx-10,by+8,bx,by+8,bx-4,by+18,bx-13,by+15);
      poly(BLUE[5],bx-9,by+9,bx-1,by+9,bx-4,by+16,bx-12,by+14);
      for(let i=0;i<3;i++)line(bx-10+i,by+14-i*2,bx-5+i,by+15-i*2,BLUE[i+1]);
      line(bx-1,by-4,bx+7,by+1,BLUE[6],2);
      gem(bx+5,by+1,4,BLUE);
      dot(bx+4,by,JADE[5],2);
    }
    const shoulder=bx-(big?11:7), q=big?1.49:1;
    const reach=big?-18:-6;
    const handX=bx+q*(reach-move*swing*10-13*wind+(big?46:39)*punch-4*hurt);
    const handY=by+q*((big?18:14)+sin(t*3)-2*move-18*wind-(big?14:17)*punch+2*hurt);
    arm(shoulder,by-3,handX,handY,true,p,big,hot,-2*wind);
    if(hot&&big&&stage===1)spark(handX-3,handY-7,9,t*14);
    if(punch>.15) {
      const U=big?13:8;
      for(let j=0;j<3;j++){
        const yy=handY-U+j*U;
        line(handX-U,yy,handX-U*(1+punch*1.6),yy+1,p[4]);
      }
    }
  }
  function feather(x,y,dx,dy,n) {
    const len=hypot(dx,dy),ax=dy/len,ay=-dx/len;
    const X=x+dx,Y=y+dy;
    const c=n%2?SILK:RED;
    const branch=(w,depth,color)=>poly(color,x,y,x+dx*.63+ax*w,y+dy*.63+ay*w,X+ax*depth,Y+ay*depth,
      x+dx*.65-ax*w,y+dy*.65-ay*w);
    branch(6,0,INK);branch(5,0,c[2]);branch(3,1,c[4]);
    line(x,y,X,Y,GOLD[4]);
    const cx=x+dx*.74,cy=y+dy*.74;
    gem(cx,cy,3.5,GOLD);oval(cx,cy,1.6,2.1,JADE[2]);dot(cx,cy-1,JADE[6],1,2);
  }
  function spirit(big,t,move,swing,wind,punch,hurt,fall) {
    const x=6+12*punch-6*wind-6*hurt-10*fall,y=-37+sin(t*3)*2+move*swing+12*fall-2*wind;
    const hx=x+3+3*punch,hy=y-12;
    const p=big?RED:SILK;
    if(big)for(let i=0;i<9;i++){
      const a=-2.17+i*.45+sin(t*1.8+i*.3)*.15;
      feather(x-5,y+3,-cos(a)*38,sin(a)*35,i);
    }
    for(let i=0;i<3;i++)
      cord(x,y-8+i*10,38+7*i,4+i,3+i*2,t*4+i*2,2.8+i*.6,i===1?JADE:p,true);
    // Bell skirt built out of separate tapered folds.
    for(let i=-2;i<=2;i++) {
      const sx=x+3*i, X=x+6*i-9+4*cos(t*4+i*.83),Y=y+28-1.5*i+2*sin(t*3+i);
      poly(INK,sx-4,y+2,sx+5,y+2,X+7,Y-6,X-4,Y);
      poly(p[2],sx-3,y+3,sx+4,y+4,X+6,Y-6,X-3,Y-1);
      line(sx+3,y+6,X+4,Y-7,p[4],2);
      line(X-3,Y-2,X+4,Y-6,i%2?GOLD[5]:p[5]);
    }
    const hand=x+21+wind*3+punch*12,S=y+3-6*wind;
    line(x+3,y-3,hand,S,GOLD[0],4);line(x+3,y-3,hand,S,GOLD[5],2);
    gem(hand,S,3,GOLD);
    oval(x,y,9,12,INK);oval(x+1,y-1,7,11,p[2]);
    line(x-5,y+5,x+6,y-4,p[5],2);line(x-5,y+5,x+6,y-4,GOLD[5]);
    line(x-7,y+6,x+5,y+8,GOLD[4],2);
    gem(x+3,y+7,3,JADE);
    oval(hx-4,hy,12,11,INK);oval(hx-5,hy-1,10,9,SILK[1]);
    for(let i=0;i<4;i++) {
      const q=hx-9+i;
      line(q,hy-7,q-4,hy-1,SILK[2]);dot(q-1,hy-5,SILK[4],1,2);
    }
    if(big) {
      for(let i=-2;i<=2;i++){
        const len=10-Math.abs(i)*2;
        const xx=hx+i*3;
        poly(INK,xx-5,hy-6,xx+4,hy-6,xx-3,hy-7-len);
        poly(GOLD[4],xx-4,hy-7,xx+3,hy-7,xx-3,hy-6-len);
        line(xx,hy-7,xx-3,hy-6-len,GOLD[6]);
      }
    }
    poly(INK,hx-6,hy-5,hx+4,hy-10,hx+11,hy-6,hx+9,hy+6,hx+5,hy+10,hx-4,hy+5);
    poly(BLUE[4],hx-5,hy-5,hx+4,hy-9,hx+10,hy-6,hx+8,hy+6,hx+5,hy+9,hx-3,hy+5);
    poly(BLUE[6],hx-2,hy-5,hx+5,hy-8,hx+10,hy-6,hx+7,hy+6,hx+5,hy+8,hx+1,hy+5);
    line(hx,hy-2,hx+5,hy+1,INK,2);dot(hx+3,hy,RED[4]);dot(hx+8,hy-1,INK,2,1);
    dot(hx+5,hy+5,RED[3],2,1);
    line(hx-6,hy-8,hx+6,hy-4,GOLD[4],2);
    gem(hx+5,hy-6,2.7,big?JADE:RED);gem(hx-7,hy-5,4,GOLD);
    line(hx-6,hy-3,hx-7,hy+7,GOLD[5]);dot(hx-8,hy+6,p[5],2,5);
    if(big) {
      line(hx-4,hy-1,hx+3,hy+3,GOLD[3],2);
      line(hx-6,hy,hx+3,hy+3,GOLD[5]);
      line(hx,hy-4,hx+5,hy-1,RED[4],2);
    }
    const X=x-7-8*wind+39*punch+2*swing*move,Y=y+13-15*punch-22*wind;
    cord(X,Y,29,5,6,t*3+1,3,p,true);
    // The silk sleeve opens into a fan, including after the hand strikes.
    const ax=x-6,ay=y-2,mx=(ax+X)/2-5,my=(ay+Y)/2+6;
    beam(ax,ay,mx,my,4,p,1);
    const tipX=X-10-6*punch,tipY=Y+9+sin(t*3)*2;
    poly(INK,mx,my-5,X,Y-6,X+3,Y+2,tipX,tipY+3,mx-4,my+1);
    poly(p[2],mx,my-4,X,Y-5,X+1,Y+1,tipX,tipY+1,mx-3,my);
    line(mx,my-2,X,Y-4,p[4],3);
    line(mx,my-3,X,Y-5,p[5]);
    line(mx,my,X-1,Y+2,p[3],2);
    line(tipX,tipY,X+1,Y+1,GOLD[4],2);
    line(tipX-1,tipY-1,X,Y,GOLD[5]);
    gem(x-6,y-1,4,GOLD);
    gem(X,Y,4,GOLD);gem(X,Y,2,JADE);
    for(let i=0;i<3;i++)line(X+1,Y+i,X+6-i,Y+2*i-2,BLUE[5]);
    if(wind>.15||punch>.1) {
      for(let i=0;i<4;i++)line(X+3,Y+i,hand,S+i*1.5,i%2?GOLD[5]:SILK[5]);
    }
  }
  return function drawMonster(ctx,m,time=0) {
    const big=!!m.boss;
    unit=big?1.58:1;
    const phase=min(1,max(0,m.phase||0)),a=m.action;
    const move=a==='run'?1:0;
    const wind=a==='wind'?sin(phase*1.57):a==='strike'?max(0,1-phase/.13):0;
    const punch=a==='strike'?(phase<.18?sin(phase*PI/.36):.5+.5*cos((phase-.18)/.82*PI)):0;
    const hurt=a==='hurt'?sin(phase*PI):0,fall=a==='dead'?phase:0;
    const swing=sin(phase*wheel),cosSwing=cos(phase*wheel);
    const bounce=move?2*Math.abs(swing)-1:Math.sin(time*3)*1.1;
    const margin=big?0:49, top=big?0:78;
    pixels.fill(0,top*width);
    if(m.stage===2)spirit(big,time,move,swing,wind,punch,hurt,fall);
    else puppet(big,m.stage,time,move,swing,cosSwing,bounce,wind,punch,hurt,fall);
    // Copy only the active part of the scratch canvas for smaller sprites.
    const row=width-2*margin, rows=height-top;
    surface.putImageData(image,0,0,margin,top,row,rows);
    // 挑飞时以躯干中心为轴仰倒，下落时逐渐收回。
    const airborne=!big&&a==='hurt'&&m.y<GROUND-2;
    if(airborne){
      ctx.save();ctx.translate(0,-35);
      ctx.rotate(-min(1,(GROUND-m.y)/38)*(.48+min(.39,max(-.28,-m.vy/840))));
      ctx.translate(0,35);
    }
    ctx.drawImage(buffer,margin,top,row,rows,margin-ox,top-oy,row,rows);
    if(airborne)ctx.restore();
    if(big&&m.hp&&m.brace!==undefined){
      // 金色为剩余霸体，破势后青色显示恢复进度。
      ctx.save();ctx.scale(m.face,1);
      const n=round((m.brace?m.brace/100:phase)*60);
      ctx.fillStyle='#150e1d';ctx.fillRect(-32,-145,64,8);
      ctx.fillStyle=m.brace?'#855025':'#184950';ctx.fillRect(-30,-143,60,4);
      ctx.fillStyle=m.brace?'#ffb430':'#4ae1cb';ctx.fillRect(-30,-143,n,4);
      ctx.fillStyle=m.brace?'#fff4a1':'#b2fff8';ctx.fillRect(-30,-143,n,1);
      ctx.fillStyle='#150e1d';
      for(let i=-18;i<30;i+=12)ctx.fillRect(i,-143,1,4);
      ctx.restore();
    }
  };
})();
