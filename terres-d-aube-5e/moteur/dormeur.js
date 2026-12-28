// La règle du dormeur : on lui chuchote un nombre, il en ronfle un autre. Rien à chercher de tête : le carnet garde tout, dans l'ordre ;
// on compose la règle avec deux boutons, on l'essaie sur le carnet, on dit d'avance ce qu'il répondra, puis on reconnaît la règle écrite avec x. contenu/chapitre4.json, « dormeurs ».
import {el,UI,typo,melanger,ico} from './interface.js';import {Sons} from './sons.js';import {cote,pave,P,pose} from './cote.js';import {Ecran} from './ecran.js';
const X='<i class="lx">x</i>',ecrit=t=>t.replace(/x/g,'#').replace(/-/g,'−').replace(/#/g,X);
// Trois familles, une difficulté de plus à chaque fois. o : l'ordre des opérations (f = fois, p = plus) ; v : leurs nombres.
export const FAM={
  une:()=>{const f=Math.random()<.5,a=f?P(2,5):P(3,9);return{o:[f?'f':'p'],v:[a],change:true,ok:f?`${a}x`:`x + ${a}`,non:f?[`x + ${a}`,`${a}x + 1`]:[`${a}x`,`${a}x + 1`]}},
  deux:()=>{const a=P(2,4),b=[1,2,3,4,5].filter(b=>b!=a)[P(0,3)];return{o:['f','p'],v:[a,b],ok:`${a}x + ${b}`,non:[`${b}x + ${a}`,`${a}(x + ${b})`]}},
  par:()=>{const b=P(1,4),k=P(2,4);return{o:['p','f'],v:[b,k],ok:`${k}(x + ${b})`,non:[`${k}x + ${b}`,`x + ${k*b}`]}}};
export const applique=(o,v,n)=>o.reduce((s,q,i)=>q=='f'?s*v[i]:s+v[i],n);
export const vaut=(t,n)=>Function('x','return '+t.replace(/(\d)\s*([x(])/g,'$1*$2'))(n);
export async function dormeur(M,D,{acteur,famille,texte,eveiller}){const S=cote({titre:D.titre}),a=acteur,R=FAM[famille](),T=D.familles[famille],f=n=>applique(R.o,R.v,n),essai=o=>{if(window.jeu)window.jeu.epreuve=()=>o};let rates=0;M.cadrer({x:a.x,y:a.y+.9,m:Ecran.telephone?5.6:6.4,dx:-.2});
  const bulle=UI.etiquette('<b></b>',()=>[a.x,a.y,1.75],'ronfle4');bulle.voir=false;const ronfle=async v=>{bulle.voir=false;await pose(350);bulle.e.innerHTML=`<b>${v}</b>`;bulle.voir=true;Sons.bruit('chat',.18,.45);a.souffle=1};
  // --- le carnet : un nombre par colonne, dans l'ordre ---
  const N=D.nombres,su=new Map(),tab=el(`<table class="tab4 carnet_d4"><tr><th>${D.chuchote}</th>${N.map(n=>`<td><button data-n="${n}">${n}</button></td>`).join('')}</tr><tr><th>${D.ronfle}</th>${N.map(()=>'<td></td>').join('')}</tr></table>`),bout=[...tab.querySelectorAll('button')],rep=[...tab.querySelectorAll('tr:last-child td')];S.ici.append(tab);
  const ecrire=()=>N.forEach((n,i)=>{rep[i].textContent=su.has(n)?su.get(n):'';bout[i].disabled=su.has(n);bout[i].parentNode.classList.toggle('su',su.has(n))});ecrire();S.texte(texte);
  // --- 1. chuchoter et 2. composer la règle ; on peut encore chuchoter pendant qu'on cherche ---
  let occupe=false,cherche=false;const chercher=el(`<button class="gros">${D.chercher}</button>`);
  const dire=async n=>{if(occupe||su.has(n))return;occupe=true;Sons.bruit('clic',.3);su.set(n,f(n));bout[N.indexOf(n)].disabled=true;await ronfle(f(n));ecrire();occupe=false;if(!cherche)S.texte(D.suite[Math.min(su.size,D.suite.length)-1],{n,v:f(n)});if(su.size>=D.assez&&!cherche)S.q('.rangee').prepend(chercher)};bout.forEach(b=>b.onclick=()=>dire(+b.dataset.n));
  essai({genre:'chuchote',su,N,dire,sait:()=>chercher.click(),resoudre:async()=>{for(const n of N.slice(0,D.assez)){await dire(n)}chercher.click()}});
  await new Promise(r=>chercher.onclick=()=>{Sons.bruit('clic',.4);r()});chercher.remove();cherche=true;bulle.voir=false;
  const o=R.change?['f']:[...R.o],v=o.map(()=>null),g=el(`<div class="regle_d4"><span>${D.mots.prend}</span>${o.map((_,i)=>`<div class="op4" data-i="${i}">${i?`<em>${D.mots.puis}</em>`:''}<button class="mot4"></button><span class="pas4"><button class="simple" data-s="-1" aria-label="Moins">${ico('minus')}</button><output></output><button class="simple" data-s="1" aria-label="Plus">${ico('plus')}</button></span></div>`).join('')}</div>`),L=[...g.querySelectorAll('.op4')];S.ici.append(g);
  const dit3=el(`<tr hidden><th>${D.regle}</th>${N.map(()=>'<td></td>').join('')}</tr>`),mien=[...dit3.querySelectorAll('td')];rep[0].closest('tbody').append(dit3);
  const maj=()=>{L.forEach((e,i)=>{const m=e.querySelector('.mot4');m.innerHTML=R.change?`<i class="${o[i]=='f'?'la':''}">${D.mots.fois}</i><i class="${o[i]=='p'?'la':''}">${D.mots.plus}</i>`:D.mots[o[i]=='f'?'fois':'plus'];e.classList.toggle('deux_c4',!!R.change);e.querySelector('output').textContent=v[i]??'?'});rep.forEach(c=>c.className='');dit3.hidden=true;S.q('.go').disabled=v.some(x=>x==null)};
  L.forEach((e,i)=>{const m=e.querySelector('.mot4');if(R.change)m.onclick=()=>{o[i]=o[i]=='f'?'p':'f';Sons.bruit('clic',.3,1.2);maj()};else m.disabled=true;e.querySelectorAll('.pas4 button').forEach(b=>b.onclick=()=>{v[i]=v[i]==null?1:Math.max(1,Math.min(12,v[i]+ +b.dataset.s));Sons.bruit('clic',.25,1.2);maj()})});
  S.texte(T.texte);const Z={z:f(0),k:R.v[1]};S.indices(T.indices,Z);
  let garde=false;for(;;){const p=S.attente(D.essayer);if(garde){garde=false;S.q('.go').disabled=false}else maj();g.classList.remove('fige');essai({genre:'regle_d',R,resoudre:()=>{R.o.forEach((q,i)=>{o[i]=q;v[i]=R.v[i]});maj();S.q('.go').click()},rater:()=>{o.forEach((q,i)=>v[i]=R.v[i]+1);maj();S.q('.go').click()}});await p;g.classList.add('fige');mien.forEach(c=>{c.textContent='';c.className=''});dit3.hidden=false;let bons=0;
    for(const n of[...su.keys()].sort((a,b)=>a-b)){const q=applique(o,v,n),ok=q==f(n),c=mien[N.indexOf(n)];c.className=ok?'oui':'non';c.textContent=q;Sons.bruit(ok?'eclat':'coup',.3,ok?1.2:.8);if(ok)bons++;await pose(380)}
    if(bons==su.size)break;rates++;Sons.bruit('rate',.5);S.texte(o[0]!=R.o[0]?D.rate_operation:bons?D.presque:D.rate_regle);await pose(700);garde=true;S.go(D.essayer)}
  S.indices([]);Sons.bruit('juste',.55);S.texte(D.trouve);await S.bouton('Continuer');bout.forEach(b=>b.disabled=true);dit3.remove();{const r=el(`<div class="su_d4">${D.regle} : ${R.o.map((q,i)=>`<b>${D.mots[q=='f'?'fois':'plus']} ${R.v[i]}</b>`).join(` ${D.mots.puis} `)}</div>`);g.replaceWith(r)}
  // --- 3. le dire en même temps que lui ---
  const calcul=n=>R.o[0]=='p'&&R.o[1]?`(${n} + ${R.v[0]}) × ${R.v[1]}`:R.o.reduce((s,q,i)=>s+(q=='f'?' × ':' + ')+R.v[i],''+n),dit=[D.mots.prend.toLowerCase(),...R.o.map((q,i)=>D.mots[q=='f'?'fois':'plus']+' '+R.v[i])].join(', ');
  for(const n of[10,20,100,10,20,100]){const bon=f(n),q=pave({max:3});bulle.voir=false;S.texte(D.prevoir,{n});S.indices(D.i_prevoir,{dit});S.ici.append(q.e);q.change=x=>S.q('.go').disabled=x==null;essai({genre:'pave',v:q,r:bon,resoudre:()=>{q.poser(bon);S.q('.go').click()},rater:()=>{q.poser(bon+1);S.q('.go').click()}});const p=S.attente('Vérifier');S.q('.go').disabled=true;await p;const r=q.v;q.e.remove();S.indices([]);await ronfle(bon);
    if(r==bon){Sons.bruit('juste',.5);S.texte(D.bien,{bon});await S.bouton('Continuer');break}rates++;Sons.bruit('rate',.5);S.texte(D.rate,{n,r,bon,calcul:calcul(n)});await S.bouton('Encore')}
  bulle.voir=false;
  // --- 4. la même règle, écrite avec x ---
  const C=melanger([{t:R.ok,ok:1},...R.non.map(t=>({t}))]),z=el('<div class="ecrits4 trois_e4"></div>');S.ici.append(z);S.texte(T.ecrire);S.indices(D.indices_ecrits);
  await new Promise(r=>{for(const c of C){c.e=el(`<button class="ecrit4">${ecrit(c.t)}</button>`);c.e.onclick=()=>{if(c.ok){Sons.bruit('juste',.55);c.e.classList.add('oui');return r()}rates++;Sons.bruit('rate',.5);c.e.classList.add('non');c.e.disabled=true;const ex=[1,2,3,0,4].find(n=>vaut(c.t,n)>=0&&vaut(c.t,n)!=f(n));S.texte(D.faux,{ex,v:f(ex),f:vaut(c.t,ex)})};z.append(c.e)}essai({genre:'ecrits',C,resoudre:()=>C.find(c=>c.ok).e.click(),rater:()=>C.find(c=>!c.ok).e.click()})});
  z.querySelectorAll('button').forEach(b=>b.disabled=true);S.indices([]);S.texte(D.reveil);bulle.retirer();await eveiller?.();await S.bouton('Continuer');S.fermer();return rates}
