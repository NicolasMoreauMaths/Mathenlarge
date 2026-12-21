const {chromium}=require('playwright');const SH='/tmp/claude-0/s/097664853170/scratchpad/shots/';
const F=process.argv[2];
(async()=>{const b=await chromium.launch();
for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]) for(const theme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:tag!=='desk'});
 await ctx.addInitScript(t=>{try{localStorage.setItem('mathenlarge-theme',t)}catch(e){}},theme);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
 await p.goto('file:///home/user/Mathenlarge/'+F+'.html');await p.waitForTimeout(300);
 const nm=F+'_'+tag+'_'+theme;
 await p.keyboard.press('Enter');
 await p.screenshot({path:SH+nm+'_accueil.png'});
 await p.click('.opt[data-n="5"]');await p.click('#setupGo');await p.waitForTimeout(300);
 let log=[];
 if(theme==='dark')await p.click('#mb2');
 await p.fill('#finalI','999');await p.click('#valBtn');await p.fill('#finalI','998');await p.click('#valBtn');await p.waitForTimeout(150);
 log.push('fb:'+(await p.textContent('#fbT')));
 await p.screenshot({path:SH+nm+'_erreur.png',fullPage:tag==='m390'});
 await p.click('#nxtBtn');
 for(let k=0;k<20;k++){
   const vis=await p.evaluate(()=>!document.getElementById('scoreCard').classList.contains('vis'));if(!vis)break;
   const r=await p.evaluate(()=>curProb.reducedRaw.replace(/\^2/g,'²').replace(/-/g,'−'));
   await p.fill('#finalI',k%2?r:r.replace(/²/,'2'));await p.click('#valBtn');await p.waitForTimeout(80);
   const t=await p.textContent('#fbT');if(!/Bravo/.test(t))log.push('notok '+k+' '+r);
   if(k===2)await p.screenshot({path:SH+nm+'_question.png'});
   await p.click('#nxtBtn');await p.waitForTimeout(80);
 }
 await p.waitForTimeout(900);
 await p.screenshot({path:SH+nm+'_bilan.png',fullPage:true});
 const sc=await p.textContent('#scB');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 console.log(nm,log.join(' | '),'score:',sc,'ov',ov,errs.join(' | '));
 await ctx.close();}
await b.close();})();
