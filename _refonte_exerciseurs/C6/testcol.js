const {chromium}=require('playwright');
const files=process.argv.slice(2);const SH='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const f of files){
 for(const [w,h,tag] of [[1200,850,'desk'],[390,844,'m390']]){
  for(const theme of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:tag!=='desk'});
  await ctx.addInitScript(t=>{try{localStorage.setItem('mathenlarge-theme',t)}catch(e){}},theme);
  const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
  await p.goto('file:///home/user/Mathenlarge/'+f+'.html');await p.waitForTimeout(400);
  const name=f+'_'+tag+'_'+theme;
  if(theme==='light')await p.screenshot({path:SH+name+'_accueil.png'});
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  const mode=await p.evaluate(()=>window.__col.CFG.mode);
  const ids=await p.evaluate(()=>window.__col.CFG.zones.map(z=>z.id));
  // find a clickable point for each zone
  async function zonePoint(id){return p.evaluate(id=>{const el=document.getElementById('z'+id);const r=el.getBoundingClientRect();
     for(let i=0;i<400;i++){const x=r.left+r.width*(0.5+((i*37)%41-20)/44),y=r.top+r.height*(0.5+((i*53)%43-21)/46);const e=document.elementFromPoint(x,y);if(e&&e.closest&&e.closest('[data-z]')&&+e.closest('[data-z]').dataset.z===id)return {x,y};}return null;},id);}
  let k=0,errfb=0,bad=[];
  for(const id of ids){
    await p.click(`.cal[data-z="${id}"]`);
    if(mode==='qcm'){
      const ch=await p.evaluate(id=>window.__col.S[id].Q.choices.map(c=>!!c.ok),id);
      const wi=ch.findIndex(c=>!c), ci=ch.findIndex(c=>c);
      if(k%3===0){await p.click(`#card .ch[data-i="${wi}"]`);
        const pt=await zonePoint(id); await p.evaluate(()=>window.scrollTo(0,0));
        const pt2=await zonePoint(id);
        if(pt2&&k%2===0){await p.mouse.click(pt2.x,pt2.y);} else await p.click('#paintBtn');
        await p.waitForTimeout(80);
        const t=await p.textContent('#card .fb');if(!/✗/.test(t))bad.push('nofb'+id);else errfb++;
        if(k===0&&theme==='light')await p.screenshot({path:SH+name+'_erreur.png'});
      }
      await p.click(`#card .ch[data-i="${ci}"]`);
      if(k===1&&theme==='light')await p.screenshot({path:SH+name+'_pinceau.png'});
      await p.click('#paintBtn');
    } else {
      const col=await p.evaluate(id=>window.__col.CFG.zones.find(z=>z.id===id).col,id);
      const keys=await p.evaluate(()=>Object.keys(window.__col.CFG.colors));
      if(k%3===0){const wk=keys.find(x=>x!==col);await p.click(`.pot[data-k="${wk}"]`);
        await p.evaluate(()=>window.scrollTo(0,0));const pt=await zonePoint(id);if(!pt){bad.push('nopt'+id);}else{await p.mouse.click(pt.x,pt.y);}
        await p.waitForTimeout(80);const t=await p.textContent('#card');if(!/✗/.test(t))bad.push('nofb'+id);else errfb++;
        if(k===0&&theme==='light')await p.screenshot({path:SH+name+'_erreur.png'});}
      await p.click(`.pot[data-k="${col}"]`);
      await p.evaluate(()=>window.scrollTo(0,0));const pt=await zonePoint(id);
      if(!pt){bad.push('nopt'+id);await p.evaluate(([id,col])=>{},[id,col]);}else await p.mouse.click(pt.x,pt.y);
      await p.click('.pot.hand');
    }
    await p.waitForTimeout(30);
    const ok=await p.evaluate(id=>window.__col.S[id].ok,id);if(!ok)bad.push('notok'+id);
    k++;
  }
  await p.waitForTimeout(1300);
  const rv=await p.evaluate(()=>document.querySelector('#reveal').classList.contains('show'));
  await p.screenshot({path:SH+name+'_revelation.png'});
  const ov2=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  console.log(name,'mode',mode,'zones',ids.length,'errfb',errfb,'reveal',rv,'overflow',ov,ov2,'bad',bad.join(','),errs.join(' | '));
  await ctx.close();
 }}}
await b.close();})();
