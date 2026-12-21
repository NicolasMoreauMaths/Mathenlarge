const {chromium}=require('playwright');const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]){
const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/font|ERR_|net::/i.test(m.text()))errs.push(m.text())});
await p.goto('file:///home/user/Mathenlarge/5eme_ch4_exerciseur3.html');await p.waitForTimeout(300);
await p.screenshot({path:S+'5eme_ch4_exerciseur3_'+tag+'_accueil.png'});
const out=[];
for(let L=0;L<6;L++){
  await p.evaluate(L=>__sym.load(L),L);
  const lv=await p.evaluate(L=>__sym.LEVELS[L],L);
  const ed=[];for(let y=0;y<15;y++)for(let x=0;x<15;x++){if(await p.evaluate(([y,x])=>__sym.S[y][x]!==null,[y,x]))ed.push([y,x]);}
  // passe avec erreurs : un carreau en trop + rien d'autre
  const wrong=ed.find(([y,x])=>!lv.img[y][x]);
  await p.click('.sc[data-y="'+wrong[0]+'"][data-x="'+wrong[1]+'"]');
  await p.click('#bCheck');await p.waitForTimeout(200);
  const sc1=await p.$eval('#score',e=>e.textContent);const ex=await p.$eval('#errbox',e=>e.textContent.slice(0,120));
  if(L===1&&tag==='m390'){await p.$eval('#errbox',e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(400);await p.screenshot({path:S+'5eme_ch4_exerciseur3_m390_erreur.png'});}
  await p.click('#eNext');const ex2=await p.$eval('#errbox',e=>e.textContent.slice(0,60));
  // corriger : enlever l'erreur, puis colorier le reste
  await p.click('.sc[data-y="'+wrong[0]+'"][data-x="'+wrong[1]+'"]');
  for(const [y,x] of ed){ if(lv.img[y][x]) await p.click('.sc[data-y="'+y+'"][data-x="'+x+'"]'); }
  await p.click('#bCheck');await p.waitForTimeout(1300);
  const sc2=await p.$eval('#score',e=>e.textContent);const rv=await p.$eval('#pxov',e=>e.classList.contains('show')?e.querySelector('.reveal-name').textContent:'NON');
  if(L===0) await p.screenshot({path:S+'5eme_ch4_exerciseur3_'+tag+'_revelation.png'});
  await p.click('#pxov [data-close]');
  out.push([lv.titre,ed.length,sc1,ex.length>60?'expl ok':'EXPL?',ex2.slice(0,12),sc2,rv]);
}
// glisser
await p.evaluate(()=>__sym.load(0));
const bx=await p.$$eval('.sc[data-y="12"]',els=>els.slice(8,13).map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
await p.mouse.move(...bx[0]);await p.mouse.down();for(const q of bx.slice(1))await p.mouse.move(...q,{steps:3});await p.mouse.up();
const row=await p.evaluate(()=>__sym.S[12].slice(8,13).join(''));
const done=await p.$$eval('.lv.done',e=>e.length);
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
console.log(tag,JSON.stringify(out),'glisser',row,'feuilles réussies',done,ov?'DEBORDE':'',errs);
await ctx.close();}
await b.close();})();
