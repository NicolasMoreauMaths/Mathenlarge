const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const f of process.argv.slice(2)){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/font|ERR_|net::/i.test(m.text()))errs.push(m.text())});
await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(800);
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
console.log(f, errs.length?'ERREURS '+errs.join(' | '):'ok', ov?'DEBORDEMENT':'');await p.close();}
await b.close();})();
