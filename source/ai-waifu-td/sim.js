/* 星环守卫 — world units and seconds. This file has no DOM or rendering dependencies. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const bearing = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const at = (p, a, r) => ({x:p.x + Math.cos(a) * r, y:p.y + Math.sin(a) * r});
  const point = (x, y) => ({x, y});
  const center = point(0, 0);
  const clamp = (x, min, max) => Math.min(max, Math.max(x, min));
  const nearest = (p, list, limit, excluded) => {
    let target = null;
    for (const e of list) {
      if (e.hp <= 0 || excluded?.has(e)) continue;
      const d = distance(p, e);
      if (d <= limit) { limit = d; target = e; }
    }
    return target;
  };
  // Distances refer to ground anchors, including on a perspective-compressed canvas.
  function field(p, min = 66, max = 345) {
    const r = distance(center,p);
    return r >= min && r <= max ? point(p.x,p.y) : at(center, bearing(center,p), clamp(r,min,max));
  }
  function hero(name, role, desc, color, x, y, hp, speed, range, dmg, period, skill) {
    return {name, role, desc, color, x, y, hp, speed, range, dmg, period, skill, r:22};
  }
  const heroes = {
    dragon: hero('龙娘','扇形吐息','向主目标喷吐，灼烧同方向扇形内的其他敌人。','#77f9cf',-244,32,315,110,210,57,1.35,'cone'),
    cat: hero('哈基米','连锁闪电','闪电会向邻近的另外 3 个敌人弹射，伤害逐次衰减。','#c7a0ff',244,32,240,134,226,33,1,'chain'),
    saint: hero('圣女','减速光环','光环使范围内的敌人减速 38%，并对单个敌人发射光箭。','#ffd57b',-156,-113,290,109,177,14,1,'slow'),
    whale: hero('大肥鱼','持续侵蚀','在目标脚下留下持续 3 秒的水域，每半秒侵蚀一次。','#6fdaff',-167,195,230,105,250,15,2.35,'pool'),
    lady: hero('大小姐','军团指挥','征召士兵在身边集结，自己远程单点射击。复活期间无法征召。','#e7a8ff',167,195,275,108,175,16,1,'summon'),
    axe: hero('暴力女','旋风斩','移动中也会挥动巨斧，对身边所有敌人造成等额伤害。','#ff9968',0,-180,590,153,84,58,.86,'spin'),
    bean: hero('豆姐','后勤补给','靠近核心 155 范围内，每 4 秒战斗时间额外赚取 6 金币。可远程射击。','#ff9687',0,256,245,118,145,19,.92,'supply'),
    twins: hero('双子星','火力增幅','双人共享生命，进行单体射击。周围 170 范围内的友军攻击力增加 22%。','#dcdeff',156,-113,275,120,195,24,.92,'boost')
  };
  const soldier = hero('军团卫兵','前排防御','独立移动与射击，可以阻挡敌人和飞弹。阵亡后需重新征召。','#dcabff',0,0,205,125,112,17,1.2,'single');
  soldier.r = 16;
  const enemies = {
    grunt:  {name:'侵袭者',hp:92, speed:42,r:14,dmg:14,period:1.1,bounty:3,color:'#ff6363'},
    fast:   {name:'疾行者',hp:62, speed:78,r:12,dmg:9,period:.78,bounty:3,color:'#ff914a'},
    heavy:  {name:'破阵者',hp:270,speed:28,r:23,dmg:32,period:1.3,bounty:7,color:'#de235e'},
    ranged: {name:'投弹手',hp:85, speed:37,r:15,dmg:24,period:1.95,bounty:5,color:'#fc6aff',range:224}
  };
  // Octants start on the right and run clockwise. Pattern letters form each squad.
  const waves = [
    {count:16, dirs:[4,0,6], interval:.83, pattern:'ggggfg'},
    {count:24, dirs:[1,2,3,7], interval:.68, pattern:'ggfrggfh'},
    {count:32, dirs:[4,0,5,1,7,3], interval:.58, pattern:'hggffgrg'},
    {count:42, dirs:[6,7,0,2,3,4,5,1], interval:.49, pattern:'grffhgrghg'},
    {count:55, dirs:[0,4,1,5,2,6,3,7], interval:.42, pattern:'hfrgghgfrfggh'}
  ];
  const types = {g:'grunt',f:'fast',h:'heavy',r:'ranged'};
  function card(id, name, desc, hero, tag, effect, value, limit = 1) {
    return {id,name,desc,hero,tag,effect,value,limit};
  }
  const cards = [
    card('flame','龙焰风暴','吐息角度增加 40°，扩散伤害提升至主目标的 85%。','dragon','专属','flame',1),
    card('electric','过载电弧','闪电多弹射 2 次，弹射距离增加 35。','cat','专属','electric',1),
    card('winter','冬日礼赞','圣女光环范围增加 35，减速强化至 55%。','saint','专属','winter',1),
    card('tide','潮汐涌动','侵蚀半径增加 35，持续伤害提高 35%。','whale','专属','tide',1),
    card('guard','禁卫军团','军团上限增加 2，新老卫兵的生命和伤害提高 45%。','lady','专属','guard',1),
    card('rage','疾风战斧','旋风斩半径增加 32，攻击间隔缩短 25%。','axe','专属','rage',1),
    card('savings','战时工业','立即获得 80 金币，征召费用降低 15。','bean','协同','savings',80),
    card('stars','双星共鸣','双子星的友军增伤提高至 40%，作用半径增加至 220。','twins','专属','stars',1),
    card('ice','凝滞侵蚀','圣女减速范围内的敌人受到双倍侵蚀伤害。','whale','协同','ice',1),
    card('sanctum','圣域绞杀','旋风斩对减速中的敌人造成双倍伤害。','axe','协同','sanctum',1),
    card('speed','全军急行','全员移动速度增加 25%，攻击间隔缩短 15%。','','全局','speed',1,2),
    card('power','火力全开','全体角色和军团的攻击伤害提高 20%。','','全局','power',.2,2),
    card('heal','水晶重构','核心最大耐久增加 250，并立即恢复 450 耐久。','','全局','heal',450,2)
  ];
  // Optional, declarative balance packs. No script strings are evaluated.
  // new Sim({version:1, heroes:{axe:{hp:700}}, enemies:{grunt:{hp:110}}})
  function configure(mod) {
    if (mod.version !== undefined && mod.version !== 1) throw Error('数据包版本不兼容');
    const content = {heroes, enemies};
    for (const group of ['heroes','enemies']) {
      if (!mod[group]) continue;
      content[group] = {...content[group]};
      for (const [id, patch] of Object.entries(mod[group])) {
        if (!Object.hasOwn(content[group],id)) throw Error('未知单位 ' + id);
        const def = {...content[group][id]};
        for (const [key, n] of Object.entries(patch)) {
          if (!['hp','speed','range','dmg','period'].includes(key) ||
              !Object.hasOwn(def,key) || !Number.isFinite(n) || n <= 0 || n > 10000) {
            throw Error('无效的数值 ' + key);
          }
          def[key] = n;
        }
        content[group][id] = def;
      }
    }
    return content;
  }
  function unit(id,type,def) {
    return {...def,id,type,maxHp:def.hp,spawn:point(def.x,def.y),order:'idle',goal:null,
      route:[],index:0,revive:0,hit:0,slow:false,cool:0};
  }
  class Sim {
    constructor(mod = {}) {
      this.content = configure(mod);
      this.heroes = Object.entries(this.content.heroes).map(([id, def]) => unit(id,id,def));
      this.registry = Object.fromEntries(this.heroes.map(u => [u.skill,u]));
      this.soldiers = []; this.enemies = []; this.shots = []; this.fx = []; this.zones = [];
      this.core = {id:'core',x:0,y:0,r:42,hp:1200,maxHp:1200,hit:0};
      this.gold = 100; this.cap = 5; this.cost = 45;
      this.repairCost = 65; this.repairPower = 220;
      this.time = 0; this.waveTime = 0; this.kills = 0; this.serial = 0; this.supplyTime = 0;
      this.total = waves.length; this.wave = 1; this.cards = []; this.upgrades = []; this.mods = {};
      this.stats = {damage:Object.fromEntries([...this.heroes.map(u => u.id),'soldier'].map(id=>[id,0])),
        lost:0,earned:0,moves:0,taken:0,slowTime:0,heroDamage:0,waves:[]};
      this.prepare();
    }
    get units() { return this.heroes.concat(this.soldiers); }
    get remaining() { return this.waveSize - this.spawned + this.enemies.length; }
    get buffRange() { return this.mods.stars ? 220 : 170; }
    prepare() {
      this.phase = 'prep';
      const plan = waves[this.wave-1];
      this.directions = plan.dirs.map(i => i * TAU / 8);
      this.waveSize = plan.count;
      this.waveTime = 0; this.spawned = 0; this.nextSpawn = 0;
      this.cards = [];
    }
    start() {
      if (this.phase !== 'prep') return false;
      this.phase = 'wave';
      this.baseline = {taken:this.stats.taken,lost:this.stats.lost,earned:this.stats.earned,
        heroDamage:this.stats.heroDamage,damage:{...this.stats.damage}};
      return true;
    }
    end(won) {
      const st = this.stats, b = this.baseline;
      st.waves.push({wave:this.wave,seconds:this.waveTime,taken:st.taken-b.taken,earned:st.earned-b.earned,
        lost:st.lost-b.lost,heroDamage:st.heroDamage-b.heroDamage,
        damage:Object.fromEntries(Object.keys(st.damage).map(key => [key,st.damage[key]-b.damage[key]]))});
      if (!won) { this.phase = 'lost'; return; }
      this.zones = []; this.shots = [];
      if (this.wave === this.total) { this.phase = 'won'; return; }
      this.phase = 'upgrade';
      const pool = cards.filter(c => this.upgrades.filter(u => u.id === c.id).length < c.limit);
      while (this.cards.length < 3) this.cards.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    }
    choose(index) {
      if (this.phase !== 'upgrade' || !Number.isInteger(index) || !this.cards[index]) return false;
      const card = this.cards[index], key = card.effect;
      this.upgrades.push(card);
      this.mods[key] = (this.mods[key] || 0) + card.value;
      const q = this.registry;
      if (key === 'heal') {
        this.core.maxHp += 250;
        this.core.hp = Math.min(this.core.hp+card.value,this.core.maxHp);
      } else if (key === 'guard') {
        this.cap += 2;
        this.soldiers.forEach(s => this.improve(s));
      } else if (key === 'savings') {
        this.cost -= 15; this.income(card.value);
      } else if (key === 'winter') q.slow.range += 35;
      else if (key === 'rage') { q.spin.range += 32; q.spin.period *= .75; }
      for (const u of this.units) {
        if (u.hp > 0) u.hp = Math.min(u.maxHp,u.hp+Math.ceil(u.maxHp*.25));
        if (u.order === 'focus') this.stop(u);
      }
      this.wave++; this.prepare(); return true;
    }
    income(n) { this.gold += n; this.stats.earned += n; }
    improve(s) {
      s.dmg *= 1.45; s.maxHp = Math.ceil(s.maxHp*1.45); s.hp += s.maxHp-soldier.hp;
    }
    buy() {
      const owner = this.registry.summon;
      if (!this.active() || owner.hp<=0 || this.gold<this.cost || this.soldiers.length>=this.cap) return false;
      this.gold -= this.cost;
      const s = unit('s'+(++this.serial),'soldier',soldier);
      Object.assign(s, this.freeSpot(owner,s.r,this.occupied(),true));
      if (this.mods.guard) this.improve(s);
      this.soldiers.push(s);
      this.effect('spawn',s,s.color,.6,{r:42});
      return true;
    }
    repair() {
      const c = this.core;
      if (!this.active() || c.hp>=c.maxHp || this.gold<this.repairCost) return false;
      this.gold -= this.repairCost;
      const amount = Math.min(c.maxHp-c.hp,this.repairPower);
      c.hp += amount;
      this.effect('heal',c,'#66ffb3',.75,{r:92});
      this.effect('text',c,'#7bff9b',1,{text:'+'+amount});
      return true;
    }
    active() { return this.phase==='prep' || this.phase==='wave'; }
    occupied(exclude=[]) {
      const reserved=[];
      for(const u of this.units) {
        if (u.hp<=0 || exclude.includes(u)) continue;
        reserved.push(u);
        if (u.order==='move' || u.order==='attack') reserved.push({...u.goal,r:u.r});
      }
      return reserved;
    }
    // Reserve actual positions and pending destinations. Clamping formation
    // offsets alone can collapse several slots into one at the rim or crystal.
    freeSpot(p,r,reserved,avoidEnemies=false) {
      const origin=field(p);
      let fallback;
      for (let ring=0; ring<=8; ring++) {
        const count=Math.max(1,ring*6);
        for (let i=0;i<count;i++) {
          const dest=at(origin,TAU*i/count,ring*66);
          const radius=distance(dest,center);
          if (radius<65.99 || radius>345.01) continue;
          if (reserved.some(v=>distance(dest,v)<1.45*(r+v.r))) continue;
          if (!avoidEnemies || !nearest(dest,this.enemies,44)) return dest;
          fallback ??= dest;
        }
      }
      return fallback||origin;
    }
    formation(group,target,order) {
      const reserved=this.occupied(group);
      const n=group.length;
      const centroid=point(0,0);
      for (const u of group) { centroid.x+=u.x/n; centroid.y+=u.y/n; }
      group.sort((a,b)=>bearing(centroid,a)-bearing(centroid,b));
      const start=bearing(centroid,group[0]);
      const radius=n===1 ? 0 : 1.5*Math.max(...group.map(u=>u.r))/Math.sin(Math.PI/n);
      const origin=field(target,0,345);
      for (const [i,u] of group.entries()) {
        const slot=at(origin,start+TAU*i/n,radius);
        u.goal=this.freeSpot(slot,u.r,reserved);
        reserved.push({...u.goal,r:u.r});
        u.order=order;
      }
    }
    stop(u) { u.order='idle'; u.goal=null; }
    preview(id, template) {
      const p = this.units.find(u=>u.id===id);
      if (!p) return [];
      const a = bearing(center,p), radius = distance(center,p);
      const arc = da => at(center,a+da,radius);
      if (template==='ring') return Array.from({length:32},(_,i)=>arc(TAU*i/32));
      if (template==='line') return [field(at(p,a+TAU/4,100)),field(at(p,a-TAU/4,100))];
      if (template==='arc') return [0,1,2,3,4,3,2,1,0,-1,-2,-3,-4,-3,-2,-1].map(i=>arc(i*.18));
      if (template==='loop') {
        const vertex = (side,edge) => field(at(center,a+side*.5,radius+65*edge));
        return [vertex(-1,1),vertex(-1,-1),vertex(1,-1),vertex(1,1)];
      }
      return [];
    }
    command(ids, order, target) {
      if (!this.active()) return false;
      const group = this.units.filter(u => u.hp>0 && ids.includes(u.id));
      if (!group.length) return false;
      if (order==='move' || order==='attack') {
        if (!Number.isFinite(target?.x) || !Number.isFinite(target?.y)) return false;
        this.formation(group,target,order);
        this.stats.moves++;
        return true;
      }
      let accepted = 0;
      for (const u of group) {
        if (order==='stop') this.stop(u);
        else if (order==='focus') {
          if (!target || target.hp<=0 || !(this.enemies.includes(target) || this.shots.includes(target))) return false;
          u.order = order; u.goal = target;
        } else if (order==='patrol' || order==='resume') {
          const route = order==='resume' ? u.route : this.preview(u.id,target);
          if (!route.length) continue;
          if (order==='patrol') { u.route=route; u.index=0; }
          u.order='patrol'; u.goal=u.route[u.index];
        } else return false;
        accepted++;
      }
      if (accepted) this.stats.moves++;
      return accepted > 0;
    }
    effect(type,p,color,duration,data) {
      this.fx.push({type,x:p.x,y:p.y,color,life:duration,maxLife:duration,...data});
    }
    spawn() {
      const plan=waves[this.wave-1], i=this.spawned++;
      const type=types[plan.pattern[i%plan.pattern.length]], def=this.content.enemies[type];
      const lane = this.directions[Math.floor(i/2)%this.directions.length];
      const pos = at(center,lane+(i%2?1:-1)*(.045+Math.random()*.10),400);
      const hp = Math.round(def.hp*(1+.14*(this.wave-1)));
      this.enemies.push({...def,...pos,id:'e'+(++this.serial),type,hp,maxHp:hp,slow:false,cool:.35,
        dmg:Math.round(def.dmg*(1+.08*(this.wave-1))),hit:0,order:'move',goal:this.core});
      this.nextSpawn += plan.interval * (i%2 ? 1.55 : .45);
    }
    hurt(p,n) {
      if (p.hp <= 0) return;
      const lost = Math.min(n,p.hp);
      p.hp -= lost; p.hit=.17;
      if (p===this.core) this.stats.taken += lost;
      else if (p.type !== 'soldier') this.stats.heroDamage += lost;
      if (p.hp<=0 && p!==this.core) {
        this.stop(p);
        this.effect('burst',p,p.color,.45,{r:38});
        if (p.type==='soldier') this.stats.lost++;
        else p.revive=9;
      }
    }
    strike(u,e,n) {
      if (e.hp<=0) return;
      const lost=Math.min(e.hp,Math.round(n));
      e.hp -= lost; e.hit=.13;
      this.stats.damage[u.type] += lost;
      if (!e.hp) {
        this.effect('burst',e,e.type==='shot'?'#ff96df':'#ffc477',.32,{r:e.r*1.6});
        if (e.type!=='shot') { this.income(e.bounty); this.kills++; }
      }
    }
    attack(u,target) {
      const m=this.mods, buff=this.registry.boost;
      const bonus = buff!==u && buff.hp>0 && distance(u,buff)<=this.buffRange ? (m.stars ? .4 : .22) : 0;
      const dmg = u.dmg * (1+bonus) * (1+(m.power||0));
      u.cool=u.period*Math.pow(.85,m.speed||0);
      const ray = (type,a,b) => this.effect(type,a,u.color,.21,{tx:b.x,ty:b.y});
      if (target.type==='shot') {
        ray('beam',u,target); this.strike(u,target,dmg); return;
      }
      if (u.skill==='cone') {
        const angle=bearing(u,target),width=m.flame?2.05:1.35;
        this.effect('cone',u,u.color,.37,{angle,width,r:u.range});
        this.strike(u,target,dmg);
        for(const e of this.enemies) {
          if (e!==target && distance(u,e)<=u.range && Math.cos(angle-bearing(u,e))>=Math.cos(width/2)) {
            this.strike(u,e,dmg*(m.flame ? .85 : .52));
          }
        }
      } else if (u.skill==='spin') {
        this.effect('spin',u,u.color,.4,{r:u.range});
        for(const e of this.enemies) if(distance(u,e)<=u.range) this.strike(u,e,dmg*(m.sanctum && e.slow ? 2 : 1));
        for(const s of this.shots) if(distance(u,s)<=u.range) this.strike(u,s,dmg);
      } else if (u.skill==='chain') {
        const seen = new Set();
        let prev=u;
        for (let i=0;target && i<(m.electric?6:4);i++) {
          ray('chain',prev,target); seen.add(target);
          this.strike(u,target,dmg*Math.pow(.82,i));
          prev=target; target=nearest(target,this.enemies,m.electric?155:120,seen);
        }
      } else if (u.skill==='pool') {
        ray('beam',u,target);
        this.zones.push({x:target.x,y:target.y,r:m.tide?120:85,life:3,maxLife:3,
          dmg:dmg*(m.tide?1.35:1),tick:0,hits:6});
      } else {
        ray('beam',u,target); this.strike(u,target,dmg);
      }
    }
    // Approach a waypoint, steering around the core instead of crossing the pedestal.
    advance(u,dt,units) {
      const p=u.goal, d=distance(u,p), speed=u.speed*(1+.25*(this.mods.speed||0));
      const step=Math.min(d,speed*dt);
      if (d>0) {
        let next=at(u,bearing(u,p),step);
        // Soft steering keeps marching units visible while passing each other.
        // Relax the margin if multiple bodies form a bottleneck.
        const margin=clamp(1.7-(u.stuck||0)*2,0,1);
        for (const v of units) {
          if (u===v || v.hp<=0) continue;
          const clearance=(u.r+v.r)*margin;
          if (distance(next,v)>=clearance || distance(p,v)<clearance) continue;
          const side=Math.sign((u.x-v.x)*(p.y-v.y)-(u.y-v.y)*(p.x-v.x))||1;
          const turn=at(v,bearing(v,u)+side*step/clearance,clearance);
          next=at(u,bearing(u,turn),step);
        }
        if (distance(next,center)<65) {
          const sign=Math.sign(u.x*p.y-u.y*p.x)||1;
          Object.assign(u,at(center,bearing(center,u)+sign*step/66,66));
        } else Object.assign(u,field(next,65));
        if (u.lastGoal!==p || distance(u,p)<u.bestDistance-5) {
          u.bestDistance=distance(u,p); u.lastGoal=p; u.stuck=0;
        } else u.stuck+=dt;
      }
      if (distance(u,p)<1.5 && u.order!=='focus') {
        if (u.order==='patrol') {
          u.index=(u.index+1)%u.route.length; u.goal=u.route[u.index];
        } else this.stop(u);
      }
    }
    ally(u,dt,units=this.units) {
      u.hit=Math.max(0,u.hit-dt); u.cool=Math.max(0,u.cool-dt);
      if (u.hp<=0) {
        if (u.revive>0 && (u.revive-=dt)<=0) {
          Object.assign(u,this.freeSpot(u.spawn,u.r,this.occupied(),true));
          u.hp=u.maxHp; u.revive=0;
          this.effect('spawn',u,u.color,.7,{r:54});
        }
        return;
      }
      if (u.order==='focus' && u.goal.hp<=0) this.stop(u);
      const focus=u.order==='focus';
      const target = focus ? (distance(u,u.goal)<=u.range?u.goal:null) : nearest(u,this.enemies,u.range);
      if (u.goal && !((u.order==='attack'||focus) && target)) this.advance(u,dt,units);
      if (target && u.cool<=0 && distance(u,target)<=u.range) this.attack(u,target);
    }
    enemy(e,dt,units) {
      if(e.hp<=0) return;
      e.hit=Math.max(0,e.hit-dt); e.cool=Math.max(0,e.cool-dt);
      const speed=e.speed * (e.slow ? (this.mods.winter ? .45 : .62) : 1);
      if (e.slow) this.stats.slowTime+=dt;
      const d=distance(e,center);
      const next=at(e,bearing(e,center),speed*dt);
      let blocker=null;
      for(const u of units) {
        if (u.hp<=0 || distance(next,u)>u.r+e.r) continue;
        if (distance(next,u)<=distance(e,u)) { blocker=u; break; }
      }
      const ranged=e.type==='ranged';
      let target=blocker;
      if (!target && d<=this.core.r+e.r+speed*dt) target=this.core;
      // A defender covering the approach draws fire. The shot samples the position
      // only once, so moving aside can lead a shot away from the crystal.
      if (!target && ranged && d<=e.range) {
        const covering=units.filter(u => {
          const along=(u.x*e.x+u.y*e.y)/d;
          const lateral=Math.abs(u.x*e.y-u.y*e.x)/d;
          return along>0 && along<d && lateral<=60;
        });
        target=nearest(e,covering,d) || this.core;
      }
      e.goal=target||this.core;
      if (!target) {
        e.order='move'; Object.assign(e,next); return;
      }
      e.order='attack';
      if (e.cool>0) return;
      e.cool=e.period;
      if (ranged) {
        const v=at(center,bearing(e,target),112);
        this.shots.push({x:e.x,y:e.y,vx:v.x,vy:v.y,hp:12,maxHp:12,dmg:e.dmg,
          type:'shot',id:'p'+(++this.serial),r:9,hit:0,color:'#ff4a99'});
      } else {
        this.effect('beam',e,'#fc6451',.16,{tx:target.x,ty:target.y});
        this.hurt(target,e.dmg);
      }
    }
    shot(s,dt,units) {
      if (s.hp<=0) return;
      s.x+=s.vx*dt; s.y+=s.vy*dt;
      const target=units.find(u => u.hp>0 && distance(s,u)<=s.r+u.r) ||
        (distance(s,center)<=s.r+this.core.r ? this.core : null);
      if (target) {
        this.hurt(target,s.dmg); s.hp=0;
        this.effect('burst',s,s.color,.25,{r:23});
      } else if (distance(s,center)>440) s.hp=0;
    }
    step(seconds) {
      if (!Number.isFinite(seconds) || seconds<=0) return;
      // Bound substeps so high-speed playback cannot skip a blocker or projectile collision.
      while(seconds>1e-8 && this.active()) {
        const dt=Math.min(seconds,1/30);
        this.tick(dt); seconds-=dt;
      }
    }
    tick(dt) {
      this.time+=dt;
      this.fx=this.fx.filter(f=>(f.life-=dt)>0);
      this.core.hit=Math.max(0,this.core.hit-dt);
      const units=this.units, aura=this.registry.slow, supply=this.registry.supply;
      if (this.phase==='wave') {
        this.waveTime+=dt;
        if (this.spawned<this.waveSize && this.waveTime>=this.nextSpawn) this.spawn();
        if (supply.hp>0 && distance(center,supply)<=155 && (this.supplyTime+=dt)>=4) {
          this.supplyTime-=4; this.income(6);
          this.effect('text',supply,'#ffd464',1,{text:'+6'});
        }
        for (const e of this.enemies) e.slow=aura.hp>0 && distance(aura,e)<=aura.range;
      }
      for (const u of units) this.ally(u,dt,units);
      if (this.phase!=='wave') return;
      for (const z of this.zones) {
        z.life-=dt; z.tick-=dt;
        if (z.tick<=0 && z.hits>0) {
          z.tick+=.5; z.hits--;
          for (const e of this.enemies) if (distance(e,z)<=z.r) {
            this.strike(this.registry.pool,e,z.dmg*(this.mods.ice && e.slow ? 2 : 1));
          }
        }
      }
      for (const e of this.enemies) this.enemy(e,dt,units);
      for (const s of this.shots) this.shot(s,dt,units);
      this.shots=this.shots.filter(s=>s.hp>0);
      this.soldiers=this.soldiers.filter(u=>u.hp>0);
      this.enemies=this.enemies.filter(e=>e.hp>0);
      this.zones=this.zones.filter(z=>z.life>0);
      if (this.core.hp<=0) this.end(false);
      else if (this.remaining===0 && !this.shots.length) this.end(true);
    }
  }
  globalThis.Sim = Sim;
  if (typeof module!=='undefined' && module.exports) module.exports=Sim;
})();
