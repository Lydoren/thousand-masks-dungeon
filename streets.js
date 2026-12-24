'use strict';

// Small, independent encounters. No collision geometry or movement inputs are changed.
window.Streets=(()=>{
  const {sin,cos,abs,min,max,floor,round,sqrt,PI}=Math;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const floorY=278;
  const limit=(v,a,b)=>min(b,max(a,v));
  const spots=[904,629,1168,574,890];
  const names=['木雕小鱼','青瓷铃','锦绣香囊','莲花河灯','狐纹铜镜'];
  const hues=['#ffa743','#53fded','#ff85c5','#ffd061','#b89aff'];
  const tones=['#a1f060','#ff7b29','#ff62b1','#ff9fc9','#80ebff','#8bdfff'];
  const ink='#200f25',cream='#fff5d3',sun='#ffe675';
  const colors={
    K:ink,O:'#ff9338',R:'#ad4323',S:'#df5c20',L:'#ffcc64',Y:'#ffe999',
    W:'#fffce6',P:'#ff7583',T:'#e9b691',D:'#874440',B:'#2c4172',
    C:'#64e8ee',A:'#abefff',H:'#517ccc',G:'#279190',U:'#195067',
    V:'#ff3647',F:'#a31938',I:'#ff86c7',M:'#ad3382',Z:'#7f6ace'
  };
  function dot(g,x,y,col,w=1,h=1){
    g.fillStyle=col;g.fillRect(round(x),round(y),w,h);
  }
  function glint(g,x,y,color,r=2){
    dot(g,x-r,y,color,2*r+1);dot(g,x,y-r,color,1,2*r+1);dot(g,x,y,cream);
  }
  // Tiny hand-pixelled pieces retain crisp edges as the head, paws and tail move separately.
  function sprite(rows){
    let image;
    return (g,x,y)=>{
      if(!image){
        image=document.createElement('canvas');
        image.width=max(...rows.map(s=>s.length));image.height=rows.length;
        const b=image.getContext('2d');
        rows.forEach((row,v)=>[...row].forEach((c,u)=>{
          if(colors[c])dot(b,u,v,colors[c]);
        }));
      }
      g.drawImage(image,round(x),round(y));
    };
  }
  const face=sprite([
    '..KK............KK.',
    '..KOKK........KKOK.',
    '..KOLK.KKKKKKKLOSK.',
    '..KOPKKLLOOOOLKPSK.',
    '..KOPPOOSOSOOSPPPK.',
    '..KSPOOOSOSOOOOPSK.',
    '.KSOLOOOSWSOOOOLSK.',
    '.KSOLOOOWWWOOOOLSK.',
    'KOOOLOOWWWWWOOOOSSK',
    'KSRRLOOWWWWWOOOORRK',
    'KOOOLOOWWWWWOOOOSSK',
    'KSRRWWWWWWWWWWWWRRK',
    '.KOWWPPWWWDWWPPWWK.',
    '.KTWWWWWWKPKWWWWTK.',
    '..KKTTWWWWWWWWTTK..',
    '....KKKTTTTTTKKK...',
    '.......KKKKKK......'
  ]);
  const sit=sprite([
    '....KKKKKKKKK..',
    '...KOLLOOOOWWK.',
    '..KSOSOOWWWWWK.',
    '.KSOOSOOWWWWWK.',
    '.KOOOSOWWWWWWK.',
    'KOSROOOWWWWWWK.',
    'KOOOOLLOWWWWWK.',
    'KOSROOOSWWTWWK.',
    'KOOOOROSWWTWWK.',
    '.KSSSOROWWTWWK.',
    '.KRTTTRWWWTWWTK',
    '..KWWTKWWTKWWTK',
    '..KKKKKKKKKKKKK'
  ]);
  const torso=sprite([
    '...KKKKKKKKKKKKKKKK..',
    '..KLOOLLOOLLOOLLOOSK.',
    '.KOOOSOOOSOOOSOOOOOOK',
    'KOOSOSOOOSOOOSOOOOOOK',
    'KOOSSOOOOSOOOOOOOWWWK',
    'KOOOOOOOOOOOOOWWWWWTK',
    'KSOOOSOOOOOOWWWTWTTK.',
    '.KRSSSSTTTTTTTTTKKK..',
    '..KKKKKKKKKKKKKK.....'
  ]);
  const love=sprite(['.KKK.KKK.','KWWPKPVVK','KWPPVVVVK','KPPVVVVFK','.KVVVVFK.','..KVVFK..','...KFK...','....K....']);
  const paw=sprite(['..FF.FF..','..FF.FF..','FF.....FF','FF.VVV.FF','..VVVVV..','.VVVVVVV.','.FFFFFFF.']);
  function tail(g,t,x,y,running,sitStill){
    // A moving tip travels in a wider arc than the base.
    for(let pass=0;pass<2;pass++){
      for(let i=0;i<=16;i++){
        const u=i/16;
        const a=running?x-i*.79:x-8*sin(u*1.79)+u*u*(3+3*sin(t*2.6));
        const b=running?y+sin(u*4+t*8)*u*2.7-u*5:y+3*sin(u*3.5)-u*u*(sitStill?10:15)+u*sin(t*3);
        if(!pass)dot(g,a-2,b-2,ink,5,5);
        else dot(g,a-1,b-1,i>12?cream:i%5<2?'#c04b25':'#ff9d32',3,3);
      }
    }
  }
  function cape(g,t,x,y,moving){
    for(let i=0;i<22;i++){
      const a=x-i,b=y+round((moving?-2:4)*i/22+sin(t*7-i*.4)*i/16);
      const w=round(5+3*sin(i*.18));
      dot(g,a,b,ink,1,w+2);dot(g,a,b+1,i%9<3?'#ba1536':'#fc3446',1,w);
      dot(g,a,b+1,'#ff9163');dot(g,a,b+w,sun);
      if(i%8<5)dot(g,a,b+3+abs(i%8-2),sun);
    }
    dot(g,x-7,y+3,cream,2,2);
  }
  function cat(g,c,t,prize){
    const walk=abs(c.speed)>9,air=c.air,run=walk||air;
    const rolling=c.roll>0;
    const dig=c.dig>0,rest=!run&&!dig&&!rolling&&c.idle>1.1;
    const stride=sin(c.gait),bob=run?-round(abs(stride)*2):round(sin(t*3.6)*.76);
    const blink=c.pet>0||t%3.8<.12||c.idle>7.5&&t%6<3;
    const faceX=rest?0:run?8:6;
    const faceY=(rest?-21:run?-15:-17)+bob+(dig?4+round(sin(t*27)*2):0);
    if(!c.air)dot(g,c.x-13,c.y+1,'#09051ea0',26,2);
    g.save();g.translate(round(c.x),round(c.y));g.scale(c.dir,1);
    if(rolling){
      const k=1-c.roll/.86,a=k*k*(3-2*k);
      g.translate(0,-11-round(sin(k*PI)*5));
      g.rotate(2*PI*a);g.translate(0,11);
    }
    const bodyY=(rest?-13:-14)+min(0,bob);
    tail(g,t,rest?-6:-10,bodyY+7,run,rest);
    if(rest){
      sit(g,-8,-13);
    }else{
      for(const side of [-1,1])for(const leg of [-1,1]){
        const f=side*leg;
        const x=side*5+leg*2+(air?side*3:run?round(stride*3*f):0);
        const lift=air?3:run?max(0,round(4*cos(c.gait)*f)):dig&&side>0?max(0,round(4*sin(26*t)*f)):0;
        const y=bodyY+3,h=-y-lift;
        dot(g,x-2,y,ink,5,h);
        dot(g,x-1,y+1,leg<0?'#be5225':'#ffa53f',3,h-2);
        dot(g,x-1,-3-lift,leg<0?'#d7976b':cream,4,2);
        dot(g,x,-1-lift,ink,3);
      }
      torso(g,-12,bodyY);
    }
    if(prize)cape(g,t,4,bodyY,run);
    dot(g,faceX-6,faceY+5,'#6e0d26',11,3);
    dot(g,faceX-5,faceY+5,'#fc2034',10,2);
    dot(g,faceX,faceY+7,ink,5,5);dot(g,faceX+1,faceY+7,sun,3,4);
    dot(g,faceX+2,faceY+8,cream);dot(g,faceX+2,faceY+10,'#ae5124');
    face(g,faceX-9,faceY-9);
    for(const s of [-1,1]){
      const x=faceX+s*4,y=faceY;
      if(blink){
        dot(g,x-1,y,ink,3);dot(g,x-2,y+1,ink);dot(g,x+2,y+1,ink);
      }else{
        dot(g,x-1,y-1,ink,3,4);
        dot(g,x-1,y-1,'#fffebc');dot(g,x,y+2,'#58d9ba',2);
      }
      dot(g,faceX+s*9-1,y+3,'#fff4ce',4);dot(g,faceX+s*10-1,y+5,'#edbd90',3);
    }
    if(!run&&c.idle>3&&t%6<1){
      dot(g,faceX-5,faceY+4,ink,5,5);
      dot(g,faceX-4,faceY+4,cream,3,4);
      dot(g,faceX-3,faceY+4,'#ff9b95',2,1);
    }
    g.restore();
  }
  const treasures=[
    sprite(['......KKKKK......','.....KLLLLOKK....','KK..KSSOORRROKK..','KOKKOOLLOLOLLLOK.','KLLOROOOROOSKWOKK','.KLLRSOSOOOSKKOKK','.KORROOOLLSSOOSKK','KOLKOSRSSLOLLLOK.','KSK.KSRSOOSSOSK..','KK...KKKOOKKKK...','........KKK......']),
    sprite(['......KKK......','.....KLYLK.....','.....KOLOK.....','....KKKKKKK....','...KAWWCCCGK...','..KAWCCCCCCGK..','..KACGGCCGGGK..','..KCCGUCGUUGK..','..KCAACCAACGK..','.KCACCCCCCCGGK.','KAAWWAAAAAACGGK','KGGGGGGGGGGGUGK','.KKKKKLYLKKKKK.','......KOK......','.......K.......']),
    sprite(['..KKK......KKK..','..KYYKK..KKYYK..','..KLIIPKKPIILK..','...KKKLYYLKKK...','....KKKLLKKK....','...KPPPVVVFFK...','..KLYYYYYYYYLK..','.KLVVVVYYVVVFLK.','.KLVVVYIIYVVFLK.','.KLVVYIAAIYVFLK.','.KLVVVYIIYVVFLK.','..KLFVVYYVVFLK..','...KLYYYYYYLK...','....KKKLLKKK....','......KVVFK.....','......KVVFK.....']),
    sprite(['........LK.......','.......KYLK......','.......KWWK......','..KK..KLYYL..KK..','..KPK.KLOLK.KPK..','K.KPPKKYYYKKPPK.K','KPKPPPKLYLKPPPKPK','KPPKPPPFVFVPPKPPK','.KPPVFPVVVPPFVPK.','..KPPVVVVVVVVVK..','...KFFFFFFFFFK...','....KYYYYYYYK....','.....KKKKKKK.....']),
    sprite(['...KKKKKKKKK...','..KLYYYYYYYLK..','.KLYHZZZZZHYOK.','KLYWWHZZZHWWYOK','KYZWVWWWWWVWZLK','KYZZWVVWVVWZZLK','KYZZWWFWFWWZZLK','KYZZZWVFYWZZZLK','KOZBZZWWWZZBZYK','KOLBZZZWZZZBLKK','.KOLYYYYYYYLKK.','..KKROOLLOKKK..','....KKLYLKK....','......KOK......','......KOK......','......KFK......'])
  ];
  function tag(g,x,y){
    dot(g,x-22,y-9,ink,45,18);dot(g,x-24,y-7,ink,49,14);
    dot(g,x-21,y-8,'#ffcc70',43,16);dot(g,x-23,y-6,'#fff6d7',47,12);
    dot(g,x-21,y-7,'#fff6d7',43,14);
    for(let i=0;i<4;i++)dot(g,x-3+i,y+9+i,ink,7-i*2);
    for(let i=0;i<3;i++)dot(g,x-2+i,y+8+i,cream,5-i*2);
    paw(g,x-17,y-3);
    g.fillStyle='#64213a';g.font='bold 12px "Microsoft YaHei",sans-serif';
    g.textBaseline='middle';g.textAlign='left';g.fillText('摸摸',x-5,y+1);
  }
  function renderPet(g,s,t){
    const {j,cat:c,find}=s;
    const x=round(c.x),y=round(c.y-36);
    cat(g,c,t,j.data.trinkets.length>=5);
    if(c.pet>0){
      const h=1-c.pet/1.4;
      for(let i=0;i<3;i++){
        const k=h-i*.15;
        if(k<0)continue;
        g.globalAlpha=limit((.7-k)*8,0,1);
        love(g,x-4+(i-1)*(9+4*k),y-27*k+6);
      }
      g.globalAlpha=1;
    }else if(!j.data.cat)tag(g,x,y-8+round(sin(t*3)*1.7));
    else if(c.dig>0){
      for(let i=0;i<6;i++){
        const k=(t*3+i*.21)%1;
        dot(g,x+c.dir*(12+k*10),y+34-12*sin(k*PI),i%2?'#ffb343':'#9c6147',2,2);
      }
    }else if(find?.age>0&&abs(c.x-find.x)<50){
      const b=y-7+round(2*sin(t*6));
      dot(g,x-3,b-2,ink,7,10);dot(g,x-2,b,sun,5,7);
      dot(g,x-2,b+9,ink,5,5);dot(g,x-1,b+10,sun,3,3);
    }
  }
  function renderTreasure(g,item,z,t){
    const x=item.x,h=limit(item.age/.43,0,1),y=floorY-round(26*h+15*sin(h*PI)+2*sin(t*3));
    dot(g,x-10,floorY-1,'#0c0e28ad',21,3);
    for(let i=-13;i<=13;i++){
      const a=round(sqrt(196-i*i));
      dot(g,x-a,y+i,hues[z]+'29',a*2+1);
    }
    treasures[z](g,x-8,y-8);
    for(let i=0;i<5;i++){
      const a=i*1.24+t*1.3;
      glint(g,x+15*cos(a),y+13*sin(a),i%2?sun:cream,1+Number(i===0));
    }
  }
  const bird=sprite([
    '..........KKKK...','.........KBHHBK..','........KBHBWKK..','........KBBWKKOLK',
    '.....KKKKAWWWK...','....KBHHBWWWK....','..KKBBWWBWWTK....','KKHHBBBBTTTK.....',
    'KKKKKBBBBKK......','.....KKKK........'
  ]);
  function drawBird(g,b,t){
    const flap=b.flying>0;
    const y=round(b.y),x=round(b.x);
    g.save();g.translate(x,y);g.scale(b.dir,1);
    if(!flap&&!b.water){
      dot(g,0,-3,'#f8a944',1,3);dot(g,4,-3,'#cd6427',1,3);
      dot(g,0,-1,'#ffda73',3);dot(g,4,-1,'#ffda73',3);
    }
    bird(g,-10,-11+(flap?0:round(sin(t*5+b.home)*.68)));
    if(!flap&&b.water){
      dot(g,-11,-2,'#194b78',20);
      dot(g,-13,-1,'#8ffffb',19);
      dot(g,-6,1,'#5adcff',5+round(sin(t*5)*3));
      dot(g,-17,0,'#59bdf4',3);
    }
    if(flap){
      const v=sin(t*31+b.home);
      for(let i=0;i<9;i++){
        const k=round(v*i),w=8-floor(i*.7);
        dot(g,-4-floor(i*.6),-7+k,ink,w+2,3);
        dot(g,-3-floor(i*.6),-6+k,i<3?'#a8fff6':i<6?'#5087c6':'#45529b',w);
      }
    }
    g.restore();
  }
  function firefly(g,x,y,t,color,moth){
    const w=round(1.6+1.3*sin(t*18)),radius=moth?5:3;
    dot(g,x-radius,y-radius,color+'20',radius*2+1,radius*2+1);
    dot(g,x-2,y-2,color+'56',5,5);
    if(moth)for(const side of [-1,1]){
      dot(g,x+side*(w+1)-1,y-2,color,3,3);
      dot(g,x+side*w,y+1,'#c3beff',2,2);
    }
    dot(g,x-1,y-1,color,3,3);dot(g,x,y,cream);
  }
  function scatter(s,flock){
    for(const f of s.flies)if(f.flock===flock){
      f.vx=cos(f.phase)*118;f.vy=sin(f.phase)*86-27;
    }
  }
  // Gusts move the loose ends of the local materials in the player's wake.
  function drift(g,d,z,t){
    const x=round(d.x),y=round(d.y),k=t*3+d.phase;
    if(z===0){
      const a=round(1.9*sin(k));
      dot(g,x-2,y,'#b69738',5,2);dot(g,x-1,y-1,'#d5e854',3);
      dot(g,x+a,y-2,'#8bcc49',2,2);dot(g,x-a,y+1,'#649931',2);
    }else if(z===1){
      dot(g,x-2,y-2,'#ff802536',5,6);
      dot(g,x,y,'#ff6c17',2,3);dot(g,x,y,'#ffe778',1,2);
    }else if(z===2){
      for(let i=0;i<12;i++){
        const u=round(sin(i*.65+k)*1.7);
        dot(g,x-i,y+u+floor(i/3),i%5===0?sun:d.phase<3?'#ef519a':'#ae73ee',1,2);
      }
    }else if(z===3){
      const a=round(sin(k)*1.4);
      dot(g,x,y,'#f47093',3,2);dot(g,x+a,y-1,'#ffc0da',3,2);
      dot(g,x+a,y-1,'#ffefed');
    }else if(z===4)glint(g,x,y,'#9bb4ff',1);
  }
  function splash(g,s){
    const f=s.t/.85;
    for(let i=0;i<2;i++){
      const a=f-i*.24;
      if(a<=0)continue;
      g.globalAlpha=1-a;
      const rx=round(36*a),ry=round(rx*.22);
      for(let k=-ry;k<=ry;k++){
        const dx=round(rx*sqrt(1-(k/ry||0)**2));
        const w=abs(k)===ry?max(2,round(rx*.7)):max(2,round(rx*.22));
        for(const sign of [-1,1])dot(g,s.x+dx*sign-w/2,s.y+k,'#8afaff',w);
      }
    }
    g.globalAlpha=1;
    if(f<.43)for(let i=-3;i<=3;i++){
      dot(g,s.x+19*f*i,s.y-sin(f*PI/.43)*(19-abs(i)*4),i%2?cream:'#6eeafb',2,3);
    }
  }
  const perches=[
    [[204,278],[560,205],[816,205],[1309,278],[1797,192]],
    [[193,278],[754,193],[949,278],[1207,200],[1767,192]],
    [[504,199],[634,199],[977,199],[1286,208],[1928,163]],
    [[171,187],[410,278],[518,278],[931,278],[954,278],[1420,202]],
    [],
    [[322,237],[602,229],[1006,233],[1407,224],[1560,235],[2098,237]]
  ];
  function flit(b,x){
    if(b.flying>0)return;
    b.from=b.x;b.dir=b.x>=x?1:-1;b.path=b.dir;
    b.flying=.001;
  }
  class Streets{
    constructor(j){
      this.j=j;
      const {data:d,z,p,area}=j;
      if(!Array.isArray(d.trinkets))d.trinkets=[];
      if(z<5&&(d.cat||z===3)){
        const x=d.cat?limit(p.x-54,24,area.width-24):790;
        this.cat={x,y:floorY,dir:p.x<x?-1:1,roll:0,pet:0,dig:0,idle:1.4,gait:0,air:false,speed:0,vy:0};
      }
      this.find=z<5&&!d.trinkets.includes(z)?{x:spots[z],age:0}:null;
      this.birds=(perches[z]||[]).map(([x,y],i)=>({x,y,home:x,base:y,dir:i%2?1:-1,flying:0,water:z===5}));
      this.rings=[];
      this.flies=[];
      for(let a=145;a<area.width;a+=z===4?295:483){
        for(let m=0;m<5;m++){
          const phase=m*2.47+a%6,base=z===5?197:100+a%111;
          this.flies.push({x:a,y:base,base,flock:a,phase,vx:0,vy:0});
        }
      }
      this.drift=[];
      if(!reduced.matches&&z!==5){
        for(let i=0;i<area.width/(z===2?132:62);i++){
          this.drift.push({x:i*157%area.width,y:i*67%277,vx:0,vy:0,phase:i*1.72%6.28});
        }
      }
      this.wasGrounded=true;
    }
    collect(){
      const {j,find:f,cat:c}=this;
      if(!f?.age||j.data.trinkets.includes(j.z))return;
      const bag=j.data.trinkets;
      bag.push(j.z);
      this.find=null;
      j.burst(f.x,floorY-22,hues[j.z],16);
      const won=bag.length===5;
      if(won)j.burst(c.x,c.y-20,sun,22);
      c.pet=1.4;
      j.toast('拾得'+names[j.z]+(won?' · 五件齐了，团子披上百花锦！':' · 团子的收藏 '+bag.length+'/5'),3);
      sound.play(won?'win':'pick');
      j.save();
    }
    pet(){
      const {cat:c,j}=this;
      if(!j.data.cat){
        j.data.cat=true;
        j.toast('团子认得你了！跟着它找藏起来的宝贝',3);
        c.air=true;c.vy=-186;
        j.burst(c.x,c.y-15,'#ff6385',8);
        j.save();
      }else if(!c.air&&!reduced.matches)c.roll=.86;
      c.pet=1.4;c.idle=0;c.speed=0;
      sound.play('cat');
    }
    companion(dt){
      const {cat:c,j,find:f}=this;
      if(!c)return;
      const {p,data:d,area}=j;
      const owned=d.cat;
      if(f?.age){
        f.age+=dt;
        if(f.age>.35&&abs(f.x-p.x)<43&&abs(p.y-floorY)<36)this.collect();
      }
      c.pet=max(0,c.pet-dt);c.roll=max(0,c.roll-dt);
      const wait=c.pet>.49||c.roll>0;
      let x=790,y=floorY;
      // Stop short of the buried token, so the player can touch either the item or the cat.
      const seek=owned&&this.find&&abs(p.x-f.x)<(f.age||c.dig?285:232)&&!wait;
      if(seek){
        if(!f.side)f.side=p.x<f.x?-1:1;
        x=f.x+f.side*(f.age?40:23);
      }else if(owned){
        const side=abs(p.vx)>28?-Math.sign(p.vx):c.x>p.x?1:-1;
        x=limit(p.x+51*side,20,area.width-20);
        if(p.grounded&&p.y<floorY){
          const platform=area.platforms.find(a=>a.y===p.y&&p.x>a.left-8&&p.x<a.right+8);
          if(platform){
            y=p.y;
            if(x<platform.left||x>platform.right)x=p.x-side*38;
            x=limit(x,platform.left+10,platform.right-10);
          }
        }else if(!p.grounded)y=c.air?floorY:c.y;
      }
      if(wait)x=c.x;
      const dx=x-c.x,gap=abs(dx);
      const goal=gap<.8?0:limit(dx*10,seek?-370:-325,seek?370:325);
      c.speed+=limit(goal-c.speed,-1950*dt,1950*dt);
      if(gap<abs(c.speed*dt)+.8){c.x=x;c.speed=0;}
      else c.x+=c.speed*dt;
      if(abs(c.speed)>8)c.dir=Math.sign(c.speed);
      else if(!wait)c.dir=seek?-f.side:p.x<c.x?-1:1;
      if(y<c.y-3&&!c.air&&gap<145){
        c.air=true;c.vy=-sqrt(2150*(c.y-y+9));
      }else if(y>c.y+2&&!c.air)c.air=true;
      if(c.air){
        // A one-way platform only catches the cat when crossed from above.
        const floor=c.y>y+1?floorY:y;
        c.vy+=1040*dt;c.y+=c.vy*dt;
        if(c.vy>0&&c.y>=floor){c.y=floor;c.vy=0;c.air=false;}
      }
      c.gait+=abs(c.speed)*.046*dt;
      c.idle=abs(c.speed)>8||wait?0:c.idle+dt;
      if(seek&&!f.age&&gap<6&&!c.air){
        c.dig+=dt;
        if(c.dig>.49){
          f.age=.001;c.dig=0;
          j.burst(f.x,floorY-3,sun,10);
          j.toast('团子挖出了'+names[j.z]+'！走近或轻点拾取',3);
          sound.play('bell');
        }
      }else c.dig=0;
    }
    tap(x,y){
      const {j,cat:c,find:f}=this;
      if(f?.age&&abs(x-f.x)<18&&abs(y-floorY+25)<25){
        this.collect();return true;
      }
      if(c&&abs(x-c.x)<21&&y>=c.y-(j.data.cat?32:58)&&y<c.y+6){
        this.pet();return true;
      }
      for(const b of this.birds){
        if(!b.flying&&abs(x-b.x)<18&&abs(y-b.y+8)<15){
          flit(b,x);sound.play('click');return true;
        }
      }
      for(const f of this.flies){
        if(abs(x-f.x)<11&&abs(y-f.y)<11){
          scatter(this,f.flock);sound.play('bell');return true;
        }
      }
      if(j.z===5&&y>221&&y<300){
        if(this.rings.length>=6)this.rings.shift();
        this.rings.push({x,y,t:0});
        sound.play('splash');return true;
      }
      return false;
    }
    step(dt){
      const {j}=this,{p,z,t}=j;
      this.companion(dt);
      for(const b of this.birds){
        const dy=abs(b.base-p.y);
        if(!b.flying){
          if(abs(b.x-p.x)<58&&dy<58)flit(b,p.x);
          else if(this.cat&&abs(b.x-this.cat.x)<32&&abs(this.cat.y-b.y)<26)flit(b,this.cat.x);
          else if(z===5){
            const a=t*.63+b.home;
            b.x=b.home+22*sin(a);b.dir=cos(a)>0?1:-1;b.y=b.base+sin(t*3+b.home)*2;
          }
          continue;
        }
        b.flying+=dt;
        const f=min(1,b.flying/3.6);
        b.dir=f<.5?b.path:-b.path;
        const goal=b.home+(b.water?22*sin(t*.63+b.home):0);
        b.x=goal+(b.from-goal)*(1-f)+b.path*(145+b.home%42)*sin(PI*f);
        b.y=b.base-(94+b.home%53)*sin(PI*f)+sin(t*10+b.home)*3;
        if(f===1){b.x=goal;b.y=b.base;b.flying=0;}
      }
      const isFast=abs(p.vx)>115;
      for(const f of this.flies){
        const a=t+f.phase;
        const u=f.flock+36*cos(a*.76+f.phase),v=f.base+24*sin(a*1.3);
        const dx=f.x-p.x,dy=f.y-p.y+34;
        if(isFast&&abs(dx)<44&&abs(dy)<47){
          f.vx+=dx*dt*16;f.vy-=dt*176;
        }
        f.vx+=dt*(3*(u-f.x)-2.6*f.vx);
        f.vy+=dt*(4*(v-f.y)-2.5*f.vy);
        f.x+=dt*f.vx;f.y+=dt*f.vy;
      }
      for(const a of this.drift){
        const dx=a.x-p.x,dy=a.y-p.y;
        if(isFast&&abs(dx)<36&&abs(dy+29)<49){
          a.vx+=dt*(p.vx*.8-a.vx);a.vy-=dt*260;
        }else if(!this.wasGrounded&&p.grounded&&abs(dx)<68&&abs(dy)<48){
          a.vy-=97;a.vx+=dx*2;
        }
        a.x+=(cos(t*1.4+a.phase)*10+10+a.vx)*dt;
        a.y+=((z===1?-1:1)*(16+a.phase*2)+a.vy)*dt;
        a.vx*=1-dt*2.2;a.vy*=1-dt*2;
        if(a.x>=j.area.width)a.x-=j.area.width;
        if(a.x<0)a.x+=j.area.width;
        if(a.y>278)a.y=-18;
        if(a.y< -18)a.y=278;
      }
      if(z===0&&!this.wasGrounded&&p.grounded&&p.y===floorY)this.rings.push({x:p.x,y:p.y,t:0});
      this.wasGrounded=p.grounded;
      for(let i=this.rings.length-1;i>=0;i--){
        if((this.rings[i].t+=dt)>.85)this.rings.splice(i,1);
      }
    }
    draw(g,cam,front){
      const {cat:c,j,find:f}=this,{z,t}=j;
      const onScreen=x=>x>cam-44&&x<cam+684;
      g.save();
      if(front){
        if(f?.age&&onScreen(f.x))renderTreasure(g,f,z,t);
        if(c&&onScreen(c.x))renderPet(g,this,t);
      }else{
        for(const b of this.birds)if(onScreen(b.x))drawBird(g,b,t);
        for(const s of this.rings)if(onScreen(s.x))splash(g,s);
        for(const a of this.drift)if(onScreen(a.x))drift(g,a,z,t);
        for(const a of this.flies)if(onScreen(a.x)){
          firefly(g,round(a.x),round(a.y),t+a.phase,tones[z],z===4);
        }
      }
      g.restore();
    }
  }
  Streets.names=names;
  return Streets;
})();
