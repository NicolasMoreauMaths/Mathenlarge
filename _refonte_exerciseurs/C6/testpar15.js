const {chromium}=require('playwright');const SH='/tmp/claude-0/s/097664853170/scratchpad/shots/';
const F='3eme_ch15_exerciseur2';
(async()=>{const b=await chromium.launch();
for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]) for(const theme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:tag!=='desk'});
 await ctx.addInitScript(t=>{try{localStorage.setItem('mathenlarge-theme',t)}catch(e){}},theme);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
 await p.goto('file:///home/user/Mathenlarge/'+F+'.html');await p.waitForTimeout(300);
 const nm=F+'_'+tag+'_'+theme;
 await p.keyboard.press('Enter');
 await p.screenshot({path:SH+nm+'_accueil.png'});
 await p.click('.opt[data-n="10"]');await p.click('#goBtn');await p.waitForTimeout(300);
 let log=[];
 async function wrong(){await p.evaluate(()=>{const P=curP;
   if(P.mcq){const i=(P.correctIdx+1)%P.options.length;document.querySelectorAll('.mcq-opt')[i].click();}
   else if(P.phase===3){document.querySelectorAll('.prob-tbl input').forEach(e=>{if(!e.disabled)e.value='0'});document.querySelectorAll('[id^=qa_]').forEach(e=>e.value='999');}
   else document.getElementById('mainAns').value='999';});await p.click('#valBtn');await p.waitForTimeout(60);}
 // QCM vide : ne doit pas compter
 const mcq0=await p.evaluate(()=>!!curP.mcq);
 await wrong();const leak=await p.evaluate(()=>document.querySelectorAll('.mcq-opt.ok').length);
 await wrong();await p.waitForTimeout(150);
 log.push('fb:'+(await p.textContent('#fbT'))+' leak1st:'+leak);
 await p.screenshot({path:SH+nm+'_erreur.png',fullPage:tag==='m390'});
 await p.click('#nxtBtn');
 for(let k=0;k<30;k++){
   const vis=await p.evaluate(()=>!document.getElementById('scoreCard').classList.contains('vis'));if(!vis)break;
   await p.evaluate(()=>{const P=curP;
     if(P.mcq){document.querySelectorAll('.mcq-opt')[P.correctIdx].click();}
     else if(P.phase===3){for(let r=0;r<P.rows.length;r++)for(let c=0;c<P.cols.length;c++){const e=document.getElementById('tc_'+r+'_'+c);if(e)e.value=P.isUrn?(P.cells[r][c]+'').replace(/[();]/g,'').toLowerCase():P.cells[r][c];}
       P.questions.forEach((q,i)=>document.getElementById('qa_'+i).value=q.ansN+'/'+q.ansD);}
     else document.getElementById('mainAns').value=P.answerN+'/'+P.answerD;});
   await p.click('#valBtn');await p.waitForTimeout(60);
   const t=await p.textContent('#fbT');if(!/Bravo/.test(t))log.push('notok '+k+' '+t);
   if(k===2)await p.screenshot({path:SH+nm+'_question.png'});
   await p.click('#nxtBtn');await p.waitForTimeout(60);
 }
 await p.waitForTimeout(900);
 await p.screenshot({path:SH+nm+'_bilan.png',fullPage:true});
 const sc=await p.textContent('#scB');
 // tableau urne au téléphone
 await p.evaluate(()=>{document.getElementById('scoreCard').classList.remove('vis');document.getElementById('scoreCard').style.display='none';document.getElementById('exCard').classList.remove('hidden');curP=genTableUrn();while(curP.rows.length<5)curP=genTableUrn();renderQ(curP);done=false;att=1;curI=0;inRem=false;});
 await p.evaluate(()=>{document.querySelectorAll('.prob-tbl input').forEach(e=>e.value='x');doVal();});
 await p.waitForTimeout(200);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 await p.evaluate(()=>document.getElementById('exCard').scrollIntoView());
 await p.screenshot({path:SH+nm+'_urne.png',fullPage:false});
 console.log(nm,'firstMcq',mcq0,log.join(' | '),'score:',sc,'ov',ov,errs.join(' | '));
 await ctx.close();}
await b.close();})();
