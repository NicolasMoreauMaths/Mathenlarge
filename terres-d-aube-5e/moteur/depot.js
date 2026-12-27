// Où le jeu va chercher ses fichiers lourds (persos/, peintures/, sons/) : uniquement dans le dépôt GitHub « mathenlarge-aube », publié à part,
// pour que mathenlarge.fr reste sous la limite d'1 Go de GitHub Pages. Tout le reste (code, textes, icônes) est ici.
// Si ce dépôt ne répond pas, le jeu le dit sur l'écran de chargement et réessaie tout seul, jusqu'à ce que ça marche.
// Essais sur un ordinateur (localhost) : ?depot=adresse pour prendre les images ailleurs.
const LOIN='https://nicolasmoreaumaths.github.io/mathenlarge-aube/5e/',local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const base=local&&new URLSearchParams(location.search).get('depot')||LOIN;
export const depot=chemin=>base+chemin;
const essai=async()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const r=await fetch(base+'persos/persos.json',{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}catch(e){console.info('dépôt des images injoignable',e.message);return null}finally{clearTimeout(t)}};
// Rend le contenu de persos.json : il sert à voir si le dépôt répond, puis au jeu (acteurs.js), sans être demandé deux fois.
export async function trouverDepot(){let mot=null,D;
  while(!(D=await essai())){if(!mot){mot=document.createElement('p');mot.id='sansdepot';mot.setAttribute('role','status');mot.style.cssText='max-width:30rem;margin:0;font-size:1rem;line-height:1.5';
      mot.textContent='Les images du jeu n’arrivent pas. Vérifie ta connexion : le jeu réessaie tout seul. Si ça dure, préviens ton professeur.';document.getElementById('charge').after(mot)}
    await new Promise(r=>setTimeout(r,3000))}
  mot?.remove();return D}
