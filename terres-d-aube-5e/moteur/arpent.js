// « Lire la carte » : soixante ans plus tard, sur le quai sec. La carte donne des centimètres, le quai se compte en mètres : on marche depuis le mât, et on soulève la bonne plaque. contenu/chapitre7.json, « arpent ».
import {UI} from './interface.js';import {Sons} from './sons.js';import {cote} from './cote.js';import {tirer,fr} from './mesure.js';
export async function arpent(J,D,{mat,rang}){const{M,aller}=J,e=M.e;let rates=0;
  for(let ok=false,av=-1;!ok;){av=tirer(D.cas,av);const[c,r]=D.cas[av],V={c:fr(c),r},h=M.heros;
    const S=cote({titre:D.titre});S.texte(D.texte,V);S.indices(D.indices,V);await S.bouton(D.partir);S.fermer();
    const cible={x:rang.x0,y:rang.y},compte=UI.etiquette('',()=>[h.x,h.y,2.6],'compteur7'),dist=()=>Math.max(0,Math.round(h.x-mat[0]));
    const suivre=()=>{const i=Math.max(0,Math.min(rang.n-1,Math.round((h.x-rang.x0)/rang.pas)));cible.x=rang.x0+i*rang.pas;compte.e.innerHTML=`<b>${dist()}</b> ${D.compteur}`};e.maj_.push(suivre);
    if(window.jeu)window.jeu.epreuve=()=>({genre:'arpent',va:j=>{h.route=null;h.poser(mat[0]+(j?r:r-6),rang.y-.9);h.px=h.x;h.py=h.y}});
    await aller({a:cible,r:1.9,z:.5,texte:D.agir,discret:true},UI.remplir(D.objectif,V));
    e.maj_.splice(e.maj_.indexOf(suivre),1);compte.retirer();if(window.jeu)window.jeu.epreuve=null;
    const d=Math.round(cible.x-mat[0]);ok=d==r;Sons.bruit(ok?'juste':'rate',.55);h.vers(cible.x,cible.y);h.une?.('Interact');
    if(!ok){rates++;await UI.scene([['',UI.remplir(Math.abs(d-c)<2?D.meme:d<r?D.court:D.long,{d,dc:fr(d/4)})],['celeste20:calme',D.leurre]])}
    else await UI.scene([['',UI.remplir(D.bravo,V)]])}
  return rates}
