'use strict';
// All scenery is rasterized on an integer grid once, then blitted in world space.
window.Masonry=(()=>{
  const {floor,round,ceil,min,max,sin}=Math;
  const colors=s=>s.split(' ').map(c=>'#'+c);
  const ink='#09091a', brass=colors('301a20 683021 a04f21 d8802b ffb744 ffe484 fffbd8'),
    oak=colors('170f20 381a25 713426 9e4f2e d07736 f7b94f ffe998'),
    basalt=colors('100f22 1e1b31 312943 46415a 65566a 8a7274 c9a27c'),
    themes={
      beacon:['081531 13223c 273956 3c5278 607dad 96bcec e7fdff','0c1d32 273252 466283 80a5c7 aadde7 d9f6fa ffffff'],
      miao:['080e1e 101123 142745 254565 335971 5d8a98 aec0a5','071621 11342d 1d5434 357238 6fbe42 bbea59 f3ffac'],
      bamboo:['0b1724 10252c 14383a 33564c 40766b 71a08e b6cf92','051f24 11362a 295932 439340 7dc634 c4e847 fff8a5'],
      ocean:['180e23 231331 3b1d3c 5a3047 975359 da8364 ffd884','210d27 441331 812436 c63734 ef6536 ffac38 ffe27e'],
      shrine:['090b21 111633 1d2647 2e3c64 41547a 6381a2 99b6ca','071825 103136 135041 267952 57a245 96c74d d6e972'],
      wheel:['060e1c 0c1c2d 182e42 24465a 346479 538897 98d2bf','051c26 093334 085447 107955 2eaf65 80d973 d6f18e'],
      forge:['120d22 22142b 352039 532e44 7a4656 aa6258 dd9b6e','28102b 541238 821d36 b63128 df561e fe921b ffd350'],
      skyloom:['130f27 201233 342048 493063 73487a a36997 d59bb4','1f1037 361356 61378b 8952ad b76dc8 efa5eb ffdbff']
    };
  for(const k in themes)themes[k]=themes[k].map(colors);
  const cache=new Map();
  let g,stone,leaf,seed,area=0;
  function rand(n){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return floor(n*seed/4294967296);
  }
  function rect(x,y,w,h,c){
    if(w<=0||h<=0)return;
    g.fillStyle=c;g.fillRect(x,y,w,h);
  }
  function line(x,y,u,v,c,r=1){
    const steps=max(1,Math.abs(y-v),Math.abs(x-u)),o=floor(r/2);
    g.fillStyle=c;
    for(let i=0;i<=steps;i++)g.fillRect(round(x+(u-x)*i/steps)-o,round(y+(v-y)*i/steps)-o,r,r);
  }
  function shine(x,y,r,c){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,grad);
  }
  function stud(x,y,p=brass){
    rect(x-2,y-2,5,5,p[0]);rect(x-1,y-1,3,3,p[2]);
    rect(x-1,y-1,3,1,p[5]);rect(x-1,y,2,1,p[4]);rect(x-1,y-1,1,1,p[6]);
  }
  // Moss on upper stones catches the light. Roots below the ledge fall into shadow.
  function moss(x,y,w,h,light){
    for(let i=0;i<w;i++){
      const n=rand(4)+2+floor(h*(1-Math.abs(i*2/w-1))*.35);
      rect(x+i,y-1,1,n+2,leaf[0]);rect(x+i,y-1,1,n,leaf[1+rand(2)]);
      rect(x+i,y-1-rand(2),1,rand(3)+2,leaf[light+rand(2)]);
      if(!rand(3)){
        let u=x+i;
        const end=y+rand(h)+3;
        for(let k=y+1;k<end;k+=3){
          u+=rand(3)-1;const a=rand(3)-1;
          rect(u,k,1,4,leaf[1]);
          rect(u+a,k,2,rand(4)+1,leaf[2+rand(2)]);
          rect(u+a,k,1,1,leaf[k<y+5?light:3+rand(2)]);
        }
      }
    }
  }
  function brick(x,y,w,h,p){
    rect(x,y,w,h,ink);
    rect(x+1,y+1,w-2,h-2,p[1]);rect(x+2,y+2,w-4,h-5,p[2]);
    rect(x+2,y+1,w-4,2,p[3]);rect(x+1,y+2,2,h-6,p[3]);
    for(let i=0;i<w*h/10;i++){
      const dx=rand(w-8)+2,dy=rand(h-6)+2;
      rect(x+dx,y+dy,rand(4)+1,rand(3)+1,p[1+rand(3)]);
    }
    for(let i=0;i<w/9;i++){
      const dx=rand(w-7)+2;
      rect(x+dx,y+1,rand(4)+1,rand(2)+1,p[3+rand(2)]);
      rect(x+dx,y+h-2-rand(2),rand(4)+1,1,p[rand(2)]);
    }
  }
  // Stepped meander carved into a recessed stone panel.
  function fret(x,y){
    rect(x-2,y-2,38,14,stone[1]);rect(x-1,y-1,36,12,ink);
    for(const offset of [1,0]){
      const c=offset?brass[1]:brass[3],v=y+offset;
      rect(x,v,34,2,c);
      for(const i of [0,17]){
        const a=x+i;
        rect(a,v,2,7,c);rect(a,v+5,9,2,c);rect(a+7,v+3,2,3,c);
        rect(a+12,v+1,2,8,c);rect(a+4,v+8,10,2,c);
        rect(a+4,v+3,4,1,c);
      }
    }
    for(let i=0;i<5;i++)rect(x+rand(30),y,rand(4)+1,1,brass[4]);
  }
  function paving(w,h){
    rect(0,0,w,h,ink);
    const rows=max(1,round(h/27));
    for(let r=0;r<rows;r++){
      const y=round(r*h/rows),bh=round((r+1)*h/rows)-y,count=max(1,round(w/(r?58:42)));
      for(let i=0;i<count;i++){
        const x=round(w*i/count),bw=round(w*(i+1)/count)-x;
        if(bw<10||bh<9)continue;
        brick(x,y,bw,bh,stone);
        rect(x+1,y+2,bw-2,3,stone[1]);
        if(!r&&bw>=39&&bh>=18&&i%3===0)fret(x+floor((bw-34)/2),y+floor((bh-10)/2)+1);
        if(r&&rand(3)===0)moss(x+2,y+1,rand(10)+4,22,3);
      }
    }
    if(rows>1){
      const shade=g.createLinearGradient(0,16,0,h);
      shade.addColorStop(0,ink+'00');shade.addColorStop(1,ink+'ec');
      rect(0,16,w,h-16,shade);
    }
    for(let x=0;x<w-7;x+=13+rand(29)){
      const n=min(w-x,rand(17)+6),depth=rand(10)+3;
      for(let i=0;i<n;i+=2){
        const d=max(2,depth-round(Math.abs(i-n/2)*.8)+rand(3));
        rect(x+i,h-2,2,d,ink);
        rect(x+i,h-2,1+rand(2),d-2,stone[1]);
        if(rand(4)===0)rect(x+i,h-3,2,rand(4)+2,stone[2]);
      }
      if(rand(3)===0)moss(x+1,h-3,n-3,rand(29)+10,2);
    }
    rect(0,0,w,5,brass[0]);rect(0,0,w,3,brass[3]);rect(0,0,w,1,brass[5]);
    for(let x=0;x<w-5;x+=rand(4)+1){
      rect(x,2,rand(4)+1,rand(2)+1,brass[1+rand(4)]);
      rect(x,0,rand(5)+1,rand(2)+1,brass[4+rand(3)]);
      if(!rand(10))rect(x,0,1,4,brass[1]);
    }
    for(let x=rand(42);x<w-20;x+=rand(87)+52)moss(x,2,rand(15)+5,rand(24)+11,4);
  }
  function timber(x,y,w,h,p){
    rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,p[1]);
    rect(x+1,y+1,w-2,h-4,p[3]);rect(x+2,y+1,w-4,1,p[5]);
    for(let i=0;i<w/4;i++){
      const dx=x+2+rand(w-6);
      rect(dx,y+2+rand(h-4),rand(4)+1,1,p[1+rand(4)]);
      if(!rand(3))rect(dx,y+1,rand(4)+1,1,p[2+rand(5)]);
    }
  }
  function post(x,y,h,p){
    rect(x-4,y,9,h,ink);rect(x-3,y+1,7,h-2,p[1]);rect(x-3,y+1,5,h-3,p[3]);
    rect(x-2,y+1,1,h-3,p[5]);rect(x+2,y+2,1,h-3,p[2]);
    for(let i=0;i<h/4;i++)rect(x-2+rand(5),y+2+rand(h-6),1,rand(4)+1,p[2+rand(3)]);
  }
  function deck(w,h,kind){
    const wood=kind==='wood',lift=kind==='lift',p=wood?oak:brass;
    if(wood&&w>=30){
      for(const side of [-1,1]){
        const x=side===1?8:w-9,n=min(23,floor(w*.25));
        line(x,h+n,x+n*side,h,ink,7);line(x,h+n,x+n*side,h,oak[2],4);
        line(x,h+n,x+n*side,h,oak[3],1);
        post(x,h-3,n+7,oak);timber(x-6,h+n-1,13,6,oak);
      }
      timber(0,-20,w,6,oak);timber(0,-10,w,5,oak);
      const count=ceil((w-18)/49);
      for(let i=0;i<=count;i++){
        const x=9+round((w-18)*i/count);
        post(x,-23,25,oak);timber(x-5,-25,11,6,brass);
        timber(x-5,-6,11,6,brass);
        stud(x,-17);
      }
    }
    timber(0,0,w,h,p);
    rect(1,1,w-2,1,brass[5]);rect(1,2,w-2,2,brass[3]);
    for(let x=4;x<w-12;x+=14){
      rect(x,1,1,h-3,p[1]);rect(x+1,1,1,4,p[5]);
      rect(x+3,6,10,h-10,wood?oak[1]:stone[1]);
      rect(x+3,6,9,1,ink);rect(x+3,h-4,10,1,p[3]);
      if(!wood)stud(x+7,9,lift?brass:stone);
    }
    if(wood){
      for(let x=8;x<w-8;x+=42)stud(x,8);
      for(let x=rand(26);x<w-14;x+=rand(52)+59)moss(x,1,8+rand(6),rand(32)+13,3);
    }else if(lift){
      for(const x of [9,w-10]){
        rect(x-8,2,17,h-4,stone[1]);
        for(let i=0;i<2;i++){
          line(x-5,10+i*3,x,5+i*3,brass[5],2);
          line(x,5+i*3,x+5,10+i*3,brass[5],2);
        }
      }
    }
  }
  function rungs(h){
    const rope=colors('180f1c 401d28 7c4230 ab6139 d59253 f3bc73 ffe4a6');
    for(const x of [-13,13]){
      rect(x-2,-5,5,h+5,ink);rect(x-1,-5,3,h+5,rope[2]);
      for(let y=h-3;y>-5;y-=4){
        line(x-1,y+1,x+1,y-1,rope[1]);
        line(x-1,y,x+1,y-2,rope[4]);rect(x-1,y,1,2,rope[5]);
      }
      timber(x-3,-5,7,8,rope);
    }
    for(let y=h-8;y>=0;y-=16){
      timber(-16,y-3,33,6,oak);
      for(const x of [-13,13]){
        rect(x-3,y-4,7,8,ink);rect(x-2,y-3,5,6,rope[2]);
        line(x+2,y-2,x-2,y+2,rope[4],2);
        line(x-2,y-2,x+2,y+2,rope[1],3);
        line(x-2,y-2,x+2,y+2,rope[5],2);
        rect(x-2,y-3,2,1,rope[6]);rect(x+1,y+1,2,2,rope[3]);
      }
    }
  }
  // Traditional cloud scroll in worn bronze.
  function cloud(x,y,s){
    const path=[[0,0],[21,0],[24,-3],[24,-7],[21,-10],[18,-10],[15,-14],[10,-14],[6,-11],[6,-8],[9,-5],[12,-5],[14,-7],[13,-9],[11,-9]];
    for(const [dy,c,r] of [[1,brass[0],4],[0,brass[2],3],[-1,brass[4],1]]){
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[u,v]=path[i];
        line(x+s*a,y+dy+b,x+s*u,y+dy+v,c,r);
      }
    }
  }
  function cracked(w,h,hits){
    const rows=max(1,round(h/46)),strokes=[];
    for(let i=0;i<rows;i++){
      const y=round(i*h/rows),bh=round((i+1)*h/rows)-y;
      const u=rand(3),bw=w-u-rand(3);
      brick(u,y,bw,bh,basalt);
      rect(u+2,y+1,bw-5,2,basalt[4]);rect(u+3,y+1,bw-6,1,basalt[5]);
      for(let j=0;j<12;j++){
        const x=u+3+rand(bw-14);
        rect(x,y+2,rand(8)+1,rand(5)+1,basalt[3+rand(2)]);
        rect(x,y+bh-2,rand(7)+1,1,brass[1+rand(3)]);
      }
      if(bw>40&&bh>24){
        const left=i%3===0;
        cloud(left?u+4:u+bw-4,y+bh-5,left?1:-1);
        moss(left?u+bw-18:u+3,y+2,15,13+rand(13),4);
        if(i===0)moss(u+11,y+1,18,14,5);
      }
    }
    const n=ceil(h/8);
    let a=round(w*.63),b=0;
    for(let i=1;i<=n;i++){
      const x=round(w*(.52+.19*sin(i*.61)+.07*sin(i*1.73)))+rand(5)-2,y=round(i*h/n);
      strokes.push([a,b,x,y,0]);
      if(i%4===3||hits>0&&i%3===1||hits>1&&i%2===0){
        const toward=i%2?-1:1;
        let u=x,v=y;
        for(let j=0;j<5;j++){
          const tx=max(2,min(w-2,u+toward*(rand(6)+2))),ty=max(0,min(h-1,v+rand(14)-7));
          strokes.push([u,v,tx,ty,1+floor(j/3)]);
          u=tx;v=ty;
        }
      }
      a=x;b=y;
    }
    for(const [r,c] of [[9,'#f271121b'],[5,'#ff891544'],[3,'#ff9515'],[1,'#ffffbf']]){
      for(const [x,y,u,v,k] of strokes){
        const width=r+hits-k*2;
        if(width>0)line(x,y,u,v,c,width);
      }
    }
    for(const [x,y,,,k] of strokes)if(!k)shine(x,y,12+hits*2,'#ffbc273f');
    shine(a,b,24,'#ffb418c9');shine(a,b,9,'#ffffbaee');
    rect(2,0,w-4,1,brass[5]);
  }
  function gate(w,h){
    const cx=floor(w/2),cy=floor(h*.52),r=min(21,cx-3);
    rect(0,0,w,h,ink);
    for(let x=4;x<w-4;x+=8)post(x,1,h-2,stone);
    for(const x of [5,w-6]){
      post(x,0,h,brass);
      for(let j=12;j<h-10;j+=14)stud(x,j);
    }
    for(const y of [0,round(h*.18),cy-6,round(h*.78),h-13]){
      timber(0,y,w,13,brass);
      if(w>=39)fret(cx-17,y+1);
      for(const x of [5,w-6])stud(x,y+6);
    }
    for(const s of [-1,1]){
      for(let i=0;i<h*.27-8;i+=7){
        const x=cx+s*(4+round((h*.27-i)*.23)),y=round(h*.18)+11+i;
        rect(x-3,y,7,10,ink);rect(x-2,y+1,5,8,stone[4]);rect(x-1,y+3,3,4,stone[1]);
      }
    }
    for(let y=-r;y<=r;y++){
      const hw=r-Math.abs(y);
      for(const [inset,c] of [[0,ink],[2,brass[y<0?5:2]],[4,brass[3]],[6,brass[0]]]){
        rect(cx-hw+inset,cy+y,hw*2+1-inset*2,1,c);
      }
    }
    rect(cx-6,cy-11,13,14,ink);
    rect(cx-5,cy-10,11,10,brass[3]);rect(cx-3,cy-8,7,8,ink);
    timber(cx-8,cy-3,17,12,brass);rect(cx-1,cy-1,3,3,ink);
    rect(cx,cy+2,1,4,ink);shine(cx,cy,10,'#ff93272f');
  }
  const pad=44;
  function sprite(kind,w,h,theme,hits){
    const key=[kind,w,h,theme,hits].join('/');
    if(cache.has(key))return cache.get(key);
    const c=document.createElement('canvas');
    c.width=w+pad*2;c.height=h+pad*2;
    g=c.getContext('2d');g.translate(pad,pad);
    [stone,leaf]=themes[theme]||themes.shrine;
    seed=31*w+h*141;
    if(kind==='ladder'){g.translate(w/2,0);rungs(h);}
    else if(kind==='wall')cracked(w,h,hits);
    else if(kind==='gate')gate(w,h);
    else if(kind==='stone')paving(w,h);
    else deck(w,h,kind);
    area+=c.width*c.height;
    while(area>4000000&&cache.size){
      const k=cache.keys().next().value,old=cache.get(k);
      area-=old.width*old.height;cache.delete(k);
    }
    cache.set(key,c);
    return c;
  }
  function draw(ctx,b,theme,t=0){
    const {kind,hits=0}=b,x=round(b.x),y=round(b.y),w=round(b.w),h=round(b.h);
    if(w<=0||h<=0)return;
    if(kind==='bridge'){
      // Crop the last section while it extends. Avoid a new texture per width.
      const c=sprite(kind,280,h,theme,0);
      for(let i=0;i<w;i+=280){
        const width=min(280,w-i);
        ctx.drawImage(c,pad,pad,width,h,x+i,y,width,h);
      }
      return;
    }
    ctx.drawImage(sprite(kind,w,h,theme,hits),x-pad,y-pad);
    if(kind==='wall'){
      const alpha=ctx.globalAlpha;
      ctx.save();ctx.fillStyle='#fff6a0';
      for(let i=0;i<9;i++){
        const phase=(t*(.6+i*.03)+i*.73)%1;
        ctx.globalAlpha=alpha*sin(phase*Math.PI);
        ctx.fillRect(x+round(w*(.43+.29*sin(i*34+phase*2))),y+round(h*((i+1)/9)-phase*34),i%3?1:2,2);
      }
      ctx.restore();
    }
  }
  function ladder(ctx,l,theme){
    const h=round(l.h);
    if(h>0)ctx.drawImage(sprite('ladder',34,h,theme,0),round(l.x)-17-pad,round(l.y)-pad);
  }
  return {draw,ladder};
})();
