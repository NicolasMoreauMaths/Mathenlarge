// L'ascenseur de l'immeuble : dix étages sous terre, dont peu portent encore leur numéro. On place la cabine d'après ce que disent les habitants. contenu/chapitre2.json, « ascenseur ».
import {$,el,UI,attendre,relatif,hasard,melanger,ico,boite,typo} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';
const alea=(a,b)=>a+Math.floor(Math.random()*(b-a+1));export const HAUT=-11,BAS=-20;const N=HAUT-BAS+1,mots=['zéro','un','deux','trois','quatre','cinq','six'];
// Tire un étage à trouver. genre : etage | entre | deplace | milieu | oppose. Rend {c : l'étage, v : ce que dit la phrase, vus : les étages dont le numéro se lit encore}.
export function tirage(genre,avant){for(;;){let c=alea(BAS+1,HAUT-1),v={},vus=[],k=genre;if(genre=='oppose')c=-19;if(c==avant&&genre!='oppose')continue;
    if(k=='etage'){v={n:relatif(c)}}
    if(k=='entre'){if(c+1>HAUT||c-1<BAS)continue;v={h:relatif(c+1),b:relatif(c-1)}}
    if(k=='deplace'){const d=alea(2,5),s=Math.random()<.5?1:-1,p=c+s*d;if(p>HAUT||p<BAS)continue;v={d:mots[d],sens:s>0?'au-dessous':'au-dessus',p:relatif(p),signe:s,dn:d}}
    if(k=='milieu'){const d=alea(2,4);if(c+d>HAUT||c-d<BAS)continue;v={h:relatif(c+d),b:relatif(c-d),d}}
    if(k=='oppose')v={o:'+'+-c};
    // on laisse deux ou trois numéros lisibles, jamais celui que l'on cherche, ni les deux voisins à la fois
    const L=melanger(Array.from({length:N},(_,i)=>HAUT-i).filter(n=>n!=c&&Math.abs(n-c)>1));vus=L.slice(0,genre=='etage'?3:2);if(vus.length<2||Math.abs(vus[0]-vus[1])<3)continue;return{c,v,vus,genre}}}
// Pourquoi ce n'est pas là : on compare l'étage où l'on est et ce qui a été dit.
// X (facultatif) : les phrases des erreurs classiques (contenu/chapitre2.json, « ascenseur », « erreurs »). sens_etage : on a compté dans le mauvais sens à partir d'un numéro lisible. monte, descend : on a bien compté les étages, mais de l'autre côté.
export function pourquoi(T,n,X){const r=relatif,{c,v,genre:g}=T,hb=n>c?'plus haut':'plus bas',ici=`Ici, c'est l'étage ${r(n)}.`;
  if(X&&g=='etage'){const w=T.vus.find(w=>2*w-c==n);if(w!=null)return`${ici} ${X.sens_etage.replace(/\{v\}/g,r(w))}`}
  if(X&&g=='deplace'&&n==c+2*v.signe*v.dn)return`${ici} ${(v.signe>0?X.monte:X.descend).replace(/\{d\}/g,v.d).replace(/\{p\}/g,v.p)}`;
  if(g=='etage')return`${ici} ${r(n)} est ${hb} que ${r(c)} : <b class="co">${r(n)} ${n>c?'&gt;':'&lt;'} ${r(c)}</b>.`;
  if(g=='entre')return n>=c?`${ici} Il faut un étage plus bas que ${v.h}, et ${n==c+1?'c\'est justement '+v.h:r(n)+' est au-dessus de '+v.h}.`:`${ici} Il faut un étage plus haut que ${v.b}, et ${n==c-1?'c\'est justement '+v.b:r(n)+' est au-dessous de '+v.b}.`;
  if(g=='deplace')return`${ici} En partant de ${v.p}, il fallait ${v.signe>0?'descendre':'monter'} de ${v.dn} étages : on arrive à ${r(c)}.`;
  if(g=='milieu')return`${ici} De ${v.h} à ${v.b}, il y a ${2*v.d} étages. Le milieu est à ${v.d} étages de chacun : ${r(c)}.`;
  return`${ici} Le contraire de ${v.o}, c'est à la même distance de zéro, mais de l'autre côté : ${r(c)}.`}
export async function ascenseur(D){const z=$('#outil');let rates=0,etape=0,ou=-12,avant=null,refait=0;
  z.innerHTML=`<div class="atelier asc"><div class="immeuble"><img src="images/objets/immeuble.webp" alt="L'immeuble en coupe, dix étages">${Array.from({length:N},(_,i)=>`<button class="etage" data-n="${HAUT-i}" style="top:${i*10}%" aria-label="Un étage"><b></b></button>`).join('')}<div class="cabine"><img src="images/objets/cabine.webp" alt="La cabine"><b></b></div></div><div class="poste carte"><div class="client"><img alt=""><p class="texte"></p></div><div class="bols"></div><div class="rangee"><button class="gros go">Ouvrir la porte</button><button class="simple aide" aria-label="Un indice">${ico('question')}</button></div></div></div>`;z.hidden=false;
  const q=s=>z.querySelector(s),texte=t=>q('.texte').innerHTML=typo(UI.remplir(t)),cab=q('.cabine'),im=q('.immeuble');let T,occupe=false;
  const placer=(n,vite)=>{const de=ou;ou=n;cab.classList.toggle('vite',!!vite);cab.style.top=(HAUT-n)*10+'%';q('.cabine b').textContent=T?.vus.includes(n)?relatif(n):'?';if(de!=n&&!vite)Sons.bruit('niveau',.12,.7+(n-BAS)*.05)};
  const bols=()=>q('.bols').innerHTML=D.livraisons.map((l,i)=>`<img src="images/objets/bol.webp" class="${i<etape?'fini':''}" alt="${i<etape?'Soupe livrée':'Soupe à livrer'}">`).join('');
  const lire=()=>{const l=D.livraisons[etape],E=l.essais[refait%l.essais.length],ph=hasard(D.phrases[l.genre]);T=tirage(l.genre,avant);z.querySelectorAll('.etage').forEach(e=>{const n=+e.dataset.n,b=e.querySelector('b');b.textContent=T.vus.includes(n)?relatif(n):'';e.classList.remove('bon','raté');e.setAttribute('aria-label',T.vus.includes(n)?'Étage '+n:'Étage sans numéro')});const i=q('.client img');i.hidden=!E.qui;if(E.qui)i.src=`portraits/${E.qui}_calme.webp`;texte(`<b>${E.nom}</b> : « ${E.dit} ${UI.remplir(ph,T.v)} »`);bols();placer(ou,1);occupe=false;q('.go').disabled=false;q('.aide').hidden=false};
  // la cabine : on la glisse, ou l'on touche un étage
  const etageDe=e=>{const b=boite(im),y=Ecran.point(e)[1];return Math.max(BAS,Math.min(HAUT,HAUT-Math.floor((y-b.y)/b.h*N)))};let tient=false;
  im.addEventListener('pointerdown',e=>{if(occupe||e.button)return;e.preventDefault();tient=true;im.setPointerCapture(e.pointerId);const n=etageDe(e);if(n!=ou)placer(n)});im.addEventListener('pointermove',e=>{if(!tient||occupe)return;const n=etageDe(e);if(n!=ou)placer(n)});for(const k of['pointerup','pointercancel'])im.addEventListener(k,()=>tient=false);
  const fl=e=>{if(occupe||z.hidden)return;const s={ArrowUp:1,ArrowDown:-1}[e.key];if(s&&ou+s<=HAUT&&ou+s>=BAS){e.preventDefault();placer(ou+s)}};addEventListener('keydown',fl);
  q('.aide').onclick=()=>{if(occupe)return;Sons.bruit('page',.4);texte(UI.remplir(D.indices[T.genre],T.v))};
  bols();
  while(etape<D.livraisons.length){lire();const l=D.livraisons[etape];
    const ok=await new Promise(r=>{q('.go').onclick=async()=>{if(occupe)return;occupe=true;q('.go').disabled=true;q('.aide').hidden=true;const n=ou,bon=n==T.c,e=z.querySelector(`.etage[data-n="${n}"]`);Sons.bruit('porte',.4,1.2);cab.classList.add('ouvre');q('.cabine b').textContent=relatif(n);e.querySelector('b').textContent=relatif(n);await attendre(650);
        const suite=(t,b)=>new Promise(o=>{texte(t);const x=el(`<button class="gros">${b}</button>`);q('.go').hidden=true;q('.rangee').append(x);x.onclick=()=>{Sons.bruit('clic',.4);x.remove();q('.go').hidden=false;cab.classList.remove('ouvre');o()}});
        if(bon){Sons.bruit('juste',.6);e.classList.add('bon');avant=n;await suite(`${relatif(n)}. ${l.merci}`,etape+1<D.livraisons.length?'Livraison suivante':'Sortir');return r(true)}
        rates++;refait++;Sons.bruit('rate',.5);e.classList.add('raté');await suite(`<i>${hasard(D.portes)}</i><br>${pourquoi(T,n,D.erreurs)}`,'Refermer');r(false)}});
    if(ok){etape++;refait=0}}
  removeEventListener('keydown',fl);z.hidden=true;z.innerHTML='';return rates}
