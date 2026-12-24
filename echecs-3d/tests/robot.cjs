// node robot.cjs scenario
const {chromium}=require('playwright');const sc=process.argv[2],D=(process.env.CAPTURES||require('os').tmpdir())+'/';let mal=0;
const ok=(c,t)=>{ if(!c){mal++;console.log(sc,'✗',t);} else if(process.env.V)console.log(sc,'✓',t); };
const I=s=>(8-s[1])*8+'abcdefgh'.indexOf(s[0]);
async function page(b,o={}){const c=await b.newContext({viewport:{width:o.l||1366,height:o.h||768},isMobile:!!o.tel,hasTouch:!!o.tel,deviceScaleFactor:1,reducedMotion:o.calme?'reduce':'no-preference'});const p=await c.newPage();
 p.on('pageerror',e=>{mal++;console.log(sc,'ERREUR',e.message.slice(0,300));});
 await p.addInitScript(o=>{localStorage.setItem('echecs-3d-qualite','0');if(o.style&&!localStorage.getItem('echecs-pieces'))localStorage.setItem('echecs-pieces',o.style);if(o.init)eval(o.init);},o);
 await p.goto('http://127.0.0.1:4191/');if(!o.sans)await pret(p);
 await p.evaluate(()=>{window.REP=[];window.VRAI=askSF;askSF=(n,cb)=>setTimeout(()=>cb(REP.shift()),40);const a=document.querySelector('#alerte-chk,#card-partie input[type=checkbox]');if(a&&a.checked)a.click();});return p;}
const pret=p=>p.waitForFunction(()=>window.__e3d&&__e3d.en3d&&document.querySelector('#vue3d.pret'),null,{timeout:40000});
const calme=async(p,n)=>{await p.waitForFunction(n=>(n===undefined||history.length>=n)&&(!__e3d.vue||!__e3d.en3d||(!__e3d.vue.occupe()&&!__e3d.vue.tweens.size)),n,{timeout:25000}).catch(()=>ok(false,'jamais calme n='+n));};
const juste=async(p,t)=>{const r=await p.evaluate(()=>{const v=__e3d.vue,E=v.ents,m=[];for(let i=0;i<64;i++){const e=E.filter(q=>q.ou.case===i);if((board[i]||null)!==(e[0]?.code||null)||e.length>1)m.push(i+':'+board[i]+'/'+e.map(q=>q.code));if(e[0]&&(Math.abs(e[0].g.position.x-(i%8-3.5))>.01||Math.abs(e[0].g.position.z-((i>>3)-3.5))>.01))m.push('pos '+i);}if(E.filter(q=>q.ou.camp).length!==capW.length+capB.length)m.push('prises');if(v.ents.length!==v.d.pieces.children.length)m.push('fantômes');return m;});ok(!r.length,t+' '+r.join(' '));};
const pt=(p,s,h=.05)=>p.evaluate(([i,h])=>__e3d.vue.ecran(i%8-3.5,h,Math.floor(i/8)-3.5),[I(s),h]);
async function clic(p,s,h){const a=await pt(p,s,h);await p.mouse.click(a.x,a.y);}
async function coup(p,a,b,glisse,rep){const n=await p.evaluate(r=>{if(r)REP.push(r);return history.length;},rep);
 const A=await pt(p,a,.3),B=await pt(p,b);if(glisse){await p.mouse.move(A.x,A.y);await p.mouse.down();for(let k=1;k<=5;k++)await p.mouse.move(A.x+(B.x-A.x)*k/5,A.y+(B.y-A.y)*k/5);await p.mouse.up();}else{await p.mouse.click(A.x,A.y);await p.waitForTimeout(150);ok(await p.evaluate(i=>selSq===i,I(a)),'choix '+a);await p.mouse.click(B.x,B.y);}
 return n;}
async function partie(p,L,o={}){let g=0;for(const [a,b,r,x] of L){const n=await coup(p,a,b,o.glisse??(g++%2),r);if(x){await p.waitForSelector('#modal-promo.show',{timeout:4000}).catch(()=>ok(false,'choix de promotion absent'));await p.click(`#promo-row .pbtn[title="${x}"]`).catch(async()=>{ok(false,'promo '+await p.evaluate(()=>document.getElementById('promo-row').innerHTML.slice(0,200)));});}
 await calme(p,n+(r?2:1));const h=await p.evaluate(()=>history.length);ok(h===n+(r?2:1),`${a}${b} joué (${h})`);await juste(p,a+b+' '+(r||''));if(o.apres)await o.apres(p,a+b);}}
const S={
 async special(p){ await p.evaluate(()=>0);
  const L=[['e2','e4','a7a6'],['e4','e5','d7d5'],['e5','d6','b8c6'],['d6','c7','g8f6'],['c7','d8','c6d8','dame'],['g1','f3','e7e6'],['f1','e2','f8e7'],['e1','g1','e8g8'],['d2','d4','a6a5'],['b1','a3','a5a4'],['b2','b4','a4b3'],['a2','b3',null]];
  await partie(p,L.slice(0,-1)); await p.screenshot({path:D+'r-special.png'});
  const f=await p.evaluate(()=>history.map(h=>h.an).join(' '));console.log(sc,f);
  for(let k=0;k<11;k++){await p.click('#btn-undo');await calme(p);await juste(p,'annulation '+k);} ok(await p.evaluate(()=>history.length===0),'tout annulé');},
 async mat(p){await partie(p,[['e2','e4','e7e5'],['d1','h5','b8c6'],['f1','c4','g8f6']]);const n=await coup(p,'h5','f7',false);
  await p.waitForFunction(()=>document.body.classList.contains('e3d-scene'),null,{timeout:5000});ok(!(await p.isVisible('#modal-end')),'fenêtre cachée pendant la scène');
  await p.waitForFunction(()=>!document.body.classList.contains('e3d-scene'),null,{timeout:30000});ok(await p.isVisible('#modal-end'),'fenêtre de fin');await p.click('#modal-end .btn:last-child');await calme(p);await p.screenshot({path:D+'r-mat.png'});
  await p.click('#btn-new');await p.click('#regl-b .btn.primary');await calme(p);ok(await p.evaluate(()=>gameOn&&history.length===0),'nouvelle partie');await juste(p,'nouvelle partie');ok(await p.evaluate(()=>__e3d.vue.ents.length===32&&__e3d.vue.ents.every(e=>Math.abs(e.corps.rotation.z)<.001)),'rois debout');
  // mat subi, passé d'un toucher
  await partie(p,[['f2','f3','e7e5']]);await coup(p,'g2','g4',false,'d8h4');await p.waitForFunction(()=>document.body.classList.contains('e3d-scene')&&__e3d.vue.enCours?.fin,null,{timeout:20000});await clic(p,'e5');await p.waitForTimeout(400);ok(await p.isVisible('#modal-end'),'toucher passe la scène');},
 async pat(p){await partie(p,[['e2','e3','a7a5'],['d1','h5','a8a6'],['h5','a5','h7h5'],['h2','h4','a6h6'],['a5','c7','f7f6'],['c7','d7','e8f7'],['d7','b7','d8d3'],['b7','b8','d3h7'],['b8','c8','f7g6']]);await coup(p,'c8','e6',true);await p.waitForTimeout(1500);ok(await p.isVisible('#modal-end'),'fin au pat');ok((await p.textContent('#end-title')).startsWith('Pat'),'pat');await p.screenshot({path:D+'r-pat.png'});},
 async vue(p){await partie(p,[['e2','e4','d7d5'],['e4','d5','d8d5']]);
  await p.click('[data-vue=plat]');await p.waitForTimeout(400);ok(await p.isVisible('#board'),'échiquier à plat');ok(!(await p.isVisible('#vue3d')),'3D cachée');await p.screenshot({path:D+'r-plat.png'});
  await p.evaluate(()=>REP.push('d5a5'));const A=await p.locator('#board .sq[data-i="57"]').boundingBox(),B=await p.locator('#board .sq[data-i="42"]').boundingBox();await p.mouse.click(A.x+20,A.y+20);await p.waitForTimeout(100);await p.mouse.click(B.x+20,B.y+20);await p.waitForFunction(()=>history.length===6,null,{timeout:8000}).catch(()=>ok(false,'coup à plat'));
  await p.click('[data-vue="3d"]');await pret(p);await calme(p,6);await juste(p,'retour 3D');
  // changement de vue pendant une animation
  await coup(p,'g1','f3',false,'c8g4');await p.waitForTimeout(120);await p.click('[data-vue=plat]');await p.waitForTimeout(700);await p.click('[data-vue="3d"]');await pret(p);await calme(p,8);await juste(p,'changement en plein coup');
  await p.click('[data-style=bois]');await p.waitForFunction(()=>__e3d.vue.style==='bois',null,{timeout:20000});await calme(p);await juste(p,'bois');await partie(p,[['f1','e2','b8c6']]);
  await p.reload();await pret(p);await calme(p,10);await juste(p,'reprise après rechargement');ok(await p.evaluate(()=>__e3d.vue.style==='bois'),'style retenu');
  await p.waitForTimeout(600);const n1=await p.evaluate(()=>__e3d.vue.images);await p.waitForTimeout(2500);const n2=await p.evaluate(()=>__e3d.vue.images);ok(n2-n1<=1,'images au repos '+(n2-n1));
  await p.evaluate(()=>{document.getElementById('btn-flip').click();});await calme(p);await juste(p,'plateau retourné');},
 async rotation(p){const n=await p.evaluate(()=>history.length),z=await p.evaluate(()=>__e3d.vue.az);
  const A=await pt(p,'d5');await p.mouse.move(A.x,A.y);await p.mouse.down();for(let k=1;k<9;k++)await p.mouse.move(A.x+k*20,A.y+k*4);await p.mouse.up();await p.waitForTimeout(900);
  ok(await p.evaluate(z=>Math.abs(__e3d.vue.az-z)>.3,z),'la vue a tourné');ok(await p.evaluate(()=>selSq===null&&history.length===0),'rien joué');ok(await p.locator('#vue-centre.utile').count()===1,'Recentrer allumé');await p.screenshot({path:D+'r-tourne.png'});
  await partie(p,[['e2','e4','e7e5'],['g1','f3','b8c6']]);                                   // jouer avec la vue tournée
  // pièce choisie + rotation : la sélection reste, pas de coup
  await clic(p,'f1',.3);await p.waitForTimeout(200);const B=await pt(p,'d5');await p.mouse.move(B.x,B.y);await p.mouse.down();for(let k=1;k<9;k++)await p.mouse.move(B.x-k*15,B.y);await p.mouse.up();await p.waitForTimeout(700);ok(await p.evaluate(()=>history.length===4&&selSq===61),'sélection gardée en tournant');
  await clic(p,'c4');await p.evaluate(()=>REP.push('f8c5'));await calme(p,5);await p.mouse.move(600,400);for(let k=0;k<6;k++)await p.mouse.wheel(0,-150);await p.waitForTimeout(300);ok(await p.evaluate(()=>__e3d.vue.zoom>1.5),'zoom molette');await p.screenshot({path:D+'r-zoom.png'});
  await p.click('#vue-centre');await p.waitForTimeout(900);ok(await p.evaluate(()=>__e3d.vue.estRecentree()),'recentrée');
  // glisser hors du plateau : rien
  const C=await pt(p,'d2',.3),m=await p.evaluate(()=>history.length);await p.mouse.move(C.x,C.y);await p.mouse.down();await p.mouse.move(C.x,C.y+60);await p.mouse.move(280,500);await p.mouse.up();await calme(p);ok(await p.evaluate(m=>history.length===m&&selSq===null,m),'lâchée dehors');await juste(p,'après lâcher dehors');},
 async noirs(p){await p.evaluate(()=>{REP.push('e2e4');startSolo('b');});await calme(p,1);await juste(p,'noirs');await p.screenshot({path:D+'r-noirs.png'});await partie(p,[['e7','e5','g1f3'],['b8','c6','f1b5'],['g8','f6','e1g1'],['f6','e4','f1e1'],['d7','d5','b5c6'],['b7','c6','d2d3'],['f8','d6','d3e4']]);await p.screenshot({path:D+'r-noirs2.png'});
  // clavier
  await p.locator('#vue3d canvas').focus();await p.keyboard.press('ArrowUp');const d=await p.evaluate(()=>__e3d.vue.curseur);for(const k of ['ArrowUp'])await p.keyboard.press(k);await p.waitForTimeout(100);console.log(sc,'curseur',d,await p.evaluate(()=>[__e3d.vue.curseur,document.querySelector('.e3d-dit').textContent]));await p.screenshot({path:D+'r-clavier.png'});
  await p.evaluate(()=>{__e3d.vue.curseur=13;REP.push('a2a3');});await p.keyboard.press('Enter');await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');await calme(p,17);const L=await p.evaluate(()=>history.length+' '+history.at(-2).an);console.log(sc,'clavier',L);await juste(p,'clavier');},
 async tel(p){const c=await p.context().newCDPSession(p),T=(type,...P)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:P.map(([x,y],id)=>({x,y,id}))});const tap=async(s,h)=>{const a=await pt(p,s,h);await p.touchscreen.tap(a.x,a.y);await p.waitForTimeout(200);};
  await p.evaluate(()=>{askSF=VRAI;});
  await tap('e2',.3);ok(await p.evaluate(()=>selSq===52),'touche e2');await p.screenshot({path:D+'t-choix.png'});await tap('e4');await p.waitForFunction(()=>history.length===2,null,{timeout:20000}).catch(()=>ok(false,'Stockfish ne répond pas'));await calme(p);await juste(p,'Stockfish');console.log(sc,'moteur',await p.evaluate(()=>history.map(h=>h.an).join(' ')+' / '+document.getElementById('elabel').textContent));
  let a=await pt(p,'g1',.4),b=await pt(p,'f3');await T('touchStart',[a.x,a.y]);for(let k=1;k<7;k++)await T('touchMove',[a.x+(b.x-a.x)*k/6,a.y+(b.y-a.y)*k/6]);await p.screenshot({path:D+'t-glisse.png'});await T('touchEnd');await p.waitForFunction(()=>history.length===4,null,{timeout:20000}).catch(()=>ok(false,'glisser au doigt'));await calme(p);await juste(p,'glissé au doigt');
  const n=await p.evaluate(()=>history.length);a=await pt(p,'d4');const y0=await p.evaluate(()=>scrollY);await T('touchStart',[a.x,a.y]);for(let k=1;k<9;k++)await T('touchMove',[a.x+k*12,a.y+k*3]);await T('touchEnd');await p.waitForTimeout(600);ok(await p.evaluate(n=>history.length===n&&selSq===null&&!__e3d.vue.estRecentree(),n),'tourner au doigt ne joue rien');ok(await p.evaluate(()=>scrollY)===y0,'page immobile');
  a=await pt(p,'c4');b=await pt(p,'f5');await T('touchStart',[a.x,a.y],[b.x,b.y]);for(let k=1;k<7;k++)await T('touchMove',[a.x-k*10,a.y],[b.x+k*10,b.y]);await T('touchEnd');await p.waitForTimeout(500);ok(await p.evaluate(n=>history.length===n&&selSq===null&&__e3d.vue.zoom>1.2,n),'pincer agrandit');await p.screenshot({path:D+'t-zoom.png'});
  // pincer en partant d'une pièce
  a=await pt(p,'d2',.3);await T('touchStart',[a.x,a.y]);await T('touchStart',[a.x,a.y],[a.x+80,a.y-80]);await T('touchMove',[a.x-10,a.y],[a.x+100,a.y-100]);await T('touchEnd');await p.waitForTimeout(500);ok(await p.evaluate(n=>history.length===n&&selSq===null,n),'pincer sur une pièce ne joue rien');await juste(p,'après pincer');
  await p.tap('#vue-centre');await p.waitForTimeout(800);ok(await p.evaluate(()=>__e3d.vue.estRecentree()),'recentrer');
  // sûreté du toucher : chaque pièce, touchée à sa base, au milieu et en haut
  const r=await p.evaluate(()=>{const v=__e3d.vue,H={K:1.62,Q:1.46,B:1.22,N:1.24,R:1,P:.84},m=[];for(const e of v.ents)if(e.ou.case!==undefined&&e.code[0]==='w')for(const k of [.02,.15,.35,.6,.85]){const i=e.ou.case,q=v.ecran(i%8-3.5,H[e.code[1]]*k,(i>>3)-3.5),t=v.quelle(q.x,q.y,true);if(t!==i)m.push(e.code+i+'@'+k+'→'+t);}return m;});console.log(sc,'touchers déviés',r.join(' ')||'aucun');await p.screenshot({path:D+'t-fin.png'});},
 async calme(p){await partie(p,[['e2','e4','e7e5'],['d1','h5','b8c6'],['f1','c4','g8f6']]);await coup(p,'h5','f7',false);await p.waitForTimeout(700);ok(await p.isVisible('#modal-end'),'fin sans animation');},
 async sansgl(p){await p.waitForTimeout(2500);ok(await p.isVisible('#board'),'retour à plat');ok(await p.evaluate(()=>!__e3d.en3d),'pas en 3D');console.log(sc,await p.evaluate(()=>[...document.querySelectorAll('[class*=toast]')].map(x=>x.textContent).join('|')));await p.screenshot({path:D+'r-sansgl.png'});await p.click('[data-vue="3d"]');await p.waitForTimeout(1500);ok(await p.isVisible('#board'),'toujours à plat');},
};
const O={tel:{tel:1,l:390,h:844,style:'bois'},calme:{calme:1},sansgl:{sans:1,init:"const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){return /webgl/.test(t)?null:g.apply(this,arguments)}"}};
(async()=>{const t=Date.now(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],ignoreDefaultArgs:['--hide-scrollbars']});try{const p=await page(b,O[sc]);await S[sc](p);}catch(e){mal++;console.log(sc,'ARRÊT',e.message.slice(0,500));}await b.close();console.log(sc,mal?mal+' problème(s)':'tout est bon',Math.round((Date.now()-t)/1000)+' s');})();
