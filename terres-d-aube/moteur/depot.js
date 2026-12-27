// Où le jeu va chercher ses fichiers lourds (persos/, peintures/, sons/) : dans le dépôt GitHub « mathenlarge-aube », publié à part,
// pour que mathenlarge.fr reste sous la limite d'1 Go de GitHub Pages. Tout le reste (code, textes, icônes) est ici.
// Si ce dépôt ne répond pas en 5 secondes, le jeu se rabat sur les mêmes dossiers à côté de lui, s'ils y sont encore.
// Essais sur un ordinateur (localhost) : fichiers d'ici, ou ?depot=adresse pour en essayer un autre.
const LOIN='https://nicolasmoreaumaths.github.io/mathenlarge-aube/6e/',local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let base=local?new URLSearchParams(location.search).get('depot')||'':LOIN;
export const depot=chemin=>base+chemin;
export async function trouverDepot(){if(!base)return;const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);
  try{const r=await fetch(base+'persos/public.json',{signal:c.signal});if(!r.ok)throw Error(r.status);await r.json()}catch(e){console.info('dépôt des images injoignable, fichiers du site',e.message);base=''}finally{clearTimeout(t)}}
