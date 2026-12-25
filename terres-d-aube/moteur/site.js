// Le lien avec Mathenlarge : l'XP du site, le retour à l'accueil, et un mot à qui jouait à l'ancien Terres d'Aube.
// Ce qui rapporte de l'XP, et combien, est écrit dans contenu/partie.json (« mathenlarge »). Chaque réussite ne compte qu'une fois sur l'appareil,
// même si l'on recommence la partie (voir ../xp-ateliers.js). Sans ce script (jeu ouvert hors du site), rien ne se passe.
import {UI} from './interface.js';
const ANCIENNE='terres-aube-proto-v1'; // partie de l'ancien jeu : elle n'est ni relue ni effacée
let J;
export const Site={
  preparer(j){J=j},
  get textes(){return J.D.partie.mathenlarge},
  ancien(){try{return!!localStorage.getItem(ANCIENNE)}catch{return false}},
  reussites(){const X=this.textes.xp,o={},etape=J.histoire.variablesState.$('etape');
    for(const[objet,nom]of Object.entries(X.emblemes.objets))if(J.sac[objet]>0)o['embleme-'+nom]=X.emblemes.xp;
    for(const[nom,e]of Object.entries(X.etapes))if(etape>=e.etape)o[nom]=e.xp;
    for(const[m,e]of Object.entries(J.maisons||{}))if(e.ouvert)o['coffret-'+m]=X.coffret;
    for(const e in J.jeux?.peche||{})o['poisson-'+e]=X.poisson;
    for(const[p,r]of Object.entries(J.jeux?.luge||{}))for(let i=1;i<=(r?.medaille||0);i++)o[`luge-${p}-${i}`]=X.luge[i-1];
    for(const[p,n]of Object.entries(J.jeux?.enclos||{}))for(let i=1;i<=(+n||0);i++)o[`enclos-${p}-${i}`]=X.enclos;
    const lies=Object.values(J.rencontres).filter(v=>v==2).length;for(const[n,xp]of Object.entries(X.album))if(lies>=+n)o['album-'+n]=xp;
    return o},
  crediter(){if(!window.mlXpAteliers||J.essai)return;const n=window.mlXpAteliers.crediter('terres-d-aube',this.reussites());if(n)UI.note('star',this.textes.gagne.replace('{n}',n),this.textes.detail,5000)}
};
