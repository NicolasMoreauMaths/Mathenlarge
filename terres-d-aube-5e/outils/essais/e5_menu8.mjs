// « Rejouer un chapitre » : absent sans partie gardée ; sinon seulement les chapitres atteints, et les choix faits avant le chapitre rejoué sont gardés
export default async({p,photo,dodo})=>{const boutons=()=>p.evaluate(()=>[...document.querySelectorAll('#titre button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()).join(' | '));
console.log('sans partie :',await boutons());
await p.evaluate(()=>{Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:5,verite:false,maison:true,pia:1,dispute:1,etape:'5_debut'});jeu.J.garder()});
await p.reload();await p.waitForSelector('body.pret',{timeout:40000});console.log('partie au chapitre 5 :',await boutons());
await p.evaluate(()=>[...document.querySelectorAll('#titre button')].find(b=>b.offsetParent&&/Rejouer/.test(b.textContent))?.click());await dodo(900);await photo('menu');
console.log(await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Chapitre/.test(b.textContent)).map(b=>{const r=b.getBoundingClientRect();return[b.textContent.trim(),Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]}))+' écran '+innerWidth+'x'+innerHeight));
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()=='Chapitre 4')?.click());await dodo(8000);await photo('apres');
console.log(await p.evaluate(()=>{const S=jeu.J.S;return S.etape+' '+jeu.M.ici+' ch '+S.chapitre+' atteint '+S.atteint+' vérité '+S.verite+' maison '+S.maison+' pia '+S.pia+' dispute '+S.dispute+' prénom '+S.prenom}));
await p.reload();await p.waitForSelector('body.pret',{timeout:40000});await p.evaluate(()=>[...document.querySelectorAll('#titre button')].find(b=>b.offsetParent&&/Rejouer/.test(b.textContent))?.click());await dodo(700);
console.log('après avoir rejoué le 4 :',await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Chapitre/.test(b.textContent)).map(b=>b.textContent.trim()).join(' | ')))}
