const {chromium}=require('playwright');const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const f of process.argv.slice(2)){const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(()=>localStorage.setItem('mathenlarge-theme','dark'));const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(300);
if(await p.evaluate(()=>!!window.__pixel)){await p.evaluate(()=>__pixel.selectTile(3,false));
const i=await p.evaluate(()=>__pixel.CH[3].findIndex(c=>c.k===1));await p.click('#pcards .pxcard[data-i="'+i+'"]');await p.waitForTimeout(600);
await p.$eval('.pxq',e=>e.scrollIntoView());}
await p.screenshot({path:S+f.replace('.html','')+'_m390_dark.png'});console.log(f,errs.length?errs:'ok');await ctx.close();}
await b.close();})();
