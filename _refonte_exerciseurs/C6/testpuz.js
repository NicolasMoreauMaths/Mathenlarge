const {chromium}=require('playwright');const SH='/tmp/claude-0/s/097664853170/scratchpad/shots/';
const F='3eme_ch10_exerciseur2';
(async()=>{const b=await chromium.launch();
for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]) for(const theme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:tag!=='desk',isMobile:tag!=='desk'});
 await ctx.addInitScript(t=>{try{localStorage.setItem('mathenlarge-theme',t)}catch(e){}},theme);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
 await p.goto('file:///home/user/Mathenlarge/'+F+'.html');await p.waitForTimeout(400);
 const nm=F+'_'+tag+'_'+theme;let log=[];
 await p.screenshot({path:SH+nm+'_accueil.png'});
 const clk=async sel=>{if(tag==='desk')await p.click(sel);else await p.tap(sel);};
 await clk('#slot1');await p.waitForTimeout(200);
 // une mauvaise réponse
 const wrongIdx=await p.evaluate(()=>[...document.querySelectorAll('.qb')].findIndex(b=>!b.textContent.includes('5,7')));
 await clk('.qb:nth-child('+(wrongIdx+1)+')');await p.waitForTimeout(200);
 log.push('diag:'+(await p.textContent('#fb')).slice(0,90));
 log.push('leak:'+(await p.$$eval('.qb.show,.qb.ok',x=>x.length)));
 await p.screenshot({path:SH+nm+'_erreur.png',fullPage:tag==='m390'});
 for(let id=1;id<=12;id++){
   await p.evaluate(i=>selectSlot(i,false),id);await p.waitForTimeout(30);
   const ok=await p.evaluate(i=>{const P=PIECES[i-1];const u=(P.find==='angle'?'°':' cm');return [...document.querySelectorAll('.qb')].findIndex(b=>b.textContent.slice(1)===String(P.answer).replace('.',',')+u);},id);
   if(ok<0)log.push('noans '+id);
   if(id===2){const w2=(ok+1)%4;await clk('.qb:nth-child('+(w2+1)+')');const w3=(ok+2)%4;await clk('.qb:nth-child('+(w3+1)+')');log.push('show2:'+(await p.$$eval('.qb.show',x=>x.length)));await p.screenshot({path:SH+nm+'_correction.png',fullPage:tag==='m390'});}
   await clk('.qb:nth-child('+(ok+1)+')');await p.waitForTimeout(30);
   if(id===6)await p.screenshot({path:SH+nm+'_question.png',fullPage:false});
 }
 await p.waitForTimeout(1700);
 await p.screenshot({path:SH+nm+'_revelation.png',fullPage:tag==='m390'});
 log.push('prog:'+(await p.textContent('#progress'))+' final:'+(await p.textContent('#finalTxt')));
 await clk('.tool:nth-of-type(2)');await p.waitForTimeout(200);
 for(const k of ['cIn(\'sin(\')','cIn(\'3\')','cIn(\'5\')','cIn(\')\')','cIn(\'*\')','cIn(\'1\')','cIn(\'0\')','cEq()'])await p.evaluate(k);
 log.push('calc:'+(await p.textContent('#calcScreen')));
 if(theme==='light')await p.screenshot({path:SH+nm+'_calc.png'});
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 console.log(nm,log.join(' | '),'ov',ov,errs.join(' | '));
 await ctx.close();}
await b.close();})();
