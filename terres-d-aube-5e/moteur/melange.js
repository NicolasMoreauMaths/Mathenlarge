// Le mélange de lumière : une louche à la fois, et chaque louche se voit dans la colonne. D'abord la recette d'une lampe, puis de deux, de trois ;
// ensuite seulement on écrit « 2 : 3 », on retrouve la froide à partir de la chaude, et l'on partage un nombre de centilitres en parts égales. contenu/chapitre5.json, « melange ».
import {el,UI,attendre,typo,ico} from './interface.js';import {Sons} from './sons.js';import {cote,pave,P,pose} from './cote.js';import {verre,jet,animer,TEINTES} from './liquide.js';import {Ecran} from './ecran.js';
const NOMS=['chaude','froide'];
export async function melange(M,D,mes,{firmin}={}){const e=M.e,S=cote({titre:D.titre}),[mx,my]=D.mix,vite=()=>window.jeu?.presse;let q=[0,0],mele=null,cap=10,part=0,rates=0,occupe=false;
  M.cadrer({x:mx+.4,y:my+1.1,l:Ecran.telephone?10.6:11.4,dx:-.17});
  const mix=await verre(e,'colonne',mx,my,mes,{taille:1.3,vitre:.4}),src=[];for(let i=0;i<2;i++){const c=await verre(e,'colonne',...D.sources[i],mes,{taille:.95,vitre:.4});c.couches=[{v:.92,c:TEINTES[NOMS[i]]}];c.dessiner();src.push(c)}
  // part : ce que contient une louche, en centilitres (0 : on compte les louches)
  const mot=n=>part?`${n*part} <small>cl</small>`:`${n} <small>${n>1?D.louches:D.louche}</small>`;
  const et=src.map((c,i)=>UI.etiquette(`<b>${D.noms[i]}</b>`,()=>[c.x,c.y,c.niveau(1)+.45],'nom5')),val=[0,1].map(i=>{const t=UI.etiquette('<b></b>',()=>[mx+1.15,my,val[i].z],'cl5 '+NOMS[i]);t.z=0;t.voir=false;return t});
  // une couche par louche, un ton sur deux : on peut les compter
  const dessiner=(r=q)=>{const L=[];if(mele)L.push({v:(r[0]+r[1])/cap,c:mele});else r.forEach((n,i)=>{for(let k=0;k<n-1e-6;k++)L.push({v:Math.min(1,n-k)/cap,c:TEINTES[NOMS[i]].map(x=>x*(k%2?.74:1.06))})});while(L.length<mix.couches.length)L.push({v:0,c:TEINTES.aube});mix.couches=L;mix.dessiner();let bas=0;r.forEach((n,i)=>{val[i].voir=n>.5&&!mele;val[i].z=mix.niveau((bas+n/2)/cap)-.12;val[i].e.innerHTML=`<b>${mot(Math.round(n))}</b>`;bas+=n})};
  const jets=[];for(let i=0;i<2;i++){const c=src[i],j=await jet(e,[c.x,c.y,c.niveau(.9),1.1],[mx,my,mix.niveau(.3)],TEINTES[NOMS[i]]);j.on(false);jets.push(j)}
  const verser=async(i,n=1)=>{for(let k=0;k<n;k++){if(q[0]+q[1]>=cap)return;const a=q[i];jets[i].on(true);Sons.bruit('eau',.25,1.1+.03*a);await animer(300,f=>{const r=[...q];r[i]=a+f;dessiner(r)});q[i]=a+1;jets[i].on(false);dessiner()}};
  const oter=async i=>{if(!q[i])return;const a=q[i];Sons.bruit('eau',.18,.8);await animer(200,f=>{const r=[...q];r[i]=a-f;dessiner(r)});q[i]=a-1;dessiner()};
  const vider=async()=>{if(mele){q=[0,0]}else{const a=[...q];if(a[0]+a[1]){Sons.bruit('eau',.2,.8);await animer(260,f=>dessiner(a.map(v=>v*(1-f))))}q=[0,0]}mele=null;dessiner()};
  // la couleur obtenue : l'aube si les parts sont justes, sinon trop chaude ou trop froide
  const juste=R=>q[0]>0&&q[0]*R[1]==q[1]*R[0];
  const meler=async R=>{const ok=juste(R),chaud=q[0]*R[1]>q[1]*R[0];let c=TEINTES.aube;if(!ok)c=c.map((v,k)=>v*.35+TEINTES[NOMS[chaud?0:1]][k]*.65);Sons.bruit('eau',.3,.7);await animer(420,()=>{});mele=c;dessiner();Sons.bruit(ok?'juste':'rate',.55);return ok};
  const son=ok=>{if(!ok)rates++;firmin?.une(ok?'Cheer':'Interact')};
  const recette=(R,ecrit)=>el(`<div class="recette_l5"><small>${typo(ecrit?D.recette_ratio:D.recette)}</small>${R.map((r,i)=>`<span><b>${r}</b><img src="images/objets/part_${NOMS[i]}.webp" alt="${D.noms[i]}"></span>`).join(ecrit?'<i>:</i>':'<i>+</i>')}</div>`);
  // un bouton par lumière : − enlève une louche, + en verse une. fixe : celle que Firmin a déjà versée
  const robinets=(fixe=-1)=>{const z=el(`<div class="robinets5">${NOMS.map((n,i)=>`<div class="${i==fixe?'fixe5':''}"><img src="images/objets/part_${n}.webp" alt=""><b>${D.noms[i]}</b><button class="simple" data-i="${i}" data-s="-1" aria-label="Enlever">${ico('minus')}</button><output></output><button class="simple" data-i="${i}" data-s="1" aria-label="Verser">${ico('plus')}</button></div>`).join('')}</div>`),o=z.querySelectorAll('output'),maj=()=>{o.forEach((x,i)=>x.innerHTML=mot(q[i]));S.q('.go').disabled=!q[0]||!q[1]};
    z.querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(occupe||z.classList.contains('fige'))return;occupe=true;await(+b.dataset.s>0?verser(+b.dataset.i):oter(+b.dataset.i));occupe=false;maj()});z.maj=maj;return z};
  const essai=o=>{if(window.jeu)window.jeu.epreuve=()=>o},mettre=(z,a,b)=>{q=[a,b];dessiner();z.maj();S.q('.go').click()};
  const nombre=async(bon,unite)=>{const v=pave({max:3,unite});S.ici.append(v.e);v.change=x=>S.q('.go').disabled=x==null;essai({genre:'pave',v,r:bon,resoudre:()=>{v.poser(bon);S.q('.go').click()},rater:()=>{v.poser(bon+1);S.q('.go').click()}});const p=S.attente(D.verifier);S.q('.go').disabled=true;await p;v.e.remove();return v.v};
  const R=D.recette_lampe,[A,B]=R;
  // --- 1. regarder : la recette d'une lampe ---
  const O=D.observe;cap=10;S.ici.append(recette(R));S.texte(O.un,{a:A,b:B});await S.bouton(D.regarder);await verser(0,A);await verser(1,B);S.texte(O.deux);await S.bouton(D.meler);await meler(R);firmin?.une('Cheer');S.texte(O.trois);await S.bouton('Continuer');
  // --- 2. deux lampes, puis trois : le tableau se remplit ---
  const tab=el(`<table class="tab4 lampes5"><tr><th>${D.lampes}</th></tr><tr><th>${D.noms[0]}</th></tr><tr><th>${D.noms[1]}</th></tr></table>`),T=tab.querySelectorAll('tr'),noter=(...v)=>v.forEach((x,i)=>T[i].append(el(`<td>${x}</td>`)));noter(1,A,B);
  for(const k of[2,3]){const E=D.lampe;cap=k==2?14:18;for(;;){await vider();S.ici.innerHTML='';const z=robinets();S.ici.append(tab,z);S.texte(k==2?E.deux:E.trois,{k,a:A,b:B});S.indices(E.indices,{k,a:A,b:B});const p=S.attente(D.meler);z.maj();essai({genre:'louches',resoudre:()=>mettre(z,A*k,B*k),rater:()=>mettre(z,A+k-1,B+k-1)});await p;z.classList.add('fige');S.indices([]);const[x,y]=q,teinte=await meler(R),ok=teinte&&x==A*k;son(ok);
      S.texte(ok?E.bravo:teinte?E.nombre:x-A==y-B&&x>A?E.ecart:x*B>y*A?E.chaud:E.froid,{k,x,y,a:A,b:B,n:x/A,s:x/A>1?'s':'',X:A*k,Y:B*k});await S.bouton(ok?'Continuer':D.refaire);if(ok){noter(k,x,y);break}}}
  // --- 3. ce que l'on voit dans le tableau s'écrit 2 : 3 ---
  S.ici.innerHTML='';S.ici.append(tab,recette(R,true));S.texte(D.ecrire,{a:A,b:B});await S.bouton('Continuer');
  // --- 4. la chaude est déjà versée : combien de lampes ? puis combien de froide ? ---
  {const E=D.froide;let avant=-1;for(;;){let i;do i=P(0,E.cas.length-1);while(i==avant);avant=i;const x=E.cas[i],k=x/A,V={x,k,a:A,b:B,y:B*k};cap=x+B*k+3;await vider();S.ici.innerHTML='';S.ici.append(recette(R,true));S.texte(E.un,V);await verser(0,x);S.indices(E.i_un,V);const n=await nombre(k,D.u_lampes);if(n!=k){rates++;Sons.bruit('rate',.5);S.texte(E.rate_un,{...V,n});await S.bouton(D.refaire);continue}Sons.bruit('juste',.5);
      const z=robinets(0);S.ici.append(z);S.texte(E.deux,V);S.indices(E.i_deux,V);const p=S.attente(D.meler);z.maj();essai({genre:'louches',resoudre:()=>mettre(z,x,B*k),rater:()=>mettre(z,x,x+B-A)});await p;z.classList.add('fige');S.indices([]);const y=q[1],ok=await meler(R);son(ok);S.texte(ok?E.bravo:y==x+B-A?E.ecart:y>V.y?E.froid:E.chaud,{...V,v:y});await S.bouton(ok?'Continuer':D.refaire);if(ok)break}}
  // --- 5. une grande lampe, en centilitres : combien de parts ? combien dans une part ? puis on verse ---
  for(const E of D.partage){let avant=-1;for(;;){let i;do i=P(0,E.cas.length-1);while(i==avant&&E.cas.length>1);avant=i;const r=E.ratio,s=r[0]+r[1],total=E.cas[i],u=total/s,V={a:r[0],b:r[1],s,total,u,x:r[0]*u,y:r[1]*u};part=0;cap=s+1;await vider();S.ici.innerHTML='';S.ici.append(recette(r,true));
      const parts=el(`<div class="parts5">${Array.from({length:s},(_,k)=>`<i class="${NOMS[k<r[0]?0:1]}"></i>`).join('')}<b>${total} cl</b></div>`);S.ici.append(parts);
      const demander=async(texte,ind,bon,un,rate)=>{for(;;){S.texte(texte,V);S.indices(ind,V);const n=await nombre(bon,un);S.indices([]);if(n==bon){Sons.bruit('juste',.45);return}rates++;Sons.bruit('rate',.5);S.texte(rate,{...V,n});await S.bouton(D.refaire)}};
      await demander(E.texte,D.p_parts.indices,s,D.u_parts,D.p_parts.rate);await demander(D.p_une.texte,D.p_une.indices,u,'cl',D.p_une.rate);parts.querySelectorAll('i').forEach(x=>x.textContent=u);
      part=u;const z=robinets();S.ici.append(z);S.texte(D.p_verser.texte,V);S.indices(D.p_verser.indices,V);const p=S.attente(D.meler);z.maj();essai({genre:'louches',resoudre:()=>mettre(z,...r),rater:()=>mettre(z,r[1],r[0])});await p;z.classList.add('fige');S.indices([]);const[x,y]=q,teinte=await meler(r),ok=teinte&&x==r[0];son(ok);S.texte(ok?D.p_verser.bravo:teinte?D.p_verser.nombre:x*r[1]>y*r[0]?D.p_verser.chaud:D.p_verser.froid,{...V,vx:x*u,vy:y*u});await S.bouton(ok?'Continuer':D.refaire);if(ok)break}}
  jets.forEach(j=>j.fin());et.forEach(t=>t.retirer());val.forEach(t=>t.retirer());S.fermer();src.forEach(c=>c.retirer());mix.retirer();return rates}
