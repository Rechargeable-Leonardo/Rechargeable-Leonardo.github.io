// Screen projection and board art. Simulation positions always refer to a unit's feet.
'use strict';
const ART = {
  sheets:['art/defenders.png','art/defenders-2.png'],w:2172,h:724,
  // crop x,y,width,height / eye center x,y / width used in roster
  cuts:[
    [0,0,564,724,315,279,489],[564,0,508,724,837,277,465],
    [1072,0,550,724,1353,277,473],[1622,0,550,724,1888,277,492],
    [0,0,515,724,268,248,437],[515,0,562,724,817,255,449],
    [1077,0,365,724,1285,250,400],[1442,0,730,724,1816,258,723]
  ]
};
const heroTints = [
  ['#70dfaf','#237879'],['#ad94ff','#633ea7'],['#ffc362','#b86334'],['#68d5ff','#2955bc'],
  ['#eb95ff','#7b38a9'],['#ff8b64','#9d3b38'],['#ffaa82','#ad4840'],['#9abff7','#565792']
];
function portrait(i,full=false) {
  const [left,top,w,h,ex,ey,span]=ART.cuts[i];
  const size=full?Math.max(w,h)*1.05:span;
  const x=full?left+w/2:ex, y=full?top+h/2:ey;
  const clip=[top/ART.h,1-(left+w)/ART.w,1-(top+h)/ART.h,left/ART.w].map(r=>r*100+'%').join(' ');
  return '<div class="portrait"><img alt="" draggable="false" src="'+ART.sheets[i>>2]+'" style="width:'+ART.w/size*100+'%;left:50%;top:'+(full?50:42)+'%;transform:translate('+(-100*x/ART.w)+'%,'+(-100*y/ART.h)+'%);clip-path:inset('+clip+')"></div>';
}
const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
const COLORS={white:'#fffdec',mint:'#64ffdb'};
function poly(c,fill,points,stroke='',width=1){
  c.beginPath(); c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,color,width,p){
  c.beginPath(); c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function oval(c,x,y,rx,ry,fill,stroke='',width=1){
  c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function sparkle(c,x,y,r,col='#fff'){
  poly(c,col,[x,y-r*1.5,x+r*.22,y-r*.22,x+r,y,x+r*.22,y+r*.22,x,y+r*1.5,x-r*.22,y+r*.22,x-r,y,x-r*.22,y-r*.22])
}
function crystal(c,t,hurt){
  // A stepped stone octagon, inlaid gold and a levitating faceted prism.
  oval(c,9,8,70,37,'#19301758');
  const v=(i,r,y)=>[r*cos(i*PI/4+PI/8),y+r*.52*sin(i*PI/4+PI/8)];
  const tier=(r,y,h,top,sides)=>{
    for(let i=-1;i<4;i++)poly(c,sides[(i+1)%sides.length],[...v(i,r,y),...v(i+1,r,y),...v(i+1,r,y+h),...v(i,r,y+h)],'#23334147',.8);
    poly(c,top,Array.from({length:8},(_,i)=>v(i,r,y)).flat(),'#29374d44');
  };
  tier(68,-1,10,'#ebd2a6',['#525360','#767581','#9ca3a4','#bdbfb6','#848990']);
  tier(59,-7,6,'#ffffdb',['#74523a','#ac7347','#e79c3a','#f7be63','#faecaa']);
  tier(55,-17,10,'#d6dfd8',['#2e4256','#445269','#58738a','#8aa0a4','#b8c3bc']);
  tier(53,-19,3,'#fffae8',['#907963','#c8a46f','#ffcf62','#ffe3a3','#ffe8b5']);
  tier(43,-19.5,1,'#355572',['#376887']);
  tier(38,-19.8,1,'#00e3e6',['#41e6f4']);
  tier(33,-20,1,'#0786b6',['#197abb']);
  for(let i=0;i<8;i++){
    const a=i*PI/4, x=cos(a)*49,y=sin(a)*25-19;
    poly(c,'#bb8a39',[x,y-3,x+5,y,x,y+3,x-5,y]);
    if(i%2===1){
      const x=cos(a)*64,y=sin(a)*32-7;
      poly(c,'#fff2b5',[x-7,y,x,y-14,x+7,y,x,y+6]);
      poly(c,'#c28436',[x,y-14,x+7,y,x,y+6]);
      poly(c,'#2891b7',[x-7,y,x,y+2,x,y+6]);
    }
  }
  c.save();c.translate(0,-53+sin(t*2.2)*3);
  glow(c,0,0,68,hurt?'#ff5522dd':'#72ffffbc');
  const top=[0,-42],a=[-26,-9],b=[-11,-3],d=[14,-6],e=[26,-12],p=[0,29];
  poly(c,'#2ddcff',[...top,...a,...p,...e],'#fafaff',2);
  poly(c,'#1884ed',[...top,...d,...e]);
  poly(c,'#00c1fb',[...top,...b,...d]);
  poly(c,'#a4ffff',[...top,...a,...b]);
  poly(c,'#0a82dd',[...a,...b,...p]);
  poly(c,'#153ab2',[...e,...d,...p]);
  poly(c,'#24c4ff',[...b,...d,...p]);
  poly(c,'#79fff9',[...b,0,3,...d]);
  poly(c,'#e2ffff',[...top,-8,-8,-13,-4]);
  line(c,'#8affff',1.4,[...top,...d,...p]);
  line(c,'#dbffff',1.7,[...a,...b,...d,...e]);
  sparkle(c,-14,-21,5+sin(t*3)*2);
  sparkle(c,9,5,3);
  for(let i=0;i<6;i++)sparkle(c,cos(i*1.3+t*.6)*35,22-((t*11+21*i)%58),1.6+(i%2),'#e4ffff');
  c.restore();
}
function minion(c,e,t) {
  const guard=e.type==='soldier', heavy=e.type==='heavy', archer=e.type==='ranged', swift=e.type==='fast';
  const [dark,med,light]=guard?['#354b94','#788be2','#d4ebff']:heavy?['#4c2745','#862347','#fd4558']:archer?['#482447','#7c287c','#df5cbb']:swift?['#94432b','#e9662a','#ffbd53']:['#682a3c','#cc394c','#ff7b56'];
  oval(c,2,1,18,7,'#20302960');
  const walk=e.order==='idle'?0:sin(t*(swift?23:14));
  for(const k of [-1,1]){
    c.save();c.scale(k,1);c.translate(0,walk*k*1.6);
    poly(c,'#2a2335',[2,-11,12,-10,14,1,3,1]);
    poly(c,med,[9,-18,19,-14,18,-6,11,-3]);
    if(!archer&&!guard)poly(c,light,[9,-23,20,-24,21,-36,12,-31],dark,2);
    c.restore();
  }
  c.translate(0,-Math.abs(walk)*2);
  poly(c,dark,[-12,-19,12,-19,10,-4,0,-2,-10,-4]);
  if(archer){
    poly(c,med,[-18,-19,-15,-32,-9,-45,4,-47,9,-51,17,-16]);
    poly(c,light,[-18,-19,-15,-32,-9,-45,4,-47]);
    glow(c,20,-15,13,'#ff66de');
    poly(c,'#fff1ff',[21,-25,27,-16,21,-9,15,-16]);
  }
  if(guard)poly(c,'#fed565',[-4,-29,0,-44,10,-43,17,-33,4,-35]);
  if(swift)poly(c,light,[-12,-30,6,-45,4,-33,19,-38,12,-23]);
  poly(c,dark,[-17,-16,-16,-31,-5,-38,8,-36,17,-27,16,-14,9,-10,-10,-10],'#261e34',1.7);
  poly(c,med,[-17,-19,-16,-31,-5,-38,8,-36,17,-27,17,-18,0,-16]);
  poly(c,light,[-16,-31,-5,-38,8,-36,2,-28,-17,-22]);
  poly(c,'#261a32',[-13,-22,0,-19,14,-22,10,-12,0,-9,-10,-12]);
  for(const k of [-1,1]){
    c.save();c.scale(k,1);
    poly(c,guard?'#8cffff':'#ffeb74',[3,-17,11,-20,9,-15,3,-14]);
    if(heavy)poly(c,light,[9,-11,14,-6,20,-11,22,-21,14,-18],dark,1.6);
    c.restore();
  }
  if(guard||heavy){
    poly(c,light,[0,-8,-11,-14,-10,-23,0,-27,11,-23,11,-14],dark,1.2);
    poly(c,med,[0,-8,0,-27,11,-23,11,-14]);
    poly(c,'#fff0b6',[0,-12,-4,-18,0,-23,4,-18]);
  }
  if(e.hit>0) sparkle(c,1,-23,9);
}
class Stage {
  constructor(canvas){
    this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});
    this.terrain=document.createElement('canvas');
    this.heroes=ART.sheets.map(src=>{const image=new Image();image.src=src;return image});
    this.last=new Map();this.pulses=[];
    this.layout();
  }
  layout(){
    const w=this.w=this.canvas.clientWidth,h=this.h=this.canvas.clientHeight;
    if(!w||!h)return;
    const dpr=this.dpr=Math.min(2,devicePixelRatio||1);
    this.canvas.width=this.terrain.width=Math.round(w*dpr);
    this.canvas.height=this.terrain.height=Math.round(h*dpr);
    const compact=this.compact=w/h<1.1;
    const roster=document.querySelector('#roster').getBoundingClientRect();
    const dock=roster.width>w*.4;
    const head=document.querySelector('#waveplate').getBoundingClientRect();
    const foot=document.querySelector('#context').getBoundingClientRect();
    const bottom=dock?roster.top-Math.min(h*.078,60):foot.top-11;
    const ceiling=head.bottom+Math.min(36,h*.035);
    const ry=Math.max(50,Math.min((bottom-ceiling)*.485,w*.478));
    const width=dock?w:w-roster.right;
    const rx=Math.min(width*(dock?.447:.458),ry*(compact?1.39:dock?2.45:1.69));
    this.cx=dock?w/2:head.left+head.width*.5;
    this.cy=(bottom+ceiling)/2;
    this.sx=rx/400; this.sy=ry/400;
    this.size=Math.min(rx*.24,Math.max(ry*.285,rx*.166),ry*.41);
    this.unit=this.size/87;
    const bg=this.terrain.getContext('2d',{alpha:false});
    bg.scale(dpr,dpr);
    bg.fillStyle='#090a11';bg.fillRect(0,0,w,h);
    this.arena(bg,rx,ry);
  }
  arena(c,rx,ry){
    const x=this.cx,y=this.cy,s=this.unit;
    const rim=rx*.029;
    c.save();c.translate(x,y);c.lineJoin='round';
    // Warm metal platform, a recessed floor and eight pairs of perimeter lights.
    oval(c,0,14*s,rx+rim+5,ry+rim*.75+6,'#100e15');
    oval(c,0,10*s,rx+rim,ry+rim*.72,'#522d20','#663626',1);
    oval(c,0,0,rx+rim,ry+rim*.72,'#2f1e1e','#954328',1.6*s);
    const shade=c.createRadialGradient(0,0,10,0,0,rx);
    shade.addColorStop(0,'#32201c');shade.addColorStop(.73,'#211918');shade.addColorStop(1,'#191518');
    oval(c,0,0,rx,ry,shade,'#ce5c32',2.2*s);
    c.save();c.clip();
    const by=ry/7,bx=Math.min(rx/8,by*1.24);
    for(let j=-7;j<=7;j++)line(c,'#ffe2c00d',1,[-rx,by*j,rx,by*j]);
    for(let i=-Math.ceil(rx/bx);i<=rx/bx;i++){
      line(c,'#ffe2c00e',1,[i*bx,-ry,i*bx,ry]);
      for(let j=-7;j<=7;j++){
        if((i+j)%2)continue;
        c.fillStyle='#eab7941c';c.fillRect(i*bx-1,j*by-1,2,2);
      }
    }
    for(const r of [.25,.388,.87])oval(c,0,0,rx*r,ry*r,'',r>.8?'#d26a392c':'#d26a3954',Math.max(1,1.55*s));
    for(let i=0;i<128;i++){
      const a=TAU*i/128, d=i%4===0?.967:.984;
      line(c,i%4===0?'#ff915380':'#ff915332',Math.max(1,1.6*s),
        [cos(a)*rx*.995,sin(a)*ry*.995,cos(a)*rx*d,sin(a)*ry*d]);
    }
    c.restore();
    for(let i=0;i<8;i++){
      const angle=(i+.5)*PI/4;
      const px=cos(angle)*(rx+rim*.74),py=sin(angle)*(ry+rim*.62);
      c.save();c.translate(px,py);c.scale(s,s);
      oval(c,0,5,19,7,'#0009');
      poly(c,'#291c1d',[-11,-29,11,-29,11,1,7,5,-7,5,-11,1],'#88492a',1.5);
      poly(c,'#43261f',[-11,-29,0,-24,0,4,-8,3,-11,0]);
      poly(c,'#6a3525',[-12,-28,0,-34,12,-28,0,-21],'#c46132',1.5);
      glow(c,0,-31,34,'#fc612c70');oval(c,0,-31,14,14,'#ff672d49');
      poly(c,'#ffc67c',[0,-43,6,-31,0,-24,-6,-31]);
      oval(c,0,-31,3.3,4.2,'#fffceb');
      c.restore();
    }
    const colors=['#ff6860','#ffd155','#55b5ff','#48e3b2'];
    for(let i=0;i<4;i++){
      const a=(i-1)*PI/2;
      const px=cos(a)*rx*.777+(rx/ry>1.85&&i%2===0?rx*.153:0),py=sin(a)*ry*(i===0?.81:.768);
      const color=colors[i];
      const active=this.compact?Math.max(s,.61):s;
      oval(c,px,py,20*active,14*active,color+'0b',color+'90',Math.max(1,1.4*s));
      c.fillStyle=color+'d1';c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.max(10,15*active)+'px Arial';
      c.fillText('ABCD'[i],px,py+.5);
    }
    c.restore();
  }
  project(p){return [this.cx+p.x*this.sx,this.cy+p.y*this.sy]}
  unproject(x,y){return {x:(x-this.cx)/this.sx,y:(y-this.cy)/this.sy}}
  pulse(p,red=false){this.pulses.push({p,red,start:performance.now()})}
  unitSize(u){
    return this.size*(u.type==='soldier'?.55:u.type==='heavy'?.78:u.type==='ranged'?.55:u.type==='fast'?.44:u.type==='grunt'?.5:u.type==='twins'?1.09:1);
  }
  hit(list,x,y,touch=false){
    let best=Infinity,hit=null;
    for(const u of list){
      if(u.hp<=0)continue;
      const [cx,cy]=this.project(u),shot=u.type==='shot';
      const s=shot?this.unit*23:this.unitSize(u);
      const r=Math.max(touch?19:11,s*.52);
      const d=Math.hypot(x-cx,(y-cy+(shot?9*this.unit:s*.43))*.9);
      if(d<=r&&d<best){best=d;hit=u}
    }
    return hit;
  }
  path(points,color,close=false){
    if(!points.length)return;
    const c=this.c,p=points.flatMap(pt=>this.project(pt));
    if(close)p.push(p[0],p[1]);
    c.save();c.setLineDash([7,6]);c.lineDashOffset=-performance.now()*.024;
    line(c,'#1732448f',4,p);line(c,color,2,p);c.restore();
  }
  range(u,r,color,fill,selected=true){
    const [x,y]=this.project(u), c=this.c;
    c.save();
    if(selected)c.setLineDash([7,4]);
    oval(c,x,y,r*this.sx,r*this.sy,fill,color,selected?1.8:1.3);
    c.restore();
  }
  signals(g,t){
    const c=this.c,prep=g.phase==='prep',sc=this.unit;
    if(!prep&&g.spawned>=g.waveSize)return;
    const dirs=prep?g.directions:[g.directions[Math.floor(g.spawned/2)%g.directions.length]];
    for(const a of dirs){
      const rad=(prep?376:392)+sin(t*4)*6;
      const [x,y]=this.project({x:cos(a)*rad,y:sin(a)*rad});
      c.save();c.translate(x,y);
      c.rotate(Math.atan2(sin(a)*this.sy,cos(a)*this.sx)+PI/2);
      c.scale(sc,sc);c.globalAlpha=prep?1:.7;
      for(const k of [0,1]){
        c.save();c.translate(0,k*13-8);
        poly(c,'#a93629',[-17,-9,0,-2,17,-9,17,1,0,11,-17,1],'#fff1b9',3);
        poly(c,k?'#ff5936':'#ff7953',[-16,-8,0,-1,16,-8,16,-2,0,6,-16,-2]);
        c.restore();
      }
      c.restore();
    }
  }
  health(x,y,w,ratio,enemy=false){
    const c=this.c, h=Math.max(3.5,w*.12);
    c.fillStyle='#182433';c.beginPath();c.roundRect(x-w/2,y,w,h,h*.4);c.fill();
    const fill=enemy?'#ff5c48':ratio<.3?'#ff8345':'#54f891';
    c.fillStyle=fill;c.fillRect(x-w/2+1.1,y+1.1,(w-2.2)*ratio,h-2.2)
  }
  actor(u,i,select,t){
    const [x,y]=this.project(u), c=this.c, s=this.unitSize(u), hero=i>=0, friendly=hero||u.type==='soldier';
    const last=this.last.get(u.id);
    const walk=last&&Math.hypot(u.x-last.x,u.y-last.y)>.001;
    if(hero)this.last.set(u.id,{x:u.x,y:u.y});
    const bob=walk?Math.abs(sin(t*13+i))*.055:sin(t*2.7+i*1.7)*.013;
    c.save();c.translate(x,y);
    if(u.slow)oval(c,0,1,s*.46,s*.22,'#ffdf5755','#ffeaa0',1);
    if(hero){
      oval(c,0,2,s*.41,s*.152,'#05050ab8',heroTints[i][0]+'80',Math.max(1,s*.015));
      oval(c,0,0,s*.28,s*.09,'#0005');
    }
    if(select){
      oval(c,0,0,s*.53,s*.225,'#fff27155','#446236',4);
      oval(c,0,0,s*.53,s*.225,'','#ffff8e',2.7);
      poly(c,'#ffec68',[-s*.11,-s*1.24,s*.11,-s*1.24,0,-s*1.12],'#523415',1.3);
    }
    if(hero&&this.heroes[i>>2].naturalWidth){
      const [sx,sy,w,h]=ART.cuts[i];
      c.save();
      c.translate(0,-s*bob);
      if(walk)c.rotate(sin(t*13+i)*.055);
      if(u.hit>0)c.filter='brightness(1.8)';
      c.drawImage(this.heroes[i>>2],sx,sy,w,h,-s*w/h/2,-s*.96,s*w/h,s);
      c.restore();
    }else{
      c.save();c.scale(s/44,s/44);minion(c,u,t);c.restore();
    }
    const hpw=Math.max(14,s*(hero?.53:.67));
    this.health(0,-s*(hero?(i===2||i>=6?.966:1.016):1.16),hpw,u.hp/u.maxHp,!friendly);
    c.restore();
  }
  effects(g,t){
    const c=this.c;
    for(const f of g.fx){
      const [x,y]=this.project(f), p=1-f.life/f.maxLife, col=f.color;
      c.save();c.globalAlpha=Math.min(1,(1-p)*1.8);c.lineCap='round';
      const r=(f.r||0)*this.sx;
      if(f.type==='beam'||f.type==='chain'){
        const [tx,ty]=this.project({x:f.tx,y:f.ty});
        const start=y-this.size*.29,end=ty-this.size*.19;
        const pts=[x,start];
        if(f.type==='chain'){
          for(let i=1;i<7;i++)pts.push(x+(tx-x)*i/7+cos(i*31.8+t*73)*8,start+(end-start)*i/7+sin(i*6.8+t*53)*8);
        }
        pts.push(tx,end);
        line(c,col,(f.type==='chain'?7:4)*this.unit,pts);
        line(c,'#fffdf5',Math.max(1,2*this.unit),pts);
        sparkle(c,tx,end,this.unit*10);
      }else if(f.type==='text'){
        c.font='bold '+Math.max(12,18*this.unit)+'px Arial';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#252737';
        c.fillStyle=col;c.strokeText(f.text,x,y-this.size*(1.12+p*.52));c.fillText(f.text,x,y-this.size*(1.12+p*.52));
      }else if(f.type==='burst'){
        for(let j=0;j<9;j++){
          const a=j/9*TAU;
          sparkle(c,x+r*p*cos(a),y+r*p*sin(a)-12,(1-p)*8,col)
        }
      }else{
        c.translate(x,y);c.scale(1,this.sy/this.sx);
        if(f.type==='cone'){
          c.rotate(f.angle);
          const g=c.createRadialGradient(0,0,0,0,0,r);
          g.addColorStop(0,'#fffde4bd');g.addColorStop(.55,col+'af');g.addColorStop(1,col+'18');
          c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-f.width/2,f.width/2);c.fill();
          for(let j=-2;j<=2;j++){
            c.rotate(j*.03);
            c.beginPath();c.arc(0,0,r*(.55+p*.35+j*.05),-f.width*.46,f.width*.46);
            c.lineWidth=2;c.strokeStyle=col;c.stroke()
          }
        }else if(f.type==='spin'){
          oval(c,0,0,r,r,col+'55',col,2);
          c.rotate(p*7);
          for(let j=0;j<3;j++){
            c.rotate(TAU/3);c.beginPath();c.arc(0,0,r*.87,0,1.8);c.lineWidth=5*this.unit;c.strokeStyle='#fff7c2';c.stroke()
          }
        }else oval(c,0,0,r*p,r*p,col+'40',col,3);
      }
      c.restore()
    }
    for(const s of g.shots){
      const [x,y]=this.project(s);
      c.save();c.translate(x,y-9*this.unit);
      c.rotate(Math.atan2(s.vy*this.sy,s.vx*this.sx));c.scale(this.unit,this.unit);
      glow(c,0,0,26,'#ff1b65');
      poly(c,'#bc0d42',[-36,0,0,-10,9,0,0,10]);
      oval(c,0,0,10,10,'#ff3485','#5c173e',2);oval(c,1,-1,5,5,'#fff6ab');
      c.restore();
    }
  }
  draw(g,ui){
    const c=this.c,t=g.time,sc=this.unit;
    const selected=ui.ids,units=g.units;
    c.setTransform(1,0,0,1,0,0);c.drawImage(this.terrain,0,0);
    c.setTransform(this.dpr,0,0,this.dpr,0,0);c.lineJoin='round';c.lineCap='round';
    for(let i=0;i<45;i++){
      const angle=i*2.4+t*.019;
      const r=392*((i*.293-t*.016+1000)%1);
      const x=this.cx+cos(angle)*r*this.sx,y=this.cy+sin(angle)*r*this.sy;
      const alpha=.25+.21*sin(t+i);
      c.globalAlpha=alpha;
      if(i%5)oval(c,x,y,2*sc,2*sc,'#ff8b44');else sparkle(c,x,y,3*sc,'#ffbe67');
    }
    c.globalAlpha=1;
    const saint=g.registry.slow;
    if(saint.hp>0&&g.phase==='wave')this.range(saint,saint.range,'#fff8abd9','#ffe25722',false);
    for(const z of g.zones){
      this.range(z,z.r,'#5ef3ff','#188cee66',false);
      this.range(z,z.r*(1-z.life/z.maxLife),'#c2feff81','',false);
      const [x,y]=this.project(z);
      for(let j=0;j<9;j++){
        const a=j*2.4;
        oval(c,x+cos(a)*z.r*this.sx*.67,y+sin(a)*z.r*this.sy*.67+sin(t*4+j)*4,3,3,'#ccffffab');
      }
    }
    for(const u of units){
      if(!selected.includes(u.id)||u.hp<=0)continue;
      if(selected.length===1){
        this.range(u,u.range,'#1f625e9a','#20ecd52a');
        this.range(u,u.range,'#eafffaec','');
        if(u.type==='bean')this.range(g.core,155,'#ffef7c','#ffd35f2c');
        if(u.type==='twins')this.range(u,g.buffRange,'#ddd9ff','#7a45ff32');
      }
      if(ui.preview)this.path(g.preview(u.id,ui.preview),'#fff296',true);
      else if(u.order==='patrol')this.path(u.route,'#e3c4ff',true);
      else if(u.goal)this.path([u,u.goal],u.order==='focus'?'#ff725e':'#f0fffa');
    }
    this.signals(g,t);
    const queue=[g.core,...units.filter(u=>u.hp>0),...g.enemies].sort((a,b)=>a.y-b.y);
    for(const u of queue){
      if(u===g.core){
        c.save();c.translate(this.cx,this.cy+sc*6);c.scale(sc,sc);crystal(c,t,g.core.hit>0);c.restore();
        if(u.hp<u.maxHp)this.health(this.cx,this.cy+sc*44,sc*82,u.hp/u.maxHp);
      }else this.actor(u,g.heroes.indexOf(u),selected.includes(u.id),t);
    }
    this.effects(g,t);
    const now=performance.now();
    this.pulses=this.pulses.filter(p=>now-p.start<550);
    for(const {p,red,start} of this.pulses){
      const [x,y]=this.project(p), r=(now-start)/550;
      c.globalAlpha=1-r;
      oval(c,x,y,sc*(12+28*r),sc*(7+16*r),'#ffffff38',red?'#ff5136':'#ffffff',3);
      c.globalAlpha=1
    }
    if(ui.drag?.moved){
      const d=ui.drag;
      if(d.box){
        c.fillStyle='#b7fff744';c.strokeStyle='#fff8bf';c.lineWidth=1.5;
        c.fillRect(d.x,d.y,d.dx-d.x,d.dy-d.y);c.strokeRect(d.x,d.y,d.dx-d.x,d.dy-d.y);
      }else{
        const dst=this.unproject(d.dx,d.dy);
        for(const u of units)if(selected.includes(u.id))this.path([u,dst],'#fff593');
        oval(c,d.dx,d.dy,21,11,'#ffe46366','#fffbc9',2)
      }
    }
  }
}
