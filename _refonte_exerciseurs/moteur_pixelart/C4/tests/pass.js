// Passe complète : pour chaque case, 2 mauvaises réponses (explication affichée), la bonne,
// coloriage à la main dans la loupe, motif faux colorié sur une case, révélation, Vérifier = max.
// + captures 390 px (accueil, question avec erreur, révélation) et 1200 px.
const {chromium}=require('playwright');
const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const f of process.argv.slice(2)){
 const n=f.replace('.html','');
 for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});
 const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/font|ERR_|net::/i.test(m.text()))errs.push(m.text())});
 await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(300);
 await p.screenshot({path:S+n+'_'+tag+'_accueil.png'});
 const NT=await p.evaluate(()=>__pixel.T.length), NP=await p.evaluate(()=>__pixel.T[0].length);
 let fbBad=0,fbGood=0,wrongPaint='';
 for(let t=0;t<NT;t++){
  await p.evaluate(t=>__pixel.selectTile(t,false),t);
  const ch=await p.evaluate(t=>__pixel.CH[t].map(c=>c.k),t);
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(1)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ko')&&e.textContent.length>40)) fbBad++;
  if(t===7 && tag==='m390'){await p.$eval('#pfb',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:S+n+'_m390_erreur.png'});}
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(2)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ko')&&e.textContent.length>40)) fbBad++;
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(0)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ok'))) fbGood++;
  const pat=await p.evaluate(t=>__pixel.T[t],t);
  if(t===12){
    const wp=await p.evaluate(t=>__pixel.CH[t].find(c=>c.k===2).pat,t);
    for(let i=0;i<NP;i++){await p.click('#ppal .sw[data-c="'+wp[i]+'"]');await p.click('#loupe .pxc:nth-child('+(i+1)+')');}
    wrongPaint=(await p.$eval('#pfb',e=>e.className+' '+e.textContent)).slice(0,90);
  }
  for(let i=0;i<NP;i++){
    const cur=await p.evaluate(([t,i])=>__pixel.G[t][i],[t,i]);
    if(pat[i]===cur && !(pat[i]===0 && i===0)) continue;
    await p.click('#ppal .sw[data-c="'+pat[i]+'"]');
    await p.click('#loupe .pxc:nth-child('+(i+1)+')');
  }
 }
 await p.waitForTimeout(1500);
 const reveal=await p.$eval('#pxov',e=>e.classList.contains('show')?e.textContent.replace(/\s+/g,' ').slice(0,90):'NON');
 await p.screenshot({path:S+n+'_'+tag+'_revelation.png'});
 await p.click('#pxov [data-close]');await p.click('#bCheck');await p.waitForTimeout(200);
 const sc=await p.$eval('#pxdlg',e=>(e.textContent.match(/(\d+)\/(\d+)/)||[''])[0]);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 console.log(n,tag,'fb faux',fbBad+'/'+(2*NT),'fb juste',fbGood+'/'+NT,'| motif faux colorié ->',wrongPaint,'| révélation:',reveal,'| Vérifier',sc,ov?'DEBORDEMENT':'',errs.length?errs:'');
 await ctx.close();}
}
await b.close();})();
