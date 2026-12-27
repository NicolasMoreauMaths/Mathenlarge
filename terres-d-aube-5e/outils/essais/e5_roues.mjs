// les épreuves des roues, une par une : QUOI=rouler|cercler|tours|tambour|peage ; RATE=1 pour se tromper d'abord
export default async({p,photo,dodo,err})=>{const Q=process.env.QUOI||'rouler',RATE=+(process.env.RATE||0);
await p.evaluate(async Q=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;localStorage.setItem('aube5_reglages','{"dialogues":2,"chrono":0}');Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin'});const R=await import('./moteur/roues.js'),C=await jeu.J.lire('voyage3');
  window.fin=null;({rouler:()=>R.rouler(C.rouler),cercler:()=>R.cercler(C.cercler),tours:()=>R.treuilTours(C.treuil),tambour:()=>R.treuilTambour(C.treuil),peage:()=>R.peage(C.peage,140)})[Q]().then(r=>window.fin=r).catch(e=>console.error('EPREUVE '+e.stack))},Q);
let rate=RATE;for(let i=0;i<40&&err.length<3;i++){await dodo(500);const f=await p.evaluate(()=>window.fin);if(f){console.log('FIN',JSON.stringify(f));break}
  const e=await p.evaluate(()=>{const g=[...document.querySelectorAll('.poste4 .rangee button')].find(b=>!b.classList.contains('aide'))||document.querySelector('.go'),t=document.querySelector('.poste4 .texte')?.textContent;return{go:g?g.textContent+(g.disabled?' (bloqué)':''):null,t,ep:!!jeu.epreuve}});
  if(i<14||i%3==0)await photo('e'+i);console.log(i,e.go,(e.t||'').slice(0,110));
  if(e.go&&/Continuer|Une autre|Recommencer|Recompter/.test(e.go)&&!/bloqué/.test(e.go)){await p.evaluate(()=>[...document.querySelectorAll('.poste4 .rangee button')].find(b=>/Continuer|Une autre|Recommencer|Recompter/.test(b.textContent))?.click());continue}
  await p.evaluate(r=>{const o=jeu.epreuve?.();if(!o)return;(r&&o.rater?o.rater:o.resoudre)()},rate>0);if(rate>0)rate--;await dodo(2600)}
await photo('fin')};
