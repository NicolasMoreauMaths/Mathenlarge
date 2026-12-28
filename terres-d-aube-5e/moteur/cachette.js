// La pierre qui tiendra soixante ans : la même cheminée, vue des deux époques. D'abord les pierres qui bougent (leur numéro s'écrit 5x + 2),
// puis, parmi elles, on barre celles qui ne conviennent pas : trop hautes, brûlantes, ou tombées chez Naël. contenu/chapitre4.json, « cachette ».
import {el,UI,typo} from './interface.js';import {Sons} from './sons.js';import {cote,pose} from './cote.js';
export async function cachette(D){const S=cote({titre:D.titre,classe:'mur_4',seul:true}),z=S.q('.cote4'),[L,H]=D.grille,N=L*H;let rates=0;
  const w=el(`<div class="mur4"><img class="c" src="images/objets/mur_celeste.webp" alt=""><img class="n" src="images/objets/mur_nael.webp" alt=""><div class="pierres4" style="grid-template-columns:repeat(${L},1fr)">${Array.from({length:N},(_,i)=>`<button data-i="${i+1}" aria-label="Pierre ${i+1}"><b>${i+1}</b></button>`).join('')}</div></div>`),b=[...w.querySelectorAll('.pierres4 button')];z.prepend(w);w.dataset.q='celeste';
  D.chaudes.forEach(n=>b[n-1].classList.add('chaud4'));const libre=n=>n%D.pas==D.reste,LIB=b.map((_,i)=>i+1).filter(libre),lx=n=>(n-D.reste)/D.pas;
  S.texte(D.but);await S.bouton(D.commencer);
  // --- 1. les pierres qui bougent : 5x + 2, pour x = 0, 1, 2… ---
  {const lignes=el('<ul class="val4"></ul>'),compte=el('<small class="reste4"></small>'),su=new Set();S.ici.append(lignes,compte);S.texte(D.texte_bouge);S.indices(D.indices);
    const voir=()=>{lignes.innerHTML=LIB.map((n,x)=>`<li class="${su.has(n)?'su':''}"><span>${UI.remplir(D.valeur,{x})}</span><b>${su.has(n)?n:'?'}</b></li>`).join('');compte.innerHTML=typo(UI.remplir(D.compte,{k:su.size,t:LIB.length}))};voir();
    if(window.jeu)window.jeu.epreuve=()=>({genre:'bouge',b,su,resoudre:()=>LIB.forEach(n=>b[n-1].click()),rater:()=>b[9].click()});
    await new Promise(fin=>b.forEach((x,i)=>x.onclick=()=>{const n=i+1;if(su.has(n))return;if(!libre(n)){rates++;Sons.bruit('rate',.4);x.classList.remove('non');void x.offsetWidth;x.classList.add('non');return S.texte(D[n%D.pas?'scellee':'multiple'],{n,q:n/D.pas})}
      su.add(n);x.classList.add('bouge4');Sons.bruit('pas',.5,.6);S.texte(D.bouge,{n,x:lx(n)});voir();if(su.size==LIB.length)fin()}));
    Sons.bruit('juste',.55);S.indices([]);S.texte(D.toutes,{t:LIB.length});await S.bouton('Continuer');lignes.remove();compte.remove()}
  // --- 2. laquelle choisir : on barre, d'une époque à l'autre ---
  S.titre(D.titre2);const croix=new Set(),bas=el(`<div class="deux4"><button class="simple" data-q="celeste">${D.vue_celeste}</button><button class="simple" data-q="nael">${D.vue_nael}</button></div>`),cond=el(`<ol class="cond4">${D.conditions.map(c=>`<li>${typo(c)}</li>`).join('')}</ol>`),reste=el('<small class="reste4"></small>');S.ici.append(cond,bas,reste);w.classList.add('tri4');S.texte(D.texte_tri);S.indices(D.indices_tri);
  const voir=q=>{w.dataset.q=q;bas.querySelectorAll('button').forEach(x=>x.classList.toggle('la',x.dataset.q==q))};bas.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(x.dataset.q!=w.dataset.q)Sons.bruit('epoque',.4);voir(x.dataset.q)});voir('celeste');
  const reste_=()=>LIB.filter(n=>!croix.has(n)),dire=()=>{const R=reste_();b.forEach((x,i)=>{const n=i+1;x.classList.toggle('barre4',croix.has(n));x.classList.toggle('prise',R.length==1&&R[0]==n)});reste.innerHTML=typo(R.length?UI.remplir(D.restent,{k:R.length}):D.rien);S.q('.go').disabled=R.length!=1};
  const refus=n=>D.hautes.includes(n)?'haute':D.chaudes.includes(n)?'chaude':D.tombees.includes(n)?'tombee':'';
  b.forEach((x,i)=>{const n=i+1;x.disabled=!libre(n);x.onclick=()=>{if(croix.has(n))croix.delete(n);else croix.add(n);Sons.bruit('clic',.3,croix.has(n)?.9:1.2);dire()}});
  for(;;){const p=S.attente(D.poser);dire();if(window.jeu)window.jeu.epreuve=()=>({genre:'cachette',voir,b,croix,sol:LIB.filter(n=>!refus(n)),resoudre:()=>{for(const n of LIB)if(!!refus(n)!=croix.has(n))b[n-1].click();S.q('.go').click()},rater:()=>{for(const n of LIB)if((n!=LIB[3])!=croix.has(n))b[n-1].click();S.q('.go').click()}});
    await p;const n=reste_()[0],m=refus(n);if(!m){S.indices([]);reste.remove();bas.remove();cond.remove();voir('celeste');Sons.bruit('juste',.6);b[n-1].classList.remove('prise');b[n-1].classList.add('oui');S.texte(D.bravo,{n});await S.bouton('Continuer');break}
    rates++;Sons.bruit('rate',.5);if(m=='tombee')voir('nael');b[n-1].classList.add('non');S.texte(D[m],{n});await pose(700);b[n-1].classList.remove('non');croix.add(n);S.go(D.poser);dire()}
  S.fermer();return rates}
