const {chromium}=require('playwright');const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const f of ['4eme_ch7_exerciseur2.html','5eme_ch3_exerciseur2.html']){
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(()=>localStorage.setItem('mathenlarge-theme','dark'));
const p=await ctx.newPage();await p.goto('file:///home/user/Mathenlarge/'+f);
await p.click('#bCorr');await p.click('#bShow');await p.waitForTimeout(2500);
await p.screenshot({path:S+f.replace('.html','')+'_m390_dark_correction.png'});
await p.click('#pxov [data-close]');await p.click('#bCheck');await p.waitForTimeout(300);
await p.screenshot({path:S+f.replace('.html','')+'_m390_dark_verifier.png'});
await ctx.close();}
await b.close();})();
