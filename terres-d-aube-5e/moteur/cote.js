// Un panneau au bord de l'écran, pendant que l'épreuve se joue dans le monde, à côté. Et deux outils : un pavé de chiffres, des tuiles à glisser dans des fentes.
import {$,el,UI,attendre,ico,typo,melanger} from './interface.js';import {Sons} from './sons.js';
export function cote({titre='',classe='',seul=false}={}){const z=$('#outil');z.innerHTML=`<div class="cote4 ${classe}"><div class="carte poste4"><h2>${titre}</h2><p class="texte"></p><div class="ici4"></div><div class="rangee"><button class="gros go" hidden></button><button class="simple aide" aria-label="Un indice">${ico('question')}</button></div></div></div>`;z.hidden=false;document.body.classList.add(seul?'seul4':'monde4');
  const q=s=>z.querySelector(s);let aides=[],k=0;const o={z,q,ici:q('.ici4'),titre:t=>q('h2').textContent=t,texte(t,v){const p=q('.texte');p.innerHTML=typo(UI.remplir(t,v));p.style.animation='none';void p.offsetWidth;p.style.animation=''},
    indices(L,v){aides=[].concat(L||[]).map(t=>UI.remplir(t,v));k=0;q('.aide').hidden=!aides.length},
    // un bouton à la place de « Vérifier » ; rend la main quand on l'a touché
    bouton:t=>new Promise(r=>{const g=q('.go'),h=g.hidden,a=q('.aide').hidden;g.hidden=true;q('.aide').hidden=true;const b=el(`<button class="gros">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);b.remove();g.hidden=h;q('.aide').hidden=a;r()};q('.rangee').prepend(b)}),
    go:(t,f)=>{const g=q('.go');g.hidden=!t;g.disabled=false;if(t){g.textContent=t;g.onclick=()=>{Sons.bruit('clic',.4);f?.()}}},attente:t=>new Promise(r=>o.go(t,()=>{o.go(null);r()})),
    fermer(){z.hidden=true;z.innerHTML='';document.body.classList.remove('monde4','seul4')}};
  q('.aide').onclick=()=>{if(!aides.length)return;Sons.bruit('page',.4);o.texte(aides[Math.min(k++,aides.length-1)])};q('.aide').hidden=true;return o}
// Un pavé de chiffres. Rend { e, v, vider, bloquer }.
export function pave({max=3,unite=''}={}){const e=el(`<div class="pave4"><output></output><div>${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="simple" data-n="${n}">${n}</button>`).join('')}<button class="simple" data-n="x" aria-label="Effacer">${ico('x')}</button><button class="simple" data-n="0">0</button></div></div>`),o=e.querySelector('output');let t='',on=true;const ecrire=()=>{o.innerHTML=t?t+(unite?` <small>${unite}</small>`:''):'<i class="tache_v"></i>';r.change?.(r.v)};
  const mettre=k=>{if(!on)return;if(k=='x')t=t.slice(0,-1);else if(t.length<max)t=t=='0'?k:t+k;Sons.bruit('clic',.25,1.1);ecrire()};for(const b of e.querySelectorAll('button'))b.onclick=()=>mettre(b.dataset.n);
  const touche=ev=>{if(!document.contains(e))return removeEventListener('keydown',touche);if(!on)return;if(/^\d$/.test(ev.key)){mettre(ev.key);ev.preventDefault()}else if(ev.key=='Backspace'){mettre('x');ev.preventDefault()}};addEventListener('keydown',touche);
  const r={e,get v(){return t===''?null:+t},vider(){t='';ecrire()},poser(n){t=''+n;ecrire()},bloquer(b){on=!b;e.classList.toggle('fige',b)}};ecrire();return r}
// Des tuiles à poser dans des fentes (glisser, ou toucher). T : [{v,t}] ; F : les éléments « .fente4 ». change() après chaque geste. Une tuile sert autant de fois que l'on veut.
export function tuiles(T,F,change=()=>{}){const e=el('<div class="tuiles4"></div>');let main=null;const vals=F.map(()=>null);const remplir=(f,t)=>{const i=F.indexOf(f);vals[i]=t;f.innerHTML=t?t.t:'';f.classList.toggle('plein',!!t);f.classList.remove('oui','non');Sons.bruit('objet',.3,1.4);change(vals)};
  const prendre=(b,t)=>{const deja=main?.b===b;main?.b.classList.remove('prise');main=null;if(deja)return;const vide=F.findIndex((f,i)=>!vals[i]);if(vide>=0)return remplir(F[vide],t);main={b,t};b.classList.add('prise')};
  for(const t of T){const b=el(`<button class="tuile4">${t.t}</button>`);UI.glisser(b,{cibles:()=>e.classList.contains('fige')?[]:F,pose:(_,f)=>remplir(f,t),touche:()=>{if(!e.classList.contains('fige'))prendre(b,t)}});e.append(b)}
  for(const f of F)f.onclick=()=>{if(e.classList.contains('fige'))return;if(main){remplir(f,main.t);main.b.classList.remove('prise');main=null}else if(vals[F.indexOf(f)])remplir(f,null)};
  return{e,vals,vider(){F.forEach(f=>{vals[F.indexOf(f)]=null;f.innerHTML='';f.classList.remove('plein','oui','non')});change(vals)},poser(i,t){remplir(F[i],t)},bloquer(b){e.classList.toggle('fige',b);F.forEach(f=>f.classList.toggle('fige',b))}}}
export const P=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
export const pose=n=>new Promise(r=>setTimeout(r,window.jeu?.presse?40:n));
