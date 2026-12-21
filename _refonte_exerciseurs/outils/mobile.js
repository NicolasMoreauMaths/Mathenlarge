const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const files=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
for(const dev of ['iPhone SE','Pixel 7']){const ctx=await b.newContext({...devices[dev]});
for(const f of files){const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const w=innerWidth;const ov=document.documentElement.scrollWidth>w+1;
const small=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>{const c=e.getBoundingClientRect();return c.width>0&&c.height>0&&(c.height<28||c.width<28)&&getComputedStyle(e).visibility!=='hidden'}).length;
// click first visible mode button
return {ov,small};});
// try entering first mode: click first big button
let entered='';try{const btns=await p.$$('button');for(const bt of btns){const bb=await bt.boundingBox();if(bb&&bb.width>120&&bb.y>100){await bt.tap();entered='tap';break;}}await p.waitForTimeout(500);}catch(e){entered='x '+e.message.slice(0,40)}
const ov2=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
if(r.ov||ov2||errs.length)console.log(dev,f,'OV',r.ov,ov2,errs.join('|').slice(0,120));
await p.close();}
await ctx.close();}
console.log('fin');await b.close();})();
