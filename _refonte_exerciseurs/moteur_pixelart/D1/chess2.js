const {chromium}=require('playwright');
const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark']){
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
await ctx.addInitScript(t=>localStorage.setItem('mathenlarge-theme',t),th);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file:///home/user/Mathenlarge/3eme_ch22_exerciseur10.html');await p.waitForTimeout(1200);
await p.tap('#btnStart');await p.waitForTimeout(200);
const ng=async()=>{await p.waitForTimeout(500);if(await p.evaluate(()=>document.querySelector('#ovEnd').classList.contains('show')))await p.tap('#btnClose');await p.tap('#btnNew');await p.tap('#btnStart');await p.waitForTimeout(500);};
const c=async s=>{const i=(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);return p.evaluate(i=>{__chess.sq(i).scrollIntoView({block:'nearest'});const r=__chess.sq(i).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},i);};
// glisser e2 -> e4 à la souris (pointer)
const [x1,y1]=await c('e2'),[x2,y2]=await c('e4');
await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1,y1-20,{steps:3});await p.mouse.move(x2,y2,{steps:6});await p.mouse.up();
await p.waitForTimeout(100);console.log(th,'glisser:',await p.evaluate(()=>__chess.history.map(m=>m.an).join(' ')));
await p.waitForFunction(()=>__chess.turn==='w');
// promotion : position test
await p.evaluate(()=>{const E=Array(64).fill(null);E[8+6]='wP';E[60]='wK';E[0]='bK';__chess.setPosition(E,'w',{});});
await p.touchscreen.tap(...await c('g7'));await p.waitForTimeout(100);await p.touchscreen.tap(...await c('g8'));await p.waitForTimeout(200);
await p.screenshot({path:S+'3eme_ch22_exerciseur10_m390_'+th+'_promotion.png'});
const promoShown=await p.evaluate(()=>document.querySelector('#ovPromo').classList.contains('show'));
await p.waitForTimeout(500);await p.tap('#promoRow button:nth-child(4)');await p.waitForTimeout(100);
console.log(th,'promotion fenêtre',promoShown,'→',await p.evaluate(()=>__chess.board[6]+' '+__chess.history.map(m=>m.an).join(' ')));
// mat : Dame h5xf7#
await p.waitForTimeout(800);await ng();
await p.evaluate(()=>{const sq=s=>(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);const E=Array(64).fill(null);const o={e8:'bK',d8:'bQ',f8:'bB',c6:'bN',f6:'bN',e5:'bP',f7:'bP',g7:'bP',d7:'bP',e7:'bB',c4:'wB',h5:'wQ',e1:'wK'};for(const k in o)E[sq(k)]=o[k];__chess.setPosition(E,'w',{});});
console.log('etat',await p.evaluate(()=>[__chess.gameOn,__chess.turn,document.querySelector('#menu').className,document.querySelector('#ovEnd').className]));await p.touchscreen.tap(...await c('h5'));await p.waitForTimeout(150);await p.touchscreen.tap(...await c('f7'));await p.waitForTimeout(400);console.log(await p.evaluate(()=>__chess.history.map(m=>m.an)));
console.log(th,'fin:',await p.evaluate(()=>document.querySelector('#ovEnd').innerText.replace(/\s+/g,' ')),'| palmarès:',await p.evaluate(()=>localStorage.getItem('mel-ex-3eme_ch22_exerciseur10')));
await p.screenshot({path:S+'3eme_ch22_exerciseur10_m390_'+th+'_fin.png'});
await ng();
await p.evaluate(()=>{const sq=s=>(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);const E=Array(64).fill(null);E[sq('a8')]='bK';E[sq('c6')]='wQ';E[sq('c1')]='wK';__chess.setPosition(E,'w',{});});
await p.touchscreen.tap(...await c('c6'));await p.waitForTimeout(150);await p.touchscreen.tap(...await c('b6'));await p.waitForTimeout(300);
console.log(th,'pat:',await p.evaluate(()=>document.querySelector('#endTitle').innerText));
await ng();
await p.touchscreen.tap(...await c('g1'));await p.waitForTimeout(100);
await p.screenshot({path:S+'3eme_ch22_exerciseur10_m390_'+th+'_selection.png'});
console.log(th,'débordement',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'erreurs',errs);
await ctx.close();}
await b.close();})();
