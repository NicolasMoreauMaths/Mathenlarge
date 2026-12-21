const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/Mathenlarge/3eme_ch7_exerciseur7.html');
await p.click('#bCalc');for(const k of ['9','*','1','0','0','/','2','0','=']) await p.click('#kBtns [data-k="'+k+'"]');
console.log('calc', await p.textContent('#kNum'), errs);
await p.screenshot({path:'/tmp/claude-0/s/097664853170/scratchpad/c5/shots/calc.png'});await b.close();})();
