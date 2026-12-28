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
// Deux cases à remplir (minutes et secondes, deux angles) et un seul pavé, dessous. On touche une case pour y écrire ; quand la première est pleine, on passe à l'autre.
export function deux([ua,la='',ma=2],[ub,lb='',mb=2],change=()=>{}){const e=el('<div class="deux7"><div class="cases7"></div></div>'),p=pave({max:Math.max(ma,mb)}),C=[[ua,la,ma],[ub,lb,mb]].map(([unite,nom,max])=>{const b=el(`<button class="case7">${nom?`<small>${nom}</small>`:''}<output></output></button>`);e.firstChild.append(b);return{b,unite,max,v:null}});e.append(p.e);let i=0,fige=false,muet=false;
  const voir=()=>C.forEach((c,k)=>{c.b.classList.toggle('la7',k==i&&!fige);c.b.classList.toggle('attend7',k!=i&&c.v==null&&C[i].v!=null&&!fige);c.b.lastChild.innerHTML=`${c.v??'<i></i>'} <small>${c.unite}</small>`});
  const viser=k=>{if(fige)return;i=k;muet=true;C[k].v==null?p.vider():p.poser(C[k].v);muet=false;voir()};C.forEach((c,k)=>c.b.onclick=()=>{Sons.bruit('clic',.25,1.2);viser(k)});
  p.change=v=>{if(muet)return;C[i].v=v;voir();change(C[0].v,C[1].v);if(v!=null&&(''+v).length>=C[i].max&&C[1-i].v==null)viser(1-i)};viser(0);
  const touche=ev=>{if(!document.contains(e))return removeEventListener('keydown',touche);if(ev.key=='Tab'||ev.key=='ArrowRight'||ev.key=='ArrowLeft'){ev.preventDefault();viser(1-i)}};addEventListener('keydown',touche);
  return{e,a:C[0],b:C[1],pret:()=>C.every(c=>c.v!=null),poser(x,y){C[0].v=x;C[1].v=y;viser(1);change(x,y)},bloquer(){fige=true;p.bloquer(true);voir()}}}
