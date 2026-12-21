const {chromium}=require('playwright');const fs=require('fs');
const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
const files=process.argv.slice(2);
(async()=>{const b=await chromium.launch();
for(const f of files){
 const J=JSON.parse(fs.readFileSync('/home/user/Mathenlarge/_refonte_exerciseurs/redessin/'+f.replace('.html','.json'),'utf8'));
 const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/font|ERR_|net::/i.test(m.text()))errs.push(m.text())});
 await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(300);
 // T moteur == T du JSON
 const Teng=await p.evaluate(()=>__pixel.T);
 const tOK=JSON.stringify(Teng)===JSON.stringify(J.T);
 // chaque tuile : 1 bonne + 2 fausses, motifs distincts, bonne = T
 const chk=await p.evaluate(()=>__pixel.CH.map((ch,t)=>{const k=ch.map(c=>c.k).sort().join();const pats=new Set(ch.map(c=>c.pat.join()));const good=ch.find(c=>c.k===0);return k==='0,1,2'&&pats.size===3&&good.pat.join()===__pixel.T[t].join()&&new Set(ch.map(c=>c.v)).size===3}));
 let fbBad=0, fbGood=0;
 for(let t=0;t<25;t++){
  await p.click('#pxt'+t+' .num',{force:true}).catch(()=>{});
  await p.evaluate(t=>__pixel.selectTile(t,false),t);
  const ch=await p.evaluate(t=>__pixel.CH[t].map(c=>c.k),t);
  // mauvaise réponse
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(1)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ko')&&e.textContent.length>40)) fbBad++;
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(2)+'"]');
  await p.click('#pcards .pxcard[data-i="'+ch.indexOf(0)+'"]');
  if(await p.$eval('#pfb',e=>e.classList.contains('ok'))) fbGood++;
  // coloriage à la main dans la loupe
  const pat=J.T[t];
  for(let i=0;i<9;i++){
    if(pat[i]===0) continue; // fond déjà présent
    await p.click('#ppal .sw[data-c="'+pat[i]+'"]');
    await p.click('#loupe .pxc:nth-child('+(i+1)+')');
  }
  if(t===12){ // test : colorier le motif d'une mauvaise réponse puis le corriger
    const wp=await p.evaluate(t=>__pixel.CH[t].find(c=>c.k===1).pat,t);
    await p.click('.tool[data-tool="pinceau"]');
    for(let i=0;i<9;i++){await p.click('#ppal .sw[data-c="'+wp[i]+'"]');await p.click('#loupe .pxc:nth-child('+(i+1)+')');}
    const msg=await p.$eval('#pfb',e=>e.textContent);
    console.log('  motif faux colorié ->',msg.slice(0,70));
    for(let i=0;i<9;i++){await p.click('#ppal .sw[data-c="'+pat[i]+'"]');await p.click('#loupe .pxc:nth-child('+(i+1)+')');}
  }
  if(t===24) break;
 }
 await p.waitForTimeout(900);
 const G=await p.evaluate(()=>__pixel.G);
 // grille reconstituée == GRID du JSON
 let gridOK=true;for(let r=0;r<15;r++)for(let c=0;c<15;c++){const t=Math.floor(r/3)*5+Math.floor(c/3),i=(r%3)*3+c%3;if(G[t][i]!==J.GRID[r][c])gridOK=false;}
 const reveal=await p.$eval('#pxov',e=>e.classList.contains('show')?e.textContent.slice(0,80):'NON');
 await p.screenshot({path:S+f.replace('.html','')+'_desk_light_revelation.png'});
 console.log(f,'T==JSON',tOK,'tuiles OK',chk.every(Boolean),'fb faux',fbBad,'fb juste',fbGood,'grille==GRID',gridOK,'révélation:',reveal.replace(/\s+/g,' '),errs.length?errs:'');
 // vérifier : bouton après fermeture
 await p.click('#pxov [data-close]');await p.click('#bCheck');await p.waitForTimeout(200);
 const sc=await p.$eval('#pxdlg',e=>e.textContent.match(/(\d+)\/25/)?.[0]);
 // drag test : effacer + glisser sur tuile 0
 await p.click('#pxov [data-close]').catch(()=>{});
 await p.click('#bRaz');await p.click('#bRaz');
 await p.evaluate(()=>__pixel.selectTile(6,false));
 await p.click('#ppal .sw[data-c="1"]');
 const bx=await p.$$eval('#loupe .pxc',els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
 await p.mouse.move(...bx[0]);await p.mouse.down();for(const k of [1,2,5,8])await p.mouse.move(...bx[k],{steps:4});await p.mouse.up();
 const g6=await p.evaluate(()=>__pixel.G[6].join(''));
 // check vide
 await p.click('#bCheck');const sc0=await p.$eval('#pxdlg',e=>e.textContent.match(/(\d+)\/25/)?.[0]);
 console.log('   Vérifier complet:',sc,' glisser:',g6,' Vérifier après effacement:',sc0);
 await p.close();
}
await b.close();})();
