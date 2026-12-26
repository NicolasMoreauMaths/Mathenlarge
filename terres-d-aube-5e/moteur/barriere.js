// Le garde-neige d'Ivalu : on ajoute des panneaux, on compte les planches, on trouve la règle avec la lettre n, puis on s'en sert dans les deux sens. contenu/chapitre4.json, « barriere ».
import {el,UI,attendre,typo} from './interface.js';import {Sons} from './sons.js';import {cote,pave,tuiles,P,pose} from './cote.js';import {Ecran} from './ecran.js';
const G={simple:{m:1,t:2},haute:{m:2,t:3}};
export async function barriere(M,D){const e=M.e,[x0,y0]=D.ou,p=D.pas,S=cote({titre:D.titre});let g=G.simple,L=[],n=0,rates=0;const compte=(k,q=g)=>(q.m+q.t)*k+q.m;
  M.cadrer({x:x0+p*3.1,y:y0+.5,l:Ecran.telephone?16.6:18.4,dx:-.17});
  const et=UI.etiquette('<b></b>',()=>[x0+n*p/2,y0,g.m*.95+1.1],'compte4');et.voir=false;const dire=t=>{et.voir=!!t;et.e.innerHTML=t?`<b>${typo(t)}</b>`:''};
  const tombe=(o,x,y,ms)=>new Promise(r=>{o.m.visible=true;const t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/ms),q=1-k*k;o.poser(x,y+q*2.6);if(k<1&&!o.m.destroyed)requestAnimationFrame(f);else{Sons.bruit('objet',.22,.8+Math.random()*.3);r()}};f()});
  const piece=async(f,x,z,haut,l)=>{const o=await e.objet(`images/objets/${f}.webp`,x,y0,haut,{pied:.97,visible:false});o.m.zIndex+=f=='traverse'?1:2;L.push({o,n});await tombe(o,x,y0+z,window.jeu?.presse?20:190)};
  const montant=async i=>{for(let k=0;k<g.m;k++)await piece('piquet',x0+i*p,k*.92,1.02)};
  const ajouter=async()=>{if(!n)await montant(0);n++;const c=x0+(n-.5)*p;for(let k=0;k<g.t;k++)await piece('traverse',c,g.t==2?[.22,.62][k]:[.28,.92,1.55][k],.2);await montant(n)};
  const raser=()=>{for(const q of L){const i=e.choses.indexOf(q.o);if(i>=0)e.choses.splice(i,1);q.o.m.destroy()}L=[];n=0;et.voir=false};
  // --- le carnet : une colonne par barrière déjà construite ---
  const tab=el('<table class="tab4"><tr><th></th></tr><tr><th></th></tr></table>');const lignes=tab.querySelectorAll('tr');lignes[0].firstElementChild.textContent=D.panneaux;lignes[1].firstElementChild.textContent=D.planches;const cols=[];const noter=(k,v)=>{const a=el('<b></b>'),c=[document.createElement('td'),document.createElement('td')];c[0].textContent=k;c[1].textContent=v;lignes[0].append(c[0]);lignes[1].append(c[1]);cols.push({k,v,c})};const effacer=()=>{for(const q of cols)q.c.forEach(c=>c.remove());cols.length=0};
  const demander=async(max=3,u='')=>{const v=pave({max,unite:u});S.ici.append(v.e);window.jeu&&(window.jeu.epreuve=()=>({genre:'pave',v,r:attendu}));S.go(D.verifier);S.q('.go').disabled=true;v.change=x=>S.q('.go').disabled=x==null;await new Promise(r=>S.go(D.verifier,r));S.go(null);const r=v.v;v.e.remove();return r};let attendu=0;
  // --- 1. observer --- on ajoute, on compte, on devine la suivante
  const E=D.etapes;S.ici.append(tab);S.texte(E[0].texte);await S.bouton(D.premier);await ajouter();dire(compte(1)+' planches');noter(1,compte(1));S.texte(E[0].un);await S.bouton(D.ajoute);await ajouter();dire(compte(2)+' planches');noter(2,compte(2));S.texte(E[0].deux);await S.bouton(D.ajoute);await ajouter();dire(compte(3)+' planches');noter(3,compte(3));S.indices(E[0].indices);
  for(let k=4,ok=false;!ok;k+=2){attendu=compte(k);S.texte(E[0].devine,{k});const v=await demander(2);while(n<k)await ajouter();dire(compte(k)+' planches');if(!cols.some(c=>c.k==k))noter(k,compte(k));ok=v==attendu;Sons.bruit(ok?'juste':'rate',.5);if(!ok)rates++;S.texte(ok?E[0].bravo:E[0].rate,{k,v,r:attendu});await S.bouton(ok?'Continuer':'Encore');if(!ok&&k>=6){raser();effacer();for(let i=1;i<=3;i++){await ajouter();noter(i,compte(i))}dire(compte(3)+' planches');k=2}}
  // --- 2. la règle : a × n + b ---
  const regle=async T=>{const f=el(`<div class="regle4"><span class="fente4"></span> × <i>n</i> + <span class="fente4"></span></div>`),F=[...f.querySelectorAll('.fente4')],t=tuiles(T.tuiles.map(v=>({v,t:''+v})),F,v=>S.q('.go').disabled=v.some(x=>!x));S.ici.append(f,t.e);S.indices(T.indices);S.texte(T.texte);window.jeu&&(window.jeu.epreuve=()=>({genre:'regle',t,r:[g.m+g.t,g.m]}));
    for(;;){S.q('.go').hidden=false;S.go(D.essayer);S.q('.go').disabled=t.vals.some(x=>!x);await new Promise(r=>S.go(D.essayer,r));S.go(null);t.bloquer(true);const[a,b]=t.vals.map(x=>x.v);let ok=true;for(const c of cols){const v=a*c.k+b,j=v==c.v;c.c[1].dataset.dit=v;c.c[1].className=j?'oui':'non';Sons.bruit(j?'eclat':'coup',.3,j?1.2:.8);S.texte(T.test,{a,b,k:c.k,pn:c.k>1?'panneaux':'panneau',v,r:c.v});await pose(750);if(!j)ok=false}
      if(ok){Sons.bruit('juste',.6);S.texte(T.bravo);await S.bouton('Continuer');cols.forEach(c=>c.c[1].className='');f.classList.add('trouvee');t.e.remove();return f}rates++;Sons.bruit('rate',.5);S.texte(cols.filter(c=>c.c[1].className=='oui').length?T.presque:T.rate,{a,b});await pose(900);cols.forEach(c=>c.c[1].className='');t.bloquer(false)}};
  let f=await regle(E[1]);
  // --- 3. s'en servir, dans un sens puis dans l'autre ---
  const servir=async(T,sens)=>{for(let avant=0;;){let k;do k=P(...T.entre);while(k==avant);avant=k;const N=compte(k);attendu=sens?k:N;S.indices(T.indices,{k,N,a:g.m+g.t,b:g.m,sans:N-g.m});S.texte(T.texte,{k,N});const v=await demander(3);const ok=v==attendu;Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;S.texte(ok?T.bravo:T.rate,{k,N,v,a:g.m+g.t,b:g.m,sans:N-g.m,essai:sens?compte(v):v});await S.bouton(ok?'Continuer':'Encore');if(ok)return}};
  await servir(E[2],0);await servir(E[3],1);
  // --- 4. la barrière haute : la règle d'abord, sans compter une par une ---
  f.remove();raser();effacer();g=G.haute;S.titre(D.titre2);S.indices([]);S.texte(E[4].avant);await S.bouton(D.montrer);for(let i=1;i<=3;i++){await ajouter();dire(compte(i)+' planches');noter(i,compte(i));await pose(500)}
  f=await regle(E[4]);await servir(E[5],1);
  while(n<7)await ajouter();dire('');S.fermer();et.retirer();return rates}
