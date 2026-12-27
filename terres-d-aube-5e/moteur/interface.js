// Ce qui se lit et se touche par-dessus le monde : dialogues, panneaux, annonces, glisser-déposer.
import {Sons} from './sons.js';import {Reglages} from './reglages.js';import {Ecran} from './ecran.js';
export const $=s=>document.querySelector(s);export const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
export const attendre=ms=>new Promise(r=>setTimeout(r,ms));
export const typo=t=>t.replace(/ ([:;!?»%])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
export const ico=n=>`<i class="ico" style="--i:url(images/icones/${n}.svg)"></i>`;
export const relatif=n=>n>0?'+'+n:n<0?'−'+-n:'0';
export const hasard=a=>a[Math.floor(Math.random()*a.length)];
export const melanger=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const UI={etiq:[],epoque:'usine',
  // --- dialogue ---   qui = « celeste:fiere ». Celui qui est à l'autre époque parle dans la radio.
  async dire(qui,texte,{nom,vite}={}){const[n,pose]=qui.split(':'),d=$('#dialogue'),p=d.querySelector('p'),im=d.querySelector('.portrait'),loin=n=='nael'&&this.epoque=='usine'||n=='celeste'&&this.epoque=='zenith'||n=='midi'||n=='voix'||n==this.lointain;texte=typo(texte);
    d.classList.toggle('visage',!!pose);d.classList.toggle('radio',loin&&!(n=='midi'&&pose));d.classList.toggle('droite',n=='nael'||n!='celeste'&&this.epoque=='usine');if(pose){const f=`portraits/${this.alias?.[n]||n}_${pose}.webp`;if(im.dataset.v!=f){im.dataset.v=f;im.src=f;im.style.animation='none';void im.offsetWidth;im.style.animation=''}}
    if(loin&&!this.liaison){this.liaison=true;Sons.bruit('radio',.22)}d.hidden=false;d.classList.toggle('recit',!n);d.classList.remove('pret');d.querySelector('.nom').textContent=nom||this.nom?.(n)||this.noms?.[n]||n||'';
    p.innerHTML='';const vu=document.createElement('span'),reste=document.createElement('span');reste.style.opacity=0;p.append(vu,reste);let i=0,fini=false,passe=null;reste.textContent=texte;
    this.suite=()=>{if(!fini)i=texte.length;else passe?.()};const l=Reglages.lettre;if(!l)i=texte.length;
    while(i<texte.length){i=Math.min(texte.length,i+1);vu.textContent=texte.slice(0,i);reste.textContent=texte.slice(i);await attendre(/[.!?…]/.test(texte[i-1])&&/\s/.test(texte[i]||'')?l*9:l)}
    vu.textContent=texte;reste.textContent='';fini=true;d.classList.add('pret');if(vite)await attendre(vite);else await new Promise(r=>passe=r);Sons.bruit('dialogue',.16,.94+Math.random()*.12);this.suite=null},
  // {mot} : une valeur ; {il|elle} : selon le héros du premier jeu.
  remplir(t,v={}){return t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>this.fille?b:a).replace(/\{(\w+)\}/g,(m,k)=>v[k]??this.mots?.[k]??m)},
  async scene(L,v={}){for(const[q,t]of L)await this.dire(q,this.remplir(t,v));this.fermerDialogue()},
  fermerDialogue(){$('#dialogue').hidden=true;this.liaison=false},
  // --- panneaux ---
  ouvrir(h,place=''){const p=$('#panneau');p.innerHTML='';const c=typeof h=='string'?el(h):h;p.append(c);p.hidden=false;p.className=place+' neuf';this.panneau=c;setTimeout(()=>p.classList.remove('neuf'),350);return c},
  fermer(){$('#panneau').hidden=true;$('#panneau').innerHTML='';this.panneau=null},
  confirmer(h,boutons){return new Promise(r=>{const c=this.ouvrir(h),z=el('<div class="rangee fin"></div>');boutons.forEach(([t,v,g])=>{const b=el(`<button class="${g?'gros':'simple'}">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);this.fermer();r(v)};z.append(b)});c.append(z);z.querySelector('.gros')?.focus({preventScroll:true})})},
  note(image,titre,texte,duree=3600){const n=el(`<div class="note papier">${image?.includes('/')?`<img src="${image}" alt="">`:`<span class="pastille">${ico(image)}</span>`}<div><b>${typo(titre)}</b>${texte?`<small>${typo(texte)}</small>`:''}</div></div>`);$('#notes').append(n);n.style.animationDuration=duree+'ms';n.onanimationend=e=>{if(e.target==n)n.remove()}},
  objectif(t){const o=$('#objectif');o.hidden=!t;if(t)o.querySelector('span').textContent=t;o.style.animation='none';void o.offsetWidth;o.style.animation=''},
  // --- étiquettes posées dans le monde ---
  etiquette(html,pos,classe=''){const e=el(`<div class="${classe}">${html}</div>`);$('#etiquettes').append(e);const o={e,pos,retirer:()=>{e.remove();this.etiq=this.etiq.filter(x=>x!==o)}};this.etiq.push(o);return o},
  placer(ecran){for(const o of this.etiq){const vis=o.voir!==false;o.e.style.display=vis?'':'none';if(vis){const p=ecran(o.pos());if(o.bord){const m=54,x=Math.max(m,Math.min(Ecran.l-m,p[0])),C=$('#carnet'),bas=!C.hidden&&x<C.offsetWidth+70?C.offsetTop+C.offsetHeight+60:m+64,y=Math.max(bas,Math.min(Ecran.h-m*.6,p[1])),dehors=Math.hypot(x-p[0],y-p[1])>8;o.e.classList.toggle('dehors',dehors);if(dehors)o.e.style.setProperty('--tourne',Math.atan2(p[1]-y,p[0]-x)+'rad');p[0]=x;p[1]=y}o.e.style.transform=`translate(-50%,-100%) translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`}}},
  cine(on){document.body.classList.toggle('cine',on)},
  // --- glisser-déposer --- L'objet se glisse, ou se touche : touche(e). cibles() : les cases ; pose(e,case) ; retire(e). On peut viser large.
  glisser(e,{cibles,pose,touche,retire}){e.addEventListener('pointerdown',ev=>{if(ev.button)return;ev.preventDefault();const[x0,y0]=Ecran.point(ev),r=e.getBoundingClientRect();let bouge=null,cible=null;e.setPointerCapture(ev.pointerId);
      const proche=(x,y)=>{let m=null,dm=1e9;for(const c of cibles()){const q=boite(c),dx=Math.max(q.x-x,0,x-q.x-q.l),dy=Math.max(q.y-y,0,y-q.y-q.h),d=Math.hypot(dx,dy);if(d<dm){dm=d;m=c}}return dm<Math.max(46,q0.h*.9)?m:null};
      const q0=boite(e),dx=x0-q0.x,dy=y0-q0.y;
      const va=v=>{const[x,y]=Ecran.point(v);if(!bouge){if(Math.hypot(x-x0,y-y0)<7)return;bouge=e.cloneNode(true);bouge.classList.add('vole');bouge.style.width=q0.l+'px';bouge.style.height=q0.h+'px';document.body.append(bouge);e.classList.add('parti');Sons.bruit('page',.25,1.3)}
        bouge.style.transform=`translate(${x-dx}px,${y-dy}px) scale(1.08)`;const c=proche(x,y);if(c!==cible){cible?.classList.remove('vise');(cible=c)?.classList.add('vise')}};
      const fin=()=>{e.removeEventListener('pointermove',va);e.removeEventListener('pointerup',fin);e.removeEventListener('pointercancel',fin);cible?.classList.remove('vise');if(!bouge)return touche?.(e);if(cible){bouge.remove();e.classList.remove('parti');pose(e,cible)}else{retire?.(e);const q=boite(e);bouge.style.transition='transform .22s';bouge.style.transform=`translate(${q.x}px,${q.y}px)`;const b=bouge;setTimeout(()=>{b.remove();e.classList.remove('parti')},220)}};
      e.addEventListener('pointermove',va);e.addEventListener('pointerup',fin);e.addEventListener('pointercancel',fin)})}
};
// Place d'un élément dans la page du jeu, même quand la page est couchée par le bouton de secours.
export function boite(e){const r=e.getBoundingClientRect();return Ecran.pivote?{x:r.top,y:innerWidth-r.right,l:r.height,h:r.width}:{x:r.left,y:r.top,l:r.width,h:r.height}}
$('#dialogue').addEventListener('pointerdown',e=>{e.preventDefault();UI.suite?.()});
addEventListener('keydown',e=>{if(UI.suite&&['Space','Enter','NumpadEnter'].includes(e.code)&&!e.repeat){e.preventDefault();UI.suite()}});
