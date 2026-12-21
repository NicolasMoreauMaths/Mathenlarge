const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['iPhone SE','Pixel 7']){const ctx=await b.newContext({...devices[dev]});
for(const f of require('fs').readFileSync(process.argv[2],'utf8').trim().split('\n')){
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/user/Mathenlarge/'+f);await p.waitForTimeout(300);
 await p.tap('#pxt6 .pxc:nth-child(3)');await p.waitForTimeout(500);
 const sel=await p.evaluate(()=>document.querySelector('.pxt.sel')?.id);
 const i=await p.evaluate(()=>__pixel.CH[6].findIndex(c=>c.k===0));
 await p.tap('#pcards .pxcard[data-i="'+i+'"]');
 await p.tap('#ppal .sw[data-c="2"]');await p.tap('#loupe .pxc:nth-child(5)');
 // tap directly on board cell of selected tile
 await p.tap('#ppal .sw[data-c="1"]');await p.tap('#pxt6 .pxc:nth-child(2)');
 const g=await p.evaluate(()=>__pixel.G[6].join(''));
 // swipe-paint with touch via CDP
 const cdp=await ctx.newCDPSession(p);
 const tp=(type,[x,y])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 await p.tap('#ppal .sw[data-c="'+(await p.evaluate(()=>PIXEL.palette.length-1))+'"]');
 const bx=await p.$$eval('#loupe .pxc',els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
 const sy0=await p.evaluate(()=>scrollY);
 await tp('touchStart',bx[6]);for(const k of [7,8])for(let s=1;s<=4;s++){await tp('touchMove',[bx[k-1][0]+(bx[k][0]-bx[k-1][0])*s/4,bx[k][1]]);}
 await tp('touchEnd',bx[8]);await p.waitForTimeout(200);
 const g2=await p.evaluate(()=>__pixel.G[6].join(''));const sy1=await p.evaluate(()=>scrollY);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 console.log(dev,f,'sel',sel,'tap',g,'glisser',g2,'scroll',sy0===sy1?'stable':'bouge',ov?'DEBORDE':'',errs.join('|'));
 await p.close();}
await ctx.close();}
await b.close();})();
