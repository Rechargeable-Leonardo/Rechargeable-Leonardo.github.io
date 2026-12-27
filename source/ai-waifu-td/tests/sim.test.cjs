// node --test tests/sim.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const Sim = require('../sim.js');

function enemy(g, type, x, y) {
  const def = g.content.enemies[type];
  const e = {...def,id:'test'+g.enemies.length,type,x,y,maxHp:def.hp,cool:0,hit:0};
  g.enemies.push(e);
  return e;
}

test('death keeps the unique instance, interrupts orders, and restores its upgraded stats', () => {
  const g = new Sim(), u = g.registry.spin;
  u.range += 32;
  g.command([u.id],'patrol','line');
  for (let i=0;i<3;i++) {
    g.hurt(u,10000);
    assert.equal(g.command([u.id],'move',{x:100,y:100}),false);
    g.step(8);
    assert.ok(u.revive>0);
    assert.equal(u.hp,0);
    g.step(1.1);
    assert.equal(u.hp,u.maxHp);
    assert.equal(u.range,116);
    assert.equal(u.order,'idle');
    assert.equal(g.heroes.filter(h=>h.id===u.id).length,1);
    assert.equal(g.heroes.find(h=>h.id===u.id),u);
  }
});

test('a melee attacker stays at the blocker until the path opens', () => {
  const g = new Sim(), u = g.registry.summon;
  Object.assign(u,{x:140,y:0});
  const e = enemy(g,'grunt',176,0);
  for(let i=0;i<60;i++) g.enemy(e,1/30,[u]);
  assert.equal(e.goal,u);
  assert.equal(e.x,176);
  assert.ok(u.hp<u.maxHp);
  u.y=100;
  g.enemy(e,1/30,[u]);
  assert.equal(e.goal,g.core);
  assert.ok(e.x<176);
});

test('projectiles can miss, be body-blocked, or be targeted and destroyed only once', () => {
  const g = new Sim(), u = g.registry.summon;
  const e = enemy(g,'ranged',220,0);
  Object.assign(u,{x:110,y:50});
  g.enemy(e,1/30,[u]);
  const miss=g.shots[0];
  assert.ok(miss.vy>0);
  u.y=120;
  for(let i=0;i<240;i++) g.shot(miss,1/30,[u]);
  assert.equal(miss.hp,0);
  assert.equal(u.hp,u.maxHp);
  assert.equal(g.core.hp,g.core.maxHp);
  e.cool=0;
  g.enemy(e,1/30,[u]);
  u.y=0;
  for(let i=0;i<90;i++) g.shot(g.shots[1],1/30,[u]);
  assert.equal(u.hp,u.maxHp-e.dmg);
  assert.equal(g.core.hp,g.core.maxHp);
  e.cool=0;
  g.enemy(e,1/30,[u]);
  assert.equal(g.command([u.id],'focus',g.shots[2]),true);
  g.ally(u,1/30);
  assert.equal(g.shots[2].hp,0);
  for(let i=0;i<90;i++) g.shot(g.shots[2],1/30,[u]);
  assert.equal(u.hp,u.maxHp-e.dmg);
  assert.equal(g.kills,0);
});

test('patrol templates cycle, can be interrupted and resumed, and avoid the core', () => {
  for (const template of ['line','arc','loop','ring']) {
    const g = new Sim(), u = g.registry.spin;
    const route = g.preview(u.id,template);
    assert.ok(route.length>=2);
    g.command([u.id],'patrol',template);
    assert.deepEqual(u.route,route);
    const seen = new Set();
    for (let i=0;i<420;i++) {
      seen.add(u.index);
      g.step(1/30);
      assert.ok(Math.hypot(u.x,u.y)>=64.99);
    }
    assert.equal(seen.size,route.length);
    g.command([u.id],'move',{x:-u.x,y:-u.y});
    g.step(6);
    assert.equal(u.order,'idle');
    g.command([u.id],'resume');
    assert.equal(u.order,'patrol');
    g.command([u.id],'stop');
    assert.equal(u.order,'idle');
  }
});

test('recruitment uses a separate cap, requires the leader, and charges only on success', () => {
  const g = new Sim();
  g.gold = g.cap*g.cost+1000;
  for (let i=0;i<g.cap;i++) assert.equal(g.buy(),true);
  assert.equal(g.buy(),false);
  assert.equal(g.gold,1000);
  assert.equal(g.repair(),false);
  assert.equal(g.gold,1000);
  g.hurt(g.core,10);
  assert.equal(g.repair(),true);
  assert.equal(g.core.hp,g.core.maxHp);
  g.start();
  g.hurt(g.soldiers[0],1000);
  g.hurt(g.registry.summon,1000);
  g.step(.1);
  assert.equal(g.soldiers.length,g.cap-1);
  assert.equal(g.buy(),false);
});

test('recruits and group orders reserve separate positions at the rim and around the crystal', () => {
  const g = new Sim();
  g.cap = 7; g.gold = 1000;
  function checkSpacing() {
    const units = g.units;
    for (const [i,u] of units.entries()) {
      assert.equal(u.order,'idle');
      assert.ok(Math.hypot(u.x,u.y)>=64.99 && Math.hypot(u.x,u.y)<=345.01);
      for (const v of units.slice(i+1)) {
        assert.ok(Math.hypot(u.x-v.x,u.y-v.y) >= (u.r+v.r)*1.32);
      }
    }
  }
  while (g.buy()) checkSpacing();
  for (const [x,y] of [[0,0],[500,0],[-300,-300],[160,180],[0,-340],[0,0]]) {
    g.command(g.units.map(u=>u.id),'move',{x,y});
    g.step(14);
    checkSpacing();
  }
});

test('cone, chain, area and single-target damage have distinct geometry', () => {
  const g = new Sim();
  const a = enemy(g,'heavy',40,0), b = enemy(g,'heavy',40,20), c = enemy(g,'heavy',-40,0);
  const reset = () => g.enemies.forEach(e=>e.hp=e.maxHp);
  for(const skill of ['cone','chain','spin','supply','boost']) {
    reset();
    const u = g.registry[skill];
    Object.assign(u,{x:0,y:0});
    g.attack(u,a);
    if(skill==='cone') assert.ok(a.hp<b.hp && b.hp<c.hp && c.hp===c.maxHp);
    if(skill==='chain') assert.ok(a.hp<b.hp && b.hp<c.hp && c.hp<c.maxHp);
    if(skill==='spin') assert.ok(a.hp===b.hp && b.hp===c.hp && c.hp<c.maxHp);
    if(skill==='supply' || skill==='boost') assert.ok(a.hp<a.maxHp && b.hp===b.maxHp && c.hp===c.maxHp);
  }
});

test('a slow aura increases time in a pool, even without a synergy card', () => {
  function run(withAura) {
    const g = new Sim();
    for (const u of g.units) Object.assign(u,{x:0,y:330,cool:99});
    if (withAura) Object.assign(g.registry.slow,{x:225,y:116});
    g.start();
    g.nextSpawn=100;
    const e=enemy(g,'grunt',335,0);
    e.hp=e.maxHp=500;
    g.attack(g.registry.pool,e);
    g.registry.pool.cool=99;
    g.step(3);
    return {damage:g.stats.damage.whale,control:g.stats.slowTime};
  }
  const solo=run(false), together=run(true);
  assert.equal(solo.control,0);
  assert.ok(together.control>2.9);
  assert.ok(together.damage>solo.damage);
});

test('supply income requires both a battle and a nearby logistician', () => {
  const g = new Sim();
  g.command(['bean'],'move',{x:0,y:110});
  g.step(12);
  assert.equal(g.stats.earned,0);
  g.start();
  g.nextSpawn=100;
  g.step(8.1);
  assert.equal(g.stats.earned,12);
  g.command(['bean'],'move',{x:0,y:330});
  g.step(10);
  assert.equal(g.stats.earned,12);
});

test('declarative balance overrides are validated and isolated between matches', () => {
  assert.throws(()=>new Sim({version:2}));
  assert.throws(()=>new Sim({heroes:{missing:{hp:700}}}));
  assert.throws(()=>new Sim({heroes:{axe:{hp:-1}}}));
  assert.throws(()=>new Sim({enemies:{grunt:{script:'forbidden'}}}));
  assert.equal(new Sim({version:1,heroes:{axe:{hp:700}}}).registry.spin.hp,700);
  assert.equal(new Sim().registry.spin.hp,590);
});

test('both defeat and a five-wave victory can be reached from the same start', () => {
  const random = Math.random;
  try {
    for(const play of [false,true]) {
      let seed=9;
      Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      const g=new Sim();
      if(play) {
        for(const u of g.heroes) {
          if(u.type==='axe') g.command([u.id],'patrol','ring');
          else {
            const a=Math.atan2(u.y,u.x);
            g.command([u.id],'move',{x:145*Math.cos(a),y:145*Math.sin(a)});
          }
        }
        g.step(2);
      }
      while(g.phase==='prep') {
        if(play) {
          if(g.core.maxHp-g.core.hp>=g.repairPower) g.repair();
          while(g.buy()) {
            const a=g.serial*2.4;
            g.command([g.soldiers.at(-1).id],'move',{x:107*Math.cos(a),y:107*Math.sin(a)});
          }
        }
        assert.equal(g.start(),true);
        assert.equal(g.start(),false);
        g.step(90);
        if(g.phase==='upgrade') {
          assert.equal(new Set(g.cards.map(c=>c.id)).size,3);
          assert.equal(g.choose(0),true);
          assert.equal(g.choose(1),false);
        }
      }
      assert.equal(g.phase,play?'won':'lost');
      if(play) {
        assert.equal(g.stats.waves.length,5);
        assert.equal(g.upgrades.length,4);
        assert.equal(g.remaining,0);
        assert.equal(g.kills,169);
      }
    }
  } finally { Math.random=random; }
});
