// 金线 · 狐面匠人。骨骼在局部坐标中运动，像素层按远近遮挡次序逐帧重绘。
window.drawFighter = (() => {
  const W=196, H=134, ox=112, oy=124;
  const layer=document.createElement('canvas');
  layer.width=W; layer.height=H;
  const ink=layer.getContext('2d');
  const frame=ink.createImageData(W,H);
  const pixels=new Uint32Array(frame.data.buffer);
  const colors=[
    '000000','0c0919','19152d','242143','30315a','4b4974','777299','aaa7c7','dbd8eb','fffffc',
    '091629','0c273b','113a51','12556c','17748a','2b9a9f','71cfbb','baf9da',
    '4c0a27','831232','b51a2b','e3332c','ff5830','ff9557',
    '49202c','843a20','b86220','f49c29','ffda59','fff5a1',
    'f3c397','aa5a44','f48b5e','fff6e4'
  ].map(c=>0xff000000|parseInt(c.slice(4)+c.slice(2,4)+c.slice(0,2),16));
  const {round:R,cos,sin,PI,hypot}=Math;
  function dot(x,y,c){pixels[(oy-R(y))*W+ox+R(x)]=colors[c];}
  function span(x1,x2,y,c) {
    const row=(oy-R(y))*W+ox;
    pixels.fill(colors[c],row+R(x1),row+R(x2)+1);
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
  function leg(x,y,X,Y,bend,back,tilt=0) {
    const [u,v]=joint(x,y,X,Y,22,21,bend);
    bone(u,v,X,Y,5,3.4,1,2,back?3:4,back?4:6);
    const tx=u+(X-u)*.27,ty=v+(Y-v)*.27;
    bone(u,v,tx,ty,6,5,24,26,28,29);
    disk(tx,ty,2,25);dot(tx+1,ty,28);
    boot(X,Y,back,tilt);
    const colors=back?[4,5,6,7]:[5,7,8,9];
    bone(x,y,u,v,8,7,...colors);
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
  function arm(x,y,X,Y,near,bend=-1) {
    const [u,v]=joint(x,y,X,Y,16,17,bend);
    const full=near?14:12;
    disk(x,y,7,1);disk(x,y,6,11);
    bone(x,y,u,v,7,4,10,12,full,15);
    const bx=x+(u-x)*.27,by=y+(v-y)*.27;
    bone(x,y,bx,by,7,7,24,26,28,29);
    line(x-2,y+5,x+3,y+4,29);
    disk(u,v,5,1);disk(u,v,4,11);
    const ex=u+(X-u)*.2,ey=v+(Y-v)*.2;
    bone(ex,ey,X,Y,5,4,24,26,27,29);
    for(const t of [.1,.53,.83]){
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
  function scarf(x,y,t,w) {
    const phase=t*5.5;
    for(let i=1;i>=0;i--){
      const length=R(67+w*14-i*10);
      const wave=u=>sin(u*7.3-phase+i*2)*Math.min(1,u*4)*(4+3*u)-u*(1-w)*i*23+u*w*(i?7:12);
      strip(x,y+1,length,u=>[wave(u),5+sin(u*5)*1.6+u*7-u**8*9],
        (v,u)=>v>.84?18:v>.5?i?19:20:v>.12?i?20:21:v<.05?23:22);
      if(i) {
        for(let j=0;j<15;j++){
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
    strike:[
      [[0,ready],[.15,[-6,33,-4,54,-21,42,24,51,-31,5,24,5]],
       [.34,[8,34,17,52,-7,37,58,49,-26,5,34,5]],[.48,[10,32,17,50,-6,36,57,47,-25,5,34,5]],
       [.79,[4,34,12,53,-11,42,33,50,-30,5,31,5]],[1,ready]],
      [[0,ready],[.15,[-4,27,6,43,1,24,31,45,-32,5,28,5]],
       [.34,[7,41,13,62,38,90,27,42,-23,11,26,5]],[.52,[7,42,15,62,36,95,31,45,-21,12,26,5]],
       [.78,[2,36,7,56,22,62,25,44,-27,6,28,5]],[1,ready]],
      [[0,ready],[.16,[0,38,-6,61,-26,44,18,57,-19,5,16,31]],
       [.34,[12,41,-3,56,-34,56,19,42,-8,5,58,58]],[.51,[10,40,-4,56,-29,54,15,43,-7,5,57,53]],
       [.75,[4,34,1,55,-24,40,24,53,-18,5,26,19]],[1,ready]]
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
    let i=1;while(i<track.length-1&&phase>track[i][0])i++;
    const [a,P]=track[i-1],[b,Q]=track[i],k=(phase-a)/(b-a),v=k*k*(3-2*k);
    return P.map((x,j)=>x+(Q[j]-x)*v);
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
    if(v.from){
      const w=t<v.start?1:Math.min(1,(t-v.start+1/120)/v.duration);
      points=points.map((x,i)=>v.from[i]+(x-v.from[i])*w*(2-w));
      if(w===1)v.from=null;
    }
    v.points=points;last.set(p,v);
    return points;
  }
  return function drawFighter(ctx,p,time=0,mask=-1) {
    const action=p.action,phase=Math.min(1,Math.max(0,p.phase||0)),seq=p.seq%3||0;
    const [x,y,u,v,hx,hy,jx,jy,ax,ay,bx,by]=transition(p,time,pose(action,phase,seq,time,p.move));
    const w=action==='run'||action==='dash'?1:action==='strike'||action==='vault'?sin(phase*PI):
      action==='swim'?.75:action==='slide'?.62:action==='climb'||action==='push'?.16:0;
    const climb=action==='climb';
    const swim=action==='swim';
    const kick=action==='strike'&&seq===2;
    const center=u+(u-x)*.26, shoulder=u-6;
    pixels.fill(0);
    leg(x-4,y,ax,ay,climb?-.68:1,true,climb?.08:Math.min(.54,(ay-5)*.12));
    if(!kick&&!swim)leg(x+5,y,bx,by,climb?.68:1,false,climb?-.08:-Math.min(.7,(by-5)*.135));
    coat(x,y,time,w);
    if(kick)leg(x+5,y,bx,by,1,false,by>14?.31:0);
    if(swim)leg(x+5,y,bx,by,1,false,-2.3);
    arm(u+6,v-4,jx,jy,false);
    bone(x,y,u,v-2,9,11,10,11,13,14);
    poly(12,x-5,y+2,u-8,v-3,u+5,v-1,x+5,y+4);
    line(u+6,v-4,x,y+2,27);line(u+7,v-4,x+1,y+2,28);
    line(u+4,v-4,x-4,y+2,10);line(u-3,v-3,x+3,y+6,10);
    span(x-8,x+8,y+2,1);span(x-8,x+8,y+1,21);
    span(x-9,x+9,y,19);span(x-8,x+8,y-1,1);
    disk(x+2,y+1,3,1);disk(x+2,y+1,2,27);dot(x+2,y+2,29);dot(x+2,y+1,18);
    const shift=Math.min(1,Math.max(0,(hx-u+6)/14))*6;
    scarf(u-4,v-1,time,w);
    mane(center-4,v+19,time,w);
    sprite(face,R(center-6),R(v+23),masks[mask]||dye);
    arm(shoulder+shift,v-4,hx,hy,true,climb?1:-1);
    poly(1,u-10,v+2,u-7,v+6,u+11,v,u+7,v-7,u-5,v-4);
    poly(19,u-9,v+2,u-6,v+5,u+10,v,u+6,v-5,u-4,v-3);
    line(u-6,v+3,u+3,v-2,21);line(u-7,v+3,u+4,v-1,22);
    line(u-3,v-2,u+5,v-4,20);line(u+5,v-4,u+9,v,22);
    ink.putImageData(frame,0,0);
    ctx.drawImage(layer,-ox,-oy);
  };
})();
