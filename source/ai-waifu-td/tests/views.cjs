// QA screenshots. Usage: node tests/views.cjs, with Playwright and Chrome installed.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const out=process.argv[2]||path.join(require('node:os').tmpdir(),'ring-views');
 fs.mkdirSync(out,{recursive:true});console.log(out);
 const p=await b.newPage();
 p.on('pageerror',e=>console.error(e.message,e.stack));
 await p.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
 await p.waitForFunction(()=>typeof board!=="undefined"&&board.heroes.every(img=>img.naturalWidth),{},{timeout:5000});
 for(const [width,height] of [[1440,900],[390,844],[844,390],[360,640],[768,1024],[1280,720],[1920,1080],[1024,768],[667,375],[320,568],[568,320]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(140);
   console.log(width,await p.evaluate(()=>{
     const elements=['.economy','#waveplate','#controls','#dock','#context','.hero','#launch'].map(s=>document.querySelector(s).getBoundingClientRect());
     return elements.map(e=>[e.x,e.y,e.right,e.bottom].map(Math.round).join(',')).join(' ');
   }));
   await p.screenshot({path:path.join(out,width+'.png')});
 }
 await p.setViewportSize({width:1440,height:900});await p.keyboard.press('1');
 await p.screenshot({path:path.join(out,'sel.png')});await p.keyboard.press('p');
 await p.screenshot({path:path.join(out,'patrol.png')});await p.keyboard.press('p');
 await p.keyboard.press('Escape'); await p.locator('#launch').click();await p.evaluate(()=>g.step(6));
 await p.screenshot({path:path.join(out,'wave.png')});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
