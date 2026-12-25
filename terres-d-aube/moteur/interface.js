// Tout ce qui se lit et se touche par-dessus le monde : dialogues, panneaux, calculs, équipe.
import {Sons} from './sons.js';import {Reglages} from './reglages.js';import {Ecran} from './ecran.js';
const $=s=>document.querySelector(s);export const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
// Les espaces de la ponctuation française ne passent jamais à la ligne. « Nom : » en tête de réplique reste tel quel, le jeu s'en sert.
export const typo=t=>{const n=/^[A-ZÉ{][\wéèêïîçô}'-]{1,18}(?: [A-ZÉ][\wéèêïîçô'-]{1,14})? : /.exec(t)?.[0]||'';return n+t.slice(n.length).replace(/ ([:;!?»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')};
export const fr=n=>String(Math.round(n*100)/100).replace('.',',');
export const frac=(a,b)=>`<span class="frac" role="img" aria-label="${a} sur ${b}"><i>${a}</i><i>${b}</i></span>`;
export const ico=n=>`<i class="ico" style="--i:url(images/icones/${n}.svg)"></i>`;
export const UI={
  D:null,etiq:[],
  type(t){const x=this.D.fam.types[t];return`<span class="type" style="--c:${x.couleur}">${ico(x.icone)}${t}</span>`},
  // --- dialogue ---
  async dire(nom,texte,visage){const d=$('#dialogue'),p=d.querySelector('p'),im=d.querySelector('.portrait');d.classList.toggle('visage',!!visage);if(visage&&im.dataset.v!=visage){im.dataset.v=visage;im.src=this.visages?.[visage]||`portraits/grand/${visage}.webp`;im.style.animation='none';void im.offsetWidth;im.style.animation=''}
    d.hidden=false;d.classList.toggle('recit',!nom);d.classList.remove('pret');d.querySelector('.nom').textContent=nom||'';
    p.innerHTML='';const vu=document.createElement('span'),reste=document.createElement('span');reste.style.opacity=0;p.append(vu,reste);let i=0,fini=false,passe=null;reste.textContent=texte;
    this.suite=()=>{if(!fini)i=texte.length;else{passe?.()}};
    const l=Reglages.lettre;if(!l)i=texte.length;while(i<texte.length){i=Math.min(texte.length,i+1);vu.textContent=texte.slice(0,i);reste.textContent=texte.slice(i);await attendre(/[.!?…]/.test(texte[i-1])&&texte[i]==' '?l*9:l)}
    vu.textContent=texte;reste.textContent='';fini=true;d.classList.add('pret');await new Promise(r=>passe=r);Sons.bruit('dialogue',.16,.94+Math.random()*.12);this.suite=null},
  fermerDialogue(){$('#dialogue').hidden=true},
  // --- panneaux ---
  // place : 'cote' = à droite de la scène sur ordinateur, 'bas' = en bas sur téléphone
  ouvrir(h,place=''){const p=$('#panneau');p.innerHTML='';const c=el(h);p.append(c);p.hidden=false;p.className=place;this.panneau=c;this.garde();return c},
  // Un panneau qui vient de s'ouvrir ignore les appuis un court instant : un élève qui fait défiler un dialogue ne choisit rien sans le vouloir.
  garde(){const p=$('#panneau'),n=this.nGarde=(this.nGarde||0)+1,stop=e=>{if(['Enter','NumpadEnter','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}};p.classList.add('neuf');addEventListener('keydown',stop,true);setTimeout(()=>{removeEventListener('keydown',stop,true);if(n==this.nGarde)p.classList.remove('neuf')},400)},
  fermer(){$('#panneau').hidden=true;$('#panneau').innerHTML='';this.panneau=null},
  confirmer(h,boutons,place){return new Promise(r=>{const c=this.ouvrir(h,place);const ech=x=>{if(x.key=='Escape'){x.preventDefault();z.querySelector('.gros')?.click()}};addEventListener('keydown',ech);const z=el('<div class="rangee fin"></div>');boutons.forEach(([t,v,g],i)=>{const b=el(`<button class="${g?'gros':'simple'}">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);this.fermer();removeEventListener('keydown',ech);r(v)};z.append(b)});c.append(z);z.querySelector('.gros')?.focus({preventScroll:true})})},
  // Pavé numérique : renvoie true si la réponse est juste. essais = nombre d'essais (0 = illimité, avec bouton Plus tard)
  calcul({titre,corps='',unite='',reponse,aide,essais=0,bouton='Valider'}){return new Promise(r=>{const c=this.ouvrir(`<div class="carte calc"><h2>${titre}</h2>${corps}<div class="ecran bois"><span></span><small>${unite}</small></div><div class="pave">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="," aria-label="virgule">,</button><button data-n="<" aria-label="Effacer">${ico('backspace')}</button><button class="gros" style="grid-column:span 3" data-n="ok">${bouton}</button></div><div class="bas"></div></div>`,'cote');
      const e=c.querySelector('.ecran'),s=e.firstElementChild;let v='',n=0,bloque=false;const ecrit=()=>{s.textContent=v||'?';e.classList.remove('faux')};ecrit();
      const fin=k=>{removeEventListener('keydown',clav,true);this.fermer();r(k)};
      const touche=async k=>{if(bloque)return;if(k=='<')v=v.slice(0,-1);else if(k==','){if(v&&!v.includes(','))v+=','}else if(k=='ok'){if(!v)return;if(Math.abs(parseFloat(v.replace(',','.'))-reponse)<1e-6){bloque=true;e.classList.add('juste');Sons.bruit('juste',.6);await attendre(650);return fin(true)}
          n++;Sons.bruit('rate',.5);e.classList.remove('faux');void e.offsetWidth;e.classList.add('faux');if(essais&&n>=essais){bloque=true;await attendre(700);return fin(false)}if(aide)c.querySelector('.bas').innerHTML=`<p class="aide">${aide}</p>`;v='';await attendre(450);ecrit();return}else if(v.length<7)v+=k;ecrit()};
      const clav=x=>{const k=x.key;if(/^[0-9]$/.test(k))touche(k);else if(k==','||k=='.')touche(',');else if(k=='Backspace')touche('<');else if(k=='Enter')touche('ok');else if(k=='Escape'&&!essais)fin(false);else return;x.preventDefault();x.stopPropagation()};addEventListener('keydown',clav,true);
      c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{b.blur();touche(b.dataset.n)});if(!essais){const b=el('<button class="lien">Plus tard</button>');b.onclick=()=>fin(false);c.append(b)}})},
  note(icone,titre,texte,duree=3500){const n=el(`<div class="note papier">${this.D.partie.objets[Object.keys(this.D.partie.objets).find(o=>this.D.partie.objets[o].image==icone)]?`<img class="vrai" src="images/objets/${icone}.webp" alt="">`:`<span class="pastille">${ico(icone)}</span>`}<div><b>${titre}</b>${texte?`<small>${texte}</small>`:''}</div></div>`);$('#notes').append(n);if(duree!=3500)n.style.animationDuration=duree+'ms';setTimeout(()=>n.remove(),duree)},
  // Le panneau de bois qui annonce le lieu. garde = il reste jusqu'à finir() (pendant un passage).
  lieu(Z,garde){const e=el(`<div class="lieu"><b>${Z.nom}</b><small>${Z.sous}</small></div>`);document.body.append(e);const finir=()=>setTimeout(()=>{e.classList.add('part');setTimeout(()=>e.remove(),700)},1500);if(!garde)finir();return{finir}},
  // --- étiquettes posées dans le monde ---
  etiquette(html,pos,classe=''){const e=el(`<div class="${classe}">${html}</div>`);$('#etiquettes').append(e);const o={e,pos,retirer:()=>{e.remove();this.etiq=this.etiq.filter(x=>x!==o)}};this.etiq.push(o);return o},
  placer(ecran){for(const o of this.etiq){const vis=o.voir!==false,p=vis&&ecran(o.pos());o.e.style.display=vis?'':'none';if(vis&&o.bord){const bas=Ecran.h-(Ecran.telephone?6:118);if(o.bord=='ouest'){p[0]=Math.max(p[0],24);if(p[1]>bas-26)o.e.style.display='none'}else{if(p[0]<44)o.e.style.display='none';p[1]=Math.min(p[1],bas)}}if(vis)o.e.style.transform=`translate(-50%,-100%) translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`}},
  fondu(on){$('#fondu').classList.toggle('on',on);return attendre(on?470:350)},cine(on){document.body.classList.toggle('cine',on)}
};
$('#dialogue').addEventListener('pointerdown',e=>{e.preventDefault();UI.suite?.()});
