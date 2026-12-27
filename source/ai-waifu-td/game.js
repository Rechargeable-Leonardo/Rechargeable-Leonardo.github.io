'use strict';
const $=s=>document.querySelector(s);
const field=$('#field'), roster=$('#roster'), orders=$('#orders'), overlay=$('#overlay');
const mobile=()=>matchMedia('(max-aspect-ratio:11/10)').matches;
const board=new Stage(field);
let g=new Sim(),speed=1,modal='',sound=true,ctx,toastTimer,tipTimer,tipTarget=null;
const ui={ids:[],drag:null,preview:'',attack:false,multi:false,touch:matchMedia('(pointer:coarse)').matches,groups:{}};
const routes={line:'往返',ring:'环形',arc:'扇区',loop:'闭环'};
const orderNames={idle:'驻守',attack:'进攻',move:'移动',focus:'集火',patrol:'巡逻'};
const num=n=>String(n).padStart(2,'0');
const textTo=(el,text)=>{if(el.textContent!==String(text))el.textContent=text};
const selection=()=>g.units.filter(u=>ui.ids.includes(u.id)&&u.hp>0);
const squad=()=>g.soldiers.map(s=>s.id);
const enemyAt=(x,y,t)=>board.hit(g.shots,x,y,t)||board.hit(g.enemies,x,y,t);
function toast(message,ms=1550){
  clearTimeout(toastTimer);
  const n=$('#notice');n.textContent=message;n.classList.add('show');
  toastTimer=setTimeout(()=>n.classList.remove('show'),ms);
}
function unlock(){
  if(!sound)return;
  try{ctx??=new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended')ctx.resume()}catch{sound=false}
}
function fx(freq=500,end=780,duration=.09,type='sine',level=.042){
  if(!sound||!ctx||ctx.state!=='running')return;
  const o=ctx.createOscillator(), v=ctx.createGain(), t=ctx.currentTime;
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
  v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(level,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+duration+.01);
}
window.addEventListener('pointerdown',unlock,{passive:true});
// Some mobile browsers suppress the first synthetic mouse click after a drag.
// Dispatch a button tap on release and suppress only that tap's compatibility click.
let buttonTouch=null;
document.addEventListener('touchstart',e=>{
  const button=e.target.closest('button');
  buttonTouch=button&&e.touches.length===1?{button,point:e.touches[0]}:null;
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!buttonTouch)return;
  const t=e.touches[0],p=buttonTouch.point;
  if(Math.hypot(t.clientX-p.clientX,t.clientY-p.clientY)>10)buttonTouch=null;
},{passive:true});
document.addEventListener('touchcancel',()=>buttonTouch=null,{passive:true});
document.addEventListener('touchend',e=>{
  const candidate=buttonTouch;
  buttonTouch=null;
  if(!candidate||!e.cancelable)return;
  const t=e.changedTouches[0],button=candidate.button;
  if(!button.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
  e.preventDefault();button.click();
},{passive:false});
function toggleSound(){
  sound=!sound;
  if(sound){unlock();fx()}
  $('#sound i').innerHTML=icon(sound?'audio':'muted');
  $('#sound').setAttribute('aria-pressed',String(sound));
  toast(sound?'已开启音效':'已关闭音效');
}
function setSpeed(){
  speed=speed%3+1;$('#speed span').textContent=speed+'×';fx(450,600*speed);
}
function hideTip(){
  clearTimeout(tipTimer);tipTarget=null;$('#tooltip').hidden=true;
}
function showTip(u){
  if(!u||modal||ui.drag)return;
  const el=$('#tooltip');
  el.innerHTML='<small>'+Math.ceil(u.hp)+' / '+u.maxHp+'</small><b>'+u.name+' · '+u.role+'</b><p>'+u.desc+'</p>攻击距离 '+Math.round(u.range)+'　'+(u.hp>0?orderNames[u.order]:'复活中');
  el.hidden=false;
}
function initRoster(){
  roster.innerHTML=g.heroes.map((u,i)=>'<button class="hero" aria-label="'+u.name+'，'+u.role+'" style="--tint:'+heroTints[i][0]+';--deep:'+heroTints[i][1]+'"><span class="hero-pic">'+portrait(i)+'</span><kbd>'+(i+1)+'</kbd><span class="hero-title"><span class="badge">'+emblem(i)+'</span><b>'+u.name+'</b><span class="pct">100%</span></span><span class="role">'+u.role+'</span><div class="hero-hp"><i></i></div><em hidden></em></button>').join('');
  for(const [i,el] of [...roster.children].entries()){
    const u=g.heroes[i];
    el.onclick=e=>{hideTip();pick(u,e.shiftKey)};
    el.onpointerenter=e=>{
      if(e.pointerType!=='mouse')return;
      tipTarget=u;tipTimer=setTimeout(()=>showTip(u),320);
    };
    el.onpointerleave=hideTip;
  }
}
function deselect(){
  ui.multi=false;select([]);
}
function select(ids){
  ui.ids=g.units.filter(u=>u.hp>0&&ids.includes(u.id)).map(u=>u.id);
  ui.preview='';ui.attack=false;
  if(!ui.ids.length)ui.multi=false;
  hideTip();makeOrders();
}
function pick(u,add){
  if(u.hp<=0){toast(u.name+' 正在复活 · '+Math.ceil(u.revive)+' 秒');return}
  if(ui.multi||add){
    select(ui.ids.includes(u.id)?ui.ids.filter(id=>id!==u.id):[...ui.ids,u.id]);
  }else select([u.id]);
  fx(580,900);
}
function army(){
  if(!squad().length)return toast('点击「征召」让大小姐派出卫兵');
  select(squad());fx();
}
function recruit(){
  if(g.registry.summon.hp<=0)return toast('大小姐复活后可继续征召');
  if(g.soldiers.length>=g.cap)return toast('军团人口已满');
  if(g.buy()){
    const u=g.soldiers.at(-1);
    select([u.id]);board.pulse(u);toast('卫兵已就位，点击地面调遣');fx(370,1050,.19,'triangle')
  }else toast('金币不足，还差 '+(g.cost-g.gold)+' 枚')
}
function repair(){
  if(g.core.hp>=g.core.maxHp)return toast('核心耐久已满');
  const old=g.core.hp;
  if(g.repair()){fx(440,1150,.25);toast('核心耐久 +'+Math.ceil(g.core.hp-old))}
  else toast('金币不足，还差 '+(g.repairCost-g.gold)+' 枚');
}
function start(){
  if(!g.start())return;
  hideTip();ui.preview='';makeOrders();fx(200,540,.34,'triangle',.12);
  toast('第 '+g.wave+' 波来袭 · '+g.waveSize+' 名敌人');
}
function send(kind,target){
  const ok=g.command(ui.ids,kind,target);
  if(!ok){toast(kind==='resume'?'尚未分配巡逻路线':'请先选中存活的角色');return}
  ui.preview='';ui.attack=false;ui.multi=false;
  if(target&&typeof target==='object')board.pulse(target,kind==='focus');
  fx(720,320,.11,'triangle',.085);
  makeOrders();
}
function target(x,y,touch,forceGround=false){
  if(!ui.ids.length){toast('先点选角色或下方头像');return}
  const foe=!forceGround&&enemyAt(x,y,touch);
  if(foe)return send('focus',foe);
  const p=board.unproject(x,y);
  const d=Math.hypot(p.x,p.y);
  if(d>345){p.x*=345/d;p.y*=345/d}
  send(ui.attack?'attack':'move',p);
}
function button(id,label,symbol,on=false,extra=''){
  return '<button data-do="'+id+'" class="'+(on?'on ':'')+extra+'" '+(!label?'aria-label="'+(id==='cancel'?'取消选择':id==='back'?'返回':'确认巡逻')+'"':'')+'>'+(symbol?icon(symbol):'')+label+'</button>';
}
function makeOrders(){
  const sel=selection(),single=sel.length===1?sel[0]:null;
  orders.hidden=!sel.length;
  $('#hint').hidden=!!sel.length;
  $('#hint').innerHTML=ui.touch||mobile()?icon('tap')+'点头像再点地面<i></i>拖动角色移动':icon('mouse')+'左键选中或框选<i></i>右键移动或集火';
  if(!sel.length)return;
  if(ui.preview){
    orders.innerHTML=button('back','','back',false,'iconbtn')+Object.entries(routes).map(([id,label])=>button(id,label,'',ui.preview===id)).join('')+button('assign','','check',true,'iconbtn');
  }else{
    const saved=sel.some(u=>u.route.length&&u.order!=='patrol');
    orders.innerHTML='<button class="selinfo" data-do="info" title="查看属性">'+(single?single.name:sel.length+' 单位')+'<small id="status"></small></button>'+
      button('multi','多选','select',ui.multi)+button('attack',ui.attack?'点目标':'进攻','attack',ui.attack)+
      button('patrol','巡逻','patrol',sel.some(u=>u.order==='patrol'))+
      (saved?button('resume','续巡','back'):'')+button('stop','停止','stop')+button('cancel','','close',false,'iconbtn');
  }
  updateOrderStatus();
}
function updateOrderStatus(){
  const s=$('#status');if(!s||orders.hidden)return;
  const sel=selection(),u=sel[0];
  if(u)textTo(s,sel.length===1?orderNames[u.order]+' · '+Math.ceil(u.hp):'编队');
}
orders.onclick=e=>{
  const cmd=e.target.closest('button')?.dataset.do;
  if(!cmd)return;
  if(cmd==='info')return detail();
  if(cmd==='cancel')return deselect();
  if(cmd==='attack'){ui.attack=!ui.attack;if(ui.attack)toast('点地面边走边打，点敌人或飞弹集火')}
  if(cmd==='multi'){ui.multi=!ui.multi;if(ui.multi)toast('继续点选角色，点地面让编队移动')}
  if(cmd==='patrol')ui.preview='ring';
  if(cmd in routes)ui.preview=cmd;
  if(cmd==='back')ui.preview='';
  if(cmd==='assign'){toast('已分配'+routes[ui.preview]+'巡逻');return send('patrol',ui.preview)}
  if(cmd==='resume'||cmd==='stop')return send(cmd);
  makeOrders();fx()
};
field.oncontextmenu=e=>e.preventDefault();
field.onpointerdown=e=>{
  if(modal||!e.isPrimary||![0,2].includes(e.button)||ui.drag)return;
  e.preventDefault();hideTip();
  const x=e.clientX,y=e.clientY,touch=e.pointerType!=='mouse';
  if(touch!==ui.touch){ui.touch=touch;makeOrders()}
  const right=e.button===2;
  const ally=right?null:board.hit(g.units,x,y,touch);
  const foe=ui.ids.length&&enemyAt(x,y,touch);
  ui.drag={id:e.pointerId,x,y,dx:x,dy:y,touch,right,ally,foe,add:e.shiftKey,box:!ally&&!right,moved:false};
  field.setPointerCapture(e.pointerId);
};
field.onpointermove=e=>{
  const d=ui.drag;
  if(!d){
    if(e.pointerType==='mouse'){
      const u=board.hit(g.units,e.clientX,e.clientY);
      field.style.cursor=u?'pointer':ui.ids.length?'crosshair':'default';
    }
    return;
  }
  if(d.id!==e.pointerId)return;
  d.dx=e.clientX;d.dy=e.clientY;
  if(!d.moved&&Math.hypot(d.dx-d.x,d.dy-d.y)>(d.touch?10:5)){
    d.moved=true;
    if(d.ally&&!ui.ids.includes(d.ally.id))select([d.ally.id]);
  }
};
field.onpointerup=e=>{
  const d=ui.drag;
  if(d?.id!==e.pointerId)return;
  ui.drag=null;
  if(modal)return;
  const x=e.clientX,y=e.clientY;
  if(!d.moved&&d.foe&&(!d.ally||ui.attack||d.foe.type==='shot')){
    if(d.foe.hp>0)send('focus',d.foe);
  }else if(d.moved&&d.box){
    const found=g.units.filter(u=>{
      const [px,py]=board.project(u),cy=py-board.unitSize(u)*.4;
      return (px-x)*(px-d.x)<=0&&(cy-y)*(cy-d.y)<=0;
    }).map(u=>u.id);
    if(found.length){select((ui.multi||d.add)?[...ui.ids,...found]:found);fx()}
    else if(d.touch&&ui.ids.length)target(x,y,true);
    else deselect();
  }else if(d.right||d.moved)target(x,y,d.touch);
  else if(ui.ids.length&&enemyAt(x,y,d.touch)&&(!d.ally||ui.attack||board.hit(g.shots,x,y,d.touch)))target(x,y,d.touch);
  else if(d.ally)pick(d.ally,d.add);
  else if(ui.ids.length)target(x,y,d.touch);
  else if(Math.hypot(x-board.cx,y-board.cy)<board.size*.7)toast('守住核心，抵御全部 '+g.total+' 波敌潮');
  else if(enemyAt(x,y,d.touch))toast('先点选角色，再点敌人集火');
};
field.onpointercancel=field.onlostpointercapture=e=>{
  if(ui.drag?.id===e.pointerId)ui.drag=null;
};
function btn(id,name,primary=false){return '<button class="btn'+(primary?' primary':'')+'" data-dialog="'+id+'">'+name+'</button>'}
function buttons(...html){return '<div class="btns">'+html.join('')+'</div>'}
function dialog(mode,title,html){
  hideTip();ui.drag=null;modal=mode;
  $('#notice').classList.remove('show');
  $('#title').textContent=title;$('#dialog').innerHTML=html;
  overlay.hidden=false;overlay.className=mode;$('section').scrollTop=0;
  $('footer').inert=$('#hud').inert=true;
}
function close(){
  if(!g.active())return;
  $('footer').inert=$('#hud').inert=false;
  overlay.hidden=true;modal='';makeOrders();
}
function pause(){
  dialog('pause','已暂停','<p style="text-align:center">第 '+g.wave+' 波　·　已击退 '+g.kills+' 名敌人</p>'+
    buttons(btn('resume','继续游戏',true),btn('help','操作指南'),btn('report','战斗统计'),btn('audio',sound?'关闭音效':'开启音效'),btn('confirm','重新开始')));
}
function help(){
  dialog('help','星环守卫 · 操作指南',
    '<p><b>守住水晶</b>　红色箭头预告来敌方向。布防不限时，开战后角色自动攻击，击退全部 5 波即可获胜。角色阵亡后 9 秒自动复活。</p>'+
    '<p><b>触屏</b>　拖动场上角色，或先点头像再点地面。点「多选」连续选人，也可从空地拖框。点选中角色的名字查看属性。</p>'+
    '<p><b>鼠标键盘</b>　左键选人或框选，Shift 加选，右键移动或集火。1–8 选角色，Shift + 1–8 存编队，Alt + 1–8 调用。G 选军团，A 攻击移动，S 停止，P 巡逻，F 调速，空格开战或暂停。</p>'+
    '<p><b>调遣</b>　点敌人或粉色飞弹可集火。普通移动持续前进，「进攻」遇敌停下。巡逻先选模板，点对勾生效。「续巡」可恢复原路线。</p>'+
    '<p><b>布防提示</b>　让暴力女环形巡逻，圣女与大肥鱼协同控场。把豆姐调进核心附近的金圈赚金币，向薄弱方向派出大小姐的卫兵。金币也可修复核心。</p>'+
    buttons(btn('report','战斗统计'),btn('resume','返回战场',true)));
}
function detail(){
  const sel=selection();
  const entries=sel.map(u=>{
    const i=g.heroes.indexOf(u);
    const art=i<0?'<div class="figure sentry">'+icon('helmet')+'</div>':'<div class="figure" style="--tint:'+heroTints[i][0]+'">'+portrait(i,true)+'</div>';
    const extra=g.upgrades.filter(k=>k.hero===u.id).map(k=>'<p><b>'+k.name+'</b>　'+k.desc+'</p>').join('');
    return '<article>'+art+'<div><p><b>'+u.name+' · '+u.role+'</b></p><p>'+u.desc+'</p><p>生命 '+Math.ceil(u.hp)+' / '+u.maxHp+'　射程 '+u.range+'</p>'+extra+'</div></article>';
  }).join('');
  dialog('detail',sel.length===1?'角色信息':'编队信息',entries+buttons(btn('resume','返回战场',true)));
}
function report(){
  const st=g.stats,max=Math.max(...Object.values(st.damage),1);
  const rows=[...g.heroes,{id:'soldier',name:'卫兵',color:'#dba2ff'}].sort((a,b)=>st.damage[b.id]-st.damage[a.id]).map(u=>{
    const n=st.damage[u.id];return '<div><b>'+u.name+'</b><i style="width:'+n/max*62+'%;background:'+u.color+'"></i><span>'+Math.ceil(n)+'</span></div>'
  }).join('');
  const summary='<div class="summary"><span>击退 '+g.kills+'</span><span>收入 '+st.earned+'</span><span>核心受损 '+Math.ceil(st.taken)+'</span><span>损失卫兵 '+st.lost+'</span></div>';
  const build=g.upgrades.length?'<p>强化　'+g.upgrades.map(k=>k.name).join(' · ')+'</p>':'';
  const waveList=st.waves.map(w=>'<p>第 '+w.wave+' 波　'+Math.ceil(w.seconds)+' 秒　核心 −'+Math.ceil(w.taken)+'　金币 +'+w.earned+'</p>').join('');
  const end=!g.active();
  dialog('report',end?(g.phase==='won'?'守卫成功':'核心失守'):'战斗统计',
    (end?'<p style="text-align:center">'+(g.phase==='won'?'全部 5 波敌潮已击退':'防线在第 '+g.wave+' 波被突破')+'</p>':'')+
    summary+'<div class="rows">'+rows+'</div>'+build+waveList+buttons(end?btn('again','再来一局',true):btn('resume','返回战场',true)));
}
function upgrade(){
  const last=g.stats.waves.at(-1);
  const cards=g.cards.map((k,i)=>{
    const h=g.heroes.findIndex(u=>u.id===k.hero);
    return '<button class="pick plate" data-dialog="pick'+i+'"><div class="medal">'+(h>=0?portrait(h):'<img src="art/core.svg" alt="">')+'</div><small>'+(h<0?'全军':g.heroes[h].name)+' · '+k.tag+'</small><b>'+k.name+'</b><span>'+k.desc+'</span></button>'
  }).join('');
  dialog('upgrade','选择一项强化','<div class="summary"><span>第 '+g.wave+' 波已击退</span><span>金币 +'+last.earned+'</span><span>核心耐久 −'+Math.ceil(last.taken)+'</span></div><div class="picks">'+cards+'</div><p style="text-align:center;margin-top:1.25rem">强化持续到本局结束，存活单位恢复 25% 生命</p>');
}
function choose(i){
  if(!g.choose(i))return;
  deselect();close();fx(380,1390,.36,'triangle',.13);toast('已获得「'+g.upgrades.at(-1).name+'」');
}
function restart(){
  g=new Sim();speed=1;$('#speed span').textContent='1×';
  ui.groups={};board.last.clear();board.pulses=[];
  initRoster();deselect();close();updateHUD();fx()
}
overlay.onclick=e=>{
  const id=e.target.closest('button')?.dataset.dialog;
  if(e.target===overlay&&modal!=='confirm')return close();
  if(!id)return;
  if(id.startsWith('pick'))return choose(+id.slice(-1));
  const actions={resume:close,help,report,again:restart,pause,audio:()=>{toggleSound();pause()},
    confirm:()=>dialog('confirm','重新开始？','<p style="text-align:center">本局的进度和已获得的强化将清空。</p>'+buttons(btn('pause','返回'),btn('again','重新开始',true)))};
  actions[id]?.()
};
$('#launch').onclick=start;$('#speed').onclick=setSpeed;$('#pause').onclick=pause;$('#guide').onclick=help;
$('#sound').onclick=toggleSound;$('#army').onclick=army;$('#recruit').onclick=recruit;$('#repair').onclick=repair;$('#battleStatus').onclick=report;
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.isComposing)return;
  const key=e.key.toLowerCase(),digit=/^Digit[1-8]$/.test(e.code)?+e.code.slice(-1):+key;
  if(![' ','escape','a','g','s','p','h','f','enter'].includes(key)&&!(digit>=1&&digit<=8))return;
  if(e.ctrlKey&&!digit)return;
  if(key==='enter'&&document.activeElement?.tagName==='BUTTON')return;
  e.preventDefault();unlock();
  if(modal){
    if(modal==='upgrade'&&digit>=1&&digit<=3)choose(digit-1);
    else if(key==='escape'||key===' ')close();
    return
  }
  if(digit){
    if(e.shiftKey||e.ctrlKey){
      if(!ui.ids.length)return toast('先选中要保存的单位');
      ui.groups[digit]=ui.ids.slice();toast('已保存编队 '+digit+' · Alt + '+digit+' 调用');
    }else if(e.altKey){
      select(ui.groups[digit]||[]);toast(ui.ids.length?'编队 '+digit:'编队暂无可用单位');
    }else pick(g.heroes[digit-1],e.shiftKey);
    return;
  }
  if(key===' ')return g.phase==='prep'?start():pause();
  if(key==='escape'){
    if(ui.preview||ui.attack){ui.preview='';ui.attack=false;makeOrders();return}
    return ui.ids.length?deselect():pause();
  }
  if(key==='g')return army();
  if(key==='f')return setSpeed();
  if(key==='h')return help();
  if(!ui.ids.length)return;
  if(key==='enter'&&ui.preview)return send('patrol',ui.preview);
  if(key==='a'){ui.preview='';ui.attack=!ui.attack}
  if(key==='s')return send('stop');
  if(key==='p'){if(ui.preview)return send('patrol',ui.preview);ui.preview='ring'}
  makeOrders()
});
const damageWindow=[];
function updateHUD(){
  const ratio=g.core.hp/g.core.maxHp;
  textTo($('#hp'),Math.ceil(g.core.hp)+' / '+g.core.maxHp);
  $('#life').style.width=100*ratio+'%';$('#life').classList.toggle('low',ratio<.3);
  textTo($('#gold'),g.gold);textTo($('#pop'),g.soldiers.length+'/'+g.cap);
  for(const [id,cost] of [['recruit',g.cost],['repair',g.repairCost]]){
    textTo($('#'+id+' span'),cost);$('#'+id).classList.toggle('poor',cost>g.gold)
  }
  $('#recruit').title='在大小姐身边征召卫兵，消耗 '+g.cost+' 金币';
  $('#repair').title='恢复核心 '+g.repairPower+' 耐久，消耗 '+g.repairCost+' 金币';
  textTo($('#wave'),num(g.wave));
  const prep=g.phase==='prep';
  textTo($('#phase'),prep?'布防阶段':'交战中');
  $('#phase').classList.toggle('live',!prep);
  [...$('#waveprog').children].forEach((el,i)=>el.classList.toggle('active',i<g.wave));
  const damage=Object.values(g.stats.damage).reduce((a,b)=>a+b,0);
  if(prep)damageWindow.length=0;
  damageWindow.push({t:g.time,damage});
  while(damageWindow.length>1&&damageWindow[1].t<=g.time-1)damageWindow.shift();
  textTo($('#dps'),Math.round(damage-damageWindow[0].damage));
  textTo($('#kills'),g.kills);
  $('#launch').hidden=!prep;$('#battleStatus').hidden=prep;
  textTo($('#left'),g.remaining);
  if(selection().length!==ui.ids.length)select(ui.ids);
  for(const [i,u] of g.heroes.entries()){
    const el=roster.children[i], bar=el.querySelector('.hero-hp i'), rev=el.querySelector('em');
    el.classList.toggle('selected',ui.ids.includes(u.id));el.classList.toggle('down',u.hp<=0);
    el.setAttribute('aria-pressed',ui.ids.includes(u.id));
    bar.style.width=100*u.hp/u.maxHp+'%';bar.classList.toggle('low',u.hp/u.maxHp<.3);
    textTo(el.querySelector('.pct'),Math.ceil(100*u.hp/u.maxHp)+'%');
    rev.hidden=u.hp>0;if(!rev.hidden)textTo(rev,Math.ceil(u.revive)+'s');
  }
  updateOrderStatus();
}
function resize(){board.layout();makeOrders()}
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!modal&&g.phase==='wave')pause()});
let lastFrame=performance.now(),lastHUD=0,lastSfx=0;
function frame(ms){
  const dt=Math.min(.1,(ms-lastFrame)/1000);lastFrame=ms;
  if(!modal){
    const phase=g.phase, kills=g.kills, hp=g.core.hp;
    g.step(dt*speed);
    if(g.phase!==phase){
      if(g.phase==='upgrade'){fx(400,1200,.32);upgrade()}
      else if(!g.active()){fx(400,g.phase==='won'?1300:60,.65,'triangle',.12);report()}
    }
    if(g.core.hp<hp)fx(160,42,.23,'triangle',.14);
    else if(g.kills>kills&&ms-lastSfx>95){fx(250,62,.13,'triangle',.075);lastSfx=ms}
    if(ms-lastHUD>65||phase!==g.phase){lastHUD=ms;updateHUD()}
  }
  board.draw(g,ui);requestAnimationFrame(frame)
}
initRoster();resize();updateHUD();requestAnimationFrame(frame);
