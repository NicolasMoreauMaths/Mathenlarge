const {chromium}=require('playwright');
const S='/tmp/claude-0/s/097664853170/scratchpad/c5/shots/';
(async()=>{const b=await chromium.launch();
for(const f of process.argv.slice(2)){
 for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]) for(const th of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:w,height:h}});
  await ctx.addInitScript(t=>localStorage.setItem('mathenlarge-theme',t),th);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/font|ERR_|net::/i.test(m.text()))errs.push(m.text())});
  await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(400);
  const n=f.replace('.html','');
  await p.screenshot({path:S+n+'_'+tag+'_'+th+'_accueil.png'});
  // select tile 8, pick a wrong answer
  await p.click('#pxt7');await p.waitForTimeout(300);
  const wrong=await p.evaluate(()=>__pixel.CH[7].findIndex(c=>c.k===1));
  await p.click('#pcards .pxcard[data-i="'+wrong+'"]');await p.waitForTimeout(300);
  await p.screenshot({path:S+n+'_'+tag+'_'+th+'_question.png',fullPage:tag==='m390'});
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  console.log(n,tag,th,errs.length?errs:'ok',ov?'DEBORDEMENT':'');
  await ctx.close();}
}
await b.close();})();
