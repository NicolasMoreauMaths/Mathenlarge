// node enligne.cjs — deux élèves en ligne, l'un en 3D, l'autre à plat. La base Firebase est imitée : rien ne part sur Internet.
const {chromium}=require('playwright');const ADRESSE=process.env.ADRESSE||'http://127.0.0.1:4190/jeu_echecs.html',D=process.env.CAPTURES?process.env.CAPTURES+'/':null;
let base={},err=0;const pages=[],ok=(x,m)=>{if(!x){err++;console.log('✗',m);}};
const lire=c=>c.split('/').filter(Boolean).reduce((o,k)=>o==null?null:o[k]??null,base);
const net=o=>{if(o&&typeof o==='object'){for(const k in o){o[k]=net(o[k]);if(o[k]==null)delete o[k];}return Object.keys(o).length?o:null;}return o??null;};
const met=(c,v)=>{const L=c.split('/').filter(Boolean),d=L.pop();let o=base;for(const k of L)o=o[k]??={};o[d]=v;};
const crie=()=>Promise.all(pages.map(p=>p.coupe?0:p.evaluate(b=>window.__fb&&__fb(b),base).catch(()=>{})));
const faux=()=>{let B={};const E=[];const lire=c=>c.split('/').filter(Boolean).reduce((o,k)=>o==null?null:o[k]??null,B),snap=(c,v)=>({val:()=>v,exists:()=>v!=null,key:c.split('/').pop()});
  const spec=c=>c==='.info/serverTimeOffset'?0:c==='.info/connected'?true:undefined;
  window.__fb=b=>{B=b;for(const e of [...E]){const v=lire(e.c),s=JSON.stringify(v);if(spec(e.c)===undefined&&s!==e.s){e.s=s;e.f(snap(e.c,v));}}};
  const ref=c=>({key:c.split('/').pop(),on(t,f){const e={c,f,s:null};E.push(e);setTimeout(async()=>{const v=spec(c)!==undefined?spec(c):await __lire(c);e.s=JSON.stringify(v);f(snap(c,v));});return f;},off(t,f){for(let i=E.length;i--;)if(E[i].c===c&&(!f||E[i].f===f))E.splice(i,1);},
    get:async()=>snap(c,await __lire(c)),once:async()=>snap(c,await __lire(c)),set:v=>__ecrit(c,{'':v}),update:o=>__ecrit(c,o),remove:()=>__ecrit(c,{'':null}),child:k=>ref(c+'/'+k),push(v){return ref(c+'/'+Date.now()).set(v);},
    async transaction(f){const v=f(await __lire(c));if(v===undefined)return{committed:false,snapshot:snap(c,await __lire(c))};await __ecrit(c,{'':v});return{committed:true,snapshot:snap(c,v)};},onDisconnect:()=>({set:async()=>{},update:async()=>{},remove:async()=>{},cancel:async()=>{}})});
  window.firebase={initializeApp(){},database:Object.assign(()=>({ref,goOnline(){},goOffline(){}}),{ServerValue:{TIMESTAMP:Date.now(),increment:n=>n}})};};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const v of ['3d','plat']){const c=await b.newContext({serviceWorkers:'block',viewport:{width:1100,height:760}}),p=await c.newPage();pages.push(p);p.v=v;p.on('pageerror',e=>ok(false,v+' erreur '+e.message));p.on('dialog',d=>d.accept());await p.route(/gstatic|firebase/,x=>x.abort());
  await p.exposeFunction('__lire',c=>lire(c));await p.exposeFunction('__ecrit',async(c,o)=>{for(const k in o)met(k?c+'/'+k:c,o[k]);base=net(JSON.parse(JSON.stringify(base)))||{};await crie();});
  await p.addInitScript(faux);await p.addInitScript(v=>{localStorage.setItem('echecs-vue',v);localStorage.setItem('echecs-3d-qualite','0');localStorage.setItem('echecs-tuto','non');},v);await p.goto(ADRESSE);}
const [A,B]=pages;await A.evaluate(()=>openLobby());await A.click('#btn-create');await A.waitForFunction(()=>/^[A-Z2-9]{4}$/.test(document.getElementById('room-code').textContent));const code=await A.textContent('#room-code');
await B.evaluate(()=>openLobby());await B.fill('#join-code',code);await B.click('#btn-join');for(const p of pages)await p.waitForFunction(()=>mode==='online'&&gameOn,null,{timeout:8000});await A.waitForFunction(()=>__e3d.en3d&&document.querySelector('#vue3d.pret'),null,{timeout:40000});
const I=s=>(8-s[1])*8+s.charCodeAt(0)-97;
const pt=(p,s)=>p.evaluate(i=>{if(!__e3d.en3d){const r=document.querySelector(`#board .sq[data-i="${i}"]`).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};}return __e3d.vue.ecran(i%8-3.5,.05,(i>>3)-3.5);},I(s));
const calme=async()=>{for(const p of pages)await p.waitForFunction(()=>!__e3d.en3d||!__e3d.vue.occupe(),null,{timeout:15000});};
const pareils=async m=>{const s=await Promise.all(pages.map(p=>p.evaluate(()=>board.map(x=>x||'--').join('')+turn+coupsJoues.length)));ok(s[0]===s[1],m+' : les deux appareils diffèrent');const r=await Promise.all(pages.map(p=>p.evaluate(()=>!__e3d.en3d||(board.every((x,i)=>x===__e3d.vue.vu.b[i])&&[...__e3d.vue.ents].filter(e=>e.ou.case!==undefined).length===board.filter(Boolean).length))));ok(r[0]&&r[1],m+' : la 3D ne suit pas');};
const blanc=async()=>await A.evaluate(()=>myOnlineColor==='w')?[A,B]:[B,A];
const joue=async(de,a,promo)=>{const W=await blanc(),t=await A.evaluate(()=>turn),p=t==='w'?W[0]:W[1],n=await p.evaluate(()=>coupsJoues.length);let q=await pt(p,de);await p.mouse.click(q.x,q.y);await p.waitForTimeout(40);q=await pt(p,a);await p.mouse.click(q.x,q.y);if(promo){await p.waitForSelector('#modal-promo.show');await p.click(`#promo-row .pbtn[title="${promo}"]`);}for(const x of pages)if(!x.coupe)await x.waitForFunction(n=>coupsJoues.length===n+1,n,{timeout:6000}).catch(()=>ok(false,de+a+' non reçu'));if(!pages.some(x=>x.coupe)){await calme();await pareils(de+a);}};
for(const [x,y] of [['e2','e4'],['a7','a6'],['e4','e5'],['d7','d5'],['e5','d6'],['g8','f6'],['g1','f3'],['e7','d6'],['f1','c4'],['f8','e7'],['e1','g1'],['e8','g8']])await joue(x,y);
if(D)await A.screenshot({path:D+'ligne-3d.png'});
// l'élève en 3D perd la connexion : il reçoit ensuite le coup manqué
if(await A.evaluate(()=>turn!==myOnlineColor)){}else await joue(...(await A.evaluate(()=>turn)==='w'?['a2','a3']:['h7','h6']));
A.coupe=true;await joue(...(await B.evaluate(()=>turn)==='w'?['h2','h3']:['h7','h6']));A.coupe=false;await crie();await calme();await A.waitForTimeout(200);await pareils('retour de connexion');
// B passe en 3D et A à plat pendant la partie
await A.click('#screen-game [data-vue=plat]');await B.click('#screen-game [data-vue="3d"]');await B.waitForFunction(()=>__e3d.en3d&&document.querySelector('#vue3d.pret'),null,{timeout:40000});await calme();await pareils('vues échangées');
const L=await A.evaluate(()=>turn)==='w'?[['b1','c3'],['b8','c6']]:[['b8','c6'],['b1','c3']];for(const [x,y] of L)await joue(x,y);
// abandon puis revanche
await B.evaluate(()=>{});await B.click('#btn-resign');for(const p of pages)await p.waitForFunction(()=>!gameOn,null,{timeout:6000}).catch(()=>ok(false,'abandon non reçu'));await calme();
for(const p of pages){await p.waitForTimeout(900);const r=p.locator('#overlay-end button, #modal-end button, .overlay.show button').filter({hasText:/revanche|rejouer|nouvelle/i}).first();await r.click({timeout:4000}).catch(async()=>{const q=p.locator('#rematch-banner button').first();await q.click({timeout:3000}).catch(()=>ok(false,p.v+' bouton revanche introuvable'));});await p.waitForTimeout(400);}
for(const p of pages)await p.waitForFunction(()=>gameOn&&coupsJoues.length===0,null,{timeout:8000}).catch(()=>ok(false,p.v+' revanche non lancée'));await calme();await pareils('revanche');await joue('e2','e4');await joue('e7','e5');
// salle créée puis quittée : un camarade qui arrive ensuite ne doit pas remplacer la partie lancée contre l'ordinateur
for(const p of pages){await p.evaluate(()=>goMenu());await p.waitForTimeout(400);}
await A.reload();await A.waitForTimeout(500);await A.evaluate(()=>openLobby());await A.click('#btn-create');await A.waitForFunction(()=>document.getElementById('lobby-waiting').style.display==='block'&&/^[A-Z2-9]{4}$/.test(document.getElementById('room-code').textContent));const code2=await A.textContent('#room-code');
await A.click('#lobby-back');await A.waitForTimeout(400);await A.click('#card-solo');await A.locator('#regl-b button',{hasText:'Jouer'}).click();
await B.evaluate(()=>openLobby());await B.fill('#join-code',code2);await B.click('#btn-join');await A.waitForTimeout(1200);
ok(await A.evaluate(()=>mode==='solo'&&gameOn&&inputAllowed()),'une salle quittée a remplacé la partie en cours');
console.log(err?err+' problème(s)':'en ligne : tout est bon');await b.close();process.exit(err?1:0);})().catch(e=>{console.log('ARRÊT',e.message.slice(0,500));process.exit(1);});
