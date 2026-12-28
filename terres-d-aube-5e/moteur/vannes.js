// Les vannes de la serre : un thermomètre, une roue. Trouver un changement, remonter le temps, retrouver un nombre effacé. contenu/chapitre3.json, « vannes ».
import {$,el,UI,attendre,ico,typo,relatif as R} from './interface.js';import {Sons} from './sons.js';import {roue} from './roue.js';
const P=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),MAX=25,degre=n=>n<0?'−'+-n:''+n,B=n=>`(${R(n)})`;
export function tirer(E,avant){for(;;){let t;
  if(E.genre=='ecart'){const a=P(-14,-3),b=P(2,11);t=Math.random()<.65?{a,b}:{a:-P(2,5),b:-P(9,15)};t.r=t.b-t.a}
  else if(E.genre=='avant'){const r=P(-12,12),p=P(-11,11),q=P(-11,11),b=r+p+q;if(!r||p*q>=0||Math.abs(p)<3||Math.abs(q)<3||Math.abs(p+q)<2||Math.abs(b)>15||Math.abs(r+p)>18||r*b>0&&Math.random()<.6)continue;t={r,p,q,b}}
  else{const a=P(-9,8),r=P(-12,12),s=Math.random()<.35?1:-1,b=a+s*r;if(!a||Math.abs(r)<3||Math.abs(b)>14||!b||(s<0&&r>0&&Math.random()<.8)||(s>0&&r>0))continue;t={a,r,s,b}}
  if(!avant||t.r!=avant.r)return t}}
export async function vannes(E,D){const z=$('#outil');let G=null,rates=0,aides=0,occupe=false,fini;
  z.innerHTML=`<div class="atelier serre3"><div class="thermo"><div class="verre_t"><i class="mercure"></i></div><div class="gradue">${Array.from({length:9},(_,i)=>20-5*i).map(n=>`<i class="${n?'':'z'}" style="--t:${n}"><b>${degre(n)}</b></i>`).join('')}</div><div class="cible" hidden><b></b></div></div><div class="roue_ici"></div><div class="poste carte"><h2>${E.titre}</h2><p class="texte"></p><div class="egalite"></div><div class="rangee"><button class="gros go">${D.vanne_go}</button><button class="simple aide" aria-label="Un indice">${ico('question')}</button></div></div></div>`;z.hidden=false;
  const q=s=>z.querySelector(s),texte=t=>q('.texte').innerHTML=typo(t),mots=()=>({a:degre(G.a),b:degre(G.b),p:R(G.p),q:R(G.q),r:E.genre=='avant'?degre(G.r):R(G.r),bz:G.b<0?`(${degre(G.b)})`:degre(G.b)});
  const W=roue({image:'images/objets/volant.webp',min:-MAX,max:MAX,change:v=>{if(E.genre=='trou')egal(v);if(E.genre=='avant')chauffe(v,1)}});q('.roue_ici').append(el(`<small>${E.question}</small>`),W.e);
  const chauffe=(n,vite)=>{const t=q('.thermo');t.style.setProperty('--n',Math.max(-22,Math.min(22,n)));t.classList.toggle('vite',!!vite);t.classList.toggle('froid',n<0)};
  const egal=v=>q('.egalite').innerHTML=E.genre=='trou'?typo(`${degre(G.a)} ${G.s>0?'+':'−'} <b class="trou">${v===null?'<i class="tache_v"></i>':B(v)}</b> = ${degre(G.b)}`):'';
  const bouton=(t,f)=>{q('.go').hidden=q('.aide').hidden=true;const b=el(`<button class="gros">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);b.remove();f()};q('.rangee').append(b)};
  const neuf=()=>{G=tirer(E,G);occupe=false;W.poser(0);W.bloquer(false);q('.go').hidden=q('.aide').hidden=false;texte(UI.remplir(E.texte,mots()));egal(null);chauffe(E.genre=='avant'?0:G.a);const c=q('.cible');c.hidden=false;c.style.setProperty('--n',G.b);c.querySelector('b').textContent=degre(G.b)+' °C';z.firstElementChild.classList.remove('gagne','rate')};
  q('.aide').onclick=()=>{if(occupe)return;Sons.bruit('page',.4);texte(UI.remplir(E.indices[Math.min(aides++,E.indices.length-1)],mots()))};
  q('.go').onclick=async()=>{if(occupe)return;occupe=true;W.bloquer(true);q('.go').hidden=q('.aide').hidden=true;const v=W.v,L=E.genre=='ecart'?[G.a,G.a+v]:E.genre=='avant'?[v,v+G.p,v+G.p+G.q]:[G.a,G.a+G.s*v];Sons.bruit('porte',.4,1.3);for(const[i,n]of L.entries()){chauffe(n);if(i)Sons.bruit(n>L[i-1]?'eclat':'coup',.28,n>L[i-1]?1.2:.8);await attendre(i?1000:500)}
    const y=L[L.length-1];if(v==G.r){z.firstElementChild.classList.add('gagne');Sons.bruit('juste',.6);texte(UI.remplir(E.bravo,{...mots(),egal:`${degre(G.a)} ${G.s>0?'+':'−'} ${B(v)} = ${degre(G.b)}`}));return bouton('Continuer',fini)}
    // une erreur que l'on fait souvent : on dit pourquoi (contenu : « erreurs » de chaque vanne)
    const K=E.erreurs||{},c=E.genre=='ecart'?(v==-G.r?K.sens:v==G.b?K.position:G.a*G.b<0&&Math.abs(v)==Math.abs(Math.abs(G.a)-Math.abs(G.b))?K.zero:''):E.genre=='avant'?(v==G.b+G.p+G.q?K.sens:v==G.b-G.q||v==G.b-G.p?K.un:''):v==-G.r?K.oppose:'';
    rates++;z.firstElementChild.classList.add('rate');Sons.bruit('rate',.5);texte(UI.remplir(c||E.rate,{A:Math.abs(G.a),B:Math.abs(G.b),...mots(),x:E.genre=='avant'?degre(v):R(v),y:degre(y),essai:`${degre(G.a)} ${G.s>0?'+':'−'} ${B(v)} = <b>${degre(y)}</b>`}));bouton('Recommencer',neuf)};
  window.jeu&&(window.jeu.epreuve=()=>({E,G,occupe,W}));neuf();await new Promise(r=>fini=r);z.hidden=true;z.innerHTML='';return rates}
