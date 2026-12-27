// « La radio dérive » : Céleste vieillit, l'écart entre les deux époques diminue. On rattrape sa voix en réglant l'aiguille sur le bon écart. contenu/chapitre7.json, « derive ».
import {el,UI} from './interface.js';import {Sons} from './sons.js';import {cote,pose} from './cote.js';import {animer} from './liquide.js';import {glissiere,crans,tirer} from './mesure.js';
export async function derive(D,i){const m=D.manches[i],S=cote({titre:D.titre,classe:'derive7',seul:true}),mois=m.genre!='age';let rates=0;
  const R=el(`<div class="radio7"><img src="images/objets/radio_face.webp" alt="La radio de Naël"><div class="ans7"><img src="images/objets/cadran7.webp" alt="Un cadran gradué de 0 à 60 ans"><i></i></div><div class="mois7"${mois?'':' hidden'}><img src="images/objets/reglette12.webp" alt="Une réglette de 0 à 12 mois"><i></i><span>0</span><span>6</span><span>12</span></div></div>`);S.z.querySelector('.cote4').prepend(R);
  const lu=el('<p class="lu7"></p>'),dire=()=>{if(!ga||!gm)return;lu.innerHTML=`${D.ecart} : <b>${ga.v}</b> ${D.ans}${mois?` <b>${gm.v}</b> ${D.mois}`:''}`};let ga,gm;gm=glissiere(R.querySelector('.mois7'),{min:0,max:12,g:.031,d:.969,change:()=>dire()});ga=glissiere(R.querySelector('.ans7'),{min:0,max:60,g:.05,d:.95,v0:m.depart[0],change:dire});
  const regl=el('<div class="regl7"></div>');regl.append(el(`<small>${D.ans}</small>`),crans(ga));if(mois)regl.append(el(`<small>${D.mois}</small>`),crans(gm));
  for(let ok=false,av=-1;!ok;){av=tirer(m.cas,av);const K=m.cas[av];let ra,rm=0,V;
    if(m.genre=='age'){ra=60-(K-12);V={a:K,v:K-12,r:ra}}else if(m.genre=='duree'){const[x,mm]=K;ra=59-x;rm=12-mm;V={x,m:mm,ra,rm}}else{const q=Math.floor(K/12),r=K%12;ra=36-q;rm=12-r;V={n:K,q,r,ra,rm}}
    const a0=ga.v;await animer(500,k=>ga.mettre(Math.round(a0+(m.depart[0]-a0)*k)));ga.mettre(m.depart[0]);gm.mettre(0);dire();ga.bloquer(false);gm.bloquer(false);S.ici.innerHTML='';S.ici.append(lu,regl);S.texte(m.texte,V);S.indices(m.indices,V);
    if(window.jeu)window.jeu.epreuve=()=>({genre:'derive',donner:j=>{ga.mettre(j?ra:m.genre=='age'?60-K:m.genre=='duree'?60-K[0]:37-V.q);gm.mettre(j?rm:0);dire()}});
    await S.attente(D.valider);ga.bloquer(true);gm.bloquer(true);Sons.bruit('grille',.3,1.3);R.classList.add('cherche');await pose(900);R.classList.remove('cherche');const a=ga.v,b=mois?gm.v:0;ok=a==ra&&b==rm;Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;
    const quoi=ok?'bravo':m.genre=='age'?(a==60-K?'age':a==K-12?'vecu':a>=60?'plus':'rate'):m.genre=='duree'?(a==60-K[0]?'emprunt':a==ra&&b==K[1]?'mois':a==ra&&b==10-K[1]?'dix':'rate'):(a==37-V.q?'emprunt':[37,36].includes(a+Math.floor(K/10))?'dix':a==ra&&b==V.r?'mois':'rate');
    S.texte(m[quoi],m.genre=='age'?{...V,n:a}:{...V,na:a,nm:b});await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// La fin : l'aiguille tombe toute seule, de palier en palier. Rien à calculer : on écoute.
export async function chute(D,L,dire){const S=cote({titre:D.titre,classe:'derive7',seul:true}),R=el(`<div class="radio7"><img src="images/objets/radio_face.webp" alt="La radio de Naël"><div class="ans7"><img src="images/objets/cadran7.webp" alt=""><i></i></div></div>`);S.z.querySelector('.cote4').prepend(R);const lu=el('<p class="lu7"></p>');S.ici.append(lu);S.q('.texte').hidden=true;
  const g=glissiere(R.querySelector('.ans7'),{min:0,max:60,g:.05,d:.95,v0:L[0],change:v=>lu.innerHTML=`${D.ecart} : <b>${v}</b> ${D.ans}`});g.bloquer(true);lu.innerHTML=`${D.ecart} : <b>${L[0]}</b> ${D.ans}`;
  for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];Sons.bruit('grille',.25,1+.1*i);await animer(window.jeu?.presse?60:1300,k=>g.mettre(Math.round(a+(b-a)*k)));g.mettre(b);S.z.hidden=true;await dire(b);S.z.hidden=false}
  S.fermer()}
