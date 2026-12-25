// node extension.cjs — l'atelier doit marcher même si une extension du navigateur enveloppe, ou casse, l'historique.
const {chromium}=require('playwright');const ADRESSE=process.env.ADRESSE||'http://127.0.0.1:4190/jeu_echecs.html';
let err=0;const ok=(x,m)=>{if(!x){err++;console.log('✗',m);}};
const EXT={enveloppe:()=>{const p=history.pushState;history.pushState=function(){return p.apply(history,arguments);};},casse:()=>{history.pushState=()=>{throw new Error('refusé');};}};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all(Object.keys(EXT).flatMap(x=>['plat','3d'].map(async v=>{const n=x+' '+v,c=await b.newContext({viewport:{width:1500,height:800}});await c.addInitScript(EXT[x]);await c.addInitScript(v=>{localStorage.setItem('echecs-vue',v);localStorage.setItem('echecs-3d-qualite','0');localStorage.setItem('echecs-tuto','non');},v);
const p=await c.newPage();p.setDefaultTimeout(40000);p.on('dialog',d=>d.accept());p.on('pageerror',e=>ok(false,n+' erreur '+e.message));await p.goto(ADRESSE);
const joue=async m=>{if(v==='3d')await p.waitForFunction(()=>__e3d.en3d&&document.querySelector('#vue3d.pret'));for(const i of [52,36]){const q=await p.evaluate(i=>{if(__e3d.en3d)return __e3d.vue.ecran(i%8-3.5,.05,(i>>3)-3.5);const r=document.querySelector('#board .sq[data-i="'+i+'"]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},i);await p.mouse.click(q.x,q.y);await p.waitForTimeout(80);}ok(await p.evaluate(()=>board[36]==='wP'),n+' : '+m+', le pion ne bouge pas');};
await p.click('#card-solo');await p.locator('#regl-b button',{hasText:'Jouer'}).click();await joue('contre l\'ordinateur');
await p.click('#btn-menu');await p.waitForFunction(()=>document.getElementById('screen-game').style.display==='none');await p.waitForTimeout(300);
await p.click('#card-local');await joue('à deux');await p.click('#btn-menu');await p.waitForTimeout(300);
await p.evaluate(()=>ecOuvrir(0,0));await p.waitForTimeout(200);ok(await p.evaluate(()=>document.getElementById('screen-lecon').style.display!=='none'&&!!EC),n+' : la leçon ne s\'ouvre pas');await c.close();})));
// aucune variable de la page ne doit prendre le nom d'un objet du navigateur
const c=await b.newContext(),p=await c.newPage();await p.goto(ADRESSE);const pris=await p.evaluate(()=>Object.getOwnPropertyNames(window).filter(n=>/^[a-z]\w*$/i.test(n)&&/\[native code\]|^\[object/.test(String(window[n]))).filter(n=>{try{return (0,eval)(n)!==window[n];}catch(e){return false;}}));ok(!pris.length,'noms pris au navigateur : '+pris);
console.log(err?err+' problème(s)':'extension : tout est bon');await b.close();process.exit(err?1:0);})().catch(e=>{console.log('ARRÊT',e.message.slice(0,400));process.exit(1);});
