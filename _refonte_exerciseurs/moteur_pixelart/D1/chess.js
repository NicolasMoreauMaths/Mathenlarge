const {chromium,devices}=require('playwright');
const S='/tmp/claude-0/s/097664853170/scratchpad/shots/';
const F='file:///home/user/Mathenlarge/3eme_ch22_exerciseur10.html';
(async()=>{const b=await chromium.launch();
// ---------- règles (desktop) ----------
let p=await b.newPage({viewport:{width:1200,height:850}});const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.goto(F);await p.waitForTimeout(1500);
const R=await p.evaluate(()=>{const C=__chess;const out={};
 const sq=s=>(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);const E=Array(64).fill(null);
 const pos=o=>{const b=E.slice();for(const k in o)b[sq(k)]=o[k];return b;};
 // perft depuis la position initiale (profondeur 1..3 : 20, 400, 8902)
 const perft=(b,t,ep,cas,d)=>{if(!d)return 1;let n=0;for(const m of C.allLegal(b,t,ep,cas)){const promo=(b[m.from][1]==='P'&&(Math.floor(m.to/8)%7===0))?['Q','R','B','N']:[null];for(const pr of promo){const r=C.applyMove(b,m.from,m.to,ep,cas,pr);n+=perft(r.board,t==='w'?'b':'w',r.ep,r.cas,d-1);}}return n;};
 const INIT=C.board.slice();const all={wK:true,wQ:true,bK:true,bQ:true};
 out.perft=[1,2,3].map(d=>perft(INIT,'w',null,all,d));
 // Kiwipete (position piège classique) : perft 1 = 48, 2 = 2039
 const kiwi={a8:'bR',e8:'bK',h8:'bR',a7:'bP',c7:'bP',d7:'bP',e7:'bQ',f7:'bP',g7:'bB',a6:'bB',b6:'bN',e6:'bP',f6:'bN',g6:'bP',d5:'wP',e5:'wN',b4:'bP',e4:'wP',c3:'wN',f3:'wQ',h3:'bP',a2:'wP',b2:'wP',c2:'wP',d2:'wB',e2:'wB',f2:'wP',g2:'wP',h2:'wP',a1:'wR',e1:'wK',h1:'wR'};
 out.kiwi=[1,2].map(d=>perft(pos(kiwi),'w',null,all,d));
 // position 3 (prises en passant, clouages) : perft 1..3 = 14, 191, 2812
 const p3={a5:'wK',b5:'wP',h5:'bR',b4:'wR',f4:'bP',h4:'bK',c7:'bP',d6:'bP',e2:'wP',g2:'wP'};
 out.p3=[1,2,3].map(d=>perft(pos(p3),'w',null,{},d));
 // roque à travers une case attaquée par un pion (f1 attaqué par pion noir e2? -> pion noir en g2 attaque f1)
 let b1=pos({e1:'wK',h1:'wR',g2:'bP',e8:'bK'});b1=pos({e1:'wK',h1:'wR',e2:'bP',e8:'bK'});out.roqueTraversePion=C.legalMoves(b1,sq('e1'),'w',null,{wK:true}).includes(sq('g1'));
 // roque sans tour (tour prise sur h1)
 b1=pos({e1:'wK',h1:'bN',e8:'bK'});out.roqueSansTour=C.legalMoves(b1,sq('e1'),'w',null,{wK:true}).includes(sq('g1'));
 // prise de la tour h8 -> perte du roque noir côté roi
 b1=pos({e1:'wK',e8:'bK',h8:'bR',h1:'wR'});let r=C.applyMove(b1,sq('h1'),sq('h8'),null,{wK:true,bK:true});out.roqueApresPriseTour=r.cas.bK;
 // en passant
 b1=pos({e1:'wK',e8:'bK',e5:'wP',d7:'bP'});r=C.applyMove(b1,sq('d7'),sq('d5'),null,{});
 out.ep=C.legalMoves(r.board,sq('e5'),'w',r.ep,{}).includes(sq('d6'));let r2=C.applyMove(r.board,sq('e5'),sq('d6'),r.ep,{});out.epPrise=r2.board[sq('d5')]===null;
 out.epAN=C.toAN(r.board,sq('e5'),sq('d6'),null,r.ep,{});
 // promotion
 b1=pos({e1:'wK',a8:'bK',g7:'wP'});r=C.applyMove(b1,sq('g7'),sq('g8'),null,{},'N');out.promoN=r.board[sq('g8')];out.promoAN=C.toAN(b1,sq('g7'),sq('g8'),'Q',null,{});
 // mat du berger
 b1=pos({e8:'bK',d8:'bQ',f8:'bB',c6:'bN',f6:'bN',e5:'bP',f7:'bP',g7:'bP',d7:'bP',e7:'bB',c4:'wB',h5:'wQ',e1:'wK'});
 out.matAN=C.toAN(b1,sq('h5'),sq('f7'),null,null,{});
 // pat : roi noir a8, dame blanche b6, roi blanc c1 -> noirs au trait
 b1=pos({a8:'bK',b6:'wQ',c1:'wK'});out.pat=[C.allLegal(b1,'b',null,{}).length,C.inCheck(b1,'b')];
 out.insuff=[C.insufficient(pos({a1:'wK',h8:'bK',c3:'wB'})),C.insufficient(pos({a1:'wK',h8:'bK',c3:'wR'}))];
 // ambiguïté : cavaliers b1 et f1 -> d2
 b1=pos({b1:'wN',f1:'wN',e3:'wK',e8:'bK'});out.amb=C.toAN(b1,sq('b1'),sq('d2'),null,null,{});
 b1=pos({a1:'wR',a5:'wR',h1:'wK',h8:'bK'});out.amb2=C.toAN(b1,sq('a1'),sq('a3'),null,null,{});
 return out;});
console.log(JSON.stringify(R));
const st=await p.evaluate(()=>({engine:document.querySelector('#elabel').textContent,msg:document.querySelector('#sfmsg').classList.contains('show')}));
console.log('moteur:',st);
await p.screenshot({path:S+'3eme_ch22_exerciseur10_desk_light_accueil.png'});
console.log('erreurs desktop:',errs);
await p.close();
// ---------- au doigt (iPhone SE), partie sans Stockfish ----------
for(const th of ['light','dark']){
const ctx=await b.newContext({...devices['iPhone SE']});await ctx.addInitScript(t=>localStorage.setItem('mathenlarge-theme',t),th);
p=await ctx.newPage();const e2=[];p.on('pageerror',e=>e2.push(e.message));
await p.goto(F);await p.waitForTimeout(1200);
await p.screenshot({path:S+'3eme_ch22_exerciseur10_m375_'+th+'_accueil.png'});
await p.tap('#btnStart');await p.waitForTimeout(300);
const tapSq=async s=>{const i=(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);const bb=await p.evaluate(i=>{const r=__chess.sq(i).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},i);await p.touchscreen.tap(bb[0],bb[1]);await p.waitForTimeout(150);};
const plays=[['e2','e4'],['g1','f3'],['f1','c4'],['d2','d3']];let log=[];
for(const [a,c] of plays){
  await p.waitForFunction(()=>__chess.turn==='w'&&!document.querySelector('#think').classList.contains('show')||!__chess.gameOn,null,{timeout:5000});
  if(!(await p.evaluate(()=>__chess.gameOn)))break;
  // si la case de départ n'a plus notre pièce (capturée), on joue un coup légal quelconque
  await tapSq(a);const sel=await p.evaluate(()=>document.querySelectorAll('.sq.mv,.sq.cap').length);
  await tapSq(c);await p.waitForTimeout(900);
  log.push(a+c+':'+sel+':'+(await p.evaluate(()=>__chess.history.map(m=>m.an).join(' '))));
}
console.log(th,'coups au doigt :',log[log.length-1],'| dests',log.map(x=>x.split(':')[1]).join(','));
// glisser
await p.waitForFunction(()=>__chess.turn==='w'||!__chess.gameOn,null,{timeout:5000});
const st2=await p.evaluate(()=>({engine:document.querySelector('#elabel').textContent,msg:document.querySelector('#sfmsg').innerText.slice(0,80),status:document.querySelector('#status').innerText,ov:document.documentElement.scrollWidth>innerWidth+1,w:innerWidth}));
console.log(th,JSON.stringify(st2));
await p.screenshot({path:S+'3eme_ch22_exerciseur10_m375_'+th+'_partie.png',fullPage:true});
// sélection visible
await tapSq('a2');await p.screenshot({path:S+'3eme_ch22_exerciseur10_m375_'+th+'_selection.png'});
// annuler
await tapSq('a2');
const hBefore=await p.evaluate(()=>__chess.history.length);await p.tap('#btnUndo');await p.waitForTimeout(200);
console.log(th,'annuler :',hBefore,'->',await p.evaluate(()=>__chess.history.length),'trait',await p.evaluate(()=>__chess.turn));
console.log(th,'erreurs mobile:',e2);await ctx.close();}
await b.close();})();
