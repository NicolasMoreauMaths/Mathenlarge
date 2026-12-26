// Un repère que l'on fait glisser le long d'une règle : aiguille de la radio, croix sur la carte, scie sur l'établi, foret sur une tringle (chapitre 7).
// z : l'élément qui porte la règle ; son enfant <i> est le repère. g et d : où tombent min et max, en part de la largeur.
import {el} from './interface.js';import {pave} from './cote.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';
export function glissiere(z,{min=0,max=10,pas=1,g=0,d=1,v0=min,change}={}){const c=z.querySelector(':scope>i')||z.appendChild(el('<i></i>'));let v=null,on=true;
  const poser=(n,muet)=>{n=+(Math.max(min,Math.min(max,Math.round(n/pas)*pas))).toFixed(3);if(n===v)return;v=n;c.style.left=(g+(d-g)*(v-min)/(max-min))*100+'%';if(!muet)Sons.bruit('clic',.1,1.5);change?.(v)};
  const de=ev=>{const r=z.getBoundingClientRect(),[x]=Ecran.point(ev),[x0,l]=Ecran.pivote?[r.top,r.height]:[r.left,r.width];poser(min+((x-x0)/l-g)/(d-g)*(max-min))};
  z.addEventListener('pointerdown',ev=>{if(!on||ev.button)return;ev.preventDefault();try{z.setPointerCapture(ev.pointerId)}catch{}de(ev);const b=e=>on&&de(e),f=()=>{z.removeEventListener('pointermove',b);z.removeEventListener('pointerup',f);z.removeEventListener('pointercancel',f)};z.addEventListener('pointermove',b);z.addEventListener('pointerup',f);z.addEventListener('pointercancel',f)});
  z.style.touchAction='none';poser(v0,true);
  return{get v(){return v},mettre:n=>poser(n,true),cran:k=>on&&poser(v+k*pas),bloquer(b){on=!b;z.classList.toggle('fige',b)}}}
// Deux petits boutons pour avancer d'un cran : au doigt, on règle rarement juste du premier coup.
export const crans=(G,moins='Un cran de moins',plus='Un cran de plus')=>{const e=el(`<span class="crans7"><button class="simple" aria-label="${moins}">−</button><button class="simple" aria-label="${plus}">+</button></span>`),[a,b]=e.children;a.onclick=()=>G.cran(-1);b.onclick=()=>G.cran(1);return e};
export const fr=n=>(''+n).replace('.',',');
// Un tirage parmi les cas, jamais le même deux fois de suite.
export const tirer=(L,av)=>{let i;do i=Math.floor(Math.random()*L.length);while(i===av&&L.length>1);return i};
// Deux pavés côte à côte (minutes et secondes, deux angles) : le clavier écrit dans celui que l'on a touché en dernier.
export function deux([ua,la='',ma=2],[ub,lb='',mb=2],change=()=>{}){const a=pave({max:ma,unite:ua}),b=pave({max:mb,unite:ub}),e=el('<div class="deux7"></div>');for(const[p,l]of[[a,la],[b,lb]]){p.e.classList.add('petit7');if(l)p.e.prepend(el(`<small>${l}</small>`));e.append(p.e)}
  let fige=false;const viser=p=>{if(fige)return;a.e.classList.toggle('actif',p===a);b.e.classList.toggle('actif',p===b);a.bloquer(p!==a);b.bloquer(p!==b)};a.e.addEventListener('pointerdown',()=>viser(a),true);b.e.addEventListener('pointerdown',()=>viser(b),true);viser(a);a.change=b.change=()=>change(a.v,b.v);
  return{e,a,b,pret:()=>a.v!=null&&b.v!=null,poser(x,y){viser(a);a.poser(x);viser(b);b.poser(y);change(a.v,b.v)},bloquer(){fige=true;a.bloquer(true);b.bloquer(true);a.e.classList.remove('actif');b.e.classList.remove('actif')}}}
