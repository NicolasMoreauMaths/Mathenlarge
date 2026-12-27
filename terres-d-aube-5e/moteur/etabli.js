// « L'établi de Céleste » : trois unités, trois gestes. Scier à la bonne longueur (m et mm vers cm), équilibrer la dalle (kg vers g), compter les nuits d'huile (L vers cL). contenu/chapitre7.json, « etabli ».
import {el} from './interface.js';import {Sons} from './sons.js';import {cote,pave,pose} from './cote.js';import {glissiere,crans,tirer,fr} from './mesure.js';
const mille=n=>Math.round(n).toLocaleString('fr-FR'); // 2 400 g : les grands nombres s'écrivent par tranches de trois chiffres
const panneau=(D,T,classe)=>{const S=cote({titre:T.titre,classe:'etabli7 '+classe,seul:true}),F=el('<div class="etal7"></div>');S.z.querySelector('.cote4').prepend(F);return[S,F]};
// 1. La scie : un bras donné en mètres, une entretoise en millimètres, une règle en centimètres.
export async function scie(D){const T=D.scie,[S,F]=panneau(D,T,'scie7');let rates=0;
  F.innerHTML=`<div class="banc7"><div class="barre7"><img src="images/objets/barre6.webp" alt="Une barre de métal"><img src="images/objets/barre6.webp" alt=""></div><div class="metre7"><img src="images/objets/metre7.webp" alt="Un mètre d'établi gradué en centimètres"><i></i></div></div>`;const lu=el('<p class="lu7"></p>'),B=F.querySelector('.barre7'),[b1,b2]=B.children;
  const couper=v=>{const p=(.02586+.94828*v/110)*100;b1.style.clipPath=`inset(0 ${100-p}% 0 0)`;b2.style.clipPath=`inset(0 0 0 ${p}%)`},g=glissiere(F.querySelector('.metre7'),{min:0,max:110,pas:.5,g:.02586,d:.97414,v0:55,change:v=>{lu.innerHTML=`<b>${fr(v)}</b> cm`;couper(v)}});couper(55);lu.innerHTML='<b>55</b> cm';
  for(let ok,av=tirer(T.cas,-1),i=0;i<2;){const[v,r]=T.cas[av][i],V={v,r:fr(r)};B.classList.remove('coupe7');g.bloquer(false);g.mettre(55);couper(55);lu.innerHTML='<b>55</b> cm';S.ici.innerHTML='';S.ici.append(lu,crans(g));S.texte(T.texte[i],V);S.indices(T.indices[i],V);
    if(window.jeu)window.jeu.epreuve=()=>({genre:'scie7',donner:j=>{g.mettre(j?r:r>60?r-10:r+10);couper(g.v);lu.innerHTML=`<b>${fr(g.v)}</b> cm`}});
    await S.attente(T.valider);g.bloquer(true);Sons.bruit('grille',.4,1.6);B.classList.add('coupe7');await pose(900);ok=g.v==r;Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?T.bravo:Math.abs(g.v-r/10)<.26?T.dix[i]:T.rate,{...V,n:fr(g.v),aide:T.aide[i]});await S.bouton(ok?'Continuer':D.refaire);
    if(ok)i++;else{rates++;av=tirer(T.cas,av)}}
  S.fermer();return rates}
// 2. Le contrepoids : la dalle en kilogrammes, les lests en grammes.
export async function lests(D){const T=D.lests,[S,F]=panneau(D,T,'lests7');let rates=0;
  F.innerHTML=`<div class="fleau7"><img class="axe" src="images/objets/boulon.webp" alt=""><div class="bras"><img class="poutre" src="images/objets/barre6.webp" alt="Un fléau"><div class="dalle_g7"><img src="images/objets/plaque6.webp" alt="La dalle"><b></b></div><div class="lests_d7"></div></div></div>`;const bras=F.querySelector('.bras'),tas=F.querySelector('.lests_d7'),lu=el('<p class="lu7"></p>');
  for(let ok=false,av=-1;!ok;){av=tirer(T.cas,av);const[k,gr,r]=T.cas[av],V={k:fr(k),g:gr,kg:mille(k*1000),n:r};let n=0;bras.style.transform='';F.querySelector('.dalle_g7 b').textContent=fr(k)+' kg';
    const voir=()=>{tas.innerHTML='';for(let i=0;i<n;i++)tas.append(el('<img src="images/objets/lest.webp" alt="">'));lu.innerHTML=`<b>${n}</b> × ${gr} g`},regl=el('<span class="crans7"><button class="simple" aria-label="Un lest de moins">−</button><button class="simple" aria-label="Un lest de plus">+</button></span>'),[a,b]=regl.children;let fige=false;a.onclick=()=>{if(fige||!n)return;n--;Sons.bruit('objet',.3,.9);voir()};b.onclick=()=>{if(fige||n>=12)return;n++;Sons.bruit('objet',.35,1.2);voir()};voir();
    S.ici.innerHTML='';S.ici.append(lu,regl);S.texte(T.texte,V);S.indices(T.indices,V);if(window.jeu)window.jeu.epreuve=()=>({genre:'lests',donner:j=>{n=j?r:r-2;voir()}});
    await S.attente(T.valider);fige=true;ok=n==r;Sons.bruit('objet',.5,.7);bras.style.transform=`rotate(${n<r?-9:n>r?9:0}deg)`;await pose(1000);Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;
    S.texte(ok?T.bravo:n<r?T.peu:T.trop,{...V,n,t:mille(n*gr),tk:fr(n*gr/1000)});await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// 3. L'huile : le bidon en litres, la lanterne en centilitres. On annonce, puis les nuits passent.
export async function huile(D){const T=D.huile,[S,F]=panneau(D,T,'huile7');let rates=0;
  for(let ok=false,av=-1;!ok;){av=tirer(T.cas,av);const[c,l,r]=T.cas[av],lc=Math.round(l*100),V={c,l:fr(l),lc,r};F.innerHTML=`<div class="huile_g7"><figure class="bidon7"><img src="images/objets/bidon7.webp" alt="Un bidon d'huile"><i><u></u></i><b>${fr(l)} L</b></figure><div class="nuits7"><img class="allumee une" src="images/objets/lanterne6.webp" alt="Une lanterne"><span class="une">${T.une.replace('{c}',c)}</span></div></div>`;const Z=F.querySelector('.nuits7'),bid=F.querySelector('.bidon7 b'),niv=F.querySelector('.bidon7 u');
    const p=pave({max:2,unite:T.nuit});S.ici.innerHTML='';S.ici.append(p.e);S.texte(T.texte,V);S.indices(T.indices,V);p.change=()=>S.q('.go').disabled=!p.v;if(window.jeu)window.jeu.epreuve=()=>({genre:'huile',donner:j=>p.poser(j?r:r*10>99?r+3:r*10)});
    const at=S.attente(T.valider);S.q('.go').disabled=true;await at;p.bloquer(true);const n=p.v;ok=n==r;
    // les nuits passent : une lanterne par nuit annoncée, tant qu'il reste de l'huile
    const vues=Math.min(n,18);Z.innerHTML='';for(let i=0;i<vues;i++)Z.append(el('<img src="images/objets/lanterne6.webp" alt="">'));for(let i=0;i<vues;i++){const reste=lc-(i+1)*c;if(reste<0){Z.children[i].classList.add('vide');Sons.bruit('rate',.3,.7);break}Z.children[i].classList.add('allumee');bid.textContent=reste+' cL';niv.style.height=reste/lc*100+'%';Sons.bruit('clic',.2,1+.05*i);await pose(vues>10?140:260)}
    await pose(500);Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;S.texte(ok?T.bravo:n==r*10?T.mille:T.rate,{...V,n,t:mille(n*c),tl:fr(n*c/100)});await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
