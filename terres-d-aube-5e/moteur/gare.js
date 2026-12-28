// Les épreuves du voyage en train. Textes et tirages : contenu/voyage5.json.
//  horaires : la feuille de marche du chef de gare. On tourne la grande aiguille jusqu'à l'heure d'arrivée ; on compte une durée entre deux heures ;
//             on fait tourner l'aiguille d'une durée écrite en heures à virgule (0,75 h n'est pas 75 min).
//  pente    : la planche du garde (on avance de 25 m en 25 m, on regarde monter), puis le tableau : 100 m → 4 m, 200 m → ?
//  foyer    : les pelletées de charbon, juste ce qu'il faut pour la montée. Rend ce qu'on a chargé : le train dira si c'était assez.
//  plan     : la règle sur le plan (1 cm pour 20 m), puis la distance en vrai. Rend si c'est juste ; l'arrêt au compteur se joue sur la voie.
import {el,UI,boite} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {cote,pave} from './cote.js';
const O='images/objets/',fr=n=>(''+Math.round(n*100)/100).replace('.',','),deux=n=>(n<10?'0':'')+n,heure=t=>`${Math.floor(t/60)%12||12} h ${deux(Math.round(t)%60)}`;
const animer=(ms,f)=>new Promise(r=>{if(window.jeu?.presse)ms=Math.min(ms,90);const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(pas):r()};pas()});
const essai=o=>{if(window.jeu)window.jeu.epreuve=()=>o};
const nb=t=>t.replace(/(\}|\d) h (\{|\d)/g,'$1\u00a0h\u00a0$2').replace(/(\}|\d) (min|cm|m|h|%)(?![a-zé])/g,'$1\u00a0$2'),lier=S=>{const f=S.texte;S.texte=(x,v)=>f(nb(x),v);return S};
const liste=(L,V)=>L.map(t=>`<b>${UI.remplir(nb(t),V)}</b>`).join('');
// ---------- la pendule : on tourne la grande aiguille, la petite suit ----------
// t : les minutes depuis midi (ou minuit). libre(min,max) laisse tourner entre deux bornes ; secteur : on peint ce qu'on a tourné depuis t0.
function pendule(){const e=el(`<div class="pendule5"><img src="${O}pendule.webp" alt="" draggable="false"><i class="secteur5"></i><img class="aigh5" src="${O}pendule_h.webp" alt="" draggable="false"><img class="aigm5" src="${O}pendule_min.webp" alt="" draggable="false"><output hidden></output></div>`),m=e.querySelector('.aigm5'),h=e.querySelector('.aigh5'),sec=e.querySelector('.secteur5'),out=e.querySelector('output');
  const P={e,t:0,t0:null,min:0,max:719,on:false,lire:false,change:null,
    mettre(t,muet){const av=Math.round(P.t);P.t=Math.max(P.min,Math.min(P.max,t));m.style.rotate=`${P.t*6}deg`;h.style.rotate=`${P.t/2}deg`;if(P.t0!=null){const d=P.t-P.t0;sec.style.setProperty('--a',Math.max(0,Math.min(360,d*6))+'deg');sec.style.setProperty('--b',Math.max(0,Math.min(360,(d-60)*6))+'deg')}out.hidden=!P.lire;if(P.lire)out.textContent=heure(P.t);if(!muet&&Math.round(P.t)!=av){Sons.bruit('clic',.1,1.5);P.change?.()}},
    secteur(t0){P.t0=t0;sec.hidden=t0==null;if(t0!=null)sec.style.setProperty('--d',(t0%60)*6+'deg');P.mettre(P.t,true)}};
  e.addEventListener('pointerdown',ev=>{if(!P.on||ev.button)return;ev.preventDefault();e.setPointerCapture(ev.pointerId);const q=boite(e),cx=q.x+q.l/2,cy=q.y+q.h/2,A=p=>{const[x,y]=Ecran.point(p);return Math.atan2(x-cx,cy-y)*180/Math.PI};let b=A(ev),t=P.t;
    const va=p=>{const c=A(p);let d=c-b;if(d>180)d-=360;if(d<-180)d+=360;b=c;t=Math.max(P.min,Math.min(P.max,t+d/6));P.mettre(t)},fin=()=>{P.mettre(Math.round(P.t));e.removeEventListener('pointermove',va);e.removeEventListener('pointerup',fin);e.removeEventListener('pointercancel',fin)};e.addEventListener('pointermove',va);e.addEventListener('pointerup',fin);e.addEventListener('pointercancel',fin)});
  sec.hidden=true;P.mettre(0,true);return P}
// deux boutons pour avancer ou reculer d'une minute (on peut les garder appuyés)
function minutes(P,D){const e=el(`<div class="minutes5"><button class="simple" data-d="-1" aria-label="${D.arriere}">−1</button><button class="simple" data-d="1" aria-label="${D.avant}">+1</button><button class="simple" data-d="5">+5</button></div>`);
  for(const b of e.querySelectorAll('button')){let id=0;const d=+b.dataset.d,un=()=>{if(P.on)P.mettre(Math.round(P.t)+d)},fin=()=>{clearInterval(id);id=0};b.addEventListener('pointerdown',ev=>{ev.preventDefault();un();fin();id=setInterval(un,140);addEventListener('pointerup',fin,{once:true});addEventListener('pointercancel',fin,{once:true})})}
  const touche=ev=>{if(!document.contains(e))return removeEventListener('keydown',touche);if(!P.on)return;if(ev.key=='ArrowRight'||ev.key=='ArrowUp'){P.mettre(Math.round(P.t)+1);ev.preventDefault()}else if(ev.key=='ArrowLeft'||ev.key=='ArrowDown'){P.mettre(Math.round(P.t)-1);ev.preventDefault()}};addEventListener('keydown',touche);return e}
export async function horaires(D){const S=lier(cote({titre:D.titre,classe:'gare5',seul:true})),z=S.q('.cote4'),P=pendule(),don=el('<div class="donnees5"></div>'),B=el('<div class="quai5"></div>');B.append(P.e,don);z.prepend(B);let rates=0;const go=()=>S.q('.go');
  // 1. l'heure d'arrivée
  {const G=D.arrivee,mn=minutes(P,D);S.ici.append(mn);
    for(let i=0,ok=false;!ok;i++){const[h,m,d]=G.cas[i%G.cas.length],t0=h*60+m,bon=t0+d,a=60-m,V={h,m:deux(m),d,h1:h+1,a,r:d-a,H:Math.floor(bon/60),M:deux(bon%60)};P.lire=true;P.min=t0-59;P.max=t0+119;P.secteur(null);P.mettre(t0,true);P.on=true;don.innerHTML=liste(G.donnees,V);S.texte(G.texte,V);S.indices(G.indices,V);
      const att=S.attente(D.inscrire);essai({genre:'arrivee',resoudre:()=>{P.mettre(bon);go().click()},rater:()=>{P.mettre(bon+10);go().click()}});await att;P.on=false;mn.hidden=true;S.indices([]);const x=Math.round(P.t);ok=x==bon;
      P.secteur(t0);await animer(700,t=>P.mettre(x+(t0-x)*t,true));await animer(900,t=>P.mettre(t0+a*t,true));Sons.bruit('verrou',.3,1.3);await animer(900,t=>P.mettre(t0+a+(d-a)*t,true));Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;
      S.texte(ok?G.bravo:G.rate,{...V,x:heure(x)});await S.bouton(ok?D.continuer:D.refaire);mn.hidden=false}mn.remove()}
  // 2. la durée de l'arrêt
  {const G=D.attente;
    for(let i=0,ok=false;!ok;i++){const[h,m,H,M]=G.cas[i%G.cas.length],t0=h*60+m,t1=H*60+M,bon=t1-t0,a=60-m,V={h,m:deux(m),H,M:deux(M),a,D:bon};P.lire=true;P.secteur(null);P.min=0;P.max=719;P.mettre(t0,true);don.innerHTML=liste(G.donnees,V);S.texte(G.texte,V);S.indices(G.indices,V);
      const p=pave({max:3,unite:D.unite});S.ici.append(p.e);p.change=q=>go().disabled=q==null;const att=S.attente(D.inscrire);go().disabled=true;essai({genre:'attente',resoudre:()=>{p.poser(bon);go().click()},rater:()=>{p.poser(bon+40);go().click()}});await att;p.bloquer(true);S.indices([]);ok=p.v==bon;
      P.secteur(t0);await animer(900,t=>P.mettre(t0+a*t,true));Sons.bruit('verrou',.3,1.3);await animer(900,t=>P.mettre(t0+a+(bon-a)*t,true));Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;
      S.texte(ok?G.bravo:p.v==H*100+M-h*100-m&&G.cent?G.cent:p.v==Math.abs(M-m)&&G.minutes?G.minutes:G.rate,{...V,M:M,x:p.v});await S.bouton(ok?D.continuer:D.refaire);p.e.remove()}}
  // 3. les heures à virgule : on tourne de la durée, en partant de midi
  {const G=D.livret,mn=minutes(P,D);S.ici.append(mn);
    for(let i=0,ok=false;!ok;i++){const[x,parts]=G.cas[i%G.cas.length],bon=Math.round(x*60),V={x:fr(x),parts,D:bon,D100:Math.round(x*100),hm:bon>60?` (${Math.floor(bon/60)} h ${deux(bon%60)} min)`:''};P.lire=false;P.min=0;P.max=180;P.mettre(0,true);P.secteur(0);P.on=true;don.innerHTML=liste(G.donnees,V);S.texte(G.texte,V);S.indices(G.indices,V);
      const att=S.attente(D.inscrire);go().disabled=true;P.change=()=>go().disabled=Math.round(P.t)<1;essai({genre:'livret',resoudre:()=>{P.mettre(bon);go().click()},rater:()=>{P.mettre(Math.min(180,Math.round(x*100)));go().click()}});await att;P.on=false;P.change=null;mn.hidden=true;S.indices([]);const t=Math.round(P.t);ok=t==bon;Sons.bruit(ok?'juste':'rate',.55);if(!ok){rates++;await animer(1100,k=>P.mettre(t+(bon-t)*k,true))}
      S.texte(ok?G.bravo:t==V.D100?G.centieme:x>1&&G.virgule&&(t==60+Math.round((x-1)*100)||t==60+ +fr(x).split(',')[1])?G.virgule:G.rate,{...V,t,v:t-60});await S.bouton(ok?D.continuer:D.refaire);mn.hidden=false}mn.remove()}
  S.fermer();return{rates}}
// ---------- la planche du garde, puis le tableau ----------
export async function pente(D){const S=lier(cote({titre:D.titre,classe:'pente5',seul:true})),z=S.q('.cote4');let rates=0;const go=()=>S.q('.go');
  const B=el(`<div class="planche5"><div class="rampe5"><img src="${O}rampe.webp" alt="" draggable="false"><img class="loco5" src="${O}loco_profil.webp" alt="" draggable="false"><i class="base5">100 m</i><i class="haut5">4 m</i></div><div class="donnees5"><b>${D.avance} : <output class="av5">0</output> m</b><b>${D.monte} : <output class="mo5">0</output> m</b></div></div>`),loco=B.querySelector('.loco5'),r=B.querySelector('.rampe5');z.prepend(B);
  const placer=f=>{r.style.setProperty('--f',f);B.querySelector('.av5').textContent=Math.round(f*100);B.querySelector('.mo5').textContent=fr(f*4)};placer(0);
  // on regarde d'abord
  S.texte(D.observer);let f=0;essai({genre:'planche',resoudre:()=>go().click(),rater:()=>go().click()});
  while(f<.999){await S.attente(D.avancer);const f0=f;f+=.25;Sons.bruit('pas',.3,.6);await animer(700,t=>placer(f0+(f-f0)*t*t*(3-2*t)));Sons.bruit('clic',.3,1.2)}
  r.classList.add('vu5');Sons.bruit('juste',.4);S.texte(D.vu);await S.bouton(D.continuer);
  // le tableau : 100 m → 4 m ; L m → ?
  const T=el(`<table class="tableau5"><tr><th>${D.avance} (m)</th><td>100</td><td class="l5"></td></tr><tr><th>${D.monte} (m)</th><td>4</td><td class="m5 vide5"></td></tr></table>`);S.ici.append(T);let n=0,aide=null;
  // la question de la rampe ; après une erreur, une autre longueur d'abord (la réponse de la rampe n'est jamais donnée)
  for(;;){const Lg=aide??D.rampe,k=Lg/100,bon=k*4,V={L:Lg,k:fr(k),M:fr(bon),fois:D.dit?.[Lg]??`${fr(k)} fois 100 m`,mfois:D.mdit?.[Lg]??`${fr(k)} fois 4 m`};/* « la moitié de 100 m » se dit mieux que « 0,5 fois 100 m » */T.querySelector('.l5').textContent=Lg;const c=T.querySelector('.m5');c.textContent='';c.className='m5 vide5';S.texte(aide==null?D.texte:D.aide,V);S.indices(D.indices,V);
    const p=pave({max:4,unite:D.unite,virgule:true});S.ici.append(p.e);p.change=q=>{go().disabled=q==null;c.textContent=q==null?'':fr(q)};const att=S.attente(D.verifier);go().disabled=true;essai({genre:'tableau',resoudre:()=>{p.poser(fr(bon));go().click()},rater:()=>{p.poser(fr(bon*10));go().click()}});await att;p.bloquer(true);S.indices([]);
    const ok=Math.abs(p.v-bon)<.001;Sons.bruit(ok?'juste':'rate',.55);c.className='m5 '+(ok?'oui':'non');if(!ok)rates++;const pg=ok?null:Lg>100&&p.v==Lg-100+4?D.ajout:p.v==4*Lg?D.fois:p.v==4?D.meme:null;/* une erreur classique : on dit pourquoi, sans donner la montée */S.texte(ok?D.bravo:pg?pg+' '+(aide==null?D.autre:D.suite):aide==null?D.revoir:D.rate,{...V,x:fr(p.v),e:Lg-100});await S.bouton(D.continuer);p.e.remove();
    if(ok&&aide==null)break;aide=ok?null:D.aides[n++%D.aides.length]}
  S.fermer();return{rates}}
// ---------- le foyer : n pelletées ----------
let recompte=null;// l'erreur classique du foyer d'avant ({i : son numéro, t : la phrase}) : Bertille l'explique quand on recompte, au foyer suivant
export async function foyer(D,i,M){const G=D.foyer,C=G.cas[i%G.cas.length],V={M,regle:C.regle,p:C.p,calcul:C.calcul},S=lier(cote({titre:G.titre,classe:'foyer5',seul:true})),z=S.q('.cote4');let n=0;
  const B=el(`<div class="chauffe5"><div class="feu5"><img src="${O}foyer.webp" alt="" draggable="false"><i class="lueur5"></i></div><button class="pelle5" aria-label="${G.pelleter}"><img src="${O}pelle.webp" alt="" draggable="false"><img class="tas5" src="${O}charbon.webp" alt="" draggable="false"></button><div class="donnees5">${liste(G.donnees,V)}<b class="compte5"><output>0</output> ${G.compte}</b></div></div>`),out=B.querySelector('output'),pelle=B.querySelector('.pelle5');z.prepend(B);
  const moins=el('<button class="simple" aria-label="Retirer une pelletée">−1</button>');S.q('.rangee').append(moins);
  const dire=()=>{out.textContent=n;B.style.setProperty('--feu',Math.min(1,n/Math.max(8,C.n)));S.q('.go').disabled=n<1},jeter=()=>{if(n>=60)return;n++;Sons.bruit('pas',.35,.75+Math.random()*.2);const c=el(`<img class="vol5" src="${O}charbon.webp" alt="">`);B.append(c);c.addEventListener('animationend',()=>c.remove());pelle.classList.remove('coup5');void pelle.offsetWidth;pelle.classList.add('coup5');dire()};
  pelle.onclick=jeter;moins.onclick=()=>{if(n>0){n--;Sons.bruit('clic',.3,.8);dire()}};const touche=ev=>{if(!document.contains(B))return removeEventListener('keydown',touche);if(ev.key==' '&&!ev.repeat){ev.preventDefault();jeter()}};addEventListener('keydown',touche);
  const avant=recompte?.i===i-1?recompte.t:null;recompte=null;if(avant){const dn=B.querySelector('.donnees5');pelle.disabled=moins.hidden=dn.hidden=true;/* la nouvelle règle attend : on parle encore de l'ancienne */S.texte(avant,V);essai({genre:'recompte'});await S.bouton(D.continuer);pelle.disabled=moins.hidden=dn.hidden=false}
  S.texte(G.texte,V);S.indices(G.indices,V);const att=S.attente(G.fermer);dire();essai({genre:'foyer',resoudre:()=>{n=C.n;dire();S.q('.go').click()},rater:()=>{n=Math.max(1,C.n/2);dire();S.q('.go').click()},trop:()=>{n=C.n+6;dire();S.q('.go').click()}});await att;Sons.bruit('verrou',.5,.8);S.fermer();recompte=n!=C.n&&C.pieges?.[n]?{i,t:C.pieges[n]}:null;return{n,N:C.n,ok:n==C.n}}
// ---------- le plan de la ligne ----------
// G : contenu/voyages/<lieu>.json (plan : la part de l'image où sont la voie et ses bords ; bornes ; quai_mont) ; b : la borne où l'on est.
// Trois temps : mesurer en centimètres, voir les 20 m que cache chaque centimètre, puis remplir le tableau.
export async function plan(D,G,b){const S=lier(cote({titre:D.titre,classe:'plan5',seul:true})),z=S.q('.cote4'),Q=G.plan,cm=(Q.x1-Q.x0)/G.plan_cm,X=x=>(x-Q.x0)/(Q.x1-Q.x0)*100,xb=b.ou[0],xq=G.quai_mont[0],V={cm:fr(b.cm),D:b.m,n:Math.floor(b.cm)};
  const B=el(`<div class="carte5"><div class="papier5" style="--voie:${Q.voie*100}%;--regle:${10.9/cm*100}%"><img src="${O}plan_ligne.webp" alt="" draggable="false"><i class="trajet5" style="left:${X(xb)}%;width:${X(xq)-X(xb)}%"></i><i class="borne5 ici5" style="left:${X(xb)}%">${D.bleue}</i><i class="borne5 quai5" style="left:${X(xq)}%">${D.quai}</i><img class="regle5" src="${O}regle_plan.webp" alt="" draggable="false"></div><b class="ech5">${D.ech}</b></div>`),pap=B.querySelector('.papier5'),regle=B.querySelector('.regle5');z.prepend(B);
  // la règle : son zéro est à 4,13 % de sa largeur, son 10 à 95,87 %
  const Z=.0413*10.9/cm*100;let x0=X(Q.x0+(Q.x1-Q.x0)*.02)+Z,fixe=false;const poser=x=>{x0=Math.max(0,Math.min(X(xq)-6,x));if(Math.abs(X(xb)-x0)<.9)x0=X(xb);regle.style.left=(x0-Z)+'%'};poser(x0);
  regle.addEventListener('pointerdown',ev=>{if(ev.button||fixe)return;ev.preventDefault();regle.setPointerCapture(ev.pointerId);const q=boite(pap),P=p=>(Ecran.point(p)[0]-q.x)/q.l*100,d=P(ev)-x0,va=p=>poser(P(p)-d),fin=()=>{regle.removeEventListener('pointermove',va);regle.removeEventListener('pointerup',fin);regle.removeEventListener('pointercancel',fin);Sons.bruit('clic',.2,1.3)};regle.addEventListener('pointermove',va);regle.addEventListener('pointerup',fin);regle.addEventListener('pointercancel',fin)});
  // une question jusqu'à la bonne réponse. erreur(x) : la phrase de cette erreur-là
  const demander=async(E,bon,faux,unite,virgule,erreur,avant)=>{for(;;){S.texte(E.texte,V);S.indices(E.indices,V);const p=pave({max:3,unite,virgule});S.ici.append(p.e);p.change=q=>S.q('.go').disabled=q==null;const att=S.attente(D.verifier);S.q('.go').disabled=true;essai({genre:'plan',resoudre:()=>{avant?.();p.poser(bon);S.q('.go').click()},rater:()=>{p.poser(faux);S.q('.go').click()}});await att;p.e.remove();S.indices([]);const ok=Math.abs(p.v-bon)<.051;Sons.bruit(ok?'juste':'rate',.5);if(ok)return;S.texte(E[erreur?.(p.v)]||E.rate,{...V,x:fr(p.v)});await S.bouton(D.refaire)}};
  // --- 1. la règle ---
  await demander(D.mesurer,b.cm,b.cm+2,'cm',true,x=>Math.abs(x0-X(xb))>.1?'zero':'',()=>poser(X(xb)));await animer(400,t=>poser(x0+(X(xb)-x0)*t));fixe=true;
  // --- 2. chaque centimètre cache 20 m ---
  const pas=G.plan_cm/(Q.x1-Q.x0)*100;regle.classList.add('fixe5');for(let k=0;k<b.cm;k++){const w=Math.min(1,b.cm-k);pap.append(el(`<i class="metres5${k%2?' pair5':''}" style="left:${X(xb)+k*pas}%;width:${w*pas}%">${w<1?'':'20 m'}</i>`));Sons.bruit('clic',.25,1+k*.06);await animer(160,()=>{})}
  S.texte(D.echelle,V);await S.bouton(D.suite);
  // --- 3. le tableau ---
  const T=el(`<table class="tab4 echelle5"><tr><th>${D.sur_plan}</th><td>1 cm</td><td>2 cm</td><td>${V.cm} cm</td></tr><tr><th>${D.sur_voie}</th><td>20 m</td><td class="vise5">?</td><td>?</td></tr></table>`),c=T.rows[1].cells;S.ici.append(T);
  await demander(D.deux,40,22,D.unite,false,x=>x==22?'plus':'');c[2].textContent='40 m';c[2].className='';c[3].className='vise5';
  await demander(D.tout,b.m,Math.round(b.cm*2),D.unite,false,x=>x==b.cm?'papier':x==Math.round(b.cm*2)?'zero':'');c[3].textContent=b.m+' m';c[3].className='';S.texte(D.bravo,V);await S.bouton(D.continuer);S.fermer();return{ok:true}}
