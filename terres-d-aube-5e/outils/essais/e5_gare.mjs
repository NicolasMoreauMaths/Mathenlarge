// Une épreuve du train, seule.  EP=horaires|pente|foyer|plan  (à chaque question : une photo, une réponse fausse, une photo, puis la bonne) ; CAS=n pour le foyer et la borne
const EP=process.env.EP||'horaires',CAS=+(process.env.CAS||0);
export default async({p,photo,dodo})=>{
 await p.evaluate(async([EP,CAS])=>{const j=window.jeu,J=j.J;j.presse=1;Object.assign(J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:5});j.C1.connaitre();document.querySelector('#titre').hidden=true;await J.entrer('ligne5',[-26,-9.8],0);J.jouer(false);J.muet=true;
  const m=await import('./moteur/gare.js'),C=await J.lire('voyage5'),V=await J.lire('voyages/ligne5');let r;if(EP=='horaires')r=m.horaires(C.horaires);if(EP=='pente')r=m.pente(C.pente);if(EP=='foyer')r=m.foyer(C.pente,CAS,8);if(EP=='plan')r=m.plan(C.plan,V,V.bornes[CAS%3]);
  window.fini=null;r.then(v=>window.fini=['ok',v],x=>window.fini=['ERREUR',x.stack])},[EP,CAS]);await dodo(900);const vus={};let n=0,t0=Date.now(),der='';
 while(Date.now()-t0<70000){const f=await p.evaluate(()=>window.fini);if(f){console.log(EP,((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(f));break}
  const s=await p.evaluate(()=>{const q=s=>document.querySelector('#outil '+s),E=window.jeu.epreuve?.(),b=[...document.querySelectorAll('#outil .rangee .gros:not(.go)')].find(b=>!b.hidden&&b.offsetParent&&!b.disabled);
   return{b:b?.textContent||'',g:E?.genre||'',t:(q('.texte')?.textContent||'').slice(0,150),go:q('.go')&&!q('.go').hidden?q('.go').textContent:''}});
  const k=s.b+'|'+s.g+'|'+s.t.replace(/[\d,]+/g,'#').slice(0,40);
  if(k!=der){der=k;if(n<16){await dodo(450);await photo(String(n++).padStart(2,'0'));}console.log(s.g,'|',s.b||s.go,'|',s.t)}
  if(s.g=='foyer'&&!vus.f){vus.f=1;for(let i=0;i<5;i++){await p.click('.pelle5');await dodo(120)}await dodo(60);await photo('pelle');await dodo(500);await photo('pelle2')}
  await p.evaluate(()=>{const E=window.jeu.epreuve?.(),w=window.w5??={},b=[...document.querySelectorAll('#outil .rangee .gros:not(.go)')].find(b=>!b.hidden&&b.offsetParent&&!b.disabled);if(b)return b.click();const go=document.querySelector('#outil .go');if(!E||!go||go.hidden)return;
   const g=E.genre+(E.genre=='tableau'?'':'');if(E.genre!='planche'&&!w[g]){w[g]=1;E.rater()}else E.resoudre()});await dodo(500)}
 await dodo(300);await photo('fin')};
