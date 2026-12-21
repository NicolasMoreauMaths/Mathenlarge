const {chromium}=require('playwright');const SH='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]) for(const theme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:tag!=='desk'});
 await ctx.addInitScript(t=>{try{localStorage.setItem('mathenlarge-theme',t)}catch(e){}},theme);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
 await p.goto('file:///home/user/Mathenlarge/4eme_ch13_exerciseur3.html');await p.waitForTimeout(300);
 const nm='4eme_ch13_exerciseur3_'+tag+'_'+theme;
 await p.keyboard.press('Enter');
 await p.screenshot({path:SH+nm+'_accueil.png'});
 await p.click('.opt[data-n="5"]');await p.click('#goBtn');await p.waitForTimeout(300);
 async function solve(){await p.evaluate(()=>{const P=curP;const set=(id,v)=>{const e=document.getElementById(id);if(e&&!e.disabled)e.value=v;};
   if(P.type===1){const op=P.isAdd?'-'+P.a:'+'+P.a;set('op1L',op);set('op1R',op);}
   if(P.type===2){set('op1L','÷'+P.a);set('op1R','÷'+P.a);}
   if(P.type===3){const op=P.isAdd?'-'+P.c:'+'+P.c;set('op1L',op);set('op1R',op);const mid=P.isAdd?P.d-P.c:P.d+P.c;set('step1',P.a+'x='+mid);set('op2L','÷'+P.a);set('op2R','÷'+P.a);}
   if(P.type===4){const xo=P.b===1?'-x':'-'+P.b+'x';set('op1L',xo);set('op1R',xo);const sL=P.isAddL?'+':'-',sR=P.isAddR?'+':'-';const cs=P.coef===1?'x':P.coef+'x';set('step1',cs+sL+P.c+'='+(sR==='+'?'':'-')+P.d);const co=P.isAddL?'-'+P.c:'+'+P.c;set('op2L',co);set('op2R',co);set('step2',P.coef+'x='+P.cDiff);set('op3L','÷'+P.coef);set('op3R','÷'+P.coef);}
   set('sol',String(P.x));});
   await p.click('#valBtn');await p.waitForTimeout(100);}
 let log=[];
 // étape 1 : deux erreurs -> remédiation
 await p.fill('#sol','999');await p.click('#valBtn');await p.fill('#sol','998');await p.click('#valBtn');await p.waitForTimeout(150);
 log.push('fb:'+(await p.textContent('#fbT')));
 await p.screenshot({path:SH+nm+'_erreur.png',fullPage:tag==='m390'});
 await p.click('#nxtBtn');
 for(let k=0;k<20;k++){
   const vis=await p.evaluate(()=>!document.getElementById('scoreCard').classList.contains('vis'));if(!vis)break;
   await solve();const t=await p.textContent('#fbT');if(!/Bravo/.test(t))log.push('notok '+k+' '+t+' '+JSON.stringify(await p.evaluate(()=>curP)));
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
