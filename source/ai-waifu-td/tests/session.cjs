// Browser integration of the simulation with all five wave and result dialogs.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(7000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'../星环守卫.html')).href);
    await page.evaluate(()=>{
      let seed=9;
      Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    });
    for(const active of [true,false]){
      await page.evaluate(active=>{
        if(active){
          for(const u of g.heroes){
            const a=Math.atan2(u.y,u.x);
            if(u.id==='axe')g.command([u.id],'patrol','ring');
            else g.command([u.id],'move',{x:145*Math.cos(a),y:145*Math.sin(a)});
          }
          g.step(2);
        }
        const tick=g.step.bind(g);
        g.step=()=>{if(g.phase==='wave')tick(.65)};
      },active);
      for(let wave=1;wave<=5;wave++){
        if(active)await page.evaluate(()=>{
          while(g.core.hp<=g.core.maxHp-g.repairPower&&g.repair()){}
          while(g.buy()){
            const a=g.serial*2.4;
            g.command([g.soldiers.at(-1).id],'move',{x:107*Math.cos(a),y:107*Math.sin(a)});
          }
        });
        await page.locator('#launch').click();
        await page.waitForFunction(()=>['upgrade','report'].includes(modal));
        if(await page.evaluate(()=>modal==='report'))break;
        assert.equal(await page.locator('.pick').count(),3);
        if(process.argv[2]&&wave===1)await page.screenshot({path:path.join(process.argv[2],'upgrade.png')});
        await page.locator('.pick').first().click();
      }
      assert.equal(await page.evaluate(()=>g.phase),active?'won':'lost');
      if(active)assert.equal(await page.evaluate(()=>g.kills),169);
      console.log(await page.locator('#title').textContent(),await page.evaluate(()=>[g.wave,g.kills,g.core.hp]));
      if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],active?'won.png':'lost.png')});
      await page.locator('[data-dialog="again"]').click();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
