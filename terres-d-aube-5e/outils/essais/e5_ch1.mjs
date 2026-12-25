// une étape du chapitre 1 : ETAPE=matin|pieces|radio|village|soir|diner|nuit  S='{"faits":{…}}'  T=secondes ; passe les dialogues et photographie toutes les PAS ms
export default async({p,photo,dodo,passer,err})=>{const E=process.env.ETAPE||'matin',S=JSON.parse(process.env.S||'{}'),N=+(process.env.N||8),PAS=+(process.env.PAS||2500);
await p.evaluate(([E,S])=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin'},S);jeu.C1.connaitre();jeu.M.heros.visible=true;jeu.lib=jeu.C1.suite(E).catch(e=>console.error('SUITE '+e.stack))},[E,S]);
for(let i=0;i<N;i++){await dodo(PAS);await photo('t'+i);if(process.env.LENT)await p.evaluate(()=>jeu.UI.suite?.());else await passer(6);if(err.length>3)break}
console.log(await p.evaluate(()=>JSON.stringify({ici:jeu.M.ici,h:[jeu.M.heros.x,jeu.M.heros.y].map(v=>+v.toFixed(1)),libre:jeu.libre,pts:jeu.points.map(o=>[o.texte,o.lieu,o.x,o.y]),S:jeu.J.S})))}
