// Finitions : les erreurs classiques des épreuves des Cimes. EP=charger|file|registre|tambour|tri|neuf|tout
export default async({p,photo,dodo})=>{const EP=process.env.EP||'charger';
await p.evaluate(()=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;Object.assign(jeu.J.S,{prenom:'Lina',fille:true,chapitre:4});jeu.presse=true});
await p.evaluate(async ep=>{const m=await import('./moteur/cimes.js'),C=await jeu.J.lire('cimes4'),D=['charger','file','registre'].includes(ep)?C.quai:['voir','morceaux','couture','tambour'].includes(ep)?C.bache:C.piste;window._fini=false;m[ep](D).then(()=>window._fini=true).catch(e=>console.error('EP '+e.stack))},EP);await dodo(900);
const txt=()=>p.evaluate(()=>document.querySelector('.poste4 .texte')?.textContent),go=()=>p.click('.poste4 .go'),suite=()=>p.evaluate(()=>[...document.querySelectorAll('.poste4 .rangee button')].find(b=>!b.classList.contains('aide')&&!b.classList.contains('go')&&b.offsetParent)?.click());
const deborde=()=>p.evaluate(()=>{const c=document.querySelector('.poste4'),b=[...c.querySelectorAll('.rangee button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().bottom);return JSON.stringify({bas:Math.round(Math.max(...b)),ecran:innerHeight,defile:c.scrollHeight>c.clientHeight+2})});
const voir=async n=>{await dodo(350);await photo(EP+'_'+n);console.log(n,'|',await txt(),await deborde())};
const trou=async(k,v)=>{await p.click(`.trous4 i[data-k="${k}"]`);for(const c of''+v)await p.click(`.pave4 button[data-n="${c}"]`)},genre=()=>p.evaluate(()=>jeu.epreuve?.()?.genre),ep=f=>p.evaluate(f=>jeu.epreuve()[f](),f);
if(EP=='charger'){for(const[n,q,r]of[['reste',6,8],['inverse',2,7]]){for(let i=0;i<30&&await genre()!='egalite';i++){await ep('resoudre');await dodo(350)}if(n=='reste')await photo('charger_egalite');await trou('q',q);await trou('r',r);await go();await voir(n);await suite();await dodo(500)}}
if(EP=='file'){await photo('file_debut');for(const[n,b,v]of[['bennes',8,1],['places',9,6]]){await trou('b',b);await trou('v',v);await go();await voir(n);await suite();await dodo(500)}}
if(EP=='registre'){await photo('registre_debut');await ep('resoudre');await dodo(600);await ep('rater');await voir('reste')}
if(EP=='tambour'){await photo('tambour_debut');for(const[n,t]of[['diametre','50'],['double','188,4'],['hauteur','70']]){for(const c of t)await p.click(`.pave4 button[data-n="${c}"]`);await go();await dodo(1500);await voir(n);await suite();await dodo(600)}}
if(EP=='tri'){await photo('tri_debut');await ep('rater');await voir('general');await suite();await dodo(500);await ep('rater');await voir('dernier')}
if(EP=='neuf'){await photo('neuf_debut');await ep('rater');await voir('trois')}
if(EP=='tout'){await photo('tout_debut');for(const[n,L]of[['neuf',[2,3,5,9,10]],['dix',[3,5,9,10]],['trois',[2,9]]]){for(const d of L)await p.click(`.planche4[data-n="${d}"]`);await go();await voir(n);await suite();await dodo(500)}}
};
