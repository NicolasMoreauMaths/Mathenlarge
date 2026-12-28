// « La cassette » : une face de quinze minutes. Ce qui reste après le premier message (minutes et secondes), puis deux messages qui la remplissent exactement.
// Deux paires tombent juste (le 1er avec le 4e, le 2e avec le 3e) : celle que l'on choisit décide de ce que Naël entendra. contenu/chapitre7.json, « cassette ». Rend { rates, choix }.
import {el} from './interface.js';import {Sons} from './sons.js';import {cote,pose} from './cote.js';import {animer} from './liquide.js';import {tirer,deux} from './mesure.js';
const ms=(m,s)=>`${m} min ${s<10?'0'+s:s} s`;
export async function cassette(D){const S=cote({titre:D.titre,classe:'cassette7',seul:true}),F=el(`<div class="etal7"><div class="k7"><img src="images/objets/cassette7.webp" alt="Une cassette"><div class="bande7"><i></i><i></i></div></div><p class="face7"></p></div>`);S.z.querySelector('.cote4').prepend(F);let rates=0;
  const[b1,b2]=F.querySelectorAll('.bande7 i'),face=F.querySelector('.face7'),bande=(a,b=0)=>{b1.style.width=a/9+'%';b2.style.left=a/9+'%';b2.style.width=b/9+'%'}; // 900 s : la face entière
  let rm,rs,dit;
  // 1. ce qui reste
  for(let ok=false,av=-1;!ok;){av=tirer(D.reste.cas,av);const[m,s]=D.reste.cas[av];dit=m*60+s;rm=14-m;rs=60-s;const V={m,s,rm,rs};bande(0);face.innerHTML=`<b>15 min</b>`;await animer(700,k=>bande(dit*k));bande(dit);
    const etat=()=>S.q('.go').disabled=!P.pret(),P=deux([D.min],[D.s],()=>etat());S.ici.innerHTML='';S.ici.append(P.e);S.texte(D.reste.texte,V);S.indices(D.reste.indices,V);if(window.jeu)window.jeu.epreuve=()=>({genre:'reste',donner:j=>P.poser(j?rm:15-m,j?rs:s),resoudre:()=>{P.poser(rm,rs);S.q('.go').click()},rater:()=>{P.poser(15-m,s);S.q('.go').click()}});
    const at=S.attente(D.valider);etat();await at;P.bloquer();const a=P.a.v,b=P.b.v;ok=a==rm&&b==rs;Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;
    S.texte(D.reste[ok?'bravo':a==15-m?'emprunt':b==100-s&&b!=s?'cent':a==rm&&b==s?'secondes':'rate'],{...V,na:a,nb:b});await S.bouton(ok?'Continuer':D.refaire)}
  // 2. deux messages pour finir la face, à la seconde près
  const C=D.choisir,N=Object.keys(C.messages);let choix=null;
  for(let ok=false,av=-1;!ok;){const som=K=>K[0][0]*60+K[0][1]+K[3][0]*60+K[3][1],meme=C.cas.findIndex(K=>som(K)==rm*60+rs);av=av<0&&meme>=0?meme:tirer(C.cas,av);const K=C.cas[av],V={rm,rs};
    // les cas sont écrits pour un reste précis : on recale la première partie de la bande dessus
    const tot=som(K);if(dit!=900-tot){const d0=dit;await animer(600,k=>bande(d0+(900-tot-d0)*k))}dit=900-tot;rm=Math.floor(tot/60);rs=tot%60;V.rm=rm;V.rs=rs;bande(dit);face.innerHTML=`<b>${ms(rm,rs)}</b>`;
    const B=el('<div class="messages7"></div>');let pris=[];const voir=()=>{[...B.children].forEach((b,i)=>b.classList.toggle('pris7',pris.includes(i)));const t=pris.reduce((x,i)=>x+K[i][0]*60+K[i][1],0);bande(dit,Math.min(t,900-dit+40));S.q('.go').disabled=pris.length!=2};
    N.forEach((n,i)=>{const b=el(`<button class="simple"><span>${C.messages[n]}</span><b>${ms(...K[i])}</b></button>`);b.onclick=()=>{if(B.classList.contains('fige'))return;pris=pris.includes(i)?pris.filter(x=>x!=i):[...pris,i].slice(-2);Sons.bruit('clic',.3);voir()};B.append(b)});S.ici.innerHTML='';S.ici.append(B);S.texte(C.texte,V);S.indices(C.indices,V);
    if(window.jeu)window.jeu.epreuve=()=>({genre:'messages',donner:(j,autre)=>{pris=j?(autre?[1,2]:[0,3]):[0,1];voir()},resoudre:()=>{pris=[0,3];voir();S.q('.go').click()},rater:()=>{pris=[0,1];voir();S.q('.go').click()}});
    const at=S.attente(D.enregistrer);voir();await at;B.classList.add('fige');const t=pris.reduce((x,i)=>x+K[i][0]*60+K[i][1],0),[i,j]=[...pris].sort();ok=t==tot;const d=k=>ms(...K[k]);
    Sons.bruit('grille',.3,1.4);F.querySelector('.k7').classList.add('tourne');await pose(1100);F.querySelector('.k7').classList.remove('tourne');Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;else choix=i==0?'verite':'berceuse';
    S.texte(C[ok?'bravo':t<tot?'court':'long'],{...V,da:d(i),db:d(j),a:Math.floor(t/60),b:t%60});await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return{rates,choix}}
