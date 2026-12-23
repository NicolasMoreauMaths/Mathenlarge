// Tout ce qui se lit et se touche par-dessus le monde : dialogues, panneaux, calculs, équipe.
import {Sons} from './sons.js';
const $=s=>document.querySelector(s);export const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
export const fr=n=>String(Math.round(n*100)/100).replace('.',',');
export const ico=n=>`<i class="ico" style="--i:url(images/icones/${n}.svg)"></i>`;
export const UI={
  D:null,etiq:[],
  type(t){const x=this.D.fam.types[t];return`<span class="type" style="--c:${x.couleur}">${ico(x.icone)}${t}</span>`},
  // --- dialogue ---
  async dire(nom,texte){const d=$('#dialogue'),p=d.querySelector('p');d.hidden=false;d.classList.toggle('recit',!nom);d.classList.remove('pret');d.querySelector('.nom').textContent=nom||'';
    p.innerHTML='';const vu=document.createElement('span'),reste=document.createElement('span');reste.style.opacity=0;p.append(vu,reste);let i=0,fini=false,passe=null;reste.textContent=texte;
    this.suite=()=>{if(!fini)i=texte.length;else{passe?.()}};
    while(i<texte.length){i=Math.min(texte.length,i+1);vu.textContent=texte.slice(0,i);reste.textContent=texte.slice(i);await attendre(/[.!?…]/.test(texte[i-1])&&texte[i]==' '?150:17)}
    vu.textContent=texte;reste.textContent='';fini=true;d.classList.add('pret');await new Promise(r=>passe=r);Sons.bruit('clic',.3,1.2);this.suite=null},
  fermerDialogue(){$('#dialogue').hidden=true},
  // --- panneaux ---
  ouvrir(h,bas){const p=$('#panneau');p.innerHTML='';const c=el(h);p.append(c);p.hidden=false;p.classList.toggle('bas',!!bas);this.panneau=c;return c},
  fermer(){$('#panneau').hidden=true;$('#panneau').innerHTML='';this.panneau=null},
  confirmer(h,boutons,bas){return new Promise(r=>{const c=this.ouvrir(h,bas);const z=el('<div class="rangee fin"></div>');boutons.forEach(([t,v,g],i)=>{const b=el(`<button class="${g?'gros':'simple'}">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);this.fermer();r(v)};z.append(b)});c.append(z);z.querySelector('.gros')?.focus({preventScroll:true})})},
  // Pavé numérique : renvoie true si la réponse est juste. essais = nombre d'essais (0 = illimité, avec bouton Plus tard)
  calcul({titre,corps='',unite='',reponse,aide,essais=0,bouton='Valider'}){return new Promise(r=>{const c=this.ouvrir(`<div class="carte"><h2>${titre}</h2>${corps}<div class="ecran"><span></span><small>${unite}</small></div><div class="pave">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="," aria-label="virgule">,</button><button data-n="<" aria-label="Effacer">${ico('backspace')}</button><button class="gros" style="grid-column:span 3" data-n="ok">${bouton}</button></div><div class="bas"></div></div>`);
      const e=c.querySelector('.ecran'),s=e.firstElementChild;let v='',n=0,bloque=false;const ecrit=()=>{s.textContent=v||'?';e.classList.remove('faux')};ecrit();
      const fin=k=>{removeEventListener('keydown',clav,true);this.fermer();r(k)};
      const touche=async k=>{if(bloque)return;if(k=='<')v=v.slice(0,-1);else if(k==','){if(v&&!v.includes(','))v+=','}else if(k=='ok'){if(!v)return;if(Math.abs(parseFloat(v.replace(',','.'))-reponse)<1e-6){bloque=true;e.classList.add('juste');Sons.bruit('juste',.6);await attendre(650);return fin(true)}
          n++;Sons.bruit('rate',.5);e.classList.remove('faux');void e.offsetWidth;e.classList.add('faux');if(essais&&n>=essais){bloque=true;await attendre(700);return fin(false)}if(aide)c.querySelector('.bas').innerHTML=`<p class="aide">${aide}</p>`;v='';await attendre(450);ecrit();return}else if(v.length<7)v+=k;ecrit()};
      const clav=x=>{const k=x.key;if(/^[0-9]$/.test(k))touche(k);else if(k==','||k=='.')touche(',');else if(k=='Backspace')touche('<');else if(k=='Enter')touche('ok');else if(k=='Escape'&&!essais)fin(false);else return;x.preventDefault();x.stopPropagation()};addEventListener('keydown',clav,true);
      c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{b.blur();touche(b.dataset.n)});if(!essais){const b=el('<button class="lien">Plus tard</button>');b.onclick=()=>fin(false);c.append(b)}})},
  formule(a,d,at,m,fin){return`<div class="formule"><em>(</em><span>${fr(at.puissance)}<small>Puissance</small></span><em>+</em><span>${fr(a.att)}<small>ATQ</small></span><em>)</em><span class="m">× ${m==.5?'½':fr(m)}<small>${at.type} → ${d.type}</small></span><em>−</em><span class="d">${fr(d.def)}<small>DÉF</small></span>${fin!==undefined?`<em>=</em><span class="fin">${fin}</span>`:''}</div>`},
  tableTypes(){const T=this.D.fam.types,N=Object.keys(T).filter(t=>t!='Neutre'),h=t=>`<th style="--c:${T[t].couleur}" title="${t}">${ico(T[t].icone)}</th>`;return this.confirmer(`<div class="carte"><h2>Qui frappe qui ?</h2><p>À gauche, le type de l'attaque. En haut, le type de celui qui la reçoit. Case vide : ×1. Neutre : toujours ×1.</p><table class="types"><tr><th></th>${N.map(h).join('')}</tr>${N.map(a=>`<tr>${h(a)}${N.map(b=>{const m=T[a].contre[b];return`<td class="${m===2?'x2':m===.5?'x05':m===0?'x0':''}">${m===undefined?'':m===.5?'×½':'×'+m}</td>`}).join('')}</tr>`).join('')}</table></div>`,[['Fermer',0,1]])},
  carteFormule(){return this.confirmer(`<div class="carte"><h2>La formule des dégâts</h2><div class="formule"><em>(</em><span>9<small>Puissance</small></span><em>+</em><span>3<small>ATQ</small></span><em>)</em><span class="m">× 2<small>types</small></span><em>−</em><span class="d">5<small>DÉF</small></span><em>=</em><span class="fin">19</span></div><p>On ajoute la Puissance de l'attaque et l'ATQ du Familier. On multiplie selon les types. Puis on enlève la DÉF de l'adversaire.</p><p class="aide">Chaque attaque remplit ta jauge. Quand elle est pleine, calcule toi-même les dégâts : si c'est juste, le coup est doublé !</p></div>`,[['J\'ai compris',0,1]])},
  note(icone,titre,texte){const n=el(`<div class="note verre"><span class="pastille">${ico(icone)}</span><div><b>${titre}</b>${texte?`<small>${texte}</small>`:''}</div></div>`);$('#notes').append(n);setTimeout(()=>n.remove(),3500)},
  // --- équipe ---
  barre(f){const k=f.pv/f.pvMax;return`<div class="barre ${k<=.25?'quart':k<=.5?'moitie':''}"><i style="width:${k*100}%"></i></div>`},
  ligne(f,portrait,extra=''){return`<img src="${portrait}" alt=""><div><b>${f.nom}</b> <small>Niv. ${f.niv}</small> ${this.type(f.type)}${this.barre(f)}<small>PV ${fr(f.pv)} / ${f.pvMax} · ATQ ${f.att} · DÉF ${f.def} · VIT ${f.vit}</small></div>${extra}`},
  choisirDansEquipe(J,titre,{interdit=()=>false,annuler=true,bouton='Fermer'}={}){return new Promise(r=>{const c=this.ouvrir(`<div class="carte"><h2>${titre}</h2></div>`);J.equipe.forEach((f,i)=>{const b=el(`<button class="ligne">${this.ligne(f,J.portraits[f.id])}</button>`);b.disabled=interdit(f,i);b.onclick=()=>{Sons.bruit('clic',.4);this.fermer();r(i)};c.append(b)});if(annuler){const b=el(`<div class="rangee fin"><button class="simple">${bouton}</button></div>`);b.firstElementChild.onclick=()=>{this.fermer();r(-1)};c.append(b)}})},
  async sac(J){for(;;){const O=J.D.partie.objets;const c=this.ouvrir(`<div class="carte"><h2>${J.prenom} et son équipe</h2>${J.equipe.length?'<p>Touche un Familier pour le mettre en tête : c\'est lui qui commencera les duels.</p>':'<p>Pas encore de Familier. Va voir Ysée !</p>'}<div class="l"></div><div class="o"></div></div>`);
      const k=await new Promise(r=>{J.equipe.forEach((f,i)=>{const b=el(`<button class="ligne">${this.ligne(f,J.portraits[f.id],i?'':`<span style="color:var(--or)">${ico('star')}</span>`)}</button>`);b.onclick=()=>r(i);c.querySelector('.l').append(b)});for(const[n,q]of Object.entries(J.sac))if(q)c.querySelector('.o').append(el(`<div class="ligne" style="grid-template-columns:34px 1fr auto"><span style="color:var(--or);font-size:24px">${ico(O[n].icone)}</span><div><b>${O[n].nom}</b><br><small>${O[n].texte}</small></div><b>${n=='lanterne'?'':'× '+q}</b></div>`));
        const z=el('<div class="rangee fin"><button class="lien">Recommencer à zéro</button><button class="gros">Fermer</button></div>');z.lastElementChild.onclick=()=>r(-1);z.firstElementChild.onclick=()=>r(-2);c.append(z)});
      Sons.bruit('clic',.4);this.fermer();if(k==-2){if(await this.confirmer('<div class="carte"><h2>Tout recommencer ?</h2><p>Ta partie sera effacée.</p></div>',[['Effacer ma partie',1],['Non, je continue',0,1]]))J.effacer();continue}if(k<0)return;if(k>0){J.equipe.unshift(J.equipe.splice(k,1)[0]);J.sauver()}}},
  // --- étiquettes posées dans le monde ---
  etiquette(html,pos,classe=''){const e=el(`<div class="${classe}">${html}</div>`);$('#etiquettes').append(e);const o={e,pos,retirer:()=>{e.remove();this.etiq=this.etiq.filter(x=>x!==o)}};this.etiq.push(o);return o},
  chiffre(t,pos,classe=''){const o=this.etiquette(`<span>${t}</span>`,pos.clone(),'chiffre '+classe);setTimeout(o.retirer,1250)},
  placer(cam,V){for(const o of this.etiq){V.copy(typeof o.pos=='function'?o.pos():o.pos).project(cam);const vis=V.z<1&&o.voir!==false;o.e.style.display=vis?'':'none';if(vis)o.e.style.transform=`translate(-50%,-100%) translate(${((V.x+1)/2*innerWidth).toFixed(1)}px,${((1-V.y)/2*innerHeight).toFixed(1)}px)`}},
  fondu(on){$('#fondu').classList.toggle('on',on);return attendre(on?470:350)},cine(on){document.body.classList.toggle('cine',on)}
};
$('#dialogue').addEventListener('pointerdown',e=>{e.preventDefault();UI.suite?.()});
