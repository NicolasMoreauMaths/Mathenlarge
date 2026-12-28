// « Lire la carte » : soixante ans plus tard, sur le quai sec. On relit la carte de Céleste : 1 cm pour combien de mètres ? puis 2 cm, puis la croix. Alors seulement on marche depuis le mât,
// et on soulève la bonne plaque. contenu/chapitre7.json, « arpent ».
import {el,UI} from './interface.js';import {Sons} from './sons.js';import {cote,pave} from './cote.js';import {tirer,fr} from './mesure.js';
export async function arpent(J,D,{mat,rang}){const{M,aller}=J,e=M.e,[c,r]=D.cas[tirer(D.cas,-1)],V={c:fr(c),r},h=M.heros;let rates=0;
  // --- 1. la carte ---
  const S=cote({titre:D.titre,classe:'echelle7',seul:true}),F=el(`<div class="feuille7"><img src="images/objets/plan7.webp" alt="La carte de Céleste"><div class="dessus7"><p class="mot7">${D.echelle}</p><table class="prop7"><tr><th>${D.carte}</th><td>1 cm</td><td>2 cm</td><td>${V.c} cm</td></tr><tr><th>${D.vrai}</th><td>?</td><td>?</td><td>?</td></tr></table><div class="regle7"><span>${D.mat} ▾</span><img src="images/objets/regle_plan.webp" alt="Une règle graduée en centimètres"><i style="left:${(.0413+.9174*c/10)*100}%"></i></div></div></div>`);S.z.querySelector('.cote4').prepend(F);const T=[...F.querySelector('table').rows[1].cells].slice(1);
  for(const[k,[bon,faux]]of[[4,400],[8,6],[r,c+4]].entries()){const E=D.questions[k];T[k].className='la';for(;;){S.texte(E.texte,V);S.indices(E.indices,V);const p=pave({max:3,unite:'m'});S.ici.append(p.e);p.change=v=>S.q('.go').disabled=!v;const at=S.attente(D.verifier);S.q('.go').disabled=true;if(window.jeu)window.jeu.epreuve=()=>({genre:'pave',resoudre:()=>{p.poser(bon);S.q('.go').click()},rater:()=>{p.poser(Math.round(faux));S.q('.go').click()}});await at;p.e.remove();S.indices([]);const x=p.v,ok=x==bon;Sons.bruit(ok?'juste':'rate',.5);if(ok)break;rates++;S.texte(E[x==faux?'piege':'rate']||E.rate,{...V,x});await S.bouton(D.refaire)}T[k].className='';T[k].textContent=bon+' m'}
  S.texte(D.trouve,V);await S.bouton(D.partir);S.fermer();
  // --- 2. le quai : le compteur part du mât ---
  for(let ok=false;!ok;){const cible={x:rang.x0,y:rang.y},compte=UI.etiquette('',()=>[h.x,h.y,2.6],'compteur7'),dist=()=>Math.max(0,Math.round(h.x-mat[0]));
    const suivre=()=>{const i=Math.max(0,Math.min(rang.n-1,Math.round((h.x-rang.x0)/rang.pas)));cible.x=rang.x0+i*rang.pas;const d=dist();compte.e.innerHTML=`<b>${d}</b> ${D.compteur}${d<3?` <b>${D.sens} →</b>`:''}`};e.maj_.push(suivre);
    if(window.jeu)window.jeu.epreuve=()=>({genre:'arpent',va:j=>{h.route=null;h.poser(mat[0]+(j?r:r-6),rang.y-.9);h.px=h.x;h.py=h.y},resoudre(){this.va(1);setTimeout(()=>document.querySelector('#action').click(),400)}});
    await aller({a:cible,r:1.9,z:.5,texte:D.agir,discret:true},UI.remplir(D.objectif,V));
    e.maj_.splice(e.maj_.indexOf(suivre),1);compte.retirer();if(window.jeu)window.jeu.epreuve=null;
    const d=Math.round(cible.x-mat[0]);ok=d==r;Sons.bruit(ok?'juste':'rate',.55);h.vers(cible.x,cible.y);h.une?.('Interact');if(!ok)rates++;
    await UI.scene([['',UI.remplir(ok?D.bravo:d<r?D.court:D.long,{...V,d})]])}
  return rates}
