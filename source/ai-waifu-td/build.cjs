// Node only, no dependencies. Produce a portable, offline copy of the game.
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const encode=name=>fs.readFileSync(path.join(__dirname,name)).toString('base64');
const inline=(name,mime)=>'data:'+mime+';base64,'+encode(name);
const page=read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g,(_,name)=>{
    let js=read(name);
    if(name==='render.js'){
      // Use one in-memory URL per atlas for all portrait crops and canvas sprites.
      js=js.replace(/'art\/defenders(?:-2)?\.png'/g,ref=>{
        const data=encode(ref.slice(1,-1));
        return "URL.createObjectURL(new Blob([Uint8Array.from(atob('"+data+"'),c=>c.charCodeAt(0))],{type:'image/png'}))";
      });
    }
    return '<script>\n'+js+'\n</script>';
  })
  .replaceAll('art/core.svg',inline('art/core.svg','image/svg+xml'));
const output=path.join(__dirname,'星环守卫.html');
fs.writeFileSync(output,page);
console.log(output+' · '+(fs.statSync(output).size/1048576).toFixed(2)+' MiB');
