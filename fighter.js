// 四位行者共用一套骨架。骨骼在局部坐标中运动，像素层按远近遮挡次序逐帧重绘。
window.drawFighter = (() => {
  const W=286, H=194, ox=124, oy=166;
  const layer=document.createElement('canvas');
  layer.width=W; layer.height=H;
  const ink=layer.getContext('2d');
  const frame=ink.createImageData(W,H);
  const pixels=new Uint32Array(frame.data.buffer);
  let colors=[
    '000000','0c0919','19152d','242143','30315a','4b4974','777299','aaa7c7','dbd8eb','fffffc',
    '091629','0c273b','113a51','12556c','17748a','2b9a9f','71cfbb','baf9da',
    '4c0a27','831232','b51a2b','e3332c','ff5830','ff9557',
    '49202c','843a20','b86220','f49c29','ffda59','fff5a1',
    'f3c397','aa5a44','f48b5e','fff6e4'
  ].map(c=>0xff000000|parseInt(c.slice(4)+c.slice(2,4)+c.slice(0,2),16));
  const {round:R,cos,sin,PI,hypot}=Math;
  function dot(x,y,c){
    const u=ox+R(x),v=oy-R(y);
    if(u>=0&&u<W&&v>=0&&v<H)pixels[v*W+u]=colors[c];
  }
  function span(x1,x2,y,c) {
    const v=oy-R(y),row=v*W;
    if(v<0||v>=H)return;
    pixels.fill(colors[c],row+Math.max(0,ox+R(x1)),row+Math.min(W,ox+R(x2)+1));
  }
  function line(x,y,u,v,c) {
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(let i=0;i<=n;++i)dot(x+(u-x)*i/n,y+(v-y)*i/n,c);
  }
  function disk(x,y,r,c) {
    for(let i=-r;i<=r;i++) {
      const d=R(Math.sqrt(r*r-i*i));
      span(x-d,x+d,y+i,c);
    }
  }
  function poly(c,...pts) {
    let top=-Infinity, bottom=Infinity;
    for(let i=1;i<pts.length;i+=2){
      top=Math.max(top,pts[i]); bottom=Math.min(bottom,pts[i]);
    }
    for(let y=Math.ceil(bottom);y<=top;y++){
      let l=Infinity,r=-Infinity;
      for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2) {
        if((pts[i+1]>y)===(pts[j+1]>y)) continue;
        const x=pts[i]+(pts[j]-pts[i])*(y-pts[i+1])/(pts[j+1]-pts[i+1]);
        l=Math.min(l,x);r=Math.max(r,x);
      }
      if(l<=r)span(l,r,y,c);
    }
  }
  function sprite(lines,x,y,colors) {
    for(let j=0;j<lines.length;j++)for(let i=0;i<lines[j].length;i++){
      const col=colors[lines[j][i]];
      if(col)dot(x+i,y-j,col);
    }
  }
  const face=[
    '          #      #',
    '         #W#    #W#',
    '        #WR#   #RW#',
    '    #####/RR# #WRW#',
    '  ##WWWW#WRR##WWRW#',
    ' #WWWWW/#WRRWWWWW#',
    '#WWWa///#WaWWWrWW#',
    '#WWa///a#WWWrrrWWW#',
    '#8////a/#WWWWrrWrr#',
    '#////aa/#WrWWWrWWr#',
    '#aaaavv/#WWrrWWWWW#',
    '#vaavvv/#WWrrrrWWr#',
    ' #vvvav/#WaWrrrrWW#',
    ' #vv#p#/#WaW####rWW#',
    '  #v#dpa#WaW#tgg##W#',
    '   #v#dp#aWWrr####aW#',
    '    ##dv#vaWWWWWWWaW#',
    '     #d##avvaWWWWWWw##',
    '    #dddp###vvaWWWW##',
    '    #ddppppp#######',
    '    #dpppppppppp#',
    '     #dddppppdd#',
    '       ###ddpp#',
    '          ####'
  ];
  const dye={'#':1,W:9,'/':8,a:7,v:5,'8':8,p:30,d:31,r:21,R:19,g:16,t:17,w:6};
  colors.push(0xffd672ee,0xff9a3198,0xffd87641);
  const masks=[
    {...dye,W:28,a:27,w:26,R:24,r:25,g:16,t:17},
    {...dye,W:9,a:17,w:16,R:12,r:36,g:28,t:29},
    {...dye,W:9,a:34,w:35,R:35,r:34,g:28,t:29}
  ];
  const curl=['  oo  ',' o##o ','o#  #o','o#oo#o','o#  oo',' o####','  oooo'];
  function boot(x,y,back,tilt) {
    const col=back?3:2;
    const u=back?-1:1;
    function bootpt(dx,dy){return [x+dx*u*cos(tilt)-dy*sin(tilt),y+dx*u*sin(tilt)+dy*cos(tilt)];}
    function shape(c,...ps){
      const pts=[];for(let i=0;i<ps.length;i+=2)pts.push(...bootpt(ps[i],ps[i+1]));
      poly(c,...pts);
    }
    shape(1,-4,6,4,6,5,2,11,0,12,-4,10,-5,-5,-5);
    shape(col,-3,5,3,5,4,1,10,-1,11,-3,-4,-3);
    shape(back?25:26,-3,-3,10,-3,10,-2,-2,-1);
    line(...bootpt(0,-1),...bootpt(7,-2),back?27:28);
    line(...bootpt(-2,4),...bootpt(4,2),back?26:27);
    dot(...bootpt(4,2),29);
  }
  // 肢体锥形截面，沿外缘镶暗边与反光。
  function bone(x,y,X,Y,r,s,sh,mid,hi,edge) {
    const dx=X-x,dy=Y-y,L=Math.max(1,hypot(dx,dy));
    let nx=-dy/L, ny=dx/L;
    if(ny<-.38) {nx=-nx;ny=-ny;}
    const n=Math.ceil(L);
    for(let i=0;i<=n;i++){
      const t=i/n,u=x+dx*t,v=y+dy*t,h=r+(s-r)*t;
      line(u-h*nx,v-h*ny,u+h*nx,v+h*ny,1);
    }
    for(let i=1;i<n;i++){
      const t=i/n,u=x+dx*t,v=y+dy*t,h=r+(s-r)*t-1;
      line(u-h*nx,v-h*ny,u+h*nx,v+h*ny,sh);
      line(u-h*.26*nx,v-h*.26*ny,u+h*nx,v+h*ny,mid);
      line(u+h*.58*nx,v+h*.58*ny,u+h*nx,v+h*ny,hi);
      if(edge&&t>.29&&t<.73)dot(u+h*nx,v+h*ny,edge);
    }
  }
  function joint(x,y,X,Y,a,b,d) {
    const l=Math.max(.01,hypot(X-x,Y-y)), dx=(X-x)/l,dy=(Y-y)/l;
    const m=Math.max(-a,Math.min(a,(a*a-b*b+l*l)/(2*l)));
    const n=Math.sqrt(a*a-m*m)*d;
    return [x+dx*m-dy*n,y+dy*m+dx*n];
  }
  function leg(x,y,X,Y,bend,back,tilt=0,hero=0) {
    const [u,v]=joint(x,y,X,Y,22,21,bend);
    bone(u,v,X,Y,5,3.4,1,2,back?3:4,back?4:6);
    const tx=u+(X-u)*.27,ty=v+(Y-v)*.27;
    bone(u,v,tx,ty,6,5,24,26,28,29);
    disk(tx,ty,2,25);dot(tx+1,ty,28);
    boot(X,Y,back,tilt);
    const colors=back?[4,5,6,7]:[5,7,8,9];
    bone(x,y,u,v,hero===2?10:8,hero===2?8:7,...colors);
    if(hero===2)for(let k=0;k<3;k++){
      const a=x+(u-x)*k*.24,b=y+(v-y)*k*.24;
      bone(a,b,a+(u-x)*.26,b+(v-y)*.26,10,9,24,25,27,28);
    }
    disk(u,v,6,1);disk(u,v,5,colors[0]);disk(u+1,v+1,4,colors[2]);
    disk(u+2,v+2,2,colors[3]);
    line(u-4,v-1,u+1,v+3,colors[1]);
    line(u-1,v-4,u+4,v-2,colors[0]);
  }
  function fist(x,y,side) {
    disk(x,y,5,1);disk(x,y,4,24);
    span(x-3,x+2,y+3,27);span(x-3,x+3,y+2,28);
    span(x-2,x+2,y+1,26);
    line(x-3*side,y-1,x+2*side,y,32);
    line(x-2*side,y-3,x+3*side,y-2,31);
    dot(x+3*side,y+2,29);dot(x+3*side,y+1,30);
    dot(x,y+1,24);dot(x-2,y+2,26);dot(x,y-2,24);
  }
  function arm(x,y,X,Y,near,bend=-1,hero=0,wind=0,t=0) {
    const [u,v]=joint(x,y,X,Y,16,17,bend);
    const full=near?14:12;
    disk(x,y,7,1);disk(x,y,6,11);
    bone(x,y,u,v,7,4,10,12,full,15);
    const bx=x+(u-x)*.27,by=y+(v-y)*.27;
    bone(x,y,bx,by,7,7,24,26,28,29);
    line(x-2,y+5,x+3,y+4,29);
    disk(u,v,5,1);disk(u,v,4,11);
    const ex=u+(X-u)*.2,ey=v+(Y-v)*.2;
    const silk=hero===1||hero===3;
    if(silk){
      const flow=wind*6+sin(t*5+X*.016)*2;
      const lap=Math.max(2,Math.min(22,ey-4));
      poly(1,u-4,v+2,u+4,v+4,X+2,Y+1,ex+5-flow,ey-lap,ex-9-flow,ey-lap+2,u-7,v-4);
      poly(12,u-3,v+1,u+4,v+3,X,Y+1,ex+4-flow,ey-lap+1,ex-8-flow,ey-lap+3,u-6,v-3);
      line(ex+5-flow,ey-lap,ex-8-flow,ey-lap+2,28);
      line(ex+3-flow,ey-lap+2,ex-7-flow,ey-lap+4,15);
      bone(x,y,u,v,6,7,11,13,15,17);
      bone(ex,ey,X,Y,7,4,12,14,16,17);
      for(let m=0;m<5;m++)disk(u+2*cos(m*1.256),v+2*sin(m*1.256),1,hero===1?9:16);
      disk(u,v,1,28);
    }else bone(ex,ey,X,Y,hero===2?7:5,hero===2?5:4,24,26,27,29);
    for(const t of silk?[.83]:[.1,.53,.83]){
      const a=ex+(X-ex)*t,b=ey+(Y-ey)*t;
      bone(a,b,a+(X-ex)*.17,b+(Y-ey)*.17,5.1,5,24,25,27,28);
      dot(a,b,28);
    }
    fist(X,Y,X>=x?1:-1);
  }
  // 飘带越接近末梢，相对固定端的运动延迟越明显。
  function strip(x,y,length,fn,shade,edge=true){
    let prev;
    for(let i=0;i<=length;i++){
      const t=i/length,[h,w]=fn(t);
      const top=R(y+h),bot=R(y+h-w),X=R(x-i);
      if(edge){
        const a=prev?Math.max(top,prev[0]-1):top;
        const b=prev?Math.min(bot,prev[1]+1):bot;
        for(let j=b-1;j<=a+1;j++)dot(X,j,1);
      }
      for(let j=bot;j<=top;j++)dot(X,j,shade((top-j)/Math.max(1,top-bot),t));
      prev=[top,bot];
    }
  }
  function coat(x,y,t,wind) {
    const L=R(43+wind*4),w=sin(t*4);
    strip(x-1,y-2,L+8,u=>[-u*(20-23*wind)+sin(u*6-t*4)*u*3,(1-u)*19+2],
      (v,u)=>v<.13?13:v<.44?11:10);
    strip(x-3,y,L,u=>[-u*(14-19*wind)+sin(u*5.4-t*4)*u*2,15+sin(u*4)*6-u**6*13-7*wind],
      (v,u)=>v>.9||u>.87&&v>.73?27:v>.84?25:v<.14?14:v<.33?13:v<.74?12:11);
    const x1=x-L*.68,y1=y-10+(-14+19*wind)*.68+wind*5+sin(3.67-t*4)*1.36;
    sprite(curl,R(x1),R(y1),{o:27,'#':26});
    line(x1+4,y1-7,x1+11,y1-3,26);
    dot(x1+1,y1,29);
    poly(1,x-6,y+1,x+7,y+2,x+11,y-16,x-5,y-21);
    poly(12,x-5,y,x+6,y+1,x+9,y-15,x-4,y-19);
    line(x+4,y-1,x+9,y-14,27);line(x+9,y-14,x+2,y-17,28);
    line(x,y,x-7+w*2,y-23,19);line(x+2,y,x-5+w*2,y-19,21);
    disk(x-4+w*2,y-18,1,28);
  }
  function mane(x,y,t,w) {
    // 发簪上的碎发和三束发尾有各自的轨迹。
    const d=t*5.8;
    for(let i=0;i<3;i++){
      const L=R(38+w*16+6*sin(i*3.9+1));
      strip(x,y,L,u=>[
        10*sin(PI*Math.min(1,u*1.9))*(1-u)+u*(5-i*4-10*(1-w))+
          (sin(u*7-d+i*.7)-.22)*u*(4.5+i)-u**9*(i*3),
        (1-u**1.5)*(10-i*1.4)+.25
      ],(v,u)=>v>.78?i===2?4:5:v>.52?6:v>.32?7:v>.12?8:9);
    }
    strip(x,y+2,31,u=>[8*sin(PI*u)+sin(7*u-d)*u*3,6*(1-u)],v=>v>.79?5:v>.42?7:9);
    disk(x,y,5,1);disk(x,y,4,18);disk(x-1,y+1,3,21);
    line(x-3,y,x-1,y+3,23);dot(x+2,y+2,29);
  }
  function scarf(x,y,t,w,hero) {
    const phase=t*5.5;
    for(let i=1;i>=0;i--){
      const length=R((hero===1?47:hero===2?58:hero===3?52:67)+w*14-i*10);
      const wave=u=>sin(u*7.3-phase+i*2)*Math.min(1,u*4)*(4+3*u)-u*(1-w)*i*23+u*w*(i?7:12);
      strip(x,y+1,length,u=>[wave(u),(hero===1||hero===3?.45:1)*(5+sin(u*5)*1.6+u*7-u**8*9)],
        (v,u)=>v>.84?18:v>.5?i?19:20:v>.12?i?20:21:v<.05?23:22);
      if(i) {
        for(let j=0;j<Math.min(15,length*.28);j++){
          const u=.65+j/length;
          const b=y+wave(u)-4;
          dot(x-u*length,b+sin(j*.7)*2,27);
          dot(x-u*length,b-3+sin(j*.7)*2,26);
        }
      }
    }
  }
  // 关键点依次为髋、领口、两拳、两踝，原点在双脚之间，向上为正。
  const ready=[0,37,4,57,-24,33,31,42,-31,5,29,5];
  const crouch=[-2,28,10,45,-27,34,22,22,-35,5,25,5];
  const airborne=[0,38,5,58,-28,61,35,64,-22,15,17,34];
  const poses={
    run:[
      [0,34,13,53,37,52,-24,45,24,5,-29,18],
      [0,30,12,50,29,41,-20,37,8,5,-31,22],
      [0,33,12,52,-3,26,11,31,-9,5,-14,27],
      [0,38,13,57,-22,41,37,53,-27,9,11,22],
      [0,34,13,53,-24,45,37,52,-29,18,24,5],
      [0,30,12,50,-20,37,29,41,-31,22,8,5],
      [0,33,12,52,11,31,-3,26,-14,27,-9,5],
      [0,38,13,57,37,53,-22,41,11,22,-27,9]
    ],
    // 前手探路、后手撩拳、转胯蹬腿。蓄力和收招比挥击用的帧数更多。
    strike:[
      [[0,ready],[.17,[-5,30,-4,51,-23,38,16,46,-31,5,27,10]],
       [.23,[-1,27,6,45,-14,34,30,51,-31,5,34,8]],
       [.34,[8,29,24,46,2,33,64,43,-31,5,40,5]],
       [.49,[9,28,25,45,1,32,63,41,-31,5,40,5]],
       [.72,[3,31,12,50,-6,43,34,47,-26,8,36,5]],[1,ready]],
      [[0,ready],[.15,[-6,25,5,39,-9,20,32,50,-31,5,28,7]],
       [.225,[-1,25,13,40,13,23,34,49,-31,5,34,8]],
       [.34,[9,32,22,50,58,51,30,34,-28,6,38,5]],
       [.46,[9,37,17,58,43,78,25,39,-24,9,38,5]],
       [.62,[7,33,11,54,31,65,24,40,-25,8,37,5]],
       [.82,[2,32,4,53,-10,39,28,47,-30,5,31,5]],[1,ready]],
      [[0,ready],[.12,[-8,30,-6,51,-26,50,20,54,-24,5,16,13]],
       [.235,[-3,37,-11,58,-31,63,17,61,-12,5,12,37]],
       [.34,[13,38,-4,51,-37,48,15,35,-12,5,63,45]],
       [.48,[14,37,-5,50,-38,49,14,35,-12,5,63,43]],
       [.67,[3,33,-4,54,-27,48,24,56,-12,5,23,24]],
       [.82,[1,26,14,41,-11,25,26,30,-29,5,34,5]],[1,ready]]
    ],
    // 蹬地、送胯、挑拳。左膝跟拳，挥空时落回原地。
    rise:[[0,ready],[.18,[-6,24,6,39,-24,30,16,10,-31,5,22,5]],
      [.26,[1,29,15,45,-20,31,42,21,-32,5,27,5]],
      [.32,[6,41,12,62,-18,36,43,78,-21,7,21,12]],
      [.45,[5,47,4,70,-21,44,25,100,-12,6,21,35]],
      [.63,[3,46,0,69,-25,50,19,97,-10,6,20,34]],
      [.82,[1,38,4,59,-25,41,29,72,-22,8,21,21]],[1,ready]],
    air:[
      [[0,airborne],[.15,[-4,39,2,60,-32,47,22,49,-21,12,16,30]],
       [.32,[4,39,20,55,4,38,60,55,-32,22,13,22]],
       [.48,[5,38,22,53,5,39,61,52,-34,24,12,20]],
       [.75,[3,39,9,59,-17,39,38,55,-25,13,17,29]],[1,airborne]],
      [[0,airborne],[.15,[-2,40,-5,61,-31,78,28,55,-7,18,27,29]],
       [.25,[0,42,8,62,24,83,14,31,-18,12,26,24]],
       [.32,[2,38,20,51,51,39,26,26,-33,19,14,19]],
       [.49,[4,37,22,48,48,25,24,24,-33,26,7,15]],
       [.78,[2,38,12,56,12,27,34,42,-23,16,12,26]],[1,airborne]],
      [[0,airborne],[.15,[2,40,-6,59,-20,39,24,58,-14,24,21,33]],
       [.32,[10,40,-9,53,-44,48,19,34,-8,14,56,51]],
       [.51,[11,38,-10,51,-45,55,20,36,-7,18,58,42]],
       [.76,[5,37,-4,56,-37,60,28,55,-20,14,33,24]],[1,airborne]]
    ],
    // 蓄力时蜷膝，下降时双拳合击。落地后再播放最后的回弹。
    slam:[[0,airborne],[.22,[-3,35,-4,55,-20,83,15,83,-21,24,17,26]],
      [.41,[-4,41,10,56,36,47,42,49,-26,20,14,27]],
      [.55,[-4,42,12,53,22,18,29,21,-30,24,14,19]],
      [.61,[-3,23,15,34,25,5,33,6,-39,5,13,5]],
      [.71,[-4,22,15,32,24,5,32,6,-39,5,13,5]],
      [.84,[-2,27,12,44,5,17,31,27,-35,5,21,5]],[1,ready]],
    rush:[[0,crouch],[.16,[-3,26,15,39,-21,35,33,43,-38,8,19,5]],
      [.30,[8,30,30,42,62,39,22,24,-31,9,34,5]],
      [.50,[10,28,32,39,65,36,24,23,-28,10,35,5]],
      [.71,[7,28,23,43,43,30,32,26,-31,6,34,5]],[1,ready]],
    skill:[[0,ready],[.14,[-3,32,0,51,11,52,15,51,-30,5,29,5]],
      [.35,[0,38,6,58,-30,74,39,71,-28,5,28,5]],[.6,[0,37,5,57,-29,70,40,66,-29,5,28,5]],[1,ready]],
    dash:[[0,crouch],[.27,[2,24,23,38,-20,36,44,26,-36,11,18,5]],
      [.69,[4,25,24,39,-18,37,46,25,-33,10,23,5]],[1,ready]],
    hurt:[[0,ready],[.26,[-4,33,-14,50,-32,65,16,53,-33,5,23,10]],[1,ready]],
    jump:[[0,crouch],[.38,[0,43,7,65,-25,48,25,87,-15,9,26,30]],[1,[0,38,5,58,-28,61,35,64,-22,15,17,34]]],
    vault:[[0,[-7,31,1,51,18,68,22,68,-6,5,11,23]],
      [.35,[-6,35,8,53,19,30,28,29,-19,13,18,33]],
      [.54,[2,26,15,40,20,6,32,8,-20,8,25,10]],
      [.64,[7,26,19,40,18,13,34,18,-14,11,24,5]],
      [.82,[8,30,17,47,-6,24,36,37,-13,18,9,5]],[1,ready]],
    fall:[[0,[0,38,5,58,-28,61,35,64,-22,15,17,34]],[1,[0,36,4,55,-30,74,32,66,-24,6,22,6]]],
    land:[[0,crouch],[.3,[-1,24,15,39,-25,36,20,8,-36,5,21,5]],[1,ready]]
  };
  function pose(action,phase,seq,t,move) {
    if(action==='crouch')return crouch;
    if(action==='push'){
      const f=phase*2,k=f%1,left=f<1,r=sin(k*PI);
      const foot=-8-36*k,back=-44+36*k;
      return [-14,30+3*r,1,47+2*r,15,29,16,39,
        left?foot:back,left?5:5+9*r,left?back:foot,left?5+9*r:5];
    }
    if(action==='climb'){
      // 支撑侧沿横木保持不动，摆动侧抬膝、再抬手，两个半周期交替。
      const f=phase*2,k=f%1,left=f<1,r=sin(k*PI);
      const low=21-k*16,high=5+k*16+3*r;
      const grip=80-k*16,reach=64+k*16+4*r;
      const shift=cos(phase*2*PI)*2;
      return [shift,36+r,shift,55+r*2,-10-(left?5*r:0),left?reach:grip,
        10+(left?0:5*r),left?grip:reach,-8-(left?0:3*r),left?low:high,
        8+(left?3*r:0),left?high:low];
    }
    if(action==='hang'){
      const w=sin(t*5);
      return [-6+w,30,0,50,17,68,22,68,-7+2*w,5,11,21+w];
    }
    if(action==='slide'){
      const w=sin(phase*PI*2);
      return [-5,35,-2,55,12,44+w,13,71,-17+w,7,6,22];
    }
    if(action==='run') {
      const p=phase*8,i=Math.floor(p),v=p-i,k=poses.run;
      const l=k[(i+7)%8],a=k[i%8],b=k[(i+1)%8],r=k[(i+2)%8];
      return a.map((x,j)=>x+.5*v*(b[j]-l[j]+v*(2*l[j]-5*x+4*b[j]-r[j]+v*(3*(x-b[j])+r[j]-l[j]))));
    }
    if(action==='row'){
      const w=sin(phase*2*PI),k=cos(phase*2*PI);
      return [w*2,36+k*1.4,7+w*6,55+k*2,18+w*10,46-k*3,17+w*18,25-k*3,-19,5,18,5];
    }
    if(action==='swim'){
      const w=sin(phase*2*PI),k=cos(phase*2*PI);
      return [-8,34+w*2,15,43+w*3,16+32*w,33-18*k+4*w,21-32*w,38+20*k-4*w,
        -49+2*k,29+13*w,-42-2*k,27-13*w];
    }
    let track=poses[action];
    if(action==='strike'){
      if(move==='air')track=poses.air[seq];
      else if(move==='rise'||move==='slam'||move==='rush')track=poses[move];
      else track=poses.strike[seq];
    }
    if(!track) {
      const p=ready.slice(),b=sin(t*4);
      p[1]+=b;p[3]+=b*1.7;p[5]+=sin(t*4+.54)*2;p[7]+=b*2;
      p[4]-=b;p[6]-=b;return p;
    }
    return keyframe(track,phase);
  }
  function keyframe(track,phase){
    let i=1;while(i<track.length-1&&phase>track[i][0])i++;
    const [a,P]=track[i-1],[b,Q]=track[i],k=(phase-a)/(b-a),v=k*k*(3-2*k);
    return P.map((x,j)=>x+(Q[j]-x)*v);
  }
  // 铜、青瓷、朱砂、藤紫。每件衣纹的亮暗层次在调色表里保持相同的顺序。
  const rgba=hex=>0xff000000|parseInt(hex.slice(4)+hex.slice(2,4)+hex.slice(0,2),16);
  colors.push(...'255072 4299ba 93d6da efffff'.split(' ').map(rgba));
  function palette(coat,stream,layers){
    const lut=colors.slice();
    lut.splice(10,8,...coat.split(' ').map(rgba));
    lut.splice(18,6,...stream.split(' ').map(rgba));
    lut.splice(4,5,...layers.split(' ').map(rgba));
    return lut;
  }
  const attire=[colors,
    palette('07232b 10444b 178070 319576 7ec089 9addad bcefc4 feffdb','083456 12736f 2bae93 71e6b7 bdfadc edffed','1b405d 437887 83bdc6 b9ebe3 edfff0'),
    palette('381420 682d18 994e1d ce7420 ec992b ffbe46 ffe670 fff7a1','3e0b28 721331 a71736 d52d31 ff5832 ffa951','392034 692730 913331 d65533 f59745'),
    palette('150c27 271740 38235c 66368f 9454c9 b681ed d29afa f8dcff','361247 5f227c 8733ad b85cd7 dd92fc ffd8ff','301948 55216b 7336a2 a862d2 e5b0ff')
  ];
  // 花旦、净角、刀马旦的眉目和额饰。留白处透出发髻与鬓发。
  const brows=[
    '      #######',
    '    ##vVhhVvv##',
    '   #vVHHvVhvVVv#',
    '  #vVhVv#hvvhvvV#',
    ' #vVhvvhvv#vVhv#v#',
    ' #vhhvvv##vvVhvFv#',
    '#vVhvvvhvv#vhvFFv#',
    '#vhhv#vhvv#vvFrrF#',
    '#vhv##vvv#vFFv#FF#',
    '#vv##vhvv#FFFfF##F#',
    ' #v#vvhv#fFFFFFppp#',
    ' #vv#vhv#fFFF#FF##F#',
    '  #vw#vvpfFFFF###FF#',
    '  #v##vwpfFFFF#WC#F#',
    '   #v#vwpFpFFF#CC#p#',
    '   #vv#vpppFFFFvvFF#',
    '    #v#vpFFFpppFFFFF#',
    '    #v##vpFFFppFFpp#',
    '     #v#vpFFFFFFFFF#',
    '       #vppFFFFFrr#',
    '       #v#ppFFFFF#',
    '        #p##ppFF#',
    '         #pp####',
    '          ###'
  ];
  const warrior=[
    '     #############',
    '    #rrrrrrrrrrR##',
    '   #rrRRRRRRRRRrrr#',
    '  #rrRRRrrrRrrrrrrr#',
    '  #rRRrrrrrrrrrrooo#',
    ' #rRRrrrroorroorrrr#',
    ' #rrrooorrroooorrrr#',
    ' #rrrroroorrrooooff#',
    ' #rrrroooorrrroofff#',
    ' #rorroooooooppffff#',
    ' #roor#vvvpppfpppp#',
    ' #rror#vv#pffvvppff#',
    ' #oror#vpff###vvpff#',
    ' #orr#vpfpp#########',
    ' #oro#pppffpfffv###p#',
    ' #or#vpfppffp#WW##pf#',
    ' #oo#vppppppff###pppf#',
    ' #ro##prrpppffffpppff#',
    '  #ov#prrrpppppppppp#',
    '  #ov#vrrrRppprrrRRr#',
    '   #v#vRrrrRRRr####rr#',
    '    #v#vRrrRrrrpppr#',
    '      #vvRrRRRrrrr#',
    '       ##vRRRrrrr#',
    '         ########'
  ];
  function hair(x,y,t,wind,h,mask){
    if(h===0){mane(x-4,y+19,t,wind);return;}
    if(h===2){
      // 金箍束发，赤髯随步伐上下摆动。
      for(let i=0;i<3;i++){
        const len=R(22+wind*11-i*4);
        strip(x-1,y+20,len,u=>[sin(PI*u)*6+u*(1-i*7)+sin(u*6-t*7)*u*3,2+(1-u)*(9-i)],
          v=>v>.73?18:v>.41?20:v>.14?21:23);
      }
      disk(x-6,y+28,8,1);disk(x-6,y+28,7,18);
      disk(x-6,y+30,5,19);line(x-11,y+28,x-6,y+34,21);line(x-9,y+28,x-4,y+34,22);
      line(x-13,y+25,x,y+28,27);line(x-13,y+26,x,y+29,29);
    }else if(h===1){
      for(let i=0;i<2;i++){
        const u=x+(i?-8:6),v=y+20+i*2;
        strip(u-1,v,26+i*5,w=>[2+sin(w*6-t*6+i)*w*4-w*(16+8*i-22*wind),3-w],w=>w>.5?14:16);
        disk(u,v,7,1);disk(u,v,6,3);disk(u+1,v+1,5,2);
        line(u-4,v+2,u-1,v+5,5);line(u-4,v+1,u-1,v+4,4);
        line(u-5,v-4,u+6,v-1,15);line(u-4,v-5,u+5,v-3,28);
        for(let k=0;k<4;k++)disk(u-3+R(cos(k*PI/2)*2),v-3+R(sin(k*PI/2)*2),1,9);
        disk(u-3,v-3,1,27);
      }
    }else{
      for(let i=0;i<5;i++){
        const L=R(53+wind*19-9*cos(i*3));
        strip(x-3,y+16-i*2,L,u=>[9*sin(PI*u)+u*(4-i*3-22*(1-wind))+sin(u*7-t*5+i)*u*5,
          13*(1-u**1.6)+.4],(v,u)=>v>.8?1:v>.5?2:v>.31?3:v>.1?4:i%2?6:5);
      }
      disk(x-5,y+22,8,1);disk(x-5,y+23,7,3);
      for(let i=0;i<4;i++){
        const u=x-9+i*3;
        line(u,y+18,u-5,y+27+i,28);line(u+1,y+18,u-3,y+26+i,26);
        dot(u-4,y+26+i,29);
      }
      line(x-14,y+22,x+1,y+18,26);line(x-14,y+23,x+1,y+19,29);
      ringGem(x-10,y+22,mask);
    }
  }
  function ringGem(x,y,mask){
    const c=[21,28,16,34][mask+1]||21;
    disk(x,y,4,1);disk(x,y,3,28);disk(x,y,2,c);dot(x+1,y+1,9);
  }
  function portrait(h,u,v,t,mask){
    const x=R(u),y=R(v);
    if(h===0){sprite(face,x-6,y+23,masks[mask]||dye);return;}
    const hair={'#':1,v:2,V:3,h:4,H:5,p:31,f:32,F:30,W:9,C:15,r:h===3?34:21,w:27};
    if(h===2){
      sprite(warrior,x-9,y+26,{'#':1,v:2,p:31,f:30,W:9,r:20,R:22,o:25,G:27,Y:29});
      ringGem(x-6,y+26,mask);
      for(let i=0;i<3;i++){
        const a=x+3+i*3,b=y+6;
        for(let j=0;j<16-i*3;j++){
          const h=R(a-j*.36+sin(t*5+j*.5+i)*j*.11);
          span(h-3,h+2,b-j,1);span(h-2,h+1,b-j,19);dot(h+1,b-j,21);
        }
      }
    }else{
      sprite(brows,x-6,y+23,hair);
      if(h===1){
        ringGem(x-5,y+16,mask);
        line(x-4,y+13,x-4,y+1,27);disk(x-4,y+1,2,16);dot(x-3,y+1,9);
      }else{
        line(x-4,y+16,x+10,y+19,13);line(x-1,y+16,x+9,y+18,27);
        ringGem(x+2,y+20,mask);
        line(x+1,y+12,x+3,y+1,2);line(x+2,y+11,x+4,y+2,5);
      }
    }
  }
  function robe(hero,x,y,wind,t){
    if(hero===1||hero===3){
      const sway=R(sin(t*4)*2-12*wind);
      for(let i=0;i<2;i++){
        const a=x+8-12*i,h=Math.max(7,Math.min(31,y-3-5*i-8*wind));
        const b=y-h+2;
        poly(1,a-16,y-1,a+2,y,a+7+sway,b+3,a-12+sway,b,a-28+sway,b+5);
        poly(12,a-15,y-2,a+1,y-1,a+6+sway,b+4,a-12+sway,b+1,a-27+sway,b+5);
        poly(13,a-6,y-2,a,y-1,a+4+sway,b+6,a-7+sway,b+3);
        line(a-24+sway,b+5,a-10+sway,b+2,15);
        line(a-11+sway,b+2,a+4+sway,b+5,17);
        line(a+4+sway,b+5,a+1,y-2,28);
        disk(a-10+sway,b+6,2,15);dot(a-10+sway,b+6,29);
      }
    }else if(hero===2){
      for(let i=0;i<3;i++){
        const h=12-i*3;
        poly(1,x-16,y-1,x+13,y-1,x+15,y-h,x+6,y-h-4,x-14,y-h-2);
        poly(24,x-15,y-2,x+12,y-2,x+14,y-h,x+6,y-h-3,x-13,y-h-1);
        line(x-13,y-h,x+6,y-h-2,27);line(x+6,y-h-2,x+14,y-h,28);
        for(let j=0;j<5;j++)dot(x-9+j*4,y-h+1,29);
      }
    }
  }
  function torso(hero,u,v,x,y,t){
    if(hero===2){
      for(let i=0;i<3;i++){
        const a=(x-u)*i*.22+u,b=v-9-i*4;
        poly(1,a-11,b+3,a+9,b+3,a+9,b-1,a+3,b-4,a-11,b-2);
        poly(12,a-10,b+2,a+8,b+2,a+8,b,a+3,b-3,a-10,b-1);
        line(a-9,b+1,a+7,b+1,15);line(a-8,b,a+4,b-2,27);
        for(let j=-6;j<9;j+=5)dot(a+j,b+1,29);
      }
    }else if(hero){
      line(x+1,y+1,u-6,v-3,15);line(x+2,y+2,u-5,v-2,17);
      line(x-5,y+2,u+3,v-3,16);line(x-6,y+3,u+2,v-4,14);
      for(let i=0;i<3;i++){
        const a=x+6+i,b=y-4-i*4;
        line(x+6,y,a+sin(t*6+i)*2,b,27);dot(a,b,29);
      }
    }
  }
  function pauldron(x,y){
    disk(x,y,10,1);disk(x,y,9,25);disk(x,y+1,8,27);disk(x+1,y+2,6,28);disk(x+1,y+1,5,26);
    disk(x+2,y,3,24);disk(x+3,y+1,2,27);dot(x+4,y+2,29);
    line(x-7,y+4,x-2,y+8,29);
    for(let i=0;i<3;i++){
      const a=x-9+i*2,b=y-4-i*3;
      line(a-1,b,a+9,b-1,25);line(a,b-1,a+10,b-2,27);dot(a+6,b-1,28);
    }
  }
  // 武器关键帧由领口相对坐标、刃向角和扇面展开量组成。出手帧跟随战斗判定。
  const grips=[
    null,[21,-15,28,1],[15,-16,16,1],[20,-15,54,1],[23,-16,13,.82],[16,-19,39,1]
  ];
  // 髋、领、双踝。枪先拧腰再直送，刀剑用腰带臂，锤落时屈膝沉肩。
  const stance=[0,37,4,57,-31,5,29,5];
  const lunge=[[0,stance],[.17,[-8,29,-7,50,-31,5,27,11]],
    [.235,[-4,25,4,44,-31,5,35,10]],[.34,[10,27,27,42,-31,5,41,5]],
    [.5,[11,26,28,40,-31,5,41,5]],[.72,[4,30,12,49,-25,7,36,5]],[1,stance]];
  const cross=[[0,stance],[.175,[-6,25,5,41,-31,5,27,7]],
    [.23,[0,26,13,42,-31,5,36,7]],[.34,[8,31,23,48,-30,5,37,5]],
    [.48,[8,35,13,57,-25,9,37,5]],[.69,[3,31,6,52,-26,6,33,5]],[1,stance]];
  const chop=[[0,stance],[.13,[-6,33,-12,55,-31,5,19,12]],
    [.205,[-5,34,-9,57,-31,5,28,17]],[.27,[1,31,10,51,-31,5,39,9]],
    [.34,[8,27,23,44,-31,5,41,5]],[.46,[9,23,27,36,-31,5,41,5]],
    [.64,[6,25,19,42,-28,6,39,5]],[.81,[2,28,8,48,-28,7,32,5]],[1,stance]];
  const crush=[[0,stance],[.12,[-6,26,-3,45,-31,5,22,9]],
    [.23,[-6,36,-13,58,-31,5,20,19]],[.285,[0,32,8,51,-31,5,36,8]],
    [.34,[8,24,22,40,-31,5,42,5]],[.44,[9,20,26,33,-31,5,42,5]],
    [.59,[9,23,23,38,-31,5,42,5]],[.76,[4,25,14,43,-24,8,38,5]],
    [.87,[1,29,6,50,-29,5,30,5]],[1,stance]];
  const footwork=[null,[lunge,cross,chop],[lunge,cross,lunge],[chop,cross,chop],
    [lunge,cross,chop],[chop,cross,crush]];
  const cuts=[
    [[0,0,0,0],[.18,0,1,79],[.24,14,9,62],[.34,35,-2,3],[.5,32,-13,-17],[.72,14,-16,-22],[1,0,0,0]],
    [[0,0,0,0],[.19,7,-21,-22],[.25,23,-17,-11],[.34,35,-9,9],[.51,24,16,61],[.7,13,7,77],[1,0,0,0]],
    [[0,0,0,0],[.18,-5,18,124],[.25,12,17,82],[.34,35,-3,4],[.49,29,-9,-27],[.68,23,-12,-19],[1,0,0,0]]
  ];
  const thrust=[
    [[0,0,0,0],[.205,1,-7,1],[.34,35,-3,1],[.51,34,-2,2],[.73,6,-8,9],[1,0,0,0]],
    [[0,0,0,0],[.19,9,-15,-16],[.34,34,-9,4],[.48,28,5,32],[.67,17,3,42],[1,0,0,0]],
    [[0,0,0,0],[.135,4,3,27],[.237,-3,-3,6],[.34,39,-1,-2],[.61,35,-4,-4],[.81,7,-10,9],[1,0,0,0]]
  ];
  const saber=[
    [[0,0,0,0],[.17,3,18,118],[.23,19,15,73],[.34,33,-7,0],[.49,30,-14,-19],[.73,17,-17,-12],[1,0,0,0]],
    cuts[1],
    [[0,0,0,0],[.19,-11,21,146],[.26,10,19,96],[.34,34,-5,-3],[.48,27,-9,-33],[.73,26,-12,-19],[1,0,0,0]]
  ];
  const cleave=[
    [[0,0,0,0],[.19,-4,19,134],[.26,17,17,77],[.34,30,-14,-24],[.48,26,-7,-23],[.69,23,-10,-19],[1,0,0,0]],
    [[0,0,0,0],[.19,12,-20,-8],[.34,33,-12,4],[.51,21,13,57],[.71,14,10,75],[1,0,0,0]],
    [[0,0,0,0],[.14,-10,12,138],[.24,-3,25,126],[.285,20,17,65],[.34,30,-12,-21],[.48,25,-6,-20],[.69,24,-13,-17],[.84,16,-18,-3],[1,0,0,0]]
  ];
  const flourish=[
    [[0,0,0,0],[.16,7,-1,37],[.34,38,-5,4],[.5,35,-7,-9],[.69,26,-8,-14],[1,0,0,0]],
    [[0,0,0,0],[.18,19,-19,-15],[.34,36,-11,9],[.52,27,8,60],[.75,24,4,49],[1,0,0,0]],
    [[0,0,0,0],[.15,9,15,111],[.34,36,-6,-4],[.49,35,-12,-13],[.75,27,-15,-41],[1,0,0,0]]
  ];
  const finishers={
    rise:[[0,0,0,0],[.18,18,-22,-11],[.24,24,-20,-9],[.32,30,6,31],[.45,20,21,57],[.61,18,20,67],[.8,21,3,51],[1,0,0,0]],
    rush:[[0,0,0,0],[.13,4,-9,16],[.3,36,-5,1],[.55,36,-5,3],[.76,24,-9,5],[1,0,0,0]],
    slam:[[0,0,0,0],[.18,-6,24,117],[.34,19,16,62],[.52,30,-11,-7],[.61,22,-17,-16],[.75,22,-16,-13],[1,0,0,0]],
    skill:[[0,0,0,0],[.15,14,-2,57],[.34,34,4,18],[.56,33,4,25],[.85,27,1,37],[1,0,0,0]],
    dash:[[0,0,0,0],[.2,23,-12,8],[.75,24,-11,9],[1,0,0,0]]
  };
  const mix=(a,b,k)=>a+(b-a)*k;
  const unit=k=>Math.max(0,Math.min(1,k));
  function equip(points,weapon,action,move,phase,seq,t){
    if(!weapon||['climb','push','row','vault','hang','slide','swim'].includes(action))return points;
    const p=points.slice(),base=grips[weapon],two=weapon===2||weapon===5;
    const hit=action==='strike'||action==='skill',run=action==='run';
    const f=run?phase*2*PI:t*3.7;
    let dx=base[0]+(run?6*sin(f):.9*cos(f)),dy=base[1]+(run?-2+5*cos(f):sin(f)),angle=base[2]+(run?-13+sin(f)*5:sin(f)*2),open=base[3];
    if(action==='jump'||action==='fall'){angle-=22;dy+=6;}
    if(run&&weapon===4)open=.56+.16*cos(f);
    if(action==='crouch'||action==='land'||action==='hurt'){dy+=4;angle+=21;}
    const track=hit?finishers[action==='skill'?'skill':move]||[null,cuts,thrust,saber,flourish,cleave][weapon][seq]:action==='dash'?finishers.dash:null;
    if(track){
      let i=1;
      while(i<track.length-1&&phase>track[i][0])i++;
      const a=track[i-1],b=track[i],q=unit((phase-a[0])/(b[0]-a[0]));
      const k=q*q*(3-2*q);
      const x=(j,v)=>mix(a[0]===0?v:a[j],b[0]===1?v:b[j],k);
      dx=x(1,dx);dy=x(2,dy);angle=x(3,angle);
      if(move==='slam'&&phase>=.46&&weapon===2)angle=Math.max(-11,angle);
      if(move==='slam'&&phase>=.46&&weapon===5){angle=Math.max(-12,angle);dy=Math.max(-11,dy);}
      open=.2+.8*unit((phase-.12)/.2)*unit((.85-phase)/.2);
      if(phase>.85)open=mix(.2,base[3],(phase-.85)/.15);
      if(move==='slam'&&weapon===4&&phase>.46){angle=Math.max(0,angle);open=Math.min(.48,open);dy=Math.max(-9,dy);}
      if(action==='strike'&&(!move||move==='light')){
        const f=keyframe(footwork[weapon][seq],phase);
        for(let j=0;j<4;j++){p[j]=f[j];p[j+8]=f[j+4];}
      }else if(action==='strike'&&move==='air'&&seq===2){
        const q=unit(phase/.21)*unit((1-phase)/.28);
        p[2]+=q*22;p[1]-=q*3;p[3]-=q*8;
        p[8]-=q*13;p[10]=mix(p[10],14,q);p[11]=mix(p[11],26,q);
      }
    }
    if(weapon===4&&p[3]+dy<33)angle=Math.max(16,angle);
    const theta=angle*PI/180;
    let x=p[2]+dx,y=p[3]+dy;
    if(weapon===5&&hit)y=Math.max(y,14*Math.abs(cos(theta))-40*Math.min(0,sin(theta)));
    // 前手持刃，双手长柄的后手始终落在同一直线上。
    if(two){
      const d=weapon===5?15:22;
      p[6]=x-d*cos(theta);p[7]=y-d*sin(theta);
    }else if(!run){
      const extend=track?sin(phase*PI):0;
      p[6]=p[2]-13-10*extend;p[7]=p[3]-18+9*extend;
    }
    p[4]=x;p[5]=y;
    return p.concat(theta,open);
  }
  const ghosts=[];
  for(const tone of ['99f3ff','ff9455','ffd466','77fade','ffa851','ffb35e']){
    const rgb=rgba(tone)&0xffffff;
    ghosts.push(Array.from({length:70},(_,i)=>(i===1?0x48000000:0x24000000)|rgb));
    for(const color of attire){
      color.push(0x3a000000|rgb,0x80000000|rgb,0xd8000000|rgb,0xefffffff);
    }
  }
  // 胯部随蹬地推进，后脚前半段钉在地面；踩实前脚之后才提后脚跟。
  function brace(p,pts,weapon,phase,seq){
    // 格挡在起手时架刃，末段回到原姿态。跑动中仅调整肩、肘与握点。
    const guard=p.guardTime??(p===window.journey?.p?window.journey.role.guard:0);
    if(guard>0&&['idle','run','land','crouch'].includes(p.action)){
      const q=unit(guard*18)*unit((.34-guard)*14),still=p.action!=='run';
      const pole=weapon===2||weapon===5,angle=weapon===2?1.20:1.36;
      const hold=pole?22:0,base=weapon?40:53;
      const pose=[-5,29,-2,51,25,base,pole?25-hold*cos(angle):12,pole?base-hold*sin(angle):42,-32,5,29,5,angle,1];
      for(let i=0;i<pts.length;i++)if(still||i<8||i>=12)pts[i]=mix(pts[i],pose[i],q);
    }
    if(p.move==='light'&&p.grounded){
      const u=unit((.73-phase)/.29),lead=unit((1-phase)/.26);
      const drive=Math.min(12,Math.max(-8,p.plant||0))*u;
      pts[8]-=drive*.65;pts[9]+=Math.abs(drive)*.23;
      pts[0]-=drive*.28;pts[1]-=Math.abs(drive)*.14;
      if(weapon||seq!==2)pts[10]-=Math.min(11,Math.max(-6,p.follow||0))*lead;
    }
    if(!p.recoil||!p.move)return pts;
    const peak=({rise:.32,slam:.61,air:.32,rush:.30})[p.move]??.34;
    const k=sin(Math.PI*unit((phase-peak)/.225));
    const weight=k*(weapon===5?4:seq===2?5:3);
    // 击中时肩和手先被弹回，双脚不动。打空则沿原弧挥完。
    pts[2]-=weight;pts[3]-=k*2;
    const hands=weapon?[4,6]:seq===2?[10]:seq===1?[4]:[6];
    for(const j of hands){
      pts[j]-=weight*1.75;
      pts[j+1]+=p.move==='rise'?-weight:weight*.4;
    }
    return pts;
  }
  // 逐段采样上一小段时间的刃尖和刃脊。横扫形成弧，突刺保留一道笔直的锋芒。
  function swish(p,t,w,phase,seq,action,move,now){
    const slam=move==='slam',start=slam?.32:.17,peak=slam?.61:move==='rush'?.3:.34;
    if(phase<=start||phase>=peak+.225||!w&&action==='skill')return;
    const reach=[6,48,65,45,33,41][w],idx=(w||6)-1,color=41+idx*4;
    const hand=w||move==='rush'||seq===1?4:seq===2?10:6;
    const speed=unit((phase-start)*8)*unit((peak+.225-phase)*6);
    const straight=w===2&&seq!==1&&!slam&&move!=='rise'||move==='rush'||!w&&seq!==1&&move!=='rise'&&!slam;
    const d=Math.min(.22,phase-start),steps=straight?8:16;
    let old,prev;
    for(let i=0;i<=steps;i++){
      const age=d*(1-i/steps),q=phase-age;
      const pts=i===steps?now:equip(pose(action,q,seq,t,move),w,action,move,q,seq,t);
      let x=pts[hand],y=pts[hand+1],r=pts[12]||0;
      const s=sin(r),c=cos(r),dt=age*(p.duration||.24);
      x-=Math.max(-19,Math.min(22,(p.vx||0)*(p.face||1)*dt));y+=Math.max(-17,Math.min(28,(p.vy||0)*dt));
      if(i===steps/2&&phase<peak+.085&&speed>.61){
        const lut=colors;
        colors=ghosts[idx];
        if(w)blade(w,x,y,r,pts[13],t);
        else if(hand===10)boot(x,y,false,.25);
        else fist(x,y,1);
        colors=lut;
      }
      const width=(straight?5:w?9+reach*.2:8)*speed*i/steps;
      const edge=(n,thick=0)=>[x+c*(reach+n)-s*thick,Math.max(2,y+s*(reach+n)+c*thick)];
      const tip=edge(w===5?4:0,straight?-5:1),ridge=edge(straight?0:-width,straight?-5+2*width:3+width*.22);
      if(i){
        const k=unit(i*speed/steps);
        poly(color+(k>.64?1:0),...old,...tip,...ridge,...prev);
        line(...old,...tip,color+(k>.83?3:k>.52?2:k>.26?1:0));
        if(k>.37)line(...prev,...ridge,color+(k>.68?2:1));
      }
      old=tip;prev=ridge;
    }
    if(straight&&speed>.4){
      const x=now[hand]+reach,y=now[hand+1]+sin(now[12]||0)*reach;
      for(const side of [-1,1]){
        const len=(side<0?39:27)*speed,h=y+side*(w?7:10);
        line(x-len-8,h+side*2,x-10,h,color+1);
        line(x-len*.61-6,h,x-6,h,color+2);
        line(x-10,h,x-5,h,color+3);
      }
    }
  }
  // 以握点为原点，刃、护手、缠柄、枪缨共享同一次旋转。
  function blade(w,x,y,angle,open,t){
    const c=cos(angle),s=sin(angle);
    const pt=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
    const ray=(u,v,a,b,col)=>line(...pt(u,v),...pt(a,b),col);
    const ring=(u,v,r,col)=>disk(...pt(u,v),r,col);
    function shape(col,...ps){
      const pts=[];
      for(let i=0;i<ps.length;i+=2)pts.push(...pt(ps[i],ps[i+1]));
      poly(col,...pts);
    }
    const h=[0,-12,-39,-13,-7,-18][w];
    shape(1,h-2,-2,8,-2,8,3,h-2,3);
    shape(24,h,-1,8,-1,8,2,h,2);
    ray(h,1,8,1,w===2?27:26);
    ray(h,2,8,2,w===2?28:27);
    for(let i=h+1;i<4;i+=4)ray(i,-1,i+1,1,w===2?25:20);
    ring(h,0,3,1);ring(h,0,2,27);ring(h,1,1,29);
    if(w===1){
      shape(1,6,-4,37,-3,48,0,37,4,6,5);
      shape(38,7,-3,37,-2,46,0,37,3,7,4);
      shape(40,8,0,46,0,37,3,8,4);
      ray(9,3,37,2,9);ray(7,0,42,0,40);ray(9,-2,34,-2,39);
      shape(1,9,0,11,10,6,8,4,0,6,-8,11,-9);
      shape(26,8,0,10,8,7,7,5,0,7,-7,10,-8);
      ray(8,-7,8,7,28);ring(7,0,3,1);ring(7,0,2,28);ring(7,0,1,16);
      ray(12,-1,13,1,28);ray(16,-1,17,1,28);
      const drift=sin(5*t)*2;
      shape(1,h,0,h-4,-8,h-10+drift,-17,h-11+drift,-12,h-6,-6);
      ray(h,-1,h-5,-8,21);ray(h-5,-8,h-10+drift,-15,22);ring(h-5,-8,2,27);
    }else if(w===2){
      shape(1,3,-2,43,-2,43,3,3,3);
      shape(25,4,-1,44,-1,44,2,4,2);
      ray(4,1,43,1,28);ray(4,0,44,0,27);
      for(const z of [9,12,31,34])ray(z,-1,z,2,24);
      for(let i=0;i<4;i++){
        const u=20-i*3,v=sin(t*8+i)*2+5-i*4;
        shape(1,43,1,38,6-i*2,u,v+1,33,1-i*2,40,-4);
        shape(i<2?21:19,42,0,38,5-i*2,u+2,v+1,33,2-i*2,40,-3);
        ray(37,4-i*2,u+4,v+1,i<2?23:21);
      }
      shape(1,41,-3,48,-5,65,0,48,6,41,3);
      shape(38,43,-2,48,-4,63,0,48,5,43,2);
      shape(40,43,0,63,0,48,5,43,2);
      ray(45,0,59,0,39);ray(47,4,58,1,9);
      shape(1,38,-4,43,-4,43,5,38,5);
      shape(26,39,-3,42,-3,42,4,39,4);ray(39,2,42,2,29);
    }else if(w===3){
      shape(1,6,-6,26,-6,38,-3,45,6,28,4,6,4);
      shape(38,7,-5,26,-5,37,-2,43,5,28,3,7,3);
      shape(40,9,-4,27,-4,38,-1,43,5,36,1,27,0,9,0);
      ray(10,2,27,2,27);ray(26,2,39,3,28);
      ray(11,-4,27,-4,9);ray(27,-4,36,-2,9);ray(36,-2,42,4,9);
      for(const z of [15,21,27]){ring(z,5,2,1);ring(z,5,1,28);}
      shape(1,4,8,5,-8,9,-9,9,8);shape(27,5,7,6,-7,8,-8,8,7);
      ray(6,6,6,-7,29);ring(6,0,2,25);ring(6,0,1,28);
    }else if(w===4){
      const a=.16+open*.89;
      for(let i=0;i<10;i++){
        const left=(i/5-1)*a,right=((i+1)/5-1)*a;
        const r=(z,b)=>[z*cos(b),z*sin(b)];
        shape(1,0,0,...r(34,left),...r(34,right));
        shape(i%2?13:14,...r(10,left),...r(32,left),...r(32,right),...r(10,right));
        shape(i%2?15:16,...r(22,left),...r(30,left),...r(29,right),...r(25,right));
        ray(...r(31,left),...r(31,right),29);
        ray(...r(2,left),...r(31,left),i%2?26:27);
        if(i%3===1)ring(...r(21,left),1,9);
      }
      ray(0,0,32*cos(a),32*sin(a),28);
      ring(5,0,3,1);ring(5,0,2,27);ring(5,1,1,29);
    }else{
      shape(1,2,-3,32,-3,32,4,2,4);shape(25,2,-2,32,-2,32,3,2,3);ray(5,1,24,1,27);
      for(const z of [9,12,18,20])ray(z,-2,z,3,28);
      shape(1,21,-14,38,-14,40,-11,40,12,38,15,21,15,20,8,23,5,23,-4,20,-7);
      shape(24,22,-13,37,-13,39,-10,39,11,37,14,22,14,21,9,24,5,24,-5,21,-8);
      for(const z of [-12,8]){
        shape(26,22,z,37,z,37,z+5,22,z+5);
        ray(22,z+3,37,z+3,28);ray(23,z+4,36,z+4,29);
        ray(35,z,35,z+4,27);
      }
      shape(4,24,-6,38,-6,38,7,24,7);
      shape(6,24,4,37,4,37,7,24,7);ray(25,6,37,6,8);
      ring(31,0,6,1);ring(31,0,5,27);ring(31,0,4,25);ring(31,0,3,20);ring(31,1,2,28);ring(30,2,1,29);
    }
  }
  // 连段切招时也从上一帧的四肢位置接续，出拳前完成过渡。
  const last=new WeakMap();
  function transition(p,t,points){
    if(p.vx===undefined)return points;
    let v=last.get(p);
    if(!v)v={action:p.action,move:p.move,seq:p.seq,points};
    if(v.action!==p.action||p.action==='strike'&&(v.move!==p.move||v.seq!==p.seq)){
      v.from=v.points;v.action=p.action;v.move=p.move;v.seq=p.seq;v.start=t;
      v.duration=['strike','dash','jump','hang','vault'].includes(p.action)?.042:.085;
    }
    if(v.from?.length!==points.length)v.from=null;
    if(v.from){
      const w=t<v.start?1:Math.min(1,(t-v.start+1/120)/v.duration);
      points=points.map((x,i)=>v.from[i]+(x-v.from[i])*w*(2-w));
      if(w===1)v.from=null;
    }
    v.points=points;last.set(p,v);
    return points;
  }
  function drawFighter(ctx,p,time=0,mask=-1) {
    const action=p.action,phase=Math.min(1,Math.max(0,p.phase||0)),seq=p.seq%3||0;
    const role=window.journey?.role,hero=p.hero??role?.hero??0;
    const weapon=(action==='strike'?p.swingWeapon:undefined)??p.weapon??role?.weapon??0;
    colors=attire[hero]||attire[0];
    const joints=pose(action,phase,seq,time,p.move);
    if(hero&&action==='idle'){
      const d=hero===1?5:hero===2?-5:3;
      joints[8]+=d;joints[10]-=d;
      joints[1]+=hero===2?-2:1;
      joints[2]+=hero===3?-6:hero===1?-3:0;
      joints[3]+=hero===1?-2:1;
      if(!weapon){
        joints[4]+=hero===2?20:4;
        joints[5]+=hero===1?14:hero===3?6:8;
        joints[7]+=hero===2?6:hero===1?4:13;
      }
    }
    const points=equip(joints,weapon,action,p.move,phase,seq,time);
    const body=transition(p,time,brace(p,points,weapon,phase,seq));
    const [x,y,u,v,hx,hy,jx,jy,ax,ay,bx,by,angle,open]=body;
    const w=action==='run'||action==='dash'?1:action==='strike'||action==='vault'?sin(phase*PI):
      action==='swim'?.75:action==='slide'?.62:action==='climb'||action==='push'?.16:0;
    const climb=action==='climb';
    const swim=action==='swim';
    const kick=!weapon&&action==='strike'&&seq===2;
    const center=u+(u-x)*.26, shoulder=u-6;
    pixels.fill(0);
    if(action==='strike'||action==='skill')swish(p,time,weapon,phase,seq,action,p.move,body);
    leg(x-4,y,ax,ay,climb?-.68:1,true,climb?.08:Math.min(.54,(ay-5)*.12),hero);
    if(!kick&&!swim)leg(x+5,y,bx,by,climb?.68:1,false,climb?-.08:-Math.min(.7,(by-5)*.135),hero);
    coat(x,y,time,w);
    robe(hero,x,y,w,time);
    if(kick)leg(x+5,y,bx,by,1,false,by>14?.31:0,hero);
    if(swim)leg(x+5,y,bx,by,1,false,-2.3,hero);
    arm(u+6,v-4,jx,jy,false,-1,hero,w,time);
    bone(x,y,u,v-2,hero===2?14:9,hero===2?16:11,10,11,13,14);
    poly(12,x-5,y+2,u-8,v-3,u+5,v-1,x+5,y+4);
    line(u+6,v-4,x,y+2,27);line(u+7,v-4,x+1,y+2,28);
    line(u+4,v-4,x-4,y+2,10);line(u-3,v-3,x+3,y+6,10);
    torso(hero,u,v,x,y,time);
    span(x-8,x+8,y+2,1);span(x-8,x+8,y+1,21);
    span(x-9,x+9,y,19);span(x-8,x+8,y-1,1);
    disk(x+2,y+1,3,1);disk(x+2,y+1,2,27);dot(x+2,y+2,29);dot(x+2,y+1,18);
    const shift=Math.min(1,Math.max(0,(hx-u+6)/14))*6;
    scarf(u-4,v-1,time,w,hero);
    hair(center,v,time,w,hero,mask);
    portrait(hero,center,v,time,mask);
    poly(1,u-10,v+2,u-7,v+6,u+11,v,u+7,v-7,u-5,v-4);
    poly(19,u-9,v+2,u-6,v+5,u+10,v,u+6,v-5,u-4,v-3);
    line(u-6,v+3,u+3,v-2,21);line(u-7,v+3,u+4,v-1,22);
    line(u-3,v-2,u+5,v-4,20);line(u+5,v-4,u+9,v,22);
    if(angle!==undefined){
      blade(weapon,hx,hy,angle,open,time);
      if(weapon===2||weapon===5)fist(jx,jy,1);
    }
    arm(shoulder+shift,v-4,hx,hy,true,climb?1:-1,hero,w,time);
    if(hero===2)pauldron(shoulder+shift-1,v-4);
    ink.putImageData(frame,0,0);
    ctx.drawImage(layer,-ox,-oy);
  }
  // 击火和骨骼取相同的姿势。手背、脚尖或锤心到达的位置与画面同步。
  drawFighter.contact=p=>{
    const w=p.swingWeapon??p.weapon??0,seq=p.seq||0;
    const pts=equip(pose('strike',p.phase,seq,0,p.move),w,'strike',p.move,p.phase,seq,0);
    const hand=w||p.move==='rush'||seq===1?4:seq===2?10:6;
    const length=[5,45,61,42,29,32][w],angle=pts[12]||0;
    return {x:p.x+p.face*(pts[hand]+length*cos(angle)),y:p.y-pts[hand+1]-length*sin(angle)};
  };
  return drawFighter;
})();
