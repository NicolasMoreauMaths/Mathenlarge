// Passe complète : réponses justes partout + coloriage à la main ; puis passe avec erreurs.
const {chromium}=require('playwright');
const S='/tmp/claude-0/s/097664853170/scratchpad/c5/shots/';
const files=process.argv.slice(2);
(async()=>{const b=await chromium.launch();
for(const f of files){
 const n=f.replace('.html','');
 const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/font|ERR_|net::/i.test(m.text()))errs.push(m.text())});
 await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(300);
 const info=await p.evaluate(()=>{const P=PIXEL;const pal=P.palette.length;
   const bad=__pixel.CH.map((ch,t)=>{const k=ch.map(c=>c.k).sort().join();const pats=new Set(ch.map(c=>c.pat.join()));const good=ch.find(c=>c.k===0);
     return !(k==='0,1,2'&&pats.size===3&&good.pat.join()===__pixel.T[t].join()&&new Set(ch.map(c=>c.v)).size===3)?t:-1}).filter(t=>t>=0);
   return {pal,bad,menus:[...document.querySelectorAll('a')].filter(a=>/Menu/.test(a.textContent)).length};});
 let fbBad=0,fbGood=0,wrongMotif='';
 for(let t=0;t<25;t++){
  await p.evaluate(t=>__pixel.selectTile(t,false),t);
  const ch=await p.evaluate(t=>__pixel.CH[t].map(c=>c.k),t);
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(1)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ko')&&e.textContent.length>40)) fbBad++;
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(2)+'"]');
  if(!await p.$eval('#pfb',e=>e.classList.contains('ko')&&e.textContent.length>40)) fbBad-=100;
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(0)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ok'))) fbGood++;
  const pat=await p.evaluate(t=>__pixel.T[t],t);
  if(t===12){
    const wp=await p.evaluate(t=>__pixel.CH[t].find(c=>c.k===1).pat,t);
    for(let i=0;i<9;i++){await p.click('#ppal .sw[data-c="'+wp[i]+'"]');await p.click('#loupe .pxc:nth-child('+(i+1)+')');}
    wrongMotif=(await p.$eval('#pfb',e=>e.textContent)).slice(0,90);
  }
  for(let i=0;i<9;i++){
    const cur=await p.evaluate(([t,i])=>__pixel.G[t][i],[t,i]);
    if(cur===pat[i]) continue;
    await p.click('#ppal .sw[data-c="'+pat[i]+'"]');
    await p.click('#loupe .pxc:nth-child('+(i+1)+')');
  }
 }
 await p.waitForTimeout(1200);
 const reveal=await p.$eval('#pxov',e=>e.classList.contains('show')?e.textContent.replace(/\s+/g,' ').slice(0,90):'NON');
 await p.screenshot({path:S+n+'_desk_revelation.png'});
 await p.click('#pxov [data-close]');await p.click('#bCheck');await p.waitForTimeout(200);
 const sc=await p.$eval('#pxdlg',e=>e.textContent.match(/(\d+)\/25/)?.[0]);
 console.log(n,'| pal',info.pal,'| tuiles douteuses',JSON.stringify(info.bad),'| Menu',info.menus,'| expl. faux',fbBad,'/25 | bon',fbGood,'/25 | révélation:',reveal,'| Vérifier:',sc);
 console.log('   motif faux colorié ->',wrongMotif);
 const q=await b.newPage({viewport:{width:390,height:844}});
 q.on('pageerror',e=>errs.push(e.message));
 await q.goto('file:///home/user/Mathenlarge/'+f);await q.waitForTimeout(300);
 let shown=0;
 for(const t of [0,6,18]){
   await q.evaluate(t=>__pixel.selectTile(t,false),t);
   const i=await q.evaluate(t=>__pixel.CH[t].findIndex(c=>c.k===2),t);
   await q.click('#pcards .pxcard[data-i="'+i+'"]');
   const txt=await q.$eval('#pfb',e=>e.innerText);
   if(/n'est pas le bon/.test(txt)&&txt.length>60) shown++;
   if(t===6){await q.screenshot({path:S+n+'_m390_erreur.png',fullPage:true});console.log('   exemple explication:',txt.replace(/\s+/g,' ').slice(0,260));}
 }
 await q.click('#bCheck');await q.waitForTimeout(200);
 const sc2=await q.$eval('#pxdlg',e=>e.textContent.replace(/\s+/g,' ').slice(0,120));
 console.log('   passe erreurs : explications',shown,'/3 | Vérifier:',sc2, errs.length?'ERREURS '+errs.join(' | '):'0 erreur JS');
 await p.close();await q.close();
}
await b.close();})();
