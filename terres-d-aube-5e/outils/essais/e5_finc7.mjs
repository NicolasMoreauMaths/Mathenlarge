// La parole retirée (chapitre 6, troisième manche de « Parler à Hélène ») : la première fois, le robot retire la phrase positive, pour voir la phrase d'explication.
// Quand la phrase paraît, le bouton « Recommencer autrement » est retenu 3 s, le temps de la photo.
import base from './e5_ch6.mjs';
export default async o=>{const{p}=o;let vu=false;
 const guet=setInterval(async()=>{try{
   await p.evaluate(()=>{const j=window.jeu;if(!j||j.piege7)return;j.piege7=1;let f=j.epreuve;Object.defineProperty(j,'epreuve',{configurable:true,set(g){f=g},get(){return f&&(()=>{const E=f();return E&&E.genre=='paroles'&&E.dites&&!window.w7?{...E,retirer:()=>{window.w7=1;E.retirer(E.dites.findIndex(n=>n>0))}}:E})}});
     new MutationObserver(()=>{const n=document.querySelector('#outil .note6');if(n&&!window.note7){window.note7=n.textContent;const b=[...document.querySelectorAll('#outil .rangee .gros:not(.go)')];b.forEach(x=>x.hidden=true);setTimeout(()=>b.forEach(x=>x.hidden=false),3000)}}).observe(document.body,{childList:true,subtree:true})});
   if(!vu){const t=await p.evaluate(()=>window.note7);if(t){vu=true;console.log('    NOTE :',t);await o.dodo(700);await o.photo('note')}}}catch(e){}},300);
 try{await base(o)}finally{clearInterval(guet)}};
