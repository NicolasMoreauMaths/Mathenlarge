// « La carte de Céleste » : du quai au papier. 1 cm pour 4 m : on pose les croix sur la règle, puis on écrit l'échelle. contenu/chapitre7.json, « carte ».
import {el,melanger} from './interface.js';import {Sons} from './sons.js';import {cote,pose} from './cote.js';import {glissiere,crans,tirer,fr} from './mesure.js';
export async function echelle(D){const S=cote({titre:D.titre,classe:'echelle7',seul:true});let rates=0;
  const F=el(`<div class="feuille7"><img src="images/objets/plan7.webp" alt="Une feuille quadrillée"><div class="dessus7"></div></div>`);S.z.querySelector('.cote4').prepend(F);const Z=F.querySelector('.dessus7');
  for(const m of D.manches)for(let ok=false,av=-1;!ok;){av=tirer(m.cas,av);const K=m.cas[av];S.ici.innerHTML='';Z.innerHTML='';let V,quoi,n;
    if(m.genre=='echelle'){const s=K,sc=s*100;V={s,sc};Z.innerHTML=`<p class="mot7">${D.pour.replace("{s}",s)}</p><div class="regle7 court"><img src="images/objets/regle_plan.webp" alt="Une règle graduée en centimètres"><i style="left:${(.0413+.9174*.1)*100}%"></i></div><p class="coin7">1/<b>?</b></p>`;
      const B=el('<div class="choix7"></div>'),L=melanger([s,s*10,sc,s*1000]);let pris=null;for(const v of L){const b=el(`<button class="simple">1/${v}</button>`);b.onclick=()=>{pris=v;[...B.children].forEach(x=>x.classList.toggle('pris7',x===b));Z.querySelector('.coin7 b').textContent=v;Sons.bruit('clic',.3);S.q('.go').disabled=false};B.append(b)}S.ici.append(B);S.texte(m.texte,V);S.indices(m.indices,V);
      if(window.jeu)window.jeu.epreuve=()=>({genre:'echelle',donner:j=>[...B.children][L.indexOf(j?sc:s*10)].click()});
      const p=S.attente(D.valider);S.q('.go').disabled=true;await p;[...B.children].forEach(b=>b.disabled=true);ok=pris==sc;quoi=ok?'bravo':pris==s?'un':pris==s*10?'dix':'mille'}
    else{const[r,c]=K,b=r-2;V={r,c:fr(c),b,bc:b/4};Z.innerHTML=`<table class="prop7"><tr><th>${D.quai}</th><td>4</td><td>8</td><td class="la">${r}</td></tr><tr><th>${D.papier}</th><td>1</td><td>2</td><td class="la lu">0</td></tr></table><div class="regle7"><span>${D.mat}</span><img src="images/objets/regle_plan.webp" alt="Une règle graduée en centimètres"><i></i></div>`;
      const lu=Z.querySelector('.lu'),g=glissiere(Z.querySelector('.regle7'),{min:0,max:10,pas:.5,g:.0413,d:.9587,change:v=>lu.textContent=fr(v)});S.ici.append(crans(g));S.texte(m.texte,V);S.indices(m.indices,V);
      if(window.jeu)window.jeu.epreuve=()=>({genre:'croix',donner:j=>g.mettre(j?c:c==6?7:6)});
      await S.attente(D.valider);g.bloquer(true);n=g.v;ok=n==c;quoi=ok?'bravo':'rate';Object.assign(V,{n:fr(n),v:fr(n*4)})}
    Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;Z.classList.add(ok?'oui7':'non7');S.texte(m[quoi],V);await S.bouton(ok?'Continuer':D.refaire);Z.classList.remove('oui7','non7')}
  S.fermer();return rates}
